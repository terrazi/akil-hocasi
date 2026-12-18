/* ===== Geometri araç takımı: cisimler (köşe, yüz, ayrıt), çokgenler, kareli/noktalı kâğıt, kenar etiketli şekiller, ölçü kabı ===== */

/* ---------- geometrik cisimler ----------
   Prizma: ön yüz çokgeni (saat yönünde) + arkaya öteleme D. Görünürlük hesaplanır; gizli ayrıtlar kesik çizilir. */
const CISIM = {
  kup: { ad: 'Küp', on: [[-52, -52], [52, -52], [52, 52], [-52, 52]], D: [44, -30], kose: 8, yuz: 6, ayrit: 12, yuzler: 'Bütün yüzleri karedir.', renk: ['#7FB2FF', '#B9D5FF', '#4F8DEB'] },
  kare: { ad: 'Kare prizma', on: [[-36, -70], [36, -70], [36, 70], [-36, 70]], D: [30, -20], kose: 8, yuz: 6, ayrit: 12, yuzler: 'İki yüzü kare, dört yüzü dikdörtgendir.', renk: ['#FFB877', '#FFD9B0', '#E98B3A'] },
  dik: { ad: 'Dikdörtgen prizma', on: [[-82, -38], [82, -38], [82, 38], [-82, 38]], D: [40, -28], kose: 8, yuz: 6, ayrit: 12, yuzler: 'Bütün yüzleri dikdörtgendir.', renk: ['#7ED9B4', '#B7EDD6', '#3FB487'] },
  ucgen: { ad: 'Üçgen prizma', on: [[0, -52], [56, 44], [-56, 44]], D: [92, -34], kose: 6, yuz: 5, ayrit: 9, yuzler: 'İki yüzü üçgen, üç yüzü dikdörtgendir.', renk: ['#C3A8FF', '#E0D2FF', '#9A78EE'] },
  silindir: { ad: 'Silindir', kose: 0, yuzler: 'İki düz yüzü daire şeklindedir; yan yüzü eğridir.', renk: ['#FF9DBB', '#FFD0DE', '#E66A92'] },
  kure: { ad: 'Küre', kose: 0, yuzler: 'Yüzeyi eğridir; düz yüzü yoktur.', renk: ['#FFD86B', '#FFF0B8', '#E0AE1F'] }
};
const CISIM_SIRA = ['kup', 'kare', 'dik', 'ucgen', 'silindir', 'kure'], PRIZMA = ['kup', 'kare', 'dik', 'ucgen'];
/* prizmanın çizim verisi: köşeler, ayrıtlar (görünür mü), yüzler (görünür mü) — hepsi ortalanmış yerel koordinatta */
function cisimVeri(tur) {
  const c = CISIM[tur], P = c.on, n = P.length, D = c.D, ox = -D[0] / 2, oy = -D[1] / 2, V = [], E = [], F = [], yan = [];
  for (let i = 0; i < n; i++) V.push([P[i][0] + ox, P[i][1] + oy]);
  for (let i = 0; i < n; i++) V.push([P[i][0] + D[0] + ox, P[i][1] + D[1] + oy]);
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], nx = b[1] - a[1], ny = -(b[0] - a[0]); yan.push(nx * D[0] + ny * D[1] > 0.001); }
  F.push({ idx: P.map(function (_, i) { return i; }), gor: true, tip: 'on' });
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; F.push({ idx: [i, j, n + j, n + i], gor: yan[i], tip: 'yan', sira: i }); }
  F.push({ idx: P.map(function (_, i) { return n + i; }), gor: false, tip: 'arka' });
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; E.push([i, j, true]); E.push([n + i, n + j, yan[i]]); E.push([i, n + i, yan[i] || yan[(i + n - 1) % n]]); }
  return { V: V, E: E, F: F, n: n };
}
function cisimIc(tur, x, y, s) {
  const c = CISIM[tur], R = c.renk; s = s || 1; let h = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
  if (tur === 'kure') return h + '<circle cx="0" cy="0" r="62" fill="' + R[0] + '" stroke="#22305A" stroke-width="3"/><ellipse cx="-20" cy="-24" rx="20" ry="12" fill="' + R[1] + '" opacity=".9"/><path d="M-62 0A62 20 0 0 0 62 0" fill="none" stroke="#22305A" stroke-width="2" stroke-dasharray="5 5" opacity=".55"/></g>';
  if (tur === 'silindir') return h + '<path d="M-48 -54V54A48 16 0 0 0 48 54V-54" fill="' + R[0] + '" stroke="#22305A" stroke-width="3" stroke-linejoin="round"/><path d="M-48 54A48 16 0 0 1 48 54" fill="none" stroke="#22305A" stroke-width="2" stroke-dasharray="5 5" opacity=".55"/><ellipse cx="0" cy="-54" rx="48" ry="16" fill="' + R[1] + '" stroke="#22305A" stroke-width="3"/></g>';
  const v = cisimVeri(tur), yol = function (idx) { return 'M' + idx.map(function (i) { return v.V[i][0].toFixed(1) + ' ' + v.V[i][1].toFixed(1); }).join('L') + 'Z'; };
  v.E.forEach(function (e) { if (!e[2]) h += '<path d="M' + v.V[e[0]].join(' ') + 'L' + v.V[e[1]].join(' ') + '" stroke="#22305A" stroke-width="2" stroke-dasharray="5 5" opacity=".5"/>'; });
  v.F.forEach(function (f) { if (f.gor) h += '<path d="' + yol(f.idx) + '" fill="' + (f.tip === 'on' ? R[0] : f.sira % 2 === 0 ? R[1] : R[2]) + '" fill-opacity=".92" stroke="none"/>'; });
  v.E.forEach(function (e) { if (e[2]) h += '<path d="M' + v.V[e[0]].join(' ') + 'L' + v.V[e[1]].join(' ') + '" stroke="#22305A" stroke-width="3" stroke-linecap="round"/>'; });
  return h + '</g>';
}
function cisimSvg(tur) { return '<svg viewBox="0 0 440 200" role="img" aria-label="Geometrik cisim">' + cisimIc(tur, 220, 100, 1.05) + '</svg>'; }
function sCisim(S, x, y, tur, s) { return S.e(x, y, function (n) { n.innerHTML = cisimIc(tur, 0, 0, s || 1); }); }

