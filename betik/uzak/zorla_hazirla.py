# Okunuşu kökten yanlış olanlar (/, yıl, saat, para, tarih, tire…): denetime gerek yok, dört seste baştan üretilir. uzak/denet/zorla_<ses>.json; diyalog ve Gürcüce olanlar yerelde (zorla_yerel.json)
import json,gzip,re,sys,hashlib,os,shutil
Y='/home/claude/dil/ders_ses/'; sys.path.insert(0,Y); from en_metin import oku_metni; import ka_metin
import runpy; q=runpy.run_path('/home/claude/dil/betik/uzak/denet_hazirla.py'); T=q['T']; K=q['K']; TR=q['TR']
s=lambda t:re.sub(r'[“”"]','"',t.replace('’',"'").replace('ʼ',"'")).replace('…','...').strip(); md=lambda x:hashlib.md5(x.encode()).hexdigest(); u=lambda t:t if t[-1] in '.!?' else t.rstrip(',:;')+'.'
ay=lambda t:re.sub(r'[^a-z0-9,;/–—£%&¾]','',s(t).lower()); Z={0:[],1:[],2:[],3:[]}; D=[]; A=[]
for h,no,l,y in K:
    if no==4:
        if h in TR: A.append([h,no,'tr',TR[h],l,y])
        continue
    if h not in T: continue
    d,t=T[h]
    if d=='ka':
        o=ka_metin.oku_metni(t)
        if '/' in t: D.append([h,'ka',t,o])
        else: A.append([h,no,'ka',o,l,y])
        continue
    if ay(t)!=ay(oku_metni(t)) or re.fullmatch(r'\d+(st|nd|rd|th|s)?\.?',t.strip()):
        if h==md5(('en'+u(t)+'None')) if False else h==md('en'+u(t)+'None'): Z[no].append(t)
        else: D.append([h,'en',t,oku_metni(t)])
    else: A.append([h,no,'en',t,l,y])
U=Y+'uzak/denet/'; shutil.rmtree(U,ignore_errors=True); os.makedirs(U); H=['heart','bella','michael','emma']
for n in Z: Z[n]=sorted(set(Z[n]),key=len); json.dump(Z[n],open(U+f'zorla_{H[n]}.json','w'),ensure_ascii=False); print(H[n],len(Z[n]))
S={'ka':0,'tr':1,'en':2}; A.sort(key=lambda x:(S[x[2]],x[4],x[0],x[1]))
with gzip.open(U+'liste.json.gz','wt',encoding='utf8') as f: json.dump(A,f,ensure_ascii=False,separators=(',',':'))
json.dump(D,open(Y+'zorla_yerel.json','w'),ensure_ascii=False); print('denetlenecek',len(A),'yerelde',len(D),[x[1:] for x in D if x[1]=='en'][:40]); print(Z[0][::60])
