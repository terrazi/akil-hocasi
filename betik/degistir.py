# python3 degistir.py ka b1 dosya : satır "ünite:satırno|yeni yanlışlar" ya da "ünite:satırno|=yeni doğru|yeni yanlışlar"
import sys,os
l,k,d=sys.argv[1:4]; n=0
for s in open(d,encoding='utf8'):
    s=s.rstrip('\n')
    if not s.strip(): continue
    a,b=s.split('|',1); u,i=a.split(':'); f=f'/home/claude/dil/dersler/{l}/{k}_{u}.txt'; L=open(f,encoding='utf8').read().split('\n'); p=L[int(i)-1].split('|'); assert p[0] in('sec','dinle'),(s,p)
    if b.startswith('='): c,b=b[1:].split('|',1); p[2]=c
    y=[q.strip() for q in b.split(';')]; assert len(y)==len(p[3].split(';')),(s,p[3]); assert p[2] not in y and len(set(y))==len(y),s
    p[3]=';'.join(y); L[int(i)-1]='|'.join(p); open(f,'w',encoding='utf8').write('\n'.join(L)); n+=1
print('değişen',n)
