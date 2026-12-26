# Bütün metinleri baştan tarar, dosyası olmayan sesleri ders_ses/kalan/ içine iş listesi olarak yazar → bash betik/ses_kalan.sh. (ses_biten.txt'ye bakmaz: ders metni sonradan değişmiş olabilir)
import json,hashlib,glob,os,re,sys
sys.path[:0]=['/home/claude/dil/ders_ses']; from topla import topla; from ton import ton
D='/home/claude/dil/'; Y=D+'ders_ses/'; TN={d:ton(d) for d in('ka','en')}; R=r"[A-Za-z'’ ,.!?-]+"; md=lambda s:hashlib.md5(s.encode()).hexdigest(); ku=lambda x:(x if x[-1] in '.!?' else x.rstrip(',:;')+'.')
VAR={k:{f[:-4] for f in os.listdir(p) if f.endswith('.mp3')} for k,p in(('ses',Y+'ses'),('emma',Y+'ses_emma'),('michael',Y+'ses_michael'),('bella',Y+'ses_bella'),('diy',D+'diyalog/ses'))}
M=[f'{k}' for k in('a1','a2','b1','b2','c1','c2','oku','kesif','yaris')]; S=[l.split()[-1] for l in open(D+'betik/ses_sira.txt',encoding='utf8') if l.strip() and l[0]!='#']; E=sorted({k for k in S if re.fullmatch(r'[abc][12]ek\d\d',k)}); G={}
for d in('ka','en'):
    for k in M+E:
        for t,kim,_ in topla(d,k)[0]:
            q=TN[d].get(kim) if kim else None
            if d=='ka' and q in('1.0','1',None): q=None
            h=md(d+ku(t)+str(q))
            if d=='ka' or q is not None:
                if h not in VAR['ses'] and h not in VAR['diy'] and (d=='ka' or kim): G.setdefault('ka_0' if d=='ka' else 'enkis_0',{})[h]=[t,kim,_]
                continue
            if len(t)<2: continue
            tek=kim is None and len(t.split())<=3 and re.fullmatch(R,t); tek=tek or (len(t.split())<=3 and re.fullmatch(R,t))
            for ad in('heart','bella','michael','emma'):
                if h not in VAR['ses' if ad=='heart' else ad]: G.setdefault(('ensoz_' if tek else 'encum_')+ad,{})[h]=t
for f in glob.glob(Y+'kalan/*.json'): os.remove(f)
for a,o in G.items(): json.dump(list(o.values()),open(Y+f'kalan/{a}_000.json','w'),ensure_ascii=False)
print({a:len(o) for a,o in G.items()}); print({a:[x if isinstance(x,str) else x[0] for x in list(o.values())[:25]] for a,o in G.items()})
