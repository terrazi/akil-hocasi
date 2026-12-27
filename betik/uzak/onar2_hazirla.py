# İkinci sözcük onarımı (27.12, kullanıcı 08:06 "hata ihtimalini minimum yap"): yazısı tam tutmayan bütün İngilizce sözcükler, dört ses → ders_ses/uzak/. python3 betik/uzak/onar2_hazirla.py [parça=20]; sonra yedekle.sh işi başlatır
import json,os,gzip,sys,shutil,glob
N=int(sys.argv[1]) if len(sys.argv)>1 else 20; Y='/home/claude/dil/ders_ses/'; U=Y+'uzak/'; shutil.rmtree(U,ignore_errors=True); os.makedirs(U); I=[]
for ad in('heart','bella','michael','emma'):
    R={}; ek='' if ad=='heart' else '_'+ad
    for i in(0,1):
        f=Y+f'rapor_en_sozcuk{ek}_{i}.json'
        if os.path.exists(f):
            for w,v in json.load(open(f)).items():
                if w not in R or v[0]<R[w]: R[w]=v[0]
    S={}; [S.update(json.load(open(f))) for f in glob.glob(Y+('kusku/' if ad=='heart' else f'kusku_{ad}/')+'secim_*.json')]
    W=sorted(w for w,q in R.items() if q>.05 and not (w in S and min(S[w][0],S[w][2])<=.02)); json.dump(W,open(Y+f'onar2_{ad}.json','w'),ensure_ascii=False)
    m=-(-len(W)//48); print(ad,len(W),'sözcük')
    for i in range(m): a=f'uzak/onar2_{ad}_{i:03d}.json'; json.dump(W[i::m],open(Y+a,'w'),ensure_ascii=False); I.append((len(W[i::m]),f'enonar2 {ad} {a}'))
for ad in('heart','bella','michael','emma'):   # cümleler: yazısı tutmayanlar
    R={}; ek='' if ad=='heart' else '_'+ad
    for i in(0,1):
        f=Y+f'rapor_en_cumle{ek}_{i}.json'
        if os.path.exists(f):
            for w,v in json.load(open(f)).items():
                if w not in R or v[0]<R[w]: R[w]=v[0]
    W=sorted(w for w,q in R.items() if q>.05); json.dump(W,open(Y+f'onar2c_{ad}.json','w'),ensure_ascii=False); m=-(-len(W)//48); print(ad,len(W),'cümle')
    for i in range(m): a=f'uzak/onar2c_{ad}_{i:03d}.json'; json.dump(W[i::m],open(Y+a,'w'),ensure_ascii=False); I.append((len(W[i::m]),f'enonar2c {ad} {a}'))
P=[[0,[]] for _ in range(N)]
for y,l in sorted(I,key=lambda a:-a[0]): p=min(P,key=lambda a:a[0]); p[0]+=y; p[1].append(l)
json.dump([p[1] for p in P],open(U+'plan.json','w'),indent=0); open(U+'GONDER','w').close()
with gzip.open(U+'var.txt.gz','wt') as f: f.write('#ses\n')
print('sözcük',sum(y for y,_ in I),'lokma',len(I),'en dolu parça',max(p[0] for p in P))
