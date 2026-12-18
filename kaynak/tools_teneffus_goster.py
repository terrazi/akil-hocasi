# Teneffüs Arası'nın bütün bölümlerinin ekran görüntüsü (önizleme yapısı: oyunlar kilitsiz).
from playwright.sync_api import sync_playwright
import tempfile
out = '/home/claude/ders/shots/tn_'
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 860})
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    hatalar = []
    pg.on('pageerror', lambda e: hatalar.append(str(e)[:120]))
    pg.goto('file:///home/claude/ders/dist/onizleme.html'); pg.wait_for_timeout(900)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(500)
    pg.evaluate("window.__hiz=1")
    # 1) ana ekran: oyunlar + eğlence köşesi
    pg.locator('#a-oyun').scroll_into_view_if_needed(); pg.wait_for_timeout(300)
    pg.locator('#a-oyun').screenshot(path=out + '01_oyunlar.png')
    pg.locator('#a-eglence').screenshot(path=out + '02_eglence.png')
    def oyun(kod, ad, hazirla=None, bekle=900):
        pg.locator('#a-oyun').scroll_into_view_if_needed()
        pg.click(f'[data-oyna-dene="{kod}"]'); pg.wait_for_timeout(500)
        b = pg.locator('[data-ms="basla"]')
        if b.count(): b.click()
        else:
            b2 = pg.locator('#oy-alt .btn, [data-oy]')
            pg.evaluate("(()=>{const b=document.querySelector('#v-oyun [data-oy=\"basla\"],#v-oyun .btn.go');if(b)b.click();})()")
        pg.wait_for_timeout(bekle)
        if hazirla: pg.evaluate(hazirla); pg.wait_for_timeout(500)
        pg.screenshot(path=out + ad + '.png')
        pg.evaluate("(()=>{const p=document.querySelector('#ms-pano:not([hidden]) [data-ms=\"cik\"]');if(p){p.click();return}const g=document.querySelector('#ms-geri');if(g&&!document.querySelector('#v-masa').hidden){g.click();return}const o=document.querySelector('#oy-geri');if(o)o.click();})()")
        pg.wait_for_timeout(600)
    oyun('as', '03_asmaca', "(()=>{const s=__ba.Asmaca.st;const k=s.kelimeler[0].s;s.harfler=[k[0],k[2]];s.yanlis=['J','W'.replace('W','Z')];__ba.Asmaca.ciz();})()")
    oyun('pi', '04_piyano')
    oyun('yi', '05_yilan')
    oyun('es', '06_aynisini')
    oyun('su', '07_sudoku')
    oyun('bl', '08_blok')
    # penaltı ayrı görünüm
    pg.locator('#a-oyun').scroll_into_view_if_needed(); pg.click('[data-oyna-dene="pen"]'); pg.wait_for_timeout(1500)
    pg.screenshot(path=out + '09_penalti.png')
    pg.evaluate("window.baGeri()"); pg.wait_for_timeout(600)
    # eğlence bölümleri
    def eg(kod, ad, once=None, bekle=800):
        pg.locator('#a-eglence').scroll_into_view_if_needed()
        pg.click(f'[data-eglence="{kod}"]'); pg.wait_for_timeout(bekle)
        if once: pg.evaluate(once); pg.wait_for_timeout(600)
        pg.screenshot(path=out + ad + '.png')
        pg.evaluate("window.baGeri()"); pg.wait_for_timeout(600)
    eg('bilmece', '10_bilmece', "(()=>{__ba.Eg.i=3;__ba.Eg.acik=true;__ba.Eg.ciz();})()")
    eg('tekerleme', '11_tekerleme')
    eg('fikra', '12_fikra', "(()=>{__ba.Eg.i=__ba.Eg.liste.findIndex(x=>x.g===1);__ba.Eg.ciz();})()")
    eg('bilgi', '13_bilgi')
    pg.locator('#a-eglence').scroll_into_view_if_needed(); pg.click('[data-eglence="bulmaca"]'); pg.wait_for_timeout(900)
    pg.screenshot(path=out + '14_bulmaca_liste.png')
    pg.click('[data-bu-ac="0"]'); pg.wait_for_timeout(800)
    pg.evaluate("(()=>{const s=__ba.BuOyun.st;const k=s.b.soldan[0];for(let i=0;i<k.s.length;i++){const r=k.r+(k.yon?i:0),c=k.c+(k.yon?0:i);s.dolu[r][c]=k.s[i];}s.sec={r:k.r,c:k.c};__ba.BuOyun.ciz();})()"); pg.wait_for_timeout(400)
    pg.screenshot(path=out + '15_bulmaca.png')
    pg.evaluate("window.baGeri()"); pg.wait_for_timeout(400); pg.evaluate("window.baGeri()"); pg.wait_for_timeout(600)
    pg.locator('#a-eglence').scroll_into_view_if_needed(); pg.click('[data-eglence="hazine"]'); pg.wait_for_timeout(600)
    pg.click('[data-ms="basla"]'); pg.wait_for_timeout(900)
    pg.evaluate("(()=>{__ba.Hazine.joker('seyirci');__ba.Hazine.st.basamak=4;__ba.Hazine.ciz();})()"); pg.wait_for_timeout(500)
    pg.screenshot(path=out + '16_hazine.png')
    pg.evaluate("__ba.Hazine.dur();window.baGeri()"); pg.wait_for_timeout(600)
    pg.locator('#a-eglence').scroll_into_view_if_needed(); pg.click('[data-eglence="boyama"]'); pg.wait_for_timeout(1200)
    pg.screenshot(path=out + '17_boyama_liste.png')
    pg.click('[data-bo-tur="ozel"]'); pg.wait_for_timeout(1500)
    pg.screenshot(path=out + '18_boyama_ozel.png')
    pg.click('[data-bo-ac="8"]'); pg.wait_for_timeout(1600)
    kutu = pg.locator('#bo-tuval').bounding_box()
    for (fx, fy, renk) in [(.5, .08, '#2D9CDB'), (.2, .5, '#FFA600'), (.8, .5, '#4CAF50'), (.5, .92, '#E8488B')]:
        pg.click(f'[data-bo-renk="{renk}"]'); pg.wait_for_timeout(120)
        pg.mouse.click(kutu['x'] + kutu['width'] * fx, kutu['y'] + kutu['height'] * fy); pg.wait_for_timeout(700)
    pg.screenshot(path=out + '19_boyama.png')
    print('hatalar:', hatalar)
    ctx.close()
