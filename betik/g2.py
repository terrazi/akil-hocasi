import re,glob,os,collections
pat=re.compile(r'(domuz|şara[pb]|\brakı|votka|sarhoş|içki|meyhane|ღვინ|ღორ|ლუდ|არაყ|მთვრალ|\bwine|\bbeer|\bpigs?\b|\bpork|\bham\b|\bbacon|\bdrunk|whisk|1f437|1f377|1f37a|1f943|\bintihar|\btabanca|\bcinayet)',re.I)
for f in sorted(glob.glob('*/*_*.txt')):
    for i,s in enumerate(open(f),1):
        m=pat.search(s)
        if m: print(f,i,m.group(0),'::',s.strip()[:230])
print('--- ka İngilizce')
for f in sorted(glob.glob('ka/*_*.txt')):
    for i,s in enumerate(open(f),1):
        if re.search('İngiliz|ingiliz',s): print(f,i,s.strip()[:200])
print('--- agir uzunluk')
for l in('ka','en'):
    c=collections.Counter();t=collections.Counter();sh=collections.Counter()
    ic=0
    for f in glob.glob(l+'/[abc]*.txt'):
        k=os.path.basename(f)[:2]
        for s in open(f):
            p=s.rstrip('\n').split('|')
            if p[0] in('sec','dinle') and len(p)>=4:
                o=[len(x) for x in p[3].split(';')]; t[k]+=1
                if len(p[2])>=1.25*max(o) and len(p[2])-max(o)>=5:c[k]+=1
    print(l,{k:(c[k],t[k],f'{c[k]*100//t[k]}%') for k in sorted(t)}, sum(c.values()))
print('--- ayni unite/ayni sinav icinde yinelenen')
for f in sorted(glob.glob('*/[abc]*_*.txt')):
    d=collections.defaultdict(list)
    for i,s in enumerate(open(f),1):
        p=s.split('|')
        if p[0] in('sec','dinle','resim','sirala','yaz') : d[(p[0],p[1],p[2])].append(i)
    for k,v in d.items():
        if len(v)>1: print(f,v,k)
