# Karakter ses tonu ayarı: kaydırıcı → kayıt → konuşmada kullanılan ton; yeniden açınca kalıcılık; sıfırlama
from playwright.sync_api import sync_playwright
import tempfile
out = '/home/claude/ders/shots/'; errs = []
MOCK = """window.__perdeYok = true; window.__soz = [];
window.SpeechSynthesisUtterance = function (t) { this.text = t; };
(function(){ let tm=0; const V = ['Yelda','Cem'].map(function (n) { return { name: n, lang: 'tr-TR', voiceURI: 'uri:' + n }; });
  const ss = { speaking:false, pending:false, getVoices(){ return V; },
    speak(u){ window.__soz.push({ ses: u.voice ? u.voice.name : null, perde: u.pitch, hiz: u.rate, metin: u.text.slice(0, 34) }); ss.speaking=true; clearTimeout(tm); tm=setTimeout(function(){ ss.speaking=false; if(u.onend) u.onend({}); }, 300); },
    cancel(){ clearTimeout(tm); ss.speaking=false; } };
  try{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:ss});}catch(e){} })();"""
AYARLA = "(a) => { const r = document.querySelector('[data-ton=\"' + a[0] + '\"]'); r.value = a[1]; r.dispatchEvent(new Event('input', {bubbles:true})); r.dispatchEvent(new Event('change', {bubbles:true})); }"
with sync_playwright() as p:
    for w, h, sc in ((1280, 800, 1), (390, 844, 2)):
        d = tempfile.mkdtemp()
        ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': w, 'height': h}, device_scale_factor=sc)
        ctx.add_init_script(MOCK); pg = ctx.pages[0]
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(600)
        print('--- %dx%d | satır:' % (w, h), pg.locator('.ton-satir').count(), '| ilk değerler:', pg.evaluate("Array.prototype.map.call(document.querySelectorAll('[data-ton]'), r => r.dataset.ton + ' ' + r.value).join(', ')"))
        pg.evaluate(AYARLA, ['tonton', '0.6']); pg.wait_for_timeout(120)
        print('  Tonton 0.60 → söylenen:', pg.evaluate("window.__soz[window.__soz.length-1]"), '| düğme basılı:', pg.get_attribute('[data-tdinle="tonton"]', 'aria-pressed'), '| etiket:', pg.inner_text('.ton-satir:nth-child(6) .ton-ad span'))
        pg.wait_for_timeout(400); print('  bitince düğme:', pg.get_attribute('[data-tdinle="tonton"]', 'aria-pressed'))
        pg.evaluate(AYARLA, ['mavis', '1.5']); pg.wait_for_timeout(450)
        pg.click('[data-tdinle="mavis"]'); pg.wait_for_timeout(120); print('  Maviş Dinle:', pg.evaluate("window.__soz[window.__soz.length-1]"))
        pg.wait_for_timeout(400)
        # ses türü: Tonton erkek → kadın; Maviş kadın → erkek
        pg.click('[data-kcins="k"][data-kid="tonton"]'); pg.wait_for_timeout(150)
        print('  Tonton Kadın seçilince:', pg.evaluate("window.__soz[window.__soz.length-1]"), '| basılı:', pg.get_attribute('[data-kcins="k"][data-kid="tonton"]', 'aria-pressed'))
        pg.wait_for_timeout(400)
        pg.click('[data-kcins="e"][data-kid="mavis"]'); pg.wait_for_timeout(150)
        print('  Maviş Erkek seçilince:', pg.evaluate("window.__soz[window.__soz.length-1]"))
        print('  ses listesi:', pg.evaluate("Array.prototype.map.call(document.querySelectorAll('.ses-ad'), e => e.innerText.replace(/\\n/g, ' → ')).join(' | ')"))
        pg.wait_for_timeout(400)
        # derste kullanılan ton: karakteri Tonton yap, ilk konuyu aç
        pg.click('[data-kar="tonton"]'); pg.wait_for_timeout(450)
        print('  seçince selam:', pg.evaluate("window.__soz[window.__soz.length-1]"))
        pg.click('#konu-1'); pg.wait_for_timeout(500)
        if pg.locator('#oynat').count(): pg.click('#oynat')
        pg.wait_for_timeout(900); son = pg.evaluate("window.__soz[window.__soz.length-1]"); print('  ders anlatımı:', son)
        # kalıcılık
        pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(600)
        print('  yeniden açınca:', pg.evaluate("['tonton','mavis','zipir'].map(i => i + ' ' + document.querySelector('[data-ton=\"' + i + '\"]').value).join(', ')"), '| kayıt:', pg.evaluate("localStorage.getItem('ba1')"))
        pg.evaluate("document.querySelector('.alt-baslik').scrollIntoView()"); pg.wait_for_timeout(200); pg.screenshot(path=out + 'ton_%d.png' % w)
        print('  taşma:', pg.evaluate("document.documentElement.scrollWidth - window.innerWidth"), '| kaydırıcı yüksekliği:', pg.evaluate("document.querySelector('[data-ton]').getBoundingClientRect().height"), '| dinle yüksekliği:', pg.evaluate("document.querySelector('[data-tdinle]').getBoundingClientRect().height"))
        pg.evaluate("document.querySelector('#ton-sifirla').scrollIntoView({block:'center'})"); pg.click('#ton-sifirla'); pg.wait_for_timeout(150)
        print('  sıfırlayınca:', pg.evaluate("['tonton','mavis'].map(i => i + ' ' + document.querySelector('[data-ton=\"' + i + '\"]').value).join(', ')"), '| kayıt:', pg.evaluate("localStorage.getItem('ba1')"))
        ctx.close()
print('hatalar:', errs)
