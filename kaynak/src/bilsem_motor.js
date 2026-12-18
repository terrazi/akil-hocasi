/* ============================================================================================================
   BİLSEM DENEME SINAVI MOTORU — ayrı BİLSEM programından alındı ve bu programın içine taşındı.
   Tüm iç adlar (RNG, COL, SHAPE, ICON, svg, G ...) bu kapsamda kalır; dışarıya yalnız BilsemMotor açılır.
   Üç seviyenin her birinde 1000 soru (25 tür x 40) tohumla üretilir; soru nesnesi:
   { stem, opts:[{svg, key, alt}], ans, why, type, lvl, area, id }
   ============================================================================================================ */
const BilsemMotor = (function () {

/* ---------- core.js ---------- */
/* ===== Çekirdek: rastgele sayı, renkler, şekiller, simgeler, yardımcılar ===== */
function RNG(seed) {
  let a = seed >>> 0;
  function f() {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const R = {
    f: f,
    int: function (lo, hi) { return lo + Math.floor(f() * (hi - lo + 1)); },
    pick: function (arr) { return arr[Math.floor(f() * arr.length)]; },
    bool: function (p) { return f() < (p === undefined ? 0.5 : p); },
    shuffle: function (arr) {
      const b = arr.slice();
      for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; }
      return b;
    },
    sample: function (arr, n) { return R.shuffle(arr).slice(0, n); }
  };
  return R;
}
function hashSeed(a, b, c) {
  let h = 0x811C9DC5;
  const mix = function (v) { h ^= v; h = Math.imul(h, 0x01000193); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; };
  mix(a + 1); mix(b * 7919 + 13); mix(c * 104729 + 7); mix(0x5bd1e995);
  return h >>> 0;
}

const NAVY = '#22305A';
const COL = [
  { n: 'kırmızı', f: '#F4473F', s: '#A82A24', l: '#FFE1DE' },
  { n: 'mavi', f: '#2F7BFF', s: '#1A4CB0', l: '#DCE9FF' },
  { n: 'sarı', f: '#FFC61A', s: '#B88600', l: '#FFF1BF' },
  { n: 'yeşil', f: '#22B573', s: '#12784B', l: '#D3F3E2' },
  { n: 'mor', f: '#8E5BEA', s: '#5A2FB0', l: '#E8DEFF' },
  { n: 'turuncu', f: '#FF8A1F', s: '#B85A00', l: '#FFE4C7' },
  { n: 'pembe', f: '#FF5FA2', s: '#B8306E', l: '#FFDCEB' }
];
const SIL = { f: '#22305A', s: '#22305A' };
/* Karışmayacak renkler seçer (sarı-turuncu, kırmızı-pembe birlikte gelmez) */
function pickColors(R, n) {
  if (n >= 6) return R.sample([0, 1, 2, 3, 4, 5, 6], n);
  const base = [R.bool(0.75) ? 0 : 6, 1, R.bool(0.75) ? 2 : 5, 3, 4];
  return R.sample(base, n);
}

const f1 = function (x) { return Math.round(x * 10) / 10; };
function polyPts(n, r, rotDeg) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (rotDeg || 0) * Math.PI / 180 + i * 2 * Math.PI / n - Math.PI / 2;
    p.push(f1(r * Math.cos(a)) + ',' + f1(r * Math.sin(a)));
  }
  return p.join(' ');
}
function starPts(r, r2) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r2 : r, a = i * Math.PI / 5 - Math.PI / 2;
    p.push(f1(rr * Math.cos(a)) + ',' + f1(rr * Math.sin(a)));
  }
  return p.join(' ');
}
const SHAPE = {
  daire: function (r) { return '<circle r="' + f1(r * 0.9) + '"/>'; },
  kare: function (r) { return '<rect x="' + f1(-r * 0.8) + '" y="' + f1(-r * 0.8) + '" width="' + f1(r * 1.6) + '" height="' + f1(r * 1.6) + '" rx="' + f1(r * 0.14) + '"/>'; },
  ucgen: function (r) { return '<polygon points="0,' + f1(-r * 1.04) + ' ' + f1(r * 0.92) + ',' + f1(r * 0.55) + ' ' + f1(-r * 0.92) + ',' + f1(r * 0.55) + '"/>'; },
  elmas: function (r) { return '<polygon points="0,' + f1(-r) + ' ' + f1(r * 0.64) + ',0 0,' + f1(r) + ' ' + f1(-r * 0.64) + ',0"/>'; },
  besgen: function (r) { return '<polygon points="' + polyPts(5, r * 0.98) + '"/>'; },
  altigen: function (r) { return '<polygon points="' + polyPts(6, r * 0.96, 30) + '"/>'; },
  yildiz: function (r) { return '<polygon points="' + starPts(r * 1.05, r * 0.46) + '"/>'; },
  kalp: function (r) {
    return '<path d="M0,' + f1(r * 0.9) + ' C' + f1(-r * 1.5) + ',' + f1(-r * 0.05) + ' ' + f1(-r * 0.62) + ',' + f1(-r * 1.1) + ' 0,' + f1(-r * 0.4) +
      ' C' + f1(r * 0.62) + ',' + f1(-r * 1.1) + ' ' + f1(r * 1.5) + ',' + f1(-r * 0.05) + ' 0,' + f1(r * 0.9) + 'Z"/>';
  },
  arti: function (r) {
    const a = f1(r * 0.34), b = f1(r * 0.95);
    return '<polygon points="' + [-a, -b, a, -b, a, -a, b, -a, b, a, a, a, a, b, -a, b, -a, a, -b, a, -b, -a, -a, -a].join(',') + '"/>';
  },
  ok: function (r) {
    return '<polygon points="0,' + f1(-r) + ' ' + f1(r * 0.8) + ',' + f1(-r * 0.1) + ' ' + f1(r * 0.32) + ',' + f1(-r * 0.1) + ' ' + f1(r * 0.32) + ',' + f1(r * 0.92) + ' ' +
      f1(-r * 0.32) + ',' + f1(r * 0.92) + ' ' + f1(-r * 0.32) + ',' + f1(-r * 0.1) + ' ' + f1(-r * 0.8) + ',' + f1(-r * 0.1) + '"/>';
  }
};
const SHN = { daire: 'daire', kare: 'kare', ucgen: 'üçgen', elmas: 'eşkenar dörtgen', besgen: 'beşgen', altigen: 'altıgen', yildiz: 'yıldız', kalp: 'kalp', arti: 'artı', ok: 'ok' };
const KINDS = ['daire', 'kare', 'ucgen', 'yildiz', 'besgen', 'altigen', 'kalp', 'elmas', 'arti'];

function shp(k, x, y, r, ci, rot, sw) {
  const c = (typeof ci === 'number') ? COL[ci] : ci;
  const w = sw || Math.max(1.6, f1(r * 0.13));
  return '<g transform="translate(' + f1(x) + ',' + f1(y) + ')' + (rot ? ' rotate(' + rot + ')' : '') + '" fill="' + c.f + '" stroke="' + c.s + '" stroke-width="' + w + '" stroke-linejoin="round">' + SHAPE[k](r) + '</g>';
}

/* Öğe: {k, c, sz (0 küçük / 1 büyük), rot, n (adet), dot} */
function normItem(it) { return { k: it.k, c: it.c, sz: it.sz === 0 ? 0 : 1, rot: (((it.rot || 0) % 360) + 360) % 360, n: it.n || 1, dot: !!it.dot }; }
function itemKey(it) { const o = normItem(it); return [o.k, o.c, o.sz, o.rot, o.n, o.dot ? 1 : 0].join('.'); }
const LAY = {
  1: [[0, 0, 1]],
  2: [[-0.52, 0, 0.5], [0.52, 0, 0.5]],
  3: [[0, -0.5, 0.46], [-0.54, 0.44, 0.46], [0.54, 0.44, 0.46]],
  4: [[-0.52, -0.52, 0.45], [0.52, -0.52, 0.45], [-0.52, 0.52, 0.45], [0.52, 0.52, 0.45]]
};
function drawItem(it, x, y, R) {
  const o = normItem(it), sz = o.sz === 0 ? 0.56 : 1;
  let out = '';
  LAY[o.n].forEach(function (p) {
    const r = R * p[2] * sz * 0.92, px = x + p[0] * R, py = y + p[1] * R;
    out += shp(o.k, px, py, r, o.c, o.rot);
    if (o.dot) out += '<circle cx="' + f1(px) + '" cy="' + f1(py) + '" r="' + f1(r * 0.26) + '" fill="#fff" stroke="' + COL[o.c].s + '" stroke-width="' + Math.max(1.2, f1(r * 0.09)) + '"/>';
  });
  return out;
}
const DIRW = { 0: 'yukarı', 45: 'sağ yukarı', 90: 'sağa', 135: 'sağ aşağı', 180: 'aşağı', 225: 'sol aşağı', 270: 'sola', 315: 'sol yukarı' };
/* Sesli okuma için öğenin sözle anlatımı */
function itemAlt(it) {
  const o = normItem(it);
  return (o.n > 1 ? o.n + ' tane ' : '') + (o.sz === 0 ? 'küçük ' : '') + ((o.k === 'ok' || o.k === 'ucgen' || o.rot) && DIRW[o.rot] ? DIRW[o.rot] + ' bakan ' : '') + COL[o.c].n + ' ' + SHN[o.k] + (o.dot ? ', içinde beyaz nokta var' : '');
}
function itemVariants(R, it, seq) {
  const attrs = ['k', 'c', 'sz', 'rot', 'n', 'dot'], vals = {};
  const all = seq.map(normItem), base = normItem(it);
  attrs.forEach(function (a) { const s = []; all.forEach(function (x) { if (s.indexOf(x[a]) < 0) s.push(x[a]); }); vals[a] = s; });
  const singles = [], doubles = [];
  attrs.forEach(function (a) { vals[a].forEach(function (v) { if (v !== base[a]) { const o = Object.assign({}, base); o[a] = v; o._a = a; singles.push(o); } }); });
  for (let i = 0; i < singles.length; i++) for (let j = i + 1; j < singles.length; j++) {
    const A = singles[i], B = singles[j];
    if (A._a !== B._a) { const o = Object.assign({}, base); o[A._a] = A[A._a]; o[B._a] = B[B._a]; doubles.push(o); }
  }
  const extra = [];
  R.shuffle(KINDS).forEach(function (k) { if (k !== base.k && base.k !== 'ok') { const o = Object.assign({}, base); o.k = k; extra.push(o); } });
  R.shuffle([0, 1, 2, 3, 4]).forEach(function (c) { if (c !== base.c) { const o = Object.assign({}, base); o.c = c; extra.push(o); } });
  return R.shuffle(singles).concat(R.shuffle(doubles), extra);
}

/* ---- Simgeler (100x100 kutu) ---- */
const ICON = {
  elma: '<path d="M50 34C38 22 14 28 14 55c0 24 20 39 36 31 16 8 36-7 36-31 0-27-24-33-36-21Z" fill="#F4473F" stroke="#A82A24" stroke-width="4" stroke-linejoin="round"/><path d="M50 34c0-9 3-16 9-21" fill="none" stroke="#7A4A21" stroke-width="5" stroke-linecap="round"/><path d="M60 20c8-9 20-8 24-4-6 9-17 11-24 4Z" fill="#22B573" stroke="#12784B" stroke-width="3" stroke-linejoin="round"/><ellipse cx="31" cy="50" rx="5" ry="9" fill="#fff" opacity=".5" transform="rotate(18 31 50)"/>',
  armut: '<path d="M50 22c-9 0-12 9-13 20-1 8-19 16-19 32 0 14 16 20 32 20s32-6 32-20c0-16-18-24-19-32-1-11-4-20-13-20Z" fill="#C5DB3A" stroke="#7C9012" stroke-width="4" stroke-linejoin="round"/><path d="M50 22c0-6 2-10 6-13" fill="none" stroke="#7A4A21" stroke-width="5" stroke-linecap="round"/><path d="M57 13c7-7 17-5 20-2-5 7-14 8-20 2Z" fill="#22B573" stroke="#12784B" stroke-width="3" stroke-linejoin="round"/><ellipse cx="36" cy="70" rx="5" ry="9" fill="#fff" opacity=".5" transform="rotate(14 36 70)"/>',
  kiraz: '<path d="M34 60C36 40 46 22 62 12M70 64C68 44 66 26 62 12" fill="none" stroke="#12784B" stroke-width="4" stroke-linecap="round"/><path d="M62 12c10-6 22-2 26 4-8 8-20 6-26-4Z" fill="#22B573" stroke="#12784B" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="72" r="19" fill="#E8303A" stroke="#9E1620" stroke-width="4"/><circle cx="70" cy="76" r="19" fill="#E8303A" stroke="#9E1620" stroke-width="4"/><circle cx="25" cy="66" r="4.5" fill="#fff" opacity=".55"/><circle cx="63" cy="70" r="4.5" fill="#fff" opacity=".55"/>',
  cilek: '<path d="M50 94C30 82 12 60 16 40c2-10 12-14 34-14s32 4 34 14c4 20-14 42-34 54Z" fill="#F4473F" stroke="#A82A24" stroke-width="4" stroke-linejoin="round"/><path d="M26 30l12-12 12 9 12-9 12 12-10 8-14-6-14 6Z" fill="#22B573" stroke="#12784B" stroke-width="3" stroke-linejoin="round"/><g fill="#FFE27A"><ellipse cx="34" cy="52" rx="2.6" ry="4"/><ellipse cx="50" cy="48" rx="2.6" ry="4"/><ellipse cx="66" cy="52" rx="2.6" ry="4"/><ellipse cx="42" cy="64" rx="2.6" ry="4"/><ellipse cx="58" cy="64" rx="2.6" ry="4"/><ellipse cx="50" cy="78" rx="2.6" ry="4"/></g>',
  balik: '<path d="M66 50 92 30v40Z" fill="#FF8A1F" stroke="#B85A00" stroke-width="4" stroke-linejoin="round"/><ellipse cx="42" cy="50" rx="32" ry="22" fill="#FFA63D" stroke="#B85A00" stroke-width="4"/><path d="M48 42c6 4 6 12 0 16" fill="none" stroke="#B85A00" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="45" r="6" fill="#fff"/><circle cx="25" cy="45" r="2.8" fill="#22305A"/>',
  civciv: '<path d="M40 86v9M35 95h10M60 86v9M55 95h10" stroke="#FF8A1F" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M42 26c0-9 6-12 8-6 3-7 9-4 8 6" fill="#FFD43B" stroke="#C48F00" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="56" r="32" fill="#FFD43B" stroke="#C48F00" stroke-width="4"/><circle cx="38" cy="50" r="4.5" fill="#22305A"/><circle cx="62" cy="50" r="4.5" fill="#22305A"/><path d="M43 59h14l-7 9Z" fill="#FF8A1F" stroke="#B85A00" stroke-width="3" stroke-linejoin="round"/><ellipse cx="29" cy="62" rx="5" ry="3.2" fill="#FF9EB5" opacity=".8"/><ellipse cx="71" cy="62" rx="5" ry="3.2" fill="#FF9EB5" opacity=".8"/>',
  ugur: '<path d="M38 22 28 9M62 22l10-13" stroke="#22305A" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="50" cy="30" r="16" fill="#22305A"/><circle cx="50" cy="60" r="31" fill="#F4473F" stroke="#22305A" stroke-width="4"/><path d="M50 30v61" stroke="#22305A" stroke-width="4"/><g fill="#22305A"><circle cx="35" cy="50" r="6"/><circle cx="65" cy="50" r="6"/><circle cx="33" cy="72" r="6"/><circle cx="67" cy="72" r="6"/></g><circle cx="43" cy="24" r="2.8" fill="#fff"/><circle cx="57" cy="24" r="2.8" fill="#fff"/>',
  cicek: '<path d="M50 60v34" stroke="#12784B" stroke-width="5" stroke-linecap="round"/><path d="M50 86c8-10 18-9 22-5-5 9-15 10-22 5Z" fill="#22B573" stroke="#12784B" stroke-width="3" stroke-linejoin="round"/><g fill="#FF5FA2" stroke="#B8306E" stroke-width="3"><circle cx="50" cy="18" r="13"/><circle cx="69" cy="29" r="13"/><circle cx="69" cy="51" r="13"/><circle cx="50" cy="62" r="13"/><circle cx="31" cy="51" r="13"/><circle cx="31" cy="29" r="13"/></g><circle cx="50" cy="40" r="12" fill="#FFC61A" stroke="#B88600" stroke-width="3"/>',
  mantar: '<path d="M38 56c-2 14-4 26-2 34 2 6 26 6 28 0 2-8 0-20-2-34Z" fill="#FFF3DC" stroke="#B8946A" stroke-width="4" stroke-linejoin="round"/><path d="M10 58C10 30 28 12 50 12s40 18 40 46c0 6-80 6-80 0Z" fill="#F4473F" stroke="#A82A24" stroke-width="4" stroke-linejoin="round"/><g fill="#fff"><circle cx="32" cy="36" r="7"/><circle cx="56" cy="28" r="8"/><circle cx="72" cy="46" r="6"/><circle cx="46" cy="49" r="4.5"/></g>',
  gunes: '<path d="M50 5v13M50 82v13M5 50h13M82 50h13M18 18l9 9M73 73l9 9M18 82l9-9M73 27l9-9" stroke="#FF8A1F" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="50" cy="50" r="25" fill="#FFC61A" stroke="#B88600" stroke-width="4"/><circle cx="42" cy="46" r="3" fill="#22305A"/><circle cx="58" cy="46" r="3" fill="#22305A"/><path d="M42 56c4 5 12 5 16 0" fill="none" stroke="#22305A" stroke-width="3" stroke-linecap="round"/>',
  ay: '<path d="M62 10A42 42 0 1 0 90 66 34 34 0 0 1 62 10Z" fill="#FFD43B" stroke="#C48F00" stroke-width="4" stroke-linejoin="round"/>',
  ev: '<rect x="22" y="46" width="56" height="44" rx="3" fill="#FFE2C4" stroke="#B85A00" stroke-width="4"/><path d="M10 50 50 14l40 36Z" fill="#F4473F" stroke="#A82A24" stroke-width="4" stroke-linejoin="round"/><rect x="43" y="64" width="14" height="26" rx="2" fill="#8E5BEA" stroke="#5A2FB0" stroke-width="3"/><rect x="28" y="56" width="10" height="10" fill="#8FD0FF" stroke="#1A4CB0" stroke-width="2.5"/><rect x="62" y="56" width="10" height="10" fill="#8FD0FF" stroke="#1A4CB0" stroke-width="2.5"/>',
  balon: '<path d="M50 82c3 5-5 8-1 14" fill="none" stroke="#22305A" stroke-width="3" stroke-linecap="round"/><path d="M50 8c18 0 30 14 30 32 0 20-16 36-30 36S20 60 20 40C20 22 32 8 50 8Z" fill="#8E5BEA" stroke="#5A2FB0" stroke-width="4"/><path d="M44 75h12l-6 9Z" fill="#8E5BEA" stroke="#5A2FB0" stroke-width="3" stroke-linejoin="round"/><ellipse cx="38" cy="30" rx="6" ry="10" fill="#fff" opacity=".45" transform="rotate(20 38 30)"/>',
  roket: '<path d="M40 78c-2 8 4 14 10 18 6-4 12-10 10-18Z" fill="#FF8A1F" stroke="#B85A00" stroke-width="3" stroke-linejoin="round"/><path d="M33 54 15 74l18 3Z" fill="#F4473F" stroke="#A82A24" stroke-width="4" stroke-linejoin="round"/><path d="M67 54l18 20-18 3Z" fill="#F4473F" stroke="#A82A24" stroke-width="4" stroke-linejoin="round"/><path d="M50 5C34 22 30 44 32 78h36c2-34-2-56-18-73Z" fill="#E9EEF8" stroke="#22305A" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="42" r="10" fill="#8FD0FF" stroke="#1A4CB0" stroke-width="4"/>',
  bulut: '<path d="M26 76c-12 0-18-8-18-16s6-15 15-15c1-12 11-21 24-21 11 0 20 7 23 17 12-1 22 7 22 18s-9 17-18 17Z" fill="#DCEBFF" stroke="#4C7FD6" stroke-width="4" stroke-linejoin="round"/>',
  agac: '<rect x="43" y="62" width="14" height="32" rx="3" fill="#A56A3A" stroke="#6E431F" stroke-width="4"/><circle cx="50" cy="40" r="31" fill="#22B573" stroke="#12784B" stroke-width="4"/><circle cx="38" cy="33" r="5" fill="#F4473F"/><circle cx="61" cy="28" r="5" fill="#F4473F"/><circle cx="55" cy="51" r="5" fill="#F4473F"/>',
  yildiz: '<polygon points="50,6 61.5,36 93,37.5 68.5,57.5 77,88.5 50,71 23,88.5 31.5,57.5 7,37.5 38.5,36" fill="#FFC61A" stroke="#B88600" stroke-width="4" stroke-linejoin="round"/>',
  kalp: '<path d="M50 90C8 62 6 30 24 18c12-8 22 0 26 10 4-10 14-18 26-10 18 12 16 44-26 72Z" fill="#FF5FA2" stroke="#B8306E" stroke-width="4" stroke-linejoin="round"/>'
};
const ICN = { elma: 'elma', armut: 'armut', kiraz: 'kiraz', cilek: 'çilek', balik: 'balık', civciv: 'civciv', ugur: 'uğur böceği', cicek: 'çiçek', mantar: 'mantar', gunes: 'güneş', ay: 'ay', ev: 'ev', balon: 'balon', roket: 'roket', bulut: 'bulut', agac: 'ağaç', yildiz: 'yıldız', kalp: 'kalp' };
const ICONS = Object.keys(ICON);
function ico(name, x, y, size) {
  return '<g transform="translate(' + f1(x - size / 2) + ',' + f1(y - size / 2) + ') scale(' + (Math.round(size * 10) / 1000) + ')">' + ICON[name] + '</g>';
}

