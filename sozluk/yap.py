# Dört sözlüğün verisi: program/veri/sozluk4_ka.json, sozluk4_en.json
#  M: [[madde, anlam, düzey, resim|0, ses|0, [[biçim, anlam]…], [[cümle, Türkçe, ses]…]]…] (yabancı dilin alfabesine göre sıralı)
#  T: [[Türkçe madde, [M sırası…]]…] (Türkçe alfabeye göre sıralı)
import json,re,glob,os,hashlib,collections
D='/home/claude/dil/'; DZ=['a1','a2','b1','b2','c1','c2']; TRS='aâbcçdefgğhıiîjklmnoöpqrsştuüûvwxyz'
dosya=lambda h: h and any(os.path.exists(D+p+h+'.mp3') for p in('ders_ses/ses/','diyalog/ses/'))
def tr_kucuk(s): return s.replace('I','ı').replace('İ','i').lower()
def tr_sira(s): return [TRS.find(c)+1 if c in TRS else 0 for c in re.sub(r'^[^a-zçğıöşü]+','',tr_kucuk(s).translate(str.maketrans('âîû','aiu')))]
def bol(a):
    """anlamı ayrı Türkçe karşılıklara böler; ayraç içi açıklama atılır"""
    d='';L=[];p=0
    for c in a:
        p+=c=='('; 
        if c in ',;' and not p: L.append(d); d=''
        else: d+=c
        p-=c==')'
    L.append(d); O=[]
    for x in L:
        x=re.sub(r'\s*\([^)]*\)\s*',' ',x).strip(' .…'); x=re.sub(r'\s+',' ',x)
        if x and len(x)<=40 and x not in O: O.append(x)
    return O
ISIM=set('gelecek yiyecek içecek giyecek yakacak açacak silecek alacak verecek kadı kedi yedi şimdi hindi kendi cadı ordu altı alıntı çıtırtı şırıltı yıkıntı uğultu parti penaltı anahtar adımı altın matematik melodi parodi komedi trajedi deneyim eğitim kahvaltı vadi varsayım anlatım ayrılmaz aritmetik görüntü sıkıntı rastlantı tutum yardım akıntı etik martı anlatı toplantı üzüntü gezinti istatistik yaratı esin mantık anlaşılmaz unutulmaz verilemez görünmez yaramaz kesin sanatı tatlı bakım adım'.split())
def fiil(l,w,a):
    """Türkçesi çekimli fiil mi (bitirdi, geliyorum, gidesin)? Böyle Gürcüce biçimler aranır ve sözlükte bulunur; harf listesinde ve oyunlarda çıkmaz"""
    if l!='ka': return False
    x=re.sub(r'\([^)]*\)','',a).split(',')[0].split(';')[0].strip().split(); x=x[-1].lower() if x else ''
    if len(x)<4 or x in ISIM or re.search(r'(ლი|რი)$',w) and re.search(r'm[ıiuü]ş$',x): return False
    if re.search(r'[ıiuü]yor(um|sun|uz|sunuz|lar)?$|[ae]c[ae](ğım|ğim|ksın|ksin|ğız|ğiz|ksınız|ksiniz|klar|kler)$|[ae]s[ıi]n([ıi]z)?$|[ae]y[ıi]m$|[ae]l[ıi]m$|[^aeıioöuü ]s[ıiuü]n$|olsun$|s[ıiuü]nl[ae]r$|[dt][ıiuü]n[ıiuü]z$|[ıiuüae]r(s[ıiuü]n|s[ıiuü]n[ıiuü]z)$|m[ae]z$|m[ıiuü]ş[ıiuü]m$',x): return True
    if re.search(r'[ae]c[ae]k$|[aeıiuü]r([ıiuü]m|[ıiuü]z|l[ae]r)$',x): return w[-1] in 'სვბთნ'
    if re.search(r'(d|t)[ıiuü](m|n|k|lar|ler)?$',x): return w[-1] in 'აოსნთდე'
    if w[-1]=='თ' and re.search(r'[ıiuü]n([ıiuü]z)?$',x) and x not in('yakın','için','geceleyin'): return True
    return w[-1] in 'სვბ' and bool(re.search(r'[aeıiuü]r$',x))
def birlestir(a,b):
    """ders anlamına okuma sözlüğündeki farklı anlamı ekler"""
    n=lambda t: re.sub(r'\W','',re.sub(r'\([^)]*\)','',t).lower()); P=[n(x) for x in re.split('[,;]',a)]; E=[]
    for x in re.split('[,;]',b):
        x=x.strip(); q=n(x)
        if q and not x[:1].isupper() and '…' not in x and '...' not in x and not any(q in y or y in q for y in P if y) and len(x)<=28: E.append(x); P.append(q)
    return a+(', ' if ';' not in a else '; ')+', '.join(E) if E and len(a)+len(', '.join(E))<=64 else a
