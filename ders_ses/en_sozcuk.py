# İngilizce TEK SÖZCÜK sesleri: Kokoro tek sözcükte başa/sona "a, the, here" gibi ses ekliyor (kullanıcı 25.12 15:43). Bunlar Kokoro 1.0 ile kısa bir kalıbın içinde söyletilip kesilir, iki İngilizce tanımayla denetlenir; yalnız sözcüğün kendisi duyulan kayıt seçilir.
# python3 en_sozcuk.py <liste.json|a1..c2> <dakika> <0|1>
import sys,os,re,glob,json,hashlib,shutil,subprocess,time,numpy as np,soundfile as sf,sherpa_onnx as s
Y='/home/claude/dil/ders_ses/'; I='/home/claude/dil/indir/'; ne,dk,PC=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); t0=time.time()
if ne.endswith('.json'): W=list(json.load(open(ne)))
elif os.environ.get('TUR')=='cumle':   # anlatıcının 4+ sözcüklük metinleri, bütün olarak
    sys.path.insert(0,Y); from topla import topla
    W=sorted({t for t,k,_ in topla('en',ne)[0] if k is None and (len(t.split())>3 or not re.fullmatch(r"[A-Za-z'’ ,.!?-]+",t)) and len(t)>1})
else:
    sys.path.insert(0,Y); from topla import topla; from ton import ton; TN=ton('en')   # sesi tanımlı olmayan kişinin kısa sözleri de burada üretilir
    W=sorted({t for t,k,_ in topla('en',ne)[0] if (k is None or k not in TN) and len(t)>1 and len(t.split())<=3 and re.fullmatch(r"[A-Za-z'’ ,.!?-]+",t)})   # tek sözcük ve en çok 3 sözcüklük öbekler (4+ sözcükte sorun yok)
