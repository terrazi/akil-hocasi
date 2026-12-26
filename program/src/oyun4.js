/* Dördüncü oyun grubu: Dikte, Tekerleme, Konuşmayı Tamamla, Yanlışı Bul. Veri: cumle_<dil>, oyunek_<dil> { tek, tam }, yanlis_<dil> (oyunveri/yap.py). */

/* ---- Dikte: cümleyi dinle, harf harf yaz. Büyük harf, noktalama ve kesme işaretini program koyar. ---- */
function Dikte(kok, V) {
  const h = OY.h, dil = V.dil, TUR = 5, TAM = 10, UZ = [[3, 4], [4, 6], [3, 4], [5, 6], [7, 9]], EKSIK = [1, 2, 99, 99, 99], GOR = [1, 1, 1, 0, 0], DZ = [['a1'], ['a1', 'a2'], ['a1', 'a2'], ['a2', 'b1', 'b2'], ['b1', 'b2', 'c1', 'c2']];
  const LAT = { a: 'ა', b: 'ბ', g: 'გ', d: 'დ', e: 'ე', v: 'ვ', z: 'ზ', T: 'თ', i: 'ი', k: 'კ', l: 'ლ', m: 'მ', n: 'ნ', o: 'ო', p: 'პ', J: 'ჟ', r: 'რ', s: 'ს', t: 'ტ', u: 'უ', f: 'ფ', q: 'ქ', R: 'ღ', y: 'ყ', S: 'შ', C: 'ჩ', c: 'ც', Z: 'ძ', w: 'წ', W: 'ჭ', x: 'ხ', j: 'ჯ', h: 'ჰ' };   /* Gürcü klavyesinin Latin tuş karşılıkları */
  const harfler = function (w) { return Array.from(w.toLowerCase()).filter(function (c) { return OY.ALF[dil].indexOf(c) >= 0; }); }; let T = null;
  const K = OY.kutu(kok, { is: 'dikte', dil: dil, ad: 'Dikte', acik: 'Dinle ve duyduğunu yaz. Büyük harfleri ve noktalamayı program koyar.', en: function () { return TUR * TAM; }, basla: function () { T = { L: sec(K.d), i: 0, R: [] }; tur(); },
    dereceler: OY3.der(function (i) { return ['Kısa cümlede 1 sözcük eksik', 'Cümlede 2 sözcük eksik', '3–4 sözcüklü cümlenin hepsi, harf sayısı görünür', '5–6 sözcük, harf sayısı görünmez', '7–9 sözcük, en çok 3 kez dinleme'][i]; }) });
  function sec(d) {
    const uy = function (x) { const W = x[0].split(' '); return W.length >= UZ[d][0] && W.length <= UZ[d][1] && !/\d/.test(x[0]) && W.every(function (w) { return harfler(w).length > 0; }) && Kaynak.ses(x[2]); };
    let H = []; DZ[d].forEach(function (k) { H = H.concat((V.cumle[k] || []).filter(uy)); }); if (H.length < 10) for (const k in V.cumle) if (DZ[d].indexOf(k) < 0) H = H.concat(V.cumle[k].filter(uy)); return OY.kar(H).slice(0, TUR);
  }
  function tur() {
    const x = T.x = T.L[T.i], d = K.d, a = K.alan, W = x[0].split(' '); a.textContent = ''; T.bitti = false; T.ip = 0; T.din = 0; T.cok = d === 4 ? 3 : 0; K.ust((T.i + 1) + ' / ' + T.L.length + ' · ' + OY3.BES[d]);
    const uygun = OY.kar(W.map(function (w, i) { return i; }).filter(function (i) { return harfler(W[i]).length > (dil === 'ka' ? 2 : 1); })), E = {}; (EKSIK[d] > 9 ? W.map(function (w, i) { return i; }) : (uygun.length ? uygun : [W.length - 1]).slice(0, EKSIK[d])).forEach(function (i) { E[i] = 1; });
    const s = h('div', { class: 'soru2' }, a), g = h('div', { class: 'dkd' }, s); T.dug = [[1, 'ses', 'Dinle', 'dinle'], [.72, 'ses', 'Yavaş dinle', 'yavas']].map(function (y) { const b = simgeli(h('button', { class: 'dkb', 'data-is': y[3] }, g), y[1], y[2]); b.onclick = function () { oku(y[0]); }; return b; }); T.kac = h('p', { class: 'dkk' }, s);
    T.cum = h('p', { class: 'cum2 dkc', lang: dil }, s); T.B = []; W.forEach(function (w, i) { if (i) T.cum.append(' '); if (!E[i]) { T.cum.append(w); return; } const H = harfler(w), e = h('button', { class: 'dks', 'data-i': i, 'aria-label': H.length && GOR[d] ? H.length + ' harfli sözcük' : 'Eksik sözcük' }, T.cum), k = { w: w, H: H, y: [], e: e }; e.onclick = function () { if (!T.bitti) { T.s = T.B.indexOf(k); ciz(); } }; T.B.push(k); });
    T.tr = h('p', { class: 'tr2' }, s, d < 2 ? x[1] : ''); T.s = 0; K.il = h('div', { class: 'ileti', 'aria-live': 'polite' }, a, d === 4 ? 'En çok 3 kez dinleyebilirsin.' : ''); T.kl = OY.klavye(a, dil, yaz); T.alt = h('div', {}, a);
    K.dugmeler(T.alt, [['sil', 'sil', 'Sil', sil], [null, 'bosluk', 'Boşluk', bosluk], ['ampul', 'ipucu', 'Harf aç (–1)', ipucu], ['kapat', 'cik', 'Bitir', K.giris]]); T.den = h('button', { class: 'ana dkden', 'data-is': 'denetle' }, T.alt, 'Denetle'); T.den.onclick = denetle;
    K.tus = function (e) { if (T.bitti) { if (e.key === 'Enter') { e.preventDefault(); ileri(); } return; } if (e.key === 'Backspace') { e.preventDefault(); sil(); } else if (e.key === ' ') { e.preventDefault(); bosluk(); } else if (e.key === 'Enter') { e.preventDefault(); if (!T.den.disabled) denetle(); } else { const c = dil === 'ka' ? LAT[e.key] || LAT[e.key.toLowerCase()] || e.key : e.key.toLowerCase(); if (OY.ALF[dil].indexOf(c) >= 0 && c.length === 1) { e.preventDefault(); yaz(c); } } };
    ciz(); K.sonra(function () { oku(1); }, 300);
  }
  function oku(hiz) { if (T.cok && !T.bitti) { if (T.din >= T.cok) return; T.din++; const k = T.cok - T.din; T.kac.textContent = k ? k + ' dinleme hakkın kaldı' : 'Dinleme hakkın bitti'; if (!k) T.dug.forEach(function (b) { b.disabled = true; }); } const y = Kaynak.ses(T.x[2]); if (y) Ses.cal(T.x[2], y, hiz); }
  function ciz() { T.B.forEach(function (k, i) { k.e.className = 'dks' + (i === T.s && !T.bitti ? ' sirada' : ''); k.e.textContent = ''; k.y.forEach(function (c) { h('i', {}, k.e, c); }); if (GOR[K.d]) for (let j = k.y.length; j < k.H.length; j++) h('i', { class: 'yer' }, k.e, '_'); else if (!k.y.length) h('i', { class: 'yer' }, k.e, '…'); }); T.den.disabled = !T.B.every(function (k) { return k.y.length; }); }
  function yaz(c) { if (T.bitti) return; const k = T.B[T.s]; if (k.y.length >= (GOR[K.d] ? k.H.length : 24)) return; k.y.push(c); if (GOR[K.d] && k.y.length === k.H.length && T.s < T.B.length - 1 && !T.B[T.s + 1].y.length) T.s++; ciz(); }
  function sil() { if (T.bitti) return; if (!T.B[T.s].y.length && T.s) T.s--; T.B[T.s].y.pop(); ciz(); }
  function bosluk() { if (!T.bitti && T.s < T.B.length - 1 && T.B[T.s].y.length) { T.s++; ciz(); } }
  /* ilk yanlış ya da eksik harfi düzeltir */
  function ipucu() { if (T.bitti) return; const i = T.B.findIndex(function (k) { return k.y.join('') !== k.H.join(''); }); if (i < 0) return; const k = T.B[i]; let j = 0; while (j < k.y.length && j < k.H.length && k.y[j] === k.H[j]) j++; k.y = k.H.slice(0, j + 1); T.s = i; T.ip++; if (k.y.length === k.H.length && i < T.B.length - 1) T.s = i + 1; ciz(); }
  function uz(a, b) { let P = b.map(function (_, j) { return j + 1; }); P.unshift(0); for (let i = 1; i <= a.length; i++) { const Q = [i]; for (let j = 1; j <= b.length; j++) Q.push(Math.min(P[j] + 1, Q[j - 1] + 1, P[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))); P = Q; } return P[b.length]; }
  function denetle() {
    if (T.bitti || T.den.disabled) return; T.bitti = true; let t = 0; const Y = []; T.B.forEach(function (k) { const f = uz(k.y, k.H); t += f === 0 ? 1 : f === 1 && k.H.length > 3 ? .5 : 0; k.e.className = 'dks ' + (f ? 'yan' : 'ok'); k.e.textContent = k.w; if (f) Y.push(k.y.join('') + ' → ' + k.H.join('')); });
    const p = Math.max(0, Math.round(TAM * t / T.B.length) - T.ip), tam = !Y.length; T.tr.textContent = T.x[1]; K.puan(p); T.R.push({ x: { s: T.x[0], t: T.x[1], h: T.x[2] }, p: p, y: 'yanlış' }); T.kac.textContent = ''; T.dug.forEach(function (b) { b.disabled = false; });
    K.ilet(tam ? (T.ip ? 'Doğru! +' + p : 'Kusursuz! +' + p) : (p ? '+' + p + '. ' : 'Olmadı. ') + 'Yazdığın → doğrusu: ' + Y.join(', '), tam ? 'iyi' : 'uyari'); K.sonra(function () { oku(1); }, 300);
    T.kl.el.remove(); T.alt.textContent = ''; K.dugmeler(T.alt, [[null, 'sonraki', T.i + 1 < T.L.length ? 'Sıradaki' : 'Sonucu gör', ileri, true]]);
  }
  function ileri() { if (!T.bitti) return; T.i++; if (T.i < T.L.length) tur(); else K.bitir(T.R); }
  K.dis.durum = function () { return T; }; K.dis.yaz = yaz; K.dis.bosluk = bosluk; K.dis.denetle = denetle; return K.dis;
}

