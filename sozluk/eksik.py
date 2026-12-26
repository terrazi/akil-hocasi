# Resmi olmayan sözcükler: hangi Türkçe anlam hangi dilde resimsiz. python3 sozluk/eksik.py → sozluk/eksik.json {türkçe:{en:[…],ka:[…],b:bölüm}}
import json,sys
sys.path.insert(0,'sozluk'); from yap import bol
S={l:json.load(open(f'program/veri/sozluk4_{l}.json')) for l in('en','ka')}
V={l:{} for l in S}; Y={l:{} for l in S}
for l in S:
    for m in S[l]['M']:
        for i,a in enumerate(bol(m[1])): (V if m[3] else Y)[l].setdefault(a.lower(),[]).append((m[0],m[2],i,m[3]))
if __name__=='__main__':
    R={};b='';tam=0;yok=[]
    for s in open('gorsel/tarif2/hepsi.txt'):
        if s[0]=='#': b=s[2:].split('|')[0]; continue
        for a in s.split('|')[0].split(' + '):
            a=a.strip()
            if not a: continue
            e={l:[x[0] for x in Y[l].get(a,[]) if x[2]==0] for l in S}; v={l:[(x[0],x[3]) for x in V[l].get(a,[])] for l in S}
            if e['en'] or e['ka']: R[a]=dict(e,b=b,var=v)
            elif v['en'] or v['ka']: tam+=1
            else: yok.append(a)
    json.dump(R,open('sozluk/eksik.json','w'),ensure_ascii=False,indent=0)
    print('tamam',tam,'eksik',len(R),'sözlükte bulunamayan',len(yok),yok[:60])
