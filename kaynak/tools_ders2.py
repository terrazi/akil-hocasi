from playwright.sync_api import sync_playwright
from PIL import Image
out = '/home/claude/ders/shots/'; errs = []
NOSS = "try{Object.defineProperty(window,'speechSynthesis',{configurable:true,writable:true,value:undefined});}catch(e){} window.__hiz = 60; window.__perdeYok = true;"
tasma = "(function(){var v=document.querySelector('#v-ders');return v.scrollWidth - v.clientWidth;})()"
def akis(pg, ad):
    pg.click('#konu-2'); pg.wait_for_timeout(300); print(ad, 'başlık:', pg.inner_text('#d-baslik').replace('\n', ' | '))
    n = pg.evaluate("__ba.D().sahneler.length")
    for i in range(n):
        pg.evaluate(f"__ba.Oy.sahne({i}, true)"); pg.wait_for_timeout(600)
        if ad == 't': pg.locator('#iz-sahne-kutu').screenshot(path=out + f'd2_sahne{i+1}.png')
    if ad == 't':
        pg.evaluate("__ba.Oy.sahne(4, true)"); pg.wait_for_timeout(600); pg.screenshot(path=out + 'd2_izle.png')
    # kendiliğinden oynatma: bütün sahneler ve bölüm soruları hızlandırılmış akışta geçiliyor mu
    pg.evaluate("__ba.Oy.sahne(0); __ba.Oy.oynat()"); gecen = []
    for _ in range(40):
        pg.wait_for_timeout(400)
        if pg.evaluate("!!__ba.Oy.soru"):
            q = pg.evaluate("({q: __ba.Oy.soru.q, ans: __ba.Oy.soru.ans, i: __ba.Oy.i})"); gecen.append(q['i'])
            pg.locator('#iz-secenek button').nth(q['ans']).click(); pg.wait_for_timeout(100)
            if pg.locator('[data-is=devam]').inner_text() == 'Şimdi sen dene': pg.click('[data-is=devam]'); break
            pg.click('[data-is=devam]')
    print(ad, 'bölüm soruları şu sahnelerden sonra geldi:', gecen, '| adım:', pg.evaluate("__ba.st.adim"))
    # sıralama: önce yanlış, sonra doğru
    for t in range(2):
        g = pg.evaluate("__ba.D().dene.g[__ba.D().dene.tur]"); d = sorted(g['v'], reverse=not g['kb'])
        if t == 0:
            for v in [d[1], d[0], d[2], d[3]]: pg.click(f'[data-sayi="{v}"]')
            pg.click('#dn-kontrol'); pg.wait_for_timeout(100); print(ad, ' sıralama yanlış ipucu:', pg.inner_text('#dn-geri')[:110])
            if ad == 't': pg.screenshot(path=out + 'd2_dene_sira.png')
            for v in [d[1], d[0]]: pg.click(f'[data-geri="{v}"]')
            for v in [d[0], d[1]]: pg.click(f'[data-sayi="{v}"]')
            sec = pg.evaluate("__ba.D().dene.sec"); 
            if sec != d:
                for v in sec: pg.click(f'[data-geri="{v}"]')
                for v in d: pg.click(f'[data-sayi="{v}"]')
        else:
            for v in d: pg.click(f'[data-sayi="{v}"]')
        pg.click('#dn-kontrol'); pg.wait_for_timeout(100); print(ad, ' sıralama doğru:', pg.inner_text('#dn-geri')[:80]); pg.click('#dn-sonraki'); pg.wait_for_timeout(150)
    for t in range(2):
        g = pg.evaluate("__ba.D().dene.g[__ba.D().dene.tur]"); dogru = round(g['n'] / g['adim'] + 1e-9) * g['adim'] if (g['n'] // (g['adim'] // 10)) % 10 != 5 else (g['n'] // g['adim'] + 1) * g['adim']
        alt = g['n'] // g['adim'] * g['adim']; yanlis = alt if dogru != alt else alt + g['adim']
        pg.click(f'[data-yuv="{yanlis}"]'); pg.click('#dn-kontrol'); pg.wait_for_timeout(100); y = pg.inner_text('#dn-geri')[:60]
        pg.click(f'[data-yuv="{dogru}"]'); pg.click('#dn-kontrol'); pg.wait_for_timeout(100); print(ad, ' yuvarlama', g['n'], '→', dogru, '| yanlışta:', y, '| doğruda:', pg.inner_text('#dn-geri')[:90])
        if t == 0: pg.screenshot(path=out + f'd2_dene_yuv_{ad}.png')
        assert pg.is_visible('#dn-sonraki'), 'doğru cevap kabul edilmedi'
        pg.click('#dn-sonraki'); pg.wait_for_timeout(150)
    pg.click('#ts-basla'); pg.wait_for_timeout(200); turler = []
    for i in range(8):
        q = pg.evaluate("({ans: __ba.Test.sorular[__ba.Test.i].ans, tur: __ba.Test.sorular[__ba.Test.i].tur, n: __ba.Test.sorular[__ba.Test.i].opts.length})"); turler.append(q['tur'])
        if i == 0 and ad == 't': pg.screenshot(path=out + 'd2_test.png')
        pg.locator('#ts-secenek button').nth(q['ans'] if i != 3 else (q['ans'] + 1) % q['n']).click(); pg.click('#ts-ileri'); pg.wait_for_timeout(80)
    pg.wait_for_timeout(250); print(ad, 'test türleri:', turler, '| sonuç:', pg.inner_text('#ts-sonuc h3'), '| taşma:', pg.evaluate(tasma))
    if ad == 't': pg.screenshot(path=out + 'd2_sonuc.png')
    pg.click('#d-geri'); pg.wait_for_timeout(200); print(ad, 'ana sayfa: 1. konu dolu yıldız', pg.locator('#konu-1 .durum i.dolu').count(), '| 2. konu dolu yıldız', pg.locator('#konu-2 .durum i.dolu').count())
    if ad == 'p': pg.screenshot(path=out + 'd2_ana_p.png')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ad, w, h, sc in (('t', 1280, 800, 1), ('p', 390, 844, 2)):
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=sc); ctx.add_init_script(NOSS); pg = ctx.new_page()
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(400); akis(pg, ad)
    b.close()
ims = [Image.open(out + f'd2_sahne{i+1}.png') for i in range(8)]; w, h = ims[0].size; s = 0.5
sheet = Image.new('RGB', (int(w * s) * 4 + 18, int(h * s) * 2 + 12), '#8894AD')
for i, im in enumerate(ims): sheet.paste(im.resize((int(w * s), int(h * s))), (6 + (i % 4) * (int(w * s) + 3), 4 + (i // 4) * (int(h * s) + 4)))
sheet.save(out + 'd2_sahneler.png'); print('hatalar:', errs)
