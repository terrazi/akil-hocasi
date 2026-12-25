import re,sys
o=open('/tmp/o.txt').read(); m=set(re.findall(r"[ა-ჰ]+|[A-Za-z'’-]+",o))
for l,p in(('ka',r'[ა-ჰ]+'),('en',r"[A-Za-z'’-]+")):
    w=set()
    for n in sys.argv[1:]:
        for ln in open(f'{l}/{n}.txt'):
            x=re.match(r'(?:soz|orn|oku|kon): (.*?) = ',ln)
            if x:w|=set(re.findall(p,x[1]))
            elif '|' in ln:
                f=ln.split('|')
                if len(f)>2 and f[0] in('sec','dinle','sirala','esle','yaz'): w|=set(re.findall(p,' '.join(re.findall(r'\{(.*?)\}',f[2]))))
    print(l,' '.join(sorted(w&m)))
