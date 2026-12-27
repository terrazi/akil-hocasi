# Açık gri zeminli fotoğraf sayfaları (beyaz aralıklı ızgara): kenarlar bütün satır ve sütunların ortalamasından bulunur → foto/g-<ad>.webp
#   python3 foto_kes2.py <kod>=<dosya> … [2x3]   adlar gorsel/tarif/foto_sayfalar.json ('-' ile başlayan alınmaz); 2x3: 2 sütun 3 satır
import cv2,numpy as np,sys,json
sys.path.insert(0,'/home/claude/dil/betik'); from foto_yenile import sik
D='/home/claude/dil/'; AD=json.load(open(D+'gorsel/tarif/foto_sayfalar.json',encoding='utf8')); SN,ST=(2,3) if '2x3' in sys.argv else (3,3); KON=[]
def buda(q,en=16):   # kenarda kalan ak ızgara şeridi atılır (en çok 16 piksel)
    for _ in range(4):
        q=np.rot90(q); n=0
        while n<en and q[n].min(1).mean()>250.5 and q[n].min(1).std()<4: n+=1
        q=q[n+2 if n else 0:]
    return np.ascontiguousarray(q)
def aralik(d,n):
    b=np.concatenate([[0],(d>2.2).astype(int),[0]]); f=np.flatnonzero(np.diff(b)); P=[(a,z) for a,z in zip(f[::2],f[1::2]) if z-a>len(d)/n*(.6 if n>2 else .42)]; assert len(P)==n,(P,len(d)); w=np.median([z-a for a,z in P]); assert max(abs(z-a-w) for a,z in P)<=w*.06,P; return [(int(a),int(z)) for a,z in P]
for a in sys.argv[1:]:
    if '=' not in a: continue
    k,f=a.split('='); im=cv2.imread(f); k_=255-cv2.blur(im.min(2),(3,3)).astype(np.float32); Y=aralik(k_.mean(1),ST); X=aralik(k_.mean(0),SN); L=AD[k]
    if SN==ST: X=Y=[a_ if a_[1]-a_[0]>=b_[1]-b_[0] else b_ for a_,b_ in zip(X,Y)]   # kar, gök gibi ak kenarlı kare: iki yönün geniş olanı alınır (ızgara kare)
    w=[z-a for a,z in X]; assert max(w)-min(w)<=16,(k,X)
    assert len(L)==SN*ST
    for i,ad in enumerate(L):
        (y0,y1),(x0,x1)=Y[i//SN],X[i%SN]; q=sik(buda(im[y0+5:y1-5,x0+5:x1-5])); KON.append(cv2.copyMakeBorder(cv2.resize(q,(150,150),interpolation=cv2.INTER_AREA),4,4,4,4,cv2.BORDER_CONSTANT,value=(0,0,255) if ad[0]!='-' else (200,200,200)))
        if ad[0]!='-': cv2.imwrite(D+f'gorsel/kaynak/art/foto/g-{ad}.webp',q,[cv2.IMWRITE_WEBP_QUALITY,90])
    print(k,'satır',Y,'sütun',X)
KON+=[np.zeros_like(KON[0])]*(-len(KON)%15); cv2.imwrite('/tmp/kar/foto_kontrol.jpg',np.vstack([np.hstack(KON[i:i+15]) for i in range(0,len(KON),15)]))
