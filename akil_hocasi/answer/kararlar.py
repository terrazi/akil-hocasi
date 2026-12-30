"""Cevabın altındaki "Sayıştay kararları" bölümü: soruyla aynı konudaki yükseköğretim kararları.

Kararlar dayanak değildir; model onları görmez, cevabın durumunu etkilemez. Kullanıcıya kararın resmî konu cümlesi,
kurulu, tarihi ve adresi verilir; özet ya da yorum üretilmez. İlgisi zayıfsa bölüm hiç çıkmaz.
Dizin (kararlar/sayistay.jsonl.gz) GitHub'da resmî siteden üretilir: kaggle/kaggle_api.py kilavuz_topla --karar-dk.
"""

from __future__ import annotations

import gzip
import json
import math
import re
import threading
from collections import Counter
from pathlib import Path

from ..core.turkce import katla

DOSYA = Path(__file__).resolve().parents[1] / "kararlar" / "sayistay.jsonl.gz"
# Hemen her kararda geçen, konu göstermeyen hükümler
GENEL_HUKUM = re.compile(r"^(6085/|5018/(71|31|32|33)$|832/)")
_BOS_KONU = re.compile(r"^(dosya kapsam|dosyada|hukumden once|sorumlu|temyiz|gere[gk]i goru|\W*$|\d+ sayili ilam|savci|ilam)")
_DURAK = {katla(s)[:5] for s in """
    nasıl nedir neden hangi kadar olarak yapılır yapılan yapılması olması halinde durumunda gerekir gereken mümkün şekilde
    süreç işler üniversite üniversitesi üniversitede personel personelin personele memur memurun tarafından kapsamında uyarınca sayılı kanun kanunu kanunun madde maddesi maddesinin ilişkin göre için karar
    kararı kurul kurulu hakkında işlem işlemi işlemler zorunlu şartlar şartları varsa yoksa örneğin arasında başka aynı
    birim birimi kurum kurumu ilgili konusu olan veya mevcut görev görevli görevi yılında hesap tutar""".split()}


def _kokler(metin: str) -> set[str]:
    return {s[:5] for s in re.findall(r"[a-z]{4,}", katla(metin))} - _DURAK


def _ikililer(metin: str) -> set[tuple[str, str]]:
    """Yan yana geçen sözcük kökleri ('geliş','öden'): tek tek ortak sözcükten çok daha güvenilir konu işareti."""
    k = [s[:5] for s in re.findall(r"[a-z]{4,}", katla(metin))]
    return {(a, b) for a, b in zip(k, k[1:]) if a not in _DURAK and b not in _DURAK}


def konu_cumlesi(konu: str, metin: str) -> str:
    """Kararın kendi konu cümlesi; ilk satır kalıp bir ifadeyse sonraki anlamlı satır."""
    for s in [konu, *metin.splitlines()[:6]]:
        s = re.sub(r"^\s*(konu\s*:|\d+[-.)]\s)\s*", "", " ".join(s.split()), flags=re.IGNORECASE).strip()
        if len(s) >= 12 and not _BOS_KONU.search(katla(s)):
            return s[:260].rsplit(" ", 1)[0] + "…" if len(s) > 260 else s.rstrip(" ;:")
    return ""


def dizin_yaz(kararlar: list[dict], yol: Path = DOSYA) -> int:
    """Toplanan kararlardan küçük arama dizini: metnin tamamı değil, konu cümlesi, hükümler ve sözcük kökleri."""
    satirlar = []
    for k in sorted(kararlar, key=lambda k: k["kimlik"]):
        konu = konu_cumlesi(k["konu"], k["metin"])
        if konu:
            satirlar.append(json.dumps({
                "kimlik": k["kimlik"], "kurul": k["kurul"], "tarih": k["tarih"], "url": k["url"], "konu": konu,
                "hukum": [d for d in k["dayanaklar"] if not GENEL_HUKUM.search(d)][:8],
                "kok": " ".join(sorted(_kokler(k["metin"][:1500])))}, ensure_ascii=False))
    yol.parent.mkdir(parents=True, exist_ok=True)
    with open(yol, "wb") as f, gzip.GzipFile(fileobj=f, mode="wb", mtime=0) as g:
        g.write("\n".join(satirlar).encode("utf-8"))
    return len(satirlar)


