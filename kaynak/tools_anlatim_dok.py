# Mevcut (özgün) konu anlatımlarını sınıf|ders dosyalarına döker: /tmp/anl_<sinif>_<ders>.txt  (yeni ek anlatım yazarken tutarlılık için)
from playwright.sync_api import sync_playwright
import tempfile, json, sys
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = ctx.pages[0]; pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(700)
    r = pg.evaluate("""() => __ba.DERSLER.filter(k => !k.sinav).map(k => { let hep = ''; try { hep = __ba.ogretilen(k).hep || ''; } catch (e) {} return { id: k.id, ad: k.ad, sinif: k.sinif, ders: k.ders, bol: (k.bolumler || []).join(' / '), hep: hep, cikti: k.cikti || '' }; })""")
    g = {}
    for x in r: g.setdefault((x['sinif'], x['ders']), []).append(x)
    for (s, d), l in g.items():
        with open('/tmp/anl_%s_%s.txt' % (s, d), 'w', encoding='utf8') as f:
            for x in l: f.write('## %s | %s | %s\n%s\n' % (x['id'], x['ad'], x['bol'], x['hep']))
    print({k: len(v) for k, v in g.items()}); ctx.close()
