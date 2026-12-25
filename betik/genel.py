import re,glob,collections,random
import os
T=('sec','dinle','resim','sirala','yaz','esle')
for l in ('ka','en'):
    seen=collections.defaultdict(list); n=0; longest=0; mc=0; dup=[]; near=0; ratio=[]
    badopt=[]
    lev=collections.Counter(); levn=collections.Counter()
    for f in sorted(glob.glob(l+'/[abc]*.txt')):
        for i,s in enumerate(open(f),1):
            s=s.rstrip('\n')
            p=s.split('|')
            if p[0] in T and len(p)>=4:
                n+=1; seen[(p[0],p[1],p[2])].append(f'{os.path.basename(f)}:{i}')
                if p[0] in('sec','dinle','resim') :
                    o=[x.strip() for x in p[3].split(';')]
                    if p[2].strip() in o or len(set(o))<len(o): badopt.append((f,i,s[:120]))
                    if p[0]!='resim':
                        mc+=1; k=os.path.basename(f)[:2]; levn[k]+=1
                        if len(p[2])>max(map(len,o)): longest+=1; lev[k]+=1
    print(l,n,'secmeli',mc,'en uzun dogru',longest, {k:f'{lev[k]*100//levn[k]}%' for k in levn})
    d={k:v for k,v in seen.items() if len(v)>1 and k[0]!='esle'}
    print(' yinelenen',len(d)); 
    for k,v in list(d.items())[:45]: print('  ',k[0],k[1][:70],'|',k[2][:40],v)
    print(' kotu secenek',len(badopt)); print(*badopt[:20],sep='\n')
