# Kullanım: izg.py <oda> -> izgara_<oda>.png (webp'den, üstüne mevcut alanlar hafifçe çizilir)
import sys, json
from PIL import Image, ImageDraw, ImageFont
base='/home/claude/mekan_test/'; oda=sys.argv[1]; W=1500
_w,_h=Image.open(base+oda+'.webp').size; H=round(W*_h/_w)   # gercek en-boy orani (3:2 -> 1000, 16:9 -> 844)
f=ImageFont.load_default(size=18)
g=Image.open(base+oda+'.webp').convert('RGB').resize((W,H), Image.LANCZOS).convert('RGBA'); d=ImageDraw.Draw(g,'RGBA')
try: hat=json.load(open(base+oda+'_hat.json'))
except Exception: hat={}
for w,o in hat.items():
    pls=o['p'] if isinstance(o['p'][0][0],list) else [o['p']]
    for p in pls:
        pts=[(x*W/100,y*H/100) for x,y in p]; d.line(pts+[pts[0]],fill=(255,255,255,170),width=2)
for x in range(0,W+1,100):
    d.line([(x,0),(x,H)],fill=(255,0,255,90 if x%500 else 180),width=1 if x%500 else 2)
    for y in (6,H//2,H-24): d.text((x+3,y),str(x),fill=(255,255,0,255),font=f,stroke_width=2,stroke_fill=(0,0,0,255))
for y in range(0,H+1,100):
    d.line([(0,y),(W,y)],fill=(0,200,255,90 if y%500 else 180),width=1 if y%500 else 2)
    for x in (4,W//2,W-50): d.text((x,y+2),str(y),fill=(0,255,255,255),font=f,stroke_width=2,stroke_fill=(0,0,0,255))
g.convert('RGB').save(base+'izgara_'+oda+'.png')
