# Karakterlerin kısa doğa sesleri: kayıt değil, burada üretilir (numpy/scipy) → art/efekt.json (ad → MP3 veri adresi)
# Çalıştırma: python3 tools_efekt.py
import numpy as np, json, base64, subprocess, os, wave
from scipy import signal
SR = 22050; rng = np.random.default_rng(7); K = '/home/claude/ders/'
def t_(sn): return np.arange(int(sn * SR)) / SR
def bos(sn): return np.zeros(int(sn * SR))
def gur(n): return rng.standard_normal(n)
def bant(x, lo, hi, n=2):
    sos = signal.butter(n, [lo, min(hi, SR / 2 - 200)], btype='band', fs=SR, output='sos'); return signal.sosfilt(sos, x)
def alcak(x, f, n=2): return signal.sosfilt(signal.butter(n, f, btype='low', fs=SR, output='sos'), x)
def yuksek(x, f, n=2): return signal.sosfilt(signal.butter(n, f, btype='high', fs=SR, output='sos'), x)
def zarf(n, atak, dusus, guc=2.0):
    """atak (sn) doğrusal yükselir, sonra üstel düşer"""
    t = np.arange(n) / SR; e = np.minimum(1, t / max(atak, 1e-4)) * np.exp(-np.maximum(0, t - atak) / max(dusus, 1e-4) * guc); return e
def yumusak(n, bas=0.02, son=0.04):
    e = np.ones(n); a = int(bas * SR); b = int(son * SR)
    if a: e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if b: e[-b:] = np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return e
def ekle(hedef, parca, an):
    i = int(an * SR); j = min(len(hedef), i + len(parca)); hedef[i:j] += parca[: j - i]
def norm(x, tepe=0.8):
    x = x - np.mean(x); m = np.max(np.abs(x)); return x / m * tepe if m > 0 else x
def faz(f): return 2 * np.pi * np.cumsum(f) / SR
def egri(n, noktalar):
    """[(oran 0..1, değer)] noktalarından geçen yumuşak eğri"""
    xs = [p[0] for p in noktalar]; ys = [p[1] for p in noktalar]; return np.interp(np.linspace(0, 1, n), xs, ys)
def unlu(f0, F, sn, bant_g=(110, 160, 220), nefes=0.04, harm=28):
    """Sesli harf benzeri: f0 eğrisi (Hz dizisi) + zamanla değişen biçimlendiriciler F=[(eğri, kazanç)]"""
    n = len(f0); ph = faz(f0); y = np.zeros(n)
    for k in range(1, harm + 1):
        fk = k * f0
        a = np.zeros(n)
        for (Fe, g), bw in zip(F, bant_g): a += g * np.exp(-0.5 * ((fk - Fe) / bw) ** 2)
        a *= (fk < SR / 2 - 500) / (k ** 0.35)
        y += a * np.sin(k * ph + 0.3 * k)
    if nefes: y += nefes * bant(gur(n), 1500, 5000) * np.max(np.abs(y))
    return y

def kemir():      # fındık kemirme: hızlı, kuru tıkırtılar
    y = bos(0.62); an = 0.02
    for i in range(7):
        n = int(0.022 * SR); p = bant(gur(n), 2200, 7000) * zarf(n, 0.001, 0.006) + 0.5 * np.sin(2 * np.pi * (1700 + 500 * rng.random()) * t_(0.022)) * zarf(n, 0.001, 0.004)
        ekle(y, p * (0.6 + 0.4 * rng.random()), an); an += 0.062 + 0.03 * rng.random()
    return norm(y, 0.7)
def kitir():      # havuç / elma ısırma: iki dolgun kıtırtı
    y = bos(0.72)
    for an in (0.02, 0.33):
        for g in range(22):
            n = int((0.004 + 0.008 * rng.random()) * SR); p = bant(gur(n), 900 + 600 * rng.random(), 5200) * zarf(n, 0.0008, 0.004)
            ekle(y, p * rng.random() ** 0.7 * np.exp(-g / 14), an + 0.13 * rng.random() ** 1.6)
        n = int(0.05 * SR); ekle(y, 0.5 * alcak(gur(n), 600) * zarf(n, 0.002, 0.02), an)
    return norm(y, 0.75)
def sap():        # bal yalama: iki yumuşak şapırtı
    y = bos(0.6)
    for an in (0.03, 0.3):
        n = int(0.09 * SR); p = bant(gur(n), 500, 2600) * zarf(n, 0.004, 0.03); q = np.sin(faz(egri(n, [(0, 900), (0.3, 500), (1, 380)]))) * zarf(n, 0.003, 0.025)
        ekle(y, p * 0.7 + q * 0.6, an); n2 = int(0.012 * SR); ekle(y, bant(gur(n2), 1500, 5000) * zarf(n2, 0.001, 0.004) * 0.8, an + 0.07)
    return norm(y, 0.7)
