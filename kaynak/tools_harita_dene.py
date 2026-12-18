# Türkiye haritası oyunları denetimi: beş bölüm, harita çizimi, doğru/yanlış cevap, ipucu, keşif modu, zum.
from playwright.sync_api import sync_playwright
import tempfile
out = '/home/claude/ders/shots/'; errs = []
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]

def nokta(pg, tur, kimlik):
    """SVG koordinatını ekran koordinatına çevir (harita ögesine gerçek dokunuş)"""
    return pg.evaluate("""([tur,k])=>{
      const s=document.querySelector('#hr-svg'); let x=0,y=0;
      if(tur==='il'){const c=__ba.HrVeri.bul(k); x=c.x; y=c.y;}
      else if(tur==='nehir'){const yol=document.querySelector('[data-nehir="'+k+'"] .hr-n-ust'); const pt=yol.getPointAtLength(yol.getTotalLength()*0.45); x=pt.x; y=pt.y;}
      else {const l=tur==='dag'?__ba.HR_DAG:tur==='ova'?__ba.HR_OVA:__ba.HR_GOL; const p=__ba.HrVeri.nokta(l[k]); x=p[0]; y=p[1];}
      const p=s.createSVGPoint(); p.x=x; p.y=y; const q=p.matrixTransform(s.getScreenCTM());
      const el=document.elementFromPoint(q.x,q.y);
      return {x:q.x, y:q.y, isabet: !!(el&&el.closest('[data-'+tur+']'))};
    }""", [tur, str(kimlik)])

def tikla(pg, tur, kimlik):
    n = nokta(pg, tur, kimlik)
    if n['isabet']: pg.mouse.click(n['x'], n['y'])
    else: pg.eval_on_selector(f'[data-{tur}="{kimlik}"]', 'e=>e.dispatchEvent(new MouseEvent("click",{bubbles:true}))')
    return n['isabet']

