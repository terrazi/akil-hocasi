/* ============================================================================================================
   TEMEL YOL YARDIMCILARI — daire, elips, yuvarlak dikdörtgen, çokgen, yay dilimi, yaprak ve yıldız yolları.
   Boyama çizimleri (boyama_cizim.js), mandalalar ve bulmaca süsleri bu yardımcıları kullanır.
   ============================================================================================================ */
/* MANTIK-BAS */
function bsC(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0z'; }
function bsE(cx, cy, rx, ry) { return 'M' + (cx - rx) + ' ' + cy + 'a' + rx + ' ' + ry + ' 0 1 0 ' + (2 * rx) + ' 0a' + rx + ' ' + ry + ' 0 1 0 ' + (-2 * rx) + ' 0z'; }
function bsR(x, y, w, h, r) { r = r || 0; return r ? 'M' + (x + r) + ' ' + y + 'h' + (w - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v' + (h - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + r + 'h' + (-(w - 2 * r)) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + (-r) + 'v' + (-(h - 2 * r)) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + (-r) + 'z'
  : 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + (-w) + 'z'; }
function bsP(n) { return 'M' + n.map(function (p, i) { return (i ? 'L' : '') + Math.round(p[0] * 10) / 10 + ' ' + Math.round(p[1] * 10) / 10; }).join(' ') + 'z'; }
function bsYay(cx, cy, r, a1, a2, r2) {                               /* iki yaydan kapalı dilim (yaprak, halka parçası) */
  const t = function (a, rr) { return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; };
  const p1 = t(a1, r), p2 = t(a2, r), p3 = t(a2, r2), p4 = t(a1, r2), buyuk = Math.abs(a2 - a1) > Math.PI ? 1 : 0;
  return 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + 'A' + r + ' ' + r + ' 0 ' + buyuk + ' 1 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) +
    'L' + p3[0].toFixed(1) + ' ' + p3[1].toFixed(1) + 'A' + r2 + ' ' + r2 + ' 0 ' + buyuk + ' 0 ' + p4[0].toFixed(1) + ' ' + p4[1].toFixed(1) + 'z';
}
function bsYaprak(cx, cy, r, aci, genislik) {                         /* damla biçimli yaprak/taç yaprağı */
  const u = [cx + Math.cos(aci) * r, cy + Math.sin(aci) * r], k1 = aci - genislik, k2 = aci + genislik;
  const c1 = [cx + Math.cos(k1) * r * 0.62, cy + Math.sin(k1) * r * 0.62], c2 = [cx + Math.cos(k2) * r * 0.62, cy + Math.sin(k2) * r * 0.62];
  return 'M' + cx + ' ' + cy + 'Q' + c1[0].toFixed(1) + ' ' + c1[1].toFixed(1) + ' ' + u[0].toFixed(1) + ' ' + u[1].toFixed(1) +
    'Q' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) + ' ' + cx + ' ' + cy + 'z';
}
function bsYildiz(cx, cy, r, ic, uc, don) {
  const n = []; for (let i = 0; i < uc * 2; i++) { const a = (don || -Math.PI / 2) + i * Math.PI / uc, rr = i % 2 ? r * ic : r; n.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  return bsP(n);
}
/* MANTIK-SON */
