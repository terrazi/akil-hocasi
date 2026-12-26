/* Oyunların ortak parçaları: sözcük havuzu, giriş (dereceler), üst çizgi, puan, süre, sonuç, harf klavyesi. */
const OY = (function () {
  function h(ad, o, ust, yazi) { const e = document.createElement(ad); for (const k in o || {}) if (o[k] != null) e.setAttribute(k, o[k]); if (yazi != null) e.textContent = yazi; if (ust) ust.append(e); return e; }
  function kar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  const rast = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }, ALF = { ka: 'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ', en: 'abcdefghijklmnopqrstuvwxyz' }, bekle = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  const LAT = { a: 'ა', b: 'ბ', g: 'გ', d: 'დ', e: 'ე', v: 'ვ', z: 'ზ', T: 'თ', i: 'ი', k: 'კ', l: 'ლ', m: 'მ', n: 'ნ', o: 'ო', p: 'პ', J: 'ჟ', r: 'რ', s: 'ს', t: 'ტ', u: 'უ', f: 'ფ', q: 'ქ', R: 'ღ', y: 'ყ', S: 'შ', C: 'ჩ', c: 'ც', Z: 'ძ', w: 'წ', W: 'ჭ', x: 'ხ', j: 'ჯ', h: 'ჰ' };   /* Gürcü klavyesinin Latin tuş karşılıkları */
  /* sözlük verisinden oyun sözcükleri: { s, t, r: resim|null, h: ses karması, k: düzey, P: anlam parçaları } */
  const HAZ = {};
  function sozcukler(dil, M) {
    if (HAZ[dil]) return HAZ[dil]; const gor = {};
    return HAZ[dil] = M.filter(function (x) { return !x[7] && x[2] && !/^[-(…]|harfi|\(ek|aksan/.test(x[1]) && !/^[A-ZÇĞİÖŞÜ]/.test(x[1]) && !/^[A-Z]|^(a|an|the) /.test(x[0]) && !(dil === 'ka' && / /.test(x[0]) && x[0].length > 14) && Array.from(x[0]).length > 1; }).map(function (x) {
      let t = x[1]; if (t.length > 30) t = t.replace(/\s*\([^)]*\)/g, ''); if (t.length > 30) t = t.split(/[,;]/)[0]; t = t.trim();
      return { s: x[0], t: t, r: x[3] && Kaynak.resimVar(x[3]) ? Kaynak.resim(x[3]) : null, h: x[4], k: x[2], P: x[1].replace(/\([^)]*\)/g, '').split(/[,;]/).map(function (p) { return p.trim(); }) };
    }).filter(function (x) { return x.t && x.t.length <= 34 && !gor[x.s] && (gor[x.s] = 1); });
  }
  /* yalnız resme bakılarak ayırt edilemeyen kişi yüzleri (avukat, müdür, sekreter…): sözlükte ve derste görünür, "resim → sözcük" sorusunda kullanılmaz */
  const BELIRSIZ = {}; [95, 99, 107, 109, 110, 113, 114, 115, 127, 132, 144, 149, 151, 157, 159, 160, 161, 162, 172, 173, 174, 175, 177, 178, 180, 184, 192, 193, 195, 196, 197, 200, 206, 209, 212, 222, 225, 258, 271, 276, 283].forEach(function (n) { BELIRSIZ[n] = 1; });
  const net = function (r) { const m = r && /yuz-(\d+)\.webp$/.exec(r); return !!r && !(m && (+m[1] > 288 || BELIRSIZ[+m[1]])) && !/g-(harabe|saray|bakir|gumus|suslu|kostum|kadife|nakis|yabaniot|anayemek|baslangic|sarma|demlicay|evraktepsisi|oyuncakaraba|fincantabagi|tiyatrooyunu|halkdansi|festival|rihtim|manzara|tatil|patika|tarih|geometri|dusunmek|derscalismak|bina|alisveris|pus|yagmuryagiyor|karyagiyor|oda|mobilya|kapusonlu|derskitabi|ogun|etlipilav|cerez|tarcinlicorek|pulbiber|cigtavuk|peynirlitost|cezve|posetcay|cikolataparca|dilimekmek|zeytinyagi|tart|cuval|danaeti)\.webp$/.test(r); };
  const DUZ = [['a1'], ['a1', 'a2'], ['a2', 'b1'], ['b1', 'b2'], ['c1', 'c2']];
  /* dereceye uygun havuz; o: { resim, ses, tek (harf oyunu: tek sözcük), en, cok (harf sayısı) }. Yeterince yoksa koşul gevşer */
  function havuz(L, dil, d, o) {
    const uy = function (x) { return (!o.resim || net(x.r)) && (!o.tek || Array.from(x.s).every(function (c) { return ALF[dil].indexOf(c) >= 0; })) && (!o.en || Array.from(x.s).length >= o.en) && (!o.cok || Array.from(x.s).length <= o.cok); }, sesli = function (x) { return !!Kaynak.ses(x.h); };
    let A = L.filter(uy), B = A.filter(function (x) { return DUZ[d].indexOf(x.k) >= 0; }); if (B.length < 30) B = A; const S = B.filter(sesli); if (o.ses) return S.length >= 12 ? S : A.filter(sesli); return S.length >= 40 ? S : B;
  }
  /* anlamları ya da yazılışları birbirine karışmayan n sözcük */
  function ayri(H, n) { const O = [], P = {}; for (const x of kar(H)) { if (O.length >= n) break; if (x.P.some(function (p) { return P[p]; }) || x.r && O.some(function (y) { return y.r === x.r; })) continue; x.P.forEach(function (p) { P[p] = 1; }); O.push(x); } return O; }
  const cal = function (x) { const y = x && Kaynak.ses(x.h); return y ? Ses.cal(x.h, y) : Promise.resolve(false); };
  function klavye(ust, dil, f) { const k = h('div', { class: 'oyk ' + dil, lang: dil, role: 'group', 'aria-label': 'Harfler' }, ust), B = {}; Array.from(ALF[dil]).forEach(function (c) { const b = B[c] = h('button', { 'data-c': c }, k, c); b.onclick = function () { f(c); }; }); return { el: k, B: B }; }

  /* o: { is, dil, ad, acik, dereceler: [{ ad, acik }], en: d => en çok puan, basla(kutu, d), secim: { ad, liste: [[değer, yazı]] } } */
  function kutu(kok, o) {
    kok.classList.add('sy', 'oy', 'oy-' + o.is); const ANA = 'oyun_' + o.is + '_' + o.dil, kay = Depo.al(ANA) || {}; let oyunda = false, cer = 0, zam = [];
    const K = { kok: kok, dil: o.dil, d: 0, sec: o.secim ? kay.sec || o.secim.liste[0][0] : '', p: 0, tus: null,
      giris: giris, basla: basla, bitir: bitir, puan: puan, ilet: ilet, ust: function (y) { K.say.textContent = y; }, dugmeler: dugmeler, sure: sure, sureDur: function () { cancelAnimationFrame(cer); }, sonra: function (f, ms) { const n = K.no; zam.push(setTimeout(function () { if (n === K.no) f(); }, ms)); }, no: 0, get oyunda() { return oyunda; } };
    const enAd = function (d) { return K.sec + d; };
    function sil() { K.no++; cancelAnimationFrame(cer); zam.forEach(clearTimeout); zam = []; Ses.dur(); K.tus = null; kok.textContent = ''; }
    function giris() {
      sil(); oyunda = false; h('h1', {}, kok, o.ad); h('p', {}, kok, o.acik);
      if (o.secim) { const s = h('div', { class: 'dzsec', role: 'group', 'aria-label': o.secim.ad }, kok); o.secim.liste.forEach(function (x) { h('button', { 'data-sec': x[0], 'aria-pressed': String(x[0] === K.sec) }, s, x[1]).onclick = function () { K.sec = kay.sec = x[0]; Depo.yaz(ANA, kay); giris(); }; }); }
      const g = h('div', { class: 'duzey' }, kok); o.dereceler.forEach(function (x, i) { const b = h('button', { 'data-d': i }, g); dereceSimge(b, x.ad); h('b', {}, b, x.ad); const p = (kay.p || {})[enAd(i)]; if (p != null) h('em', { 'aria-label': 'en iyi ' + p + ' puan' }, b, p + ' / ' + o.en(i, K)); h('span', {}, b, typeof x.acik === 'function' ? x.acik(K.sec) : x.acik); b.onclick = function () { basla(i); }; });
      if (kay.toplam) h('p', { class: 'toplam' }, kok, 'Bu oyunda topladığın puan: ' + kay.toplam);
    }
    function basla(d) { sil(); oyunda = true; K.d = d; K.p = 0; const u = h('div', { class: 'ust' }, kok); K.say = h('span', {}, u); K.cub = h('div', { class: 'sure' }, u); K.cub.style.visibility = 'hidden'; K.dolu = h('i', {}, K.cub); K.saat = h('span', { class: 'sn' }, u); K.skor = h('b', { 'data-is': 'skor' }, u, '0 puan'); K.alan = h('div', { class: 'alan' }, kok); o.basla(K, d); window.scrollTo(0, 0); }
    function puan(n) { K.p += n; K.skor.textContent = K.p + ' puan'; if (n > 0) { kay.toplam = (kay.toplam || 0) + n; Depo.yaz(ANA, kay); } }
    function ilet(y, c) { if (!K.il) return; K.il.textContent = y; K.il.className = 'ileti ' + (c || ''); }
    function dugmeler(ust, L) { const g = h('div', { class: 'satir dort' }, ust), B = {}; L.forEach(function (x) { const b = B[x[1]] = h('button', { 'data-is': x[1], class: x[4] ? 'ana' : null }, g); if (x[0]) simgeli(b, x[0], x[2]); else b.textContent = x[2]; b.onclick = x[3]; }); return B; }
    function sure(sn, bitti) { const n = K.no, t0 = performance.now(); K.cub.style.visibility = ''; cancelAnimationFrame(cer); (function kare() { if (n !== K.no) return; const k = Math.max(0, sn - (performance.now() - t0) / 1000), y = k / sn; K.dolu.style.transform = 'scaleX(' + y + ')'; K.cub.className = 'sure' + (y < .15 ? ' bitti' : y < .4 ? ' az' : ''); K.saat.textContent = Math.ceil(k) + ' sn'; if (k <= 0) bitti(); else cer = requestAnimationFrame(kare); })(); }
    /* R: [{ x: sözcük, p: puan, y: yazı|null }] */
    function bitir(R) {
      const p = K.p, en = o.en(K.d, K), d = K.d, gecti = p >= en * .8, var_ = d < o.dereceler.length - 1; sil(); kay.p = kay.p || {}; const once = kay.p[enAd(d)] || 0; if (p > (kay.p[enAd(d)] || 0)) kay.p[enAd(d)] = p; Depo.yaz(ANA, kay);
      bitisSimge(kok, p >= en, p >= en * .5, 'roket', once > 0 && p > once); h('h1', {}, kok, gecti ? 'Harika!' : p >= en * .5 ? 'Çok iyi!' : 'Güzel başlangıç!'); h('div', { class: 'buyukpuan' }, kok, p + ' puan'); rekorYaz(kok, once, p); h('p', {}, kok, o.dereceler[d].ad + ', en çok ' + en + ' puan alınabilirdi.' + (gecti && var_ ? ' Sıradaki dereceye hazırsın.' : !gecti ? ' ' + Math.ceil(en * .8) + ' puana ulaşınca sıradaki dereceyi dene.' : ''));
      const a = h('div', { class: 'satir' }, kok), g = function (ad, is, f, ana) { h('button', { 'data-is': is, class: ana ? 'ana' : null }, a, ad).onclick = f; }; if (gecti && var_) g('Sıradaki derece: ' + o.dereceler[d + 1].ad, 'ustder', function () { basla(d + 1); }, true); g('Yeniden oyna', 'yeni', function () { basla(d); }, !(gecti && var_)); g('Derece seç', 'derece', giris);
      const u = h('ul', {}, kok); R.forEach(function (r) { const l = h('li', {}, u), x = r.x; if (Kaynak.ses(x.h)) { const b = simgeli(h('button', { class: 'kucuk', 'aria-label': x.s + ' dinle' }, l), 'ses'); b.onclick = function () { cal(x); }; } const m = h('span', {}, l); h('b', { lang: o.dil }, m, x.s); h('small', {}, m, x.t); if (x.r) h('img', { src: x.r, alt: '' }, l); h('em', { class: r.p ? null : 'yok' }, l, r.p ? '+' + r.p : r.y || '0'); }); window.scrollTo(0, 0);
    }
    const tus = function (e) { if (K.tus && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) K.tus(e); }; document.addEventListener('keydown', tus);
    K.dis = { kutu: K, basla: basla, kapat: function () { sil(); document.removeEventListener('keydown', tus); }, geri: function () { if (!oyunda && kok.querySelector('.duzey')) return false; giris(); return true; } };
    giris(); return K;
  }
  return { h: h, kar: kar, rast: rast, bekle: bekle, ALF: ALF, LAT: LAT, sozcukler: sozcukler, havuz: havuz, net: net, ayri: ayri, cal: cal, klavye: klavye, kutu: kutu };
})();