def kokla():      # koklama: üç kısa nefes
    y = bos(0.62)
    for i, an in enumerate((0.02, 0.2, 0.37)):
        n = int(0.12 * SR); x = gur(n); p = bant(x, 900, 3200) * 0.7 + bant(x, 2500, 6000) * 0.4 * np.linspace(0.3, 1, n)
        ekle(y, p * np.sin(np.linspace(0, np.pi, n)) ** 1.5 * (0.8 if i < 2 else 1), an)
    return norm(y, 0.55)
def hav():        # yavru köpek: iki kısa havlama
    y = bos(0.62)
    for an, f in ((0.02, 1.0), (0.29, 1.07)):
        n = int(0.15 * SR); f0 = egri(n, [(0, 430 * f), (0.12, 560 * f), (0.5, 470 * f), (1, 300 * f)])
        v = unlu(f0, [(egri(n, [(0, 700), (0.3, 1000), (1, 600)]), 1.0), (egri(n, [(0, 1500), (0.3, 1900), (1, 1200)]), 0.55), (np.full(n, 2900.0), 0.2)], 0.15, nefes=0.12)
        v *= zarf(n, 0.012, 0.075, 1.6); bas = bant(gur(int(0.02 * SR)), 600, 3000) * zarf(int(0.02 * SR), 0.002, 0.008)
        ekle(y, norm(v, 1) + 0, an); ekle(y, bas * 0.35, an)
    return norm(y, 0.75)
def miyav():      # kedi: yumuşak miyav
    n = int(0.62 * SR); f0 = egri(n, [(0, 470), (0.18, 640), (0.55, 610), (1, 420)]) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t_(0.62)))
    v = unlu(f0, [(egri(n, [(0, 420), (0.2, 850), (0.6, 950), (1, 520)]), 1.0), (egri(n, [(0, 2300), (0.25, 2000), (0.7, 1500), (1, 1100)]), 0.6), (np.full(n, 3300.0), 0.18)], 0.62, nefes=0.05)
    e = egri(n, [(0, 0), (0.1, 0.7), (0.35, 1), (0.7, 0.75), (1, 0)]); return norm(v * e, 0.7)
def mirla():      # kedi: mırlama (nefes alıp verirken titreşen pes ses)
    sn = 1.1; n = int(sn * SR); t = t_(sn); darbe = (signal.sawtooth(2 * np.pi * 26 * t, 0.15) + 1) / 2
    x = bant(gur(n), 140, 900) * darbe ** 3 + 0.5 * np.sin(2 * np.pi * 52 * t) * darbe
    e = egri(n, [(0, 0), (0.12, 0.9), (0.42, 0.6), (0.5, 0.25), (0.62, 1), (0.9, 0.6), (1, 0)]); return norm(alcak(x, 1400) * e, 0.6)
def civ():        # muhabbet kuşu: kısa cıvıltılar
    y = bos(0.7); an = 0.02
    for i in range(5):
        sn = 0.05 + 0.05 * rng.random(); n = int(sn * SR); a, b, c = 2600 + 900 * rng.random(), 4200 + 1500 * rng.random(), 3000 + 800 * rng.random()
        f = egri(n, [(0, a), (0.45, b), (1, c)]) * (1 + 0.03 * np.sin(2 * np.pi * 45 * t_(sn)[:n])); ph = faz(f)
        p = (np.sin(ph) + 0.25 * np.sin(2 * ph)) * np.sin(np.linspace(0, np.pi, n)) ** 1.2
        ekle(y, p * (0.6 + 0.4 * rng.random()), an); an += sn + 0.03 + 0.07 * rng.random()
    return norm(y, 0.55)
def kanat():      # kanat çırpma: beş yumuşak hava vuruşu
    y = bos(0.6)
    for i in range(5):
        n = int(0.06 * SR); p = bant(gur(n), 180, 1500) * np.sin(np.linspace(0, np.pi, n)) ** 2; ekle(y, p * (1 - 0.12 * i), 0.02 + i * 0.105)
    return norm(y, 0.6)
def guru():       # güvercin: gu-gu-guuu
    y = bos(0.95)
    for an, sn, f in ((0.02, 0.13, 400), (0.2, 0.13, 420), (0.4, 0.48, 395)):
        n = int(sn * SR); t = t_(sn)[:n]; f0 = egri(n, [(0, f * 0.93), (0.25, f), (1, f * 0.86)]); ph = faz(f0)
        v = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * (1 + 0.45 * np.sin(2 * np.pi * 24 * t)); ekle(y, v * yumusak(n, 0.03, 0.07), an)
    return norm(alcak(y, 1800), 0.6)
def viz():        # arı: kısa vızıltı
    sn = 0.75; n = int(sn * SR); t = t_(sn); f0 = egri(n, [(0, 215), (0.3, 250), (0.7, 225), (1, 240)]) * (1 + 0.02 * np.sin(2 * np.pi * 9 * t))
    v = signal.sawtooth(faz(f0)) * (0.75 + 0.25 * np.sin(2 * np.pi * 31 * t)); v = bant(v, 180, 3500) + 0.08 * bant(gur(n), 2000, 6000)
    return norm(v * egri(n, [(0, 0), (0.15, 0.8), (0.5, 1), (0.85, 0.7), (1, 0)]), 0.45)
