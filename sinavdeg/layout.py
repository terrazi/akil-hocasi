"""Form geometrisi (milimetre, sol üst köşe başlangıç).

Form PDF'ini çizen kod da, taranmış kâğıdı okuyan kod da ölçüleri buradan alır;
böylece basılan form ile okunan form her zaman aynı düzeni kullanır.
"""
from __future__ import annotations

import math
import zlib
from dataclasses import dataclass
from functools import cached_property

PAGE_W = 210.0
PAGE_H = 297.0

# --- Köşe işaretçileri (ArUco DICT_4X4_50, kimlik 0..3: sol üst, sağ üst, sağ alt, sol alt)
MARKER_SIZE = 9.0
MARKER_EDGE = 10.0  # sayfa kenarından işaretçinin dış kenarına
MARKER_BITS = {
    0: [[0, 0, 0, 0, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 0, 1, 0],
        [0, 0, 0, 1, 1, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0]],
    1: [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 0],
        [0, 1, 0, 0, 1, 0], [0, 1, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0]],
    2: [[0, 0, 0, 0, 0, 0], [0, 0, 0, 1, 1, 0], [0, 0, 0, 1, 1, 0],
        [0, 0, 0, 1, 0, 0], [0, 1, 1, 0, 1, 0], [0, 0, 0, 0, 0, 0]],
    3: [[0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 1, 0], [0, 1, 0, 0, 1, 0],
        [0, 0, 1, 0, 0, 0], [0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 0, 0]],
}


# Yeni formlarda dört köşede aynı kare kod basılır (logoya benzemesin diye); hangi köşe olduğu kodun kendi
# yönünden ve konumundan anlaşılır.  Yukarıdaki dört ayrı kod eski sürümlerde basılmış formlar içindir.
MARKER_ID = 39
MARKER_UNIFORM = [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0], [0, 1, 1, 0, 0, 0],
                  [0, 0, 1, 0, 1, 0], [0, 1, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0]]


def marker_origin(marker_id: int) -> tuple[float, float]:
    """İşaretçinin sol üst köşesi (mm)."""
    left = MARKER_EDGE
    right = PAGE_W - MARKER_EDGE - MARKER_SIZE
    top = MARKER_EDGE
    bottom = PAGE_H - MARKER_EDGE - MARKER_SIZE
    return {0: (left, top), 1: (right, top), 2: (right, bottom), 3: (left, bottom)}[marker_id]


def marker_corners(marker_id: int) -> list[tuple[float, float]]:
    """İşaretçinin dört köşesi: sol üst, sağ üst, sağ alt, sol alt (mm)."""
    x, y = marker_origin(marker_id)
    s = MARKER_SIZE
    return [(x, y), (x + s, y), (x + s, y + s), (x, y + s)]


# --- Form kodu şeridi (alt kenarda, siyah/beyaz hücreler)
STRIP_X = 45.0
STRIP_Y = 280.0
STRIP_H = 5.0
STRIP_CELL = 2.4
STRIP_START = (1, 0, 1)
STRIP_END = (1, 1)
STRIP_PAYLOAD_BITS = 36
STRIP_BITS = len(STRIP_START) + STRIP_PAYLOAD_BITS + 8 + len(STRIP_END)  # 49

KIND_STUDENT = 0
KIND_KEY = 1

# --- Bölgeler
ID_TOP = 47.0
ID_BOX_Y = 52.5
ID_BOX_H = 7.0
ID_ROW0_Y = 64.0
ID_ROW_PITCH = 5.3
ID_COL0_X = 17.0
ID_COL_PITCH = 6.0
ID_R = 2.1
BLOCK_BOTTOM = 116.0

ANS_X0 = 13.0
ANS_W = 184.0
ANS_HEAD_Y = 124.6
ANS_ROW0_Y = 130.0
ANS_GAP_MIN = 5.0
ANS_GAP_MAX = 12.0

