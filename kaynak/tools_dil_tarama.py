# Konuşma taraması: İngilizce ve Kur'an derslerinde söylenen her cümle sahte bir cihaz sesiyle konuşturulur;
# Türkçe sese giden İngilizce / Arapça parça ve Türkçe okunuş (parantez, "biçiminde okunur") sayılır.
# Kullanım: python3 tools_dil_tarama.py <senaryo: tr | tr,en | tr,ar | tr,en,ar> [ders: ing | kur]
from playwright.sync_api import sync_playwright
import tempfile, json, re, sys, collections
dil = sys.argv[1].split(',') if len(sys.argv) > 1 else ['tr', 'en']
ders = sys.argv[2] if len(sys.argv) > 2 else 'ing'
MOCK = """window.__perdeYok = true; window.__hiz = 60; window.__adHep = true; window.__soz = [];
window.SpeechSynthesisUtterance = function (t) { this.text = t; };
(function(){
  const TUM = [['Yelda','tr-TR'],['Cem','tr-TR'],['Samantha','en-US'],['Maged','ar-SA']];
  const V = TUM.filter(function (x) { return (window.__DIL || ['tr','en','ar']).indexOf(x[1].slice(0,2)) >= 0; }).map(function (x) { return { name: x[0], lang: x[1], voiceURI: 'uri:' + x[0] }; });
  const ss = { speaking:false, pending:false, getVoices(){ return V; },
    speak(u){ window.__soz.push({ dil: u.voice ? u.voice.lang : (u.lang || ''), metin: u.text }); if (u.onend) u.onend(); },
    cancel(){} };
  try{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:ss});}catch(e){} })();"""
with sync_playwright() as p:
    d = tempfile.mkdtemp()
    ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script("window.__DIL = %s;" % json.dumps(dil)); ctx.add_init_script(MOCK)
    pg = ctx.pages[0]; hatalar = []
    pg.on('pageerror', lambda e: hatalar.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(600)
    sonuc = pg.evaluate("""(ders) => {
      const out = [];
      const say = (k, tur, m) => { window.__soz = []; try { __ba.Ses.soyle(m); } catch (e) { out.push({ id: k, tur: 'HATA', m: String(e) }); return; }
        out.push({ id: k, tur: tur, m: m, u: window.__soz.slice() }); };
      __ba.DERSLER.filter(d => d.ders === ders && !d.sinav).forEach(d => {
        try { __ba.dersAc(d.id); } catch (e) { return; }
        const D = __ba.DERSLER.filter(x => x.id === d.id)[0];
        D.sahneler.forEach(sh => { const S = { e() { return { o: 0, y: 0, y0: 0 }; }, serit() { return { o: 0, y: 0, y0: 0 }; }, adim(s) { if (s) say(d.id, 'anlatim', __ba.adKat(s)); } }; try { if (sh && sh.kur) sh.kur(S); } catch (e) { /* yoksay */ } });
        for (let b = 0; b < D.bolumler.length; b++) for (let t = 0; t < 3; t++) {
          const q = D.soru(b); if (!q) continue;
          say(d.id, 'soru', 'Anladın mı? ' + __ba.arSoruSes(q.ses || q.q));
          say(d.id, 'geri', (t % 2 ? 'Aferin, doğru! ' : 'Olmadı, birlikte bakalım. ') + q.why);
          say(d.id, 'cevap', (q.ses || q.q) + ' Doğru cevap: ' + __ba.cevapSes(q) + '. ' + q.why);
        }
      });
      return out;
    }""", ders)
    print('konuşulan cümle:', len(sonuc), 'sayfa hatası:', hatalar[:3])
    json.dump(sonuc, open('/tmp/dil_tarama_%s_%s.json' % (ders, '_'.join(dil)), 'w'), ensure_ascii=False)
    ctx.close()
