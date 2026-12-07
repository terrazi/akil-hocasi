"""Deneme amaçlı yapay tarama üretimi: formu doldurur, tarayıcı ve telefon
kamerası bozulmalarını taklit eder. Testlerde ve programın kendi kendini
sınamasında kullanılır."""
from __future__ import annotations

import cv2
import numpy as np

from . import formpdf, pdfio
from . import layout as L
from . import model as M


def render_form(exam: dict, kind: int = L.KIND_STUDENT, dpi: int = 200, rev: int | None = None,
                style: dict | None = None) -> np.ndarray:
    pdf = formpdf.build_form_pdf(exam, kind, rev=rev, style=style)
    return next(pdfio.render_pdf_pages(pdf, dpi=dpi))


def _pencil(img: np.ndarray, cx: float, cy: float, r: float, darkness: float, rng, style: str = "fill") -> None:
    """Bir yuvarlağa kurşun kalem işareti çizer (img: BGR, yerinde değişir)."""
    R = int(np.ceil(r * 1.4)) + 2
    x0, y0 = int(round(cx)) - R, int(round(cy)) - R
    size = 2 * R + 1
    mask = np.zeros((size, size), dtype=np.float32)
    c = (R + (cx - round(cx)), R + (cy - round(cy)))
    if style == "fill":
        rr = r * rng.uniform(0.82, 1.04)
        cv2.circle(mask, (int(round(c[0])), int(round(c[1]))), int(round(rr)), 1.0, -1, cv2.LINE_AA)
    elif style == "scribble":
        for _ in range(int(rng.integers(5, 9))):
            a = rng.uniform(0, np.pi)
            off = rng.uniform(-0.6, 0.6) * r
            p1 = (int(c[0] + np.cos(a) * r - np.sin(a) * off), int(c[1] + np.sin(a) * r + np.cos(a) * off))
            p2 = (int(c[0] - np.cos(a) * r - np.sin(a) * off), int(c[1] - np.sin(a) * r + np.cos(a) * off))
            cv2.line(mask, p1, p2, 1.0, max(2, int(r * 0.28)), cv2.LINE_AA)
    elif style == "cross":
        k = r * 0.75
        t = max(1, int(r * 0.16))
        cv2.line(mask, (int(c[0] - k), int(c[1] - k)), (int(c[0] + k), int(c[1] + k)), 1.0, t, cv2.LINE_AA)
        cv2.line(mask, (int(c[0] - k), int(c[1] + k)), (int(c[0] + k), int(c[1] - k)), 1.0, t, cv2.LINE_AA)
    elif style == "dot":
        cv2.circle(mask, (int(round(c[0])), int(round(c[1]))), max(1, int(r * 0.3)), 1.0, -1, cv2.LINE_AA)
    tex = rng.uniform(0.82, 1.0, size=mask.shape).astype(np.float32)
    tex = cv2.GaussianBlur(tex, (0, 0), 0.8)
    alpha = np.clip(mask * tex * darkness, 0, 1)
    h, w = img.shape[:2]
    if x0 < 0 or y0 < 0 or x0 + size > w or y0 + size > h:
        return
    roi = img[y0:y0 + size, x0:x0 + size].astype(np.float32)
    roi *= (1.0 - alpha)[:, :, None]
    img[y0:y0 + size, x0:x0 + size] = np.clip(roi, 0, 255).astype(np.uint8)


def _handwriting(img: np.ndarray, x: float, y: float, w: float, h: float, rng) -> None:
    pts = []
    n = int(rng.integers(18, 40))
    for i in range(n):
        pts.append([x + w * (i / n) + rng.uniform(-3, 3), y + h * rng.uniform(0.25, 0.85)])
    cv2.polylines(img, [np.array(pts, dtype=np.int32)], False, (70, 60, 60), 2, cv2.LINE_AA)


