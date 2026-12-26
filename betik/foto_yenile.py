# Word'deki Y sayfaları (eski, kenarı pürüzlü resimlerin yenileri) ve açık zeminli fotoğraflarda konuyu öne alma.
#   python3 foto_yenile.py            → KOD listesindeki eski foto kodlarını yeniler (eskisi gorsel/kaynak/eski_foto/)   ·   sik(q): açık gri zeminde konunun çevresini kare kırpar
import cv2,numpy as np,json,os,shutil,sys
D='/home/claude/dil/'; F=D+'gorsel/kaynak/art/foto/'
def sik(q,pay=.09):
    h,w=q.shape[:2]; k=np.concatenate([q[:6].reshape(-1,3),q[-6:].reshape(-1,3),q[:,:6].reshape(-1,3),q[:,-6:].reshape(-1,3)]).astype(int)
    if k.min(1).mean()<222: return q
    p=q.astype(np.int16); doy=np.ptp(p,axis=2); m=((p.min(2)<188)|(doy>26)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); ys=np.flatnonzero(m.sum(1)>w*.006); xs=np.flatnonzero(m.sum(0)>h*.006)
    if len(ys)<20 or len(xs)<20: return q
    y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1; s=int(min(h,w,max(y1-y0,x1-x0)*(1+2*pay))); cy,cx=(y0+y1)//2,(x0+x1)//2; a=int(np.clip(cy-s//2,0,h-s)); b=int(np.clip(cx-s//2,0,w-s)); return q[a:a+s,b:b+s]
if __name__=='__main__':
    KOD='1f31e 2600 2601 1f324 1f327 1f328 1f329 26c8 1f32c 2744 26c4 1f308 1f315 2604 1fa90 1f34e 1f34f 1f350 1f351 1f353 1f347 1f349 1f34a 1f34b 1f34c 1f34d 1f330 1fad2 1f345 1f346 1f33d 1f955 1f952 1f954 1f336 1fad1 1f9c5 1f9c4 1f966 1f96c 1fadb 1fad8 1f383 1f33e 1f33f'.split(); T=[]
    src=open(D+'betik/foto_kes2.py',encoding='utf8').read(); exec(src[src.index('def aralik'):src.index('for a in sys.argv')]); H={s['k']:[w[0] for w in s['w']] for b in json.load(open(D+'gorsel/tarif/hepsi.json',encoding='utf8')) if b['kod']=='Y' for s in b['s']}; n=0
    for k in[x for x in H if os.path.exists(D+f'gorsel/gelen/{x}.jpg')]:
        im=cv2.imread(D+f'gorsel/gelen/{k}.jpg'); g=255-cv2.blur(im.min(2),(3,3)).astype(np.float32); Y=aralik(g.mean(1),3); X=aralik(g.mean(0),3)
        for i,a in enumerate(H[k]):
            if a not in KOD: continue
            if os.path.exists(F+a+'.webp') and not os.path.exists(D+f'gorsel/kaynak/eski_foto/{a}.webp'): shutil.copy2(F+a+'.webp',D+f'gorsel/kaynak/eski_foto/{a}.webp')
            (y0,y1),(x0,x1)=Y[i//3],X[i%3]; q=sik(im[y0+5:y1-5,x0+5:x1-5]); cv2.imwrite(F+a+'.webp',q,[cv2.IMWRITE_WEBP_QUALITY,90]); n+=1; T.append(cv2.resize(q,(150,150),interpolation=cv2.INTER_AREA))
    print('yenilenen',n,'/',len(KOD)); T+=[np.zeros_like(T[0])]*(-len(T)%15); cv2.imwrite('/tmp/kar/yeni_foto.jpg',np.vstack([np.hstack(T[i:i+15]) for i in range(0,len(T),15)]))
