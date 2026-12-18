/* ===== Ortak çizim kiti: kesir modelleri, saat, cetvel, para, sayı doğrusu =====
   Sahnede (S.e içinde svgEl ile) ve soruların resimlerinde (svg metni) aynı çizimler kullanılır. */
const KIT = { dolu: '#2F7BFF', bos: '#FFFFFF', cizgi: '#22305A', vurgu: '#FFC61A' };

/* ---------- kesir ---------- */
/* svg metni: tip = daire | cubuk | kare; payda eş parça, ilk `pay` parça boyalı. o.esDegil: parçalar eş değil (yalnız payda 2) */
function kesirIc(tip, payda, pay, x, y, R, renk, o) {
  o = o || {}; const dolu = renk || KIT.dolu; let s = '';
  if (tip === 'daire') {
    if (o.esDegil) { s += '<circle cx="' + x + '" cy="' + y + '" r="' + R + '" fill="' + KIT.bos + '"/><path d="M' + (x + R * 0.35) + ' ' + (y - R * 0.937) + 'A' + R + ' ' + R + ' 0 0 1 ' + (x + R * 0.35) + ' ' + (y + R * 0.937) + 'Z" fill="' + dolu + '"/><path d="M' + (x + R * 0.35) + ' ' + (y - R * 0.937) + 'V' + (y + R * 0.937) + '" stroke="' + KIT.cizgi + '" stroke-width="2.5"/>'; }
    else if (payda === 1) s += '<circle cx="' + x + '" cy="' + y + '" r="' + R + '" fill="' + (pay ? dolu : KIT.bos) + '"/>';
    else for (let i = 0; i < payda; i++) {
      const a0 = -Math.PI / 2 + i * 2 * Math.PI / payda, a1 = a0 + 2 * Math.PI / payda;
      s += '<path d="M' + x + ' ' + y + 'L' + (x + R * Math.cos(a0)).toFixed(1) + ' ' + (y + R * Math.sin(a0)).toFixed(1) + 'A' + R + ' ' + R + ' 0 ' + (payda === 1 ? 1 : 0) + ' 1 ' + (x + R * Math.cos(a1)).toFixed(1) + ' ' + (y + R * Math.sin(a1)).toFixed(1) + 'Z" fill="' + (i < pay ? dolu : KIT.bos) + '" stroke="' + KIT.cizgi + '" stroke-width="2.5" stroke-linejoin="round"/>';
    }
    return s + '<circle cx="' + x + '" cy="' + y + '" r="' + R + '" fill="none" stroke="' + KIT.cizgi + '" stroke-width="3"/>';
  }
  if (tip === 'kare' && (payda === 4 || payda === 2 || payda === 1) && !o.esDegil) {
    const a = R * 2, sut = payda === 1 ? 1 : 2, sat = payda === 1 ? 1 : payda / 2;
    for (let i = 0; i < payda; i++) s += '<rect x="' + (x - R + (i % sut) * a / sut) + '" y="' + (y - R + Math.floor(i / sut) * a / sat) + '" width="' + (a / sut) + '" height="' + (a / sat) + '" fill="' + (i < pay ? dolu : KIT.bos) + '" stroke="' + KIT.cizgi + '" stroke-width="2.5"/>';
    return s + '<rect x="' + (x - R) + '" y="' + (y - R) + '" width="' + a + '" height="' + a + '" fill="none" stroke="' + KIT.cizgi + '" stroke-width="3"/>';
  }
  const W = o.W || R * 3.4, H = o.H || R * 0.9, x0 = x - W / 2, y0 = y - H / 2;
  if (o.esDegil) { s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + W + '" height="' + H + '" fill="' + KIT.bos + '"/><rect x="' + x0 + '" y="' + y0 + '" width="' + (W * 0.32) + '" height="' + H + '" fill="' + dolu + '"/><path d="M' + (x0 + W * 0.32) + ' ' + y0 + 'v' + H + '" stroke="' + KIT.cizgi + '" stroke-width="2.5"/>'; }
  else for (let i = 0; i < payda; i++) s += '<rect x="' + (x0 + i * W / payda).toFixed(1) + '" y="' + y0 + '" width="' + (W / payda).toFixed(1) + '" height="' + H + '" fill="' + (i < pay ? dolu : KIT.bos) + '" stroke="' + KIT.cizgi + '" stroke-width="2.5"/>';
  return s + '<rect x="' + x0 + '" y="' + y0 + '" width="' + W + '" height="' + H + '" rx="3" fill="none" stroke="' + KIT.cizgi + '" stroke-width="3"/>';
}
function kesirSvg(tip, payda, pay, o) { const cub = tip === 'cubuk' || (tip === 'kare' && payda !== 2 && payda !== 4); return '<svg viewBox="0 0 ' + (cub ? 360 : 220) + ' ' + (cub ? 110 : 200) + '" role="img" aria-label="Kesir modeli">' + (cub ? kesirIc('cubuk', payda, pay, 180, 55, 0, null, Object.assign({ W: 320, H: 70 }, o)) : kesirIc(tip, payda, pay, 110, 100, 84, null, o)) + '</svg>'; }
/* sahnede kesir modeli: S.e ögesi döner */
function sKesirModel(S, x, y, tip, payda, pay, R, renk, o) { return S.e(x, y, function (n) { n.innerHTML = kesirIc(tip, payda, pay, 0, 0, R, renk, o); }); }
/* alt alta kesir yazısı */
function kesirYaziCiz(n, x, y, pay, payda, boy, renk) { const c = renk || '#22305A', w = Math.max(String(pay).length, String(payda).length) * boy * 0.62 + 8; yazi(n, x, y - boy * 0.22, String(pay), boy, c); svgEl('path', { d: 'M' + (x - w / 2) + ' ' + y + 'h' + w, stroke: c, 'stroke-width': Math.max(2.5, boy / 11), 'stroke-linecap': 'round' }, n); yazi(n, x, y + boy * 0.92, String(payda), boy, c); }
function sKesirYazi(S, x, y, pay, payda, boy, renk) { return S.e(x, y, function (n) { kesirYaziCiz(n, 0, 0, pay, payda, boy, renk); }); }
/* 0-1 arası sayı doğrusu (svg metni): payda eş aralık, isaret: işaretli nokta sırası (pay) */
function kesirDogruIc(payda, isaret, x0, x1, y, etiketli) {
  let s = '<path d="M' + x0 + ' ' + y + 'H' + x1 + '" stroke="' + KIT.cizgi + '" stroke-width="3.5" stroke-linecap="round"/>';
  for (let i = 0; i <= payda; i++) { const x = x0 + (x1 - x0) * i / payda, uc = i === 0 || i === payda; s += '<path d="M' + x.toFixed(1) + ' ' + (y - (uc ? 14 : 9)) + 'v' + (uc ? 28 : 18) + '" stroke="' + KIT.cizgi + '" stroke-width="' + (uc ? 3.5 : 2.5) + '" stroke-linecap="round"/>'; if (uc) s += '<text x="' + x + '" y="' + (y + 40) + '" font-size="22" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:800">' + (i ? 1 : 0) + '</text>'; }
  if (isaret !== undefined && isaret !== null) { const x = x0 + (x1 - x0) * isaret / payda; s += '<circle cx="' + x.toFixed(1) + '" cy="' + y + '" r="9" fill="#E0392B" stroke="#fff" stroke-width="3"/>' + (etiketli ? '' : '<path d="M' + x.toFixed(1) + ' ' + (y - 44) + 'v22m-7 -8l7 8l7 -8" fill="none" stroke="#E0392B" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'); }
  return s;
}
function kesirDogruSvg(payda, isaret) { return '<svg viewBox="0 0 420 120" role="img" aria-label="Sayı doğrusu">' + kesirDogruIc(payda, isaret, 30, 390, 62) + '</svg>'; }