/* ---- Tekerleme: giderek hızlanan sesten eksik sözcüğü yakala, sonra kendin söyle ---- */
function Tekerleme(kok, V) {
  const h = OY.h, dil = V.dil, HIZ = [.8, 1, 1.15, 1.3, 1.5], ZR = [[1, 1], [1, 2], [2, 3], [3, 4], [4, 5]], SIK = [3, 3, 4, 4, 5], cal = function (k, z) { const y = k && Kaynak.ses(k); return y ? Ses.cal(k, y, z) : Promise.resolve(false); };
  function uret(d) {
    return OY.kar(V.ek.tek.filter(function (t) { return t[0] >= ZR[d][0] && t[0] <= ZR[d][1]; })).slice(0, 5).map(function (t) {
      const S = OY.kar([t[3]].concat(OY.kar(t[4]).slice(0, SIK[d] - 1)));
      const ciz = function (el, son) { el.textContent = ''; if (!son) OY3.dinle(el, function () { cal(t[6], HIZ[d]); }); OY3.bosluklu(el, dil, t[1], t[3], son); h('p', { class: 'tr2' }, el, t[2]); if (son) { h('p', { class: 'tkk' }, el, t[5] === 'k' ? (dil === 'ka' ? 'Halk tekerlemesi' : 'Klasik tekerleme') : 'Bu program için yazıldı'); const g = h('div', { class: 'dkd', role: 'group', 'aria-label': 'Birlikte söyle' }, el); [['Yavaş', .75], ['Normal', 1], ['Hızlı', 1.35]].forEach(function (z) { simgeli(h('button', { class: 'dkb', 'data-is': 'hiz' + z[0][0] }, g), 'ses', z[0]).onclick = function () { cal(t[6], z[1]); }; }); } };
      return { x: { s: t[1], t: t[2], h: t[6] }, sinif: 'ikili', ciz: function (el) { ciz(el, false); }, ciz2: function (el) { ciz(el, true); }, S: S.map(function (w) { return { y: w, l: dil }; }), d: S.indexOf(t[3]), basta: function () { cal(t[6], HIZ[d]); }, son: 'Şimdi sen söyle: önce yavaş, sonra hızlı.' };
    });
  }
  return SikliOyun(kok, V, { is: 'tekerleme', ad: 'Tekerleme', acik: 'Tekerlemeyi dinle, eksik sözcüğü bul. Sonra yavaştan hızlıya kendin söyle.', TUR: 5, BIR: 4, uret: uret, dereceler: OY3.der(function (i) { return ['Kısa ve yavaş', 'Normal hız', 'Biraz hızlı', 'Hızlı', 'Çok hızlı ve uzun'][i] + ', ' + SIK[i] + ' seçenek'; }) });
}

