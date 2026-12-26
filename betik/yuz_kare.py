# Kullanıcının kare portre sayfaları (gorsel/gelen/A01…, beyaz aralıklı 3x3; izgara_kes.py ile gorsel/yeni/Axx/1…9.webp) → foto/yuz-289… (tam daire, 360 px; numaralar sabit)
import cv2,numpy as np
D='/home/claude/dil/'; B=360; n=288; YAKIN={348:.90}; S=['A01','A02','A03','A04','A05','A06','A07','A08','A09','A10']; y,x=np.mgrid[0:B*4,0:B*4]; M=((np.hypot(x-B*2+.5,y-B*2+.5)<=B*2-3)*255).astype(np.uint8); M=cv2.resize(M,(B,B),interpolation=cv2.INTER_AREA); T=[]
for s in S:
    for i in range(1,10):
        n+=1; p=cv2.imread(D+f'gorsel/yeni/{s}/{i}.webp')[...,:3]; h,w=p.shape[:2]; assert abs(w/h-1)<.03 and w>500,(s,i,w,h); m=min(h,w)-6; y_=(h-m)//2
        if n in YAKIN: m=int(m*YAKIN[n]); y_=8   # alttaki amblem kırpılır
        p=p[y_:y_+m,(w-m)//2:(w-m)//2+m]
        q=cv2.resize(p,(B,B),interpolation=cv2.INTER_AREA); cv2.imwrite(D+f'gorsel/kaynak/art/foto/yuz-{n}.webp',np.dstack([q,M]),[cv2.IMWRITE_WEBP_QUALITY,90]); T.append(q)
print('yuz-289 …',n); [cv2.imwrite(D+f'gorsel/kaynak/art/foto/g-{ad}.webp',cv2.imread(D+f'gorsel/yeni/{s_}.webp')[4:-4,4:-4],[cv2.IMWRITE_WEBP_QUALITY,90]) for ad,s_ in(('yagmurluk','A07/1'),('pijama','A07/4'),('yuzucugozlugu','A07/8'),('coha','A10/4'))]; k=[cv2.resize(t,(48,48),interpolation=cv2.INTER_AREA).astype(int) for t in T]; e=[]
for j in range(1,289): a=cv2.imread(D+f'gorsel/kaynak/art/foto/yuz-{j:02d}.webp')[...,:3]; e.append(cv2.resize(a,(48,48),interpolation=cv2.INTER_AREA).astype(int))
yy,xx=np.mgrid[0:48,0:48]; ic=np.hypot(xx-23.5,yy-23.5)<22
print('eskilere en yakın',sorted((round(float(np.abs(a-b)[ic].mean()),1),i+289,j+1) for i,a in enumerate(k) for j,b in enumerate(e))[:6]); print('kendi içinde',sorted((round(float(np.abs(k[a]-k[b])[ic].mean()),1),a+289,b+289) for a in range(len(k)) for b in range(a))[:4])
H=np.full((len(S)*130,9*130,3),255,np.uint8)
for j,t in enumerate(T): r,c=divmod(j,9); a=cv2.resize(M,(126,126),interpolation=cv2.INTER_AREA)[...,None]/255; H[r*130+2:r*130+128,c*130+2:c*130+128]=(cv2.resize(t,(126,126),interpolation=cv2.INTER_AREA)*a+255*(1-a)).astype(np.uint8)
cv2.imwrite('/tmp/kar/yuz_kare.jpg',H)
