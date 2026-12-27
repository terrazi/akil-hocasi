# Denetimde takılan Gürcüce ve Türkçe sesler → GitHub'da yeniden üretim listesi (kaonar/tronar). Eşik: ka fark>.22, tr>.18
import json,glob,gzip,os,hashlib,sys,re
Y='/home/claude/dil/ders_ses/'; sys.path.insert(0,Y); from ton import ton
L={f'{x[0]} {x[1]}':x for x in json.load(gzip.open(Y+'uzak/denet/liste.json.gz','rt'))}; R={}
for f in glob.glob(Y+'kusku_denet/onar_*.json'): R.update(json.load(open(f)))
TN={str(v) for v in ton('ka').values()}; TN|={str(float(v)) for v in TN if re.fullmatch(r'[\d.]+',v)}; md=lambda t:hashlib.md5(t.encode()).hexdigest()
def perde(h,t):
    for u in(t,t+'.',t.rstrip(',:;')+'.'):
        if md('ka'+u+'None')==h: return None
        for q in TN:
            if md('ka'+u+q)==h: return q
    return '?'
K=[];T=[];b=0
for k,v in R.items():
    x=L.get(k)
    if not x: continue
    if x[2]=='ka' and v[0]>.22 and '/' not in x[3]:
        q=perde(x[0],x[3])
        if q=='?': b+=1; continue
        K.append([x[0],x[3],q])
    elif x[2]=='tr' and v[0]>.18: T.append([x[0],x[3],None])
print('denetlenen',len(R),'ka',len(K),'tr',len(T),'perdesi bulunamayan',b)
U=Y+'uzak/'; [os.remove(f) for f in glob.glob(U+'onar3_*')]; P=[]
for i in range(20): json.dump(K[i::20],open(U+f'onar3_ka_{i:02d}.json','w'),ensure_ascii=False); json.dump(T[i::20],open(U+f'onar3_tr_{i:02d}.json','w'),ensure_ascii=False); P.append([f'kaonar 1 uzak/onar3_ka_{i:02d}.json',f'tronar 1 uzak/onar3_tr_{i:02d}.json'])
json.dump(P,open(U+'plan.json','w'),ensure_ascii=False)