/* ---- Konuşmayı Tamamla: söylenene uyan yanıtı bul ---- */
function KonusmaTamamla(kok, V) {
  const h = OY.h, dil = V.dil, DZ = [['a1'], ['a1', 'a2'], ['a2', 'b1'], ['b1', 'b2'], ['b2', 'c']], SIK = [3, 3, 4, 4, 4];
  function uret(d) {
    return OY.kar(V.ek.tam.filter(function (t) { return DZ[d].indexOf(t[0]) >= 0; })).slice(0, 8).map(function (t) {
      const C = t[2], q = C[0], c = C[1], S = OY.kar([c].concat(OY.kar(C.slice(2)).slice(0, SIK[d] - 1)));
      const ciz = function (el, son) { el.textContent = ''; const g = h('div', { class: 'kns' }, el); h('img', { src: Kaynak.resim('kucuk/' + t[1]), alt: '', draggable: 'false' }, g); const m = h('div', {}, g), b1 = h('div', { class: 'bal sol' + (q[2] ? ' sesli' : '') }, m); h('p', { lang: dil }, b1, q[0]); if (d < 2 || son) h('small', {}, b1, q[1]); if (q[2]) simgeli(h('button', { class: 'kucuk', 'data-is': 'dinle', 'aria-label': 'Dinle' }, b1), 'ses').onclick = function () { OY3.cal(q[2]); }; const b2 = h('div', { class: 'bal sag' + (son ? c[2] ? ' sesli' : '' : ' bosb') }, m); if (son) { h('p', { lang: dil }, b2, c[0]); h('small', {}, b2, c[1]); if (c[2]) simgeli(h('button', { class: 'kucuk', 'aria-label': 'Dinle' }, b2), 'ses').onclick = function () { OY3.cal(c[2]); }; } else h('p', {}, b2, '…'); };
      return { x: { s: q[0] + ' – ' + c[0], t: q[1] + ' – ' + c[1], h: c[2] }, sinif: 'uzunsik', ciz: function (el) { ciz(el, false); }, ciz2: function (el) { ciz(el, true); }, S: S.map(function (y) { return { y: y[0], l: dil }; }), d: S.indexOf(c), basta: function () { OY3.cal(q[2]); }, oku: function () { OY3.cal(c[2]); } };
    });
  }
  return SikliOyun(kok, V, { is: 'konusma', ad: 'Konuşmayı Tamamla', acik: 'Söylenene en uygun yanıtı seç. Bütün seçenekler doğru yazılmış cümlelerdir, ama yalnız biri konuşmaya uyar.', TUR: 8, BIR: 3, uret: uret, sure: function (d) { return d === 4 ? 30 : 0; }, dereceler: OY3.der(function (i) { return ['Günlük sorular', 'Kısa konuşmalar', 'Alışveriş, yol, yardım', 'Türkçesi sonunda gösterilir', 'İnce anlamlar, 30 saniye'][i] + ', ' + SIK[i] + ' seçenek'; }) });
}

