/* Kelime Avı: harf tablosuna gizlenen sözcükleri parmakla çizerek bul. KelimeAvi(kok, { dil, sozcuk }) */
function KelimeAvi(kok, V) {
  const h = OY.h, dil = V.dil, ka = dil === 'ka', D1 = [[0, 1], [1, 0]], D2 = D1.concat([[1, 1]]), D3 = D2.concat([[-1, 1]]), D4 = D3.concat([[0, -1], [-1, 0], [-1, -1], [1, -1]]), BIR = 5;
  const DER = [
    { ad: 'Isınma', acik: '5 sözcük; soldan sağa ve yukarıdan aşağı', n: 7, k: 5, y: D1, cok: 6, resim: true, lis: 'iki' },
    { ad: 'Kolay', acik: '6 sözcük, çaprazlar da var', n: 8, k: 6, y: D2, cok: 7, lis: 'iki' },
    { ad: 'Orta', acik: '7 sözcük, iki yönlü çapraz', n: 9, k: 7, y: D3, cok: 8, lis: 'soz' },
    { ad: 'Zor', acik: '8 sözcük, listede yalnız Türkçesi yazar', n: 10, k: 8, y: D3, cok: 9, lis: 'tr' },
    { ad: 'Usta', acik: '9 sözcük, ters yazılanlar da var', n: 11, k: 9, y: D4, cok: 10, lis: 'tr' }
  ]; let T = null; const goster = function (c) { return ka ? c : c.toUpperCase(); };
  const K = OY.kutu(kok, { is: 'kelimeavi', dil: dil, ad: 'Kelime Avı', acik: 'Tabloya gizlenen sözcükleri bul. Parmağını sözcüğün ilk harfinden son harfine kaydır ya da iki uca sırayla dokun.', dereceler: DER, en: function (d) { return DER[d].k * BIR; }, basla: basla });
  function kur(D, L) {   /* yerleştirir; hepsi sığmazsa null */
    const n = D.n, g = []; for (let a = 0; a < n; a++) g.push(new Array(n).fill('')); const Y = [];
    for (const x of L.slice().sort(function (a, b) { return b.s.length - a.s.length; })) { const H = Array.from(x.s); let ok = false;
      for (let d = 0; d < 400 && !ok; d++) { const y = D.y[(Y.length + d) % D.y.length], a = OY.rast(0, n - 1), b = OY.rast(0, n - 1), u = H.length - 1, sa = a + y[0] * u, sb = b + y[1] * u; if (sa < 0 || sb < 0 || sa >= n || sb >= n) continue; if (!H.every(function (c, i) { const q = g[a + y[0] * i][b + y[1] * i]; return !q || q === c; })) continue; H.forEach(function (c, i) { g[a + y[0] * i][b + y[1] * i] = c; }); Y.push({ x: x, C: H.map(function (_, i) { return (a + y[0] * i) * n + b + y[1] * i; }), bul: false, ip: false }); ok = true; }
      if (!ok) return null; }
    const F = L.map(function (x) { return x.s; }).join('') + OY.ALF[dil]; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (!g[a][b]) g[a][b] = F[OY.rast(0, F.length - 1)]; return { g: g, Y: Y };
  }
  function basla() {
    const D = DER[K.d], H = OY.havuz(V.sozcuk, dil, K.d, { tek: true, en: 3, cok: D.cok, resim: D.resim }); let L, Q = null;
    for (let t = 0; t < 60 && !Q; t++) { L = OY.ayri(H, D.k + 6).filter(function (x, i, A) { return !A.some(function (y, j) { return j !== i && (y.s.indexOf(x.s) >= 0 || Array.from(y.s).reverse().join('').indexOf(x.s) >= 0); }); }).slice(0, D.k); if (L.length === D.k) Q = kur(D, L); }
    T = { D: D, n: D.n, g: Q.g, Y: OY.kar(Q.Y), bas: null, uc: null, secili: null }; const a = K.alan, s = h('div', { class: 'avlan' }, a); T.t = h('div', { class: 'tablo', lang: dil, 'data-is': 'tablo' }, s); T.t.style.setProperty('--n', D.n); T.H = []; T.g.forEach(function (r, i) { r.forEach(function (c, j) { T.H.push(h('span', { 'data-n': i * D.n + j }, T.t, goster(c))); }); });
    const y = h('div', { class: 'yan' }, s); K.il = h('div', { class: 'ileti', 'aria-live': 'polite' }, y, 'İlk sözcüğü ara.'); const u = T.u = h('div', { class: 'avlis' }, y); T.Y.forEach(function (w) { w.e = h('div', {}, u); if (D.resim && w.x.r) h('img', { src: w.x.r, alt: '', draggable: 'false' }, w.e); w.m = h('span', {}, w.e); if (D.lis !== 'tr') h('b', { lang: dil }, w.m, w.x.s); if (D.lis !== 'soz') h('small', {}, w.m, w.x.t); });
    T.dg = K.dugmeler(y, [['ampul', 'ipucu', 'İpucu', ipucu], ['kapat', 'cik', 'Bitir', K.giris]]); say(); surukle();
  }
  function say() { K.ust(T.Y.filter(function (w) { return w.bul; }).length + ' / ' + T.Y.length + ' · ' + T.D.ad); }
  function hucre(e) { const r = T.t.getBoundingClientRect(), n = T.n, b = Math.floor((e.clientX - r.left) / r.width * n), a = Math.floor((e.clientY - r.top) / r.height * n); return [Math.max(0, Math.min(n - 1, a)), Math.max(0, Math.min(n - 1, b))]; }
  function cizgi(p, q) {   /* iki uç arasını sekiz yönden en yakınına oturtur */
    const da = q[0] - p[0], db = q[1] - p[1], u = Math.max(Math.abs(da), Math.abs(db)); if (!u) return [p[0] * T.n + p[1]]; const k = Math.round(Math.atan2(da, db) / (Math.PI / 4)), ya = [0, 1, 1, 1, 0, -1, -1, -1][(k + 8) % 8], yb = [1, 1, 0, -1, -1, -1, 0, 1][(k + 8) % 8], C = [];
    for (let i = 0; i <= u; i++) { const a = p[0] + ya * i, b = p[1] + yb * i; if (a < 0 || b < 0 || a >= T.n || b >= T.n) break; C.push(a * T.n + b); } return C;
  }
  function isaret(C) { T.H.forEach(function (e, i) { e.classList.toggle('sec', C.indexOf(i) >= 0); }); }
  function surukle() {
    const t = T.t; let p = null, son = null;
    t.onpointerdown = function (e) { e.preventDefault(); try { t.setPointerCapture(e.pointerId); } catch (x) { } p = hucre(e); son = null; if (!T.bas) isaret([p[0] * T.n + p[1]]); };
    t.onpointermove = function (e) { if (!p) return; const q = hucre(e); if (q[0] !== p[0] || q[1] !== p[1] || son) { T.bas = null; son = cizgi(p, q); isaret(son); } };
    t.onpointerup = function () { if (!p) return; const q = p; p = null; if (son && son.length > 1) { bak(son); son = null; return; } if (T.bas) { const C = cizgi(T.bas, q); T.bas = null; if (C.length > 1) bak(C); else isaret([]); } else { T.bas = q; K.ilet('Şimdi sözcüğün öbür ucuna dokun.'); } }; t.onpointercancel = function () { p = null; isaret([]); };
  }
  function bak(C) {
    isaret([]); const a = C.join(), b = C.slice().reverse().join(), w = T.Y.find(function (w) { return !w.bul && (w.C.join() === a || w.C.join() === b || (C.map(function (i) { return T.g[Math.floor(i / T.n)][i % T.n]; }).join('') === w.x.s && !w.bul)); });
    if (!w) { const E = T.Y.some(function (w) { return w.bul && (w.C.join() === a || w.C.join() === b); }); K.ilet(E ? 'Bunu zaten bulmuştun.' : 'Bu, listedeki bir sözcük değil.', E ? '' : 'uyari'); return; }
    w.bul = true; w.p = w.ip ? 3 : BIR; C.forEach(function (i) { T.H[i].classList.add('bul'); T.H[i].classList.remove('ipu'); }); T.H.forEach(function (e) { e.classList.remove('ipu'); }); w.e.classList.add('ok'); w.m.textContent = ''; h('b', { lang: dil }, w.m, w.x.s); h('small', {}, w.m, w.x.t); K.puan(w.p); say(); K.ilet('Buldun! +' + w.p + ' puan', 'iyi'); OY.cal(w.x);
    if (T.Y.every(function (w) { return w.bul; })) { T.dg.ipucu.disabled = true; K.ilet('Hepsini buldun!', 'iyi'); K.sonra(function () { K.bitir(T.Y.map(function (w) { return { x: w.x, p: w.p }; })); }, 1500); }
  }
  function ipucu() { const w = T.Y.find(function (w) { return !w.bul && w.ip; }) || T.Y.find(function (w) { return !w.bul; }); if (!w) return; const ilk = !w.ip; w.ip = true; T.H.forEach(function (e) { e.classList.remove('ipu'); }); void T.t.offsetWidth; T.H[w.C[0]].classList.add('ipu'); K.ilet('“' + w.x.t + '” sarı harfle başlıyor.' + (ilk ? ' 2 puan eksildi.' : '')); }
  K.dis.durum = function () { return T; }; return K.dis;
}
