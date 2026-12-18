/* ===== Simetri ve veri araç takımı: boyalı kareli desen, simetri doğrusu, yönerge yolu; çetele, sıklık tablosu, nokta ve şekil grafiği ===== */

/* ---------- kareli desen ----------
   hucreler: [[sütun, satır], ...] (0'dan). o: {dikey: çizgi sütunu, yatay: çizgi satırı, ikinci: [[s, r]...], renk, renk2, soru: [[s, r, etiket]...], etiket: true, birim} */
function motifSvg(sut, sat, hucreler, o) {
  o = o || {}; const b = o.birim || Math.min(36, Math.floor(380 / sut), Math.floor(190 / sat)), W = 440, e = o.etiket ? 22 : 0, H = sat * b + 22 + e, x0 = (W - sut * b) / 2 + e / 2, y0 = 11 + e;
  let h = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Kareli kâğıtta desen">' + '<rect x="' + x0 + '" y="' + y0 + '" width="' + (sut * b) + '" height="' + (sat * b) + '" fill="#FFFFFF"/>';
  const kare = function (c, renk, sinif) { return '<rect class="' + sinif + '" x="' + (x0 + c[0] * b) + '" y="' + (y0 + c[1] * b) + '" width="' + b + '" height="' + b + '" fill="' + renk + '"/>'; };
  (hucreler || []).forEach(function (c) { h += kare(c, o.renk || '#4F8DEB', 'h1'); });
  (o.ikinci || []).forEach(function (c) { h += kare(c, o.renk2 || '#F47230', 'h2'); });
  for (let i = 0; i <= sut; i++) h += '<path d="M' + (x0 + i * b) + ' ' + y0 + 'v' + (sat * b) + '" stroke="#B4C2DE" stroke-width="1.4"/>';
  for (let j = 0; j <= sat; j++) h += '<path d="M' + x0 + ' ' + (y0 + j * b) + 'h' + (sut * b) + '" stroke="#B4C2DE" stroke-width="1.4"/>';
  (o.soru || []).forEach(function (c) { h += '<rect class="hs" x="' + (x0 + c[0] * b + 3) + '" y="' + (y0 + c[1] * b + 3) + '" width="' + (b - 6) + '" height="' + (b - 6) + '" rx="5" fill="#FFF3C4" stroke="#8A6400" stroke-width="2"/><text x="' + (x0 + (c[0] + 0.5) * b) + '" y="' + (y0 + (c[1] + 0.5) * b + 6) + '" font-size="' + Math.min(17, b * 0.5) + '" text-anchor="middle" fill="#8A6400" style="font-family:var(--f-display);font-weight:800">' + c[2] + '</text>'; });
  if (o.etiket) { for (let i = 0; i < sut; i++) h += '<text class="es" x="' + (x0 + (i + 0.5) * b) + '" y="' + (y0 - 7) + '" font-size="15" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:800">' + 'ABCDEFGHIJ'.charAt(i) + '</text>'; for (let j = 0; j < sat; j++) h += '<text class="er" x="' + (x0 - 10) + '" y="' + (y0 + (j + 0.5) * b + 5) + '" font-size="15" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:800">' + (j + 1) + '</text>'; }
  if (o.dikey !== undefined) h += '<path class="sd" d="M' + (x0 + o.dikey * b) + ' ' + (y0 - 8) + 'v' + (sat * b + 16) + '" stroke="#E0392B" stroke-width="3.5" stroke-dasharray="9 6" stroke-linecap="round"/>';
  if (o.yatay !== undefined) h += '<path class="sy" d="M' + (x0 - 8) + ' ' + (y0 + o.yatay * b) + 'h' + (sut * b + 16) + '" stroke="#E0392B" stroke-width="3.5" stroke-dasharray="9 6" stroke-linecap="round"/>';
  return h + '</svg>';
}
function yansitD(c, eksen) { return [2 * eksen - 1 - c[0], c[1]]; }   /* dikey doğru (sütun çizgisi = eksen) */
function yansitY(c, eksen) { return [c[0], 2 * eksen - 1 - c[1]]; }   /* yatay doğru (satır çizgisi = eksen) */
function hucreAd(c) { return 'ABCDEFGHIJ'.charAt(c[0]) + (c[1] + 1); }
/* rastgele yarım desen: sütun 0..yarim-1, satır 0..sat-1 içinde n kare; eksene komşu en az bir kare */
function yarimDesen(r, yarim, sat, n) {
  const hepsi = []; for (let i = 0; i < yarim; i++) for (let j = 0; j < sat; j++) hepsi.push([i, j]);
  for (let g = 0; g < 60; g++) { const l = r.shuffle(hepsi).slice(0, n); if (l.some(function (c) { return c[0] === yarim - 1; }) && l.some(function (c) { return c[0] < yarim - 1; })) return l.sort(function (a, b2) { return a[1] - b2[1] || a[0] - b2[0]; }); }
  return [[yarim - 1, 0], [yarim - 2, 1], [yarim - 1, 1]];
}
function ayni(a, b) { const k = function (l) { return l.map(function (c) { return c[0] + ',' + c[1]; }).sort().join(';'); }; return k(a) === k(b); }

