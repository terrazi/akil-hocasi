"""Site köprüsü: Akıl Hocası sitesi, açıldığı bilgisayardaki yapay zekâyı bu uçlardan kullanır.

Yalnız sitenin kendi adreslerinden gelen istek kabul edilir (tarayıcı Origin başlığını sayfaya değiştirtmez). Hesap,
geçmiş ve sıra sitededir; burada yalnız bu bilgisayarın ayarları (Gemini ve arama anahtarı, model) durur. İşler
bellekte tutulur, cevap alınınca silinir.
"""

from __future__ import annotations

import json
import logging
import re
import secrets
import threading
import time

from ..web.istek import GirdiHatasi, soru_dogrula, turlari_dogrula
from .depo import SIRA

log = logging.getLogger("akilhocasi")
SITE = "https://www.akilhocasi.workers.dev"
KOKENLER = {SITE, "https://akilhocasi.akilhocasi.workers.dev"}
KIM = 0                             # Depo.zeka(0): bu bilgisayarın site ayarları


class Kopru:
    def __init__(self, uygulama):
        self.u = uygulama
        self.isler: dict[str, dict] = {}
        self._kilit = threading.Lock()

    def durum(self) -> dict:
        from .. import __version__
        y = self.u._zeka("GET", [], {}, {"id": KIM})
        return {"surum": __version__, "gemini_var": y["gemini_var"], "arama_var": y["arama_var"], "model": y["model"],
                "hazir": {x["tur"]: x["hazir"] for x in y["sira"]}, "neden": {x["tur"]: x["durum"] for x in y["sira"]}}

    def isle(self, yontem: str, uc: str, g: dict, ham: bytes) -> object:
        from .sunucu import Hata
        if yontem == "GET" and uc == "durum":
            return self.durum()
        if yontem != "POST":
            raise Hata(404, "Bulunamadı")
        if uc in ("gemini", "arama", "model"):
            return self.u._zeka("POST", [uc], g, {"id": KIM})
        if uc == "metin":
            return self.u.dosya_metni(ham)
        if uc == "denetle":
            from ..web.yazi import yeniden_denetle
            return {"cevap": yeniden_denetle(g)}
        if uc == "sonuc":
            return self._sonuc(str(g.get("is") or ""))
        if uc not in ("soru", "yazi"):
            raise Hata(404, "Bulunamadı")
        tur = g.get("yz")
        if tur not in SIRA or tur == "modal":
            raise GirdiHatasi("Yapay zekâ seçimi geçersiz")
        if uc == "yazi":
            from ..web.yazi import yazi_dogrula
            gorev = {"istek": yazi_dogrula(g.get("istek"))}
        else:
            soru, mod = soru_dogrula(g.get("soru"), "hizli" if g.get("mod") == "hizli" else "derin")
            gorev = {"soru": soru, "mod": mod, "turlar": turlari_dogrula([t for t in g.get("turlar") or [] if t])}
        ayar = {"sira": [tur], "kapali": [], "web": g.get("web") is not False, "gemini_yazi": g.get("gemini_yazi") is True}
        with self._kilit:
            s = time.time()
            self.isler = {k: v for k, v in self.isler.items() if v["zaman"] > s - 3600}
            if sum(v["durum"] == "suruyor" for v in self.isler.values()) >= 3:
                raise Hata(429, "Bu bilgisayarda bekleyen sorular var; bitmesini bekleyin")
            no = secrets.token_hex(12)
            self.isler[no] = {"durum": "suruyor", "asama": "Sırada bekliyor", "zaman": s}
        threading.Thread(target=self._calistir, args=(no, gorev, ayar), name=f"kopru-{no[:6]}", daemon=True).start()
        return {"is": no}

    def _calistir(self, no: str, gorev: dict, ayar: dict) -> None:
        i = self.isler[no]

        def bildir(m: str) -> None:
            i["asama"], i["zaman"] = m[:200], time.time()

        i["on"] = None
        try:
            y = self.u.zincir.calistir(KIM, gorev, bildir, ayar, alinti=False, on=lambda w: i.update(on=w))
            if y is None:
                i.update(durum="hata", ileti=(i.get("asama") or "çalışmadı").removesuffix(". Sıradakine geçiliyor"))
            else:
                i.update(durum="bitti", cevap=y["cevap"], tur=y.get("tur"))
        except Exception:  # noqa: BLE001
            log.error("Köprü işi tamamlanamadı", exc_info=True)
            i.update(durum="hata", ileti="cevap üretilemedi")

    def _sonuc(self, no: str) -> dict:
        i = self.isler.get(no) if re.fullmatch(r"[0-9a-f]{24}", no) else None
        if i is None:
            return {"durum": "hata", "ileti": "iş bulunamadı"}
        bitis = time.monotonic() + 3
        while i["durum"] == "suruyor" and time.monotonic() < bitis:
            time.sleep(0.2)
        if i["durum"] != "suruyor":
            self.isler.pop(no, None)
        return json.loads(json.dumps({k: v for k, v in i.items() if k != "zaman" and (v is not None and (k != "on" or i["durum"] == "suruyor"))}, ensure_ascii=False))