/* ---------- çokgenler ---------- */
function duzgun(n, r, aci) { const l = []; for (let i = 0; i < n; i++) { const a = (aci === undefined ? -90 : aci) * Math.PI / 180 + i * 2 * Math.PI / n; l.push([+(r * Math.cos(a)).toFixed(1), +(r * Math.sin(a)).toFixed(1)]); } return l; }
/* kenar sayısına göre şekil çeşitleri (düzgün ve düzgün olmayan); hepsi yaklaşık ±70 birimlik kutuya sığar */
const SEKIL = {
  3: [duzgun(3, 70), [[-60, 50], [60, 50], [-60, -50]], [[-70, 40], [70, 52], [18, -56]], [[0, 56], [-66, -40], [66, -40]]],
  4: [[[-55, -55], [55, -55], [55, 55], [-55, 55]], [[-76, -40], [76, -40], [76, 40], [-76, 40]], [[-40, -50], [40, -50], [72, 50], [-72, 50]], [[-66, -18], [10, -58], [68, 20], [-30, 56]], [[-70, -46], [44, -46], [70, 46], [-44, 46]]],
  5: [duzgun(5, 66), [[-52, 56], [-52, -12], [0, -60], [52, -12], [52, 56]], [[-70, 10], [-20, -56], [56, -40], [70, 36], [-30, 56]]],
  6: [duzgun(6, 66), [[-66, -50], [8, -50], [8, 0], [66, 0], [66, 50], [-66, 50]], [[-72, 0], [-30, -50], [36, -50], [72, 0], [36, 50], [-30, 50]]],
  8: [duzgun(8, 66, -67.5), [[-36, -60], [36, -60], [70, -24], [70, 24], [36, 60], [-36, 60], [-70, 24], [-70, -24]], [[-70, -56], [70, -56], [70, 0], [30, 0], [30, 56], [-30, 56], [-30, 0], [-70, 0]]]
};
const SEKIL_AD = { 3: 'Üçgen', 4: 'Dörtgen', 5: 'Beşgen', 6: 'Altıgen', 8: 'Sekizgen' }, SEKIL_N = [3, 4, 5, 6, 8], SEKIL_RENK = ['#7FB2FF', '#FFB877', '#7ED9B4', '#C3A8FF', '#FF9DBB', '#FFD86B'];
function yolD(P, x, y, s) { s = s || 1; return 'M' + P.map(function (p) { return (x + p[0] * s).toFixed(1) + ' ' + (y + p[1] * s).toFixed(1); }).join('L') + 'Z'; }
function sekilIc(P, x, y, renk, s, kalin) { return '<path d="' + yolD(P, x, y, s) + '" fill="' + (renk || '#7FB2FF') + '" stroke="#22305A" stroke-width="' + (kalin || 3) + '" stroke-linejoin="round"/>'; }
function sekilSvg(P, renk) { return '<svg viewBox="0 0 440 180" role="img" aria-label="Geometrik şekil">' + sekilIc(P, 220, 90, renk, 1.15) + '</svg>'; }
/* birkaç şekil yan yana: liste [[noktalar, renk], ...] */
function sekillerSvg(liste) {
  const n = liste.length, sut = Math.min(4, n), sat = Math.ceil(n / sut), hw = 440 / sut, H = sat * 110 + 6; let h = '<svg viewBox="0 0 440 ' + H + '" role="img" aria-label="Geometrik şekiller">';
  liste.forEach(function (l, i) { h += sekilIc(l[0], hw / 2 + (i % sut) * hw, 58 + Math.floor(i / sut) * 110, l[1], Math.min(0.62, hw / 190), 2.5); });
  return h + '</svg>';
}
function sSekil(S, x, y, P, renk, s) { return S.e(x, y, function (n) { n.innerHTML = sekilIc(P, 0, 0, renk, s || 1); }); }

