/* Eşleştirme: sözcük–resim, sözcük–Türkçe, ses–sözcük. Eslestir(kok, { dil, sozcuk }) */
function Eslestir(kok, V) {
  const h = OY.h, dil = V.dil, TUR = 3, CIFT = { r: [3, 4, 5, 6, 6], t: [4, 5, 6, 7, 8], s: [3, 4, 5, 6, 7] }, AD = ['Isınma', 'Kolay', 'Orta', 'Zor', 'Usta']; let T = null;
  const K = OY.kutu(kok, { is: 'eslestir', dil: dil, ad: 'Eşleştirme', acik: 'Birbirine ait olanları bul. Önce soldan, sonra sağdan birine dokun.', secim: { ad: 'Ne ile eşleştirilsin?', liste: [['r', 'Resimle'], ['t', 'Türkçesiyle'], ['s', 'Sesle']] },
    dereceler: AD.map(function (a, i) { return { ad: a, acik: function (s) { return CIFT[s][i] + ' çift, ' + TUR + ' tur' + (i === 4 ? ', süreli' : ''); } }; }), en: function (d, k) { return CIFT[k.sec][d] * TUR * 2; }, basla: basla });
  function basla() { const n = CIFT[K.sec][K.d], H = OY.havuz(V.sozcuk, dil, K.d, { resim: K.sec === 'r', ses: K.sec === 's', cok: 18 }); T = { L: OY.ayri(H, n * TUR), n: n, i: 0, R: [] }; if (T.L.length < n * TUR) T.L = T.L.concat(OY.kar(T.L)).slice(0, n * TUR); tur(); }
  function tur() {
    const a = K.alan, L = T.L.slice(T.i * T.n, (T.i + 1) * T.n); a.textContent = ''; K.ust((T.i + 1) + '. tur / ' + TUR + ' · ' + AD[K.d]); T.sol = T.sag = null; T.kal = L.length; T.C = L.map(function (x) { return { x: x, hata: 0 }; }); K.il = h('div', { class: 'ileti', 'aria-live': 'polite' }, a, K.sec === 's' ? 'Bir hoparlöre dokun, dinle; sonra sözcüğünü bul.' : 'Bir sözcüğe dokun, sonra eşini bul.');
    const g = h('div', { class: 'esl ' + K.sec }, a), A = [h('div', {}, g), h('div', {}, g)]; g.style.setProperty('--p', L.length); let ks = OY.kar(T.C); if (T.C.length > 2) while (ks.some(function (c, i) { return c === T.C[i]; }) && Math.random() < .9) ks = OY.kar(T.C);
    T.C.forEach(function (c, i) { const b = c.a = h('button', { 'data-y': 0, 'data-s': c.x.s }, A[0]); if (K.sec === 's') { simgeli(b, 'ses', String(i + 1)); b.setAttribute('aria-label', (i + 1) + '. sesi dinle'); } else { b.lang = dil; b.textContent = c.x.s; } b.onclick = function () { dokun(0, c); }; });
    ks.forEach(function (c) { const b = c.b = h('button', { 'data-y': 1, 'data-s': c.x.s }, A[1]); if (K.sec === 'r') { h('img', { src: c.x.r, alt: c.x.t, draggable: 'false' }, b); } else if (K.sec === 't') b.textContent = c.x.t; else { b.lang = dil; b.textContent = c.x.s; } b.onclick = function () { dokun(1, c); }; });
    T.alt = h('div', {}, a); K.dugmeler(T.alt, [['kapat', 'cik', 'Bitir', K.giris]]); if (K.d === 4) K.sure(T.n * 6 + 6, function () { if (!T.kal) return; T.C.forEach(function (c) { if (!c.ok) { c.a.disabled = c.b.disabled = true; T.R.push({ x: c.x, p: 0, y: 'süre bitti' }); } }); T.kal = 0; K.ilet('Süre bitti.', 'uyari'); turSon(); });
  }
  function dokun(y, c) {
    if (c.ok) { return; } if (y === 0) OY.cal(c.x); const o = y ? 'sag' : 'sol'; if (T[o]) (y ? T[o].b : T[o].a).removeAttribute('aria-pressed'); if (T[o] === c && y) { T[o] = null; return; } T[o] = c; (y ? c.b : c.a).setAttribute('aria-pressed', 'true'); if (!T.sol || !T.sag) return;
    const a = T.sol, b = T.sag; T.sol = T.sag = null; a.a.removeAttribute('aria-pressed'); b.b.removeAttribute('aria-pressed');
    if (a === b) { a.ok = true; [a.a, a.b].forEach(function (e) { e.className = 'ok'; e.disabled = true; }); if (K.sec === 's') h('small', {}, a.b, a.x.t); const p = a.hata ? 1 : 2; K.puan(p); T.R.push({ x: a.x, p: p }); T.kal--; K.ilet('Doğru! +' + p + ' puan', 'iyi'); if (y) OY.cal(a.x); if (!T.kal) { K.sureDur(); turSon(); } }
    else { a.hata++; b.hata++; const E = [a.a, b.b]; E.forEach(function (e) { e.classList.remove('yan'); void e.offsetWidth; e.classList.add('yan'); }); K.ilet('Bunlar eş değil, yeniden dene.', 'uyari'); K.sonra(function () { E.forEach(function (e) { e.classList.remove('yan'); }); }, 700); }
  }
  function turSon() { T.alt.textContent = ''; K.dugmeler(T.alt, [[null, 'sonraki', T.i + 1 < TUR ? 'Sonraki tur' : 'Sonucu gör', function () { T.i++; if (T.i < TUR) tur(); else K.bitir(T.R); }, true]]); K.tus = null; }
  K.dis.durum = function () { return T; }; return K.dis;
}
