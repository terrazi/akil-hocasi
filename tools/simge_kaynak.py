"""Simge kütüphanesinin kaynakları: yazı tipi karakterlerini 16x16 hücrelik piksel desenine çevirir (yalnızca üretimde kullanılır)."""
from __future__ import annotations

import os

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOLD = os.path.join(ROOT, "sinavdeg", "assets", "DejaVuSans-Bold.ttf")
G = 16                      # simge hücre sayısı (kenar)
SS = 12                     # hücre başına örnek (kenar)
_font = ImageFont.truetype(BOLD, 400)
_cmap = TTFont(BOLD).getBestCmap()


def has(cp: int) -> bool:
    return cp in _cmap


def raster(cp: int, fit: int = 14, thr: float = 0.42) -> np.ndarray | None:
    """Karakteri hücre ızgarasına döker: şekil en-boy oranı korunarak fit x fit hücreye sığdırılır, ortalanır."""
    if cp not in _cmap:
        return None
    im = Image.new("L", (1200, 1200), 0)
    ImageDraw.Draw(im).text((300, 250), chr(cp), font=_font, fill=255)
    a = np.array(im)
    ys, xs = np.nonzero(a > 127)
    if len(xs) == 0:
        return None
    a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h, w = a.shape
    k = fit * SS / max(h, w)
    nw, nh = max(SS, int(round(w * k))), max(SS, int(round(h * k)))
    a = np.array(Image.fromarray(a).resize((nw, nh), Image.LANCZOS))
    big = np.zeros((G * SS, G * SS), np.float32)
    oy, ox = (G * SS - nh) // 2, (G * SS - nw) // 2
    big[oy:oy + nh, ox:ox + nw] = a / 255.0
    cov = big.reshape(G, SS, G, SS).mean(axis=(1, 3))
    return (cov >= thr).astype(np.uint8)


def raster_text(text: str, fit: int = 14, thr: float = 0.42) -> np.ndarray:
    """Kısa bir yazıyı (ör. "TC") hücre ızgarasına döker."""
    im = Image.new("L", (2400, 1200), 0)
    ImageDraw.Draw(im).text((200, 250), text, font=_font, fill=255)
    a = np.array(im)
    ys, xs = np.nonzero(a > 127)
    a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h, w = a.shape
    k = fit * SS / max(h, w)
    nw, nh = max(SS, int(round(w * k))), max(SS, int(round(h * k)))
    a = np.array(Image.fromarray(a).resize((nw, nh), Image.LANCZOS))
    big = np.zeros((G * SS, G * SS), np.float32)
    oy, ox = (G * SS - nh) // 2, (G * SS - nw) // 2
    big[oy:oy + nh, ox:ox + nw] = a / 255.0
    return (big.reshape(G, SS, G, SS).mean(axis=(1, 3)) >= thr).astype(np.uint8)
