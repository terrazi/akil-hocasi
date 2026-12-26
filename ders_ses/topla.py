# Ders dosyalarından okunacak parçaları çıkarır: topla(dil,düzey) -> [(metin, kişi|None, tür)], atlanan listesi
import re,glob
B='/home/claude/dil/dersler/'
def temiz(d,t):
    t=re.sub(r'/[^/ ]*[ːəɪʊæɒʌɔɜθðʃʒŋɑ][^/]*/','',t)
    t=t.replace('**','').replace('…','...').strip()
    if d=='ka': t=re.sub(r'(?<=[ა-ჰ])-(?=[ა-ჰ])','',t) if re.search(r'[ა-ჰ]-[ა-ჰ]',t) and ' ' not in t.strip() and t.count('-')>=1 and len(t)<14 and not re.fullmatch(r'([ა-ჰ]+)-\1',t) else t
    return re.sub(r'\s+',' ',t).strip()
def topla(d,k):
    if k.endswith('.json'):   # hazır liste: [[metin, kişi|null, tür]…] (betik/uzak)
        import json; return [tuple(x) for x in json.load(open('/home/claude/dil/ders_ses/'+k,encoding='utf8'))],[]
    if k in('kesif','kesif1'):   # Keşfet: nesne adları, yer adları, yer metinleri
        import importlib.util as iu; m=iu.spec_from_file_location('kveri','/home/claude/dil/kesfet/veri.py'); q=iu.module_from_spec(m); m.loader.exec_module(q); K=[x for x in q.veri(d) if k=='kesif' or x['id'] in('ev-mutfak','se-park','do-ciftlik')]; A=[n[0] for x in K for n in x['n']]+[x['ad'] for x in K]; C=[c[0] for x in K for c in x['c']]; W=[w.strip("'’") for a in C for w in re.sub(r'[.,!?:;]',' ',a).split()]
        return [(t,None,'sozcuk') for t in dict.fromkeys(A)]+[(t,None,'oku') for t in dict.fromkeys(C)]+[(w,None,'sozcuk') for w in dict.fromkeys(W) if len(w)>1 and w not in A],[]
    if k in('yaris','yaris1'):   # Yarışma: sorular ve şıklar, soru sözcükleri (yaris1: deneme sayfasındakiler)
        Q=[]
        for f in sorted(glob.glob(f'/home/claude/dil/yarisma/{d}_[0-9]*.txt')):
            for s in open(f,encoding='utf8'):
                p=s.rstrip('\n').split('|')
                if len(p)==9 and p[0] in '12345': Q.append(p)
        if k=='yaris1': Q=[q for z in '12345' for q in [x for x in Q if x[0]==z][:16]]
        a=lambda x:temiz(d,x.split(' = ')[0]); C=[a(q[2]) for q in Q]; S=[a(x) for q in Q for x in q[3:7]]; W=[w.strip("'’") for c in C for w in re.sub(r'[.,!?:;“”„"()–]',' ',c).split()]
        return [(t,None,'oku') for t in dict.fromkeys(C+S)]+[(w,None,'sozcuk') for w in dict.fromkeys(W) if len(w)>1 and w not in S],[]
    if k=='oyun':   # oyunların sayı, saat, fiil, atasözü, ipucu metinleri (oyunveri/yap.py)
        import importlib.util as iu; m=iu.spec_from_file_location('oyap','/home/claude/dil/oyunveri/yap.py'); q=iu.module_from_spec(m); m.loader.exec_module(q); return [(t,None,r) for t,r in q.metinler(d)],[]
    if k in('oku','oku1'):   # Oku ve dinle bölümünün fıkraları (okuma/fikra_<dil>.txt)
        import sys; sys.path[:0]=['/home/claude/dil/okuma']; import fikra; C=[temiz(d,a) for t in fikra.oku(d)[:12 if k=='oku1' else None] for a,_ in t['c']]; W=[w.strip("'’") for a in C for w in re.sub(r'[.,!?:;“”„"()…–]',' ',a).split()]
        return [(t,None,'oku') for t in dict.fromkeys(C)]+[(w,None,'sozcuk') for w in dict.fromkeys(W) if len(w)>1 and w not in C],[]
    if k=='hdek':   # yalnız anlatımda geçen ek ve parçalar (anlatim.py, hdek_ka.txt)
        import json; return [(t,None,'sozcuk') for t in json.load(open(f'/home/claude/dil/ders_ses/hdek_{d}.json'))],[]
    if k=='soz':   # sözlükte olup derslerde tek başına okunmayanlar (sozluk/ses_liste.py)
        import json; return [(temiz(d,t),None,'sozcuk') for t in json.load(open(f'/home/claude/dil/ders_ses/soz_{d}.json'))],[]
    O=[];seen=set();at=[]
    def ek(t,kim,tur):
        t=temiz(d,t)
        if not t or (t,kim) in seen: return
        if tur!='soru':   # programdaki kural (uygulama.js ses, ders.js oku): kenar tireleri okunmaz; ok ve artıyla ayrılan bölümler tek tek okunur; İngilizcede Türkçe harf sadeleşir
            if tur in('orn','oku','kon') and re.search(r'^[–—]|[–—]$',t): return ek(re.sub(r'^[–—\s]+|[–—\s]+$','',t),kim,tur)
            if re.search('[+→]| / ',t) and '=' not in t and '___' not in t:
                for q in re.split(r'\s*[+→]\s*|\s+/\s+',t): q and ek(q,kim,tur)
                if ' / ' not in t or re.search('[+→]',t): seen.add((t,kim)); return
            if d=='en' and tur in('soz','orn','oku','kon') and re.search('[ğışçöüĞİŞÇÖÜ]',t) and '3. biçim' not in t:
                t=t.translate(str.maketrans('ğıçöüĞİÇÖÜ','gicouGICOU')).replace('ş','sh').replace('Ş','Sh')
                if (t,kim) in seen: return
        seen.add((t,kim)); harf=re.findall(r'[ა-ჰ]' if d=='ka' else r'[A-Za-z0-9]',t)
        if '___' in t or not harf or len(harf)<2 or t[0] in '-–' or t[-1] in '-–' or re.search('[+→=]',t) or (d=='ka' and re.search(r'[A-Za-zçğıöşü]',t)) or (d=='en' and re.search('[ğışçöüĞİŞ]',t)): at.append((t,tur)); return
        O.append((t,kim,tur))
    ek_=re.fullmatch(r'([abc][12])ek(\d\d)?',k)   # a1ek01: yalnız dersler/<dil>/ek/a1_01.txt
    for f in sorted(glob.glob(f'{B}{d}/ek/{ek_[1]}_{ek_[2] or "*"}.txt' if ek_ else f'{B}{d}/{k}_*.txt')):
        for s in open(f,encoding='utf8'):
            s=s.rstrip('\n'); m=re.match(r'(soz|orn|oku|kon): (.*?) = ',s)
            if m:
                q=m[2]; kim=None
                if m[1]=='kon': kim,q=q.split(': ',1)
                ek(q,kim,m[1])
                if m[1]!='soz' or ' ' in q:
                    for w in re.sub(r'[.,!?:;“”„"()…]',' ',q).split(): ek(w.strip("'’"),None,'sozcuk')
            elif re.match('(tablo|yanlis|anlat|kultur): ',s):   # tablo hücreleri, doğru biçim, anlatımdaki örnekler
                t_=s.split(': ',1)[0]; q=s.split(': ',1)[1]; q=q.split('|',1)[1].rsplit('|',1)[0] if t_=='yanlis' else q
                for q in re.findall(r'\{(.*?)\}',q): ek(q,None,'sozcuk' if ' ' not in q else 'orn')
            elif re.match(r'(sec|dinle|resim|sirala|yaz|esle)\|',s):
                p=s.split('|')
                for q in re.findall(r'\{(.*?)\}','|'.join(p[1:4])): ek(q,None,'soru')
    return O,at
if __name__=='__main__':
    import sys,collections
    for d in('ka','en'):
        O,at=topla(d,sys.argv[1]); print(d,len(O),collections.Counter(x[2] for x in O),'atlanan',len(at),[a[0] for a in at][:70])
