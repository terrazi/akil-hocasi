# Kullanıcının üç balonlu görselinden (foto/1f388) mavi ve sarı balonu ayırır → foto/balon-mavi, foto/balon-sari
from PIL import Image
import numpy as np
from scipy import ndimage as N
K='/home/claude/dil/gorsel/kaynak/art/foto/'; i=Image.open(K+'1f388.webp').convert('RGBA'); a=np.array(i).astype(int); al=a[...,3]; hsv=np.array(i.convert('RGB').convert('HSV')).astype(int); H=hsv[...,0]*360/255; S=hsv[...,1]
for ad,m,kes in(('mavi',(H>185)&(H<250)&(S>60)&(al>100),295),('sari',(H>38)&(H<75)&(S>60)&(al>100),292)):
    m[kes:,:]=False; m=N.binary_closing(m,iterations=3); l,n=N.label(m); k=np.argmax(N.sum(m,l,range(1,n+1)))+1; m=N.binary_erosion(N.binary_opening(N.binary_fill_holes(l==k),iterations=1),iterations=1)
    o=a.copy(); o[...,3]=(al*np.clip(N.gaussian_filter(m.astype(float),.8)*1.3-.15,0,1)).astype(int); y,x=np.where(m); Image.fromarray(o.astype('uint8'),'RGBA').crop((max(0,x.min()-1),y.min()-1,x.max()+2,y.max()+2)).save(K+f'balon-{ad}.webp',quality=90)
