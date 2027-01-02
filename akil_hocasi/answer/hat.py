"""Cevap hattı — çekirdeğin Danışma iş akışı (Yordam Kitabı: kabul → anlama → netleştirme → planlama → tarama →
bulma → seçme → analiz → yordama → çatışma → sentez → sınama → eleştirme → düzeltme → yeniden işleme → sunum →
kayıt). Arayüze yedi ilerleme adımı olarak yansır:

 1 Anla ve netleştir (işlem kartları ve doğrulanmış soru-cevap bankası dahil)
 2 Yerel kütüphanede tara (kelime + anlam araması, alt soru başına)
 3 Atıf zincirini izle
 4 Resmî kaynaklarda bul (canlı arama, yargı ve denetim kararları)
 5 Kanıtları seç ve analiz et
 6 Kuralı duruma uygula ve sentezle
 7 Sına, eleştir, düzelt (gerekirse yeniden işle)

Çıplak "bilmiyorum" yoktur: doğrudan hüküm bulunamazsa kesin olanlar, en yakın hüküm, somut yol ve takip verilir.
Tüm ayarlar strateji deposundan (izinli aralıkta) okunur; dersler yalnızca yöntem olarak kullanılır.
"""

from __future__ import annotations

import json
import logging
import re
import threading
import time
from collections.abc import Callable
from typing import Protocol

from ..cekirdek.ilkeler import sistem_cekirdegi
from ..cekirdek.muhakeme import DusunceKaydi, SohbetBaglami, durumu_coz
from ..cekirdek.yordamlar import yordam as _yordam_tanimi
from ..core.maskeleme import metni_maskele
from ..core.turkce import katla
from ..library.db import Kutuphane, Pasaj, _terim_kok
from ..library.sozluk import birim_oner, genislet
from .dogrulama import DogrulamaMotoru
from .llm import BosModel, DilModeli, json_cikar, kesik_json_onar
from .modeller import BelgeRef, Cevap, Cumle, Durum, Kaynak

IlerlemeFn = Callable[[int, int, str], None]
TOPLAM_ADIM = 7
_FORM_KODU = re.compile(r"\b(?:TOGÜ\.)?(FRM|YÖN|USE|PRS)\.(\d{3})\b")
_ZORLUK = {"kolay": 0, "orta": 1, "zor": 2}


class Saglayici(Protocol):
    ad: str

    def ara(self, soru: str, terimler: list[str]) -> int:
        """Kaynaktan ilgili belgeleri getirip kütüphaneye ekler; eklenen belge sayısını döndürür."""
        ...


def _cumlelere_bol(metin: str) -> list[str]:
    parcalar = re.split(r"(?<=[.;:])\s+(?=[(A-ZÇĞİÖŞÜ0-9])", metin.strip())
    return [p.strip() for p in parcalar if len(p.strip()) > 15]


def _anlamli_terimler(soru: str) -> list[str]:
    durak = {"nasil", "nedir", "midir", "hangi", "icin", "olan", "olarak", "kadar", "zaman",
             "gerekir", "gerekiyor", "yapilir", "nelerdir", "var", "yok", "ile", "veya", "bir"}
    return [t for t in re.findall(r"[a-z0-9]+", katla(soru)) if len(t) >= 3 and t not in durak]


def _kapsama(soru: str, metin: str) -> float:
    terimler = _anlamli_terimler(soru)
    if not terimler:
        return 0.0
    hedef = katla(metin)
    return sum(1 for t in terimler if _terim_kok(t) in hedef) / len(terimler)


KAYNAK_SINIRI = 1500


def ilgili_parca(metin: str, soru: str, sinir: int = KAYNAK_SINIRI) -> str:
    """Uzun maddenin modele gösterilecek kısmı: başı ve soruyla en ilgili fıkra/bentleri, asıl sırasıyla. Eskiden
    yalnız ilk 1500 karakter veriliyordu; cevap maddenin devamındaysa (disiplin cezaları, izin türleri) model
    hükmü göremeden yazıyordu. Metin değiştirilmez; atlanan yer " … " ile gösterilir."""
    if len(metin) <= sinir:
        return metin
    birimler: list[str] = []
    for satir in metin.split("\n"):
        parca = ""
        for c in re.split(r"(?<=[.;:])\s+", satir.strip()):
            if parca and len(parca) + len(c) > 350:
                birimler.append(parca)
                parca = ""
            parca = f"{parca} {c}".strip()
        if parca:
            birimler.append(parca)
    kokler = {_terim_kok(t) for t in _anlamli_terimler(soru)}
    kat = [katla(b) for b in birimler]
    siklik = {t: sum(1 for b in kat if t in b) for t in kokler}
    puan = [sum(1.0 / siklik[t] for t in kokler if t in b) for b in kat]     # maddede seyrek geçen terim ayırt eder
    if not any(puan[1:]):
        return metin[:sinir] + " …"
    secilen, dolu = {0}, min(len(birimler[0]), 500)
    for i in sorted(range(1, len(birimler)), key=lambda i: (-puan[i], i)):
        if not puan[i]:
            break
        for j in (i, i - 1, i + 1):                       # bent, bağlı olduğu cümle ve devamıyla anlaşılır
            if 0 < j < len(birimler) and j not in secilen and dolu + len(birimler[j]) + 3 <= sinir:
                secilen.add(j)
                dolu += len(birimler[j]) + 3
    for j in range(1, len(birimler)):                     # yer kaldıysa baştan sırayla
        if j not in secilen and dolu + len(birimler[j]) + 3 <= sinir:
            secilen.add(j)
            dolu += len(birimler[j]) + 3
    cikti, onceki = "", -1
    for j in sorted(secilen):
        b = birimler[j] if j or len(birimler[0]) <= 500 else birimler[0][:500] + " …"
        cikti += ("" if not cikti else "\n" if j == onceki + 1 else " …\n") + b
        onceki = j
    return cikti + ("" if onceki == len(birimler) - 1 else " …")


def taslak_girdisi(soru: str, kaynaklar: list[Kaynak], cozumleme: dict | None = None) -> str:
    """Modele verilen girdi (eğitim verisinde de aynı biçim kullanılır)."""
    bloklar = []
    for k in kaynaklar:
        metin = ilgili_parca(k.pasaj.metin, soru)
        durum = "" if k.pasaj.yururlukte else " (ESKİ SÜRÜM)"
        bloklar.append(f"[{k.kid}] {k.etiket}{durum}\n{metin}")
    durum_metni = ""
    if cozumleme:
        olgular = "; ".join(cozumleme.get("olgular") or []) or "—"
        durum_metni = (f"DURUM: personel türü: {cozumleme.get('personel_turu', 'belirsiz')}; olay tarihi: "
                       f"{cozumleme.get('olay_tarihi') or 'belirtilmedi'}; olgular: {olgular}\n")
    return f"SORU: {soru}\n{durum_metni}\nKAYNAK PARÇALARI:\n\n" + "\n\n".join(bloklar)


def dogrulanmis_cikti(cevap: Cevap) -> str:
    """Doğrulama motorundan geçen cevabın model çıktısı biçimi (eğitim hedefi)."""
    def liste(cumleler):
        return [{"metin": c.metin, "kaynaklar": c.kaynaklar} for c in cumleler if c.tur != "yonlendirme"]
    return json.dumps({
        "dogrudan_cevap": cevap.durum != Durum.HUKUM_YOK, "kisa_cevap": liste(cevap.kisa_cevap),
        "uygulama": liste(cevap.uygulama), "adimlar": liste(cevap.adimlar), "dikkat": liste(cevap.dikkat),
        "degerlendirme": liste(cevap.degerlendirme), "guven": cevap.guven, "acik_nokta": cevap.acik_nokta,
    }, ensure_ascii=False)