def fill_sheet(img: np.ndarray, lay: L.Layout, dpi: float, answers: list[str], student_no: str | None,
               rng, darkness: tuple[float, float] = (0.55, 0.9), sloppy: float = 0.0,
               erased: float = 0.0, jitter_mm: float = 0.25, booklet: str = "") -> np.ndarray:
    """answers: soru başına işaretlenecek harfler ('' boş, 'AC' çift işaret); booklet: işaretlenecek kitapçık harf(ler)i."""
    out = img.copy()
    k = dpi / 25.4
    spec = lay.spec
    base_dark = rng.uniform(*darkness)

    def mark(x, y, r, style="fill", dark=None):
        d = (base_dark if dark is None else dark) * rng.uniform(0.9, 1.08)
        jx, jy = rng.normal(0, jitter_mm, 2)
        _pencil(out, (x + jx) * k, (y + jy) * k, r * k, min(d, 0.97), rng, style)

    for q, ans in enumerate(answers):
        opts = spec.options(q)
        for ch in ans:
            j = opts.index(ch)
            x, y = lay.bubble(q, j)
            style = "scribble" if rng.random() < sloppy else "fill"
            mark(x, y, lay.radius, style)
        if erased and rng.random() < erased:
            others = [j for j, ch in enumerate(opts) if ch not in ans]
            if others:
                j = int(rng.choice(others))
                x, y = lay.bubble(q, j)
                mark(x, y, lay.radius, "fill", dark=base_dark * rng.uniform(0.10, 0.20))
    for ch in booklet:
        x, y = lay.booklet_bubbles[L.BOOKLET_LETTERS.index(ch)]
        mark(x, y, L.BK_R)
    if student_no is not None and spec.kind == L.KIND_STUDENT:
        for i, ch in enumerate(student_no[:spec.id_digits]):
            if ch.isdigit():
                x, y = lay.id_bubble(i, int(ch))
                mark(x, y, L.ID_R)
        nx, ny, nw, nh = lay.name_box
        _handwriting(out, (nx + 3) * k, (ny + 3) * k, (nw - 20) * k, (nh - 4) * k, rng)
        for i in range(spec.id_digits):
            bx = (L.ID_COL0_X + i * L.ID_COL_PITCH - 2) * k
            _handwriting(out, bx, (L.ID_BOX_Y + 1) * k, 4 * k, 5 * k, rng)
    return out


def _on_canvas(img: np.ndarray, margin: int, color) -> np.ndarray:
    return cv2.copyMakeBorder(img, margin, margin, margin, margin, cv2.BORDER_CONSTANT, value=color)


def scan_distort(img: np.ndarray, rng, angle: float = 2.5, blur: float = 0.8, noise: float = 5.0,
                 bw: bool = False, scale: tuple[float, float] = (0.95, 1.02)) -> np.ndarray:
    """Düz yataklı / besleyicili tarayıcı: hafif eğiklik, ölçek, bulanıklık, gürültü."""
    h, w = img.shape[:2]
    a = rng.uniform(-angle, angle)
    s = rng.uniform(*scale)
    Mx = cv2.getRotationMatrix2D((w / 2, h / 2), a, s)
    Mx[:, 2] += rng.uniform(-0.01, 0.01, 2) * (w, h)
    out = cv2.warpAffine(img, Mx, (w, h), flags=cv2.INTER_LINEAR, borderValue=(250, 250, 250))
    if blur > 0:
        out = cv2.GaussianBlur(out, (0, 0), rng.uniform(0.3, blur))
    if noise > 0:
        out = np.clip(out.astype(np.float32) + rng.normal(0, noise, out.shape), 0, 255).astype(np.uint8)
    c = rng.uniform(0.85, 1.0)
    out = np.clip((out.astype(np.float32) - 128) * c + 128 + rng.uniform(-12, 8), 0, 255).astype(np.uint8)
    if bw:
        g = cv2.cvtColor(out, cv2.COLOR_BGR2GRAY)
        _, g = cv2.threshold(g, int(rng.uniform(120, 170)), 255, cv2.THRESH_BINARY)
        out = cv2.cvtColor(g, cv2.COLOR_GRAY2BGR)
    return out


