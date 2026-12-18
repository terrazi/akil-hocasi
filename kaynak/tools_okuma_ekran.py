# Okuma metinli soruların görünümü: test ekranı, bölüm sorusu, sonuç listesi (tablet + telefon). Kullanım: python3 tools_okuma_ekran.py <konu> <tür>
from playwright.sync_api import sync_playwright
import sys
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
konu = sys.argv[1] if len(sys.argv) > 1 else 't3-1-2'; tur = sys.argv[2] if len(sys.argv) > 2 else 'kaAna'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ad, w, h, sc in [('t', 1280, 800, 1), ('p', 390, 780, 2)]:
        pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=sc); pg.add_init_script(MOCK); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(400)
        pg.evaluate(f"__ba.dersAc('{konu}')"); pg.wait_for_timeout(200); pg.evaluate("document.querySelector('#a-test').click()"); pg.wait_for_timeout(100); pg.click('#ts-basla'); pg.wait_for_timeout(100)
        pg.evaluate(f"(function(){{ const T = __ba.Test; T.sorular = [1, 2, 3].map(i => __ba.soruUret('{tur}', i * 131 + 7)); T.cevap = []; T.i = 0; T.ciz(); }})()"); pg.wait_for_timeout(150)
        print(ad, 'test: soru', pg.inner_text('#ts-metin')[:60], '| görsel genişliği', pg.evaluate("document.querySelector('#ts-gorsel svg') ? Math.round(document.querySelector('#ts-gorsel svg').getBoundingClientRect().width) : 0"), '| yazı boyu (px)', pg.evaluate("(function(){ const s = document.querySelector('#ts-gorsel svg'); if (!s) return 0; return (16.5 * s.getBoundingClientRect().width / 420).toFixed(1); })()"), '| taşma', pg.evaluate("document.documentElement.scrollWidth - window.innerWidth"))
        pg.screenshot(path=f'/home/claude/ders/shots/ok_test_{ad}.png')
        for i in range(3):
            pg.click('#ts-secenek [data-o="0"]'); pg.click('#ts-ileri'); pg.wait_for_timeout(60)
        pg.wait_for_timeout(200); pg.screenshot(path=f'/home/claude/ders/shots/ok_sonuc_{ad}.png')
        pg.evaluate("document.querySelector('#a-izle').click()"); pg.wait_for_timeout(150); pg.evaluate(f"(function(){{ const D = __ba.D(); D.soru = function () {{ return __ba.soruUret('{tur}', 138); }}; __ba.Oy.soruSor(0); }})()"); pg.wait_for_timeout(250)
        pg.screenshot(path=f'/home/claude/ders/shots/ok_bolum_{ad}.png'); print(ad, 'hata', errs); pg.close()
    b.close()