# ============================================================================ şemalar ve görevler
def _cumle_listesi(en_cok: int, en_az: int = 0) -> dict:
    sema = {"type": "array", "maxItems": en_cok, "items": {"type": "object", "properties": {
        "metin": {"type": "string"}, "kaynaklar": {"type": "array", "items": {"type": "string"}}},
        "required": ["metin", "kaynaklar"]}}
    if en_az:
        sema["minItems"] = en_az
    return sema


SENTEZ_SEMASI = {
    "type": "object",
    "properties": {
        "dogrudan_cevap": {"type": "boolean"},
        "kisa_cevap": _cumle_listesi(3), "uygulama": _cumle_listesi(6), "adimlar": _cumle_listesi(8),
        "dikkat": _cumle_listesi(5), "degerlendirme": _cumle_listesi(3),
        "guven": {"type": "string", "enum": ["kesin", "yoruma_acik", "hukum_yok"]},
        "acik_nokta": {"type": "string"},
    },
    "required": ["dogrudan_cevap", "kisa_cevap", "uygulama", "adimlar", "dikkat", "degerlendirme", "guven",
                 "acik_nokta"],
}

SENTEZ_GOREVI = (
    "Verilen durum ve kaynak parçalarıyla danışman cevabı hazırla. Bölümler: kisa_cevap (sonuç, en fazla 3 cümle); "
    "uygulama (kuralı duruma uygula: her cümlede bir şartı ya da istisnayı bu durumla karşılaştır, örn. 'Şart: … "
    "— Bu durumda: …'); adimlar (kim, neyi, hangi belge/formla yapacak; sıralı); dikkat (süre, istisna, risk); "
    "degerlendirme (kaynakta açıkça yazmayan çıkarım ve yorumların; yeni sayı, süre, madde yazma); guven; "
    "acik_nokta (cevaplanamayan kısım). Her bilgi cümlesinin kaynaklar alanına dayandığı kaynak kimliklerini yaz "
    "(K1, K2…). Alıntıyı harfi harfine ve çift tırnakla yap. dogrudan_cevap=false yalnızca kaynaklarda sorunun "
    "konusunu düzenleyen hiçbir hüküm yoksa yapılır: o zaman en yakın hükümleri dikkat bölümünde an ve acik_nokta'yı "
    "doldur. Eksik bilgi (personel türü, tarih, statü) hükmü ortadan kaldırmaz: dogrudan_cevap=true kalır, kisa_cevap'ı "
    "türe ya da duruma göre koşullu yaz ('657/4-A memuru ise …; 4/B ise …') ve eksik bilgiyi acik_nokta'ya yaz. "
    "dogrudan_cevap=true iken kisa_cevap boş bırakılmaz. Yalnızca istenen JSON'u döndür.")

KILAVUZ_EKI = (
    " Kaynak bir kullanım kılavuzu ise (etiketinde sayfa no 's.' geçer): adimlar'ı kılavuzdaki sırayla yaz; ekran, "
    "menü, düğme ve alan adlarını kılavuzdaki yazımıyla çift tırnak içinde ver (örn. “Kaydet” düğmesine basılır); menü "
    "yolunu 'A > B > C' biçiminde yaz; kılavuzda geçmeyen hiçbir ekran, menü ya da düğme adı yazma. İşlemi kullanıcı "
    "kendisi yapar: program sisteme girmez. Hata iletisi soruluyorsa kılavuzda o iletiye karşılık gelen çözümü yaz; "
    "yoksa acik_nokta'ya kılavuzda bulunamadığını yaz.")


_BAGLAM = [re.compile(d, re.IGNORECASE) for d in (
    r"\([^()]*\b(?:örn|örneğin|ör|vb|vs|gibi)\b[^()]*\)",              # (örn. satın alma), (personel, maaş vb.)
    r"\b\w+(?:\s+\w+)?\s+(?:veya|ya da|ve)\s+\w+(?:\s+\w+)?\s+gibi(?:\s+(?:genel\s+)?idari)?(?:\s+birim\w*)?",
    r"\b(?:satın\s+alma|yazı\s+işleri|personel|maaş|tahakkuk|özlük|muhasebe|genel\s+idari|idari)\s+"
    r"(?:birim|servis|şube|müdürlü|daire)\w*",
    r"\b(?:üniversitemiz|kurumumuz|birimimiz)\w*",
    r"\b(?:çalışan|görev\s+yapan|görevli)\s+(?:idari\s+)?personel\w*",
    r"\bidari\s+personel\w*(?:\s+olarak)?")]


def cekirdek_soru(soru: str) -> str:
    """Sorunun bağlamı (soranın birimi, örnek birimler) çıkarılmış hâli: "Satın alma veya yazı işleri gibi
    birimlerde çalışan personelimiz için madde 40'taki ek günler uygulanır mı?" → "... madde 40'taki ek günler
    uygulanır mı?". Birim adı geçince kelime araması o birimin görev tanımlarına kayıyordu; asıl soru kelimeyle
    bu hâliyle, anlamca tamamıyla aranır. Değişmiyorsa ya da geriye az sözcük kalıyorsa boş."""
    s = soru or ""
    for d in _BAGLAM:
        s = d.sub(" ", s)
    s = re.sub(r"\s+", " ", s).strip(" ,;")
    return s if s != (soru or "").strip() and len(re.findall(r"\w{4,}", s)) >= 3 else ""


_AILE = re.compile(r"(TOGÜ\.[^.]+)\.")
_SOZCUK4 = re.compile(r"[0-9a-z]{4,}")


def _aile(p: Pasaj) -> str | None:
    """Kurum belgesinin ailesi (TOGÜ.GÖR = görev tanımları, TOGÜ.FRM = formlar). Mevzuat maddeleri ve kılavuz
    bölümleri aile sınırına girmez (bir kanunun ya da kılavuzun birkaç maddesi birlikte gerekebilir)."""
    m = _AILE.match(p.belge_kimlik)
    return m.group(1) if m else None


def cesitle(adaylar: list[Pasaj], n: int, sabit: int = 0, aile_siniri: int = 2, benzerlik: float = 0.85) -> list[Pasaj]:
    """Sıralı adaylardan n tanesi: ilk 'sabit' tanesi koşulsuz; sonra aynı kurum belgesi ailesinden en fazla
    aile_siniri tane ve metni seçilmiş birinin neredeyse aynısı olan (kalıp belge, yinelenen bölüm) atlanır.
    Yer kalırsa atlananlar sırasıyla eklenir; sıralama bozulmaz, yalnız tekrar eden kalıp geri çekilir."""
    secilen: list[Pasaj] = []
    atlanan: list[Pasaj] = []
    sayac: dict[str, int] = {}
    kumeler: list[set[str]] = []
    for i, p in enumerate(adaylar):
        if len(secilen) >= n:
            break
        a = _aile(p)
        kume = set(_SOZCUK4.findall(katla(p.metin[:3000])))
        if i >= sabit:
            # Anlam aramasının da bulduğu belge kalıp kopyası değildir, aile sınırına girmez (tarama testinde
            # sınır, anlamca 1.–4. sıradaki doğru görev tanımını/formu geri çekiyordu)
            ayni_aile = a is not None and sayac.get(a, 0) >= aile_siniri and not getattr(p, "anlam", 0.0)
            kopya = any(len(kume & x) >= benzerlik * max(1, len(kume | x)) for x in kumeler if kume and x)
            if ayni_aile or kopya:
                atlanan.append(p)
                continue
        secilen.append(p)
        kumeler.append(kume)
        if a is not None:
            sayac[a] = sayac.get(a, 0) + 1
    return secilen + atlanan[:max(0, n - len(secilen))]


