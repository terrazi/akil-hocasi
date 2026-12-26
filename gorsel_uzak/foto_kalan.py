#!/usr/bin/env python3
"""Seçilmemiş sözcüklerin aday satırlarını tablolardan keser: python3 gorsel/foto_kalan.py [oi|hf|aday] [en küçük no] → /tmp/kar/kalan_N.jpg (12 satır)"""
import sys,json,glob,os
from PIL import Image
C='/home/claude/oi/foto/d/cikti/'; S={l.split('|')[0] for l in open('/home/claude/dil/gorsel/foto_secim.txt',encoding='utf8') if '|' in l}; k=sys.argv[1]; b=int(sys.argv[2]) if len(sys.argv)>2 else 0
A=json.load(open(C+k+'_aday.json')) if k!='aday' else [v for y in sorted(glob.glob(C+'aday_*.json')) for v in json.load(open(y))]; on={'oi':'tabloo_','hf':'tabloh_','aday':'tablo_'}[k]; R=[]
for v in A:
    if v['tr'] in S or not v['L'] or v['i']<b or (k=='aday' and b==0 and v['i']>=638): continue
    n=v['i']//12*12 if v['i']<638 else 638+(v['i']-638)//48*48+(v['i']-638)%48//12*12; y=C+f'{on}{n:03d}.jpg'
    if os.path.exists(y): R.append((v['i'],v['tr'],y,v['i']-n))
for f in glob.glob('/tmp/kar/kalan_*.jpg'): os.remove(f)
for i in range(0,len(R),12):
    T=Image.new('RGB',(1520,141*len(R[i:i+12])),'white')
    for j,(no,t,y,s) in enumerate(R[i:i+12]): T.paste(Image.open(y).crop((0,s*141,1520,s*141+141)),(0,j*141))
    T.save(f'/tmp/kar/kalan_{i//12}.jpg',quality=82)
print(len(R),'satır',(len(R)+11)//12,'tablo:',', '.join(t for _,t,_,_ in R))
