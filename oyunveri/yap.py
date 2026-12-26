# Yeni oyunların verisi: konu grupları, zıt anlamlılar, atasözleri, "ben neyim" ipuçları, fiiller, sayılar, saatler.
#   veri(dil) → program/veri'ye giden sözlük (her metnin yanında ses karması, sesi yoksa 0); metinler(dil) → seslendirilecek (metin, tür) listesi
import json,hashlib,os,random
B='/home/claude/dil/'; O=B+'oyunveri/'; Y=lambda f:json.load(open(B+f,encoding='utf8'))
def oku(f): return [s.rstrip('\n') for s in open(O+f,encoding='utf8') if s.strip() and s[0]!='#']
def md(l,t): return hashlib.md5((l+(t if t[-1] in '.!?' else t.rstrip(',:;')+'.')+'None').encode()).hexdigest()
def dosya(h): return any(os.path.exists(B+p+h+'.mp3') for p in('ders_ses/ses/','diyalog/ses/'))
# ---- sayılar
E1='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); E10='_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
K1='ნული ერთი ორი სამი ოთხი ხუთი ექვსი შვიდი რვა ცხრა ათი თერთმეტი თორმეტი ცამეტი თოთხმეტი თხუთმეტი თექვსმეტი ჩვიდმეტი თვრამეტი ცხრამეტი'.split(); K20={1:'ოც',2:'ორმოც',3:'სამოც',4:'ოთხმოც'}; K100='_ ას ორას სამას ოთხას ხუთას ექვსას შვიდას რვაას ცხრაას'.split()
def en(n):
    if n<20: return E1[n]
    if n<100: return E10[n//10]+('-'+E1[n%10] if n%10 else '')
    if n<1000: return E1[n//100]+' hundred'+(' and '+en(n%100) if n%100 else '')
    return en(n//1000)+' thousand'+('' if n%1000==0 else (' and ' if n%1000<100 else ', ')+en(n%1000))
def ka(n):
    if n<20: return K1[n]
    if n<100: return K20[n//20]+('და'+K1[n%20] if n%20 else 'ი')
    if n<1000: return K100[n//100]+(' '+ka(n%100) if n%100 else 'ი')
    a=n//1000; return ('' if a==1 else ka(a)+' ')+'ათას'+(' '+ka(n%1000) if n%1000 else 'ი')
def sayilar():
    r=random.Random(7); O_=list(range(101))
    O_+=sorted(set([200,300,400,500,600,700,800,900,101,110,125,250,365,999]+r.sample(range(102,1000),50))); O_+=sorted(set([1000,2000,5000,1453,1923,1991,2000,2026,1789,1500,1066,3000,9999]+r.sample(range(1001,10000),38))); return O_
# ---- saatler
G='_ პირველის ორის სამის ოთხის ხუთის ექვსის შვიდის რვის ცხრის ათის თერთმეტის თორმეტის'.split(); DT='_ პირველს ორს სამს ოთხს ხუთს ექვსს შვიდს რვას ცხრას ათს თერთმეტს თორმეტს'.split()
def saat(l,h,m):
    s=h%12+1
    if l=='en':
        if m==0: return f"It's {E1[h]} o'clock."
        d={15:'quarter',30:'half'}; f=lambda x:d.get(x) or en(x)
        return f"It's {f(m)} past {E1[h]}." if m<=30 else f"It's {f(60-m)} to {E1[s]}."
    if m==0: return ('პირველი' if h==1 else K1[h])+' საათია.'
    if m==30: return G[s]+' ნახევარია.'
    return f'{G[s]} {ka(m)} წუთია.' if m<30 else f'{DT[s]} აკლია {ka(60-m)} წუთი.'
def saatler(l): return [[h,m,saat(l,h,m)] for h in range(1,13) for m in range(0,60,5)]
def kategori(l):
    S=Y(f'program/veri/sozluk_{l}.json'); X={x[0]:x for x in Y(f'program/veri/sozluk4_{l}.json')['M']}; R=[]
    for s in oku('kategori.txt'):
        k,ad,*L=s.split('|'); W=[]
        for w in L[0 if l=='en' else 1].split():
            w,_,t=w.partition('='); x=X.get(w); t=t.replace('_',' ') or (x[1] if x else (S.get(w) or S[w.lower()])[0]); W.append([w,t.split(';')[0].split(',')[0].strip(),x[3] if x and x[3] else 0])
        R.append([k,ad,W])
    return R
def zitlar(l): return [[*p.split('|')[0].split('='),*p.split('|')[1].split('=')] for p in oku(f'zit_{l}.txt')[0].split(';')]
def fiiller(l):
    if l=='ka': return [[int(p[2]),p[0],p[1],p[3],p[4].split()] for p in (s.split('|') for s in oku('fiil_ka.txt'))]
    return [[int(p[0]),p[1],p[2],p[3],p[4]] for p in (s.split('|') for s in oku('fiil_en.txt'))]
def ben(l): return [[p[0],p[1],p[2],[c.split(' = ') for c in p[3:]]] for p in (s.split('|') for s in oku(f'ben_{l}.txt'))]
def ata(l): return [s.split('|') for s in oku(f'atasozu_{l}.txt')]
def tekerleme(l): return [s.split('|') for s in oku(f'tekerleme_{l}.txt')]
def tamamla(l): return [[p[0],p[1],[x.split(' = ') for x in p[2:]]] for p in (s.split('|') for s in oku(f'tamamla_{l}.txt'))]
# Yanlışı Bul: derslerdeki "yanlis" satırları → [düzey, yanlış, doğru, açıklama, ipucu, karma, tek yanlış sözcüğün sırası | -1]
def yanlislar(l):
    import glob,re; O=[]; gor=set(); T=lambda w:re.sub(r'[.,!?;:“”„"]','',w)
    for k in 'a1 a2 b1 b2 c1 c2'.split():
        for f in sorted(glob.glob(B+f'program/veri/ders/{l}_{k}_*.json')):
            for d in json.load(open(f,encoding='utf8'))['dersler']:
                for x in d['izle']:
                    if x['t']!='yanlis': continue
                    y,s=x['y'],x['s']; m=re.fullmatch(r'(?:“([^”]+)” = )?\{([^{}]+)\}(?: \(([^)]+)\))?',y); n=re.fullmatch(r'(?:“([^”]+)” = )?\{([^{}]+)\}',s)
                    if not m or not n: continue
                    a,b=m[2],n[2]
                    if a==b or 'tek başına' in (m[3] or '') or re.search(r'___|[=|/→–]',a+b) or len(b)<3 or len(b)>70 or (a,b) in gor: continue
                    gor.add((a,b)); ip=m[3] or ''; ip=f'“{m[1]}”' if m[1] else ip; A,C=a.split(),b.split()
                    F=[i for i in range(len(A)) if A[i]!=C[i]] if len(A)==len(C) else []; i=F[0] if len(F)==1 and len(A)>=3 and T(A[F[0]]).lower()!=T(C[F[0]]).lower() and [T(w).lower() for w in A].count(T(A[F[0]]).lower())==1 else -1
                    O.append([k,a,b,x['m'],ip,H_(l,b),i])
    return O
H_=lambda l,t:(lambda h:h if dosya(h) else 0)(md(l,t))
def metinler(l):
    T=[(w[0],'sozcuk') for k in kategori(l) for w in k[2]]+[(w,'sozcuk') for z in zitlar(l) for w in z[:2]]+[(b[2],'sozcuk') for b in ben(l)]+[((ka if l=='ka' else en)(n),'sozcuk') for n in sayilar()]
    T+=[(w,'sozcuk') for f in fiiller(l) for w in (f[4] if l=='ka' else [y for x in f[1:4] for y in x.split(' / ')])]
    T+=[(s[2],'oku') for s in saatler(l)]+[(a[1],'oku') for a in ata(l)]+[(c[0],'oku') for b in ben(l) for c in b[3]]
    T+=[(t[1],'oku') for t in tekerleme(l)]+[(x[0],'oku') for t in tamamla(l) for x in t[2]]
    return list(dict.fromkeys(T))
def veri(l):
    H=lambda t:(lambda h:h if dosya(h) else 0)(md(l,t)); X={x[0]:x for x in Y(f'program/veri/sozluk4_{l}.json')['M']}; f=ka if l=='ka' else en
    return dict(kat=[[k,ad,[[w,t,r,H(w)] for w,t,r in W]] for k,ad,W in kategori(l)],zit=[[a,b,x,y,H(a),H(b)] for a,b,x,y in zitlar(l)],ata=[[k,s,w,t,H(s)] for k,s,w,t in ata(l)],
        ben=[[k,g,w,(X[w][1].split(';')[0] if w in X else (Y(f'program/veri/sozluk_{l}.json').get(w) or ['?'])[0]),X[w][3] if w in X and X[w][3] else 0,H(w),[[a,b,H(a)] for a,b in C]] for k,g,w,C in ben(l)],
        fiil=[[*x[:4],[[w,H(w)] for w in x[4]]] for x in fiiller(l)] if l=='ka' else [[x[0],*[[y,H(y.split(' / ')[0])] for y in x[1:4]],x[4]] for x in fiiller(l)],
        say=[[n,f(n),H(f(n))] for n in sayilar()],saat=[[h,m,t,H(t)] for h,m,t in saatler(l)],
        tek=[[int(t[0]),t[1],t[2],t[3],t[4].split(';'),t[5],H(t[1])] for t in tekerleme(l)],tam=[[k,r,[[a,b,H(a)] for a,b in C]] for k,r,C in tamamla(l)])
if __name__=='__main__':
    for l in('ka','en'):
        T=metinler(l); V=veri(l); print(l,'metin',len(T),'sesi hazır',sum(dosya(md(l,t)) for t,_ in T),{k:len(v) for k,v in V.items()})
        for a in V['ata']: assert a[2] in a[1].replace(',','').replace('.','').split() or a[2] in a[1],a
        print([b[2:5] for b in V['ben'] if b[3]=='?' or b[3][0].isupper()]); print([V['say'][i][1] for i in(0,7,20,21,30,35,40,59,60,78,80,99,100,110,120,-1,-5)]); print([s[2] for s in V['saat'][:12]]+[V['saat'][-1][2],V['saat'][-6][2]])
        for g in V['kat']:
            t=[w[1] for w in g[2]]; d={x for x in t if t.count(x)>1}; d and print(g[0],'aynı anlam',d)
