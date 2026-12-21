# Konuşma taraması çıktısını çözümler: Türkçe sese giden İngilizce sözcük / okunuş yazısı, İngilizce sese giden Türkçe harf.  (python3 -I)
import json, re, sys, collections
lex = json.load(open('/tmp/lex.json'))
EN = set(lex['kel'])
for s in lex['soz'] + lex['cum']:
    for w in s.split(): EN.add(w)
TRK = set('on at an in is he it am ben bu de da ne o ya ha ol al be ev el ay su ara art ata dan den kar kat kim kol tam ten top van yer yol bir sen biz siz var yok her i a us me my no so to go do we up if or as by pet bed hat for may old red the and you are can see now how yes not men man map sun ice air big end eat egg car bus bag box cat dog pen pig toy way day war ten six one two row low ago age and arm ear eye leg leaf bat tan law lot net oil pot pay rat saw say sea sit tea tie use van wet win zip age'.split())
# yalnızca İngilizceye özgü: Türkçede anlamlı kısa sözcükler dışarıda
dosyalar = sys.argv[1:]
for yol in dosyalar:
    d = json.load(open(yol)); trTop = 0; sizan = 0; ornek = collections.OrderedDict(); kelimeler = collections.Counter()
    enTop = 0; enKotu = 0; enOrnek = []
    okunus = 0; okOrnek = []
    for x in d:
        for u in x.get('u', []):
            t = u['metin']
            if u['dil'].startswith('tr'):
                trTop += 1
                ws = [w for w in re.findall(r"[a-zçğıöşüâîû']+", t.lower()) if w in EN and w not in TRK and len(w) > 2]
                if ws:
                    sizan += 1
                    for w in set(ws): kelimeler[w] += 1
                    if len(ornek) < 12: ornek.setdefault(t[:130], (x['tur'], ws[:3]))
                if re.search(r'biçiminde okunur|okunuşu|\bokunuş\b|\([a-zçğıöşü ]{2,25}\)', t):
                    okunus += 1
                    if len(okOrnek) < 8: okOrnek.append(t[:130])
            elif u['dil'].startswith('en'):
                enTop += 1
                if re.search(r"[^a-zA-Z' .,!?;:-]", t):
                    enKotu += 1
                    if len(enOrnek) < 8: enOrnek.append(t[:100])
    print('==', yol)
    print(' Türkçe parça', trTop, '| İngilizce sözcük sızan', sizan, '| okunuş izi', okunus, '| İngilizce parça', enTop, '| İngilizce sese giden Türkçe harfli', enKotu)
    print(' en sık sızan:', kelimeler.most_common(18))
    for t, (tur, ws) in list(ornek.items())[:10]: print('   SIZAN', tur, ws, '|', t)
    for t in okOrnek: print('   OKUNUŞ', t)
    for t in enOrnek: print('   EN-HARF', t)