_ANILAN = re.compile(
    r"(?:(?P<kanun>\d{3,4})\s+sayılı\s+(?:(?!\d{3,4}\s+sayılı)[^.;:\n]){0,90}?)?(?<![\d/.])(?P<tur>(?:ek|geçici|gecici)\s+)?"
    r"(?P<madde>\d{1,3})(?:\s*/\s*(?P<harf>[A-ZÇĞİÖŞÜa-zçğıöşü])(?![\wçğıöşü]))?"
    r"\s*['’]?\s*(?:inci|ıncı|uncu|üncü|nci|ncı|ncu|ncü|ci|cı|cu|cü)?\s+madde",
    re.IGNORECASE)
_KANUN = re.compile(r"(?<!\d)(\d{3,4})\s+sayılı", re.IGNORECASE)


def anilan_maddeler(metin: str) -> list[tuple[str, str]]:
    """Metinde açıkça anılan maddeler: [(kanun no, madde no)] ("657", "68/B"), ("2547", "Geçici 5").
    Kanun adı anılmadan geçen madde ("mezkur Kanununun 103 üncü maddesi") metinde tek bir kanun anılıyorsa ona
    bağlanır; birden çok kanun varsa belirsizdir, atlanır."""
    kanunlar = list(dict.fromkeys(_KANUN.findall(metin or "")))
    sonuc: list[tuple[str, str]] = []
    for m in _ANILAN.finditer(metin or ""):
        kanun = m.group("kanun") or (kanunlar[0] if len(kanunlar) == 1 else "")
        if not kanun:
            continue
        no = m.group("madde")
        tur = katla(m.group("tur") or "").strip()
        if tur == "ek":
            no = f"Ek {no}"
        elif tur:
            no = f"Geçici {no}"
        elif m.group("harf"):
            no = f"{no}/{m.group('harf').upper()}"
        if (kanun, no) not in sonuc:
            sonuc.append((kanun, no))
    return sonuc


def sentez_gorevi(kaynaklar: list[Kaynak]) -> str:
    """Sentez görevi; kaynaklar arasında kullanım kılavuzu varsa kılavuz kuralları eklenir."""
    if any(k.pasaj.belge_turu in ("kilavuz", "kilavuz_yerel") for k in kaynaklar):
        return SENTEZ_GOREVI + KILAVUZ_EKI
    return SENTEZ_GOREVI


ELESTIRI_SEMASI = {
    "type": "object",
    "properties": {
        "sorunlar": {"type": "array", "maxItems": 5, "items": {"type": "object", "properties": {
            "tur": {"type": "string", "enum": ["eksik_alt_soru", "atlanan_sart", "yanlis_varsayim", "asiri_kesinlik",
                                               "eksik_adim", "kaynak_eksik", "diger"]},
            "aciklama": {"type": "string"}, "arama_terimleri": {"type": "array", "items": {"type": "string"},
                                                                "maxItems": 5}},
            "required": ["tur", "aciklama"]}},
        "karar": {"type": "string", "enum": ["iyi", "duzeltilmeli"]},
    },
    "required": ["sorunlar", "karar"],
}

ELESTIRI_GOREVI = (
    "Bağımsız bir denetçi olarak aşağıdaki taslak cevabı, durum ve kaynaklarla karşılaştır. Şunları ara: "
    "cevaplanmayan alt soru, atlanan şart ya da istisna, yanlış varsayılan statü/tarih, kaynağın desteklemediği "
    "kesinlik, eksik ya da uygulanamaz adım, cevap için gerekli olup kaynaklarda bulunmayan hüküm (kaynak_eksik; "
    "arama terimlerini yaz). Yeni bilgi ekleme; yalnızca sorunları yaz. Sorun yoksa karar='iyi'.")

DUZELTME_GOREVI = (
    "Aşağıdaki taslağı, denetçinin bulduğu sorunlara ve sınamada çıkarılan cümlelere göre düzelt. Yalnızca sorunlu "
    "kısımları değiştir; kaynaklarda olmayan bilgi ekleme; çıkarılan cümlenin yerine kaynakta karşılığı olan bir "
    "cümle koy ya da onu hiç yazma. " + SENTEZ_GOREVI)


