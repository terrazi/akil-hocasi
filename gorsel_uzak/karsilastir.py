#!/usr/bin/env python3
"""Kullanıcının tarif sayfalarından (T01…; gorsel/tarif2/sayfalar_gelen.json) kesilen kareleri programdaki resimlerle yan yana koyar: python3 gorsel/karsilastir.py 1 11 → /tmp/kar/karsN.jpg (solda yeni, sağda şimdiki)"""
import json,os,glob,sys
from PIL import Image,ImageDraw,ImageFont
D='/home/claude/dil/'; P=json.load(open(D+'gorsel/tarif/foto_sayfalar.json',encoding='utf8')); S=json.load(open(D+'gorsel/tarif2/sayfalar_gelen.json')); e=json.load(open(D+'sozluk/eksik.json')); V={}; a0,a1=int(sys.argv[1]),int(sys.argv[2])
for l in('en','ka'):
    for m in json.load(open(D+f'program/veri/sozluk4_{l}.json'))['M']: V[l+':'+m[0]]=m[3]
def dosya(k):
    for k_ in('gorsel/kaynak/art/','program/cikti/resim/','gorsel/kaynak/'):
        for y in glob.glob(D+k_+k+'.*'): return y
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); H=[]
for s in S:
    if not a0<=s['no']<=a1: continue
    for ad,w in zip(P[f"T{s['no']:02d}"],s['w']):
        if not os.path.exists(D+f'gorsel/kaynak/art/foto/g-{ad}.webp'): continue
        K=[]
        for t in w[0]:
            for l in('en','ka'):
                for x in (e.get(t) or {}).get(l,[]):
                    r=V.get(l+':'+x)
                    if r and r not in K: K.append(r)
        H.append((ad,K))
k=128; n=7; W=n*2*(k+4)+n*10
for p in range(0,len(H),42):
    B=H[p:p+42]; T=Image.new('RGB',(W,-(-len(B)//n)*(k+22)),'white'); d=ImageDraw.Draw(T)
    for i,(ad,K) in enumerate(B):
        x=(i%n)*(2*(k+4)+10); y=i//n*(k+22); T.paste(Image.open(D+f'gorsel/kaynak/art/foto/g-{ad}.webp').convert('RGB').resize((k,k)),(x,y)); d.text((x,y+k+2),ad[2:],fill='#000',font=f)
        for j,r in enumerate(K[:4]):
            q=dosya(r); b=k if len(K)==1 else k//2
            if q: T.paste(Image.open(q).convert('RGB').resize((b,b)),(x+k+4+(j%2)*b,y+(j//2)*b))
            else: d.text((x+k+6,y+20+j*14),r[:16],fill='red',font=f)
    T.save(f'/tmp/kar/kars{p//42}.jpg',quality=86)
print(len(H),'kare',-(-len(H)//42),'tablo')
