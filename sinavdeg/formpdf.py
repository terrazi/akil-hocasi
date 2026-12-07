"""Öğrenci cevap formu ve cevap anahtarı şablonunu PDF olarak üretir."""
from __future__ import annotations

import dataclasses
import io

from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

from . import APP_NAME, __version__
from . import layout as L
from . import markers as MK
from . import model as M
from .paths import asset_path

MM = 72.0 / 25.4
PT_MM = 25.4 / 72.0
FONT = "SDSans"
FONT_B = "SDSans-Bold"
CLASS_LABEL = "SINIF"            # öğrencinin elle yazdığı kutu; program okumaz (Ayarlar'dan değiştirilebilir)
FOOTER_TEXT = "BAŞARILAR DİLERİZ."   # formun sağ alt köşesindeki yazı (Ayarlar'dan değiştirilebilir)
GLYPH_GRAY = 0.55                # yuvarlakların içindeki harf ve rakamların tonu
_fonts_ready = False


def _ensure_fonts() -> None:
    global _fonts_ready
    if not _fonts_ready:
        pdfmetrics.registerFont(TTFont(FONT, asset_path("DejaVuSans.ttf")))
        pdfmetrics.registerFont(TTFont(FONT_B, asset_path("DejaVuSans-Bold.ttf")))
        _fonts_ready = True


class Pen:
    """Milimetre ve sol üst başlangıçla çizim yapan ince sarmalayıcı."""

    def __init__(self, c: canvas.Canvas):
        self.c = c

    @staticmethod
    def X(x: float) -> float:
        return x * MM

    @staticmethod
    def Y(y: float) -> float:
        return (L.PAGE_H - y) * MM

    def rect(self, x, y, w, h, lw=0.25, stroke=0.0, fill=None, radius=0.0):
        c = self.c
        c.setLineWidth(lw * MM)
        if stroke is not None:
            c.setStrokeGray(stroke)
        if fill is not None:
            c.setFillGray(fill)
        args = (self.X(x), self.Y(y + h), w * MM, h * MM)
        kw = dict(stroke=0 if stroke is None else 1, fill=0 if fill is None else 1)
        if radius:
            c.roundRect(*args, radius * MM, **kw)
        else:
            c.rect(*args, **kw)

    def image(self, data: bytes, x, y, w, h) -> None:
        """Görüntüyü verilen kutunun içine, oranını bozmadan ortalayarak çizer; bozuk görüntü formu engellemez."""
        try:
            self.c.drawImage(ImageReader(io.BytesIO(data)), self.X(x), self.Y(y + h), w * MM, h * MM,
                             preserveAspectRatio=True, anchor="c")
        except Exception:
            pass

    def circle(self, x, y, r, lw=0.2, stroke=0.0, fill=None):
        c = self.c
        c.setLineWidth(lw * MM)
        if stroke is not None:
            c.setStrokeGray(stroke)
        if fill is not None:
            c.setFillGray(fill)
        c.circle(self.X(x), self.Y(y), r * MM, stroke=0 if stroke is None else 1, fill=0 if fill is None else 1)

    def line(self, x1, y1, x2, y2, lw=0.2, gray=0.0):
        c = self.c
        c.setLineWidth(lw * MM)
        c.setStrokeGray(gray)
        c.line(self.X(x1), self.Y(y1), self.X(x2), self.Y(y2))

    def text(self, x, y, s, size=8.0, bold=False, gray=0.0, align="left", max_w=None):
        """y taban çizgisidir. max_w verilirse yazı sığana kadar küçültülür, yine sığmazsa kısaltılır."""
        s = "" if s is None else str(s)
        if not s:
            return
        c = self.c
        font = FONT_B if bold else FONT
        if max_w is not None:
            limit = max_w * MM
            while size > 5.0 and pdfmetrics.stringWidth(s, font, size) > limit:
                size -= 0.25
            if pdfmetrics.stringWidth(s, font, size) > limit:
                while len(s) > 1 and pdfmetrics.stringWidth(s + "…", font, size) > limit:
                    s = s[:-1]
                s = s.rstrip() + "…"
        c.setFont(font, size)
        c.setFillGray(gray)
        if align == "center":
            c.drawCentredString(self.X(x), self.Y(y), s)
        elif align == "right":
            c.drawRightString(self.X(x), self.Y(y), s)
        else:
            c.drawString(self.X(x), self.Y(y), s)

    def centered_glyph(self, x, y, s, size, gray=0.0, bold=False):
        """Harfi (x, y) noktasına dikeyde de ortalar."""
        self.text(x, y + size * PT_MM * 0.36, s, size=size, gray=gray, align="center", bold=bold)


