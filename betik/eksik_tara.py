# Dokununca "sözlükte yok" diyen sözcükler: bütün ders + diyalog + fıkra + yarışma metinleri. python3 betik/eksik_tara.py
import json,re,glob,collections
D='/home/claude/dil/'
RX=dict(ka=r"[ა-ჰ]+(?:-[ა-ჰ]+)*",en=r"[A-Za-zÀ-ɏ]+(?:['ʼ’-][A-Za-zÀ-ɏ]+)*")
def hepsi(l):
    for f in sorted(glob.glob(D+f'program/veri/ders/{l}_*.json')): yield f.split('/')[-1][:-5],open(f,encoding='utf8').read(),'json'
    for f in sorted(glob.glob(D+f'diyalog/metin/*{l}*')): yield f.split('/')[-1],open(f,encoding='utf8').read(),'txt'
    for f in glob.glob(D+f'okuma/fikra_{l}.txt')+sorted(glob.glob(D+f'yarisma/{l}_*.txt')): yield f.split('/')[-1],open(f,encoding='utf8').read(),'txt'
def bul(l,S,w):
    if w in S or w.lower() in S or w[:1].upper()+w[1:] in S: return 1
    if l=='ka': return 0
    m=re.match(r"(.+)['’ʼ]s$",w)
    if m and (m[1] in S or m[1].lower() in S): return 1
    return 2 if 'A'<=w[0]<='Z' else 0
if __name__=='__main__':
    for l in('ka','en'):
        S=json.load(open(D+f'program/veri/sozluk_{l}.json',encoding='utf8')); Y=collections.defaultdict(list); O=collections.Counter()
        for ad,t,tur in hepsi(l):
            P=re.findall(r'\{([^{}"\[\]]*)\}',t) if tur=='json' else []
            if tur=='json':
                def gez(x):
                    if isinstance(x,str):
                        if l=='ka': P.append(x)
                    elif isinstance(x,list): [gez(y) for y in x]
                    elif isinstance(x,dict): [gez(y) for y in x.values()]
                gez(json.loads(t))
            else: P=[t] if l=='ka' else [z.split('=')[0] for z in t.split('\n') if '=' in z]
            for p in P:
                for w in re.findall(RX[l],p):
                    r=bul(l,S,w)
                    if not r: Y[w].append(ad)
                    elif r==2: O[w]+=1
        print(l,'yok',len(Y),sorted(Y.items(),key=lambda a:-len(a[1]))[:0]); print('; '.join(f'{w}({len(v)} {v[0]})' for w,v in sorted(Y.items(),key=lambda a:-len(a[1]))[:150])); print('özel ad sayılan',len(O),O.most_common(120))
