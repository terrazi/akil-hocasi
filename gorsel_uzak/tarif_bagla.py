#!/usr/bin/env python3
"""gorsel/tarif2/bag.txt → sozluk/resim_bag.txt içindeki "TARİF BAŞ/SON" bölümü (dosyanın en sonunda: önceki bağları ezer). Resmi ya da sözcüğü olmayan satırı bildirir."""
import json,os
D='/home/claude/dil/'; V={}
for l in('en','ka'):
    for m in json.load(open(D+f'program/veri/sozluk4_{l}.json'))['M']: V[l+':'+m[0]]=(m[1],m[3])
Y=[]; yok=[]; yeni=deg=0
for l in open(D+'gorsel/tarif2/bag.txt',encoding='utf8'):
    if '=' not in l or l[0]=='#': continue
    ad,s=l.strip().split('=',1); assert os.path.exists(D+f'gorsel/kaynak/art/foto/g-t-{ad}.webp'),ad
    for w in s.split(','):
        w=w.strip()
        if w not in V: yok.append(w); continue
        yeni+=not V[w][1]; deg+=bool(V[w][1]); Y.append(f'{w}=foto/g-t-{ad}')
p=D+'sozluk/resim_bag.txt'; s=open(p,encoding='utf8').read(); b,e='# TARİF BAŞ (gorsel/tarif2/bag.txt; elle değiştirme)','# TARİF SON'
if b in s: s=s[:s.index(b)].rstrip()+'\n'+s[s.index(e)+len(e):].lstrip('\n')
open(p,'w',encoding='utf8').write(s.rstrip()+'\n\n'+b+'\n'+'\n'.join(Y)+'\n'+e+'\n'); print('bağ',len(Y),'resimsizdi',yeni,'değişen',deg,'| sözlükte yok:',', '.join(yok))
