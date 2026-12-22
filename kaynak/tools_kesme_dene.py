# Seslendirme kesilme denetimi: anlatım oynarken bir cümlenin sesi doğal olarak bitmeden yenisi başlıyor (örtüşme) ya da iptal ediliyor (kesilme) mu?
# Sahte konuşma motoru, her cümleye metin uzunluğuyla orantılı bir süre verir (gerçek konuşmaya yakın: 60 ms/karakter ÷ hız).
# Senaryolar: tr,en (cihazda İngilizce ses var) | tr (yalnız Türkçe ses; İngilizce gömülü kayıttan çalınır, kayıt süresi sözcük başına ~700 ms).
# Kullanım: python3 tools_kesme_dene.py <senaryo: tr,en | tr> <konu kimliği öneki, virgülle ayrılmış (örn. i3-13,i4-13)> [her konudan en çok kaç sahne]
from playwright.sync_api import sync_playwright
import tempfile, json, sys
dil = sys.argv[1].split(',')
onekler = sys.argv[2].split(',')
HIZ = 30
MOCK = """window.__perdeYok = true; window.__hiz = %d; window.__olay = []; window.__DIL = %s;
window.SpeechSynthesisUtterance = function (t) { this.text = t; };
(function(){
  const TUM = [['Yelda','tr-TR'],['Cem','tr-TR'],['Samantha','en-US']];
  const V = TUM.filter(function (x) { return window.__DIL.indexOf(x[1].slice(0,2)) >= 0; }).map(function (x) { return { name: x[0], lang: x[1], voiceURI: 'uri:' + x[0] }; });
  let tm = 0, cur = null, t0 = 0;
  const sure = function (m) { return Math.max(250, String(m).length * 60) / window.__hiz; };
  const ss = { speaking:false, pending:false, getVoices(){ return V; },
    speak(u){ if (cur) window.__olay.push({ t:'ORTUSME', onceki: cur.text.slice(0,60), yeni: u.text.slice(0,60) });
      cur = u; t0 = performance.now(); ss.speaking = true; clearTimeout(tm);
      tm = setTimeout(function(){ ss.speaking = false; const k = cur; cur = null; if (k.onend) k.onend({}); }, sure(u.text)); },
    cancel(){ if (cur) window.__olay.push({ t:'KESILDI', onceki: cur.text.slice(0,60), gecen: Math.round(performance.now() - t0), gereken: Math.round(sure(cur.text)) });
      clearTimeout(tm); ss.speaking = false; cur = null; } };
  try{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:ss});}catch(e){}
  /* gömülü kayıt: Audio taklidi, kayıt başına ~700 ms (hız oranında kısaltılmış) */
  let aktif = null;
  window.Audio = function (src) { const a = { src: src, pause(){ this.durdu = true; if (aktif === this) { window.__olay.push({ t:'KLIP_KESILDI', klip: src }); aktif = null; } },
    play(){ const s = this; if (aktif && !aktif.durdu) window.__olay.push({ t:'KLIP_ORTUSME', onceki: aktif.src, yeni: src }); aktif = s; setTimeout(function(){ if (!s.durdu) { if (aktif === s) aktif = null; if (s.onended) s.onended(); } }, 700 / window.__hiz); return Promise.resolve(); } }; return a; };
})();""" % (HIZ, json.dumps(dil))
sonuc = {}
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script(MOCK)
    pg = ctx.pages[0]; hatalar = []
    pg.on('pageerror', lambda e: hatalar.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(700)
    ids = pg.evaluate("(o)=>__ba.DERSLER.filter(d=>d.sahneler&&d.sahneler.length&&o.some(x=>d.id.startsWith(x))).map(d=>d.id)", onekler)
    enok = int(sys.argv[3]) if len(sys.argv) > 3 else 99
    print('konu:', len(ids))
    top = 0; sorunlu = []
    for i in ids:
        n = pg.evaluate("(id)=>{ __ba.dersAc(id); return __ba.D().sahneler.length; }", i)
        pg.wait_for_timeout(120)
        for k in range(min(n, enok)):
            pg.evaluate("window.__olay = []; __ba.Ses.sus();")
            try:
                pg.evaluate("(k)=>{ __ba.Oy.sahne(k, true); __ba.Oy.oynat(); }", k)
            except Exception as e:
                continue
            # sahne bitene kadar bekle (oynuyor false olur, soru açılmadan)
            for _ in range(400):
                pg.wait_for_timeout(50)
                if not pg.evaluate("__ba.Oy.oynuyor"): break
            ol = pg.evaluate("window.__olay.slice()")
            top += 1
            if ol: sorunlu.append((i, k, ol[:3], len(ol)))
            pg.evaluate("__ba.Ses.sus(); try{ __ba.Oy.dur(); }catch(e){}")
    ctx.close()
print('oynatılan sahne:', top, '| sorunlu sahne:', len(sorunlu), '| sayfa hatası:', hatalar[:3])
for s in sorunlu[:25]: print(s)
