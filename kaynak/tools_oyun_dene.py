# Penaltı oyunu denetimi: ödül kazanma, kilit, iki kip, nişangâh, sonuçlar, sesler, yönetici ayarları; ekran görüntüleri
from playwright.sync_api import sync_playwright
import tempfile, json, sys
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
def akis(p, ad, w, h, sc):
    d = tempfile.mkdtemp()
    ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad == 'p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(400)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(300)
    print(ad, 'ana ekran oyun kartı:', pg.inner_text('#a-oyun').replace('\n', ' | '))
    pg.locator('#a-oyun').scroll_into_view_if_needed(); pg.screenshot(path=out + f'oy_kilitli_{ad}.png')
    # bir konu testi: önce 1 yanlışla (ödül yok), sonra hepsi doğru (ödül)
    def test_coz(yanlis):
        pg.evaluate("__ba.dersAc('m3-1-1')"); pg.wait_for_timeout(150); pg.evaluate("document.querySelector('#a-test').click()"); pg.wait_for_timeout(100); pg.click('#ts-basla'); pg.wait_for_timeout(100)
        n = pg.evaluate("__ba.Test.sorular.length")
        for i in range(n):
            a = pg.evaluate("__ba.Test.sorular[__ba.Test.i].ans"); o = pg.evaluate("__ba.Test.sorular[__ba.Test.i].opts.length")
            pg.click(f'#ts-secenek [data-o="{(a + 1) % o if i < yanlis else a}"]'); pg.click('#ts-ileri'); pg.wait_for_timeout(40)
        pg.wait_for_timeout(150)
    test_coz(1); print(ad, 'bir yanlışla:', pg.evaluate("JSON.stringify(__ba.Test.odul)"), '|', pg.inner_text('.card.odul').replace('\n', ' ') if pg.query_selector('.card.odul') else '-', '| hak:', pg.evaluate("__ba.Odul.durum().hak.pen"))
    test_coz(0); print(ad, 'hepsi doğru:', pg.evaluate("JSON.stringify(__ba.Test.odul)"), '|', pg.inner_text('.card.odul').replace('\n', ' '), '| hak:', pg.evaluate("__ba.Odul.durum().hak.pen"), '| ses:', pg.evaluate("window.__soz.slice(-1)[0].metin"))
    pg.screenshot(path=out + f'oy_odul_{ad}.png')
    pg.click('#ts-oyun'); pg.wait_for_timeout(300); print(ad, 'oyun köşesi:', pg.inner_text('#a-oyun').replace('\n', ' | ')[:260]); pg.screenshot(path=out + f'oy_kose_{ad}.png'); pg.click('[data-oyna="pen"]'); pg.wait_for_timeout(400)
    print(ad, 'oyun açıldı:', pg.evaluate("__ba.st.gorunum"), '| pano:', pg.inner_text('#oy-pano').replace('\n', ' | ')[:120], '| ölçek', round(pg.evaluate("__ba.Oyun.olcek"), 3), '| taşma', pg.evaluate("document.documentElement.scrollWidth - window.innerWidth"))
    pg.screenshot(path=out + f'oy_secim_{ad}.png')
    kutu = lambda: pg.evaluate("(function(){const r=document.querySelector('#oy-sahne').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
    def nokta(x, y): k = kutu(); return k[0] + x / 1000 * k[2], k[1] + y / 640 * k[3]
    # ---- 1. el: Sen at ----
    pg.click('[data-oy="at"]'); pg.wait_for_timeout(900)
    print(ad, 'Sen at → aşama:', pg.evaluate("__ba.Oyun.st.asama"), '| hak:', pg.evaluate("__ba.Odul.durum().hak.pen"), '| ipucu:', pg.inner_text('#oy-alt'))
    x, y = nokta(650, 150); pg.mouse.move(x, y); pg.wait_for_timeout(120)
    print(ad, ' nişangâh görünür:', pg.evaluate("!document.querySelector('#oy-nisan').hidden"), pg.evaluate("[document.querySelector('#oy-nisan').style.left, document.querySelector('#oy-nisan').style.top]"), '| imleç:', pg.evaluate("getComputedStyle(document.querySelector('#oy-dok')).cursor"))
    pg.screenshot(path=out + f'oy_nisan_{ad}.png')
    hedefler = [(700, 130, 0.99, 'gol'), (500, 300, 0.0, 'kurtaris'), (300, 250, 0.99, 'gol'), (270, 110, 0.0, 'direk'), (640, 290, 0.0, 'kurtaris')]
    for i, (hx, hy, zar, bekl) in enumerate(hedefler):
        pg.wait_for_function("__ba.Oyun.st && __ba.Oyun.st.asama === 'nisan'", timeout=8000)
        pg.evaluate(f"__ba.Oyun.zar = function () {{ return {zar}; }}")
        x, y = nokta(hx, hy); pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.up()
        pg.wait_for_timeout(1250); pg.screenshot(path=out + f'oy_at{i}_ucus_{ad}.png')
        pg.wait_for_function("__ba.Oyun.st.asama === 'sonuc'", timeout=8000); pg.wait_for_timeout(520)
        r = pg.evaluate("__ba.Oyun.st.sonuc.slice(-1)[0]"); print(ad, f' atış {i + 1}: hedef ({hx},{hy}) → {r}', 'TAMAM' if r == bekl else 'BEKLENEN ' + bekl, '| kartal:', pg.evaluate("__ba.Oyun.kartal.ad"), '| aslan:', pg.evaluate("__ba.Oyun.aslan.ad"), '| pankart:', pg.inner_text('.oy-pankart'))
        pg.screenshot(path=out + f'oy_at{i}_sonuc_{ad}.png'); pg.wait_for_timeout(950); 
        if i == 0: pg.screenshot(path=out + f'oy_at{i}_sonra_{ad}.png')
    pg.wait_for_function("__ba.Oyun.st.asama === 'bitti'", timeout=8000); pg.wait_for_timeout(300)
    print(ad, 'el sonu:', pg.inner_text('#oy-pano').replace('\n', ' | '), '| skor:', pg.inner_text('#oy-skor').replace('\n', ' '))
    pg.screenshot(path=out + f'oy_elsonu_{ad}.png')
    # ---- 2. el: Sen kurtar ----
    pg.click('[data-oy="sonraki"]'); pg.wait_for_timeout(200); pg.click('[data-oy="kurtar"]'); pg.wait_for_timeout(300)
    print(ad, 'Sen kurtar → hak:', pg.evaluate("__ba.Odul.durum().hak.pen"), '| ipucu:', pg.inner_text('#oy-alt'))
    # zar sabitlenir: v = 0.7 → hedef sağ yan (682, 255); v = 0.05 → hedef ortada (450, 166)
    def hedefBekle(v): return ({'x': 500 + (v - 0.5) * 110, 'y': 160 + v * 130} if v < 0.12 else {'x': 500 + (1 if v >= 0.5 else -1) * (95 + v * 125), 'y': 122 + v * 190})
    # (zar, işaret: 'yakin' | 'uzak' | 'yok' | 'degistir', beklenen)
    plan = [(0.7, 'yakin', 'kurtaris'), (0.7, 'uzak', 'gol'), (0.05, 'yok', 'kurtaris'), (0.3, 'degistir', 'kurtaris'), (0.7, 'yok', 'gol')]
    for i, (v, isr, bekl) in enumerate(plan):
        pg.wait_for_function("__ba.Oyun.st.asama === 'isaret'", timeout=9000); pg.evaluate(f"__ba.Oyun.zar = function () {{ return {v}; }}")
        pg.wait_for_timeout(650); hb = hedefBekle(v)
        yakin = pg.evaluate("document.querySelector('#oy-sahne').classList.contains('yakin')"); k = kutu(); kc = pg.evaluate("(function(){const r=document.querySelector('#oy-cerceve').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
        gorunen = [round((kc[0] - k[0]) / k[2] * 1000), round((kc[1] - k[1]) / k[3] * 640), round((kc[0] + kc[2] - k[0]) / k[2] * 1000), round((kc[1] + kc[3] - k[1]) / k[3] * 640)]
        if i == 0:
            print(ad, ' yakın görünüm:', yakin, '| görünen sahne alanı (x0,y0,x1,y1):', gorunen, '| sayaç:', pg.inner_text('#oy-sayac'), '| imleç:', pg.evaluate("getComputedStyle(document.querySelector('#oy-dok')).cursor"), '| ipucu:', pg.inner_text('#oy-alt'))
            x, y = nokta(600, 200); pg.mouse.move(x, y); pg.wait_for_timeout(80)
            print(ad, ' gezinirken nişangâh:', pg.evaluate("!document.querySelector('#oy-nisan').hidden"), '| işaret:', pg.evaluate("JSON.stringify(__ba.Oyun.st.isaret)"), '| halka gizli:', pg.evaluate("document.querySelector('#oy-alan').hidden"))
        if isr in ('yakin', 'uzak', 'degistir'):
            if isr == 'degistir': x, y = nokta(700, 150); pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(120)       # önce yanlış yer, sonra düzeltme
            hx, hy = (hb['x'] + 12, hb['y'] + 8) if isr != 'uzak' else (1000 - hb['x'], hb['y'])
            x, y = nokta(hx, hy); pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(150)
            m = pg.evaluate("__ba.Oyun.st.isaret"); print(ad, f'  işaret: ({round(m["x"])},{round(m["y"])})', '| nişangâh sabit:', pg.evaluate("document.querySelector('#oy-nisan').classList.contains('sabit')"), '| halka:', pg.evaluate("[document.querySelector('#oy-alan').style.left, document.querySelector('#oy-alan').style.top, !document.querySelector('#oy-alan').hidden].join()"))
        if i < 2: pg.screenshot(path=out + f'oy_kurtar{i}_isaret_{ad}.png')
        pg.wait_for_function("__ba.Oyun.st.asama === 'ucus'", timeout=9000); h = pg.evaluate("__ba.Oyun.st.hedef"); pg.wait_for_timeout(430)
        if i < 2: pg.screenshot(path=out + f'oy_kurtar{i}_ucus_{ad}.png')
        pg.wait_for_function("__ba.Oyun.st.asama === 'sonuc'", timeout=8000); pg.wait_for_timeout(450)
        r = pg.evaluate("__ba.Oyun.st.sonuc.slice(-1)[0]"); uy = abs(h['x'] - hb['x']) < 1 and abs(h['y'] - hb['y']) < 1
        print(ad, f' şut {i + 1}: hedef ({round(h["x"])},{round(h["y"])}) işaret {isr} → {r}', 'TAMAM' if r == bekl and uy else 'HATA', '| kartal:', pg.evaluate("__ba.Oyun.kartal.ad"), '| pankart:', pg.inner_text('.oy-pankart'), '| yakın:', pg.evaluate("__ba.Oyun.yakin"))
        if r != bekl or not uy: errs.append(f'{ad} kurtar şut {i + 1}: {r}, beklenen {bekl}')
        if i < 2: pg.screenshot(path=out + f'oy_kurtar{i}_sonuc_{ad}.png')
        if i == 0: pg.wait_for_timeout(1500); print(ad, '  sonuçtan sonra yakın:', pg.evaluate("__ba.Oyun.yakin"), '| pankart gizli:', pg.evaluate("document.querySelector('.oy-pankart').hidden")); pg.screenshot(path=out + f'oy_kurtar0_sonra_{ad}.png')
    pg.wait_for_function("__ba.Oyun.st.asama === 'bitti'", timeout=9000); pg.wait_for_timeout(300)
    print(ad, 'el sonu:', pg.inner_text('#oy-pano').replace('\n', ' | '))
    print(ad, 'sesler:', pg.evaluate("Array.from(new Set(__ba.OyunSes.gunluk)).join(', ')"), '| ses bağlamı:', pg.evaluate("__ba.OyunSes.ctx ? __ba.OyunSes.ctx.state : 'yok'"))
    pg.click('[data-oy="cik"]'); pg.wait_for_timeout(300)
    print(ad, 'çıkış → görünüm:', pg.evaluate("__ba.st.gorunum"), '| kalan hak:', pg.evaluate("__ba.Odul.durum().hak.pen"), '| kayıt:', pg.evaluate("JSON.stringify(__ba.Kayit.al().oyun)"))
    pg.evaluate("__ba.anaCiz(); __ba.goster('ana')"); pg.wait_for_timeout(200); print(ad, 'ana ekran oyun kartı:', pg.inner_text('#a-oyun').replace('\n', ' | '))
    pg.locator('#a-oyun').scroll_into_view_if_needed(); pg.screenshot(path=out + f'oy_acik_{ad}.png')
    # son el: geri tuşuyla çıkış, hak düşmüş olmalı
    pg.click('[data-oyna="pen"]'); pg.wait_for_timeout(300); pg.click('[data-oy="at"]'); pg.wait_for_timeout(300); print(ad, 'geri tuşu:', pg.evaluate("window.baGeri()"), pg.evaluate("__ba.st.gorunum"), '| kalan hak:', pg.evaluate("__ba.Odul.durum().hak.pen"), '| kart:', pg.inner_text('#a-oyun').replace('\n', ' | ')[:60])
    # yönetici: ayarlar ve deneme oyunu
    pg.click('#a-cikis'); pg.wait_for_timeout(200); pg.fill('#g-kart [name=un]', 'Admin'); pg.fill('#g-kart [name=pw]', 'Yonetici1'); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(200)
    pg.click('[data-sekme="ayarlar"]'); pg.wait_for_timeout(100); pg.click('[data-oyun-ayar="pen.yuzde"][data-v="80"]'); pg.click('[data-oyun-ayar="gunluk"][data-v="1"]'); pg.wait_for_timeout(100)
    print(ad, 'yönetici ayarı:', pg.evaluate("JSON.stringify(__ba.Ayar.oyun())"), '| taşma', pg.evaluate("document.documentElement.scrollWidth - window.innerWidth"))
    pg.locator('[data-oyun-dene="pen"]').scroll_into_view_if_needed(); pg.screenshot(path=out + f'oy_ayar_{ad}.png')
    pg.click('[data-oyun-dene="pen"]'); pg.wait_for_timeout(300); print(ad, 'deneme oyunu:', pg.evaluate("__ba.st.gorunum"), pg.inner_text('#oy-skor').replace('\n', ' '))
    pg.click('#oy-geri'); pg.wait_for_timeout(200); print(ad, 'denemeden dönüş:', pg.evaluate("__ba.st.gorunum"))
    pg.click('[data-oyun-ayar="pen.acik"][data-b="0"]'); pg.wait_for_timeout(80); print(ad, 'oyun kapalı → kontrol:', pg.evaluate("JSON.stringify(__ba.Odul.kontrol(8, 8))")); pg.click('[data-oyun-ayar="pen.acik"][data-b="1"]')
    print(ad, '%80 eşiği: 7/8 →', pg.evaluate("JSON.stringify(__ba.Odul.kontrol(7, 8))"), '| 6/8 →', pg.evaluate("JSON.stringify(__ba.Odul.kontrol(6, 8))"), '| günlük sınır (1) →', pg.evaluate("JSON.stringify(__ba.Odul.kontrol(8, 8))"))
    ctx.close()
with sync_playwright() as p:
    for ad, w, h, sc in ([('t', 1280, 800, 1)] if len(sys.argv) < 2 else [('t', 1280, 800, 1), ('p', 390, 780, 2)] if sys.argv[1] == 'tp' else [('p', 390, 780, 2)]): akis(p, ad, w, h, sc)
print('hatalar:', errs)