/* ---------- saat ---------- */
const SAAT_AD = ['on iki', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on', 'on bir', 'on iki'];
const SAAT_I = ['on ikiyi', 'biri', 'ikiyi', 'üçü', 'dördü', 'beşi', 'altıyı', 'yediyi', 'sekizi', 'dokuzu', 'onu', 'on biri', 'on ikiyi'];   // "üçü çeyrek geçiyor"
const SAAT_E = ['on ikiye', 'bire', 'ikiye', 'üçe', 'dörde', 'beşe', 'altıya', 'yediye', 'sekize', 'dokuza', 'ona', 'on bire', 'on ikiye'];   // "dörde çeyrek var"
const ROMEN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
/* saat (1-12) ve dakika (0, 15, 30, 45) → okunuş */
function saatOku(h, m) {
  h = ((h - 1) % 12 + 12) % 12 + 1; const s = h % 12 + 1;
  if (m === 0) return 'Saat ' + SAAT_AD[h]; if (m === 30) return buyuk(SAAT_AD[h]) + ' buçuk'; if (m === 15) return buyuk(SAAT_I[h]) + ' çeyrek geçiyor'; if (m === 45) return buyuk(SAAT_E[s]) + ' çeyrek var';
  return buyuk(SAAT_I[h]) + ' ' + m + ' geçiyor';
}
function iki(n) { return (n < 10 ? '0' : '') + n; }
function saatYuzIc(x, y, R, romen) {
  let s = '<circle cx="' + x + '" cy="' + y + '" r="' + R + '" fill="#FFFFFF" stroke="#22305A" stroke-width="' + (R / 14).toFixed(1) + '"/>';
  for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, b = i % 5 === 0, r1 = R * (b ? 0.86 : 0.91), r2 = R * 0.95; s += '<path d="M' + (x + r1 * Math.sin(a)).toFixed(1) + ' ' + (y - r1 * Math.cos(a)).toFixed(1) + 'L' + (x + r2 * Math.sin(a)).toFixed(1) + ' ' + (y - r2 * Math.cos(a)).toFixed(1) + '" stroke="#22305A" stroke-width="' + (b ? R / 32 : R / 70).toFixed(1) + '" stroke-linecap="round"/>'; }
  for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6, r = R * (romen ? 0.7 : 0.72); s += '<text x="' + (x + r * Math.sin(a)).toFixed(1) + '" y="' + (y - r * Math.cos(a) + R * (romen ? 0.055 : 0.07)).toFixed(1) + '" font-size="' + (R * (romen ? 0.15 : 0.2)).toFixed(1) + '" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:800">' + (romen ? ROMEN[i] : i) + '</text>'; }
  return s;
}
function saatIbreIc(x, y, R, h, m) {
  const am = m * 6, ah = (h % 12) * 30 + m * 0.5, ibre = function (a, r, w, c) { const t = a * Math.PI / 180; return '<path d="M' + x + ' ' + y + 'L' + (x + r * Math.sin(t)).toFixed(1) + ' ' + (y - r * Math.cos(t)).toFixed(1) + '" stroke="' + c + '" stroke-width="' + w.toFixed(1) + '" stroke-linecap="round"/>'; };
  return ibre(ah, R * 0.5, R / 11, '#E0392B') + ibre(am, R * 0.8, R / 17, '#2F7BFF') + '<circle cx="' + x + '" cy="' + y + '" r="' + (R / 14).toFixed(1) + '" fill="#22305A"/>';
}
function saatSvg(h, m, romen) { return '<svg viewBox="0 0 220 220" role="img" aria-label="Akrepli ve yelkovanlı saat">' + saatYuzIc(110, 110, 100, romen) + saatIbreIc(110, 110, 100, h, m) + '</svg>'; }
function dijitalIc(x, y, h, m, w) { const hh = w / 2.2; return '<rect x="' + (x - w / 2) + '" y="' + (y - hh / 2) + '" width="' + w + '" height="' + hh + '" rx="' + (hh / 5) + '" fill="#182244" stroke="#5B6C93" stroke-width="4"/><text x="' + x + '" y="' + (y + hh * 0.24) + '" font-size="' + (hh * 0.66) + '" text-anchor="middle" fill="#7CF5B5" style="font-family:var(--f-display);font-weight:800;letter-spacing:3px">' + iki(h) + ':' + iki(m) + '</text>'; }
function dijitalSvg(h, m) { return '<svg viewBox="0 0 260 130" role="img" aria-label="Dijital saat">' + dijitalIc(130, 65, h, m, 230) + '</svg>'; }