/* ---- SVG yardımcıları ---- */
function svg(w, h, inner) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + f1(w) + ' ' + f1(h) + '">' + inner + '</svg>'; }
function tile(inner, w, h) { return svg(w || 120, h || 120, inner); }
function qMark(x, y, w, h) {
  return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + f1(Math.min(w, h) * 0.16) + '" fill="#FFF6D6" stroke="#F2A900" stroke-width="3" stroke-dasharray="8 6"/>' +
    '<text x="' + f1(x + w / 2) + '" y="' + f1(y + h / 2) + '" dy=".35em" text-anchor="middle" font-size="' + f1(Math.min(w, h) * 0.62) + '" font-weight="800" fill="#E08E00">?</text>';
}
function box(x, y, w, h, fill) {
  return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + f1(Math.min(w, h) * 0.16) + '" fill="' + (fill || '#fff') + '" stroke="#C3CFE6" stroke-width="2.5"/>';
}
function txt(x, y, s, size, fill, weight) {
  return '<text x="' + f1(x) + '" y="' + f1(y) + '" dy=".35em" text-anchor="middle" font-size="' + size + '" font-weight="' + (weight || 700) + '" fill="' + (fill || NAVY) + '">' + s + '</text>';
}
function arrowR(x, y, len, col) {
  const c = col || '#7C8DB5';
  return '<path d="M' + f1(x - len / 2) + ',' + f1(y) + 'h' + f1(len - 12) + '" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/><path d="M' + f1(x + len / 2) + ',' + f1(y) + 'l-13,-9v18Z" fill="' + c + '" stroke="' + c + '" stroke-width="2" stroke-linejoin="round"/>';
}
/* Yön oku: d = 0 yukarı, 1 sağ, 2 aşağı, 3 sol */
function dirArrow(x, y, r, d, col) {
  return '<g transform="translate(' + f1(x) + ',' + f1(y) + ') rotate(' + (d * 90) + ')" fill="' + (col || '#2F7BFF') + '" stroke="' + (col ? col : '#1A4CB0') + '" stroke-width="2" stroke-linejoin="round">' + SHAPE.ok(r) + '</g>';
}
/* Renkli kare ızgara: cells[r*n+c] = renk indeksi ya da -1 */
function gridSvg(cells, n, x, y, s, o) {
  o = o || {};
  const g = o.gap === undefined ? 2 : o.gap;
  let out = '<rect x="' + f1(x - 4) + '" y="' + f1(y - 4) + '" width="' + f1(n * s + 8) + '" height="' + f1(n * s + 8) + '" rx="' + f1(Math.max(6, s * 0.22)) + '" fill="' + (o.bg || '#fff') + '" stroke="' + (o.frame || '#8FA3C7') + '" stroke-width="3"' + (o.dash ? ' stroke-dasharray="7 6"' : '') + '/>';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const v = cells[r * n + c], col = v < 0 ? null : (o.cols ? o.cols[v] : COL[v]);
    out += '<rect x="' + f1(x + c * s + g / 2) + '" y="' + f1(y + r * s + g / 2) + '" width="' + f1(s - g) + '" height="' + f1(s - g) + '" rx="' + f1(s * 0.14) + '" fill="' + (col ? col.f : (o.empty || '#EEF3FB')) + '" stroke="' + (col ? col.s : '#D3DDEE') + '" stroke-width="' + (col ? 2 : 1.5) + '"/>';
  }
  return out;
}
function rotCW(a, n) { const b = new Array(n * n); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) b[c * n + (n - 1 - r)] = a[r * n + c]; return b; }
function flipH(a, n) { const b = new Array(n * n); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) b[r * n + (n - 1 - c)] = a[r * n + c]; return b; }
function flipV(a, n) { const b = new Array(n * n); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) b[(n - 1 - r) * n + c] = a[r * n + c]; return b; }
function dihedral(a, n) {
  const r1 = rotCW(a, n), r2 = rotCW(r1, n), r3 = rotCW(r2, n), m = flipH(a, n);
  const m1 = rotCW(m, n), m2 = rotCW(m1, n), m3 = rotCW(m2, n);
  return [a, r1, r2, r3, m, m1, m2, m3];
}
function allDistinct(list) { const s = {}; for (let i = 0; i < list.length; i++) { const k = list[i].join(','); if (s[k]) return false; s[k] = 1; } return true; }
/* Bağlı hücre kümesi büyütür (polyomino) */
function growCells(R, n, m) {
  const set = [R.int(0, n * n - 1)];
  let guard = 0;
  while (set.length < m && guard++ < 400) {
    const b = R.pick(set), r = Math.floor(b / n), c = b % n, d = R.pick([[0, 1], [1, 0], [0, -1], [-1, 0]]);
    const nr = r + d[0], nc = c + d[1];
    if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue;
    const v = nr * n + nc;
    if (set.indexOf(v) < 0) set.push(v);
  }
  return set.length === m ? set : null;
}
function isConnected(set, n) {
  if (!set.length) return false;
  const seen = {}, st = [set[0]]; seen[set[0]] = 1; let cnt = 1;
  while (st.length) {
    const b = st.pop(), r = Math.floor(b / n), c = b % n;
    [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function (d) {
      const nr = r + d[0], nc = c + d[1];
      if (nr < 0 || nc < 0 || nr >= n || nc >= n) return;
      const v = nr * n + nc;
      if (set.indexOf(v) >= 0 && !seen[v]) { seen[v] = 1; cnt++; st.push(v); }
    });
  }
  return cnt === set.length;
}

/* ---- Seçenek kurma ---- */
function pick3(right, cands) {
  const out = [], seen = {}; seen[right.key] = 1;
  for (let i = 0; i < cands.length && out.length < 3; i++) {
    const c = cands[i];
    if (!c || seen[c.key]) continue;
    seen[c.key] = 1; out.push(c);
  }
  return out.length === 3 ? out : null;
}
function numOpts(R, ans, cands, min) {
  const lo = min === undefined ? 0 : min, out = [], seen = {}; seen[ans] = 1;
  (cands || []).forEach(function (v) {
    if (out.length < 3 && Number.isInteger(v) && v >= lo && !seen[v]) { seen[v] = 1; out.push(v); }
  });
  let d = 1;
  while (out.length < 3) {
    const two = R.bool() ? [ans + d, ans - d] : [ans - d, ans + d];
    for (let i = 0; i < 2; i++) { const v = two[i]; if (out.length < 3 && v >= lo && !seen[v]) { seen[v] = 1; out.push(v); } }
    d++;
  }
  return { right: { t: String(ans), key: 'n' + ans, num: ans }, wrong: out.map(function (v) { return { t: String(v), key: 'n' + v, num: v }; }) };
}
function finish(R, o) {
  if (!o || !o.right || !o.wrong || o.wrong.length !== 3) return null;
  const all = [o.right].concat(o.wrong), keys = {};
  for (let i = 0; i < 4; i++) { if (keys[all[i].key]) return null; keys[all[i].key] = 1; }
  let order = R.shuffle([0, 1, 2, 3]);
  if (all.every(function (a) { return a.num !== undefined; })) order = [0, 1, 2, 3].sort(function (a, b) { return all[a].num - all[b].num; });
  return {
    q: o.q, stem: o.stem || '', wide: !!o.wide,
    opts: order.map(function (i) {
      const o = all[i].svg ? { svg: all[i].svg } : { t: all[i].t };
      if (all[i].alt) o.alt = all[i].alt; else if (all[i].t !== undefined) o.alt = String(all[i].t);
      return o;
    }),
    ans: order.indexOf(0), why: o.why || '', sig: o.sig
  };
}
const G = {};

/* ---------- gen_a.js ---------- */
/* ===== Görsel örüntü: dizi, matris, nokta, parça ===== */
function itemOpt(it) { return { svg: tile(drawItem(it, 60, 60, 42)), key: itemKey(it), alt: itemAlt(it) }; }

G.dizi = function (R, L) {
  let seq = [], n, qpos, why, sig, first = [];
  if (L === 0) {
    const unit = R.pick(['AB', 'ABC', 'AAB', 'ABB', 'AABB', 'ABAC', 'ABCB']);
    const letters = [];
    unit.split('').forEach(function (ch) { if (letters.indexOf(ch) < 0) letters.push(ch); });
    const ks = R.sample(KINDS, letters.length), cs = pickColors(R, letters.length), map = {};
    letters.forEach(function (ch, i) { map[ch] = { k: ks[i], c: cs[i] }; });
    n = unit.length === 2 ? 6 : (unit.length === 3 ? 7 : 8);
    for (let i = 0; i < n; i++) seq.push(map[unit[i % unit.length]]);
    qpos = n - 1;
    why = 'Şekiller ' + unit.length + ' adımda bir aynı sırayla tekrar ediyor.';
    sig = [unit, ks.join(','), cs.join(',')].join('|');
    first = letters.map(function (ch) { return map[ch]; });
  } else if (L === 1) {
    const v = R.int(0, 3);
    n = R.pick([7, 8]);
    if (v === 0) {
      const ks = R.sample(KINDS, 2), cs = pickColors(R, 3);
      for (let i = 0; i < n; i++) seq.push({ k: ks[i % 2], c: cs[i % 3] });
      why = 'Şekiller 2 adımda, renkler 3 adımda bir tekrar ediyor.';
      sig = ['s2c3', ks.join(','), cs.join(',')].join('|');
    } else if (v === 1) {
      const ks = R.sample(KINDS, 3), cs = pickColors(R, 2);
      for (let i = 0; i < n; i++) seq.push({ k: ks[i % 3], c: cs[i % 2] });
      why = 'Şekiller 3 adımda, renkler 2 adımda bir tekrar ediyor.';
      sig = ['s3c2', ks.join(','), cs.join(',')].join('|');
    } else if (v === 2) {
      const ks = R.sample(KINDS, 3), cs = pickColors(R, 3), off = R.int(0, 1);
      for (let i = 0; i < n; i++) seq.push({ k: ks[i % 3], c: cs[i % 3], sz: (i + off) % 2 });
      why = 'Şekiller 3 adımda bir tekrar ediyor; büyük ve küçük şekiller sırayla geliyor.';
      sig = ['s3z2', ks.join(','), cs.join(','), off].join('|');
    } else {
      const ks = R.sample(KINDS, 2), cs = pickColors(R, 2);
      n = 7;
      for (let i = 0; i < n; i++) seq.push({ k: ks[i % 2], c: cs[i % 2], n: (i % 3) + 1 });
      why = 'Şekiller sırayla değişiyor; şekil sayısı 1, 2, 3 diye artıp yeniden 1\'e dönüyor.';
      sig = ['s2n3', ks.join(','), cs.join(',')].join('|');
    }
    qpos = R.bool(0.6) ? n - 1 : R.int(3, n - 2);
    sig += '|' + n + '|' + qpos;
  } else {
    const v = R.int(0, 3);
    n = 8;
    if (v === 0) {
      const step = R.pick([45, 90, -45, -90]), p = R.pick([2, 3]), cs = pickColors(R, p), st = R.pick([0, 45, 90, 135, 180, 225, 270, 315]);
      const s0 = Math.abs(step) === 90 ? Math.floor(st / 90) * 90 : st;
      for (let i = 0; i < n; i++) seq.push({ k: 'ok', c: cs[i % p], rot: s0 + step * i });
      why = 'Ok her adımda ' + (Math.abs(step) === 90 ? 'çeyrek tur' : 'yarım çeyrek tur') + ' ' + (step > 0 ? 'saat yönünde' : 'saat yönünün tersine') + ' dönüyor; renkler ' + p + ' adımda bir tekrar ediyor.';
      sig = ['ok', step, p, cs.join(','), s0].join('|');
    } else if (v === 1) {
      const ks = R.sample(KINDS, 3), cs = pickColors(R, 4);
      for (let i = 0; i < n; i++) seq.push({ k: ks[i % 3], c: cs[i % 4] });
      why = 'Şekiller 3 adımda, renkler 4 adımda bir tekrar ediyor.';
      sig = ['s3c4', ks.join(','), cs.join(',')].join('|');
    } else if (v === 2) {
      const ks = R.sample(KINDS, 2), cs = pickColors(R, 3), cnt = [1, 2, 3, 2];
      for (let i = 0; i < n; i++) seq.push({ k: ks[i % 2], c: cs[i % 3], n: cnt[i % 4] });
      why = 'Şekiller 2 adımda, renkler 3 adımda bir tekrar ediyor; şekil sayısı 1, 2, 3, 2 diye artıp azalıyor.';
      sig = ['s2c3n', ks.join(','), cs.join(',')].join('|');
    } else {
      const cs = pickColors(R, 3), dir = R.pick([1, -1]), off = R.int(0, 1);
      for (let i = 0; i < n; i++) seq.push({ k: 'ucgen', c: cs[i % 3], rot: 90 * i * dir, sz: (i + off) % 2 });
      why = 'Üçgen her adımda çeyrek tur dönüyor, bir büyük bir küçük geliyor ve renkler 3 adımda bir tekrar ediyor.';
      sig = ['ucg', cs.join(','), dir, off].join('|');
    }
    qpos = R.int(2, n - 1);
    sig += '|' + qpos;
  }
  const right = seq[qpos];
  const cands = first.filter(function (x) { return itemKey(x) !== itemKey(right); }).concat(itemVariants(R, right, seq));
  const W = 640, gap = 8, cw = Math.min(84, (W - 16 - (n - 1) * gap) / n), x0 = (W - (n * cw + (n - 1) * gap)) / 2, H = cw + 20;
  let inner = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (cw + gap);
    inner += i === qpos ? qMark(x, 10, cw, cw) : box(x, 10, cw, cw) + drawItem(seq[i], x + cw / 2, 10 + cw / 2, cw * 0.36);
  }
  return finish(R, {
    q: 'Soru işaretinin yerine hangisi gelmelidir?', stem: svg(W, H, inner),
    right: itemOpt(right), wrong: pick3(itemOpt(right), cands.map(itemOpt)), why: why, sig: sig
  });
};

/* 2x2 nokta kutusu (matris birleştirme kuralı için) */
function dotCell(mask, x, y, s, ci) {
  let o = '';
  for (let i = 0; i < 4; i++) {
    const cx = x + s * (0.3 + 0.4 * (i % 2)), cy = y + s * (0.3 + 0.4 * Math.floor(i / 2));
    o += (mask >> i) & 1 ? '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + f1(s * 0.14) + '" fill="' + COL[ci].f + '" stroke="' + COL[ci].s + '" stroke-width="2"/>'
      : '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + f1(s * 0.05) + '" fill="#C3CFE6"/>';
  }
  return o;
}
G.matris = function (R, L) {
  const S = 100, gp = 8, W = 3 * S + 2 * gp + 24;
  let qr = 2, qc = 2, why, sig, cell = null, masks = null, ci = 0, op = '';
  const ks = R.sample(KINDS, 3), cs = pickColors(R, 3);
  if (L === 0) {
    const v = R.int(0, 2);
    if (v === 0) { cell = function (r, c) { return { k: ks[r], c: cs[c] }; }; why = 'Her satırda aynı şekil, her sütunda aynı renk var.'; }
    else if (v === 1) { cell = function (r, c) { return { k: ks[c], c: cs[r] }; }; why = 'Her sütunda aynı şekil, her satırda aynı renk var.'; }
    else { cell = function (r, c) { return { k: ks[r], c: cs[r], n: c + 1 }; }; why = 'Her satırda şekil aynı kalıyor, sayısı sağa doğru birer birer artıyor.'; }
    if (R.bool(0.45)) { qr = R.int(0, 2); qc = R.int(0, 2); }
    sig = ['e' + v, ks.join(','), cs.join(','), qr, qc].join('|');
  } else if (L === 1) {
    const v = R.int(0, 3);
    if (v === 0) { cell = function (r, c) { return { k: ks[(r + c) % 3], c: cs[r] }; }; why = 'Her satırda ve her sütunda üç şekil de birer kez bulunuyor; her satırın rengi aynı.'; }
    else if (v === 1) { cell = function (r, c) { return { k: ks[(r + c) % 3], c: cs[(r + 2 * c) % 3] }; }; why = 'Her satırda ve her sütunda her şekil ve her renk yalnızca birer kez kullanılıyor.'; }
    else if (v === 2) { cell = function (r, c) { return { k: ks[r], c: cs[c], n: c + 1 }; }; why = 'Her satırda şekil aynı; sağa gidildikçe şekil sayısı artıyor ve renk değişiyor.'; }
    else { op = 'or'; }
    qr = R.int(0, 2); qc = R.int(0, 2);
    sig = ['m' + v, ks.join(','), cs.join(','), qr, qc].join('|');
  } else {
    const v = R.int(0, 3), base = R.pick([0, 90, 180, 270]);
    if (v === 0) { cell = function (r, c) { return { k: ks[(r + c) % 3], c: cs[(r + 2 * c) % 3], n: r + 1 }; }; why = 'Her satır ve sütunda her şekil ve her renk bir kez bulunuyor; şekil sayısı aşağı indikçe artıyor.'; }
    else if (v === 1) { cell = function (r, c) { return { k: 'ok', c: cs[(r + 2 * c) % 3], rot: base + 90 * (r + c) }; }; why = 'Ok, sağa ve aşağı doğru her kutuda çeyrek tur dönüyor; her satır ve sütunda her renk bir kez bulunuyor.'; }
    else if (v === 2) { op = 'xor'; }
    else { cell = function (r, c) { return { k: ks[(r + c) % 3], c: cs[(2 * r + c) % 3], sz: (r + c) % 2 }; }; why = 'Her satır ve sütunda her şekil ve her renk bir kez bulunuyor; büyük ve küçük şekiller dama tahtası gibi diziliyor.'; }
    qr = R.int(0, 2); qc = R.int(0, 2);
    sig = ['h' + v, ks.join(','), cs.join(','), qr, qc, base].join('|');
  }
  let inner = '', right, cands;
  const px = function (c) { return 12 + c * (S + gp); };
  if (op) {
    masks = []; ci = cs[0]; qc = 2; qr = R.int(0, 2);
    for (let r = 0; r < 3; r++) {
      let a, b, g = 0;
      do {
        a = R.int(1, 14); b = R.int(1, 14); g++;
      } while (g < 200 && (op === 'or' ? ((a & b) !== 0) : ((a & b) === 0 || (a ^ b) === 0 || a === b)));
      if (g >= 200) return null;
      masks.push([a, b, op === 'or' ? (a | b) : (a ^ b)]);
    }
    if (masks[0].join() === masks[1].join() || masks[1].join() === masks[2].join() || masks[0].join() === masks[2].join()) return null;
    why = op === 'or' ? 'Her satırda ilk iki kutudaki noktalar birleştirilince üçüncü kutu elde ediliyor.'
      : 'Her satırda ilk iki kutu üst üste konuyor: iki kutuda da bulunan noktalar siliniyor, yalnız birinde bulunanlar kalıyor.';
    sig = [op, ci, masks.map(function (m) { return m.join('.'); }).join(','), qr].join('|');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const x = px(c), y = px(r);
      inner += (r === qr && c === qc) ? qMark(x, y, S, S) : box(x, y, S, S) + dotCell(masks[r][c], x, y, S, ci);
    }
    const mo = function (m) { return { svg: tile(box(10, 10, 100, 100) + dotCell(m, 10, 10, 100, ci)), key: 'm' + m }; };
    const a = masks[qr][0], b = masks[qr][1], ans = masks[qr][2];
    right = mo(ans);
    cands = R.shuffle([a | b, a ^ b, a & b, a, b, ans ^ 1, ans ^ 2, ans ^ 4, ans ^ 8]).filter(function (m) { return m > 0; }).map(mo);
  } else {
    const all = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const x = px(c), y = px(r), it = cell(r, c);
      all.push(it);
      inner += (r === qr && c === qc) ? qMark(x, y, S, S) : box(x, y, S, S) + drawItem(it, x + S / 2, y + S / 2, S * 0.34);
    }
    right = itemOpt(cell(qr, qc));
    cands = itemVariants(R, cell(qr, qc), all).map(itemOpt);
  }
  return finish(R, { q: 'Tablodaki kurala göre soru işaretinin yerine hangisi gelmelidir?', stem: svg(W, W, inner), right: right, wrong: pick3(right, cands), why: why, sig: sig });
};

