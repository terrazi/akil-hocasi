import sys,json,re,base64,subprocess,hashlib; sys.path.insert(0,"/home/claude/dil/okuma"); sys.path.insert(0,"/home/claude/dil/diyalog"); from veri import coz; from dveri import *; import os
import sherpa_onnx as s, soundfile as sf, numpy as np
D='/home/claude/dil/indir/'; M=s.OfflineTtsModelConfig; C=lambda m:s.OfflineTts(s.OfflineTtsConfig(model=m))
p=D+'vits-piper-ka_GE-natia-medium/'; k=D+'kokoro-en-v0_19/'
T={'ka':C(M(vits=s.OfflineTtsVitsModelConfig(model=p+'ka_GE-natia-medium.onnx',tokens=p+'tokens.txt',data_dir=p+'espeak-ng-data'),num_threads=2)),
'en':C(M(kokoro=s.OfflineTtsKokoroModelConfig(model=k+'model.onnx',voices=k+'voices.bin',tokens=k+'tokens.txt',data_dir=k+'espeak-ng-data'),num_threads=2))}
sys.path.insert(0,'/home/claude/dil/betik'); import olc, olc2
AD=[(olc.tts(*q),h) for q,h in (((.5,.6),.8),((.45,.5),.75),((.2,.2),.8),((.667,.8),.8))]
ILK=[0,0,0]; SON=[0,0,0]; KUSUR=[]
def ses(d,t,h,kim=None):
    f='/home/claude/dil/diyalog/ses/'+hashlib.md5((d+t+str(kim)).encode()).hexdigest()
    if not os.path.exists(f+'.mp3'):
        if d=='en': a=T[d].generate(t,sid=kim or 7,speed=h); x=np.array(a.samples); r=a.sample_rate
        else:
            tek=len(t.split())<=3; al=[]; r=22050
            for n in range(6):
                M_,hz=AD[n%4]; y=np.array(M_.generate(t,speed=hz if tek else hz+.05).samples)
                e,m=olc.cer(t,olc2.sozcuk(y) if tek else olc.duy(y,r)); al.append((e,n,y))
                if n==0: ILK[0]+=e; ILK[1]+=m
                if e==0: break
            e,_,x=min(al,key=lambda q:q[:2]); SON[0]+=e; SON[1]+=m
            if e: KUSUR.append(t+' '+str(e))
        x=x/abs(x).max()*.85; sf.write(f+'.wav',x,r)
        p_='rubberband=pitch=%s:formant=shifted,'%kim if d=='ka' and kim and kim!=1.0 else ''
        subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-af',p_+'highpass=f=70,equalizer=f=3000:t=q:w=1:g=2,adelay=60,apad=pad_dur=0.12,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','48k',f+'.mp3'],check=True)
    return base64.b64encode(open(f+'.mp3','rb').read()).decode()
tem=lambda w:re.sub(r'[.,!?“”"]','',w)
from PIL import Image; import io
os.makedirs('/home/claude/dil/diyalog/ses',exist_ok=True); out=[]
for V in (KA,EN):
    d=V['dil']; S={}; cs=[]
    for kim,m,tr in V['c']:
        w=coz(m); assert all(len(x) in (2,3) for x in w),(m,w); full=' '.join(x[0] for x in w)
        cs.append(dict(k=kim,w=w,tr=tr,m=full)); S['c:'+kim+full]=ses(d,full,.95,V['k'][kim][1])
        for x in w:
            q=tem(x[0]); S.setdefault(q,None)
            if S[q] is None: S[q]=ses(d,q+'.',.85)
    for o in V['o']: assert any(o in tem(c['m']) for c in cs),o; S[o]=S.get(o) or ses(d,o+'.',.85)
    im=Image.open(f"/home/claude/dil/gorsel/android/app/src/main/assets/kesif/{V['resim']}.webp").convert('RGB'); im.thumbnail((1000,1000)); B=io.BytesIO(); im.save(B,'WEBP',quality=80)
    out.append(dict(dil=d,ad=V['ad'],sev=V['sev'],baslik=V['baslik'],btr=V['btr'],resim=base64.b64encode(B.getvalue()).decode(),k={a:b[0] for a,b in V['k'].items()},c=cs,o=V['o'],s=S)); print(d,len(cs),'replik',len(S),'ses',flush=True)
h=open('/home/claude/dil/diyalog/sablon.html',encoding='utf8').read().replace('/*VERI*/',json.dumps(out,ensure_ascii=False).replace('</','<\\/'))
open('/home/claude/dil/diyalog/Diyalog deneme.html','w',encoding='utf8').write(h)
print(len(h)//1024,'KB | ilk',round(100*ILK[0]/max(1,ILK[1]),1),'secim',round(100*SON[0]/max(1,SON[1]),1),KUSUR)
