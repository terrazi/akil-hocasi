/* Cümle Diz: karışık verilen sözcükleri doğru sırayla yan yana dizme oyunu (kullanıcı isteği 25.12). Beş derece, puanlı.
   CumleDiz(kok, { dil, duzey:'a1', cumleler:{a1:[[cümle, Türkçe, karma, ilkTaş]…]}, ses:karma=>, simdiki:'a1' })
   Gürcücede sözcük sırası serbest olduğundan hedef her zaman DUYULAN sıradır; ses orada hep ücretsizdir. */
function CumleDiz(kok, V) {
  const ka = V.dil === 'ka', ANA = 'cumlediz_' + V.dil, TUR = 5, TAM = 10;
  const DER = [
    { ad: 'Isınma', acik: '3 sözcük, cümle okunur', en: 3, cok: 3, oku: true },
    { ad: 'Kolay', acik: '4 sözcük, cümle okunur', en: 4, cok: 4, oku: true },
    { ad: 'Orta', acik: ka ? '5–6 sözcük, cümle okunur' : '5–6 sözcük, dinlersen 2 puan eksilir', en: 5, cok: 6 },
    { ad: 'Zor', acik: ka ? '7 ve daha çok sözcük' : '7 ve daha çok sözcük, dinlersen 2 puan eksilir', en: 7, cok: 10 },
    { ad: 'Usta', acik: 'Uzun cümle, 2 fazla sözcük, süreli', en: 6, cok: 10, fazla: 2, sure: 6 }
  ];
  const DZ = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'].filter(function (k) { return (V.cumleler[k] || []).length >= TUR; });
  let kayit = Depo.al(ANA) || {}, dz = DZ.indexOf(kayit.dz) >= 0 ? kayit.dz : DZ.indexOf(V.simdiki) >= 0 ? V.simdiki : DZ[0], der = 0, liste = [], sira = 0, sonuc = [], T = null, cer = 0;
  kok.classList.add('sy', 'cd');
  function h(ad, o, ust, yazi) { const e = document.createElement(ad); for (const k in o || {}) if (o[k] != null) e.setAttribute(k, o[k]); if (yazi != null) e.textContent = yazi; if (ust) ust.append(e); return e; }
  function kar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  const SON = /[.!?]+$/, sozler = function (x) { const w = x[0].replace(SON, '').split(' '); if (x[3]) w[0] = x[3]; return w; }, esit = function (a, b) { return a.toLowerCase() === b.toLowerCase(); };
  const adet = function (x) { return x[0].split(' ').length; }, uyar = function (D) { return function (x) { const n = adet(x); return n >= D.en && n <= D.cok; }; };
  /* seçilen düzeyde yeterli cümle yoksa komşu düzeylerden tamamlanır */
  function uygun(D) { const i = DZ.indexOf(dz); let L = V.cumleler[dz].filter(uyar(D)); for (let u = 1; L.length < TUR * 2 && u < DZ.length; u++) [DZ[i - u], DZ[i + u]].forEach(function (k) { if (k && L.length < TUR * 2) L = L.concat(V.cumleler[k].filter(uyar(D))); }); return L; }
  const enIyi = function (d) { return (kayit.p || {})[dz + d]; };

  function giris() {
    birak(); kok.textContent = ''; h('h1', {}, kok, 'Cümle Diz'); h('p', {}, kok, ka ? 'Cümleyi dinle. Karışık sözcükleri duyduğun sırayla yan yana diz.' : 'Karışık sözcükleri doğru sırayla yan yana dizip cümleyi kur.');
    if (DZ.length > 1) { const s = h('div', { class: 'dzsec', role: 'group', 'aria-label': 'Cümlelerin düzeyi' }, kok); DZ.forEach(function (k) { const b = h('button', { 'data-dz': k, 'aria-pressed': String(k === dz) }, s, k.toUpperCase()); b.onclick = function () { dz = kayit.dz = k; Depo.yaz(ANA, kayit); giris(); }; }); }
    const d = h('div', { class: 'duzey' }, kok); DER.forEach(function (x, i) { const b = h('button', { 'data-d': i }, d); dereceSimge(b, x.ad); h('b', {}, b, x.ad); const p = enIyi(i); if (p != null) h('em', { 'aria-label': 'en iyi ' + p + ' puan' }, b, p + ' / ' + TUR * TAM); h('span', {}, b, x.acik); b.onclick = function () { der = i; basla(); }; });
    if (kayit.toplam) h('p', { class: 'toplam' }, kok, 'Bu oyunda topladığın puan: ' + kayit.toplam);
  }
  function basla(s) { liste = s || kar(uygun(DER[der])).slice(0, TUR); sira = 0; sonuc = []; tur(); }
  const puanTop = function () { return sonuc.reduce(function (t, s) { return t + s.p; }, 0); };

  function tur() {
    birak(); kok.textContent = ''; const D = DER[der], x = liste[sira], W = sozler(x);
    T = { x: x, W: W, hata: 0, dinledi: false, kilit: 0, bitti: false, son: performance.now(), basladi: false }; const k = T;
    const u = h('div', { class: 'ust' }, kok); h('span', {}, u, (sira + 1) + ' / ' + liste.length + ' · ' + D.ad); T.cubuk = h('div', { class: 'sure' }, u); T.dolu = h('i', {}, T.cubuk); if (!D.sure) T.cubuk.style.visibility = 'hidden'; T.saat = h('span', { class: 'sn' }, u); T.skor = h('b', { 'data-is': 'skor' }, u, puanTop() + ' puan');
    T.kalan = T.toplam = D.sure ? (W.length * D.sure + 8) * 1000 : 0;
    const s = h('div', { class: 'anlami' }, kok), ses = V.ses(x[2]); if (ses) { T.ses = h('button', { class: 'ses', 'data-is': 'dinle', 'aria-label': 'Cümleyi dinle' }, s); simgeli(T.ses, 'ses'); T.ses.onclick = function () { if (!T.bitti && !D.oku && !ka && !T.dinledi && !T.hata) { T.dinledi = true; ilet('Dinledin: 2 puan eksildi.'); } oku(); }; } h('p', {}, s, x[1]);
    T.dz = h('div', { class: 'satirda', 'data-is': 'satir', role: 'group', 'aria-label': 'Kurduğun cümle' }, kok); T.nok = h('span', { class: 'nok', 'aria-hidden': 'true' }, T.dz, (x[0].match(SON) || [''])[0]); T.im = h('i', { class: 'im' });
    T.ileti = h('div', { class: 'ileti', 'aria-live': 'polite' }, kok, D.fazla ? 'Dikkat: ' + D.fazla + ' sözcük fazladan, onları kullanma.' : 'Sözcüklere dokun ya da sürükle.');
    T.hav = h('div', { class: 'tasl' }, kok); let F = []; if (D.fazla) { const H = kar(V.cumleler[dz]); for (let i = 0; F.length < D.fazla && i < H.length; i++) { const w = kar(sozler(H[i]).slice(1)).find(function (w) { return !/[,A-Z0-9]/.test(w) && w.length > 1 && !W.concat(F).some(function (y) { return esit(y.replace(/,$/, ''), w); }); }); if (w) F.push(w); } }
    let L = kar(W.concat(F)); for (let i = 0; i < 12 && L.join(' ').indexOf(W.slice(0, 2).join(' ')) === 0; i++) L = kar(W.concat(F));
    L.forEach(function (w) { tasiyici(h('button', { class: 'tas', lang: V.dil, 'data-w': w }, T.hav, w)); });
    T.dug = h('div', { class: 'satir' }, kok); T.den = h('button', { class: 'ana', 'data-is': 'denetle' }, T.dug, 'Denetle'); T.den.onclick = denetle; const g = function (sm, ad, is, f) { simgeli(h('button', { 'data-is': is }, T.dug), sm, ad).onclick = f; };
    g('yeniden', 'Boşalt', 'bosalt', function () { if (!T.bitti) taslar().slice(T.kilit).forEach(cikar); }); g('gec', 'Geç', 'gec', function () { sonuc.push({ x: T.x, p: 0 }); ileri(); }); g('kapat', 'Bitir', 'cik', giris);
    durum(); saat(); if (D.sure) cer = requestAnimationFrame(kare); if (D.oku || ka) setTimeout(function () { if (T === k) oku(); }, 250);
  }
  function oku() { return Ses.cal('c:' + T.x[2], V.ses(T.x[2])); }
  function ilet(t, c) { T.ileti.textContent = t; T.ileti.className = 'ileti ' + (c || ''); }
  function saat() { if (!T.toplam) return; const o = Math.max(0, T.kalan) / T.toplam; T.dolu.style.transform = 'scaleX(' + o + ')'; T.cubuk.className = 'sure' + (o <= 0 ? ' bitti' : o < .3 ? ' az' : ''); T.saat.textContent = Math.ceil(Math.max(0, T.kalan) / 1000) + ' sn'; }
  function kare(t) { if (!T) return; const dt = Math.min(100, t - T.son); T.son = t; if (T.basladi && !T.bitti && !document.hidden) { const o = T.kalan; T.kalan -= dt; saat(); if (o > 0 && T.kalan <= 0) ilet('Süre doldu, puanın yarıya iner. Yine de cümleyi bitir!', 'uyari'); } cer = requestAnimationFrame(kare); }

  /* ---- taş taşıma ---- */
  const taslar = function () { return Array.from(T.dz.querySelectorAll('.tas')); };
  function durum() { const n = taslar().length; T.den.disabled = n !== T.W.length; T.dz.classList.toggle('bos', !n); }
  function koy(b, once) { if (T.bitti || b.dataset.kilit) return; T.basladi = true; const L = taslar(); if (once && L.indexOf(once) < T.kilit) once = L[T.kilit] || null; T.dz.insertBefore(b, once || T.nok); durum(); }
  function cikar(b) { if (T.bitti || b.dataset.kilit) return; T.hav.append(b); durum(); }
  function dokun(b) { if (b.parentNode === T.hav) koy(b); else cikar(b); }
  /* bırakılacak yer: satırda imlecin sağında kalan ilk taş; satır dışında null */
  function yer(x, y, b) { const r = T.dz.getBoundingClientRect(); if (x < r.left - 30 || x > r.right + 30 || y < r.top - 34 || y > r.bottom + 34) return null; const o = taslar().filter(function (t) { return t !== b; }).find(function (t) { const q = t.getBoundingClientRect(); return y < q.top - 4 || y <= q.bottom + 5 && x < q.left + q.width / 2; }); return o || T.nok; }
  function tasiyici(b) {
    let bas = null, surdu = false, son = -1e9;
    b.addEventListener('pointerdown', function (e) { if (T.bitti || b.dataset.kilit || e.button) return; bas = [e.clientX, e.clientY]; surdu = false; try { b.setPointerCapture(e.pointerId); } catch (x) { } });
    b.addEventListener('pointermove', function (e) {
      if (!bas) return; const dx = e.clientX - bas[0], dy = e.clientY - bas[1]; if (!surdu && Math.hypot(dx, dy) < 7) return; surdu = true; b.classList.add('tasi'); b.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      const o = yer(e.clientX, e.clientY, b); T.dz.classList.toggle('ustte', !!o); T.dz.querySelectorAll('.once').forEach(function (z) { z.classList.remove('once'); }); if (o) o.classList.add('once');
    });
    const birakti = function (e) { if (!bas) return; bas = null; b.classList.remove('tasi'); b.style.transform = ''; if (!T) return; T.dz.classList.remove('ustte'); T.dz.querySelectorAll('.once').forEach(function (z) { z.classList.remove('once'); }); if (!surdu) return; son = performance.now(); if (e.type === 'pointercancel') return; const o = yer(e.clientX, e.clientY, b); if (o) koy(b, o === T.nok ? null : o); else cikar(b); };
    b.addEventListener('pointerup', birakti); b.addEventListener('pointercancel', birakti); b.addEventListener('click', function () { if (performance.now() - son > 250) dokun(b); });
  }
  function tus(e) { if (!T || T.bitti || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Backspace') { const L = taslar(); if (L.length > T.kilit) { e.preventDefault(); cikar(L[L.length - 1]); } } else if (e.key === 'Enter' && !/BUTTON/.test(e.target.tagName || '') && !T.den.disabled) denetle(); }
  document.addEventListener('keydown', tus);

  function denetle() {
    const k = T, L = taslar(); if (T.bitti || L.length !== T.W.length) return; let i = 0; while (i < L.length && esit(L[i].dataset.w, T.W[i])) i++;
    L.slice(0, i).forEach(function (b) { b.classList.add('dogru'); b.dataset.kilit = 1; b.disabled = true; }); T.kilit = i; if (i === L.length) return kazandi();
    T.hata++; const Y = L.slice(i); Y.forEach(function (b) { b.classList.add('yanlis'); b.disabled = true; }); T.den.disabled = true;
    ilet((i ? 'Baştan ' + i + ' sözcük doğru. Kalanını yeniden diz.' : 'İlk sözcük başka. Bir daha dene.') + (!ka && !DER[der].oku && T.ses ? ' İstersen dinle.' : ''), 'uyari'); if (ka || DER[der].oku) oku();
    setTimeout(function () { if (T !== k) return; Y.forEach(function (b) { b.classList.remove('yanlis'); b.disabled = false; T.hav.append(b); }); durum(); }, 1000);
  }
  function kazandi() {
    T.bitti = true; let p = Math.max(2, TAM - 3 * T.hata - (T.dinledi ? 2 : 0)); if (T.toplam && T.kalan <= 0) p = Math.ceil(p / 2); sonuc.push({ x: T.x, p: p }); kayit.toplam = (kayit.toplam || 0) + p; Depo.yaz(ANA, kayit); T.skor.textContent = puanTop() + ' puan'; T.hav.style.display = 'none'; T.dz.classList.add('tamam');
    ilet((p === TAM ? 'Harika, ilk seferde!' : 'Doğru sıraladın!') + ' +' + p + ' puan', 'iyi'); T.dug.textContent = ''; const b = h('button', { class: 'ana', 'data-is': 'sonraki' }, T.dug, sira + 1 < liste.length ? 'Sonraki cümle' : 'Sonucu gör'); b.onclick = ileri; b.focus({ preventScroll: true }); oku();
  }
  function ileri() { sira++; if (sira < liste.length) tur(); else son(); }
  function son() {
    birak(); kok.textContent = ''; const top = puanTop(), en = liste.length * TAM, once = liste.length === TUR ? enIyi(der) || 0 : 0; if (liste.length === TUR && top > (enIyi(der) || 0)) { kayit.p = kayit.p || {}; kayit.p[dz + der] = top; Depo.yaz(ANA, kayit); }
    const gecti = top >= en * .8, var_ = der < DER.length - 1; bitisSimge(kok, top >= en, top >= en * .5, 'roket', once > 0 && top > once); h('h1', {}, kok, gecti ? 'Harika!' : top >= en * .5 ? 'Çok iyi!' : 'Güzel başlangıç!'); h('div', { class: 'buyukpuan' }, kok, top + ' puan'); rekorYaz(kok, once, top); h('p', {}, kok, dz.toUpperCase() + ' · ' + DER[der].ad + ', en çok ' + en + ' puan alınabilirdi.' + (gecti && var_ ? ' Sıradaki dereceye hazırsın.' : !gecti ? ' ' + en * .8 + ' puana ulaşınca sıradaki dereceyi dene.' : ''));
    const u = h('ul', {}, kok); sonuc.forEach(function (s) { const l = h('li', {}, u), ses = V.ses(s.x[2]); if (ses) { const b = simgeli(h('button', { class: 'kucuk', 'aria-label': 'Dinle' }, l), 'ses'); b.onclick = function () { Ses.cal('c:' + s.x[2], ses); }; } const m = h('span', {}, l); h('b', { lang: V.dil }, m, s.x[0]); h('small', { style: 'display:block' }, m, s.x[1]); h('em', {}, l, s.p ? '+' + s.p : 'geçildi'); });
    const a = h('div', { class: 'satir' }, kok), g = function (ad, is, f, ana) { h('button', { 'data-is': is, class: ana ? 'ana' : '' }, a, ad).onclick = f; };
    if (gecti && var_) g('Sıradaki derece: ' + DER[der + 1].ad, 'ust', function () { der++; basla(); }, true); g('Yeni beş cümle', 'yeni', function () { basla(); }, !(gecti && var_)); g('Derece seç', 'derece', giris);
  }
  function birak() { cancelAnimationFrame(cer); Ses.dur(); T = null; }
  giris();
  return { durum: function () { return T; }, basla: function (d, s) { der = d; basla(s); }, uygun: function (d) { return uygun(DER[d]); }, dereceler: DER, kapat: function () { birak(); document.removeEventListener('keydown', tus); kok.textContent = ''; }, geri: function () { if (!T && kok.querySelector('.duzey')) return false; giris(); return true; } };
}
