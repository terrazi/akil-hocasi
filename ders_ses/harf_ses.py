# 33 harfin SES biçimi: ünlü yalın, ünsüz + kısa ə ("bı"). Modele doğrudan sesbirim verilir; en iyi aday ses tanımanın ilk harfiyle seçilir.
import sys,json,subprocess,os,numpy as np,soundfile as sf,onnxruntime as ort
import espeakng_loader; from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer.backend import EspeakBackend
sys.path.insert(0,'/home/claude/dil/betik'); import olc,olc2
B='/home/claude/dil/ders_ses/harf/'; m=olc.p+'ka_GE-natia-medium.onnx'; ID=json.load(open(m+'.json'))['phoneme_id_map']
so=ort.SessionOptions(); so.intra_op_num_threads=1; S=ort.InferenceSession(m,so); E=EspeakBackend('ka',with_stress=True)
L='აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ'; UN='აეიოუ'
F={h:E.phonemize([h if h in UN else h+'ა'])[0].strip() for h in L}; print(F)
def uret(ph,ns,nw,ls):
    i=[1,0]
    for c in ph:
        if c in ID: i+=ID[c]+[0]
        else: print('yok',repr(c))
    i+=ID['.']+[0,2]; x=S.run(None,{'input':np.array([i],dtype='int64'),'input_lengths':np.array([len(i)],dtype='int64'),'scales':np.array([ns,ls,nw],dtype='float32')})[0].squeeze()
    e=np.convolve(abs(x),np.ones(220)/220,'same'); w=np.where(e>e.max()*.03)[0]; return x[max(0,w[0]-300):w[-1]+500]
def formant(x,r=22050):
    n=len(x); a=x[int(n*.55):int(n*.8)]; a=np.append(a[0],a[1:]-.97*a[:-1])*np.hamming(len(a)); p=22; R=np.correlate(a,a,'full')[len(a)-1:len(a)+p]
    from numpy.linalg import solve; T=np.array([[R[abs(i-j)] for j in range(p)] for i in range(p)])+np.eye(p)*R[0]*1e-6; c=solve(T,R[1:]); z=np.roots(np.append(1,-c)); f=sorted(np.angle(q)*r/2/np.pi for q in z if q.imag>0 and abs(q)>.85); return [round(q) for q in f if q>200][:3]
# NET sürüm: düşük gürültü, uzun söyleyiş, ünlü saflığı (HNR) + ünsüz belirginliği + ses tanıma ile en iyi aday
def hnr(x,r=22050):
    a=x[int(len(x)*.5):int(len(x)*.8)]; a=a-a.mean(); c=np.correlate(a,a,'full')[len(a)-1:]; c=c/np.maximum(c[0]*(1-np.arange(len(c))/len(a)),1e-9); q=c[r//400:r//130].max(); return 10*np.log10(max(q,1e-3)/max(1-q,1e-3))
def unsuz(x,r=22050):   # ünsüzün enerji payı (dB, ünlüye göre)
    n=int(.09*r); return 20*np.log10(np.sqrt((x[:n]**2).mean())/np.sqrt((x[int(len(x)*.5):int(len(x)*.75)]**2).mean())+1e-6)
R={};top=[]
AD=[(ns,nw,ls) for ls in (1.4,1.7) for ns,nw in ((.05,.05),(.15,.2),(.25,.3),(.333,.4),(.45,.5))]
for h in L:
    ph=F[h]; ph=ph.replace('ˈ','') if h in UN else ph[:-1].replace('ˈ','')+'ə'; ph='ˈ'+ph if h in UN else ph
    al=[]
    for n,(ns,nw,ls) in enumerate(AD):
        x=uret(ph,ns,nw,ls); t=olc2.sozcuk(x); H=hnr(x); U=unsuz(x); sn=len(x)/22050
        p=(8 if t[:1]==h else 0)+min(H,25)*.4+(0 if h in UN else min(U+30,25)*.15)-(20 if sn<.2 or sn>1.3 else 0); al.append((p,n,x,t,H,sn))
    p,n,x,t,H,sn=max(al,key=lambda q:q[0]); R[h]=dict(ses=ph,puan=round(p,1),duyulan=t,hnr=round(H,1),sure=round(sn,2),ayar=AD[n],tuttu=sum(q[3][:1]==h for q in al)); x=x/abs(x).max()*.8
    k=np.linspace(0,1,400); x[-400:]*=k[::-1]; sf.write('/tmp/hs.wav',x,22050)
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/hs.wav','-af','aresample=44100:resampler=soxr,highpass=f=80,afftdn=nr=8:nf=-45,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1.2:g=4,highshelf=f=6500:g=3,acompressor=threshold=-22dB:ratio=2.5:attack=4:release=80:makeup=2,alimiter=limit=0.9,adelay=80,apad=pad_dur=0.2','-ar','44100','-ac','1','-b:a','128k',B+h+'_ses.mp3'],check=True)
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',B+h+'_ses.mp3','-f','f32le','-ac','1','-'],capture_output=True).stdout,'float32'); y=y/abs(y).max()*.85; top+=[y,np.zeros(17000),y,np.zeros(40000)]
json.dump(R,open(B+'harf_ses.json','w'),ensure_ascii=False)
for h,v in R.items(): print(h,v)
print('ilk harf tuttu',sum(v['duyulan'][:1]==h for h,v in R.items()))
sf.write('/tmp/top2.wav',np.concatenate(top),44100); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/top2.wav','-b:a','160k','/home/claude/dil/ders_ses/Gürcü alfabesi 33 harf sesleri.mp3'],check=True)
