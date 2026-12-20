import json, re, sys, ctypes, numpy as np
FR=0.025
lib=ctypes.CDLL('/home/claude/ses_isle/sync/libdp.so')
dbl=ctypes.POINTER(ctypes.c_double); ip=ctypes.POINTER(ctypes.c_int)
lib.hizala.restype=ctypes.c_double
lib.hizala.argtypes=[ctypes.c_int,dbl,dbl,dbl,dbl,ctypes.c_double,ctypes.c_double,ctypes.c_double,ctypes.c_double,ctypes.c_int,dbl,dbl,ctypes.c_double,ctypes.c_double,ctypes.c_double,ctypes.c_double,ctypes.c_double,dbl,ip]
Q=json.load(open('/home/claude/kuran_kaynak/qj/x/package/dist/quran.json',encoding='utf-8'))
AY={c['id']:[v['text'] for v in c['verses']] for c in Q}
BESMELE='بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ'
def agirlik(s):
    """Okunma süresiyle orantılı yaklaşık ağırlık: harf sayısı + med bonusları."""
    harf=len(re.findall('[\u0621-\u064A\u0671]',s))
    med=len(re.findall('[\u0653]',s))*2.0 + len(re.findall('[\u0670\u06E5\u06E6]',s))*0.7
    tenvin=len(re.findall('[\u064B\u064C\u064D]',s))*0.3
    sukun=len(re.findall('[\u06E1]',s))*-0.3
    sedde=len(re.findall('[\u0651]',s))*0.4
    return max(1.0,harf+med+tenvin+sukun+sedde)
