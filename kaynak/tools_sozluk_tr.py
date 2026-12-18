# -*- coding: utf-8 -*-
"""KeNet Türkçe WordNet (nlptoolkit-wordnet, ISC) -> veri/sozluk_tr.json
Çıktı: {"k": "kelime|kelime|...", "t": [[[tur, tanim, ornek, "eş,eş"], ...], ...]}"""
import re, json, sys
from wordfreq import top_n_list
import importlib.util as _iu
_sp = _iu.spec_from_file_location('trsira', '/home/claude/ders/veri/trsira.py')
_ts = _iu.module_from_spec(_sp); _sp.loader.exec_module(_ts)
trAnahtar = _ts.anahtar

KAYNAK = '/tmp/sozluk_test/x_wn/package/turkish_wordnet.xml'
HEDEF = '/home/claude/ders/veri/sozluk_tr.json'
N = int(sys.argv[1]) if len(sys.argv) > 1 else 15000

POS = {'n': 'isim', 'v': 'fiil', 'a': 'sıfat', 'b': 'zarf', 'i': 'ünlem', 'c': 'bağlaç', 'p': 'zamir', 'r': 'edat'}
TEMIZ = re.compile(r"^[a-zçğıöşü][a-zçğıöşü \-']{1,25}$")
# Çocuklara yönelik uygulama: argo, küfür ve cinsel içerikli maddeler alınmaz.
YASAK_KOK = ('sik', 'am', 'got', 'göt', 'orospu', 'piç', 'yarak', 'taşak', 'meme', 'penis', 'vajina', 'anüs',
             'zina', 'fahişe', 'genelev', 'pezevenk', 'puşt', 'ibne', 'kahpe', 'döl', 'sperm', 'meni',
             'tecavüz', 'fuhuş', 'metres', 'cinsel', 'müstehcen', 'çıplak', 'esrar', 'eroin', 'kokain', 'afyon')
YASAK_TAM = re.compile(r'^(' + '|'.join(YASAK_KOK) + r')([^a-zçğıöşü]|$)', re.I)
YASAK_TANIM = re.compile(r'(cinsel|müstehcen|küfür|argoda|argo söz|fahişe|genelev|uyuşturucu madde|tecavüz)', re.I)
def uygunMu(w, tanim):
    if YASAK_TAM.match(w): return False
    for k in YASAK_KOK:
        if re.search(r'\b' + k + r'(lik|lık|li|lı|ler|lar)?\b', w, re.I): return False
    return not YASAK_TANIM.search(tanim)

t = open(KAYNAK, encoding='utf-8').read()
kelime = {}
for m in re.finditer(r'<SYNSET>(.*?)</SYNSET>', t, re.S):
    s = m.group(1)
    d = re.search(r'<DEF>(.*?)</DEF>', s, re.S)
    if not d: continue
    tanim = d.group(1).strip()
    if not tanim or len(tanim) < 3: continue
    p = re.search(r'<POS>(.*?)</POS>', s)
    tur = POS.get(p.group(1) if p else '', '')
    e = re.search(r'<EXAMPLE>(.*?)</EXAMPLE>', s, re.S)
    ornek = e.group(1).split('|')[0].strip() if e else ''
    if len(ornek) > 115: ornek = ''
    lits = [x.strip() for x in re.findall(r'<LITERAL>(.*?)<SENSE>', s)]
    lits = [x for x in lits if TEMIZ.match(x)]
    for w in lits:
        if ' ' in w and not re.search(r'(mak|mek)$', w): continue   # özel ad / uzun tamlama alınmaz, deyim-fiil alınır
        if not uygunMu(w, tanim): continue
        es = [x for x in lits if x != w and (' ' not in x or x.endswith(('mak', 'mek')))][:6]
        kelime.setdefault(w, []).append([tur, tanim, ornek, ','.join(es)])

sik = {w: i for i, w in enumerate(top_n_list('tr', 40000))}
def sira(w):
    kok = w.split()[0]
    return (sik.get(w, sik.get(kok, 10**6)), len(w), w)
secili = sorted(kelime.keys(), key=sira)[:N]
secili.sort(key=trAnahtar)

def budat(ls):
    # aynı tanım iki kez girmesin, en çok 6 anlam
    gor, out = set(), []
    for a in ls:
        if a[1] in gor: continue
        gor.add(a[1]); out.append(a)
        if len(out) >= 6: break
    return out

cikti = {'k': '|'.join(secili), 't': [budat(kelime[w]) for w in secili]}
json.dump(cikti, open(HEDEF, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
import os
print('kelime:', len(secili), 'anlam:', sum(len(x) for x in cikti['t']),
      'boyut:', round(os.path.getsize(HEDEF) / 1048576, 2), 'MB')
print('örnek:', secili[:8])
print(json.dumps(cikti['t'][secili.index('kitap')] if 'kitap' in secili else cikti['t'][0], ensure_ascii=False)[:400])
