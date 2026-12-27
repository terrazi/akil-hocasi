# Bütün İngilizce sesleri doğru ses yazımıyla (misaki → Kokoro) yeniden üretir ve denetler: python3 en_tam.py <ses> <dilim> <dakika>   (DILIM ortam değişkeni: dilim sayısı)
#   uzak/tam/ph.json.gz {yazı:[Amerikan, İngiliz]}, uzak/tam/liste.json.gz {ses:[yazı…]} → tam_<ses>/<karma>.mp3 + kusku_tam/onar_<ses>_<dilim>.json {karma: [fark, duyulan, deneme]}
import sys,json,gzip,os,time,re,shutil,numpy as np
AD,p,DK=(sys.argv[1],int(sys.argv[2]),float(sys.argv[3])) if __name__=='__main__' else ('heart',0,0); Y='/home/claude/dil/ders_ses/'; sys.path.insert(0,Y); os.environ['SES']=AD
import kok,en_hakem as E,soundfile as sf,subprocess,hashlib
from en_metin import oku_metni
N=int(os.environ.get('DILIM','80')); t0=time.time(); U=Y+'uzak/tam/'; PH=json.load(gzip.open(U+'ph.json.gz','rt',encoding='utf8')); L=json.load(gzip.open(Y+'uzak/'+os.environ.get('LISTE','tam')+'/liste.json.gz','rt',encoding='utf8'))[AD][p::N]
C=Y+f'tam_{AD}/'; Q=Y+'kusku_tam/'; os.makedirs(C,exist_ok=True); os.makedirs(Q,exist_ok=True); RF=Q+f'onar_{AD}-{p}.json'; R=json.load(open(RF)) if os.path.exists(RF) else {}
KISA=[(0,.88),(1,.88),(4,.86),(3,.88),(0,.8),(1,.95),(2,.86)]; UZUN=[.92,.87,.97,.82,1.02]
def kirp(x,sr):
    k=sr//100; e=np.array([np.sqrt(np.mean(x[i:i+k]**2)) for i in range(0,len(x)-k,k)]); v=np.where(e>.02*e.max())[0]; return x[max(0,v[0]*k-int(.03*sr)):min(len(x),(v[-1]+1)*k+int(.06*sr))]
def isle(x,sr,f): sf.write(f+'.wav',x/abs(x).max()*.85,sr); subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-af','highpass=f=70,adelay=40,apad=pad_dur=0.1,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','64k',f],check=True)
u=lambda t:t if t[-1] in '.!?' else t.rstrip(',:;')+'.'
if __name__=='__main__':
    for n,t in enumerate(L):
        h=hashlib.md5(('en'+u(t)+'None').encode()).hexdigest()
        if h in R: continue
        if time.time()-t0>DK*60: break
        ph=PH[t][AD=='emma']; kisa=len(oku_metni(t).split())<=3 and not re.search(r'[.,;:!?…]\s*\S',ph); s=ph.strip(' .,;:!?…“”"') if kisa else (ph if re.search(r'[.!?…]["”)]?$',ph) else ph.rstrip(' ,;:')+'.'); en=(9,'',0); g=f'/tmp/tam_{AD}{p}.mp3'
        for d,z in enumerate(KISA if kisa else UZUN):
            r=kok.ortada(s,AD,z[1],z[0]) if kisa else kok.soyle(s,AD,z)
            if r is None: continue
            x,sr=r
            if len(x)<1500 or abs(x).max()<1e-3: continue
            isle(kirp(x,sr),sr,g); q,o,_=E.yargi(t,E.oku(g),es=0 if kisa else .05)
            if q<en[0]: en=(q,o[-1] if len(o)>1 and q>0 else o[0],d+1); shutil.copy(g,g+'.iyi')
            if q<=(0 if kisa else .03): break
        if en[0]<9: shutil.move(g+'.iyi',C+h+'.mp3')
        R[h]=list(en)
        if n%50==0: json.dump(R,open(RF+'.t','w'),ensure_ascii=False); os.replace(RF+'.t',RF); print(n,len(L),round(time.time()-t0),'sn',flush=True)
    json.dump(R,open(RF+'.t','w'),ensure_ascii=False); os.replace(RF+'.t',RF); print('bitti',AD,len(R),'/',len(L),'kusursuz',sum(v[0]<=.03 for v in R.values()),'>.15',sum(v[0]>.15 for v in R.values()),round(time.time()-t0),'sn')
