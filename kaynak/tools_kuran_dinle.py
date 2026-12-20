# Kur'an Dinle denetimi: liste, oynat, sar, sûre atla, hız, otomatik geçiş, ders ekranındaki "Kâriden dinle". python3 tools_kuran_dinle.py [t|p]
from playwright.sync_api import sync_playwright
import tempfile, sys
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
def akis(p, ad, w, h, sc):
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad == 'p'), is_mobile=(ad == 'p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text) if m.type == 'error' and 'ERR_FILE_NOT_FOUND' not in m.text and 'Failed to load resource' not in m.text else None)
    pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(400)
    tasma = lambda: pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    pg.evaluate("__ba.Kuran.ac()"); pg.wait_for_timeout(300)
    n = pg.locator('[data-ko-bolum="dinle"]').count(); print(ad, 'dinle bölümü düğmesi:', n, '| bölüm sayısı', pg.locator('.ko-bolum').count(), '| taşma', tasma())
    if n != 1: errs.append(ad + ' dinle bölümü yok')
    pg.screenshot(path=out + f'kd_bolumler_{ad}.png')
    pg.click('[data-ko-bolum="dinle"]'); pg.wait_for_timeout(400)
    say = pg.locator('.kd-sure').count(); print(ad, 'sûre düğmesi:', say, '| taşma', tasma())
    if say != 114: errs.append(ad + ' 114 sûre yok')
    pg.screenshot(path=out + f'kd_liste_{ad}.png')
    # 1. sûreyi oynat
    pg.click('.kd-sure[data-kd-no="1"]'); pg.wait_for_timeout(2500)
    d = pg.evaluate("(()=>{const a=__ba.KuranDinle? __ba.KuranDinle.a:null; return a?{t:a.currentTime,p:a.paused,d:a.duration,r:a.playbackRate,src:a.src.split('/').slice(-2).join('/'),err:a.error&&a.error.code}:null})()")
    print(ad, 'oynatma:', d)
    if not d or d['p'] or d['t'] < 0.5: errs.append(ad + ' ses çalmadı ' + str(d))
    print(ad, 'başlık:', pg.inner_text('#kd-baslik'), '| süre', pg.inner_text('#kd-gecen'), '/', pg.inner_text('#kd-toplam'))
    pg.screenshot(path=out + f'kd_calan_{ad}.png')
    # duraklat / devam
    pg.click('#kd-oynat'); pg.wait_for_timeout(300)
    if not pg.evaluate("__ba.KuranDinle.a.paused"): errs.append(ad + ' duraklatma çalışmadı')
    pg.click('#kd-oynat'); pg.wait_for_timeout(300)
    if pg.evaluate("__ba.KuranDinle.a.paused"): errs.append(ad + ' devam çalışmadı')
    # sar
    t0 = pg.evaluate("__ba.KuranDinle.a.currentTime"); pg.click('[data-kd="ileri"]'); pg.wait_for_timeout(300); t1 = pg.evaluate("__ba.KuranDinle.a.currentTime")
    print(ad, '+10 sn:', round(t0, 1), '→', round(t1, 1))
    if t1 - t0 < 8: errs.append(ad + ' +10 sn çalışmadı')
    pg.evaluate("(()=>{const s=document.getElementById('kd-sar'); s.value=900; s.dispatchEvent(new Event('input',{bubbles:true}));})()"); pg.wait_for_timeout(300)
    t2 = pg.evaluate("__ba.KuranDinle.a.currentTime / __ba.KuranDinle.a.duration"); print(ad, 'çubuk %90:', round(t2, 2))
    if t2 < 0.85: errs.append(ad + ' sarma çubuğu çalışmadı')
    # sonraki sûre ve hız
    pg.click('[data-kd="sonrakiSure"]'); pg.wait_for_timeout(1200); print(ad, 'sonraki:', pg.inner_text('#kd-baslik'))
    if pg.evaluate("__ba.KuranDinle.no") != 2: errs.append(ad + ' sonraki sûre çalışmadı')
    pg.click('[data-kd="hiz"]'); pg.wait_for_timeout(200); print(ad, 'hız:', pg.inner_text('#kd-hiz'), pg.evaluate("__ba.KuranDinle.a.playbackRate"))
    pg.click('[data-kd="onceki"]'); pg.wait_for_timeout(300)
    # otomatik geçiş: 1. sûrenin sonuna sar
    pg.click('.kd-sure[data-kd-no="1"]'); pg.wait_for_timeout(1000)
    pg.evaluate("(()=>{const a=__ba.KuranDinle.a; a.currentTime=a.duration-1.5;})()"); pg.wait_for_timeout(4500)
    print(ad, 'otomatik geçiş sonrası sûre:', pg.evaluate("__ba.KuranDinle.no"))
    if pg.evaluate("__ba.KuranDinle.no") != 2: errs.append(ad + ' otomatik geçiş çalışmadı')
    pg.screenshot(path=out + f'kd_sonra_{ad}.png')
    # geri → ses durur
    pg.click('#kd-cubuk [data-ko-geri]'); pg.wait_for_timeout(300)
    if pg.evaluate("__ba.KuranDinle.a") is not None or pg.evaluate("__ba.KuranDinle.no") != 0: errs.append(ad + ' geri dönünce ses durmadı')
    # ders ekranı: Namaz sûreleri → İhlâs → Kâriden dinle
    pg.click('[data-ko-bolum="nsure"]'); pg.wait_for_timeout(300)
    idx = pg.evaluate("__ba.Kuran.gos.findIndex(s=>s.n===112)")
    pg.click(f'[data-ko-sure="{idx}"]'); pg.wait_for_timeout(400)
    print(ad, 'kâri düğmesi:', pg.locator('#ko-kari').count(), '| taşma', tasma())
    if pg.locator('#ko-kari').count() != 1: errs.append(ad + ' kâri düğmesi yok')
    pg.screenshot(path=out + f'kd_ders_{ad}.png')
    pg.click('#ko-kari'); pg.wait_for_timeout(2000)
    d = pg.evaluate("(()=>{const a=__ba.KuranDinle.a; return a?{t:a.currentTime,p:a.paused,tek:__ba.KuranDinle.tek,no:__ba.KuranDinle.no}:null})()"); print(ad, 'ders kâri:', d, pg.inner_text('#ko-kari'))
    if not d or d['p'] or d['no'] != 112 or not d['tek']: errs.append(ad + ' ders ekranında kâri çalmadı ' + str(d))
    pg.click('#ko-kari'); pg.wait_for_timeout(300)
    if not pg.evaluate("__ba.KuranDinle.a.paused"): errs.append(ad + ' kâri duraklatılamadı')
    pg.click('[data-ko="oynat"]'); pg.wait_for_timeout(400)
    if pg.evaluate("__ba.KuranDinle.a") is not None: errs.append(ad + ' Oku düğmesi kaydı durdurmadı')
    # ana ekrana çıkış
    pg.evaluate("__ba.KuranDinle.cal(3)"); pg.wait_for_timeout(500); pg.click('#ko-geri'); pg.wait_for_timeout(400)
    if pg.evaluate("__ba.KuranDinle.a") is not None: errs.append(ad + ' ana ekrana çıkınca ses sürdü')
    ctx.close()
with sync_playwright() as p:
    modlar = sys.argv[1:] or ['t', 'p']
    if 't' in modlar: akis(p, 't', 1280, 800, 1)
    if 'p' in modlar: akis(p, 'p', 390, 844, 2)
print('hatalar:', errs[:12])
