/* Duy ve Diz: okunan sözcüğü, harfleri kutucuklara sürükleyip bırakarak (ya da dokunarak, klavyeyle) yazma oyunu. Beş derece.
   DuyDiz(kok, { dil:'en'|'ka', sozcuk:[{s,t,r}], sozSes:s=>, harfSes:h=> }) */
function DuyDiz(kok, V) {
  const ka = V.dil === 'ka', KARISAN = ka ? ['კქყ', 'ტთდ', 'პფბ', 'ცძწ', 'ჩჭჯ', 'ხღჰ', 'სშზჟ', 'უოვ', 'იეა', 'ლრ', 'მნ', 'გღკ'] : ['aeu', 'eia', 'ouw', 'iye', 'ckq', 'fv', 'bp', 'gj', 'sz', 'dt', 'mn', 'lr', 'vw', 'hn'];
  const ALF = ka ? 'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ' : 'abcdefghijklmnoprstuvwy';
  /* derece: sözcüğün harf sayısı (en–cok), alttaki harflerin sözcüğe oranı (kat; kullanıcı 25.12: en az 2), en az harf (taban), ilk harf hazır mı, süre (harf başına sn) */
  const DER = [
    { ad: 'Isınma', acik: 'Kısa sözcükler, ilk harf hazır, 2 kat harf', en: 2, cok: ka ? 4 : 3, kat: 2, taban: 6, ilk: true },
    { ad: 'Kolay', acik: 'Kısa sözcükler, 2 kat harf', en: ka ? 3 : 4, cok: ka ? 5 : 4, kat: 2, taban: 8 },
    { ad: 'Orta', acik: '5–6 harf, 2 kattan çok harf', en: 5, cok: 6, kat: 2.2 },
    { ad: 'Zor', acik: '7 ve daha çok harf, 2 kattan çok harf', en: 7, cok: 99, kat: 2.2 },
    { ad: 'Usta', acik: '5 ve daha çok harf, 2,5 kat harf, süreli', en: 5, cok: 99, kat: 2.5, sure: 6 }
  ];
  let der = 0, liste = [], sira = 0, sonuc = [], T = null, cer = 0, kayit = {}, ipucuAcik = true; const ANA = 'duydiz_' + V.dil;
  kayit = Depo.al(ANA) || {};
  ipucuAcik = kayit.ipucu !== 0;
  kok.classList.add('sy', 'dd');
  function h(ad, o, ust, yazi) { const e = document.createElement(ad); for (const k in o || {}) e.setAttribute(k, o[k]); if (yazi != null) e.textContent = yazi; if (ust) ust.append(e); return e; }
  function kar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  const yildiz = function (n) { return '★★★'.slice(0, n) + '<i>' + '★★★'.slice(n) + '</i>'; }, harfler = function (s) { return Array.from(s); };
  function uygun(d) { return V.sozcuk.filter(function (x) { const n = harfler(x.s).length; return n >= d.en && n <= d.cok && harfler(x.s).every(function (c) { return ALF.indexOf(c) >= 0 || !ka && c >= 'a' && c <= 'z'; }); }); }

  function giris() {
    birak(); kok.textContent = ''; h('h1', {}, kok, 'Duy ve Diz'); h('p', {}, kok, 'Resme bak, sözcüğü dinle. Harfleri kutucuklara sürükleyip bırakarak yaz. Harfe dokunman da yeter.');
    const d = h('div', { class: 'duzey' }, kok); DER.forEach(function (x, i) { const b = h('button', { 'data-d': i }, d); dereceSimge(b, x.ad); h('b', {}, b, x.ad); if (kayit[i] != null) h('em', { class: 'yildiz', 'aria-label': 'en iyi ' + kayit[i] + ' yıldız', style: 'font-style:normal' }, b, '★ ' + kayit[i] + '/15'); h('span', {}, b, x.acik); b.onclick = function () { der = i; basla(); }; });
  }
  function basla(s) { liste = s || kar(uygun(DER[der])).slice(0, 5); sira = 0; sonuc = []; tur(); }

  function tur() {
    birak(); kok.textContent = ''; const D = DER[der], x = liste[sira], L = harfler(x.s);
    T = { x: x, L: L, hata: 0, bitti: false, son: performance.now(), basladi: false }; const k = T;
    const ust = h('div', { class: 'ust' }, kok); h('span', {}, ust, (sira + 1) + ' / ' + liste.length + ' · ' + D.ad); T.cubuk = h('div', { class: 'sure' }, ust); T.dolu = h('i', {}, T.cubuk); T.saat = h('b', {}, ust);
    T.kalan = T.toplam = D.sure ? (L.length * D.sure + 6) * 1000 : 0; if (!D.sure) { T.cubuk.style.visibility = 'hidden'; }
    T.dinle = h('div', { class: 'dinle' }, kok); T.ses = h('button', { class: 'ana ses', 'data-is': 'dinle', 'aria-label': 'Sözcüğü dinle' }, T.dinle); simgeli(T.ses, 'ses'); T.ses.onclick = oku; if (ipucuAcik) resim();
    T.kut = h('div', { class: 'kutular', role: 'group', 'aria-label': L.length + ' harflik yer' }, kok); T.kut.style.setProperty('--n', L.length); T.K = L.map(function (c, i) { return h('div', { class: 'kutu', 'data-i': i }, T.kut); });
    T.ileti = h('div', { class: 'ileti', 'aria-live': 'polite' }, kok, 'Dinle ve harfleri yerleştir.'); T.hav = h('div', { class: 'havuz' }, kok); if (Math.ceil(L.length * D.kat) > 12) T.hav.classList.add('cok');
    /* şaşırtma harfleri önce sözcüktekilere benzeyenlerden */
    const adet = Math.max(D.taban || 0, Math.ceil(L.length * D.kat)) - L.length; let F = []; kar(L).forEach(function (c) { KARISAN.forEach(function (g) { if (g.indexOf(c) >= 0) harfler(g).forEach(function (b) { if (L.indexOf(b) < 0 && F.indexOf(b) < 0) F.push(b); }); }); }); F = kar(F).concat(kar(harfler(ALF)).filter(function (c) { return L.indexOf(c) < 0 && F.indexOf(c) < 0; })); while (F.length < adet) F = F.concat(kar(harfler(ALF))); F = F.slice(0, adet);
    let sirali = kar(L.concat(F)); for (let t = 0; t < 9 && L.length > 2 && sirali.join('').indexOf(x.s) >= 0; t++) sirali = kar(L.concat(F));
    sirali.forEach(function (c) { const b = h('button', { class: 'tas', lang: V.dil, 'data-c': c }, T.hav, c); tasiyici(b); });
    if (D.ilk && L.length > 2) { const b = bul(L[0]); T.K[0].append(b); kilitle(b); }
    T.dug = h('div', { class: 'satir dort' }, kok); const dg = function (sm, ad, is, f) { simgeli(h('button', { 'data-is': is }, T.dug), sm, ad).onclick = f; };
    dg('ampul', '', 'ipucu', ipucu); ipucuYaz(); dg('yeniden', 'Boşalt', 'bosalt', function () { if (!T.bitti) T.K.forEach(function (q) { geri(q.firstChild); }); }); dg('gec', 'Geç', 'gec', function () { sonuc.push({ x: T.x, y: 0 }); ileri(); }); dg('kapat', 'Bitir', 'cik', giris);
    saat(); if (D.sure) cer = requestAnimationFrame(kare); oku().then(function () { if (T === k && !T.basladi) setTimeout(function () { if (T === k && !T.basladi) oku(); }, 1300); });
  }
  function oku() { return Ses.cal('k:' + T.x.s, V.sozSes(T.x.s)); }
  function resim() { if (T.gor) return; const d = T.gor = h('div', {}, T.dinle); if (T.x.r) h('img', { src: T.x.r, alt: '' }, d); h('small', { style: 'display:block;text-align:center' }, d, T.x.t); }
  function ilet(t, c) { T.ileti.textContent = t; T.ileti.className = 'ileti ' + (c || ''); }
  function saat() { if (!T.toplam) return; const o = Math.max(0, T.kalan) / T.toplam; T.dolu.style.transform = 'scaleX(' + o + ')'; T.cubuk.className = 'sure' + (o <= 0 ? ' bitti' : o < .3 ? ' az' : ''); T.saat.textContent = Math.ceil(Math.max(0, T.kalan) / 1000) + ' sn'; }
  function kare(t) { if (!T) return; const dt = Math.min(100, t - T.son); T.son = t; if (T.basladi && !T.bitti && !document.hidden) { const o = T.kalan; T.kalan -= dt; saat(); if (o > 0 && T.kalan <= 0) ilet('Süre doldu. Olsun, sözcüğü bitir!', 'uyari'); } cer = requestAnimationFrame(kare); }

  /* ---- taş taşıma ---- */
  const bul = function (c) { return Array.from(T.hav.children).find(function (b) { return b.dataset.c === c; }); };
  function kilitle(b) { b.classList.add('dogru'); b.dataset.kilit = 1; b.disabled = true; }
  function geri(b) { if (b && !b.dataset.kilit) T.hav.append(b); }
  function bosKutu() { return T.K.find(function (q) { return !q.firstChild; }); }
  function koy(b, q) {
    if (T.bitti || b.dataset.kilit) return; T.basladi = true; const eski = q.firstChild, nereden = b.parentNode; if (eski === b) return; if (eski && eski.dataset.kilit) { geri(b); return; }
    if (eski) { if (nereden.classList.contains('kutu')) nereden.append(eski); else T.hav.append(eski); } q.append(b); if (ka && V.harfSes && bosKutu()) Ses.cal('h:' + b.dataset.c, V.harfSes(b.dataset.c)); ilet(''); if (!bosKutu()) denetle();
  }
  function dokun(b) { if (T.bitti || b.dataset.kilit) return; if (b.parentNode === T.hav) { const q = bosKutu(); if (q) koy(b, q); } else geri(b); }
  function hedef(x, y) { let en = null, eu = 1e9; T.K.forEach(function (q) { const r = q.getBoundingClientRect(), u = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2); if (u < eu) { eu = u; en = q; } }); const r = en.getBoundingClientRect(); return eu < Math.max(46, r.width) ? en : null; }
  function tasiyici(b) {
    let bas = null, surdu = false, son = -1e9;
    b.addEventListener('pointerdown', function (e) { if (T.bitti || b.dataset.kilit || e.button) return; bas = [e.clientX, e.clientY]; surdu = false; try { b.setPointerCapture(e.pointerId); } catch (x) { } });
    b.addEventListener('pointermove', function (e) { if (!bas) return; const dx = e.clientX - bas[0], dy = e.clientY - bas[1]; if (!surdu && Math.hypot(dx, dy) < 7) return; surdu = true; b.classList.add('tasi'); b.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; const q = hedef(e.clientX, e.clientY); T.K.forEach(function (z) { z.classList.toggle('ust', z === q && !(z.firstChild && z.firstChild.dataset.kilit)); }); });
    const birakti = function (e) { if (!bas) return; bas = null; b.classList.remove('tasi'); b.style.transform = ''; if (!T) return; T.K.forEach(function (z) { z.classList.remove('ust'); }); if (!surdu) return; son = performance.now(); if (e.type === 'pointercancel') return; const q = hedef(e.clientX, e.clientY); if (q) koy(b, q); else geri(b); };
    b.addEventListener('pointerup', birakti); b.addEventListener('pointercancel', birakti); b.addEventListener('click', function () { if (performance.now() - son > 250) dokun(b); });
  }
  function tus(e) {
    if (!T || T.bitti || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Backspace') { const d = T.K.filter(function (q) { return q.firstChild && !q.firstChild.dataset.kilit; }).pop(); if (d) { e.preventDefault(); geri(d.firstChild); } return; }
    const c = ka ? e.key : e.key.toLowerCase(); if (Array.from(c).length !== 1) return; const b = bul(c); if (b) { e.preventDefault(); dokun(b); }
  }
  document.addEventListener('keydown', tus);

  function denetle() {
    const k = T, Y = []; T.K.forEach(function (q, i) { const b = q.firstChild; if (b.dataset.c === T.L[i]) kilitle(b); else Y.push(b); });
    if (!Y.length) return kazandi(); T.hata++; Y.forEach(function (b) { b.classList.add('yanlis'); b.disabled = true; }); ilet(Y.length === 1 ? 'Bir harf yerinde değil. Bir daha dinle.' : Y.length + ' harf yerinde değil. Bir daha dinle.', 'uyari'); oku();
    setTimeout(function () { if (T !== k) return; Y.forEach(function (b) { b.classList.remove('yanlis'); b.disabled = false; T.hav.append(b); }); }, 900);
  }
  /* ipucu = sözcüğün resmi ve Türkçesi; kullanıcı kapatıp açabilir, seçim sonraki sözcüklerde de geçerli */
  function ipucuYaz() { const b = T.dug.querySelector('[data-is=ipucu]'); simgeli(b, 'ampul', ipucuAcik ? 'İpucunu kapat' : 'İpucunu aç'); b.setAttribute('aria-pressed', ipucuAcik); }
  function ipucu() {
    ipucuAcik = !ipucuAcik; kayit.ipucu = ipucuAcik ? 1 : 0; Depo.yaz(ANA, kayit);
    if (ipucuAcik) resim(); else if (T.gor) { T.gor.remove(); T.gor = null; } ipucuYaz();
  }
  function kazandi() {
    T.bitti = true; const gec = T.toplam && T.kalan <= 0, c = T.hata, y = c === 0 && !gec ? 3 : c <= 2 && !gec ? 2 : 1; sonuc.push({ x: T.x, y: y }); resim(); T.hav.style.display = 'none'; ilet(y === 3 ? 'Harika, hepsi doğru!' : y === 2 ? 'Doğru yazdın!' : 'Sözcüğü tamamladın!', 'iyi');
    const s = h('div', { class: 'sonuc' }); h('span', { class: 'yildiz', role: 'img', 'aria-label': y + ' yıldız' }, s).innerHTML = yildiz(y); const b = h('button', { class: 'ana', 'data-is': 'sonraki' }, s, sira + 1 < liste.length ? 'Sonraki sözcük' : 'Sonucu gör'); b.onclick = ileri; T.dug.replaceWith(s); b.focus({ preventScroll: true }); oku();
  }
  function ileri() { sira++; if (sira < liste.length) tur(); else son(); }
  function son() {
    birak(); kok.textContent = ''; const top = sonuc.reduce(function (t, s) { return t + s.y; }, 0), en = liste.length * 3, once = liste.length === 5 ? kayit[der] || 0 : 0; if (liste.length === 5 && top > (kayit[der] || 0)) { kayit[der] = top; Depo.yaz(ANA, kayit); }
    const gecti = top >= en * .8, var_ = der < DER.length - 1; bitisSimge(kok, top >= en, top >= en * .5, 'roket', once > 0 && top > once); h('h1', {}, kok, gecti ? 'Harika!' : top >= en * .5 ? 'Çok iyi!' : 'Güzel başlangıç!'); rekorYaz(kok, once, top, 'yıldız'); h('p', {}, kok, (der + 1) + '. derece (' + DER[der].ad + '): ' + top + ' / ' + en + ' yıldız.' + (gecti && var_ ? ' Sıradaki dereceye hazırsın.' : !gecti ? ' 12 yıldız toplayınca sıradaki dereceyi dene.' : ''));
    const u = h('ul', {}, kok); sonuc.forEach(function (s) { const l = h('li', {}, u); if (s.x.r) h('img', { src: s.x.r, alt: '' }, l); const m = h('span', {}, l); h('b', { lang: V.dil }, m, s.x.s); m.append(' '); h('small', {}, m, s.x.t + (s.y ? '' : ' · geçildi')); const z = h('span', { class: 'yildiz' }, l); z.innerHTML = yildiz(s.y); z.style.flex = 'none'; });
    const a = h('div', { class: 'satir' }, kok), dg = function (ad, is, f, ana) { h('button', { 'data-is': is, class: ana ? 'ana' : '' }, a, ad).onclick = f; };
    if (gecti && var_) dg('Sıradaki derece: ' + DER[der + 1].ad, 'ust', function () { der++; basla(); }, true); dg('Yeni beş sözcük', 'yeni', function () { basla(); }, !(gecti && var_)); dg('Derece seç', 'derece', giris);
  }
  function birak() { cancelAnimationFrame(cer); Ses.dur(); T = null; }
  giris();
  return { durum: function () { return T; }, basla: function (d, s) { der = d; basla(s); }, uygun: function (d) { return uygun(DER[d]); }, dereceler: DER, kapat: function () { birak(); document.removeEventListener('keydown', tus); kok.textContent = ''; } };
}
