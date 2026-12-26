# Sözlükte olup derslerde tek başına okunmayan maddeler → ders_ses/soz_ka.json, soz_en.json (seslendirilecek listeler)
import json,sys,re
D='/home/claude/dil/'; sys.path[:0]=[D+'ders_ses']; from topla import topla
for l in('ka','en'):
    T={t for k in('a1','a2','b1','b2','c1','c2') for t,kim,_ in topla(l,k)[0] if kim is None}; n=lambda t:t.rstrip('.,:;'); T={n(t) for t in T}
    W=[x[0] for x in json.load(open(D+f'program/veri/sozluk4_{l}.json'))['M'] if n(x[0]) not in T and len(x[0])>1]
    if l=='en':
        O={re.split('=',x)[0].strip() for x in open(D+'diyalog/metin/en_sozluk.txt',encoding='utf8').read().replace('\n',';').split(';') if '=' in x}; W+=sorted(w for w in O if w not in T and w not in W and re.fullmatch(r"[A-Za-z'’ -]{2,}",w))
    W=[w for w in W if not w.startswith('-')]; json.dump(W,open(D+f'ders_ses/soz_{l}.json','w'),ensure_ascii=False); print(l,len(W),W[:8],W[-8:])
