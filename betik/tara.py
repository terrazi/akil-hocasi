# Bütün düzeylerde nitelik taraması: yinelenen soru/tablo/örnek/kültür, uzunluktan ele veren yanıt, yazım. Kullanım: python3 betik/tara.py > /tmp/tara.json özet ekrana
import json,glob,re,collections as C,sys
D='/home/claude/dil/program/veri/ders/'
DZ='a1 a2 b1 b2 c1 c2'.split(); V={}
for f in sorted(glob.glob(D+'*.json')):
    a=f.split('/')[-1][:-5]; V[a]=json.load(open(f))
nrm=lambda s:re.sub(r'[\s“”"„.,!?…]+',' ',s.replace('{','').replace('}','')).strip().lower()
out={}
def sorular(U):
    for d in U['dersler']:
        for b in('dene','test'):
            for i,q in enumerate(d[b]): yield f"{d['no']}/{b}{i+1}",q
    for i,q in enumerate(U.get('sinav',[])): yield f"@@{i+1}",q
for dil in('ka','en'):
    Q=C.defaultdict(list); T=C.defaultdict(list); O=C.defaultdict(list); K=C.defaultdict(list); uz=C.Counter(); top=C.Counter(); ay=[]; SQ=C.defaultdict(list)
    for a,U in V.items():
        if not a.startswith(dil): continue
        dz=a.split('_')[1]
        for y,q in sorular(U):
            k=(q['t'],nrm(q['s']),nrm(q['d']) if q['t']!='esle' else tuple(sorted(nrm(x) for x in q['d'].split(';'))))
            Q[k].append(a+' '+y)
            if q['t'] in('sec','dinle') and len(q['y'])==3:
                L=[len(nrm(x)) for x in q['y']]; d=len(nrm(q['d'])); top[dz]+=1
                if d>max(L)*1.25 and d-max(L)>5: uz[dz]+=1; SQ[a].append((y,q['s'],q['d'],q['y']))
                z=[nrm(q['d'])]+[nrm(x) for x in q['y']]
                if len(set(z))<4: ay.append((a,y,z))
        for d in U['dersler']:
            for s in d['izle']:
                if s['t']=='tablo': T[nrm(s['m'])].append(f"{a} {d['no']}")
                elif s['t'] in('orn','oku','kon'): O[(s['t'],nrm(s['s']))].append(f"{a} {d['no']}")
                elif s['t']=='kultur': K[s['m'][:60]].append(f"{a} {d['no']}")
    out[dil]=dict(Q=[(str(k),v) for k,v in Q.items() if len(v)>1],T=[(k,v) for k,v in T.items() if len(v)>1],O=[(str(k),v) for k,v in O.items() if len(v)>1],K=[(k,v) for k,v in K.items()],uz=SQ,ay=ay)
    print(dil,'yinelenen soru',len(out[dil]['Q']),'tablo adı',len(out[dil]['T']),'örnek/satır',len(out[dil]['O']),'kültür',len(K),'eş seçenek',len(ay))
    print('  uzunluktan ele veren:',{k:f"{uz[k]}/{top[k]}" for k in DZ})
json.dump(out,open('/tmp/tara.json','w'),ensure_ascii=False)
