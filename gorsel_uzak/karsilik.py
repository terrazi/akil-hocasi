#!/usr/bin/env python3
"""Tarif sayfalarındaki her kare için sözlükte aynı Türkçe anlamı taşıyan bütün sözcükleri (iki dil, şimdiki resmiyle) listeler: python3 gorsel/karsilik.py 28 38"""
import json,sys,re
D='/home/claude/dil/'; S=json.load(open(D+'gorsel/tarif2/sayfalar_gelen.json')); P=json.load(open(D+'gorsel/tarif/foto_sayfalar.json',encoding='utf8')); e=json.load(open(D+'sozluk/eksik.json')); V=[]
for l in('en','ka'):
    for m in json.load(open(D+f'program/veri/sozluk4_{l}.json'))['M']: V.append((l,m[0],str(m[1]),str(m[3]).replace('foto/','')))
a0,a1=int(sys.argv[1]),int(sys.argv[2]); ID='a-zçğıöşüâîû'
def kok(t): return t[:-3] if re.search('m[ae]k$',t) else t
for s in S:
    if not a0<=s['no']<=a1: continue
    print('##',s['no'])
    for ad,w in zip(P[f"T{s['no']:02d}"],s['w']):
        B=[]
        for t in w[0]:
            z={(l,x) for l in('en','ka') for x in (e.get(t) or {}).get(l,[])}; k=kok(t); ek='m[ae]k?' if k!=t else ''
            for l,x,an,r in V:
                if (l,x) in z or re.search(rf'(?<![{ID}]){re.escape(k)}{ek}(?![{ID}])',an.lower()):
                    q=f"{l}:{x}|{an[:26]}|{r}"
                    if q not in B: B.append(q)
        print(ad[2:],'=>',' ; '.join(B[:9]))
