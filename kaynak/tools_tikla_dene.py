# ÖLÜ DÜĞME DENETİMİ: her ekrandaki her düğmeye gerçekten tıklar; sayfa hiç değişmiyorsa düğme ölüdür.
# (Eğitim Oyunları'nda kartların açılmaması bu türden bir hataydı: data-ms düğmesi yanlış kapta duruyordu.)
# Kullanım: python3 tools_tikla_dene.py [--goruntu]
from playwright.sync_api import sync_playwright
import tempfile, sys, hashlib
errs = []; goruntu = '--goruntu' in sys.argv
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]

def imza(pg):                                   # ekranın o anki hâli: görünüm + açık pencereler
    h = pg.evaluate("""(function(){
      const pen = Array.prototype.map.call(document.querySelectorAll('.pencere'), function (x) { return x.id + (x.hidden ? '0' : '1' + x.innerHTML.length); }).join(',');
      const gor = Array.prototype.map.call(document.querySelectorAll('.gorunum:not([hidden])'), function (x) { return x.id + '|' + x.innerHTML + '|' + Math.round(x.scrollTop); }).join('#');
      return gor + '|' + pen + '|' + (window.__ba ? __ba.st.gorunum : '') + '|' + Math.round(window.scrollY); })()""")
    return hashlib.md5(h.encode()).hexdigest()

SEC = 'button, [data-ms], [data-is], [role=button]'
def dugmeler(pg, kap):                          # kaptaki tıklanabilir ögeler: (sıra, etiket, veri)
    return pg.evaluate("""(function(k){ const kap = document.querySelector(k); if (!kap) return [];
      const l = []; Array.prototype.forEach.call(kap.querySelectorAll('%s'), function (b, i) {
        if (b.disabled || b.hidden || !b.offsetParent) return;
        const ad = (b.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 34) || b.getAttribute('aria-label') || '(yazısız)';
        const ver = Object.keys(b.dataset).map(function (x) { return x + '=' + b.dataset[x]; }).join(',');
        l.push([i, ad, ver]);
      }); return l; })""" % SEC, kap)

def ekranDene(pg, ad, kap, kurAc, atla=()):
    """kurAc: ekranı baştan açan JS. Her düğme için ekranı yeniden açar, tıklar, değişimi ölçer."""
    pg.evaluate(kurAc); pg.wait_for_timeout(350)
    liste = dugmeler(pg, kap)
    olu = []
    for sira, etiket, ver in liste:
        if etiket in atla: continue
        pg.evaluate(kurAc); pg.wait_for_timeout(320)
        try:
            onceki = imza(pg)
            tiklandi = pg.evaluate("""(function(a){ const b = document.querySelector(a[0]).querySelectorAll('%s')[a[1]];
              if (!b || b.disabled || !b.offsetParent) return false; b.scrollIntoView({block:'center'}); b.click(); return true; })""" % SEC, [kap, sira])
            if not tiklandi: olu.append(etiket + ' [düğme kayboldu]'); continue
            pg.wait_for_timeout(550)
            if imza(pg) == onceki: olu.append(etiket + (' {' + ver + '}' if ver else ''))
        except Exception as e:
            olu.append(etiket + ' [hata: ' + str(e).split(chr(10))[0][:60] + ']')
    print(f'{ad}: {len(liste)} düğme | ölü: {len(olu)}' + (' -> ' + ' · '.join(olu) if olu else ''))
    if olu: errs.append(ad + ': ' + ' · '.join(olu))

def akis(p, ad, w, h, sc):
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome',
        args=['--no-sandbox'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad == 'p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)[:140]))
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text[:140]) if m.type == 'error' else None)
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(150); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(500)
    print('--- görünüm', ad, f'{w}x{h}')
    ANA = "__ba.anaCiz(); __ba.goster('ana'); window.scrollTo(0,0);"
    ekranDene(pg, ad + ' ana ekran', '#v-ana', ANA, atla=('Çıkış',))
    ekranDene(pg, ad + ' Arapça Oyunları', '#ms-alan', "__ba.EgOyun.ac('kuran')")
    ekranDene(pg, ad + ' Arapça seviye', '#ms-alan', "__ba.EgOyun.ac('kuran'); __ba.EgOyun.basla('harfav')")
    ekranDene(pg, ad + ' İngilizce oyun listesi', '#io-alan', "__ba.IngOyun.ac()")
    ekranDene(pg, ad + ' Teneffüs Arası', '#a-eglence', ANA)
    ekranDene(pg, ad + ' Sözlükler', '#a-sozluk', ANA)
    ekranDene(pg, ad + ' Haritalar', '#a-harita', ANA)
    ekranDene(pg, ad + ' Oyunlar', '#a-oyun', ANA)
    ekranDene(pg, ad + ' konu listesi', '#v-konular', "__ba.nav.ders='mat'; __ba.konularCiz(); __ba.goster('konular');")
    ctx.close()

with sync_playwright() as p:
    for ad, w, h, sc in [('t', 1280, 800, 2), ('p', 412, 915, 3)]:
        akis(p, ad, w, h, sc)
print('hatalar:', errs)