/* ---- Yanlışı Bul: önce iki cümleden doğrusunu seç, sonra cümledeki yanlış sözcüğe dokun ---- */
function YanlisiBul(kok, V) {
  const h = OY.h, dil = V.dil, DZ = [['a1'], ['a1', 'a2'], ['a2', 'b1'], ['b1', 'b2'], ['c1', 'c2']], TEM = function (t) { return t.replace(/[{}]/g, ''); }, IPU = function (t) { return t[0] === '“' ? t : 'İpucu: ' + TEM(t); };
  function uret(d) {
    const tek = d > 1, H = V.yanlis.filter(function (x) { return DZ[d].indexOf(x[0]) >= 0 && (!tek || x[6] >= 0); });
    return OY.kar(H).slice(0, 10).map(function (x) {
      const y = x[1], c = x[2], son = TEM(x[3]), sz = { s: c, t: son, h: x[5] }, oku = function () { OY3.cal(x[5]); };
      if (!tek) { const S = OY.kar([c, y]); return { x: sz, sinif: 'uzunsik', ciz: function (el) { h('p', { class: 'tr2 buy' }, el, 'Hangisi doğru?'); if (x[4]) h('p', { class: 'tr2' }, el, IPU(x[4])); }, S: S.map(function (t) { return { y: t, l: dil }; }), d: S.indexOf(c), oku: oku, son: son }; }
      const dogru = d === 4 && Math.random() < .22, W = (dogru ? c : y).split(' '), S = W.map(function (w) { return { y: w, l: dil }; }); if (d === 4) S.push({ y: 'Yanlış yok', c: 'yokb' });
      return { x: sz, sinif: 'szc', ciz: function (el) { h('p', { class: 'tr2 buy' }, el, d === 4 ? 'Yanlış sözcüğe dokun ya da “Yanlış yok”u seç.' : 'Yanlış sözcüğe dokun.'); if (x[4]) h('p', { class: 'tr2' }, el, IPU(x[4])); }, ciz2: function (el) { el.textContent = ''; const p = h('p', { class: 'cum2', lang: dil }, el); c.split(' ').forEach(function (w, i) { if (i) p.append(' '); if (i === x[6] && !dogru) h('span', { class: 'bos2 dolu' }, p, w); else p.append(w); }); if (x[4]) h('p', { class: 'tr2' }, el, IPU(x[4])); }, S: S, d: dogru ? S.length - 1 : x[6], oku: oku, son: dogru ? 'Bu cümle doğruydu.' : son };
    });
  }
  return SikliOyun(kok, V, { is: 'yanlis', ad: 'Yanlışı Bul', acik: 'Sık yapılan yanlışları yakala. Yanıtından sonra kuralı kısaca okursun.', TUR: 10, BIR: 3, uret: uret, sure: function (d) { return d === 4 ? 30 : 0; }, dereceler: OY3.der(function (i) { return ['A1: iki cümleden doğrusunu seç', 'A1–A2: iki cümleden doğrusunu seç', 'A2–B1: yanlış sözcüğe dokun', 'B1–B2: yanlış sözcüğe dokun', 'C1–C2: yanlış olmayabilir, 30 saniye'][i]; }) });
}
