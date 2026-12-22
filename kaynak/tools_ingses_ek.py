# Gömülü İngilizce kayıtları ARTIMLI üretir: zz_ingklip.js içinde olmayan, konuşma taramasında İngilizce sese giden parçalar için yeni mp3 üretir.
# Eski kayıt numaraları değişmez; yeni kayıtlar mevcut en büyük numaradan sonra eklenir (tools_ingses.py her şeyi baştan üretir, bu betik yalnızca eksikleri).
# Ses: eSpeak NG (kural tabanlı, makine öğrenmesi YOK). Kullanım: python3 -I tools_ingses_ek.py <kayıt klasörü> <tarama.json> [...]
import sys, os, re, json, subprocess, array
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tools_espeak as es

def anahtar(s):                                       # app.js ingAnahtar ile aynı
    s = s.lower().replace('\u2018', "'").replace('\u2019', "'").replace('`', "'").replace('\u00b4', "'")
    s = re.sub(r'[.!?,;:"\u201c\u201d\u00ab\u00bb]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

JS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'icerik', 'zz_ingklip.js')
kaynak = open(JS, encoding='utf8').read()
m = re.search(r'Object\.assign\(ING_KLIP, (\{.*\})\);', kaynak, re.S)
mevcut = json.loads(m.group(1))
SORU = ('what', 'where', 'who', 'whose', 'when', 'why', 'how', 'which')
aday = {}
for yol in sys.argv[2:]:
    for x in json.load(open(yol)):
        for u in x.get('u', []):
            if not u['dil'].startswith('en'): continue
            t = u['metin'].strip(); k = anahtar(t)
            if not k or k in mevcut or not re.fullmatch(r"[a-z' -]+", k) or len(k) > 160: continue
            if k not in aday or (re.search(r'[?.!]$', t) and not re.search(r'[?.!]$', aday[k])): aday[k] = t
for k, t in list(aday.items()):
    if not re.search(r'[?.!]$', t) and ' ' in k and k.split()[0] in SORU: aday[k] = t + '?'
print('eksik kayıt', len(aday))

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

out = sys.argv[1]; os.makedirs(out, exist_ok=True)
n = max(mevcut.values()) + 1; yeni = {}; toplam_b = 0
for k in sorted(aday):
    metin = aday[k].replace('\u2019', "'").replace('\u2018', "'")
    es.ayarla('en-us+f3', 118 if ' ' not in k else 135, 55)
    pcm = kirp(es.sentez(metin))
    if not pcm: print('sentez boş:', k); continue
    yol = os.path.join(out, '%d.mp3' % n)
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(es.HIZ), '-ac', '1', '-i', '-', '-ar', '16000', '-c:a', 'libmp3lame', '-b:a', '16k', '-ac', '1', yol], input=pcm)
    if p.returncode: raise SystemExit('ffmpeg hata')
    yeni[k] = n; toplam_b += os.path.getsize(yol); n += 1
print('yeni dosya', len(yeni), 'boyut %.2f MB' % (toplam_b / 1e6))
mevcut.update(yeni)
js = kaynak[:m.start(1)] + json.dumps(mevcut, ensure_ascii=False, separators=(',', ':')) + kaynak[m.end(1):]
open(JS, 'w', encoding='utf8').write(js)
print('zz_ingklip.js güncellendi:', len(mevcut), 'kayıt')
