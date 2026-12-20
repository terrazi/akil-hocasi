# Fotoğraf katmanı: ders sahnelerinde emoji → <image> dönüşümü ve görüntü. python3 tools_foto_dene.py cikti.png id:sahne ...
from playwright.sync_api import sync_playwright
from PIL import Image
import sys, tempfile, os, json
NOSS = "try{Object.defineProperty(window,'speechSynthesis',{configurable:true,writable:true,value:undefined});}catch(e){} window.__hiz = 80; window.__perdeYok = true;"
cikti = sys.argv[1]; liste = [a.split(':') for a in sys.argv[2:]]
yol = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 1000, 'height': 700}, device_scale_factor=1); ctx.add_init_script(NOSS); pg = ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(800)
    print('FOTO.var', pg.evaluate('__ba.FOTO.var'))
    for i, (d, s) in enumerate(liste):
        pg.evaluate(f"__ba.dersAc('{d}')"); pg.wait_for_timeout(120)
        pg.evaluate(f"__ba.Oy.sahne({int(s)-1}, true)"); pg.wait_for_timeout(1100)
        r = pg.evaluate("({im: document.querySelectorAll('#iz-sahne image.foto-im').length, tx: [...document.querySelectorAll('#iz-sahne text')].filter(t=>/[\\u{1F300}-\\u{1FAFF}\\u2600-\\u27BF]/u.test(t.textContent) && t.getAttribute('visibility')!=='hidden').map(t=>t.textContent).slice(0,8)})")
        print(d, s, r)
        f = tempfile.mktemp(suffix='.png'); pg.locator('#iz-sahne-kutu').screenshot(path=f); yol.append((d, s, f))
    print('hatalar', errs[:5])
    ctx.close(); b.close()
ims = [Image.open(f).convert('RGB') for _, _, f in yol]
w = 520; ims = [im.resize((w, int(im.height * w / im.width))) for im in ims]
sut = 3; sat = (len(ims) + sut - 1) // sut; h = max(im.height for im in ims)
sayfa = Image.new('RGB', (sut * w, sat * h), 'white')
for k, im in enumerate(ims): sayfa.paste(im, ((k % sut) * w, (k // sut) * h))
sayfa.save(cikti)
for _, _, f in yol: os.remove(f)
