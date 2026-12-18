# Arapça seslendirme denetimi: Türkçe ses motoruna Arap harfi gitmemeli
from playwright.sync_api import sync_playwright
import tempfile, re
errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
AR = re.compile('[\u0600-\u06FF]')
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 900}, device_scale_factor=2)
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    print('kayıtlı okunuş sayısı:', pg.evaluate("Object.keys(__ba.AR_OKU||{}).length"))
    ornek = pg.evaluate("[['ا','elif'],['ب','be'],['بَ','be']].map(x=>[x[0], __ba.arOkunus(x[0])])")
    print('örnek çeviriler:', ornek)
    # metin içinde Arapça
    for t in ['"ا" harfinin adı nedir?', 'بَ nasıl okunur?', 'قُلْ هُوَ اللَّهُ أَحَدٌ']:
        c = pg.evaluate("__ba.arMetinOku(" + repr(t).replace("'", '"', 2) + ")") if False else pg.evaluate("t => __ba.arMetinOku(t)", t)
        print(repr(t), '→', repr(c))
        if AR.search(c): errs.append('çeviride Arap harfi kaldı: ' + c)
        if not c.strip(): errs.append('çeviri boş: ' + t)
    # Ses.soyle Arapça metinle çağrıldığında motora giden metin
    pg.evaluate("window.__soz = []")
    pg.evaluate("__ba.Ses.soyle('\"ا\" harfinin adı nedir?')"); pg.wait_for_timeout(200)
    soz = pg.evaluate("window.__soz.map(x=>x.metin)")
    print('ses motoruna giden:', soz)
    for m in soz:
        if AR.search(m): errs.append('ses motoruna Arap harfi gitti: ' + m)
    ctx.close()
print('hatalar:', errs[:6])