G.nokta = function (R, L) {
  const PER = [0, 1, 2, 5, 8, 7, 6, 3];
  const pos = function (m, t) {
    if (m.type === 'per') return PER[(((m.start + m.step * t) % 8) + 8) % 8];
    const o = (((m.start + m.step * t) % 9) + 9) % 9;
    return m.type === 'row' ? o : (o % 3) * 3 + Math.floor(o / 3);
  };
  const mk = function (type, step) { return { type: type, start: R.int(0, type === 'per' ? 7 : 8), step: step }; };
  const desc = function (m, name) {
    const s = Math.abs(m.step);
    if (m.type === 'per') return name + ', kenar kutularda ' + (m.step > 0 ? 'saat yönünde' : 'saat yönünün tersine') + ' her adımda ' + s + ' kutu ilerliyor';
    if (m.type === 'row') return name + ', ' + (m.step > 0 ? 'soldan sağa' : 'sağdan sola') + ' satır satır her adımda ' + s + ' kutu ilerliyor';
    return name + ', yukarıdan aşağıya sütun sütun her adımda ' + s + ' kutu ilerliyor';
  };
  let ms;
  if (L === 0) ms = [R.pick([mk('per', 1), mk('per', -1), mk('row', 1), mk('col', 1)])];
  else if (L === 1) ms = [R.pick([mk('per', 2), mk('per', -2), mk('per', 3), mk('per', -3), mk('row', 2), mk('col', 2), mk('row', -1), mk('row', 4)])];
  else {
    const a = R.pick([mk('per', 1), mk('per', -1), mk('per', 2), mk('per', 3)]);
    const b = R.pick([mk('per', -1), mk('per', -2), mk('per', 2), mk('row', 1), mk('row', 2), mk('col', 1)]);
    if (a.type === b.type && a.step === b.step) return null;
    ms = [a, b];
  }
  const kk = R.sample(['daire', 'kare', 'yildiz', 'ucgen', 'kalp'], ms.length), cc = pickColors(R, ms.length);
  const P = function (t) { return ms.map(function (m) { return pos(m, t); }); };
  for (let t = 0; t <= 5; t++) { const p = P(t); if (p.length === 2 && p[0] === p[1]) return null; }
  const draw = function (p, x, y, s) {
    let o = gridSvg([-1, -1, -1, -1, -1, -1, -1, -1, -1], 3, x, y, s);
    p.forEach(function (v, i) { o += shp(kk[i], x + (v % 3) * s + s / 2, y + Math.floor(v / 3) * s + s / 2, s * 0.3, cc[i]); });
    return o;
  };
  const optOf = function (p) { return { svg: tile(draw(p, 12, 12, 32)), key: p.join('-') }; };
  let inner = '';
  for (let t = 0; t < 4; t++) inner += draw(P(t), 14 + t * 128, 14, 32) + (t < 4 ? arrowR(14 + t * 128 + 112, 62, 22) : '');
  inner += qMark(14 + 4 * 128 - 4, 10, 104, 104);
  const right = optOf(P(4));
  let cands = [];
  if (ms.length === 1) {
    const m = ms[0];
    const alt = [pos(m, 5), pos(m, 3), pos({ type: m.type, start: m.start, step: m.step + 1 }, 4), pos({ type: m.type, start: m.start, step: m.step - 1 }, 4), pos({ type: m.type, start: m.start, step: -m.step }, 4)];
    cands = R.shuffle(alt).concat(R.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8])).map(function (v) { return optOf([v]); });
  } else {
    const a = [pos(ms[0], 3), pos(ms[0], 5)], b = [pos(ms[1], 3), pos(ms[1], 5)], a4 = pos(ms[0], 4), b4 = pos(ms[1], 4);
    const list = [[a4, b[0]], [a4, b[1]], [a[0], b4], [a[1], b4], [a[0], b[0]], [a[1], b[1]], [b4, a4]];
    cands = R.shuffle(list).filter(function (p) { return p[0] !== p[1]; }).map(optOf);
  }
  const names = ms.map(function (m, i) { return (ms.length === 1 ? 'Şekil' : (i === 0 ? 'Birinci şekil (' : 'İkinci şekil (') + SHN[kk[i]] + ')'); });
  const why = ms.map(function (m, i) { return desc(m, names[i]); }).join('; ') + '.';
  return finish(R, {
    q: ms.length === 1 ? 'Şekil her adımda aynı kuralla yer değiştiriyor. Sıradaki kutu hangisidir?' : 'Şekiller her adımda kendi kurallarıyla yer değiştiriyor. Sıradaki kutu hangisidir?',
    stem: svg(640, 124, inner), right: right, wrong: pick3(right, cands), why: why,
    sig: ms.map(function (m, i) { return m.type + m.step + '@' + m.start + kk[i]; }).join('|')
  });
};

G.parca = function (R, L) {
  let n, cs, f, why, tag;
  if (L === 0) {
    n = 4; const v = R.int(0, 3); cs = pickColors(R, v === 3 ? 3 : 2);
    f = [function (r, c) { return (r + c) % 2; }, function (r, c) { return r % 2; }, function (r, c) { return c % 2; }, function (r, c) { return (r + c) % 3; }][v];
    why = ['Renkler dama tahtası gibi sırayla değişiyor.', 'Her satır tek renk; satırlar sırayla renk değiştiriyor.', 'Her sütun tek renk; sütunlar sırayla renk değiştiriyor.', 'Renkler çapraz şeritler hâlinde ilerliyor.'][v];
    tag = 'e' + v;
  } else if (L === 1) {
    n = R.pick([5, 6]); cs = pickColors(R, 3); const v = R.int(0, 3), m = n;
    f = [function (r, c) { return (r + c) % 3; }, function (r, c) { return (((r - c) % 3) + 3) % 3; }, function (r, c) { return Math.min(r, c, m - 1 - r, m - 1 - c) % 3; }, function (r, c) { return (r + 2 * c) % 3; }][v];
    why = ['Renkler çapraz şeritler hâlinde ilerliyor.', 'Renkler çapraz şeritler hâlinde ilerliyor.', 'Renkler dıştan içe doğru çerçeveler hâlinde dizilmiş.', 'Her satırda renkler aynı sırayla tekrar ediyor; her satır bir öncekine göre kaydırılmış.'][v];
    tag = 'm' + v + n;
  } else {
    n = 6; const v = R.int(0, 2); cs = pickColors(R, v === 1 ? 4 : 3);
    if (v === 0) {
      const T = []; for (let i = 0; i < 9; i++) T.push(R.int(0, 2));
      f = function (r, c) { return T[Math.min(r, 5 - r) * 3 + Math.min(c, 5 - c)]; };
      why = 'Desen hem sağ-sol hem de üst-alt yönünde simetrik; eksik parça karşı taraftaki bölümün yansımasıdır.';
      tag = 'hs' + T.join('');
    } else if (v === 1) {
      f = function (r, c) { return (2 * r + c) % 4; };
      why = 'Her satırda dört renk aynı sırayla tekrar ediyor; her satır bir öncekine göre iki kutu kaydırılmış.';
      tag = 'h1';
    } else {
      f = function (r, c) { return (Math.min(r, c, 5 - r, 5 - c) + r + c) % 3; };
      why = 'Renkler hem çerçevelere hem de çapraz şeritlere bağlı bir kuralla diziliyor; eksik parça çevresindeki düzeni sürdürmelidir.';
      tag = 'h2';
    }
  }
  const r0 = R.int(0, n - 2), c0 = R.int(0, n - 2);
  if (tag.indexOf('hs') === 0 && r0 === 2 && c0 === 2) return null;
  const at = function (r, c) { return cs[f(r, c)]; };
  const P = [at(r0, c0), at(r0, c0 + 1), at(r0 + 1, c0), at(r0 + 1, c0 + 1)];
  if (P[0] === P[1] && P[1] === P[2] && P[2] === P[3]) return null;
  const cells = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) cells.push(at(r, c));
  const s = n === 4 ? 62 : (n === 5 ? 52 : 44), W = n * s + 24;
  const inner = gridSvg(cells, n, 12, 12, s) + qMark(12 + c0 * s, 12 + r0 * s, 2 * s, 2 * s);
  const po = function (p) { return { svg: tile(gridSvg(p, 2, 18, 18, 42)), key: p.join('.') }; };
  const cands = [[P[2], P[0], P[3], P[1]], [P[1], P[0], P[3], P[2]], [P[2], P[3], P[0], P[1]], [P[3], P[2], P[1], P[0]]];
  [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) {
    const r = r0 + d[0], c = c0 + d[1];
    if (r >= 0 && c >= 0 && r <= n - 2 && c <= n - 2) cands.push([at(r, c), at(r, c + 1), at(r + 1, c), at(r + 1, c + 1)]);
  });
  const more = [];
  for (let i = 0; i < 4; i++) cs.forEach(function (col) { if (col !== P[i]) { const q = P.slice(); q[i] = col; more.push(q); } });
  const right = po(P);
  return finish(R, {
    q: 'Desendeki eksik parça hangisidir?', stem: svg(W, W, inner), right: right,
    wrong: pick3(right, R.shuffle(cands).concat(R.shuffle(more)).map(po)), why: why, sig: [tag, cs.join(','), r0, c0].join('|')
  });
};

/* ---------- gen_b.js ---------- */
/* ===== Sayısal akıl yürütme: sayı dizisi, resimli işlem, terazi, kural makinesi, sayı piramidi ===== */
function rangeArr(a, b) { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; }

G.sayidizi = function (R, L) {
  let a = [], why, tag, qpos;
  const lin = function (s, d, n) { const o = []; for (let i = 0; i < n; i++) o.push(s + d * i); return o; };
  if (L === 0) {
    const v = R.int(0, 3);
    if (v === 0) { const d = R.int(2, 5), s = R.int(1, 15); a = lin(s, d, 6); why = 'Sayılar her adımda ' + d + ' artıyor.'; }
    else if (v === 1) { const d = R.int(1, 4), s = R.int(24, 40); a = lin(s, -d, 6); why = 'Sayılar her adımda ' + d + ' azalıyor.'; }
    else if (v === 2) { const d = R.pick([5, 10]), s = d === 10 ? R.int(1, 30) : R.int(0, 6) * 5; a = lin(s, d, 6); why = 'Sayılar her adımda ' + d + ' artıyor.'; }
    else { const d = R.pick([5, 10]), s = R.int(6, 9) * 10 + (d === 5 ? R.pick([0, 5]) : R.int(0, 9)); a = lin(s, -d, 6); why = 'Sayılar her adımda ' + d + ' azalıyor.'; }
    qpos = 5; tag = 'e';
  } else if (L === 1) {
    const v = R.int(0, 4);
    if (v === 0) { const d = R.int(6, 12), s = R.int(3, 30); a = lin(s, d, 6); why = 'Sayılar her adımda ' + d + ' artıyor.'; }
    else if (v === 1) { const d = R.int(5, 9), s = R.int(60, 99); a = lin(s, -d, 6); why = 'Sayılar her adımda ' + d + ' azalıyor.'; }
    else if (v === 2) { const s = R.int(1, 6); a = [s, 2 * s, 4 * s, 8 * s, 16 * s]; why = 'Her sayı bir öncekinin 2 katıdır.'; }
    else if (v === 3) {
      const p = R.int(1, 6); let q = R.int(1, 6); if (q === p) q = (q % 6) + 1;
      let x = R.int(1, 20); a = [x];
      for (let i = 0; i < 6; i++) { x += i % 2 ? q : p; a.push(x); }
      why = 'Sayılar sırayla ' + p + ' ve ' + q + ' artıyor.';
    } else {
      const k = R.pick([1, 2]); let x = R.int(1, 12); a = [x];
      for (let i = 1; i <= 5; i++) { x += k * i; a.push(x); }
      why = 'Artış miktarı her adımda ' + k + ' büyüyor (+' + k + ', +' + 2 * k + ', +' + 3 * k + ', …).';
    }
    qpos = R.bool(0.6) ? a.length - 1 : a.length - 2; tag = 'm';
  } else {
    const v = R.int(0, 5);
    if (v === 0) {
      const s1 = R.int(1, 20), d1 = R.int(1, 5), s2 = R.int(25, 45); let d2 = R.int(1, 6) * (R.bool() ? 1 : -1);
      if (d2 === d1) d2 = -d2;
      for (let i = 0; i < 4; i++) { a.push(s1 + d1 * i); a.push(s2 + d2 * i); }
      why = 'İç içe iki dizi var: 1., 3., 5. ve 7. sayılar ' + d1 + ' artıyor; 2., 4., 6. ve 8. sayılar ' + Math.abs(d2) + (d2 > 0 ? ' artıyor.' : ' azalıyor.');
    } else if (v === 1) {
      const plus = R.bool(); let x = plus ? R.int(1, 4) : R.int(2, 5); a = [x];
      while (a.length < 6 && (plus ? 2 * x + 1 : 2 * x - 1) < 100) { x = plus ? 2 * x + 1 : 2 * x - 1; a.push(x); }
      why = 'Her sayı, bir öncekinin 2 katının 1 ' + (plus ? 'fazlasıdır.' : 'eksiğidir.');
    } else if (v === 2) {
      const p = R.int(1, 4), q = R.int(1, 5); a = [p, q];
      while (a.length < 7) a.push(a[a.length - 1] + a[a.length - 2]);
      why = 'Her sayı, kendinden önceki iki sayının toplamıdır.';
    } else if (v === 3) {
      const d = R.int(1, 3); let x = R.int(3, 6); a = [x];
      for (let i = 0; i < 6; i++) { x = i % 2 ? x - d : x * 2; a.push(x); }
      why = 'Sayılar sırayla 2 ile çarpılıyor ve ' + d + ' azaltılıyor.';
    } else if (v === 4) {
      const s = R.int(1, 3); for (let i = 0; i < 6; i++) a.push((i + s) * (i + s));
      why = 'Sayılar ' + s + '×' + s + ', ' + (s + 1) + '×' + (s + 1) + ', ' + (s + 2) + '×' + (s + 2) + ', … şeklinde ilerliyor.';
    } else {
      const k = R.pick([1, 2]); let x = R.int(40, 70); a = [x];
      for (let i = 1; i <= 5; i++) { x -= k * i; a.push(x); }
      why = 'Azalma miktarı her adımda ' + k + ' büyüyor (−' + k + ', −' + 2 * k + ', −' + 3 * k + ', …).';
    }
    qpos = R.int(2, a.length - 1); tag = 'h';
  }
  const n = a.length, ans = a[qpos];
  if (a.some(function (x) { return x < 0 || x > 199; })) return null;
  const lin2 = a[qpos - 1] + (a[qpos - 1] - a[qpos - 2]);
  const o = numOpts(R, ans, [lin2].concat(R.shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ans + (ans - a[qpos - 1]), ans + 10, ans - 10])), 0);
  const W = 640, sp = W / n, r = Math.min(36, sp * 0.42);
  let inner = '';
  for (let i = 0; i < n; i++) {
    const cx = sp * (i + 0.5), c = COL[i % 7];
    if (i < n - 1) inner += '<path d="M' + f1(cx + r + 3) + ',44h' + f1(sp - 2 * r - 6) + '" stroke="#B5C2DD" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/>';
    if (i === qpos) inner += qMark(cx - r, 44 - r, 2 * r, 2 * r);
    else inner += '<circle cx="' + f1(cx) + '" cy="44" r="' + f1(r) + '" fill="' + c.l + '" stroke="' + c.f + '" stroke-width="4"/>' + txt(cx, 44, a[i], f1(r * (a[i] > 99 ? 0.68 : 0.86)), NAVY, 800);
  }
  return finish(R, { q: 'Sayı dizisinde soru işaretinin yerine hangi sayı gelmelidir?', stem: svg(W, 88, inner), right: o.right, wrong: o.wrong, why: why, sig: tag + a.join(',') + '@' + qpos });
};

G.sekilsayi = function (R, L) {
  const nm = R.sample(['elma', 'armut', 'kiraz', 'cilek', 'balik', 'civciv', 'cicek', 'mantar', 'gunes', 'ay', 'balon', 'yildiz', 'kalp', 'ugur', 'roket', 'ev'], 3);
  const A = nm[0], B = nm[1], C = nm[2];
  let rows, ask, ans, a, b, c = 0, tag;
  if (L === 0) {
    a = R.int(2, 9); b = R.int(1, 9); if (b === a) b = (b % 9) + 1;
    if (R.bool() || a > 6) { rows = [{ t: [A, A], v: 2 * a }, { t: [A, B], v: a + b }]; tag = 'e0'; }
    else { rows = [{ t: [A, A, A], v: 3 * a }, { t: [A, B], v: a + b }]; tag = 'e1'; }
    ask = { t: [B] }; ans = b;
  } else if (L === 1) {
    const vs = R.sample(rangeArr(1, 10), 3); a = vs[0]; b = vs[1]; c = vs[2];
    const v = R.int(0, 2); tag = 'm' + v;
    if (v === 0) { rows = [{ t: [A, A], v: 2 * a }, { t: [A, B], v: a + b }, { t: [B, C], v: b + c }]; ask = { t: [C] }; ans = c; }
    else if (v === 1) { rows = [{ t: [A, A, A], v: 3 * a }, { t: [A, B, B], v: a + 2 * b }, { t: [B, C], v: b + c }]; ask = { t: [A, B, C] }; ans = a + b + c; }
    else { rows = [{ t: [A, A], v: 2 * a }, { t: [B, B, A], v: 2 * b + a }, { t: [C, A], v: c + a }]; ask = { t: [B, C] }; ans = b + c; }
  } else {
    const vs = R.sample(rangeArr(1, 12), 3); a = vs[0]; b = vs[1]; c = vs[2];
    const v = R.int(0, 2); tag = 'h' + v;
    if (v === 0) {
      if (a < b) { const t = a; a = b; b = t; }
      rows = [{ t: [A, B], v: a + b }, { t: [A, B], op: '−', v: a - b }, { t: [B, C, C], v: b + 2 * c }]; ask = { t: [C] }; ans = c;
    } else if (v === 1) { rows = [{ t: [A, A, B], v: 2 * a + b }, { t: [A, B], v: a + b }, { t: [B, C, C], v: b + 2 * c }]; ask = { t: [A, C] }; ans = a + c; }
    else { rows = [{ t: [A, A, A], v: 3 * a }, { t: [A, B, B], v: a + 2 * b }, { t: [C, C, B], v: 2 * c + b }]; ask = { t: [A, B, C] }; ans = a + b + c; }
  }
  const W = 480, RH = 78;
  let inner = '';
  const drawRow = function (row, y, isAsk) {
    const k = row.t.length, w = k * 58 + (k - 1) * 34 + 40 + 76, op = row.op || '+';
    let x = (W - w) / 2, o = '<rect x="20" y="' + (y + 5) + '" width="' + (W - 40) + '" height="' + (RH - 10) + '" rx="18" fill="' + (isAsk ? '#FFF6D6' : '#F2F6FD') + '"/>';
    row.t.forEach(function (name, i) {
      o += ico(name, x + 29, y + RH / 2, 54); x += 58;
      if (i < k - 1) { o += txt(x + 17, y + RH / 2, op, 34, '#5B6C93', 800); x += 34; }
    });
    o += txt(x + 20, y + RH / 2, '=', 34, '#5B6C93', 800); x += 40;
    o += isAsk ? qMark(x + 8, y + 12, 60, RH - 24) : txt(x + 38, y + RH / 2, row.v, 38, NAVY, 800);
    return o;
  };
  rows.forEach(function (row, i) { inner += drawRow(row, i * RH, false); });
  inner += drawRow(ask, rows.length * RH, true);
  const vals = ICN[A] + ' = ' + a + ', ' + ICN[B] + ' = ' + b + (c ? ', ' + ICN[C] + ' = ' + c : '');
  const o = numOpts(R, ans, R.shuffle([a, b, c, a + b, b + c, a + c, ans + 1, ans - 1, ans + 2, ans - 2]).filter(function (x) { return x > 0; }), 1);
  return finish(R, {
    q: 'Her resim bir sayıyı gösteriyor. Soru işaretinin yerine hangi sayı gelmelidir?', stem: svg(W, (rows.length + 1) * RH, inner),
    right: o.right, wrong: o.wrong, why: 'İşlemler sırayla çözülürse ' + vals + ' bulunur. Sonuç: ' + ans + '.', sig: [tag, nm.join(','), a, b, c].join('|')
  });
};

