"""Köşe kodları: formun dört köşesine basılan, programın kâğıdı ve yönünü bulmasını sağlayan kare kodlar.

İki tür vardır; ikisi de siyah çerçeveli kare koddur:
  kare-N   : sade kod (ArUco 4x4 sözlüğünün N numaralı deseni; N = 4…49, 17 hariç)
  simge-AD : içindeki desen bir simge olan kod (bkz. symbols.py)
Dört köşeye aynı kod da, her köşeye ayrı kod da basılabilir.  Okuyucu hangi kodun basıldığını bilmek zorunda
değildir: bulduğu karenin sade kod mu simge mi olduğunu ve yönünü kendisi çıkarır.
Eski sürümlerin formlarında köşeye özel dört ayrı kod (kare-0…3) vardır; onlar seçenek değildir, yalnızca okunur.
"""
from __future__ import annotations

from . import symbols as SY

# ArUco DICT_4X4_50: her desenin 4x4 iç hücresi, satır satır 16 bit (1 = beyaz).  cv2 sözlüğüyle aynıdır (sınamada denetlenir).
PLAIN = [46386, 3994, 13101, 39238, 21662, 31181, 40494, 50418, 65242, 53078, 63889, 4519, 3767, 10767, 9393, 9790,
         18021, 26112, 27742, 30383, 34443, 45099, 52437, 56706, 65095, 38001, 44260, 42324, 8483, 13423, 17429, 22450,
         40655, 61643, 2222, 2345, 6261, 1279, 3574, 7258, 5912, 10792, 12940, 14514, 9448, 12011, 11583, 19300, 20526,
         20499]
LEGACY_IDS = (0, 1, 2, 3)          # eski formlar: sol üst, sağ üst, sağ alt, sol alt
WEAK_IDS = (17,)                   # deseni çok yalın: sayfadaki başka kareler bu koda benzeyebiliyor; kullanılmaz, tanınmaz
DEFAULT = "kare-39"


def plain_bits(n: int) -> list[list[int]]:
    v = PLAIN[n]
    return [[(v >> (15 - (r * 4 + c))) & 1 for c in range(4)] for r in range(4)]


def _framed(bits, w: int = 1) -> list[list[int]]:
    """Desenin çevresine w hücrelik siyah çerçeve ekler."""
    n = len(bits)
    return [[0] * (n + 2 * w)] * w + [[0] * w + list(row) + [0] * w for row in bits] + [[0] * (n + 2 * w)] * w


def normalize(key) -> str:
    """Geçerli bir kod anahtarı; tanınmayan değer için varsayılan."""
    key = str(key or "").strip()
    if key.startswith("simge-") and key[6:] in SY.INDEX:
        return key
    if (key.startswith("kare-") and key[5:].isdigit() and int(key[5:]) < len(PLAIN)
            and int(key[5:]) not in LEGACY_IDS and int(key[5:]) not in WEAK_IDS):
        return f"kare-{int(key[5:])}"
    return DEFAULT


def cells(key: str) -> list[list[int]]:
    """Kodun çerçevesiyle birlikte hücreleri (1 = beyaz): sade kodda 6x6, simgeli kodda 10x10."""
    if key.startswith("kare-") and key[5:].isdigit() and int(key[5:]) in LEGACY_IDS:
        return _framed(plain_bits(int(key[5:])))               # yalnızca sınamalar: eski formların kodları
    key = normalize(key)
    if key.startswith("simge-"):
        return _framed(SY.SYMBOLS[SY.INDEX[key[6:]]]["bits"], SY.FRAME)
    return _framed(plain_bits(int(key[5:])))


def groups() -> list[tuple[str, str]]:
    """Seçim listesindeki gruplar: (anahtar, başlık)."""
    return list(SY.GROUPS) + [("sade", "Sade kodlar")]


def choices() -> list[dict]:
    """Ayarlar'daki seçim listesi: önce simgeli kodlar (gruplarıyla), sonra sade kodlar."""
    out = [{"key": f"simge-{s['key']}", "name": s["name"], "group": s["group"]} for s in SY.SYMBOLS]
    order = [int(DEFAULT[5:])] + [n for n in range(len(PLAIN))
                                  if n not in LEGACY_IDS and n not in WEAK_IDS and f"kare-{n}" != DEFAULT]
    out += [{"key": f"kare-{n}", "name": f"Sade kod {n}" + (" (varsayılan)" if f"kare-{n}" == DEFAULT else ""),
             "group": "sade"} for n in order]
    return out


def normalize_set(value) -> list[str]:
    """Dört köşenin kodları (sol üst, sağ üst, sağ alt, sol alt).  Tek değer verilirse dört köşeye aynısı konur."""
    if isinstance(value, (list, tuple)) and len(value) == 4:
        return [normalize(v) for v in value]
    if isinstance(value, (list, tuple)) and value:
        value = value[0]
    return [normalize(value)] * 4


def library() -> dict:
    """Arayüzdeki seçim penceresi için kütüphane: gruplar ve her kodun deseni.

    Desen: iç hücreler satır satır onaltılık (1 = beyaz), n = iç hücre sayısı (kenar), frame = çerçeve hücresi."""
    items = []
    for c in choices():
        key = c["key"]
        if key.startswith("simge-"):
            bits, frame = SY.SYMBOLS[SY.INDEX[key[6:]]]["bits"], SY.FRAME
        else:
            bits, frame = plain_bits(int(key[5:])), 1
        n = len(bits)
        width = (n + 3) // 4
        items.append({**c, "n": n, "frame": frame,
                      "bits": "".join(f"{int(''.join(map(str, row)), 2):0{width}x}" for row in bits)})
    return {"groups": groups(), "items": items, "default": DEFAULT}
