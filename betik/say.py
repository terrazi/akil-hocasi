import glob
M=[];W=set();top=0
for f in sorted(glob.glob('/home/claude/dil/mekan*.txt')):
    for l in open(f,encoding='utf8'):
        p=l.rstrip('\n').split('|')
        if len(p)>=8: M.append(p); w=p[5].split(); top+=len(w); W|=set(w)
from collections import Counter
print(len(M),len({p[0] for p in M}),'eleman',top,'farkli',len(W)); print(Counter(p[3] for p in M))
