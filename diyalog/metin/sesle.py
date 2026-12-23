# Toplu seslendirme: cümleler kişinin tonuyla, sözcükler ve kalıplar düz sesle. Önbellekli: yarıda kalırsa kaldığı yerden sürer.
import sys,os,re,glob,json,hashlib,subprocess
sys.path[:0]=['/home/claude/dil/betik']; import olc,olc2,numpy as np,soundfile as sf,sherpa_onnx as s
B='/home/claude/dil/diyalog/'; K=B+'ses/'; k=olc.D+'kokoro-en-v0_19/'
EN=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=k+'model.onnx',voices=k+'voices.bin',tokens=k+'tokens.txt',data_dir=k+'espeak-ng-data'),num_threads=2)))
AD=[(olc.tts(*q),h) for q,h in (((.5,.6),.8),((.45,.5),.75),((.2,.2),.8),((.667,.8),.8))]
RP=B+'metin/ses_rapor.json'; RAP=json.load(open(RP)) if os.path.exists(RP) else {}
def ses(d,t,h,kim=None):
    f=K+hashlib.md5((d+t+str(kim)).encode()).hexdigest()
    if os.path.exists(f+'.mp3'): return 0
    if d=='en': a=EN.generate(t,sid=int(kim) if kim else 7,speed=h); x=np.array(a.samples); r=a.sample_rate
    else:
        tek=len(t.split())<=3; al=[]; r=22050
        for n in range(6):
            M,hz=AD[n%4]; y=np.array(M.generate(t,speed=hz if tek else hz+.05).samples); e,m=olc.cer(t,olc2.sozcuk(y) if tek else olc.duy(y,r)); al.append((e,n,y))
            if e==0: break
        e,_,x=min(al,key=lambda q:q[:2]); RAP[t]=[e,m]
    x=x/abs(x).max()*.85; sf.write(f+'.wav',x,r); p='rubberband=pitch=%s:formant=shifted,'%kim if d=='ka' and kim and float(kim)!=1 else ''
    subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-af',p+'highpass=f=70,equalizer=f=3000:t=q:w=1:g=2,adelay=60,apad=pad_dur=0.12,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','48k',f+'.tmp.mp3'],check=True); os.rename(f+'.tmp.mp3',f+'.mp3'); os.remove(f+'.wav'); return 1
tem=lambda q:re.sub(r'[.,!?“”"]','',q)
for d in ('en','ka'):
    J=[];ton={}
    for f in sorted(glob.glob(f'{B}metin/{d}_[0-9]*.txt')):
        for l in open(f,encoding='utf8'):
            l=l.strip()
            if not l: continue
            if l[0]=='#': ton={a.split('=')[0]:a.split('=')[2] for a in l.split('|')[4].split(';')}; continue
            kim,q=l.split(': ',1); m=q.rsplit(' = ',1)[0]; J.append((d,m,.95,ton[kim])); J+=[(d,w+'.',.85) for w in tem(m).split()]
    J+=[(d,x.split('=')[0].strip()+'.',.85) for x in open(f'{B}metin/{d}_kalip.txt',encoding='utf8').read().replace('\n',';').split(';') if '=' in x]
    y=0
    for i,j in enumerate(J):
        y+=ses(*j)
        if y%25==0: json.dump(RAP,open(RP,'w'),ensure_ascii=False)
    json.dump(RAP,open(RP,'w'),ensure_ascii=False); print(d,'iş',len(J),'yeni',y,flush=True)
v=list(RAP.values()); print('hata %',round(100*sum(a for a,b in v)/max(1,sum(b for a,b in v)),1),'kusursuz',sum(a==0 for a,b in v),'/',len(v)); print('TAMAM')
