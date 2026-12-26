# Dört İngilizce okuyucunun raporlarından okunuşu kuşkulu sözcükleri ayıklar → ders_ses/kusku_liste.json (heart), kusku_<ad>.json. Daha önce onarımı denenmiş olanlar listeye girmez. Sonra: betik/onar_sira.sh, betik/onar_koy.py
import sys,json,os,glob
Y='/home/claude/dil/ders_ses/'; sys.path.insert(0,Y); from en_kusku import ipa,uz
from concurrent.futures import ThreadPoolExecutor
IP={}
def hep(L):
    L=[x for x in dict.fromkeys(L) if x not in IP]
    with ThreadPoolExecutor(4) as H:
        for x,y in zip(L,H.map(lambda t:ipa([t])[0],L)): IP[x]=y
for ad in('heart','bella','michael','emma'):
    e='' if ad=='heart' else '_'+ad; R={}
    for i in(0,1):
        f=Y+f'rapor_en_sozcuk{e}_{i}.json'
        if os.path.exists(f):
            for w,v in json.load(open(f)).items():
                if w not in R or v[0]<R[w][0]: R[w]=v
    D={w for f in glob.glob(Y+f'kusku{e}/onar_*.json') for w in json.load(open(f))}
    K=[w for w,v in R.items() if v[0]>.05 and w not in D]; hep(K+[R[w][1] or 'x' for w in K])
    F=sorted(((round(uz(IP[w],IP[R[w][1] or 'x'])/max(1,len(IP[w])),2),w,R[w][1]) for w in K),reverse=True); S=[w for p,w,h in F if p>.12]
    json.dump(S,open(Y+('kusku_liste.json' if ad=='heart' else f'kusku_{ad}.json'),'w'),ensure_ascii=False)
    print(ad,'rapor',len(R),'yazısı tutmayan',len(K),'okunuşu kuşkulu',len(S),'| önce denenen',len(D),'|',', '.join(f'{w}→{h}' for p,w,h in F[:14]))