# --- Kitapçık türü (A, B, C, D): öğrenci formunda ad kutusunun altındaki sırada, anahtar şablonunda sağ üstte
BOOKLET_LETTERS = "ABCD"
MAX_BOOKLETS = 4
BK_R = ID_R
BK_PITCH = 6.4
PANEL_ROW_H = 11.0      # sınıf / kitapçık / imza kutularının yüksekliği
BK_SINGLE = "T"         # tek kitapçıklı sınavda formda hazır işaretli basılan "Tek" yuvarlağı (okunmaz)
BK_SLOTS = BOOKLET_LETTERS + BK_SINGLE      # tek kitapçıklı formdaki yuvarlaklar: A B C D (çarpılı) ve T (hazır işaretli)
# Sınıf / kitapçık / imza sırasının düzeni. 1: 1.3.0–1.4.x ile basılan formlar; 2: 1.5.0'dan itibaren (sınıf kutusu dar,
# imza kutusu geniş). Düzen şeritteki özete girer; eski formlar şeritten tanınıp kendi düzeniyle okunur.
FORM_REV = 2
OLD_REVS = (1,)
CLASS_W = {1: 30.0, 2: 22.0}            # sınıf kutusunun genişliği
BK_FIRST = {1: 18.2, 2: 16.2}           # kitapçık kutusunun sol kenarından ilk yuvarlağın merkezine
BK_RIGHT = 4.6                          # son yuvarlağın merkezinden kutunun sağ kenarına
BK_KEY_X0 = 164.0
BK_KEY_PITCH = 8.0
BK_KEY_Y = ID_TOP + 7.6

MAX_ID_DIGITS = 12
MAX_OPTIONS = 5
LETTERS = "ABCDE"
TF_LETTERS = "DY"


@dataclass(frozen=True)
class Density:
    name: str
    rows_max: int
    row_pitch: float
    opt_pitch: float
    label_w: float
    radius: float
    font: float       # şık harfi punto
    num_font: float   # soru numarası punto


NORMAL = Density("normal", 25, 5.9, 6.0, 8.5, 2.2, 6.2, 7.6)
COMPACT = Density("sik", 30, 4.9, 5.0, 7.5, 1.85, 5.2, 6.6)


def _crc8(bits: list[int]) -> int:
    crc = 0
    data = list(bits) + [0] * ((-len(bits)) % 8)
    for i in range(0, len(data), 8):
        byte = 0
        for b in data[i:i + 8]:
            byte = (byte << 1) | b
        crc ^= byte
        for _ in range(8):
            crc = ((crc << 1) ^ 0x07) & 0xFF if crc & 0x80 else (crc << 1) & 0xFF
    return crc


def _to_bits(value: int, width: int) -> list[int]:
    return [(value >> (width - 1 - i)) & 1 for i in range(width)]


def _from_bits(bits: list[int]) -> int:
    v = 0
    for b in bits:
        v = (v << 1) | int(b)
    return v


def types_hash(types: str) -> int:
    return zlib.crc32(types.encode("ascii")) & 0xFF


def exam_code_from_uid(uid: str) -> int:
    return zlib.crc32(uid.encode("utf-8")) & 0xFFF


def max_columns(k: int, d: Density) -> int:
    content = d.label_w + k * d.opt_pitch
    return int(math.floor((ANS_W + ANS_GAP_MIN) / (content + ANS_GAP_MIN) + 1e-9))


def capacity(n_options: int, types: str | None = None) -> int:
    """Tek sayfaya sığan en fazla soru sayısı."""
    k = _k_for(n_options, types)
    return min(255, max_columns(k, COMPACT) * COMPACT.rows_max)


def _k_for(n_options: int, types: str | None) -> int:
    if types and "M" not in types:
        return 2
    return max(2, min(MAX_OPTIONS, n_options))


