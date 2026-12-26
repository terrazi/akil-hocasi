# Ders seslendirme: python3 sesle_ders.py <ka|en> <a1..c2> <dakika>. Önbellekli; süre bitince durur, yeniden çalıştırınca sürer.
import sys,os,re,glob,json,hashlib,subprocess,time,collections
from concurrent.futures import ThreadPoolExecutor
sys.path[:0]=['/home/claude/dil/betik','/home/claude/dil/ders_ses']
import numpy as np, soundfile as sf, sherpa_onnx as s
from topla import topla
d,k,dk=sys.argv[1],sys.argv[2],float(sys.argv[3]); t0=time.time(); PC=int(sys.argv[4]) if len(sys.argv)>4 else 0  # 4. sayı: iki süreçten hangisi (0/1)
Y='/home/claude/dil/ders_ses/'; K=Y+'ses/'; DK='/home/claude/dil/diyalog/ses/'
TON={}
c=collections.defaultdict(collections.Counter)
for f in glob.glob(f'/home/claude/dil/diyalog/metin/{d}_[0-9]*.txt'):
    for l in open(f,encoding='utf8'):
        if l[0]=='#':
            for a in l.strip().split('|')[4].split(';'): p=a.split('='); c[p[0]][p[2]]+=1
TON={n:v.most_common(1)[0][0] for n,v in c.items()}
EK=json.load(open(Y+'ton_ek.json')).get(d,{}) if os.path.exists(Y+'ton_ek.json') else {}; TON.update(EK)
O,at=topla(d,k)
def anahtar(t,kim):
    u=t if t[-1] in '.!?' else t.rstrip(',:;')+'.'
    ton=TON.get(kim) if kim else None
    if d=='ka' and ton in('1.0','1',None): ton=None
    return u,ton
HF=Y+f'harita_{d}_{k}.json'; RF=Y+f'rapor_{d}_{PC}.json'
RAP=json.load(open(RF)) if os.path.exists(RF) else {}
H={};J=[];gor=set()
for t,kim,tur in O:
    u,ton=anahtar(t,kim); h=hashlib.md5((d+u+str(ton)).encode()).hexdigest(); H[t+('|'+kim if kim else '')]=h
    if h in gor: continue
    if d=='en' and ton is None and len(t.split())<=3 and len(t)>1 and re.fullmatch(r"[A-Za-z'’ ,.!?-]+",t): gor.add(h); continue   # tek sözcükler en_sozcuk.py ile (Kokoro başa 'a/the' ekliyor)
    gor.add(h)
    if not os.path.exists(K+h+'.mp3') and not os.path.exists(DK+h+'.mp3'): J.append((u,ton,h))
PAY=int(os.environ.get('PAY','2')); J=J[PC::PAY] if len(sys.argv)>4 else J
if PC==0 and '/' not in k: json.dump(H,open(HF,'w'),ensure_ascii=False)
yok=sorted({x[1] for x in O if x[1] and x[1] not in TON})
print(d,k,'parça',len(O),'dosya',len(gor),'kalan',len(J),'tonu olmayan kişiler',yok,flush=True)
def yaz(x,r,p,h):
    f='/tmp/ds_'+h+'.wav'; x=x/max(1e-6,abs(x).max())*.85; sf.write(f,x,r)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',p+'highpass=f=70,equalizer=f=3000:t=q:w=1:g=2,adelay=60,apad=pad_dur=0.12,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','48k',K+h+'.tmp.mp3'],check=True); os.rename(K+h+'.tmp.mp3',K+h+'.mp3'); os.remove(f)
if J:
    if d=='en':
        m='/home/claude/dil/indir/kokoro-en-v0_19/'
        EN=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=m+'model.onnx',voices=m+'voices.bin',tokens=m+'tokens.txt',data_dir=m+'espeak-ng-data'),num_threads=1)))
    else:
        import olc,olc2
        AD=[(olc.tts(*q),h) for q,h in (((.5,.6),.8),((.45,.5),.75),((.2,.2),.8),((.667,.8),.8))]
