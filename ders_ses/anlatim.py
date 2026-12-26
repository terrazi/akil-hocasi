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
    M.pop('',None); return M
if __name__=='__main__':
    T={}
    for l in('ka','en'):
        M=harita(l); Y={}; n=0
        for f in sorted(glob.glob(D+f'program/veri/ders/{l}_*.json')): n+=isle(json.load(open(f)),l,M,(T,Y))[0]
        L=sorted(Y,key=lambda z:(-Y[z],z)); open(D+f'ders_ses/hd_ek_{l}.txt','w',encoding='utf8').write('\n'.join(L)+'\n'); print(l,'satır',n,'ses anahtarı',len(M),'hedef dilde eksik',len(L),L[:90])
    json.dump(T,open(D+'ders_ses/tr_liste.json','w',encoding='utf8'),ensure_ascii=False,indent=0); print('Türkçe parça',len(T),'harf',sum(map(len,T.values())))
