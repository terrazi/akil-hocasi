# -*- coding: utf-8 -*-
"""KeNet Türkçe WordNet -> veri/sozluk_deyim.json (Deyimler) ve veri/sozluk_ata.json (Atasözleri)
Biçim Türkçe sözlükle aynı: {"k":"...", "t":[[[tür, anlam, örnek, ""], ...], ...]}"""
import re, json, os, sys
from wordfreq import top_n_list
import importlib.util as _iu
_sp = _iu.spec_from_file_location('trsira', '/home/claude/ders/veri/trsira.py')
_ts = _iu.module_from_spec(_sp); _sp.loader.exec_module(_ts)
trAnahtar = _ts.anahtar

KAYNAK = '/tmp/sozluk_test/x_wn/package/turkish_wordnet.xml'
N_DEYIM = int(sys.argv[1]) if len(sys.argv) > 1 else 6000

TEMIZ = re.compile(r"^[a-zçğıöşü][a-zçğıöşü \-']{3,60}$")
FIIL_SON = re.compile(r"(ir|ır|ur|ür|maz|mez|ar|er|dır|dir|dur|dür|tır|tir|du|dı|di|mış|miş|muş|müş|sın|sin|var|yok|gerek|olur|değil|iyidir|at|et|it|ut|uz|üz|an|en)$")
KOTU = ('cinsel', 'müstehcen', 'küfür', 'fahişe', 'genelev', 'tecavüz', 'orospu', 'piç', 'göt ', 'yarak', 'taşak', 'sperm', 'meni', 'uyuşturucu', 'esrar', 'eroin', 'çıplak', 'zina', 'kahpe', 'puşt', 'ibne')
def kotu(s): 
    l = s.lower()
    return any(k in l for k in KOTU)

t = open(KAYNAK, encoding='utf-8').read()
deyim, ata = {}, {}
for m in re.finditer(r'<SYNSET>(.*?)</SYNSET>', t, re.S):
    s = m.group(1)
    d = re.search(r'<DEF>(.*?)</DEF>', s, re.S)
    if not d: continue
    tanim = d.group(1).strip()
    if len(tanim) < 8 or kotu(tanim): continue
    e = re.search(r'<EXAMPLE>(.*?)</EXAMPLE>', s, re.S)
    ornek = e.group(1).split('|')[0].strip() if e else ''
    if len(ornek) > 120 or kotu(ornek): ornek = ''
    for w in re.findall(r'<LITERAL>(.*?)<SENSE>', s):
        w = w.strip()
        if ' ' not in w or not TEMIZ.match(w) or kotu(w): continue
        if re.search(r'(mak|mek)$', w):
            deyim.setdefault(w, []).append(['deyim', tanim, ornek, ''])
        elif w.count(' ') >= 1 and (FIIL_SON.search(w) or 'anlamında kullanılır' in tanim):
            if w.count(' ') >= 2 or 'anlamında kullanılır' in tanim:
                ata.setdefault(w, []).append(['atasözü', tanim, ornek, ''])

# --- Deyimler: mecaz olanlar önce (tanımda kendi kelimeleri geçmiyorsa gerçek deyimdir) ---
def mecazMi(w, tanimlar):
    govde = [x[:5] for x in w.split() if len(x) >= 5 and not x.endswith(('mak', 'mek'))]
    if not govde: return True
    birlesik = ' '.join(x[1] for x in tanimlar).lower()
    return not any(g in birlesik for g in govde)

sik = {w: i for i, w in enumerate(top_n_list('tr', 50000))}
def puan(w):
    ilk = w.split()[0]
    return (0 if mecazMi(w, deyim[w]) else 1, sik.get(ilk, 10**6), len(w))
secili = sorted(deyim.keys(), key=puan)[:N_DEYIM]
secili.sort(key=trAnahtar)
def budat(ls):
    gor, out = set(), []
    for a in ls:
        if a[1] in gor: continue
        gor.add(a[1]); out.append(a)
        if len(out) >= 5: break
    return out
json.dump({'k': '|'.join(secili), 't': [budat(deyim[w]) for w in secili]},
          open('veri/sozluk_deyim.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('Deyimler:', len(secili), '|', round(os.path.getsize('veri/sozluk_deyim.json') / 1048576, 2), 'MB')
print('  örnek:', secili[:5])

atalar = sorted(ata.keys(), key=trAnahtar)
json.dump({'k': '|'.join(atalar), 't': [budat(ata[w]) for w in atalar]},
          open('veri/sozluk_ata.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('Atasözleri:', len(atalar), '|', round(os.path.getsize('veri/sozluk_ata.json') / 1048576, 2), 'MB')
print('  örnek:', atalar[:5])
