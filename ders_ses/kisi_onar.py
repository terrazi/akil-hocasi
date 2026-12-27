# Diyalog kişilerinin İngilizcesi (kokoro-en-v0_19: espeak yazımıyla eğitilmiş): yanlış okunan sözcüklerin sesbirimi düzeltilip model doğrudan çalıştırılır. python3 kisi_onar.py liste | uret <0|1>
import sys,json,re,os,subprocess,shutil,hashlib,collections,numpy as np
sys.path[:0]=['/home/claude/dil/ders_ses']; Y_='/home/claude/dil/ders_ses/'
import es_yap as Y
from en_metin import oku_metni
CV=[('əɹ','ɚ'),('ɜɹ','ɜː'),('A','eɪ'),('I','aɪ'),('O','oʊ'),('W','aʊ'),('Y','ɔɪ'),('ʤ','dʒ'),('ʧ','tʃ'),('ᵊ','ə'),('ᵻz','ᵻz')]
def cev(p):
    p=re.sub('ɜɹ(?=[OAIWəɪiɛ])','ɚɹ',p); p=re.sub('əɹ(?=[OAIWəɪiɛ])','ɚɹ',p)
    for a,b in CV: p=p.replace(a,b)
    return re.sub('(?<=[ˈˌ])([bdfɡhjklmnpɹstvwzðŋʃʒθ]*)([iuɑɔ])(?![ːɪʊ])',r'\1\2ː',p)
DUZ={k:cev(v[0]) for k,v in Y.P.items()}; ESA={'read':'ɹiːd|ɹɛd','live':'laɪv|lɪv','lives':'laɪvz|lɪvz','close':'kloʊs|kloʊz','used':'juːzd|juːst','use':'juːz|juːs','uses':'juːz[ᵻɪ]z|juːs[ᵻɪ]z','excuse':'[ɛɪ]kskjuːs|[ɛɪ]kskjuːz','tear':'tɪɹ|tɛɹ','wind':'wɪnd|waɪnd','bow':'boʊ|baʊ','row':'ɹoʊ|ɹaʊ','lead':'liːd|lɛd','object':'ɑːbdʒɛkt','objects':'ɑːbdʒɛkts','wound':'wuːnd|waʊnd','insult':'ɪnsʌlt','insults':'ɪnsʌlts','polish':'pɑːlɪʃ|poʊlɪʃ','record':'ɹɛkɚd|ɹᵻkoːɹd','house':'haʊz|haʊs','content':'kɑːntɛnt|kəntɛnt','excuses':'[ɛɪ]kskjuːs[ᵻɪ]z|[ɛɪ]kskjuːz[ᵻɪ]z'}
V_='[ˈˌ]?'
def yaz(t):   # (espeak yazımı, düzeltilenler)
    s=oku_metni(t); i=re.sub(r'\s+',' ',subprocess.run(['espeak-ng','-v','en-us','-q','--ipa=3',s],capture_output=True,text=True).stdout.replace('_','').replace('\u200d','')).strip(); return i
def liste():
    L=json.load(open(Y_+'en_kisi.json')); O=[]; c=collections.Counter()
    Ek="they're|Eyre|posthumous|bathos|Versailles|ethos|craic|G'day|Jurassic|wan|route|pastiche|courgette|Domesday|Arachne|Beachy|viva|Mm|Mmm|Hmm|hmm|Shh|Sh|Ms|zero".split('|'); ADs=re.compile(r"(?<![\w'-])("+'|'.join(sorted(set(Y.AD)|set(Ek),key=len,reverse=True))+r")(?![\w])")
    for h,t in L:
        T,o=Y.karar(t); i=Y.esp(oku_metni(t)).replace('\n',' '); d=i.replace('ˈ','').replace('ˌ',''); ek=collections.Counter(k for *_,k in o); kot=[]
        for k in ek:
            p=Y.P[k][2]; b=len(re.findall(p,i if 'ˈ' in p else d))
            if b<sum(m for q,m in ek.items() if Y.P[q][2]==p) and k.rstrip('+') in ESA: kot.append(k)
        ad=[m[1] for m in ADs.finditer(t)]
        if kot or ad: O.append([h,t,kot,ad]); c.update(kot+ad)
    json.dump(O,open(Y_+'kisi_liste.json','w'),ensure_ascii=False); print(len(L),len(O),c.most_common(80))
