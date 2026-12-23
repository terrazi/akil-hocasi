# Yılan oyunundan yüksek çözünürlüklü kareler: uzun kıvrımlı yılan ve yutma anı (görsel inceleme için).
from playwright.sync_api import sync_playwright
import tempfile
exec(open('/home/claude/ders/tools_yilan_dene.py').read().split('def bos_degil')[0].split("out = ")[0] if False else '')
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
def giris(pg):
    pg.goto('file:///home/claude/ders/dist/onizleme.html'); pg.wait_for_timeout(400)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(300)
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 860}, device_scale_factor=2)
    ctx.add_init_script(MOCK); pg = ctx.pages[0]; errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    giris(pg); pg.click('[data-oyna-dene="yi"]'); pg.wait_for_timeout(300); pg.click('[data-ms="basla"]'); pg.wait_for_timeout(500)
    # kıvrımlı uzun yılan
    pg.evaluate("""(()=>{const s=__ba.Yilan.st;const yol=[];
      for(let x=12;x>=4;x--)yol.push({x:x,y:6});
      for(let y=7;y<=9;y++)yol.push({x:4,y:y});
      for(let x=5;x<=11;x++)yol.push({x:x,y:9});
      for(let y=8;y>=7;y--)yol.push({x:11,y:y});
      s.yilan=yol.slice(0,26);s.onceki=null;s.yon=1;s.istek=1;
      s.sayi=[{x:14,y:6,d:8,kotu:false,r:{ad:'kırmızı',kz:'#FFD9DC',kk:'#C62828'}},{x:14,y:3,d:5,kotu:true,r:{ad:'mavi',kz:'#D8E7FF',kk:'#1565C0'}},{x:2,y:2,d:3,kotu:false,r:{ad:'sarı',kz:'#FFF6CC',kk:'#B28700'}},{x:8,y:2,d:7,kotu:true,r:{ad:'mor',kz:'#E8DEFF',kk:'#5E35B1'}},{x:15,y:11,d:2,kotu:false,r:{ad:'turuncu',kz:'#FFE6CC',kk:'#E65100'}},{x:1,y:11,d:9,kotu:true,r:{ad:'yeşil',kz:'#DCF2DC',kk:'#2E7D32'}},{x:7,y:12,d:4,kotu:false,r:{ad:'pembe',kz:'#FFE0F0',kk:'#C2185B'}},{x:15,y:2,d:6,kotu:true,r:{ad:'turkuaz',kz:'#D4F3F0',kk:'#00796B'}}];
      s.yon=0; s.istek=0; })()""")
    pg.wait_for_timeout(100)
    cv = pg.locator('#yi-tahta')
    cv.screenshot(path='/home/claude/ders/shots/yilan_uzun.png')
    # yutma anı kareleri
    pg.evaluate("""(()=>{const s=__ba.Yilan.st;const b=s.yilan[0];s.yilan=[{x:6,y:6},{x:5,y:6},{x:4,y:6},{x:3,y:6},{x:2,y:6}];s.onceki=null;s.yon=1;s.istek=1;s.sayi=[{x:8,y:6,d:7,kotu:false,r:{ad:'kırmızı',kz:'#FFD9DC',kk:'#C62828'}}];})()""")
    for i in range(7):
        pg.wait_for_timeout(190); cv.screenshot(path='/home/claude/ders/shots/yilan_kare%d.png' % i)
    print('hatalar', errs); ctx.close()