function scaleSvg(cx, y, Lf, Rt) {
  const beamY = y + 24, panY = y + 118;
  let o = '<path d="M' + (cx - 30) + ',' + (y + 156) + 'h60l-22,-126h-16Z" fill="#D5DEEF" stroke="#7C8DB5" stroke-width="3" stroke-linejoin="round"/>';
  o += '<rect x="' + (cx - 152) + '" y="' + (beamY - 6) + '" width="304" height="12" rx="6" fill="#7C8DB5"/>';
  o += '<circle cx="' + cx + '" cy="' + beamY + '" r="11" fill="#FFC61A" stroke="#B88600" stroke-width="3"/>';
  [[cx - 122, Lf], [cx + 122, Rt]].forEach(function (pp) {
    const px = pp[0], items = pp[1];
    o += '<path d="M' + px + ',' + beamY + 'L' + (px - 60) + ',' + panY + 'M' + px + ',' + beamY + 'L' + (px + 60) + ',' + panY + '" stroke="#9FB0D0" stroke-width="2.5" fill="none"/>';
    o += '<path d="M' + (px - 70) + ',' + panY + 'h140c-6,22 -32,28 -70,28s-64,-6 -70,-28Z" fill="#E3EAF7" stroke="#7C8DB5" stroke-width="3" stroke-linejoin="round"/>';
    items.forEach(function (it, i) {
      const row = Math.floor(i / 4), col = i % 4, cnt = Math.min(4, items.length - row * 4);
      o += shp(it.k, px + (col - (cnt - 1) / 2) * 31, panY - 16 - row * 30, 14, it.c);
    });
  });
  return o;
}
G.terazi = function (R, L) {
  const ks = R.sample(['daire', 'kare', 'ucgen', 'yildiz', 'besgen', 'kalp', 'altigen'], 3), cs = pickColors(R, 3);
  const X = { k: ks[0], c: cs[0] }, Y = { k: ks[1], c: cs[1] }, Z = { k: ks[2], c: cs[2] };
  const nm = function (it) { return COL[it.c].n + ' ' + SHN[it.k]; };
  const rep = function (it, n) { const o = []; for (let i = 0; i < n; i++) o.push(it); return o; };
  let scales, q, ans, why, tag;
  if (L === 0) {
    const n = R.int(2, 4);
    if (R.bool()) {
      const m = R.int(2, 3);
      scales = [[[X], rep(Y, n)]]; ans = m * n; tag = 'e0.' + n + '.' + m;
      q = 'Terazi dengededir. Buna göre ' + m + ' ' + nm(X) + ' kaç ' + nm(Y) + ' ile dengelenir?';
      why = '1 ' + nm(X) + ' = ' + n + ' ' + nm(Y) + '. Öyleyse ' + m + ' tanesi ' + m + ' × ' + n + ' = ' + ans + ' eder.';
    } else {
      const m = R.int(2, 3), t = m * R.int(2, 2 + (m === 2 ? 1 : 0));
      scales = [[rep(X, m), rep(Y, t)]]; ans = t / m; tag = 'e1.' + m + '.' + t;
      q = 'Terazi dengededir. Buna göre 1 ' + nm(X) + ' kaç ' + nm(Y) + ' ile dengelenir?';
      why = m + ' ' + nm(X) + ' = ' + t + ' ' + nm(Y) + '. Eşit paylaştırılırsa 1 tanesi ' + t + ' ÷ ' + m + ' = ' + ans + ' eder.';
    }
  } else if (L === 1) {
    const a = R.int(2, 4), b = R.int(2, 3 + (a < 4 ? 1 : 0));
    if (R.bool(0.6) || a > 3) { scales = [[[X], rep(Y, a)], [[Y], rep(Z, b)]]; tag = 'm0.' + a + '.' + b; }
    else { scales = [[rep(X, 2), rep(Y, 2 * a)], [[Y], rep(Z, b)]]; tag = 'm1.' + a + '.' + b; }
    ans = a * b;
    q = 'İki terazi de dengededir. Buna göre 1 ' + nm(X) + ' kaç ' + nm(Z) + ' ile dengelenir?';
    why = '1 ' + nm(X) + ' = ' + a + ' ' + nm(Y) + ' ve 1 ' + nm(Y) + ' = ' + b + ' ' + nm(Z) + '. Öyleyse 1 ' + nm(X) + ' = ' + a + ' × ' + b + ' = ' + ans + ' ' + nm(Z) + '.';
  } else {
    const v = R.int(0, 3);
    if (v === 0) {
      const n = R.int(2, 5), b = R.int(2, 4);
      scales = [[[X, Y], [Y].concat(rep(Z, n))], [[Y], rep(Z, b)]]; ans = n + b; tag = 'h0.' + n + '.' + b;
      q = 'İki terazi de dengededir. Buna göre 1 ' + nm(X) + ' ile 1 ' + nm(Y) + ' birlikte kaç ' + nm(Z) + ' eder?';
      why = 'İlk terazide iki kefeden birer ' + nm(Y) + ' alınırsa 1 ' + nm(X) + ' = ' + n + ' ' + nm(Z) + ' kalır. 1 ' + nm(Y) + ' = ' + b + ' ' + nm(Z) + '. Toplam ' + n + ' + ' + b + ' = ' + ans + '.';
    } else if (v === 1) {
      const a = R.int(2, 3), b = 2;
      scales = [[[X], rep(Y, a)], [[X, Y], rep(Z, (a + 1) * b)]]; ans = a * b; tag = 'h1.' + a;
      q = 'İki terazi de dengededir. Buna göre 1 ' + nm(X) + ' kaç ' + nm(Z) + ' ile dengelenir?';
      why = 'İkinci terazide ' + nm(X) + ' yerine ' + a + ' ' + nm(Y) + ' konursa ' + (a + 1) + ' ' + nm(Y) + ' = ' + (a + 1) * b + ' ' + nm(Z) + ' olur; 1 ' + nm(Y) + ' = ' + b + ' ' + nm(Z) + '. Öyleyse 1 ' + nm(X) + ' = ' + a + ' × ' + b + ' = ' + ans + '.';
    } else if (v === 2) {
      const a = R.int(2, 3), b = R.int(2, 3);
      scales = [[rep(X, 2), rep(Y, 2 * a)], [rep(Y, 2), rep(Z, 2 * b)]]; ans = a * b + b; tag = 'h2.' + a + '.' + b;
      q = 'İki terazi de dengededir. Buna göre 1 ' + nm(X) + ' ile 1 ' + nm(Y) + ' birlikte kaç ' + nm(Z) + ' eder?';
      why = '1 ' + nm(X) + ' = ' + a + ' ' + nm(Y) + ' ve 1 ' + nm(Y) + ' = ' + b + ' ' + nm(Z) + '. 1 ' + nm(X) + ' = ' + a * b + ' ' + nm(Z) + '; toplam ' + a * b + ' + ' + b + ' = ' + ans + '.';
    } else {
      const a = R.int(2, 3), b = R.int(2, 3);
      scales = [[[X, Z], rep(Y, a)], [[Y], rep(Z, b)]]; ans = a * b - 1; tag = 'h3.' + a + '.' + b;
      q = 'İki terazi de dengededir. Buna göre 1 ' + nm(X) + ' kaç ' + nm(Z) + ' ile dengelenir?';
      why = a + ' ' + nm(Y) + ' = ' + a + ' × ' + b + ' = ' + a * b + ' ' + nm(Z) + '. İlk terazide ' + nm(X) + ' ile 1 ' + nm(Z) + ' bu kadar ettiğine göre 1 ' + nm(X) + ' = ' + a * b + ' − 1 = ' + ans + ' ' + nm(Z) + '.';
    }
  }
  let inner = '';
  scales.forEach(function (s, i) { inner += scaleSvg(210, 6 + i * 172, s[0], s[1]); });
  const o = numOpts(R, ans, R.shuffle([ans + 1, ans - 1, ans + 2, ans * 2, ans - 2, ans + 3]).filter(function (x) { return x > 0; }), 1);
  return finish(R, { q: q, stem: svg(420, scales.length * 172 + 4, inner), right: o.right, wrong: o.wrong, why: why, sig: [tag, ks.join(','), cs.join(',')].join('|') });
};

G.makine = function (R, L) {
  let fn, why, tag, inputs, rev = false;
  if (L === 0) {
    if (R.bool(0.6)) { const k = R.int(2, 9); fn = function (x) { return x + k; }; why = 'Makine, giren sayıya ' + k + ' ekliyor.'; tag = '+' + k; inputs = R.sample(rangeArr(1, 15), 4); }
    else { const k = R.int(1, 6); fn = function (x) { return x - k; }; why = 'Makine, giren sayıdan ' + k + ' çıkarıyor.'; tag = '-' + k; inputs = R.sample(rangeArr(k + 1, k + 14), 4); }
  } else if (L === 1) {
    const v = R.int(0, 2);
    if (v === 0) { const k = R.pick([2, 3, 4, 5, 10]); fn = function (x) { return x * k; }; why = 'Makine, giren sayıyı ' + k + ' ile çarpıyor.'; tag = 'x' + k; inputs = R.sample(rangeArr(2, 10), 4); }
    else if (v === 1) { const k = R.int(11, 25); fn = function (x) { return x + k; }; why = 'Makine, giren sayıya ' + k + ' ekliyor.'; tag = '+' + k; inputs = R.sample(rangeArr(3, 40), 4); }
    else { const k = R.int(7, 15); fn = function (x) { return x - k; }; why = 'Makine, giren sayıdan ' + k + ' çıkarıyor.'; tag = '-' + k; inputs = R.sample(rangeArr(k + 2, k + 40), 4); }
  } else {
    const v = R.int(0, 3);
    if (v === 0) { const a = R.pick([2, 3]), b = R.int(1, 5); fn = function (x) { return a * x + b; }; why = 'Makine, giren sayıyı ' + a + ' ile çarpıp ' + b + ' ekliyor.'; tag = 'x' + a + '+' + b; inputs = R.sample(rangeArr(1, 9), 4); }
    else if (v === 1) { const a = R.pick([2, 3]), b = R.int(1, 3); fn = function (x) { return a * x - b; }; why = 'Makine, giren sayıyı ' + a + ' ile çarpıp ' + b + ' çıkarıyor.'; tag = 'x' + a + '-' + b; inputs = R.sample(rangeArr(2, 10), 4); }
    else if (v === 2) { fn = function (x) { return x / 2; }; why = 'Makine, giren sayının yarısını alıyor.'; tag = '/2'; inputs = R.sample(rangeArr(2, 24), 4).map(function (x) { return x * 2; }); }
    else { fn = function (x) { return x * x; }; why = 'Makine, giren sayıyı kendisiyle çarpıyor.'; tag = 'sq'; inputs = R.sample(rangeArr(2, 9), 4); }
    rev = R.bool(0.35);
  }
  const outs = inputs.map(fn), x4 = inputs[3], y4 = outs[3], d1 = outs[0] - inputs[0];
  const ans = rev ? x4 : y4;
  const c = rev ? [y4 - d1, ans + 1, ans - 1, ans + 2, ans - 2, y4] : [x4 + d1, ans + 1, ans - 1, ans + 2, ans - 2, outs[2] + (x4 - inputs[2])];
  const o = numOpts(R, ans, [c[0]].concat(R.shuffle(c.slice(1))).filter(function (x) { return x > 0; }), 0);
  const W = 500, H = 256;
  let inner = '<rect x="180" y="6" width="140" height="' + (H - 12) + '" rx="26" fill="#8E5BEA" stroke="#5A2FB0" stroke-width="4"/>';
  inner += '<rect x="196" y="20" width="108" height="' + (H - 40) + '" rx="16" fill="#A27BF2"/>';
  inner += txt(110, 16, 'GİREN', 15, '#5B6C93', 800) + txt(390, 16, 'ÇIKAN', 15, '#5B6C93', 800);
  for (let i = 0; i < 4; i++) {
    const y = 56 + i * 54, askIn = i === 3 && rev, askOut = i === 3 && !rev;
    inner += arrowR(160, y, 34, '#7C8DB5') + arrowR(340, y, 34, '#7C8DB5');
    inner += askIn ? qMark(82, y - 23, 56, 46) : '<rect x="82" y="' + (y - 23) + '" width="56" height="46" rx="14" fill="#DCE9FF" stroke="#2F7BFF" stroke-width="3"/>' + txt(110, y, inputs[i], 26, NAVY, 800);
    inner += askOut ? qMark(362, y - 23, 56, 46) : '<rect x="362" y="' + (y - 23) + '" width="56" height="46" rx="14" fill="#D3F3E2" stroke="#22B573" stroke-width="3"/>' + txt(390, y, outs[i], 26, NAVY, 800);
    inner += '<circle cx="250" cy="' + y + '" r="17" fill="#FFC61A" stroke="#B88600" stroke-width="5" stroke-dasharray="5 4.6"/><circle cx="250" cy="' + y + '" r="6" fill="#fff"/>';
  }
  return finish(R, {
    q: 'Makine, giren her sayıya aynı kuralı uyguluyor. Soru işaretinin yerine hangi sayı gelmelidir?', stem: svg(W, H, inner),
    right: o.right, wrong: o.wrong, why: why, sig: [tag, inputs.join(','), rev ? 1 : 0].join('|')
  });
};

G.piramit = function (R, L) {
  let rows, show = {}, ask, why, tag;
  const S = function (r, c) { show[r + '.' + c] = 1; };
  const build = function (b) { const rs = [b]; while (rs[rs.length - 1].length > 1) { const p = rs[rs.length - 1], q = []; for (let i = 0; i < p.length - 1; i++) q.push(p[i] + p[i + 1]); rs.push(q); } return rs; };
  if (L === 0) {
    rows = build([R.int(1, 9), R.int(1, 9), R.int(1, 9)]);
    if (R.bool()) { ask = [2, 0]; [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1]].forEach(function (p) { S(p[0], p[1]); }); why = 'Her tuğla, altındaki iki tuğlanın toplamıdır: ' + rows[1][0] + ' + ' + rows[1][1] + ' = ' + rows[2][0] + '.'; tag = 'e0'; }
    else { const j = R.int(0, 1); ask = [1, j]; [[0, 0], [0, 1], [0, 2], [1, 1 - j], [2, 0]].forEach(function (p) { S(p[0], p[1]); }); why = 'Her tuğla, altındaki iki tuğlanın toplamıdır: ' + rows[0][j] + ' + ' + rows[0][j + 1] + ' = ' + rows[1][j] + '.'; tag = 'e1' + j; }
  } else if (L === 1) {
    rows = build([R.int(2, 15), R.int(2, 15), R.int(2, 15)]);
    const v = R.int(0, 2), b = rows[0], m = rows[1], t = rows[2][0];
    if (v === 0) { ask = [2, 0]; S(0, 0); S(0, 1); S(0, 2); why = 'Önce orta sıra bulunur: ' + m[0] + ' ve ' + m[1] + '. En üstteki tuğla ' + m[0] + ' + ' + m[1] + ' = ' + t + ' olur.'; tag = 'm0'; }
    else if (v === 1) {
      const j = R.pick([0, 2]); ask = [0, j]; S(0, 1); S(0, 2 - j); S(1, j === 0 ? 0 : 1); S(2, 0);
      const mm = m[j === 0 ? 0 : 1]; why = 'Üstteki tuğla alttaki iki tuğlanın toplamıdır: ' + mm + ' − ' + b[1] + ' = ' + b[j] + '.'; tag = 'm1' + j;
    } else { const j = R.int(0, 1); ask = [1, j]; S(2, 0); S(1, 1 - j); S(0, j === 0 ? 2 : 0); why = 'En üstteki tuğla ortadaki iki tuğlanın toplamıdır: ' + t + ' − ' + m[1 - j] + ' = ' + m[j] + '.'; tag = 'm2' + j; }
  } else {
    const v = R.int(0, 2);
    if (v === 0) {
      rows = build([R.int(1, 6), R.int(1, 6), R.int(1, 6), R.int(1, 6)]);
      ask = [3, 0]; S(0, 0); S(0, 1); S(0, 2); S(0, 3);
      why = 'Aşağıdan yukarıya toplanır: ' + rows[1].join(', ') + ' → ' + rows[2].join(', ') + ' → ' + rows[3][0] + '.'; tag = 'h0';
    } else {
      rows = build([R.int(2, 12), R.int(2, 12), R.int(2, 12)]);
      const b = rows[0], m = rows[1], t = rows[2][0];
      if (v === 1) {
        const left = R.bool(); ask = [0, left ? 0 : 2]; S(2, 0); S(1, left ? 0 : 1); S(0, left ? 2 : 0);
        const m0 = left ? m[0] : m[1], m1 = left ? m[1] : m[0], far = left ? b[2] : b[0];
        why = 'Ortadaki diğer tuğla: ' + t + ' − ' + m0 + ' = ' + m1 + '. Alt ortadaki tuğla: ' + m1 + ' − ' + far + ' = ' + b[1] + '. Aranan tuğla: ' + m0 + ' − ' + b[1] + ' = ' + (left ? b[0] : b[2]) + '.'; tag = 'h1' + (left ? 0 : 1);
      } else {
        ask = [0, 1]; S(2, 0); S(0, 0); S(0, 2);
        why = 'Ortadaki sayı tepeye iki kez katılır: ' + t + ' − ' + b[0] + ' − ' + b[2] + ' = ' + 2 * b[1] + '; bunun yarısı ' + b[1] + '.'; tag = 'h2';
      }
    }
  }
  const ans = rows[ask[0]][ask[1]], nb = rows[0].length, bw = 104, bh = 52, g = 6, W = nb * (bw + g) + 20, H = rows.length * (bh + g) + 14;
  let inner = '';
  const fills = ['#DCE9FF', '#D3F3E2', '#FFF1BF', '#FFE1DE'], strokes = ['#2F7BFF', '#22B573', '#E0A800', '#F4473F'];
  rows.forEach(function (row, r) {
    const y = H - 10 - (r + 1) * (bh + g) + g, x0 = (W - (row.length * (bw + g) - g)) / 2;
    row.forEach(function (v, c) {
      const x = x0 + c * (bw + g);
      if (r === ask[0] && c === ask[1]) inner += qMark(x, y, bw, bh);
      else inner += '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + bw + '" height="' + bh + '" rx="12" fill="' + fills[r] + '" stroke="' + strokes[r] + '" stroke-width="3"/>' + (show[r + '.' + c] ? txt(x + bw / 2, y + bh / 2, v, 28, NAVY, 800) : '');
    });
  });
  const flat = [].concat.apply([], rows);
  const o = numOpts(R, ans, R.shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, flat[0] + flat[flat.length - 1], rows[0][0] + rows[0][rows[0].length - 1]]).filter(function (x) { return x > 0; }), 1);
  return finish(R, {
    q: 'Sayı piramidinde her tuğla, altındaki iki tuğlanın toplamıdır. Soru işaretinin yerine hangi sayı gelmelidir?', stem: svg(W, H, inner),
    right: o.right, wrong: o.wrong, why: why, sig: [tag, rows[0].join(',')].join('|')
  });
};

/* ---------- gen_c.js ---------- */
/* ===== Uzamsal düşünme: döndürme, ayna, küp sayma, üst üste, parça tamamlama, katlama ===== */
function turnArrow(cx, cy, r, cw, deg) {
  const dir = cw ? 1 : -1, rad = Math.PI / 180;
  const ts = (-90 - dir * deg / 2) * rad, te = (-90 + dir * deg / 2) * rad;
  const sx = cx + r * Math.cos(ts), sy = cy + r * Math.sin(ts), ex = cx + r * Math.cos(te), ey = cy + r * Math.sin(te);
  const tx = -Math.sin(te) * dir, ty = Math.cos(te) * dir, nx = Math.cos(te), ny = Math.sin(te);
  return '<path d="M' + f1(sx) + ',' + f1(sy) + 'A' + r + ',' + r + ' 0 0 ' + (cw ? 1 : 0) + ' ' + f1(ex) + ',' + f1(ey) + '" fill="none" stroke="#FF8A1F" stroke-width="7" stroke-linecap="round"/>' +
    '<polygon points="' + f1(ex + tx * 17) + ',' + f1(ey + ty * 17) + ' ' + f1(ex + nx * 12) + ',' + f1(ey + ny * 12) + ' ' + f1(ex - nx * 12) + ',' + f1(ey - ny * 12) + '" fill="#FF8A1F" stroke="#FF8A1F" stroke-width="3" stroke-linejoin="round"/>';
}
function colorCells(R, n, set, ncol, mode) {
  const cs = pickColors(R, ncol), cells = [];
  for (let i = 0; i < n * n; i++) cells.push(-1);
  set.forEach(function (v, i) { cells[v] = mode === 'one' ? (i === 0 ? cs[ncol - 1] : cs[0]) : (i < ncol ? cs[i] : cs[R.int(0, ncol - 1)]); });
  return cells;
}
function gridOpt(cells, n) { const s = n === 3 ? 32 : (n === 4 ? 24 : 19.2); return { svg: tile(gridSvg(cells, n, 12, 12, s)), key: cells.join(',') }; }

