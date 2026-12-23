# Sayı Yutan Yılan (canvas) denetimi: açılış, çizim, hareket, yutma efektleri, kenar, hız ibresi, müzik düğmesi, ekran görüntüleri.
from playwright.sync_api import sync_playwright
import tempfile, sys, json
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
def giris(pg):
    pg.goto('file:///home/claude/ders/dist/onizleme.html'); pg.wait_for_timeout(400)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(300)
def bos_degil(pg):   # tuvalde farklı renk sayısı
    return pg.evaluate("""(()=>{const c=document.getElementById('yi-cv');if(!c)return -1;const x=c.getContext('2d');const d=x.getImageData(0,0,c.width,c.height).data;const s=new Set();for(let i=0;i<d.length;i+=4*37)s.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4));return s.size;})()""")
YER = "(()=>{const s=__ba.Yilan.st;s.yilan=[{x:8,y:6},{x:7,y:6},{x:6,y:6},{x:5,y:6},{x:4,y:6},{x:3,y:6}];s.onceki=null;s.yon=1;s.istek=1;s.duvarda=false;s.sayi=[];})()"
def akis(p, ad, w, h, sc):
    d = tempfile.mkdtemp()
    ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(w < 600))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)))
    giris(pg)
    tasma = lambda: pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    pg.click('[data-oyna-dene="yi"]'); pg.wait_for_timeout(400)
    pg.screenshot(path=out + f'yilan_giris_{ad}.png')
    svg = pg.locator('.yi-ornek-svg').count(); print(ad, 'tanıtım resmi:', svg)
    if svg != 1: errs.append(ad + ' tanıtım resmi yok')
    pg.click('[data-ms="basla"]'); pg.wait_for_timeout(700)
    cv = pg.evaluate("(()=>{const c=document.getElementById('yi-cv');return c?[c.width,c.height,c.clientWidth,c.clientHeight]:null})()")
    print(ad, 'tuval:', cv, '| renk çeşidi:', bos_degil(pg), '| taşma', tasma(), '| boy:', pg.evaluate("__ba.Yilan.st.yilan.length"))
    if not cv or bos_degil(pg) < 25: errs.append(ad + ' tuval boş / az renk')
    pg.screenshot(path=out + f'yilan_oyun1_{ad}.png')
    # yön değiştir, hareket kontrolü
    b0 = pg.evaluate("JSON.stringify(__ba.Yilan.st.yilan[0])"); pg.click('[data-yi-yon="0"]'); pg.wait_for_timeout(1200); b1 = pg.evaluate("JSON.stringify(__ba.Yilan.st.yilan[0])")
    print(ad, '  baş:', b0, '→', b1, '| yön:', pg.evaluate("__ba.Yilan.st.yon"))
    if b0 == b1: errs.append(ad + ' yılan ilerlemedi')
    # iyi top yut: önüne yerleştir
    pg.evaluate(YER)
    pg.evaluate("(()=>{const s=__ba.Yilan.st;const b=s.yilan[0];const dx=[0,1,0,-1][s.yon],dy=[-1,0,1,0][s.yon];s.sayi=s.sayi.filter(r=>Math.abs(r.x-b.x)+Math.abs(r.y-b.y)>3);s.sayi.push({x:b.x+dx*2,y:b.y+dy*2,d:6,kotu:false,r:{ad:'kırmızı',kz:'#FFD9DC',kk:'#C62828'}});})()")
    boy0 = pg.evaluate("__ba.Yilan.st.yilan.length"); puan0 = pg.evaluate("__ba.Yilan.st.puan")
    pg.wait_for_timeout(250); pg.screenshot(path=out + f'yilan_agiz_{ad}.png')
    pg.wait_for_timeout(1100)
    boy1 = pg.evaluate("__ba.Yilan.st.yilan.length"); puan1 = pg.evaluate("__ba.Yilan.st.puan")
    print(ad, '  iyi top: boy', boy0, '→', boy1, '| puan', puan0, '→', puan1, '| parçacık:', pg.evaluate("__ba.Yilan.parc.length"))
    if puan1 != puan0 + 6 or boy1 <= boy0: errs.append(ad + ' iyi top yutulmadı (%s→%s, %s→%s)' % (puan0, puan1, boy0, boy1))
    pg.screenshot(path=out + f'yilan_yuttu_{ad}.png')
    # kötü top yut
    pg.evaluate(YER)
    pg.evaluate("(()=>{const s=__ba.Yilan.st;const b=s.yilan[0];const dx=[0,1,0,-1][s.yon],dy=[-1,0,1,0][s.yon];s.sayi=s.sayi.filter(r=>Math.abs(r.x-b.x)+Math.abs(r.y-b.y)>3);s.sayi.push({x:b.x+dx,y:b.y+dy,d:4,kotu:true,r:{ad:'mavi',kz:'#D8E7FF',kk:'#1565C0'}});})()")
    pg.wait_for_timeout(120); pg.screenshot(path=out + f'yilan_kotuonce_{ad}.png'); pg.wait_for_timeout(900)
    boy2 = pg.evaluate("__ba.Yilan.st.yilan.length"); puan2 = pg.evaluate("__ba.Yilan.st.puan")
    print(ad, '  kötü top: boy', boy1, '→', boy2, '| puan', puan1, '→', puan2)
    if puan2 != max(0, puan1 - 4): errs.append(ad + ' kötü top puanı yanlış')
    pg.screenshot(path=out + f'yilan_kotu_{ad}.png')
    # kenara çarp
    for _ in range(3):
        pg.click('[data-yi-yon="0"]'); pg.wait_for_timeout(2600) if False else None
    pg.evaluate("(()=>{const s=__ba.Yilan.st;s.sayi=[];})()")
    pg.click('[data-yi-yon="0"]'); pg.wait_for_timeout(5200)
    print(ad, '  kenarda:', pg.evaluate("JSON.stringify(__ba.Yilan.st.yilan[0])"), '| duvarda:', pg.evaluate("__ba.Yilan.st.duvarda"))
    pg.screenshot(path=out + f'yilan_duvar_{ad}.png')
    # hız ibresi ve müzik
    pg.evaluate("document.querySelector('#yi-ibre').value=7;document.querySelector('#yi-ibre').dispatchEvent(new Event('input'))"); pg.wait_for_timeout(200)
    print(ad, '  hız kademesi:', pg.evaluate("__ba.Yilan.st.kademe"))
    if pg.evaluate("__ba.Yilan.st.kademe") != 7: errs.append(ad + ' hız ibresi çalışmadı')
    pg.click('[data-yi-muzik]'); pg.wait_for_timeout(150)
    # pencere boyutu değişimi
    pg.set_viewport_size({'width': w - 60 if w > 500 else w, 'height': h - 80}); pg.wait_for_timeout(300)
    print(ad, '  yeniden boyutlanınca tuval:', pg.evaluate("(()=>{const c=document.getElementById('yi-cv');return [c.clientWidth,c.clientHeight,c.width]})()"), '| renk:', bos_degil(pg), '| taşma', tasma())
    pg.screenshot(path=out + f'yilan_boyut_{ad}.png')
    # oyun bitişi: yılanı çok kısalt
    pg.evaluate(YER)
    pg.evaluate("(()=>{const s=__ba.Yilan.st;s.yilan=s.yilan.slice(0,3);s.sayi=[{x:s.yilan[0].x+[0,1,0,-1][s.yon],y:s.yilan[0].y+[-1,0,1,0][s.yon],d:9,kotu:true,r:{ad:'mavi',kz:'#D8E7FF',kk:'#1565C0'}}];})()")
    pg.wait_for_timeout(1200)
    pano = pg.inner_text('#ms-pano').replace('\n', ' ')[:70]; print(ad, '  bitişte pano:', pano, '| raf:', pg.evaluate("__ba.Yilan.raf"))
    if 'bitti' not in pano.lower(): errs.append(ad + ' kısalınca oyun bitmedi: ' + pano)
    pg.click('[data-ms="cik"]'); pg.wait_for_timeout(300)
    print(ad, '  çıkışta raf:', pg.evaluate("__ba.Yilan.raf"))
    ctx.close()
with sync_playwright() as p:
    akis(p, 'masaustu', 1280, 800, 1)
    akis(p, 'telefon', 390, 844, 2)
print('HATALAR', errs)
