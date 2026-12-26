# Kullanıcının profil yüzü sayfaları (gorsel/gelen/V01…, 3x3 daire, saydam zemin) → gorsel/kaynak/art/foto/yuz-NN.webp (tam daire, 360 px)
# Daireler saydamlıktan bulunur, soldan sağa ve yukarıdan aşağı numaralanır; her sayfada tam 9 daire yoksa durur.
import cv2,numpy as np,glob,io,sys
from PIL import Image,ImageCms
D='/home/claude/dil/'; n=0; B=360; T=[]; y,x=np.mgrid[0:B*4,0:B*4]; M=((np.hypot(x-B*2+.5,y-B*2+.5)<=B*2-3)*255).astype(np.uint8); M=cv2.resize(M,(B,B),interpolation=cv2.INTER_AREA)
def BEYAZ(p):   # beyaz zeminli sayfa: dairenin üst yarısındaki renkli zeminin kenarına daire oturtulur (beyaz önlük alt kenarda zemine karışır); 9 dairenin ölçüsü ve sırası ortaktır
    h,w=p.shape[:2]; m=(p.min(2)<236).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); C=[]
    for r in range(3):
        for c in range(3):
            q=m[r*h//3:(r+1)*h//3,c*w//3:(c+1)*w//3]; _,E,S,_=cv2.connectedComponentsWithStats(q); q=E==1+S[1:,4].argmax(); y0=np.flatnonzero(q.any(1))[0]; P=[]
            for y in range(y0+8,y0+h//8): x=np.flatnonzero(q[y]); P+=[(x[0],y),(x[-1]+1,y)]
            P=np.array(P,float)
            for _ in range(6):
                A=np.c_[2*P,np.ones(len(P))]; t=np.linalg.lstsq(A,(P**2).sum(1),rcond=None)[0]; R=np.sqrt(t[2]+t[0]**2+t[1]**2); e=np.abs(np.hypot(P[:,0]-t[0],P[:,1]-t[1])-R); P=P[e<=max(1.5,np.percentile(e,90))]
            C.append((t[0]+c*w//3,t[1]+r*h//3,R,e.mean()))
    C=np.array(C); R=np.median(C[:,2]); X=[np.median(C[c::3,0]) for c in range(3)]; Y=[np.median(C[r*3:r*3+3,1]) for r in range(3)]; d=max(np.abs(C[:,2]-R).max(),*(abs(C[r*3+c,0]-X[c]) for r in range(3) for c in range(3)),*(abs(C[r*3+c,1]-Y[r]) for r in range(3) for c in range(3)))
    print('beyaz sayfa: yarıçap',round(R,1),'en büyük sapma',round(d,1),'piksel'); assert d<6; g=int(round(2*R))-2
    return [(int(round(X[c]-g/2)),int(round(Y[r]-g/2)),g,g,np.pi*g*g/4) for r in range(3) for c in range(3)]
for f in sorted(glob.glob(D+'gorsel/gelen/V??.*')):
    i=Image.open(f); c=i.info.get('icc_profile'); i=i.convert('RGBA')
    if c: a=i.getchannel('A'); i=ImageCms.profileToProfile(i.convert('RGB'),ImageCms.ImageCmsProfile(io.BytesIO(c)),ImageCms.createProfile('sRGB')); i.putalpha(a)
    p=np.array(i)
    if p[...,3].min()<128: _,_,S,_=cv2.connectedComponentsWithStats((p[...,3]>128).astype(np.uint8)); K=sorted((s for s in S[1:] if s[4]>100000),key=lambda s:(round((s[1]+s[3]/2)/p.shape[0]*3-.5),s[0]))
    else: K=BEYAZ(p[...,:3])
    if len(K)!=9: sys.exit(f'{f}: {len(K)} daire')
    for x0,y0,w,h,al in K:
        n+=1; m=min(w,h); assert abs(w/h-1)<.02 and abs(al/(np.pi*w*h/4)-1)<.02,(f,n,w,h,al)
        q=cv2.resize(cv2.cvtColor(p[y0+(h-m)//2:y0+(h-m)//2+m,x0+(w-m)//2:x0+(w-m)//2+m,:3],cv2.COLOR_RGB2BGR),(B,B),interpolation=cv2.INTER_AREA if m>=B else cv2.INTER_CUBIC)
        cv2.imwrite(D+f'gorsel/kaynak/art/foto/yuz-{n:02d}.webp',np.dstack([q,M]),[cv2.IMWRITE_WEBP_QUALITY,90]); T.append(q)
print(n,'yüz'); k=[cv2.resize(t,(48,48),interpolation=cv2.INTER_AREA).astype(int) for t in T]
print('en benzer çiftler',sorted((round(float(np.abs(k[a]-k[b]).mean()),1),a+1,b+1) for a in range(n) for b in range(a))[:8])
H=np.full((-(-n//18)*100,18*100,3),255,np.uint8)
for j,t in enumerate(T):
    a=cv2.resize(M,(96,96),interpolation=cv2.INTER_AREA)[...,None]/255; r,c=divmod(j,18); H[r*100+2:r*100+98,c*100+2:c*100+98]=(cv2.resize(t,(96,96),interpolation=cv2.INTER_AREA)*a+255*(1-a)).astype(np.uint8)
cv2.imwrite('/tmp/kar/yuz_kontrol.jpg',H)
