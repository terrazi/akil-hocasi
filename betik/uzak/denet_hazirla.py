# Paketteki BÜTÜN seslerin (268.770) bağımsız denetimi için liste: karma, ses no, dil, okunması gereken yazı → ders_ses/uzak/denet.json.gz
import json,glob,struct,hashlib,collections,re,sys,gzip,os
D='/home/claude/dil/'; Y=D+'ders_ses/'; sys.path[:0]=[Y]; from ton import ton; from ka_metin import oku_metni
b=open(D+'kabuk/yapi/program/ses.dzn','rb').read(); n=struct.unpack('>I',b[8:12])[0]; K=[(b[12+24*i:28+24*i].hex(),b[28+24*i],int.from_bytes(b[29+24*i:32+24*i],'big'),int.from_bytes(b[32+24*i:36+24*i],'big')) for i in range(n)]
T={}; md=lambda t:hashlib.md5(t.encode()).hexdigest()
for d in('ka','en'):
    for f in glob.glob(Y+f'harita_{d}_*.json'):
        for k,h in json.load(open(f)).items(): T.setdefault(h,(d,k.split('|')[0]))
TR=json.load(open(Y+'tr_liste.json')); G={k[0] for k in K}; eks={k[0] for k in K if k[0] not in T and k[1]!=4}
S={}   # geri kalan (diyalog, sözlük, yarışma…): program verisindeki bütün yazılardan karma hesaplanır
def gez(o,d):
    if isinstance(o,str):
        if len(o)<700: S.setdefault(d,set()).add(o)
    elif isinstance(o,list): [gez(x,d) for x in o]
    elif isinstance(o,dict): [(gez(k,d),gez(v,d)) for k,v in o.items()]
for f in glob.glob(D+'program/cikti/veri/*'):
    s=open(f,encoding='utf8').read(); i=min([x for x in(s.find('{'),s.find('[')) if x>=0] or [0]); a=re.search(r'_(ka|en)',os.path.basename(f))
    try: o=json.loads(s) if s[0] in '[{' else json.loads(s[s.index('(')+1:s.rindex(')')].split(',',1)[1])
    except Exception:
        try: o=json.loads(s[i:s.rindex(s[i]=='{' and '}' or ']')+1])
        except Exception as e: print('okunamadı',f[-30:],s[:80]); continue
    for d in([a[1]] if a else ['ka','en']): gez(o,d)
P={'ka':{'None'}|{str(v) for v in ton('ka').values()}|{str(float(v)) for v in ton('ka').values() if v},'en':{'None'}|{str(i) for i in range(54)}}
for d in('ka','en'):
    A=set()
    for t in S[d]: A|={t,t.strip(),t.rstrip(',:;')+'.',t+'.'}; A|={w+'.' for w in re.sub(r'[.,!?“”";:…()„]',' ',t).split()}|{w for w in t.split()}
    for p in P[d]:
        for t in A:
            h=md(d+t+p)
            if h in eks and h not in T: T[h]=(d,t)
kal=[k for k in K if (k[0] not in T if k[1]!=4 else k[0] not in TR)]; print('ses',len(K),'metni bulunamayan',len(kal),collections.Counter(k[1] for k in kal))
if __name__=='__main__':
    L=[[h,s,'tr' if s==4 else T[h][0],TR[h] if s==4 else (oku_metni(T[h][1]) if T[h][0]=='ka' else T[h][1]),l,y] for h,s,l,y in K if (h in TR if s==4 else h in T)]
    json.dump([list(x) for x in kal],open('/tmp/kar/kal.json','w')); os.makedirs(Y+'uzak_denet',exist_ok=True)
    with gzip.open(Y+'uzak_denet/liste.json.gz','wt',encoding='utf8') as f: json.dump(L,f,ensure_ascii=False,separators=(',',':'))
    c=collections.Counter(); [c.update({x[2]+str(x[1]):x[4]}) for x in L]; print({k:round(v/1e6) for k,v in c.items()},os.path.getsize(Y+'uzak_denet/liste.json.gz')//10**6,'MB')
