"""Simge kütüphanesini üretir: sinavdeg/symbol_data.py

Kaynaklar: elle çizilen eğitim simgeleri (tools/simge_elle.py) ve programla gelen DejaVu Sans Bold yazı tipinin
karakterleri (harfler, rakamlar, şekiller, oklar, işaretler).  Hepsi 16x16 hücrelik piksel desenine çevrilir.

Kullanım:  python tools/simge_uret.py
"""
from __future__ import annotations

import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import simge_kaynak as K          # noqa: E402
from simge_elle import ELLE, TURKIYE       # noqa: E402

G = K.G


def R(a, b):
    return list(range(a, b + 1))


GROUPS = [
    ("turkiye", "Türkiye ve Atatürk"),
    ("egitim", "Eğitim ve başarı"),
    ("harf", "Harfler"),
    ("rakam", "Rakamlar"),
    ("sekil", "Geometrik şekiller"),
    ("ok", "Oklar"),
    ("yildiz", "Yıldızlar ve çiçekler"),
    ("yuz", "Yüz ifadeleri"),
    ("nesne", "Nesneler ve işaretler"),
    ("onay", "Onay, numara ve süsler"),
    ("mat", "Matematik ve para"),
]

# Yazı tipinden alınan karakterler.  Sınav kâğıdına yakışmayanlar (dinî, siyasi, burç, iskambil, zar, silah vb.),
# altı köşeli yıldızlar ve piksele dökülünce ince ya da kırık çıkanlar listeye alınmamıştır.
FONT = {
    "harf": [ord(c) for c in "ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZ"],
    "rakam": [ord(c) for c in "0123456789"],
    "sekil": [0x25A0, 0x25A1, 0x25A3, 0x25A4, 0x25A5, 0x25AC, 0x25AE, 0x25B0, 0x25B2, 0x25B3, 0x25B6, 0x25B7, 0x25BA,
              0x25BC, 0x25BD, 0x25C0, 0x25C1, 0x25C4, 0x25C6, 0x25C7, 0x25C8, 0x25C9, 0x25CB, 0x25CE, 0x25CF, 0x25D0,
              0x25D1, 0x25D2, 0x25D3, 0x25D5, 0x25D6, 0x25D7, 0x25D8, 0x25E2, 0x25E3, 0x25E4, 0x25E5, 0x25E7, 0x25E8,
              0x25E9, 0x25EA, 0x25ED, 0x25EE],
    "ok": R(0x2190, 0x2199) + R(0x219E, 0x21A1) + R(0x21A4, 0x21A7) + [0x21A9, 0x21AA] + R(0x21B0, 0x21B5)
          + [0x21BA, 0x21BB, 0x2794, 0x2798, 0x279A, 0x279C, 0x27A1, 0x27A4, 0x27A8, 0x27B2],
    "yildiz": [0x2605, 0x2726, 0x272A, 0x2733, 0x2734, 0x2735, 0x2737, 0x2738, 0x2739, 0x273A, 0x273F, 0x2740, 0x2741,
               0x2742],
    "nesne": [0x2600, 0x2601, 0x2602, 0x260E, 0x2611, 0x2612, 0x2618, 0x261B, 0x262F, 0x265A, 0x265B,
              0x265C, 0x265D, 0x265E, 0x265F, 0x2665, 0x266A, 0x267B, 0x2691, 0x2693, 0x2699, 0x26A1, 0x2708, 0x2709],
    "onay": [0x2713, 0x2714, 0x2715, 0x2716, 0x2717, 0x2718, 0x271A, 0x2756, 0x275D, 0x275E, 0x2762, 0x2764]
            + R(0x2776, 0x277F),
    "mat": [ord(c) for c in "∑∏√∞∫≈≠≤≥±×÷%πΩΔΦΨαβγδλμθφ∂∇∈∩∪⊕⊗∠⊥?!&@#§¶©®₺$€£¥"],
}

