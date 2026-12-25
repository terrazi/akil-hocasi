# Konuşan kişilerin ses/ton tablosu: diyalog metinleri + ton_ek.json (sesle_ders.py'deki kuralla aynı). Burada olmayan kişi anlatıcı sesiyle okunur.
import collections,glob,json,os
def ton(d):
    c=collections.defaultdict(collections.Counter)
    for f in glob.glob(f'/home/claude/dil/diyalog/metin/{d}_[0-9]*.txt'):
        for l in open(f,encoding='utf8'):
            if l[0]=='#':
                for a in l.strip().split('|')[4].split(';'): p=a.split('='); c[p[0]][p[2]]+=1
    T={n:v.most_common(1)[0][0] for n,v in c.items()}; f='/home/claude/dil/ders_ses/ton_ek.json'
    if os.path.exists(f): T.update(json.load(open(f)).get(d,{}))
    return T
