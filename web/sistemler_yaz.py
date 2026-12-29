"""Sistem kataloğunu (akil_hocasi/rehber/sistemler.py) web arayüzünün okuduğu dosyaya yazar.
Katalog değişince: python web/sistemler_yaz.py  (tests/test_web_motor.py eş olduğunu denetler)."""
import json
import sys
from pathlib import Path

KOK = Path(__file__).resolve().parents[1]
HEDEF = KOK / "web" / "kapi" / "public" / "sistemler.json"


def icerik() -> str:
    sys.path.insert(0, str(KOK))
    from akil_hocasi.rehber.sistemler import SISTEMLER
    return json.dumps([{"kimlik": s.kimlik, "kisa": s.kisa, "ad": s.ad, "sahip": s.sahip, "adres": s.adres,
                        "anilis": s.ad_cumle, "kullananlar": list(s.kullananlar)} for s in SISTEMLER],
                      ensure_ascii=False, indent=1) + "\n"


if __name__ == "__main__":
    HEDEF.write_text(icerik(), "utf-8")
