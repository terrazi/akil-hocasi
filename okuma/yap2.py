import sys,json,re,base64,subprocess,hashlib; sys.path.insert(0,'/home/claude/dil/okuma'); from veri import *
import sherpa_onnx as s, soundfile as sf, numpy as np
D='/home/claude/dil/indir/'; M=s.OfflineTtsModelConfig; C=lambda m:s.OfflineTts(s.OfflineTtsConfig(model=m))
p=D+'vits-piper-ka_GE-natia-medium/'; k=D+'kokoro-en-v0_19/'
T={'ka':C(M(vits=s.OfflineTtsVitsModelConfig(model=p+'ka_GE-natia-medium.onnx',tokens=p+'tokens.txt',data_dir=p+'espeak-ng-data'),num_threads=2)),
'en':C(M(kokoro=s.OfflineTtsKokoroModelConfig(model=k+'model.onnx',voices=k+'voices.bin',tokens=k+'tokens.txt',data_dir=k+'espeak-ng-data'),num_threads=2))}
sys.path.insert(0,'/home/claude/dil/betik'); import olc, olc2
AD=[(olc.tts(*q),h) for q,h in (((.5,.6),.8),((.45,.5),.75),((.2,.2),.8),((.667,.8),.8))]
ILK=[0,0,0]; SON=[0,0,0]; KUSUR=[]
def ses(d,t,h):
    if d=='en': a=T[d].generate(t,sid=7,speed=h); x=np.array(a.samples); r=a.sample_rate
    else:
        tek=len(t.split())<=3; al=[]; r=22050
        for n in range(8):
            M_,hz=AD[n%4]; y=np.array(M_.generate(t,speed=hz if tek else hz+.05).samples)
            duyulan=olc2.sozcuk(y) if tek else olc.duy(y,r); e,m=olc.cer(t,duyulan); al.append((e,n,y))
            if n==0: ILK[0]+=e; ILK[1]+=m
            if e==0: break
        e,_,x=min(al,key=lambda q:q[:2]); SON[0]+=e; SON[1]+=m
        if e: KUSUR.append(t+' '+str(e))
    x=x/abs(x).max()*.85; f='/home/claude/dil/okuma/ses/y'+hashlib.md5((d+t).encode()).hexdigest(); sf.write(f+'.wav',x,r)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-af','highpass=f=70,equalizer=f=3000:t=q:w=1:g=2,adelay=60,apad=pad_dur=0.12,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','64k',f+'.mp3'],check=True)
    return base64.b64encode(open(f+'.mp3','rb').read()).decode()
tem=lambda w:re.sub(r'[.,!?“”"]','',w)
out=[]
for V in (KA,EN):
    d=V['dil']; S={}; cs=[]
    for m,tr in V['c']:
        w=coz(m); assert all(len(x) in(2,3) for x in w),(m,w); full=' '.join(x[0] for x in w); cs.append(dict(w=w,tr=tr,m=full))
        S['c:'+full]=ses(d,re.sub('[“”]','',full),.85)
        for x in w:
            q=tem(x[0]); 
            if q not in S: S[q]=ses(d,q+'.',.8)
    tum=' '.join(c['m'] for c in cs)
    for o in V['o']: assert o in re.sub(r'[.,!?“”]','',tum),o; S[o]=ses(d,o+'.',.8)
    S[V['baslik']]=ses(d,V['baslik']+'.',.85)
    r=base64.b64encode(open(f"/home/claude/dil/gorsel/kaynak/art/foto/{V['resim']}.webp",'rb').read()).decode()
    out.append(dict(dil=d,ad=V['ad'],baslik=V['baslik'],btr=V['btr'],resim=r,c=cs,o=V['o'],s=S)); print(d,len(S),'ses')
h=open('/home/claude/dil/okuma/sablon.html',encoding='utf8').read().replace('/*VERI*/',json.dumps(out,ensure_ascii=False).replace('</','<\\/'))
open('/home/claude/dil/okuma/Tikla-oku deneme 2.html','w',encoding='utf8').write(h); print(len(h)//1024,'KB','| ilk hata %',round(100*ILK[0]/ILK[1],1),'seçimden sonra %',round(100*SON[0]/SON[1],1),'| kusurlu:',KUSUR)
