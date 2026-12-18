# Yeni soru türlerinin denetimi (sayfada üretilir, burada BAĞIMSIZ olarak yeniden hesaplanır).
# Genel: 4 farklı seçenek (ya da belirtilen sayı), geçerli cevap, dolu açıklama. Türe özel: DENET[tur](soru) → hata metni ya da None.
# Kullanım: python3 tools_soru2.py [türÖneki] [adet]
from playwright.sync_api import sync_playwright
import sys, re, json, collections
onek = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].isdigit() else ''; adet = int(next((a for a in sys.argv[1:] if a.isdigit()), 400))
def sayilar(t): return [int(x) for x in re.findall(r'\d+', t)]
def tek(n): return n % 2 == 1
DENET = {}
def denet(*adlar):
    def sar(f):
        for a in adlar: DENET[a] = f
        return f
    return sar
def dogru(q): return q['opts'][q['ans']]
# ---- MAT.3.1.6
@denet('ttSonuc')
def _(q):
    a, c = sayilar(q['q'])[:2]; uygun = []
    for o in q['opts']:
        m = re.match(r'Toplam (tektir|çifttir); çünkü (\d+) (tek|çift), (\d+) (tek|çift) sayıdır\.', o)
        if not m: return 'seçenek kalıbı: ' + o
        if int(m.group(2)) != a or int(m.group(4)) != c: return 'sayılar uyuşmuyor'
        if (m.group(1) == 'tektir') == tek(a + c) and (m.group(3) == 'tek') == tek(a) and (m.group(5) == 'tek') == tek(c): uygun.append(o)
    if uygun != [dogru(q)]: return 'tek doğru seçenek olmalı: %s' % uygun
    if q['ust'] == 20 and a + c >= 20: return 'toplam 20 ya da daha büyük'
    if a + c > 100: return 'toplam 100 üstü'
@denet('ttModel')
def _(q):
    a, c = sayilar(q['q'])[:2]; b = '1' if tek(a + c) else 'Hiç kalmaz'
    if dogru(q) != b: return f'beklenen {b}'
    if a + c >= 20: return 'toplam 20 ya da daha büyük'
@denet('ttHangi')
def _(q):
    ist = 'tek' in q['q'].split('sonucu')[1]; uy = [o for o in q['opts'] if tek(sum(sayilar(o))) == ist]
    if uy != [dogru(q)]: return 'tek doğru seçenek olmalı: %s' % uy
@denet('ttTamamla')
def _(q):
    a = sayilar(q['q'])[0]; ist = 'toplamı tek' in q['q']; uy = [o for o in q['opts'] if tek(a + int(o)) == ist]
    if uy != [dogru(q)]: return 'tek doğru seçenek olmalı: %s' % uy
@denet('ttOrnek')
def _(q):
    orn = re.findall(r'(\d+) \+ (\d+) = (\d+)', q['q'])
    if len(orn) != 3: return 'üç örnek olmalı'
    tipler = set()
    for a, c, t in orn:
        a, c, t = int(a), int(c), int(t)
        if a + c != t: return 'örnek toplamı yanlış'
        tipler.add('tt' if tek(a) and tek(c) else 'cc' if not tek(a) and not tek(c) else 'tc')
    if len(tipler) != 1: return 'örnekler aynı türde değil'
    bek = {'tt': 'İki tek sayının toplamı çifttir', 'cc': 'İki çift sayının toplamı çifttir', 'tc': 'Bir tek ile bir çift sayının toplamı tektir'}[tipler.pop()]
    if dogru(q) != bek: return 'beklenen ' + bek
    dogrular = {'İki tek sayının toplamı çifttir', 'İki çift sayının toplamı çifttir', 'Bir tek ile bir çift sayının toplamı tektir'}
    if len([o for o in q['opts'] if o in dogrular]) != 1: return 'seçeneklerde birden çok doğru kural var'
@denet('ttKac')
def _(q):
    ist = 'sonucu tek' in q['q']; l = re.findall(r'(\d+) \+ (\d+)', q['q'])
    if len(l) != 4: return 'dört toplam olmalı'
    say = len([1 for a, c in l if tek(int(a) + int(c)) == ist])
    if dogru(q) != str(say): return f'beklenen {say}'
@denet('ttNeden')
def _(q):
    a, c = sayilar(q['q'])[:2]; ta, tc = tek(a), tek(c)
    if ta and tc: bek = 'İki sayının eşsiz nesneleri birbirinin eşi olur.'; kalir = False
    elif ta != tc: bek = f'{a if ta else c} sayısının eşsiz nesnesine eş olacak nesne {c if ta else a} sayısında yoktur.'; kalir = True
    else: bek = 'İki sayıda da eşsiz nesne yoktur.'; kalir = False
    if dogru(q) != bek: return 'beklenen ' + bek
    if ('1 nesne eşsiz kalıyor' in q['q']) != kalir: return 'soru kökü toplamın türüyle uyuşmuyor'
