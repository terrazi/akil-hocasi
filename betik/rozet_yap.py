# Kullanıcının rozet sayfaları (R02 düzey, R03 başarı; izgara_kes.py çıktısı) → gorsel/kaynak/art/rozet/<ad>.webp (tam daire, 360 px, kenarı yumuşak)
import cv2,numpy as np,os
D='/home/claude/dil/'; C=D+'gorsel/kaynak/art/rozet/'; os.makedirs(C,exist_ok=True); B=360
AD={'R02':['duzey-'+z for z in('a1','a2','b1','b2','c1','c2')],'R03':['ilkders','yedigun','yuzsozcuk','alfabe','kusursuz','kulak','soz','kitap','oyun']}
y,x=np.mgrid[0:B*4,0:B*4]; M=((np.hypot(x-B*2+.5,y-B*2+.5)<=B*2-6)*255).astype(np.uint8); M=cv2.resize(M,(B,B),interpolation=cv2.INTER_AREA)
for s,L in AD.items():
    for i,ad in enumerate(L,1):
        p=cv2.imread(D+f'gorsel/yeni/{s}/{i}.webp',cv2.IMREAD_UNCHANGED); a=(p[...,3]>200); ys=np.flatnonzero(a.any(1)); xs=np.flatnonzero(a.any(0)); p=p[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1,:3]; h,w=p.shape[:2]; print(ad,w,h); assert abs(w/h-1)<.03
        cv2.imwrite(C+ad+'.webp',np.dstack([cv2.resize(p,(B,B),interpolation=cv2.INTER_AREA),M]),[cv2.IMWRITE_WEBP_QUALITY,92])
