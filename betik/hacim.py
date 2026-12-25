import re,glob,os,collections
for l in('ka','en'):
    tot=collections.OrderedDict(); seen=set()
    for k in('a1','a2','b1','b2','c1','c2'):
        c=collections.Counter(); ch=0
        for f in sorted(glob.glob(f'{l}/{k}_*.txt')):
            for s in open(f):
                s=s.rstrip('\n'); T=[]
                m=re.match(r'(soz|orn|oku|kon): (.*?) = ',s)
                if m: T=[m[2].split(': ',1)[-1] if m[1]=='kon' else m[2]]
                elif re.match(r'(sec|dinle|resim|sirala|yaz|esle)\|',s):
                    p=s.split('|'); T=re.findall(r'\{(.*?)\}','|'.join(p[1:4]))
                elif s.startswith(('anlat:','kultur:')): T=[]
                for t in T:
                    t=t.strip()
                    if '___' in t or not t: continue
                    if t not in seen: seen.add(t); c['soz' if len(t.split())<=3 else 'cumle']+=1; ch+=len(t)
        print(l,k,dict(c),'harf',ch,'~dk',round(ch/14/60))
