"""Tüm derslerin anlatım (say), soru ve Dene metinlerini JSON'a döker: tools_genel_tarama.py bunu tarar."""
from playwright.sync_api import sync_playwright
import json, tempfile, sys
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width':1280,'height':900})
    ctx.add_init_script(MOCK); ctx.add_init_script('window.__NSORU = ' + (sys.argv[1] if len(sys.argv) > 1 else '10') + ';'); pg = ctx.pages[0]
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    ids = pg.evaluate("__ba.DERSLER.map(d=>d.id)")
    out=[]
    for n in range(0, len(ids), 40):
        part = pg.evaluate("""(ids) => {
          const res = [];
          for (const id of ids) {
            const d = __ba.DERSLER.find(x => x.id === id);
            const o = { id: d.id, ders: d.ders, sinif: d.sinif, ad: d.ad, say: [], soru: [], dene: [] };
            try { __ba.dersAc(d.id); } catch (e) { o.hata = String(e).slice(0,100); }
            try { for (let i = 0; i < d.sahneler.length; i++) { __ba.Oy.sahne(i); (__ba.Oy.S.adimlar || []).forEach(a => o.say.push(a.say)); } } catch (e) { o.hata2 = String(e).slice(0,100); }
            try { const bs = [...new Set(d.sahneler.map(s => s.b))]; for (const b of bs) for (let k = 0; k < (window.__NSORU || 10); k++) { const q = d.soru(b); o.soru.push({ q: q.q, ses: q.ses, why: q.why, opts: q.opts, ans: q.ans, tur: q.tur, gk: q.gk }); } } catch (e) { o.hata3 = String(e).slice(0,100); }
            try { if (d.dene && d.dene.basla) for (let k = 0; k < 4; k++) { d.dene.basla(); o.dene.push(JSON.parse(JSON.stringify(d.dene.g))); } } catch (e) { o.hata4 = String(e).slice(0,100); }
            res.push(o);
          }
          return res; }""", ids[n:n+40])
        out += part
        print(n, len(out), file=sys.stderr)
    json.dump(out, open(sys.argv[2] if len(sys.argv) > 2 else '/tmp/tum_dump.json','w'), ensure_ascii=False)
    print(len(out), errs[:3], [(x['id'], x.get('hata') or x.get('hata2') or x.get('hata3') or x.get('hata4')) for x in out if x.get('hata') or x.get('hata2') or x.get('hata3') or x.get('hata4')][:8])
    ctx.close()
