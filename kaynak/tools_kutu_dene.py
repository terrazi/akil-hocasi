# KUTU/YAZI DENETİMİ (SVG sahneler): yazı kutusundan taşıyor mu, kutular üst üste biniyor mu,
# yazılar birbirini kapatıyor mu. Arapça yazılar Amiri fontunda çok geniş olduğu için bu denetim şart.
# Kullanım: python3 tools_kutu_dene.py [idÖneki] [--goruntu]
from playwright.sync_api import sync_playwright
import sys
onek = next((a for a in sys.argv[1:] if not a.startswith('--')), '')
goruntu = '--goruntu' in sys.argv
out = '/home/claude/ders/shots/'; errs = []
NOSS = "try{Object.defineProperty(window,'speechSynthesis',{configurable:true,writable:true,value:undefined});}catch(e){} window.__hiz = 80; window.__perdeYok = true;"

OLC = """(function(){
  const svg = document.querySelector('#iz-sahne'); if (!svg) return [];
  const r0 = svg.getBoundingClientRect(), k = 640 / r0.width, kotu = [];
  const gor = function (e) { let g = e; while (g && g !== svg) { if (g.getAttribute && g.getAttribute('opacity') !== null && parseFloat(g.getAttribute('opacity')) < 0.05) return false; g = g.parentNode; } return true; };
  const kut = function (e) { const r = e.getBoundingClientRect();
    return { x0:(r.left-r0.left)*k, x1:(r.right-r0.left)*k, y0:(r.top-r0.top)*k, y1:(r.bottom-r0.top)*k, w:r.width*k, h:r.height*k }; };
  const yazilar = [], kutular = [];
  /* Emoji ve simgelerin yazı kutusu, görünen resimden çok daha büyüktür; ölçüme girerse yanlış uyarı verir.
     Bu yüzden yalnız harf içeren yazılar ölçülür, onlarda da yazı tipinin üst-alt boşluğu için pay bırakılır. */
  const harfVar = /[0-9A-Za-zÇĞİÖŞÜçğıöşüâîûÂÎÛ\u0600-\u06FF]/;
  Array.prototype.forEach.call(svg.querySelectorAll('text'), function (t) {
    if (!gor(t) || !t.textContent.trim() || !harfVar.test(t.textContent)) return;
    const b = kut(t); if (b.w < 1 || b.h < 1) return;
    const fb = parseFloat(getComputedStyle(t).fontSize) * k || 16, pay = fb * 0.22;
    b.y0 += pay; b.y1 -= pay; b.h = b.y1 - b.y0;
    /* Arapça yazıda satır kutusu değil gerçek mürekkep sınırı ölçülür (Amiri satır kutusu yazıdan çok büyüktür) */
    if (/[\u0600-\u06FF]/.test(t.textContent) && window.__ba && __ba.arOlc && t.getAttribute('x') !== null) {
      const o = __ba.arOlc(t.textContent.trim()), fs = parseFloat(t.getAttribute('font-size')) || 16, sc = fs / 100;
      const pt = svg.createSVGPoint(); pt.x = parseFloat(t.getAttribute('x')); pt.y = parseFloat(t.getAttribute('y') || 0);
      const m = t.getScreenCTM(), q = pt.matrixTransform(m);
      const px = (q.x - r0.left) * k, py = (q.y - r0.top) * k;
      b.x0 = px - o.l * sc; b.x1 = px + o.r * sc; b.y0 = py - o.a * sc; b.y1 = py + o.d * sc; b.w = b.x1 - b.x0; b.h = b.y1 - b.y0;
    }
    yazilar.push({ e: t, b: b, s: t.textContent.trim() });
  });
  Array.prototype.forEach.call(svg.querySelectorAll('rect'), function (x) {
    if (!gor(x)) return; const b = kut(x); if (b.w < 8 || b.h < 8) return;
    const f = (x.getAttribute('fill') || '').toLowerCase();
    if (f === 'none' || f === 'transparent') return;
    kutular.push({ e: x, b: b });
  });
  // 1) yazı, içinde durduğu kutudan taşıyor mu (yazının en yakın atası olan <g> içindeki kutu)
  yazilar.forEach(function (y) {
    const g = y.e.parentNode; if (!g || !g.querySelector) return;
    const r = g.querySelector('rect'); if (!r) return;
    const b = kut(r); if (b.w < 8) return;
    if (y.b.x0 < b.x0 - 3 || y.b.x1 > b.x1 + 3)
      kotu.push('yazı kutusundan taşıyor: "' + y.s.slice(0,18) + '" [yazı ' + Math.round(y.b.x0) + '-' + Math.round(y.b.x1) + ' / kutu ' + Math.round(b.x0) + '-' + Math.round(b.x1) + ']');
    else if (y.b.y0 < b.y0 - 3 || y.b.y1 > b.y1 + 3)
      kotu.push('yazı kutu dışına çıkıyor (dikey): "' + y.s.slice(0,18) + '"');
  });
  // 2) iki kutu üst üste biniyor mu (aynı grupta olmayanlar)
  for (let i = 0; i < kutular.length; i++) for (let j = i+1; j < kutular.length; j++) {
    const a = kutular[i], c = kutular[j];
    if (a.e.parentNode === c.e.parentNode) continue;
    if (a.e.contains(c.e) || c.e.contains(a.e)) continue;
    const gx = Math.min(a.b.x1, c.b.x1) - Math.max(a.b.x0, c.b.x0), gy = Math.min(a.b.y1, c.b.y1) - Math.max(a.b.y0, c.b.y0);
    if (gx > 6 && gy > 6) {
      const kucuk = Math.min(a.b.w*a.b.h, c.b.w*c.b.h);
      if (gx*gy > kucuk*0.25) { kotu.push('kutular üst üste: ' + Math.round(gx) + 'x' + Math.round(gy) + 'px'); i = kutular.length; break; }
    }
  }
  // 3) iki yazı birbirinin üstüne biniyor mu
  for (let i = 0; i < yazilar.length; i++) for (let j = i+1; j < yazilar.length; j++) {
    const a = yazilar[i], c = yazilar[j];
    const gx = Math.min(a.b.x1, c.b.x1) - Math.max(a.b.x0, c.b.x0), gy = Math.min(a.b.y1, c.b.y1) - Math.max(a.b.y0, c.b.y0);
    if (gx > 4 && gy > 4 && gx*gy > Math.min(a.b.w*a.b.h, c.b.w*c.b.h) * 0.3)
      { kotu.push('yazılar üst üste: "' + a.s.slice(0,14) + '" / "' + c.s.slice(0,14) + '"'); i = yazilar.length; break; }
  }
  return kotu; })()"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ad, w, h, sc in [('t', 1280, 800, 2), ('p', 412, 915, 3)]:
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=sc); ctx.add_init_script(NOSS); pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
        pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(400)
        dersler = pg.evaluate("__ba.DERSLER.map(function(d){return {id:d.id, n:d.sahneler.length};})")
        sec = [d for d in dersler if d['id'].startswith(onek)]
        print(f'--- {ad} {w}x{h} | {len(sec)} konu')
        kotu = 0
        for d in sec:
            pg.evaluate(f"__ba.dersAc('{d['id']}')"); pg.wait_for_timeout(90)
            for i in range(d['n']):
                pg.evaluate(f"__ba.Oy.sahne({i}, true)"); pg.wait_for_timeout(55)
                k = pg.evaluate(OLC)
                if k:
                    kotu += 1; errs.append(f"{ad} {d['id']} sahne {i+1}: {k[0]}")
                    print(f"  ! {d['id']} sahne {i+1}: {k[0]}")
                    if goruntu: pg.locator('#iz-sahne-kutu').screenshot(path=out + f"kutu_{d['id']}_{i+1}.png")
        print(f'{ad}: sorunlu sahne {kotu}')
        ctx.close()
    b.close()
print('toplam sorun:', len(errs))
