/* ===== İşlem araç takımı: alt alta toplama, çıkarma, çarpma ve bölme sahneleri (adım adım, anlatımla eşzamanlı) ===== */
const RAKAM_I = ['sıfırı', 'biri', 'ikiyi', 'üçü', 'dördü', 'beşi', 'altıyı', 'yediyi', 'sekizi', 'dokuzu'];
const BAS_AD = ['birler', 'onlar', 'yüzler'], BAS_LUK = ['birlik', 'onluk', 'yüzlük'], BAS_LUGU = ['birliği', 'onluğu', 'yüzlüğü'], BAS_LUKTEN = ['birlikten', 'onluktan', 'yüzlükten'], BAS_RENK = ['#1A4CB0', '#B85A00', '#0A7A4F'];
const IS = { cx: 262, dx: 54, yBas: 74, yEl: 102, yUst: 146, yAlt: 198, yCiz: 226, ySon: 264, boy: 46 };
/* n sayısının rakamları; 0. sıra birler. uz'dan kısa ise üst basamaklar null */
function rakamlar(n, uz) { const s = String(n), d = []; for (let i = 0; i < uz; i++) d.push(i < s.length ? +s[s.length - 1 - i] : null); return d; }

/* ---------- işlem planları: her adımda ne söylenir, ne yazılır ---------- */
function toplaPlan(a, c) {
  const t = a + c, uz = String(t).length, A = rakamlar(a, uz), C = rakamlar(c, uz), ad = []; let elde = 0;
  for (let k = 0; k < uz; k++) {
    const x = A[k], y = C[k], s = (x || 0) + (y || 0) + elde, yaz = s % 10, yeni = s >= 10;
    if (x === null && y === null) { ad.push({ say: 'Eldeki bir ' + BAS_LUK[k] + ' kaldı. Onu ' + BAS_AD[k] + ' basamağına yazarız.', alt: 'Eldeki 1 ' + BAS_LUK[k] + ', ' + BAS_AD[k] + ' basamağına yazılır.', kutu: ['Elde 1', BAS_AD[k] + ' basamağına yaz'], yaz: [[k, 1]] }); elde = 0; continue; }
    const tA = []; if (elde) tA.push(1); if (x !== null) tA.push(x); if (y !== null) tA.push(y);
    let say = k === 0 ? 'Toplamaya birler basamağından başlarız. ' : k === 1 ? 'Şimdi onlar basamağı. ' : 'Son olarak yüzler basamağı. ';
    if (x !== null && y !== null) say += elde ? 'Eldeki bir, ' + oku(x) + ' ve ' + oku(y) + ': ' + oku(s) + ' eder.' : buyuk(oku(x)) + ' artı ' + oku(y) + ', ' + oku(s) + ' eder.';
    else { const v = x !== null ? x : y; say += elde ? 'Eldeki bir ile ' + oku(v) + ', ' + oku(s) + ' eder.' : 'Bu basamakta yalnızca ' + oku(v) + ' var.'; }
    if (yeni) say += ' ' + buyuk(oku(s)) + (k ? ' ' + BAS_LUK[k] : '') + '; bir ' + BAS_LUK[k + 1] + ', ' + oku(yaz) + ' ' + BAS_LUK[k] + ' demektir. ' + buyuk(RAKAM_I[yaz]) + ' ' + BAS_AD[k] + ' basamağına yazarız; bir ' + BAS_LUGU[k + 1] + ' elde olarak ' + BAS_AD[k + 1] + ' basamağının üstüne yazarız.';
    else say += ' ' + buyuk(RAKAM_I[yaz]) + ' ' + BAS_AD[k] + ' basamağına yazarız.';
    const islem = tA.length > 1 ? tA.join(' + ') + ' = ' + s : String(s);
    ad.push({ say: say, alt: buyuk(BAS_AD[k]) + ': ' + islem + ' → ' + yaz + ' yaz' + (yeni ? ', elde 1.' : '.'), kutu: [islem, yaz + ' yaz' + (yeni ? ', elde 1' : '')], yaz: [[k, yaz]], elde: yeni ? [[k + 1, 1]] : [] });
    elde = yeni ? 1 : 0;
  }
  return { uz: uz, sonuc: t, adimlar: ad };
}
function cikarPlan(a, c) {
  const f = a - c, uz = String(a).length, cur = rakamlar(a, uz), C = rakamlar(c, uz), ad = [];
  for (let k = 0; k < uz; k++) {
    const y = C[k] === null ? 0 : C[k], boz = []; let x = cur[k], say = k === 0 ? 'Çıkarmaya birler basamağından başlarız. ' : k === 1 ? 'Şimdi onlar basamağı. ' : 'Son olarak yüzler basamağı. ', alt = buyuk(BAS_AD[k]) + ': ', kutu1 = '';
    if (x < y) {
      say += buyuk(oku(x)) + ' ' + BAS_LUKTEN[k] + ' ' + oku(y) + ' ' + BAS_LUK[k] + ' çıkmaz. ';
      const zincir = cur[k + 1] === 0;
      if (zincir) { cur[k + 2]--; cur[k + 1] = 10; boz.push([k + 2, cur[k + 2]]); say += buyuk(BAS_AD[k + 1]) + ' basamağında ' + BAS_LUK[k + 1] + ' yok. Önce bir ' + BAS_LUGU[k + 2] + ' bozarız; on ' + BAS_LUK[k + 1] + ' olur. Sonra'; } else say += buyuk(BAS_AD[k + 1]) + ' basamağından';
      const once = cur[k + 1]; cur[k + 1]--; cur[k] += 10; x = cur[k]; boz.push([k + 1, cur[k + 1]], [k, x]);
      say += ' bir ' + BAS_LUGU[k + 1] + ' bozarız: ' + oku(once) + ' ' + BAS_LUK[k + 1] + ', ' + oku(once - 1) + ' ' + BAS_LUK[k + 1] + ' olur; ' + (k === 0 ? 'birliklerimiz' : 'onluklarımız') + ' de ' + oku(x) + ' olur. ';
      alt += '1 ' + BAS_LUK[k + 1] + ' boz → '; kutu1 = '1 ' + BAS_LUK[k + 1] + ' boz: ';
    }
    const d = x - y, basSifir = k > 0 && f < Math.pow(10, k);
    if (C[k] === null && !boz.length) {
      if (basSifir) { say += 'Bu basamakta bir şey kalmadı; boş bırakırız.'; alt += 'bir şey kalmadı.'; ad.push({ say: say, alt: alt, kutu: [buyuk(BAS_AD[k]) + ' basamağı', 'bir şey kalmadı'], yaz: [], boz: boz }); }
      else { say += 'Bu basamakta ' + oku(d) + ' var; aynen yazarız.'; alt += d + ' aynen yazılır.'; ad.push({ say: say, alt: alt, kutu: [String(d), 'aynen yaz'], yaz: [[k, d]], boz: boz }); }
      continue;
    }
    say += buyuk(oku(x)) + ' eksi ' + oku(y) + ', ' + oku(d) + ' eder. ' + (basSifir ? 'Baştaki sıfırı yazmayız.' : buyuk(RAKAM_I[d]) + ' ' + BAS_AD[k] + ' basamağına yazarız.');
    ad.push({ say: say, alt: alt + x + ' − ' + y + ' = ' + d + (basSifir ? '.' : ' → ' + d + ' yaz.'), kutu: [kutu1 + x + ' − ' + y + ' = ' + d, basSifir ? 'baştaki 0 yazılmaz' : d + ' yaz'], yaz: basSifir ? [] : [[k, d]], boz: boz });
  }
  return { uz: uz, sonuc: f, adimlar: ad };
}
function carpPlan(a, c) {
  const t = a * c, n = String(a).length, uz = String(t).length, A = rakamlar(a, n), ad = []; let elde = 0;
  for (let k = 0; k < n; k++) {
    const p = A[k] * c, s = p + elde, son = k === n - 1;
    let say = (k === 0 ? 'Çarpmaya birler basamağından başlarız. ' : k === 1 ? 'Şimdi onlar basamağı. ' : 'Son olarak yüzler basamağı. ') + buyuk(oku(c)) + ' kere ' + oku(A[k]) + ', ' + oku(p) + (elde ? '; eldeki ' + oku(elde) + ' ile ' + oku(s) + ' eder. ' : ' eder. ');
    const islem = c + ' × ' + A[k] + ' = ' + p + (elde ? ', + ' + elde + ' = ' + s : ''); let yaz, yeni = [], not;
    if (son) { yaz = s >= 10 ? [[k, s % 10], [k + 1, Math.floor(s / 10)]] : [[k, s]]; say += buyuk(oku(s)) + ' sayısını yazarız.'; not = s + ' yaz'; }
    else if (s >= 10) { yaz = [[k, s % 10]]; yeni = [[k + 1, Math.floor(s / 10)]]; say += buyuk(RAKAM_I[s % 10]) + ' yazarız, elde ' + oku(Math.floor(s / 10)) + '.'; not = (s % 10) + ' yaz, elde ' + Math.floor(s / 10); }
    else { yaz = [[k, s]]; say += buyuk(RAKAM_I[s]) + ' yazarız.'; not = s + ' yaz'; }
    ad.push({ say: say, alt: buyuk(BAS_AD[k]) + ': ' + islem + ' → ' + not + '.', kutu: [islem, not], yaz: yaz, elde: yeni });
    elde = son ? 0 : Math.floor(s / 10);
  }
  return { uz: Math.max(uz, n), sonuc: t, adimlar: ad };
}

