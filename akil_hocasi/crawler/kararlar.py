"""Sayıştay Temyiz Kurulu ve Daire kararları: resmî siteden tek tek, yalnız yükseköğretimle ilgili olanlar.

Kararlar hüküm değildir; bir hükmün denetimde nasıl uygulandığını gösterir. Bu yüzden cevabın dayanağı olmaz, tarihiyle
birlikte ayrı gösterilir (dayandığı mevzuat sonradan değişmiş olabilir; Daire kararı Temyiz Kurulunda kalkabilir).
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field

from ..core.turkce import katla

TABAN = "https://www.sayistay.gov.tr"          # 2026 sitesi; eski kararlar.sayistay.gov.tr/?krr= adresleri kapandı
SAYFALAR = {"tkk": "KararlarTemyiz", "dk": "KararlarDaire"}
KURULLAR = {"tkk": "Sayıştay Temyiz Kurulu", "dk": "Sayıştay Dairesi"}
_ETIKETLER = ("Kamu İdaresi Türü", "Kamu İdaresi", "Yılı", "Dairesi", "Dosya No", "Tutanak No", "Tutanak Tarihi", "Karar No", "İlam No",
              "Karar Tarihi", "Kararın Konusu", "Madde No", "Hesap Yılı", "Konu")
_KANUN = re.compile(r"(?<!\d)(\d{3,4}) sayılı[^.;]{0,90}?(?:Kanun\w*|KHK)[^.;]{0,40}?(?<!\d)(\d{1,3})\s*['’(]?\s*"
                    r"(?:n?[iıuü]nc[iıuü]|[iıuü]nc[iıuü]|nc[iıuü]|c[iıuü]|inci|\.)\s*madde", re.IGNORECASE)


@dataclass
class Karar:
    kimlik: str                      # SAY:TKK:41818
    kurul: str
    url: str
    konu: str
    metin: str
    bilgiler: dict[str, str] = field(default_factory=dict)
    dayanaklar: list[str] = field(default_factory=list)      # ["2914/11", …]

    @property
    def tarih(self) -> str:
        return self.bilgiler.get("Tutanak Tarihi") or self.bilgiler.get("Karar Tarihi", "")

    @property
    def yuksekogretim(self) -> bool:
        return "ogretim" in katla(self.bilgiler.get("Kamu İdaresi Türü", ""))


def karar_adresi(kurul: str, no: int) -> str:
    return f"{TABAN}/{SAYFALAR[kurul]}/Detay/{no}/"


def karar_ayristir(html: bytes | str, url: str) -> Karar | None:
    """Karar sayfasını ayırır; etiketleri olmayan sayfa (boş numara, hata sayfası) None döner."""
    from bs4 import BeautifulSoup
    corba = BeautifulSoup(html, "lxml")
    son_baslik = [e for e in corba.find_all(string=re.compile("Karar Detayı")) if e.parent.name != "title"]
    for e in corba(["script", "style", "nav", "header", "footer", "form"]):
        e.decompose()
    satirlar = [s for s in (re.sub(r"\s+", " ", x).strip(" •:") for x in corba.get_text("\n").splitlines()) if s]
    if son_baslik:                                    # menü ve kırıntı yolu atlanır
        i = max((n for n, s in enumerate(satirlar) if "Karar Detayı" in s), default=-1)
        satirlar = satirlar[i + 1:]
    if any(katla(s) == "karar" for s in satirlar):      # etiketler yalnız "KARAR" başlığına kadar aranır
        sinir = next(n for n, s in enumerate(satirlar) if katla(s) == "karar")
    else:
        sinir = len(satirlar)
    bilgiler, son = {}, 0
    for i, s in enumerate(satirlar[:sinir]):
        for e in _ETIKETLER:
            if e not in bilgiler and re.match(re.escape(katla(e)) + r"\s*(:|$)", katla(s)):
                deger = s[len(e):].strip(" :") or (satirlar[i + 1] if i + 1 < len(satirlar) else "")
                if deger:
                    bilgiler[e], son = deger[:160], max(son, i + (0 if s[len(e):].strip(" :") else 1))
    if "Kamu İdaresi" in bilgiler:                    # Temyiz sayfası etiketi
        bilgiler.setdefault("Kamu İdaresi Türü", bilgiler.pop("Kamu İdaresi"))
    if "Kamu İdaresi Türü" not in bilgiler:
        return None
    govde = [s for s in satirlar[son + 1:] if not re.match(r"(kararı yazdır|ilgili daire kararı)", s, re.IGNORECASE)]
    if govde and katla(govde[0]) == "karar":
        govde = govde[1:]
    metin = "\n".join(govde)
    if len(metin) < 300:
        return None
    m = re.search(r"/(KararlarTemyiz|KararlarDaire)/Detay/(\d+)", url)
    kurul, no = (next(k for k, v in SAYFALAR.items() if v == m.group(1)), m.group(2)) if m else ("", "")
    dayanak = list(dict.fromkeys(f"{a}/{b}" for a, b in _KANUN.findall(metin)))[:12]
    konu = re.sub(r"^konu\s*:?\s*", "", govde[0], flags=re.IGNORECASE)[:400]
    return Karar(f"SAY:{kurul.upper()}:{bilgiler.get('Tutanak No') or bilgiler.get('Karar No') or no}:{no}",
                 KURULLAR.get(kurul, "Sayıştay"), url, konu, metin, bilgiler, dayanak)


def topla(indirici, kurul: str, numaralar, ilerleme=lambda m: None, durdur=lambda: False) -> tuple[list[Karar], dict]:
    """Verilen numaraları sırayla okur (robots.txt ve bekleme süresi İndirici'dedir). Site art arda yanıt vermezse
    zorlamadan bırakır."""
    kararlar, sayac, ust_uste = [], {"okunan": 0, "bos": 0, "hata": 0, "diger_idare": 0}, 0
    for no in numaralar:
        if durdur():
            break
        s = indirici.getir(karar_adresi(kurul, no))
        if not s.basarili:
            sayac["hata"] += 1
            sayac.setdefault("ilk_hata", str(getattr(s, "hata", ""))[:200])
            ust_uste += 1
            if ust_uste >= 5:
                ilerleme("Site yanıt vermiyor, toplama durduruldu")
                break
            continue
        ust_uste = 0
        sayac["okunan"] += 1
        k = karar_ayristir(s.icerik, karar_adresi(kurul, no))
        if k is None:
            sayac["bos"] += 1
        elif not k.yuksekogretim:
            sayac["diger_idare"] += 1
        else:
            kararlar.append(k)
    return kararlar, sayac


def liste_sayfasi(indirici, kurul: str, bas: int = 0, adet: int = 50, idare: str = "Yüksek Öğretim Kurumları") -> dict:
    """Sitenin kendi arama formu (herkese açık): kurum türüne göre süzülmüş karar listesi, en yenisi başta."""
    from bs4 import BeautifulSoup
    sayfa = SAYFALAR[kurul]
    adres = f"{TABAN}/{sayfa}"
    ilk = indirici.getir(adres)                          # robots.txt ve bekleme denetimi burada
    if not ilk.basarili:
        raise OSError(f"{adres}: {getattr(ilk, 'hata', '')}")
    form = BeautifulSoup(ilk.icerik, "lxml").find("form", id=f"frm{sayfa}Ara")
    veri = {}
    for e in form.find_all(["input", "select"]) if form else []:
        if e.get("name"):
            secili = e.find("option", selected=True) or e.find("option") if e.name == "select" else None
            veri[e["name"]] = (secili.get("value", secili.get_text(strip=True)) if secili is not None
                               else e.get("value", "") if e.name == "input" else "")
    veri[f"{sayfa}Ara.KAMUIDARESITURU"] = idare
    sutunlar = {"dk": ["YARGILAMADAIRESI", "KARARTRH", "KARARNO", "YARGILAMADAIRESI", "WEBKARARMETNI", ""],
                "tkk": ["TEMYIZTUTANAKTARIHI", "TEMYIZTUTANAKTARIHI", "ILAMDAIRESI", "TEMYIZKARAR", ""]}[kurul]
    veri |= {"draw": "1", "start": str(bas), "length": str(adet), "order[0][column]": "1", "order[0][dir]": "desc",
             "search[value]": "", "search[regex]": "false"}
    for i, ad in enumerate(sutunlar):
        veri |= {f"columns[{i}][data]": ad, f"columns[{i}][name]": "", f"columns[{i}][searchable]": "true",
                 f"columns[{i}][orderable]": "true" if i == 1 else "false", f"columns[{i}][search][value]": "",
                 f"columns[{i}][search][regex]": "false"}
    r = indirici.oturum.post(f"{adres}/DataTablesList", data=veri, timeout=60,
                             headers={"X-Requested-With": "XMLHttpRequest", "Referer": adres})
    r.raise_for_status()
    return r.json()
