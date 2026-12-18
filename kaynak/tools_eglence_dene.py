# Eğlence köşesi denetimi (tablet + telefon): ana ekran kartları, dört bölüm, konu süzme, cevabı göster, gezinme; ekran görüntüleri.
from playwright.sync_api import sync_playwright
import tempfile, sys
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
def akis(p, ad, w, h, sc):
    d = tempfile.mkdtemp()
    ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad == 'p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(400)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(300)
    pg.evaluate("window.__hiz = 1")
    tasma = lambda: pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    pg.locator('#a-eglence').scroll_into_view_if_needed(); pg.wait_for_timeout(150)
    print(ad, 'eğlence kartları:', pg.inner_text('#a-eglence').replace('\n', ' | ')[:200], '| taşma', tasma())
    pg.screenshot(path=out + f'eg_kose_{ad}.png')
    for kod in ['bilmece', 'tekerleme', 'fikra', 'bilgi']:
        pg.click(f'[data-eglence="{kod}"]'); pg.wait_for_timeout(400)
        gor = pg.evaluate("[...document.querySelectorAll('.view')].filter(v=>!v.hidden).map(v=>v.id).join()")
        n = pg.evaluate("__ba.Eg.liste.length"); kar = pg.evaluate("document.querySelector('#eg-kar .kr')?document.querySelector('#eg-kar .kr').getAttribute('data-kr'):''")
        print(ad, ' ', kod, '| görünüm:', gor, '| kayıt:', n, '| sunucu:', kar, '| başlık:', pg.inner_text('#eg-baslik').replace('\n', ' '), '| taşma', tasma())
        if gor != 'v-eglence': errs.append(ad + ' ' + kod + ' açılmadı')
        if kod == 'bilmece':
            pg.click('[data-eg-is="cevap"]'); pg.wait_for_timeout(250)
            print(ad, '  cevap açıldı:', pg.locator('.eg-cevap').count() == 1, '|', pg.inner_text('.eg-cevap').replace('\n', ' '))
            if pg.locator('.eg-cevap').count() != 1: errs.append(ad + ' cevap açılmadı')
            kon = pg.locator('[data-eg-konu]').nth(3); ad2 = kon.get_attribute('data-eg-konu'); kon.click(); pg.wait_for_timeout(250)
            print(ad, '  konu süzme:', ad2, '→', pg.evaluate("__ba.Eg.liste.length"), 'kayıt | hepsi aynı konu:', pg.evaluate("__ba.Eg.liste.every(x=>x.k===__ba.Eg.konu)"))
        pg.click('[data-eg-is="sonraki"]'); pg.wait_for_timeout(200)
        pg.click('[data-eg-is="karistir"]'); pg.wait_for_timeout(200)
        if tasma() > 0: errs.append(ad + ' ' + kod + ' yatay taşma')
        pg.screenshot(path=out + f'eg_{kod}_{ad}.png')
        pg.click('#eg-geri'); pg.wait_for_timeout(250)
        if pg.evaluate("__ba.st.gorunum") != 'ana': errs.append(ad + ' ' + kod + ' geri dönmedi')
        pg.locator('#a-eglence').scroll_into_view_if_needed()
    ctx.close()
with sync_playwright() as p:
    akis(p, 't', 1280, 800, 1); akis(p, 'p', 390, 844, 2)
print('hatalar:', errs)