class KararDizini:
    def __init__(self, yol: Path = DOSYA):
        self.yol, self._kilit, self._kararlar = yol, threading.Lock(), None

    def _yukle(self) -> list[dict]:
        with self._kilit:
            if self._kararlar is None:
                self._kararlar = []
                if self.yol.is_file():
                    for s in gzip.decompress(self.yol.read_bytes()).decode("utf-8").splitlines():
                        k = json.loads(s)
                        k["konu"] = re.sub(r"^[A-Z]\)\s*", "", k["konu"])
                        if not re.match(r"[A-ZÇĞİÖŞÜ…“\"0-9(]", k["konu"]):
                            continue                                  # yarım cümle: konusu anlaşılmıyor
                        k["_ikili"] = _ikililer(k["konu"])
                        k["_konu"], k["_kok"] = _kokler(k["konu"]), set(k["kok"].split())
                        self._kararlar.append(k)
                df = Counter(x for k in self._kararlar for x in k["_kok"] | k["_konu"])
                self._idf = {x: math.log(1 + len(self._kararlar) / n) for x, n in df.items()}
            return self._kararlar

    def bul(self, soru: str, hukumler=(), sinir: int = 3) -> list[dict]:
        """hukumler: cevabın dayandığı maddeler ('2914/14'). Aynı maddeye dayanan karar öne geçer; yalnız madde
        ortaklığı yetmez, konu cümlesinde sorunun ayırt edici sözcükleri de bulunmalıdır."""
        kararlar = self._yukle()
        kokler = {x for x in _kokler(soru) if x in self._idf} if kararlar else set()
        if len(kokler) < 2:
            return []
        toplam = sum(self._idf[x] for x in kokler)
        hukumler, puanli, ikililer = set(hukumler), [], _ikililer(soru)
        for k in kararlar:
            ortak = kokler & k["_konu"]
            if not ortak:
                continue
            konu = sum(self._idf[x] for x in ortak) / toplam
            govde = sum(self._idf[x] for x in kokler & (k["_kok"] - ortak)) / toplam
            hukum = bool(hukumler & set(k["hukum"]))
            ikili = len(ikililer & k["_ikili"])
            if ikili and ((hukum and konu >= 0.25) or (len(ortak) >= 3 and konu >= 0.5)):
                puanli.append((konu + 0.4 * govde + 0.3 * hukum + 0.1 * min(ikili, 3) + 0.1 * k["kimlik"].startswith("SAY:TKK"),
                               _gun(k["tarih"]), k))
        puanli.sort(key=lambda x: (round(x[0], 1), x[1]), reverse=True)
        sonuc, gorulen = [], []
        for _, _, k in puanli:
            iz = k["_konu"]                            # aynı konunun ardışık ilamları bir kez
            if not any(len(iz & g) >= 0.6 * len(iz | g) for g in gorulen):
                gorulen.append(iz)
                sonuc.append({a: k[a] for a in ("kimlik", "kurul", "tarih", "url", "konu", "hukum")})
            if len(sonuc) == sinir:
                break
        return sonuc


def _gun(tarih: str) -> str:
    p = re.findall(r"\d+", tarih or "")
    return f"{int(p[2]):04d}{int(p[1]):02d}{int(p[0]):02d}" if len(p) == 3 else ""


_dizin = KararDizini()


def karar_ekle(sozluk: dict, soru: str, hukumler=(), dizin: KararDizini | None = None) -> dict:
    """Ağ biçimindeki cevaba "kararlar" alanını ekler; hata cevabı düşürmez."""
    try:
        kararlar = (dizin or _dizin).bul(soru, hukumler)
    except Exception:  # noqa: BLE001 - ek bölüm; bozuk dizin yüzünden cevap kaybolmamalı
        return sozluk
    if kararlar:
        sozluk["kararlar"] = kararlar
        sozluk["duz_metin"] = (sozluk.get("duz_metin", "") + "\n\nSayıştay kararları (dayanak değildir; karar tarihindeki "
                               "mevzuata göredir):\n" + "\n".join(f"- {k['kurul']}, {k['tarih']}: {k['konu']} {k['url']}"
                                                                  for k in kararlar))
    return sozluk