@dataclass(frozen=True)
class FormSpec:
    n_questions: int
    n_options: int          # çoktan seçmeli sorulardaki şık sayısı (2..5)
    types: str              # soru başına 'M' (çoktan seçmeli) ya da 'T' (doğru-yanlış)
    id_digits: int          # öğrenci numarası hane sayısı
    exam_code: int = 0      # 0..4095, sınavı ayırt eden kod
    kind: int = KIND_STUDENT
    n_booklets: int = 1     # kitapçık türü sayısı: 1 = yok, 2..4 = A–B … A–D
    rev: int = FORM_REV     # sınıf / kitapçık / imza sırasının düzeni (bkz. FORM_REV)

    def __post_init__(self):
        if not (1 <= self.n_questions <= 255):
            raise ValueError("Soru sayısı 1 ile 255 arasında olmalı.")
        if len(self.types) != self.n_questions or set(self.types) - {"M", "T"}:
            raise ValueError("Soru türleri soru sayısıyla uyuşmuyor.")
        if not (2 <= self.n_options <= MAX_OPTIONS):
            raise ValueError("Şık sayısı 2 ile 5 arasında olmalı.")
        if not (1 <= self.id_digits <= MAX_ID_DIGITS):
            raise ValueError(f"Öğrenci numarası hane sayısı 1 ile {MAX_ID_DIGITS} arasında olmalı.")
        if not (1 <= self.n_booklets <= MAX_BOOKLETS):
            raise ValueError(f"Kitapçık türü sayısı 1 ile {MAX_BOOKLETS} arasında olmalı.")
        if self.rev not in CLASS_W:
            raise ValueError("Bilinmeyen form düzeni.")
        if self.n_questions > capacity(self.n_options, self.types):
            raise ValueError(
                f"Bu şık sayısıyla tek sayfaya en fazla {capacity(self.n_options, self.types)} soru sığar.")

    def options(self, q: int) -> str:
        """q. sorunun (0'dan başlar) şık harfleri."""
        return TF_LETTERS if self.types[q] == "T" else LETTERS[:self.n_options]

    @property
    def booklets(self) -> str:
        """Kitapçık harfleri; kitapçık türü yoksa boş."""
        return BOOKLET_LETTERS[:self.n_booklets] if self.n_booklets > 1 else ""

    def code_hash(self) -> int:
        """Şeride yazılan düzen özeti: soru türleri ve (varsa) kitapçık türü sayısı ile kutu düzeni.
        Tek kitapçıklı formda okunan kitapçık yuvarlağı yoktur; özet eski sürümlerle aynıdır."""
        tag = ""
        if self.n_booklets > 1:
            tag = f"K{self.n_booklets}" + ("" if self.rev == 1 else f"R{self.rev}")
        return types_hash(self.types + tag)

    def strip_bits(self) -> list[int]:
        payload = (_to_bits(self.kind, 1) + _to_bits(self.n_questions, 8)
                   + _to_bits(self.n_options, 3) + _to_bits(self.id_digits, 4)
                   + _to_bits(self.code_hash(), 8) + _to_bits(self.exam_code & 0xFFF, 12))
        return list(STRIP_START) + payload + _to_bits(_crc8(payload), 8) + list(STRIP_END)


def decode_strip(bits: list[int]) -> dict | None:
    """Şeritten okunan bitleri çözer; bozuksa None döner."""
    if len(bits) != STRIP_BITS:
        return None
    a = len(STRIP_START)
    if tuple(bits[:a]) != STRIP_START or tuple(bits[-len(STRIP_END):]) != STRIP_END:
        return None
    payload = bits[a:a + STRIP_PAYLOAD_BITS]
    crc = _from_bits(bits[a + STRIP_PAYLOAD_BITS:a + STRIP_PAYLOAD_BITS + 8])
    if _crc8(payload) != crc:
        return None
    return {
        "kind": payload[0],
        "n_questions": _from_bits(payload[1:9]),
        "n_options": _from_bits(payload[9:12]),
        "id_digits": _from_bits(payload[12:16]),
        "types_hash": _from_bits(payload[16:24]),
        "exam_code": _from_bits(payload[24:36]),
    }


