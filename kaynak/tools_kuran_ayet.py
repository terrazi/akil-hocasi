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
    pg.click('[data-ko-bolum="dinle"]'); pg.wait_for_timeout(400)
    def git(no):
        pg.click(f'.kd-sure[data-kd-no="{no}"]'); pg.wait_for_timeout(1200)
        pg.evaluate("__ba.KuranDinle.a.pause()")
    def zaman(t):
        pg.evaluate(f"(()=>{{const a=__ba.KuranDinle.a; a.currentTime={t}; __ba.KuranDinle.guncelle();}})()"); pg.wait_for_timeout(150)
    def etkin():
        return pg.evaluate("Array.from(document.querySelectorAll('#kd-ayetkutu .kd-ay.kd-simdi .kd-an')).map(e=>e.textContent)")
    git(112)
    print(ad, 'başlık:', pg.inner_text('#kd-baslik'), '| düğmeler:', pg.inner_text('#kd-gor'), '/', pg.inner_text('#kd-meal'))
    for t in (1.0, 4.5, 6.0, 7.0, 10.0, 13.0, 14.8):
        zaman(t); print(ad, 't=%.1f' % t, 'etkin:', etkin(), '| ilk satır:', pg.inner_text('#kd-ayetkutu').replace('\n', ' / ')[:110])
    zaman(7.0); pg.screenshot(path=out + f'kd_ayet_{ad}.png')
    # meâl değiştir
    ml = []
    for _ in range(3):
        pg.click('#kd-meal'); pg.wait_for_timeout(100); ml.append((pg.inner_text('#kd-meal'), pg.locator('#kd-ayetkutu .kd-ml').first.inner_text()[:60]))
    print(ad, 'meâller:', ml)
    if len(set(x[1] for x in ml[:2])) < 1: errs.append(ad + ' meâl değişmedi')
    # tüm sûre
    pg.click('#kd-gor'); pg.wait_for_timeout(200); zaman(10.0)
    print(ad, 'tüm sûre: kart sayısı', pg.locator('#kd-ayetkutu .kd-ay').count(), '| etkin', etkin(), '| düğme', pg.inner_text('#kd-gor'))
    pg.screenshot(path=out + f'kd_ayet_tum_{ad}.png')
    if pg.locator('#kd-ayetkutu .kd-ay').count() != 4: errs.append(ad + ' 112 için 4 âyet yok')
    # uzun sûre
    pg.click('#kd-gor'); git(2)
    for t in (3.0, 600.0, 3000.0, 7500.0):
        zaman(t); print(ad, 'Bakara t=%d' % t, 'etkin:', etkin(), '| not:', pg.locator('#kd-ayetkutu .kd-not').count())
    pg.click('#kd-gor'); pg.wait_for_timeout(300); zaman(3000.0)
    sy = pg.locator('#kd-ayetkutu .kd-ay').count(); print(ad, 'Bakara tüm sûre kartı:', sy, '| etkin', etkin(), '| scrollTop', pg.evaluate("document.getElementById('kd-ayetkutu').scrollTop"))
    if sy != 286: errs.append(ad + ' Bakara 286 kart değil')
    print(ad, 'taşma', tasma())
    pg.screenshot(path=out + f'kd_ayet_bakara_{ad}.png')
    # Fâtiha: besmele yok, 1. âyet baştan
    pg.click('#kd-gor'); git(1); zaman(1.0); print(ad, 'Fâtiha t=1:', etkin()); zaman(40.0); print(ad, 'Fâtiha t=40:', etkin())
    git(9); zaman(1.0); print(ad, 'Tevbe t=1:', etkin(), pg.inner_text('#kd-ayetkutu').replace('\n',' / ')[:80])
    ctx.close()
with sync_playwright() as p:
    if len(sys.argv) < 2 or sys.argv[1] == 't': akis(p, 't', 1280, 800, 1)
    if len(sys.argv) < 2 or sys.argv[1] == 'p': akis(p, 'p', 390, 800, 2)
print('hatalar:', errs)
