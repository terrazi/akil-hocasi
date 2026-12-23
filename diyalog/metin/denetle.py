import re,sys,glob
B='/home/claude/dil/diyalog/'; tem=lambda s:re.sub(r'[.,!?“”"]','',s)
R={l.split('|')[0]:l.rstrip().split('|') for l in open(B+'senaryo.txt',encoding='utf8')}
for d in ('ka','en'):
    if not glob.glob(f'{B}metin/{d}_[0-9]*.txt'): continue
    L={}
    for p in open(f'{B}metin/{d}_sozluk.txt',encoding='utf8').read().replace('\n',';').split(';'):
        if '=' in p: a,b=p.split('=',1); L[a.strip()]=b.strip(); son=a.strip()
        elif p.strip(): L[son]+='; '+p.strip()
    K=dict(x.split('=',1) for x in open(f'{B}metin/{d}_kalip.txt',encoding='utf8').read().replace('\n',';').split(';') if '=' in x)
    D=[];eks={};
    for f in sorted(glob.glob(f'{B}metin/{d}_[0-9]*.txt')):
        for n,l in enumerate(open(f,encoding='utf8'),1):
            l=l.rstrip('\n')
            if not l: continue
            if l[0]=='#':
                q=l[2:].split('|'); assert len(q)==5 and q[0] in R,(f,n,l); D.append(dict(id=q[0],k=[x.split('=')[0] for x in q[4].split(';')],s=[])); continue
            kim,r=l.split(': ',1); m,tr=r.rsplit(' = ',1); assert kim in D[-1]['k'],(f,n,kim)
            if d=='ka' and re.search('[A-Za-z]',m): print('LATİN',f,n,m)
            D[-1]['s'].append((kim,m,tr))
            for w in tem(m).split():
                if w not in L and w.lower() not in L: eks.setdefault(w,m)
    T=[tem(m) for x in D for _,m,_ in x['s']]
    print(d,'diyalog',len(D),'replik',len(T),'sözlük',len(L),'eksik sözcük',len(eks)); [print('   ',a,'<',b) for a,b in eks.items()]
    print('   geçmeyen kalıp',[k for k in K if not any(k in t for t in T)])
    for x in D:
        kn={a for a,_,_ in x['s']}; h=R[x['id']]; u=[]
        if len(x['s'])<18: u.append('KISA')
        if kn!=set(x['k']): u.append('konuşmayan var')
        if len(x['k'])!=int(h[2]) and x['id']!='se-kafe': u.append('kişi sayısı '+h[2]+' olmalı')
        print('  ',x['id'],len(x['k']),'kişi',len(x['s']),'replik',*u)
