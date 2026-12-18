# Eğitim Oyunları denetimi: Teneffüs Arası'ndaki bölüm, 8 oyun, Arapça oyunların akışı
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
    pg.evaluate("__ba.EgOyun.ac()"); pg.wait_for_timeout(400)
    print(ad, 'oyun kartı:', pg.locator('.eo-kart').count(), '| grup:', pg.locator('.eo-grup').count(), '| taşma', tasma())
    if pg.locator('.eo-kart').count() != 8: errs.append(ad+' 8 oyun yok')
    # seviye ekranı
    pg.evaluate("__ba.EgOyun.basla('harfav')"); pg.wait_for_timeout(350)
    sv = pg.locator('[data-ms="sev"]').count()
    print(ad, '  seviye seçeneği:', sv)
    if sv < 4: errs.append(ad+' seviye seçimi eksik')
    for sev in ['harf','hece','isaret','kelime','karisik']:
        pg.evaluate(f"__ba.EgOyun.basla('harfav','{sev}')"); pg.wait_for_timeout(350)
        n = pg.locator('[data-eo-harf]').count()
        print(ad, f'    harfav/{sev}: {n} seçenek')
        if not n: errs.append(f'{ad} harfav {sev} boş')
    for k, sec in [('harfav','[data-eo-harf]'), ('nokta','[data-eo-nokta]'), ('hece','[data-eo-hece]'), ('sepet','[data-eo-sepet]')]:
        pg.evaluate(f"__ba.EgOyun.basla('{k}','kelime')"); pg.wait_for_timeout(400)
        n = pg.locator(sec).count()
        print(ad, f'  {k}: seçenek {n} | taşma', tasma())
        if not n: errs.append(f'{ad} {k} seçenek yok')
        else:
            pg.locator(sec).first.click(); pg.wait_for_timeout(1400)
            print(ad, f'    cevap sonrası puan: {pg.evaluate("__ba.EgOyun.st.puan")} soru {pg.evaluate("__ba.EgOyun.st.i")}')
        if ad=='t': pg.screenshot(path=out+f'eo_{k}.png')
    pg.evaluate("__ba.EgOyun.basla('hafiza','isaret')"); pg.wait_for_timeout(400)
    kn = pg.locator('.eo-kart-h').count()
    print(ad, '  hafıza kartı:', kn, '| taşma', tasma())
    if kn != 16: errs.append(ad+' hafıza kart sayısı yanlış')
    pg.locator('.eo-kart-h').first.click(); pg.wait_for_timeout(300)
    tek = pg.locator('.eo-kart-h.acik').count()
    pg.locator('.eo-kart-h').nth(1).click(); pg.wait_for_timeout(1100)
    print(ad, '  tek tıkta açılan:', tek, '| iki tık sonrası:', pg.locator('.eo-kart-h.acik,.eo-kart-h.bitti').count())
    if tek != 1: errs.append(ad+' hafıza kartı açılmıyor')
    if ad=='t': pg.screenshot(path=out+'eo_hafiza.png')
    # Teneffüs listesinde görünüyor mu
    pg.evaluate("__ba.goster('ana'); __ba.anaCiz()"); pg.wait_for_timeout(300)
    print(ad, '  teneffüs bölümünde:', pg.evaluate("__ba.EG_BOLUM.filter(b=>b.k==='egitim').length"))
    ctx.close()
with sync_playwright() as p:
    akis(p,'t',1280,900,2); akis(p,'p',390,844,3)
print('hatalar:', errs[:6])
