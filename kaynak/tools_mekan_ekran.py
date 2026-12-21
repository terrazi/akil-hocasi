# Seçilen mekânları "tümünü numaralı göster" ile ekran görüntüsüne alır: python3 tools_mekan_ekran.py <çıktı_ön_eki> oda1 oda2 ...
from playwright.sync_api import sync_playwright
import tempfile, sys
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
pre = sys.argv[1]; odalar = sys.argv[2:]; errs = []
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(400)
    pg.click('[data-imk-ac]'); pg.wait_for_timeout(300)
    for o in odalar:
        pg.evaluate("([i,k])=>__ba.IngMekan.mekan(i,k)", [o, 'kesif']); pg.wait_for_timeout(500)
        pg.wait_for_function("(()=>{const im=document.querySelector('#imk-sahne img');return im && im.complete && im.naturalWidth>0})()")
        pg.click('[data-imk-hepsi]'); pg.wait_for_timeout(500)
        el = pg.locator('#imk-sahne'); el.scroll_into_view_if_needed()
        el.screenshot(path=f'/home/claude/ders/shots/{pre}_{o}.png')
        print(o, pg.locator('svg.imk-kat g[data-w]').count(), 'nesne')
print('hatalar:', errs)