/* ---------- kareli ve noktalı kâğıt ----------
   birim: bir karenin kenarı (px). şekiller: [{P: [[sütun, satır], ...] (ızgara koordinatı), renk, kapali: true|false, nokta: true}] */
function kagitSvg(sut, sat, sekiller, o) {
  o = o || {}; const b = o.birim || Math.min(34, Math.floor(400 / sut), Math.floor(210 / sat)), W = 440, H = sat * b + 24, x0 = (W - sut * b) / 2, y0 = 12; let h = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (o.noktali ? 'Noktalı' : 'Kareli') + ' kâğıt üzerinde çizim">';
  if (o.noktali) { for (let i = 0; i <= sut; i++) for (let j = 0; j <= sat; j++) h += '<circle cx="' + (x0 + i * b) + '" cy="' + (y0 + j * b) + '" r="2.6" fill="#9AA8C6"/>'; }
  else { h += '<rect x="' + x0 + '" y="' + y0 + '" width="' + (sut * b) + '" height="' + (sat * b) + '" fill="#FFFFFF"/>'; for (let i = 0; i <= sut; i++) h += '<path d="M' + (x0 + i * b) + ' ' + y0 + 'v' + (sat * b) + '" stroke="#C9D5EC" stroke-width="1.4"/>'; for (let j = 0; j <= sat; j++) h += '<path d="M' + x0 + ' ' + (y0 + j * b) + 'h' + (sut * b) + '" stroke="#C9D5EC" stroke-width="1.4"/>'; }
  (sekiller || []).forEach(function (s) {
    const pt = s.P.map(function (p) { return (x0 + p[0] * b) + ' ' + (y0 + p[1] * b); });
    h += '<path d="M' + pt.join('L') + (s.kapali === false ? '' : 'Z') + '" fill="' + (s.kapali === false ? 'none' : (s.renk || '#7FB2FF')) + '" fill-opacity=".55" stroke="' + (s.cizgi || '#22305A') + '" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"' + (s.kesik ? ' stroke-dasharray="7 6"' : '') + '/>';
    if (s.nokta) s.P.forEach(function (p, i) { h += '<circle cx="' + (x0 + p[0] * b) + '" cy="' + (y0 + p[1] * b) + '" r="6.5" fill="#E0392B" stroke="#fff" stroke-width="2"/>' + (s.harf ? '<text x="' + (x0 + p[0] * b + (s.harfYon ? s.harfYon[i][0] : 12)) + '" y="' + (y0 + p[1] * b + (s.harfYon ? s.harfYon[i][1] : -8)) + '" font-size="15" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:800">' + 'ABCDEFGH'.charAt(i) + '</text>' : ''); });
  });
  return h + '</svg>';
}
/* ızgara üzerindeki kapalı şeklin çevre uzunluğu (yatay-dikey kenarlar, birim cinsinden) */
function izgaraCevre(P) { let t = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; t += Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); } return t; }

