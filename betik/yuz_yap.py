# Kullanıcının profil yüzü sayfaları (gorsel/gelen/V01…, 3x3 daire, saydam zemin) → gorsel/kaynak/art/foto/yuz-NN.webp (tam daire, 360 px)
# Daireler saydamlıktan bulunur, soldan sağa ve yukarıdan aşağı numaralanır; her sayfada tam 9 daire yoksa durur.
import cv2,numpy as np,glob,io,sys
from PIL import Image,ImageCms
D='/home/claude/dil/'; n=0; B=360; T=[]; y,x=np.mgrid[0:B*4,0:B*4]; M=((np.hypot(x-B*2+.5,y-B*2+.5)<=B*2-3)*255).astype(np.uint8); M=cv2.resize(M,(B,B),interpolation=cv2.INTER_AREA)
for f in sorted(glob.glob(D+'gorsel/gelen/V??.*')):
    i=Image.open(f); c=i.info.get('icc_profile'); i=i.convert('RGBA')
    if c: a=i.getchannel('A'); i=ImageCms.profileToProfile(i.convert('RGB'),ImageCms.ImageCmsProfile(io.BytesIO(c)),ImageCms.createProfile('sRGB')); i.putalpha(a)
    p=np.array(i); _,_,S,_=cv2.connectedComponentsWithStats((p[...,3]>128).astype(np.uint8)); K=sorted((s for s in S[1:] if s[4]>100000),key=lambda s:(round((s[1]+s[3]/2)/p.shape[0]*3-.5),s[0]))
    if len(K)!=9: sys.exit(f'{f}: {len(K)} daire')
    for x0,y0,w,h,al in K:
        n+=1; m=min(w,h); assert abs(w/h-1)<.02 and abs(al/(np.pi*w*h/4)-1)<.02,(f,n,w,h,al)
        q=cv2.resize(cv2.cvtColor(p[y0+(h-m)//2:y0+(h-m)//2+m,x0+(w-m)//2:x0+(w-m)//2+m,:3],cv2.COLOR_RGB2BGR),(B,B),interpolation=cv2.INTER_AREA)
        cv2.imwrite(D+f'gorsel/kaynak/art/foto/yuz-{n:02d}.webp',np.dstack([q,M]),[cv2.IMWRITE_WEBP_QUALITY,90]); T.append(q)
print(n,'yüz'); k=[cv2.resize(t,(48,48),interpolation=cv2.INTER_AREA).astype(int) for t in T]
print('en benzer çiftler',sorted((round(float(np.abs(k[a]-k[b]).mean()),1),a+1,b+1) for a in range(n) for b in range(a))[:8])
H=np.full((9*150,10*150,3),255,np.uint8)
for j,t in enumerate(T):
    a=cv2.resize(M,(146,146),interpolation=cv2.INTER_AREA)[...,None]/255; r,c=divmod(j,10); H[r*150+2:r*150+148,c*150+2:c*150+148]=(cv2.resize(t,(146,146),interpolation=cv2.INTER_AREA)*a+255*(1-a)).astype(np.uint8)
cv2.imwrite('/tmp/kar/yuz_kontrol.jpg',H)
