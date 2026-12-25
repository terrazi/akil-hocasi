/* Adam Asmaca (balonlu): harf harf tahmin. Asılan kimse yok; her yanlışta sekiz balondan biri patlar.
   AdamAsmaca(kok, { dil, sozcuk: L, harfSes }) */
function AdamAsmaca(kok, V) {
  const h = OY.h, dil = V.dil, ka = dil === 'ka', TUR = 5, BALON = 8, TAM = 10;
  const DER = [
    { ad: 'Isınma', acik: 'Resimli kısa sözcükler, ilk harf hazır', resim: true, en: 3, cok: 5, ilk: true, anlam: true },
    { ad: 'Kolay', acik: 'Türkçesi görünür', en: 3, cok: 6, anlam: true },
    { ad: 'Orta', acik: 'Daha uzun sözcükler, Türkçesi görünür', en: 5, cok: 9, anlam: true },
    { ad: 'Zor', acik: 'Türkçesi ipucu ile açılır', en: 5, cok: 10 },
    { ad: 'Usta', acik: 'Uzun ve ileri düzey sözcükler', en: 7, cok: 11 }
  ]; let T = null;
  const K = OY.kutu(kok, { is: 'balon', dil: dil, ad: 'Adam Asmaca', acik: 'Sözcüğü harf harf bul. Her yanlış harfte bir balon patlar. Sekiz balon bitmeden sözcüğü tamamla.', dereceler: DER, en: function () { return TUR * TAM; }, basla: basla });
  function basla() { const D = DER[K.d]; T = { L: OY.ayri(OY.havuz(V.sozcuk, dil, K.d, { tek: true, resim: D.resim, en: D.en, cok: D.cok }), TUR), i: 0, R: [] }; tur(); }
  function tur() {
    const D = DER[K.d], x = T.L[T.i], a = K.alan; a.textContent = ''; Ses.dur(); K.ust((T.i + 1) + ' / ' + T.L.length + ' · ' + D.ad); T.x = x; T.H = Array.from(x.s); T.acik = {}; T.yan = 0; T.ip = false; T.bitti = false;
    const g = h('div', { class: 'balonlar', role: 'img' }, a); T.g = g; T.B = []; for (let i = 0; i < BALON; i++) T.B.push(h('img', { src: Kaynak.resim(i % 2 ? 'foto/balon-sari' : 'foto/balon-mavi'), alt: '', draggable: 'false' }, g));
    T.an = h('div', { class: 'ipk' }, a); if (D.resim && x.r) h('img', { src: x.r, alt: '', draggable: 'false' }, T.an); T.tr = h('p', {}, T.an, D.anlam ? x.t : T.H.length + ' harfli bir sözcük');
    T.k = h('div', { class: 'kut', lang: dil }, a); T.k.style.setProperty('--n', T.H.length); T.K = T.H.map(function () { return h('span', {}, T.k); });
    K.il = h('div', { class: 'ileti', 'aria-live': 'polite' }, a, 'Bir harf seç.'); T.kl = OY.klavye(a, dil, dene); T.alt = h('div', {}, a);
    const L = [['gec', 'gec', 'Geç', function () { if (!T.bitti) son(false, true); }], ['kapat', 'cik', 'Bitir', K.giris]]; if (!D.anlam) L.unshift(['ampul', 'ipucu', 'İpucu', ipucu]); T.dg = K.dugmeler(T.alt, L);
    if (D.ilk) { const c = T.H[0]; T.acik[c] = 1; T.kl.B[c].disabled = true; T.kl.B[c].className = 'var'; } yaz(); sayac(); K.tus = function (e) { const c = e.key.toLowerCase(); if (T.bitti) { if (e.key === 'Enter') { e.preventDefault(); ileri(); } return; } if (T.kl.B[c]) { e.preventDefault(); dene(c); } };
  }
  function sayac() { T.g.setAttribute('aria-label', (BALON - T.yan) + ' balon kaldı'); }
  function yaz() { T.K.forEach(function (e, i) { const c = T.H[i]; if (T.acik[c]) e.textContent = c; e.classList.toggle('dolu', !!T.acik[c]); }); T.k.setAttribute('aria-label', T.H.map(function (c) { return T.acik[c] ? c : 'boş'; }).join(' ')); }
  function dene(c) {
    if (T.bitti || T.kl.B[c].disabled) return; const b = T.kl.B[c]; b.disabled = true; const s = ka && V.harfSes ? V.harfSes(c) : null; if (s) Ses.cal('h:' + c, s);
    if (T.H.indexOf(c) >= 0) { T.acik[c] = 1; b.className = 'var'; yaz(); K.ilet('Evet, bu harf var.', 'iyi'); if (T.H.every(function (z) { return T.acik[z]; })) son(true); }
    else { b.className = 'yok'; T.B[BALON - 1 - T.yan].classList.add('pat'); T.yan++; sayac(); const k = BALON - T.yan; K.ilet(k ? 'Bu harf yok. ' + k + ' balon kaldı.' : 'Balonlar bitti.', 'uyari'); if (!k) son(false); }
  }
  function ipucu() { if (T.bitti || T.ip) return; T.ip = true; T.tr.textContent = T.x.t; T.dg.ipucu.disabled = true; K.ilet('Türkçesi açıldı, 2 puan eksildi.'); }
  function son(ok, gec) {
    T.bitti = true; const p = ok ? Math.max(2, TAM - T.yan - (T.ip ? 2 : 0)) : 0; T.R.push({ x: T.x, p: p, y: gec ? 'geçildi' : 'bulunamadı' }); K.puan(p); T.K.forEach(function (e, i) { if (!T.acik[T.H[i]]) { e.textContent = T.H[i]; e.classList.add('sonra'); } }); T.k.classList.toggle('tamam', ok); T.tr.textContent = T.x.t; if (T.x.r && !T.an.querySelector('img')) T.an.prepend(h('img', { src: T.x.r, alt: '' }));
    K.ilet(ok ? (p === TAM ? 'Harika, hiç balon patlamadı!' : 'Buldun!') + ' +' + p + ' puan' : 'Doğrusu yukarıda. Bir dahaki sefere!', ok ? 'iyi' : 'uyari'); T.kl.el.hidden = true; T.alt.textContent = ''; const L = [[null, 'sonraki', T.i + 1 < T.L.length ? 'Sonraki sözcük' : 'Sonucu gör', ileri, true]]; if (Kaynak.ses(T.x.h)) L.unshift(['ses', 'dinle', 'Dinle', function () { OY.cal(T.x); }]); K.dugmeler(T.alt, L); K.sonra(function () { OY.cal(T.x); }, ka ? 650 : 250);
  }
  function ileri() { T.i++; if (T.i < T.L.length) tur(); else K.bitir(T.R); }
  K.dis.durum = function () { return T; }; K.dis.dene = dene; return K.dis;
}
