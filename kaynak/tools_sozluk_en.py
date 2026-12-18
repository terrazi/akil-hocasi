# -*- coding: utf-8 -*-
"""@langle/en-tr (Vikisözlük türevi, CC BY-SA 4.0) -> veri/sozluk_en.json (İng->Tür) ve veri/sozluk_te.json (Tür->İng)
İng->Tür: {"k":"a|about|...", "t":[[[tur, "karşılıklar", "ingilizce açıklama"], ...], ...]}
Tür->İng: {"k":"...", "t":[[["ingilizce", tur, "açıklama"], ...], ...]}"""
import json, re, os, sys, glob
from wordfreq import top_n_list
import importlib.util as _iu
_sp = _iu.spec_from_file_location('trsira', '/home/claude/ders/veri/trsira.py')
_ts = _iu.module_from_spec(_sp); _sp.loader.exec_module(_ts)
trAnahtar = _ts.anahtar

KL = '/tmp/sozluk_test/x_langle-en-tr/package/'
N_EN = int(sys.argv[1]) if len(sys.argv) > 1 else 12000
N_TR = int(sys.argv[2]) if len(sys.argv) > 2 else 12000

TUR = {'noun': 'isim', 'verb': 'fiil', 'adjective': 'sıfat', 'adverb': 'zarf', 'pronoun': 'zamir',
       'preposition': 'edat', 'conjunction': 'bağlaç', 'interjection': 'ünlem', 'determiner': 'belirteç',
       'numeral': 'sayı', 'article': 'tanımlık', 'particle': 'edat', 'proper noun': 'özel ad',
       'abbreviation': 'kısaltma', 'phrase': 'kalıp', 'prefix': 'ön ek', 'suffix': 'son ek'}
KOTU_EN = ('fuck','shit','cunt','dick','pussy','whore','slut','bitch','bastard','penis','vagina','anus','semen',
           'sex','sexual','porn','nude','naked','rape','brothel','prostitut','heroin','cocaine','opium','cannabis','orgasm','masturbat','breast','nipple','testicle','scrotum')
KOTU_TR = ('cinsel','müstehcen','küfür','fahişe','genelev','tecavüz','penis','vajina','meme ucu','uyuşturucu','orospu','piç','göt','yarak','taşak','sperm','meni','çıplak')
EN_OK = re.compile(r"^[a-z][a-z \-']{1,24}$")
TR_OK = re.compile(r"^[a-zçğıöşü][a-zçğıöşü \-']{1,25}$")

def kotuEn(w, s): 
    l = (w + ' ' + s).lower()
    return any(k in l for k in KOTU_EN)
def kotuTr(s):
    l = s.lower()
    return any(k in l for k in KOTU_TR)

ham = {}
for f in ['capital.json', 'dict-1.json', 'dict-2.json']:
    p = KL + f
    if os.path.exists(p): ham.update(json.load(open(p, encoding='utf-8')))
print('ham giriş:', len(ham))

# --- İngilizce -> Türkçe ---
sikEn = {w: i for i, w in enumerate(top_n_list('en', 60000))}
aday = [w for w in ham if EN_OK.match(w)]
aday.sort(key=lambda w: (sikEn.get(w, 10**6), len(w), w))
enSec, enTan = [], []
for w in aday:
    anlamlar, gor = [], set()
    for a in ham[w][0]:
        pos = TUR.get(a[0], a[0])
        tr = (a[1] or '').strip()
        ing = (a[2] or '').strip() if len(a) > 2 else ''
        if not tr or tr in gor: continue
        if kotuEn(w, ing) or kotuTr(tr): anlamlar = []; break
        gor.add(tr)
        if len(ing) > 110: ing = ''
        anlamlar.append([pos, tr, ing])
        if len(anlamlar) >= 6: break
    if not anlamlar: continue
    enSec.append(w); enTan.append(anlamlar)
    if len(enSec) >= N_EN: break
sira = sorted(range(len(enSec)), key=lambda i: enSec[i])
enSec = [enSec[i] for i in sira]; enTan = [enTan[i] for i in sira]
json.dump({'k': '|'.join(enSec), 't': enTan}, open('veri/sozluk_en.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('İng->Tür:', len(enSec), 'kelime,', sum(len(x) for x in enTan), 'anlam,', round(os.path.getsize('veri/sozluk_en.json') / 1048576, 2), 'MB')

# --- Türkçe -> İngilizce (ters çevirme) ---
ters = {}
for w in ham:
    if not EN_OK.match(w): continue
    for a in ham[w][0]:
        pos = TUR.get(a[0], a[0]); ing = (a[2] or '').strip() if len(a) > 2 else ''
        if kotuEn(w, ing): continue
        for tr in re.split(r'\s*,\s*', (a[1] or '')):
            tr = tr.strip()
            if not TR_OK.match(tr) or kotuTr(tr): continue
            if ' ' in tr and not tr.endswith(('mak', 'mek')): continue
            ters.setdefault(tr, []).append([w, pos, ing if len(ing) <= 110 else ''])
sikTr = {w: i for i, w in enumerate(top_n_list('tr', 60000))}
adayTr = sorted(ters.keys(), key=lambda w: (sikTr.get(w, sikTr.get(w.split()[0], 10**6)), len(w), w))[:N_TR]
adayTr.sort(key=trAnahtar)
teTan = []
for w in adayTr:
    gor, ls = set(), []
    for x in ters[w]:
        if x[0] in gor: continue
        gor.add(x[0]); ls.append(x)
        if len(ls) >= 8: break
    teTan.append(ls)
json.dump({'k': '|'.join(adayTr), 't': teTan}, open('veri/sozluk_te.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('Tür->İng:', len(adayTr), 'kelime,', sum(len(x) for x in teTan), 'karşılık,', round(os.path.getsize('veri/sozluk_te.json') / 1048576, 2), 'MB')
print('örnek en:', json.dumps(enTan[enSec.index('water')], ensure_ascii=False)[:220] if 'water' in enSec else '')
print('örnek tr:', adayTr[:6], json.dumps(teTan[adayTr.index('kitap')], ensure_ascii=False)[:220] if 'kitap' in adayTr else '')
