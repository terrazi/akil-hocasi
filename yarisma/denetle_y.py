import glob,re,collections
for d in('ka','en'):
    S=[];say=collections.Counter()
    for f in sorted(glob.glob(f'{d}_[0-9]*.txt')):
        for n,l in enumerate(open(f,encoding='utf8'),1):
            l=l.strip()
            if not l or l[0]=='#': continue
            q=l.split('|'); assert len(q)==9,(f,n,len(q)); assert q[0] in '12345',(f,n)
            for x in q[2:7]: assert x.count(' = ')==1,(f,n,x)
            s=[x.split(' = ')[0].strip() for x in q[3:7]]; assert len(set(s))==4,(f,n,'aynı şık')
            t=[x.split(' = ')[1].strip() for x in q[3:7]]; assert len(set(t))==4,(f,n,'aynı Türkçe')
            if d=='ka' and re.search('[A-Za-z0-9]',''.join(x.split(' = ')[0] for x in q[2:7])): print('LATİN/RAKAM',f,n,q[2])
            u=[len(x) for x in s]
            if u[0]>1.7*max(u[1:]): print('doğru şık çok uzun',f,n,s)
            S.append(q[2].split(' = ')[0]); say[q[0]]+=1
    print(d,len(S),'soru',dict(sorted(say.items())),'yinelenen',[x for x,c in collections.Counter(S).items() if c>1])
