# YAZI BİNMESİ DENETİMİ: Arapça (.ar) ve Türkçe yazının üst üste binmesi / kesilmesi.
# Arapça harfler satır içinde 2.9em punto ile geçiyor; kabın satır yüksekliği sabitse yazı taşıp komşusuna biner.
from playwright.sync_api import sync_playwright
import tempfile, sys, json
errs = []; goruntu = '--goruntu' in sys.argv; out = '/home/claude/ders/shots/'
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]

# Görünür yazı kutuları arasında binme + kabından taşma
OLC = """(function(){
  const kotu = [];
  const gorunur = function (e) { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.05) return false;
    const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight; };
  // 1) .ar yazıları kabından taşıyor mu (kap kırpıyorsa yazı görünmez olur)
  Array.prototype.forEach.call(document.querySelectorAll('.gorunum:not([hidden]) .ar, .gorunum:not([hidden]) .ko-ar, .gorunum:not([hidden]) .ar-harf'), function (a) {
    if (!gorunur(a)) return;
    const ra = a.getBoundingClientRect();
    let k = a.parentElement;
    while (k && k !== document.body) {
      const s = getComputedStyle(k);
      if (s.overflow !== 'visible' || s.maxHeight !== 'none') {
        const rk = k.getBoundingClientRect();
        if (ra.top < rk.top - 1 || ra.bottom > rk.bottom + 1) {
          kotu.push('ar kırpılıyor: "' + a.textContent.trim().slice(0,18) + '" kap=' + (k.className||k.id) +
            ' [ar ' + Math.round(ra.top) + '-' + Math.round(ra.bottom) + ' / kap ' + Math.round(rk.top) + '-' + Math.round(rk.bottom) + ']');
          break;
        }
      }
      k = k.parentElement;
    }
  });
  // 2) Arapça içeren satır, bir sonraki kardeş yazının üstüne biniyor mu
  const arKap = Array.prototype.filter.call(document.querySelectorAll('.gorunum:not([hidden]) p, .gorunum:not([hidden]) h1, .gorunum:not([hidden]) h2, .gorunum:not([hidden]) h3, .gorunum:not([hidden]) li, .gorunum:not([hidden]) .ko-satir, .gorunum:not([hidden]) .eo-hedef, .gorunum:not([hidden]) .sik'),
    function (e) { return gorunur(e) && e.querySelector('.ar, .ko-ar, .ar-harf'); });
  arKap.forEach(function (e) {
    const r = e.getBoundingClientRect();
    let n = e.nextElementSibling;
    while (n && !gorunur(n)) n = n.nextElementSibling;
    if (!n) return;
    const rn = n.getBoundingClientRect();
    if (rn.top < r.bottom - 2 && rn.left < r.right && rn.right > r.left)
      kotu.push('binme: "' + e.textContent.trim().slice(0,20) + '" ile "' + n.textContent.trim().slice(0,20) + '" ' + Math.round(r.bottom - rn.top) + 'px');
  });
  return kotu; })()"""

def bak(pg, ad, yer):
    k = pg.evaluate(OLC)
    if k:
        for x in k[:4]: print('   !', ad, '|', yer, '|', x)
        errs.append(ad + ' ' + yer + ': ' + k[0])
    return len(k)

def akis(p, ad, w, h, sc):
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome',
        args=['--no-sandbox'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad=='p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)[:140]))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for k, v in {'pw':'Yonetici1','pw2':'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(150); pg.click('[data-g="yeni"]')
    for k, v in {'isim':'Elif','soyad':'Yılmaz','un':'elif','pw':'1234','pw2':'1234','gc':'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(500)
    print('--- görünüm', ad, f'{w}x{h}')
    toplam = 0
    # Kur'an dersleri: Arapça + Türkçe aynı ekranda
    idler = pg.evaluate("__ba.DERSLER.filter(function(d){return /^k[34]-/.test(d.id);}).map(function(d){return {id:d.id, n:d.sahneler.length};})")
    print(ad, 'Kur\'an konusu:', len(idler))
    for d in idler:
        pg.evaluate(f"__ba.dersAc('{d['id']}')"); pg.wait_for_timeout(120)
        for i in range(d['n']):
            pg.evaluate(f"__ba.Oy.sahne({i}, true)"); pg.wait_for_timeout(70)
            toplam += bak(pg, ad, d['id'] + ' sahne ' + str(i+1))
        # konu testi: şıklarda Arapça
        pg.evaluate("__ba.Oy.test && __ba.Oy.test()"); pg.wait_for_timeout(250)
        toplam += bak(pg, ad, d['id'] + ' test')
    # Arapça oyunlar
    for oy, sev in [('harfav','harf'),('harfav','isaret'),('harfav','kelime'),('nokta','kelime'),('hece','hece'),('hafiza','isaret')]:
        pg.evaluate(f"__ba.EgOyun.ac('kuran'); __ba.EgOyun.basla('{oy}','{sev}')"); pg.wait_for_timeout(350)
        toplam += bak(pg, ad, 'oyun ' + oy + '/' + sev)
    # Kur'an bölümü (sure okuma ekranı)
    pg.evaluate("__ba.Kuran && __ba.Kuran.ac && __ba.Kuran.ac()"); pg.wait_for_timeout(400)
    toplam += bak(pg, ad, 'Kuran ekranı')
    print(ad, 'toplam binme/kırpılma:', toplam)
    ctx.close()

with sync_playwright() as p:
    for ad, w, h, sc in [('t',1280,800,2), ('p',412,915,3)]:
        akis(p, ad, w, h, sc)
print('hatalar:', len(errs))
for e in errs[:25]: print(' *', e)
