# Canlı karakter denetimi: kareler, boşta davranış, konuşma, sevinç ve üzüntü tepkileri
from playwright.sync_api import sync_playwright
out = '/home/claude/ders/shots/'; errs = []
NOSS = "try{Object.defineProperty(window,'speechSynthesis',{configurable:true,writable:true,value:undefined});}catch(e){} window.__hiz = 60; window.__perdeYok = true;"
IZLE = """(sure) => new Promise(r => { const el = document.querySelector('#iz-karakter .kr, #dn-karakter .kr'); const kayit = []; let son = null; const t0 = performance.now();
  const iv = setInterval(() => { const k = el.getAttribute('data-kare') || '0'; if (k !== son) { kayit.push([Math.round(performance.now() - t0), +k]); son = k; }
    if (performance.now() - t0 > sure) { clearInterval(iv); r(kayit); } }, 20); })"""
def page(b, w, h, scale=1):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=scale); ctx.add_init_script(NOSS)
    pg = ctx.new_page(); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(700); return pg
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page(b, 1280, 800)
    print('canli karakter sayisi (ana ekran):', pg.evaluate("document.querySelectorAll('.kr.canli').length"))
    pg.screenshot(path=out + 'c1_ana.png', full_page=True)
    # bütün karakterler, bütün kareler: uygulamanın kendi çizimiyle
    pg.evaluate("""() => { const d = document.createElement('div'); d.id = 'galeri'; d.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:99;background:#FFF6E4;display:grid;grid-template-columns:repeat(11,1fr);align-items:end;padding:4px;overflow:auto';
      const ids = ['zipir','pati','karabas','mavis','hoplak','tonton','kipir','citir','taklaci','fistik']; let h = '';
      ids.forEach(id => { for (let k = 0; k < 11; k++) h += '<span style="display:block;padding:2px" data-g="' + k + '"><span class="kr canli" style="animation:none" data-kr="' + id + '"><i></i><i></i></span></span>'; });
      d.innerHTML = h; document.body.appendChild(d); __ba.Canli.tara();
      d.querySelectorAll('[data-g]').forEach(s => { const el = s.firstChild, k = +s.dataset.g; if (k < el._kr.n) el._kr.goster(k, 0); else el.style.visibility = 'hidden'; el._kr.tik = function () {}; }); }""")
    pg.wait_for_timeout(500); pg.screenshot(path=out + 'c2_galeri.png', full_page=False); print('kare sayilari:', pg.evaluate("Array.prototype.map.call(document.querySelectorAll('#galeri [data-g=\"0\"] .kr'), e => e.getAttribute('data-kr') + ':' + e._kr.n + '/' + e._kr.agiz).join(' ')"))
    pg.evaluate("document.getElementById('galeri').remove()")
    # ders: boşta davranış (gerçek zaman)
    pg.click('#konu-1'); pg.wait_for_timeout(400)
    pg.evaluate("__ba.Oy.dur()")
    k = pg.evaluate(IZLE, 16000); print('bosta 16 sn:', k)
    # konuşma: ağız 0-2 arasında gidip gelir
    pg.evaluate("__ba.Canli.konus(2500)"); k = pg.evaluate(IZLE, 2400); print('konusma:', [x[1] for x in k])
    pg.wait_for_timeout(500)
    # bölüm sorusu: düşünme pozu, doğru cevapta sevinç
    pg.evaluate("__ba.Oy.sahne(1, true); __ba.Oy.soruSor(0)"); pg.wait_for_timeout(700)
    print('soru beklerken kare:', pg.evaluate("document.querySelector('#iz-karakter .kr').getAttribute('data-kare')"), '| sinif:', pg.evaluate("document.getElementById('iz-anlatici').className"))
    pg.screenshot(path=out + 'c3_soruyor.png')
    ans = pg.evaluate("__ba.Oy.soru.ans"); pg.locator('#iz-secenek button').nth(ans).click()
    k = pg.evaluate(IZLE, 3600); print('dogru cevap:', [x[1] for x in k], '| sinif:', pg.evaluate("document.getElementById('iz-anlatici').className"))
    pg.evaluate("__ba.Oy.sahne(1, true); __ba.Oy.soruSor(0)"); pg.wait_for_timeout(300)
    ans = pg.evaluate("__ba.Oy.soru.ans"); pg.locator('#iz-secenek button').nth((ans + 1) % 3).click(); pg.wait_for_timeout(900)
    pg.screenshot(path=out + 'c4_uzgun.png')
    k = pg.evaluate(IZLE, 2600); print('yanlis cevap (0.9 sn sonrasi):', [x[1] for x in k], '| sinif:', pg.evaluate("document.getElementById('iz-anlatici').className"))
    pg.evaluate("__ba.Oy.sahne(1, true); __ba.Oy.soruSor(0)"); pg.wait_for_timeout(300)
    ans = pg.evaluate("__ba.Oy.soru.ans"); pg.locator('#iz-secenek button').nth(ans).click(); pg.wait_for_timeout(650)
    pg.screenshot(path=out + 'c5_sevinc.png')
    # telefon
    ph = page(b, 390, 844, 2); ph.screenshot(path=out + 'c6_tel_ana.png'); ph.click('#konu-1'); ph.wait_for_timeout(500); ph.screenshot(path=out + 'c7_tel_ders.png')
    print('telefon tasma:', ph.evaluate("document.documentElement.scrollWidth - window.innerWidth"))
    b.close()
print('hatalar:', errs)
