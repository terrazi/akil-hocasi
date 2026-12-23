# say/why/q metinlerindeki "a op b op c = r" zincir ifadelerinin doğruluğunu denetler
# (Türkçe sayı biçimi: 1.234 binlik ayraç, 1,5 ondalık). Öncelik kuralı (× ÷ önce) uygulanır.
import json, re, sys
yol = sys.argv[1] if len(sys.argv) > 1 else '/tmp/tum_dump4.json'
d = json.load(open(yol, encoding='utf8'))
S = r'(?:\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?)'
OP = r'(?:\s[×x÷]\s|\s[+\-−–]\s)'
R = re.compile(r'(?<![\d,.])(' + S + r'(?:' + OP + S + r')+)\s*=\s*(' + S + r')(?![\d,]|\.\d)')
def sayi(s): return s.replace('.', '').replace(',', '.')
sorun = []; toplam = 0
def tara(kid, kaynak, metin):
    global toplam
    for m in R.finditer(metin):
        ifade, c = m.groups()
        # ifadenin başında "=" ya da başka bir işlem sonucu devam ediyorsa atla
        e = re.sub(S, lambda x: sayi(x.group(0)), ifade).replace('×', '*').replace('÷', '/').replace(' x ', ' * ').replace('−', '-').replace('–', '-')
        try: v = eval(e)
        except Exception: continue
        toplam += 1
        cv = float(sayi(c))
        if abs(v - cv) > 1e-6 * max(1, abs(cv)): sorun.append((kid, kaynak, m.group(0), round(v, 4), metin[:100]))
for k in d:
    for s in k['say']: tara(k['id'], 'say', s)
    seen = set()
    for q in k['soru']:
        t = q['q'] + ' || ' + q['why']
        if t in seen: continue
        seen.add(t); tara(k['id'], 'soru', t)
print('denetlenen ifade', toplam, 'sorunlu', len(sorun))
import collections
say = collections.Counter((x[0], x[2]) for x in sorun)
for (kid, ifade), n in list(say.items())[:70]: print(kid, ifade, 'x', n)