# ---------------------------------------------------------------- parçalar

def _draw_marker(p: Pen, corner: int, key: str) -> None:
    """Köşe kodu: siyah kare, içinde beyaz hücreler (sade kodda 4x4, simgeli kodda 8x8 hücre)."""
    x0, y0 = L.marker_origin(corner)
    s = L.MARKER_SIZE
    bits = MK.cells(key)
    n = len(bits)
    cell = s / n
    p.rect(x0, y0, s, s, stroke=None, fill=0.0)
    for r in range(n):
        c = 0
        while c < n:
            if bits[r][c]:
                c2 = c
                while c2 < n and bits[r][c2]:
                    c2 += 1
                p.rect(x0 + c * cell, y0 + r * cell - 0.01, (c2 - c) * cell, cell + 0.02, stroke=None, fill=1.0)
                c = c2
            else:
                c += 1


def _draw_strip(p: Pen, spec: L.FormSpec) -> None:
    bits = spec.strip_bits()
    i = 0
    while i < len(bits):
        if bits[i]:
            j = i
            while j < len(bits) and bits[j]:
                j += 1
            p.rect(L.STRIP_X + i * L.STRIP_CELL, L.STRIP_Y, (j - i) * L.STRIP_CELL, L.STRIP_H, stroke=None, fill=0.0)
            i = j
        else:
            i += 1


def _bubble(p: Pen, x, y, r, label, font, filled=False):
    if filled:
        p.circle(x, y, r, lw=0.2, stroke=0.0, fill=0.0)
    else:
        p.circle(x, y, r, lw=0.2, stroke=0.0, fill=None)
        p.centered_glyph(x, y, label, font, gray=GLYPH_GRAY, bold=True)


def _crossed_bubble(p: Pen, x, y, r, label, font):
    """Bu sınavda geçerli olmayan seçenek: yuvarlak basılır, üstüne çarpı konur."""
    _bubble(p, x, y, r, label, font)
    k = r * 1.15
    p.line(x - k, y - k, x + k, y + k, lw=0.24)
    p.line(x - k, y + k, x + k, y - k, lw=0.24)


def _preset_bubble(p: Pen, x, y, r, label, font):
    """Formda hazır işaretli basılan yuvarlak: siyah zemin, beyaz harf."""
    p.circle(x, y, r, lw=0.2, stroke=0.0, fill=0.0)
    p.centered_glyph(x, y, label, font, gray=1.0, bold=True)


DEFAULT_FIELDS = ["ders_kodu", "ders_adi", "sinav", "tarih", "donem", "ogretim"]
LOGO_BOX = (13.5, 15.0)      # logo kutusu: genişlik, yükseklik (mm)
LOGO_Y = 8.2


def _logo_bytes(path) -> bytes | None:
    if not path:
        return None
    try:
        with open(path, "rb") as f:
            return f.read()
    except OSError:
        return None


