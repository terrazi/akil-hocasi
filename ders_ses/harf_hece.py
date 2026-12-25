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
def kis(x,r=22050):  # ünlünün başını bul (enerji tepesinin yarısı), 110 ms sonra yumuşakça bitir
    e=np.sqrt(np.convolve(x**2,np.ones(330)/330,'same')); b=np.where(e>e.max()*.5)[0][0]; n=min(len(x),b+int(.13*r)); y=x[:n].copy(); k=int(.05*r); y[-k:]*=np.cos(np.linspace(0,np.pi/2,k)); return y
ok=okk=0
for h in L:
    al=[]
    for n,(ns,nw,ls) in enumerate([(.667,.8,1.1),(.5,.6,1.2),(.45,.5,1.0),(.333,.333,1.15),(.667,.8,1.25),(.2,.2,1.1)]):
        x=uret(F[h],ns,nw,ls); t=olc2.sozcuk(x); hed=h if h in UN else h+'ა'; e=olc.cer(hed,t)[0] if t else 9; e+=0 if t[:1]==h else 2; al.append((e,n,x,t))
        if e==0: break
    e,n,x,t=min(al,key=lambda q:q[:2]); ok+=t[:1]==h; y=x; t2=t; okk+=t2[:1]==h; R[h]=(t,t2,e,round(len(y)/22050,2))
    y=y/abs(y).max()*.8; sf.write('/tmp/dn_'+h+'.wav',y,22050); top+=[y,np.zeros(16000)]
print(R); print('hece ilk harf',ok,'kısaltılmış',okk)
np.save('/tmp/dn.npy',np.concatenate(top)); sf.write('/tmp/dn.wav',np.concatenate(top),22050)
subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/dn.wav','-b:a','128k','/home/claude/dil/ders_ses/Gürcü alfabesi hece denemesi.mp3'],check=True)