if __name__=='__main__' and sys.argv[1]=='liste': liste()
# ---- üretim
def yazim19(t,kot,ad):
    T,o=Y.karar(t); R=[]; s='';p=0
    for a,e,k in o:
        if k in kot or (k in kot): s+=T[p:a]+'bub'; R.append(DUZ[k]); p=e
    s+=T[p:]; EKS={"they're":'ðɛɹ',"They're":'ðɛɹ','route':'ɹˈuːt','Hmm':'hˈəm','hmm':'hˈəm','Sh':'ʃˈː','Shh':'ʃˈː',"G'day":'ɡədˈeɪ','Mm':'mˈm','Ms':'mˈɪz'}
    out=[]; M=[]
    for w in sorted(set(ad),key=len,reverse=True): M.append(w)
    if M:
        rx=re.compile(r"(?<![\w'-])("+'|'.join(map(re.escape,M))+r")('s)?(?![\w])|bub"); R0=list(R); R=[]
        def f(m):
            if m[0]=='bub': R.append(R0.pop(0)); return 'bub'
            q=EKS.get(m[1]) or cev(Y.AD.get(m[1],Y.AD.get(m[1].capitalize(),('',)))[0])
            if not q: return m[0]
            R.append(q+('z' if m[2] else '')); return 'bub'
        s=rx.sub(f,s)
    s=oku_metni(s); P=re.split(r'([.,!?;:…—“”"]+)',s); y=''
    for q in P:
        if not q: continue
        if re.fullmatch(r'[.,!?;:…—“”"]+',q): y=y.rstrip()+('...' if '...' in q else q[-1] if q[-1] not in '“”"' else (q[0] if len(q)>1 and q[0] not in '“”"' else '')); continue
        if q.strip(): i=subprocess.run(['espeak-ng','-v','en-us','-q','--ipa',q],capture_output=True,text=True).stdout.replace('_','').replace('\u200d',''); y+=(' ' if y else '')+re.sub(r'\s+',' ',i).strip()
    n=len(re.findall('b[ˈˌ]?ʌb',y)); assert n==len(R),(t,y,R,n)
    for q in R: y=re.sub('b[ˈˌ]?ʌb',q,y,count=1)
    return y if y[-1:] in '.!?' else y+'.'
def uret(pc):
    import onnxruntime as ort; import en_hakem as E,soundfile as sf; from en_tam import isle,kirp
    K='/home/claude/dil/indir/kokoro-en-v0_19/'; TK={}
    for l in open(K+'tokens.txt',encoding='utf8'): a,b=l.rstrip('\n').rsplit(' ',1); TK[a]=int(b)
    o=ort.SessionOptions(); o.intra_op_num_threads=1; m=ort.InferenceSession(K+'model.onnx',o); ad=[i.name for i in m.get_inputs()]; V=np.fromfile(K+'voices.bin','f4').reshape(11,-1,1,256)
    L=json.load(open(Y_+(sys.argv[3] if len(sys.argv)>3 else 'kisi_liste.json')))[pc::2]; C=Y_+'kisi_yeni/'; os.makedirs(C,exist_ok=True); RF=Y_+f'kisi_onar_{pc}.json'; R=json.load(open(RF)) if os.path.exists(RF) else {}
    md=lambda x:hashlib.md5(x.encode()).hexdigest()
    for h,t,kot,ek in L:
        if h in R: continue
        sid=next((i for u in(t,t+'.',t.rstrip(',:;')+'.') for i in range(11) if md('en'+u+str(i))==h),None)
        if sid is None: R[h]=[9,'ses no bulunamadı']; continue
        try: ph=yazim19(t,kot,ek)
        except AssertionError as e: R[h]=[9,'yazım '+str(e)[:200]]; print(R[h]); continue
        ids=[TK[c] for c in ph if c in TK][:505]; en=(9,''); f=f'/tmp/ks{pc}.mp3'
        for z in(.92,.88,.96,.85,1.0):
            x=m.run(None,dict(zip(ad,[np.array([[0]+ids+[0]],'i8'),V[sid][len(ids)],np.array([z],'f4')])))[0].squeeze(); isle(kirp(x,24000),24000,f); q,o_,_=E.yargi(t,E.oku(f),es=.03)
            if q<en[0]: en=(q,o_[0]); shutil.copy(f,f+'.iyi')
            if q<=.03: break
        shutil.move(f+'.iyi',C+h+'.mp3'); R[h]=list(en); json.dump(R,open(RF,'w'),ensure_ascii=False); print(en[0],t[:60],'→',en[1][:70],'|',ph[:80],flush=True)
if __name__=='__main__' and sys.argv[1]=='uret': uret(int(sys.argv[2]))
