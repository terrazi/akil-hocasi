# Kokoro'yu kendi eğitildiği ses yazımıyla (misaki) doğrudan çalıştırır. sherpa-onnx metni espeak yazımıyla veriyordu (eɪ, ː, ɚ …): kısa sözlerde bozulmanın ve "water → wuta"nın kaynağı.
import numpy as np,onnxruntime as ort,os
KM='/home/claude/dil/indir/kokoro-multi-lang-v1_0/'; SID=dict(heart=3,bella=2,michael=16,emma=21); TK={}
for l in open(KM+'tokens.txt',encoding='utf8'): a,b=l.rstrip('\n').rsplit(' ',1); TK[a]=int(b)
V=np.memmap(KM+'voices.bin','f4','r').reshape(-1,510,1,256); _M=None
def model():
    global _M
    if _M is None: o=ort.SessionOptions(); o.intra_op_num_threads=int(os.environ.get('KOK_T','1')); _M=ort.InferenceSession(KM+'model.onnx',o,providers=['CPUExecutionProvider'])
    return _M
def soyle(ph,ses,hiz=1.0,tarz=None):   # ph: misaki ses yazımı; en çok 508 simge
    ids=[TK[c] for c in ph if c in TK][:508]; t=np.array([[0]+ids+[0]],'i8'); return model().run(None,{'tokens':t,'style':np.array(V[SID[ses]][min(509,tarz if tarz is not None else len(ids))]),'speed':np.array([hiz],'f4')})[0].squeeze(),24000
KAL=[('sˈA ɪt nˈW: ','. ˈAt.'),('ɹˈid ɪt. ','. ˈAt.'),('ɹˈid ɪt; ','; ˈAt.'),('sˈA ɪt nˈW, ',', plˈiz.'),('sˈA ɪt nˈW: ','. plˈiz.'),('nˈW… ','… ˈAt.')]
def dip(x,a,b,yon):   # [a,b) içinde en sessiz yer (10 ms pencere); eşitlikte söze yakın olan
    n=240; a,b=int(max(0,a)),int(min(len(x)-n,b)); 
    if b-a<n: return int((a+b)//2)
    y=np.diff(x[a:b+n],prepend=x[a])+.1*x[a:b+n]; e=np.array([np.sqrt(np.mean(y[i:i+n]**2)) for i in range(0,b-a,n//2)]); m=e.min()*1.5+1e-5; w=np.where(e<=m)[0]; return a+int((w[0] if yon>0 else w[-1])*(n//2))+n//2
def ortada(ph,ses,hiz=.9,k=0):   # söz kalıbın ortasında söyletilir; simge süreleri + duraktaki en sessiz yer → tam sınırından kesilir
    a,b=KAL[k]; f=lambda s:[TK[c] for c in s if c in TK]; A,P,B=f(a),f(ph),f(b); ids=A+P+B
    x,d=model().run(None,{'tokens':np.array([[0]+ids+[0]],'i8'),'style':np.array(V[SID[ses]][len(ids)]),'speed':np.array([hiz],'f4')}); x=x.squeeze(); s=np.concatenate([[0],np.cumsum(d.reshape(-1))])*600
    i=1+len(A); j=i+len(P); a0=int(max(0,s[i]-min((s[i]-s[i-2])*.5,1500)));   # baş: süreden (s, ş gibi zayıf başlangıçlar sessizlik sanılmasın); son: en sessiz yer
    b0=dip(x,s[j]-300,s[j+2]+300,1)
    y=x[a0:b0].copy()
    if len(y)<1200: return None
    n=120; y[:n]*=np.linspace(0,1,n); y[-n*2:]*=np.linspace(1,0,n*2); return y,24000
