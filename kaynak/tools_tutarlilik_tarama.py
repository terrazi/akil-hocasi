# TUTARLILIK TARAMASI: tools_genel_dokum.py çıktısında (örn. /tmp/tum_dump4.json) soru anahtarı ↔ açıklama (why) çelişkileri,
# aynı soruya farklı doğru cevap, metin içi aritmetik hataları. Kullanım: python3 tools_tutarlilik_tarama.py [dump.json]
import json, re, sys, collections
yol = sys.argv[1] if len(sys.argv) > 1 else '/tmp/tum_dump4.json'
d = json.load(open(yol, encoding='utf8'))
def tl(s): return str(s).replace('İ', 'i').replace('I', 'ı').lower()
def norm(s): return re.sub(r'[^0-9a-zçğıöşüâîû\u0600-\u06FF ]+', ' ', tl(s)).strip()
def var(h, m):  # h (norm) içinde m (norm) sözcük olarak geçiyor mu
    return m != '' and re.search(r'(?<![0-9a-zçğıöşüâîû\u0600-\u06FF])' + re.escape(m) + r'(?![0-9a-zçğıöşüâîû\u0600-\u06FF])', h) is not None
# A) anahtar ↔ why
cel = collections.defaultdict(list); tur_say = collections.Counter(); tur_cel = collections.Counter()
# B) aynı soru metni + aynı seçenek kümesi → farklı doğru cevap
grp = collections.defaultdict(set); grp_id = {}
for k in d:
    for q in k['soru']:
        o = q.get('opts') or []; a = q.get('ans')
        if not isinstance(a, int) or a < 0 or a >= len(o): continue
        t = q.get('tur') or '?'; tur_say[t] += 1
        h = norm(q.get('why') or '')
        dogru = norm(o[a]); yanlis = [norm(x) for i, x in enumerate(o) if i != a]
        if h and dogru and not var(h, dogru) and any(var(h, y) for y in yanlis if y and y != dogru):
            tur_cel[t] += 1
            if len(cel[t]) < 4: cel[t].append((k['id'], q.get('q'), o, a, q.get('why')))
        anah = (norm(q.get('q') or ''), tuple(sorted(norm(x) for x in o)))
        grp[anah].add(dogru); grp_id.setdefault(anah, (k['id'], q.get('q'), o))
print('=== A) doğru seçenek açıklamada geçmiyor ama yanlış seçenek geçiyor')
for t, n in tur_cel.most_common(40):
    print(f'{t}: {n}/{tur_say[t]}')
    for x in cel[t][:2]: print('   ', x[0], '|', str(x[1])[:90], '|', x[2], 'ans', x[3], '|', str(x[4])[:110])
print('=== B) aynı soru + aynı seçenek kümesi, farklı doğru cevap')
n = 0
for a, s in grp.items():
    if len(s) > 1 and a[0]:
        n += 1
        if n <= 40: print(grp_id[a][0], '|', str(grp_id[a][1])[:100], '|', grp_id[a][2], '| doğrular:', s)
print('toplam çelişen', n)
