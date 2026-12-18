# 3. konu (Ritmik sayma) uçtan uca denetimi: sahneler, bölüm soruları, etkinlik, test; tablet ve telefon
from playwright.sync_api import sync_playwright
from PIL import Image
out = '/home/claude/ders/shots/'; errs = []
NOSS = "try{Object.defineProperty(window,'speechSynthesis',{configurable:true,writable:true,value:undefined});}catch(e){} window.__hiz = 60; window.__perdeYok = true;"
tasma = "(function(){var v=document.querySelector('#v-ders');return v.scrollWidth - v.clientWidth;})()"
def akis(pg, ad):
    pg.click('#konu-3'); pg.wait_for_timeout(300); print(ad, 'başlık:', pg.inner_text('#d-baslik').replace('\n', ' | '))
    n = pg.evaluate("__ba.D().sahneler.length"); print(ad, 'sahne sayısı', n, '| adım sayıları', pg.evaluate("(function(){var a=[];for(var i=0;i<__ba.D().sahneler.length;i++){__ba.Oy.sahne(i,true);a.push(__ba.Oy.S.adimlar.length);}return a;})()"))
    for i in range(n):
        pg.evaluate(f"__ba.Oy.sahne({i}, true)"); pg.wait_for_timeout(500)
        if ad == 't': pg.locator('#iz-sahne-kutu').screenshot(path=out + f'd3_sahne{i+1}.png')
    if ad == 'p': pg.evaluate("__ba.Oy.sahne(1, true)"); pg.wait_for_timeout(500); pg.screenshot(path=out + 'd3_izle_p.png')
    # kendiliğinden oynatma: sahne ortasında bir ara görüntü, sonra bütün bölüm soruları
    pg.evaluate("__ba.Oy.sahne(0); __ba.Oy.oynat()"); gecen = []; turler = []
    for _ in range(120):
        pg.wait_for_timeout(300)
        if pg.evaluate("!!__ba.Oy.soru"):
            q = pg.evaluate("({q: __ba.Oy.soru.q, ans: __ba.Oy.soru.ans, i: __ba.Oy.i, tur: __ba.Oy.soru.tur, k: __ba.Oy.soru.k})"); gecen.append(q['i']); turler.append(q['tur'] + ':' + str(q['k']))
            if ad == 't' and len(gecen) == 3: pg.screenshot(path=out + 'd3_soru.png')
            pg.locator('#iz-secenek button').nth(q['ans']).click(); pg.wait_for_timeout(100)
            if pg.locator('[data-is=devam]').inner_text() == 'Şimdi sen dene': pg.click('[data-is=devam]'); break
            pg.click('[data-is=devam]')
    print(ad, 'bölüm soruları şu sahnelerden sonra geldi:', gecen, turler, '| adım:', pg.evaluate("__ba.st.adim"))
    # etkinlik: 4 tur; ilk turda önce eksik, sonra yanlış, sonra doğru
    for t in range(4):
        g = pg.evaluate("__ba.D().dene.g[__ba.D().dene.tur]"); dogru = [g['d'][i] for i in g['bos']]
        fark = [g['d'][i + 1] - g['d'][i] for i in range(5)]; assert len(set(fark)) == 1 and abs(fark[0]) == g['k'] and (fark[0] < 0) == g['geri'], 'dizi kuralı bozuk'
        assert all(v in g['kart'] for v in dogru) and len(set(g['kart'])) == len(g['kart']) and len(g['kart']) >= 5 and all(0 < v <= 1000 for v in g['d'] + g['kart']), 'kartlar bozuk'
        if t == 0:
            pg.click(f'[data-sayi="{dogru[0]}"]'); pg.click('#dn-kontrol'); pg.wait_for_timeout(100); print(ad, ' eksikken:', pg.inner_text('#dn-geri')[:70])
            yanlis = [v for v in g['kart'] if v not in dogru][0]
            pg.click(f'[data-sayi="{yanlis}"]'); pg.click(f'[data-sayi="{dogru[2]}"]'); pg.click('#dn-kontrol'); pg.wait_for_timeout(100); print(ad, ' yanlışta ipucu:', pg.inner_text('#dn-geri')[:140])
            pg.screenshot(path=out + f'd3_dene_{ad}.png')
            assert not pg.is_visible('#dn-sonraki'), 'yanlış cevap kabul edildi'
            pg.click(f'[data-geri="{g["bos"][1]}"]'); pg.click(f'[data-sayi="{dogru[1]}"]')
        else:
            for v in dogru: pg.click(f'[data-sayi="{v}"]')
        pg.click('#dn-kontrol'); pg.wait_for_timeout(100); print(ad, f' tur {t+1}', g['d'], 'boşluklar', g['bos'], '→', pg.inner_text('#dn-geri')[:90])
        assert pg.is_visible('#dn-sonraki'), 'doğru cevap kabul edilmedi'
        pg.click('#dn-sonraki'); pg.wait_for_timeout(150)
    pg.click('#ts-basla'); pg.wait_for_timeout(200); turler = []
    for i in range(8):
        q = pg.evaluate("({ans: __ba.Test.sorular[__ba.Test.i].ans, tur: __ba.Test.sorular[__ba.Test.i].tur, n: __ba.Test.sorular[__ba.Test.i].opts.length})"); turler.append(q['tur'])
        if i == 0: pg.screenshot(path=out + f'd3_test_{ad}.png')
        pg.locator('#ts-secenek button').nth(q['ans'] if i not in (2, 5) else (q['ans'] + 1) % q['n']).click(); pg.click('#ts-ileri'); pg.wait_for_timeout(80)
    pg.wait_for_timeout(250); print(ad, 'test türleri:', sorted(turler), '| sonuç:', pg.inner_text('#ts-sonuc h3'), '| taşma:', pg.evaluate(tasma))
    if ad == 't': pg.screenshot(path=out + 'd3_sonuc.png', full_page=True)
    pg.click('#d-geri'); pg.wait_for_timeout(200); print(ad, 'ana sayfa: 3. konu dolu yıldız', pg.locator('#konu-3 .durum i.dolu').count(), '| açık konu sayısı', pg.locator('.konu.acik').count())
    if ad == 't': pg.screenshot(path=out + 'd3_ana.png')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ad, w, h, sc in (('t', 1280, 800, 1), ('p', 390, 844, 2)):
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=sc); ctx.add_init_script(NOSS); pg = ctx.new_page()
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500); akis(pg, ad)
    b.close()
ims = [Image.open(out + f'd3_sahne{i}.png') for i in range(1, 11)]
w, h = ims[0].size; sayfa = Image.new('RGB', (w * 2, h * 5), 'white')
for i, im in enumerate(ims): sayfa.paste(im, ((i % 2) * w, (i // 2) * h))
sayfa.save(out + 'd3_sahneler.png'); print('sahne görüntüsü', sayfa.size)
print('hatalar:', errs)