class Layout:
    """Bir form tanımının sayfadaki bütün konumları."""

    def __init__(self, spec: FormSpec):
        self.spec = spec
        k = _k_for(spec.n_options, spec.types)
        self.k = k
        if spec.n_questions <= max_columns(k, NORMAL) * NORMAL.rows_max:
            d = NORMAL
        else:
            d = COMPACT
        self.density = d
        n = spec.n_questions
        self.n_cols = int(math.ceil(n / d.rows_max))
        self.rows = int(math.ceil(n / self.n_cols))
        self.col_content = d.label_w + k * d.opt_pitch
        if self.n_cols > 1:
            self.col_gap = min(ANS_GAP_MAX, (ANS_W - self.n_cols * self.col_content) / (self.n_cols - 1))
        else:
            self.col_gap = 0.0
        total = self.n_cols * self.col_content + (self.n_cols - 1) * self.col_gap
        self.ans_x = ANS_X0 + (ANS_W - total) / 2.0

    # --- cevap alanı
    def col_x(self, col: int) -> float:
        return self.ans_x + col * (self.col_content + self.col_gap)

    def q_pos(self, q: int) -> tuple[int, int]:
        return q // self.rows, q % self.rows

    def row_y(self, row: int) -> float:
        return ANS_ROW0_Y + row * self.density.row_pitch

    def option_x(self, col: int, j: int) -> float:
        d = self.density
        return self.col_x(col) + d.label_w + d.opt_pitch / 2.0 + j * d.opt_pitch

    def bubble(self, q: int, j: int) -> tuple[float, float]:
        col, row = self.q_pos(q)
        return self.option_x(col, j), self.row_y(row)

    @cached_property
    def answer_bubbles(self) -> list[list[tuple[float, float]]]:
        return [[self.bubble(q, j) for j in range(len(self.spec.options(q)))]
                for q in range(self.spec.n_questions)]

    @property
    def radius(self) -> float:
        return self.density.radius

    # --- öğrenci numarası
    def id_bubble(self, digit: int, value: int) -> tuple[float, float]:
        return ID_COL0_X + digit * ID_COL_PITCH, ID_ROW0_Y + value * ID_ROW_PITCH

    @cached_property
    def id_bubbles(self) -> list[list[tuple[float, float]]]:
        return [[self.id_bubble(d, v) for v in range(10)] for d in range(self.spec.id_digits)]

    @property
    def id_right(self) -> float:
        return ID_COL0_X + (self.spec.id_digits - 1) * ID_COL_PITCH + 4.0

    @property
    def panel_x(self) -> float:
        """Öğrenci numarası ızgarasının sağındaki panelin sol kenarı."""
        return self.id_right + 5.0

    @property
    def name_box(self) -> tuple[float, float, float, float]:
        """Ad soyad kutusu: x, y, genişlik, yükseklik."""
        x = self.panel_x
        return x, ID_TOP + 3.5, PAGE_W - 12.0 - x, 15.0

    # --- kitapçık türü
    @property
    def panel_row_y(self) -> float:
        """Ad kutusunun altındaki kutu sırasının (sınıf, kitapçık, imza) üst kenarı."""
        return self.name_box[1] + self.name_box[3] + 2.0

    @property
    def class_w(self) -> float:
        """Sınıf kutusunun genişliği."""
        return CLASS_W[self.spec.rev]

    @property
    def booklet_box(self) -> tuple[float, float, float, float]:
        """Öğrenci formundaki kitapçık türü kutusu: x, y, genişlik, yükseklik."""
        n = self.spec.n_booklets
        slots = MAX_BOOKLETS if self.spec.rev == 1 else (n if n > 1 else len(BK_SLOTS))      # kutu, basılan yuvarlak kadar yer tutar
        w = BK_FIRST[self.spec.rev] + (slots - 1) * BK_PITCH + BK_RIGHT
        return self.panel_x + self.class_w + 2.0, self.panel_row_y, w, PANEL_ROW_H

    @cached_property
    def booklet_bubbles(self) -> list[tuple[float, float]]:
        """Programın okuduğu kitapçık yuvarlakları (A…); tek kitapçıklı sınavda yoktur."""
        n = self.spec.n_booklets
        if n <= 1:
            return []
        if self.spec.kind == KIND_KEY:
            return [(BK_KEY_X0 + j * BK_KEY_PITCH, BK_KEY_Y) for j in range(n)]
        return self.booklet_slots[:n]

    @cached_property
    def booklet_slots(self) -> list[tuple[float, float]]:
        """Öğrenci formundaki kitapçık kutusunda yuvarlak yerleri (A, B, C, D, T); yerler kitapçık sayısına bağlı değildir.

        Çok kitapçıklı formda yalnızca o sınavın türleri basılır ve okunur (booklet_bubbles); tek kitapçıklı formda
        beşi de basılır: A–D çarpılı, T hazır işaretli. Bunlar okunmaz."""
        x, y, _w, _h = self.booklet_box
        x0 = x + BK_FIRST[self.spec.rev]
        return [(x0 + j * BK_PITCH, y + 7.0) for j in range(len(BK_SLOTS))]

    # --- şerit
    def strip_cells(self) -> list[tuple[float, float, float, float]]:
        return [(STRIP_X + i * STRIP_CELL, STRIP_Y, STRIP_CELL, STRIP_H) for i in range(STRIP_BITS)]

    def to_json(self) -> dict:
        """Arayüzün tarama görüntüsü üzerine çizim yapabilmesi için konumlar."""
        return {
            "page": [PAGE_W, PAGE_H],
            "radius": self.radius,
            "id_radius": ID_R,
            "answers": [[[round(x, 3), round(y, 3)] for x, y in row] for row in self.answer_bubbles],
            "options": [self.spec.options(q) for q in range(self.spec.n_questions)],
            "ids": [[[round(x, 3), round(y, 3)] for x, y in col] for col in self.id_bubbles],
            "name_box": [round(v, 3) for v in self.name_box],
            "booklets": [[round(x, 3), round(y, 3)] for x, y in self.booklet_bubbles],
            "booklet_letters": self.spec.booklets,
            "density": self.density.name,
            "columns": self.n_cols,
            "rows": self.rows,
        }
