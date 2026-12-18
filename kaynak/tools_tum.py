# Bütün konuların genel denetimi (kabuk içinde): her sahnenin son hâli (taşan yazı var mı), hızlı oynatma + bölüm soruları,
# etkinlik (coz() varsa bütün turlar), konu testi; ünite testleri. Kullanım: python3 tools_tum.py [kimlikÖneki] [--goruntu]
from playwright.sync_api import sync_playwright
import sys, json
out = '/home/claude/ders/shots/'; errs = []; onek = next((a for a in sys.argv[1:] if not a.startswith('--')), ''); goruntu = '--goruntu' in sys.argv
NOSS = "try{Object.defineProperty(window,'speechSynthesis',{configurable:true,writable:true,value:undefined});}catch(e){} window.__hiz = 80; window.__perdeYok = true;"
# sahnedeki yazılardan tuvalin (640x360) dışına taşan ya da birbirinin üstüne binen var mı
TASAN = """(function(){ const svg = document.querySelector('#iz-sahne'), r0 = svg.getBoundingClientRect(), k = 640 / r0.width, kotu = [];
  Array.prototype.forEach.call(svg.querySelectorAll('text'), function (t) { let g = t, gor = true; while (g && g !== svg) { if (g.getAttribute && g.getAttribute('opacity') !== null && parseFloat(g.getAttribute('opacity')) < 0.05) gor = false; g = g.parentNode; }
    if (!gor) return; const r = t.getBoundingClientRect(), x0 = (r.left - r0.left) * k, x1 = (r.right - r0.left) * k, y0 = (r.top - r0.top) * k, y1 = (r.bottom - r0.top) * k;
    if (x0 < -1 || x1 > 641 || y0 < -3 || y1 > 363) kotu.push(t.textContent.slice(0, 30) + ' [' + Math.round(x0) + ',' + Math.round(x1) + ',' + Math.round(y1) + ']'); });
  return kotu; })()"""