/* ---------- cetvel ---------- */
/* 0'dan başlayan cetvel; nesne: [başlangıç, bitiş] santimetre, renk */
function cetvelSvg(uz, bas, bit, renk) {
  const W = 440, x0 = 24, cm = (W - 48) / uz; let s = '<svg viewBox="0 0 ' + W + ' 130" role="img" aria-label="Cetvel ve ölçülen nesne">';
  s += '<rect x="' + (x0 + bas * cm) + '" y="16" width="' + ((bit - bas) * cm) + '" height="26" rx="8" fill="' + (renk || '#F47230') + '" stroke="#fff" stroke-width="2"/><path d="M' + (x0 + bas * cm) + ' 46v14M' + (x0 + bit * cm) + ' 46v14" stroke="#E0392B" stroke-width="2.5" stroke-dasharray="4 3"/>';
  s += '<rect x="' + (x0 - 14) + '" y="60" width="' + (W - 20) + '" height="54" rx="8" fill="#FFF3C4" stroke="#8A6400" stroke-width="2.5"/>';
  for (let i = 0; i <= uz; i++) { const x = x0 + i * cm; s += '<path d="M' + x.toFixed(1) + ' 60v' + 16 + '" stroke="#22305A" stroke-width="2.2"/><text x="' + x.toFixed(1) + '" y="98" font-size="15" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:800">' + i + '</text>'; if (i < uz) s += '<path d="M' + (x + cm / 2).toFixed(1) + ' 60v9" stroke="#22305A" stroke-width="1.4"/>'; }
  return s + '<text x="' + (W - 22) + '" y="111" font-size="11" text-anchor="end" fill="#8A6400" style="font-weight:800">cm</text></svg>';
}

