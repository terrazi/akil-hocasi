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
R={};top=[]
for h in L:
    ph=F[h]; ph=ph if h in UN else ph[:-1].replace('ˈ','')+'ə'
    if h not in UN and F[h][-1] not in 'aɑä': print('!',h,F[h])
    al=[]
    for n in range(10):
        x=uret(ph,[.3,.5,.2,.667][n%4],[.3,.5,.2,.7][n%4],[1.3,1.5,1.15][n%3]); t=olc2.sozcuk(x); e=0 if t[:1]==h else 1; e+=.1*(len(t)>2)+(.6 if len(x)<.12*22050 or len(x)>.8*22050 else 0); al.append((e,n,x,t))
        if e==0: break
    e,_,x,t=min(al,key=lambda q:q[:2]); R[h]=dict(ses=ph,hata=round(e,1),duyulan=t,sure=round(len(x)/22050,2),f=formant(x)); x=x/abs(x).max()*.8
    sf.write('/tmp/hs.wav',x,22050); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/hs.wav','-af','highpass=f=60,adelay=60,apad=pad_dur=0.15','-ar','24000','-ac','1','-b:a','48k',B+h+'_ses.mp3'],check=True); top+=[x,np.zeros(16000)]
json.dump(R,open(B+'harf_ses.json','w'),ensure_ascii=False)
for h,v in R.items(): print(h,v)
sf.write('/tmp/top2.wav',np.concatenate(top),22050); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/top2.wav','-b:a','96k','/home/claude/dil/ders_ses/Gürcü alfabesi 33 harf sesleri.mp3'],check=True)