/* ---------- genel alt alta işlem sahnesi ----------
   ogeler: {kimlik: {x | kol, y, t, boy?, renk?} | {cizgi: [x1, x2], y} | {ciz: 1, x | kol, y}}
   adimlar: [{say, alt?, kutu?: [satır1, satır2?], renk?, gir?: [kimlik], cik?: [kimlik]}] ; o: {cx, kx, ky} */
function sIslemGenel(b, baslik, ogeler, adimlar, serit, o) {
  return { b: b, kur: function (S) {
    o = o || {}; const bs = sBaslik(S, baslik), el = {}, kx = function (k) { return (o.cx || IS.cx) - k * IS.dx; };
    Object.keys(ogeler).forEach(function (id) {
      const g = ogeler[id], x = g.x !== undefined ? g.x : g.kol !== undefined ? kx(g.kol) : 0;
      el[id] = g.cizgi ? S.e(0, g.y, function (n) { svgEl('path', { d: 'M' + g.cizgi[0] + ' 0H' + g.cizgi[1], stroke: '#22305A', 'stroke-width': 4, 'stroke-linecap': 'round' }, n); })
        : g.dikey ? S.e(x, g.y, function (n) { svgEl('path', { d: 'M0 0V' + g.dikey, stroke: '#22305A', 'stroke-width': 4, 'stroke-linecap': 'round' }, n); })
        : g.ciz ? S.e(x, g.y, function (n) { svgEl('path', { d: 'M-14 14L14 -14', stroke: '#E0392B', 'stroke-width': 4, 'stroke-linecap': 'round' }, n); })
        : S.e(x, g.y, function (n) { yazi(n, 0, (g.boy || IS.boy) * 0.35, g.t, g.boy || IS.boy, g.renk); });
    });
    let onceki = null;
    adimlar.forEach(function (ad, i) {
      const kutu = ad.kutu ? S.e(o.kx || 484, o.ky || 178, function (n) {
        const iki = ad.kutu.length > 1 && ad.kutu[1], rk = ad.renk || 'sari'; kutuCiz(n, 0, 0, 264, iki ? 94 : 64, rk);
        if (iki) { metinCiz(n, 0, -20, ad.kutu[0], 24, 246, RENK[rk][1], 1); metinCiz(n, 0, 22, ad.kutu[1], 19, 246, RENK[rk][1], 1); } else metinCiz(n, 0, 0, ad.kutu[0], 24, 246, RENK[rk][1], 2);
      }) : null, eski = onceki;
      if (kutu) onceki = kutu;
      S.adim(ad.say, ad.alt || ad.say, function () {
        if (i === 0) gir(bs);
        (ad.cik || []).forEach(function (id) { cik(el[id], 300); });
        (ad.gir || []).forEach(function (id, j) { gir(el[id], 450, 120 + j * (ad.hizli ? 60 : 220)); });
        if (kutu) { if (eski) cik(eski, 300); gir(kutu, 500, eski ? 300 : 200); }
      });
    });
    seritAdimi(S, serit);
  } };
}
/* a (op) c işlemini adım adım çözen sahne. op: '+', '−', '×' (çarpmada c tek basamaklı) */
function islemKur(a, c, op) {
  const plan = op === '+' ? toplaPlan(a, c) : op === '−' ? cikarPlan(a, c) : carpPlan(a, c), uz = plan.uz, og = {}, ilk = [], ad = [], kucuk = {};
  for (let k = 0; k < uz && k < 3; k++) { og['b' + k] = { kol: k, y: IS.yBas, t: 'BOY'.charAt(k), boy: 15, renk: BAS_RENK[k] }; ilk.push('b' + k); }
  rakamlar(a, uz).forEach(function (d, k) { if (d !== null) { og['u' + k] = { kol: k, y: IS.yUst, t: d }; ilk.push('u' + k); } });
  rakamlar(c, uz).forEach(function (d, k) { if (d !== null) { og['a' + k] = { kol: k, y: IS.yAlt, t: d }; ilk.push('a' + k); } });
  og.iz = { x: IS.cx - uz * IS.dx + 8, y: IS.yAlt, t: op, boy: 38, renk: '#5B6C93' }; og.cz = { cizgi: [IS.cx - uz * IS.dx - 14, IS.cx + 30], y: IS.yCiz }; ilk.push('iz', 'cz');
  const A = oku(a), C = oku(c);
  ad.push(op === '+' ? { say: buyuk(A) + ' ile ' + C + ' sayısını toplayalım. Sayıları alt alta yazarız: birler birlerin, onlar onların altına gelir.', alt: a + ' + ' + c + ': sayıları basamaklarına göre alt alta yazarız.' }
    : op === '−' ? { say: buyuk(A) + ' sayısından ' + C + ' sayısını çıkaralım. Sayıları basamaklarına göre alt alta yazarız.', alt: a + ' − ' + c + ': sayıları basamaklarına göre alt alta yazarız.' }
    : { say: buyuk(A) + ' ile ' + C + ' sayısını çarpalım. Küçük çarpanı birler basamağının altına yazarız.', alt: a + ' × ' + c + ': küçük çarpanı birler basamağının altına yazarız.' });
  ad[0].kutu = [a + ' ' + op + ' ' + c + ' = ?']; ad[0].renk = 'mavi'; ad[0].gir = ilk; ad[0].hizli = true;
  let sira = 0;
  plan.adimlar.forEach(function (p) {
    const g = [], c2 = [];
    (p.boz || []).forEach(function (bz) { const k = bz[0], id = 'k' + (sira++); if (!og['x' + k]) { og['x' + k] = { ciz: 1, kol: k, y: IS.yUst }; g.push('x' + k); } if (kucuk[k]) c2.push(kucuk[k]); og[id] = { kol: k, y: IS.yEl, t: bz[1], boy: 22, renk: '#E0392B' }; kucuk[k] = id; g.push(id); });
    (p.yaz || []).forEach(function (yz) { og['s' + yz[0]] = { kol: yz[0], y: IS.ySon, t: yz[1], renk: '#0A7A4F' }; g.push('s' + yz[0]); });
    (p.elde || []).forEach(function (e) { const id = 'k' + (sira++); og[id] = { kol: e[0], y: IS.yEl, t: e[1], boy: 22, renk: '#E0392B' }; g.push(id); });
    ad.push({ say: p.say, alt: p.alt, kutu: p.kutu, gir: g, cik: c2 });
  });
  ad.push({ say: 'Sonuç: ' + A + (op === '+' ? ' artı ' : op === '−' ? ' eksi ' : ' çarpı ') + C + ', ' + oku(plan.sonuc) + ' eder.', alt: a + ' ' + op + ' ' + c + ' = ' + plan.sonuc, kutu: [a + ' ' + op + ' ' + c + ' = ' + plan.sonuc], renk: 'yesil' });
  return { ogeler: og, adimlar: ad };
}
function sIslem(b, baslik, a, c, op, serit) { const k = islemKur(a, c, op); return sIslemGenel(b, baslik, k.ogeler, k.adimlar, serit); }

