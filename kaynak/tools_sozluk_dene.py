# Sözlükler denetimi (tablet + telefon): altı bölüm, arama, madde kartı, heceleme, imla denetimi, kurallar, kaydetme.
from playwright.sync_api import sync_playwright
import tempfile, sys
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
def akis(p, ad, w, h, sc):
    d = tempfile.mkdtemp()
    ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad == 'p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(400)
    tasma = lambda: pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    pg.locator('#a-sozluk').scroll_into_view_if_needed(); pg.wait_for_timeout(200)
    print(ad, 'sözlük kartı:', pg.inner_text('#a-sozluk').replace('\n', ' | ')[:260], '| taşma', tasma())
    pg.screenshot(path=out + f'sz_kose_{ad}.png')
    denem = [('szt', 'kitap'), ('szi', 'yanlız'), ('szet', 'water'), ('szte', 'kitap'), ('szd', 'göz atmak'), ('sza', 'damlaya')]
    for i, (kod, q) in enumerate(denem):
        if i == 0: pg.click(f'[data-sozluk="{kod}"]')
        else: pg.click(f'[data-sz-bolum="{kod}"]')
        pg.wait_for_timeout(350)
        gor = pg.evaluate("[...document.querySelectorAll('.view')].filter(v=>!v.hidden).map(v=>v.id).join()")
        if gor != 'v-sozluk': errs.append(f'{ad} {kod} açılmadı ({gor})')
        n = pg.evaluate(f"__ba.SzVeri.sayi('{kod}')")
        kar = pg.evaluate("document.querySelector('#sz-karakter .kr')?document.querySelector('#sz-karakter .kr').getAttribute('data-kr'):''")
        pg.fill('#sz-arama', q); pg.wait_for_timeout(450)
        kart = pg.locator('.sz-kart').count(); kutu = pg.locator('.sz-sonuc-kutu').count()
        metin = (pg.inner_text('#sz-sonuc') or '').replace('\n', ' ')[:150]
        print(f'{ad}  {kod}: {n} madde | karakter {kar} | "{q}" → kart {kart} kutu {kutu} | {metin} | taşma {tasma()}')
        if kod == 'szi':
            if kutu == 0: errs.append(ad + ' imla denetimi sonucu yok')
        elif kart == 0 and pg.locator('.sz-oge').count() == 0: errs.append(f'{ad} {kod} "{q}" için sonuç yok')
        if tasma() > 0: errs.append(f'{ad} {kod} yatay taşma')
        pg.screenshot(path=out + f'sz_{kod}_{ad}.png')
    # heceleme, kaydetme, kurallar, alfabe
    pg.click('[data-sz-bolum="szt"]'); pg.wait_for_timeout(300)
    pg.fill('#sz-arama', 'öğretmen'); pg.wait_for_timeout(400)
    hece = pg.inner_text('.sz-hece') if pg.locator('.sz-hece').count() else ''
    print(ad, 'heceleme:', hece.replace('\n', ' '))
    if 'öğ - ret - men' not in hece: errs.append(ad + ' heceleme hatalı: ' + hece)
    pg.click('[data-sz-is="yildiz"]'); pg.wait_for_timeout(250)
    pg.click('[data-sz-is="yildizlar"]'); pg.wait_for_timeout(250)
    kay = pg.locator('.sz-oge').count()
    print(ad, 'kaydedilen kelime:', kay, '|', pg.inner_text('#sz-sonuc').replace('\n', ' ')[:80])
    if kay != 1: errs.append(ad + ' kaydetme çalışmadı')
    pg.click('[data-sz-is="yildizlar"]'); pg.wait_for_timeout(200)
    pg.click('[data-sz-bolum="szi"]'); pg.wait_for_timeout(300)
    pg.click('[data-sz-is="kurallar"]'); pg.wait_for_timeout(250)
    kural = pg.locator('.sz-kural').count()
    pg.click('[data-sz-kural="2"]'); pg.wait_for_timeout(250)
    ic = pg.locator('.sz-kural.acik .sz-madde').count()
    print(ad, 'yazım kuralı:', kural, 'başlık |', ic, 'madde açıldı')
    if kural < 10 or ic < 2: errs.append(ad + ' yazım kuralları eksik')
    pg.screenshot(path=out + f'sz_kural_{ad}.png')
    pg.click('[data-sz-is="karisik"]'); pg.wait_for_timeout(250)
    print(ad, 'sık karıştırılan:', pg.locator('.sz-cift').count())
    pg.click('[data-sz-is="karisik"]'); pg.wait_for_timeout(150)
    pg.click('[data-sz-bolum="sza"]'); pg.wait_for_timeout(300)
    pg.click('[data-sz-harf="d"]'); pg.wait_for_timeout(350)
    print(ad, 'D harfi atasözü:', pg.locator('.sz-oge').count())
    if pg.locator('.sz-oge').count() < 3: errs.append(ad + ' alfabe süzme çalışmadı')
    pg.locator('.sz-oge').first.click(); pg.wait_for_timeout(300)
    print(ad, 'atasözü kartı:', pg.inner_text('.sz-kart').replace('\n', ' ')[:140])
    pg.click('[data-sz-is="rastgele"]'); pg.wait_for_timeout(300)
    pg.click('#sz-geri'); pg.wait_for_timeout(300)
    if pg.evaluate("__ba.st.gorunum") != 'ana': errs.append(ad + ' geri dönmedi')
    ctx.close()
with sync_playwright() as p:
    akis(p, 't', 1280, 800, 1.5)
    akis(p, 'p', 412, 915, 2)
print('hatalar:', errs)
