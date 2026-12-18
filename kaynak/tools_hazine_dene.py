# Bilgi Hazinesi denetimi: merdiven, süre, şık seçme, jokerler, baraj, bitiş.
from playwright.sync_api import sync_playwright
import tempfile
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
def akis(p, ad, w, h, sc):
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad == 'p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(400)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(300)
    tasma = lambda: pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    pg.click('[data-eglence="hazine"]'); pg.wait_for_timeout(300); pg.click('[data-ms="basla"]'); pg.wait_for_timeout(500)
    print(ad, 'merdiven:', pg.locator('.hz-merdiven li').count(), '| şık:', pg.locator('.hz-sik').count(), '| joker:', pg.locator('.hz-joker').count(), '| süre:', pg.inner_text('#hz-sure'), '| taşma', tasma())
    z = pg.evaluate("__ba.Hazine.st.sorular.map(q=>q.sik.length).join()"); zz = pg.evaluate("__ba.Hazine.st.sorular.length")
    print(ad, '  soru sayısı:', zz, '| her soruda 4 şık:', z == ','.join(['4'] * zz), '| doğru şık yeri:', pg.evaluate("__ba.Hazine.st.sorular.map(q=>q.dogruIx).join()"))
    if zz != 12: errs.append(ad + ' 12 soru seçilmedi')
    pg.click('[data-hz-joker="yari"]'); pg.wait_for_timeout(200)
    print(ad, '  yarı yarıya sonrası açık şık:', pg.locator('.hz-sik:not(.yok)').count(), '| doğru hâlâ açık:', pg.evaluate("__ba.Hazine.st.kalan.indexOf(__ba.Hazine.st.sorular[0].dogruIx)>=0"))
    if pg.locator('.hz-sik:not(.yok)').count() != 2: errs.append(ad + ' yarı yarıya iki şık bırakmadı')
    pg.click('[data-hz-joker="seyirci"]'); pg.wait_for_timeout(200)
    pay = pg.evaluate("JSON.stringify(__ba.Hazine.st.seyirci)"); print(ad, '  seyirci oyu:', pay, '| çubuk:', pg.locator('.hz-oy').count())
    pg.click('[data-hz-joker="telefon"]'); pg.wait_for_timeout(200)
    print(ad, '  telefon:', pg.inner_text('.hz-ipucu')[:60])
    pg.screenshot(path=out + f'hz_soru_{ad}.png')
    pg.evaluate("(()=>{const s=__ba.Hazine.st;__ba.Hazine.sec(s.sorular[0].dogruIx);})()"); pg.wait_for_timeout(3200)
    print(ad, '  doğru sonrası basamak:', pg.evaluate("__ba.Hazine.st.basamak"), '| pano:', pg.inner_text('#ms-pano').split('\n')[0])
    if pg.evaluate("__ba.Hazine.st.basamak") != 1: errs.append(ad + ' basamak ilerlemedi')
    pg.click('[data-ms="devam"]'); pg.wait_for_timeout(400)
    # 2. soru açılınca doğru şık İŞARETLİ OLMAMALI (acik bayrağı sıfırlanmalı)
    isaretli = pg.locator('.hz-sik.dogru').count()
    print(ad, '  2. soruda işaretli doğru şık:', isaretli, '| acik bayrağı:', pg.evaluate("__ba.Hazine.st.acik"))
    if isaretli: errs.append(ad + ' 2. soruda doğru şık işaretli geliyor')
    if pg.evaluate("__ba.Hazine.st.acik"): errs.append(ad + ' yeni soruda acik bayrağı sıfırlanmadı')
    print(ad, '  2. soru jokerleri yenilenmedi mi:', pg.locator('.hz-joker.bitti').count(), '(3 olmalı)')
    if pg.locator('.hz-joker.bitti').count() != 3: errs.append(ad + ' jokerler yenilenmiş')
    # yanlış cevap
    pg.evaluate("(()=>{const s=__ba.Hazine.st;const q=s.sorular[s.basamak];__ba.Hazine.sec(s.kalan.filter(i=>i!==q.dogruIx)[0]);})()"); pg.wait_for_timeout(3200)
    print(ad, '  yanlış sonrası:', pg.inner_text('#ms-pano').replace('\n', ' ')[:95])
    if not pg.evaluate("__ba.Hazine.st.bitti"): errs.append(ad + ' yanlışta bitmedi')
    pg.screenshot(path=out + f'hz_son_{ad}.png')
    if tasma() > 0: errs.append(ad + ' yatay taşma')
    ctx.close()
with sync_playwright() as p:
    akis(p, 't', 1280, 800, 1); akis(p, 'p', 390, 844, 2)
print('hatalar:', errs)