# ---- MAT.3.1.7
def fark(d): return [d[i + 1] - d[i] for i in range(len(d) - 1)]
@denet('orSonraki')
def _(q):
    d = sayilar(q['q'].split('▢')[0]); f = fark(d)
    if len(d) != 5 or len(set(f)) != 1 or f[0] == 0: return 'dizi sabit farklı değil'
    if dogru(q) != str(d[-1] + f[0]): return f'beklenen {d[-1] + f[0]}'
    if not (1 <= d[-1] + f[0] <= 1000): return 'sınır dışı'
@denet('orEksik')
def _(q):
    p = [x.strip() for x in q['q'].split('  Bu örüntüde')[0].split(',')]; i = p.index('▢'); d = [int(x) if x != '▢' else None for x in p]
    for k in range(-200, 201):
        if k == 0: continue
        bas = d[0]; tam = [bas + j * k for j in range(5)]
        if all(d[j] is None or d[j] == tam[j] for j in range(5)):
            return None if dogru(q) == str(tam[i]) else f'beklenen {tam[i]}'
    return 'kural bulunamadı'
@denet('orKural')
def _(q):
    d = sayilar(q['q'].split('  Bu')[0]); f = fark(d)
    if len(set(f)) != 1: return 'sabit fark yok'
    bek = 'Her adımda %d %s' % (abs(f[0]), 'artıyor' if f[0] > 0 else 'azalıyor')
    if dogru(q) != bek: return 'beklenen ' + bek
@denet('orYanlis')
def _(q):
    d = sayilar(q['q'].split('  Bu')[0]); aday = []
    for i in range(5):
        for v in range(1, 1001):
            if v == d[i]: continue
            e = d[:]; e[i] = v; f = fark(e)
            if len(set(f)) == 1 and f[0] != 0: aday.append(d[i])
    if len(set(aday)) != 1: return 'bozuk sayı tek değil: %s' % sorted(set(aday))
    if dogru(q) != str(aday[0]): return f'beklenen {aday[0]}'
@denet('orAdim')
def _(q):
    s = sayilar(q['q']); a1, a2, a3 = s[1], s[3], s[5]; hedef = s[6]
    if a2 - a1 != a3 - a2: return 'sabit artış yok'
    bek = a1 + (hedef - 1) * (a2 - a1)
    if hedef > 6: return '6 adımdan fazla'
    if dogru(q) != str(bek): return f'beklenen {bek}'
@denet('orKacinci')
def _(q):
    s = sayilar(q['q']); a, b, c, x = s[:4]
    if b - a != c - b: return 'sabit artış yok'
    i = (x - a) // (b - a) + 1
    if (x - a) % (b - a) or i > 6: return 'adım bulunamadı / 6 üstü'
    if dogru(q) != f'{i}. adım': return f'beklenen {i}. adım'
@denet('orSekil')
def _(q):
    d = q['kanit']['dizi']; AD = {'daire': 'Daire', 'kare': 'Kare', 'ucgen': 'Üçgen', 'yildiz': 'Yıldız'}
    for L in range(1, len(d)):
        if all(d[i] == d[i % L] for i in range(len(d))):
            if len(d) < L + 2: return 'tekrar görünmüyor'
            return None if dogru(q) == AD[d[len(d) % L]] else 'beklenen ' + AD[d[len(d) % L]]
    return 'tekrar eden bölüm yok'
# ---- MAT.3.1.8
@denet('thNokta')
def _(q):
    n = q['svg'].count('<circle'); yak = int(n / 10 + 0.5) * 10
    if n != q['kanit']['n']: return 'nokta sayısı kanıtla uyuşmuyor'
    if dogru(q) != str(yak): return f'beklenen {yak} (n={n})'
    if any(abs(int(o) - n) <= abs(yak - n) for o in q['opts'] if o != str(yak)): return 'başka seçenek de en az o kadar yakın'
    if n > 100: return '100 üstü'
@denet('thYakin')
def _(q):
    n = sayilar(q['q'])[0]; en = min(q['opts'], key=lambda o: abs(int(o) - n))
    if len([o for o in q['opts'] if abs(int(o) - n) == abs(int(en) - n)]) != 1: return 'en yakın tek değil'
    if dogru(q) != en: return 'beklenen ' + en
@denet('thFark')
def _(q):
    th, n = sayilar(q['q'])[:2]
    if dogru(q) != str(abs(th - n)): return f'beklenen {abs(th - n)}'
@denet('thGrup')
def _(q):
    g = sayilar(q['q'])[1]
    if dogru(q) != str(g * 10): return f'beklenen {g * 10}'
