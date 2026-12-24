# Kusurlu Gürcüce kayıtları yeni adaylarla iyileştirir; yalnız ölçülen hata azalırsa değiştirir. Kaldığı yerden sürer (duzelt.json).
import sys,os,re,glob,json,hashlib,subprocess,time
sys.path[:0]=['/home/claude/dil/betik']; import olc,olc2,numpy as np,soundfile as sf
SURE=float(sys.argv[1])*60; B='/home/claude/dil/diyalog/'; K=B+'ses/'; RP=B+'metin/ses_rapor.json'; DP=B+'metin/duzelt.json'
RAP=json.load(open(RP)); DEN=json.load(open(DP)) if os.path.exists(DP) else {}
AD=[(olc.tts(*q),h) for q,h in (((.3,.4),.78),((.55,.7),.85),((.1,.1),.75),((.8,.9),.8))]
kul={}
for f in glob.glob(B+'metin/ka_[0-9]*.txt'):
    for l in open(f,encoding='utf8'):
        l=l.strip()
        if not l: continue
        if l[0]=='#': ton={a.split('=')[0]:a.split('=')[2] for a in l.split('|')[4].split(';')}; continue
        kim,q=l.split(': ',1); kul.setdefault(q.rsplit(' = ',1)[0],set()).add(ton[kim])
def yaz(x,t,kim):
    f=K+hashlib.md5(('ka'+t+str(kim)).encode()).hexdigest()
    if not os.path.exists(f+'.mp3'): return 0
    x=x/abs(x).max()*.85; sf.write(f+'.wav',x,22050); p='rubberband=pitch=%s:formant=shifted,'%kim if kim and float(kim)!=1 else ''
    subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-af',p+'highpass=f=70,equalizer=f=3000:t=q:w=1:g=2,adelay=60,apad=pad_dur=0.12,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','48k',f+'.tmp.mp3'],check=True); os.replace(f+'.tmp.mp3',f+'.mp3'); os.remove(f+'.wav'); return 1
def kaydet():
    for p,v in((RP,RAP),(DP,DEN)):
        json.dump(v,open(p+'.t','w'),ensure_ascii=False); os.replace(p+'.t',p)
L=sorted((t for t,(e,m) in RAP.items() if e and t not in DEN),key=lambda t:-RAP[t][0]/max(1,RAP[t][1])); b0=time.time(); n=iyi=sif=0
for t in L:
    if time.time()-b0>SURE: break
    e0,m=RAP[t]; tek=len(t.split())<=3; en=(e0,None)
    for k in range(8):
        M,hz=AD[k%4]; y=np.array(M.generate(t,speed=hz if tek else hz+.05).samples); e,_=olc.cer(t,olc2.sozcuk(y) if tek else olc.duy(y,22050))
        if e<en[0]: en=(e,y)
        if e==0: break
    if en[1] is not None:
        w=sum(yaz(en[1],t,q) for q in (list(kul.get(t,()))+[None]))
        if w: RAP[t]=[en[0],m]; iyi+=1; sif+=en[0]==0
    DEN[t]=[e0,RAP[t][0]]; n+=1
    if n%20==0: kaydet(); print(n,'/',len(L),'iyileşen',iyi,'sıfırlanan',sif,round(time.time()-b0),'sn',flush=True)
kaydet(); v=list(RAP.values()); print('denenen',n,'kalan',len(L)-n,'iyileşen',iyi,'sıfırlanan',sif,'| hata %',round(100*sum(a for a,b in v)/sum(b for a,b in v),2),'kusursuz',sum(a==0 for a,b in v),'/',len(v)); print('BITTI',flush=True)