/* ---------- bölme sahnesi: iki basamaklı ÷ bir basamaklı (Türkiye'de kullanılan gösterim) ---------- */
function sBolme(b, baslik, a, c, serit, saglama) {
  const A1 = Math.floor(a / 10), A0 = a % 10, q = Math.floor(a / c), r = a % c, X = [150, 194], Y = [92, 130, 172, 210, 252], boy = 36, og = {}, ad = [];
  const koy = function (id, x, y, t, renk, b2) { og[id] = { x: x, y: y, t: t, boy: b2 || boy, renk: renk }; return id; };
  const sayiKoy = function (on, n, y, renk) { const s = String(n), ids = []; for (let i = 0; i < s.length; i++) ids.push(koy(on + i, X[1] - (s.length - 1 - i) * 44, y, s[i], renk)); return ids; };
  koy('d1', X[0], Y[0], A1); koy('d0', X[1], Y[0], A0); og.dk = { dikey: 96, x: 232, y: Y[0] - 26 }; og.yt = { cizgi: [232, 336], y: Y[0] + 24 }; koy('bl', 276, Y[0] - 2, c, '#B85A00');
  ad.push({ say: buyuk(oku(a)) + ' sayısını ' + oku(c) + ' sayısına bölelim. Bölünen sayıyı sola, böleni sağa yazarız. Bölümü, bölenin altına yazacağız.', alt: a + ' ÷ ' + c + ': bölünen solda, bölen sağda; bölüm bölenin altına yazılır.', kutu: [a + ' ÷ ' + c + ' = ?'], renk: 'mavi', gir: ['d1', 'd0', 'dk', 'yt', 'bl'], hizli: true });
  if (A1 >= c) {
    const q1 = Math.floor(A1 / c), r1 = A1 - q1 * c, n2 = r1 * 10 + A0, q2 = Math.floor(n2 / c);
    ad.push({ say: 'Önce onlar basamağına bakarız. ' + buyuk(oku(A1)) + ' içinde ' + oku(c) + ' kaç kez var? ' + buyuk(oku(q1)) + ' kez. ' + buyuk(RAKAM_I[q1]) + ' bölüme yazarız.', alt: 'Onlar basamağı: ' + A1 + ' içinde ' + c + ', ' + q1 + ' kez var. Bölüme ' + q1 + ' yazılır.', kutu: [A1 + ' içinde ' + c + ': ' + q1 + ' kez', 'bölüme ' + q1 + ' yaz'], gir: [koy('q1', 262, Y[0] + 52, q1, '#0A7A4F')] });
    ad.push({ say: buyuk(oku(q1)) + ' kere ' + oku(c) + ', ' + oku(q1 * c) + '. Bunu ' + oku(A1) + ' sayısının altına yazıp çıkarırız: ' + oku(A1) + ' eksi ' + oku(q1 * c) + ', ' + oku(r1) + '.', alt: q1 + ' × ' + c + ' = ' + (q1 * c) + '; ' + A1 + ' − ' + (q1 * c) + ' = ' + r1, kutu: [q1 + ' × ' + c + ' = ' + (q1 * c), A1 + ' − ' + (q1 * c) + ' = ' + r1], gir: [koy('e1', 112, Y[1], '−', '#5B6C93', 30), koy('m1', X[0], Y[1], q1 * c), (og.c1 = { cizgi: [128, 214], y: Y[1] + 21 }, 'c1'), koy('r1', X[0], Y[2], r1)] });
    ad.push({ say: 'Birler basamağındaki ' + oku(A0) + ' sayısını aşağı indiririz. Şimdi elimizde ' + oku(n2) + ' var.', alt: 'Birler basamağındaki ' + A0 + ' aşağı iner: ' + n2, kutu: [A0 + ' aşağı iner', 'elimizde ' + n2 + ' var'], gir: [koy('i0', X[1], Y[2], A0)] });
    ad.push({ say: q2 ? buyuk(oku(n2)) + ' içinde ' + oku(c) + ' kaç kez var? ' + buyuk(oku(q2)) + ' kez; çünkü ' + oku(q2) + ' kere ' + oku(c) + ', ' + oku(q2 * c) + '. ' + buyuk(RAKAM_I[q2]) + ' bölüme yazarız.' : buyuk(oku(n2)) + ' içinde ' + oku(c) + ' yok. Bölüme sıfır yazarız.', alt: n2 + ' içinde ' + c + ', ' + q2 + ' kez var' + (q2 ? ' (' + q2 + ' × ' + c + ' = ' + (q2 * c) + ')' : '') + '. Bölüme ' + q2 + ' yazılır.', kutu: [n2 + ' içinde ' + c + ': ' + q2 + ' kez', 'bölüme ' + q2 + ' yaz'], gir: [koy('q2', 306, Y[0] + 52, q2, '#0A7A4F')] });
    ad.push({ say: buyuk(oku(n2)) + ' eksi ' + oku(q2 * c) + ', ' + oku(r) + '. ' + (r ? 'Geriye ' + oku(r) + ' kaldı; ' + oku(r) + ', ' + oku(c) + ' sayısından küçük olduğu için bölme burada biter.' : 'Geriye bir şey kalmadı.'), alt: n2 + ' − ' + (q2 * c) + ' = ' + r + (r ? ' (kalan, bölenden küçük)' : ' (kalan yok)'), kutu: [n2 + ' − ' + (q2 * c) + ' = ' + r, r ? 'kalan ' + r : 'kalan yok'], gir: [koy('e2', 112, Y[3], '−', '#5B6C93', 30)].concat(sayiKoy('m2', q2 * c, Y[3]), [(og.c2 = { cizgi: [128, 214], y: Y[3] + 21 }, 'c2')], sayiKoy('kl', r, Y[4], '#E0392B')) });
  } else {
    ad.push({ say: buyuk(oku(A1)) + ' içinde ' + oku(c) + ' yok. Bu yüzden ' + oku(a) + ' sayısının tamamına bakarız. ' + buyuk(oku(q)) + ' kere ' + oku(c) + ', ' + oku(q * c) + '; ' + oku(q + 1) + ' kere ' + oku(c) + ', ' + oku((q + 1) * c) + ' eder ve ' + oku(a) + ' sayısını geçer. Öyleyse ' + oku(a) + ' içinde ' + oku(c) + ', ' + oku(q) + ' kez var. ' + buyuk(RAKAM_I[q]) + ' bölüme yazarız.', alt: A1 + ' içinde ' + c + ' yok; ' + a + ' sayısının tamamına bakılır. ' + q + ' × ' + c + ' = ' + (q * c) + ' olduğundan bölüme ' + q + ' yazılır.', kutu: [q + ' × ' + c + ' = ' + (q * c), 'bölüme ' + q + ' yaz'], gir: [koy('q1', 276, Y[0] + 52, q, '#0A7A4F')] });
    ad.push({ say: buyuk(oku(q * c)) + ' sayısını ' + oku(a) + ' sayısının altına yazıp çıkarırız: ' + oku(a) + ' eksi ' + oku(q * c) + ', ' + oku(r) + '. ' + (r ? 'Geriye ' + oku(r) + ' kaldı.' : 'Geriye bir şey kalmadı.'), alt: a + ' − ' + (q * c) + ' = ' + r + (r ? ' (kalan)' : ' (kalan yok)'), kutu: [a + ' − ' + (q * c) + ' = ' + r, r ? 'kalan ' + r : 'kalan yok'], gir: [koy('e1', 112, Y[1], '−', '#5B6C93', 30)].concat(sayiKoy('m1', q * c, Y[1]), [(og.c1 = { cizgi: [128, 214], y: Y[1] + 21 }, 'c1')], sayiKoy('kl', r, Y[2], '#E0392B')) });
  }
  ad.push({ say: 'Sonuç: bölüm ' + oku(q) + (r ? ', kalan ' + oku(r) + '.' : '. Kalan olmadığı için bu bir kalansız bölmedir.'), alt: a + ' ÷ ' + c + ' = ' + q + (r ? ', kalan ' + r : ' (kalansız)'), kutu: ['Bölüm ' + q, r ? 'Kalan ' + r : 'Kalansız bölme'], renk: 'yesil' });
  if (saglama) ad.push({ say: 'Sağlama yapalım: bölüm ile böleni çarpar' + (r ? ', kalanı ekleriz' : 'ız') + '. ' + buyuk(oku(q)) + ' kere ' + oku(c) + ', ' + oku(q * c) + (r ? '; ' + oku(r) + ' daha, ' + oku(a) : '') + '. Bölünen sayıyı bulduk; işlemimiz doğru.', alt: 'Sağlama: ' + q + ' × ' + c + (r ? ' + ' + r : '') + ' = ' + a, kutu: [q + ' × ' + c + (r ? ' + ' + r : '') + ' = ' + a, 'sağlama doğru'], renk: 'mor' });
  return sIslemGenel(b, baslik, og, ad, serit, { kx: 486, ky: 196 });
}

