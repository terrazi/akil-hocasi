"""Simgeli köşe kodları: siyah karenin içinde 16x16 hücrelik beyaz bir simge.

Kod yine bir kare koddur (siyah çerçeve + hücreler); yalnızca hücre deseni rastgele değil, bir simgedir: eğitim
simgeleri, harfler, rakamlar, şekiller, oklar…  Kütüphane symbol_data.py'dedir (tools/simge_uret.py üretir).
Okuyucu simgeyi kalıp karşılaştırmasıyla tanır; kâğıdın yönü simgeden anlaşılamıyorsa alttaki şeritten okunur.
"""
from __future__ import annotations

from .symbol_data import DATA, GROUPS, N

FRAME = 2                   # simgenin çevresindeki siyah çerçeve (hücre); kod N + 2*FRAME hücredir
SIZE = N + 2 * FRAME


def _bits(code: str) -> tuple[tuple[int, ...], ...]:
    return tuple(tuple((int(code[4 * r:4 * r + 4], 16) >> (N - 1 - c)) & 1 for c in range(N)) for r in range(N))


SYMBOLS = [{"key": k, "name": n, "group": g, "bits": _bits(c)} for k, n, g, c in DATA]
INDEX = {s["key"]: i for i, s in enumerate(SYMBOLS)}
GROUP_NAMES = dict(GROUPS)