y=0;P=ThreadPoolExecutor(2);F=[]
def bol(R,h):   # h metnini R parçalarına hizalar: her parçaya düşen harf hatası
    r=''.join(R); n,m=len(r),len(h); D=np.zeros((n+1,m+1),int); D[:,0]=range(n+1); D[0]=range(m+1)
    for i in range(1,n+1):
        for j in range(1,m+1): D[i,j]=min(D[i-1,j]+1,D[i,j-1]+1,D[i-1,j-1]+(r[i-1]!=h[j-1]))
    E=[0]*len(R); sah=[i for i,q in enumerate(R) for _ in q]; i,j=n,m
    while i or j:
        g=sah[max(i-1,0)]
        if i and j and D[i,j]==D[i-1,j-1]+(r[i-1]!=h[j-1]): E[g]+=int(r[i-1]!=h[j-1]); i-=1;j-=1
        elif i and D[i,j]==D[i-1,j]+1: E[g]+=1; i-=1
        else:
            E[g]+=1
            if i<n: E[sah[i]]+=1
            j-=1
    return E
def bitir(u,ton,h,x,r,sk=None):
    global y
    if sk: RAP[u]=sk
    p='rubberband=pitch=%s:formant=shifted,'%ton if d=='ka' and ton else ''
    F.append(P.submit(yaz,x,r,p,h)); y+=1
gec=lambda: time.time()-t0>dk*60
if d=='en':
    for u,ton,h in J:
        if gec(): break
        a=EN.generate(u,sid=int(ton) if ton else 7,speed=.85 if len(u.split())==1 else .92); bitir(u,ton,h,np.array(a.samples),a.sample_rate)
else:
    KISA=[q for q in J if len(q[0].split())<=3]; UZUN=[q for q in J if len(q[0].split())>3]
    def toplu(L):   # [(metin, ses)] parçaları giriş cümlesinin ardında tek tanımada denetlenir → her birinin harf hatası
        z=[olc2.G*.7]
        for _,x in L: z+=[np.zeros(6000),x/abs(x).max()*.7]
        return bol([olc.tem(u) for u,_ in L],olc2.kuyruk(olc.duy(np.concatenate(z),22050)))
    def uret(u,n,tek): M,hz=AD[n%4]; return np.array(M.generate(u,speed=hz if tek else hz+.05).samples)
    def tekli(u,ton,h):
        tek=len(u.split())<=3; m=max(1,len(olc.tem(u))); al=[]
        if tek:   # altı aday üçerli gruplarla: giriş cümlesi her aday için yeniden tanınmaz
            for g in((0,1,2),(3,4,5)):
                X=[uret(u,n,True) for n in g]; al+=list(zip(toplu([(u,x) for x in X]),g,X))
                if min(a[0] for a in al)==0: break
                q=min(al,key=lambda q:q[:2])   # gruplu tanıma biraz daha sert: en iyi aday bir de tek başına dinlenir
                if q[0]<=max(1,.2*m) and olc.cer(u,olc2.sozcuk(q[2]))[0]==0: al.append((0,)+q[1:]); break
        else:   # cümle: hatasız çıkınca, ya da en iyi sonuç (en çok 1 harf ya da %3) üç kez aynı gelince durulur; bu fark tanımanın kendi yanılmasıdır
            for n in range(6):
                x=uret(u,n,False); al.append((olc.cer(u,olc.duy(x,22050))[0],n,x)); e=min(a[0] for a in al)
                if e==0 or (e<=max(1,.03*m) and sum(a[0]==e for a in al)>2): break
        e,_,x=min(al,key=lambda q:q[:2]); bitir(u,ton,h,x,22050,[int(e),m])
    for i in range(0,len(KISA),4):   # dörtlü ön eleme: hepsi tek tanımada; hatasız çıkan kabul, ötekiler tek tek
        if gec(): break
        g=KISA[i:i+4]; X=[np.array(AD[0][0].generate(u,speed=AD[0][1]).samples) for u,_,_ in g]
        E=toplu([(q[0],x) for q,x in zip(g,X)])
        for (u,ton,h),x,e in zip(g,X,E):
            if e==0: bitir(u,ton,h,x,22050,[0,len(olc.tem(u))])
            else: tekli(u,ton,h)
    for u,ton,h in UZUN:
        if gec(): break
        tekli(u,ton,h)
for f in F: f.result()
json.dump(RAP,open(RF,'w'),ensure_ascii=False)
v=list(RAP.values())
print('yeni',y,'kalan',len(J)-y,'dk',round((time.time()-t0)/60,1),('harf hatası %'+str(round(100*sum(a for a,b in v)/max(1,sum(b for a,b in v)),2))+' kusursuz %d/%d'%(sum(a==0 for a,b in v),len(v))) if v else '',flush=True)
