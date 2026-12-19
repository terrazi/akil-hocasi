# Bütün Keşif mekânlarını üç kipte aç; hata, boş sahne, eksik resim var mı bak
from playwright.sync_api import sync_playwright
import tempfile
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
errs = []
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 800})
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(400)
    pg.click('[data-imk-ac]'); pg.wait_for_timeout(300)
    ids = pg.evaluate("__ba.IMK_MEKAN.map(m=>m.id)")
    fotosuz = []; sorun = []
    for i, mid in enumerate(ids):
        for kip in ('kesif', 'bul', 'test'):
            pg.evaluate("([i,k])=>__ba.IngMekan.mekan(i,k)", [mid, kip]); 
            if kip == 'kesif':
                r = pg.evaluate("(()=>{const s=__ba.IngMekan.st; return {res:!!s.res, n:s.nes.length, g:document.querySelectorAll('svg.imk-kat g').length, ob:document.querySelectorAll('.imk-nesne').length, tr:s.res?Object.values(s.res.n).filter(d=>!d.tr||d.tr===''||/[^\\u0000-\\u024F\\u2019\\u2018 ]/.test(d.tr)).length:0}})()")
                if not r['res']: fotosuz.append(mid)
                elif r['g'] != r['n']: sorun.append((mid, 'g!=n', r))
                if r['res'] and r['tr']: sorun.append((mid, 'tr', r['tr']))
                if not r['res'] and r['ob'] < 3: sorun.append((mid, 'eski sahne boş', r))
            else:
                q = pg.evaluate("__ba.IngMekan.st.liste.length")
                if q < 1: sorun.append((mid, kip, 'soru yok'))
        if i % 40 == 0: print(i, mid, flush=True)
    pg.wait_for_timeout(800)
    print('mekan', len(ids), '| resimsiz (eski görünüm):', fotosuz)
    print('sorun:', sorun[:10])
    print('hatalar:', errs[:10])
    ctx.close()