def yap(l):
    S=json.load(open(D+f'program/veri/sozluk_{l}.json')); G='ა-ჰ' if l=='ka' else "A-Za-zé'"; EL={}
    for p in open(D+f'sozluk/kok_{l}.txt',encoding='utf8').read().strip().split(';'): a,b=p.split('=',1); EL[a.strip()]=b.strip()
    HR={}
    for k in DZ:
        for t,h in json.load(open(D+f'ders_ses/harita_{l}_{k}.json')).items(): HR.setdefault(t,h)
    # konuşan kişilerin adları (özel ad ayıklamak için), sözcük satırları, cümleler
    DY={};AD=set();SOZ={};CUM=[];DUZ={}
    rx=r"[ა-ჰ]+(?:-[ა-ჰ]+)*" if l=='ka' else r"[A-Za-z]+(?:['ʼ’-][A-Za-z]+)*"; ku=(lambda w:w) if l=='ka' else (lambda w:w.lower())
    for f in glob.glob(D+f'diyalog/metin/{l}_[0-9]*.txt'):
        for s in open(f,encoding='utf8'):
            if s[0]=='#':
                sv=s.split('|')[1].strip().lower()
                for a in s.strip().split('|')[4].split(';'):
                    q=a.split('=')
                    if q[1][:1].isupper() and (l=='ka' or q[0]==q[1]): AD.add(q[0])
            elif ': ' in s:
                for w in re.findall(rx,s.split(': ',1)[1].rsplit(' = ',1)[0]):
                    if ku(w) not in DY or DZ.index(sv)<DZ.index(DY[ku(w)]): DY[ku(w)]=sv
    for k in DZ:
        for f in sorted(glob.glob(D+f'program/veri/ders/{l}_{k}_*.json')):
            t=open(f,encoding='utf8').read()
            for w in re.findall(rx,t): DUZ.setdefault(ku(w),k)
            for d in json.loads(t)['dersler']:
                for s in d['izle']:
                    if s['t']=='soz': SOZ.setdefault(s['s'],(s['a'],s.get('g'),k))
                    elif s['t'] in('orn','kon','oku'):
                        if s.get('k'): AD.add(s['k'])
                        h=HR.get(s['s'].strip()+'|'+s.get('k','')) or HR.get(s['s'].strip())
                        if 2<=len(s['s'].split())<=9 and dosya(h): CUM.append((k,s['s'].strip(),s['a'],h))
    for w,k in DY.items(): DUZ.setdefault(w,k)
    kok={};ANL={}
    for w,v in S.items():
        if len(v)<2: continue
        m=re.match(r"([%s -]+?)\s*(?:\((.*?)\)|[+,].*)?$"%G,v[1])
        if m and not re.search(r'[a-zçğıöşü]',m[1] if l=='ka' else ''):
            a=m[1].strip(' -'); 
            if a and a!=w: kok[w]=a
            if m[2] and a: ANL.setdefault(a,collections.Counter())[m[2]]+=1
    M={}
    def ekle(w,a,g=None,k=None):
        w=w.strip(); a=a.strip()
        if w in M:
            if g and not M[w]['g']: M[w]['g']=g
            return
        if not w or re.search(r"[–/…?!.,;:()\"=+→]|\d",w) or l=='ka' and re.search(r"[ʼ’'](n|d|t|y|s|l)",a) and a[:1].isupper() or len(w.split())>3 or l=='en' and re.search(r"['’ʼ]",w): return
        if l=='ka' and re.match(r'[ა-ჰ]{1,2}-|(.)\1*$',w) or w in('wine','ANKARA'): return
        if '(ad)' in a or 'soyadı' in a or w in AD and a[:1].isupper(): return
        M[w]=dict(a=a,g=g,k=k or DUZ.get(ku(w)),b={},c=[])
    for w,(a,g,k) in SOZ.items(): 
        if w not in kok: ekle(w,birlestir(a,S[w][0]) if w in S else a,g,k)
    for w,v in S.items():
        if w not in kok and w not in M: ekle(w,v[0])
    for r in dict.fromkeys(kok.values()):
        a=EL.get(r) or (S[r][0] if r in S else None) or (ANL[r].most_common(1)[0][0] if r in ANL else None)
        if a: ekle(r,a,(SOZ.get(r) or (0,None))[1])
    # aynı kökün anlamı ders satırında çekimli verilmişse kök anlamı öne alınır
    for w,r in kok.items():
        if r in M and w!=r: M[r]['b'][w]=S[w][0]
        k=DUZ.get(ku(w))
        if r in M and k and (not M[r]['k'] or DZ.index(k)<DZ.index(M[r]['k'])): M[r]['k']=k
        if r in M and w in SOZ and SOZ[w][1] and not M[r]['g']: M[r]['g']=SOZ[w][1]
    if l=='en':   # başta gereksiz a/an/the olmasın (kullanıcı, 25.12)
        for w in ['a cold','a cough','a temperature','the best','the worst','the rich','the reason why','a guilty conscience','a late bloomer','a sore throat']:
            x=M.pop(w,None); y=w.split(' ',1)[1]
            if x and y not in M: M[y]=x
    for s_ in open(D+f'sozluk/duzelt_{l}.txt',encoding='utf8'):
        a,b=s_.strip().split('=',1)
        if a in M: M[a]['a']=b
        else: print('düzeltmede yok',a)
    for w in list(M):   # ოთხმოცდახუთ ~ ოთხმოცდახუთი
        if l=='ka' and w+'ი' in M and M[w]['a'].split(',')[0]==M[w+'ი']['a'].split(',')[0]: M[w+'ი']['b'][w]=M[w]['a']; M.pop(w)
        elif M[w]['a'].startswith('burada: '): M[w]['a']=M[w]['a'][8:]
    if l=='en':   # yalnız büyük/küçük harfi farklı ikizler
        for w in [w for w in M if w!=w.lower() and w.lower() in M]: M.pop(w)
    yer={}
    for w,x in M.items():
        for b in [w]+list(x['b']): yer.setdefault(ku(b),w)
    kul=collections.Counter()
    for k,t,a,h in CUM:
        for w in dict.fromkeys(re.findall(rx,t)):
            r=yer.get(ku(w))
            if r and len(M[r]['c'])<2 and not any(c[0]==t for c in M[r]['c']): M[r]['c'].append([t,a,h]); kul[t]+=1
    ses=lambda w: next((h for h in(HR.get(w),HR.get(ku(w)),hashlib.md5((l+w+'.None').encode()).hexdigest()) if dosya(h)),0)
    if l=='en':   # özel adlar büyük harfle
        for w in 'monday tuesday wednesday thursday friday saturday sunday january february march_ april june july august september october november december easter'.split():
            if w in M and w.capitalize() not in M: M[w.capitalize()]=M.pop(w)
        BH=collections.Counter(w for f in glob.glob(D+'program/veri/ders/en_*.json') for w in re.findall(rx,open(f,encoding='utf8').read())); ADk={a.lower() for a in AD}
        for w in list(M):
            if w==w.lower() and ' ' not in w and M[w]['a'][:1].isupper():
                if w in ADk: M.pop(w); continue
                b=w[0].upper()+w[1:]
                if (BH[b]>BH[w] or M[w]['a'].lower()==w) and b not in M: M[b]=M.pop(w)
    # resim bağları: sozluk/resim_bag.txt (Türkçe ilk anlam = görsel; dil:sözcük = görsel ya da -)
    BG={}; ZG={}
    for s_ in open(D+'sozluk/resim_bag.txt',encoding='utf8'):
        s_=s_.strip()
        if s_ and s_[0]!='#':
            a,g=s_.rsplit('=',1); (ZG if re.match('(ka|en):',a) else BG)[a]=g
    for w,x in M.items():
        z=ZG.get(l+':'+w)
        if z: x['g']=None if z=='-' else z
        elif not x['g']: x['g']=BG.get(re.split(r'[,;]',x['a'])[0].strip())
    L=sorted(M,key=(lambda w:w) if l=='ka' else (lambda w:(w.lower(),w)))
    O=[[w,M[w]['a'],M[w]['k'] or '',M[w]['g'] or 0,ses(w),[[b,a] for b,a in list(M[w]['b'].items())[:14]],M[w]['c'],int(fiil(l,w,M[w]['a']))] for w in L]
    T={}; MAS=set(kok.values())
    for i,w in enumerate(L):
        for a in bol(M[w]['a']):
            if l=='ka' and w in MAS and w[-1]=='ა' and re.search(r'[a-zçğıöşü](ma|me)$',a) and not re.search(r'(deme|elma|yama|sarma|dolma)$',a): a+='k'
            T.setdefault(a,[]).append(i)
    TK=sorted(T,key=lambda s:(tr_sira(s),s)); R=dict(M=O,T=[[t,T[t]]+([1] if all(O[i][7] for i in T[t]) else []) for t in TK]); json.dump(R,open(D+f'program/veri/sozluk4_{l}.json','w'),ensure_ascii=False,separators=(',',':'))
    print(l,'madde',len(O),'çekimli',sum(x[7] for x in O),'Türkçe madde',len(TK),'resimli',sum(bool(x[3]) for x in O),'sesli',sum(bool(x[4]) for x in O),'örnekli',sum(bool(x[6]) for x in O),'biçim',sum(len(x[5]) for x in O),dict(collections.Counter(x[2] or '-' for x in O)),round(os.path.getsize(D+f'program/veri/sozluk4_{l}.json')/1e6,2),'MB'); return R
if __name__=='__main__':
    import random; random.seed(3)
    for l in('ka','en'):
        R=yap(l); print([x[:2] for x in random.sample([x for x in R['M'] if x[7]] or R['M'],40)]); print([x[:2] for x in random.sample([x for x in R['M'] if not x[7] and l=='ka' and x[0][-1] in 'სთნ'] or R['M'],30)]); print([(x[0],[R['M'][i][0] for i in x[1]]) for x in random.sample(R['T'],30)])
