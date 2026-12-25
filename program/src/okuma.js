/* Oku ve dinle: sözcüğe dokununca okunur, Türkçesi altta görünür; hoparlöre dokununca cümle okunur ve Türkçesi açılır.
   Okuma(kok, T, V, o)  T: { ad, tr, dz, r, c: [[cümle, Türkçe]…], q: [{ s, d, y: […] }], bilgi }   o: { bitti(doğru, soru), sonraki(), yildiz: { al(biçim) → {madde, var}|null, koy(madde, v) } } */
function Okuma(kok, T, V, o) {
  const h = OY.h, dil = V.dil, RX = dil === 'ka' ? /[ა-ჰ]+(?:-[ა-ჰ]+)*/g : /[A-Za-z]+(?:['ʼ’-][A-Za-z]+)*/g, S = V.sozluk; let secili = null, calan = 0, no = 0, tr = Depo.al('okutr_' + dil) === 1;
  kok.className = 'ok5' + (o.sade ? ' sade5' : ''); const bas = h('header', { class: 'bas5' }, kok); if (T.r) h('img', { src: V.resim(T.r), alt: '', draggable: 'false' }, bas); const bt = h('div', {}, bas); parcala(h('h1', {}, bt), T.ad); if (T.tr) h('p', {}, bt, T.tr); h('small', {}, bt, T.dz.toUpperCase());
  function parcala(ust, t) { String(t).split(/(\{[^}]*\})/).forEach(function (p) { if (p[0] === '{') h('span', { lang: dil }, ust, p.slice(1, -1)); else if (p) ust.append(p); }); return ust; }
  const dg = h('div', { class: 'dug5' }, kok), bHep = h('button', { class: 'ana', 'data-is': 'hepsi' }, dg), bTr = h('button', { 'data-is': 'turkce' }, dg); bHep.onclick = function () { if (calan) dur(); else hepsi(0); }; bTr.onclick = function () { tr = !tr; Depo.yaz('okutr_' + dil, tr ? 1 : 0); durum(); };
  const g = h('div', { class: 'metin5' }, kok), C = T.c.map(function (c, i) {
    const s = h('div', { class: 'cum5', 'data-i': i }, g), ses = simgeli(h('button', { class: 'ses5', 'data-is': 'cumle', 'aria-label': (i + 1) + '. cümleyi dinle ve Türkçesini gör' }, s), 'ses'), p = h('p', { lang: dil }, h('div', {}, s)); const W = []; c[0].split(/(\s+)/).forEach(function (t) { if (!t.trim()) { p.append(t); return; } const g = h('span', { class: 'by5' }, p); let son = 0; t.replace(RX, function (w, yer) { if (yer > son) g.append(t.slice(son, yer)); const b = h('button', { class: 'w5', 'data-w': w }, g, w), k = W.length; b.onclick = function () { sozcuk(i, k); }; W.push(b); son = yer + w.length; return w; }); if (son < t.length) g.append(t.slice(son)); });   /* noktalama sözcükten kopmasın */
    const t = h('p', { class: 'tr5' }, p.parentNode, c[1]); ses.onclick = function () { dur(); if (!o.soru) s.classList.add('acik5'); cumle(i); }; return { e: s, W: W, t: t, ses: ses };
  });
  const alt = h('div', { class: 'alt5', role: 'status', hidden: '' }, kok);
  function durum() { kok.classList.toggle('tr-acik', tr); bTr.textContent = tr ? 'Türkçesini gizle' : 'Türkçesini göster'; bTr.setAttribute('aria-pressed', String(tr)); simgeli(bHep, calan ? 'durdur' : 'oynat', calan ? 'Durdur' : 'Baştan dinle'); }
  function isaret(i) { C.forEach(function (c, j) { c.e.classList.toggle('calan5', i === j); }); }
  function cumle(i) { isaret(i); const n = ++no, s = V.ses(T.c[i][0]); return Ses.cal('o:' + T.c[i][0], s).then(function (r) { if (n === no) isaret(-1); return s ? r : null; }); }
  function dur() { calan = 0; no++; Ses.dur(); isaret(-1); durum(); }
  async function hepsi(b) {
    kapatAlt(); const m = calan = Date.now() + Math.random(); durum();
    for (let i = b; i < C.length; i++) { const r = C[i].e.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 90) window.scrollBy({ top: r.top - innerHeight * .35, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); const s = await cumle(i); if (calan !== m) return; await OY.bekle(s === null ? 1400 : 420); if (calan !== m) return; }
    dur(); if (!T.q.length && o.bitti) o.bitti(0, 0);
  }
  /* ---- sözcük ---- */
  const bul = function (w) {
    const x = S[w] || S[w.toLowerCase()] || S[w.charAt(0).toUpperCase() + w.slice(1)]; if (x || dil === 'ka') return x; const m = w.match(/^(.+)['’ʼ]s$/), y = m && (S[m[1]] || S[m[1].toLowerCase()]); if (y) return [y[0] + ' (iyelik: -in, -nin)', m[1]]; return /^[A-Z]/.test(w) ? ['özel ad'] : null;
  };
  function obek(i, k) { const W = C[i].W.map(function (b) { return dil === 'en' ? b.dataset.w.toLowerCase().replace(/[’ʼ]/g, "'") : b.dataset.w; }); for (let n = 4; n > 1; n--) for (let a = Math.max(0, k - n + 1); a <= k && a + n <= W.length; a++) { const t = W.slice(a, a + n).join(' '); if (S[t]) return [t, S[t][0], a, n]; } return null; }
  function kapatAlt() { if (secili) secili.classList.remove('sec5'); kok.querySelectorAll('.ob5').forEach(function (b) { b.classList.remove('ob5'); }); secili = null; alt.hidden = true; }
  function sozcuk(i, k) {
    dur(); const b = C[i].W[k], w = b.dataset.w, x = bul(w), ob = obek(i, k); if (secili === b) { kapatAlt(); return; } kapatAlt(); secili = b; b.classList.add('sec5'); if (ob) for (let j = ob[2]; j < ob[2] + ob[3]; j++) C[i].W[j].classList.add('ob5');
    const ses = V.ses(w) || V.ses(w.toLowerCase()) || V.sozSes(w.toLowerCase()); Ses.cal('w:' + w, ses); alt.textContent = ''; alt.hidden = false;
    if (ses) { const s = simgeli(h('button', { class: 'ses5', 'data-is': 'sozses', 'aria-label': w + ' dinle' }, alt), 'ses'); s.onclick = function () { Ses.cal('w:' + w, ses); }; }
    const m = h('div', {}, alt), u = h('p', { class: 'an5' }, m); h('b', { lang: dil }, u, w); u.append(' ' + (x ? x[0] : 'sözlükte yok')); if (x && x[1]) { const kk = h('p', { class: 'kk5' }, m); String(x[1]).split(dil === 'ka' ? /([ა-ჰ]+(?:[ -][ა-ჰ]+)*)/ : /(^[A-Za-z' -]+(?= \(|$|,))/).forEach(function (z, j) { if (j % 2) h('span', { lang: dil }, kk, z); else kk.append(z); }); } if (ob) { const y = h('p', { class: 'kk5' }, m); h('b', { lang: dil }, y, ob[0]); y.append(' ' + ob[1]); }
    if (o.yildiz) o.yildiz.al(w).then(function (z) { if (!z || secili !== b) return; const y = h('button', { class: 'yl5', 'data-is': 'yildiz' }, alt), ciz = function () { y.setAttribute('aria-pressed', String(z.var)); y.setAttribute('aria-label', z.var ? 'Sözcüklerimden çıkar' : 'Sözcüklerime ekle'); y.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 3l2.700 5.700 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.800z" fill="' + (z.var ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/></svg>'; }; ciz(); y.onclick = function () { z.var = !z.var; o.yildiz.koy(z.madde, z.var); ciz(); }; });
  }
  /* ---- bilgi ve sorular ---- */
  if (T.bilgi) { const b = h('aside', { class: 'bilgi5' }, kok); parcala(h('p', {}, b), T.bilgi); }
  const sr = h('section', { class: 'sor5' }, kok); let dogru = 0, kalan = T.q.length; if (T.q.length) h('h2', {}, sr, 'Anladın mı?');
  T.q.forEach(function (q, n) { const s = h('div', { class: 'soru5' }, sr); parcala(h('p', {}, s, n + 1 + '. '), q.s); const S_ = OY.kar([q.d].concat(q.y)), k = h('div', { class: 'siklar' }, s); S_.forEach(function (y) { const b = h('button', { 'data-d': y === q.d ? 1 : 0 }, k); parcala(b, y); b.onclick = function () { for (const z of k.children) { z.disabled = true; if (z.dataset.d === '1') z.classList.add('ok'); } if (y === q.d) dogru++; else b.classList.add('yan'); if (!--kalan) { sonuc.textContent = T.q.length + ' sorudan ' + dogru + ' doğru.'; if (o.bitti) o.bitti(dogru, T.q.length); } }; }); });
  const sonuc = h('p', { class: 'son5', 'aria-live': 'polite' }, sr); if (o.sonraki) { const b = h('button', { class: 'ana', 'data-is': 'sonraki' }, h('div', { class: 'dug5' }, kok), 'Sonraki metin'); b.onclick = o.sonraki; }
  if (o.sade) { bas.remove(); sr.remove(); if (T.c.length < 2) bHep.remove(); } if (o.soru) { dg.remove(); tr = false; }
  durum(); return { hepsi: hepsi, sozcuk: sozcuk, C: C, T: T, kapat: function () { calan = 0; no++; Ses.dur(); }, geri: function () { if (alt.hidden) return false; kapatAlt(); return true; } };
}
