"""Kaynak adaptörleri: her resmî kaynağın adres düzeni ve sayfa ayrıştırması.

NOT: Adres düzenleri bu sürümde yayımlanmış sayfa yapılarına göre yazılmıştır.
Faz 0'da gerçek TOGÜ bilgisayarında her adaptör tek tek denenecek; site yapısı değişirse
yalnızca bu dosya güncellenir.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import date
from urllib.parse import urljoin, urlparse

from bs4 import BeautifulSoup

from ..core.turkce import bosluk_normalle, katla

DOSYA_UZANTILARI = (".pdf", ".doc", ".docx", ".xls", ".xlsx", ".odt", ".ods")


@dataclass
class Baglanti:
    url: str
    baslik: str
    kod: str = ""
    rv: str = ""
    sayfa_url: str = ""


def baglantilari_cikar(html: bytes | str, sayfa_url: str, sadece_dosya: bool = False) -> list[Baglanti]:
    corba = BeautifulSoup(html, "lxml")
    sonuc, goruldu = [], set()
    for a in corba.find_all("a", href=True):
        href = a["href"].strip()
        if href.startswith(("javascript:", "mailto:", "#")):
            continue
        url = urljoin(sayfa_url, href)
        if url in goruldu:
            continue
        yol = urlparse(url).path.lower()
        if sadece_dosya and not yol.endswith(DOSYA_UZANTILARI):
            continue
        goruldu.add(url)
        # Bağlantı metni boşsa satırdaki metni kullan
        metin = bosluk_normalle(a.get_text(" "))
        satir = a.find_parent("tr")
        satir_metni = bosluk_normalle(satir.get_text(" ")) if satir else metin
        sonuc.append(Baglanti(url, metin or satir_metni, kod_bul(satir_metni or metin),
                              rv_bul(satir_metni), sayfa_url))
    return sonuc


_KOD = re.compile(r"TOG[ÜU]\s*\.\s*([A-ZÇĞİÖŞÜ]{2,4})\s*\.\s*(\d{3})")
_RV = re.compile(r"\bRV\s*[:.\-]?\s*(\d{1,3})\b|\bRev(?:izyon)?\s*(?:No)?\s*[:.\-]?\s*(\d{1,3})\b", re.IGNORECASE)


def kod_bul(metin: str) -> str:
    m = _KOD.search(metin or "")
    return f"TOGÜ.{m.group(1)}.{m.group(2)}" if m else ""


def rv_bul(metin: str) -> str:
    m = _RV.search(metin or "")
    return (m.group(1) or m.group(2)) if m else ""


# --------------------------------------------------------------------- Resmî Gazete

class ResmiGazete:
    TABAN = "https://www.resmigazete.gov.tr/eskiler"
    ILGILI = [
        "memur", "kamu görevli", "personel", "yükseköğretim", "üniversite", "öğretim", "harcırah",
        "bütçe", "harcama", "ihale", "sosyal güvenlik", "emekli", "aylık", "ücret", "ödeme", "taşınır",
        "yazışma", "devlet memurları", "toplu sözleşme", "sendika", "izin", "disiplin", "kişisel veri",
        "657", "2547", "2914", "5018", "4734", "6245", "5510",
    ]
    TURLER = ["KANUN", "CUMHURBAŞKANLIĞI KARARNAMESİ", "YÖNETMELİK", "TEBLİĞ", "GENELGE", "KARAR"]

    def gunluk_url(self, g: date, mukerrer: int = 0) -> str:
        ek = f"M{mukerrer}" if mukerrer else ""
        return f"{self.TABAN}/{g.year}/{g.month:02d}/{g.year}{g.month:02d}{g.day:02d}{ek}.htm"

    def maddeleri(self, html: bytes | str, sayfa_url: str) -> list[Baglanti]:
        """Günlük fihristten düzenleme bağlantılarını çıkarır."""
        sonuc = []
        for b in baglantilari_cikar(html, sayfa_url):
            if "/eskiler/" not in b.url or not b.url.lower().endswith((".htm", ".pdf")):
                continue
            if b.url.rstrip("/") == sayfa_url.rstrip("/"):
                continue
            sonuc.append(b)
        return sonuc

    def ilgili_mi(self, baslik: str) -> bool:
        k = katla(baslik)
        return any(katla(a) in k for a in self.ILGILI)


# --------------------------------------------------------------------- mevzuat.gov.tr

CEKIRDEK_KANUNLAR: list[tuple[str, str]] = [
    ("657", "Devlet Memurları Kanunu"),
    ("2547", "Yükseköğretim Kanunu"),
    ("2914", "Yükseköğretim Personel Kanunu"),
    ("5018", "Kamu Mali Yönetimi ve Kontrol Kanunu"),
    ("4734", "Kamu İhale Kanunu"),
    ("4735", "Kamu İhale Sözleşmeleri Kanunu"),
    ("6245", "Harcırah Kanunu"),
    ("5510", "Sosyal Sigortalar ve Genel Sağlık Sigortası Kanunu"),
    ("5434", "T.C. Emekli Sandığı Kanunu"),
    ("4688", "Kamu Görevlileri Sendikaları ve Toplu Sözleşme Kanunu"),
    ("3071", "Dilekçe Hakkının Kullanılmasına Dair Kanun"),
    ("4982", "Bilgi Edinme Hakkı Kanunu"),
    ("6698", "Kişisel Verilerin Korunması Kanunu"),
    ("4483", "Memurlar ve Diğer Kamu Görevlilerinin Yargılanması Hakkında Kanun"),
    ("4857", "İş Kanunu"),                             # 4/D sürekli işçiler
    ("3628", "Mal Bildiriminde Bulunulması, Rüşvet ve Yolsuzluklarla Mücadele Kanunu"),
    ("5682", "Pasaport Kanunu"),
    ("193", "Gelir Vergisi Kanunu"),
    ("3843", "Yükseköğretim Kurumlarında İkili Öğretim Yapılması Hakkında Kanun"),
    ("4691", "Teknoloji Geliştirme Bölgeleri Kanunu"),
]


# (MevzuatNo, ad, MevzuatTur, MevzuatTertip): kanun dışındaki çekirdek mevzuat (21 = Cumhurbaşkanlığı yönetmeliği,
# 7 = kurum yönetmeliği, 9 = tebliğ, 3 = Bakanlar Kurulu yönetmeliği). Yenilenen yönetmeliğin YENİ numarası yazılır:
# Taşınır Mal 2006/11545 → 9014 (2024), Ön Ödeme 2005/9913 → 9600 (2025).
GENELGE = 20                       # Cumhurbaşkanlığı genelgesi: madde yapısı yoktur, Resmî Gazete'den de alınır
CEKIRDEK_YONETMELIKLER: list[tuple[str, str, int, int]] = [
    ("2646", "Resmî Yazışmalarda Uygulanacak Usul ve Esaslar Hakkında Yönetmelik", 21, 5),
    ("9014", "Taşınır Mal Yönetmeliği", 21, 5),
    ("9600", "Ön Ödeme Usul ve Esasları Hakkında Yönetmelik", 21, 5),
    ("3935", "Devlet Memurları Disiplin Yönetmeliği", 21, 5),
    ("20112226", "Devlet Memurlarına Verilecek Hastalık Raporları ile Hastalık ve Refakat İznine İlişkin Usul ve "
                 "Esaslar Hakkında Yönetmelik", 3, 5),
    ("201811834", "Akademik Teşvik Ödeneği Yönetmeliği", 21, 5),
    ("715754", "Sözleşmeli Personel Çalıştırılmasına İlişkin Esaslar", 21, 5),
    ("9815", "Merkezî Yönetim Harcama Belgeleri Yönetmeliği", 7, 5),
    ("10155", "Yurtiçinde ve Yurtdışında Görevlendirmelerde Uyulacak Esaslara İlişkin Yönetmelik", 7, 5),
    ("4713", "Mal Alımları Denetim Muayene ve Kabul İşlemlerine Dair Yönetmelik", 7, 5),
    ("4714", "Hizmet Alımları Muayene ve Kabul Yönetmeliği", 7, 5),
    ("13354", "Kamu İhale Genel Tebliği", 9, 5),
    ("12918", "Hizmet Alımı İhaleleri Uygulama Yönetmeliği", 7, 5),
    ("23065", "Yükseköğretim Kurumları Bilimsel Araştırma Projeleri Hakkında Yönetmelik", 7, 5),
    ("19573", "Yükseköğretim Üst Kuruluşları ile Yükseköğretim Kurumları Personeli Görevde Yükselme ve Unvan "
              "Değişikliği Yönetmeliği", 7, 5),
    ("21510", "Lisansüstü Eğitim ve Öğretim Yönetmeliği", 7, 5),
    ("13948", "Yükseköğretim Kurumlarında Önlisans ve Lisans Düzeyindeki Programlar Arasında Geçiş, Çift Anadal, Yan "
              "Dal ile Kurumlar Arası Kredi Transferi Yapılması Esaslarına İlişkin Yönetmelik", 7, 5),
    ("375", "375 sayılı Kanun Hükmünde Kararname (ek ödeme, yabancı dil ve makam tazminatı)", 4, 5),
    ("20247", "Tasarruf Tedbirleri Genelgesi (Cumhurbaşkanlığı, 2024/7)", GENELGE, 5),
]
# İndirilen metnin başında aranan ad (numara metinde her zaman geçmez: kurum yönetmeliği, 2011/2226 gibi)
MEVZUAT_ADI = {"9014": "tasinir mal yonetmeligi", "9600": "on odeme usul ve esaslari",
               "3935": "devlet memurlari disiplin yonetmeligi", "20112226": "hastalik ve refakat iznine",
               "201811834": "akademik tesvik odenegi yonetmeligi", "715754": "sozlesmeli personel calistirilmasina",
               "9815": "yonetim harcama belgeleri yonetmeligi", "10155": "yurtdisinda gorevlendirmelerde uyulacak",
               "4713": "mal alimlari denetim", "4714": "hizmet alimlari muayene", "13354": "kamu ihale genel tebligi",
               "12918": "hizmet alimi ihaleleri uygulama yonetmeligi", "23065": "bilimsel arastirma projeleri",
               "19573": "gorevde yukselme ve unvan degisikligi yonetmeligi",
               "21510": "lisansustu egitim ve ogretim yonetmeligi", "13948": "programlar arasinda gecis",
               "375": "kanun hukmunde kararname",
               "20247": "tasarruf tedbirleri"}
GENELGE_GUNU = {"20247": "20240517"}      # Resmî Gazete günü; dosya sıra numarası denenerek bulunur
_TUR_ADI = {7: "KurumVeKurulusYonetmeligi", 8: "UniversiteYonetmeligi", 9: "Teblig", 21: "CumhurbaskanligiYonetmelikleri"}
RESMI_YAZISMA_KIMLIGI = "MEV:21.5.2646"


class Mevzuat:
    TABAN = "https://www.mevzuat.gov.tr"

    def metin_adaylari(self, no: str, tur: int, tertip: int = 5) -> list[str]:
        """Kanun dışı mevzuat (yönetmelik vb.) metni için denenecek adresler."""
        if tur == GENELGE:
            gun = GENELGE_GUNU[no]
            rg = f"{ResmiGazete.TABAN}/{gun[:4]}/{gun[4:6]}/{gun}"
            return ([f"{self.TABAN}/MevzuatMetin/CumhurbaskanligiGenelgeleri/{gun}-{no[4:]}.pdf"]
                    + [f"{rg}-{i}.pdf" for i in range(1, 13)])
        kok = f"{self.TABAN}/MevzuatMetin/" + {7: "yonetmelik/", 8: "yonetmelik/", 9: "teblig/"}.get(tur, "")
        uretilen = [f"{self.TABAN}/File/GeneratePdf?mevzuatNo={no}&mevzuatTur={_TUR_ADI[tur]}&mevzuatTertip={tertip}"
                    ] if tur in (7, 8, 9) else []
        return [
            f"{kok}{tur}.{tertip}.{no}.pdf",
            f"{kok}{tur}.{tertip}.{no}.doc",
            *uretilen,
            f"{self.TABAN}/mevzuat?MevzuatNo={no}&MevzuatTur={tur}&MevzuatTertip={tertip}",
        ]

    def kanun_adaylari(self, no: str, tertip: int | None = None) -> list[str]:
        """Kanun metni için denenecek adresler (ilk geçerli olan kullanılır). Eski kanunlar (ör. 6245, 5434)
        önceki tertiplerdedir; tertip verilmezse 5, 4 ve 3 denenir."""
        tertipler = [tertip] if tertip else [5, 4, 3]
        return ([f"{self.TABAN}/MevzuatMetin/1.{t}.{no}.pdf" for t in tertipler]
                + [f"{self.TABAN}/MevzuatMetin/1.{t}.{no}.doc" for t in tertipler]
                + [f"{self.TABAN}/mevzuat?MevzuatNo={no}&MevzuatTur=1&MevzuatTertip={t}" for t in tertipler])


_MEVZUAT_DOSYA = re.compile(r"mevzuat\.gov\.tr/MevzuatMetin/(?:[a-z]+/)?(\d{1,2})\.(\d)\.(\d+)\.(?:pdf|docx?)", re.IGNORECASE)
_MEVZUAT_SAYFA = re.compile(r"mevzuat\.gov\.tr/(?:anasayfa/)?mevzuat[a-z]*\?([^\"'\s]+)", re.IGNORECASE)
MULGA_KANUNLAR = {"1111", "2809", "5237"}                 # alınmaz: 1111 yürürlükten kalktı; 2809 ve 5237 çok uzun, konu dışı
_DONEMLIK = re.compile(r"performans prog|faaliyet rap|degerlendirme raporu|sonuc raporu|gerceklesme sonuc|"
                       r"uyum eylem plani|istatistik|memnuniyet anketi|yatirim|kesin hesap|mali durum")
_BOS_BASLIK = re.compile(r"^(misyon|vizyon|organizasyon sema|tanitim$)|_sablon|mudurun mesaji")


def mevzuat_baglantisi(url: str) -> tuple[str, int, int] | None:
    """mevzuat.gov.tr bağlantısından (no, tür, tertip): dosya adresi ya da 'mevzuat?MevzuatNo=…' sayfası."""
    m = _MEVZUAT_DOSYA.search(url)
    if m:
        return m.group(3), int(m.group(1)), int(m.group(2))
    m = _MEVZUAT_SAYFA.search(url.replace("&amp;", "&"))
    if m:
        d = {a.lower(): b for a, _, b in (p.partition("=") for p in m.group(1).split("&"))}
        if d.get("mevzuatno", "").isdigit() and d.get("mevzuattur", "").isdigit():
            return d["mevzuatno"], int(d["mevzuattur"]), int(d.get("mevzuattertip") or 5)
    return None


def mevzuat_kimligi(no: str, tur: int, tertip: int) -> str:
    return no if tur == 1 else f"MEV:{tur}.{tertip}.{no}"


def birim_belgesi_gereksiz(baslik: str, metin: str, yil: int) -> str:
    """Birim sayfasından gelen belge kütüphaneyi yalnız kalabalıklaştırıyorsa nedenini verir ('' = alınır):
    çekirdek mevzuatın kopyası (eski sürümü olabilir), geçmiş yılların dönemlik raporu, misyon/şema sayfası."""
    b = re.sub(r"\s+", " ", katla(baslik)).strip(" ►-*")
    if _BOS_BASLIK.search(b):
        return "misyon/şema/şablon"
    yillar = [int(y) for y in re.findall(r"(?<!\d)(20[0-3]\d)(?!\d)", b)]
    if _DONEMLIK.search(b) and yillar and max(yillar) < yil - 1:
        return "eski dönem"
    if len(metin) > 15000:                 # uzun metin: mevzuatın kendisi (kısa metin onu anlatan belge olabilir)
        m = re.match(r"(?:t\.?c\.? )?(\d{3,4})(?: sayili)? ", b)
        if m and (m.group(1) in {no for no, _ in CEKIRDEK_KANUNLAR} | MULGA_KANUNLAR) and re.search(r"kanunu?\b", b) \
                and not re.search(r"eklenen|degisiklik|uygulama|kapsam", b):
            return "çekirdek mevzuatın kopyası"
        if any(ad in b for ad in MEVZUAT_ADI.values() if len(ad) > 21 and "hukmunde" not in ad):
            return "çekirdek mevzuatın kopyası"
    return ""


def mevzuat_metni_gecerli(metin: str, no: str) -> bool:
    """İndirilen sayfa gerçekten o mevzuatın metni mi? (Genel sayfa ya da hata sayfası kütüphaneye girmesin.)
    Mevzuat numarası geçmeli ve metin madde yapısında olmalıdır."""
    if len(metin or "") < 1500:
        return False
    k = katla(metin)
    if no in MEVZUAT_ADI:
        if MEVZUAT_ADI[no] not in re.sub(r"\s+", " ", k[:4000]):
            return False
        if no in GENELGE_GUNU:                     # aynı günün başka metinleri bu genelgeyi anabilir: sayısı da aranır
            return f"{no[:4]}/{no[4:]}" in k[:4000] and "genelge" in k[:4000]
    elif not re.search(rf"(?<!\d){re.escape(no)}(?!\d)", k):
        return False
    return len(re.findall(r"\bmadde\s+\d", k)) >= 3


# --------------------------------------------------------------------- TOGÜ

class Togu:
    KALITE = "https://kalite.gop.edu.tr/DinamikFormlar.aspx?d=tr-TR&mk=43543&m=kalite_belgeleri"
    BIRIMLER = ["gensek", "personel", "strateji", "imid", "bidb", "kutup", "ogr", "yapi",
                "saglikkultur", "hukukmus", "dsim", "cevre", "ebysyardim",
                "bkb", "lisansustu", "uzem", "erasmus", "diplomaeki", "kurumsaliletisim", "tmyo",
                "zorunludersler", "tomer", "ydyo"]
    # Koordinatörlüklerin web adresleri bu sayfada listelenir; yeni açılanlar da buradan bulunur
    KOORDINATORLUKLER = "https://www.gop.edu.tr/koordinatorluk.aspx?d=tr-TR&mk=30489&m=koordinatorlukler"
    _BIRIM_DISI = {"www", "ebys", "obs", "pbs", "mail", "webmail", "posta", "ue", "kalite", "bidb"}
    LISTE_ANAHTARLARI = ["form", "mevzuat", "yönerge", "yonerge", "iç kontrol", "ic kontrol",
                         "usul", "esas", "prosedür", "iş akış", "görev tanım"]

    def birim_ana_sayfasi(self, birim: str) -> str:
        return f"https://{birim}.gop.edu.tr/"

    def koordinatorluk_birimleri(self, html: bytes | str) -> list[str]:
        """Koordinatörlükler sayfasında adresi verilen, listede olmayan birim alan adları (giriş isteyen sistemler hariç)."""
        metin = html.decode("utf-8", "replace") if isinstance(html, bytes) else html
        bulunan = re.findall(r"https?://([a-z0-9-]+)\.gop\.edu\.tr", metin.lower())
        return [b for b in dict.fromkeys(bulunan) if b not in self._BIRIM_DISI and b not in self.BIRIMLER][:30]

    def kalite_belgeleri(self, html: bytes | str) -> list[Baglanti]:
        """Kalite sayfasındaki bütün belgeler; iş anlatanlar (iş akışı, talimat, prosedür) önce, misyon/vizyon ve
        organizasyon şemaları en sonda: süre biterse yararlı olanlar alınmış olur."""
        sira = {"İŞA": 0, "TAL": 0, "PRO": 0, "PRS": 0, "RHB": 0, "YÖN": 0, "LST": 1, "FRM": 1, "GÖR": 2,
                "MSV": 4, "MSN": 4, "ORG": 4}
        return sorted(baglantilari_cikar(html, self.KALITE, sadece_dosya=True),
                      key=lambda b: sira.get(b.kod.split(".")[1] if b.kod.count(".") == 2 else "", 1))

    def liste_sayfalari(self, html: bytes | str, sayfa_url: str) -> list[str]:
        """Birim ana sayfasından form/mevzuat liste sayfalarını bulur (aynı alan içinde)."""
        host = urlparse(sayfa_url).hostname
        sonuc = []
        for b in baglantilari_cikar(html, sayfa_url):
            if urlparse(b.url).hostname != host or b.url.lower().endswith(DOSYA_UZANTILARI):
                continue
            if any(a in katla(b.baslik) for a in (katla(x) for x in self.LISTE_ANAHTARLARI)):
                sonuc.append(b.url)
        return list(dict.fromkeys(sonuc))[:12]


# --------------------------------------------------------------------- ikincil

class Ikincil:
    """İkincil siteler: yalnızca başlık + bağlantı (ipucu). Kullanım şartları incelenene kadar kapalı."""
    ACIK = False