G.dondur = function (R, L) {
  const n = L === 2 ? 4 : 3, m = L === 0 ? 4 : (L === 1 ? 5 : R.int(6, 7));
  const set = growCells(R, n, m);
  if (!set) return null;
  const cells = colorCells(R, n, set, L === 0 ? 1 : (L === 1 ? 2 : R.int(2, 3)), L === 1 ? 'one' : 'mix');
  const D = dihedral(cells, n);
  if (!allDistinct(D)) return null;
  const k = L === 0 ? 1 : R.pick([1, 2, 3]);
  const right = gridOpt(D[k], n);
  const pool = L === 2 ? [D[4 + k], D[4 + ((k + 2) % 4)], D[4 + ((k + 1) % 4)], D[(k + 1) % 4 || 2], D[(k + 3) % 4 || 2]] : [D[4 + k], D[(k % 3) + 1], D[((k + 1) % 3) + 1], D[4], D[0]];
  const wrong = pick3(right, (L === 2 ? [pool[0]].concat(R.shuffle(pool.slice(1))) : R.shuffle(pool)).map(function (c) { return gridOpt(c, n); }));
  const s = n === 3 ? 56 : 46, H = n * s + 28;
  let inner = gridSvg(cells, n, 20, 14, s);
  const ax = 20 + n * s + 110, ay = H / 2 + 16;
  inner += turnArrow(ax, ay, 46, k !== 3, k === 2 ? 180 : 90) + txt(ax, ay + 34, k === 2 ? 'yarım tur' : 'çeyrek tur', 22, '#B85A00', 800);
  const q = k === 1 ? 'Şekil, ok yönünde (saat yönünde) çeyrek tur döndürülürse hangisi oluşur?' : (k === 3 ? 'Şekil, ok yönünde (saat yönünün tersine) çeyrek tur döndürülürse hangisi oluşur?' : 'Şekil yarım tur döndürülürse (baş aşağı çevrilirse) hangisi oluşur?');
  return finish(R, {
    q: q, stem: svg(20 + n * s + 220, H, inner), right: right, wrong: wrong,
    why: 'Döndürmede şekil ters yüz edilmez; yalnızca yönü değişir. Renkli karelerin birbirine göre konumu korunur.', sig: [k, cells.join('')].join('|')
  });
};

G.ayna = function (R, L) {
  const n = L === 0 ? 3 : (L === 1 ? 4 : R.pick([4, 5])), m = L === 0 ? 4 : (L === 1 ? 6 : (n === 4 ? 8 : 10));
  const set = R.sample(rangeArr(0, n * n - 1), m);
  const cells = colorCells(R, n, set, L === 0 ? R.int(1, 2) : (L === 1 ? 2 : 3), 'mix');
  const D = dihedral(cells, n);
  if (!allDistinct(D)) return null;
  const ud = L === 0 ? false : R.bool(0.4);
  const corr = ud ? flipV(cells, n) : flipH(cells, n);
  const right = gridOpt(corr, n);
  const near = [];
  for (let t = 0; t < 12; t++) {
    const c2 = corr.slice(), from = R.pick(set.map(function (v) { const r = Math.floor(v / n), c = v % n; return ud ? (n - 1 - r) * n + c : r * n + (n - 1 - c); }));
    const empties = []; c2.forEach(function (v, i) { if (v < 0) empties.push(i); });
    const to = R.pick(empties); c2[to] = c2[from]; c2[from] = -1; near.push(c2);
  }
  const std = [cells, ud ? flipH(cells, n) : flipV(cells, n), D[2], D[1], D[3]];
  const cands = L === 2 ? [near[0], std[1], near[1], std[2], std[0]].concat(near.slice(2)) : R.shuffle(std.slice(0, 3)).concat(std.slice(3));
  const s = n === 3 ? 50 : (n === 4 ? 40 : 32), g = n * s;
  let inner, W, H;
  const empty = []; for (let i = 0; i < n * n; i++) empty.push(-1);
  if (!ud) {
    W = 2 * g + 96; H = g + 28;
    inner = gridSvg(cells, n, 18, 14, s) + '<path d="M' + (g + 48) + ',4V' + (H - 4) + '" stroke="#2F7BFF" stroke-width="6" stroke-dasharray="12 8" stroke-linecap="round"/>' +
      gridSvg(empty, n, g + 78, 14, s, { dash: true, empty: '#FFFBEA', frame: '#F2A900' }) + txt(g + 78 + g / 2, 14 + g / 2, '?', f1(g * 0.5), '#E08E00', 800);
  } else {
    W = g + 60; H = 2 * g + 84;
    inner = gridSvg(cells, n, 30, 14, s) + '<path d="M10,' + (g + 42) + 'q10,-11 20,0' + new Array(Math.floor((g + 40) / 20)).join('t20,0') + '" fill="none" stroke="#2F7BFF" stroke-width="5" stroke-linecap="round"/>' +
      gridSvg(empty, n, 30, g + 70, s, { dash: true, empty: '#FFFBEA', frame: '#F2A900' }) + txt(30 + g / 2, g + 70 + g / 2, '?', f1(g * 0.5), '#E08E00', 800);
  }
  return finish(R, {
    q: ud ? 'Şeklin, altındaki su yüzeyindeki yansıması hangisidir?' : 'Şeklin, kesikli çizgideki aynada görünen görüntüsü hangisidir?',
    stem: svg(W, H, inner), right: right, wrong: pick3(right, cands.map(function (c) { return gridOpt(c, n); })),
    why: ud ? 'Yansımada şekil baş aşağı görünür: üstteki kareler alta, alttakiler üste geçer; sağ ve sol değişmez.' : 'Aynada sağ ile sol yer değiştirir: aynaya yakın kareler görüntüde de aynaya yakın olur; üst ve alt değişmez.',
    sig: [ud ? 'u' : 'l', n, cells.join('')].join('|')
  });
};

const CUBEC = [
  { t: '#A8DBFF', l: '#58AEF7', r: '#2F7BD6' }, { t: '#FFD79A', l: '#FFAE42', r: '#E0841A' }, { t: '#A9ECCB', l: '#3CC98A', r: '#1F9E67' },
  { t: '#D6C4FF', l: '#A07BF0', r: '#7A52CF' }, { t: '#FFC2DA', l: '#FF7FB3', r: '#D9548C' }
];
G.kup = function (R, L) {
  let X, Y, maxH, lo, hi;
  if (L === 0) { const d = R.pick([[2, 2], [3, 1], [1, 3], [3, 2], [2, 3]]); X = d[0]; Y = d[1]; maxH = 2; lo = 3; hi = 8; }
  else if (L === 1) { const d = R.pick([[3, 2], [2, 3], [3, 3]]); X = d[0]; Y = d[1]; maxH = 3; lo = 7; hi = 13; }
  else { const d = R.pick([[3, 3], [3, 3], [4, 3], [3, 4]]); X = d[0]; Y = d[1]; maxH = R.pick([3, 3, 4]); lo = 11; hi = 24; }
  const h = [];
  let total = 0;
  for (let x = 0; x < X; x++) {
    h.push([]);
    for (let y = 0; y < Y; y++) {
      const cap = Math.min(x > 0 ? h[x - 1][y] : maxH, y > 0 ? h[x][y - 1] : maxH);
      const v = (x === 0 && y === 0) ? maxH : R.int(Math.max(0, cap - 2), cap);
      h[x].push(v); total += v;
    }
  }
  if (total < lo || total > hi) return null;
  let hidden = 0;
  const cubes = [];
  for (let x = 0; x < X; x++) for (let y = 0; y < Y; y++) for (let z = 0; z < h[x][y]; z++) {
    cubes.push([x, y, z]);
    const fx = x + 1 < X ? h[x + 1][y] : 0, fy = y + 1 < Y ? h[x][y + 1] : 0;
    if (z + 1 < h[x][y] && fx > z && fy > z) hidden++;
  }
  cubes.sort(function (a, b) { return (a[0] + a[1]) - (b[0] + b[1]) || a[2] - b[2] || a[0] - b[0]; });
  const w = 32, hh = 16, HH = 34, pad = 14, W = (X + Y) * w + 2 * pad, H = (X + Y) * hh + maxH * HH + 2 * pad, ox = pad + Y * w, oy = pad + (maxH - 1) * HH;
  const col = CUBEC[R.int(0, CUBEC.length - 1)];
  let inner = '';
  cubes.forEach(function (c) {
    const px = ox + (c[0] - c[1]) * w, py = oy + (c[0] + c[1]) * hh - c[2] * HH, st = ' stroke="#22305A" stroke-width="2" stroke-linejoin="round"/>';
    inner += '<polygon points="' + [px - w, py + hh, px, py + 2 * hh, px, py + 2 * hh + HH, px - w, py + hh + HH].join(',') + '" fill="' + col.l + '"' + st;
    inner += '<polygon points="' + [px, py + 2 * hh, px + w, py + hh, px + w, py + hh + HH, px, py + 2 * hh + HH].join(',') + '" fill="' + col.r + '"' + st;
    inner += '<polygon points="' + [px, py, px + w, py + hh, px, py + 2 * hh, px - w, py + hh].join(',') + '" fill="' + col.t + '"' + st;
  });
  const layers = [];
  for (let k = 1; k <= maxH; k++) { let cnt = 0; for (let x = 0; x < X; x++) for (let y = 0; y < Y; y++) if (h[x][y] >= k) cnt++; layers.push(cnt); }
  const fill = L === 2 && X === 3 && Y === 3 && maxH === 3 && R.bool(0.45);
  const ans = fill ? 27 - total : total;
  const lay = layers.map(function (c, i) { return (i + 1) + '. katta ' + c; }).join(', ') + ' küp var; toplam ' + total + ' küp.';
  const o = numOpts(R, ans, fill ? R.shuffle([27 - total + hidden, ans + 1, ans - 1, total, ans + 2, ans - 2]) : [total - hidden].concat(R.shuffle([ans + 1, ans - 1, ans + 2, ans - 2])), 1);
  return finish(R, {
    q: fill ? 'Bu yapıyı, her kenarı 3 küp olan büyük ve dolu bir küpe tamamlamak için kaç küp daha gerekir?' : 'Yapıda toplam kaç küp vardır? (Arkada ve altta kalan, görünmeyen küpleri de say.)',
    stem: svg(W, H, inner), right: o.right, wrong: o.wrong,
    why: fill ? lay + ' Büyük küp 3 × 3 × 3 = 27 küptür; 27 − ' + total + ' = ' + ans + '.' : 'Katlar tek tek sayılır: ' + lay,
    sig: [fill ? 'f' : 'c', X, Y, h.map(function (r) { return r.join(''); }).join('.')].join('|')
  });
};

G.ustuste = function (R, L) {
  const mx = R.pick([[1, 2, 3], [0, 2, 5], [0, 1, 4]]), ca = mx[0], cb = mx[1], cm = mx[2];
  const n = L === 0 ? 3 : R.pick([3, 4]), N = n * n, fold = L === 2;
  const ka = n === 3 ? R.int(2, 3) + (L > 0 ? 1 : 0) : R.int(4, 6), kb = n === 3 ? R.int(2, 3) + (L > 0 ? 1 : 0) : R.int(4, 6);
  const A = [], B = [];
  for (let i = 0; i < N; i++) { A.push(0); B.push(0); }
  R.sample(rangeArr(0, N - 1), ka).forEach(function (v) { A[v] = 1; });
  R.sample(rangeArr(0, N - 1), kb).forEach(function (v) { B[v] = 1; });
  const Bf = fold ? flipH(B, n) : B;
  let ov = 0; for (let i = 0; i < N; i++) if (A[i] && Bf[i]) ov++;
  if (L === 0 ? ov !== 0 : (ov < 1 || ov > 2)) return null;
  const comp = function (a, b, mode) {
    const o = [];
    for (let i = 0; i < N; i++) o.push(a[i] && b[i] ? (mode === 'a' ? ca : mode === 'b' ? cb : mode === 'x' ? -1 : cm) : (a[i] ? ca : (b[i] ? cb : -1)));
    return o;
  };
  const corr = comp(A, Bf), right = gridOpt(corr, n);
  const drop = function (src) { const o = src.slice(), on = []; o.forEach(function (v, i) { if (v >= 0) on.push(i); }); o[R.pick(on)] = -1; return o; };
  const move = function (src) { const o = src.slice(), on = [], off = []; o.forEach(function (v, i) { (v >= 0 ? on : off).push(i); }); if (!off.length) return o; const a = R.pick(on); o[R.pick(off)] = o[a]; o[a] = -1; return o; };
  let cands;
  if (L === 0) cands = R.shuffle([corr.map(function (v) { return v === ca ? cb : (v === cb ? ca : v); }), drop(corr), move(corr), comp(A, flipH(B, n), 'b'), move(corr)]);
  else if (L === 1) cands = R.shuffle([comp(A, Bf, 'a'), comp(A, Bf, 'b'), comp(A, Bf, 'x')]).concat([drop(corr), move(corr)]);
  else cands = [comp(A, B)].concat(R.shuffle([comp(A, flipV(B, n)), comp(A, Bf, 'a'), comp(A, Bf, 'b'), comp(flipH(A, n), B)]), [move(corr), drop(corr)]);
  const s = n === 3 ? 42 : 33, g = n * s, y0 = L === 0 ? 16 : (fold ? 84 : 62), H = y0 + g + 18;
  const toC = function (a, c) { return a.map(function (v) { return v ? c : -1; }); };
  let inner = '';
  if (L > 0) {
    inner += '<rect x="96" y="6" width="328" height="40" rx="14" fill="#F2F6FD"/>' + shp('kare', 150, 26, 14, ca) + txt(190, 26, '+', 26, '#5B6C93', 800) + shp('kare', 230, 26, 14, cb) + txt(270, 26, '=', 26, '#5B6C93', 800) + shp('kare', 310, 26, 14, cm) + txt(368, 27, COL[cm].n, 18, '#5B6C93', 800);
  }
  const xa = 22, xb = xa + g + (fold ? 34 : 66), xq = xb + g + 76;
  inner += gridSvg(toC(A, ca), n, xa, y0, s);
  if (fold) {
    inner += '<path d="M' + (xa + g + 17) + ',' + (y0 - 10) + 'v' + (g + 20) + '" stroke="#FF8A1F" stroke-width="5" stroke-dasharray="10 7" stroke-linecap="round"/>';
    inner += '<path d="M' + (xb + g / 2) + ',' + (y0 - 8) + 'q' + f1(-(g + 34) / 2) + ',-34 ' + (-(g + 34)) + ',0" fill="none" stroke="#FF8A1F" stroke-width="5" stroke-linecap="round"/><path d="M' + (xa + g / 2 - 2) + ',' + (y0 - 4) + 'l14,-14l-18,-4Z" fill="#FF8A1F" stroke="#FF8A1F" stroke-width="2" stroke-linejoin="round"/>';
  } else inner += txt(xa + g + 33, y0 + g / 2, '+', 40, '#5B6C93', 800);
  inner += gridSvg(toC(B, cb), n, xb, y0, s) + arrowR(xb + g + 38, y0 + g / 2, 40) + qMark(xq - 4, y0 - 4, g + 8, g + 8);
  const mixNote = ' ' + COL[ca].n.charAt(0).toUpperCase() + COL[ca].n.slice(1) + ' ile ' + COL[cb].n + ' üst üste gelen karelerde ' + COL[cm].n + ' görünür.';
  return finish(R, {
    q: fold ? 'Sağdaki saydam kart, turuncu kesikli çizgiden kitap kapağı gibi sola katlanıp soldaki kartın üzerine kapatılıyor. Hangi görüntü oluşur?' : 'İki saydam kart, kaydırılmadan ve döndürülmeden üst üste konuluyor. Hangi görüntü oluşur?',
    stem: svg(xq + g + 22, H, inner), right: right, wrong: pick3(right, cands.map(function (c) { return gridOpt(c, n); })),
    why: (fold ? 'Katlanınca sağdaki kartın sağı ile solu yer değiştirir; sonra iki karttaki kareler birleşir.' : 'İki karttaki boyalı karelerin hepsi aynı yerlerinde görünür.') + (L > 0 ? mixNote : ''),
    sig: [L, n, mx.join(''), A.join(''), B.join('')].join('|')
  });
};

