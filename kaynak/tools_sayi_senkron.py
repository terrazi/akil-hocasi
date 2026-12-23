# Ekranda (alt) görünen sayılar, konuşulan metinde (say) aynı sayı olarak söyleniyor mu? Ses ile ekran çelişirse çocuk yanlış öğrenir.
# Girdi: /tmp/adimlar.json (tools_adim_dokum.py)
import json, re, collections
B = ['sıfır','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz']
O = ['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan']
def kelime(n):
    if n == 0: return ['sıfır']
    r = []
    if n >= 1000000: 
        k, n = divmod(n, 1000000); r += kelime(k) + ['milyon']
    if n >= 1000:
        k, n = divmod(n, 1000)
        r += (['bin'] if k == 1 else kelime(k) + ['bin'])
    if n >= 100:
        k, n = divmod(n, 100)
        r += (['yüz'] if k == 1 else [B[k], 'yüz'])
    if n >= 10:
        k, n = divmod(n, 10); r.append(O[k])
    if n: r.append(B[n])
    return r
def tl(s):
    return s.replace('I', 'ı').replace('İ', 'i').lower()
def tok(s):
    s = re.sub(r'<[^>]+>', ' ', tl(s)); return re.findall(r"[a-zçğıöşüâîû]+", s)
D = json.load(open('/tmp/adimlar.json'))
bulgu = []; top = 0
for did, adimlar in D.items():
    for k, j, say, alt, ara in adimlar:
        a = re.sub(r'<[^>]+>', ' ', alt)
        # yalnız düz tamsayılar: ondalık (3,5 / 3.5), kesir (1/2), saat (10:30), yüzde, tarih, sıra sayısı (3.) ve harf-rakam karışımlarını atla
        sayilar = []
        for m in re.finditer(r'(?<![\d.,/:\w%])(\d{1,7})(?![\d.,/:%\w]|\.\d)', a):
            sayilar.append(int(m.group(1)))
        if not sayilar: continue
        # alt metni sayı yazan alt'ta sıra sayısı ("3. adım") gibi durumları atlamak için nokta ile bitenler çıkar
        a2 = re.sub(r'(?<![\d])\d+\.(?=\s|$)', ' ', a)
        sayilar = [int(m.group(1)) for m in re.finditer(r'(?<![\d.,/:\w%])(\d{1,7})(?![\d.,/:%\w]|\.\d)', a2)]
        if not sayilar: continue
        ts = tok(say); top += 1
        sn = set(int(x) for x in re.findall(r'(?<![\d.,])\d{1,7}(?![\d])', re.sub(r'<[^>]+>', ' ', say)))
        for n in set(sayilar):
            if n in sn: continue
            w = kelime(n)
            ok = False
            for i in range(len(ts) - len(w) + 1):
                if ts[i:i+len(w)-1] == w[:-1] and ts[i+len(w)-1].startswith(w[-1][:max(2, len(w[-1]) - 1)]): ok = True; break
            if ok: continue
            if ''.join(w) in ''.join(ts): continue
            bulgu.append((did, k, j, n, ' '.join(w), say[:110], alt[:90]))
print('sayılı adım', top, 'uyumsuz', len(bulgu))
c = collections.Counter(b[0] for b in bulgu)
print(c.most_common(15))
json.dump(bulgu, open('/tmp/sayi_bulgu.json', 'w'), ensure_ascii=False)
for b in bulgu[:60]: print(b)
