# Ders konuşmalarında sesi (tonu) atanmamış kişileri listeler: python3 betik/ton_eksik.py   → ders_ses/ton_ek.json'a eklenir (ka: ses perdesi 0.7–1.3, en: ses no 1–10)
import re,glob,json,collections
D='/home/claude/dil/'; E=json.load(open(D+'ders_ses/ton_ek.json',encoding='utf8')); n=0
for d in('ka','en'):
    T=set(E.get(d,{}))
    for f in glob.glob(D+f'diyalog/metin/{d}_[0-9]*.txt'):
        for l in open(f,encoding='utf8'):
            if l[0]=='#': T|={a.split('=')[0] for a in l.strip().split('|')[4].split(';')}
    B=collections.defaultdict(set)
    for f in glob.glob(D+f'dersler/{d}/**/*.txt',recursive=True):
        for s in open(f,encoding='utf8'):
            m=re.match(r'kon: ([^:]+): ',s)
            if m and m[1] not in T: B[m[1]].add(('ek/' if '/ek/' in f else '')+f.split('/')[-1][:-4])
    n+=len(B)
    if B: print(d,'; '.join(f'{k}: {", ".join(sorted(v))}' for k,v in B.items()))
print('TONU EKSİK KİŞİ',n)