/* Parça (hücre listesi) yardımcıları */
function pcNorm(cells) {
  let mr = 99, mc = 99;
  cells.forEach(function (p) { mr = Math.min(mr, p[0]); mc = Math.min(mc, p[1]); });
  return cells.map(function (p) { return [p[0] - mr, p[1] - mc]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
}
function pcKey(cells) { return pcNorm(cells).map(function (p) { return p.join('.'); }).join(' '); }
function pcRot(cells) { return cells.map(function (p) { return [p[1], -p[0]]; }); }
function pcCanon(cells) { let best = null, cur = cells; for (let i = 0; i < 4; i++) { const k = pcKey(cur); if (best === null || k < best) best = k; cur = pcRot(cur); } return best; }
function pcConnected(cells) {
  const set = {}; cells.forEach(function (p) { set[p.join('.')] = 1; });
  const seen = {}, st = [cells[0]]; seen[cells[0].join('.')] = 1; let cnt = 1;
  while (st.length) {
    const p = st.pop();
    [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function (d) { const k = (p[0] + d[0]) + '.' + (p[1] + d[1]); if (set[k] && !seen[k]) { seen[k] = 1; cnt++; st.push([p[0] + d[0], p[1] + d[1]]); } });
  }
  return cnt === cells.length;
}
function pcTile(cells, ci) {
  const c = pcNorm(cells); let h = 0, w = 0;
  c.forEach(function (p) { h = Math.max(h, p[0] + 1); w = Math.max(w, p[1] + 1); });
  const s = 24, x0 = 60 - w * s / 2, y0 = 60 - h * s / 2;
  let o = '';
  c.forEach(function (p) { o += '<rect x="' + f1(x0 + p[1] * s) + '" y="' + f1(y0 + p[0] * s) + '" width="' + s + '" height="' + s + '" rx="4" fill="' + COL[ci].f + '" stroke="' + COL[ci].s + '" stroke-width="2.5"/>'; });
  return { svg: tile(o), key: pcKey(cells), w: w, h: h };
}
G.tamamla = function (R, L) {
  const n = L === 0 ? 3 : 4, m = L === 0 ? R.int(3, 4) : R.int(4, 6);
  const Bs = growCells(R, n, m);
  if (!Bs) return null;
  const cs = pickColors(R, 2), B = Bs.map(function (v) { return [Math.floor(v / n), v % n]; });
  const canonB = pcCanon(B);
  let shown = B; const turns = L === 2 ? R.int(1, 3) : 0;
  for (let i = 0; i < turns; i++) shown = pcRot(shown);
  const mirror = B.map(function (p) { return [p[0], -p[1]]; });
  const cands = [];
  if (pcCanon(mirror) !== canonB) cands.push(mirror);
  const moved = [];
  for (let i = 0; i < B.length; i++) {
    const rest = B.filter(function (_, j) { return j !== i; });
    if (!pcConnected(rest)) continue;
    const has = {}; B.forEach(function (p) { has[p.join('.')] = 1; });
    rest.forEach(function (p) {
      [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function (d) {
        const q = [p[0] + d[0], p[1] + d[1]];
        if (!has[q.join('.')]) moved.push(rest.concat([q]));
      });
    });
  }
  const sized = [];
  if (L === 0) {
    for (let i = 0; i < B.length; i++) { const rest = B.filter(function (_, j) { return j !== i; }); if (rest.length >= 2 && pcConnected(rest)) sized.push(rest); }
    B.forEach(function (p) { [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function (d) { const q = [p[0] + d[0], p[1] + d[1]]; if (!B.some(function (b) { return b[0] === q[0] && b[1] === q[1]; })) sized.push(B.concat([q])); }); });
  }
  const pool = cands.concat(R.shuffle(moved), R.shuffle(sized));
  const seenC = {}; seenC[canonB] = 1;
  const wrong = [];
  for (let i = 0; i < pool.length && wrong.length < 3; i++) {
    const cc = pcCanon(pool[i]);
    if (seenC[cc]) continue;
    let disp = pool[i]; const tr = L === 2 ? R.int(0, 3) : 0;
    for (let t = 0; t < tr; t++) disp = pcRot(disp);
    const tl = pcTile(disp, cs[1]);
    if (tl.w > 4 || tl.h > 4) continue;
    seenC[cc] = 1; wrong.push(tl);
  }
  if (wrong.length < 3) return null;
  const cells = []; for (let i = 0; i < n * n; i++) cells.push(Bs.indexOf(i) >= 0 ? -1 : cs[0]);
  const s = n === 3 ? 56 : 46, W = n * s + 28;
  return finish(R, {
    q: L === 2 ? 'Hangi parça, gerekirse döndürülerek boş bölüme tam oturur ve kareyi tamamlar? (Parça ters yüz edilemez.)' : 'Hangi parça, döndürülmeden boş bölüme tam oturur ve kareyi tamamlar?',
    stem: svg(W, W, gridSvg(cells, n, 14, 14, s, { empty: '#FFFBEA' })), right: pcTile(shown, cs[1]), wrong: wrong,
    why: 'Boş karelerin sayısı ' + m + '. Doğru parça hem aynı sayıda kareden oluşur hem de boşluğun şekliyle birebir örtüşür' + (L === 2 ? '; döndürülünce boşluğa oturur.' : '.'),
    sig: [L, n, Bs.slice().sort(function (a, b) { return a - b; }).join('.'), turns].join('|')
  });
};

G.katlama = function (R, L) {
  const two = L === 2, f1d = R.pick(two ? ['L', 'R'] : ['L', 'R', 'U', 'D']), f2d = two ? R.pick(['U', 'D']) : null;
  const cols = f1d === 'L' ? [0, 1] : (f1d === 'R' ? [2, 3] : [0, 1, 2, 3]);
  const rows = f1d === 'U' ? [0, 1] : (f1d === 'D' ? [2, 3] : (f2d === 'U' ? [0, 1] : (f2d === 'D' ? [2, 3] : [0, 1, 2, 3])));
  const cellsV = [];
  rows.forEach(function (r) { cols.forEach(function (c) { cellsV.push([r, c]); }); });
  const nh = L === 0 ? 1 : (L === 1 ? 2 : R.int(1, 2));
  const pts = R.sample(cellsV, nh), kinds = nh === 1 ? [R.pick(['daire', 'kare'])] : R.pick([['daire', 'daire'], ['daire', 'kare'], ['kare', 'daire']]);
  const holes = pts.map(function (p, i) { return { r: p[0], c: p[1], k: kinds[i] }; });
  const mh = function (h) { return { r: h.r, c: 3 - h.c, k: h.k }; }, mv = function (h) { return { r: 3 - h.r, c: h.c, k: h.k }; };
  const th = function (h) { return { r: h.r, c: (h.c + 2) % 4, k: h.k }; }, tv = function (h) { return { r: (h.r + 2) % 4, c: h.c, k: h.k }; };
  const vert = f1d === 'L' || f1d === 'R';
  const uniq = function (list) { const s = {}, o = []; list.forEach(function (h) { const k = h.r + '.' + h.c + '.' + h.k; if (!s[k]) { s[k] = 1; o.push(h); } }); return o; };
  const key = function (list) { return uniq(list).map(function (h) { return h.r + '.' + h.c + '.' + h.k; }).sort().join(' '); };
  let corr, cands;
  if (!two) {
    const m1 = vert ? mh : mv, m2 = vert ? mv : mh, t1 = vert ? th : tv;
    corr = holes.concat(holes.map(m1));
    cands = [holes, holes.concat(holes.map(m2)), holes.concat(holes.map(function (h) { return m1(m2(h)); })), holes.concat(holes.map(t1))];
    if (nh === 2) cands = cands.concat([holes.concat([m1(holes[0])]), holes.concat([m1(holes[1])]), holes.concat([m1(holes[0]), m2(holes[1])])]);
  } else {
    const all4 = function (h) { return [h, mh(h), mv(h), mh(mv(h))]; };
    corr = [].concat.apply([], holes.map(all4));
    cands = [holes.concat(holes.map(mh)), holes.concat(holes.map(mv)), [].concat.apply([], holes.map(function (h) { return [h, th(h), tv(h), th(tv(h))]; })),
      holes.concat(holes.map(function (h) { return mh(mv(h)); })), corr.slice(0, corr.length - 1), [].concat.apply([], holes.map(function (h) { return [h, mh(h), mv(h)]; }))];
  }
  const P = 96, c = P / 4;
  const paper = function (x, y, x0, y0, w, h) { return '<rect x="' + (x + x0) + '" y="' + (y + y0) + '" width="' + w + '" height="' + h + '" rx="5" fill="#FFF3C4" stroke="#C99A00" stroke-width="2.5"/>'; };
  const holeSvg = function (x, y, list) {
    return uniq(list).map(function (h) {
      const cx = x + h.c * c + c / 2, cy = y + h.r * c + c / 2;
      return h.k === 'daire' ? '<circle cx="' + cx + '" cy="' + cy + '" r="7.5" fill="#22305A"/>' : '<rect x="' + (cx - 7) + '" y="' + (cy - 7) + '" width="14" height="14" rx="2" fill="#22305A"/>';
    }).join('');
  };
  const opt = function (list) { return { svg: tile(paper(12, 12, 0, 0, P, P) + holeSvg(12, 12, list)), key: key(list) }; };
  const right = opt(corr);
  const ghost = function (x, y) { return '<rect x="' + x + '" y="' + y + '" width="' + P + '" height="' + P + '" rx="5" fill="none" stroke="#C3CFE6" stroke-width="2" stroke-dasharray="5 5"/>'; };
  const foldLine = function (x, y, d, half) {
    const v = d === 'L' || d === 'R';
    let o = v ? '<path d="M' + (x + P / 2) + ',' + (y - 6) + 'v' + (P + 12) + '" stroke="#F4473F" stroke-width="3.5" stroke-dasharray="7 6" stroke-linecap="round"/>'
      : '<path d="M' + (x - 6 + (half ? half[0] : 0)) + ',' + (y + P / 2) + 'h' + ((half ? half[1] : P) + 12) + '" stroke="#F4473F" stroke-width="3.5" stroke-dasharray="7 6" stroke-linecap="round"/>';
    const cx = x + (half ? half[0] + half[1] / 2 : P / 2), cy = y + P / 2;
    const dd = { L: 3, R: 1, U: 0, D: 2 }[d];
    const ax = d === 'L' ? x + P * 0.7 : (d === 'R' ? x + P * 0.3 : cx), ay = d === 'U' ? y + P * 0.7 : (d === 'D' ? y + P * 0.3 : cy);
    o += '<g opacity=".92">' + dirArrow(ax, ay, 15, dd, '#FF8A1F') + '</g>';
    return o;
  };
  const halfRect = function (d) { return d === 'L' ? [0, 0, P / 2, P] : (d === 'R' ? [P / 2, 0, P / 2, P] : (d === 'U' ? [0, 0, P, P / 2] : [0, P / 2, P, P / 2])); };
  let inner = '', x = 16;
  const y = 14;
  inner += paper(x, y, 0, 0, P, P) + foldLine(x, y, f1d);
  inner += arrowR(x + P + 24, y + P / 2, 30);
  x += P + 48;
  const h1 = halfRect(f1d);
  if (!two) {
    inner += ghost(x, y) + paper(x, y, h1[0], h1[1], h1[2], h1[3]) + holeSvg(x, y, holes);
  } else {
    inner += ghost(x, y) + paper(x, y, h1[0], h1[1], h1[2], h1[3]) + foldLine(x, y, f2d, [h1[0], h1[2]]);
    inner += arrowR(x + P + 24, y + P / 2, 30);
    x += P + 48;
    const qy = f2d === 'U' ? 0 : P / 2;
    inner += ghost(x, y) + paper(x, y, h1[0], qy, P / 2, P / 2) + holeSvg(x, y, holes);
  }
  inner += arrowR(x + P + 24, y + P / 2, 30) + qMark(x + P + 48, y, P, P);
  const dn = { L: 'sağ yarısı sola', R: 'sol yarısı sağa', U: 'alt yarısı yukarı', D: 'üst yarısı aşağı' };
  return finish(R, {
    q: two ? 'Kâğıt önce ortadan, sonra bir kez daha katlanıp delgeçle deliniyor. Kâğıt tamamen açıldığında nasıl görünür?' : 'Kâğıt, kesikli çizgiden ok yönünde katlanıp delgeçle deliniyor. Kâğıt açıldığında nasıl görünür?',
    stem: svg(x + 2 * P + 64, P + 28, inner), right: right, wrong: pick3(right, [cands[0]].concat(R.shuffle(cands.slice(1))).map(opt)),
    why: two ? 'Kâğıt iki kez katlandığı için her delik dört kat kâğıdı deler; açılınca delikler her iki katlama çizgisine göre de simetrik olur.' : 'Kâğıdın ' + dn[f1d] + ' katlandı. Delik iki katı birden deler; açılınca katlama çizgisinin iki yanında, çizgiye eşit uzaklıkta delikler oluşur.',
    sig: [f1d, f2d || '', holes.map(function (h) { return h.r + '' + h.c + h.k[0]; }).join('.')].join('|')
  });
};

/* ---------- gen_d.js ---------- */
/* ===== Dikkat ve algı: farklı olanı bul, aynısını bul, sayma, gölge ===== */
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 3, 6, 2, 5, 8] };
const SIDES = { ucgen: 3, kare: 4, besgen: 5, altigen: 6 };

G.farkli = function (R, L) {
  const v = L === 2 ? R.int(0, 3) : R.int(0, 2);
  let odd, norm = [], why, tag;
  const frame = box(8, 8, 104, 104);
  if (L === 0 && v === 0) {
    const k = R.int(3, 6), ko = k + (k === 3 ? 1 : R.pick([1, -1])), ci = pickColors(R, 1)[0];
    const mk = function (cnt) {
      const pos = R.sample(rangeArr(0, 8), cnt).sort(function (a, b) { return a - b; });
      let o = frame; pos.forEach(function (p) { o += shp('daire', 30 + (p % 3) * 30, 30 + Math.floor(p / 3) * 30, 11, ci); });
      return { svg: tile(o), key: 'd' + pos.join('') };
    };
    odd = mk(ko); for (let i = 0; i < 3; i++) norm.push(mk(k));
    why = 'Üç kutuda ' + k + ' nokta var; farklı olan kutuda ' + ko + ' nokta var.'; tag = 'e0|' + k + '|' + ko + '|' + ci + '|' + odd.key + norm.map(function (x) { return x.key; }).join('');
  } else if (L === 0 && v === 1) {
    const d = R.int(0, 3) * 90, od = d + R.pick([90, 180, 270]), cs = R.sample([0, 1, 3, 4, 5], 4);
    const mk = function (rot, ci) { return { svg: tile(frame + shp('ok', 60, 60, 34, ci, rot)), key: 'a' + (rot % 360) + '.' + ci }; };
    odd = mk(od, cs[0]); for (let i = 1; i < 4; i++) norm.push(mk(d, cs[i]));
    why = 'Üç ok aynı yönü gösteriyor; farklı olan ok başka yöne bakıyor.'; tag = 'e1|' + d + '|' + (od % 360) + '|' + cs.join('');
  } else if (L === 0) {
    const ks = R.sample(['daire', 'kare', 'ucgen', 'yildiz', 'besgen', 'altigen', 'kalp'], 4), cc = pickColors(R, 2), j = R.int(1, 3);
    const mk = function (ko, ki) { return { svg: tile(frame + shp(ko, 60, 60, 40, cc[0]) + shp(ki, 60, ko === 'ucgen' ? 66 : 60, 15, cc[1])), key: ko + '>' + ki }; };
    odd = mk(ks[0], ks[j]); for (let i = 1; i < 4; i++) norm.push(mk(ks[i], ks[i]));
    why = 'Üç kutuda içteki küçük şekil dıştaki şekille aynı; farklı olanda içteki şekil başka.'; tag = 'e2|' + ks.join(',') + '|' + j + '|' + cc.join('');
  } else if (v === 0) {
    const n = L === 1 ? 3 : 4, m = L === 1 ? R.int(4, 5) : R.int(6, 7), set = growCells(R, n, m);
    if (!set) return null;
    const cells = colorCells(R, n, set, L === 1 ? 1 : 2, 'mix'), D = dihedral(cells, n);
    if (!allDistinct(D)) return null;
    const rots = R.sample([0, 1, 2, 3], 3);
    odd = gridOpt(D[4 + R.int(0, 3)], n); norm = rots.map(function (i) { return gridOpt(D[i], n); });
    why = 'Üç şekil birbirinin döndürülmüş hâlidir; farklı olan ise ters yüz edilmiş (ayna görüntüsü) hâlidir.'; tag = 'r|' + n + '|' + cells.join('');
  } else if (L === 1 && v === 1) {
    const cs = pickColors(R, 3), P = [[60, 30], [88, 80], [32, 80]];
    const mk = function (order, off) {
      let o = frame + '<circle cx="60" cy="62" r="34" fill="none" stroke="#D3DDEE" stroke-width="3" stroke-dasharray="4 5"/>';
      for (let i = 0; i < 3; i++) o += shp('daire', P[(i + off) % 3][0], P[(i + off) % 3][1], 17, order[i]);
      const at = []; for (let i = 0; i < 3; i++) at[(i + off) % 3] = order[i];
      return { svg: tile(o), key: 'c' + at.join('') };
    };
    odd = mk([cs[0], cs[2], cs[1]], R.int(0, 2)); for (let i = 0; i < 3; i++) norm.push(mk(cs, i));
    why = 'Üç kutuda renkler saat yönünde aynı sırayla diziliyor; farklı olanda sıra ters.'; tag = 'c3|' + cs.join('') + '|' + odd.key;
  } else if ((L === 1 && v === 2) || (L === 2 && v === 3)) {
    const ks = R.shuffle(['ucgen', 'kare', 'besgen', 'altigen']), ci = pickColors(R, 2), delta = L === 1 ? 0 : R.pick([1, -1]);
    const oddOff = L === 1 ? R.pick([1, -1]) : R.pick([0, 2 * delta]);
    const mk = function (k, cnt) {
      let o = frame + shp(k, 60, 46, 30, ci[0]);
      for (let i = 0; i < cnt; i++) o += '<circle cx="' + f1(60 + (i - (cnt - 1) / 2) * 13) + '" cy="97" r="5" fill="' + COL[ci[1]].f + '" stroke="' + COL[ci[1]].s + '" stroke-width="1.5"/>';
      return { svg: tile(o), key: k + cnt };
    };
    odd = mk(ks[0], SIDES[ks[0]] + oddOff); for (let i = 1; i < 4; i++) norm.push(mk(ks[i], SIDES[ks[i]] + delta));
    why = delta === 0 ? 'Üç kutuda nokta sayısı şeklin köşe sayısına eşit; farklı olanda eşit değil.' : 'Üç kutuda nokta sayısı şeklin köşe sayısından 1 ' + (delta > 0 ? 'fazla' : 'eksik') + '; farklı olanda bu kural bozuluyor.';
    tag = 'sd|' + ks.join(',') + '|' + delta + '|' + oddOff + '|' + ci.join('');
  } else if (v === 1) {
    const cs = pickColors(R, 4), P = [[60, 26], [94, 60], [60, 94], [26, 60]];
    const mk = function (order, off) {
      let o = frame + '<circle cx="60" cy="60" r="34" fill="none" stroke="#D3DDEE" stroke-width="3" stroke-dasharray="4 5"/>';
      const at = [];
      for (let i = 0; i < 4; i++) { o += shp('daire', P[(i + off) % 4][0], P[(i + off) % 4][1], 15, order[i]); at[(i + off) % 4] = order[i]; }
      return { svg: tile(o), key: 'c' + at.join('') };
    };
    const offs = R.sample([0, 1, 2, 3], 3), sw = R.pick([[0, 1, 3, 2], [0, 2, 1, 3], [1, 0, 2, 3]]);
    odd = mk(sw.map(function (i) { return cs[i]; }), R.int(0, 3)); norm = offs.map(function (o) { return mk(cs, o); });
    why = 'Üç kutuda renkler çember üzerinde aynı sırayla ilerliyor (yalnızca döndürülmüş); farklı olanda iki rengin yeri değişmiş.'; tag = 'c4|' + cs.join('') + '|' + odd.key + '|' + offs.join('');
  } else {
    const S = R.int(6, 10), S2 = S + R.pick([1, -1]), ci = pickColors(R, 1)[0];
    const pairs = function (sum) { const o = []; for (let x = 1; x <= 6; x++) { const y = sum - x; if (y >= 1 && y <= 6) o.push([x, y]); } return o; };
    const ps = pairs(S), po = pairs(S2);
    if (ps.length < 3 || !po.length) return null;
    const mk = function (p) {
      let o = '<rect x="6" y="30" width="108" height="60" rx="10" fill="#fff" stroke="#22305A" stroke-width="3"/><path d="M60,34v52" stroke="#22305A" stroke-width="2.5"/>';
      [0, 1].forEach(function (h) { PIPS[p[h]].forEach(function (q) { o += '<circle cx="' + (19 + h * 54 + (q % 3) * 14) + '" cy="' + (46 + Math.floor(q / 3) * 14) + '" r="5" fill="' + COL[ci].f + '" stroke="' + COL[ci].s + '" stroke-width="1.2"/>'; }); });
      return { svg: tile(o), key: 'p' + p.join('') };
    };
    const chosen = R.sample(ps, 3);
    odd = mk(R.pick(po)); norm = chosen.map(mk);
    why = 'Üç taşta iki yandaki noktaların toplamı ' + S + '; farklı olan taşta toplam ' + S2 + '.'; tag = 'dm|' + S + '|' + odd.key + '|' + norm.map(function (x) { return x.key; }).join('');
  }
  return finish(R, { q: 'Hangisi diğer üçünden farklıdır?', right: odd, wrong: norm, why: why, sig: tag });
};

G.ayni = function (R, L) {
  const n = L === 0 ? 3 : (L === 1 ? 4 : 5), k = L === 2 ? 4 : 3, cs = pickColors(R, k), cells = [];
  for (let i = 0; i < n * n; i++) cells.push(i < k ? cs[i] : cs[R.int(0, k - 1)]);
  const base = R.shuffle(cells), right = gridOpt(base, n);
  const recolor = function (src) { const o = src.slice(), i = R.int(0, n * n - 1); let c = R.pick(cs); if (c === o[i]) c = cs[(cs.indexOf(c) + 1) % k]; o[i] = c; return o; };
  const swapAdj = function (src) {
    const o = src.slice();
    for (let t = 0; t < 30; t++) {
      const i = R.int(0, n * n - 1), j = R.bool() ? i + 1 : i + n;
      if (j >= n * n || (j === i + 1 && j % n === 0) || o[i] === o[j]) continue;
      const tmp = o[i]; o[i] = o[j]; o[j] = tmp; return o;
    }
    return recolor(src);
  };
  let cands = [];
  if (L === 0) cands = [recolor(recolor(base)), swapAdj(recolor(base)), flipH(base, n), recolor(recolor(recolor(base))), flipV(base, n)];
  else if (L === 1) cands = [recolor(base), swapAdj(base), recolor(base), flipH(base, n), swapAdj(base), recolor(base)];
  else cands = [recolor(base), swapAdj(base), recolor(base), swapAdj(base), recolor(base), recolor(base)];
  const s = n === 3 ? 52 : (n === 4 ? 42 : 35), W = n * s + 28;
  return finish(R, {
    q: 'Üstteki desenin tıpatıp aynısı hangisidir?', stem: svg(W, W, gridSvg(base, n, 14, 14, s)), right: right,
    wrong: pick3(right, (L === 0 ? R.shuffle(cands) : cands).map(function (c) { return gridOpt(c, n); })),
    why: 'Desen kare kare karşılaştırılır; diğer seçeneklerde en az bir karenin rengi ya da yeri farklıdır.', sig: [n, base.join('')].join('|')
  });
};

const PLG = { daire: 'dairelerin', kare: 'karelerin', ucgen: 'üçgenlerin', yildiz: 'yıldızların', kalp: 'kalplerin', besgen: 'beşgenlerin' };
G.say = function (R, L) {
  const nk = L === 0 ? 2 : (L === 1 ? 3 : R.int(3, 4)), nc = L === 0 ? 2 : 3;
  const ks = R.sample(['daire', 'kare', 'ucgen', 'yildiz', 'kalp', 'besgen'], nk), cs = pickColors(R, nc);
  const N = L === 0 ? R.int(9, 12) : (L === 1 ? R.int(15, 19) : R.int(22, 27));
  const combos = [];
  ks.forEach(function (k) { cs.forEach(function (c) { combos.push({ k: k, c: c }); }); });
  const T1 = combos[0], t1 = L === 0 ? R.int(2, 5) : (L === 1 ? R.int(3, 6) : R.int(3, 7));
  const mode = L === 2 ? R.int(0, 2) : 0;
  let T2 = null, t2 = 0;
  if (mode > 0) { T2 = R.pick(combos.filter(function (x) { return x.k !== T1.k && x.c !== T1.c; })); t2 = mode === 2 ? R.int(1, t1 - 1) : R.int(2, 6); }
  const items = [];
  for (let i = 0; i < t1; i++) items.push(T1);
  for (let i = 0; i < t2; i++) items.push(T2);
  const others = combos.filter(function (x) { return x !== T1 && x !== T2; });
  const sameK = others.filter(function (x) { return x.k === T1.k; }), sameC = others.filter(function (x) { return x.c === T1.c; });
  items.push(R.pick(sameK)); items.push(R.pick(sameC));
  if (items.length > N) return null;
  while (items.length < N) items.push(R.pick(others));
  const cols = L === 0 ? 5 : (L === 1 ? 6 : 7), rows = L === 0 ? 3 : 4, W = 640, sh = L === 0 ? 84 : 72, sw = W / cols, H = rows * sh + 16;
  const slots = R.sample(rangeArr(0, cols * rows - 1), N), order = R.shuffle(items);
  let inner = '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="22" fill="#F7FAFF" stroke="#D3DDEE" stroke-width="2.5"/>';
  let sigp = '';
  order.forEach(function (it, i) {
    const sl = slots[i], r = (L === 0 ? 25 : (L === 1 ? 21 : 19)) + (L === 2 ? R.int(-3, 2) : 0);
    const jx = R.int(-10, 10) * (sw / 2 - r - 6) / 10, jy = R.int(-10, 10) * (sh / 2 - r - 5) / 10;
    const rot = L === 2 && it.k !== 'daire' ? R.pick([0, 0, 10, -10, 14]) : 0;
    inner += shp(it.k, (sl % cols + 0.5) * sw + jx, 8 + (Math.floor(sl / cols) + 0.5) * sh + jy, r, it.c, rot);
    sigp += sl + it.k[0] + it.c;
  });
  const cnt = function (f) { return items.filter(f).length; };
  const n1 = COL[T1.c].n + ' ' + SHN[T1.k];
  let q, ans, why;
  if (mode === 0) { q = 'Resimde kaç tane ' + n1 + ' vardır?'; ans = t1; why = 'Yalnızca hem rengi hem şekli uyanlar sayılır: ' + t1 + ' tane ' + n1 + ' var.'; }
  else {
    const n2 = COL[T2.c].n + ' ' + SHN[T2.k];
    if (mode === 1) { q = 'Resimde ' + n1 + ' ile ' + n2 + ' toplam kaç tanedir?'; ans = t1 + t2; why = t1 + ' tane ' + n1 + ' ve ' + t2 + ' tane ' + n2 + ' var; toplam ' + ans + '.'; }
    else { q = 'Resimdeki ' + COL[T1.c].n + ' ' + PLG[T1.k] + ' sayısı, ' + COL[T2.c].n + ' ' + PLG[T2.k] + ' sayısından kaç fazladır?'; ans = t1 - t2; why = t1 + ' tane ' + n1 + ' ve ' + t2 + ' tane ' + n2 + ' var; fark ' + t1 + ' − ' + t2 + ' = ' + ans + '.'; }
  }
  const o = numOpts(R, ans, R.shuffle([cnt(function (x) { return x.k === T1.k; }), cnt(function (x) { return x.c === T1.c; }), ans + 1, ans - 1, t1, t1 + 1]).filter(function (x) { return x > 0; }), 1);
  return finish(R, { q: q, stem: svg(W, H, inner), right: o.right, wrong: o.wrong, why: why, sig: [mode, t1, t2, sigp].join('|') });
};

