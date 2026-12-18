# Çocuk figürlerinin ders ekranındaki görünümü: bir matematik dersi açılır, anlatıcı deneme için Emin / Emine ile değiştirilir,
# karelerin her biri sırayla gösterilip ekran görüntüsü alınır. (Yalnız görsel denetim; uygulamada bu figürler Kur'an Okuma dersindedir.)
from playwright.sync_api import sync_playwright
from PIL import Image
import sys, re
src = open('/home/claude/ders/tools_tum.py').read()
giris = re.search(r"def giris\(pg\):.*?(?=\ndef |\nwith )", src, re.S)
out = '/home/claude/ders/shots/'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = b.new_page(viewport={'width': 1280, 'height': 800}); hata = []
    pg.on('pageerror', lambda e: hata.append(str(e))); pg.add_init_script("window.__perdeYok = true;"); pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(600)
    pg.evaluate("__ba.dersAc('m3-1-6')"); pg.wait_for_timeout(500)
    kareler = []
    for kim in ('emin', 'emine'):
        pg.evaluate("(k) => { const e = document.querySelector('#iz-anlatici .kr'); const t = document.createElement('div'); t.innerHTML = __ba.krCiz(k); e.parentNode.replaceChild(t.firstChild, e); __ba.Canli.tara(); }", kim); pg.wait_for_timeout(400)
        for kare in (0, 2, 3, 6, 10, 13):
            pg.evaluate("(k) => { const e = document.querySelector('#iz-anlatici .kr'); e._kr.kuyruk = [[k, 5000, 60]]; e._kr.kesilir = false; e._kr.bitis = 0; }", kare); pg.wait_for_timeout(350)
            kutu = pg.locator('#iz-anlatici').bounding_box(); pg.screenshot(path=out + '_ck.png', clip={'x': max(0, kutu['x'] - 10), 'y': max(0, kutu['y'] - 10), 'width': min(420, kutu['width'] + 20), 'height': min(640, kutu['height'] + 20)}); kareler.append(Image.open(out + '_ck.png').copy())
    pg.screenshot(path=out + 'cocuk_ders.png')
    w = sum(k.size[0] for k in kareler[:6]) + 50; h = max(k.size[1] for k in kareler); s = Image.new('RGB', (w, h * 2 + 10), (60, 70, 100))
    for i, k in enumerate(kareler): s.paste(k, ((i % 6) * (k.size[0] + 8), (i // 6) * (h + 10)))
    s.save(out + 'cocuk_anlatici.png'); print('anlatıcı görüntüsü', s.size, '| sayfa hataları:', hata[:3], '| anlatıcı kutusu', kutu)
    b.close()
