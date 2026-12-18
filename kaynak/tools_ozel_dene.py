# Özel boyama sayfaları + fıkra karikatürleri denetimi.
from playwright.sync_api import sync_playwright
import tempfile
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 800})
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(600)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(400)
    # --- fıkra karikatürü ---
    pg.click('[data-eglence="fikra"]'); pg.wait_for_timeout(400)
    pg.evaluate("(()=>{__ba.Eg.i=__ba.Eg.liste.findIndex(x=>x.g===3);__ba.Eg.ciz();})()"); pg.wait_for_timeout(500)
    var = pg.locator('.eg-karikatur:not(.yok)').count()
    print('fıkra 3 karikatür var:', var == 1, '| başlık:', pg.inner_text('.eg-kart h3'))
    if var != 1: errs.append('fıkra karikatürü çıkmadı')
    print('karikatür ölçüsü:', pg.evaluate("(()=>{const i=document.querySelector('.eg-karikatur');return i?i.naturalWidth+'x'+i.naturalHeight:'yok'})()"))
    pg.screenshot(path=out + 'fikra_karikatur.png')
    pg.evaluate("(()=>{__ba.Eg.i=__ba.Eg.liste.findIndex(x=>x.g===120);__ba.Eg.ciz();})()"); pg.wait_for_timeout(300)
    print('fıkra 120 (görseli yok) yer tutucu:', pg.locator('.eg-karikatur.yok').count() == 1)
    pg.click('#eg-geri'); pg.wait_for_timeout(300)
    # --- özel boyama sayfaları ---
    pg.click('[data-eglence="boyama"]'); pg.wait_for_timeout(800)
    pg.click('[data-bo-tur="ozel"]'); pg.wait_for_timeout(900)
    n = pg.locator('[data-bo-ac]').count(); print('özel sayfa:', n, '| küçük görsel:', pg.locator('.bo-karo img').count())
    if n < 100: errs.append('özel sayfa sayısı %d' % n)
    pg.screenshot(path=out + 'bo_ozel_liste.png')
    pg.click('[data-bo-ac="0"]'); pg.wait_for_timeout(1200)
    print('sayfa:', pg.evaluate("__ba.Boyama.st.s.ad"), '| tuval:', pg.evaluate("__ba.Boyama.boy"))
    cizgi = pg.evaluate("(()=>{const g=document.querySelector('#bo-cizgi').getContext('2d');const d=g.getImageData(0,0,__ba.Boyama.boy,__ba.Boyama.boy).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>110)n++;return n})()")
    print('çizgi pikseli:', cizgi)
    if cizgi < 5000: errs.append('özel sayfa çizgisi yüklenmedi')
    kutu = pg.locator('#bo-tuval').bounding_box()
    pg.mouse.click(kutu['x'] + kutu['width'] * .06, kutu['y'] + kutu['height'] * .06); pg.wait_for_timeout(900)
    boyali = pg.evaluate("(()=>{const g=document.querySelector('#bo-boya').getContext('2d');const d=g.getImageData(0,0,__ba.Boyama.boy,__ba.Boyama.boy).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>0)n++;return n})()")
    print('kova sonrası boyalı piksel:', boyali, '(tuval %d²=%d)' % (pg.evaluate("__ba.Boyama.boy"), pg.evaluate("__ba.Boyama.boy")**2))
    ic = pg.evaluate("(()=>{const b=__ba.Boyama.boy,g=document.querySelector('#bo-boya').getContext('2d');const d=g.getImageData(Math.round(b*0.48),Math.round(b*0.3),6,6).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>0)n++;return n})()")
    print('ağacın içine sızdı mı (0 olmalı):', ic)
    if ic: errs.append('boya çizgiden sızdı')
    if boyali < 200: errs.append('özel sayfada boya kovası çalışmadı')
    pg.screenshot(path=out + 'bo_ozel_sayfa.png')
    ctx.close()
print('hatalar:', errs)
