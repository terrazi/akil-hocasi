# "Anlatılandan sor" süzgeci: konu testindeki cevaplar anlatımda geçiyor mu?
from playwright.sync_api import sync_playwright
import tempfile, re, sys
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
onek = sys.argv[1] if len(sys.argv) > 1 else ''
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    ids = pg.evaluate(f"__ba.DERSLER.filter(d=>d.id.startsWith('{onek}')&&d.sahneler&&d.sahneler.length).map(d=>d.id)")
    print('konu sayısı:', len(ids))
    toplam = 0; gecen = 0; kotu = []
    for i in ids:
        r = pg.evaluate("""(id)=>{
          const d=__ba.DERSLER.filter(x=>x.id===id)[0];
          const og=__ba.ogretilen(d).hep;
          window.D_ESKI=null;
          __ba.dersAc(id);
          const qs=__ba.testUret(Math.floor(Math.random()*1e9)+1, 8, d.turler);
          const uy=qs.filter(q=>__ba.ogretildiMi(q,og)).length;
          return [qs.length, uy, qs.filter(q=>!__ba.ogretildiMi(q,og)).map(q=>q.opts[q.ans]).slice(0,2)];
        }""", i)
        toplam += r[0]; gecen += r[1]
        if r[1] < r[0]: kotu.append((i, r[2]))
    print(f'soru: {toplam} | anlatılanla bağlantılı: {gecen} (%{100*gecen/max(toplam,1):.0f})')
    print('bağlantısız örnekler:', kotu[:6])
    ctx.close()
