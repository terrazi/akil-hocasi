# TÜRKÇE YAZIM TARAMASI (zeyrek morfolojik çözümleyici): anlatım ve soru metinlerinde çözümlenemeyen sözcükleri listeler.
import json, re, collections, sys, time
import zeyrek
d = json.load(open('/tmp/tum_dump3.json'))
AR = re.compile(r'[\u0600-\u06FF]')
kelime = collections.Counter(); yer = collections.defaultdict(set)
RE = re.compile(r"[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]+(?:[’'][A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]+)?")
for k in d:
    if k['ders'] in ('ing',): continue
    metin = list(k.get('say') or [])
    for q in k.get('soru') or []:
        metin += [q.get('q') or '', q.get('why') or ''] + [str(x) for x in (q.get('opts') or [])]
    for t in metin:
        t = AR.sub(' ', str(t))
        for w in RE.findall(t):
            kelime[w] += 1
            if len(yer[w]) < 3: yer[w].add(k['id'])
print('farklı sözcük', len(kelime)); sys.stdout.flush()
an = zeyrek.MorphAnalyzer(); t0 = time.time(); bilinmeyen = []
for w, n in kelime.items():
    ham = w.split('’')[0].split("'")[0]
    if len(ham) < 3 or ham.isupper(): continue
    s = ham.lower().replace('I', 'ı') if False else ham.replace('İ', 'i').replace('I', 'ı').lower()
    try:
        r = an.analyze(s)
    except Exception: r = []
    if not r or all((not x) or all(p.pos == 'Unk' for p in x) for x in r): bilinmeyen.append((w, n))
print('süre', round(time.time() - t0), 'çözümlenemeyen', len(bilinmeyen))
for w, n in sorted(bilinmeyen, key=lambda x: -x[1]):
    print(w, n, sorted(yer[w]))
