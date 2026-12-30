"""Mevzuat metnini madde madde parçalar ve atıfları çıkarır.

Desteklenen başlıklar: "MADDE 108 –", "Madde 5-", "EK MADDE 3 –", "GEÇİCİ MADDE 12 –".
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field

from ..core.turkce import nfc

_MADDE_BASI = re.compile(
    r"^[ \t]*(?P<tur>EK\s+MADDE|GEÇİCİ\s+MADDE|Ek\s+Madde|Geçici\s+Madde|MADDE|Madde)"
    r"\s+(?P<no>\d+(?:/[A-Za-zÇĞİÖŞÜçğıöşü])?)\s*[-–—]\s*",
    re.MULTILINE,
)
_NOT = re.compile(r"\s*(?:\(\s*\d{1,3}\s*\)\s*)*\(([^()]*)\)[\s\d]*")
_MULGA_NOTU = re.compile(r"^\s*M[üu]lga\s*(?:madde\s*)?:", re.IGNORECASE)


def madde_mulga(metin: str) -> bool:
    """Maddenin BÜTÜNÜ yürürlükten kaldırılmış mı? Başında "(Mülga birinci fıkra: …)" ya da "(Mülga: …; Yeniden
    düzenleme: …)" yazan madde yürürlüktedir (657/22 böyledir); eskiden bunlar da mülga sayılıp anlam aramasına
    girmiyor ve cevaptan siliniyordu. Bütünüyle mülga maddenin notundan sonra metin bulunmaz."""
    govde = _MADDE_BASI.sub("", metin or "", count=1)
    notlar = []
    while m := _NOT.match(govde):
        notlar.append(m.group(1))
        govde = govde[m.end():]
    tum = " | ".join(notlar).casefold().replace("ü", "u")
    if "mulga" not in tum or tum.rfind("yeniden d") > tum.rfind("mulga"):
        return False
    harf = sum(1 for c in govde if c.isalpha())
    return harf < (200 if any(_MULGA_NOTU.match(n) for n in notlar) else 15)

# "657 sayılı Kanunun 108 inci maddesi", "2547 sayılı Kanunun 39 uncu maddesi"
_ATIF_DIS = re.compile(
    r"(?P<kanun>\d{3,4})\s+sayılı\s+[^.;\n]{0,60}?(?P<madde>\d+)\s*(?:'?\s*(?:inci|ıncı|uncu|üncü|nci|ncı|ncu|ncü))?\s+madde",
    re.IGNORECASE,
)
# "bu Kanunun 64 üncü maddesi", "108 inci maddesinde"
_ATIF_IC = re.compile(
    r"(?<!sayılı )\b(?P<madde>\d{1,3})\s*(?:'?\s*(?:inci|ıncı|uncu|üncü|nci|ncı|ncu|ncü))\s+madde",
    re.IGNORECASE,
)


@dataclass
class MaddeParcasi:
    madde_no: str               # "108", "Ek 3", "Geçici 12"
    metin: str
    baslik: str = ""
    mulga: bool = False
    atiflar: list[str] = field(default_factory=list)   # "657/108" veya "./64" (aynı belge)


def _madde_etiketi(tur: str, no: str) -> str:
    tur = tur.upper().replace("İ", "I")
    if tur.startswith("EK"):
        return f"Ek {no}"
    if tur.startswith("GEÇ") or tur.startswith("GEC"):
        return f"Geçici {no}"
    return no


def atiflari_bul(metin: str) -> list[str]:
    atiflar: list[str] = []
    dis_araliklar = []
    for m in _ATIF_DIS.finditer(metin):
        atiflar.append(f"{m.group('kanun')}/{m.group('madde')}")
        dis_araliklar.append((m.start(), m.end()))
    for m in _ATIF_IC.finditer(metin):
        if any(a <= m.start() < b for a, b in dis_araliklar):
            continue
        atiflar.append(f"./{m.group('madde')}")
    goruldu, sonuc = set(), []
    for a in atiflar:
        if a not in goruldu:
            goruldu.add(a)
            sonuc.append(a)
    return sonuc


_BUYUK_BASLIK = re.compile(r"^[^\Wa-zçğıöşü\d_][^a-zçğıöşü\n]{7,89}$", re.MULTILINE)


def _basliklara_bol(govde: str) -> list[MaddeParcasi]:
    """Maddesiz uzun metin (genelge, usul ve esas): tek başına satırda duran BÜYÜK HARFLİ başlıklara göre bölümler.
    En az dört başlık yoksa bölünmez. Bölümün kimliği başlığıdır; kaynakta madde numarası uydurulmaz."""
    if len(govde) < 4000:
        return []
    basliklar = [m for m in _BUYUK_BASLIK.finditer(govde)
                 if len(re.findall(r"[^\W\d_]", m.group())) >= 7 and not re.search(r"[:;/]|\.$", m.group().strip())
                 and (m.start() == 0 or govde[:m.start()].endswith("\n\n")) and govde[m.end():m.end() + 2] == "\n\n"]
    if len(basliklar) < 4:
        return []
    parcalar, adlar = [], set()
    if giris := govde[:basliklar[0].start()].strip():
        parcalar.append(MaddeParcasi("Giriş", giris, atiflar=atiflari_bul(giris)))
    for i, m in enumerate(basliklar):
        ad = " ".join(m.group().split())
        metin = govde[m.start():basliklar[i + 1].start() if i + 1 < len(basliklar) else len(govde)].strip()
        if ad in adlar or len(metin) < len(ad) + 40:
            if parcalar:
                parcalar[-1].metin += "\n\n" + metin
            continue
        adlar.add(ad)
        parcalar.append(MaddeParcasi(f"Bölüm: {ad}", metin, baslik=ad, atiflar=atiflari_bul(metin)))
    return parcalar


def maddelere_bol(metin: str) -> list[MaddeParcasi]:
    """Metni maddelere böler. Madde başlığından önceki metin 'Giriş' parçası olur.

    Madde başlığının hemen üstündeki tek satırlık kısa satır (ör. "Aylıksız izin")
    maddenin kenar başlığı kabul edilir.
    """
    metin = nfc(metin).replace("\r\n", "\n")
    eslesmeler = list(_MADDE_BASI.finditer(metin))
    parcalar: list[MaddeParcasi] = []
    if not eslesmeler:
        govde = metin.strip()
        if bolumler := _basliklara_bol(govde):
            return bolumler
        return [MaddeParcasi("Giriş", govde, atiflar=atiflari_bul(govde))] if govde else []

    giris = metin[: eslesmeler[0].start()].strip()
    for i, m in enumerate(eslesmeler):
        bitis = eslesmeler[i + 1].start() if i + 1 < len(eslesmeler) else len(metin)
        govde = metin[m.start():bitis].strip()
        # Sonraki maddenin kenar başlığını bu maddeden ayır
        satirlar = govde.split("\n")
        kenar = ""
        if i + 1 < len(eslesmeler) and len(satirlar) > 1:
            son = satirlar[-1].strip()
            if 0 < len(son) <= 80 and not son.endswith(".") and not _MADDE_BASI.match(son):
                kenar = son
                govde = "\n".join(satirlar[:-1]).strip()
        etiket = _madde_etiketi(m.group("tur"), m.group("no"))
        parca = MaddeParcasi(etiket, govde, mulga=madde_mulga(govde),
                             atiflar=atiflari_bul(govde))
        parcalar.append(parca)
        if kenar and i + 1 < len(eslesmeler):
            parcalar.append(MaddeParcasi("__kenar__", kenar))

    # Kenar başlıklarını sonraki maddeye taşı
    sonuc: list[MaddeParcasi] = []
    bekleyen = ""
    ilk_kenar = ""
    if giris:
        giris_satirlar = giris.split("\n")
        son = giris_satirlar[-1].strip()
        if 0 < len(son) <= 80 and not son.endswith("."):
            ilk_kenar = son
            giris = "\n".join(giris_satirlar[:-1]).strip()
        if giris:
            sonuc.append(MaddeParcasi("Giriş", giris))
    bekleyen = ilk_kenar
    for p in parcalar:
        if p.madde_no == "__kenar__":
            bekleyen = p.metin
            continue
        if bekleyen:
            p.baslik = bekleyen
            bekleyen = ""
        sonuc.append(p)
    return sonuc
