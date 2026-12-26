# Kuşkulu sözcük onarımını GitHub'a hazırlar: python3 betik/uzak/onar_hazirla.py [parça=20] → ders_ses/uzak/ (kusku_liste.json, kusku_<ad>.json'dan). Sonra yedekle.sh işi başlatır (kullanıcının 26.12 17:53 onayladığı ses üretimi düzeni)
import json,os,gzip,sys,shutil
N=int(sys.argv[1]) if len(sys.argv)>1 else 20; Y='/home/claude/dil/ders_ses/'; U=Y+'uzak/'; shutil.rmtree(U,ignore_errors=True); os.makedirs(U); I=[]
for ad in('heart','bella','michael','emma'):
    W=json.load(open(Y+('kusku_liste.json' if ad=='heart' else f'kusku_{ad}.json')))
    m=-(-len(W)//56)
    for i in range(m): a=f'uzak/onar_{ad}_{i:03d}.json'; json.dump(W[i::m],open(Y+a,'w'),ensure_ascii=False); I.append((len(W[i::m]),f'enonar {ad} {a}'))
P=[[0,[]] for _ in range(N)]
for y,l in sorted(I,key=lambda a:-a[0]): p=min(P,key=lambda a:a[0]); p[0]+=y; p[1].append(l)
json.dump([p[1] for p in P],open(U+'plan.json','w'),indent=0); open(U+'GONDER','w').close()
with gzip.open(U+'var.txt.gz','wt') as f: f.write('#ses\n')
print('sözcük',sum(y for y,_ in I),'lokma',len(I),'en dolu parça',max(p[0] for p in P))
