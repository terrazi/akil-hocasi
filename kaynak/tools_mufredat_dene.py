# Müfredat seçimi denetimi: yönetici seçer, ünite adları ve konu dağılımı değişir
from playwright.sync_api import sync_playwright
import tempfile
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 900}, device_scale_factor=2)
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(200)
    for s in (3, 4):
        for prog in ('maarif', 'onceki'):
            pg.evaluate(f"__ba.Ayar.mufredatYaz({s}, '{prog}')")
            for d in (['mat','tur','hay','fen','ing','kur'] if s == 3 else ['mat','tur','fen','sos','ing','kur']):
                ad = pg.evaluate(f"__ba.birimAdlari({s},'{d}')")
                dag = pg.evaluate(f"(()=>{{const o={{}};__ba.DERSLER.filter(x=>x.sinif=={s}&&x.ders=='{d}').forEach(x=>{{const b=__ba.konuBirimi(x);o[b]=(o[b]||0)+1;}});return o;}})()")
                bos = [i for i in range(len(ad)) if str(i) not in dag and i not in dag]
                print(f"{s}|{d} {prog:7s} birim:{len(ad):2d} konu:{sum(dag.values()):3d} boş ünite:{bos}")
                if not ad: errs.append(f'{s}|{d} {prog} birim adı yok')
                mx = max([int(x) for x in dag.keys()] or [0])
                if mx >= len(ad): errs.append(f'{s}|{d} {prog} birim adı eksik (konu birimi {mx})')
    # yönetici panelinde seçim kartı
    pg.evaluate("__ba.Oturum.yoneticiGir()"); pg.evaluate("__ba.nav.sekme='ayarlar'")
    pg.evaluate("__ba.yoneticiCiz()"); pg.evaluate("__ba.goster('yonetici')"); pg.wait_for_timeout(300)
    print('müfredat düğmesi:', pg.locator('[data-muf]').count())
    if pg.locator('[data-muf]').count() != 4: errs.append('müfredat seçim düğmeleri eksik')
    pg.locator('[data-muf="3"][data-v="onceki"]').click(); pg.wait_for_timeout(300)
    print('3. sınıf seçimi sonrası:', pg.evaluate("__ba.Ayar.mufredat(3)"))
    pg.screenshot(path=out + 'muf_ayar.png', full_page=False)
    ctx.close()
print('hatalar:', errs[:6])