# 3x7 hücrelik rakamlar ve 4x7 hücrelik harfler (yıl ve kısaltma simgeleri için)
TINY = {
    "1": ".#. ##. .#. .#. .#. .#. ###", "2": "### ..# ..# ### #.. #.. ###", "3": "### ..# ..# ### ..# ..# ###",
    "8": "### #.# #.# ### #.# #.# ###", "9": "### #.# #.# ### ..# ..# ###",
    "A": ".##. #..# #..# #### #..# #..# #..#", "T": "#### .##. .##. .##. .##. .##. .##.",
}


def from_text(text: str) -> np.ndarray:
    """Kısa yazıyı (yıl, kısaltma) üstünde ve altında çizgiyle 16x16 hücreye yazar."""
    cols = []
    for i, ch in enumerate(text):
        rows = TINY[ch].split()
        if i:
            cols.append([0] * 7)
        for c in range(len(rows[0])):
            cols.append([1 if rows[r][c] == "#" else 0 for r in range(7)])
    w = len(cols)
    assert w <= G, text
    b = np.zeros((G, G), np.uint8)
    x0 = (G - w) // 2
    for c, col in enumerate(cols):
        for r in range(7):
            b[4 + r, x0 + c] = col[r]
    b[1, x0:x0 + w] = 1
    b[2, x0:x0 + w] = 1
    b[13, x0:x0 + w] = 1
    b[14, x0:x0 + w] = 1
    return b


def drawn(fn, thr: float = 0.5) -> np.ndarray:
    """Çizim işlevini (büyük tuvale çizer) hücre ızgarasına döker."""
    import cv2
    ss = 16
    big = np.zeros((G * ss, G * ss), np.uint8)
    fn(cv2, big, ss)
    return (big.reshape(G, ss, G, ss).mean(axis=(1, 3)) / 255.0 >= thr).astype(np.uint8)


def nazar(cv2, big, ss):                   # nazar boncuğu: iç içe halkalar
    c = (int(G * ss / 2), int(G * ss / 2))
    for r, v in ((7.0, 255), (5.0, 0), (3.6, 255), (1.6, 0)):
        cv2.circle(big, c, int(r * ss), v, -1)


def baklava(cv2, big, ss):                 # kilim motifi: iç içe baklava dilimleri
    c = G * ss / 2
    for r, v in ((7.0, 255), (5.0, 0), (3.0, 255), (1.0, 0)):
        d = r * ss
        cv2.fillPoly(big, [np.array([[c, c - d], [c + d, c], [c, c + d], [c - d, c]], np.int32)], v)


def hilal(cv2, big, ss):                   # hilal
    cv2.circle(big, (int(7.2 * ss), int(8 * ss)), int(6.6 * ss), 255, -1)
    cv2.circle(big, (int(9.6 * ss), int(8 * ss)), int(5.4 * ss), 0, -1)


FACE = """
....######....
..##########..
.############.
.############.
##############
##############
##############
##############
##############
##############
.############.
.############.
..##########..
....######....
"""
EYES = [(4, 4), (5, 4), (4, 9), (5, 9)]
SMILE = [(8, 3), (9, 4), (10, 5), (10, 6), (10, 7), (10, 8), (9, 9), (8, 10)]
FACES = [          # (anahtar, ad, siyah hücreler: satır, sütun)
    ("gulen", "Gülen yüz", EYES + SMILE),
    ("kahkaha", "Kahkaha", EYES + [(8, c) for c in range(3, 11)] + [(9, c) for c in range(4, 10)] + [(10, c) for c in range(5, 9)]),
    ("goz-kirpan", "Göz kırpan yüz", [(4, 4), (5, 4), (5, 8), (5, 9), (5, 10)] + SMILE),
    ("havali", "Gözlüklü yüz", [(4, c) for c in range(2, 12)] + [(5, c) for c in (2, 3, 4, 5, 8, 9, 10, 11)]
     + [(6, c) for c in (3, 4, 9, 10)] + SMILE),
    ("saskin", "Şaşkın yüz", [(3, 4), (4, 4), (3, 9), (4, 9)] + [(r, c) for r in (8, 9, 10) for c in (6, 7)]),
    ("dil", "Dil çıkaran yüz", EYES + [(8, c) for c in range(4, 10)] + [(9, 7), (9, 8), (10, 7), (10, 8)]),
]


