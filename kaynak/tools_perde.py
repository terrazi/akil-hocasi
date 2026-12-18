# Açılış/kapanış denetimi: video yolu (tablet yatay, telefon dikey), sessiz oynatmaya düşme, kare şeridi yedeği
from playwright.sync_api import sync_playwright
out = '/home/claude/ders/shots/'; errs = []
DURUM = "(() => { const v = document.getElementById('teyze-video'), p = document.getElementById('perde'); return { perde: !p.hidden, sinif: p.className, t: +v.currentTime.toFixed(2), sessiz: v.muted, duraklamis: v.paused, hazir: v.readyState, w: v.videoWidth, kutu: [Math.round(v.getBoundingClientRect().left), Math.round(v.getBoundingClientRect().width), Math.round(v.getBoundingClientRect().height)], yazi: getComputedStyle(document.getElementById('perde-yazi')).opacity, ana: !document.getElementById('v-ana').hidden }; })()"
def page(b, w, h, scale=1, init=''):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=scale)
    if init: ctx.add_init_script(init)
    pg = ctx.new_page(); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); return pg
with sync_playwright() as p:
    for ad, args in (('varsayilan', ['--no-sandbox']), ('sesli izinli', ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])):
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=args)
        pg = page(b, 1280, 800)
        for bekle, etiket in ((1000, '1.0'), (2600, '3.6'), (3700, '7.3'), (1500, '8.8'), (1800, 'bitis')):
            pg.wait_for_timeout(bekle); d = pg.evaluate(DURUM); print(ad, 'tablet', etiket, d)
            if ad == 'varsayilan' and etiket != 'bitis': pg.screenshot(path=out + 'v_tablet_%s.png' % etiket.replace('.', '_'))
        if ad == 'varsayilan':
            # kapanış: düğmeye dokununca (kullanıcı dokunuşu) video baştan oynar, bitince "görüşmek üzere" ekranı
            pg.click('#kapat'); pg.wait_for_timeout(1500); print('kapanis 1.5 sn:', pg.evaluate(DURUM))
            pg.mouse.click(640, 400); pg.wait_for_timeout(700); print('dokunup gecince: perde', pg.evaluate("!document.getElementById('perde').hidden"), '| kapali ekrani', pg.evaluate("!document.getElementById('v-kapali').hidden"))
            ph = page(b, 390, 844, 2)
            for bekle, etiket in ((1000, '1.0'), (3000, '4.0'), (3400, '7.4'), (1500, '8.9'), (900, 'bitis')):
                ph.wait_for_timeout(bekle); d = ph.evaluate(DURUM); print('telefon', etiket, d)
                if etiket != 'bitis': ph.screenshot(path=out + 'v_tel_%s.png' % etiket.replace('.', '_'))
            # yedek yol: video kapalıyken kare şeridi
            yd = page(b, 1280, 800, 1, 'window.__videoYok = true;'); yd.wait_for_timeout(2500)
            print('yedek (serit) 2.5 sn:', yd.evaluate("({perde: !document.getElementById('perde').hidden, sinif: document.getElementById('perde').className, serit: getComputedStyle(document.getElementById('teyze-yol')).display})"))
            yd.wait_for_timeout(5200); print('yedek bitis: perde', yd.evaluate("!document.getElementById('perde').hidden"))
        b.close()
print('hatalar:', errs)