def photo_distort(img: np.ndarray, rng, persp: float = 0.06, blur: float = 1.4, long_side: int = 2600,
                  rot90: int | None = None, curl_mm: float = 0.0, dpi: float = 200.0) -> np.ndarray:
    """Telefon fotoğrafı: perspektif, masa zemini, gölge, bulanıklık, JPEG."""
    src = img
    if curl_mm > 0:
        h, w = src.shape[:2]
        amp = curl_mm * dpi / 25.4
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        ph1, ph2 = rng.uniform(0, 2 * np.pi, 2)
        mapx = (xx + amp * np.sin(2 * np.pi * yy / h * rng.uniform(0.6, 1.2) + ph1)).astype(np.float32)
        mapy = (yy + amp * np.sin(2 * np.pi * xx / w * rng.uniform(0.6, 1.2) + ph2)).astype(np.float32)
        src = cv2.remap(src, mapx, mapy, cv2.INTER_LINEAR, borderValue=(255, 255, 255))
    h, w = src.shape[:2]
    margin = int(0.12 * max(h, w))
    desk = tuple(int(v) for v in rng.integers(40, 150, 3))
    canvas = _on_canvas(src, margin, desk)
    H, W = canvas.shape[:2]
    tex = rng.normal(0, 10, (H // 8 + 1, W // 8 + 1, 3)).astype(np.float32)
    tex = cv2.resize(tex, (W, H), interpolation=cv2.INTER_CUBIC)
    page_mask = np.zeros((H, W), dtype=np.uint8)
    page_mask[margin:margin + h, margin:margin + w] = 1
    canvas = np.where(page_mask[:, :, None] == 1, canvas, np.clip(canvas + tex, 0, 255)).astype(np.uint8)

    corners = np.float32([[margin, margin], [margin + w, margin], [margin + w, margin + h], [margin, margin + h]])
    jit = rng.uniform(-persp, persp, (4, 2)) * (w, h)
    dst = corners + jit.astype(np.float32)
    P = cv2.getPerspectiveTransform(corners, dst)
    out = cv2.warpPerspective(canvas, P, (W, H), flags=cv2.INTER_LINEAR, borderValue=desk)

    # aydınlatma: doğrusal geçiş + yumuşak gölge
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    ang = rng.uniform(0, 2 * np.pi)
    g = (np.cos(ang) * (xx / W - 0.5) + np.sin(ang) * (yy / H - 0.5))
    light = 0.82 + rng.uniform(0.15, 0.4) * g
    sx, sy, sr = rng.uniform(0.2, 0.8) * W, rng.uniform(0.2, 0.8) * H, rng.uniform(0.25, 0.5) * max(H, W)
    shadow = 1.0 - rng.uniform(0.1, 0.3) * np.exp(-(((xx - sx) ** 2 + (yy - sy) ** 2) / (2 * sr * sr)))
    out = np.clip(out.astype(np.float32) * (light * shadow)[:, :, None], 0, 255).astype(np.uint8)

    if rot90 is None:
        rot90 = int(rng.integers(0, 4))
    out = np.ascontiguousarray(np.rot90(out, rot90))
    m = max(out.shape[:2])
    if long_side and m != long_side:
        sc = long_side / m
        out = cv2.resize(out, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA if sc < 1 else cv2.INTER_LINEAR)
    if blur > 0:
        out = cv2.GaussianBlur(out, (0, 0), rng.uniform(0.5, blur))
    out = np.clip(out.astype(np.float32) + rng.normal(0, 4, out.shape), 0, 255).astype(np.uint8)
    ok, enc = cv2.imencode(".jpg", out, [cv2.IMWRITE_JPEG_QUALITY, int(rng.integers(55, 88))])
    return cv2.imdecode(enc, cv2.IMREAD_COLOR)


def random_answers(spec: L.FormSpec, rng, blank: float = 0.08, double: float = 0.0) -> list[str]:
    out = []
    for q in range(spec.n_questions):
        opts = spec.options(q)
        u = rng.random()
        if u < blank:
            out.append("")
        elif u < blank + double:
            pick = sorted(rng.choice(len(opts), size=2, replace=False).tolist())
            out.append("".join(opts[i] for i in pick))
        else:
            out.append(opts[int(rng.integers(0, len(opts)))])
    return out


def random_no(digits: int, rng) -> str:
    return "".join(str(int(v)) for v in rng.integers(0, 10, digits))


def demo_exam(n_questions: int = 20, n_options: int = 5, id_digits: int = 9, n_tf: int = 0) -> dict:
    ex = M.new_exam(n_questions, n_options, id_digits)
    for q in ex["questions"][n_questions - n_tf:] if n_tf else []:
        q["type"] = "T"
    M.clean_key(ex)
    return ex


def images_to_pdf(images: list, dpi: int = 200, quality: int = 80) -> bytes:
    """Görüntüleri, taranmış belge gibi çok sayfalı bir PDF'e çevirir."""
    import io

    from reportlab.lib.utils import ImageReader
    from reportlab.pdfgen import canvas

    buf = io.BytesIO()
    c = None
    for img in images:
        h, w = img.shape[:2]
        pw, ph = w * 72.0 / dpi, h * 72.0 / dpi
        if c is None:
            c = canvas.Canvas(buf, pagesize=(pw, ph))
        c.setPageSize((pw, ph))
        ok, enc = cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, quality])
        c.drawImage(ImageReader(io.BytesIO(enc.tobytes())), 0, 0, pw, ph)
        c.showPage()
    if c is None:
        raise ValueError("Sayfa yok.")
    c.save()
    return buf.getvalue()
