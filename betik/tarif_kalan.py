# Word'deki resim tariflerinden hangileri hâlâ gerekli: aynı Türkçe anlamdaki sözcüklerden (iki dil) resmi olmayan kaldı mı? → gorsel/tarif/kalan.json
import json,re,collections
D='/home/claude/dil/'; DZ=['a1','a2','b1','b2','c1','c2']; K=lambda t:t.replace('I','ı').replace('İ','i').lower().strip()
A=collections.defaultdict(lambda:dict(var=0,yok=[],dz=9))
for l in('ka','en'):
    s=open(D+f'program/cikti/veri/sozluk4_{l}.js',encoding='utf8').read()
    for x in json.loads(s[s.index('{'):s.rindex('}')+1])['M']:
        for p in {K(re.sub(r'\([^)]*\)','',y)) for y in re.split('[,;/]',x[1])}-{''}:
            a=A[p]
            if x[3]: a['var']+=1
            else: a['yok'].append(l+':'+x[0]); a['dz']=min(a['dz'],DZ.index(x[2]) if x[2] in DZ else 6)
R=[]; print('kod sayfa kare  gerekli  hiç resmi yok  sözlükte yok')
for b in json.load(open(D+'gorsel/tarif/hepsi.json',encoding='utf8')):
    if b['kod'] not in 'N M E Z K D'.split(): continue
    n=g=h=y=0
    for s in b['s']:
        for ad,t in s['w']:
            n+=1; a=A.get(K(re.sub(r'\([^)]*\)','',ad)))
            if not a: y+=1; continue
            if a['yok']: g+=1; h+=not a['var']; R.append([ad,t,b['kod'],s['k'],s['b'],a['dz'],a['var'],a['yok']])
    print(b['kod'],len(b['s']),n,g,h,y)
json.dump(R,open(D+'gorsel/tarif/kalan.json','w'),ensure_ascii=False)
C=collections.Counter((r[2],r[5]) for r in R if not r[6]); print(sorted(C.items()))
