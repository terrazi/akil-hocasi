import re,json,os,collections
D='/home/claude/dil/'
def oku(l):
    T=[]
    for i,s in enumerate(open(D+f'okuma/fikra_{l}.txt',encoding='utf8'),1):
        s=s.rstrip('\n')
        if not s: continue
        if s[0]=='#': p=s[2:].split('|'); assert len(p)==5,(i,s); T.append(dict(id=p[0],dz=p[1].lower(),ad=p[2],tr=p[3],r='foto/'+p[4],c=[],q=[]))
        elif s[0]=='?': p=s[2:].split('|'); assert len(p)==4,(i,s); T[-1]['q'].append(p)
        else: a,b=s.rsplit(' = ',1); T[-1]['c'].append((a,b))
    return T
if __name__=='__main__':
    for l in('ka','en'):
        T=oku(l); print(l,len(T),dict(collections.Counter(t['dz'] for t in T)),'cümle',sum(len(t['c']) for t in T)); S=json.load(open(D+f'program/veri/sozluk_{l}.json')); rx=r"[ა-ჰ]+(?:-[ა-ჰ]+)*" if l=='ka' else r"[A-Za-z]+(?:['ʼ’-][A-Za-z]+)*"; yok={}
        assert len({t['id'] for t in T})==len(T)
        for t in T:
            if not os.path.exists(D+f'gorsel/kaynak/art/{t["r"]}.webp'): print('resim yok',t['id'],t['r'])
            if len(t['q'])!=2: print('soru',t['id'],len(t['q']))
            for a,b in t['c']:
                for w in re.findall(rx,a):
                    if w not in S and w.lower() not in S: yok.setdefault(w if l=='ka' else w.lower(),a)
        print(len(yok),' | '.join(yok))
