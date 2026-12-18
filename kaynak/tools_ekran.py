# Ekran görüntüsü: örnek verilerle yönetici gelişim sayfası ve öğrenci ekranları (tam sayfa)
from playwright.sync_api import sync_playwright
import sys
out = '/home/claude/ders/shots/'; errs = []
TAM = "html,body,#app,.view{height:auto!important;overflow:visible!important}"
KUR = """(function(){ const B = __ba; B.Yonetici.kur('Yonetici1');
  const u = B.Kullanici.olustur({ isim: 'Elif', soyad: 'Yılmaz', un: 'elif', pw: '1234', sinif: 3, gs: 'En sevdiğin renk hangisi?', gc: 'mavi' }); B.Oturum.gir(u.id);
  const k = B.Kayit.al(); k.g = {}; k.d = {}; k.s = [];
  const gun = function (i) { const d = new Date(Date.now() - i * 86400000), p = n => (n < 10 ? '0' : '') + n; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
  [[0, 1500, {mat: 1500}], [1, 2400, {mat: 2400}], [2, 900, {mat: 600, tur: 300}], [4, 3300, {mat: 1800, fen: 1500}], [6, 1500, {hay: 1500}], [9, 600, {mat: 600}], [11, 2100, {mat: 900, ing: 1200}]].forEach(function (x) { k.g[gun(x[0])] = { t: x[1], d: x[2] }; });
  B.DERSLER.slice(0, 3).forEach(function (d, i) { k.d[d.id] = { izle: true, dene: true, test: { en: 8 - i, son: 7 - i, kez: i + 1 } }; }); k.d[B.DERSLER[3].id] = { izle: true };
  const puan = [5, 6, 6, 7, 11, 7, 13, 8, 17];
  puan.forEach(function (c, i) { const t = i === 4 || i === 6 ? 'u' : i === 8 ? 'a' : 'k', n = t === 'u' ? 15 : t === 'a' ? 20 : 8, tl = B.DERSLER[i % 4].turler; const q = []; for (let j = 0; j < n; j++) { const s = B.soruUret(tl[j % tl.length], 1000 + i * 50 + j); q.push([s.tur, s.seed, j < c ? s.ans : (s.ans + 1) % s.opts.length]); }
    k.s.push({ k: t === 'k' ? B.DERSLER[i % 4].id : t + '|3|mat|0', t: t, ad: t === 'k' ? B.DERSLER[i % 4].ad : t === 'u' ? 'Ünite testi: Sayılar ve Nicelikler (1)' : 'Ara sınav: 1. Tema ve 2. Tema', z: Date.now() - (9 - i) * 86400000 * 1.2, n: n, c: c, q: q }); });
  B.Kayit.yaz(k); return u.id; })()"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ad, w, h, sc in (('t', 1280, 800, 1), ('p', 390, 844, 2)):
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=sc); ctx.add_init_script("window.__perdeYok = true; try{Object.defineProperty(window,'speechSynthesis',{configurable:true,writable:true,value:undefined});}catch(e){}"); pg = ctx.new_page()
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(400); uid = pg.evaluate(KUR); pg.add_style_tag(content=TAM)
        pg.evaluate("__ba.nav.sinif = 3; __ba.anaCiz(); __ba.goster('ana')"); pg.wait_for_timeout(300); pg.screenshot(path=out + f'e_ana_{ad}.png', full_page=True)
        pg.evaluate("__ba.nav.ders = 'mat'; __ba.konularCiz(); __ba.goster('konular')"); pg.wait_for_timeout(300); pg.screenshot(path=out + f'e_konular_{ad}.png', full_page=True)
        pg.evaluate("__ba.Oturum.yoneticiGir(); __ba.nav.sekme = 'ogrenciler'; __ba.nav.ogr = '%s'; document.querySelector('[data-sekme=ogrenciler]').click(); __ba.goster('yonetici')" % uid); pg.wait_for_timeout(300)
        pg.evaluate("__ba.nav.ogr = '%s'; document.querySelector('[data-sekme=ogrenciler]').click()" % uid); pg.wait_for_timeout(200)
        pg.screenshot(path=out + f'e_gelisim_{ad}.png', full_page=True); print(ad, 'taşma', pg.evaluate("document.documentElement.scrollWidth - window.innerWidth"), '| grafik', pg.locator('.grafik svg').count())
        ctx.close()
    b.close()
print('hatalar:', errs)
