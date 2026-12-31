"""Köpek sesi ve kişi tanıma sınamalarının ortak parçaları (bilgisayarda, sherpa-onnx 1.12.33 ile)."""
import time
import numpy as np
import sherpa_onnx

M = "/tmp/sherpa/model"


def ses_motoru(ad, dosya):
    v = sherpa_onnx.OfflineTtsVitsModelConfig(model=f"{M}/{ad}/{dosya}", lexicon="", tokens=f"{M}/{ad}/tokens.txt", data_dir=f"{M}/{ad}/espeak-ng-data")
    m = sherpa_onnx.OfflineTtsModelConfig(vits=v, num_threads=2, provider="cpu")
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=m, max_num_sentences=1))


def ornekle(giris, eski, yeni):
    """Ses.ornekle'nin (Java) birebir eşi: 16 bit tam sayılarla çalışır."""
    giris = np.asarray(giris, dtype=np.int64)
    if eski == yeni or len(giris) == 0:
        return giris.astype(np.int16)
    oran = eski / yeni
    kaynak = giris
    if oran > 1.2:
        p = int(round(oran))
        t = np.cumsum(giris)
        k = t.copy()
        k[p:] = t[p:] - t[:-p]
        bolen = np.minimum(np.arange(len(giris)) + 1, p)
        kaynak = np.trunc(k / bolen).astype(np.int64)
    n = max(int(np.floor((len(kaynak) - 1) / oran)) + 1, 1)
    x = np.arange(n) * oran
    a = np.minimum(x.astype(np.int64), len(kaynak) - 1)
    b = np.minimum(a + 1, len(kaynak) - 1)
    f = x - a
    return np.rint(kaynak[a] + (kaynak[b] - kaynak[a]) * f).astype(np.int16)


def kopek_sesi(tts, metin, hiz=1.0, perde=1.6, sid=0):
    """KopekSesi.uret'in eşi: yavaş üret, hızlandırarak incelt. (pcm16, örnekleme hızı, üretim süresi sn)"""
    p = max(0.6, min(2.0, perde))
    t0 = time.time()
    a = tts.generate(metin, sid=sid, speed=max(0.4, min(2.5, hiz / p)))
    sure = time.time() - t0
    s = np.clip(np.rint(np.asarray(a.samples, dtype=np.float64) * 32767), -32768, 32767).astype(np.int16)
    return ornekle(s, int(round(a.sample_rate * p)), a.sample_rate), a.sample_rate, sure


def temel_frekans(pcm, hz):
    """Sesli bölümlerin ortanca temel frekansı (Hz); özilinti yöntemi."""
    x = np.asarray(pcm, dtype=np.float64)
    cerceve, adim = int(hz * 0.04), int(hz * 0.02)
    en_az, en_cok = int(hz / 600), int(hz / 60)
    esik = 0.1 * np.sqrt(np.mean(x * x) + 1e-9)
    f0 = []
    for i in range(0, len(x) - cerceve, adim):
        c = x[i:i + cerceve] - np.mean(x[i:i + cerceve])
        if np.sqrt(np.mean(c * c)) < esik:
            continue
        oz = np.correlate(c, c, "full")[cerceve - 1:]
        if oz[0] <= 0:
            continue
        oz = oz / oz[0]
        k = en_az + int(np.argmax(oz[en_az:en_cok]))
        if oz[k] > 0.5:
            f0.append(hz / k)
    return float(np.median(f0)) if f0 else 0.0


def sade(metin):
    """Karşılaştırma için: küçük harf (Türkçe), noktalama yok."""
    metin = metin.replace("İ", "i").replace("I", "ı").lower()
    return "".join(c if c.isalpha() or c == " " else " " for c in metin).split()


def sozcuk_hatasi(dogru, bulunan):
    a, b = sade(dogru), sade(bulunan)
    d = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        once, d[0] = d[0], i
        for j in range(1, len(b) + 1):
            simdi = d[j]
            d[j] = min(d[j] + 1, d[j - 1] + 1, once + (a[i - 1] != b[j - 1]))
            once = simdi
    return d[len(b)], len(a)

