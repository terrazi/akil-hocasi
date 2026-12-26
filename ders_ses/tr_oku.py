# Türkçe anlatım satırını okunacak parçalara ayırır.
#   bol(metin) → [[ekrandaki uzunluk, tür, okunacak]]   tür: 'tr' (Türkçe okunur) | 'hd' (hedef dilin kendi sesiyle) | '' (okunmaz)
#   uzunlukların toplamı metnin uzunluğudur; ekranda okunan bölüm bununla vurgulanır.
# tr(metin) → Türkçe sese verilecek düz yazı: sayılar, yıllar, düzeyler, kısaltmalar, işaretler, yabancı adlar
import re,os
AD=dict(l.strip().split('=') for l in open(os.path.dirname(os.path.abspath(__file__))+'/tr_ad.txt',encoding='utf8') if '=' in l and l[0]!='#')
BIR=['','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz']; ON=['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan']
def sayi(n):
    if n==0: return 'sıfır'
    o=[]
    for b,ad in((10**9,'milyar'),(10**6,'milyon'),(1000,'bin')):
        if n>=b: q=n//b; o+=([sayi(q)] if not(b==1000 and q==1) else [])+[ad]; n%=b
    if n>=100: o+=([BIR[n//100]] if n>=200 else [])+['yüz']; n%=100
    return ' '.join(x for x in o+[ON[n//10],BIR[n%10]] if x)
SIRA={'bir':'birinci','iki':'ikinci','üç':'üçüncü','dört':'dördüncü','beş':'beşinci','altı':'altıncı','yedi':'yedinci','sekiz':'sekizinci','dokuz':'dokuzuncu','on':'onuncu','yirmi':'yirminci','otuz':'otuzuncu','kırk':'kırkıncı','elli':'ellinci','altmış':'altmışıncı','yetmiş':'yetmişinci','seksen':'sekseninci','doksan':'doksanıncı','yüz':'yüzüncü','bin':'bininci','sıfır':'sıfırıncı'}
def sira(n): w=sayi(n).split(); return ' '.join(w[:-1]+[SIRA.get(w[-1],w[-1]+'uncu')])
ROMA={'II':2,'III':3,'IV':4,'V':5,'VI':6,'VII':7,'VIII':8,'IX':9,'XI':11,'XII':12,'XIV':14,'XVI':16,'XVIII':18}
HARF=dict(A='a',B='be',C='ce',D='de',E='e',F='fe',G='ge',H='he',I='ı',J='je',K='ke',L='le',M='me',N='ne',O='o',P='pe',Q='kü',R='re',S='se',T='te',U='u',V='ve',W='dabılyu',X='iks',Y='ye',Z='ze')
IPA=re.compile(r'/[^/ ]*[ːəɪʊæɒʌɔɜθðʃʒŋɑ][^/]*/')
def tr(t,ilk=True,son=True):   # ilk/son: parça tümcenin başı/sonu mu (değilse sonuna virgül: ses düşmesin)
    t=IPA.sub(' ',t); t=re.sub('[ʼ’‘]',"'",t).replace('“',' ').replace('”',' ').replace('"',' ')
    t=re.sub(r"(?<=[a-zçğıöşü])\s+'(?=[a-zçğıöşü])","'",t)
    t=re.sub(r'\b(ör|örn)\.','örneğin',t); t=re.sub(r'\bvb\.','ve benzeri',t); t=re.sub(r'\bSt\. (?=Peters)','Sen ',t); t=re.sub(r'\bProf\.','profesör',t); t=re.sub(r'\bDr\.? ','doktor ',t); t=re.sub(r'(?<=\d) m\b',' metre',t); t=re.sub(r"(?<=\d) cm\b",' santimetre',t); t=re.sub(r'(?<=\d) km\b',' kilometre',t)
    t=re.sub(r'\b(I{2,3}|IV|VI{1,3}|IX|XI{1,2}|XIV|XVI{0,3})\.(?= )',lambda m:sira(ROMA.get(m[1],0)),t); t=re.sub(r'(?<=George )III\b','üçüncü',t); t=re.sub(r'(?<=Artemis )II\b','iki',t)
    t=re.sub(r"\b([ABC])([12])(?=\b|')('?)",lambda m:HARF[m[1]]+' '+BIR[int(m[2])]+m[3],t)       # A1'in → a bir'in
    t=re.sub(r'(?<=\d) ?× ?(?=\d)',' çarpı ',t); t=re.sub(r'(?<=\d)[–-](?=\d{4}\))',', ',t); t=re.sub(r'(?<=\d)[–-](?=\d)',' ile ',t); t=t.replace('½',' buçuk').replace('41°','kırk bir derece').replace('°',' derece')
    t=re.sub(r'(?<=[\d)]) = (?=\d)',' eşittir ',t)
    t=re.sub(r'(?<!\d)(\d{1,3})((?:\.\d{3})+)(?!\d)',lambda m:m[1]+m[2].replace('.',''),t)                         # 2.000 → 2000
    t=re.sub(r'\b(\d{1,2})\.(\d\d)\b',lambda m:sayi(int(m[1]))+(' '+sayi(int(m[2])) if int(m[2]) else ''),t)          # saat 3.10
    t=re.sub(r'\b(\d+),(\d+)\b',lambda m:sayi(int(m[1]))+' virgül '+sayi(int(m[2])),t)
    t=re.sub(r'(^|(?<=[ (,;:·]))(\d{1,2})\) ',lambda m:' '+sayi(int(m[2]))+', ',t)                                         # 1) … sıralama
    t=re.sub(r"\b(\d+)\.(?= (?:[a-zçğıöşü]|Yüzyıl|DİZİ))",lambda m:sira(int(m[1])),t)                                       # 12. yüzyıl
    t=re.sub(r"\b(\d+)'(?=[a-zçğıöşü])",lambda m:sayi(int(m[1])),t); t=re.sub(r'\d+',lambda m:' '+sayi(int(m[0]))+' ',t)         # 1864'te → … dörtte
    t=re.sub(r"(?<=[a-zçğıöşü])  ?'","'",t); t=re.sub(r"\b(bir|iki)'(?=[a-zçğıöşü])",r'\1',t)
    t=re.sub(r"[A-Za-zÇĞİÖŞÜçğıöşüáâäæèéëîóûĩũū]+",lambda m:AD.get(m[0],m[0]).replace('.',' '),t)
    t=re.sub(r'\b[A-ZÇĞİÖŞÜ]{2,}\b',lambda m:m[0][0]+m[0][1:].replace('I','ı').replace('İ','i').lower(),t)                          # BÜYÜK → Büyük
    t=re.sub(r'(?<![A-Za-zÇĞİÖŞÜçğıöşü\'])([A-NP-Z])(?![A-Za-zÇĞİÖŞÜçğıöşü\'])',lambda m:HARF.get(m[1],m[1]),t)                       # tek harf (O adıl sayılır)
    t=re.sub(r'(?<=\d )£',' sterlin',t); t=re.sub(r' ?\+ ?',' artı ',t); t=re.sub(r'\s*(→|←|↔|↗|↘|=|>|·| / |//|;| – |—)\s*',', ',t); t=re.sub(r'(?<=\w)/(?=\w)',', ',t); t=t.replace('/',', ').replace('…',' ').replace('...',' ')
    t=re.sub(r'(?<=[a-zçğıöşü])[–-](?=[a-zçğıöşü])',' ',t); t=re.sub(r'(?<![\w])[-–]|[-–](?![\w])',' ',t); t=re.sub('[-–]',' ',t); t=re.sub(r'[()\[\]]',', ',t)
    t=re.sub(r'\s+',' ',t); t=re.sub(r' (?=[,.;:!?])','',t); t=re.sub(r'([,:;])[,;: ]*(?=[,.;:!?])','',t); t=re.sub(r'([.!?])[,;:]+',r'\1',t); t=re.sub(r',(?=\S)',', ',t)
    t=re.sub(r"^[\s,.;:!?'+]+",'',t).strip(" '")
    if not re.search('[A-Za-zÇĞİÖŞÜçğıöşü]',t): return ''
    if t[-1] in ',:;': t=t[:-1]+(',' if not son else '.')
    elif t[-1] not in '.!?': t+='.' if son else ','
    return t[0].upper().replace('İ','İ') + t[1:] if ilk and t[0]!='i' else ('İ'+t[1:] if ilk else t)
KA=re.compile(r'[ა-ჰ][ა-ჰ -]*[ა-ჰ]|[ა-ჰ]')
def bol(m):
    P=[]
    for q in re.split(r'(\{[^}]*\})',m):
        if not q: continue
        if q[0]=='{': P.append([len(q),'hd',q[1:-1]]); continue
        i=0
        for k in KA.finditer(q):
            if k.start()>i: P.append([k.start()-i,'ham',q[i:k.start()]])
            P.append([k.end()-k.start(),'hd',re.sub(r'(?<=[ა-ჰ])-(?=[ა-ჰ])','',k[0])]); i=k.end()
        if i<len(q): P.append([len(q)-i,'ham',q[i:]])
    # Türkçe parçalar tümcelere bölünür
    O=[]
    for j,(n,t,x) in enumerate(P):
        if t!='ham': O.append([n,t,x]); continue
        S=re.split(r'(?<=[a-zçğıöşüâîû0-9)”"’][.!?:]) (?=[A-ZÇĞİÖŞÜ“"(0-9])|(?<=[.!?][”")]) (?=[A-ZÇĞİÖŞÜ“"(0-9])',x); S=[s+' ' for s in S[:-1]]+[S[-1]]
        # "12. yüzyıl", "1. Tümceyi" gibi sayıdan sonra bölme
        T=[]
        for s in S:
            if T and re.search(r'(^|[ (:])\d+\. $',T[-1]): T[-1]+=s
            else: T.append(s)
        for k,s in enumerate(T):
            ilk=k>0 or j==0 or bool(O and O[-1][1]=='tr' and O[-1][2][-1] in '.!?'); son=k<len(T)-1 or j==len(P)-1 or bool(re.search(r'[.!?][”")]?\s*$',s)); o=tr(s,ilk,son); O.append([len(s),'tr' if o else '',o])
    return O
if __name__=='__main__':
    for a in ("1864ʼte Tiflisʼte doğdu; 12. yüzyıldan kalma 5 kitap buldu (1658–1725).","{What's}, {Where's}: C1ʼin 3. dersi. 2.000 metre, saat 3.10.","Türkçedeki “-miş” gibi. Shakespeareʼin “III. Richard” oyunu 1.728 kişi izledi.","37 = 20 + 17 → {x}. 1) Oku. 2) Yaz."):
        B=bol(a); assert sum(b[0] for b in B)==len(a); print([b[1:] for b in B])
