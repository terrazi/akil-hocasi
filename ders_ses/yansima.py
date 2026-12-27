# "Shh", "Zzz" gibi yansımalar: ses modeli bunları harf adıyla ya da rastgele sözle okuyor. Okuyucunun kendi "wish / buzz" sözünden son ünsüz kesilip uzatılır, tümcenin kalanıyla birleştirilir.
import sys,re,json,os,subprocess,shutil,hashlib,numpy as np; sys.path.insert(0,'/home/claude/dil/ders_ses')
RX=re.compile(r"\b(Shh|Sh|shh|Zzz|zzz)\b[.!,… ]*")
class M19:
    def __init__(s):
        import onnxruntime as ort; K='/home/claude/dil/indir/kokoro-en-v0_19/'; s.TK={}
        for l in open(K+'tokens.txt',encoding='utf8'): a,b=l.rstrip('\n').rsplit(' ',1); s.TK[a]=int(b)
        s.m=ort.InferenceSession(K+'model.onnx'); s.ad=[i.name for i in s.m.get_inputs()]; s.V=np.fromfile(K+'voices.bin','f4').reshape(11,-1,1,256); s.ucu=len(s.m.get_outputs())
    def __call__(s,p,sid,h=.92): ids=[s.TK[c] for c in p if c in s.TK]; o=s.m.run(None,dict(zip(s.ad,[np.array([[0]+ids+[0]],'i8'),s.V[sid][len(ids)],np.array([h],'f4')]))); return o[0].squeeze()
def unsuz(x,uz):   # sözün sonundaki sürekli ünsüz: yüksek frekans oranı en yüksek 60 ms'lik dilim, çapraz geçişle uzatılır
    n=720; e=[]; 
    for i in range(0,len(x)-n,240): f=np.abs(np.fft.rfft(x[i:i+n]*np.hanning(n)))**2; fr=np.fft.rfftfreq(n,1/24000); e.append((f[fr>1800].sum()/(f.sum()+1e-9))*np.sqrt(np.mean(x[i:i+n]**2)))
    e=np.array(e); m=e.max(); w=np.where(e>.5*m)[0]; 
    # en uzun bitişik bölge
    G=np.split(w,np.where(np.diff(w)>1)[0]+1); g=max(G,key=len); s=x[g[0]*240+240:g[-1]*240+n-120]; k=min(480,len(s)//3); o=s.copy(); r=np.random.default_rng(3)
    while len(o)<uz*24000: b=int(r.integers(0,max(1,len(s)//3))); q=s[b:]; t=np.linspace(0,1,k); o=np.concatenate([o[:-k],o[-k:]*np.sqrt(1-t)+q[:k]*np.sqrt(t),q[k:]])
    o=o[:int(uz*24000)]; a=np.ones(len(o)); u=int(.07*24000); v=int(.22*24000); a[:u]=np.linspace(0,1,u); a[-v:]=np.linspace(1,0,v)**1.5; return o/abs(o).max()*a
def kur(parcalar,ara=.16):   # [(ses, düzey)] → birleştir
    o=[]
    for x,d in parcalar: o+=[x/max(1e-6,abs(x).max())*d,np.zeros(int(ara*24000))]
    return np.concatenate(o[:-1])
def bol(t):   # [(tür, yazı)]
    R=[];p=0
    for m in RX.finditer(t): 
        if t[p:m.start()].strip(): R.append(('s',t[p:m.start()].strip()))
        R.append(('S' if m[1][0] in 'Ss' else 'Z',m[1])); p=m.end()
    if t[p:].strip(): R.append(('s',t[p:].strip()))
    return R
if __name__=='__main__':   # diyalog kişileri
    import en_hakem as E; from kisi_onar import yazim19; from en_tam import isle,kirp
    Y='/home/claude/dil/ders_ses/'; md=lambda x:hashlib.md5(x.encode()).hexdigest(); m=M19(); print('çıktı sayısı',m.ucu); YN=open('/home/claude/dil/kabuk/ses/yenile.txt','a')
    for h,t,kot,ad in json.load(open(Y+'kisi_liste.json')):
        if not RX.search(t): continue
        sid=next(i for u in(t,t+'.') for i in range(11) if md('en'+u+str(i))==h); P=[]
        for tur,q in bol(t):
            if tur=='s': P.append((kirp(m(yazim19(q,[],[a for a in ad if a in q and not RX.fullmatch(a)]),sid),24000),.85))
            else: P.append((unsuz(m('wˈɪʃ.' if tur=='S' else 'bˈʌz.',sid),.75 if tur=='S' else 1.0),.4 if tur=='S' else .5))
        f=f'/tmp/ys.mp3'; isle(kur(P),24000,f); y=next(q for q in(Y+f'ses/{h}.mp3',f'/home/claude/dil/diyalog/ses/{h}.mp3') if os.path.exists(q)); shutil.copy(f,y); YN.write(f'{h} 0\n'); print(t[:70],'→',E.dinle(E.pk(),E.oku(f))[:80],flush=True)
