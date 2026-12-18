# Kur'an dersinden ekran görüntüsü: Arap harfi boyutu ve sağdan sola düzen
from playwright.sync_api import sync_playwright
import tempfile
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 900}, device_scale_factor=2)
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(150); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(400)
    pg.evaluate("__ba.dersAc(__ba.DERSLER.filter(d=>d.id==='k3-6-1')[0])"); pg.wait_for_timeout(300)
    pg.click('#iz-sonraki'); pg.wait_for_timeout(600)      # 2. bölüm: büyük harfler
    pg.click('#iz-oynat'); pg.wait_for_timeout(2500)
    pg.click('#iz-oynat'); pg.wait_for_timeout(300)
    pg.screenshot(path='/home/claude/ders/shots/kuran_sahne.png')
    # harf kutularının x konumları (sağdan sola mı)
    xs = pg.evaluate("Array.from(document.querySelectorAll('#iz-sahne g')).map(g=>{const b=g.getBBox?g.getBBox():null;return b?Math.round(b.x):null;}).filter(x=>x!==null).slice(0,8)")
    print('kutu x konumları:', xs)
    fs = pg.evaluate("Array.from(document.querySelectorAll('#iz-sahne text')).map(t=>t.getAttribute('font-size')).slice(0,10)")
    print('yazı boyutları:', fs)
    # test sorusunda Arapça punto
    pg.evaluate("__ba.Test && __ba.Test.basla ? __ba.Test.basla() : null"); pg.wait_for_timeout(500)
    pg.screenshot(path='/home/claude/ders/shots/kuran_soru.png')
    print('soru .ar sayısı:', pg.locator('.ar').count())
    ctx.close()
