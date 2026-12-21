# Konuyla ilgisiz anlatılan bilgi (olgu) taraması: her konunun öğretilen olgularından konu adı/bölüm başlığı/özgün anlatımla hiç kök eşleşmesi olmayanlar.
from playwright.sync_api import sync_playwright
import tempfile, json, sys
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = ctx.pages[0]; pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(700)
    r = pg.evaluate("""() => { const out = [];
      __ba.DERSLER.filter(d => !d.sinav).forEach(k => { try { __ba.dersAc(k.id); } catch (e) { return; }
        const kk = __ba.DERSLER.filter(x => x.id === k.id)[0], env = __ba.bilgiEnvanter(kk), ref = __ba.bilgiReferans(kk);
        const olgu = env.olgular.map(o => o.w);
        const ilgili = new Set(__ba.bilgiIlgili(kk, olgu, ref));
        const dis = olgu.filter(w => !ilgili.has(w));
        out.push({ id: k.id, ad: kk.ad, sinif: kk.sinif, ders: kk.ders, n: olgu.length, dis: dis.slice(0, 6), disN: dis.length }); });
      return out; }""")
    json.dump(r, open('/tmp/alakasiz.json', 'w'), ensure_ascii=False)
    kot = [x for x in r if x['disN'] >= 1]
    print('konu', len(r), '| dışarıda olgu bulunan konu', len(kot), '| toplam dış olgu', sum(x['disN'] for x in r), '/', sum(x['n'] for x in r))
    ctx.close()
