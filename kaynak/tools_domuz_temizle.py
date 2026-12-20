# -*- coding: utf-8 -*-
"""Uygulamadan domuz ile ilgili kayıtları temizler (kelime kartları ve sözlükler).
Ders içeriği (s4_9.js, e_bilmece.js) elle değiştirilir. Yedek: /tmp/domuz_yedek
Kullanım: python3 tools_domuz_temizle.py"""
import json, re, os, sys
KOK = os.path.dirname(os.path.abspath(__file__))
ANAHTAR = {'pig', 'pigside', 'pig zodiac', 'piggy bank flat', 'pig nose', 'piglet', 'boar', 'bacon',
           'hog', 'pork', 'swine', 'wild boar', 'warthog', 'yaban domuzu', 'domuz'}

def temizle(o, say):
    if isinstance(o, dict):
        y = {}
        for k, v in o.items():
            if k in ANAHTAR or (isinstance(v, str) and v in ANAHTAR and k not in ('ham',)):
                say[0] += 1; continue
            y[k] = temizle(v, say)
        return y
    if isinstance(o, list):
        y = []
        for v in o:
            if isinstance(v, str) and v in ANAHTAR:
                say[0] += 1; continue
            y.append(temizle(v, say))
        return y
    return o

# ---- 1) Kelime kartı JS dosyaları (tek satırlık JSON sabitleri)
for ad in ['kelime_kart.js', 'kelime_kart2.js', 'kelime_kart3.js']:
    yol = os.path.join(KOK, 'src', ad)
    satirlar = open(yol, encoding='utf8').read().split('\n')
    toplam = 0
    for i, s in enumerate(satirlar):
        m = re.match(r'^(const \w+\s*=\s*)([\[{].*[\]}])(;?\s*)$', s)
        if not m: continue
        try: o = json.loads(m.group(2))
        except Exception: continue
        say = [0]
        y = temizle(o, say)
        if say[0]:
            satirlar[i] = m.group(1) + json.dumps(y, ensure_ascii=True, separators=(',', ':')) + m.group(3)
            toplam += say[0]
    open(yol, 'w', encoding='utf8').write('\n'.join(satirlar))
    print(ad, 'silinen kayıt:', toplam)

# ---- 2) kart_tr_ek.json
yol = os.path.join(KOK, 'veri', 'kart_tr_ek.json')
o = json.load(open(yol, encoding='utf8')); say = [0]
o = temizle(o, say); json.dump(o, open(yol, 'w', encoding='utf8'), ensure_ascii=False)
print('kart_tr_ek.json silinen:', say[0])

# ---- 3) Sözlükler (k: '|' ile birleşik kelimeler, t: paralel girişler)
def yukle(a):
    return json.load(open(os.path.join(KOK, 'veri', 'sozluk_%s.json' % a), encoding='utf8'))
def kaydet(a, d):
    json.dump(d, open(os.path.join(KOK, 'veri', 'sozluk_%s.json' % a), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))

def sil_giris(d, uygun):
    ks = d['k'].split('|'); ts = d['t']
    assert len(ks) == len(ts)
    yk, yt, n = [], [], 0
    for w, e in zip(ks, ts):
        if uygun(w, e): n += 1; continue
        yk.append(w); yt.append(e)
    d['k'] = '|'.join(yk); d['t'] = yt
    return n

# İngilizce -> Türkçe
d = yukle('en')
EN_SIL = {'pig', 'piggy', 'piglet', 'boar', 'hog', 'pork', 'bacon', 'swine'}
n = sil_giris(d, lambda w, e: w in EN_SIL)
for i, e in enumerate(d['t']):                       # 'dolly' -> domuz arabası anlamı
    d['t'][i] = [s for s in e if 'domuz' not in s[1].lower()]
n2 = sil_giris(d, lambda w, e: len(e) == 0)
kaydet('en', d); print('sozluk_en silinen giriş:', n, '+ boş kalan', n2)

# Türkçe -> İngilizce
d = yukle('te')
n = sil_giris(d, lambda w, e: w in ('domuz', 'bacon'))
ks = d['k'].split('|')
for i, e in enumerate(d['t']):
    d['t'][i] = [s for s in e if not re.search(r'\b(pig|pork|bacon|boar|hog|swine|piglet)\b', s[0], re.I)]
n2 = sil_giris(d, lambda w, e: len(e) == 0)
kaydet('te', d); print('sozluk_te silinen giriş:', n, '+ boş kalan', n2)

# Türkçe sözlük
d = yukle('tr')
n = sil_giris(d, lambda w, e: w.startswith('domuz'))
ks = d['k'].split('|'); say = 0
for i, e in enumerate(d['t']):
    yeni = []
    for s in e:
        s = list(s)
        if 'domuz' in s[1].lower(): say += 1; continue            # anlamı domuz olan duyu silinir
        if len(s) > 2 and 'domuz' in s[2].lower():
            ornek = s[2]
            if ks[i] == 'veba' and ornek.strip() == 'Sığır vebası. Domuz vebası.': s[2] = 'Sığır vebası.'
            else: s[2] = ''
            say += 1
        if len(s) > 3 and 'domuz' in s[3].lower():
            s[3] = ','.join(x for x in s[3].split(',') if 'domuz' not in x.lower()); say += 1
        yeni.append(s)
    d['t'][i] = yeni
kaydet('tr', d); print('sozluk_tr silinen giriş:', n, 'düzeltilen duyu/örnek:', say)

# Deyim ve atasözü
for a in ('deyim', 'ata'):
    d = yukle(a); n = sil_giris(d, lambda w, e: 'domuz' in w.lower()); kaydet(a, d)
    print('sozluk_%s silinen giriş:' % a, n)

# ---- 4) Elle yapılan ek düzeltmeler (bilgi notu)
# İngilizce sözlükte 'ham' (jambon) girişi silindi; 'meat' kart tanımındaki 'pig' -> 'sheep';
# e_kelime.js'deki DOMUZ -> MANDA; s4_9.js 🐷 -> 🐿️; e_bilmece.js KUMBARA -> FİLDİŞİ; art/foto/1f437.webp silindi.
