# Kuşkulu İngilizce tek sözcüklerin onarımı: kalıptan kesmek yerine sözcük TEK BAŞINA ya da uzun duraklı kalıpla söyletilir; okunuşa göre (en_kusku.ipa) puanlanır. Eski dosyadan daha iyiyse ders_ses/kusku/ içine yazar.
# python3 en_onar.py <liste.json> <dakika> <0|1>
import sys,os,json,time
LS,DK,PC=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); Y='/home/claude/dil/ders_ses/'; AK=os.environ.get('SES','heart'); C=Y+('kusku/' if AK=='heart' else f'kusku_{AK}/'); os.makedirs(C,exist_ok=True); os.environ['CIK']=C; bos='/tmp/kar/bos.json'; open(bos,'w').write('[]')
sys.argv=['x',bos,'0',str(PC)]; sys.path.insert(0,Y); s_=open(Y+'en_sozcuk.py',encoding='utf8').read(); exec(s_[:s_.index("W=[t for t in W if t not in HEP]")])
from en_kusku import ipa
from scipy.signal import resample_poly
IP={}
def okun(t):
    if t not in IP: IP[t]=ipa([t])[0]
    return IP[t]
def opuan(t,x,sr):   # iki tanımanın okunuş farkı: (iyisi, kötüsü, duyulanlar)
    a=okun(t); P=[]
    if len(x)<sr//20: return 9,['','']
    for f in (duy2,duy):
        h=f(x,sr); q=0 if puan(t,h)==0 else uz(a,okun(h or 'x'))/max(1,len(a)) if h else 1
        if h and a[0] not in 'əɐa' and re.match(r'\W*(a|the|and|uh|in|oh)\W+\w',h.lower()) and not re.match('(a|the|and|in|oh) ',t.lower()): q+=.4   # başa eklenen ses (kullanıcı 25.12: sözcük tek başına)
        P.append((min(q,1.5),h))
    v=sorted(p[0] for p in P); return round(v[0]+.25*v[1],3),[p[1] for p in P]
SIRA=[('{0}.',.88),('{0}!',.88),('{0},',.88),('{0}?',.88),('{0}.',.78),('{0}!',.96),('I know; {0}.',.85),('{0}. {0}.',.85)]
KAL=['{0}.','{0}!','{0}?','{0},','{0}. {0}.','I know... {0}.','I know; {0}.','I know - {0}.']
def aday(t,kl,h):
    a=KT.generate(kl.format(t.strip().rstrip('.,!?')),sid=KSID,speed=h); x=np.array(a.samples); sr=a.sample_rate
    if len(x)<sr//10 or abs(x).max()<1e-4: return None
    d=sr//100; e=np.array([np.sqrt(np.mean(x[j:j+d]**2)) for j in range(0,len(x)-d,d)]); e/=e.max(); v=e>.015
    if kl.count('{0}')==2 or 'know' in kl:   # en uzun durağın sonrasını al (en az 90 ms)
        i=int(np.argmax(v)); son=len(v)-int(np.argmax(v[::-1])); en=(0,0); j=i
        while j<son:
            r=j
            while r<son and not v[r]: r+=1
            if r-j>en[0]: en=(r-j,r)
            j=max(r,j+1)
        if en[0]<9: return None
        x=x[max(0,en[1]*d-int(.03*sr)):]
    return x,sr
W=json.load(open(LS))[PC::int(os.environ.get('PAY','2'))]; RF=C+f'onar_{PC}.json'; RP=json.load(open(RF)) if os.path.exists(RF) else {}
for t in W:
    if t in RP: continue
    if time.time()-t0>DK*60: break
    u=t if t[-1] in '.!?' else t.rstrip(',:;')+'.'; es=Y+('ses/' if AK=='heart' else f'ses_{AK}/')+hashlib.md5(('en'+u+'None').encode()).hexdigest()+'.mp3'; ep=(9,['']); en=(9,None,0,[],'')
    if os.path.exists(es): ep=opuan(t,np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',es,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,'float32'),16000)
    if ep[0]>.06 and okun(t):
        for kl,h in SIRA:
            r=aday(t,kl,h)
            if r is None: continue
            p,d=opuan(t,isle(r[0],r[1],'/tmp/es_%d.mp3'%PC),16000)
            if p<en[0]: en=(p,None,0,d,kl+str(h)); shutil.copy('/tmp/es_%d.mp3'%PC,'/tmp/eniyi_%d.mp3'%PC)
            if p<=.05: break
    iyi=en[0]<ep[0]-.04
    if iyi: shutil.copy('/tmp/eniyi_%d.mp3'%PC,C+os.path.basename(es))
    RP[t]=[ep[0],ep[1],en[0],en[3],en[4],iyi]; json.dump(RP,open(RF,'w'),ensure_ascii=False); print(t,RP[t],flush=True)
