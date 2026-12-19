# Namaz sûreleri / namaz duaları denetimi (Kur'an Okuma Alıştırması içindeki iki yeni bölüm)
from playwright.sync_api import sync_playwright
import tempfile
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
BEKLENEN_SURE = ['Âyetel-Kürsî', 'Fâtiha Sûresi', 'Fîl Sûresi', 'Kureyş Sûresi', 'Mâûn Sûresi', 'Kevser Sûresi', 'Kâfirûn Sûresi',
                 'Nasr Sûresi', 'Tebbet Sûresi', 'İhlâs Sûresi', 'Felak Sûresi', 'Nâs Sûresi']
BEKLENEN_DUA = ['Sübhâneke Duası', 'Ettehiyyâtü Duası', 'Allâhümme salli Duası', 'Allâhümme bârik Duası', 'Rabbenâ âtinâ Duası',
                'Rabbenâğfirlî Duası', 'Kunut Duası 1', 'Kunut Duası 2']

def akis(p, ad, w, h, sc):
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'],
                                               viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad == 'p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)[:140]))
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text[:140]) if m.type == 'error' else None)
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(150); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="4"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(400)
    tasma = lambda: pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    pg.click('[data-ko-ac]'); pg.wait_for_timeout(400)
    print(ad, 'bölüm sayısı:', pg.locator('.ko-bolum').count(), '| taşma', tasma())
    if pg.locator('.ko-bolum').count() != 7: errs.append(ad + ' bölüm sayısı 7 değil')
    pg.screenshot(path=out + f'namaz_bolumler_{ad}.png')

    # Namaz sûreleri
    pg.locator('[data-ko-bolum="nsure"]').click(); pg.wait_for_timeout(300)
    adlar = [pg.locator('.ko-sure b').nth(i).inner_text() for i in range(pg.locator('.ko-sure').count())]
    print(ad, '  namaz sûreleri:', len(adlar), '| sıra doğru:', adlar == BEKLENEN_SURE, '| taşma', tasma())
    if adlar != BEKLENEN_SURE: errs.append(ad + ' namaz sûreleri sırası/adları yanlış: ' + str(adlar))
    pg.screenshot(path=out + f'namaz_sureler_{ad}.png')
    for i, bek in enumerate(BEKLENEN_SURE):
        pg.locator('.ko-sure').nth(i).click(); pg.wait_for_timeout(120)
        n = pg.locator('.ko-oge').count()
        ar = pg.evaluate("__ba.Kuran.st.liste.every(x => x[0] && x[1])")
        bas = pg.locator('.ko-baslik h2').inner_text()
        if bas != bek or n < 1 or not ar: errs.append(f'{ad} {bek}: başlık {bas!r} öge {n} dolu {ar}')
        pg.click('[data-ko-geri]'); pg.wait_for_timeout(100)
        pg.locator('[data-ko-bolum="nsure"]').click(); pg.wait_for_timeout(120)
    # Âyetel-Kürsî: açılış, bilgi, okuma
    pg.locator('.ko-sure').first.click(); pg.wait_for_timeout(300)
    n = pg.locator('.ko-oge').count()
    bilgi = pg.locator('.ko-baslik p.small').first.inner_text()
    print(ad, '  Âyetel-Kürsî bölüm:', n, '| bilgi:', bilgi[:60], '| taşma', tasma())
    if n != 9: errs.append(ad + ' Âyetel-Kürsî 9 bölüm değil')
    if '255' not in bilgi: errs.append(ad + ' Âyetel-Kürsî bilgi satırı yok')
    pg.screenshot(path=out + f'namaz_ayetelkursi_{ad}.png')
    pg.click('[data-ko="oynat"]'); pg.wait_for_timeout(900)
    i1 = pg.evaluate("__ba.Kuran.st.i"); pg.wait_for_timeout(2400); i2 = pg.evaluate("__ba.Kuran.st.i")
    perde = pg.locator('.ko-perde-not').inner_text() if pg.locator('.ko-perde-not').count() else ''
    print(ad, '  okuma ilerliyor:', i1, '→', i2, '| perde notu:', perde[:50])
    if i2 <= i1: errs.append(ad + ' Âyetel-Kürsî okuma ilerlemedi')
    if 'bölüm' not in perde: errs.append(ad + ' perde notunda "bölüm" yok: ' + perde)
    pg.click('[data-ko="oynat"]'); pg.wait_for_timeout(150)
    pg.click('[data-ko-geri]'); pg.wait_for_timeout(200)

    # Namaz duaları
    pg.locator('[data-ko-bolum="dua"]').click(); pg.wait_for_timeout(300)
    adlar = [pg.locator('.ko-sure b').nth(i).inner_text() for i in range(pg.locator('.ko-sure').count())]
    print(ad, '  namaz duaları:', len(adlar), '| sıra doğru:', adlar == BEKLENEN_DUA, '| taşma', tasma())
    if adlar != BEKLENEN_DUA: errs.append(ad + ' dua adları/sırası yanlış: ' + str(adlar))
    pg.screenshot(path=out + f'namaz_dualar_{ad}.png')
    for i, bek in enumerate(BEKLENEN_DUA):
        pg.locator('.ko-sure').nth(i).click(); pg.wait_for_timeout(120)
        n = pg.locator('.ko-oge').count()
        dolu = pg.evaluate("__ba.Kuran.st.liste.every(x => x[0] && x[1] && x[2])")
        bilgi = pg.locator('.ko-baslik p.small').first.inner_text()
        if n < 2 or not dolu or len(bilgi) < 10: errs.append(f'{ad} {bek}: öge {n} dolu {dolu} bilgi {bilgi!r}')
        if i == 1: pg.screenshot(path=out + f'namaz_ettehiyyat_{ad}.png')
        if tasma() > 0: errs.append(f'{ad} {bek}: yatay taşma {tasma()}')
        pg.click('[data-ko-geri]'); pg.wait_for_timeout(100)
        pg.locator('[data-ko-bolum="dua"]').click(); pg.wait_for_timeout(120)
    # tam bir duayı sonuna kadar okut: tur sayısı artmalı
    pg.locator('.ko-sure').first.click(); pg.wait_for_timeout(200)
    pg.evaluate("__ba.Kuran.hiz(7)"); pg.click('[data-ko="oynat"]'); pg.wait_for_timeout(3600)
    tur = pg.evaluate("__ba.Kuran.st.tur")
    print(ad, '  Sübhâneke tamamlandı, tur kaydı:', tur)
    if not tur: errs.append(ad + ' dua turu kaydedilmedi')
    # ana kart rozetleri
    pg.click('[data-ko-geri]'); pg.wait_for_timeout(200)
    print(ad, '  tamamlanan tur rozeti:', pg.locator('.ko-tur').count())
    ctx.close()

with sync_playwright() as p:
    akis(p, 't', 1280, 900, 2); akis(p, 'p', 390, 844, 3)
print('hatalar:', errs[:10])
