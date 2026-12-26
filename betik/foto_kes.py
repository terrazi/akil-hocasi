# Kullanıcının gerçekçi fotoğraf sayfaları (beyaz aralıklı 3x3, altında yazı olabilir): her kareyi yazısız keser → gorsel/kaynak/art/foto/g-<ad>.webp (kenarı en çok 900 px)
#   python3 foto_kes.py <kod>=<dosya> …   adlar gorsel/tarif/foto_sayfalar.json: {kod:[9 ad]}
import cv2,numpy as np,sys,json,os
D='/home/claude/dil/'; AD=json.load(open(D+'gorsel/tarif/foto_sayfalar.json',encoding='utf8')); KON=[]
def parca(d,en):   # en uzun dolu aralık
    b=np.concatenate([[0],(d>en).astype(int),[0]]); f=np.flatnonzero(np.diff(b)); return max(zip(f[::2],f[1::2]),key=lambda z:z[1]-z[0])
for a in sys.argv[1:]:
    k,f=a.split('='); im=cv2.imread(f); H,W=im.shape[:2]; dolu=(im.min(2)<243).astype(np.uint8); dolu=cv2.morphologyEx(dolu,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); B=AD[k]; L=B['ad'] if isinstance(B,dict) else B; US,AL=(B.get('ust',0),B.get('alt',0)) if isinstance(B,dict) else (0,0); n=int(len(L)**.5)
    K=[]   # önce bütün kutular; satır ve sütun ortancasıyla hizalanır (beyaz gökyüzü kenarı yanıltmasın)
    for i in range(len(L)):
        y,x=divmod(i,n); Y0,Y1,X0,X1=H*y//n,H*(y+1)//n,W*x//n,W*(x+1)//n; m=dolu[Y0:Y1,X0:X1]
        a_,b=parca(m.mean(1),.62); c,d=parca(m[a_:b].mean(0),.5); a_,b=parca(m[:,c:d].mean(1),.72); K.append((Y0+a_,Y0+b,X0+c,X0+d))
    K=np.array(K)
    for i,ad in enumerate(L):
        y,x=divmod(i,n); st,su=K[y*n:y*n+n],K[x::n]; a_,b,c,d=K[i]; h=np.median(st[:,1]-st[:,0]); w_=np.median(su[:,3]-su[:,2])
        if b-a_<h*.96: a_,b=int(np.median(st[:,0])),int(np.median(st[:,1]))
        if d-c<w_*.96: c,d=int(np.median(su[:,2])),int(np.median(su[:,3]))
        p=max(3,W//500); y0,y1,x0,x1=a_+max(p,int((b-a_)*(US[i] if isinstance(US,list) else US))),b-max(p,int((b-a_)*AL)),c+p,d-p   # yazı resmin içindeyse o şerit atılır (ust/alt)
        q=im[y0:y1,x0:x1]; o=q.shape[1]/q.shape[0]
        print(k,ad,q.shape[1],'x',q.shape[0],'' if .85<o<1.25 and q.shape[1]>W/n*.7 else '!!! BAK')
        KON.append(cv2.copyMakeBorder(cv2.resize(q,(int(150*o),150),interpolation=cv2.INTER_AREA),4,4,4,190-int(150*o)-4 if o<1.22 else 4,cv2.BORDER_CONSTANT,value=(0,0,255)))
        if ad[0]=='-': continue
        s=min(1,900/max(q.shape[:2])); q=cv2.resize(q,None,fx=s,fy=s,interpolation=cv2.INTER_AREA) if s<1 else q; cv2.imwrite(D+f'gorsel/kaynak/art/foto/g-{ad}.webp',q,[cv2.IMWRITE_WEBP_QUALITY,90])
w=max(z.shape[1] for z in KON); KON=[cv2.copyMakeBorder(z,0,0,0,w-z.shape[1],cv2.BORDER_CONSTANT,value=(0,0,255)) for z in KON]; KON+=[np.zeros_like(KON[0])]*(-len(KON)%9)
cv2.imwrite('/tmp/kar/foto_kontrol.jpg',np.vstack([np.hstack(KON[i:i+9]) for i in range(0,len(KON),9)]))
