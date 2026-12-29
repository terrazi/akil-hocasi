"""Motor sürüm damgası: aynı damgayı taşıyan motorlar aynı kod, aynı model ve aynı kütüphaneyle çalışır.

Ön kapı soruyu yalnız beklenen damgayı taşıyan motora gönderir; böylece birden çok hesapta çalışan motorlar aynı
soruya farklı cevap veremez. Damga git sürümüne değil içeriğe bağlıdır: yalnız belge değişen bir gönderim damgayı
değiştirmez, satır sonu farkı (Windows) da etkilemez.
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

# Cevabı etkilemeyen bölümler damgaya girmez (masaüstü ve yerel tarayıcı arayüzü, ekran okuma, tarayıcı eklentisi köprüsü).
KOD_DISI = ("ui", "ocr", "gozlem", "yerel", "__pycache__")


def kod_ozeti(paket: Path | None = None) -> str:
    """Cevap hattını oluşturan kaynak dosyaların içerik özeti (12 onaltılık hane)."""
    paket = Path(paket) if paket else Path(__file__).resolve().parents[1]
    h = hashlib.sha256()
    for yol in sorted(paket.rglob("*.py"), key=lambda p: p.relative_to(paket).as_posix()):
        goreli = yol.relative_to(paket)
        if any(parca in KOD_DISI for parca in goreli.parts):
            continue
        h.update(goreli.as_posix().encode("utf-8") + b"\0")
        h.update(yol.read_bytes().replace(b"\r\n", b"\n") + b"\0")
    return h.hexdigest()[:12]


def surum_damgasi(kod: str, model_sha: str, kutuphane_ozeti: str, anlam: str = "", llama: str = "") -> str:
    """Motorun kimliği: kod + model + kütüphane içeriği + anlam modeli + llama.cpp sürümü."""
    ham = json.dumps({"kod": kod, "model": model_sha, "kutuphane": kutuphane_ozeti, "anlam": anlam, "llama": llama},
                     sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(ham.encode("utf-8")).hexdigest()[:12]