/* ---------- şekil + aday simetri doğrusu ---------- sekil: 'kare' | 'dik' | 'daire'; cizgiler: ['dikey','yatay','kosegen1','kosegen2','kaymisD','kaymisY','egik'] */
const SM_AD = { kare: 'Kare', dik: 'Dikdörtgen', daire: 'Daire' };
function smGecerli(sekil, c) { return c === 'dikey' || c === 'yatay' ? true : c === 'kosegen1' || c === 'kosegen2' ? sekil !== 'dik' : c === 'egik' ? sekil === 'daire' : false; }
function smCizgiYol(sekil, c, w, h) { const t = 16; return c === 'dikey' ? [0, -h - t, 0, h + t] : c === 'yatay' ? [-w - t, 0, w + t, 0] : c === 'kosegen1' ? [-w - (sekil === 'daire' ? -10 : 10), -h - (sekil === 'daire' ? -10 : 10) * h / w, w + (sekil === 'daire' ? -10 : 10), h + (sekil === 'daire' ? -10 : 10) * h / w] : c === 'kosegen2' ? [w + (sekil === 'daire' ? -10 : 10), -h - (sekil === 'daire' ? -10 : 10) * h / w, -w - (sekil === 'daire' ? -10 : 10), h + (sekil === 'daire' ? -10 : 10) * h / w] : c === 'kaymisD' ? [w * 0.45, -h - t, w * 0.45, h + t] : c === 'kaymisY' ? [-w - t, -h * 0.45, w + t, -h * 0.45] : [-w * 0.5 - 8, -h - 12, w * 0.5 + 8, h + 12]; }
function simetriIc(sekil, cizgiler, x, y, no) {
  const w = sekil === 'dik' ? 104 : 68, hh = 68, RK = ['#E0392B', '#1A4CB0', '#0A7A4F', '#8A4FD0']; let h = '<g transform="translate(' + x + ' ' + y + ')">' + (sekil === 'daire' ? '<circle class="sk" cx="0" cy="0" r="68" fill="#FFE9A8" stroke="#22305A" stroke-width="3"/><circle cx="0" cy="0" r="3.5" fill="#22305A"/>' : '<rect class="sk" x="' + (-w) + '" y="' + (-hh) + '" width="' + (2 * w) + '" height="' + (2 * hh) + '" fill="' + (sekil === 'kare' ? '#B9D5FF' : '#B7EDD6') + '" stroke="#22305A" stroke-width="3"/>');
  cizgiler.forEach(function (c, i) { const p = smCizgiYol(sekil, c, w, hh); h += '<path class="cz" data-c="' + c + '" d="M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + p[2].toFixed(1) + ' ' + p[3].toFixed(1) + '" stroke="' + RK[i % 4] + '" stroke-width="3.5" stroke-dasharray="9 6" stroke-linecap="round"/>' + (no ? '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="11" fill="' + RK[i % 4] + '"/><text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 5).toFixed(1) + '" font-size="14" text-anchor="middle" fill="#fff" style="font-family:var(--f-display);font-weight:800">' + (i + 1) + '</text>' : ''); });
  return h + '</g>';
}
function simetriSvg(sekil, cizgiler, no) { return '<svg viewBox="0 0 440 196" role="img" aria-label="' + SM_AD[sekil] + ' ve kesikli çizgiler">' + simetriIc(sekil, cizgiler, 220, 98, no) + '</svg>'; }

/* ---------- yönerge (kodlama) yolu ---------- adım: [yön, birim]; yön: 'R' sağ, 'L' sol, 'U' yukarı, 'D' aşağı */
const YON_OK = { R: '→', L: '←', U: '↑', D: '↓' }, YON_AD = { R: 'sağa', L: 'sola', U: 'yukarı', D: 'aşağı' }, YON_V = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] };
function kodYaz(l) { return l.map(function (a) { return a[1] + ' ' + YON_OK[a[0]]; }).join(',  '); }
function kodSoz(l) { return l.map(function (a) { return a[1] + ' birim ' + YON_AD[a[0]]; }).join(', '); }
function kodYol(bas, l) { const P = [bas.slice()]; let x = bas[0], y = bas[1]; l.forEach(function (a) { x += YON_V[a[0]][0] * a[1]; y += YON_V[a[0]][1] * a[1]; P.push([x, y]); }); return P; }
function kodYansit(l, dikey) { const M = dikey ? { R: 'L', L: 'R', U: 'U', D: 'D' } : { R: 'R', L: 'L', U: 'D', D: 'U' }; return l.map(function (a) { return [M[a[0]], a[1]]; }); }
/* rastgele yarım şekil yönergesi: eksen üzerindeki bir noktadan başlar, sağa açılır, yukarı çıkar, eksene geri döner */
function kodUret(r) { const a = r.int(1, 3), b = r.int(1, 3), t = r.int(0, 2); return t === 0 ? [['R', a], ['U', b], ['L', a]] : t === 1 ? [['R', a + 1], ['U', b], ['L', 1], ['U', 1], ['L', a]] : [['R', a], ['U', b], ['R', 1], ['U', 1], ['L', a + 1]]; }
/* noktalı kâğıtta yol(lar): yollar [{P: [[x, y]...], renk}], eksen: {dikey: x} | {yatay: y}, harfler: [[x, y, 'A']...] */
function yolSvg(sut, sat, yollar, o) {
  o = o || {}; const b = Math.min(36, Math.floor(380 / sut), Math.floor(180 / sat)), W = 440, H = sat * b + 30, x0 = (W - sut * b) / 2, y0 = 15; let h = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Noktalı kâğıtta yönergeyle çizilen yol">';
  for (let i = 0; i <= sut; i++) for (let j = 0; j <= sat; j++) h += '<circle cx="' + (x0 + i * b) + '" cy="' + (y0 + j * b) + '" r="2.4" fill="#9AA8C6"/>';
  if (o.dikey !== undefined) h += '<path class="sd" d="M' + (x0 + o.dikey * b) + ' ' + (y0 - 9) + 'v' + (sat * b + 18) + '" stroke="#E0392B" stroke-width="3" stroke-dasharray="9 6" stroke-linecap="round"/>';
  if (o.yatay !== undefined) h += '<path class="sy" d="M' + (x0 - 9) + ' ' + (y0 + o.yatay * b) + 'h' + (sut * b + 18) + '" stroke="#E0392B" stroke-width="3" stroke-dasharray="9 6" stroke-linecap="round"/>';
  yollar.forEach(function (y) { h += '<path class="yl" d="M' + y.P.map(function (p) { return (x0 + p[0] * b) + ' ' + (y0 + p[1] * b); }).join('L') + '" fill="none" stroke="' + (y.renk || '#1A4CB0') + '" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>'; });
  (o.harfler || []).forEach(function (p) { h += '<circle class="hn" cx="' + (x0 + p[0] * b) + '" cy="' + (y0 + p[1] * b) + '" r="7" fill="' + (p[3] || '#0A7A4F') + '" stroke="#fff" stroke-width="2"/><text class="ht" x="' + (x0 + p[0] * b + 13) + '" y="' + (y0 + p[1] * b - 8) + '" font-size="15" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:800">' + p[2] + '</text>'; });
  return h + '</svg>';
}

