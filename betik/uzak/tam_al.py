# tam (İngilizce) sonuçlarını alır: python3 tam_al.py <gelen klasörü> <önek> [yaz]  → seçim + onbellek.pak'a ekleme. Eski ses yalnız yenisi belirgin kötüyse kalır; okunuşu kökten yanlış olanlarda (zorla, es_kotu) hep yenisi.
import sys,os,glob,json,subprocess,tempfile,shutil,gzip,hashlib,collections
D='/home/claude/dil/'; Y=D+'ders_ses/'; G,ONL=sys.argv[1],sys.argv[2].split(','); YAZ=len(sys.argv)>3; AN='/home/claude/uzak_anahtar/ozel.pem'; W='/home/claude/ses_gecici/tam/'; os.makedirs(W,exist_ok=True)
for b in [x for ON in ONL for x in sorted(glob.glob(f'{G}/ses_{ON}*.bin'))]:
    n=os.path.basename(b)[4:-4]; n=n[1:] if n[0]=='t' else n; h=W+n
    if os.path.exists(h+'/tamam'): continue
    shutil.rmtree(h,ignore_errors=True); os.makedirs(h); subprocess.run(['openssl','pkeyutl','-decrypt','-inkey',AN,'-pkeyopt','rsa_padding_mode:oaep','-in',b[:-4]+'.key','-out',h+'/a'],check=True)
    p=subprocess.Popen(['openssl','enc','-d','-aes-256-cbc','-pbkdf2','-pass','file:'+h+'/a','-in',b],stdout=subprocess.PIPE); subprocess.run(['tar','xf','-','-C',h,'--no-same-owner'],stdin=p.stdout,check=True); assert p.wait()==0; os.remove(h+'/a'); open(h+'/tamam','w').close(); print(n,'açıldı',flush=True)
NO=dict(heart=0,bella=1,michael=2,emma=3); u=lambda t:t if t[-1] in '.!?' else t.rstrip(',:;')+'.'; md=lambda t:hashlib.md5(('en'+u(t)+'None').encode()).hexdigest()
L=json.load(gzip.open(Y+'uzak/tam/liste.json.gz','rt')); M={(md(t),NO[a]):t for a in L for t in L[a]}
YQ={}
for f in glob.glob(W+'*/ders_ses/kusku_tam/onar_*.json'):
    a=os.path.basename(f)[5:].split('-')[0]
    for h,v in json.load(open(f)).items(): YQ[(h,NO[a])]=v
ESQ={}
for f in glob.glob(Y+'kusku_denet/onar_*.json'):
    for k,v in json.load(open(f)).items(): h,n=k.split(); ESQ[(h,int(n))]=v
ZOR={t for t,_ in json.load(open(Y+'es_kotu.json'))}|{t for a in NO for t in json.load(open(Y+f'uzak/denet/zorla_{a}.json'))}
c=collections.Counter(); SEC=[]; KUS=[]
for k,t in M.items():
    v=YQ.get(k); e=ESQ.get(k)
    if v is None or v[0]>=9: c['yeni yok']+=1; KUS.append([k[0],k[1],t,None,e]); continue
    if v[0]<=.1 or t in ZOR or e is None or v[0]<=e[0]+.03: SEC.append(k); c['yeni']+=1
    else: c['eski kaldı']+=1
    iyi=min(v[0],e[0] if e and t not in ZOR else 9); c['≤.03' if iyi<=.03 else '≤.15' if iyi<=.15 else '≤.3' if iyi<=.3 else '>.3']+=1
    if iyi>.15: KUS.append([k[0],k[1],t,v,e])
print(len(M),dict(c)); json.dump(KUS,open(Y+'tam_kusku.json','w'),ensure_ascii=False)
if YAZ:
    SEC=set(SEC); O=D+'kabuk/ses/onbellek.pak'; yer=os.path.getsize(O); n=0; shutil.copy(O+'.dz',O+f'.dz.yedek{yer}')
    with open(O,'ab') as P,open(O+'.dz','a') as Z:
        for d in sorted(glob.glob(W+'*/tam.pak')):
            f=open(d,'rb')
            for l in open(d+'.dz'):
                h,no,a,b,ms=l.split()
                if (h,int(no)) not in SEC: continue
                f.seek(int(a)); x=f.read(int(b)); assert x[:4]==b'\x1aE\xdf\xa3' and len(x)==int(b); P.write(x); Z.write(f'{h} {no} {yer} {b} {ms}\n'); yer+=int(b); n+=1
    print('önbelleğe eklenen',n,'boy',yer)
