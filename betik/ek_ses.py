# Derslerde dokunulan tek sözcük, ek, harf ve tablo gözlerinin sesi: düzeyin kendi haritasında bulunmayanlar başka düzeylerin, sözlüğün ve anlatımın seslerinden tamamlanır.
#   ek(l) → ({sade metin: karma}, hiç sesi olmayanlar)     python3 betik/ek_ses.py → sesi olmayanları harita_<dil>_ekses.json'a ve ders_ses/kalan/ iş listelerine yazar (sonra: bash betik/ses_kalan.sh)
import sys,json,re,glob,os,hashlib
D='/home/claude/dil/'; sys.path[:0]=[D+'ders_ses']; import anlatim as A
HR='A-Za-zÀ-ɏა-ჰ'
def sade(t,l): return re.sub(r'\s+',' ',re.sub(r'^-+|-+$','',re.sub(r'[.,!?;:“”„"()…]',' ',t).strip()).strip()).lower()
def parcalar(l,k):
    ka=l=='ka'; O=set()
    def soz(t):
        for w in t.split():
            if not re.search('[ა-ჰ]' if ka else '[A-Za-z]',w): continue
            w=re.sub(f'^[^{HR}]+|[^{HR}]+$','',w)
            if w and not(ka and len(w)==1): O.add(sade(w,l))
    for f in glob.glob(D+f'program/veri/ders/{l}_{k}_*.json'):
        U=json.load(open(f,encoding='utf8'))
        for d in U['dersler']:
            for s in d['izle']:
                if s['t'] in('orn','kon','oku'): soz(re.sub('[{}]','',s['s']))
                for m in re.findall(r'\{([^}]*)\}',s.get('m') or ''): soz(m)
                if isinstance(s.get('r'),list):
                    for r in s['r'][1:]:
                        for c in r:
                            m=re.search(r'\{([^}]*)\}',c)
                            if m and re.search(f'[{HR}]',m[1]) and not(ka and len(sade(m[1],l))==1): O.add(sade(m[1],l))
            for q in d['dene']+d['test']:
                if q['t']=='dinle': O.add(sade(re.sub('[{}]','',q['s']),l))
        for q in U.get('sinav') or []:
            if q['t']=='dinle': O.add(sade(re.sub('[{}]','',q['s']),l))
    O.discard(''); return O
def ek(l):
    M={sade(t,l):h for t,h in A.harita(l).items()}; E={}; Y=set(); var=lambda h: os.path.exists(D+f'ders_ses/ses/{h}.mp3') or os.path.exists(D+f'diyalog/ses/{h}.mp3')
    for k in('a1','a2','b1','b2','c1','c2'):
        H={}
        for f in glob.glob(D+f'ders_ses/harita_{l}_{k}.json')+glob.glob(D+f'ders_ses/harita_{l}_{k}ek*.json'): H.update(json.load(open(f,encoding='utf8')))
        for w in parcalar(l,k):
            if w in H and var(H[w]): continue
            if w in M: E[w]=M[w]
            else: Y.add(w)
    return E,Y
if __name__=='__main__':
    ses={a:{f[:-4] for f in os.listdir(D+'ders_ses/ses'+('' if a=='heart' else '_'+a))} for a in('heart','bella','michael','emma')}
    for l in('ka','en'):
        E,Y=ek(l); Y={w for w in Y if '=' not in w and '___' not in w and not re.search('[ğışçöü]' if l=='en' else '[A-Za-zğışçöü]',w) and not re.search('[+→/]| -|- |[აეიოუ]?-[ა-ჰ]$|^[ა-ჰ]-',w) and not(l=='ka' and len(w)==1)}
        f=D+f'ders_ses/harita_{l}_ekses.json'; H=json.load(open(f)) if os.path.exists(f) else {}
        for w in Y:
            u=w
            if l=='en' and len(w)==1: u=w.upper()
            if l=='ka': u=w.replace('-','')
            H[w]=hashlib.md5((l+u+'.None').encode()).hexdigest()
        json.dump(H,open(f,'w'),ensure_ascii=False); print(l,'tamamlanan',len(E),'sesi olmayan',len(Y),sorted(Y,key=len)[:60])
        S=[w.upper() if l=='en' and len(w)==1 else w.replace('-','') if l=='ka' else w for w in H]
        if l=='ka': json.dump([[w,None,'sozcuk'] for w in S if hashlib.md5((l+w+'.None').encode()).hexdigest() not in ses['heart']],open(D+'ders_ses/kalan/ka_1_000.json','w'),ensure_ascii=False)
        else:
            for a in ses: json.dump([w for w in S if hashlib.md5((l+w+'.None').encode()).hexdigest() not in ses[a]],open(D+f'ders_ses/kalan/ensoz_{a}_001.json','w'),ensure_ascii=False)