/* ---------- kenar uzunlukları yazılı şekil ---------- etiketler: kenar sırasına göre yazılar (null: yazma) */
function kenarliSvg(P, etiketler, renk) {
  const cx = 220, cy = 96, s = 1.05; let h = '<svg viewBox="0 0 440 196" role="img" aria-label="Kenar uzunlukları yazılı şekil">' + sekilIc(P, cx, cy, renk || '#B9D5FF', s);
  let mx = 0, my = 0; P.forEach(function (p) { mx += p[0]; my += p[1]; }); mx /= P.length; my /= P.length;
  P.forEach(function (a, i) {
    if (etiketler[i] === null || etiketler[i] === undefined) return;
    const b = P[(i + 1) % P.length], ox = (a[0] + b[0]) / 2, oy = (a[1] + b[1]) / 2; let nx = b[1] - a[1], ny = -(b[0] - a[0]); const u = Math.sqrt(nx * nx + ny * ny) || 1; nx /= u; ny /= u;
    if ((ox - mx) * nx + (oy - my) * ny < 0) { nx = -nx; ny = -ny; }
    h += '<text x="' + (cx + ox * s + nx * 24).toFixed(1) + '" y="' + (cy + oy * s + ny * 18 + 6).toFixed(1) + '" font-size="19" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:800">' + etiketler[i] + '</text>';
  });
  return h + '</svg>';
}

/* ---------- ölçü kabı (litre) ---------- kapasite: litre; dolu: litre (yarım olabilir) */
function kapIc(x, y, kapasite, dolu, renk, w, hh) {
  w = w || 86; hh = hh || 150; const b = hh / (kapasite + 0.4), yt = y + hh; let h = '<rect x="' + x + '" y="' + (yt - dolu * b).toFixed(1) + '" width="' + w + '" height="' + (dolu * b).toFixed(1) + '" fill="' + (renk || '#7FC4FF') + '" opacity=".85"/><path d="M' + x + ' ' + y + 'V' + yt + 'H' + (x + w) + 'V' + y + '" fill="none" stroke="#22305A" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>';
  for (let i = 1; i <= kapasite * 2; i++) { const yy = yt - i * b / 2, tam = i % 2 === 0; h += '<path d="M' + x + ' ' + yy.toFixed(1) + 'h' + (tam ? 20 : 11) + '" stroke="#22305A" stroke-width="' + (tam ? 2.6 : 1.6) + '"/>' + (tam ? '<text x="' + (x - 8) + '" y="' + (yy + 5).toFixed(1) + '" font-size="14" text-anchor="end" fill="#22305A" style="font-family:var(--f-display);font-weight:800">' + (i / 2) + ' L</text>' : ''); }
  return h;
}
function kapSvg(kapasite, dolu, renk) { return '<svg viewBox="0 0 440 190" role="img" aria-label="Litre ölçekli ölçü kabı">' + kapIc(190, 18, kapasite, dolu, renk) + '</svg>'; }
/* iki kap yan yana (karşılaştırma) */
function ikiKapSvg(k1, d1, k2, d2) { return '<svg viewBox="0 0 440 190" role="img" aria-label="Litre ölçekli iki ölçü kabı">' + kapIc(96, 18, k1, d1, '#7FC4FF') + '<text x="139" y="186" font-size="15" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:800">A kabı</text>' + kapIc(278, 18, k2, d2, '#FFB877') + '<text x="321" y="186" font-size="15" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:800">B kabı</text></svg>'; }
function litreYaz(v) { const t = Math.floor(v), y = v - t > 0.01; return t && y ? t + ' buçuk litre' : t ? t + ' litre' : 'yarım litre'; }
