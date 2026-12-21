# Gömülü İngilizce kayıt oynatma testi: cihazda İngilizce ses YOK (yalnız Türkçe); İngilizce parçalar kayıttan çalmalı, Türkçe sese İngilizce/okunuş gitmemeli.
# Önkoşul: /tmp/ingtest/index.html (dist kopyası) ve /tmp/ingtest/ingses → kayıt klasörü
from playwright.sync_api import sync_playwright
import tempfile, json, sys
MOCK = """window.__perdeYok = true; window.__hiz = 60; window.__olay = [];
window.SpeechSynthesisUtterance = function (t) { this.text = t; };
(function(){
  const V = [{ name: 'Yelda', lang: 'tr-TR', voiceURI: 'uri:Yelda' }];
  const ss = { speaking:false, pending:false, getVoices(){ return V; },
    speak(u){ window.__olay.push('TR: ' + u.text); setTimeout(function(){ if (u.onend) u.onend(); }, 5); }, cancel(){} };
  try{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:ss});}catch(e){}
  const GA = window.Audio;
  window.Audio = function (src) { const a = { src: src, pause(){ this.durdu = true; }, play(){ const s = this; window.__olay.push('KLIP: ' + src); setTimeout(function(){ if (!s.durdu && s.onended) s.onended(); }, 5); return Promise.resolve(); } }; return a; };
  window.__GA = GA;
})();"""
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script(MOCK)
    pg = ctx.pages[0]; hatalar = []
    pg.on('pageerror', lambda e: hatalar.append(str(e)))
    pg.goto('file:///tmp/ingtest/index.html'); pg.wait_for_timeout(700)
    r = pg.evaluate("""async () => {
      const bekle = ms => new Promise(r => setTimeout(r, ms));
      const sonuc = {};
      __ba.dersAc(__ba.DERSLER.filter(d => d.ders === 'ing' && !d.sinav)[0].id);
      sonuc.dilVarEn = __ba.Ses.dilVar('en'); sonuc.dilVarYok = __ba.Ses.dilVar('en', 'zzqx vrtw'); sonuc.durum = __ba.Ses.dilDurum();
      const dene = async (ad, metin) => { window.__olay = []; __ba.Ses.soyle(metin); await bekle(250); sonuc[ad] = window.__olay.slice(); };
      await dene('a', 'good night kelimesi "gud nayt" biçiminde okunur ve "iyi geceler" demektir.');
      await dene('b', 'Aferin, doğru! mother (madır) = anne.');
      await dene('c', 'Anladın mı? "gud morning" biçiminde okunan kelime hangisidir?');
      await dene('d', 'Merhaba! Bugün “My Family: Ailem” konusunu öğreneceğiz.');
      await dene('e', '"My name is Ali." → Benim adım Ali.');
      await dene('f', 'Anladın mı? "good afternoon" kelimesi nasıl okunur?');
      window.__olay = []; __ba.Ses.soyle('hello ' + '\\uE000hello\\uE001 ve ' + '\\uE000thank you\\uE001 demektir.'); __ba.Ses.sus(); await bekle(250); sonuc.sus = window.__olay.slice();
      return sonuc;
    }""")
    print(json.dumps(r, ensure_ascii=False, indent=1))
    # gerçek ses dosyası Chrome'da çözülüyor mu?
    d = pg.evaluate("""async () => { const a = new window.__GA('file:///tmp/ingtest/ingses/5.mp3'); return await new Promise(r => { a.onloadedmetadata = () => r(a.duration); a.onerror = () => r(-1); setTimeout(() => r(-2), 3000); }); }""")
    print('örnek kayıt süresi (s):', d, '| sayfa hatası:', hatalar[:3])
    ctx.close()
