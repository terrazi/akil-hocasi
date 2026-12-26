# Program simgesi: kullanıcının altı seçeneğinden biri (gorsel/yeni/R01/1…6.webp). python3 kabuk/simge.py [no]   (seçim: 2, açık kitap ve ses dalgaları)
# Android (eski kare simge + uyarlanan simgenin zemini ve şekli), Windows ve iPhone boyları.
import cv2,numpy as np,os,sys
from PIL import Image
D='/home/claude/dil/'; K=D+'kabuk/'; NO=int(sys.argv[1]) if len(sys.argv)>1 else 2; p=cv2.imread(D+f'gorsel/yeni/R01/{NO}.webp',cv2.IMREAD_UNCHANGED); a=p[...,3]>200; ys=np.flatnonzero(a.mean(1)>.3); xs=np.flatnonzero(a.mean(0)>.3); p=p[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; H,W=p.shape[:2]; N=1024
# zemin geçişi: beyaz olmayan piksellere oturtulan ikinci dereceden yüzey; köşeler de böyle dolar
b=p[...,:3].astype(np.float32)[...,::-1]; y,x=np.mgrid[0:H,0:W]; X=lambda u,v:np.stack([np.ones_like(u),u,v,u*u,u*v,v*v],-1); ic=cv2.erode(a[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1].astype(np.uint8),np.ones((9,9)))>0; mavi=ic&(cv2.dilate((b[...,0]>90).astype(np.uint8),np.ones((9,9)))==0)
A=X(x/W,y/H).astype(np.float32); kat=np.linalg.lstsq(A[mavi],b[mavi],rcond=None)[0]; z=A@kat; print('seçenek',NO,W,H,'zemin sapması',round(float(np.abs(z[mavi]-b[mavi]).mean()),2)); f=255-z; al=np.clip(((b-z)*f).sum(-1)/(f*f).sum(-1),0,1); al[~ic]=0
al=cv2.resize(al,(N*2,N*2),interpolation=cv2.INTER_CUBIC); al=cv2.GaussianBlur(al,(0,0),2.2); al=np.clip((al-.5)*3.2+.5,0,1); al=cv2.resize(al,(N,N),interpolation=cv2.INTER_AREA)
v,u=np.mgrid[0:N,0:N]; Z=np.clip(X(u/N,v/N).astype(np.float32)@kat,0,255); sekil=Image.fromarray(np.dstack([np.full((N,N,3),255,np.uint8),(al*255).round().astype(np.uint8)]),'RGBA'); zemin=Image.fromarray(Z.round().astype(np.uint8)).convert('RGBA'); tam=zemin.copy(); tam.alpha_composite(sekil)
S=4; m=np.zeros((N*S//2,)*2,np.uint8); r=int(N*S//2*.225); q=N*S//2-1; cv2.rectangle(m,(r,0),(q-r,q),255,-1); cv2.rectangle(m,(0,r),(q,q-r),255,-1); [cv2.circle(m,c,r,255,-1) for c in((r,r),(q-r,r),(r,q-r),(q-r,q-r))]; yuv=tam.copy(); yuv.putalpha(Image.fromarray(cv2.resize(m,(N,N),interpolation=cv2.INTER_AREA)))
R=K+'android/res/'
for ad,k in(('mdpi',1),('hdpi',1.5),('xhdpi',2),('xxhdpi',3),('xxxhdpi',4)):
    os.makedirs(R+'mipmap-'+ad,exist_ok=True); n=int(48*k); e=round(n*.92); i=Image.new('RGBA',(n,n),(0,0,0,0)); i.alpha_composite(yuv.resize((e,e),Image.LANCZOS),((n-e)//2,(n-e)//2)); i.save(R+f'mipmap-{ad}/ic_launcher.png')
    n=int(108*k); e=round(n*72/108); i=Image.new('RGBA',(n,n),(0,0,0,0)); i.alpha_composite(sekil.resize((e,e),Image.LANCZOS),((n-e)//2,(n-e)//2)); i.save(R+f'mipmap-{ad}/ic_on.png'); zemin.convert('RGB').resize((n,n),Image.LANCZOS).save(R+f'mipmap-{ad}/ic_zemin.png')
yuv.resize((256,256),Image.LANCZOS).save(K+'windows/simge.ico',sizes=[(s,s) for s in(16,24,32,48,64,128,256)]); tam.convert('RGB').save(K+'ios/simge.png')
c=Image.new('RGB',(1500,540),(246,243,236)); c.paste(tam.convert('RGB').resize((512,512)),(10,14)); c.paste(yuv.resize((256,256),Image.LANCZOS),(540,14),yuv.resize((256,256),Image.LANCZOS)); o=0
for ad in('mdpi','xhdpi','xxxhdpi'): i=Image.open(R+f'mipmap-{ad}/ic_launcher.png'); c.paste(i,(540+o,290),i); o+=i.width+14
n=432; i=Image.open(R+'mipmap-xxxhdpi/ic_zemin.png').convert('RGBA'); i.alpha_composite(Image.open(R+'mipmap-xxxhdpi/ic_on.png')); m=np.zeros((n*4,n*4),np.uint8); cv2.circle(m,(n*2,n*2),n*4//3,255,-1); i.putalpha(Image.fromarray(cv2.resize(m,(n,n),interpolation=cv2.INTER_AREA))); c.paste(i,(900,40),i); c.save('/tmp/kar/simge.png')
