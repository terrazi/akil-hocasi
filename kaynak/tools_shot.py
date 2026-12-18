from playwright.sync_api import sync_playwright
from PIL import Image
import sys
out = '/home/claude/ders/shots/'; errs = []
NOSS = "try{Object.defineProperty(window,'speechSynthesis',{configurable:true,writable:true,value:undefined});}catch(e){} window.__hiz = 60; window.__perdeYok = true;"
def page(b, w, h, scale=1):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=scale); ctx.add_init_script(NOSS)
    pg = ctx.new_page(); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500); return pg
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    # tablet (yatay)
    pg = page(b, 1280, 800)
    pg.screenshot(path=out + 't1_ana.png', full_page=True)
    pg.click('#konu-1'); pg.wait_for_timeout(300)
    for i in range(9):
        pg.evaluate(f"__ba.Oy.sahne({i}, true)"); pg.wait_for_timeout(120)
        pg.locator('#iz-sahne-kutu').screenshot(path=out + f'sahne{i+1}.png')
        if i in (2, 4): pg.screenshot(path=out + f't2_izle{i+1}.png')
    # bölüm sorusu (2. bölüm: bloklu soru)
    pg.evaluate("__ba.Oy.sahne(3, true); __ba.Oy.soruSor(1)"); pg.wait_for_timeout(200); pg.screenshot(path=out + 't3_soru.png')
    ans = pg.evaluate("__ba.Oy.soru.ans"); pg.locator('#iz-secenek button').nth(ans).click(); pg.wait_for_timeout(300); pg.screenshot(path=out + 't3_soru_dogru.png')
    # oynatmanın kendiliğinden ilerlediğini sına (hızlandırılmış)
    pg.evaluate("__ba.Oy.sahne(0); __ba.Oy.oynat()"); pg.wait_for_timeout(1200); pg.locator('#iz-sahne-kutu').screenshot(path=out + 'ara_kare.png'); pg.wait_for_timeout(2600)
    print('otomatik ilerleme: sahne', pg.evaluate("__ba.Oy.i"), '| soru açık:', pg.evaluate("!!__ba.Oy.soru"), '| balon:', pg.inner_text('#iz-balon')[:60].replace('\n', ' '))
    # sen dene
    pg.click('#a-dene'); pg.wait_for_timeout(300)
    hedef = pg.evaluate("__ba.Dene.hedef"); y, o, bb = hedef // 100, hedef // 10 % 10, hedef % 10
    for _ in range(y): pg.click('[data-k=y][data-d="1"]')
    for _ in range(max(0, o - 1)): pg.click('[data-k=o][data-d="1"]')
    for _ in range(bb): pg.click('[data-k=b][data-d="1"]')
    pg.click('#dn-kontrol'); pg.wait_for_timeout(200); print('dene yanlış ipucu:', pg.inner_text('#dn-geri')); pg.screenshot(path=out + 't4_dene_ipucu.png')
    pg.click('[data-k=o][data-d="1"]'); pg.click('#dn-kontrol'); pg.wait_for_timeout(200); print('dene doğru:', pg.inner_text('#dn-geri')); pg.screenshot(path=out + 't4_dene_dogru.png')
    for t in range(3):
        pg.click('#dn-sonraki'); pg.wait_for_timeout(150); hedef = pg.evaluate("__ba.Dene.hedef")
        for k, n in (('y', hedef // 100), ('o', hedef // 10 % 10), ('b', hedef % 10)):
            for _ in range(n): pg.click(f'[data-k={k}][data-d="1"]')
        pg.click('#dn-kontrol'); pg.wait_for_timeout(120)
        print('  tur', t + 2, hedef, '→', pg.inner_text('#dn-geri')[:70])
    pg.click('#dn-sonraki'); pg.wait_for_timeout(300)
    # test: 5 doğru 3 yanlış
    pg.click('#ts-basla'); pg.wait_for_timeout(200)
    for i in range(8):
        ans = pg.evaluate("__ba.Test.sorular[__ba.Test.i].ans"); n = pg.evaluate("__ba.Test.sorular[__ba.Test.i].opts.length")
        if i == 1: pg.screenshot(path=out + 't5_test.png')
        pg.locator('#ts-secenek button').nth(ans if i not in (1, 4, 6) else (ans + 1) % n).click(); pg.click('#ts-ileri'); pg.wait_for_timeout(120)
    pg.wait_for_timeout(300); pg.screenshot(path=out + 't6_sonuc.png'); pg.screenshot(path=out + 't6_sonuc_tam.png', full_page=False)
    pg.evaluate("document.querySelector('#v-ders').scrollTo(0, 520)"); pg.wait_for_timeout(200); pg.screenshot(path=out + 't7_cozum.png')
    pg.click('#ts-yanlis'); pg.wait_for_timeout(200); print('yanlışları tekrar: soru sayısı', pg.evaluate("__ba.Test.sorular.length"), pg.inner_text('#ts-say'))
    pg.click('#d-geri'); pg.wait_for_timeout(200); print('ana sayfada yıldız (dolu):', pg.locator("#konu-1 .durum i.dolu").count())
    # telefon
    ph = page(b, 390, 844, 2)
    ph.screenshot(path=out + 'p1_ana.png'); ph.click('#konu-1'); ph.wait_for_timeout(300)
    ph.evaluate("__ba.Oy.sahne(3, true)"); ph.wait_for_timeout(150); ph.screenshot(path=out + 'p2_izle.png')
    ph.click('#a-dene'); ph.wait_for_timeout(200); [ph.click('[data-k=y][data-d="1"]') for _ in range(3)]; [ph.click('[data-k=o][data-d="1"]') for _ in range(4)]; [ph.click('[data-k=b][data-d="1"]') for _ in range(6)]; ph.screenshot(path=out + 'p3_dene.png')
    print('telefonda yatay taşma:', ph.evaluate("document.documentElement.scrollWidth > window.innerWidth"))
    b.close()
# sahne özet sayfası
ims = [Image.open(out + f'sahne{i+1}.png') for i in range(9)]; w, h = ims[0].size; s = 0.5
sheet = Image.new('RGB', (int(w * s) * 5 + 24, int(h * s) * 2 + 12), '#888')
for i, im in enumerate(ims): sheet.paste(im.resize((int(w * s), int(h * s))), (6 + (i % 5) * (int(w * s) + 3), 4 + (i // 5) * (int(h * s) + 4)))
sheet.save(out + 'sahneler.png'); print('hatalar:', errs)
