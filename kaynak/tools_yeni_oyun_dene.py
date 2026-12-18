# Yeni üç oyunun denetimi: Adam Asmaca, Piyano Karoları, Sayı Yutan Yılan (önizleme yapısında Dene ile açılır).
from playwright.sync_api import sync_playwright
import tempfile
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
def giris(pg):
    pg.goto('file:///home/claude/ders/dist/onizleme.html'); pg.wait_for_timeout(400)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(300)
def akis(p, ad, w, h, sc):
    d = tempfile.mkdtemp()
    ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad == 'p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)))
    giris(pg)
    tasma = lambda: pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    # --- Adam Asmaca ---
    pg.click('[data-oyna-dene="as"]'); pg.wait_for_timeout(300); pg.click('[data-ms="basla"]'); pg.wait_for_timeout(300)
    k = pg.evaluate("__ba.Asmaca.st.kelimeler[0].s"); print(ad, 'asmaca kelime:', k, '| kutu:', pg.locator('.as-kutu').count(), '| tuş:', pg.locator('.as-tus').count(), '| taşma', tasma())
    if pg.locator('.as-kutu').count() != len(k): errs.append(ad + ' asmaca kutu sayısı yanlış')
    pg.click('[data-as-harf="Z"]') if 'Z' not in k else None
    for h_ in sorted(set(k))[:-1]: pg.click(f'[data-as-harf="{h_}"]'); pg.wait_for_timeout(60)
    acik = pg.locator('.as-kutu.acik').count(); yanlis = pg.evaluate("__ba.Asmaca.st.yanlis.length")
    print(ad, '  açılan kutu:', acik, '| yanlış:', yanlis, '| adam parçası görünür:', pg.evaluate("document.querySelectorAll('.as-kisi > *:not([hidden])').length"))
    pg.screenshot(path=out + f'oy_asmaca_{ad}.png')
    son = sorted(set(k))[-1]; pg.click(f'[data-as-harf="{son}"]'); pg.wait_for_timeout(300)
    print(ad, '  bulundu mu:', pg.evaluate("__ba.Asmaca.st.bulunan"), '| pano:', pg.inner_text('#ms-pano').split('\n')[0])
    if pg.evaluate("__ba.Asmaca.st.bulunan") != 1: errs.append(ad + ' asmaca kelime bulunamadı')
    pg.click('[data-ms="cik"]' if pg.locator('#ms-pano:not([hidden])').count() else '#ms-geri'); pg.wait_for_timeout(250)
    # --- Piyano ---
    pg.click('[data-oyna-dene="pi"]'); pg.wait_for_timeout(300); pg.click('[data-ms="basla"]'); pg.wait_for_timeout(200)
    print(ad, 'piyano ezgi:', pg.evaluate("__ba.Piyano.st.ezgi.ad"), '| satır öğesi:', pg.locator('.pi-satir').count(), '| taşma', tasma())
    for i in range(8):
        pg.evaluate("(()=>{const s=__ba.Piyano.st;const el=[...document.querySelectorAll('.pi-karo.sira')][0];if(el)el.click();})()"); pg.wait_for_timeout(90)
    v = pg.evaluate("__ba.Piyano.st.vurulan"); print(ad, '  vurulan karo:', v, '| oyun sürüyor:', pg.evaluate("__ba.Piyano.st.calisiyor"))
    if v < 6: errs.append(ad + ' piyano karoları sayılmadı (%d)' % v)
    pg.screenshot(path=out + f'oy_piyano_{ad}.png')
    pg.evaluate("(()=>{const el=[...document.querySelectorAll('.pi-karo:not(.siyah)')][0];if(el)el.click();})()"); pg.wait_for_timeout(250)
    print(ad, '  beyaza dokununca:', pg.inner_text('#ms-pano').replace('\n', ' ')[:70])
    if pg.evaluate("__ba.Piyano.st.calisiyor"): errs.append(ad + ' piyano beyaz karoda bitmedi')
    pg.click('[data-ms="cik"]' if pg.locator('#ms-pano:not([hidden])').count() else '#ms-geri'); pg.wait_for_timeout(250)
    # --- Yılan ---
    pg.click('[data-oyna-dene="yi"]'); pg.wait_for_timeout(300); pg.click('[data-ms="basla"]'); pg.wait_for_timeout(400)
    print(ad, 'yılan hedef:', pg.evaluate("__ba.Yilan.st.hedef"), '| rakam:', pg.locator('.yi-rakam').count(), '| halka:', pg.locator('.yi-halka').count(), '| taşma', tasma())
    muz = pg.evaluate("__ba.YiMuzik.acik"); pg.click('[data-yi-muzik]'); pg.wait_for_timeout(200)
    print(ad, '  müzik düğmesi:', muz, '→', pg.evaluate("__ba.YiMuzik.acik"))
    if pg.evaluate("__ba.YiMuzik.acik") == muz: errs.append(ad + ' müzik düğmesi çalışmadı')
    pg.evaluate("__ba.YiMuzik.acik=true"); 
    pg.click('[data-yi-yon="0"]'); pg.wait_for_timeout(420)
    pg.screenshot(path=out + f'oy_yilan_{ad}.png')
    print(ad, '  yön değişti:', pg.evaluate("__ba.Yilan.st.yon"), '| süre:', pg.evaluate("__ba.Yilan.st.kalan"))
    if pg.evaluate("__ba.Yilan.st.yon") != 0: errs.append(ad + ' yılan yön değişmedi')
    # hedefi tam tutturma ve aşma davranışı
    pg.evaluate("(()=>{const s=__ba.Yilan.st;s.toplam=s.hedef-3;const b=s.yilan[0];s.rakam=[{x:(b.x+1)%15,y:b.y,d:3}];s.yon=1;s.istek=1;})()"); pg.wait_for_timeout(500)
    print(ad, '  tam ulaşınca bölüm:', pg.evaluate("__ba.Yilan.st.tur"), '| puan:', pg.evaluate("__ba.Yilan.st.puan"))
    if pg.evaluate("__ba.Yilan.st.tur") < 1: errs.append(ad + ' yılan bölüm geçmedi')
    pg.wait_for_timeout(1600)
    boy0 = pg.evaluate("__ba.Yilan.st.yilan.length")
    pg.evaluate("(()=>{const s=__ba.Yilan.st;s.toplam=s.hedef-1;const b=s.yilan[0];const d=[[0,-1],[1,0],[0,1],[-1,0]][s.yon];s.rakam=[{x:(b.x+d[0]+15)%15,y:(b.y+d[1]+11)%11,d:4}];})()"); pg.wait_for_timeout(450)
    boy1 = pg.evaluate("__ba.Yilan.st.yilan.length"); print(ad, '  3 fazla yutunca boy:', boy0, '→', boy1, '| toplam:', pg.evaluate("__ba.Yilan.st.toplam"))
    if boy1 >= boy0: errs.append(ad + ' yılan aşınca kısalmadı')

    pg.click('[data-ms="cik"]' if pg.locator('#ms-pano:not([hidden])').count() else '#ms-geri'); pg.wait_for_timeout(250)
    if pg.evaluate("__ba.st.gorunum") != 'ana': errs.append(ad + ' oyundan çıkılmadı')
    ctx.close()
with sync_playwright() as p:
    akis(p, 't', 1280, 800, 1); akis(p, 'p', 390, 844, 2)
print('hatalar:', errs)
