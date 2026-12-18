# Önizleme yapısı (dist/onizleme.html) denetimi: hakkı olmayan öğrenci Teneffüs Arası'nda dört oyunu "Dene" ile açabilir; hak düşmez; tablet yapısında "Dene" yoktur.
from playwright.sync_api import sync_playwright
import tempfile, sys
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
def akis(p, ad, w, h, sc, dosya):
    d = tempfile.mkdtemp()
    ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad == 'p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)))
    pg.goto('file:///home/claude/ders/dist/' + dosya); pg.wait_for_timeout(400)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(300)
    pg.evaluate("window.__hiz = 1")
    n = pg.locator('#a-oyun [data-oyna-dene]').count(); kilit = pg.locator('#a-oyun .chip').count()
    print(ad, dosya, '| Dene düğmesi:', n, '| Kilitli etiketi:', kilit, '|', pg.inner_text('#a-oyun .small')[:120])
    if dosya == 'index.html':
        if n: errs.append('tablet yapısında Dene düğmesi var')
        ctx.close(); return
    if n != 4: errs.append(ad + ' Dene düğmesi sayısı ' + str(n))
    pg.locator('#a-oyun').scroll_into_view_if_needed(); pg.screenshot(path=out + f'on_kose_{ad}.png')
    for k in ['pen', 'es', 'su', 'bl']:
        pg.click(f'#a-oyun [data-oyna-dene="{k}"]'); pg.wait_for_timeout(500)
        gor = pg.evaluate("[...document.querySelectorAll('.view')].filter(v => !v.hidden && getComputedStyle(v).display !== 'none').map(v => v.id).join()")
        yazi = pg.inner_text('#oy-skor' if k == 'pen' else '#ms-skor').replace('\n', ' ')
        print(ad, ' ', k, '| görünüm:', gor, '| skor:', yazi[:60])
        if 'Deneme' not in yazi: errs.append(ad + ' ' + k + ' deneme olarak açılmadı')
        if k == 'pen': pg.click('#v-oyun .geri')
        else: pg.click('#ms-pano [data-ms="cik"]')
        pg.wait_for_timeout(300)
        geri = pg.evaluate("!document.querySelector('#v-ana').hidden")
        if not geri: errs.append(ad + ' ' + k + ' çıkınca ana ekrana dönmedi')
    print(ad, ' hak (değişmemeli):', pg.evaluate("JSON.stringify(__ba.Odul.durum().hak)"))
    ctx.close()
with sync_playwright() as p:
    akis(p, 't', 1280, 800, 1, 'onizleme.html'); akis(p, 'p', 390, 844, 2, 'onizleme.html'); akis(p, 't', 1280, 800, 1, 'index.html')
print('hatalar:', errs)
