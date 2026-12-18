# Taşırma denetimi: fırça ve sprey, başladığı bölgenin dışına taşmamalı; serbest boya açıkken taşmalı.
from playwright.sync_api import sync_playwright
import tempfile
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 860})
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(600)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(400)
    pg.click('[data-eglence="boyama"]'); pg.wait_for_timeout(800)
    pg.click('[data-bo-tur="ozel"]'); pg.wait_for_timeout(700)
    pg.click('[data-bo-ac="20"]'); pg.wait_for_timeout(1400)     # kalın çizgili mandala
    print('sayfa:', pg.evaluate("__ba.Boyama.st.s.ad"), '| taşırma yok mu:', pg.evaluate("__ba.Boyama.st.tasirma === false"))
    kutu = pg.locator('#bo-tuval').bounding_box()
    # merkezden dışa doğru uzun bir fırça darbesi: bölgeyi aşmamalı
    pg.click('[data-bo-arac="firca"]'); pg.click('[data-bo-renk="#E8384F"]')
    pg.evaluate("__ba.Boyama.st.kalinlik=26")
    cx, cy = kutu['x'] + kutu['width'] * .5, kutu['y'] + kutu['height'] * .18
    pg.mouse.move(cx, cy); pg.mouse.down()
    pg.mouse.move(cx + kutu['width'] * .42, cy, steps=22); pg.mouse.up(); pg.wait_for_timeout(600)
    say = lambda: pg.evaluate("(()=>{const b=__ba.Boyama.boy,bg=document.querySelector('#bo-boya').getContext('2d'),cg=document.querySelector('#bo-cizgi').getContext('2d');const d=bg.getImageData(0,0,b,b).data,c=cg.getImageData(0,0,b,b).data;let boy=0,tas=0;for(let i=0;i<b*b;i++){if(d[i*4+3]>0){boy++;}}return {boy:boy}})()")
    print('kırpmalı fırça piksel:', say()['boy'])
    pg.screenshot(path=out + 'bo_tasirma_kapali.png')
    kaydet = pg.evaluate("(()=>{const b=__ba.Boyama.boy;const g=document.querySelector('#bo-boya').getContext('2d');const d=g.getImageData(0,0,b,b).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>0)n++;return n})()")
    pg.click('[data-bo-is="temizle"]'); pg.wait_for_timeout(200)
    pg.click('[data-bo-is="tasirma"]'); pg.wait_for_timeout(200)
    print('serbest boyaya geçildi:', pg.evaluate("__ba.Boyama.st.tasirma"))
    pg.mouse.move(cx, cy); pg.mouse.down(); pg.mouse.move(cx + kutu['width'] * .42, cy, steps=22); pg.mouse.up(); pg.wait_for_timeout(500)
    serbest = pg.evaluate("(()=>{const b=__ba.Boyama.boy;const g=document.querySelector('#bo-boya').getContext('2d');const d=g.getImageData(0,0,b,b).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>0)n++;return n})()")
    print('kırpmalı:', kaydet, '| serbest:', serbest, '| kırpma daha az:', kaydet < serbest)
    if kaydet >= serbest: errs.append('fırça kırpması çalışmıyor')
    if kaydet < 60: errs.append('kırpmalı fırça hiç boyamadı')
    pg.screenshot(path=out + 'bo_tasirma_acik.png')
    ctx.close()
print('hatalar:', errs)