def adaylar(db, derin_min=7.0):
    n=len(db); x=db.astype(np.float32)
    # 100 ms ortanca ile yumuşat
    k=5; pad=np.pad(x,(k//2,k//2),mode='edge'); sm=np.median(np.lib.stride_tricks.sliding_window_view(pad,k),axis=1)
    # yerel konuşma düzeyi: 20 sn'lik pencerede 85. yüzdelik (2 sn adım)
    w=int(20/FR); adim=int(2/FR); ref=np.empty(n,dtype=np.float32)
    for i in range(0,n,adim):
        a=max(0,i-w//2); b=min(n,i+w//2); ref[i:i+adim]=np.percentile(sm[a:b],85)
    # yerel minimumlar (±0.5 sn)
    r=int(0.5/FR); out=[]
    from numpy.lib.stride_tricks import sliding_window_view
    pm=np.pad(sm,(r,r),mode='edge'); mn=sliding_window_view(pm,2*r+1).min(axis=1)
    ismin=(sm<=mn+1e-6)
    idx=np.where(ismin & ((ref-sm)>=derin_min))[0]
    # ardışık eşitleri birleştir (plato merkezi)
    gr=[]; 
    for i in idx:
        if gr and i-gr[-1][-1]<=2: gr[-1].append(i)
        else: gr.append([i])
    for g in gr:
        c=int(np.mean(g)); out.append((c*FR, float((ref[c]-sm[c]))))
    return out, sm, ref
def konusma_araligi(sm,ref):
    lvl=ref-22
    act=np.where(sm>lvl)[0]
    return act[0]*FR, (act[-1]+1)*FR

from scipy.signal import find_peaks
def hece(s):
    marks=len(re.findall('[\u064E\u064F\u0650\u064B\u064C\u064D\u065E\u0657\u0656]',s))
    t=re.sub('[\u06D6-\u06ED\u0653\u0670\u06E5\u06E6\u0640\u0651\u06E1\u0652\u0654\u0655]','',s.strip())
    if re.search('[\u064E\u064F\u0650\u064B\u064C\u064D]$',t): marks-=1
    return max(1,marks)
HECE_BES=11
def cekirdekler(db, tepe=2.5, mesafe=0.10):
    k=3; x=db.astype(np.float32); pad=np.pad(x,(k//2,k//2),mode='edge'); sm=np.convolve(pad,np.ones(k)/k,mode='valid')
    pk,_=find_peaks(sm,prominence=tepe,distance=int(mesafe/FR))
    return pk*FR
def kayan_ortanca(x,p):
    x=np.asarray(x); n=len(x); o=np.empty(n)
    for i in range(n): o[i]=np.median(x[max(0,i-p):min(n,i+p+1)])
    return o
def hizala(n, besmele_var=True, T=1.0, sg=0.25, a=0.15, dref=20.0, tur=4, mu_b=4.0, sg_b=0.3, tavan=40.0, pen=7, eps=0.05, kap=0.85, phi=0.4, s0=1.5, lam=1.0):
    db=np.load(f'/home/claude/ses_isle/zarf/{n:03d}.npy')
    cand,sm,ref=adaylar(db)
    cand=[(t,min(d,tavan)) for t,d in cand]
    bas,bit=konusma_araligi(sm,ref)
    ay=AY[n]; N=len(ay)
    w=[agirlik(s) for s in ay]
    bes = besmele_var and n not in (1,9)
    cand=[(t,d) for t,d in cand if bas+0.8<t<bit-0.5]
    K=len(cand)
    t=np.array([bas]+[c[0] for c in cand]+[bit],dtype=np.float64)
    dep=np.array([0]+[c[1] for c in cand]+[0],dtype=np.float64)
    W=np.array(w); M=N+(1 if bes else 0)
    pk=cekirdekler(db)
    cn=np.searchsorted(pk,t).astype(np.float64)
    Sj=np.array([0]+([HECE_BES] if bes else [])+[hece(x) for x in ay],dtype=np.float64)
    rloc=np.full(N,(bit-bas-(mu_b if bes else 0))/W.sum())
    sga=np.full(M+1,sg,dtype=np.float64)
    for it in range(tur):
        mu=np.concatenate([[0],([mu_b] if bes else []),rloc*W]).astype(np.float64)
        if bes: sga[1]=sg_b
        post=np.zeros((M+1)*(K+2)); vit=np.zeros(M+1,dtype=np.int32)
        Z=lib.hizala(K,t.ctypes.data_as(dbl),dep.ctypes.data_as(dbl),cn.ctypes.data_as(dbl),Sj.ctypes.data_as(dbl),kap,phi,s0,lam,M,mu.ctypes.data_as(dbl),sga.ctypes.data_as(dbl),a,dref,0.30,3.2,T,post.ctypes.data_as(dbl),vit.ctypes.data_as(ip))
        if vit[M]<0: return dict(n=n,hata='yol yok',K=K,M=M)
        b=[bas]+[t[v] for v in vit[1:]]
        dur=np.diff(b); ayd=dur[1:] if bes else dur
        ratio=ayd/W
        rloc=kayan_ortanca(ratio,pen) if N>2*pen else np.full(N,float(np.median(ratio)))
    P=post.reshape(M+1,K+2)
    lo=[];hi=[];conf=[]
    for j in range(1,M):
        row=P[j,1:K+1]; idx=np.where(row>=eps)[0]
        v=vit[j]
        tj=[t[v]]+[t[1+k] for k in idx]
        lo.append(float(min(tj))); hi.append(float(max(tj))); conf.append(float(row.max()))
    # tekdüzelik
    for j in range(1,len(lo)): lo[j]=max(lo[j],lo[j-1]); 
    for j in range(len(hi)-2,-1,-1): hi[j]=min(hi[j],hi[j+1]) if False else hi[j]
    for j in range(1,len(hi)): hi[j]=max(hi[j],hi[j-1])
    cv=float(np.std(np.log(ratio)))
    return dict(n=n,M=M,N=N,K=K,bes=bool(bes),Z=float(Z),bas=bas,bit=bit,b=[float(x) for x in b],lo=lo,hi=hi,conf=conf,cv=cv,
                dep=[float(dep[v]) for v in vit[1:M]],dur=[float(x) for x in dur],ratio=[float(x) for x in ratio])
def kume_olc(s):
    """Zamana göre vurgulanacak âyet kümesi: ayet i etkin olabilir t ∈ (lo[i-1], hi[i]) ; ölçü: tek âyet olan süre oranı ve ortalama küme boyu."""
    N=s['N']; off=1 if s['bes'] else 0
    lo=[s['bas']]+s['lo']+[s['bit']]; hi=[s['bas']]+s['hi']+[s['bit']]
    # ayet i (1..N): başlangıç sınırı j0=i-1+off, bitiş j1=i+off  (lo/hi indisleri: sınır j -> dizin j)
    ts=np.arange(s['bas'],s['bit'],0.1); say=np.zeros(len(ts),dtype=int)
    for i in range(1,N+1):
        j0=i-1+off; j1=i+off
        a=lo[j0] if j0>0 else s['bas']; b=hi[j1] if j1<len(hi)-1 else s['bit']
        say+=((ts>a)&(ts<b))
    # besmele aralığı sayılmaz
    if off: pass
    return float((say==1).mean()), float(say.mean()), int(say.max())
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        for bv in (False,True):
            if n in (1,9) and bv: continue
            s=hizala(n,bv)
            if 'hata' in s: print(n,bv,s); continue
            c=np.array(s['conf']); 
            print(f"{n:3d} besmele={int(bv)} M={s['M']:3d} K={s['K']:4d} r={s['r']:.3f} logZ={s['Z']:.1f} cv={s['cv']:.2f} guven>=.9: {int((c>=.9).sum())}/{len(c)} min={c.min() if len(c) else 1:.2f} bas={s['bas']:.1f} bit={s['bit']:.1f}")