/* ---------- sorular için durağan alt alta işlem (■: verilmeyen rakam) ---------- */
function islemSvg(ust, alt, op, sonuc) {
  const W = 440, dx = 36, sag = 268, sat = function (t, y) {
    t = String(t); let s = '';
    for (let i = 0; i < t.length; i++) { const ch = t.charAt(t.length - 1 - i), x = sag - i * dx; s += ch === '■' ? '<rect x="' + (x - 14) + '" y="' + (y - 27) + '" width="28" height="33" rx="7" fill="#FFF3C4" stroke="#8A6400" stroke-width="2.5"/><text x="' + x + '" y="' + (y - 3) + '" font-size="21" text-anchor="middle" fill="#8A6400" style="font-family:var(--f-display);font-weight:800">?</text>' : '<text x="' + x + '" y="' + y + '" font-size="34" text-anchor="middle" fill="#22305A" style="font-family:var(--f-display);font-weight:800">' + ch + '</text>'; }
    return s;
  }, n = Math.max(String(ust).length, String(alt).length, String(sonuc).length), sol = sag - n * dx;
  return '<svg viewBox="0 0 ' + W + ' 156" role="img" aria-label="Alt alta yazılmış işlem">' + sat(ust, 40) + sat(alt, 86) + '<text x="' + (sol + 2) + '" y="84" font-size="30" text-anchor="middle" fill="#5B6C93" style="font-family:var(--f-display);font-weight:800">' + op + '</text><path d="M' + (sol - 16) + ' 102H' + (sag + 22) + '" stroke="#22305A" stroke-width="3.5" stroke-linecap="round"/>' + sat(sonuc, 142) + '</svg>';
}
