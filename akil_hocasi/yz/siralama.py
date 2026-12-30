"""Yeniden sıralama: aramanın bulduğu ilk 20 maddeyi küçük bir model soruyla tek tek karşılaştırıp yeniden dizer.

30 Aralık 2026 ölçümü (302 soru, bge-reranker-v2-m3 Q4): forum sorularında doğru madde ilk sırada %37,7 → %55,0,
modele sunulan ilk altıda %72,2 → %76,8; ayar dışı (kontrol) yarıda ilk altı %70,7 → %75,2. Soru başına 4 çekirdekte
yaklaşık 19 sn. Model yoksa ya da hata verirse arama sırası olduğu gibi kalır.
"""

from __future__ import annotations

import json
import logging
import threading

from .sunucu import LlamaSunucusu, ModelHatasi

log = logging.getLogger("akilhocasi")
DERINLIK, AGIRLIK, SABIT = 20, 2.0, 10          # karşılıklı sıra toplamı: 1/(10+eski) + 2/(10+yeni)
SUNUCU_EKI = ["--reranking"]


class SiralamaModeli:
    def __init__(self, sunucu: LlamaSunucusu | None = None):
        self._sunucu = sunucu
        self._onbellek: dict[tuple[str, str], float] = {}
        self._kilit = threading.Lock()

    def baglan(self, sunucu: LlamaSunucusu | None) -> None:
        self._sunucu = sunucu

    @property
    def hazir(self) -> bool:
        return self._sunucu is not None and self._sunucu.calisiyor()

    def puanla(self, soru: str, metinler: list[str]) -> list[float]:
        with self._kilit:                          # aynı soru hatta birkaç kez sıralanır: hesaplanan yeniden sorulmaz
            eksik = list(dict.fromkeys(m for m in metinler if (soru, m) not in self._onbellek))
            if eksik:
                with self._sunucu._post("/v1/rerank", {"query": soru, "documents": eksik, "model": "sira"}, 600) as y:
                    veri = json.loads(y.read().decode("utf-8"))
                if len(self._onbellek) > 2000:
                    self._onbellek.clear()
                for r in veri["results"]:
                    self._onbellek[(soru, eksik[r["index"]])] = float(r["relevance_score"])
            return [self._onbellek.get((soru, m), float("-inf")) for m in metinler]

    def diz(self, soru: str, metinler: list[str]) -> list[int]:
        """Metinlerin yeni sırası (dizin listesi). İlk DERINLIK metin karıştırılır, gerisi yerinde kalır."""
        n = min(len(metinler), DERINLIK)
        if not self.hazir or n < 2:
            return list(range(len(metinler)))
        try:
            puan = self.puanla(soru, metinler[:n])
        except (ModelHatasi, OSError, ValueError, KeyError) as e:
            log.warning("Yeniden sıralama yapılamadı: %s", e)
            return list(range(len(metinler)))
        yeni = {i: r for r, i in enumerate(sorted(range(n), key=lambda i: -puan[i]), 1)}
        bas = sorted(range(n), key=lambda i: -(1 / (SABIT + i + 1) + AGIRLIK / (SABIT + yeni[i])))
        return bas + list(range(n, len(metinler)))
