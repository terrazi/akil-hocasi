# Keşfet verisi: veri(dil) → [{id,ad,tr,kat,r,n:[[ad,Türkçe,çokgen]],c:[[cümle,Türkçe]]}]   (kaynak: r.js bölgeleri, mekan*.txt, ka_nesne.txt, ka_yer.txt, ek_yer.txt)
import json,re,collections
D='/home/claude/dil/'; KAT={'x':'Ev','ev':'Ev','ok':'Okul','se':'Şehir','ul':'Ulaşım','do':'Doğa','dz':'Deniz','hv':'Hayvanlar','sp':'Spor','sa':'Sanat ve eğlence','is':'Meslekler','ku':'Kutlamalar','mv':'Mevsimler','uz':'Uzay','yi':'Yiyecek','gi':'Giyim','mu':'Müzik','ma':'Masal','vu':'Sağlık'}
SAHNE={('ev-mutfak','cup'):'fincan',('ev-calisma','pen'):'tükenmez kalem',('ev-calisma','pencil'):'kurşun kalem',('se-avm','planter'):'çiçeklik'}   # aynı sahnede iki ayrı nesneye aynı Türkçe ad düşmesin
def cumle(t): return [x.strip() for x in re.findall(r'[^.!?]+[.!?]+',t)]
def yalin(b): return re.sub(r'\s*\([^)]*\)','',b).strip()
def veri(l):
    s=open(D+'r.js',encoding='utf8').read(); K,_=json.JSONDecoder().raw_decode(s[s.index('{'):]); S=set(json.load(open(D+'kesfet/etiket.json'))); M={}
    for f in [D+f'mekan{i}.txt' for i in range(1,6)]:
        for x in open(f,encoding='utf8'): p=x.rstrip('\n').split('|'); M[p[0]]=(p[1],p[2],p[6],p[7])
    for x in open(D+'kesfet/ek_yer.txt',encoding='utf8'): p=x.rstrip('\n').split('|'); M[p[0]]=tuple(p[1:5])
    Y={p[0]:p[1:] for p in (x.rstrip('\n').split('|') for x in open(D+'kesfet/ka_yer.txt',encoding='utf8'))}; N=dict(x.split('=',1) for x in open(D+'kesfet/ka_nesne.txt',encoding='utf8').read().split(';')); O=[]
    TRD={'tentelier':'tenteler','ayakkabıları':'ayakkabılar','sırt çantaları':'sırt çantaları'}
    for k,v in K.items():
        tr,en,tt,et=M[k]; n=[]
        for w,o in v['n'].items():
            if w not in S or not o.get('p'): continue
            o=dict(o,tr=SAHNE.get((k,w),o['tr'])); t=TRD.get(o['tr'],o['tr']); a=w if l=='en' else yalin(N.get(w+'|'+o['tr']) or N[w]); P=o['p'] if isinstance(o['p'][0][0],list) else [o['p']]; n.append([a,yalin(t) or t,[[[round(q[0],1),round(q[1],1)] for q in c] for c in P if len(c)>2]])
        ad,m=(en,et) if l=='en' else Y[k]; A,B=cumle(m),cumle(tt)
        O.append(dict(id=k,ad=ad,tr=tr,kat=KAT[k.split('-')[0]],r=v['r'],n=n,c=[[a,b] for a,b in zip(A,B)] if len(A)==len(B) else [[m,tt]]))
    return O
if __name__=='__main__':
    for l in('ka','en'): V=veri(l); print(l,len(V),'nesne',sum(len(x['n']) for x in V),'farklı',len({n[0] for x in V for n in x['n']}),'en az',min((len(x['n']),x['id']) for x in V),'cümle sayısı tutmayan',[x['id'] for x in V if len(x['c'])==1 and x['c'][0][1].count('.')>1]); print(collections.Counter(x['kat'] for x in V))
