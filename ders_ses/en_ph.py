# Bütün İngilizce yazılar için Kokoro ses yazımı: uzak/tam/ph.json.gz {yazı: [Amerikan, İngiliz]}   (yerelde bir kez; GitHub'da spaCy gerekmez)
import sys,json,gzip,time; sys.path.insert(0,'/home/claude/dil/ders_ses'); import es_yap as Y, kok
from multiprocessing import Pool
def bir(t):
    try: r=Y.yazim(t); return t,[r['us'],r['gb']]
    except Exception as e: return t,[repr(e)[:80],None]
if __name__=='__main__':
    L=json.load(gzip.open(Y.__file__.replace('es_yap.py','uzak/denet/liste.json.gz'),'rt')); T={x[3] for x in L if x[2]=='en'}
    for a in('heart','bella'): T|=set(json.load(open(f'/home/claude/dil/ders_ses/uzak/denet/zorla_{a}.json')))
    T=sorted(T); t0=time.time()
    with Pool(2) as p: R=dict(p.imap_unordered(bir,T,64))
    k=[t for t,r in R.items() if r[1] is None or any(not x or set(x)-set(kok.TK) for x in r)]; print(len(R),'sorunlu',len(k),[(t,R[t]) for t in k[:25]],round(time.time()-t0)); print('en uzun',max(len(r[0]) for r in R.values() if r[1]),sum(len(r[0])>450 for r in R.values()))
    json.dump(R,gzip.open('/home/claude/dil/ders_ses/ph.json.gz','wt',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
