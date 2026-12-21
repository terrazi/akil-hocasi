# Bütün konularda çerçeve denetimi: açılış hatası, anlatım uzunluğu, testin kapsama oranı
from playwright.sync_api import sync_playwright
import tempfile, json, statistics, collections
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script(MOCK); pg = ctx.pages[0]; errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    ids = pg.evaluate("__ba.DERSLER.map(d=>d.id)")
    sonuc = {}
    for i in ids:
        r = pg.evaluate("""(id)=>{
          try{
          __ba.dersAc(id);
          const d=__ba.DERSLER.filter(x=>x.id===id)[0];
          const env=__ba.bilgiEnvanter(d);
          const og=__ba.ogretilen(d);
          let kot=0, top=0;
          for(let s=1;s<=6;s++){ const qs=__ba.testUret(s*977,8,d.turler); top+=qs.length; kot+=qs.filter(q=>!__ba.bilgiTamam(q,d)).length; }
          // bölüm soruları
          let bk=0; for(let b=0;b<d.bolumler.length;b++){ for(let t=0;t<3;t++){ const q=d.soru(b); top++; if(!__ba.bilgiTamam(q,d)) bk++; } }
          return {sinif:d.sinif,ders:d.ders,ad:d.ad,bolum:d.bolumler.length,sahne:d.sahneler.length,kelime:og.hep.split(/\\s+/).length,olgu:env.olgular.length,
            beceri:Object.keys(env.tur).filter(t=>env.tur[t].beceri).length, bilgiTur:Object.keys(env.tur).filter(t=>!env.tur[t].beceri).length, top:top, kot:kot+bk, cerceve:!!d.__hazir};
          }catch(e){ return {hata:String(e&&e.stack||e).slice(0,300)}; } }""", i)
        sonuc[i] = r
    ctx.close()
json.dump(sonuc, open('/tmp/cerceve_tum.json', 'w'), ensure_ascii=False)
hata = {k: v['hata'] for k, v in sonuc.items() if 'hata' in v}
print('açılış hatası:', len(hata), list(hata.items())[:3]); print('sayfa hataları:', errs[:5])
g = collections.defaultdict(list)
for k, v in sonuc.items():
    if 'hata' not in v: g[(v['sinif'], v['ders'])].append(v)
print('sınıf|ders | konu | çerçeveli | medyan kelime | min | medyan olgu | kötü soru')
for key, l in sorted(g.items()):
    w = [x['kelime'] for x in l]
    print(key, len(l), sum(1 for x in l if x['cerceve']), int(statistics.median(w)), min(w), int(statistics.median([x['olgu'] for x in l])), sum(x['kot'] for x in l), '/', sum(x['top'] for x in l))
