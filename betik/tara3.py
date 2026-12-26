# Sözlüğe göre iki doğru seçenek; aynı derste/ünitede yinelenen soru; kültür konusu benzerliği
import json,glob,re,os,collections as C
nrm=lambda s:re.sub(r'[\s“”"„.,!?…]+',' ',s.replace('{','').replace('}','')).strip().lower()
S={d:json.load(open(f'program/veri/sozluk_{d}.json')) for d in('ka','en')}
print({d:(type(S[d]).__name__,len(S[d]),list(S[d].items())[:2] if isinstance(S[d],dict) else S[d][:2]) for d in S})
def anlam(d,w):
    v=S[d].get(w) or S[d].get(w.lower()); 
    if not v: return set()
    t=v if isinstance(v,str) else v[0] if isinstance(v,(list,tuple)) else str(v)
    t=re.sub(r'\([^)]*\)','',t); return {nrm(x) for x in re.split(r'[,;/]',t) if x.strip()}
cift=[]; ayni=[]
for f in sorted(glob.glob('program/veri/ders/*.json')):
    a=os.path.basename(f)[:-5]; dil=a[:2]; U=json.load(open(f)); G=C.defaultdict(list)
    for d in U['dersler']+[{'no':'@@','dene':[],'test':U.get('sinav',[])}]:
        for b in('dene','test'):
            for i,q in enumerate(d[b]):
                y=f"{d['no']}/{b}{i+1}"
                if q['t']!='esle': G[(q['t'],nrm(q['s']),nrm(q['d']))].append(y)
                if q['t'] in('sec','dinle') and len(q['y'])==3:
                    m=re.fullmatch(r'\{([^}]+)\}( ne demektir\?| nedir\?| hangisidir\?| sözcüğünün anlamı nedir\?)?',q['s'].strip())
                    if m:   # hedef sözcük → Türkçe seçenekler
                        A=anlam(dil,m[1].strip('.!?'))
                        for w in q['y']:
                            if nrm(w) in A: cift.append((a,y,q['s'],q['d'],w))
                    m=re.match(r'“([^”]+)”',q['s'])
                    if m:   # Türkçe → hedef seçenekler
                        t=nrm(m[1])
                        for w in q['y']:
                            if t in anlam(dil,w.strip('{}').strip('.!?')): cift.append((a,y,q['s'],q['d'],w))
    for k,v in G.items():
        if len(v)>1: ayni.append((a,k,v))
print('ÇİFT DOĞRU?',len(cift)); [print('  ',*x,sep=' | ') for x in cift]
json.dump(ayni,open('/tmp/ayni.json','w'),ensure_ascii=False)
def ic(v): return [x for x in v if not x.startswith('@@')]
g=[x for x in ayni if len(ic(x[2]))>1]; print('ünite içinde iki derste aynı',len(g),'ders–ünite testi',len(ayni)-len(g)); [print('  ',x[0],x[1],x[2]) for x in g]
