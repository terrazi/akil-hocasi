"""Google Gemini istemcisi: cevap hattının dil modeli arayüzü (sohbet). Kaynak bulma ve doğrulama bilgisayarda kalır;
Gemini'ye yalnız maskelenmiş soru ile seçilen mevzuat parçaları gider. Anahtar kullanıcının kendisinindir."""

from __future__ import annotations

import json
import re
import time
import urllib.error
import urllib.request

from ..yz.sunucu import ModelHatasi

ADRES = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
# Ücretsiz katmanda günlük sınırı en geniş olanlar "Flash-Lite" modelleri; ilki doluysa ya da kaldırıldıysa sıradaki
MODELLER = ("gemini-3.5-flash-lite", "gemini-3.1-flash-lite")
DUSUNME_PAYI = 4000            # düşünme belirteçleri de çıktı sınırından düşer; JSON yarım kalmasın
EN_COK_BEKLEME = 40.0


class GeminiHatasi(ModelHatasi):
    """Kullanıcıya gösterilebilir neden."""


def _bekleme(govde: str) -> float:
    m = re.search(r"retry(?:Delay|\s+in)\W+([\d.]+)\s*s", govde, re.I)
    return float(m.group(1)) + 1 if m else 15.0


class GeminiModeli:
    hazir = True
    dusunme_destegi = False

    def __init__(self, anahtar: str, modeller: tuple[str, ...] = MODELLER, adres: str = ADRES, uyu=time.sleep):
        self._anahtar, self._modeller, self._adres, self._uyu = anahtar, tuple(modeller), adres, uyu
        self.kullanilan = self._modeller[0]

    @property
    def ad(self) -> str:
        return self.kullanilan

    def _gonder(self, govde: dict) -> dict:
        r = urllib.request.Request(self._adres, json.dumps(govde).encode("utf-8"), method="POST",
                                   headers={"Content-Type": "application/json", "Authorization": f"Bearer {self._anahtar}"})
        with urllib.request.urlopen(r, timeout=120) as y:  # noqa: S310 - sabit https adresi
            return json.loads(y.read().decode("utf-8"))

    def sohbet(self, mesajlar, max_tokens=900, sicaklik=0.2, json_mod=False, json_sema=None, dusunme=False,
               akis=None) -> str:
        son = "yanıt vermedi"
        for model in self._modeller[self._modeller.index(self.kullanilan):]:
            govde = {"model": model, "messages": mesajlar, "max_tokens": max_tokens + DUSUNME_PAYI,
                     "temperature": sicaklik, "reasoning_effort": "low"}
            if json_sema:
                govde["response_format"] = {"type": "json_schema", "json_schema": {"name": "cikti", "schema": json_sema}}
            elif json_mod:
                govde["response_format"] = {"type": "json_object"}
            for deneme in range(5):
                try:
                    secim = self._gonder(govde)["choices"][0]
                    metin = (secim.get("message") or {}).get("content") or ""
                    if not metin.strip():
                        raise GeminiHatasi(f"boş cevap verdi ({secim.get('finish_reason')})")
                    self.kullanilan = model
                    return metin.strip()
                except urllib.error.HTTPError as e:
                    ayrinti = e.read()[:3000].decode("utf-8", "replace")
                    if e.code in (401, 403) or "API_KEY_INVALID" in ayrinti or "API key not valid" in ayrinti:
                        raise GeminiHatasi("anahtarı kabul edilmedi") from e
                    if e.code == 400:                       # model bu seçeneği tanımıyor: sadeleştirip yeniden dene
                        if (govde.get("response_format") or {}).get("type") == "json_schema":
                            govde["response_format"] = {"type": "json_object"}
                            continue
                        if govde.pop("reasoning_effort", None):
                            continue
                        raise GeminiHatasi("isteği kabul etmedi") from e
                    if e.code == 429:
                        son = "ücretsiz kullanım sınırı doldu"
                        bekle = _bekleme(ayrinti)
                        if deneme == 0 and bekle <= EN_COK_BEKLEME and "PerDay" not in ayrinti:
                            self._uyu(bekle)
                            continue
                        break                               # sıradaki model (sınırlar model başınadır)
                    son = "geçici olarak çalışmıyor" if e.code >= 500 else f"hata verdi ({e.code})"
                    if e.code >= 500 and deneme == 0:
                        self._uyu(3)
                        continue
                    break
                except (urllib.error.URLError, OSError, TimeoutError) as e:
                    raise GeminiHatasi("ulaşılamadı (internet bağlantısı)") from e
                except (KeyError, IndexError, ValueError) as e:
                    raise GeminiHatasi("okunamayan yanıt verdi") from e
        raise GeminiHatasi(son)

    def sina(self) -> None:
        """Anahtarı kısa bir istekle dener; çalışmıyorsa GeminiHatasi."""
        self.sohbet([{"role": "user", "content": "Yalnız 'tamam' yaz."}], max_tokens=16, sicaklik=0)
