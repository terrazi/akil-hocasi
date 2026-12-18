# Bulmaca bölümü denetimi: liste, ızgara, harf girme, kontrol, ipucu, tamamlama.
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
    pg.click('[data-eglence="bulmaca"]'); pg.wait_for_timeout(400)
    print(ad, 'liste karo:', pg.locator('[data-bu-ac]').count(), '| taşma', tasma())
    pg.screenshot(path=out + f'bu_liste_{ad}.png')
    pg.click('[data-bu-ac="0"]'); pg.wait_for_timeout(400)
    st = pg.evaluate("({en:__ba.BuOyun.st.b.en,boy:__ba.BuOyun.st.b.boy,kel:__ba.BuOyun.st.b.kelimeler.length,sol:__ba.BuOyun.st.b.soldan.length,yuk:__ba.BuOyun.st.b.yukaridan.length})")
    print(ad, 'bulmaca 1:', st, '| kutu:', pg.locator('.bu-kutu').count(), '| tanım:', pg.locator('.bu-tanim li').count(), '| taşma', tasma())
    if pg.locator('.bu-tanim li').count() != st['sol'] + st['yuk']: errs.append(ad + ' tanım sayısı uyuşmuyor')
    # ilk kelimeyi tuşlarla yaz
    k0 = pg.evaluate("__ba.BuOyun.st.b.soldan[0]")
    pg.evaluate("(()=>{const k=__ba.BuOyun.st.b.soldan[0];__ba.BuOyun.st.sec={r:k.r,c:k.c};__ba.BuOyun.st.yon=0;__ba.BuOyun.ciz();})()")
    for h_ in k0['s']: pg.click(f'[data-bu-harf="{h_}"]'); pg.wait_for_timeout(40)
    print(ad, '  ilk kelime yazıldı:', k0['s'], '| doğru:', pg.evaluate("__ba.BuOyun.kelimeDogru(__ba.BuOyun.st.b.soldan[0])"), '| üstü çizili:', pg.locator('.bu-tanim li.tamam').count())
    if not pg.evaluate("__ba.BuOyun.kelimeDogru(__ba.BuOyun.st.b.soldan[0])"): errs.append(ad + ' kelime yazılamadı')
    pg.evaluate("(()=>{const s=__ba.BuOyun.st;s.sec={r:s.b.soldan[1].r,c:s.b.soldan[1].c};s.yon=0;__ba.BuOyun.harf('X');})()"); pg.wait_for_timeout(100)
    pg.click('[data-ms-ic="kontrol"]'); pg.wait_for_timeout(200)
    print(ad, '  kontrol yanlış kutu:', pg.locator('.bu-kutu.yanlis').count())
    if pg.locator('.bu-kutu.yanlis').count() < 1: errs.append(ad + ' kontrol yanlışı göstermedi')
    pg.screenshot(path=out + f'bu_oyun_{ad}.png')
    pg.click('[data-ms-ic="ipucu"]'); pg.wait_for_timeout(150)
    print(ad, '  harf ver sonrası ipucu:', pg.evaluate("__ba.BuOyun.st.ipucu"))
    # tamamını doldur
    pg.evaluate("(()=>{const s=__ba.BuOyun.st;for(let y=0;y<s.b.boy;y++)for(let x=0;x<s.b.en;x++)if(s.b.g[y][x])s.dolu[y][x]=s.b.g[y][x];__ba.BuOyun.bitirKontrol();})()"); pg.wait_for_timeout(300)
    print(ad, '  bitti:', pg.evaluate("__ba.BuOyun.st.bitti"), '| pano:', pg.inner_text('#ms-pano').split('\n')[0])
    if not pg.evaluate("__ba.BuOyun.st.bitti"): errs.append(ad + ' bulmaca bitmedi')
    pg.click('[data-ms="liste"]'); pg.wait_for_timeout(300)
    print(ad, '  bitmiş işaretli:', pg.locator('.bu-karo.bitti').count())
    if tasma() > 0: errs.append(ad + ' yatay taşma')
    ctx.close()
with sync_playwright() as p:
    akis(p, 't', 1280, 800, 1); akis(p, 'p', 390, 844, 2)
print('hatalar:', errs)