class CevapHatti:
    # Anlam aramasının ilk sonucunun kelime aramasının birincisine oranı ve her sırada azalması
    ANLAM_BAS, ANLAM_ADIM = 0.85, 0.05

    @property
    def sinanan_ders(self) -> int | None:
        """Gelişim döngüsünde geçici olarak etkin sayılan aday ders; yalnız sınavı yürüten iş parçacığında geçerli."""
        return getattr(self._yerel, "ders", None)

    @sinanan_ders.setter
    def sinanan_ders(self, deger: int | None) -> None:
        self._yerel.ders = deger

    def __init__(self, kutuphane: Kutuphane, dogrulama: DogrulamaMotoru,
                 model: DilModeli | None = None,
                 cevrimici: list[Saglayici] | None = None,
                 yargi: list[Saglayici] | None = None,
                 depo=None, cevrimici_mi: Callable[[], bool] = lambda: True,
                 ogrenme=None, siralayici=None, strateji=None, dersler=None, anlam=None, rehber=None):
        self.kutuphane = kutuphane
        self.dogrulama = dogrulama
        self.model = model or BosModel()
        self.cevrimici = cevrimici or []
        self.yargi = yargi or []
        self.depo = depo
        self.cevrimici_mi = cevrimici_mi
        self.ogrenme = ogrenme          # öğrenilmiş terimler, kaynak puanları, örnek hafıza
        self.siralayici = siralayici    # her gece kendini eğiten sıralayıcı
        self.strateji = strateji        # yordam ayarları (çekirdek strateji deposu)
        self.dersler = dersler          # ders hafızası
        self.anlam = anlam              # anlam dizini (vektör araması)
        self.rehber = rehber            # sistem rehberi (kullanım kılavuzları)
        self.yeniden = None             # yeniden sıralama modeli (yz/siralama.py); yoksa arama sırası kullanılır
        self._yerel = threading.local()          # gelişim sınavına özel durum (kullanıcı soruları etkilenmez)

    # ------------------------------------------------------------------ ayar ve ders erişimi
    def ayar(self, yordam: str, ad: str):
        if self.strateji is not None:
            return self.strateji.deger(yordam, ad)
        return next(a.varsayilan for a in _yordam_tanimi(yordam).ayarlar if a.ad == ad)

    def _dersler(self, istek: str, yordamlar: tuple[str, ...]) -> list[str]:
        if self.dersler is None:
            return []
        try:
            return self.dersler.ilgili(istek, yordamlar, n=int(self.ayar("ders", "ders_siniri")),
                                       ek_kimlik=self.sinanan_ders)
        except Exception:  # noqa: BLE001 - ders hafızası okunamazsa ders kullanılmaz
            return []

    def _model_cagir(self, sistem: str, kullanici: str, sema: dict, max_tokens: int, sicaklik: float,
                     dusunme: bool = False, iz: dict | None = None) -> dict | None:
        """Akışlı istek: yavaş işlemcide 1400 belirteçlik bir taslak tek parça beklenirse bağlantı zaman aşımına
        düşüyordu (27–28 Aralık işlemci sınavlarında gerekçesiz cevapların kaynağı); akışta belirteçler geldikçe
        bağlantı canlı kalır. Yarım kalan JSON'un tamamlanmış kısmı kurtarılır. iz: başarısızlığın nedeni."""
        mesajlar = [{"role": "system", "content": sistem}, {"role": "user", "content": kullanici}]
        try:
            try:
                cikti = self.model.sohbet(mesajlar, max_tokens=max_tokens, sicaklik=sicaklik, json_mod=True,
                                          json_sema=sema, dusunme=dusunme, akis=lambda _p: None)
            except TypeError:
                try:
                    cikti = self.model.sohbet(mesajlar, max_tokens=max_tokens, sicaklik=sicaklik, json_mod=True,
                                              json_sema=sema, dusunme=dusunme)
                except TypeError:                 # sade arayüzlü modeller
                    cikti = self.model.sohbet(mesajlar, max_tokens=max_tokens, sicaklik=sicaklik, json_mod=True)
        except Exception as e:  # noqa: BLE001 - model hatasında kural tabanlı yola düşülür
            if iz is not None:
                iz["bos_cikti"] = f"{type(e).__name__}: {str(e)[:100]}"
            return None
        veri = json_cikar(cikti)
        if veri is None:
            veri = kesik_json_onar(cikti)
            if iz is not None:
                iz["onarildi" if veri is not None else "bos_cikti"] = f"bozuk JSON, {len(cikti or '')} karakter"
        return veri

    # ------------------------------------------------------------------ ana giriş
    def cevapla(self, soru: str, mod: str = "derin", ilerleme: IlerlemeFn | None = None,
                kayit: bool = True, baglam: SohbetBaglami | None = None, yalniz_tarama: bool = False) -> Cevap:
        """kayit=False: öz değerlendirme gibi iç kullanımlarda olay ve takip kaydı yapılmaz.
        yalniz_tarama=True: kaynaklar seçilince durur (cevap yazılmaz; hızlı tarama testi için)."""
        bas = time.time()
        istek = metni_maskele(soru)                                  # KABUL: kişisel veri maskelenir
        cevap = Cevap(soru=istek, mod=mod, model_kullanildi=self.model.hazir)
        dk = DusunceKaydi()
        bildir = ilerleme or (lambda a, t, m: None)

        def adim(no: int, mesaj: str) -> None:
            cevap.ilerleme.append(f"{no}/{TOPLAM_ADIM} · {mesaj}")
            bildir(no, TOPLAM_ADIM, mesaj)

        # 1) ANLAMA + NETLEŞTİRME (+ kart ve banka)
        adim(1, "Soru çözümleniyor (durum, statü, alt sorular)")
        dersler = self._dersler(istek, ("anlama", "netlestirme", "sentez", "yordama", "elestirme"))
        cevap.kullanilan_dersler = dersler
        coz = durumu_coz(istek, self.model, baglam, [d for d in dersler][:3])
        cevap.cozumleme = coz.sozluk()
        dk.ekle("anla", f"Konu: {coz.konu[:80]}", f"statü: {coz.personel_turu}; zorluk: {coz.zorluk}"
                + (f"; tarih: {coz.olay_tarihi}" if coz.olay_tarihi else ""))
        sinir = int(self.ayar("netlestirme", "soru_siniri"))
        cevap.netlestirme = [e.soru for e in coz.eksik][:sinir]
        if cevap.netlestirme:
            dk.ekle("netlestir", "Cevabı değiştiren eksik bilgi var", "; ".join(e.bilgi for e in coz.eksik[:sinir]))
        alt_sorular = [s for s in coz.alt_sorular if s][: int(self.ayar("anlama", "alt_soru_siniri"))] or [istek]
        dk.ekle("planla", f"{len(alt_sorular)} alt soru", " | ".join(a[:60] for a in alt_sorular))

        havuz: dict[int, Pasaj] = {}
        adimlar_karttan: list[Cumle] = []
        self._kart_ve_banka(istek, havuz, adimlar_karttan, cevap)

        # 2) TARAMA
        adim(2, "Yerel kütüphanede taranıyor (kelime ve anlam)")
        ek = genislet(istek) + list(coz.terimler)
        if self.ogrenme is not None:
            ek += self.ogrenme.ogrenilmis_terimler(istek)
        n_aday = int(self.ayar("tarama", "aday_sayisi"))
        # Soranın birimi ("satın alma veya yazı işleri gibi birimlerde çalışan personelimiz") kelime aramasını o
        # birimin görev tanımlarına çekiyordu: sorunun kendisi kelimeyle bağlamsız, anlamca tamamıyla aranır
        cekirdek = cekirdek_soru(istek)
        self._tara(istek, ek, havuz, n_aday, kelime_sorgusu=cekirdek or None)
        for alt in [a for a in alt_sorular if a != istek]:
            self._tara(alt, ek, havuz, n_aday)
        self._baslik_tara(istek, havuz)
        self._konu_tara(istek, havuz, cevap)
        sabit = self._anilan_maddeler(istek, havuz)
        kilavuzdan = self._kilavuz_tara(istek, havuz, sabit)
        cevap.tarama["sabit"] = sabit
        dk.ekle("arastir", f"Taramada {len(havuz)} aday hüküm" + (f" ({kilavuzdan} kılavuz bölümü)" if kilavuzdan else ""))

        yeterli = self._dogrudan_mi(istek, havuz)
        if mod == "hizli" and not yeterli:
            mod = cevap.mod = "derin"   # kendiliğinden derin araştırmaya geç
        derin = mod == "derin" or not yeterli

        # 3) ATIF ZİNCİRİ
        derinlik = int(self.ayar("tarama", "atif_derinligi"))
        if derin and derinlik > 0:
            adim(3, "Atıf zinciri izleniyor")
            for p in sorted(havuz.values(), key=lambda x: -x.skor)[:3]:
                for q in self.kutuphane.atif_zinciri(p):
                    q.skor = p.skor * 0.6
                    havuz.setdefault(q.madde_id, q)
        else:
            adim(3, "Atıf zinciri gerekmedi")

        # 4) BULMA
        if derin and bool(self.ayar("bulma", "canli_arama")) and (self.cevrimici or self.yargi) and self.cevrimici_mi():
            adim(4, "Resmî kaynaklarda canlı arama yapılıyor")
            terimler = list(coz.terimler)
            eklenen = self._saglayicilari_calistir(self.cevrimici + self.yargi, istek, terimler)
            if eklenen:
                for alt in [istek] + alt_sorular[1:]:
                    self._tara(alt, ek, havuz, n_aday)
            dk.ekle("arastir", f"Canlı arama: {eklenen} yeni belge")
        else:
            cevap.cevrimdisi = derin and not self.cevrimici_mi()
            adim(4, "Canlı arama atlandı" + (" (çevrimdışı)" if cevap.cevrimdisi else " (gerekmedi)"))

        # 5) SEÇME + ANALİZ
        adim(5, "Kanıtlar seçiliyor ve çözümleniyor")
        self._sec(istek, havuz, cevap)
        # Teşhis: yanlış madde gösterildiğinde doğru madde hiç bulunmadı mı, bulunup sunulmadı mı, sunulup
        # kullanılmadı mı? (sınav ayrıntısı; cevabı etkilemez)
        cevap.tarama.update({"havuz": [f"{p.belge_kimlik}/{p.madde_no}" for p in
                                       sorted(havuz.values(), key=lambda x: -x.skor)[:60]],
                             "sunulan": [f"{k.pasaj.belge_kimlik}/{k.pasaj.madde_no}" for k in cevap.kaynaklar]})
        if yalniz_tarama:
            return cevap
        dk.ekle("arastir", f"{len(cevap.kaynaklar)} kaynak seçildi",
                ", ".join(k.etiket for k in cevap.kaynaklar[:4]))
        dogrudan = self._dogrudan_mi(istek, havuz)

        # 6) YORDAMA + SENTEZ
        adim(6, "Kural duruma uygulanıyor ve cevap yazılıyor")
        # Teşhis (muhakeme ilkesi): doğrudan hükümlü cevabın gerekçe (uygulama) bölümü hangi adımda boş kaldı?
        iz = cevap.tarama.setdefault("muhakeme", {})
        if cevap.kaynaklar and self.model.hazir:
            self._model_ile_sentez(cevap, dogrudan, coz.zorluk, dersler)
            iz["taslak"] = len(cevap.uygulama)
            dk.ekle("uygula", "Model taslağı hazırladı",
                    f"{len(cevap.kisa_cevap)} sonuç, {len(cevap.uygulama)} gerekçe cümlesi")
        elif cevap.kaynaklar and dogrudan:
            self._alintiya_dayali_taslak(cevap)
            dk.ekle("uygula", "Alıntıya dayalı taslak (dil modeli yok)")
        cevap.adimlar = cevap.adimlar or adimlar_karttan
        self._belgeleri_bul(cevap)

        # 7) SINAMA → ELEŞTİRME → DÜZELTME → YENİDEN İŞLEME
        adim(7, "Sınanıyor, eleştiriliyor ve düzeltiliyor")
        secilen = list(cevap.kaynaklar)                 # sınama kullanılmayanları ayıklar; düzeltme hepsini görmeli
        self.dogrulama.dogrula(cevap)
        cikan = cevap.denetim.get("cikarilanlar", [])
        iz["sinama"] = len(cevap.uygulama)
        silinen = [c.get("test", "") for c in cikan if c.get("bolum") == "uygulama"]
        if silinen:
            iz["sinama_testleri"] = {t: silinen.count(t) for t in sorted(set(silinen))}
        dk.ekle("denetle", f"Sınama: {cevap.durum.value}",
                f"{len(cikan)} cümle çıkarıldı" if cikan else "tüm cümleler geçti")
        if self.model.hazir and cevap.kaynaklar and mod == "derin":
            self._elestir_duzelt(cevap, coz, dersler, dk, ek, havuz, n_aday, secilen)
            iz["duzeltme"] = len(cevap.uygulama)
        if cevap.durum == Durum.HUKUM_YOK and dogrudan and self.model.hazir and secilen:
            # Model doğrudan hükmü kaçırdı ya da cümleleri sınamadan geçemedi: soruyu doğrudan karşılayan
            # madde varken "hüküm yok" denmez; alıntıya dayalı cevaba dönülür ve yeniden sınanır.
            cevap.kaynaklar = list(secilen)
            cevap.kisa_cevap, cevap.uygulama, cevap.adimlar, cevap.dikkat = [], [], [], []
            cevap.degerlendirme, cevap.guven, cevap.acik_nokta = [], "", ""
            self._alintiya_dayali_taslak(cevap)
            cevap.adimlar = adimlar_karttan
            self.dogrulama.dogrula(cevap)
            cevap.denetim["alintiya_donus"] = True       # model sınavlarında modelin kendi başarısı sayılmaz
            iz["alinti"] = True
            if iz.get("red") and cevap.durum == Durum.DOGRULANDI:
                # 2 Ocak 2027 sınavı: model 'hüküm yok' dediği halde alıntılanan maddelerin %42'si beklenen madde değildi
                cevap.guven = "yoruma_acik"
                cevap.acik_nokta = ("Aşağıdaki madde soruya en yakın hükümdür; yapay zekâ bu maddenin sorunuzu doğrudan "
                                    "karşıladığından emin olamadı. Uygulamadan önce maddeyi okuyup ilgili birimden teyit edin.")
            dk.ekle("denetle", "Model doğrudan hükmü karşılayamadı", "alıntıya dayalı cevaba dönüldü ve yeniden sınandı")

        if cevap.durum == Durum.HUKUM_YOK:
            self._hukum_yok(cevap, takip=kayit)
            dk.ekle("sun", "Doğrudan hüküm yok", "kesin olanlar, en yakın hüküm, somut yol ve takip verildi")
        else:
            dk.ekle("sun", f"Sonuç: {cevap.durum.value}", f"güven: {cevap.guven}")
        cevap.dusunce = dk.satirlar()
        cevap.sure_sn = round(time.time() - bas, 2)
        if kayit and self.dersler is not None and cevap.denetim.get("cikarilanlar"):
            try:                                               # ders çıkarma yordamının girdisi (gece işlenir)
                self.dersler.hata_kaydet(istek, [f"[{c['test']}] {c['metin'][:160]} — {c['neden'][:120]}"
                                                 for c in cevap.denetim["cikarilanlar"]])
            except Exception:  # noqa: BLE001
                pass
        if kayit and self.ogrenme is not None:
            try:
                cevap.olay_id = self.ogrenme.olay_kaydet(
                    cevap, taslak_girdisi(cevap.soru, cevap.kaynaklar, cevap.cozumleme), dogrulanmis_cikti(cevap))
            except Exception:  # noqa: BLE001 - kayıt hatası cevabı engellemez
                pass
        return cevap

    # ------------------------------------------------------------------ yordam yardımcıları
    def _kart_ve_banka(self, istek: str, havuz: dict[int, Pasaj], adimlar_karttan: list[Cumle], cevap: Cevap) -> None:
        kart_dayanak: list[str] = []
        for kart in self.kutuphane.kart_ara(istek):
            icerik = json.loads(kart["icerik"])
            kart_dayanak.extend(json.loads(kart["dayanak"]))
            for a in icerik.get("adimlar", []):
                adimlar_karttan.append(Cumle(a.get("metin", ""), a.get("kaynaklar", []), "adim"))
            for f in icerik.get("formlar", []):
                cevap.belgeler.append(BelgeRef(f.get("kod", ""), f.get("ad", ""), f.get("url", "")))
        for sc in self.kutuphane.soru_cevap_ara(istek):
            if sc and sc["durum"] == "dogrulandi":
                kart_dayanak.extend(json.loads(sc["dayanak"]))
        for ref in kart_dayanak:
            if "/" in ref:
                kimlik, no = ref.rsplit("/", 1)
                p = self.kutuphane.madde_getir(kimlik, no)
                if p:
                    p.skor = max(p.skor, 50.0)
                    havuz[p.madde_id] = p

    def _baslik_tara(self, istek: str, havuz: dict[int, Pasaj], limit: int = 3) -> None:
        """Madde başlığı soruda geçen hükümler ("yıllık izin süresi" → "Yıllık izin süreleri", "mehil müddeti")
        havuzun üst sırasına girer: başlık, hükmün konusunun mevzuattaki adıdır. Kanunu soruda anılanlar önce."""
        try:
            eslesen = self.kutuphane.basligi_gecen_maddeler(istek, limit)
        except Exception:  # noqa: BLE001 - başlık dizini yoksa tarama yeter
            return
        tavan = max((p.skor for p in havuz.values()), default=1.0) or 1.0
        for i, p in enumerate(eslesen):
            p = havuz.setdefault(p.madde_id, p)
            p.skor = max(p.skor, tavan * (1.0 if i == 0 else 0.85))

    KONU_REHBERI = False      # ölçülmeden açılmaz (Kaggle tarama denemesi: "konu rehberi")

    def _konu_tara(self, istek: str, havuz: dict[int, Pasaj], cevap: Cevap) -> None:
        """Sık sorulan konunun bilinen maddeleri aday listesine girer (library/konu_rehberi: yalnız yol gösterir,
        metin vermez). Maddeyi yine sıralama ve model seçer."""
        if not self.KONU_REHBERI:
            return
        from ..library.konu_rehberi import belge_ipuclari, hukumler
        tavan = max((p.skor for p in havuz.values()), default=1.0) or 1.0
        bulunan = hukumler(istek, self.kutuphane)
        for i, (_, p) in enumerate(bulunan):
            p = havuz.setdefault(p.madde_id, p)
            p.skor = max(p.skor, tavan * (0.95 if i == 0 else 0.85))
        belgeler = belge_ipuclari(istek)
        for b in belgeler:
            for p in sorted((p for p in havuz.values() if p.belge_kimlik == b), key=lambda x: -x.skor)[:2]:
                p.skor = max(p.skor, tavan * 0.85)
        cevap.tarama["konu"] = [ad for ad, _ in bulunan] + belgeler

    def _anilan_maddeler(self, istek: str, havuz: dict[int, Pasaj]) -> list[int]:
        """Soruda açıkça anılan maddeler ("2547 sayılı Kanunun 39 uncu maddesi", "68/B maddesi") havuza girer ve
        modele sunulan kaynakların başına sabitlenir: kullanıcının sorduğu madde aramada kaybolmamalı."""
        sabit: list[int] = []
        tavan = max((p.skor for p in havuz.values()), default=1.0) or 1.0
        for kanun, madde in anilan_maddeler(istek)[:4]:
            p = self.kutuphane.kanun_maddesi(kanun, madde)
            if p is None or not p.yururlukte:
                continue
            p = havuz.setdefault(p.madde_id, p)
            p.skor = max(p.skor, tavan)
            if p.madde_id not in sabit:
                sabit.append(p.madde_id)
        return sabit

    def _kilavuz_tara(self, istek: str, havuz: dict[int, Pasaj], sabit: list[int] | None = None) -> int:
        """Soru bir sistemin kullanımıyla ilgiliyse o sistemin kılavuz bölümlerini havuza ekler (en iyi iki bölüm
        seçimde üst sıraya gelecek kadar öne alınır; mevzuat kaynaklarının yerini almaz). Başlığı soruda birebir
        geçen bölüm ("“Olur Evrak Yaz” nasıl yapılır") sunulan kaynaklara sabitlenir."""
        if self.rehber is None:
            return 0
        try:
            from ..rehber import kullanim_sorusu_mu
            s, kalip = kullanim_sorusu_mu(istek)
            if s is None and not kalip:
                return 0
            basliktan = self.rehber.baslik_eslesenleri(istek, s.kimlik if s is not None else None)
            bolumler = self.rehber.ara(istek, s.kimlik if s else None, limit=4)
        except Exception:  # noqa: BLE001 - rehber yoksa mevzuat taraması yeter
            logging.getLogger(__name__).warning("Kılavuz taraması yapılamadı", exc_info=True)
            return 0
        tavan = max((p.skor for p in havuz.values()), default=1.0) or 1.0
        for i, p in enumerate(basliktan):
            p = havuz.setdefault(p.madde_id, p)
            p.skor = max(p.skor, tavan * (1.1 - 0.02 * i))
            if sabit is not None and i < 2 and p.madde_id not in sabit:
                sabit.append(p.madde_id)
        if not bolumler and not basliktan:
            return 0
        for i, p in enumerate(bolumler):
            p = havuz.setdefault(p.madde_id, p)          # havuzda varsa onun puanı yükselir
            if s is not None and kalip and i < 2:
                p.skor = max(p.skor, tavan * (1.05 - 0.1 * i))
        return len({p.madde_id for p in basliktan + bolumler})

    def _tara(self, sorgu: str, ek: list[str], havuz: dict[int, Pasaj], n_aday: int,
              kelime_sorgusu: str | None = None) -> None:
        """kelime_sorgusu: kelime araması için sorunun bağlamı çıkarılmış hâli (anlam araması sorunun tamamıyla)."""
        sinir = max(4, n_aday // 2 + 2)
        # İki kat aday alınıp çeşitlendirilir: birim adı geçen her soruda aynı kalıptan görev tanımları
        # ("satın alma personeli") kelime adaylarının hepsini kaplamasın
        kelime = cesitle(self.kutuphane.ara(kelime_sorgusu or sorgu, limit=sinir * 2, ek_terimler=ek), sinir)
        for p in kelime:
            havuz.setdefault(p.madde_id, p)
        if self.anlam is None:
            return
        try:
            agirlik = float(self.ayar("tarama", "anlam_agirligi"))
            k = max(0, round(n_aday * agirlik))
            if not k:
                return
            taban = max((p.skor for p in kelime), default=5.0)
            # Sıra temelli birleştirme: anlam aramasının ilk sonucu kelime aramasının ilk sonuçları arasına girer
            # (benzerlik × taban ile anlamın birinci sonucu bile 6.–10. sıraya düşüyordu; tarama testinde
            # ıskalanan doğru kaynakların çoğu anlam aramasında ilk 5'teydi). Kelime aramasının birincisinin hemen
            # altında kalır: tam ağırlıkta sorudaki sözcükleri birebir taşıyan kaynağı birinciliktan düşürüyordu.
            # İkisinin de bulduğu öne geçer.
            for sira, (madde_id, benzerlik) in enumerate(self.anlam.ara(sorgu, k)):
                agirlik = taban * max(0.45, self.ANLAM_BAS - self.ANLAM_ADIM * sira)
                if madde_id in havuz:
                    p = havuz[madde_id]
                    p.anlam = max(p.anlam, benzerlik)
                    p.skor = max(p.skor, agirlik) + 0.1 * taban
                    continue
                p = self.kutuphane.pasaj_getir(madde_id, agirlik)
                if p and p.yururlukte:
                    p.anlam = benzerlik
                    havuz[madde_id] = p
        except Exception:  # noqa: BLE001 - anlam araması yoksa kelime araması yeter
            return

    def _sec(self, istek: str, havuz: dict[int, Pasaj], cevap: Cevap) -> None:
        if self.siralayici is not None and self.siralayici.aktif:
            self.siralayici.uygula(istek, list(havuz.values()))
        elif self.ogrenme is not None:
            self.ogrenme.siralamayi_ayarla(list(havuz.values()))
        for p in havuz.values():                                # anlam yakınlığı küçük bir katkı verir
            if p.anlam and not getattr(p, "anlam_eklendi", False):   # yeniden seçimde ikinci kez eklenmez
                p.skor += p.anlam * 2.0
                p.anlam_eklendi = True
        n = int(self.ayar("secme", "sunulacak_kaynak"))
        # Soruda anılan madde ve başlığı soruda geçen kılavuz bölümü başta (sıralayıcı geride bıraksa da)
        sabit = [havuz[i] for i in (cevap.tarama or {}).get("sabit", []) if i in havuz][:max(2, n // 2)]
        sabit_id = {p.madde_id for p in sabit}
        kalan = sorted((p for p in havuz.values() if p.madde_id not in sabit_id),
                       key=lambda x: (x.belge_turu in ("emsal", "ipucu"), -x.skor))
        if self.yeniden is not None and self.yeniden.hazir:
            # Sistem kılavuzu bölümleri yerinde kalır (kullanım soruları ayrı ölçülür); maddeler soruya göre yeniden dizilir
            kilavuz = [p for p in sabit if p.belge_kimlik.startswith("KLV:")]
            dizilecek = [p for p in sabit if p not in kilavuz] + kalan
            sira = self.yeniden.diz(cevap.soru or istek, [f"{p.belge_baslik} {p.baslik}\n{ilgili_parca(p.metin, cevap.soru or istek, 600)}"
                                                           for p in dizilecek[:20]])
            sabit, kalan = kilavuz, [dizilecek[i] for i in sira] + dizilecek[20:]
        sirali = cesitle(sabit + kalan, max(n, 10), sabit=len(sabit))
        cevap.tarama["sirali"] = [f"{p.belge_kimlik}/{p.madde_no}" for p in sirali]     # ölçüm: kaynak sayısı etkisi
        pasajlar = cesitle(sabit + kalan, n, sabit=len(sabit))
        cevap.kaynaklar = [Kaynak(f"K{i}", p) for i, p in enumerate(pasajlar, 1)]

    def _dogrudan_mi(self, soru: str, havuz: dict[int, Pasaj]) -> bool:
        if not havuz:
            return False
        en_iyi = max(havuz.values(), key=lambda p: p.skor)
        if en_iyi.skor >= 50:   # onaylı kart / soru-cevap dayanağı
            return True
        kapsama = max(_kapsama(soru, p.baslik + " " + p.metin) for p in havuz.values())
        return kapsama >= 0.6 or max((p.anlam for p in havuz.values()), default=0.0) >= 0.75

    def _saglayicilari_calistir(self, saglayicilar: list[Saglayici], soru: str, terimler: list[str]) -> int:
        toplam = 0
        for s in saglayicilar:
            try:
                toplam += s.ara(soru, terimler)
            except Exception:  # noqa: BLE001 - bir sağlayıcının hatası diğerlerini durdurmaz
                continue
        return toplam

    def _alintiya_dayali_taslak(self, cevap: Cevap) -> None:
        """Model yokken: en ilgili maddeden soruyla örtüşen cümleleri alıntılar."""
        k1 = cevap.kaynaklar[0]
        cevap.kisa_cevap.append(Cumle(f"Sorunuzla en ilgili hüküm: {k1.etiket}.", [k1.kid], "bilgi"))
        cumleler = _cumlelere_bol(k1.pasaj.metin)
        puanli = sorted(cumleler, key=lambda c: -_kapsama(cevap.soru, c))[:2]
        for c in sorted(puanli, key=cumleler.index):
            alinti = c if len(c) <= 420 else c[:417].rsplit(" ", 1)[0] + "…"
            if alinti.endswith("…"):
                cevap.kisa_cevap.append(Cumle(alinti, [k1.kid], "alinti"))
            else:
                cevap.kisa_cevap.append(Cumle(f"“{alinti}”", [k1.kid], "alinti"))
        for k in cevap.kaynaklar[1:3]:
            if _kapsama(cevap.soru, k.pasaj.metin) >= 0.5:
                cevap.dikkat.append(Cumle(f"İlgili diğer hüküm: {k.etiket}.", [k.kid], "bilgi"))

    def _sentez_sistemi(self, gorev: str, dersler: list[str]) -> str:
        sistem = sistem_cekirdegi(gorev)
        if dersler:
            sistem += "\n\nGEÇMİŞ DERSLER (yöntem; kaynakların yerine geçmez):\n" + "\n".join(f"- {d}" for d in dersler)
        return sistem

    def _taslagi_uygula(self, cevap: Cevap, veri: dict) -> None:
        def oku(liste, tur: str) -> list[Cumle]:
            sonuc = []
            for o in liste or []:
                if isinstance(o, dict) and o.get("metin"):
                    sonuc.append(Cumle(str(o["metin"]).strip(), [str(x) for x in o.get("kaynaklar", [])], tur))
            return sonuc

        cevap.guven = str(veri.get("guven") or "")
        cevap.degerlendirme = oku(veri.get("degerlendirme"), "degerlendirme")
        if veri.get("dogrudan_cevap") is False:
            cevap.acik_nokta = str(veri.get("acik_nokta") or "")
            cevap.kisa_cevap, cevap.uygulama, cevap.adimlar = [], [], []
            cevap.dikkat = oku(veri.get("kisa_cevap"), "bilgi") + oku(veri.get("dikkat"), "bilgi")
            return
        cevap.kisa_cevap = oku(veri.get("kisa_cevap"), "bilgi")
        cevap.uygulama = oku(veri.get("uygulama"), "bilgi")
        cevap.adimlar = oku(veri.get("adimlar"), "adim")
        cevap.dikkat = oku(veri.get("dikkat"), "bilgi")
        cevap.acik_nokta = str(veri.get("acik_nokta") or "")

    def _model_ile_sentez(self, cevap: Cevap, dogrudan: bool, zorluk: str, dersler: list[str]) -> None:
        sistem = self._sentez_sistemi(sentez_gorevi(cevap.kaynaklar), dersler)
        n_ornek = int(self.ayar("sentez", "ornek_sayisi"))
        if self.ogrenme is not None and n_ornek:
            for o in self.ogrenme.benzer_ornekler(cevap.soru, n_ornek):
                sistem += f"\n\nÖRNEK (doğrulanmış önceki cevap; yalnızca biçim için):\nSORU: {o['soru']}\nCEVAP: {o['cikti']}"
        dusun = bool(self.ayar("yordama", "dusunme_kipi")) and zorluk == "zor"
        iz = cevap.tarama.setdefault("muhakeme", {})
        veri = self._model_cagir(sistem, taslak_girdisi(cevap.soru, cevap.kaynaklar, cevap.cozumleme),
                                 SENTEZ_SEMASI, 1400, float(self.ayar("sentez", "sicaklik")), dusunme=dusun, iz=iz)
        if not veri:
            iz.setdefault("bos_cikti", "boş çıktı")
            if dogrudan:
                self._alintiya_dayali_taslak(cevap)
            return
        if veri.get("dogrudan_cevap") is False:
            iz["red"] = True                                         # model doğrudan hüküm olmadığını söyledi
        ham = veri.get("uygulama", "<yok>")
        iz["ham"] = (json.dumps(ham, ensure_ascii=False) if not isinstance(ham, str) else ham)[:240]
        if "uygulama" not in veri:
            iz["anahtarlar"] = list(veri)[:10]
        self._taslagi_uygula(cevap, veri)

    def _elestir_duzelt(self, cevap: Cevap, coz, dersler: list[str], dk: DusunceKaydi, ek: list[str],
                        havuz: dict[int, Pasaj], n_aday: int, secilen: list[Kaynak]) -> None:
        esik = _ZORLUK.get(str(self.ayar("elestirme", "elestiri_esigi")), 1)
        cikan = cevap.denetim.get("cikarilanlar", [])
        if _ZORLUK.get(coz.zorluk, 1) < esik and not cikan:
            return
        taslak = dogrulanmis_cikti(cevap)
        sinanmis = list(cevap.kaynaklar)
        cevap.kaynaklar = list(secilen)
        elestiri = self._model_cagir(
            sistem_cekirdegi(ELESTIRI_GOREVI),
            taslak_girdisi(cevap.soru, cevap.kaynaklar, cevap.cozumleme) + f"\n\nTASLAK:\n{taslak}"
            + ("\n\nSINAMADA ÇIKARILANLAR:\n" + "\n".join(f"- {c['metin'][:160]} ({c['neden'][:100]})" for c in cikan)
               if cikan else ""),
            ELESTIRI_SEMASI, 600, 0.1) or {}
        sorunlar = [s for s in elestiri.get("sorunlar", []) if isinstance(s, dict) and s.get("aciklama")]
        dk.ekle("denetle", "Öz eleştiri", f"{len(sorunlar)} sorun" if sorunlar else "sorun bulunmadı")
        if not sorunlar and not cikan:
            cevap.kaynaklar = sinanmis
            return

        # YENİDEN İŞLEME: kaynak eksikse eksik noktaya odaklı ek tarama (bir kez)
        eksik_terimler = [t for s in sorunlar if s.get("tur") == "kaynak_eksik" for t in s.get("arama_terimleri", [])]
        if eksik_terimler and bool(self.ayar("yeniden_isleme", "acik")):
            once = len(havuz)
            for t in eksik_terimler[:4]:
                self._tara(t, ek + eksik_terimler, havuz, n_aday)
            if len(havuz) > once:
                eski_kaynaklar = list(cevap.kaynaklar)
                self._sec(cevap.soru, havuz, cevap)
                secilen = list(cevap.kaynaklar)
                dk.ekle("arastir", "Yeniden işleme", f"{len(havuz) - once} yeni aday; kaynaklar güncellendi")
                if [k.pasaj.madde_id for k in cevap.kaynaklar] != [k.pasaj.madde_id for k in eski_kaynaklar]:
                    taslak = "{}"                    # kaynak kimlikleri değişti: taslak yeniden kurulur

        # DÜZELTME: en fazla tur_siniri tur; daha kötüyse önceki korunur
        cevap.kaynaklar = sinanmis
        for _ in range(int(self.ayar("duzeltme", "tur_siniri"))):
            onceki = (list(cevap.kisa_cevap), list(cevap.uygulama), list(cevap.adimlar), list(cevap.dikkat),
                      list(cevap.degerlendirme), cevap.guven, cevap.acik_nokta, cevap.durum, list(cevap.uyarilar),
                      dict(cevap.denetim), list(sinanmis))
            cevap.kaynaklar = list(secilen)
            puan_once = self._taslak_puani(cevap)
            veri = self._model_cagir(
                self._sentez_sistemi(DUZELTME_GOREVI + (KILAVUZ_EKI if sentez_gorevi(cevap.kaynaklar) != SENTEZ_GOREVI
                                                        else ""), dersler),
                taslak_girdisi(cevap.soru, cevap.kaynaklar, cevap.cozumleme) + f"\n\nÖNCEKİ TASLAK:\n{taslak}"
                + "\n\nDENETÇİ SORUNLARI:\n" + "\n".join(f"- [{s.get('tur')}] {s['aciklama'][:220]}" for s in sorunlar)
                + ("\n\nSINAMADA ÇIKARILANLAR:\n" + "\n".join(f"- {c['metin'][:160]} → {c['neden'][:100]}"
                                                             for c in cikan) if cikan else ""),
                SENTEZ_SEMASI, 1400, float(self.ayar("sentez", "sicaklik")))
            if not veri:
                cevap.kaynaklar = sinanmis       # düzeltme alınamadı: cevabın kullandığı kaynaklar kalır
                break
            cevap.uyarilar = [u for u in cevap.uyarilar if u.test in ("Hiyerarşi",)]
            self._taslagi_uygula(cevap, veri)
            self._belgeleri_bul(cevap)
            self.dogrulama.dogrula(cevap)
            if self._taslak_puani(cevap) < puan_once:
                (cevap.kisa_cevap, cevap.uygulama, cevap.adimlar, cevap.dikkat, cevap.degerlendirme, cevap.guven,
                 cevap.acik_nokta, cevap.durum, cevap.uyarilar, cevap.denetim, cevap.kaynaklar) = onceki
                dk.ekle("denetle", "Düzeltme önceki taslaktan kötü; önceki korundu")
                break
            dk.ekle("denetle", "Düzeltildi", f"durum: {cevap.durum.value}")
            sinanmis = list(cevap.kaynaklar)
            cikan = cevap.denetim.get("cikarilanlar", [])
            if not cikan:
                break
            taslak = dogrulanmis_cikti(cevap)

    @staticmethod
    def _taslak_puani(cevap: Cevap) -> float:
        sira = {Durum.DOGRULANDI: 3, Durum.CELISKILI: 2, Durum.HUKUM_YOK: 1}
        cikan = len(cevap.denetim.get("cikarilanlar", []))
        return sira.get(cevap.durum, 0) * 10 + len(cevap.kisa_cevap) + len(cevap.uygulama) * 0.5 - cikan

    def _belgeleri_bul(self, cevap: Cevap) -> None:
        mevcut = {b.kod for b in cevap.belgeler}
        for k in cevap.kaynaklar:
            for m in _FORM_KODU.finditer(k.pasaj.metin):
                kod = f"TOGÜ.{m.group(1)}.{m.group(2)}"
                if kod in mevcut:
                    continue
                mevcut.add(kod)
                ref = BelgeRef(kod, kod)
                if self.depo is not None:
                    kayit = self.depo.bul(kod)
                    if kayit:
                        ref = BelgeRef(kod, kayit.get("ad") or kod, kayit.get("url", ""), kayit.get("dosya_yolu", ""))
                cevap.belgeler.append(ref)

    def _hukum_yok(self, cevap: Cevap, takip: bool = True) -> None:
        """Doğrudan hüküm yoksa: kesin olanlar + açık nokta + en yakın hüküm + somut yol + takip."""
        if not cevap.acik_nokta:
            cevap.acik_nokta = ("Sorunuzdaki durumu doğrudan düzenleyen bir hüküm, kütüphanede ve "
                                "taranan resmî kaynaklarda bulunamadı.")
        if cevap.kaynaklar and not cevap.dikkat:
            for k in cevap.kaynaklar[:3]:
                cevap.dikkat.append(Cumle(f"En yakın ilgili hüküm: {k.etiket}.", [k.kid], "bilgi"))
        birim = birim_oner(cevap.soru)
        cevap.somut_yol = [
            Cumle(f"Konu {birim} görev alanındadır; yazılı görüş istenmesi önerilir.", [], "yonlendirme"),
            Cumle("Yazı Hazırlama bölümünde bu soru için görüş talebi yazısı taslağı hazırlanabilir.", [], "yonlendirme"),
            Cumle("Soru takibe alındı; her saat başı güncellemede yeniden aranacak ve bulununca bildirilecek.",
                  [], "yonlendirme"),
        ]
        cevap.guven = "hukum_yok"
        if takip:
            cevap.takip_id = self.kutuphane.takibe_al(cevap.soru)
