# Çerçeve denetimi: bir konuyu aç, bölüm/sahne sayısı, anlatım uzunluğu, testin anlatılan bilgiden gelip gelmediği
from playwright.sync_api import sync_playwright
import tempfile, sys, json
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
ids = sys.argv[1:] or ['f3-2-1', 's4-2-1', 't4-3-1', 'm3-1-1', 'i3-1-1']
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script(MOCK); pg = ctx.pages[0]; errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for i in ids:
        r = pg.evaluate("""(id)=>{
          __ba.dersAc(id);
          const d=__ba.DERSLER.filter(x=>x.id===id)[0];
          const env=__ba.bilgiEnvanter(d);
          const og=__ba.ogretilen(d);
          const qs=__ba.testUret(12345,8,d.turler);
          const kot=qs.filter(q=>!__ba.bilgiTamam(q,d)).length;
          return {ad:d.ad, bolumler:d.bolumler, sahne:d.sahneler.length, kelime:og.hep.split(/\\s+/).length,
            olgu:env.olgular.length, beceri:Object.keys(env.tur).filter(t=>env.tur[t].beceri).length, bilgiTur:Object.keys(env.tur).filter(t=>!env.tur[t].beceri).length,
            test:qs.length, kotu:kot}; }""", i)
        print(i, json.dumps(r, ensure_ascii=False)[:700])
    print('hatalar:', errs[:5])
    ctx.close()
