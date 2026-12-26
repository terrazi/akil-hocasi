#!/usr/bin/env python3
"""Gemini'den gelen ızgara sayfalarını tek tek görsellere ayırır.
   python3 betik/izgara_kes.py <klasör ya da dosyalar…>   → gorsel/yeni/<kod>/<sıra>.webp + gorsel/yeni/<kod>_kontrol.jpg + rapor
Sayfa kodu dosya adından (N01.png), ızgara ve sözcükler gorsel/tarif/hepsi.json'dan gelir. Kaynak dosyaya dokunulmaz."""
import sys,os,re,json,glob
import numpy as np, cv2
D='/home/claude/dil/'; CIK=D+'gorsel/yeni/'
SAY={s['k']:(b['kod'],s) for f in('hepsi','ek_sayfalar') for b in json.load(open(D+f'gorsel/tarif/{f}.json',encoding='utf8')) for s in b['s']}
PANEL=('A','D','GB','GK','GO','IB','IK','IO')
def zemin(im):
    """Saydamlık yoksa kenardan zemin rengini bulup maskeyi çıkarır. Döner: alfa, tür"""
    H,W=im.shape[:2]
    if im.shape[2]==4 and (im[...,3]<16).mean()>.08: return im[...,3].copy(),'saydam'
    b=im[...,:3]; k=max(2,min(H,W)//200)
    kenar=np.concatenate([b[:k].reshape(-1,3),b[-k:].reshape(-1,3),b[:,:k].reshape(-1,3),b[:,-k:].reshape(-1,3)]).astype(np.int16)
    r=np.median(kenar,0); sap=np.abs(kenar-r).max(1)
    if (sap>14).mean()>.12:
        # çizilmiş dama deseni: iki gri ton; ikisine de yakın ve kenara bağlı alan zemindir
        g=kenar[np.ptp(kenar,1)<12].mean(1) if len(kenar) else kenar
        if len(g)<len(kenar)*.9: return None,'düz değil'
        o=(g.min()+g.max())/2; t1,t2=np.median(g[g<=o]),np.median(g[g>o]); 
        if (np.minimum(np.abs(g-t1),np.abs(g-t2))>12).mean()>.15: return None,'düz değil'
        p=b.astype(np.int16); m=p.mean(2); gri=np.ptp(p,axis=2)<12; aday=(gri&(m>=min(t1,t2)-9)&(m<=max(t1,t2)+9)).astype(np.uint8)
        n,L=cv2.connectedComponents(aday,connectivity=4); dis=np.unique(np.concatenate([L[0],L[-1],L[:,0],L[:,-1]])); arka=np.isin(L,dis[dis>0])&(aday>0)
        a=np.where(arka,0,255).astype(np.uint8); a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3),np.uint8)),(3,3),0)
        return a,'çizilmiş dama deseni (ayıklandı, gözle bak)'
    f=np.abs(b.astype(np.int16)-r.astype(np.int16)).max(2).astype(np.uint8)
    aday=(f<=16).astype(np.uint8); n,L=cv2.connectedComponents(aday,connectivity=4)
    dis=np.unique(np.concatenate([L[0],L[-1],L[:,0],L[:,-1]])); dis=dis[dis>0]
    arka=np.isin(L,dis)&(aday>0)      # yalnız kenara bağlı zemin; nesnenin içindeki aynı renk korunur
    a=np.where(arka,0,255).astype(np.uint8); a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3),np.uint8)),(3,3),0)
    return a,'düz renk #%02x%02x%02x'%(int(r[2]),int(r[1]),int(r[0]))
def cizgiler(dolu,n):
    """n hücre için, beklenen sınırın çevresindeki en boş şeridin ortası"""
    U=len(dolu); S=[0]
    for i in range(1,n):
        m=U*i/n; w=U/n*.24; a,b=int(m-w),int(m+w); d=dolu[a:b]; q=d.min(); y=np.flatnonzero(d<=q+1e-6)
        p=np.split(y,np.flatnonzero(np.diff(y)>1)+1); p=max(p,key=lambda z:(len(z),-abs(z.mean()+a-m))); S.append(int(a+p.mean()))
    return S+[U]
def nesne_sayfa(im,st,sn):
    a,t=zemin(im)
    if a is None: return None,t,[]
    d=(a>24).astype(np.float32); Y=cizgiler(d.mean(1),st); R=[]
    for i in range(st):
        X=cizgiler(d[Y[i]:Y[i+1]].mean(0),sn)
        for j in range(sn): R.append((X[j],Y[i],X[j+1],Y[i+1]))
    return a,t,R
