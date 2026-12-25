import re,glob,os,sys
sys.path[:0]=[os.path.dirname(os.path.abspath(__file__))]; from birlestir import satirlar
B=os.path.dirname(os.path.abspath(__file__))+'/'; G=B+'../gorsel/'
def gorsel(x):
    k,a=x.split('/'); return os.path.exists({'foto':G+'kaynak/art/foto/','nesne':G+'kaynak/art/nesne/','kesif':G+'android/app/src/main/assets/kesif/'}[k]+a+'.webp')
def sozluk(d):
    L=set()
    for f in (B+f'../diyalog/metin/{d}_sozluk.txt',B+f'{d}/sozluk.txt'):
        if os.path.exists(f):
            for p in open(f,encoding='utf8').read().replace('\n',';').split(';'):
                if '=' in p: L.add(p.split('=')[0].strip().lower())
    return L
h=0
def hata(*a):
    global h; h+=1; print('HATA',*a)
for d in ('ka','en'):
    L=sozluk(d); harf=set(); eks={}; top=0
    for f in sorted(glob.glob(B+d+'/[abc]*_[0-9]*.txt')+glob.glob(B+d+'/*_ara*.txt')+glob.glob(B+d+'/*_bitirme.txt')):
        ad=os.path.basename(f); bol=None; say={}; ders=[]
        genis=os.path.exists(B+d+'/ek/'+ad)
        for n,l in enumerate(satirlar(d,ad),1):
            y=(ad,n,l[:40])
            if not l: continue
            if l[0]=='#': assert len(l.split('|'))==5,y; continue
            if l.startswith('@@'): bol='unite'; ders.append('Ü'); say['Ü','unite']=0; bek={'@@ara':25,'@@bitirme':40}.get(l,15 if genis else 10); continue
            if l[0]=='@':
                assert len(l.split('|'))==3,y; ders.append(l[2:].split('|')[0]); bol='izle'; continue
            if l in('[dene]','[test]'): bol=l[1:-1]; say[ders[-1],bol]=0; continue
            hed=re.findall(r'\{([^}]*)\}',l); dis=re.sub(r'\{[^}]*\}','',l)
            if bol=='izle':
                t,m=l.split(': ',1)
                if t not in('resim','anlat','soz','harf','orn','kon','oku','kultur','tablo','yanlis'): hata(y,'tür',t)
                if t=='tablo':
                    q=[x.split(';') for x in m.split('|')[1:]]
                    if len(q)<3 or len({len(x) for x in q})!=1: hata(y,'tablo sütun sayısı',[len(x) for x in q])
                if t=='yanlis':
                    if m.count('|')!=2: hata(y,'yanlış alanı')
                    else: hed=re.findall(r'\{([^}]*)\}',m.split('|',1)[1])
                if t=='resim':
                    if not gorsel(m): hata(y,'görsel',m)
                    continue
                if t=='harf':
                    q=m.split('|'); assert len(q)==3,y
                    if d=='ka':
                        harf|=set(q[0]); o=q[2].split(' = ')[0]
                        if set(o)-harf-{' '}: hata(y,'öğrenilmemiş harf',o,set(o)-harf)
                    continue
                if t in('soz','orn','kon','oku'):
                    if t=='kon': m=m.split(': ',1)[1]
                    if t=='soz' and '|' in m:
                        m,g=m.split('|')
                        if not gorsel(g): hata(y,'görsel',g)
                    a,tr=m.rsplit(' = ',1); hed=[a]
                    if d=='ka' and t=='oku':
                        x=set(re.sub(r'[ .,!?:…„“”–-]','',a))-harf
                        if x: hata(y,'öğrenilmemiş harf',x,a)
            else:
                p=l.split('|')
                if len(p)!=5: hata(y,'alan sayısı',len(p)); continue
                t,s,o,w,ac=p; say[ders[-1],bol]+=1; top+=1
                w=[x for x in w.split(';') if x]
                if t in('sec','dinle','resim'):
                    if len(w)!=3 or len({o,*w})!=4: hata(y,'şık',o,w)
                    if t=='resim' and not gorsel(s): hata(y,'görsel',s)
                    if t=='dinle' and not s.startswith('{'): hata(y,'dinle')
                elif t=='sirala':
                    if len(o.strip('{}').split())<3 or any(x.strip('{}') in o.strip('{}').rstrip('.?!').split() for x in w): hata(y,'sırala',o,w)
                elif t=='yaz':
                    if not o.startswith('{'): hata(y,'yaz')
                    if d=='ka' and set(re.sub('[^ა-ჰ]','',o))-harf: hata(y,'yazılacak sözcükte öğrenilmemiş harf',o)
                elif t=='esle':
                    c=[x.split('=') for x in o.split(';')]
                    if len(c)!=4 or len({a for a,_ in c})!=4 or len({b for _,b in c})!=4: hata(y,'eşle')
                else: hata(y,'soru türü',t)
                if not ac: hata(y,'açıklama yok')
            if d=='ka':
                for x in hed:
                    if re.search('[A-Za-z]',x): hata(y,'Latin',x)
                if re.search('[ა-ჰ]',dis) and bol!='izle': hata(y,'süslüsüz Gürcüce',l[:60])
            elif re.search('[ა-ჰ]',l): hata(y,'İngilizce dersinde Gürcüce')
            if re.search('domuz|şarap|ღორ|ღვინ|pork|wine',l.replace('ჯოღორი','').replace('ძოღორი',''),re.I): hata(y,'yasak sözcük')
            for x in hed:
                for w in re.sub(r'[.,!?:…“”"„–]|\.\.\.','',x.replace('___','')).split():
                    if len(w)>1 and w.lower() not in L and w.lower().replace("'",'ʼ') not in L: eks.setdefault(w,y)
        for k in ders:
            if k=='Ü':
                if say['Ü','unite']!=bek: hata(ad,'ünite testi',say['Ü','unite'])
            elif (say.get((k,'dene')),say.get((k,'test')))!=((5,8) if genis else (3,5)): hata(ad,'ders',k,say.get((k,'dene')),say.get((k,'test')))
        print(ad,'ders',len([k for k in ders if k!='Ü']),'soru',top)
    print(d,'harf',len(harf),'sözlükte olmayan',len(eks),sorted(eks))
print('HATA SAYISI',h)
