/* Kare bulmaca. Bulmaca(kok, { dil, sozcuk }) — üreteç Bilgi Atölyesi'ndeki kurala dayanır: her sözcük ötekilerle kesişir, yanlara değmez. */
function Bulmaca(kok, V) {
  const h = OY.h, dil = V.dil, ka = dil === 'ka', BIR = 5, goster = function (c) { return ka ? c : c.toUpperCase(); };
  const DER = [
    { ad: 'Isınma', acik: '5 kısa sözcük, resimli ipuçları', n: 7, k: 5, en: 3, cok: 5, resim: true },
    { ad: 'Kolay', acik: '6 sözcük', n: 8, k: 6, en: 3, cok: 6 },
    { ad: 'Orta', acik: '8 sözcük', n: 9, k: 8, en: 3, cok: 8 },
    { ad: 'Zor', acik: '9 sözcük', n: 10, k: 9, en: 4, cok: 9 },
    { ad: 'Usta', acik: '10 uzun sözcük', n: 11, k: 10, en: 4, cok: 11 }
  ]; let T = null;
  const K = OY.kutu(kok, { is: 'bulmaca', dil: dil, ad: 'Bulmaca', acik: 'İpucunu oku, sözcüğü kutulara yaz. Bir kutuya dokununca o sözcüğün ipucu görünür; yeniden dokununca yön değişir.', dereceler: DER, en: function (d) { return DER[d].k * BIR; }, basla: basla });

  /* ---- üreteç ---- */
  function uygun(g, H, r, c, y) {
    const N = g.length, u = H.length, dr = y ? 1 : 0, dc = y ? 0 : 1, dolu = function (a, b) { return a >= 0 && b >= 0 && a < N && b < N && g[a][b]; }; if (r < 0 || c < 0 || r + dr * (u - 1) >= N || c + dc * (u - 1) >= N || dolu(r - dr, c - dc) || dolu(r + dr * u, c + dc * u)) return -1;
    let ks = 0; for (let i = 0; i < u; i++) { const a = r + dr * i, b = c + dc * i; if (g[a][b]) { if (g[a][b] !== H[i]) return -1; ks++; } else if (dolu(a + dc, b + dr) || dolu(a - dc, b - dr)) return -1; } return ks < u ? ks : -1;
  }
  function uret(D, H) {
    const N = D.n, g = []; for (let a = 0; a < N; a++) g.push(new Array(N).fill('')); const L = OY.ayri(H, 60).map(function (x) { return { x: x, H: Array.from(x.s) }; }).sort(function (a, b) { return b.H.length - a.H.length + (Math.random() - .5) * 5; }), Y = [], koy = function (w, r, c, y) { w.H.forEach(function (z, i) { g[r + (y ? i : 0)][c + (y ? 0 : i)] = z; }); Y.push({ x: w.x, H: w.H, r: r, c: c, y: y }); };
    const ilk = L.shift(); koy(ilk, N >> 1, (N - ilk.H.length) >> 1, 0);
    for (let t = 0; t < 2 && Y.length < D.k; t++) for (let i = 0; i < L.length && Y.length < D.k; i++) { const w = L[i]; if (!w) continue; let e = null; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { if (!g[r][c]) continue; w.H.forEach(function (z, j) { if (z !== g[r][c]) return; [0, 1].forEach(function (y) { const a = y ? r - j : r, b = y ? c : c - j, k = uygun(g, w.H, a, b, y); if (k > 0) { const p = k * 10 + Math.random() * 4 - Math.abs(a - N / 2) - Math.abs(b - N / 2); if (!e || p > e.p) e = { a: a, b: b, y: y, p: p }; } }); }); } if (e) { koy(w, e.a, e.b, e.y); L[i] = null; } }
    if (Y.length < D.k) return null; let r1 = N, r2 = 0, c1 = N, c2 = 0; g.forEach(function (s, r) { s.forEach(function (z, c) { if (z) { r1 = Math.min(r1, r); r2 = Math.max(r2, r); c1 = Math.min(c1, c); c2 = Math.max(c2, c); } }); }); Y.forEach(function (w) { w.r -= r1; w.c -= c1; });
    const G = g.slice(r1, r2 + 1).map(function (s) { return s.slice(c1, c2 + 1); }); Y.sort(function (a, b) { return a.r - b.r || a.c - b.c || a.y - b.y; }); let no = 0, S = {}; Y.forEach(function (w) { const a = w.r + '_' + w.c; w.no = S[a] = S[a] || ++no; }); return { g: G, Y: Y, en: c2 - c1 + 1, boy: r2 - r1 + 1 };
  }

  /* ---- oyun ---- */
  function basla() {
    const D = DER[K.d], H = OY.havuz(V.sozcuk, dil, K.d, { tek: true, en: D.en, cok: Math.min(D.cok, D.n), resim: D.resim }); let Q = null; for (let t = 0; t < 80 && !Q; t++) Q = uret(D, H);
    T = { D: D, en: Q.en, boy: Q.boy, g: Q.g, Y: Q.Y, C: {}, w: null, i: 0 }; T.Y.forEach(function (w) { w.K = w.H.map(function (_, i) { return (w.r + (w.y ? i : 0)) + '_' + (w.c + (w.y ? 0 : i)); }); w.ip = 0; });
    const s = h('div', { class: 'bmlan' }, K.alan), t = h('div', { class: 'bmt', lang: dil, 'data-is': 'izgara' }, h('div', { class: 'bmk' }, s)); t.style.setProperty('--n', Math.max(T.en, 6)); t.style.gridTemplateColumns = 'repeat(' + T.en + ',1fr)'; t.style.width = 'calc(var(--g)*' + T.en + ')';
    const NO = {}; T.Y.forEach(function (w) { NO[w.r + '_' + w.c] = w.no; });
    T.g.forEach(function (r, a) { r.forEach(function (c, b) { const k = a + '_' + b; if (!c) { h('i', {}, t); return; } const e = h('button', { 'data-k': k }, t); if (NO[k]) h('small', {}, e, NO[k]); T.C[k] = { e: e, h: c, y: '', b: h('b', {}, e), kilit: false }; e.onclick = function () { dokun(k); }; }); });
    const y = h('div', { class: 'yan' }, s); T.ip = h('div', { class: 'bmip', 'aria-live': 'polite' }, y); K.il = h('div', { class: 'ileti', 'aria-live': 'polite' }, y); T.kl = OY.klavye(y, dil, gir); const sil_ = h('button', { 'data-is': 'silharf', 'aria-label': 'Harfi sil' }, T.kl.el, '⌫'); sil_.onclick = sil;
    T.dg = K.dugmeler(y, [['ses', 'dinle', 'Dinle', dinle], ['ampul', 'ipucu', 'Harf aç', harfAc], ['kapat', 'cik', 'Bitir', K.giris]]); const sr = h('details', { class: 'bml' }, y); h('summary', {}, sr, 'Bütün ipuçları'); [['Soldan sağa', 0], ['Yukarıdan aşağı', 1]].forEach(function (z) { h('h3', {}, sr, z[0]); T.Y.filter(function (w) { return w.y === z[1]; }).forEach(function (w) { w.e = h('button', {}, sr, w.no + '. ' + w.x.t); w.e.onclick = function () { sec(w); }; }); });
    K.tus = function (e) { const c = e.key.toLowerCase(), o = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key]; if (T.kl.B[c]) { e.preventDefault(); gir(c); } else if (e.key === 'Backspace') { e.preventDefault(); sil(); } else if (o) { e.preventDefault(); const q = T.w.K[T.i].split('_'), k = (+q[0] + o[0]) + '_' + (+q[1] + o[1]); if (T.C[k]) { const w = T.Y.find(function (w) { return w.K.indexOf(k) >= 0 && w.y === (o[0] ? 1 : 0); }) || T.Y.find(function (w) { return w.K.indexOf(k) >= 0; }); sec(w, w.K.indexOf(k)); } } };
    say(); sec(T.Y[0]);
  }
  function say() { K.ust(T.Y.filter(function (w) { return w.ok; }).length + ' / ' + T.Y.length + ' · ' + T.D.ad); }
  function sec(w, i) {
    T.w = w; if (i == null) { i = w.K.findIndex(function (k) { return !T.C[k].y; }); if (i < 0) i = 0; } T.i = i; for (const k in T.C) T.C[k].e.className = (T.C[k].kilit ? 'ok ' : '') + (T.C[k].yan ? 'yan_ ' : '') + (w.K.indexOf(k) >= 0 ? 'soz ' : '') + (k === w.K[i] ? 'im' : '');
    T.ip.textContent = ''; if (w.x.r) h('img', { src: w.x.r, alt: '', draggable: 'false' }, T.ip); const m = h('div', {}, T.ip); h('small', {}, m, w.no + ' · ' + (w.y ? 'Yukarıdan aşağı' : 'Soldan sağa') + ' · ' + w.H.length + ' harf'); h('b', {}, m, w.x.t); T.dg.dinle.disabled = !Kaynak.ses(w.x.h); T.dg.ipucu.disabled = !!w.ok;
  }
  function dokun(k) { const W = T.Y.filter(function (w) { return w.K.indexOf(k) >= 0; }); let w = W[0]; if (W.length > 1) { const simdi = W.indexOf(T.w); w = simdi >= 0 ? (T.w.K[T.i] === k ? W[1 - simdi] : T.w) : W.find(function (z) { return !z.ok; }) || W[0]; } sec(w, w.K.indexOf(k)); }
  function gir(c) { const w = T.w; if (w.ok) { siradaki(); return; } const z = T.C[w.K[T.i]]; if (!z.kilit) koy(z, c); let j = T.i + 1; while (j < w.K.length && T.C[w.K[j]].kilit) j++; if (j < w.K.length) T.i = j; bak(); if (!w.ok) sec(w, T.i); }
  function koy(z, c) { z.y = c; z.b.textContent = goster(c); z.yan = false; }
  function sil() { const w = T.w; if (w.ok) return; let z = T.C[w.K[T.i]]; if ((!z.y || z.kilit) && T.i > 0) { let j = T.i - 1; while (j > 0 && T.C[w.K[j]].kilit) j--; T.i = j; z = T.C[w.K[j]]; } if (!z.kilit) { z.y = ''; z.b.textContent = ''; z.yan = false; } sec(w, T.i); }
  function bak() {   /* dolan sözcükleri denetler */
    const Y = T.Y.filter(function (w) { return !w.ok && w.K.every(function (k) { return T.C[k].y; }); }); let ok = null;
    Y.forEach(function (w) { const yan = w.K.filter(function (k, i) { return T.C[k].y !== w.H[i]; }); if (yan.length) { if (w === T.w) { yan.forEach(function (k) { T.C[k].yan = true; }); K.ilet('Kırmızı harfler yanlış, düzelt.', 'uyari'); } return; } w.ok = true; w.p = Math.max(1, BIR - w.ip); w.K.forEach(function (k) { T.C[k].kilit = true; T.C[k].yan = false; }); w.e.className = 'ok'; w.e.textContent = w.no + '. ' + w.x.t + ' = ' + w.x.s; K.puan(w.p); ok = w; });
    if (!ok) return; say(); K.ilet('Doğru! ' + ok.x.s + ' +' + ok.p + ' puan', 'iyi'); OY.cal(ok.x); if (T.Y.every(function (w) { return w.ok; })) { K.ilet('Bulmacayı çözdün!', 'iyi'); sec(T.w, 0); K.tus = null; K.sonra(function () { K.bitir(T.Y.map(function (w) { return { x: w.x, p: w.p }; })); }, 1600); } else if (T.w.ok) { const n = K.no, w = T.w; sec(w, T.i); K.sonra(function () { if (T.w === w && n === K.no) siradaki(); }, 1100); }
  }
  function siradaki() { const i = T.Y.indexOf(T.w); for (let j = 1; j <= T.Y.length; j++) { const w = T.Y[(i + j) % T.Y.length]; if (!w.ok) { sec(w); return; } } }
  function dinle() { const w = T.w; if (!w.ok && !w.din) { w.din = true; w.ip += 2; K.ilet('Dinledin, 2 puan eksildi.'); } OY.cal(w.x); }
  function harfAc() { const w = T.w; if (w.ok) return; let i = T.C[w.K[T.i]].y === w.H[T.i] ? -1 : T.i; if (i < 0) i = w.K.findIndex(function (k, j) { return T.C[k].y !== w.H[j]; }); if (i < 0) return; w.ip++; const z = T.C[w.K[i]]; koy(z, w.H[i]); K.ilet('Bir harf açıldı, 1 puan eksildi.'); T.i = Math.min(i + 1, w.K.length - 1); bak(); if (!w.ok) sec(w, T.i); }
  K.dis.durum = function () { return T; }; K.dis.gir = gir; K.dis.sec = sec; return K.dis;
}
