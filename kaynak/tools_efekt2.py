# Karakter sesleri: GERÇEK KAYITLARDAN (17.12.2026; kullanıcı: "sesler ilgisiz, ilgili hayvanların seslerine benzemeli").
# Kaynak: ESC-50 veri kümesi (K. J. Piczak, github.com/karolpiczak/ESC-50, CC BY-NC 3.0); klipler freesound.org kayıtlarından.
# Çalıştırma: python3 -I tools_efekt2.py   (klipler: /home/claude/esc50veri/audio; kullanılanların kopyası art/efekt_kaynak/)
import os, wave, json, base64, subprocess, shutil, numpy as np
from scipy import signal
K = '/home/claude/ders/'; KAYNAK = '/home/claude/esc50veri/audio/'; SR = 44100
# ad: (dosya, başlangıç, bitiş, alt kesim Hz, üst kesim Hz | None, tepe düzeyi, gürültü kapısı (dB, None = yok), açıklama, kaynak)
SESLER = {
    'miyav':  ('cat_2-110011-A-5.wav', 0.00, 1.06, 180, None, 0.34, None, 'Miyavlama', 'cat meow — tuberatanka (freesound 110011), CC0'),
    'miyav2': ('cat_2-110010-A-5.wav', 0.00, 0.58, 180, None, 0.36, None, 'Kısa miyavlama', 'cat meow II — tuberatanka (freesound 110010), CC0'),
    'hav':    ('dog_3-163459-A-0.wav', 0.26, 1.10, 120, None, 0.70, None, 'Havlama', 'LBS_FX DOG Small Alert Bark001 — LittleBigSounds (freesound 163459), CC0'),
    'hav1':   ('dog_3-170015-A-0.wav', 1.21, 1.62, 120, None, 0.50, None, 'Tek havlama', 'one bark of a poodle dog — fabiopx (freesound 170015), CC0'),
    'civ':    ('bird_3-181132-A-14.wav', 0.38, 1.36, 1100, 9000, 0.75, -44, 'Cıvıltı', 'bird chirps — keweldog (freesound 181132), CC0'),
    'civ2':   ('bird_3-181132-A-14.wav', 3.14, 4.42, 1100, 9000, 0.65, -44, 'Ötüş', 'bird chirps — keweldog (freesound 181132), CC0'),
    'viz':    ('bee_2-99955-B-7.wav', 0.00, 1.95, 80, None, 0.75, None, 'Vızıltı', 'Bumble bee long — CGEffex (freesound 99955), CC BY 3.0'),
    'sip':    ('water_3-164594-A-15.wav', 0.06, 0.78, 90, None, 0.65, None, 'Su şıpırtısı', 'Water splash 1 — Adam_N (freesound 164594), CC0'),
    'damla':  ('water_3-156907-A-15.wav', 0.36, 0.72, 90, None, 0.60, None, 'Su damlası', 'Water drop — Elfman-Rox (freesound 156907), CC0'),
}
def oku(yol):
    w = wave.open(yol); assert w.getframerate() == SR and w.getsampwidth() == 2; d = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float64) / 32768.0
    return d.reshape(-1, w.getnchannels()).mean(1) if w.getnchannels() > 1 else d
def kapi(y, esik_db):
    """arka plan gürültüsünü kısar: zarf eşiğin altındayken ses yumuşakça azaltılır (olaylar arası hışırtı gider)"""
    e = np.abs(signal.hilbert(y)); k = int(0.012 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); db = 20 * np.log10(e + 1e-9)
    kazanc = np.clip((db - (esik_db - 10)) / 10.0, 0.06, 1.0); k2 = int(0.02 * SR); return y * np.convolve(kazanc, np.ones(k2) / k2, 'same')
os.makedirs(K + 'art/efekt', exist_ok=True); cikti = {}; toplam = 0; kaynaklar = []
for eski in os.listdir(K + 'art/efekt'): os.remove(K + 'art/efekt/' + eski)
for ad, (dosya, t0, t1, alt, ust, tepe, esik, acik, kay) in SESLER.items():
    d = oku(KAYNAK + dosya); shutil.copy(KAYNAK + dosya, K + 'art/efekt_kaynak/' + dosya)
    y = d[int(t0 * SR):int(t1 * SR)].copy()
    sos = signal.butter(4, [alt, ust], 'bandpass', fs=SR, output='sos') if ust else signal.butter(4, alt, 'highpass', fs=SR, output='sos'); y = signal.sosfiltfilt(sos, y)
    if esik is not None: y = kapi(y / (np.max(np.abs(y)) + 1e-9), esik)
    n = len(y); gir, cik = int(0.006 * SR), int(0.07 * SR); z = np.ones(n); z[:gir] = np.linspace(0, 1, gir) ** 2; z[-cik:] = np.linspace(1, 0, cik) ** 2; y = y * z
    y = y / (np.max(np.abs(y)) + 1e-9) * tepe; y = np.concatenate([y, np.zeros(int(0.03 * SR))])
    assert not np.any(np.isnan(y)) and np.max(np.abs(y)) <= 1.0, ad
    w = wave.open(K + f'art/efekt/{ad}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', K + f'art/efekt/{ad}.wav', '-ac', '1', '-ar', '32000', '-b:a', '64k', K + f'art/efekt/{ad}.mp3'], check=True)
    b = open(K + f'art/efekt/{ad}.mp3', 'rb').read(); cikti[ad] = 'data:audio/mpeg;base64,' + base64.b64encode(b).decode(); toplam += len(b)
    fq, ps = signal.welch(y, SR, nperseg=2048); agirlik = float(np.sum(fq * ps) / np.sum(ps)); rms = float(np.sqrt(np.mean(y[:n] ** 2)))
    print('%-7s %-16s %.2f sn  tepe %.2f  rms %.3f  ağırlık merkezi %5.0f Hz  mp3 %4.1f KB  ← %s' % (ad, acik, len(y) / SR, np.max(np.abs(y)), rms, agirlik, len(b) / 1024, kay)); kaynaklar.append((ad, acik, kay))
json.dump(cikti, open(K + 'art/efekt.json', 'w'))
open(K + 'art/efekt_kaynak/KAYNAKLAR.txt', 'w', encoding='utf-8').write('Karakter sesleri: gerçek kayıtlar. ESC-50 veri kümesi (K. J. Piczak, https://github.com/karolpiczak/ESC-50, CC BY-NC 3.0).\nKlipler kesildi, süzüldü, düzeyi ayarlandı.\n' + '\n'.join('%s (%s): %s' % k for k in kaynaklar) + '\n')
print('toplam mp3: %.0f KB, %d ses' % (toplam / 1024, len(cikti)))