def homur():      # ayı: memnun homurtu
    sn = 0.55; n = int(sn * SR); f0 = egri(n, [(0, 118), (0.3, 104), (1, 88)]) * (1 + 0.04 * alcak(gur(n), 30) / 0.2)
    v = unlu(f0, [(egri(n, [(0, 420), (0.5, 520), (1, 380)]), 1.0), (np.full(n, 1050.0), 0.45), (np.full(n, 2300.0), 0.12)], sn, nefes=0.1, harm=34)
    return norm(v * egri(n, [(0, 0), (0.12, 1), (0.6, 0.8), (1, 0)]), 0.7)
def hisir():      # kirpi: diken hışırtısı
    sn = 0.5; n = int(sn * SR); x = bant(gur(n), 2500, 8000); m = np.abs(alcak(gur(n), 28)); m = m / np.max(m)
    return norm(x * m ** 1.5 * yumusak(n, 0.05, 0.12), 0.45)
def sip():        # su: üç baloncuk
    y = bos(0.6)
    for an, a, b in ((0.02, 420, 1250), (0.2, 520, 1500), (0.34, 380, 1100)):
        n = int(0.085 * SR); f = a * (b / a) ** np.linspace(0, 1, n) ** 1.6; ekle(y, np.sin(faz(f)) * zarf(n, 0.004, 0.035, 1.3), an)
    return norm(y, 0.6)
def cik():        # sincap: hızlı cık cık
    y = bos(0.5); an = 0.02
    for i in range(5):
        n = int(0.035 * SR); f = egri(n, [(0, 3600), (1, 2300)]); p = np.sin(faz(f)) * zarf(n, 0.002, 0.012) + 0.4 * bant(gur(n), 2000, 6000) * zarf(n, 0.001, 0.006)
        ekle(y, p * (0.7 + 0.3 * rng.random()), an); an += 0.075 + 0.02 * rng.random()
    return norm(y, 0.5)
def tirmala():    # kedi: üç tırmalama
    y = bos(0.6)
    for i in range(3):
        n = int(0.11 * SR); x = bant(gur(n), 1800, 7000) * (0.4 + 0.6 * (np.abs(alcak(gur(n), 180)) > 0.03)); ekle(y, x * np.linspace(0.2, 1, n) ** 1.5 * yumusak(n, 0.005, 0.02), 0.02 + i * 0.17)
    return norm(y, 0.5)
def hop():        # tavşan: iki yumuşak zıplama
    y = bos(0.5)
    for an in (0.02, 0.24):
        n = int(0.12 * SR); f = egri(n, [(0, 190), (0.4, 110), (1, 75)]); ekle(y, np.sin(faz(f)) * zarf(n, 0.004, 0.04, 1.2) + 0.3 * bant(gur(n), 300, 1800) * zarf(n, 0.001, 0.012), an)
    return norm(y, 0.7)
SESLER = dict(kemir=kemir, kitir=kitir, sap=sap, kokla=kokla, hav=hav, miyav=miyav, mirla=mirla, civ=civ, kanat=kanat, guru=guru, viz=viz, homur=homur, hisir=hisir, sip=sip, cik=cik, tirmala=tirmala, hop=hop)
os.makedirs(K + 'art/efekt', exist_ok=True); cikti = {}; toplam = 0
for ad, f in SESLER.items():
    y = f(); y = np.concatenate([y * yumusak(len(y), 0.004, 0.03), np.zeros(int(0.03 * SR))])
    assert np.max(np.abs(y)) <= 1.0 and not np.any(np.isnan(y)), ad
    w = wave.open(K + f'art/efekt/{ad}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', K + f'art/efekt/{ad}.wav', '-ac', '1', '-ar', '22050', '-b:a', '56k', K + f'art/efekt/{ad}.mp3'], check=True)
    b = open(K + f'art/efekt/{ad}.mp3', 'rb').read(); cikti[ad] = 'data:audio/mpeg;base64,' + base64.b64encode(b).decode(); toplam += len(b)
    fq, ps = signal.welch(y, SR, nperseg=1024); agirlik = float(np.sum(fq * ps) / np.sum(ps)); rms = float(np.sqrt(np.mean(y ** 2)))
    print('%-8s %.2f sn  tepe %.2f  rms %.3f  ağırlık merkezi %5.0f Hz  mp3 %4.1f KB' % (ad, len(y) / SR, np.max(np.abs(y)), rms, agirlik, len(b) / 1024))
json.dump(cikti, open(K + 'art/efekt.json', 'w')); print('toplam mp3: %.0f KB, %d ses' % (toplam / 1024, len(cikti)))
