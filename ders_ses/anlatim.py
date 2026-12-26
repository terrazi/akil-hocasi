# Türkçe anlatımın seslendirilmesi: anlat / kultur / yanlis satırları okunacak parçalara ayrılır (tr_oku.bol).
#   isle(U,l,M) → satırlara 'o' listesi ekler: [uzunluk,'t',karma] Türkçe ses · [uzunluk,'h',[karma | 'h:ა' …]] hedef dilin kendi sesi · [uzunluk] okunmaz
#   python3 anlatim.py → ders_ses/tr_liste.json {karma: okunacak Türkçe} ve ders_ses/hd_ek_<dil>.txt (hedef dilde sesi henüz olmayan parçalar)
import re,os,sys,json,glob,hashlib
D='/home/claude/dil/'; sys.path[:0]=[D+'ders_ses']; from tr_oku import bol
ALF='აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ'
trk=lambda t:hashlib.md5(('tr:'+t).encode()).hexdigest()
tr_dosya=lambda h:D+f'ders_ses/ses_tr/{h}.mp3'
def sade(t,l):   # eşleştirme anahtarı
    t=re.sub(r"[ʼ’‘`]","'",t); t=re.sub(r'\([^)]*\)|\.\.\.|…',' ',t); t=re.sub(r'[“”"„«».,!?;:]',' ',t); t=re.sub(r"(^|\s)[-–]+|[-–]+(\s|$)",' ',t)
    if l=='ka': t=re.sub(r'(?<=[ა-ჰ])-(?=[ა-ჰ])','',t)
    return re.sub(r'\s+',' ',t).strip().lower()
def coz(t,l,M):
    """hedef dil parçası → (kimlikler, sesi olmayan parçalar)"""
    a=sade(t,l)
    if not a: return [],[]
    if a in M and not(l=='ka' and len(a)==1): return [M[a]],[]
    if l=='ka' and len(a)==1 and a in ALF: return ['h:'+a],[]
    if l=='ka': t=re.sub(r'(?<=[ა-ჰ])-[\s.…]+-(?=[ა-ჰ])',', ',t)      # უ- -ესი: iki ayrı parça okunur
    P=[p for p in re.split(r'\s*(?:[,;/|→←↔=+&•·>]|\s[-–—]\s|(?<=[.!?])\s)\s*',re.sub(r'\([^)]*\)',lambda m:', '+m[0][1:-1]+', ',t)) if sade(p,l)]
    if len(P)>1:
        I=[];Y=[]
        for p in P: i,y=coz(p,l,M); I+=i; Y+=y
        return I,Y
    if l=='ka' and re.fullmatch(r'[ა-ჰ]( [ა-ჰ])+',a): return ['h:'+c for c in a.split()],[]
    return [],[re.sub(r'\s+',' ',re.sub(r"^[-–\s.…]+|[-–\s…]+$",'',t.replace('...',' ').replace('…',' '))).strip(' ,;')]
def isle(U,l,M,say=None):
    n=k=0
    for d in U['dersler']:
        for s in d['izle']:
            if s['t'] not in('anlat','kultur','yanlis'): continue
            O=[]; tam=True; n+=1
            for u,t,x in bol(s['m']):
                if t=='tr':
                    h=trk(x); O.append([u,'t',h]); say is not None and say[0].setdefault(h,x)
                    if not os.path.exists(tr_dosya(h)): tam=False
                elif t=='hd':
                    i,y=coz(x,l,M); O.append([u,'h',i] if i else [u])
                    if say is not None:
                        for z in y: say[1][z]=say[1].get(z,0)+1
                else: O.append([u])
            if tam and any(len(o)>1 for o in O): s['o']=O; k+=1      # Türkçesi eksik satırda dinle düğmesi çıkmaz
    return n,k
def harita(l):   # sade metin → karma (dosyası olan bütün hedef dil sesleri)
    M={}; var=lambda h:h and any(os.path.exists(D+p+h+'.mp3') for p in('ders_ses/ses/','diyalog/ses/'))
    for w in json.load(open(D+f'program/veri/sozluk4_{l}.json'))['M']:
        if var(w[4]): M.setdefault(sade(w[0],l),w[4])
    for f in sorted(glob.glob(D+f'ders_ses/harita_{l}_*.json')):
        for t,h in json.load(open(f,encoding='utf8')).items():
            if '|' not in t and var(h): M.setdefault(sade(t,l),h)
    if os.path.exists(D+f'ders_ses/hdek_{l}.txt'):   # ekrandaki=okunacak
        for x in open(D+f'ders_ses/hdek_{l}.txt',encoding='utf8'):
            if '=' in x and x[0]!='#':
                a,b=x.rstrip('\n').split('=',1); h=hashlib.md5((l+(b if b[-1] in '.!?' else b+'.')+'None').encode()).hexdigest()
                if b!='-' and var(h) and sade(a,l): M[sade(a,l)]=h
    M.pop('',None); return M
def bekleyen(l):   # ses sırasında zaten üretilecek olanlar (topla)
    from topla import topla; import subprocess; B={}
    K=[x.split() for x in open(D+'betik/ses_sira.txt') if x.strip() and x[0]!='#']; K={x[2] for x in K if (x[0]=='ka')==(l=='ka') and not x[2].endswith('.json') and x[2]!='hdek'}|{'soz'}
    for k in sorted(K):
        for t,kim,_ in topla(l,k)[0]:
            if kim is None: B.setdefault(sade(t,l),'?')
    return B
if __name__=='__main__':
    T={}
    for l in('ka','en'):
        M=harita(l); V=len(M); M={**bekleyen(l),**M}; print(l,'sırada bekleyen',len(M)-V); Y={}; n=0
        for f in sorted(glob.glob(D+f'program/veri/ders/{l}_*.json')): n+=isle(json.load(open(f)),l,M,(T,Y))[0]
        L=sorted(Y,key=lambda z:(-Y[z],z)); open(D+f'ders_ses/hd_ek_{l}.txt','w',encoding='utf8').write('\n'.join(L)+'\n'); print(l,'satır',n,'ses anahtarı',len(M),'hedef dilde eksik',len(L),L[:90])
    G=set()
    for k in('a1','a2','b1','b2','c1','c2'):      # düzey düzey: önce başlangıç dersleri
        P={}
        for l in('ka','en'):
            for f in sorted(glob.glob(D+f'program/veri/ders/{l}_{k}_*.json')): isle(json.load(open(f)),l,{},(P,{}))
        P={h:t for h,t in P.items() if h not in G}; G|=set(P); json.dump(P,open(D+f'ders_ses/tr_liste_{k}.json','w',encoding='utf8'),ensure_ascii=False,indent=0); print('tr',k,len(P))
    json.dump(T,open(D+'ders_ses/tr_liste.json','w',encoding='utf8'),ensure_ascii=False,indent=0); print('Türkçe parça',len(T),'harf',sum(map(len,T.values())))