def face(black: list) -> np.ndarray:
    b = from_art(FACE)
    o = (G - 14) // 2
    for r, c in black:
        b[o + r, o + c] = 0
    return b


def clean(b: np.ndarray, parts: int = 4) -> bool:
    """Piksele dökülen karakter derli toplu mu: çok parçalı ya da kırık çizgili değil."""
    import cv2
    n, lab = cv2.connectedComponents(b.astype(np.uint8), connectivity=8)
    if n - 1 > parts:
        return False
    k = np.ones((3, 3), np.float32)
    k[1, 1] = 0
    nb = cv2.filter2D(b.astype(np.float32), -1, k, borderType=cv2.BORDER_CONSTANT)
    lonely = float(((nb <= 1) & (b > 0)).sum()) / max(1, int(b.sum()))
    return lonely <= 0.12


def from_art(art: str) -> np.ndarray:
    rows = art.strip().splitlines()
    n = len(rows)
    assert all(len(r) == n for r in rows) and n <= G, art
    b = np.zeros((G, G), np.uint8)
    o = (G - n) // 2
    for r, row in enumerate(rows):
        for c, ch in enumerate(row):
            b[o + r, o + c] = 1 if ch == "#" else 0
    return b


def pack(b: np.ndarray) -> str:
    return "".join(f"{int(''.join(map(str, row)), 2):04x}" for row in b.tolist())


def main() -> None:
    out, seen = [], set()

    def add(key, name, group, b):
        code = pack(b)
        fill = int(b.sum())
        if code in seen or not (22 <= fill <= 200):       # aynı desen ya da fazla ince / fazla dolu
            return False
        seen.add(code)
        out.append((key, name, group, code))
        return True

    art = dict((k, (n, a)) for k, n, a in ELLE + TURKIYE)
    tr = [("ayyildiz", None), ("bayrak-tr", None), ("hilal", ("Hilal", drawn(hilal))), ("anitkabir", None),
          ("1881", ("1881", from_text("1881"))), ("1923", ("1923", from_text("1923"))), ("ata", ("ATA", from_text("ATA"))),
          ("tc", ("TC", K.raster_text("TC"))), ("selcuklu", None), ("lale", None),
          ("kocboynuzu", None), ("baklava", ("Kilim motifi (baklava)", drawn(baklava))),
          ("nazar", ("Nazar boncuğu", drawn(nazar))), ("cay", None), ("galata", None)]
    for key, made in tr:
        name, b = made if made else (art[key][0], from_art(art[key][1]))
        assert add(key, name, "turkiye", b), key
    for key, name, a in ELLE:
        if key != "ayyildiz":
            assert add(key, name, "egitim", from_art(a)), key
    for key, name, black in FACES:
        assert add(key, name, "yuz", face(black)), key
    for cp in (0x263A, 0x263B):
        add(f"u{cp:04x}", chr(cp), "yuz", K.raster(cp))
    skipped = []
    for group, cps in FONT.items():
        for cp in cps:
            b = K.raster(cp)
            if b is None or not clean(b, 5 if group in ("mat", "harf") else 4) or not add(f"u{cp:04x}", chr(cp), group, b):
                skipped.append(f"{cp:04X}")
    path = os.path.join(K.ROOT, "sinavdeg", "symbol_data.py")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write('"""Simge kütüphanesi (tools/simge_uret.py üretir; elle düzenlenmez).\n\n'
                'Her simge 16x16 hücredir: satır başına dört onaltılık hane, 1 = beyaz hücre.\n'
                'Harf, rakam ve şekiller DejaVu Sans Bold yazı tipinden piksel desenine çevrilmiştir."""\n\n')
        f.write(f"N = {G}\n\nGROUPS = {GROUPS!r}\n\nDATA = [\n")
        for key, name, group, code in out:
            f.write(f"    ({key!r}, {name!r}, {group!r}, {code!r}),\n")
        f.write("]\n")
    print(len(out), "simge;", "atlanan:", " ".join(skipped))
    print("  " + ", ".join(f"{title}: {sum(1 for o in out if o[2] == g)}" for g, title in GROUPS))


if __name__ == "__main__":
    main()
