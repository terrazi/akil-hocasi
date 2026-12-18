# 4. konu (Tek ve çift sayılar) uçtan uca denetimi: sahneler, bölüm soruları, etkinlik, test; tablet ve telefon
from playwright.sync_api import sync_playwright
from PIL import Image
out = '/home/claude/ders/shots/'; errs = []
NOSS = "try{Object.defineProperty(window,'speechSynthesis',{configurable:true,writable:true,value:undefined});}catch(e){} window.__hiz = 60; window.__perdeYok = true;"
tasma = "(function(){var v=document.querySelector('#v-ders');return v.scrollWidth - v.clientWidth;})()"
def akis(pg, ad):
    pg.click('#konu-4'); pg.wait_for_timeout(300); print(ad, 'başlık:', pg.inner_text('#d-baslik').replace('\n', ' | '))
    n = pg.evaluate("__ba.D().sahneler.length")
    for i in range(n):
        pg.evaluate(f"__ba.Oy.sahne({i}, true)"); pg.wait_for_timeout(500)
        if ad == 't': pg.locator('#iz-sahne-kutu').screenshot(path=out + f'd4_sahne{i+1}.png')
    if ad == 'p': pg.evaluate("__ba.Oy.sahne(0, true)"); pg.wait_for_timeout(500); pg.screenshot(path=out + 'd4_izle_p.png')
    pg.evaluate("__ba.Oy.sahne(0); __ba.Oy.oynat()"); gecen = []; turler = []
    for _ in range(120):
        pg.wait_for_timeout(300)
        if pg.evaluate("!!__ba.Oy.soru"):
            q = pg.evaluate("({q: __ba.Oy.soru.q, ans: __ba.Oy.soru.ans, i: __ba.Oy.i, tur: __ba.Oy.soru.tur, ust: __ba.Oy.soru.ust})"); gecen.append(q['i']); turler.append(q['tur'] + ':' + str(q['ust']))
            pg.locator('#iz-secenek button').nth(q['ans']).click(); pg.wait_for_timeout(100)
            if pg.locator('[data-is=devam]').inner_text() == 'Şimdi sen dene': pg.click('[data-is=devam]'); break
            pg.click('[data-is=devam]')
    print(ad, 'bölüm soruları şu sahnelerden sonra geldi:', gecen, turler, '| adım:', pg.evaluate("__ba.st.adim"))
    gs = pg.evaluate("__ba.D().dene.g"); assert gs[0]['n'] % 2 != gs[1]['n'] % 2 and 7 <= gs[0]['n'] <= 12 and 13 <= gs[1]['n'] <= 20, 'eşleştirme sayıları'
    for t in range(2):
        g = gs[t]; n = g['n']; tek = n % 2 == 1
        if t == 0:
            pg.click('[data-es="1"]'); pg.click('#dn-kontrol'); pg.wait_for_timeout(80); print(ad, ' yarım eşleştirme:', pg.inner_text('#dn-geri')[:80])
        while pg.locator('[data-es="1"]').is_enabled(): pg.click('[data-es="1"]')
        if t == 0:
            pg.click('#dn-kontrol'); pg.wait_for_timeout(80); print(ad, ' seçim yokken:', pg.inner_text('#dn-geri')[:70])
            pg.click('[data-tc="%s"]' % ('cift' if tek else 'tek')); pg.click('#dn-kontrol'); pg.wait_for_timeout(80); print(ad, ' yanlış seçim:', pg.inner_text('#dn-geri')[:90])
            assert not pg.is_visible('#dn-sonraki'), 'yanlış seçim kabul edildi'
            pg.screenshot(path=out + f'd4_dene_es_{ad}.png')
        pg.click('[data-tc="%s"]' % ('tek' if tek else 'cift')); pg.click('#dn-kontrol'); pg.wait_for_timeout(80); print(ad, f' tur {t+1} n={n}:', pg.inner_text('#dn-geri')[:100])
        assert pg.is_visible('#dn-sonraki'), 'doğru cevap kabul edilmedi'; pg.click('#dn-sonraki'); pg.wait_for_timeout(150)
    for t in range(2, 4):
        g = gs[t]; v = g['v']; assert len(v) == 6 and len(set(v)) == 6 and sum(1 for x in v if x % 2 == 0) == 3 and all((21 <= x <= 99) if t == 2 else (101 <= x <= 999) for x in v), 'sınıflandırma sayıları'
        if t == 2:
            pg.click(f'[data-sn="{v[0]}"][data-d="tek"]'); pg.click('#dn-kontrol'); pg.wait_for_timeout(80); print(ad, ' eksik seçim:', pg.inner_text('#dn-geri')[:60])
            for x in v: pg.click(f'[data-sn="{x}"][data-d="%s"]' % ('tek' if x % 2 == 1 else 'cift'))
            yan = v[1]; pg.click(f'[data-sn="{yan}"][data-d="%s"]' % ('cift' if yan % 2 == 1 else 'tek')); pg.click('#dn-kontrol'); pg.wait_for_timeout(80); print(ad, ' bir yanlışla:', pg.inner_text('#dn-geri')[:110])
            assert not pg.is_visible('#dn-sonraki'); pg.screenshot(path=out + f'd4_dene_sinif_{ad}.png')
        for x in v: pg.click(f'[data-sn="{x}"][data-d="%s"]' % ('tek' if x % 2 == 1 else 'cift'))
        pg.click('#dn-kontrol'); pg.wait_for_timeout(80); print(ad, f' tur {t+1} {v}:', pg.inner_text('#dn-geri')[:90])
        assert pg.is_visible('#dn-sonraki'), 'doğru sınıflandırma kabul edilmedi'; pg.click('#dn-sonraki'); pg.wait_for_timeout(150)
    pg.click('#ts-basla'); pg.wait_for_timeout(200); turler = []
    for i in range(8):
        q = pg.evaluate("({ans: __ba.Test.sorular[__ba.Test.i].ans, tur: __ba.Test.sorular[__ba.Test.i].tur, n: __ba.Test.sorular[__ba.Test.i].opts.length, uzun: !!__ba.Test.sorular[__ba.Test.i].uzun})"); turler.append(q['tur'])
        if q['uzun'] and not getattr(akis, 'uzunCekildi_' + ad, False): pg.screenshot(path=out + f'd4_test_{ad}.png'); setattr(akis, 'uzunCekildi_' + ad, True)
        pg.locator('#ts-secenek button').nth(q['ans'] if i != 4 else (q['ans'] + 1) % q['n']).click(); pg.click('#ts-ileri'); pg.wait_for_timeout(80)
    pg.wait_for_timeout(250); print(ad, 'test türleri:', sorted(set(turler)), len(turler), '| sonuç:', pg.inner_text('#ts-sonuc h3'), '| taşma:', pg.evaluate(tasma))
    pg.click('#d-geri'); pg.wait_for_timeout(200); print(ad, 'ana sayfa: 4. konu dolu yıldız', pg.locator('#konu-4 .durum i.dolu').count(), '| açık konu sayısı', pg.locator('.konu.acik').count())
    if ad == 't': pg.screenshot(path=out + 'd4_ana.png')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ad, w, h, sc in (('t', 1280, 800, 1), ('p', 390, 844, 2)):
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=sc); ctx.add_init_script(NOSS); pg = ctx.new_page()
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500); akis(pg, ad)
    b.close()
ims = [Image.open(out + f'd4_sahne{i}.png') for i in range(1, 10)]
w, h = ims[0].size; sayfa = Image.new('RGB', (w * 2, h * 5), 'white')
for i, im in enumerate(ims): sayfa.paste(im, ((i % 2) * w, (i // 2) * h))
sayfa.save(out + 'd4_sahneler.png'); print('sahne görüntüsü', sayfa.size)
print('hatalar:', errs)