/* ---------- para ---------- */
/* değerler kuruş cinsinden: 5, 10, 25, 50 (madenî), 100 (1 TL madenî), 500, 1000, 2000, 5000, 10000, 20000 (kâğıt) */
const PARA_RENK = { 500: ['#E9D9C4', '#7A5230'], 1000: ['#F6D0D0', '#A32B2B'], 2000: ['#D9EAD3', '#2E6B2E'], 5000: ['#FBE3C8', '#B85A00'], 10000: ['#D6E4F7', '#1A4CB0'], 20000: ['#EBDDF5', '#6A2FA0'] };
function paraAd(k) { return k < 100 ? k + ' kuruş' : (k / 100) + ' TL'; }
function paraIc(k, x, y) {
  if (k <= 100) { const r = k === 100 ? 25 : k === 50 ? 23 : k === 25 ? 21 : k === 10 ? 19 : 17, c = k === 100 ? ['#E8E8EE', '#8A8FA3'] : ['#FFE9A8', '#A8842A']; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="3"/><text x="' + x + '" y="' + (y + 2) + '" font-size="' + (k === 100 ? 17 : 15) + '" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:800">' + (k === 100 ? '1' : k) + '</text><text x="' + x + '" y="' + (y + 13) + '" font-size="8.5" text-anchor="middle" fill="#22305A" style="font-weight:800">' + (k === 100 ? 'TL' : 'kr') + '</text>'; }
  const c = PARA_RENK[k]; return '<rect x="' + (x - 46) + '" y="' + (y - 25) + '" width="92" height="50" rx="7" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="3"/><rect x="' + (x - 40) + '" y="' + (y - 19) + '" width="80" height="38" rx="4" fill="none" stroke="' + c[1] + '" stroke-width="1.2" stroke-dasharray="3 3"/><text x="' + x + '" y="' + (y + 8) + '" font-size="22" text-anchor="middle" fill="' + c[1] + '" style="font-family:var(--f-display);font-weight:800">' + (k / 100) + ' TL</text>';
}
function paraSvg(liste) {
  const sut = Math.min(4, liste.length), sat = Math.ceil(liste.length / sut), W = sut * 104 + 8, H = sat * 62 + 8; let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Paralar">';
  liste.forEach(function (k, i) { s += paraIc(k, 4 + (i % sut) * 104 + 52, 4 + Math.floor(i / sut) * 62 + 31); });
  return s + '</svg>';
}
function sPara(S, x, y, k, olcek) { return S.e(x, y, function (n) { n.innerHTML = '<g transform="scale(' + (olcek || 1) + ')">' + paraIc(k, 0, 0) + '</g>'; }); }
/* svg metnini sahne ögesi yap (ölçek: genişlik) */
function sSvg(S, x, y, svg, gen) { return S.e(x, y, function (n) { const t = document.createElement('div'); t.innerHTML = svg; const ic = t.querySelector('svg'), vb = ic.getAttribute('viewBox').split(' ').map(Number), h = gen * vb[3] / vb[2]; ic.setAttribute('x', -gen / 2); ic.setAttribute('y', -h / 2); ic.setAttribute('width', gen); ic.setAttribute('height', h); n.appendChild(ic); }); }