def _header(p: Pen, exam: dict, title: str, style: dict | None = None) -> None:
    st = style or {}
    info = exam["info"]
    unit = (st.get("header1") or info.get("birim") or "").strip()
    sub = (st.get("header2") or "").strip() or " – ".join(
        v for v in ((info.get(k) or "").strip() for k in ("bolum", "program")) if v)
    left, right = _logo_bytes(st.get("logo_left")), _logo_bytes(st.get("logo_right"))
    lw_, lh_ = LOGO_BOX
    if left:                                   # köşe karelerinin yanında, başlığın iki ucunda
        p.image(left, 22.5, LOGO_Y, lw_, lh_)
    if right:
        p.image(right, L.PAGE_W - 22.5 - lw_, LOGO_Y, lw_, lh_)
    mw = 132 if (left or right) else 164
    if unit and sub:
        p.text(105, 13.2, unit, size=9.2, bold=True, align="center", max_w=mw)
        p.text(105, 16.9, sub, size=8.0, align="center", max_w=mw)
        p.text(105, 21.8, title, size=12, bold=True, align="center", max_w=mw)
    else:
        p.text(105, 14.6, unit or sub, size=9.5, bold=True, align="center", max_w=mw)
        p.text(105, 20.4, title, size=12.5, bold=True, align="center", max_w=mw)

    fields = st.get("fields")
    if fields is None:
        fields = DEFAULT_FIELDS
    fields = list(fields)[:6]
    x0, y0, w, h = 12.0, 23.6, 186.0, 19.8
    p.rect(x0, y0, w, h, lw=0.3, radius=1.5)
    split = x0 + w * 0.36
    n_rows = max(1, (len(fields) + 1) // 2)
    rh = h / n_rows
    for i in range(1, n_rows):
        p.line(x0, y0 + i * rh, x0 + w, y0 + i * rh, lw=0.15, gray=0.6)
    if len(fields) > 1:
        p.line(split, y0, split, y0 + h, lw=0.15, gray=0.6)

    donem = " ".join(v for v in (info.get("akademik_yil", "").strip(), info.get("donem", "").strip()) if v)
    zaman = M.date_time_label(exam)
    sure = info.get("sure", "").strip()
    if sure:
        zaman = (zaman + "  ·  " if zaman else "") + f"Süre: {sure} dk"
    derslik = info.get("derslik", "").strip()
    if derslik and "derslik" not in fields:
        donem = (donem + "  ·  " if donem else "") + f"Derslik: {derslik}"
    known = {
        "ders_kodu": ("Ders Kodu", info.get("ders_kodu", "")),
        "ders_adi": ("Ders Adı", info.get("ders_adi", "")),
        "sinav": ("Sınav", M.sinav_label(exam)),
        "tarih": ("Tarih / Saat", zaman),
        "donem": ("Dönem", donem),
        "ogretim": ("Öğretim Elemanı", M.instructor_label(exam)),
        "derslik": ("Derslik", derslik),
        "bolum": ("Bölüm", info.get("bolum", "")),
        "program": ("Program", info.get("program", "")),
        "birim": ("Üniversite / Okul", info.get("birim", "")),
    }
    for i, name in enumerate(fields):
        if name not in known:
            continue
        label, value = known[name]
        row, col = divmod(i, 2)
        cx = split if col else x0
        cw = (x0 + w - split) if col else ((split - x0) if len(fields) > 1 else w)
        ty = y0 + row * rh + 2.5 + (rh - 6.6) * 0.3
        p.text(cx + 1.6, ty, "TARİH / SAAT" if name == "tarih" else label.upper(), size=5.2, gray=0.4)
        p.text(cx + 1.6, ty + 2.8, (value or "").strip(), size=8.6, bold=True, max_w=cw - 3.2)


def _example_marks(p: Pen, x: float, y: float) -> None:
    """Doğru ve yanlış işaretleme örnekleri."""
    r = 1.9
    p.text(x, y + 0.9, "Doğru:", size=6.6, bold=True)
    p.circle(x + 12.5, y, r, fill=0.0)
    xx = x + 21.0
    p.text(xx, y + 0.9, "Yanlış:", size=6.6, bold=True)
    xx += 13.0
    # tik
    p.circle(xx, y, r)
    p.line(xx - 1.0, y + 0.1, xx - 0.2, y + 0.9, lw=0.35)
    p.line(xx - 0.2, y + 0.9, xx + 1.2, y - 1.0, lw=0.35)
    xx += 5.6
    # çarpı
    p.circle(xx, y, r)
    p.line(xx - 1.0, y - 1.0, xx + 1.0, y + 1.0, lw=0.35)
    p.line(xx - 1.0, y + 1.0, xx + 1.0, y - 1.0, lw=0.35)
    xx += 5.6
    # nokta
    p.circle(xx, y, r)
    p.circle(xx, y, 0.55, stroke=None, fill=0.0)
    xx += 5.6
    # taşan karalama
    p.circle(xx, y, r)
    p.line(xx - 2.6, y + 0.6, xx + 2.6, y - 0.6, lw=0.6)


DEFAULT_RULES = [
    "Kurşun kalemle, yuvarlağın içini tamamen doldurunuz.",
    "Her soruda yalnızca bir yuvarlak işaretleyiniz.",
    "Değiştirdiğiniz işareti iz bırakmadan siliniz.",
    "Köşelerdeki kareleri ve alttaki şeridi karalamayınız.",
    "Öğrenci numaranızı hem yazınız hem kodlayınız.",
]
BOOKLET_RULE = "Kitapçık türünüzü ({}) mutlaka işaretleyiniz."


def _student_block(p: Pen, lay: L.Layout, student: dict | None, style: dict | None = None, booklet: str = "") -> None:
    spec = lay.spec
    d = spec.id_digits
    no = M.normalize_no(student.get("no")) if student else ""
    prefill = no if (no and len(no) == d) else ""

    p.rect(12.0, L.ID_TOP, lay.id_right - 12.0, L.BLOCK_BOTTOM - L.ID_TOP, lw=0.3, radius=1.5)
    p.text(13.8, L.ID_TOP + 3.6, "ÖĞRENCİ NUMARASI", size=6.6, bold=True)
    for i in range(d):
        bx = L.ID_COL0_X + i * L.ID_COL_PITCH - L.ID_COL_PITCH / 2
        p.rect(bx, L.ID_BOX_Y, L.ID_COL_PITCH, L.ID_BOX_H, lw=0.25)
        if prefill:
            p.centered_glyph(bx + L.ID_COL_PITCH / 2, L.ID_BOX_Y + L.ID_BOX_H / 2, prefill[i], 10, bold=True)
        for v in range(10):
            x, y = lay.id_bubble(i, v)
            _bubble(p, x, y, L.ID_R, str(v), 6.0, filled=bool(prefill) and prefill[i] == str(v))

    # sağ panel
    nx, ny, nw, nh = lay.name_box
    p.rect(nx, ny, nw, nh, lw=0.3, radius=1.2)
    p.text(nx + 1.6, ny + 3.2, "ADI SOYADI", size=5.6, gray=0.4)
    if student and (student.get("ad") or "").strip():
        p.text(nx + 2.5, ny + 10.6, student["ad"].strip(), size=12, bold=True, max_w=nw - 5)

    by = lay.panel_row_y
    bh = L.PANEL_ROW_H
    st = style or {}
    w1 = lay.class_w                           # sınıf | kitapçık türü | imza
    p.rect(nx, by, w1, bh, lw=0.3, radius=1.2)
    p.text(nx + 1.6, by + 3.2, (st.get("class_label") or CLASS_LABEL).strip(), size=5.6, gray=0.4, max_w=w1 - 3)
    kx, ky, kw, kh = lay.booklet_box
    p.rect(kx, ky, kw, kh, lw=0.5, radius=1.2)
    p.text(kx + 1.6, ky + 3.2, "KİTAPÇIK", size=5.6, bold=True)
    p.text(kx + 1.6, ky + 5.6, "TÜRÜ", size=5.6, bold=True)
    if spec.n_booklets > 1:                    # yalnızca bu sınavın türleri basılır; öğrenci işaretler, program okur
        for (x, y), ch in zip(lay.booklet_bubbles, spec.booklets):
            _bubble(p, x, y, L.BK_R, ch, 6.0, filled=(booklet == ch))
    else:                                      # tek kitapçık: T hazır işaretli, A–D çarpılı basılır (okunmaz)
        for (x, y), ch in zip(lay.booklet_slots, L.BK_SLOTS):
            if ch == L.BK_SINGLE:
                _preset_bubble(p, x, y, L.BK_R, ch, 6.0)
            else:
                _crossed_bubble(p, x, y, L.BK_R, ch, 6.0)
    ix = kx + kw + 2.0
    p.rect(ix, by, nx + nw - ix, bh, lw=0.3, radius=1.2)
    p.text(ix + 1.6, by + 3.2, "İMZA", size=5.6, gray=0.4)

    iy = by + bh + 2.0
    ih = L.BLOCK_BOTTOM - iy
    p.rect(nx, iy, nw, ih, lw=0.3, radius=1.2)
    p.text(nx + 2.0, iy + 4.0, "İŞARETLEME KURALLARI", size=6.6, bold=True)
    custom = [str(s).strip() for s in ((style or {}).get("rules") or []) if str(s).strip()]
    lines = custom[:6] if custom else DEFAULT_RULES + ([BOOKLET_RULE.format(", ".join(spec.booklets))] if spec.n_booklets > 1 else [])
    ty = iy + 8.0
    step = 3.5 if len(lines) <= 5 else 3.2
    for s in lines:
        p.text(nx + 2.0, ty, s if s.startswith(("•", "-", "–")) else "• " + s, size=6.4, max_w=nw - 4)
        ty += step
    _example_marks(p, nx + 2.0, min(ty + 1.4, L.BLOCK_BOTTOM - 3.0))


def _key_block(p: Pen, lay: L.Layout, booklet: str = "") -> None:
    spec = lay.spec
    x0, y0, w, h = 12.0, L.ID_TOP, 186.0, L.BLOCK_BOTTOM - L.ID_TOP
    p.rect(x0, y0, w, h, lw=0.3, radius=1.5)
    if spec.n_booklets > 1:                    # bu anahtar hangi kitapçığın?
        bx = L.BK_KEY_X0 - 37.0
        p.rect(bx, y0 + 2.4, x0 + w - 2.4 - bx, 10.4, lw=0.5, radius=1.2)
        p.text(bx + 2.0, y0 + 6.4, "KİTAPÇIK TÜRÜ", size=7.4, bold=True)
        p.text(bx + 2.0, y0 + 10.0, "(birini işaretleyin)", size=5.6, gray=0.35)
        for j, (x, y) in enumerate(lay.booklet_bubbles):
            ch = L.BOOKLET_LETTERS[j]
            _bubble(p, x, y, L.BK_R, ch, 6.0, filled=(booklet == ch))
    n_mc = spec.types.count("M")
    n_tf = spec.types.count("T")
    parts = [f"Toplam {spec.n_questions} soru"]
    if n_mc:
        parts.append(f"{n_mc} çoktan seçmeli ({spec.n_options} şıklı)")
    if n_tf:
        parts.append(f"{n_tf} doğru–yanlış")
    p.text(x0 + 4, y0 + 9, "Bu sayfa cevap anahtarıdır.", size=13, bold=True)
    p.text(x0 + 4, y0 + 16, "  ·  ".join(parts), size=9.5, gray=0.25)
    lines = [
        "1.  Her soru için doğru şıkkın yuvarlağını koyu kalemle tamamen doldurunuz.",
        "2.  Doğru–yanlış sorularında D (doğru) ya da Y (yanlış) yuvarlağını doldurunuz.",
        "3.  İptal etmek istediğiniz soruyu boş bırakınız; programda o soruyu “iptal” olarak işaretleyebilirsiniz.",
        "4.  Doldurduğunuz sayfayı tarayıp (PDF) ya da fotoğrafını çekip programda “Cevap Anahtarı” adımına yükleyiniz.",
        "5.  Program okuduğu anahtarı ekranda gösterir; yüklemeden sonra kontrol edip gerekirse düzeltebilirsiniz.",
        "6.  Köşelerdeki siyah kareler ve alttaki şerit okuma içindir; üzerlerine yazı yazmayınız.",
    ]
    step = 6.0
    if spec.n_booklets > 1:
        lines = ["0.  Her kitapçık türü için ayrı bir sayfa doldurunuz ve sağ üstte o sayfanın kitapçık türünü işaretleyiniz."] + lines
        lines = [f"{i}." + s[2:] for i, s in enumerate(lines, 1)]
        step = 5.2
    ty = y0 + 25.5
    for s in lines:
        p.text(x0 + 4, ty, s, size=8.2, max_w=w - 8)
        ty += step
    _example_marks(p, x0 + 4, y0 + h - 5.5)


def _answers(p: Pen, lay: L.Layout, marks: list[str] | None) -> None:
    spec = lay.spec
    d = lay.density
    p.text(L.ANS_X0, 121.2, "CEVAPLAR", size=6.6, bold=True)
    for col in range(lay.n_cols):
        first = col * lay.rows
        last = min(spec.n_questions, first + lay.rows)
        col_types = spec.types[first:last]
        head = L.LETTERS[:spec.n_options] if "M" in col_types else L.TF_LETTERS
        for j, ch in enumerate(head):
            p.text(lay.option_x(col, j), L.ANS_HEAD_Y + 1.0, ch, size=d.font, bold=True, gray=0.3, align="center")
        cx = lay.col_x(col)
        for row in range(last - first):
            q = first + row
            y = lay.row_y(row)
            p.text(cx + d.label_w - 1.4, y + d.num_font * PT_MM * 0.36, str(q + 1),
                   size=d.num_font, bold=True, align="right")
            opts = spec.options(q)
            mark = marks[q] if marks and q < len(marks) else ""
            for j, ch in enumerate(opts):
                x, _ = lay.bubble(q, j)
                _bubble(p, x, y, d.radius, ch, d.font, filled=(ch == mark))
            if (row + 1) % 5 == 0 and row + 1 < last - first:
                yy = y + d.row_pitch / 2
                p.line(cx + 1.0, yy, cx + lay.col_content, yy, lw=0.12, gray=0.7)


FOOTER_X0 = L.STRIP_X + L.STRIP_BITS * L.STRIP_CELL + 2.4     # şeridin sağındaki boşluğun başı


def _footer(p: Pen, lay: L.Layout, style: dict | None = None) -> None:
    spec = lay.spec
    key = spec.kind == L.KIND_KEY
    p.text(22.0, L.STRIP_Y + 3.4, f"{'A' if key else 'Ö'}-{spec.exam_code:04d} · {spec.n_questions} soru", size=5.4, gray=0.4)
    if key:                                    # öğretim elemanının şablonu: hangi sürümle basıldığı yazar
        p.text(188.0, L.STRIP_Y + 3.4, f"{APP_NAME} {__version__}", size=5.0, gray=0.5, align="right")
        return
    text = ((style or {}).get("footer") or FOOTER_TEXT).strip()
    p.text(188.0, L.STRIP_Y + 3.5, text, size=6.2, bold=True, align="right", max_w=188.0 - FOOTER_X0)


def _draw_page(c: canvas.Canvas, exam: dict, lay: L.Layout, student: dict | None, marks: list[str] | None,
               style: dict | None = None, booklet: str = "") -> None:
    p = Pen(c)
    spec = lay.spec
    st = style or {}
    keys = MK.normalize_set(st.get("markers") or st.get("marker"))    # sol üst, sağ üst, sağ alt, sol alt
    for corner in range(4):                    # eski formlardaki köşeye özel kodlar yalnızca sınamalarda basılır
        _draw_marker(p, corner, f"kare-{corner}" if st.get("legacy_markers") else keys[corner])
    is_key = spec.kind == L.KIND_KEY
    title = "CEVAP ANAHTARI" if is_key else (((style or {}).get("title") or "").strip() or "ÖĞRENCİ CEVAP FORMU")
    _header(p, exam, title, style)
    if is_key:
        _key_block(p, lay, booklet)
    else:
        _student_block(p, lay, student, style, booklet)
    _answers(p, lay, marks)
    _draw_strip(p, spec)
    _footer(p, lay, style)


def build_form_pdf(exam: dict, kind: int = L.KIND_STUDENT, students: list[dict] | None = None,
                   marks: list[str] | None = None, style: dict | None = None, booklet: str = "",
                   rev: int | None = None) -> bytes:
    """Form PDF'ini bayt olarak döndürür.

    kind      : L.KIND_STUDENT (öğrenci formu) ya da L.KIND_KEY (cevap anahtarı şablonu)
    students  : verilirse her öğrenci için adı ve numarası basılı, numarası kodlanmış bir sayfa üretilir
    marks     : verilirse bu şıklar dolu basılır (ör. cevap anahtarının çıktısı)
    style     : Ayarlar'daki form şablonu (başlık satırları, bilgi alanları, kurallar, logo dosyaları)
    booklet   : verilirse bu kitapçık türünün yuvarlağı dolu basılır
    rev       : verilirse form o düzenle basılır (L.FORM_REV; eski düzen yalnızca sınamalarda kullanılır)
    """
    _ensure_fonts()
    spec = M.form_spec(exam, kind)
    if rev is not None and rev != spec.rev:
        spec = dataclasses.replace(spec, rev=rev)
    lay = L.Layout(spec)
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=(L.PAGE_W * MM, L.PAGE_H * MM), pageCompression=1)
    c.setTitle(M.exam_title(exam) + (" – Cevap Anahtarı" if kind == L.KIND_KEY else " – Cevap Formu"))
    c.setAuthor(APP_NAME)
    pages = students if (students and kind == L.KIND_STUDENT) else [None]
    for st in pages:
        _draw_page(c, exam, lay, st, marks, style, booklet)
        c.showPage()
    c.save()
    return buf.getvalue()
