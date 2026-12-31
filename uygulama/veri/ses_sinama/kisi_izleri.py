"""
Kişi tanımanın gerçek modelle ölçümü için ses izleri üretir.
Konuşmacılar yapay seslerdir (çok konuşmacılı bir ses modeli + üç Türkçe ses); gerçek insan sesi değildir.
Çıktı: her satır  tür <sekme> etiket <sekme> koşul <sekme> süre_sn <sekme> vektör
  tür: ogret (tanıtma cümlesi), aile (tanıtılmış kişinin sonraki konuşması), yabanci (hiç tanıtılmamış kişi)
"""
import sys
import numpy as np
import sherpa_onnx
from ortak import M, ses_motoru, ornekle

model, cikti = sys.argv[1], sys.argv[2]
rng = np.random.default_rng(7)

EN_UZUN = [
    "Good morning, I just came back from the market and the weather outside is lovely today.",
    "Could you please come over here and take a look at this for me when you have a minute?",
    "I think we should have dinner a little earlier tonight because everyone is quite tired.",
]
EN_SINA = [
    ("kisa", "Come here, little buddy."),
    ("kisa", "Turn around and look at me."),
    ("orta", "Hey, can you go to the kitchen and see who is there?"),
    ("orta", "What time is it now, and did anyone call while I was out?"),
    ("uzun", "I was thinking about taking a walk in the park this afternoon, would you like to come with me?"),
    ("uzun", "Please remember that my sister is visiting us tomorrow, so we need to tidy up the living room."),
]
TR_UZUN = [
    "Günaydın, pazardan yeni geldim ve bugün dışarıda hava gerçekten çok güzel.",
    "Bir dakikan olduğunda buraya gelip şuna benim için bir bakabilir misin?",
    "Bence bu akşam yemeği biraz erken yiyelim, çünkü herkes oldukça yorgun.",
]
TR_SINA = [
    ("kisa", "Gel buraya küçük dostum."),
    ("kisa", "Arkanı dön ve bana bak."),
    ("orta", "Hey, mutfağa gidip orada kim var bir bakar mısın?"),
    ("orta", "Saat kaç oldu, ben yokken arayan oldu mu?"),
    ("uzun", "Bu öğleden sonra parkta biraz yürümeyi düşünüyordum, benimle gelmek ister misin?"),
    ("uzun", "Lütfen unutma, yarın kız kardeşim bize geliyor, salonu toplamamız gerekiyor."),
]


def uzak_mikrofon(pcm):
    """Robotun kendi mikrofonu gibi: dar bant, oda yankısı, dip gürültüsü (kulaklık mikrofonundan farklı kanal)."""
    x = pcm.astype(np.float64)
    f = np.fft.rfft(x)
    hz = np.fft.rfftfreq(len(x), 1 / 16000)
    f[(hz < 250) | (hz > 3600)] *= 0.1
    x = np.fft.irfft(f, len(x))
    yanki = np.zeros(int(0.25 * 16000))
    yanki[0] = 1
    for k in range(1, 12):
        yanki[int(rng.uniform(0.01, 0.24) * 16000)] += 0.5 * (0.75 ** k) * rng.choice([-1, 1])
    x = np.convolve(x, yanki)[:len(x)]
    guc = np.sqrt(np.mean(x * x) + 1e-9)
    x = x + rng.normal(0, guc / 10 ** (15 / 20), len(x))  # 15 dB işaret/gürültü
    return np.clip(x, -32768, 32767).astype(np.int16)


cikarici = sherpa_onnx.SpeakerEmbeddingExtractor(sherpa_onnx.SpeakerEmbeddingExtractorConfig(model=model, num_threads=2, provider="cpu"))


def iz(pcm16k):
    s = cikarici.create_stream()
    s.accept_waveform(sample_rate=16000, waveform=pcm16k.astype(np.float32) / 32768.0)
    s.input_finished()
    return np.array(cikarici.compute(s)) if cikarici.is_ready(s) else None


def uret(tts, metin, sid, hiz):
    a = tts.generate(metin, sid=sid, speed=hiz)
    s = np.clip(np.rint(np.asarray(a.samples) * 32767), -32768, 32767).astype(np.int16)
    return ornekle(s, a.sample_rate, 16000)


def bekleme(pcm):
    """Telefondaki gibi: cümlenin başında 0,4 sn, sonunda 0,8 sn bekleme (hafif dip gürültüsüyle)."""
    bas = rng.normal(0, 25, int(0.4 * 16000))
    son = rng.normal(0, 25, int(0.8 * 16000))
    return np.concatenate([bas, pcm.astype(np.float64) + rng.normal(0, 25, len(pcm)), son]).astype(np.int16)


def yaz(f, tur, etiket, kosul, pcm):
    v = iz(pcm)
    if v is not None:
        f.write(f"{tur}\t{etiket}\t{kosul}\t{len(pcm) / 16000:.2f}\t{' '.join(f'{x:.5f}' for x in v)}\n")


def kisi(f, tts, sid, etiket, aile, uzun, sina):
    if aile:
        for c in uzun:
            pcm = bekleme(uret(tts, c, sid, 1.0))
            yaz(f, "ogret", etiket, "kulaklik", pcm)
            yaz(f, "ogret", etiket, "robot", uzak_mikrofon(pcm))  # kişi kendini robotun mikrofonundan da tanıtırsa
    for boy, c in sina:
        pcm = bekleme(uret(tts, c, sid, float(rng.uniform(0.9, 1.12))))
        tur = "aile" if aile else "yabanci"
        yaz(f, tur, etiket, boy + "-kulaklik", pcm)
        yaz(f, tur, etiket, boy + "-robot", uzak_mikrofon(pcm))


with open(cikti, "w", encoding="utf-8") as f:
    cok = ses_motoru("libritts", "en_US-libritts_r-medium.onnx")
    secilen = rng.choice(904, size=42, replace=False)
    for i, sid in enumerate(secilen):
        kisi(f, cok, int(sid), f"k{sid}", i < 12, EN_UZUN, EN_SINA)
    del cok
    for ad in ["dfki", "fahrettin", "fettah"]:  # Türkçe konuşan üç ses de aileden
        kisi(f, ses_motoru(ad, f"tr_TR-{ad}-medium.onnx"), 0, ad, True, TR_UZUN, TR_SINA)
print("bitti")
