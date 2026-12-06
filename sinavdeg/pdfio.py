"""PDF ve resim dosyalarını sayfa sayfa görüntüye (BGR) çevirir."""
from __future__ import annotations

import os
from typing import Iterator

import cv2
import numpy as np

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff", ".webp", ".jfif"}
PDF_EXTS = {".pdf"}
SUPPORTED_EXTS = IMAGE_EXTS | PDF_EXTS
RENDER_DPI = 200
MAX_SIDE = 4200


class UnsupportedFile(Exception):
    pass


def _to_bgr(arr: np.ndarray, mode: str | None = None) -> np.ndarray:
    if arr.ndim == 2:
        return cv2.cvtColor(arr, cv2.COLOR_GRAY2BGR)
    ch = arr.shape[2]
    mode = (mode or "").upper()
    if ch == 1:
        return cv2.cvtColor(arr[:, :, 0], cv2.COLOR_GRAY2BGR)
    if ch == 3:
        return cv2.cvtColor(arr, cv2.COLOR_RGB2BGR) if mode.startswith("RGB") else np.ascontiguousarray(arr)
    if ch == 4:
        if mode.startswith("RGB"):
            return cv2.cvtColor(arr, cv2.COLOR_RGBA2BGR)
        return np.ascontiguousarray(arr[:, :, :3])
    raise UnsupportedFile("Beklenmeyen görüntü biçimi.")


def _limit(img: np.ndarray) -> np.ndarray:
    h, w = img.shape[:2]
    m = max(h, w)
    if m > MAX_SIDE:
        s = MAX_SIDE / m
        img = cv2.resize(img, (int(round(w * s)), int(round(h * s))), interpolation=cv2.INTER_AREA)
    return img


def pdf_page_count(data: bytes) -> int:
    import pypdfium2 as pdfium
    pdf = pdfium.PdfDocument(data)
    try:
        return len(pdf)
    finally:
        pdf.close()


def render_pdf_pages(data: bytes, dpi: int = RENDER_DPI) -> Iterator[np.ndarray]:
    """PDF baytlarının her sayfasını BGR görüntü olarak verir."""
    import pypdfium2 as pdfium
    pdf = pdfium.PdfDocument(data)
    try:
        for i in range(len(pdf)):
            page = pdf[i]
            try:
                w_pt, h_pt = page.get_size()
                scale = dpi / 72.0
                longest = max(w_pt, h_pt) * scale
                if longest > MAX_SIDE:
                    scale *= MAX_SIDE / longest
                bitmap = page.render(scale=scale)
                try:
                    arr = np.array(bitmap.to_numpy(), copy=True)
                    mode = getattr(bitmap, "mode", None)
                finally:
                    bitmap.close()
            finally:
                page.close()
            yield _to_bgr(arr, mode)
    finally:
        pdf.close()


def decode_image(data: bytes) -> list[np.ndarray]:
    buf = np.frombuffer(data, dtype=np.uint8)
    img = cv2.imdecode(buf, cv2.IMREAD_COLOR)
    if img is None:
        raise UnsupportedFile("Resim dosyası açılamadı.")
    return [_limit(img)]


def decode_tiff(data: bytes) -> list[np.ndarray]:
    buf = np.frombuffer(data, dtype=np.uint8)
    try:
        ok, pages = cv2.imdecodemulti(buf, cv2.IMREAD_COLOR)
    except Exception:
        ok, pages = False, []
    if ok and len(pages):
        return [_limit(p) for p in pages]
    return decode_image(data)


def decode_heic(data: bytes) -> list[np.ndarray]:
    """iPhone'un HEIC fotoğrafını açar (pillow-heif kitaplığı kuruluysa)."""
    advice = "fotoğrafı JPG olarak kaydedip yükleyin (iPhone: Ayarlar > Kamera > Biçimler > En Uyumlu)."
    try:
        import pillow_heif
    except Exception:
        raise UnsupportedFile("HEIC fotoğraflar bu kurulumda okunamıyor; " + advice)
    try:
        import io
        heif = pillow_heif.open_heif(io.BytesIO(data), convert_hdr_to_8bit=True, bgr_mode=True)
        arr = np.asarray(heif)
        if arr.ndim != 3 or arr.shape[2] < 3:
            raise ValueError("beklenmeyen görüntü biçimi")
        return [_limit(np.ascontiguousarray(arr[:, :, :3]))]
    except UnsupportedFile:
        raise
    except Exception as e:
        raise UnsupportedFile(f"HEIC fotoğraf açılamadı ({e}); " + advice)


def iter_pages(path: str) -> Iterator[tuple[int, int, np.ndarray]]:
    """Dosyadaki sayfaları (sayfa_no, toplam_sayfa, görüntü) olarak verir. Sayfa numarası 1'den başlar."""
    ext = os.path.splitext(path)[1].lower()
    if ext in (".heic", ".heif"):
        with open(path, "rb") as f:
            yield 1, 1, decode_heic(f.read())[0]
        return
    if ext not in SUPPORTED_EXTS:
        raise UnsupportedFile(f"Desteklenmeyen dosya türü: {ext or '(uzantısız)'}")
    with open(path, "rb") as f:
        data = f.read()
    if ext in PDF_EXTS:
        try:
            total = pdf_page_count(data)
        except Exception as e:  # bozuk ya da şifreli PDF
            raise UnsupportedFile(f"PDF açılamadı: {e}") from e
        for i, img in enumerate(render_pdf_pages(data), 1):
            yield i, total, img
    elif ext in (".tif", ".tiff"):
        pages = decode_tiff(data)
        for i, img in enumerate(pages, 1):
            yield i, len(pages), img
    else:
        pages = decode_image(data)
        yield 1, 1, pages[0]


def page_count(path: str) -> int:
    ext = os.path.splitext(path)[1].lower()
    if ext in PDF_EXTS:
        with open(path, "rb") as f:
            return pdf_page_count(f.read())
    return 1