@denet('thParca')
def _(q):
    y = sayilar(q['q'])[0]
    if dogru(q) != str(2 * y): return f'beklenen {2 * y}'
@denet('thKim')
def _(q):
    m = re.search(r'Kavanozda (\d+) .*? vardır\. (.*) olarak tahmin etti', q['q']); n = int(m.group(1)); ks = re.findall(r'(\w+) (\d+)', m.group(2))
    f = sorted((abs(int(t) - n), a) for a, t in ks)
    if f[0][0] == f[1][0]: return 'en yakın tek değil'
    if dogru(q) != f[0][1]: return 'beklenen ' + f[0][1]
import importlib.util, os, glob
for yol in sorted(glob.glob('/home/claude/ders/denet/*.py')):
    sp = importlib.util.spec_from_file_location(os.path.basename(yol)[:-3], yol); m = importlib.util.module_from_spec(sp); m.denet = denet; m.sayilar = sayilar; m.dogru = dogru; m.tek = tek; sp.loader.exec_module(m)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = b.new_page(); hata = []
    pg.on('pageerror', lambda e: hata.append(str(e))); pg.add_init_script("window.__perdeYok = true;"); pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    konular = pg.evaluate("__ba.DERSLER.map(d => ({id: d.id, ders: d.sinif + '|' + d.ders, turler: d.turler}))")
    turKonu = {}; [turKonu.setdefault(t, k['id']) for k in konular for t in k['turler']]
    turler = [t for t in turKonu if t.startswith(onek)] if onek else list(turKonu)
    eski = set(pg.evaluate("__ba.DERSLER.slice(0, 4).reduce((a, d) => a.concat(d.turler), [])"))
    kotu = 0; ozet = collections.defaultdict(lambda: [0, set()]); ozel = 0
    for t in turler:
        if t in eski and not onek: 
            qs = pg.evaluate("(a) => { const o = []; for (let i = 1; i <= a[1]; i++) { const q = __ba.soruUret(a[0], i * 7919 + 13); o.push(q.q + '|' + (q.gk || '') + (q.blok ? JSON.stringify(q.blok) : '')); } return o; }", [t, adet])
            d = next(k['ders'] for k in konular if t in k['turler']); ozet[d][0] += 1; ozet[d][1].update(qs); continue
        qs = pg.evaluate("(a) => { const o = []; for (let i = 1; i <= a[1]; i++) { const q = __ba.soruUret(a[0], i * 7919 + 13); o.push({q: q.q, opts: q.opts, ans: q.ans, why: q.why, svg: q.svg || '', gk: q.gk || '', kanit: q.kanit || null, ust: q.ust, grp: q.grp, cikti: q.cikti, ses: q.ses || ''}); } return o; }", [t, adet])
        sorun = collections.Counter(); ornek = {}
        for q in qs:
            h = None
            if not isinstance(q['ans'], int) or not (0 <= q['ans'] < len(q['opts'])): h = 'cevap sırası geçersiz'
            elif len(q['opts']) < 3 or len(set(q['opts'])) != len(q['opts']): h = 'seçenekler yinelenmiş ya da az'
            elif any(o in ('undefined', 'NaN', 'null', '') for o in q['opts']) or 'undefined' in q['q'] + q['why'] or 'NaN' in q['q'] + q['why']: h = 'tanımsız değer'
            elif len(q['why']) < 12 or len(q['q']) < 8: h = 'açıklama ya da soru çok kısa'
            elif '▢' in q['ses']: h = 'sesli metinde kutu işareti'
            elif not q['cikti']: h = 'çıktı kodu yok'
            elif t in DENET:
                try: h = DENET[t](q)
                except Exception as e: h = 'denetçi hatası: %r' % e
            if h: sorun[h] += 1; ornek.setdefault(h, q['q'][:110] + ' || ' + ' / '.join(q['opts'])[:120])
        d = next(k['ders'] for k in konular if t in k['turler']); ozet[d][0] += 1; ozet[d][1].update(q['q'] + '|' + q['gk'] for q in qs); ozel += t in DENET
        farkli = len(set(q['q'] + '|' + q['gk'] for q in qs))
        if sorun: kotu += 1; print('SORUN', t, dict(sorun)); [print('    ', k, '→', v) for k, v in ornek.items()]
        elif onek: print('tamam %-12s %-9s %d soru, %d farklı metin%s' % (t, turKonu[t], len(qs), farkli, '' if t in DENET else '  (yalnız genel denetim)'))
    for d, (n, s) in sorted(ozet.items()): print('%-8s %3d tür, en az %6d farklı soru (tür başına %d denemede)' % (d, n, len(s), adet))
    print('denetlenen tür: %d, özel denetçili: %d, sorunlu: %d' % (len(turler), ozel, kotu), '| sayfa hataları:', hata[:3])
    b.close()
