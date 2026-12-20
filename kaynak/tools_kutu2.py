# KUTU/YAZI DENETİMİ 2 (SVG ders sahneleri): tools_kutu_dene.py'nin kaçırdıklarını yakalar.
#  A) sahne çerçevesinin (640x360) dışına taşan yazı/kutu  → altta kapalı kalan başlık ya da yazı
#  B) bir yazının üstüne sonradan çizilen dolu kutu/şekil  → yazı kapanıyor
#  C) satır satır kutuların (aynı grup içindekiler dahil) kısmen üst üste binmesi
# Kullanım: python3 tools_kutu2.py [idÖneki] [--goruntu]
from playwright.sync_api import sync_playwright
import sys, json
onek = next((a for a in sys.argv[1:] if not a.startswith('--')), '')
goruntu = '--goruntu' in sys.argv
out = '/home/claude/ders/shots/'
NOSS = "try{Object.defineProperty(window,'speechSynthesis',{configurable:true,writable:true,value:undefined});}catch(e){} window.__hiz = 80; window.__perdeYok = true;"
OLC = """(function(){
  const svg = document.querySelector('#iz-sahne'); if (!svg) return [];
  const r0 = svg.getBoundingClientRect(), k = 640 / r0.width, kotu = [];
  const gor = function (e) { let g = e; while (g && g !== svg) { const o = g.getAttribute && g.getAttribute('opacity'); if (o !== null && o !== undefined && parseFloat(o) < 0.05) return false; if (g.style && (g.style.display === 'none' || g.style.visibility === 'hidden')) return false; g = g.parentNode; } return true; };
  const kut = function (e) { const r = e.getBoundingClientRect(); return { x0:(r.left-r0.left)*k, x1:(r.right-r0.left)*k, y0:(r.top-r0.top)*k, y1:(r.bottom-r0.top)*k, w:r.width*k, h:r.height*k }; };
  const harfVar = /[0-9A-Za-zÇĞİÖŞÜçğıöşüâîûÂÎÛ\u0600-\u06FF]/;
  const sira = {}; let n = 0; Array.prototype.forEach.call(svg.querySelectorAll('*'), function (e) { sira[n] = e; e.__s = n++; });
  const yazilar = [], kutular = [];
  Array.prototype.forEach.call(svg.querySelectorAll('text'), function (t) {
    if (!gor(t) || !t.textContent.trim() || !harfVar.test(t.textContent)) return;
    const b = kut(t); if (b.w < 1 || b.h < 1) return;
    const fb = parseFloat(getComputedStyle(t).fontSize) * k || 16, pay = fb * 0.22;
    b.y0 += pay; b.y1 -= pay; b.h = b.y1 - b.y0; yazilar.push({ e: t, b: b, s: t.textContent.trim() });
  });
  Array.prototype.forEach.call(svg.querySelectorAll('rect,circle,ellipse,path,polygon'), function (x) {
    if (!gor(x)) return; const f = (x.getAttribute('fill') || getComputedStyle(x).fill || '').toLowerCase();
    if (f === 'none' || f === 'transparent') return;
    const fo = parseFloat(x.getAttribute('fill-opacity') || '1'), op = parseFloat(x.getAttribute('opacity') || '1');
    const b = kut(x); if (b.w < 8 || b.h < 8) return;
    kutular.push({ e: x, b: b, op: fo * op, tag: x.tagName });
  });
  // A) çerçeve dışı
  yazilar.forEach(function (y) {
    if (y.b.y1 > 362 || y.b.y0 < -2 || y.b.x1 > 643 || y.b.x0 < -3) kotu.push('A çerçeve dışı: "' + y.s.slice(0,22) + '" [x ' + Math.round(y.b.x0) + '-' + Math.round(y.b.x1) + ' y ' + Math.round(y.b.y0) + '-' + Math.round(y.b.y1) + ']');
  });
  kutular.filter(function (q) { return q.tag === 'rect'; }).forEach(function (q) {
    if (q.b.y1 > 366 && q.b.y0 < 360 && q.b.h < 200) kotu.push('A kutu çerçeveden taşıyor: y ' + Math.round(q.b.y0) + '-' + Math.round(q.b.y1));
  });
  // B) yazının üstüne sonradan çizilen dolu şekil
  yazilar.forEach(function (y) {
    for (let i = 0; i < kutular.length; i++) {
      const q = kutular[i]; if (q.op < 0.85 || q.e.__s < y.e.__s || q.e.contains(y.e) || y.e.contains(q.e)) continue;
      if (q.b.w > 600 && q.b.h > 340) continue;
      const gx = Math.min(y.b.x1, q.b.x1) - Math.max(y.b.x0, q.b.x0), gy = Math.min(y.b.y1, q.b.y1) - Math.max(y.b.y0, q.b.y0);
      if (gx > 6 && gy > 5 && gx * gy > y.b.w * y.b.h * 0.35) { kotu.push('B yazının üstü kapanıyor: "' + y.s.slice(0,20) + '" ← ' + q.tag + ' ' + Math.round(q.b.x0) + ',' + Math.round(q.b.y0) + ' ' + Math.round(q.b.w) + 'x' + Math.round(q.b.h)); break; }
    }
  });
  // C) kısmen üst üste binen kutular (aynı grup dahil), gölge ve içerme sayılmaz
  const rects = kutular.filter(function (q) { return q.tag === 'rect' && q.b.w > 14 && q.b.h > 10 && q.op >= 0.6; });
  let c = 0;
  for (let i = 0; i < rects.length && c < 2; i++) for (let j = i + 1; j < rects.length && c < 2; j++) {
    const a = rects[i], d = rects[j];
    if (a.e.contains(d.e) || d.e.contains(a.e)) continue;
    const gx = Math.min(a.b.x1, d.b.x1) - Math.max(a.b.x0, d.b.x0), gy = Math.min(a.b.y1, d.b.y1) - Math.max(a.b.y0, d.b.y0);
    if (gx < 12 || gy < 4) continue;
    const oran = gx * gy / Math.min(a.b.w * a.b.h, d.b.w * d.b.h);
    const golge = Math.abs(a.b.w - d.b.w) < 3 && Math.abs(a.b.h - d.b.h) < 3 && Math.abs(a.b.x0 - d.b.x0) < 8 && Math.abs(a.b.y0 - d.b.y0) < 8;
    const buyuk = Math.max(a.b.w * a.b.h, d.b.w * d.b.h) > 640 * 360 * 0.5;
    if (!golge && !buyuk && oran > 0.04 && oran < 0.8) { kotu.push('C kutular üst üste (' + Math.round(oran * 100) + '%): ' + Math.round(a.b.x0) + ',' + Math.round(a.b.y0) + ' ' + Math.round(a.b.w) + 'x' + Math.round(a.b.h) + ' / ' + Math.round(d.b.x0) + ',' + Math.round(d.b.y0) + ' ' + Math.round(d.b.w) + 'x' + Math.round(d.b.h)); c++; }
  }
  return kotu; })()"""
rap = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 1280, 'height': 800}, device_scale_factor=1); ctx.add_init_script(NOSS); pg = ctx.new_page()
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(400)
    dersler = pg.evaluate("__ba.DERSLER.map(function(d){return {id:d.id, n:d.sahneler.length};})")
    sec = [d for d in dersler if d['id'].startswith(onek)]
    toplam = 0
    for d in sec:
        pg.evaluate(f"__ba.dersAc('{d['id']}')"); pg.wait_for_timeout(60)
        for i in range(d['n']):
            pg.evaluate(f"__ba.Oy.sahne({i}, true)"); pg.wait_for_timeout(40)
            k = pg.evaluate(OLC)
            if k:
                toplam += 1; rap[f"{d['id']}#{i+1}"] = k
                print(f"! {d['id']} sahne {i+1}: " + ' | '.join(k[:3]), flush=True)
                if goruntu: pg.locator('#iz-sahne-kutu').screenshot(path=out + f"kutu2_{d['id']}_{i+1}.png")
    ctx.close(); b.close()
json.dump(rap, open('/tmp/kutu2.json', 'w'), ensure_ascii=False)
print('sorunlu sahne:', toplam, '/ konu', len(sec))
