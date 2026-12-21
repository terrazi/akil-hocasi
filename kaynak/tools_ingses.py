# Gömülü İngilizce kayıtları üretir (cihazda İngilizce TTS sesi yoksa kullanılır).
# Ses: eSpeak NG (kural tabanlı sentez, makine öğrenmesi YOK). Çıktı: ingses/NNNN.mp3 + src/icerik/zz_ingklip.js (anahtar → dosya no).
# Kullanım: python3 -I tools_ingses.py <çıktı klasörü> ; girdiler /tmp/*.json (sözcük listeleri, tarama çıktısı)
import sys, os, re, json, subprocess, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tools_espeak as es
import array

def anahtar(s):                                       # app.js ingAnahtar ile aynı
    s = s.lower().replace('\u2018', "'").replace('\u2019', "'").replace('`', "'").replace('\u00b4', "'")
    s = re.sub(r'[.!?,;:"\u201c\u201d\u00ab\u00bb]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

SORU = ('what', 'where', 'who', 'whose', 'when', 'why', 'how', 'which')
adaylar = {}                                          # anahtar -> okunacak metin (noktalamalı olan tercih edilir)
def ekle(metin, tek=False):
    metin = metin.strip()
    k = anahtar(metin)
    if not k or not re.fullmatch(r"[a-z' -]+", k) or len(k) > 160: return
    if k not in adaylar or (re.search(r'[?.!]$', metin) and not re.search(r'[?.!]$', adaylar[k])): adaylar[k] = metin

lex = json.load(open('/tmp/lex.json'))
for k in lex['kel'] + lex['soz'] + lex['cum']: ekle(k)
kk = json.load(open('/tmp/kk.json'))
for k in kk['KKS']: ekle(k)
imk = json.load(open('/tmp/imk.json'))
for k in imk['w'] + imk['ph']: ekle(k)
io = json.load(open('/tmp/io.json'))
for k in io['kel'] + io['cum']: ekle(k)
for yol in sys.argv[2:]:                              # tarama çıktıları: konuşulan İngilizce parçalar
    for x in json.load(open(yol)):
        for u in x.get('u', []):
            if u['dil'].startswith('en'): ekle(u['metin'])
# noktalama yoksa: soru sözcüğüyle başlayan cümlelere ? ekle
for k, m in list(adaylar.items()):
    if not re.search(r'[?.!]$', m) and ' ' in k and k.split()[0] in SORU: adaylar[k] = m + '?'
print('kayıt sayısı', len(adaylar))

out = sys.argv[1]; os.makedirs(out, exist_ok=True)
anahtarlar = sorted(adaylar)
idx = {}; toplam_s = 0.0; toplam_b = 0
es.ayarla('en-us+f3', 125, 55)
def kirp(pcm):
    a = array.array('h'); a.frombytes(pcm)
    if not len(a): return pcm
    esik = max(60, int(max(abs(x) for x in a) * 0.02))
    b = 0; e = len(a) - 1
    while b < e and abs(a[b]) < esik: b += 1
    while e > b and abs(a[e]) < esik: e -= 1
    pay = int(es.HIZ * 0.04)
    b = max(0, b - pay); e = min(len(a) - 1, e + pay * 2)
    kes = a[b:e + 1]
    tepe = max(abs(x) for x in kes) or 1
    g = 0.89 * 32767 / tepe                            # tepe -1 dB'ye normalle
    kes = array.array('h', [max(-32768, min(32767, int(x * g))) for x in kes])
    return kes.tobytes()
for n, k in enumerate(anahtarlar):
    m = adaylar[k]
    es.ayarla('en-us+f3', 118 if ' ' not in k else 135, 55)
    pcm = kirp(es.sentez(m))
    if not pcm: continue
    yol = os.path.join(out, '%d.mp3' % n)
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(es.HIZ), '-ac', '1', '-i', '-', '-ar', '16000', '-c:a', 'libmp3lame', '-b:a', '16k', '-ac', '1', yol], input=pcm)
    if p.returncode: raise SystemExit('ffmpeg hata')
    idx[k] = n; toplam_s += len(pcm) / 2 / es.HIZ; toplam_b += os.path.getsize(yol)
print('dosya', len(idx), 'süre %.0f s' % toplam_s, 'boyut %.2f MB' % (toplam_b / 1e6))
js = '/* ÜRETİLDİ (tools_ingses.py): gömülü İngilizce kayıtlar. Anahtar: küçük harf, noktalamasız metin → ingses/<no>.mp3. Ses: eSpeak NG (kural tabanlı). */\nObject.assign(ING_KLIP, ' + json.dumps(idx, ensure_ascii=False, separators=(',', ':')) + ');\n'
open('src/icerik/zz_ingklip.js', 'w', encoding='utf8').write(js)
print('zz_ingklip.js', len(js), 'bayt')
