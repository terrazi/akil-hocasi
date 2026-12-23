# Tüm derslerin sahne adımlarını (konuşulan metin say, ekrandaki altyazı alt) /tmp/adimlar.json dosyasına döker (senkron taraması için)
from playwright.sync_api import sync_playwright
import tempfile, json
JS = """(id)=>{ __ba.dersAc(id); const D=__ba.D(), out=[];
  for (let k=0;k<D.sahneler.length;k++){ try{ __ba.Oy.sahne(k,true); }catch(e){ continue; }
    (__ba.Oy.S.adimlar||[]).forEach(function(a,j){ out.push([k,j,String(a.say||''),String(a.alt||''),a.ara?1:0]); }); }
  return out; }"""
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script("window.__perdeYok = true;")
    pg = ctx.pages[0]; pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(700)
    ids = pg.evaluate("__ba.DERSLER.filter(d=>d.sahneler&&d.sahneler.length).map(d=>d.id)")
    out = {}
    for n, i in enumerate(ids):
        try: out[i] = pg.evaluate(JS, i)
        except Exception as e: out[i] = []
    ctx.close()
json.dump(out, open('/tmp/adimlar.json', 'w'), ensure_ascii=False)
print('konu', len(out), 'adım', sum(len(v) for v in out.values()))
