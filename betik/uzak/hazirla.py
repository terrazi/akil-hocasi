# GitHub'da ses üretimi için plan: python3 betik/uzak/hazirla.py [parça sayısı=20] → ders_ses/uzak/: iş listeleri (yinelenen ses yok), plan.json (parça → iş satırları), var.txt.gz (hazır seslerin adları)
# YALNIZ kullanıcı onayından sonra gönderilir. Çalıştıran: betik/uzak/calis.sh; geri alan: betik/uzak/al.py
import json,os,gzip,sys,collections,re,hashlib,shutil
N=int(sys.argv[1]) if len(sys.argv)>1 else 20; D='/home/claude/dil/'; Y=D+'ders_ses/'; U=Y+'uzak/'; shutil.rmtree(U,ignore_errors=True); os.makedirs(U); sys.path[:0]=[Y]
S=[l.strip() for l in open(D+'betik/ses_sira.txt',encoding='utf8') if l.strip() and l[0]!='#']; B=set(open(Y+'ses_biten.txt',encoding='utf8').read().split('\n')); K=[l for l in S if l not in B]
from topla import topla; from ton import ton; TN=dict(en=ton('en'),ka=ton('ka')); O={}; R=r"[A-Za-z'’ ,.!?-]+"; md=lambda s:hashlib.md5(s.encode()).hexdigest(); ku=lambda x:(x if x[-1] in '.!?' else x.rstrip(',:;')+'.')
def T(d,k):
    if (d,k) not in O: O[d,k]=topla(d,k)[0]
    return O[d,k]
VAR={k:{f[:-4] for f in os.listdir(p) if f.endswith('.mp3')} for k,p in(('ses',Y+'ses'),('ses_emma',Y+'ses_emma'),('ses_michael',Y+'ses_michael'),('ses_bella',Y+'ses_bella'),('ses_tr',Y+'ses_tr'),('diyalog',D+'diyalog/ses'))}
SN=dict(ensoz=2.9,encum=2.3,ka=6.7,enkis=3.,tr=3.1)   # bir sesin tek çekirdekte süresi (ölçüldü)
G=collections.defaultdict(dict)   # (tür, ses) → {karma: öge}
for l in K:
    t,s,n=l.split()
    if t=='tr': G[t,s].update({h:x for h,x in json.load(open(Y+f'tr_liste_{n}.json',encoding='utf8')).items() if h not in VAR['ses_tr']}); continue
    if t in('ensoz','encum'):
        if n.endswith('.json'): W=json.load(open(Y+n))
        elif t=='ensoz': W=[x for x,k,_ in T('en',n) if (k is None or k not in TN['en']) and len(x)>1 and len(x.split())<=3 and re.fullmatch(R,x)]
        else: W=[x for x,k,_ in T('en',n) if k is None and (len(x.split())>3 or not re.fullmatch(R,x)) and len(x)>1]
        v=VAR['ses' if s=='heart' else 'ses_'+s]
        for x in W:
            h=md('en'+ku(x)+'None')
            if h not in v and h not in G['encum' if t=='ensoz' else 'ensoz',s]: G[t,s].setdefault(h,x)
        continue
    d='ka' if t=='ka' else 'en'
    for x in T(d,n):
        if t=='enkis' and not x[1]: continue
        q=TN[d].get(x[1]) if x[1] else None; q=None if d=='ka' and q in('1.0','1',None) else q
        if d=='en' and q is None: continue   # tek sözcükler ensoz ile
        h=md(d+ku(x[0])+str(q))
        if h not in VAR['ses'] and h not in VAR['diyalog']: G[t,s].setdefault(h,list(x[:3]))
I=[]
for (t,s),o in G.items():
    L=list(o.items()); m=max(1,round(len(L)*SN[t]/1500))   # 25 dakikalık (tek çekirdek) lokmalar
    for i in range(m):
        q=L[i::m]; a=f'uzak/{t}_{s if s!="-" else "0"}_{i:03d}.json'
        if q: json.dump(dict(q) if t=='tr' else [x for _,x in q],open(Y+a,'w',encoding='utf8'),ensure_ascii=False); I.append((SN[t]*len(q),f'{t} {s} {a}'))
P=[[0,[]] for _ in range(N)]
for y,l in sorted(I,key=lambda a:-a[0]): p=min(P,key=lambda a:a[0]); p[0]+=y+80; p[1].append(l)
json.dump([p[1] for p in P],open(U+'plan.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
with gzip.open(U+'var.txt.gz','wt') as f:
    for k,v in VAR.items(): f.write('#'+k+'\n'+'\n'.join(sorted(v))+'\n')
print({k:(len(v),round(len(v)*SN[k[0]]/3600,1)) for k,v in G.items()}); print('ses',sum(map(len,G.values())),'tek çekirdekte saat',round(sum(len(v)*SN[k[0]] for k,v in G.items())/3600),'| lokma',len(I),'parça',N,'dört çekirdekte dakika',round(max(p[0] for p in P)/240))
