# Aynısını Bul, Resimli Sudoku ve Blok Patlatma denetimi (tablet + telefon): hak kazanma, oyun köşesi, oyun akışları, kazanma/kaybetme, yönetici ayarları; ekran görüntüleri
from playwright.sync_api import sync_playwright
import tempfile, json, sys
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
def akis(p, ad, w, h, sc):
    d = tempfile.mkdtemp()
    ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad == 'p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(400)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(300)
    pg.evaluate("window.__hiz = 1")                                                  # oyunlar gerçek hızında denenir
    tasma = lambda: pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    hak = lambda: pg.evaluate("JSON.stringify(__ba.Odul.durum().hak)")
    def hakVer(): pg.evaluate("(function(){ const k = __ba.Kayit.al(); k.oyun = k.oyun || {}; k.oyun.hak = { pen: 1, es: 4, su: 6, bl: 6 }; k.oyun.ist = k.oyun.ist || {}; __ba.Kayit.yaz(k); __ba.anaCiz(); __ba.goster('ana'); })()")
    pg.locator('#a-oyun').scroll_into_view_if_needed(); pg.screenshot(path=out + f'ok_kilitli_{ad}.png')
    hakVer(); pg.wait_for_timeout(150); pg.locator('#a-oyun').scroll_into_view_if_needed(); pg.screenshot(path=out + f'ok_kose_{ad}.png'); print(ad, 'oyun köşesi taşma', tasma())
    # ================= EŞİNİ BUL =================
    pg.click('[data-oyna="es"]'); pg.wait_for_timeout(300); print(ad, 'Aynısını Bul giriş:', pg.inner_text('#ms-pano').replace('\n', ' | ')[:230]); pg.screenshot(path=out + f'es_giris_{ad}.png')
    pg.click('[data-ms="basla"]'); pg.wait_for_timeout(300)
    print(ad, ' başladı: kart', pg.evaluate("__ba.EsBul.st.kart.length"), '| sütun', pg.evaluate("__ba.EsBul.sutun"), '| kart boyu', pg.evaluate("getComputedStyle(document.querySelector('#es-izgara')).getPropertyValue('--k')"), '| hak', hak(), '| skor:', pg.inner_text('#ms-skor').replace('\n', ' '), '| taşma', tasma(),
          '| her resim iki kez:', pg.evaluate("(function(){ const s = {}; __ba.EsBul.st.kart.forEach(x => s[x] = (s[x] || 0) + 1); return Object.keys(s).length + ' resim, hepsi 2: ' + Object.values(s).every(v => v === 2); })()"))
    pg.screenshot(path=out + f'es_kapali_{ad}.png')
    kart = pg.evaluate("__ba.EsBul.st.kart"); ilk = 0; fark = next(i for i in range(1, len(kart)) if kart[i] != kart[0])
    pg.click(f'[data-k="{ilk}"]'); pg.click(f'[data-k="{fark}"]'); pg.wait_for_timeout(420); pg.screenshot(path=out + f'es_iki_{ad}.png')
    print(ad, ' eş olmayan iki kart: açık', pg.evaluate("document.querySelectorAll('.es-kart.acik').length"), '| kilitliyken üçüncü karta dokunma:', end=' ')
    ucuncu = next(i for i in range(len(kart)) if i not in (ilk, fark)); pg.click(f'[data-k="{ucuncu}"]'); print('açık', pg.evaluate("document.querySelectorAll('.es-kart.acik').length"), '| tık', pg.evaluate("__ba.EsBul.st.tik"))
    pg.wait_for_timeout(900); print(ad, ' geri kapandı: açık', pg.evaluate("document.querySelectorAll('.es-kart.acik').length"))
    ciftler = {}
    for i, r in enumerate(kart): ciftler.setdefault(r, []).append(i)
    for n, (r, (a, b)) in enumerate(ciftler.items()):
        pg.click(f'[data-k="{a}"]'); pg.click(f'[data-k="{b}"]'); pg.wait_for_timeout(120)
        if n == 5: pg.screenshot(path=out + f'es_orta_{ad}.png')
    pg.wait_for_timeout(1700); print(ad, ' sonuç:', pg.evaluate("__ba.EsBul.st.sonuc"), '| tık', pg.evaluate("__ba.EsBul.st.tik"), '|', pg.inner_text('#ms-pano').replace('\n', ' | ')[:220], '| hak', hak(), '| ist', pg.evaluate("JSON.stringify(__ba.Odul.durum().ist.es)"))
    pg.screenshot(path=out + f'es_kazandi_{ad}.png')
    # tıklama hakkı biterek kaybetme
    pg.click('[data-ms="giris"]'); pg.wait_for_timeout(150); pg.click('[data-ms="basla"]'); pg.wait_for_timeout(200); pg.evaluate("__ba.EsBul.st.sinir = 4; __ba.EsBul.skor()")
    kart = pg.evaluate("__ba.EsBul.st.kart"); l = [0, next(i for i in range(1, len(kart)) if kart[i] != kart[0])]; l += [next(i for i in range(len(kart)) if i not in l)]; l += [next(i for i in range(len(kart)) if i not in l and kart[i] != kart[l[2]])]
    pg.click(f'[data-k="{l[0]}"]'); pg.click(f'[data-k="{l[1]}"]'); pg.wait_for_timeout(1150); pg.click(f'[data-k="{l[2]}"]'); pg.click(f'[data-k="{l[3]}"]'); pg.wait_for_timeout(1300)
    print(ad, ' tıklama hakkı bitti →', pg.evaluate("__ba.EsBul.st.sonuc"), '| açık kart', pg.evaluate("document.querySelectorAll('.es-kart.acik').length")); pg.wait_for_timeout(2300); print(ad, '  pano:', pg.inner_text('#ms-pano').replace('\n', ' | ')[:200])
    pg.screenshot(path=out + f'es_kaybetti_{ad}.png')
    # süre dolarak kaybetme
    pg.click('[data-ms="giris"]'); pg.wait_for_timeout(150); pg.click('[data-ms="basla"]'); pg.wait_for_timeout(200); pg.evaluate("__ba.EsBul.st.bas -= 229000"); pg.wait_for_timeout(600); print(ad, ' son 11 saniye skor:', pg.inner_text('#ms-skor').replace('\n', ' '), '| kırmızı:', pg.evaluate("document.querySelector('#es-sure').className"))
    pg.evaluate("__ba.EsBul.st.bas -= 12000"); pg.wait_for_timeout(600); print(ad, ' süre doldu →', pg.evaluate("__ba.EsBul.st.sonuc"), '| hak', hak()); pg.wait_for_timeout(2400)
    pg.click('[data-ms="cik"]'); pg.wait_for_timeout(200); print(ad, ' çıkış →', pg.evaluate("__ba.st.gorunum"))
    # ================= RESİMLİ SUDOKU =================
    pg.click('[data-oyna="su"]'); pg.wait_for_timeout(300); sev = pg.evaluate("Array.from(document.querySelectorAll('[data-ms=seviye]')).map(b => +b.dataset.n)"); print(ad, 'Sudoku giriş: seviyeler', sev, '|', pg.inner_text('#ms-pano').replace('\n', ' | ')[:200]); pg.screenshot(path=out + f'su_giris_{ad}.png')
    for n in sev:
        pg.click(f'[data-ms="seviye"][data-n="{n}"]'); pg.wait_for_timeout(250)
        s = pg.evaluate("(function(){ const s = __ba.Sudoku.st; return { t: s.t, coz: s.coz, br: s.br, bc: s.bc, resim: s.resim }; })()"); t, coz = s['t'], s['coz']; bos = [i for i in range(n * n) if t[i] < 0]
        kutu = lambda i: (i // n) // s['br'] * s['br'] + (i % n) // s['bc']
        print(ad, f' {n}x{n}: boş {len(bos)} | tahta', pg.evaluate("getComputedStyle(document.querySelector('#su-kap')).getPropertyValue('--s')"), '| düzen', pg.evaluate("document.querySelector('#su-kap').className"), '| hücre', round(pg.evaluate("document.querySelector('.su-h').getBoundingClientRect().width"), 1), '| palet', pg.evaluate("document.querySelectorAll('.su-p').length"), '| taşma', tasma(), '| dikey taşma', pg.evaluate("document.querySelector('#v-masa').scrollHeight - window.innerHeight"))
        pg.screenshot(path=out + f'su_{n}_bas_{ad}.png')
        # kutu seçmeden resme dokunma
        pg.click('.su-p:not([disabled]) >> nth=0'); print(ad, '  kutu seçmeden:', pg.inner_text('#ms-alt'), '| tamamı yerinde olan resim düğmesi kapalı:', pg.evaluate("document.querySelectorAll('.su-p[disabled]').length"))
        # kural çakışması: boş kutunun satırında bulunan bir resim
        i = bos[0]; v = next((t[j] for j in range(n * n) if t[j] >= 0 and (j // n == i // n) and t.count(t[j]) < n), None)
        if v is not None:
            pg.click(f'[data-h="{i}"]'); pg.click(f'[data-p="{v}"]'); pg.wait_for_timeout(120); print(ad, '  satırda olan resim:', pg.inner_text('#ms-alt'), '| yanlış', pg.evaluate("__ba.Sudoku.st.hata"), '| kırmızı kutu', pg.evaluate("document.querySelectorAll('.su-h.cakisma').length"), '| kutu boş kaldı:', pg.evaluate(f"__ba.Sudoku.st.t[{i}] < 0")); pg.screenshot(path=out + f'su_{n}_cakisma_{ad}.png')
        pg.evaluate("__ba.Sudoku.st.sec = -1; __ba.Sudoku.guncelle()")
        # çakışmayan ama yanlış resim
        yan = None
        for i in bos:
            gor = {t[j] for j in range(n * n) if t[j] >= 0 and (j // n == i // n or j % n == i % n or kutu(j) == kutu(i))}
            yan = next((v for v in range(n) if v not in gor and v != coz[i]), None)
            if yan is not None: break
        if yan is not None: pg.click(f'[data-h="{i}"]'); pg.click(f'[data-p="{yan}"]'); pg.wait_for_timeout(100); print(ad, '  çakışmayan yanlış:', pg.inner_text('#ms-alt'), '| yanlış', pg.evaluate("__ba.Sudoku.st.hata")); pg.evaluate("__ba.Sudoku.st.sec = -1; __ba.Sudoku.guncelle()")
        # ipucu
        pg.click('#su-ipucu'); pg.wait_for_timeout(120); print(ad, '  ipucu:', pg.inner_text('#ms-alt'), '| kalan ipucu', pg.inner_text('#su-ipucu'), '| boş', pg.evaluate("__ba.Sudoku.bosSay()"))
        # dolu kutuya dokunma: aynı resimler işaretlenir
        dolu = next(j for j in range(n * n) if t[j] >= 0); pg.click(f'[data-h="{dolu}"]'); pg.wait_for_timeout(80); print(ad, '  dolu kutu seçildi: aynı resim işaretli', pg.evaluate("document.querySelectorAll('.su-h.ayni').length"), '(beklenen', sum(1 for j in range(n * n) if t[j] == t[dolu]) - 1 + (1 if False else 0), 'ya da ipucuyla +1)'); pg.click(f'[data-h="{dolu}"]')
        t = pg.evaluate("__ba.Sudoku.st.t"); bos = [i for i in range(n * n) if t[i] < 0]
        for k, i in enumerate(bos):
            pg.click(f'[data-h="{i}"]')
            if k == len(bos) // 2: pg.wait_for_timeout(80); pg.screenshot(path=out + f'su_{n}_orta_{ad}.png')
            pg.click(f'[data-p="{coz[i]}"]')
        pg.wait_for_timeout(1700); gecerli = pg.evaluate("(function(){ const s = __ba.Sudoku.st, n = s.n; for (let i = 0; i < n * n; i++) if (s.t[i] !== s.coz[i]) return false; return true; })()")
        print(ad, f'  bitti: {pg.evaluate("__ba.Sudoku.st.bitti")} çözümle aynı: {gecerli} |', pg.inner_text('#ms-pano').replace('\n', ' | ')[:210], '| hak', hak()); pg.screenshot(path=out + f'su_{n}_bitti_{ad}.png')
        pg.click('[data-ms="giris"]'); pg.wait_for_timeout(200)
    pg.click('[data-ms="cik"]'); pg.wait_for_timeout(200)
    # ================= BLOK PATLATMA =================
    GRUP = """(function(){ const s = __ba.BlokOyun.st, n = s.n, gor = {}, out = []; for (let c = 0; c < n; c++) for (let r = 0; r < n; r++) { if (gor[c * n + r]) continue; const t = s.g[c][r].t, y = [[c, r]], g = []; gor[c * n + r] = 1; while (y.length) { const p = y.pop(); g.push(p); [[1,0],[-1,0],[0,1],[0,-1]].forEach(d => { const x = p[0] + d[0], z = p[1] + d[1]; if (x >= 0 && z >= 0 && x < n && z < n && !gor[x * n + z] && s.g[x][z].t === t) { gor[x * n + z] = 1; y.push([x, z]); } }); } out.push(g); } return out; })()"""
    def blok(etiket, hedef=None, hamle=None, resim=True):
        pg.click('[data-ms="basla"]'); pg.wait_for_timeout(300)
        if hedef: pg.evaluate(f"__ba.BlokOyun.st.hedef = {hedef}; __ba.BlokOyun.skor()")
        if hamle: pg.evaluate(f"__ba.BlokOyun.st.hamle = {hamle}; __ba.BlokOyun.skor()")
        s = pg.evaluate("(function(){ const s = __ba.BlokOyun.st; return { n: s.n, enaz: s.enaz, bolum: s.bolum, tur: s.tur, hedef: s.hedef, hamle: s.hamle, blok: document.querySelectorAll('.bl-t').length, kutu: document.querySelector('#bl-tahta').getBoundingClientRect().width }; })()")
        print(ad, f' {etiket}: ', s, '| taşma', tasma(), '| dikey taşma', pg.evaluate("document.querySelector('#v-masa').scrollHeight - window.innerHeight"), '| hak', hak())
        if resim: pg.screenshot(path=out + f'bl_{etiket}_bas_{ad}.png')
        gr = pg.evaluate(GRUP); tek = next((g for g in gr if len(g) < s['enaz']), None)
        if tek:
            pg.evaluate(f"__ba.BlokOyun.st.g[{tek[0][0]}][{tek[0][1]}].el.click()"); pg.wait_for_timeout(60); print(ad, '  küçük grup:', pg.inner_text('#ms-alt'), '| hamle', pg.evaluate("__ba.BlokOyun.st.hamle"), '| puan', pg.evaluate("__ba.BlokOyun.st.puan"))
        adim = 0
        while not pg.evaluate("__ba.BlokOyun.st.bitti") and adim < 60:
            gr = [g for g in pg.evaluate(GRUP) if len(g) >= s['enaz']]; g = max(gr, key=len); once = pg.evaluate("__ba.BlokOyun.st.puan")
            pg.evaluate(f"__ba.BlokOyun.st.g[{g[0][0]}][{g[0][1]}].el.click()")
            if adim == 1 and resim: pg.wait_for_timeout(110); pg.screenshot(path=out + f'bl_{etiket}_pat_{ad}.png')
            pg.wait_for_function("__ba.BlokOyun.st.bitti || !__ba.BlokOyun.st.kilit", timeout=5000); sonra = pg.evaluate("__ba.BlokOyun.st.puan")
            if sonra - once != 5 * len(g) * len(g): print(ad, '  PUAN HATASI', len(g), once, sonra)
            dolu = pg.evaluate("(function(){ const s = __ba.BlokOyun.st; return s.g.every(c => c.length === s.n) && document.querySelectorAll('.bl-t').length === s.n * s.n; })()")
            if not dolu: print(ad, '  TAHTA EKSİK')
            adim += 1
            if adim == 4 and resim: pg.screenshot(path=out + f'bl_{etiket}_orta_{ad}.png')
        pg.wait_for_timeout(1500); print(ad, f'  {adim} hamle →', pg.evaluate("__ba.BlokOyun.st.sonuc"), '| puan', pg.evaluate("__ba.BlokOyun.st.puan"), '|', pg.inner_text('#ms-pano').replace('\n', ' | ')[:230], '| ist', pg.evaluate("JSON.stringify(__ba.Odul.durum().ist.bl)"))
        if resim: pg.screenshot(path=out + f'bl_{etiket}_son_{ad}.png')
    pg.click('[data-oyna="bl"]'); pg.wait_for_timeout(300); print(ad, 'Blok Patlatma giriş:', pg.inner_text('#ms-pano').replace('\n', ' | ')[:260]); pg.screenshot(path=out + f'bl_giris_{ad}.png')
    blok('b1'); pg.click('[data-ms="giris"]'); pg.wait_for_timeout(200); print(ad, ' sonraki giriş:', pg.inner_text('#ms-pano').replace('\n', ' | ')[:120])
    blok('kaybet', hedef=99999, hamle=2, resim=False); pg.click('[data-ms="giris"]'); pg.wait_for_timeout(200)
    # karıştırma: tahtada hiç grup kalmayacak biçimde resimleri değiştir, sonra bir hamle yap
    pg.evaluate("__ba.Ayar.oyunYaz('bl.boyut', 10); __ba.Ayar.oyunYaz('bl.enaz', 3)"); pg.click('[data-ms="cik"]'); pg.wait_for_timeout(150); pg.click('[data-oyna="bl"]'); pg.wait_for_timeout(250)
    pg.evaluate("(function(){ const k = __ba.Kayit.al(); k.oyun.ist.bl.bolum = 13; __ba.Kayit.yaz(k); __ba.BlokOyun.giris(); })()"); pg.wait_for_timeout(100); print(ad, ' 10x10, en az 3, son bölüm giriş:', pg.inner_text('#ms-pano').replace('\n', ' | ')[:230])
    blok('b14', hedef=600); pg.click('[data-ms="cik"]'); pg.wait_for_timeout(200)
    pg.evaluate("__ba.Ayar.oyunYaz('bl.boyut', 8); __ba.Ayar.oyunYaz('bl.enaz', 2)")
    print(ad, 'oyunlardan sonra hak', hak(), '| görünüm', pg.evaluate("__ba.st.gorunum"), '| geri tuşu masada:', end=' '); pg.click('[data-oyna="bl"]'); pg.wait_for_timeout(200); print(pg.evaluate("window.baGeri()"), pg.evaluate("__ba.st.gorunum"))
    # ================= YÖNETİCİ =================
    pg.click('#a-cikis'); pg.wait_for_timeout(200); pg.fill('#g-kart [name=un]', 'Admin'); pg.fill('#g-kart [name=pw]', 'Yonetici1'); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(200)
    pg.click('[data-sekme="ayarlar"]'); pg.wait_for_timeout(100); print(ad, 'ayarlar taşma', tasma())
    pg.locator('.oyun-ayar >> nth=1').scroll_into_view_if_needed(); pg.screenshot(path=out + f'ok_ayar1_{ad}.png'); pg.locator('.oyun-ayar >> nth=3').scroll_into_view_if_needed(); pg.screenshot(path=out + f'ok_ayar2_{ad}.png')
    pg.click('[data-oyun-ayar="es.kart"][data-v="16"]'); pg.click('[data-oyun-ayar="es.sure"][data-v="0"]'); pg.click('[data-oyun-ayar="su.yuzde"][data-v="70"]')
    for a in ['s4', 's6', 's9', 's16']: pg.click(f'[data-oyun-ayar="su.{a}"][data-b="0"]')
    a = pg.evaluate("__ba.Ayar.oyun()"); print(ad, ' ayar: es', a['es'], '| su', a['su'], '(en az bir seviye açık kalmalı)')
    for k in ['es', 'su', 'bl']:
        pg.click(f'[data-oyun-dene="{k}"]'); pg.wait_for_timeout(300); print(ad, f' deneme {k}:', pg.evaluate("__ba.st.gorunum"), '|', pg.inner_text('#ms-skor').replace('\n', ' '), '|', pg.inner_text('#ms-pano').replace('\n', ' | ')[:110])
        if k == 'es': pg.click('[data-ms="basla"]'); pg.wait_for_timeout(250); print(ad, '  16 kart, süresiz:', pg.inner_text('#ms-skor').replace('\n', ' '), '| sütun', pg.evaluate("__ba.EsBul.sutun")); pg.screenshot(path=out + f'es_16_{ad}.png')
        pg.evaluate("__ba.Masa.pano('')"); pg.click('#ms-geri'); pg.wait_for_timeout(200); print(ad, '  dönüş:', pg.evaluate("__ba.st.gorunum"))
    ctx.close()
with sync_playwright() as p:
    for ad, w, h, sc in ([('t', 1280, 800, 1)] if len(sys.argv) < 2 else [('t', 1280, 800, 1), ('p', 390, 780, 2)] if sys.argv[1] == 'tp' else [('p', 390, 780, 2)]): akis(p, ad, w, h, sc)
print('hatalar:', errs)
