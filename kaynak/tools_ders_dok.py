# Her konunun anlatım metnini ve soru örneklerini JSON'a döker (denetim için)
from playwright.sync_api import sync_playwright
import tempfile, json, sys
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
out = {}
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    ids = pg.evaluate("__ba.DERSLER.map(d=>d.id)")
    print('toplam kayıt', len(ids))
    for i in ids:
        r = pg.evaluate("""(id)=>{
          const d=__ba.DERSLER.filter(x=>x.id===id)[0];
          const o={id:d.id,sinif:d.sinif,ders:d.ders,birim:d.birim,ad:d.ad,cikti:d.cikti||'',bolumler:d.bolumler||[],turler:d.turler||[],nsahne:(d.sahneler||[]).length,ozet:d.ozet};
          let og=null; try{ og=__ba.ogretilen(d);}catch(e){og={b:{},hep:''}}
          o.hep=og.hep; o.perB=og.b;
          o.sorular=[];
          try{ __ba.dersAc(id);}catch(e){}
          (d.turler||[]).forEach(function(t){
            for(let k=0;k<14;k++){ try{ const q=__ba.soruUret(t, 1000+k*7919+t.length*31); if(q&&q.q) o.sorular.push({t:t,q:String(q.q),a:q.opts?String(q.opts[q.ans]):'',w:String(q.why||'')}); }catch(e){} }
          });
          return o; }""", i)
        out[i] = r
    ctx.close()
json.dump(out, open('/tmp/ders_dok.json', 'w'), ensure_ascii=False)
print('bitti')
