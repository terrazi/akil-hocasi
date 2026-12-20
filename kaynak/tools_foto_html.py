# Fotoğraf katmanı HTML tarafı: seçenek düğmelerinde emoji span'e sarılır, textContent korunur, cevap doğru işlenir.
from playwright.sync_api import sync_playwright
NOSS = "try{Object.defineProperty(window,'speechSynthesis',{configurable:true,writable:true,value:undefined});}catch(e){} window.__hiz = 80; window.__perdeYok = true;"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 1000, 'height': 800}); ctx.add_init_script(NOSS); pg = ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(800)
    for d in ['f3-6-1', 'f3-6-2', 'f4-4-2']:
        pg.evaluate(f"__ba.dersAc('{d}')"); pg.wait_for_timeout(150)
        for adim in ('dene', 'test'):
            pg.click('#a-' + adim); pg.wait_for_timeout(500)
            r = pg.evaluate("({fe: document.querySelectorAll('#p-%s .fe').length, mix: [...document.querySelectorAll('#p-%s .fe')].slice(0,3).map(e=>e.parentNode.textContent.slice(0,30))})" % (adim, adim))
            print(d, adim, r)
        pg.screenshot(path=f'/home/claude/gsayfa/html_{d}.png')
    # tüm HTML metinde: .fe içinde metin korunuyor mu
    print('hatalar', errs[:5])
    ctx.close(); b.close()