w=I+'sherpa-onnx-whisper-base.en/base.en-'; R=s.OfflineRecognizer.from_whisper(encoder=w+'encoder.int8.onnx',decoder=w+'decoder.int8.onnx',tokens=w+'tokens.txt',num_threads=1)
def duy(x,sr):
    st=R.create_stream(); st.accept_waveform(sr,np.concatenate([np.zeros(sr//4),x/max(1e-6,abs(x).max())*.7,np.zeros(sr//2)]).astype('float32')); R.decode_stream(st); return st.result.text.strip()
N=s.OfflineRecognizer.from_nemo_ctc(model=I+'sherpa-onnx-nemo-ctc-en-conformer-small/model.int8.onnx',tokens=I+'sherpa-onnx-nemo-ctc-en-conformer-small/tokens.txt',num_threads=1)
def duy2(x,sr):
    st=N.create_stream(); st.accept_waveform(sr,np.concatenate([np.zeros(sr//4),x/max(1e-6,abs(x).max())*.7,np.zeros(sr//4)]).astype('float32')); N.decode_stream(st); return st.result.text.strip()
def enpuan(t,x,sr):   # iki tanımadan iyisi; hızlı olan önce
    h=duy2(x,sr); p=puan(t,h)
    if p==0 or (CUM and p<=.08): return p,h   # cümlede eşiğin altındaysa ikinci tanımaya gerek yok
    g=duy(x,sr); return min((p,h),(puan(t,g),g))
KM=I+'kokoro-multi-lang-v1_0/'; AD=os.environ.get('SES','heart'); KSID=int(os.environ.get('SID') or dict(heart=3,bella=2,michael=16,emma=21)[AD])   # 3 af_heart (Amerikan kadın), 2 af_bella, 16 am_michael, 21 bf_emma (İngiliz)
KT=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=KM+'model.onnx',voices=KM+'voices.bin',tokens=KM+'tokens.txt',data_dir=KM+'espeak-ng-data',lexicon=KM+('lexicon-gb-en.txt' if KSID>=20 else 'lexicon-us-en.txt')),num_threads=1)))
# Tek başına söylenen sözcükte model fazladan ses ekliyor; sözcük kısa bir kalıbın içinde söyletilip kesilir. (kalıp, kesilecek son sözcük)
KALIP=[('It is, {0}.','is'),('You said, {0}.','said'),('I know, {0}.','know'),('It is: {0}!','is'),('Now, {0}.','now'),('I mean, {0}.','mean')]
def zaman(x,sr):
    st=N.create_stream(); st.accept_waveform(sr,np.concatenate([np.zeros(sr//4),x/abs(x).max()*.7,np.zeros(sr//4)]).astype('float32')); N.decode_stream(st); r=st.result; o=[]
    for tk,ts in zip(r.tokens,r.timestamps):
        if tk[0] in '▁ ' or not o: o.append([tk.strip('▁ '),ts-.25])
        else: o[-1][0]+=tk
    return o
def soyle(t,k):   # k. deneme: (ses, hız) ya da None
    if CUM: a=KT.generate(t.replace('’',"'"),sid=KSID,speed=((.86,.82,.9) if ne in('a1','a2') else (.94,.9,.98))[k%3]); return np.array(a.samples),a.sample_rate
    if 3<=k<=6:   # kalıptan kesmede vurgusuz ilk hece gidiyor (instead→dead, return→turn): tek başına söyletilir
        g=t.strip(); so=g[-1] if g[-1] in '!?' else ''; a=KT.generate(g.rstrip('.,!?;: ')+(so or '.!,?'[k-3]),sid=KSID,speed=(.88,.88,.88,.8)[k-3]); return np.array(a.samples),a.sample_rate
    ts=t.lower()[0] in 'szcjxg' or t.lower()[:2] in('sh','ch','th'); isl=re.match('s|z|ci|ce|cy',t.lower()) is not None; K=[KALIP[i] for i in((2,4,5,2,4,5) if isl else (1,4,2,5,0,3) if ts else (0,1,4,2,3,5))]; kl,c=K[k%6]
    g=t.strip(); so=g[-1] if g[-1] in '!?' else ''; g=g.rstrip('.,!?;: '); a=KT.generate((kl.format(g) if not so else kl.rstrip('.!').format(g)+so),sid=KSID,speed=(.88,.82,.94)[k//2%3]); x=np.array(a.samples); sr=a.sample_rate; Z=zaman(x,sr); i=next((n for n,z in enumerate(Z) if z[0]==c),None)
    if i is None or i+1>=len(Z): return None
    p,q=int((Z[i][1]+.12)*sr),int((Z[i+1][1]+.06)*sr); d=sr//200; q=min(q,len(x)-d)
    if q-p<4*d: return None
    if isl:   # ıslıklı başlangıç: ünlüden/genizsiden sonra sıfır geçişinin fırladığı yer
        q=min(len(x)-3*d,int((Z[i+1][1]+.16)*sr)); z=np.array([np.mean(np.abs(np.diff(np.sign(x[j:j+2*d])))>0) for j in range(p,q,d)]); g=np.array([np.sqrt(np.mean(x[j:j+2*d]**2)) for j in range(p,q,d)])/abs(x).max(); m=(z>.22)&(g>.004); j=next((n for n in range(len(m)-7) if m[n:n+7].all()),None)
        if j is None: return None
        y=x[max(0,p+j*d-int(.01*sr)):].copy(); n=int(.006*sr); y[:n]*=np.linspace(0,1,n); return y,sr
    e=np.array([np.sqrt(np.mean(x[j:j+d]**2)) for j in range(p,q,d)])/abs(x).max(); m=e<max(.012,e.min()*1.6); en=(0,0); j=0
    while j<len(m):
        r=j
        while r<len(m) and m[r]: r+=1
        if r-j>en[0]: en=(r-j,r)
        if (t.lower()[0] in 'sfhvz' or ILK) and r-j>=(6 if ILK else 3): en=(r-j,r); break   # 'st, sp, sk' içindeki kapanma boşluğu daha uzun olabilir: ilk boşluktan kes
        j=max(r,j+1)
    y=x[max(0,p+en[1]*d-int((.03 if t.lower()[0] in 'sfhvz' else .012)*sr)):].copy(); n=int(.008*sr); y[:n]*=np.linspace(0,1,n); return y,sr
ILK=os.environ.get('ILK')=='1'   # onarım turu: ilk sessizlikten kes (instead, return, about: sözcük içi duraklama daha uzun olunca vurgusuz ilk hece kesiliyordu)
CUM=os.environ.get('TUR')=='cumle'; DEN,ESIK=(3,.08) if CUM else (12,.05) if os.environ.get('ILK')=='1' else (8,.05)
nrm=lambda t:re.sub("[^a-z0-9 ]",'',t.lower().replace("’","").replace("'",'')).strip()
ESI=dict(eight='ate 8',two='to too 2',four='for 4',one='won 1',red='read',blue='blew',nose='knows',key='quay',bee='be b',eye='i aye',five='5',six='6',seven='7',ten='10',nine='9',three='3',theatre='theater',colour='color',jeans='genes',horse='hoarse',whale='wail',bear='bare',plane='plain',sea='see c',see='sea c',hi='high',our='hour',hour='our',know='no',no='know',wear='where',where='wear',son='sun',sun='son',right='write',write='right',meet='meat',meat='meet',their='there',there='their',buy='by bye',by='buy bye',new='knew',hear='here',here='hear',week='weak',tea='t',you='u',are='r',why='y',grey='gray',favourite='favorite',centre='center',cheque='check',tyre='tire',mum='mom',pyjamas='pajamas',eleven='11',twelve='12',twenty='20',hundred='100',tail='tale',flour='flower',flower='flour',break_='brake')
HARFAD=dict(ess='s es',s='es ess',i='i eye aye',y='why',h='aitch h',p='pea pee',r='are ar',t='tea tee',o='oh owe',w='doubleu',l='ell el',x='ex',g='gee',j='jay',v='vee',n='en in',u='you',q='queue cue',m='em',d='dee',ree='re',pree='pre')   # tek harfin adı
ESI.update(HARFAD)
def uz(a,b):
    d=list(range(len(b)+1))
    for i,c in enumerate(a,1):
        o,d[0]=d[0],i
        for j,e in enumerate(b,1): o,d[j]=d[j],min(d[j]+1,d[j-1]+1,o+(c!=e))
    return d[-1]
def puan(t,h):
    a=nrm(t).replace(' ',''); b=nrm(h)
    if b.replace(' ','')==a or b in ESI.get(t.lower(),'').split(): return 0
    if a[:1]=='a' and b[:2]=='a ' and len(t.split())==1 and re.sub(r'(.)\1',r'\1',b.replace(' ',''))==re.sub(r'(.)\1',r'\1',a): return 0   # afford → 'a ford', attend → 'a tend': aynı okunuş
    return uz(a,b.replace(' ',''))/max(1,len(a))+.5*(abs(len(b.split())-len(nrm(t).split())) if b else 1)     # fazladan sözcük ağır cezalı
def kirp(x,sr):   # baştaki ve sondaki boşluğu at
    k=sr//100; e=np.array([np.sqrt(np.mean(x[i:i+k]**2)) for i in range(0,len(x)-k,k)]); v=np.where(e>.02*e.max())[0]; a=max(0,v[0]*k-int(.03*sr)); b=min(len(x),(v[-1]+1)*k+int(.06*sr)); return x[a:b]
def isle(x,sr,hedef,geri=True):   # son dosyaya giden işleme; dönen ses, dosyadan yeniden okunmuş hâlidir
    x=kirp(x,sr); f='/tmp/es_%d.wav'%PC; sf.write(f,x/abs(x).max()*.85,sr); subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af','highpass=f=70,adelay=40,apad=pad_dur=0.1,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','48k',hedef],check=True)
    if not geri: return
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',hedef,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,'float32')
TR='cumle' if os.environ.get('TUR')=='cumle' else 'sozcuk'; EK='' if AD=='heart' else AD+'_'; CK=os.environ.get('CIK') or Y+('ses/' if AD=='heart' else f'ses_{AD}/'); os.makedirs(CK,exist_ok=True)   # başka sesler ders_ses/ses_<ad>/ içinde, dosya adı aynı
RF=(os.environ.get('CIK') or Y)+f'rapor_en_{TR}_{EK}{PC}.json'; RAP=json.load(open(RF)) if os.path.exists(RF) else {}
HEP={}; [HEP.update(json.load(open(f))) for f in glob.glob((os.environ.get('CIK') or Y)+f'rapor_en_{TR}_{EK}[0-9].json')]
W=[t for t in W if t not in HEP][PC::int(os.environ.get('PAY','2'))]; HZ=(.85,.8,.92,.75,.88,.82,.95,.78)
for n,t in enumerate(W):
    if time.time()-t0>dk*60: break
    en=(9,None,0,''); hazir=False
    for k in range(DEN):
        r=soyle(t,k)
        if r is None or len(r[0])<r[1]*.08 or abs(r[0]).max()<1e-4: continue
        x,sr=r; p,h=enpuan(t,x,sr)
        if p<=.05 and not CUM:   # iki kez: ham kayıt ve son dosya
            z=isle(x,sr,'/tmp/es_%d.mp3'%PC)
            if len(z)<1300: continue
            p2,h2=enpuan(t,z,16000); p=max(p,p2); h=h2 if p>.05 else h; hazir=p<=ESIK   # denetlenen dosyanın kendisi kullanılır
        if p<en[0]: en=(p,x,sr,h,k)
        if p<=ESIK: break
    if en[1] is None: continue
    u=t if t[-1] in '.!?' else t.rstrip(',:;')+'.'; hs=hashlib.md5(('en'+u+'None').encode()).hexdigest(); hd=CK+(t if os.environ.get('CIK') else hs)+'.mp3'; shutil.move('/tmp/es_%d.mp3'%PC,hd+'.tmp') if hazir else isle(en[1],en[2],'/tmp/es_%d.mp3'%PC,False) or shutil.move('/tmp/es_%d.mp3'%PC,hd+'.tmp'); os.replace(hd+'.tmp',hd)
    RAP[t]=[round(en[0],2),en[3],en[4]]; json.dump(RAP,open(RF,'w'),ensure_ascii=False)
print(ne,'yapılan',len(RAP),'kalan',max(0,len(W)-n-1) if W else 0,'temiz',sum(v[0]<=.05 for v in RAP.values()),'sorunlu',{t:v[1] for t,v in RAP.items() if v[0]>.05})
