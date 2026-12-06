"""Öğrenci cevap formu ve cevap anahtarı şablonunu PDF olarak üretir."""
from __future__ import annotations

import io

from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

from . import APP_NAME, __version__
from . import layout as L
from . import model as M
from .paths import asset_path

MM = 72.0 / 25.4
PT_MM = 25.4 / 72.0
FONT = "SDSans"
FONT_B = "SDSans-Bold"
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

def _draw_marker(p: Pen, marker_id: int) -> None:
    x0, y0 = L.marker_origin(marker_id)
    s = L.MARKER_SIZE
    cell = s / 6.0
    p.rect(x0, y0, s, s, stroke=None, fill=0.0)
    bits = L.MARKER_BITS[marker_id]
    for r in range(6):
        c = 0
        while c < 6:
            if bits[r][c]:
                c2 = c
                while c2 < 6 and bits[r][c2]:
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
        p.centered_glyph(x, y, label, font, gray=0.55)


def _header(p: Pen, exam: dict, title: str) -> None:
    info = exam["info"]
    unit = (info.get("birim") or "").strip()
    sub = " – ".join(v for v in ((info.get(k) or "").strip() for k in ("bolum", "program")) if v)
    if unit and sub:
        p.text(105, 13.2, unit, size=9.2, bold=True, align="center", max_w=164)
        p.text(105, 16.9, sub, size=8.0, align="center", max_w=164)
        p.text(105, 21.8, title, size=12, bold=True, align="center", max_w=164)
    else:
        p.text(105, 14.6, unit or sub, size=9.5, bold=True, align="center", max_w=164)
        p.text(105, 20.4, title, size=12.5, bold=True, align="center", max_w=164)

    x0, y0, w, h = 12.0, 23.6, 186.0, 19.8
    p.rect(x0, y0, w, h, lw=0.3, radius=1.5)
    split = x0 + w * 0.36
    rows = [y0 + 5.1, y0 + 11.7, y0 + 18.3]
    for yy in (y0 + h / 3, y0 + 2 * h / 3):
        p.line(x0, yy, x0 + w, yy, lw=0.15, gray=0.6)
    p.line(split, y0, split, y0 + h, lw=0.15, gray=0.6)

    donem = " ".join(v for v in (info.get("akademik_yil", "").strip(), info.get("donem", "").strip()) if v)
    zaman = M.date_time_label(exam)
    sure = info.get("sure", "").strip()
    if sure:
        zaman = (zaman + "  ·  " if zaman else "") + f"Süre: {sure} dk"
    derslik = info.get("derslik", "").strip()
    if derslik:
        donem = (donem + "  ·  " if donem else "") + f"Derslik: {derslik}"

    cells = [
        (x0, rows[0], "Ders Kodu", info.get("ders_kodu", ""), split - x0),
        (split, rows[0], "Ders Adı", info.get("ders_adi", ""), x0 + w - split),
        (x0, rows[1], "Sınav", M.sinav_label(exam), split - x0),
        (split, rows[1], "Tarih / Saat", zaman, x0 + w - split),
        (x0, rows[2], "Dönem", donem, split - x0),
        (split, rows[2], "Öğretim Elemanı", M.instructor_label(exam), x0 + w - split),
    ]
    for cx, cy, label, value, cw in cells:
        p.text(cx + 1.6, cy - 2.6, label.upper(), size=5.2, gray=0.4)
        p.text(cx + 1.6, cy + 0.2, (value or "").strip(), size=8.6, bold=True, max_w=cw - 3.2)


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


