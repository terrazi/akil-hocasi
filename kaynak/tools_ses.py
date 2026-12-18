# Ses eşleştirme denetimi: sahte konuşma motoruyla (iki ya da tek Türkçe ses) hangi karakterin hangi sesi, tonu ve hızı kullandığı
from playwright.sync_api import sync_playwright
out = '/home/claude/ders/shots/'; errs = []
def mock(sesler):
    return """window.__perdeYok = true; window.__soz = [];
window.SpeechSynthesisUtterance = function (t) { this.text = t; };
(function(){ let tm=0; const V = %s.map(function (n) { return { name: n, lang: 'tr-TR', voiceURI: 'uri:' + n }; }).concat([{ name: 'Samantha', lang: 'en-US', voiceURI: 'uri:Samantha' }]);
  const ss = { speaking:false, pending:false, getVoices(){ return V; },
    speak(u){ window.__soz.push({ ses: u.voice ? u.voice.name : null, perde: u.pitch, hiz: u.rate, metin: u.text.slice(0, 30) }); ss.speaking=true; clearTimeout(tm); tm=setTimeout(function(){ ss.speaking=false; if(u.onend) u.onend({}); }, 150); },
    cancel(){ clearTimeout(tm); ss.speaking=false; } };
  try{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:ss});}catch(e){} })();""" % sesler
IDS = ['zipir','pati','karabas','mavis','hoplak','tonton','kipir','citir','taklaci','fistik']
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ad, sesler, w, h, sc in (('iki ses (Yelda + Cem)', "['Yelda','Cem']", 1280, 800, 1), ('adı tanınmayan iki ses', "['tr-tr-x-aaa-local','tr-tr-x-bbb-local']", 390, 844, 2), ('tek ses', "['Yelda']", 390, 844, 2)):
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=sc); ctx.add_init_script(mock(sesler)); pg = ctx.new_page()
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(600)
        print('---', ad, '| satır sayısı', pg.locator('.ses-satir').count(), '| not:', (pg.inner_text('#ses-liste .not')[:70] if pg.locator('#ses-liste .not').count() else '-'))
        if 'tanınmayan' in ad:
            print('  işaretlemeden önce:', pg.evaluate("Array.prototype.map.call(document.querySelectorAll('.ses-ad'), e => e.innerText.replace(/\\n/g, ' → ')).join(' | ')"))
            pg.locator('[data-scins="k"]').nth(0).click(); pg.locator('[data-scins="e"]').nth(1).click(); pg.wait_for_timeout(100)
            pg.locator('[data-sdinle]').nth(0).click(); pg.wait_for_timeout(250)
        print('  ', pg.evaluate("Array.prototype.map.call(document.querySelectorAll('.ses-ad'), e => e.innerText.replace(/\\n/g, ' → ')).join(' | ')"))
        pg.evaluate("window.__soz = []")
        for kid in IDS: pg.click(f'[data-kar="{kid}"]'); pg.wait_for_timeout(220)
        soz = pg.evaluate("window.__soz")
        for kid, s in zip(IDS, soz): print('   %-8s ses %-20s ton %.2f hız %.2f' % (kid, s['ses'], s['perde'], s['hiz']))
        pg.evaluate("document.querySelector('#ses-liste').scrollIntoView()"); pg.wait_for_timeout(200); pg.screenshot(path=out + 'ses_%d.png' % w)
        print('   taşma:', pg.evaluate("document.documentElement.scrollWidth - window.innerWidth"))
        ctx.close()
    b.close()
print('hatalar:', errs)
