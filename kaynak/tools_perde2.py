# Ders sonu (kapanış) videosu denetimi: tablet yatay ve telefon dikey; alt yazı, bitiş, "görüşmek üzere" ekranı
from playwright.sync_api import sync_playwright
out = '/home/claude/ders/shots/'; errs = []
DURUM = "(() => { const v = document.getElementById('teyze-video'), p = document.getElementById('perde'); return { perde: !p.hidden, sinif: p.className, t: +v.currentTime.toFixed(2), sessiz: v.muted, kutu: [Math.round(v.getBoundingClientRect().left), Math.round(v.getBoundingClientRect().width), Math.round(v.getBoundingClientRect().height)], yazi: document.getElementById('perde-yazi').textContent, kapali: !document.getElementById('v-kapali').hidden }; })()"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ad, w, h, sc in (('tablet', 1280, 800, 1), ('tel', 390, 844, 2)):
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=sc); pg = ctx.new_page()
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(1200)
        pg.mouse.click(w // 2, h // 2); pg.wait_for_timeout(700)          # açılışı geç
        print(ad, 'acilis gecildi: perde', pg.evaluate("!document.getElementById('perde').hidden"))
        pg.click('#kapat')
        for bekle, etiket in ((1000, '1.0'), (3000, '4.0'), (3600, '7.6'), (1300, '8.9'), (1900, 'bitis')):
            pg.wait_for_timeout(bekle); d = pg.evaluate(DURUM); print(ad, etiket, d)
            if etiket != 'bitis': pg.screenshot(path=out + 'k_%s_%s.png' % (ad, etiket.replace('.', '_')))
        ctx.close()
    b.close()
print('hatalar:', errs)