def _student_block(p: Pen, lay: L.Layout, student: dict | None) -> None:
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

    by = ny + nh + 2.0
    bh = 11.0
    w1 = nw * 0.38
    p.rect(nx, by, w1, bh, lw=0.3, radius=1.2)
    p.text(nx + 1.6, by + 3.2, "ŞUBE / GRUP", size=5.6, gray=0.4)
    p.rect(nx + w1 + 2.0, by, nw - w1 - 2.0, bh, lw=0.3, radius=1.2)
    p.text(nx + w1 + 3.6, by + 3.2, "İMZA", size=5.6, gray=0.4)

    iy = by + bh + 2.0
    ih = L.BLOCK_BOTTOM - iy
    p.rect(nx, iy, nw, ih, lw=0.3, radius=1.2)
    p.text(nx + 2.0, iy + 4.0, "İŞARETLEME KURALLARI", size=6.6, bold=True)
    lines = [
        "• Kurşun kalemle, yuvarlağın içini tamamen doldurunuz.",
        "• Her soruda yalnızca bir yuvarlak işaretleyiniz.",
        "• Değiştirdiğiniz işareti iz bırakmadan siliniz.",
        "• Köşelerdeki kareleri ve alttaki şeridi karalamayınız.",
        "• Öğrenci numaranızı hem yazınız hem kodlayınız.",
    ]
    ty = iy + 8.0
    for s in lines:
        p.text(nx + 2.0, ty, s, size=6.4, max_w=nw - 4)
        ty += 3.5
    _example_marks(p, nx + 2.0, min(ty + 1.6, L.BLOCK_BOTTOM - 3.0))


def _key_block(p: Pen, lay: L.Layout) -> None:
    spec = lay.spec
    x0, y0, w, h = 12.0, L.ID_TOP, 186.0, L.BLOCK_BOTTOM - L.ID_TOP
    p.rect(x0, y0, w, h, lw=0.3, radius=1.5)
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
    ty = y0 + 25.5
    for s in lines:
        p.text(x0 + 4, ty, s, size=8.2, max_w=w - 8)
        ty += 6.0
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


def _footer(p: Pen, lay: L.Layout) -> None:
    spec = lay.spec
    kind = "A" if spec.kind == L.KIND_KEY else "Ö"
    p.text(22.0, L.STRIP_Y + 3.4, f"{kind}-{spec.exam_code:04d} · {spec.n_questions} soru", size=5.4, gray=0.4)
    p.text(188.0, L.STRIP_Y + 3.4, f"{APP_NAME} {__version__}", size=5.0, gray=0.5, align="right")


def _draw_page(c: canvas.Canvas, exam: dict, lay: L.Layout, student: dict | None, marks: list[str] | None) -> None:
    p = Pen(c)
    spec = lay.spec
    for mid in range(4):
        _draw_marker(p, mid)
    is_key = spec.kind == L.KIND_KEY
    _header(p, exam, "CEVAP ANAHTARI" if is_key else "ÖĞRENCİ CEVAP FORMU")
    if is_key:
        _key_block(p, lay)
    else:
        _student_block(p, lay, student)
    _answers(p, lay, marks)
    _draw_strip(p, spec)
    _footer(p, lay)


def build_form_pdf(exam: dict, kind: int = L.KIND_STUDENT, students: list[dict] | None = None,
                   marks: list[str] | None = None) -> bytes:
    """Form PDF'ini bayt olarak döndürür.

    kind      : L.KIND_STUDENT (öğrenci formu) ya da L.KIND_KEY (cevap anahtarı şablonu)
    students  : verilirse her öğrenci için adı ve numarası basılı, numarası kodlanmış bir sayfa üretilir
    marks     : verilirse bu şıklar dolu basılır (ör. cevap anahtarının çıktısı)
    """
    _ensure_fonts()
    spec = M.form_spec(exam, kind)
    lay = L.Layout(spec)
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=(L.PAGE_W * MM, L.PAGE_H * MM), pageCompression=1)
    c.setTitle(M.exam_title(exam) + (" – Cevap Anahtarı" if kind == L.KIND_KEY else " – Cevap Formu"))
    c.setAuthor(APP_NAME)
    pages = students if (students and kind == L.KIND_STUDENT) else [None]
    for st in pages:
        _draw_page(c, exam, lay, st, marks)
        c.showPage()
    c.save()
    return buf.getvalue()
