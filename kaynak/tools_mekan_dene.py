# İngilizce Keşif denetimi: grup listesi, mekan listesi, sahne, nesneye dokunma, tanıtım, bul bakalım, test
from playwright.sync_api import sync_playwright
import tempfile
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
def akis(p, ad, w, h, sc):
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad == 'p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(400)
    tasma = lambda: pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    # ana ekrandaki kart
    if not pg.locator('[data-imk-ac]').count(): errs.append(ad + ' ana ekranda Keşif kartı yok')
    pg.click('[data-imk-ac]'); pg.wait_for_timeout(400)
    grup = pg.locator('.imk-grup').count()
    print(ad, 'grup:', grup, '| mekan:', pg.evaluate("__ba.IMK_MEKAN.length"), '| taşma', tasma())
    if grup < 10: errs.append(ad + ' grup sayısı az')
    pg.screenshot(path=out + f'imk_grup_{ad}.png')
    pg.click('.imk-grup'); pg.wait_for_timeout(300)
    mk = pg.locator('.imk-mekan').count(); print(ad, '  grup içi mekan:', mk, '| taşma', tasma())
    if not mk: errs.append(ad + ' grup içinde mekan yok')
    pg.click('.imk-mekan'); pg.wait_for_timeout(500)
    nes = pg.locator('.imk-nesne').count()
    print(ad, '  sahnedeki nesne:', nes, '| tanıtım metni:', pg.locator('.imk-tanit').count(), '| taşma', tasma())
    if nes < 5: errs.append(ad + ' sahnede nesne yok')
    if not pg.locator('.imk-tanit').count(): errs.append(ad + ' tanıtım metni çıkmadı')
    # resimler yüklendi mi
    gor = pg.evaluate("Array.from(document.querySelectorAll('.imk-nesne')).filter(b=>b.querySelector('img,svg')).length")
    print(ad, '  resmi olan nesne:', gor, '/', nes)
    if gor != nes: errs.append(ad + ' bazı nesnelerin resmi yok')
    pg.screenshot(path=out + f'imk_sahne_{ad}.png')
    # nesneye dokun
    pg.click('.imk-nesne'); pg.wait_for_timeout(400)
    print(ad, '  dokunma yazısı:', pg.inner_text('.imk-kart-yazi').replace('\n', ' ')[:50], '| açık nesne:', pg.locator('.imk-nesne.acik').count())
    if not pg.locator('.imk-nesne.acik').count(): errs.append(ad + ' nesne açılmadı')
    soz = pg.evaluate("window.__soz.length"); print(ad, '  seslendirme sayısı:', soz)
    if not soz: errs.append(ad + ' ses çıkmadı')
    # bul bakalım
    pg.click('[data-imk-kip="bul"]'); pg.wait_for_timeout(500)
    print(ad, '  bul görevi:', pg.inner_text('.imk-gorev')[:40], '| soru:', pg.evaluate("__ba.IngMekan.st.liste.length"))
    hedef = pg.evaluate("__ba.IngMekan.st.liste[0]")
    pg.click(f'.imk-nesne[data-imk-nesne="{hedef}"]'); pg.wait_for_timeout(1200)
    print(ad, '  doğru sonrası puan:', pg.evaluate("__ba.IngMekan.st.puan"), '| sıra:', pg.evaluate("__ba.IngMekan.st.i"))
    if pg.evaluate("__ba.IngMekan.st.puan") != 10: errs.append(ad + ' bul bakalım puanı işlemedi')
    pg.screenshot(path=out + f'imk_bul_{ad}.png')
    # test (önce keşfe dön, oradan teste geç)
    pg.click('[data-imk-kip="kesif"]'); pg.wait_for_timeout(400)
    pg.click('[data-imk-kip="test"]'); pg.wait_for_timeout(500)
    print(ad, '  test soru:', pg.evaluate("__ba.IngMekan.st.liste.length"), '| tür:', pg.evaluate("__ba.IngMekan.st.liste.map(q=>q.t).join()")[:60])
    sec = pg.locator('[data-imk-cevap]').count(); print(ad, '  ilk soruda şık:', sec)
    if sec != 4: errs.append(ad + ' testte 4 şık yok')
    dg = pg.evaluate("__ba.IngMekan.st.liste[0].w")
    pg.click(f'[data-imk-cevap="{dg}"]'); pg.wait_for_timeout(1400)
    print(ad, '  test puanı:', pg.evaluate("__ba.IngMekan.st.puan"), '| 2. soru türü:', pg.evaluate("__ba.IngMekan.st.liste[1].t"))
    if pg.evaluate("__ba.IngMekan.st.puan") != 10: errs.append(ad + ' test puanı işlemedi')
    pg.screenshot(path=out + f'imk_test_{ad}.png')
    # testi bitir
    pg.evaluate("(()=>{const s=__ba.IngMekan.st; while(s.i<s.liste.length){ s.puan+=10; s.dogru++; s.i++; } __ba.IngMekan.bitir();})()"); pg.wait_for_timeout(400)
    print(ad, '  bitiş puanı:', pg.inner_text('.io-puan').replace('\n', ' '), '| kayıt:', pg.evaluate("JSON.stringify(__ba.Kayit.al().imk||{}).slice(0,70)"))
    ctx.close()
with sync_playwright() as p:
    akis(p, 't', 1280, 800, 2); akis(p, 'p', 390, 844, 3)
print('hatalar:', errs[:8])
