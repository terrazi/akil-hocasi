# EKRAN ÇAKIŞMA DENETİMİ (HTML): ders ekranlarında (İzle / Sen dene / Test) yazı ve kutular üst üste biniyor mu,
# kapalı kalan (kırpılan) yazı var mı, yatayda taşan öge var mı. Tüm konular, birkaç ekran boyutunda.
# Kullanım: python3 tools_ekran_cakisma.py <t|d|p|k> [idÖneki]   (t: 1280x800 yatay tablet, d: 800x1280 dikey tablet, p: 412x915 telefon, k: 360x640 küçük telefon)
from playwright.sync_api import sync_playwright
import sys, json, collections
vp = {'t': (1280, 800), 'd': (800, 1280), 'p': (412, 915), 'k': (360, 640)}[sys.argv[1]]
onek = sys.argv[2] if len(sys.argv) > 2 else ''
NOSS = "try{Object.defineProperty(window,'speechSynthesis',{configurable:true,writable:true,value:undefined});}catch(e){} window.__hiz = 80; window.__perdeYok = true;"
OLC = """(function(kok){
  const el = document.querySelector(kok); if (!el || el.hidden) return [];
  const bul = [], W = window.innerWidth;
  const gor = function (e) { for (let g = e; g && g !== document.body; g = g.parentElement) { if (g.hidden) return false; const s = getComputedStyle(g); if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05) return false; } return true; };
  const ad = function (e) { return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).slice(0,2).join('.') : ''); };
  const oge = [];
  el.querySelectorAll('*').forEach(function (e) {
    if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') return;
    if (!gor(e)) return;
    const r = e.getBoundingClientRect(); if (r.width < 6 || r.height < 6) return;
    const tag = e.tagName;
    let metin = false; e.childNodes.forEach(function (n) { if (n.nodeType === 3 && n.nodeValue.trim()) metin = true; });
    if (!(metin || tag === 'BUTTON' || tag === 'svg' || tag === 'IMG' || tag === 'CANVAS' || tag === 'INPUT')) return;
    oge.push({ e: e, r: r, t: e.tagName === 'svg' ? 'svg' : (e.textContent || '').trim().slice(0, 24) });
  });
  for (let i = 0; i < oge.length && bul.length < 4; i++) for (let j = i + 1; j < oge.length && bul.length < 4; j++) {
    const a = oge[i], b = oge[j];
    if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const gx = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), gy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (gx > 4 && gy > 4 && gx * gy > 0.08 * Math.min(a.r.width * a.r.height, b.r.width * b.r.height)) bul.push('ÜSTÜSTE ' + ad(a.e) + ' [' + a.t + '] / ' + ad(b.e) + ' [' + b.t + '] ' + Math.round(gx) + 'x' + Math.round(gy));
  }
  oge.forEach(function (o) {
    if (bul.length >= 6) return;
    const s = getComputedStyle(o.e);
    if ((s.overflow === 'hidden' || s.overflowY === 'hidden') && o.e.scrollHeight > o.e.clientHeight + 3 && o.e.clientHeight > 0) bul.push('KIRPILIYOR(dikey) ' + ad(o.e) + ' [' + o.t + '] ' + o.e.scrollHeight + '>' + o.e.clientHeight);
    if ((s.overflow === 'hidden' || s.overflowX === 'hidden') && o.e.scrollWidth > o.e.clientWidth + 3 && o.e.clientWidth > 0) bul.push('KIRPILIYOR(yatay) ' + ad(o.e) + ' [' + o.t + '] ' + o.e.scrollWidth + '>' + o.e.clientWidth);
    if (o.r.right > W + 2 || o.r.left < -2) bul.push('EKRAN DIŞI ' + ad(o.e) + ' [' + o.t + '] ' + Math.round(o.r.left) + '..' + Math.round(o.r.right) + ' / ' + W);
  });
  return bul; })"""
rap = collections.OrderedDict(); say = collections.Counter()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, device_scale_factor=1); ctx.add_init_script(NOSS); pg = ctx.new_page()
    pg.on('pageerror', lambda e: say.update(['hata: ' + str(e)[:80]]))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    ids = [d for d in pg.evaluate("__ba.DERSLER.map(d=>[d.id, d.sahneler.length, (d.dene && d.dene.basla) ? 1 : 0])") if d[0].startswith(onek)]
    for id_, ns, dn in ids:
        pg.evaluate(f"__ba.dersAc('{id_}')"); pg.wait_for_timeout(40)
        bulgu = []
        try:
            for i in range(ns):
                pg.evaluate(f"__ba.Oy.sahne({i}, true)"); pg.wait_for_timeout(25)
                for x in pg.evaluate(OLC + "('#p-izle')"): bulgu.append('izle ' + str(i + 1) + ': ' + x)
            if dn:
                pg.evaluate("document.querySelector('#p-izle').hidden = true; document.querySelector('#p-dene').hidden = false; __ba.D().dene.basla()")
                nt = pg.evaluate("(__ba.D().dene.g && __ba.D().dene.g.length) || 1")
                for t in range(nt):
                    if nt > 1 or pg.evaluate("!!__ba.D().dene.g"):
                        pg.evaluate(f"(()=>{{ const d = __ba.D().dene; d.tur = {t}; d.yeni(); }})()"); pg.wait_for_timeout(25)
                    for x in pg.evaluate(OLC + "('#p-dene')"): bulgu.append('dene ' + str(t + 1) + ': ' + x)
                pg.evaluate("document.querySelector('#p-dene').hidden = true")
            pg.evaluate("document.querySelector('#p-test').hidden = false; __ba.Test.giris(); __ba.Test.basla()")
            for q in range(8):
                pg.evaluate(f"(()=>{{ __ba.Test.i = {q}; __ba.Test.ciz(); }})()"); pg.wait_for_timeout(15)
                for x in pg.evaluate(OLC + "('#p-test')"): bulgu.append('test ' + str(q + 1) + ': ' + x)
            pg.evaluate("document.querySelector('#p-test').hidden = true; document.querySelector('#p-izle').hidden = false")
        except Exception as e:
            say.update(['hata '+str(e)[:60]]); bulgu.append('TARAMA HATASI '+str(e)[:70])
        if bulgu:
            rap[id_] = bulgu[:6]
            print(id_, ' | '.join(bulgu[:2])[:260], flush=True)
    ctx.close(); b.close()
json.dump(rap, open('/tmp/ekran_%s.json' % sys.argv[1], 'w'), ensure_ascii=False)
print('sorunlu konu:', len(rap), '/', len(ids))
