# KESME İŞARETLİ EK TARAMASI: Ad’ek biçimlerinde ünlü uyumu / kaynaştırma ünsüzü doğru mu?  (kullanım: python3 tools_ek_tarama.py dump.json)
import json, re, sys, collections
d = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/tum_dump.json'))
U = 'aeıioöuü'; KALIN = 'aıou'; YUV = 'oöuü'; SERT = 'fstkçşhp'
def gecerli(taban, ek):
    t = taban.replace('İ', 'i').replace('I', 'ı').lower(); ek = ek.lower()
    uu = [c for c in t if c in U]
    if not uu: return True
    u = uu[-1]; vsonu = t[-1] in U; kalin = u in KALIN; v2 = 'a' if kalin else 'e'
    v4 = ('u' if u in YUV else 'ı') if kalin else ('ü' if u in YUV else 'i'); sert = t[-1] in SERT
    ok = {(('n' if vsonu else '') + v4 + 'n'), (('y' if vsonu else '') + v2), (('y' if vsonu else '') + v4), ('d' if not sert else 't') + v2, ('d' if not sert else 't') + v2 + 'n',
          ('yl' if vsonu else 'l') + v2, ('d' if not sert else 't') + v4 + 'r', ('s' if vsonu else '') + v4, ('n' if vsonu else '') + v2, ('n' if vsonu else '') + v4, 'nın'[:0] + ('n' if vsonu else '') + v4 + 'n'}
    # çoğul ve türetme ekleri (ler/lar ... ) ile başlayanlar
    for baslangic in (('l' + v2 + 'r'), ('c' + v4), ('ç' + v4), ('l' + v4 + 'k'), ('s' + v4 + 'z'), ('l' + v2 + 'ş'), ('l' + v2 + 'm')):
        if ek.startswith(baslangic): return True
    # ek bir kaç ekin birleşimi olabilir: ilk parça geçerliyse kabul
    return any(ek == o or ek.startswith(o) for o in ok)
RE = re.compile(r"\b([A-ZÇĞİÖŞÜ][A-Za-zçğıöşüÇĞİÖŞÜâîû]+)[’']([A-Za-zçğıöşüâîû]+)")
bul = collections.defaultdict(set)
for k in d:
    if k['ders'] in ('ing',): continue
    metin = list(k.get('say') or [])
    for q in k.get('soru') or []:
        metin += [q.get('q') or '', q.get('why') or ''] + [str(x) for x in (q.get('opts') or [])]
    for t in metin:
        for m in RE.finditer(str(t)):
            if not gecerli(m.group(1), m.group(2)): bul[m.group(1) + '’' + m.group(2)].add(k['id'])
print('hatalı ek:', len(bul))
for w, ids in sorted(bul.items()): print(w, sorted(ids)[:4])

# --- sayı + kesme + ek: okunuşa göre kontrol (3’ü, 12’nin, 20’ye ...) ---
try:
    from num2words import num2words
    SAY = re.compile(r"(?<![\w.,/])(\d[\d.]*)[’']([A-Za-zçğıöşüâîû]+)")
    hata = collections.defaultdict(set)
    for k in d:
        if k['ders'] in ('ing', 'kur'): continue
        metin = list(k.get('say') or [])
        for q in k.get('soru') or []:
            metin += [q.get('q') or '', q.get('why') or ''] + [str(x) for x in (q.get('opts') or [])]
        for t in metin:
            for m in SAY.finditer(str(t)):
                try: oku = num2words(int(m.group(1).replace('.', '')), lang='tr').split()[-1]
                except Exception: continue
                ek = m.group(2).lower()
                if ek.startswith(('lar', 'ler', 'lık', 'lik', 'luk', 'lük', 'ncı', 'nci', 'ncu', 'ncü', 'lı', 'li', 'lu', 'lü', 'şar', 'şer', 'ar', 'er', 'sız', 'siz')): continue
                if not gecerli(oku, ek) and not (oku[-1] in U and False): hata[m.group(1) + '’' + m.group(2) + ' (' + oku + ')'].add(k['id'])
    print('sayı+ek hatalı:', len(hata))
    for w, ids in sorted(hata.items()): print(w, sorted(ids)[:4])
except ImportError:
    print('num2words yok')
