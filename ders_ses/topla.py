# Ders dosyalarından okunacak parçaları çıkarır: topla(dil,düzey) -> [(metin, kişi|None, tür)], atlanan listesi
import re,glob
B='/home/claude/dil/dersler/'
def temiz(d,t):
    t=re.sub(r'/[^/ ]*[ːəɪʊæɒʌɔɜθðʃʒŋɑ][^/]*/','',t)
    t=t.replace('**','').replace('…','...').strip()
    if d=='ka': t=re.sub(r'(?<=[ა-ჰ])-(?=[ა-ჰ])','',t) if re.search(r'[ა-ჰ]-[ა-ჰ]',t) and ' ' not in t.strip() and t.count('-')>=1 and len(t)<14 and not re.fullmatch(r'([ა-ჰ]+)-\1',t) else t
    return re.sub(r'\s+',' ',t).strip()
def topla(d,k):
    if k=='soz':   # sözlükte olup derslerde tek başına okunmayanlar (sozluk/ses_liste.py)
        import json; return [(temiz(d,t),None,'sozcuk') for t in json.load(open(f'/home/claude/dil/ders_ses/soz_{d}.json'))],[]
    O=[];seen=set();at=[]
    def ek(t,kim,tur):
        t=temiz(d,t)
        if not t or (t,kim) in seen: return
        seen.add((t,kim)); harf=re.findall(r'[ა-ჰ]' if d=='ka' else r'[A-Za-z0-9]',t)
        if '___' in t or not harf or len(harf)<2 or t[0] in '-–' or t[-1] in '-–' or re.search('[+→=]',t) or (d=='ka' and re.search(r'[A-Za-zçğıöşü]',t)) or (d=='en' and re.search('[ğışçöüĞİŞ]',t)): at.append((t,tur)); return
        O.append((t,kim,tur))
    for f in sorted(glob.glob(f'{B}{d}/{k}_*.txt')):
        for s in open(f,encoding='utf8'):
            s=s.rstrip('\n'); m=re.match(r'(soz|orn|oku|kon): (.*?) = ',s)
            if m:
                q=m[2]; kim=None
                if m[1]=='kon': kim,q=q.split(': ',1)
                ek(q,kim,m[1])
                if m[1]!='soz' or ' ' in q:
                    for w in re.sub(r'[.,!?:;“”„"()…]',' ',q).split(): ek(w.strip("'’"),None,'sozcuk')
            elif re.match(r'(sec|dinle|resim|sirala|yaz|esle)\|',s):
                p=s.split('|')
                for q in re.findall(r'\{(.*?)\}','|'.join(p[1:4])): ek(q,None,'soru')
    return O,at
if __name__=='__main__':
    import sys,collections
    for d in('ka','en'):
        O,at=topla(d,sys.argv[1]); print(d,len(O),collections.Counter(x[2] for x in O),'atlanan',len(at),[a[0] for a in at][:70])
