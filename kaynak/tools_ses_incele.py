# Kayıt inceleme (dinleyemediğim için ölçüyorum): her klip için olaylar (başlangıç-bitiş), tepe, taban gürültüsü, temel frekans kestirimi; spektrogram sayfası.
# Kullanım: python3 -I tools_ses_incele.py <klasör> <çıktı.png> [ön ek ...]
import sys, os, wave, numpy as np
from PIL import Image, ImageDraw
def oku(yol):
    w = wave.open(yol); n = w.getnframes(); d = np.frombuffer(w.readframes(n), dtype='<i2').astype(np.float32) / 32768.0
    if w.getnchannels() > 1: d = d.reshape(-1, w.getnchannels()).mean(1)
    return d, w.getframerate()
def zarf(d, sr, ms=10):
    k = int(sr * ms / 1000); m = len(d) // k; return np.sqrt((d[:m * k].reshape(m, k) ** 2).mean(1) + 1e-12)
def olaylar(d, sr):
    e = zarf(d, sr); db = 20 * np.log10(e + 1e-9); taban = np.percentile(db, 15); tepe = db.max(); esik = max(taban + 12, tepe - 26)
    a = db > esik; out = []; i = 0
    while i < len(a):
        if a[i]:
            j = i
            while j < len(a) and (a[j] or (j + 6 < len(a) and a[j:j + 6].any())): j += 1
            if j - i >= 4: out.append((i * 0.01, j * 0.01, float(db[i:j].max())))
            i = j
        else: i += 1
    return out, float(taban), float(tepe)
def f0(d, sr, t0, t1):
    s = d[int(t0 * sr):int(t1 * sr)]; 
    if len(s) < 2048: return 0, 0
    orta = len(s) // 2; p = s[max(0, orta - 2048):orta + 2048] * np.hanning(min(4096, len(s[max(0, orta - 2048):orta + 2048])))
    ac = np.correlate(p, p, 'full')[len(p) - 1:]; ac /= ac[0] + 1e-9; lo, hi = int(sr / 2500), int(sr / 70)
    k = lo + int(np.argmax(ac[lo:hi])); return sr / k, float(ac[k])
def spek(d, sr, W=420, H=128):
    n = 1024; adim = max(1, (len(d) - n) // W); S = np.array([np.abs(np.fft.rfft(d[i * adim:i * adim + n] * np.hanning(n))) for i in range(W) if i * adim + n <= len(d)]).T
    fmax = int(n / 2 * 10000 / (sr / 2)); S = S[:fmax]; S = 20 * np.log10(S + 1e-6); S = np.clip((S - S.max() + 70) / 70, 0, 1)
    im = Image.fromarray((S[::-1] * 255).astype(np.uint8)).resize((W, H)); return im
if __name__ == '__main__':
    kl, cikti, onek = sys.argv[1], sys.argv[2], sys.argv[3:]
    ds = sorted(f for f in os.listdir(kl) if f.endswith('.wav') and (not onek or any(f.startswith(o) for o in onek)))
    sayfa = Image.new('RGB', (2 * 440, (len(ds) + 1) // 2 * 150 + 4), (20, 24, 40)); dr = ImageDraw.Draw(sayfa)
    for n, f in enumerate(ds):
        d, sr = oku(os.path.join(kl, f)); ol, taban, tepe = olaylar(d, sr)
        yaz = []
        for (a, b, t) in ol[:8]:
            fr, g = f0(d, sr, a, b); yaz.append('%.2f-%.2f(%.0fdB,f0=%d,%.2f)' % (a, b, t, fr, g))
        print('%-28s tepe %.0f taban %.0f | %d olay: %s' % (f, tepe, taban, len(ol), ' '.join(yaz)))
        x, y = (n % 2) * 440 + 10, (n // 2) * 150 + 4; sayfa.paste(spek(d, sr).convert('RGB'), (x, y + 16)); dr.text((x, y + 2), f + '  (0-10 kHz, 5 sn)', fill=(255, 255, 255))
        for (a, b, t) in ol: dr.line([(x + a / 5 * 420, y + 146), (x + b / 5 * 420, y + 146)], fill=(255, 80, 80), width=3)
    sayfa.save(cikti); print(sayfa.size)