G.golge = function (R, L) {
  const m = L === 0 ? 3 : (L === 1 ? 4 : R.int(5, 6)), set = growCells(R, 3, m);
  if (!set) return null;
  const kp = L === 0 ? ['daire', 'kare', 'ucgen', 'yildiz'] : (L === 1 ? ['daire', 'kare', 'ucgen', 'yildiz', 'altigen', 'kalp'] : ['daire', 'kare', 'ucgen', 'yildiz', 'altigen', 'kalp', 'besgen', 'elmas']);
  const rots = L === 0 ? [0] : (L === 1 ? [0, 180] : [0, 90, 180, 270]), cs = pickColors(R, 4);
  const parts = set.map(function (sl) { const k = R.pick(kp); return { s: sl, k: k, rot: k === 'ucgen' ? R.pick(rots) : (k === 'kalp' && L > 0 ? R.pick([0, 180]) : 0), c: R.pick(cs) }; });
  const kindsUsed = {}; parts.forEach(function (p) { kindsUsed[p.k] = 1; });
  if (Object.keys(kindsUsed).length < 2) return null;
  const key = function (ps) { return ps.map(function (p) { return p.s + p.k + p.rot; }).sort().join(' '); };
  const draw = function (ps, colored, x0, y0, S) { let o = ''; ps.forEach(function (p) { o += shp(p.k, x0 + (p.s % 3 + 0.5) * S, y0 + (Math.floor(p.s / 3) + 0.5) * S, S * 0.53, colored ? p.c : SIL, p.rot); }); return o; };
  const opt = function (ps) { return { svg: tile(draw(ps, false, 12, 12, 32)), key: key(ps) }; };
  const clone = function () { return parts.map(function (p) { return { s: p.s, k: p.k, rot: p.rot, c: p.c }; }); };
  const near = { daire: 'altigen', altigen: L === 2 ? 'besgen' : 'daire', besgen: 'altigen', kare: L === 2 ? 'elmas' : 'daire', elmas: 'kare', yildiz: L === 2 ? 'besgen' : 'kare', ucgen: 'kare', kalp: 'daire' };
  const cands = [];
  for (let t = 0; t < 4; t++) { const c = clone(), p = R.pick(c); if ((p.k === 'ucgen' || p.k === 'kalp') && L > 0 && R.bool(0.6)) p.rot = (p.rot + 180) % 360; else { p.k = L === 0 ? R.pick(kp.filter(function (k) { return k !== p.k; })) : near[p.k]; p.rot = 0; } cands.push(c); }
  for (let t = 0; t < 3; t++) {
    const c = clone(), i = R.int(0, c.length - 1), rest = c.filter(function (_, j) { return j !== i; }).map(function (p) { return p.s; });
    const free = rangeArr(0, 8).filter(function (sl) { return set.indexOf(sl) < 0 && isConnected(rest.concat([sl]), 3); });
    if (free.length) { c[i].s = R.pick(free); cands.push(c); }
  }
  const mir = clone(); mir.forEach(function (p) { p.s = Math.floor(p.s / 3) * 3 + (2 - p.s % 3); if (p.k === 'ucgen' && (p.rot === 90 || p.rot === 270)) p.rot = 360 - p.rot; }); cands.push(mir);
  const sw = clone(); if (sw.length > 1) { const a = sw[0], b = sw[1], tk = a.k, tr = a.rot; a.k = b.k; a.rot = b.rot; b.k = tk; b.rot = tr; cands.push(sw); }
  const right = opt(parts), S = 60, W = 3 * S + 40;
  const inner = '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (W - 8) + '" rx="22" fill="#F7FAFF" stroke="#D3DDEE" stroke-width="2.5"/>' + draw(parts, true, 20, 20, S);
  return finish(R, {
    q: 'Renkli şeklin gölgesi hangisidir?', stem: svg(W, W, inner), right: right, wrong: pick3(right, R.shuffle(cands).map(opt)),
    why: 'Gölgede renkler görünmez; her parçanın biçimi, yönü ve yeri aynı kalır. Diğer seçeneklerde bir parçanın biçimi, yönü ya da yeri değişmiştir.',
    sig: [L, parts.map(function (p) { return p.s + p.k + p.rot; }).join('.')].join('|')
  });
};

/* ---------- gen_e.js ---------- */
/* ===== Mantık ve ilişki: analoji, şekil sudoku, sıralama, şifre, yön takibi ===== */
G.analoji = function (R, L) {
  const nT = L === 0 ? 1 : (L === 1 ? 2 : R.int(2, 3));
  const T = R.sample(['renk', 'boyut', 'don', 'sayi', 'nokta'], nT), has = function (t) { return T.indexOf(t) >= 0; };
  const pool = has('don') ? ['ok', 'ucgen', 'kalp'] : KINDS, ks = R.sample(pool, 2), cs = pickColors(R, 3);
  const A = { k: ks[0], c: cs[0], sz: 1, rot: 0, n: 1, dot: false }, C = { k: ks[1], c: cs[0], sz: 1, rot: 0, n: 1, dot: false };
  const P = {};
  P.renk = cs[2];
  P.boyut = R.bool() ? [1, 0] : [0, 1];
  P.don = R.pick([90, 180, 270]);
  P.sayi = R.pick([[1, 2], [1, 3], [2, 3], [2, 4], [2, 1], [3, 1], [1, 4]]);
  P.nokta = R.bool(0.7) ? [false, true] : [true, false];
  if (has('boyut')) { A.sz = C.sz = P.boyut[0]; } else if (L === 2 && R.bool(0.4)) { C.sz = 0; }
  if (has('sayi')) { A.n = C.n = P.sayi[0]; } else if (L === 2 && R.bool(0.4)) { C.n = 2; }
  if (has('nokta')) { A.dot = C.dot = P.nokta[0]; }
  if (!has('renk') && L > 0) C.c = cs[1];
  if (has('don')) { const r0 = R.pick([0, 90, 180, 270]); A.rot = C.rot = r0; }
  const ap = function (it, list) {
    const o = normItem(it);
    list.forEach(function (t) {
      if (t === 'renk') o.c = P.renk; else if (t === 'boyut') o.sz = P.boyut[1]; else if (t === 'don') o.rot = (o.rot + P.don) % 360;
      else if (t === 'sayi') o.n = P.sayi[1]; else o.dot = P.nokta[1];
    });
    return o;
  };
  const B = ap(A, T), ans = ap(C, T);
  if ((ans.n > 2 || B.n > 2) && (ans.sz === 0 || B.sz === 0 || A.sz === 0)) return null;
  const partial = [];
  if (nT >= 2) T.forEach(function (t) { partial.push(ap(C, [t])); partial.push(ap(C, T.filter(function (x) { return x !== t; }))); });
  const cands = R.shuffle(partial).concat([normItem(C), B], itemVariants(R, ans, [A, B, C, ans]));
  const S = 112, y = 12, xs = [14, 176, 352, 514];
  let inner = '<rect x="4" y="2" width="296" height="' + (S + 20) + '" rx="20" fill="#F2F6FD"/><rect x="342" y="2" width="294" height="' + (S + 20) + '" rx="20" fill="#FFF6D6"/>';
  [A, B, C].forEach(function (it, i) { inner += box(xs[i], y, S, S) + drawItem(it, xs[i] + S / 2, y + S / 2, S * 0.33); });
  inner += qMark(xs[3], y, S, S) + arrowR(151, y + S / 2, 36, '#5B6C93') + arrowR(489, y + S / 2, 36, '#5B6C93');
  inner += '<circle cx="321" cy="' + (y + S / 2 - 12) + '" r="5" fill="#7C8DB5"/><circle cx="321" cy="' + (y + S / 2 + 12) + '" r="5" fill="#7C8DB5"/>';
  const d = [];
  T.forEach(function (t) {
    if (t === 'renk') d.push('rengi ' + COL[P.renk].n + ' oluyor');
    else if (t === 'boyut') d.push(P.boyut[1] === 0 ? 'küçülüyor' : 'büyüyor');
    else if (t === 'don') d.push(P.don === 90 ? 'saat yönünde çeyrek tur dönüyor' : (P.don === 180 ? 'yarım tur dönüyor' : 'saat yönünün tersine çeyrek tur dönüyor'));
    else if (t === 'sayi') d.push('sayısı ' + P.sayi[0] + ' iken ' + P.sayi[1] + ' oluyor');
    else d.push(P.nokta[1] ? 'içine beyaz nokta ekleniyor' : 'içindeki beyaz nokta kalkıyor');
  });
  const right = itemOpt(ans);
  return finish(R, {
    q: 'Soldaki çiftte birinci şekil bir kurala göre ikinci şekle dönüşüyor. Aynı kural sağdaki şekle uygulanırsa hangisi oluşur?', stem: svg(640, S + 24, inner),
    right: right, wrong: pick3(right, cands.map(itemOpt)), why: 'Soldaki çiftte şekil: ' + d.join(', ') + '. Aynı değişim sağdaki şekle uygulanır; diğer özellikleri değişmez.',
    sig: [T.join('+'), itemKey(A), itemKey(B), itemKey(C)].join('|')
  });
};

G.sudoku = function (R, L) {
  const n = L === 0 ? 3 : 4, boxes = L === 2, names = R.sample(['elma', 'armut', 'kiraz', 'cilek', 'balik', 'civciv', 'cicek', 'mantar', 'gunes', 'ay', 'balon', 'yildiz', 'kalp', 'ugur', 'ev', 'agac'], n + 1);
  const sym = R.shuffle(rangeArr(0, n - 1));
  let sol = [];
  if (!boxes) {
    const rp = R.shuffle(rangeArr(0, n - 1)), cp = R.shuffle(rangeArr(0, n - 1));
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) sol.push(sym[(rp[r] + cp[c]) % n]);
  } else {
    const base = [0, 1, 2, 3, 2, 3, 0, 1, 1, 0, 3, 2, 3, 2, 1, 0];
    const bands = R.shuffle([0, 1]), stacks = R.shuffle([0, 1]), rp = [], cp = [];
    bands.forEach(function (b) { R.shuffle([0, 1]).forEach(function (i) { rp.push(b * 2 + i); }); });
    stacks.forEach(function (b) { R.shuffle([0, 1]).forEach(function (i) { cp.push(b * 2 + i); }); });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) sol.push(sym[base[rp[r] * 4 + cp[c]]]);
  }
  const N = n * n;
  const candOf = function (g, i) {
    const r = Math.floor(i / n), c = i % n, used = {};
    for (let k = 0; k < n; k++) { if (g[r * n + k] >= 0) used[g[r * n + k]] = 1; if (g[k * n + c] >= 0) used[g[k * n + c]] = 1; }
    if (boxes) { const br = r - r % 2, bc = c - c % 2; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const v = g[(br + a) * n + bc + b]; if (v >= 0) used[v] = 1; } }
    const o = []; for (let s = 0; s < n; s++) if (!used[s]) o.push(s); return o;
  };
  const valuesAt = function (g, ask) {
    const found = {}; let count = 0;
    const rec = function () {
      if (count > 400) return;
      let i = -1; for (let k = 0; k < N; k++) if (g[k] < 0) { i = k; break; }
      if (i < 0) { found[g[ask]] = 1; count++; return; }
      candOf(g, i).forEach(function (s) { g[i] = s; rec(); g[i] = -1; });
    };
    rec(); return count > 400 ? 99 : Object.keys(found).length;
  };
  let grid = null, ask = -1;
  const nb = L === 0 ? 3 : (L === 1 ? R.int(7, 8) : R.int(9, 10));
  for (let t = 0; t < 80 && !grid; t++) {
    const blanks = R.sample(rangeArr(0, N - 1), nb), g = sol.slice();
    blanks.forEach(function (i) { g[i] = -1; });
    const a = blanks[0], cd = candOf(g, a).length, r = Math.floor(a / n), c = a % n;
    let rowG = 0, colG = 0;
    for (let k = 0; k < n; k++) { if (g[r * n + k] >= 0) rowG++; if (g[k * n + c] >= 0) colG++; }
    if (L === 0 && cd === 1) { grid = g; ask = a; }
    else if (L === 1 && cd === 1 && rowG < n - 1 && colG < n - 1) { grid = g; ask = a; }
    else if (L === 2 && cd >= 2 && valuesAt(g.slice(), a) === 1) { grid = g; ask = a; }
  }
  if (!grid) return null;
  const s = n === 3 ? 78 : 62, W = n * s + 28;
  let inner = '<rect x="8" y="8" width="' + (n * s + 12) + '" height="' + (n * s + 12) + '" rx="16" fill="#fff" stroke="#8FA3C7" stroke-width="3"/>';
  for (let i = 0; i < N; i++) {
    const x = 14 + (i % n) * s, y = 14 + Math.floor(i / n) * s;
    if (i === ask) inner += qMark(x + 3, y + 3, s - 6, s - 6);
    else inner += '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (s - 4) + '" height="' + (s - 4) + '" rx="10" fill="' + (grid[i] >= 0 ? '#F2F6FD' : '#FAFCFF') + '" stroke="#D3DDEE" stroke-width="1.5"/>' + (grid[i] >= 0 ? ico(names[grid[i]], x + s / 2, y + s / 2, s * 0.72) : '');
  }
  if (boxes) inner += '<path d="M' + (14 + 2 * s) + ',12v' + (n * s + 4) + 'M12,' + (14 + 2 * s) + 'h' + (n * s + 4) + '" stroke="#22305A" stroke-width="4" stroke-linecap="round"/>';
  const io = function (j) { return { svg: tile(ico(names[j], 60, 60, 88)), key: names[j], alt: ICN[names[j]] }; };
  const right = io(sol[ask]), others = rangeArr(0, n).filter(function (j) { return j !== sol[ask]; });
  return finish(R, {
    q: boxes ? 'Her satırda, her sütunda ve kalın çizgili her kutuda her resim yalnızca bir kez bulunmalıdır. Soru işaretinin yerine hangisi gelir?' : 'Her satırda ve her sütunda her resim yalnızca bir kez bulunmalıdır. Soru işaretinin yerine hangisi gelir?',
    stem: svg(W, W, inner), right: right, wrong: others.slice(0, 3).map(io),
    why: (L === 2 ? 'Önce başka bir boş kutu doldurulur; sonra soru işaretinin satırında, sütununda ve kutusunda bulunan resimler elenir. ' : 'Soru işaretinin satırında ve sütununda bulunan resimler elenir. ') + 'Geriye yalnızca ' + ICN[names[sol[ask]]] + ' kalır.',
    sig: [L, names.slice(0, n).join(','), grid.join(''), ask].join('|')
  });
};

const KIDS = [['Elif', "Elif'ten"], ['Can', "Can'dan"], ['Mert', "Mert'ten"], ['Ada', "Ada'dan"], ['Deniz', "Deniz'den"], ['Ece', "Ece'den"], ['Kaan', "Kaan'dan"], ['Zeynep', "Zeynep'ten"], ['Efe', "Efe'den"], ['Nil', "Nil'den"],
  ['Arda', "Arda'dan"], ['Duru', "Duru'dan"], ['Emir', "Emir'den"], ['Azra', "Azra'dan"], ['Poyraz', "Poyraz'dan"], ['Defne', "Defne'den"], ['Yiğit', "Yiğit'ten"], ['Asya', "Asya'dan"], ['Ömer', "Ömer'den"], ['İpek', "İpek'ten"]];
const TRAITS = [
  { hi: 'daha uzundur', lo: 'daha kısadır', top: 'En uzun olan kimdir?', bot: 'En kısa olan kimdir?', mid: 'Boy sırasında tam ortada kim vardır?', sec: 'En uzun ikinci kişi kimdir?', nm: 'uzun', ord: 'uzundan kısaya' },
  { hi: 'yaşça daha büyüktür', lo: 'yaşça daha küçüktür', top: 'Yaşça en büyük olan kimdir?', bot: 'Yaşça en küçük olan kimdir?', mid: 'Yaş sırasında tam ortada kim vardır?', sec: 'Yaşça en büyük ikinci kişi kimdir?', nm: 'büyük', ord: 'büyükten küçüğe' },
  { hi: 'daha hızlı koşar', lo: 'daha yavaş koşar', top: 'En hızlı koşan kimdir?', bot: 'En yavaş koşan kimdir?', mid: 'Hız sırasında tam ortada kim vardır?', sec: 'En hızlı ikinci kişi kimdir?', nm: 'hızlı', ord: 'hızlıdan yavaşa' },
  { hi: 'daha çok kitap okumuştur', lo: 'daha az kitap okumuştur', top: 'En çok kitap okuyan kimdir?', bot: 'En az kitap okuyan kimdir?', mid: 'Okunan kitap sayısına göre sıralamada tam ortada kim vardır?', sec: 'En çok kitap okuyan ikinci kişi kimdir?', nm: 'kitap', ord: 'çok okuyandan az okuyana' }
];
function avatar(x, y, ci, name) {
  const c = COL[ci];
  return '<path d="M' + (x - 30) + ',' + (y + 46) + 'c0,-22 12,-30 30,-30s30,8 30,30Z" fill="' + c.f + '" stroke="' + c.s + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<circle cx="' + x + '" cy="' + (y - 4) + '" r="24" fill="#FFE2C4" stroke="#B8946A" stroke-width="3"/>' +
    '<path d="M' + (x - 24) + ',' + (y - 8) + 'c0,-26 48,-26 48,0c-10,-10 -38,-10 -48,0Z" fill="' + c.s + '"/>' +
    '<circle cx="' + (x - 8) + '" cy="' + (y - 2) + '" r="2.8" fill="#22305A"/><circle cx="' + (x + 8) + '" cy="' + (y - 2) + '" r="2.8" fill="#22305A"/>' +
    '<path d="M' + (x - 7) + ',' + (y + 8) + 'q7,6 14,0" fill="none" stroke="#22305A" stroke-width="2.4" stroke-linecap="round"/>' +
    txt(x, y + 62, name, 19, NAVY, 800);
}
G.sirala = function (R, L) {
  const np = L === 2 ? 5 : 4, ppl = R.sample(KIDS, np), tr = R.pick(TRAITS);
  let st = [];
  for (let i = 0; i < np - 1; i++) {
    const inv = L > 0 && R.bool(0.5);
    st.push(inv ? ppl[i + 1][0] + ', ' + ppl[i][1] + ' ' + tr.lo + '.' : ppl[i][0] + ', ' + ppl[i + 1][1] + ' ' + tr.hi + '.');
  }
  if (L > 0) { const sh = R.shuffle(st); if (sh.join() === st.join()) sh.reverse(); st = sh; }
  let qq, ai;
  if (L < 2) { if (R.bool()) { qq = tr.top; ai = 0; } else { qq = tr.bot; ai = np - 1; } }
  else { const v = R.int(0, 2); if (v === 0) { qq = tr.mid; ai = 2; } else if (v === 1) { qq = tr.sec; ai = 1; } else { qq = tr.bot; ai = 4; } }
  const cs = R.sample([0, 1, 3, 4, 5, 6], np), order = R.shuffle(rangeArr(0, np - 1));
  const sp = np === 4 ? 112 : 96, W = np * sp + 24;
  let inner = '<rect x="4" y="4" width="' + (W - 8) + '" height="128" rx="22" fill="#F7FAFF" stroke="#D3DDEE" stroke-width="2.5"/>';
  order.forEach(function (pi, i) { inner += avatar(12 + sp * (i + 0.5), 44, cs[pi], ppl[pi][0]); });
  const no = function (i) { return { t: ppl[i][0], key: ppl[i][0] }; };
  const wrongIdx = R.shuffle(rangeArr(0, np - 1).filter(function (i) { return i !== ai; })).slice(0, 3);
  return finish(R, {
    q: st.join('\n') + '\n' + qq, stem: svg(W, 136, inner), right: no(ai), wrong: wrongIdx.map(no),
    why: 'Bilgiler birleştirilince ' + tr.ord + ' doğru sıralama: ' + ppl.map(function (p) { return p[0]; }).join(' › ') + '.',
    sig: [L, ppl.map(function (p) { return p[0]; }).join(','), tr.nm, ai, st.length ? st[0].length : 0].join('|')
  });
};

