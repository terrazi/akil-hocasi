# Kur'an Okuma Alıştırması denetimi: bölümler, adım adım okuma, renk değişimi, hız ibresi, kayma
from playwright.sync_api import sync_playwright
import tempfile
out='/home/claude/ders/shots/'; errs=[]
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
def akis(p, ad, w, h, sc):
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width':w,'height':h}, device_scale_factor=sc, has_touch=(ad=='p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('pageerror', lambda e: errs.append(ad+' '+str(e)[:140]))
    pg.on('console', lambda m: errs.append(ad+' '+m.text[:140]) if m.type=='error' else None)
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for k,v in {'pw':'Yonetici1','pw2':'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(150); pg.click('[data-g="yeni"]')
    for k,v in {'isim':'Elif','soyad':'Yılmaz','un':'elif','pw':'1234','pw2':'1234','gc':'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(400)
    tasma = lambda: pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    if not pg.locator('[data-ko-ac]').count(): errs.append(ad+' ana ekranda kart yok')
    pg.click('[data-ko-ac]'); pg.wait_for_timeout(400)
    print(ad, 'bölüm sayısı:', pg.locator('.ko-bolum').count(), '| taşma', tasma())
    pg.locator('[data-ko-bolum="harf"]').click(); pg.wait_for_timeout(400)
    n = pg.locator('.ko-oge').count()
    print(ad, '  harf ögesi:', n, '| ibre:', pg.locator('#ko-ibre').count(), '| taşma', tasma())
    if n < 28: errs.append(ad+' harf sayısı eksik')
    boy = pg.evaluate("document.body.scrollHeight")
    pg.click('[data-ko="oynat"]'); pg.wait_for_timeout(1200)
    i1 = pg.evaluate("__ba.Kuran.st.i"); renk1 = pg.locator('.ko-oge.okunan').count()
    pg.wait_for_timeout(2200)
    i2 = pg.evaluate("__ba.Kuran.st.i")
    boy2 = pg.evaluate("document.body.scrollHeight")
    print(ad, '  okuma ilerliyor:', i1, '→', i2, '| renkli öge:', renk1, '| sayfa boyu sabit:', boy == boy2)
    if i2 <= i1: errs.append(ad+' okuma ilerlemedi')
    if renk1 != 1: errs.append(ad+' okunan öge işaretlenmedi')
    if boy != boy2: errs.append(ad+' okuma sırasında sayfa boyu değişti (kayma)')
    pg.screenshot(path=out+f'kuran_okuma_{ad}.png')
    pg.click('[data-ko="oynat"]'); pg.wait_for_timeout(200)
    pg.evaluate("__ba.Kuran.hiz(7)"); pg.wait_for_timeout(200)
    print(ad, '  hız kademesi:', pg.evaluate("__ba.Kuran.st.kademe"), '| perde yazısı:', pg.locator('.ko-perde-tr').inner_text() if pg.locator('.ko-perde-tr').count() else '-')
    pg.click('[data-ko-geri]'); pg.wait_for_timeout(300)
    pg.locator('[data-ko-bolum="sure"]').click(); pg.wait_for_timeout(300)
    print(ad, '  sûre sayısı:', pg.locator('.ko-sure').count())
    if pg.locator('.ko-sure').count():
        pg.locator('.ko-sure').first.click(); pg.wait_for_timeout(400)
        print(ad, '  âyet ögesi:', pg.locator('.ko-oge').count(), '| taşma', tasma())
        pg.screenshot(path=out+f'kuran_sure_{ad}.png')
    ctx.close()
with sync_playwright() as p:
    akis(p,'t',1280,900,2); akis(p,'p',390,844,3)
print('hatalar:', errs[:6])