/* ---------- veri: çetele, sıklık tablosu, nokta grafiği, şekil grafiği ---------- veri: [[ad, sayı], ...] */
function ceteleIc(n, x, y) {
  let h = '', cx = x; const grup = Math.floor(n / 5), kalan = n % 5;
  for (let g = 0; g < grup; g++) { for (let i = 0; i < 4; i++) h += '<path class="ct" d="M' + (cx + i * 7) + ' ' + (y - 11) + 'v22" stroke="#22305A" stroke-width="2.6" stroke-linecap="round"/>'; h += '<path class="cb" d="M' + (cx - 4) + ' ' + (y + 8) + 'L' + (cx + 25) + ' ' + (y - 8) + '" stroke="#22305A" stroke-width="2.6" stroke-linecap="round"/>'; cx += 38; }
  for (let i = 0; i < kalan; i++) h += '<path class="ct" d="M' + (cx + i * 7) + ' ' + (y - 11) + 'v22" stroke="#22305A" stroke-width="2.6" stroke-linecap="round"/>';
  return h;
}
/* tablo: tur 'cetele' (çetele sütunu) | 'siklik' (sayı sütunu) | 'ikisi'; gizli: sayısı "?" gösterilecek satır */
function tabloSvg(baslik, veri, tur, gizli) {
  const n = veri.length, sy = 32, W = 440, x1 = 30, xr = W - 30, x2 = tur === 'siklik' ? 250 : 170, x3 = 330, H = (n + 1) * sy + 14, cx1 = (x1 + x2) / 2, cxc = (x2 + (tur === 'ikisi' ? x3 : xr)) / 2, cxs = ((tur === 'ikisi' ? x3 : x2) + xr) / 2;
  const yz = function (x, y, t, kalin, sinif) { return '<text class="' + sinif + '" x="' + x + '" y="' + y + '" font-size="15" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:' + (kalin ? 800 : 700) + '">' + t + '</text>'; };
  let h = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + baslik[0] + ' tablosu"><rect x="' + x1 + '" y="7" width="' + (xr - x1) + '" height="' + ((n + 1) * sy) + '" rx="8" fill="#FFFFFF" stroke="#22305A" stroke-width="2.5"/><rect x="' + x1 + '" y="7" width="' + (xr - x1) + '" height="' + sy + '" rx="8" fill="#D9E8FF" stroke="#22305A" stroke-width="2.5"/>';
  h += yz(cx1, 28, baslik[0], 1, 'tb') + (tur !== 'siklik' ? yz(cxc, 28, 'Çetele', 1, 'tb') : '') + (tur !== 'cetele' ? yz(cxs, 28, baslik[1], 1, 'tb') : '');
  h += '<path d="M' + x2 + ' 7v' + ((n + 1) * sy) + (tur === 'ikisi' ? 'M' + x3 + ' 7v' + ((n + 1) * sy) : '') + '" stroke="#22305A" stroke-width="2"/>';
  veri.forEach(function (v, i) {
    const y = 7 + (i + 1) * sy; h += '<path d="M' + x1 + ' ' + y + 'h' + (xr - x1) + '" stroke="#22305A" stroke-width="1.5"/>' + yz(cx1, y + 21, v[0], 0, 'ta');
    if (tur !== 'siklik') h += '<g class="tc" data-i="' + i + '">' + ceteleIc(v[1], x2 + 12, y + sy / 2) + '</g>';
    if (tur !== 'cetele') h += yz(cxs, y + 21, gizli === i ? '?' : v[1], 1, 'ts');
  });
  return h + '</svg>';
}
/* nokta grafiği: sayı doğrusu benzeri eksen üzerinde her veri için üst üste noktalar */
function noktaGrafikSvg(veri, baslik) {
  const n = veri.length, mx = Math.max.apply(null, veri.map(function (v) { return v[1]; })), dy = Math.min(22, 130 / Math.max(mx, 1)), W = 440, H = mx * dy + 62, yb = H - 40, dx = Math.min(84, 380 / n), x0 = (W - dx * n) / 2 + dx / 2; let h = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (baslik || 'Nokta grafiği') + '"><path d="M' + (x0 - dx / 2 - 4) + ' ' + yb + 'H' + (x0 + dx * (n - 0.5) + 4) + '" stroke="#22305A" stroke-width="3" stroke-linecap="round"/>';
  veri.forEach(function (v, i) { const x = x0 + i * dx; h += '<path d="M' + x + ' ' + yb + 'v7" stroke="#22305A" stroke-width="2.5"/><text class="ne" x="' + x + '" y="' + (yb + 24) + '" font-size="' + (String(v[0]).length > 8 ? 12 : 14.5) + '" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:800">' + v[0] + '</text>'; for (let k = 0; k < v[1]; k++) h += '<circle class="nk" data-i="' + i + '" cx="' + x + '" cy="' + (yb - 12 - k * dy).toFixed(1) + '" r="' + Math.min(8, dy * 0.42).toFixed(1) + '" fill="#257DE0" stroke="#fff" stroke-width="1.5"/>'; });
  return h + '</svg>';
}
/* şekil (nesne) grafiği: her satırda şekiller; her şekil bir veriyi gösterir */
function sekilGrafikSvg(veri, emoji, birim) {
  const n = veri.length, sy = 34, W = 440, H = n * sy + 44; let h = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Şekil grafiği">';
  veri.forEach(function (v, i) { const y = 8 + i * sy; h += '<path d="M24 ' + (y + sy) + 'H416" stroke="#C9D5EC" stroke-width="1.4"/><text class="se" x="118" y="' + (y + 23) + '" font-size="' + (String(v[0]).length > 9 ? 13 : 15) + '" text-anchor="end" fill="#22305A" style="font-family:var(--f-display);font-weight:800">' + v[0] + '</text><g class="sg" data-i="' + i + '">'; for (let k = 0; k < v[1]; k++) h += '<text class="sm" x="' + (142 + k * 26) + '" y="' + (y + 25) + '" font-size="20" text-anchor="middle">' + emoji + '</text>'; h += '</g>'; });
  return h + '<path d="M126 6V' + (8 + n * sy) + '" stroke="#22305A" stroke-width="2.5"/><text class="sa" x="220" y="' + (H - 9) + '" font-size="14.5" text-anchor="middle" fill="#5B6C93" style="font-family:var(--f-display);font-weight:800">Her ' + emoji + ' = 1 ' + (birim || 'öğrenci') + '</text></svg>';
}
