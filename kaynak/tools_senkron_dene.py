# Ses ↔ ekran senkron denetimi (sahte konuşma motoru, sahte Android köprüsü, sahte ses kaydı).
# A) konuşma motoru hata verip cümleyi anında "bitti" sayarsa ders adımları yazıyı okutmadan geçmemeli
# B) Android köprüsünde karakter ağzı, motorun "başladım" bildiriminden önce açılmamalı; cümle bitince kapanmalı
# C) Kur'an Oku modu: ses (kayıt) bitmeden sıradaki öğeye geçilmemeli; duraklatınca kayıt susmalı; arka plana geçince durmalı
# D) arka plana geçince ders duraklamalı ve konuşma susmalı
# E) Kur'an dinleme: âyet vurgusu sesin gerisinde kalmamalı (en çok ~200 ms)
from playwright.sync_api import sync_playwright
import tempfile, json, sys
sorun = []
def kontrol(ad, ok, ayrinti=''):
    print(('TAMAM ' if ok else 'HATA  ') + ad, ayrinti)
    if not ok: sorun.append(ad + ' ' + str(ayrinti))
def ac(p, init, hiz=None):
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script("window.__perdeYok = true;" + (("window.__hiz=%d;" % hiz) if hiz else "") + init)
    pg = ctx.pages[0]; pg.hata = []
    pg.on('pageerror', lambda e: pg.hata.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(700)
    return ctx, pg
HATALI_MOTOR = """
window.SpeechSynthesisUtterance = function (t) { this.text = t; };
(function(){ const V=[{name:'Yelda',lang:'tr-TR',voiceURI:'u:Yelda'}];
  const ss={speaking:false,pending:false,getVoices(){return V;},speak(u){ setTimeout(function(){ if(u.onerror) u.onerror({}); },0); },cancel(){}};
  try{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:ss});}catch(e){} })();
"""
KOPRU = """
(function(){ window.__k = []; let tm = [];
  window.BaTTS = { voices(){ return '[{"name":"tr-test"}]'; }, langVoices(){ return '[]'; },
    speak(t, v, r, p, id){ window.__k.push({t:'speak', at:performance.now(), id:id}); const n = Math.max(200, t.length*30);
      tm.push(setTimeout(function(){ window.__k.push({t:'basla', at:performance.now()}); window.__ttsBasla && window.__ttsBasla(id); }, 450));
      tm.push(setTimeout(function(){ window.__k.push({t:'bitti', at:performance.now()}); window.__ttsBitti && window.__ttsBitti(id); }, 450+n)); },
    speakLang(t, l, r, p, id){ window.BaTTS.speak(t, '', r, p, id); },
    stop(){ window.__k.push({t:'stop', at:performance.now()}); tm.forEach(clearTimeout); tm = []; } };
})();
"""
with sync_playwright() as p:
    # ---------- A ----------
    ctx, pg = ac(p, HATALI_MOTOR, hiz=10)
    pg.evaluate("__ba.dersAc('m3-1-1')")
    pg.wait_for_timeout(200)
    pg.evaluate("""()=>{ window.__adim=[]; const o=__ba.Oy.adim; __ba.Oy.adim=function(){ const a=this.S.adimlar[this.k]; window.__adim.push({k:this.k, n:(a.say||'').length, t:performance.now()}); return o.apply(this,arguments); }; __ba.Oy.sahne(1,false); __ba.Oy.oynat(); }""")
    pg.wait_for_timeout(6000)
    ol = pg.evaluate("window.__adim"); ctx.close()
    hizli = []
    for i in range(len(ol) - 1):
        gecen = (ol[i+1]['t'] - ol[i]['t']) * 10      # sahne hızı 10x: gerçek süreye çevir
        gerek = ol[i]['n'] * 74 + 650
        if ol[i]['n'] > 12 and gecen < gerek * 0.85: hizli.append((ol[i]['k'], ol[i]['n'], round(gecen), round(gerek)))
    kontrol('A hatalı motor: adımlar okuma süresini bekliyor', len(ol) >= 3 and not hizli, 'adım %d, hızlı geçen: %s' % (len(ol), hizli[:3]))
    # ---------- B ----------
    ctx, pg = ac(p, KOPRU)
    pg.evaluate("""()=>{ window.__agiz=[]; const C=__ba.Canli, o=C.konus; C.konus=function(ms){ window.__agiz.push({ms:ms, at:performance.now()}); return o.apply(this,arguments); };
      window.__bit=0; __ba.Ses.soyle('Merhaba çocuklar, bugün birlikte yeni bir konu öğreneceğiz.', function(){ window.__bit=performance.now(); }); }""")
    pg.wait_for_timeout(2500)
    k = pg.evaluate("window.__k"); ag = pg.evaluate("window.__agiz"); bit = pg.evaluate("window.__bit")
    sp = [x for x in k if x['t'] == 'speak'][0]['at']; bs = [x for x in k if x['t'] == 'basla'][0]['at']
    acik = [x for x in ag if x['ms'] > 0]; kapali = [x for x in ag if x['ms'] == 0]
    kontrol('B ağız ses başlamadan açılmıyor', bool(acik) and acik[0]['at'] >= bs - 15, 'ses başladı +%d ms, ağız açıldı +%d ms' % (bs - sp, (acik[0]['at'] - sp) if acik else -1))
    kontrol('B ağız cümle bitince kapanıyor', bool(kapali) and bool(bit), 'kapanma çağrısı %d' % len(kapali))
    # onStart hiç gelmezse ağız 1,5 sn sonra yine açılır
    pg.evaluate("""()=>{ window.__agiz=[]; const s=window.BaTTS.speak; window.BaTTS.speak=function(t,v,r,p,id){ window.__k.push({t:'speak',at:performance.now(),id:id}); setTimeout(function(){ window.__ttsBitti(id); }, 4000); }; __ba.Ses.soyle('Bu cümlede motor başladım bildirimi göndermiyor ama konuşuyor.'); }""")
    pg.wait_for_timeout(2200)
    ag2 = pg.evaluate("window.__agiz")
    kontrol('B başlama bildirimi gelmezse ağız yine açılıyor', any(x['ms'] > 0 for x in ag2), str([round(x['ms']) for x in ag2]))
    # ---------- D (arka plana geçiş) ----------
    pg.evaluate("__ba.Ses.sus(); window.__k.length=0")
    pg.evaluate("__ba.dersAc('m3-1-1'); __ba.Oy.sahne(1,false); __ba.Oy.oynat();")
    pg.wait_for_timeout(900)
    on = pg.evaluate("__ba.Oy.oynuyor"); pg.evaluate("window.baArkaPlan()"); pg.wait_for_timeout(150)
    k2 = pg.evaluate("window.__k"); son_stop = [x for x in k2 if x['t'] == 'stop']
    kontrol('D arka plana geçince ders duruyor ve konuşma susuyor', on and not pg.evaluate("__ba.Oy.oynuyor") and len(son_stop) >= 1, 'oynuyordu=%s stop=%d' % (on, len(son_stop)))
    ctx.close()
    # ---------- C ----------
    SES = """
    (function(){ window.__au = []; window.Audio = function(src){ const a = { src:src, paused:true, durdu:false,
        pause(){ this.paused = true; this.durdu = true; window.__au.push({t:'pause', src:src, at:performance.now()}); clearTimeout(this.tm); },
        play(){ const s = this; s.paused = false; window.__au.push({t:'play', src:src, at:performance.now()}); s.tm = setTimeout(function(){ s.paused = true; if (s.onended) s.onended(); }, 3000); return Promise.resolve(); } };
      return a; }; })();
    """ + KOPRU
    ctx, pg = ac(p, SES)
    pg.evaluate("""()=>{ const K=__ba.Kuran; K.baslat('sure', [['ا','bir','1. âyet: ','k1.mp3'],['ب','iki','2. âyet: ','k2.mp3'],['ت','üç','3. âyet: ','k3.mp3']], 'deneme', ''); K.st.sesli=true; K.st.kademe=7; K.oynat(); }""")
    pg.wait_for_timeout(1700)
    i1 = pg.evaluate("__ba.Kuran.st.i")
    kontrol('C kayıt bitmeden sıradaki öğeye geçilmiyor', i1 == 0, 'i=%d (kayıt 3 sn, ibre 0,8 sn)' % i1)
    pg.wait_for_timeout(2300)
    i2 = pg.evaluate("__ba.Kuran.st.i")
    kontrol('C kayıt bitince sıradaki öğeye geçiliyor', i2 >= 1, 'i=%d' % i2)
    pg.evaluate("__ba.Kuran.oynat()"); pg.wait_for_timeout(200)
    au = pg.evaluate("window.__au"); son = au[-1] if au else {}
    kontrol('C duraklatınca kayıt susuyor', son.get('t') == 'pause', str(son))
    i3 = pg.evaluate("__ba.Kuran.st.i"); pg.wait_for_timeout(1500)
    kontrol('C duraklatınca öğe ilerlemiyor', pg.evaluate("__ba.Kuran.st.i") == i3)
    pg.evaluate("__ba.Kuran.oynat()"); pg.wait_for_timeout(300)
    i4 = pg.evaluate("__ba.Kuran.st.i")
    kontrol('C devam edince yarım kalan öğe baştan okunuyor', i4 == i3, 'duraklarken %d devamda %d' % (i3, i4))
    pg.evaluate("window.baArkaPlan()"); pg.wait_for_timeout(100)
    kontrol('C arka plana geçince okuma duruyor', pg.evaluate("__ba.Kuran.st.calisiyor") is False and pg.evaluate("window.__au.slice(-1)[0].t") == 'pause')
    # ses kapalı: ibre süresiyle ilerler
    pg.evaluate("()=>{ const K=__ba.Kuran; K.st.sesli=false; K.st.i=-1; K.st.kademe=7; K.st.calisiyor=false; K.oynat(); }")
    pg.wait_for_timeout(2000)
    kontrol('C ses kapalıyken ibre süresiyle ilerliyor', pg.evaluate("__ba.Kuran.st.i") >= 1, 'i=%d' % pg.evaluate("__ba.Kuran.st.i"))
    kontrol('C sayfa hatası yok', not pg.hata, str(pg.hata[:2]))
    ctx.close()
    # ---------- E ----------
    ctx, pg = ac(p, "")
    pg.evaluate("__ba.goster('kuran'); __ba.Kuran.bolum('dinle'); __ba.KuranDinle.cal(1)")
    pg.wait_for_timeout(1500)
    res = pg.evaluate("""()=>new Promise(function(done){ const KD=__ba.KuranDinle, a=KD.a; if(!a){ done({hata:'ses yok'}); return; }
      a.muted = true; a.playbackRate = 4; KD.gor='ayet'; KD.imza=''; const d = window.KD_AYET && window.KD_AYET[1] || (typeof KD_AYET!=='undefined'?KD_AYET[1]:null);
      let kotu=0, sonDegisim=performance.now(), enUzun=0, ornek=0, bas=performance.now();
      const t = setInterval(function(){
        const et = d ? KD.etkin(d, a.currentTime) : null; const gor = Array.prototype.filter.call(document.querySelectorAll('#kd-ayetkutu .kd-simdi'), function(e){ return e.dataset.ay !== undefined; }).map(function(e){ return +e.dataset.ay; });
        const bekle = et ? et.join(',') : 'x'; if (et && !et.length) { return; } const var_ = gor.join(','); ornek++;
        if (bekle !== var_) { if (!kotu) kotu = performance.now(); enUzun = Math.max(enUzun, performance.now() - kotu); } else kotu = 0;
        if (performance.now() - bas > 9000 || a.ended) { clearInterval(t); done({ornek:ornek, enUzun:Math.round(enUzun), zaman:a.currentTime, d:!!d}); }
      }, 20); })""")
    kontrol('E âyet vurgusu sesin gerisinde kalmıyor', 'hata' not in res and res['d'] and res['enUzun'] <= 260, str(res))
    ctx.close()
print('SORUN:', len(sorun))
for s in sorun: print(' -', s)