const WORDS = ['KALEM', 'MASA', 'ELMA', 'KALE', 'LALE', 'SELAM', 'MASAL', 'ELMAS', 'MAKAS', 'SAAT', 'KASE', 'ETEK', 'SEPET', 'PASTA', 'KART', 'TARAK', 'RAKAM', 'ARABA', 'BAL', 'KAR', 'NAR', 'ORMAN', 'ROMAN', 'ARMUT',
  'LİMAN', 'LİMON', 'NİNE', 'ALAN', 'PLAN', 'KALP', 'PARA', 'KAPI', 'KİTAP', 'TOP', 'OKUL', 'KOL', 'BULUT', 'TUZ', 'KUZU', 'ASLAN', 'SALI', 'PAZAR', 'RESİM', 'SİMİT', 'TREN', 'KENT', 'KEMER', 'MERAK', 'ELEK', 'TERS', 'SERT', 'METRE',
  'DERE', 'DEDE', 'ERİK', 'KİRAZ', 'ZİL', 'FİL', 'İNEK', 'AYI', 'YAY', 'YAZ', 'KAZ', 'KAYA', 'SAKAL', 'KASA', 'TAKSİ', 'SAKSI', 'BALIK', 'BABA', 'ANNE', 'KANAT', 'NOT', 'OTEL', 'LOKMA', 'KOLA', 'KEDİ', 'ÇANTA', 'ÇORAP', 'ÇATAL',
  'ŞEKER', 'KÖPEK', 'SÜT', 'ÜZÜM', 'MUZ', 'KUŞ', 'BALON', 'OYUN', 'YOL', 'ODA', 'ADA', 'TAŞ', 'KAŞIK', 'ÇAY', 'AYAK', 'YATAK', 'TAKIM', 'KİLİT', 'TİLKİ', 'ÖRDEK', 'DEVE', 'EV', 'YUVA', 'AVUÇ', 'KUTU', 'TUTKAL'];
function symSeq(list, x, y, step, r) { let o = ''; list.forEach(function (s, i) { o += shp(s.k, x + i * step, y, r, s.c); }); return o; }
G.kod = function (R, L) {
  const kk = R.shuffle(KINDS), cc = R.shuffle([0, 1, 2, 3, 4, 5, 6, 0, 1]);
  const syms = kk.map(function (k, i) { return { k: k, c: cc[i] }; });
  const seqOpt = function (list) {
    return { svg: tile('<rect x="2" y="2" width="' + (list.length * 42 + 12) + '" height="52" rx="14" fill="#F7FAFF" stroke="#D3DDEE" stroke-width="2"/>' + symSeq(list, 29, 28, 42, 15), list.length * 42 + 16, 56), key: list.map(function (s) { return s.k; }).join('-'), alt: list.map(function (s) { return COL[s.c].n + ' ' + SHN[s.k]; }).join(', ') };
  };
  if (L === 0) {
    const digs = R.sample(rangeArr(1, 9), 4), code = R.sample([0, 1, 2, 3], 3), ans = Number(code.map(function (i) { return digs[i]; }).join(''));
    const rest = [0, 1, 2, 3].filter(function (i) { return code.indexOf(i) < 0; })[0];
    const num = function (arr) { return Number(arr.map(function (i) { return digs[i]; }).join('')); };
    const c = [num([code[1], code[0], code[2]]), num([code[0], code[2], code[1]]), num([code[2], code[1], code[0]]), num([rest, code[1], code[2]]), num([code[0], rest, code[2]]), num([code[0], code[1], rest])];
    let inner = '<rect x="4" y="4" width="472" height="96" rx="20" fill="#F2F6FD"/>';
    for (let i = 0; i < 4; i++) inner += shp(syms[i].k, 64 + i * 118, 34, 20, syms[i].c) + txt(64 + i * 118, 78, digs[i], 28, NAVY, 800);
    inner += '<rect x="96" y="116" width="176" height="64" rx="18" fill="#fff" stroke="#C3CFE6" stroke-width="2.5"/>' + symSeq(code.map(function (i) { return syms[i]; }), 136, 148, 48, 18) + txt(300, 148, '=', 34, '#5B6C93', 800) + qMark(330, 120, 70, 56);
    const o = numOpts(R, ans, R.shuffle(c), 1);
    return finish(R, {
      q: 'Her şekil bir rakamı gösteriyor. Alttaki şifre hangi sayıdır?', stem: svg(480, 190, inner), right: o.right, wrong: o.wrong,
      why: 'Şekillerin yerine sırayla rakamları yazılır: ' + code.map(function (i) { return digs[i]; }).join(' - ') + ' → ' + ans + '.', sig: ['d', kk.slice(0, 4).join(','), digs.join(''), code.join('')].join('|')
    });
  }
  const letters = function (w) { return Array.from(w); };
  const uniqL = function (ws) { const o = []; ws.forEach(function (w) { letters(w).forEach(function (ch) { if (o.indexOf(ch) < 0) o.push(ch); }); }); return o; };
  let target, legend, ex = null;
  if (L === 1) {
    target = R.pick(WORDS.filter(function (w) { const l = letters(w).length; return l >= 4 && l <= 5; }));
    const ul = uniqL([target]), extra = R.shuffle(['A', 'E', 'K', 'L', 'M', 'N', 'R', 'S', 'T', 'O', 'İ', 'U'].filter(function (ch) { return ul.indexOf(ch) < 0; })).slice(0, ul.length >= 5 ? 1 : 2);
    legend = R.shuffle(ul.concat(extra));
  } else {
    const w1 = R.pick(WORDS), w2 = R.pick(WORDS);
    if (w1 === w2) return null;
    const l1 = uniqL([w1]), l2 = uniqL([w2]), un = uniqL([w1, w2]);
    if (un.length > 9) return null;
    const ok = WORDS.filter(function (w) {
      if (w === w1 || w === w2) return false;
      const ls = uniqL([w]);
      return letters(w).length >= 3 && ls.every(function (ch) { return un.indexOf(ch) >= 0; }) && ls.some(function (ch) { return l1.indexOf(ch) < 0; }) && ls.some(function (ch) { return l2.indexOf(ch) < 0; });
    });
    if (!ok.length) return null;
    target = R.pick(ok); legend = un; ex = [w1, w2];
  }
  const map = {}; legend.forEach(function (ch, i) { map[ch] = syms[i]; });
  const enc = function (w) { return letters(w).map(function (ch) { return map[ch]; }); };
  const tl = letters(target), corr = enc(target), right = seqOpt(corr), cands = [];
  for (let i = 0; i < tl.length - 1; i++) if (tl[i] !== tl[i + 1]) { const s = corr.slice(); s[i] = corr[i + 1]; s[i + 1] = corr[i]; cands.push(s); }
  const others = legend.filter(function (ch) { return tl.indexOf(ch) < 0; });
  for (let i = 0; i < tl.length; i++) others.forEach(function (ch) { const s = corr.slice(); s[i] = map[ch]; cands.push(s); });
  for (let i = 0; i < tl.length; i++) for (let j = 0; j < tl.length; j++) if (tl[i] !== tl[j]) { const s = corr.slice(); s[i] = corr[j]; cands.push(s); }
  cands.push(corr.slice().reverse());
  const lb = function (x, y, ch) { return '<rect x="' + (x - 19) + '" y="' + (y - 20) + '" width="38" height="40" rx="9" fill="#fff" stroke="#C3CFE6" stroke-width="2"/>' + txt(x, y + 1, ch, 24, NAVY, 800); };
  let inner = '', H;
  if (L === 1) {
    const st = Math.min(78, 600 / legend.length), x0 = 320 - st * (legend.length - 1) / 2;
    inner += '<rect x="4" y="4" width="632" height="108" rx="20" fill="#F2F6FD"/>';
    legend.forEach(function (ch, i) { inner += lb(x0 + i * st, 32, ch) + shp(map[ch].k, x0 + i * st, 82, 18, map[ch].c); });
    const wx = 320 - (tl.length * 44 + 110) / 2;
    tl.forEach(function (ch, i) { inner += lb(wx + 22 + i * 44, 150, ch); });
    inner += arrowR(wx + tl.length * 44 + 30, 150, 34) + qMark(wx + tl.length * 44 + 56, 126, 64, 48);
    H = 184;
  } else {
    ex.forEach(function (w, r) {
      const wl = letters(w), y = 34 + r * 62, wx = 26;
      inner += '<rect x="4" y="' + (y - 30) + '" width="632" height="58" rx="18" fill="#F2F6FD"/>';
      wl.forEach(function (ch, i) { inner += lb(wx + 22 + i * 44, y, ch); });
      inner += arrowR(wx + 6 * 44 + 26, y, 34) + symSeq(enc(w), wx + 6 * 44 + 76, y, 44, 17);
    });
    const y = 34 + 2 * 62 + 6;
    inner += '<rect x="4" y="' + (y - 30) + '" width="632" height="58" rx="18" fill="#FFF6D6"/>';
    tl.forEach(function (ch, i) { inner += lb(48 + i * 44, y, ch); });
    inner += arrowR(26 + 6 * 44 + 26, y, 34) + qMark(26 + 6 * 44 + 56, y - 24, 64, 48);
    H = y + 34;
  }
  return finish(R, {
    q: L === 1 ? 'Her harf bir şekille gösteriliyor. "' + target + '" kelimesinin şifresi hangisidir?' : 'Kelimeler aynı kuralla şifrelenmiştir; her harfin şekli hep aynıdır. "' + target + '" kelimesinin şifresi hangisidir?',
    stem: svg(640, H, inner), right: right, wrong: pick3(right, R.shuffle(cands).map(seqOpt)), wide: true,
    why: (L === 1 ? 'Her harfin şekli tablodan bulunur ve harflerin sırasıyla yazılır.' : 'Örneklerde her harfin altına denk gelen şekil eşleştirilir; aranan kelimenin harfleri sırayla şekle çevrilir.'),
    sig: [L, target, ex ? ex.join(',') : legend.join(''), kk.slice(0, legend.length).join(',')].join('|')
  });
};

G.yol = function (R, L) {
  const n = L === 0 ? 4 : 5, len = L === 0 ? R.int(3, 4) : (L === 1 ? R.int(5, 7) : R.int(8, 10));
  const DR = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const start = R.int(0, n * n - 1), path = [start], moves = [];
  for (let i = 0; i < len; i++) {
    const cur = path[path.length - 1], r = Math.floor(cur / n), c = cur % n, optsD = [];
    for (let d = 0; d < 4; d++) { const nr = r + DR[d][0], nc = c + DR[d][1]; if (nr >= 0 && nc >= 0 && nr < n && nc < n && path.indexOf(nr * n + nc) < 0) optsD.push(d); }
    if (!optsD.length) return null;
    const last = moves.length ? moves[moves.length - 1] : -1;
    const d = (L === 2 && optsD.indexOf(last) >= 0 && R.bool(0.55)) ? last : R.pick(optsD);
    moves.push(d); path.push((r + DR[d][0]) * n + c + DR[d][1]);
  }
  const end = path[path.length - 1];
  const walk = function (mv) { let r = Math.floor(start / n), c = start % n; for (let i = 0; i < mv.length; i++) { r += DR[mv[i]][0]; c += DR[mv[i]][1]; if (r < 0 || c < 0 || r >= n || c >= n) return -1; } return r * n + c; };
  const alt = [walk(moves.map(function (d) { return d % 2 ? 4 - d : d; })), walk(moves.map(function (d) { return d % 2 ? d : 2 - d; })), walk(moves.slice(0, len - 1).concat([(moves[len - 1] + 2) % 4]))];
  const er = Math.floor(end / n), ec = end % n, nbr = [];
  DR.forEach(function (d) { const nr = er + d[0], nc = ec + d[1]; if (nr >= 0 && nc >= 0 && nr < n && nc < n) nbr.push(nr * n + nc); });
  const cells = [], pool = alt.concat(R.shuffle(nbr), R.shuffle(rangeArr(0, n * n - 1)));
  pool.forEach(function (v) { if (cells.length < 3 && v >= 0 && path.indexOf(v) < 0 && cells.indexOf(v) < 0) cells.push(v); });
  if (cells.length < 3) return null;
  const names = R.sample(['elma', 'cicek', 'mantar', 'yildiz', 'ev', 'balon', 'kiraz', 'armut', 'cilek', 'agac', 'gunes', 'kalp'], 4);
  const s = n === 4 ? 62 : 52, g = n * s, runs = [];
  moves.forEach(function (d) { if (L === 2 && runs.length && runs[runs.length - 1][0] === d) runs[runs.length - 1][1]++; else runs.push([d, 1]); });
  const cw = L === 2 ? 62 : 44, perRow = L === 2 ? 5 : 7, nrows = Math.ceil(runs.length / perRow), W = Math.max(g + 40, Math.min(runs.length, perRow) * cw + 30);
  const gx = (W - g) / 2, gy = 12, empty = [];
  for (let i = 0; i < n * n; i++) empty.push(-1);
  let inner = gridSvg(empty, n, gx, gy, s);
  const cxy = function (v) { return [gx + (v % n + 0.5) * s, gy + (Math.floor(v / n) + 0.5) * s]; };
  const sp = cxy(start);
  inner += '<rect x="' + f1(sp[0] - s / 2 + 3) + '" y="' + f1(sp[1] - s / 2 + 3) + '" width="' + (s - 6) + '" height="' + (s - 6) + '" rx="10" fill="#FFF1BF" stroke="#F2A900" stroke-width="2.5"/>' + ico('ugur', sp[0], sp[1], s * 0.74);
  [end].concat(cells).forEach(function (v, i) { const p = cxy(v); inner += ico(names[i], p[0], p[1], s * 0.72); });
  const ay = gy + g + 30;
  runs.forEach(function (rn, i) {
    const row = Math.floor(i / perRow), inRow = Math.min(perRow, runs.length - row * perRow), x = W / 2 + ((i % perRow) - (inRow - 1) / 2) * cw, y = ay + row * 46;
    inner += '<rect x="' + f1(x - cw / 2 + 3) + '" y="' + (y - 19) + '" width="' + (cw - 6) + '" height="38" rx="11" fill="#DCE9FF" stroke="#2F7BFF" stroke-width="2.5"/>';
    if (L === 2) inner += txt(x - 13, y + 1, rn[1], 22, NAVY, 800) + dirArrow(x + 12, y, 12, rn[0]);
    else inner += dirArrow(x, y, 13, rn[0]);
  });
  const io = function (j) { return { svg: tile(ico(names[j], 60, 60, 88)), key: names[j], alt: ICN[names[j]] }; };
  return finish(R, {
    q: L === 2 ? 'Uğur böceği okları soldan sağa sırayla izliyor; okun yanındaki sayı o yönde kaç kare gideceğini gösteriyor. Uğur böceği en son hangisine ulaşır?' : 'Uğur böceği okları soldan sağa sırayla izleyerek her okta bir kare ilerliyor. En son hangisine ulaşır?',
    stem: svg(W, ay + (nrows - 1) * 46 + 28, inner), right: io(0), wrong: [io(1), io(2), io(3)],
    why: 'Oklar tek tek izlenince uğur böceği ' + ICN[names[0]] + ' resminin bulunduğu kareye ulaşır.', sig: [n, start, moves.join(''), cells.join('.'), names.join(',')].join('|')
  });
};

/* ---------- bank.js ---------- */
/* ===== Soru bankası: her seviyede 1000 soru (25 tür sırası x 40) ===== */
const SCHEDULE = ['dizi', 'sayidizi', 'dondur', 'farkli', 'analoji', 'matris', 'sekilsayi', 'ayna', 'ayni', 'sudoku', 'nokta', 'terazi', 'kup', 'say', 'sirala', 'parca', 'makine', 'ustuste', 'golge', 'kod', 'dizi', 'piramit', 'tamamla', 'katlama', 'yol'];
const AREAS = ['Görsel örüntü', 'Sayısal akıl yürütme', 'Uzamsal düşünme', 'Dikkat ve algı', 'Mantık ve ilişki'];
const TYPES = {
  dizi: { a: 0, n: 'Şekil dizisi' }, matris: { a: 0, n: 'Şekil tablosu' }, nokta: { a: 0, n: 'Hareket kuralı' }, parca: { a: 0, n: 'Desen tamamlama' },
  sayidizi: { a: 1, n: 'Sayı dizisi' }, sekilsayi: { a: 1, n: 'Resimli işlem' }, terazi: { a: 1, n: 'Terazi' }, makine: { a: 1, n: 'Kural makinesi' }, piramit: { a: 1, n: 'Sayı piramidi' },
  dondur: { a: 2, n: 'Döndürme' }, ayna: { a: 2, n: 'Yansıma' }, kup: { a: 2, n: 'Küp sayma' }, ustuste: { a: 2, n: 'Üst üste bindirme' }, tamamla: { a: 2, n: 'Parça yerleştirme' }, katlama: { a: 2, n: 'Kâğıt katlama' },
  farkli: { a: 3, n: 'Farklı olanı bulma' }, ayni: { a: 3, n: 'Aynısını bulma' }, say: { a: 3, n: 'Dikkatli sayma' }, golge: { a: 3, n: 'Gölge eşleştirme' },
  analoji: { a: 4, n: 'Şekil ilişkisi' }, sudoku: { a: 4, n: 'Resimli sudoku' }, sirala: { a: 4, n: 'Sıralama mantığı' }, kod: { a: 4, n: 'Şifre çözme' }, yol: { a: 4, n: 'Yön takibi' }
};
const LEVELS = ['Kolay', 'Orta', 'Zor'];
const BANK_SIZE = 1000;
function makeQ(level, i, att) {
  const type = SCHEDULE[i % SCHEDULE.length], q = G[type](RNG(hashSeed(level, i, att)), level);
  if (!q) return null;
  q.type = type; q.lvl = level; q.idx = i; q.area = TYPES[type].a;
  q.id = 'KOZ'.charAt(level) + String(i + 1).padStart(4, '0');
  return q;
}
function getQ(level, i) { return makeQ(level, i, parseInt(ATT[level].charAt(i), 36)); }

/* ---------- att.js ---------- */
const ATT = ["0000000100000000020000000001000010000000005000000000000000000000000200000000010000000001000020000000000000000000000000000000010300000000000000200000000030000000002000000000000007000000000000000000000000100000000010000200000000010000000001000060000000002000000000000002100000000100001000000000200002000030000000003000030000030000000000000000002100000000000000000000000400000100010000000000000000000000002000000000000001000000000000002000000000200000000040000000003000030000000000000000000100001000011000000001000030000010000000000000000101000000000000010000000000400000000020000100000001010000100001000070000100001000000010000000000000000000004000010000000005000020000100000100000000200005000030000200000000010000500002000022001100000000010000300000000090100000001000060000100003000000000200000000000001000000000020000000000100000000000000000010000300010000000000800000000002000000001000000000210001300110000000200000000000330001000000020000000000071001100000000040000310001000000000000009000020000870","0000000000000000000000001000000000000000000000000000010000000010000000000000001000000000000020000000000000000000000000000000000000000000000000100000000000000000000000000000000000000000000100000000000000000000000010000000000000010000000000000000000000000100000000100000000000000000000000000000000000000000000000000000000000001000000000000000000000000000000000000000000100000000000000000000000000000001000000000000000000000000000010000000000000000000000000000000000000000000010000000000000000000000000000000000000000000000000000001000000000000000000000000000000000000000000010001001000000000000000000000000000000000000000000000001000000000000000000000000000000000000000300000000000000000000000000000000000000000000100001000000000000000001010000000000000000000100000000000000000000000000000000000000000000000000000010000000000000000000000002000000000000000000000000100000000020000000000000000000000000000000000000000000000000000000000000000000000000000000000000000010000000000000000000000100000010000000","0000000000000000010000000000000000020000000010000100000000007000000001000000000100000000000000100000000000000020000000000000000000000000000000101000000000000000000000000000010000000000010000000000000000000000002000000002000010000000000301000000000000000000000010000100010000100001000002020000001000000000000000401000010000000000000000060000001000000100000000002080000101000000100000000101000000000000000000000000100000010000000000000000020000001000000000000000000000010000000000000000030000000020010000000000001010000000000000000000000100000000000000000000000000000000020000001000000001000010001000000000000000401000000000000010000000000300000000000000000000000010000000000000100000000200000010000000000000000020000000000000000000000007000000001000000000000000101000000000020000000000010000000000000100000000000000000000000100000000000001000000000000000000000000000000000000000000000000000010000000000000000000102000010000010000000000000100001000004000000000000000000000000000000200000202000010000000"];

return { getQ: getQ, makeQ: makeQ, TYPES: TYPES, AREAS: AREAS, LEVELS: LEVELS, SCHEDULE: SCHEDULE, BANK_SIZE: BANK_SIZE };
})();