def konu(pg, d, ad):
    pg.evaluate(f"__ba.dersAc('{d['id']}')"); pg.wait_for_timeout(150); sorun = []
    n = d['sahne']
    for i in range(n):
        pg.evaluate(f"__ba.Oy.sahne({i}, true)"); pg.wait_for_timeout(60)
        t = pg.evaluate(TASAN)
        if t: sorun.append(f'sahne {i+1} taşan yazı: {t[:3]}')
        if goruntu and ad == 't': pg.wait_for_timeout(450); pg.locator('#iz-sahne-kutu').screenshot(path=out + f"s_{d['id']}_{i+1}.png")
    # hızlı oynatma: bölüm soruları doğru sahnelerden sonra gelmeli
    pg.evaluate("__ba.Oy.sahne(0); __ba.Oy.oynat()"); gecen = []; bitti = False
    for _ in range(400):
        pg.wait_for_timeout(120)
        if pg.evaluate("!!__ba.Oy.soru"):
            q = pg.evaluate("({ans: __ba.Oy.soru.ans, i: __ba.Oy.i, n: __ba.Oy.soru.opts.length, q: __ba.Oy.soru.q})"); gecen.append(q['i'])
            pg.locator('#iz-secenek button').nth(q['ans']).click(); pg.wait_for_timeout(40)
            son = pg.locator('[data-is=devam]').inner_text() == 'Şimdi sen dene'; pg.click('[data-is=devam]')
            if son: bitti = True; break
    beklenen = d['bolumSon']
    if not bitti: sorun.append('anlatım sona ulaşmadı (sorular: %s)' % gecen)
    elif gecen != beklenen: sorun.append(f'bölüm soruları {gecen}, beklenen {beklenen}')
    # etkinlik
    pg.wait_for_timeout(100)
    if pg.evaluate("__ba.st.adim") != 'dene': pg.click('#a-dene'); pg.wait_for_timeout(100)
    if not pg.evaluate("document.querySelector('#dn-alan').children.length > 0"): sorun.append('etkinlik alanı boş')
    tur = 0
    if pg.evaluate("typeof __ba.D().dene.coz === 'function'"):
        for tur in range(1, 13):
            # önce yanlış/eksik hâliyle kontrol: kabul edilmemeli
            pg.click('#dn-kontrol'); pg.wait_for_timeout(30)
            if pg.is_visible('#dn-sonraki'): sorun.append(f'etkinlik tur {tur}: boş cevap kabul edildi')
            else:
                pg.evaluate("__ba.D().dene.coz()"); pg.click('#dn-kontrol'); pg.wait_for_timeout(40)
                if not pg.is_visible('#dn-sonraki'): sorun.append(f'etkinlik tur {tur}: doğru çözüm kabul edilmedi: ' + pg.inner_text('#dn-geri')[:80]); break
            if goruntu and ad == 't' and tur == 1: pg.locator('#p-dene').screenshot(path=out + f"s_{d['id']}_dene.png")
            son = pg.inner_text('#dn-sonraki') == 'Teste geç'; pg.click('#dn-sonraki'); pg.wait_for_timeout(60)
            if son: break
        else: sorun.append('etkinlik 12 turda bitmedi')
    else: pg.click('#a-test')
    pg.wait_for_timeout(80)
    if pg.evaluate("__ba.st.adim") != 'test': sorun.append('teste geçilmedi'); pg.click('#a-test'); pg.wait_for_timeout(60)
    pg.click('#ts-basla'); pg.wait_for_timeout(60); turler = set()
    for i in range(8):
        q = pg.evaluate("({a: __ba.Test.sorular[__ba.Test.i].ans, t: __ba.Test.sorular[__ba.Test.i].tur})"); turler.add(q['t'])
        pg.locator('#ts-secenek button').nth(q['a']).click(); pg.click('#ts-ileri'); pg.wait_for_timeout(25)
    pg.wait_for_timeout(80)
    if '8 doğru' not in pg.inner_text('#ts-sonuc h3'): sorun.append('test sonucu: ' + pg.inner_text('#ts-sonuc h3'))
    if len(turler) < min(8, len(d['turler'])): sorun.append(f"testte {len(turler)} tür (konuda {len(d['turler'])})")
    tsm = pg.evaluate("(function(){var v=document.querySelector('#v-ders');return v.scrollWidth - v.clientWidth;})()")
    if tsm > 0: sorun.append(f'yatay taşma {tsm}')
    return sorun, tur
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ad, w, h, sc in (('t', 1280, 800, 1), ('p', 390, 844, 2)):
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=sc); ctx.add_init_script(NOSS); pg = ctx.new_page()
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(400)
        dersler = pg.evaluate("""__ba.DERSLER.map(function (d) { const son = []; d.sahneler.forEach(function (s, i) { if (i === d.sahneler.length - 1 || d.sahneler[i + 1].b !== s.b) son.push(i); });
          return { id: d.id, ad: d.ad, sahne: d.sahneler.length, bolum: d.bolumler.length, bolumSon: son, turler: d.turler, sinif: d.sinif, ders: d.ders, birim: d.birim }; })""")
        sec = [d for d in dersler if d['id'].startswith(onek)]; kotu = 0
        for d in sec:
            n0 = len(errs); sorun, tur = konu(pg, d, ad)
            if len(errs) > n0: sorun.append('hata: ' + '; '.join(errs[n0:])[:200])
            if sorun: kotu += 1
            print(ad, d['id'], '%-44s' % d['ad'][:44], f"{d['sahne']} sahne, {d['bolum']} bölüm, {len(d['turler'])} tür, etkinlik turu {tur}", '→', 'TAMAM' if not sorun else 'SORUN: ' + ' | '.join(sorun))
        print(ad, f'{len(sec)} konu denetlendi, sorunlu: {kotu}')
        ctx.close()
    b.close()
print('hatalar:', errs[:6])
