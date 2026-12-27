#!/usr/bin/env python3
"""Gelen kareler (solda) ile programda aynı Türkçe anlama bağlı resimler (sağda en çok 2): python3 gorsel/yanyana.py 69 79 → /tmp/kar/yan.jpg; ayrıca resmi olmayan sözcükleri yazar"""
import json,glob,sys
from PIL import Image,ImageDraw
D='/home/claude/dil/'; a0,a1=int(sys.argv[1]),int(sys.argv[2]); S=json.load(open(D+'gorsel/tarif2/sayfalar_gelen.json')); P=json.load(open(D+'gorsel/tarif/foto_sayfalar.json',encoding='utf8')); V=[]
for l in('en','ka'):
    for m in json.load(open(D+f'program/veri/sozluk4_{l}.json'))['M']: V.append((str(m[1]).lower(),m[3],l+':'+m[0]))
def ac(a):
    for p in(D+'gorsel/kaynak/art/'+a+'.*',D+'program/cikti/resim/'+a+'.*'):
        for g in glob.glob(p): return Image.open(g).convert('RGBA')
H=[]
for s in S:
    if a0<=s['no']<=a1:
        for ad,w in zip(P[f"T{s['no']}"],s['w']):
            if ad[0]=='-': continue
            R=[]; N=[]
            for t in w[0]:
                for an,r,x in V:
                    if any(z.strip().split(' (')[0]==t for z in an.replace(';',',').split(',')):
                        if r: r in R or R.append(r)
                        else: N.append(x+'|'+an[:30])
            H.append((ad,R)); 
            if N: print(ad[2:],'→',' ; '.join(N[:8]))
k=104; n=6; T=Image.new('RGB',(n*(3*k+10),-(-len(H)//n)*(k+16)),'white'); d=ImageDraw.Draw(T)
for i,(ad,R) in enumerate(H):
    x=i%n*(3*k+10); y=i//n*(k+16); q=ac('foto/g-'+ad).resize((k,k)); T.paste(q,(x,y),q)
    for j,r in enumerate(R[:2]):
        q=ac(r)
        if q: q=q.resize((k-2,k-2)); T.paste(q,(x+(j+1)*k+1,y),q)
    d.text((x,y+k+2),ad[2:]+' | '+' '.join(r.replace('foto/','') for r in R[:2]),fill='black')
T.save('/tmp/kar/yan.jpg',quality=86); print(T.size)