def panel_sayfa(im,st,sn):
    """beyaz boşlukla ayrılmış paneller"""
    b=im[...,:3]; bos=(b.min(2)>=247).astype(np.float32)
    if im.shape[2]==4: bos=np.maximum(bos,(im[...,3]<16).astype(np.float32))
    dolu=1-bos; Y=cizgiler(dolu.mean(1),st); R=[]
    for i in range(st):
        X=cizgiler(dolu[Y[i]:Y[i+1]].mean(0),sn)
        for j in range(sn):
            x0,y0,x1,y1=X[j],Y[i],X[j+1],Y[i+1]; h=dolu[y0:y1,x0:x1]
            ys=np.flatnonzero(h.mean(1)>.5); xs=np.flatnonzero(h.mean(0)>.5)
            R.append(None if len(ys)<20 or len(xs)<20 else (x0+xs[0]+2,y0+ys[0]+2,x0+xs[-1]-1,y0+ys[-1]-1))
    return R
def kes(yol):
    kod=re.match(r'[A-Z]+\d\d',os.path.basename(yol).upper())
    if not kod or kod[0] not in SAY: return print('?',os.path.basename(yol),'sayfa kodu tanınmadı')
    kod=kod[0]; bol,s=SAY[kod]; st,sn={'3x3':(3,3),'3x2':(2,3),'2x3':(3,2)}[s['iz']]; W=s['w']
    im=cv2.imread(yol,cv2.IMREAD_UNCHANGED)
    if im is None: return print('!',kod,'dosya açılamadı')
    if im.dtype!=np.uint8: im=(im/257).astype(np.uint8)
    if im.ndim==2: im=cv2.cvtColor(im,cv2.COLOR_GRAY2BGR)
    H,En=im.shape[:2]; so=[]; os.makedirs(CIK+kod,exist_ok=True); P=[]
    if max(H,En)<1900: so.append(f'küçük boyut {En}×{H}')
    if bol in PANEL:
        R=panel_sayfa(im,st,sn); tur='panel'; a=None
    else:
        a,tur,R=nesne_sayfa(im,st,sn)
        if a is None: return print('✗',kod,s['b'],'| zemin saydam değil ('+tur+'), yeniden istenmeli')
    for i,(ad,tarif) in enumerate(W):
        r=R[i]
        if r is None: so.append(f'{i+1} boş: {tarif}'); continue
        x0,y0,x1,y1=r
        if a is None: q=im[y0:y1,x0:x1,:3]; oran=(x1-x0)/(y1-y0)
        else:
            m=a[y0:y1,x0:x1]; ys,xs=np.where(m>24)
            if len(ys)<(y1-y0)*(x1-x0)*.004: so.append(f'{i+1} boş: {tarif}'); continue
            k=(m[0]>60).sum(),(m[-1]>60).sum(),(m[:,0]>60).sum(),(m[:,-1]>60).sum()
            if max(k)>6: so.append(f'{i+1} komşusuna ya da kenara değiyor: {tarif}')
            t0,t1,l0,l1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; q=np.dstack([im[y0+t0:y0+t1,x0+l0:x0+l1,:3],m[t0:t1,l0:l1]])
        cv2.imwrite(CIK+f'{kod}/{i+1}.webp',q,[cv2.IMWRITE_WEBP_QUALITY,92]); P.append((i,q))
    if 'dama' in tur: so.append('açık gri ve beyaz yerler yenmiş olabilir')
    if a is not None:                      # beklenmeyen fazla görsel (8'li sayfanın 9. hücresi, vb.)
        for i in range(len(W),len(R)):
            x0,y0,x1,y1=R[i]
            if (a[y0:y1,x0:x1]>24).mean()>.01: so.append(f'{i+1}. hücrede fazladan görsel')
    S=300; K=np.full((st*S,sn*S,3),(238,226,214),np.uint8)
    for i,q in P:
        o=min((S-20)/q.shape[1],(S-20)/q.shape[0]); q=cv2.resize(q,(max(1,int(q.shape[1]*o)),max(1,int(q.shape[0]*o))),interpolation=cv2.INTER_AREA); y=i//sn*S+(S-q.shape[0])//2; x=i%sn*S+(S-q.shape[1])//2; h=K[y:y+q.shape[0],x:x+q.shape[1]]
        if q.shape[2]==4: f=q[...,3:]/255.; h[:]=(q[...,:3]*f+h*(1-f)).astype(np.uint8)
        else: h[:]=q
        cv2.putText(K,str(i+1),(i%sn*S+6,i//sn*S+22),0,.7,(40,40,200),2)
    cv2.imwrite(CIK+f'{kod}_kontrol.jpg',K,[cv2.IMWRITE_JPEG_QUALITY,88])
    print('✓' if not so else '△',kod,s['b'],f'| {En}×{H} | {tur} | {len(P)}/{len(W)}',*(['| '+'; '.join(so)] if so else [])); return kod
if __name__=='__main__':
    F=[f for a in sys.argv[1:] for f in (sorted(glob.glob(a+'/**/*.*',recursive=True)) if os.path.isdir(a) else [a]) if f.lower().endswith(('.png','.webp','.jpg','.jpeg'))]
    G=[kes(f) for f in F]; SAY={k:v for k,v in SAY.items() if v[0]!='X'}; eksik=[k for k in SAY if not os.path.isdir(CIK+k)]; print(len([g for g in G if g]),'sayfa işlendi;',len(SAY)-len(eksik),'/',len(SAY),'sayfa hazır')
