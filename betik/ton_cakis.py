# Ek ders konuşmalarında aynı sesi paylaşan (ya da sesi olmayan) kişileri listeler: python3 betik/ton_cakis.py
import json,re,collections,glob
D='/home/claude/dil/'; E=json.load(open(D+'ders_ses/ton_ek.json',encoding='utf8')); n=0
for l in('ka','en'):
    c=collections.defaultdict(collections.Counter)
    for f in glob.glob(D+f'diyalog/metin/{l}_[0-9]*.txt'):
        for s in open(f,encoding='utf8'):
            if s[0]=='#':
                for a in s.strip().split('|')[4].split(';'):
                    if '=' in a: k,t=a.split('=')[:2]; c[k][t]+=1
    T={k:v.most_common(1)[0][0] for k,v in c.items()}; T.update(E[l])
    for f in sorted(glob.glob(D+f'dersler/{l}/ek/*.txt')):
        for i,b in enumerate(re.split(r'^@',open(f,encoding='utf8').read(),flags=re.M)):
            k=list(dict.fromkeys(re.findall(r'^kon: ([^:]+): ',b,flags=re.M))); v=[T.get(x) for x in k]
            if len(set(v))<len(v) or None in v: n+=1; print(l,f[-9:-4],i,list(zip(k,v)))
print('SES ÇAKIŞMASI',n)
