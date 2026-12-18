# -*- coding: utf-8 -*-
"""İmla kılavuzu verisi: doğru yazılışlar + sık yapılan yazım yanlışları
Kaynak: an-array-of-turkish-words (MIT), dictionary-tr Hunspell (MIT), nlptoolkit-dictionary yanlış yazım listesi
Çıktı: veri/sozluk_imla.json = {"k":"kelime|...", "y":[["yanlış","doğru"], ...]}"""
import json, re, os, sys, glob
from wordfreq import top_n_list
import importlib.util as _iu
_sp = _iu.spec_from_file_location('trsira', '/home/claude/ders/veri/trsira.py')
_ts = _iu.module_from_spec(_sp); _sp.loader.exec_module(_ts)
trAnahtar = _ts.anahtar
N = int(sys.argv[1]) if len(sys.argv) > 1 else 30000

TR_OK = re.compile(r"^[a-zçğıöşü][a-zçğıöşü\-']{1,22}$")
KOTU = ('sik', 'am', 'göt', 'got', 'orospu', 'piç', 'yarak', 'taşak', 'penis', 'vajina', 'meme', 'orgazm',
        'fahişe', 'genelev', 'pezevenk', 'puşt', 'ibne', 'kahpe', 'sperm', 'meni', 'eroin', 'kokain', 'esrar', 'afyon')
YASAK = re.compile(r'^(' + '|'.join(KOTU) + r')(ci|cı|li|lı|lik|lık|ler|lar|siz|sız)?$', re.I)

def uzaklik(a, b):
    # Levenshtein (kısa kelimeler, basit)
    onceki = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        simdi = [i]
        for j, cb in enumerate(b, 1):
            simdi.append(min(onceki[j] + 1, simdi[j - 1] + 1, onceki[j - 1] + (ca != cb)))
        onceki = simdi
    return onceki[-1]

# Yalnız denetlenmiş kaynaklar: Hunspell tr_TR sözlüğü ve KeNet madde başları.
# Sıklık listeleri (an-array-of-turkish-words) internet metinlerinden derlendiği için
# "yanlız, herkez, şöför" gibi yanlış yazımları da içeriyor; imla kılavuzuna alınmaz.
kelimeler = set()
p = glob.glob('/tmp/sozluk_test/*dictionary-tr*/package/index.dic')
if p:
    for s in open(p[0], encoding='utf-8', errors='ignore').read().split('\n')[1:]:
        w = s.split('/')[0].strip()
        if w: kelimeler.add(w)
tr = json.load(open('veri/sozluk_tr.json', encoding='utf-8'))['k'].split('|')
kelimeler |= set(tr)
kelimeler = {w for w in kelimeler if TR_OK.match(w) and not YASAK.match(w)}
sik = {w: i for i, w in enumerate(top_n_list('tr', 80000))}
secili = sorted(kelimeler, key=lambda w: (sik.get(w, 10**6), len(w), w))[:N]
print('havuz:', len(kelimeler))
secili = sorted(set(secili) | set(w for w in tr if TR_OK.match(w)), key=trAnahtar)
dogrular = set(secili)

ciftler = []
p = glob.glob('/tmp/sozluk_test/*nlptoolkit-dictionary*/package/turkish_misspellings.txt')
if p:
    for s in open(p[0], encoding='utf-8', errors='ignore'):
        a = s.split()
        if len(a) != 2: continue
        y, d = a
        if not TR_OK.match(y) or d not in dogrular: continue
        if YASAK.match(y) or YASAK.match(d): continue
        if abs(len(y) - len(d)) > 3 or len(y) < 4: continue
        if y[0] != d[0]: continue                       # gerçek yazım yanlışında ilk harf tutar
        if y[0] == y[1] or re.search(r'(.)\1\1', y): continue   # "aaat", "aadece" gibi corpus çöpü
        if y in dogrular: continue
        if uzaklik(y, d) > 2: continue
        ciftler.append((sik.get(d, 10**6), y, d))
ciftler.sort()
ciftler = [[y, d] for _, y, d in ciftler[:10000]]
ciftler.sort(key=lambda x: trAnahtar(x[0]))

json.dump({'k': '|'.join(secili), 'y': ciftler}, open('veri/sozluk_imla.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('doğru yazılış:', len(secili), '| yanlış-doğru çifti:', len(ciftler),
      '|', round(os.path.getsize('veri/sozluk_imla.json') / 1048576, 2), 'MB')
print('örnek çiftler:', ciftler[:6])
for w in ['yalnız', 'herkes', 'yanlış', 'kitapçı', 'şoför']:
    print(' ', w, w in dogrular)
