"""Web motorunun ağ katmanı: girdi doğrulama, iş bırakma ve sonuç yoklama (ortamdan bağımsız).

Bir cevap yaklaşık bir dakika sürdüğü için soru "iş" olarak bırakılır ve sonuç ayrı bir istekle yoklanır; tek
bir uzun ağ isteğine bağlı kalınmaz. Bu modül ağır bağımlılık içermez: motorun küçük web kabı yalnız bunu yükler.
İşi gerçekten başlatan ve sonucu getiren işlevler dışarıdan verilir (Modal'da spawn / FunctionCall).
"""

from __future__ import annotations

import math
import re
from collections.abc import Callable

EN_UZUN_SORU = 4000
MODLAR = ("hizli", "derin")
EN_COK_TUR = 4                      # konuşma bağlamı: en çok dört önceki tur (masaüstü programla aynı)
EN_UZUN_BEKLEME = 25.0              # uzun yoklama tavanı (sn); ara katmanların zaman aşımından kısa
_IS_KIMLIGI = re.compile(r"[A-Za-z0-9][A-Za-z0-9_\-]{5,79}")


class GirdiHatasi(ValueError):
    """İstek biçimi geçersiz (kullanıcıya gösterilebilir ileti taşır)."""


def soru_dogrula(soru: object, mod: object = "derin") -> tuple[str, str]:
    if not isinstance(soru, str):
        raise GirdiHatasi("Soru metin olmalıdır")
    soru = soru.replace("\x00", "").strip()
    if len(soru) < 3:
        raise GirdiHatasi("Soru çok kısa")
    if len(soru) > EN_UZUN_SORU:
        raise GirdiHatasi(f"Soru en çok {EN_UZUN_SORU} karakter olabilir")
    if mod not in MODLAR:
        raise GirdiHatasi("Geçersiz mod (hizli ya da derin)")
    return soru, str(mod)


def turlari_dogrula(turlar: object) -> list[dict]:
    """Önceki konuşma turları: yalnız beklenen alanlar, sınırlı uzunlukta; fazlası atılır."""
    if turlar in (None, ""):
        return []
    if not isinstance(turlar, list):
        raise GirdiHatasi("Konuşma bağlamı liste olmalıdır")
    temiz = []
    for t in turlar[-EN_COK_TUR:]:
        if not isinstance(t, dict) or not isinstance(t.get("soru"), str):
            raise GirdiHatasi("Konuşma bağlamı geçersiz")
        olgular = t.get("olgular") if isinstance(t.get("olgular"), list) else []
        temiz.append({"soru": t["soru"][:EN_UZUN_SORU], "ozet": str(t.get("ozet") or "")[:600],
                      "olgular": [str(o)[:300] for o in olgular[:12]],
                      "personel_turu": str(t.get("personel_turu") or "belirsiz")[:40]})
    return temiz


def is_kimligi_dogrula(kimlik: object) -> str:
    if not isinstance(kimlik, str) or not _IS_KIMLIGI.fullmatch(kimlik):
        raise GirdiHatasi("Geçersiz iş kimliği")
    return kimlik


def bekleme_dogrula(bekle: object) -> float:
    try:
        deger = float(bekle)  # type: ignore[arg-type]
    except (TypeError, ValueError) as e:
        raise GirdiHatasi("Bekleme süresi sayı olmalıdır") from e
    if math.isnan(deger):
        raise GirdiHatasi("Bekleme süresi sayı olmalıdır")
    return min(max(deger, 0.0), EN_UZUN_BEKLEME)


def is_birak(govde: object, baslat: Callable[[str, str, list[dict]], str]) -> dict:
    """govde: {"soru", "mod", "turlar"}. baslat(soru, mod, turlar) işi kuyruğa bırakır ve iş kimliğini verir."""
    if not isinstance(govde, dict):
        raise GirdiHatasi("İstek gövdesi nesne olmalıdır")
    soru, mod = soru_dogrula(govde.get("soru"), govde.get("mod", "derin"))
    turlar = turlari_dogrula(govde.get("turlar"))
    return {"is": is_kimligi_dogrula(baslat(soru, mod, turlar))}


def sonuc_al(kimlik: object, bekle: object, getir: Callable[[str, float], dict]) -> dict:
    """getir(kimlik, bekle) motorun çıktısını verir; iş bitmediyse TimeoutError yükseltir.
    Dönüş: {"durum": "suruyor"} | {"durum": "bitti", ...çıktı} | {"durum": "hata", "ileti", "tur"}.
    İç hata ayrıntısı dışarı verilmez (yalnız hata türünün adı)."""
    kimlik = is_kimligi_dogrula(kimlik)
    sure = bekleme_dogrula(bekle)
    try:
        cikti = getir(kimlik, sure)
    except TimeoutError:
        return {"durum": "suruyor"}
    except GirdiHatasi as e:                             # motor soruyu geçersiz buldu
        return {"durum": "hata", "ileti": str(e), "tur": "girdi"}
    except Exception as e:  # noqa: BLE001 - motorun her hatası kapıya aynı biçimde bildirilir
        ad = type(e).__name__
        if ad in ("OutputExpiredError", "NotFoundError"):
            return {"durum": "hata", "ileti": "İş bulunamadı ya da süresi doldu", "tur": "yok"}
        return {"durum": "hata", "ileti": "Cevap üretilemedi", "tur": ad}
    if not isinstance(cikti, dict):
        return {"durum": "hata", "ileti": "Motor geçersiz çıktı verdi", "tur": "bicim"}
    return {"durum": "bitti", **cikti}
