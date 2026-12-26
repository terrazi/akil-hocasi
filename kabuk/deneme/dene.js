/* Gerçek sistemde sayfanın içinde çalışan sınama. ASAMA: 1 ilk açılış, 2 kapatılıp yeniden açılış, 3 tarayıcı deposu silinmiş açılış. Sonuç JSON yazısıdır. */
const R = { asama: ASAMA, hata: [], tamam: [] }, B = ms => new Promise(r => setTimeout(r, ms)), Q = s => document.querySelector(s);
window.addEventListener('error', e => R.hata.push('sayfa: ' + (e.message || e)));
const bak = (ad, ok, ek) => { (ok ? R.tamam : R.hata).push(ad + (ek === undefined ? '' : ' ' + JSON.stringify(ek))); };
const bekle = async (f, ms) => { const t = Date.now(); while (Date.now() - t < (ms || 15000)) { try { const v = f(); if (v) return v; } catch (e) { } await B(60); } return null; };
const sure = (p, ms, y) => Promise.race([p.catch(e => 'hata ' + e), B(ms).then(() => y || 'zaman aşımı')]);
const T = async s => { const e = await bekle(() => Q('[data-is="' + s + '"]')); if (!e) { bak('düğme ' + s, false); return false; } e.click(); await B(120); return true; };
const tasma = () => document.documentElement.scrollWidth - innerWidth;
try {
  if (!await bekle(() => window.UYG, 40000)) R.hata.push('sayfa kurulmadı: ' + document.readyState + ' ' + document.title + ' ' + document.documentElement.outerHTML.length);   /* sayfa daha yükleniyor olabilir */
  R.tarayici = navigator.userAgent; R.ekran = [innerWidth, innerHeight, devicePixelRatio]; R.kabuk = Kabuk.ad; bak('kabuk', Kabuk.ad === BEKLENEN, Kabuk.ad); bak('ses paketi', window.DIL_SES !== false);
  if (ASAMA === 1) {
    bak('ilk açılışta kişi yok', Depo.profiller().length === 0); await T('yeni'); const a = await bekle(() => Q('#pad')); a.value = 'Deneme'; a.dispatchEvent(new Event('input', { bubbles: true })); await T('kaydet'); bak('dil ekranı', await bekle(() => Q('.dil')));
    const gez = async (yol, sec, ad) => { UYG.git(yol); const e = await bekle(() => Q(sec)); await B(500); const I = Array.from(document.images).filter(i => i.getBoundingClientRect().top < innerHeight && i.getBoundingClientRect().width); await bekle(() => I.every(i => i.complete), 6000); bak('ekran ' + ad, e && tasma() <= 1 && I.every(i => i.naturalWidth), [I.length, tasma()]); };
    await gez(['ka'], '.bolumler', 'Gürcüce'); await gez(['en'], '.bolumler', 'İngilizce'); await gez(['ka', 'dersler', 'a1', '01'], '.liste', 'ünite'); await gez(['ka', 'dersler', 'a1', '01', '1'], '.drs', 'ders'); await gez(['en', 'dersler', 'a1', '01', '1'], '.drs', 'İngilizce ders'); await gez(['ka', 'diyalog'], '.sahneler', 'diyaloglar'); await gez(['ka', 'diyalog', 'se-pazar'], '.dy', 'diyalog'); await gez(['en', 'kesfet', 'ev-mutfak'], '.sahne6', 'keşfet'); await gez(['ka', 'sozluk', 'dt'], '.oy, input', 'sözlük'); await gez(['en', 'oyun', 'balon'], '.duzey', 'oyun'); await gez(['ka', 'alfabe'], '#uyg', 'alfabe'); await gez(['en', 'rozet'], '#uyg img', 'rozetler'); await gez(['ka', 'rozet'], '#uyg img', 'Gürcüce rozetler'); await gez(['en', 'oyun', 'duydiz'], '.duzey', 'duy ve diz'); await gez(['ka', 'oyun', 'parca'], '.duzey', 'parça oyunu'); await gez(['en', 'yardim'], '#uyg', 'yardım');
    /* oyun başlar: resimli soru gelir */
    UYG.git(['en', 'oyun', 'duydiz']); await bekle(() => Q('.duzey')); UYG.acik.geri && UYG.acik.geri(); { const eski = Math.random; let t = 7; Math.random = () => (t = t * 16807 % 2147483647) / 2147483647; /* her sistemde aynı soru: içerikte yalnız onun resmi var */ UYG.acik.basla(0); await B(900); Math.random = eski; } await B(900); { const I = Array.from(document.images); await bekle(() => I.every(i => i.complete), 6000); bak('oyun resmi', I.length > 0 && I.every(i => i.naturalWidth), I.map(i => i.src.split('/').pop()).slice(0, 6)); }
    /* Gürcü yazısı: harflerin gerçekten çizildiği (kutu değil) */
    const c = document.createElement('canvas').getContext('2d'), F = getComputedStyle(document.body).fontFamily; c.font = '40px ' + F; const en = 'აბგდევზთ'.split('').map(x => Math.round(c.measureText(x).width)); bak('Gürcü harfleri', new Set(en).size > 3, en);
    /* sesler: paketten okunur, çözülür */
    const O = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 48000); let k = 0, s = 0, ilk = ''; for (const y of SESLER) { try { const yn = await fetch(y), ab = await yn.arrayBuffer(); if (!yn.ok || !ab.byteLength) { ilk = ilk || y + ' yanıt ' + yn.status + ' boy ' + ab.byteLength; continue; } const d = await sure(O.decodeAudioData(ab), 5000); if (d && d.duration > .05) { k++; s += d.duration; } else ilk = ilk || y + ' ' + d; } catch (e) { ilk = ilk || y + ' ' + e; } } bak('ses çözme', k === SESLER.length, [k, SESLER.length, Math.round(s), ilk]);
    const C = []; for (const y of SESLER.slice(0, 4)) { const t = Date.now(); C.push([await sure(Ses.cal('x' + y, y), 9000), Date.now() - t]); } R.calma = C; C.push(['yavaş', await sure(Ses.cal('y', SESLER[0], .7), 9000)]); bak('ses çalma', C.slice(0, 4).every(x => x[0] === true), C);
    /* ders sayfasını baştan dinle */
    UYG.git(['en', 'dersler', 'a1', '01', '1']); await bekle(() => Q('.sesli_')); if (await T('hepsi')) { await bekle(() => Q('.sg.sesli'), 4000); bak('anlatım okunuyor', !!Q('.okunan')); const bitti = await bekle(() => !Q('[data-is=hepsi]').dataset.on, 40000); bak('anlatım bitti', !!bitti); }
    const dis = await sure(new Promise(r => { const i = new Image(); i.onload = () => r('AÇIK'); i.onerror = () => r('engelli'); i.src = 'https://github.githubassets.com/favicons/favicon.png?' + Date.now(); }), 6000, 'engelli'); bak('dışarıya istek', dis === 'engelli', dis);
    Depo.yaz('ders_ka', { a1_01_1: 7 }); if (window.dilArkaPlan) dilArkaPlan(); await B(4000); UYG.git(['ka']); await B(600);
  } else {
    if (ASAMA === 3) bak('kopyadan kuruldu', Kabuk.kuruldu === true, Kabuk.kuruldu);
    bak('kişi duruyor', Depo.profil() && Depo.profil().ad === 'Deneme', Depo.profil() && Depo.profil().ad); bak('ilerleme duruyor', (Depo.al('ders_ka') || {}).a1_01_1 === 7, Depo.al('ders_ka')); UYG.git([]); await bekle(() => Q('.dil')); await B(500);
  }
} catch (e) { R.hata.push('betik: ' + (e && e.stack || e)); }
return JSON.stringify(R);