def akis(p, ad, w, h, sc):
    d = tempfile.mkdtemp()
    ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': w, 'height': h}, device_scale_factor=sc, has_touch=(ad == 'p'))
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.on('console', lambda m: errs.append(ad + ' ' + m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(ad + ' ' + str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for k, v in {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); pg.click('[data-g="yeni"]')
    for k, v in {'isim': 'Elif', 'soyad': 'Yılmaz', 'un': 'elif', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}.items(): pg.fill(f'#g-kart [name={k}]', v)
    pg.check('#g-kart input[name=sinif][value="3"]', force=True); pg.select_option('#g-kart select[name=gs]', index=1); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(400)
    tasma = lambda: pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    pg.locator('#a-harita').scroll_into_view_if_needed(); pg.wait_for_timeout(200)
    print(ad, 'harita kartı:', pg.inner_text('#a-harita').replace('\n', ' | ')[:200], '| taşma', tasma())
    pg.screenshot(path=out + f'hr_kose_{ad}.png')
    pg.click('[data-harita="il"]'); pg.wait_for_timeout(700)
    gor = pg.evaluate("[...document.querySelectorAll('.view')].filter(v=>!v.hidden).map(v=>v.id).join()")
    nil = pg.locator('#hr-il path').count(); vb = pg.get_attribute('#hr-svg', 'viewBox')
    print(ad, 'il oyunu | görünüm:', gor, '| il sayısı:', nil, '| viewBox:', vb, '| soru:', pg.inner_text('.hr-soru-ic b'))
    if gor != 'v-harita': errs.append(ad + ' harita açılmadı')
    if nil != 81: errs.append(f'{ad} il sayısı {nil}')
    # doğru cevap
    hedef = pg.evaluate("__ba.Harita.hedef")
    isabet = tikla(pg, 'il', hedef); pg.wait_for_timeout(500)
    print(ad, '  doğru cevap:', hedef, '| merkeze dokunuş isabetli:', isabet, '| doğru sayısı:', pg.evaluate("__ba.Harita.dogru"), '| etiket:', pg.locator('.hr-etk').count())
    if pg.evaluate("__ba.Harita.dogru") != 1: errs.append(ad + ' doğru cevap sayılmadı')
    pg.wait_for_timeout(1300)
    # yanlış cevap + ipucu
    hedef2 = pg.evaluate("__ba.Harita.hedef")
    yanlis = pg.evaluate(f"__ba.HrVeri.il().map(c=>c.id).filter(x=>x!=='{hedef2}')[0]")
    tikla(pg, 'il', yanlis); pg.wait_for_timeout(400)
    print(ad, '  yanlış cevap:', yanlis, '| not:', (pg.inner_text('.hr-not') if pg.locator('.hr-not').count() else '-')[:60])
    pg.click('[data-hr-is="ipucu"]'); pg.wait_for_timeout(300)
    print(ad, '  ipucu:', (pg.inner_text('.hr-not') if pg.locator('.hr-not').count() else '-')[:70])
    pg.screenshot(path=out + f'hr_il_{ad}.png')
    isabetli = pg.evaluate("""()=>{const s=document.querySelector('#hr-svg');let ok=0,kotu=[];
      __ba.HrVeri.il().forEach(c=>{const p=s.createSVGPoint();p.x=c.x;p.y=c.y;const q=p.matrixTransform(s.getScreenCTM());
      const el=document.elementFromPoint(q.x,q.y); if(el&&el.getAttribute&&el.getAttribute('data-il')===c.id) ok++; else kotu.push(c.ad);});
      return {ok:ok, kotu:kotu};}""")
    print(ad, '  il merkezine dokunuş:', isabetli['ok'], '/ 81 | ıskalayan:', ', '.join(isabetli['kotu'][:8]))
    kara = pg.evaluate("""()=>{const s=document.querySelector('#hr-svg');const kat=document.querySelector('#hr-isaret');
      const gl=document.querySelector('#hr-gol'); const eski=kat.style.pointerEvents, eg=gl.style.pointerEvents;
      kat.style.pointerEvents='none'; gl.style.pointerEvents='none'; const disarda=[];
      const bak=(ad,p)=>{const q=s.createSVGPoint();q.x=p[0];q.y=p[1];const r=q.matrixTransform(s.getScreenCTM());
        const el=document.elementFromPoint(r.x,r.y); if(!(el&&el.getAttribute&&el.getAttribute('data-il'))) disarda.push(ad);};
      __ba.HR_DAG.forEach(o=>bak('⛰ '+o.ad,__ba.HrVeri.nokta(o)));
      __ba.HR_OVA.forEach(o=>bak('🌾 '+o.ad,__ba.HrVeri.nokta(o)));
      __ba.HR_GOL.forEach(o=>bak('💧 '+o.ad,__ba.HrVeri.nokta(o)));
      kat.style.pointerEvents=eski; gl.style.pointerEvents=eg; return disarda;}""")
    print(ad, '  kara dışında kalan işaret:', len(kara), '|', ', '.join(kara[:10]))
    # zum
    pg.click('[data-hr-is="yakin"]'); pg.wait_for_timeout(200)
    print(ad, '  zum:', pg.evaluate("__ba.Harita.zum"), '| viewBox:', pg.get_attribute('#hr-svg', 'viewBox'))
    pg.click('[data-hr-is="sigdir"]'); pg.wait_for_timeout(200)
    for mod, sec in [('nehir', '[data-nehir]'), ('dag', '[data-dag]'), ('ova', '[data-ova]')]:
        pg.click(f'[data-hr-mod="{mod}"]'); pg.wait_for_timeout(600)
        n = pg.locator(sec).count(); gorunur = pg.evaluate(f"document.querySelectorAll('{sec}')[0].getBoundingClientRect().width>0")
        soru = pg.inner_text('.hr-soru-ic b')
        hedef = pg.evaluate("__ba.Harita.hedef")
        tikla(pg, mod, hedef); pg.wait_for_timeout(500)
        print(ad, f'  {mod}: {n} öge | görünür: {gorunur} | soru: {soru} | doğru: {pg.evaluate("__ba.Harita.dogru")}')
        if not gorunur: errs.append(f'{ad} {mod} ögeleri görünmüyor')
        if pg.evaluate("__ba.Harita.dogru") < 1: errs.append(f'{ad} {mod} doğru cevap sayılmadı')
        pg.screenshot(path=out + f'hr_{mod}_{ad}.png')
        pg.wait_for_timeout(1200)
    # keşif
    pg.click('[data-hr-mod="kesif"]'); pg.wait_for_timeout(600)
    tikla(pg, 'il', 'kayseri'); pg.wait_for_timeout(500)
    print(ad, '  keşif (Kayseri):', pg.inner_text('.hr-soru-ic').replace('\n', ' | ')[:150])
    if 'Kayseri' not in pg.inner_text('.hr-soru-ic'): errs.append(ad + ' keşif bilgisi gelmedi')
    tikla(pg, 'dag', 4); pg.wait_for_timeout(500)
    print(ad, '  keşif (dağ):', pg.inner_text('.hr-soru-ic').replace('\n', ' | ')[:150])
    pg.screenshot(path=out + f'hr_kesif_{ad}.png')
    if tasma() > 0: errs.append(ad + ' yatay taşma')
    # oyunu bitir
    pg.click('[data-hr-mod="dag"]'); pg.wait_for_timeout(500)
    for _ in range(12):
        if pg.evaluate("__ba.Harita.bitti"): break
        pg.click('[data-hr-is="gec"]'); pg.wait_for_timeout(1500)
    print(ad, '  oyun bitti:', pg.evaluate("__ba.Harita.bitti"), '|', (pg.inner_text('.hr-sonuc').replace('\n', ' ') if pg.locator('.hr-sonuc').count() else 'sonuç yok')[:90])
    if not pg.evaluate("__ba.Harita.bitti"): errs.append(ad + ' oyun bitmedi')
    pg.screenshot(path=out + f'hr_sonuc_{ad}.png')
    pg.click('#hr-geri'); pg.wait_for_timeout(300)
    if pg.evaluate("__ba.st.gorunum") != 'ana': errs.append(ad + ' geri dönmedi')
    ctx.close()
with sync_playwright() as p:
    akis(p, 't', 1280, 800, 1.5)
    akis(p, 'p', 412, 915, 2)
print('hatalar:', errs)
