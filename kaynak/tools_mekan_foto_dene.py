# İngilizce Keşif · resimli sahne denetimi (uygulamanın içinden)
from playwright.sync_api import sync_playwright
import tempfile, sys
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
NOKTA = """(w) => { const sv=document.querySelector('svg.imk-kat'); const m=sv.getScreenCTM(); const p=[...sv.querySelectorAll('path[data-imk-nesne]')].find(x=>x.dataset.imkNesne===w); if(!p) return null;
  const b=p.getBBox(); for(let a=0;a<30;a++)for(let c=0;c<30;c++){const x=b.x+(a+.5)/30*b.width,y=b.y+(c+.5)/30*b.height; const pt=new DOMPoint(x,y); if(!p.isPointInFill(pt))continue; const sp=pt.matrixTransform(m); const e=document.elementFromPoint(sp.x,sp.y); if(e&&e.dataset&&e.dataset.imkNesne===w) return [sp.x,sp.y];} return null; }"""
def akis(p, ad, w, h, sc, oda):
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad == 'p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(400)
    tasma = lambda: pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    pg.click('[data-imk-ac]'); pg.wait_for_timeout(400)
    print(ad, 'mekan sayısı:', pg.evaluate("__ba.IMK_MEKAN.length"), '| resimli:', pg.evaluate("Object.keys(IMK_RESIM||{}).length") if False else '')
    g = pg.evaluate("__ba.IMK_MEKAN.find(m=>m.id==='%s').g" % oda)
    pg.click(f'[data-imk-grup="{g}"]'); pg.wait_for_timeout(500)
    print(ad, 'gruptaki mekan:', pg.locator('.imk-mekan').count(), '| küçük resim:', pg.locator('.imk-mekan-foto img').count(), '| taşma', tasma())
    pg.screenshot(path=out + f'imk_foto_liste_{ad}.png')
    pg.click(f'[data-imk-mekan="{oda}"]'); pg.wait_for_function("(()=>{const im=document.querySelector('#imk-sahne img');return im && im.complete && im.naturalWidth>0})()"); pg.wait_for_timeout(500)
    n = pg.locator('svg.imk-kat g[data-w]').count(); print(ad, 'sahnede nesne:', n, '| taşma', tasma())
    if n < 20: errs.append(ad + ' nesne az')
    if pg.locator('[data-imk-hepsi]').count() != 1: errs.append(ad + ' hepsi düğmesi yok')
    # akordiyon
    pg.click('.imk-dbas'); pg.wait_for_timeout(400)
    print(ad, 'akordiyon açık:', pg.evaluate("document.querySelector('.imk-diger').classList.contains('acik')"), '| grup:', pg.locator('.imk-dg').count(), '| açık grup:', pg.locator('.imk-dg.acik').count())
    pg.screenshot(path=out + f'imk_foto_akordiyon_{ad}.png')
    pg.click('.imk-dkapa'); pg.wait_for_timeout(350)
    if pg.evaluate("document.querySelector('.imk-diger').classList.contains('acik')"): errs.append(ad + ' akordiyon kapanmadı')
    # nesne seç
    ilk = pg.evaluate("Object.keys(__ba.IngMekan.st.res.n)[5]")
    xy = pg.evaluate(NOKTA, ilk); print(ad, 'dokunulacak:', ilk, xy)
    pg.mouse.click(xy[0], xy[1]) if ad == 't' else pg.touchscreen.tap(xy[0], xy[1]); pg.wait_for_timeout(500)
    st = pg.evaluate("({b:Object.keys(__ba.IngMekan.st.bulunan).length, say:document.querySelector('.imk-say').textContent, rozet:document.querySelectorAll('#imk-rozet span').length, soz:window.__soz.length})")
    print(ad, 'bir dokunuş sonrası:', st)
    if st['b'] != 1 or st['rozet'] != 1 or not st['soz']: errs.append(ad + ' ilk dokunuş işlemedi ' + str(st))
    pg.screenshot(path=out + f'imk_foto_bir_{ad}.png')
    pg.mouse.click(xy[0], xy[1]) if ad == 't' else pg.touchscreen.tap(xy[0], xy[1]); pg.wait_for_timeout(300)
    b2 = pg.evaluate("Object.keys(__ba.IngMekan.st.bulunan).length"); print(ad, 'ikinci dokunuş sonrası:', b2)
    if b2 != 0: errs.append(ad + ' ikinci dokunuş işareti kaldırmadı')
    # tümünü numaralı göster
    pg.click('[data-imk-hepsi]'); pg.wait_for_timeout(400)
    st = pg.evaluate("({g:document.querySelectorAll('svg.imk-kat g.bulundu').length, r:document.querySelectorAll('#imk-rozet span').length, tam:document.getElementById('imk-rozet').classList.contains('tam'), t:document.querySelector('[data-imk-hepsi]').textContent, say:document.querySelector('.imk-say').textContent})")
    print(ad, 'tümü açık:', st, '| taşma', tasma())
    if st['g'] != n or st['r'] != n or not st['tam']: errs.append(ad + ' tümünü göster eksik ' + str(st))
    pg.screenshot(path=out + f'imk_foto_hepsi_{ad}.png', full_page=True)
    pg.mouse.click(xy[0], xy[1]) if ad == 't' else pg.touchscreen.tap(xy[0], xy[1]); pg.wait_for_timeout(300)
    if pg.evaluate("document.querySelectorAll('svg.imk-kat g.bulundu').length") != n: errs.append(ad + ' tümü açıkken dokunuş işareti kaldırdı')
    pg.click('[data-imk-hepsi]'); pg.wait_for_timeout(300)
    if pg.evaluate("document.querySelectorAll('svg.imk-kat g.bulundu').length") != 0: errs.append(ad + ' tümünü gizle çalışmadı')
    # temizle
    pg.click('[data-imk-hepsi]'); pg.wait_for_timeout(200); pg.click('[data-imk-temizle]'); pg.wait_for_timeout(300)
    st = pg.evaluate("({g:document.querySelectorAll('svg.imk-kat g.bulundu').length, r:document.querySelectorAll('#imk-rozet span').length, t:document.querySelector('[data-imk-hepsi]').textContent})")
    print(ad, 'temizle sonrası:', st)
    if st['g'] or st['r'] or st['t'] != 'Tümünü numaralı göster': errs.append(ad + ' temizle çalışmadı')
    # alanları göster
    pg.click('[data-imk-alan]'); pg.wait_for_timeout(200)
    if pg.evaluate("document.querySelectorAll('svg.imk-kat path.gor').length") != n: errs.append(ad + ' alanları göster çalışmadı')
    pg.click('[data-imk-alan]'); pg.wait_for_timeout(200)
    # bul bakalım
    pg.click('[data-imk-kip="bul"]'); pg.wait_for_timeout(500)
    hedef = pg.evaluate("__ba.IngMekan.st.liste[0]"); xy = pg.evaluate(NOKTA, hedef)
    pg.mouse.click(xy[0], xy[1]) if ad == 't' else pg.touchscreen.tap(xy[0], xy[1]); pg.wait_for_timeout(1300)
    pu = pg.evaluate("__ba.IngMekan.st.puan"); print(ad, 'bul: hedef', hedef, '| puan', pu, '| sıra', pg.evaluate("__ba.IngMekan.st.i"))
    if pu != 10: errs.append(ad + ' bul bakalım puanı işlemedi')
    # test: tüm soru türlerini dolaş
    pg.click('[data-imk-kip="kesif"]'); pg.wait_for_timeout(400); pg.click('[data-imk-kip="test"]'); pg.wait_for_timeout(500)
    tur = pg.evaluate("__ba.IngMekan.st.liste.slice(0,3).map(q=>q.t).join()"); print(ad, 'test türleri:', tur)
    for i in range(3):
        q = pg.evaluate("__ba.IngMekan.st.liste[__ba.IngMekan.st.i]")
        if q['t'] == 'kelime-resim':
            xy = pg.evaluate(NOKTA, q['w'])
            pg.mouse.click(xy[0], xy[1]) if ad == 't' else pg.touchscreen.tap(xy[0], xy[1])
        else:
            if q['t'] == 'resim-kelime' and not pg.locator('.imk-soru-gor .imk-kirp').count(): errs.append(ad + ' resim-kelime kırpma yok')
            if i == 0: pg.screenshot(path=out + f'imk_foto_test_{ad}.png')
            pg.click(f'[data-imk-cevap="{q["w"]}"]')
        pg.wait_for_timeout(1500)
    print(ad, 'test puanı:', pg.evaluate("__ba.IngMekan.st.puan"))
    if pg.evaluate("__ba.IngMekan.st.puan") != 30: errs.append(ad + ' test puanı beklenen değil')
    # akordiyondan başka mekâna geç
    pg.evaluate("__ba.IngMekan.mekan('%s','kesif')" % oda); pg.wait_for_timeout(500)
    pg.click('.imk-dbas'); pg.wait_for_timeout(300)
    pg.click('.imk-dgbas >> nth=0'); pg.wait_for_timeout(300)
    hed = pg.evaluate("[...document.querySelectorAll('.imk-dg.acik [data-imk-mekan]')].map(b=>b.dataset.imkMekan).find(i=>i!=='%s')" % oda)
    pg.click(f'.imk-dg.acik [data-imk-mekan="{hed}"]'); pg.wait_for_timeout(600)
    print(ad, 'akordiyondan geçilen mekân:', hed, '=', pg.evaluate("__ba.IngMekan.st.m.id"))
    if pg.evaluate("__ba.IngMekan.st.m.id") != hed: errs.append(ad + ' akordiyondan mekân değişmedi')
    ctx.close()
oda = sys.argv[1] if len(sys.argv) > 1 else 'vu-muayenehane'
with sync_playwright() as p:
    akis(p, 't', 1280, 800, 1, oda); akis(p, 'p', 390, 844, 2, oda)
print('hatalar:', errs[:12])
