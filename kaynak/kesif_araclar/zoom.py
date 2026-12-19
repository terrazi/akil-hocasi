# Kullanim: zoom.py <oda> x0 y0 x1 y1 [anahtar,anahtar] -> zoom_<oda>.png (1500x1000 koordinatinda, 50px izgara, secili nesnelerin cizgisi)
import sys, json
from PIL import Image, ImageDraw, ImageFont
base='/home/claude/mekan_test/'; oda=sys.argv[1]; x0,y0,x1,y1=map(int,sys.argv[2:6]); keys=sys.argv[6].split(',') if len(sys.argv)>6 else []
W=1500; _w,_h=Image.open(base+oda+'.webp').size; H=round(W*_h/_w); S=1400/(x1-x0) if (x1-x0)>=(y1-y0) else 930/(y1-y0)
S=min(S,3.0)
im=Image.open(base+oda+'.webp').convert('RGB').resize((W,H),Image.LANCZOS)
c=im.crop((x0,y0,x1,y1)); c=c.resize((int((x1-x0)*S),int((y1-y0)*S)),Image.LANCZOS).convert('RGBA')
d=ImageDraw.Draw(c,'RGBA'); f=ImageFont.load_default(size=16)
for gx in range((x0//50+1)*50,x1,50):
    X=(gx-x0)*S; d.line([(X,0),(X,c.size[1])],fill=(255,0,255,140),width=1); d.text((X+2,2),str(gx),fill=(255,255,0,255),font=f)
for gy in range((y0//50+1)*50,y1,50):
    Y=(gy-y0)*S; d.line([(0,Y),(c.size[0],Y)],fill=(0,200,255,140),width=1); d.text((2,Y+2),str(gy),fill=(0,255,255,255),font=f)
hat=json.load(open(base+oda+'_hat.json'))
cols=[(255,60,60),(60,255,60),(255,255,0),(255,128,0),(0,255,255)]
for i,k in enumerate(keys):
    o=hat.get(k)
    if not o: print('yok',k); continue
    pls=o['p'] if isinstance(o['p'][0][0],list) else [o['p']]
    for p in pls:
        pts=[((x*W/100-x0)*S,(y*H/100-y0)*S) for x,y in p]; d.line(pts+[pts[0]],fill=cols[i%5]+(255,),width=2)
c.convert('RGB').save(base+'zoom_'+oda+'.png')
