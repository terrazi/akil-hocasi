# Kalan kuşkulu sözcükler için ikinci onarım: Kokoro'nun kısa sözde zayıf kalan ses tarzı yerine aynı okuyucunun UZUN söz tarzı kullanılır (voices.bin içinde tarz = simge sayısına göre); adaylar en_hakem ile yargılanır.
# python3 en_onar2.py <ses> <liste.json> <0|1> [dakika] → kusku2[_ad]/<md5>.mp3 + onar_<p>.json {sözcük:[eski fark, eski duyulan, yeni fark, yeni duyulan, tarif]}
import sys,os,json,time,shutil
AD,LS,PC=sys.argv[1],sys.argv[2],int(sys.argv[3]); DK=float(sys.argv[4]) if len(sys.argv)>4 else 999; Y='/home/claude/dil/ders_ses/'; I='/home/claude/dil/indir/'; os.environ['SES']=AD
import numpy as np,sherpa_onnx as s
from en_hakem import *
C=Y+f'kusku2_{AD}/'; os.makedirs(C,exist_ok=True); KM=I+'kokoro-multi-lang-v1_0/'; ANA=dict(heart=3,bella=2,michael=16,emma=21)[AD]
KT=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=KM+'model.onnx',voices=KM+'voices.bin',tokens=KM+'tokens.txt',data_dir=KM+'espeak-ng-data',lexicon=KM+('lexicon-gb-en.txt' if ANA>=20 else 'lexicon-us-en.txt')),num_threads=1)))
import soundfile as sf
def kirp(x,sr):
    k=sr//100; e=np.array([np.sqrt(np.mean(x[i:i+k]**2)) for i in range(0,len(x)-k,k)]); v=np.where(e>.02*e.max())[0]; return x[max(0,v[0]*k-int(.03*sr)):min(len(x),(v[-1]+1)*k+int(.06*sr))]
def isle(x,sr,hedef):   # en_sozcuk.py ile aynı son işleme
    x=kirp(x,sr); f=hedef+'.wav'; sf.write(f,x/abs(x).max()*.85,sr); subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af','highpass=f=70,adelay=40,apad=pad_dur=0.1,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','48k',hedef],check=True)
# Sözcük bir kalıbın ORTASINDA söyletilir; Parakeet'in zamanlarıyla iki yandaki duraktan kesilir. Kokoro kısa sözde başa "a/you", sona "ah" ekliyor (comes → "comes a"); ortada bu kusur yok.
TUR=os.environ.get('TUR'); from en_metin import oku_metni
CUMLE=lambda t: TUR=='cumle' or TUR=='karma' and (len(oku_metni(t).split())>3 or bool(re.search(r'[,;:.!?].',oku_metni(t))))   # karma: kısa söz kalıpla, ötekiler tümce olarak
KAL=['Read it. {0}; please.','Say it now; {0}; please.','Repeat it. {0}; please.','Say it, {0}; please.','Start. {0}; please.','Say it now... {0}... please.','Now read it... {0}; please.']
ONCE=[('it',),('now',),('it',),('it',),('start',),('now',),('it',)]
SIRA=[(0,.86),(1,.86),(2,.84),(3,.86),(4,.86),(0,.78),(1,.78),(6,.86),(2,.95),(5,.86)]
SIRAC=[(0,.92),(0,.88),(0,.96),(0,.84),(0,1.0),(0,.9)]
def sakin(e,a,b):   # [a,b) çerçevelerinde en uzun sessizlik (ortası, boyu)
    a,b=max(0,a),min(len(e),b); en=(0,0); j=a; m=.012*e.max()
    while j<b:
        if e[j]>m: j+=1; continue
        r=j
        while r<len(e) and e[r]<=m: r+=1
        if r-j>en[0]: en=(r-j,j)
        j=r
    return en
def uret(t,kl,h):
    CUM=CUMLE(t); t=oku_metni(t)
    if CUM:   # tam cümle: kalıpsız, değişik hızla
        t=t if re.search(r'[.!?]["”)]?$',t) else t.rstrip(',:;')+'.'; a=KT.generate(t.replace('’',"'"),sid=ANA,speed=h); return (np.array(a.samples),a.sample_rate) if len(a.samples)>2400 else None
    g=t.strip().rstrip('.,!?;:'); a=KT.generate(KAL[kl].format(g),sid=ANA,speed=h); x=np.array(a.samples); sr=a.sample_rate
    if len(x)<sr//2: return None
    y=np.interp(np.arange(0,len(x),sr/16000),np.arange(len(x)),x); s_=pk().create_stream(); s_.accept_waveform(16000,np.concatenate([np.zeros(6400,'float32'),y.astype('float32'),np.zeros(8000,'float32')])); pk().decode_stream(s_); r=s_.result
    T=[q.lower() for q in r.tokens]; Z=[z-.4 for z in r.timestamps]; M=[]; i=0   # sözcüklere topla
    for q,z in zip(T,Z):
        if q[:1]==' ' or not M: M.append([q.strip(),z])
        elif q[0].isalpha() or q[0]=="'": M[-1][0]+=q
    n=[k for k,(w,_) in enumerate(M) if w in ONCE[kl]]; p=[k for k,(w,_) in enumerate(M) if w.startswith('pl')]
    if not n or not p or p[-1]-n[0]<2: return None
    zw,zp=M[n[0]+1][1],M[p[-1]][1]; d=sr//100; xe=np.diff(x,prepend=0)+.15*x; e=np.array([np.sqrt(np.mean(xe[j:j+d]**2)) for j in range(0,len(x)-d,d)])   # tiz sesler (s, ş, f) sessizlik sanılmasın
    b1=sakin(e,int((M[n[0]][1]+.08)*100),int((zw+.12)*100)); b2=sakin(e,int((zp-.3)*100),int((zp+.1)*100))
    if b1[0]<2 or b2[0]<2: return None
    i0=(b1[1]+max(0,b1[0]-3))*d; i1=(b2[1]+min(b2[0],6))*d
    return (x[i0:i1],sr) if i1-i0>sr*.12 else None
if __name__=='__main__':
    t0=time.time(); W=json.load(open(LS))[PC::int(os.environ.get('PAY','2'))]; RF=C+f'onar_{PC}.json'; R=json.load(open(RF)) if os.path.exists(RF) else {}
    for t in W:
        if t in R or time.time()-t0>DK*60: continue
        if not ok(t): continue
        es=dosya(t,AD); q0,h0,_=yargi(t,oku(es)) if os.path.exists(es) else (9,[''],0)   # GitHub'da eski ses yok: q0=9, seçim yerelde (en_sec2.py)
        en=(9,[''],'')
        CUM=CUMLE(t); esik=(.03 if len(t)>60 else .015) if CUM else 0
        for kl,h in(SIRAC if CUM else SIRA):
            r=uret(t,kl,h)
            if r is None: continue
            x,sr=r
            if len(x)<sr//10 or abs(x).max()<1e-4: continue
            gec=f'/tmp/on2_{AD}{PC}.mp3'; isle(x,sr,gec); q,hh,_=yargi(t,oku(gec))
            if q<en[0]: en=(q,hh,f'{KAL[kl]}{h}'); shutil.copy(gec,gec+'.iyi')
            if q<=esik: break
        if en[0]<q0-.04: shutil.copy(f'/tmp/on2_{AD}{PC}.mp3.iyi',C+os.path.basename(es))
        R[t]=[q0,h0,en[0],en[1],en[2]]; json.dump(R,open(RF,'w'),ensure_ascii=False); print(t,R[t],flush=True)
