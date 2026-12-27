# Paketteki BÜTÜN seslerin bağımsız denetimi (27.12, "hata ihtimalini minimum yap"): python3 denet.py <dilim 0–79> <dakika> <ses.pak>
#   uzak/denet/liste.json.gz [[karma, ses no, dil, yazı, uzunluk, konum]…] → kusku_denet/onar_<dilim>.json {"karma no": [fark, duyulan, (ikinci tanıma)]}
#   ka/tr: omnilingual 300M, kuşkuluda 1B; en: Parakeet 0.6b, kuşkuluda Whisper small. Yazıya değil okunuşa göre.
import sys,json,gzip,os,time,subprocess,numpy as np
Y='/home/claude/dil/ders_ses/'; sys.path.insert(0,Y); p=int(sys.argv[1]); DK=float(sys.argv[2]); t0=time.time(); N=int(os.environ.get('DILIM','80'))
L=json.load(gzip.open(Y+'uzak/denet/liste.json.gz','rt',encoding='utf8'))[p::N]; L=[x for x in L if not os.environ.get('DILLER') or x[2] in os.environ['DILLER'].split(',')]; C=Y+'kusku_denet/'; os.makedirs(C,exist_ok=True); RF=C+f'onar_{p}.json'; R=json.load(open(RF)) if os.path.exists(RF) else {}
P=open(sys.argv[3],'rb'); say=[0,0]
def ses(l,y): P.seek(y); b=P.read(l); assert b[:4]==b'\x1aE\xdf\xa3'; return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-ar','16000','-ac','1','-f','f32le','-'],input=b,capture_output=True).stdout,'float32')
def yaz(): json.dump(R,open(RF+'.t','w'),ensure_ascii=False); os.replace(RF+'.t',RF)
K=E=None
for n,(h,no,d,t,l,y) in enumerate(L):
    k=f'{h} {no}'
    if k in R: continue
    if time.time()-t0>DK*60: break
    x=ses(l,y)
    if len(x)<800 or abs(x).max()<.005: R[k]=[9,'SES YOK']; continue
    if d=='en':
        if E is None:
            if K: K._M.clear()   # Gürcüce/Türkçe modeli bellekten çıkar
            import en_hakem as E
        q,o,_=E.yargi(t,x,es=.06); R[k]=[q]+o
    else:
        if K is None: import ka_hakem as K
        R[k]=list(K.yargi(t,x,.2) if d=='ka' else K.yargitr(t,x,.2))
    say[0]+=1; say[1]+=len(x)/16000
    if n%100==0: yaz(); print(n,len(L),d,round(time.time()-t0),'sn; ses',round(say[1]),'sn',flush=True)
yaz(); print('bitti',len(R),'/',len(L),'kalan',len(L)-len(R),round(time.time()-t0),'sn; ses',round(say[1]))
