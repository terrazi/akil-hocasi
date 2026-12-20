/* ===== 3. sınıf Matematik · 1. Tema: Sayılar ve Nicelikler (1) — kalan konular =====
   MAT.3.1.6 Tek ve çift sayıların toplamı · MAT.3.1.7 Sayı ve şekil örüntüleri · MAT.3.1.8 Nesne sayısını tahmin etme */

/* ---------- ortak çizim yardımcıları (matematik) ---------- */
const MK_RENK = { mavi: '#2F7BFF', turuncu: '#F47230', yesil: '#18B77E', mor: '#7A5AF8', sari: '#F2A600', pembe: '#E24D8B' };
/* düz geometrik şekil yolu: tip = daire | kare | ucgen | yildiz | besgen | altigen; (x, y) merkez, r yarıçap */
function mkSekilYol(tip, x, y, r) {
  const cok = function (n, bas) { let d = ''; for (let i = 0; i < n; i++) { const a = bas + i * 2 * Math.PI / n; d += (i ? 'L' : 'M') + (x + r * Math.cos(a)).toFixed(1) + ' ' + (y + r * Math.sin(a)).toFixed(1); } return d + 'Z'; };
  if (tip === 'kare') return 'M' + (x - r * 0.86) + ' ' + (y - r * 0.86) + 'h' + (r * 1.72) + 'v' + (r * 1.72) + 'h-' + (r * 1.72) + 'Z';
  if (tip === 'ucgen') return cok(3, -Math.PI / 2);
  if (tip === 'besgen') return cok(5, -Math.PI / 2);
  if (tip === 'altigen') return cok(6, 0);
  if (tip === 'yildiz') { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; }
  return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 -' + (2 * r) + ' 0Z';
}
const MK_SEKIL_AD = { daire: 'Daire', kare: 'Kare', ucgen: 'Üçgen', yildiz: 'Yıldız', besgen: 'Beşgen', altigen: 'Altıgen' };
function mkSekil(n, tip, x, y, r, renk) { return svgEl('path', { d: mkSekilYol(tip, x, y, r), fill: MK_RENK[renk] || renk, stroke: '#FFFFFF', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, n); }
function mkSekilSvg(tip, x, y, r, renk) { return '<path d="' + mkSekilYol(tip, x, y, r) + '" fill="' + (MK_RENK[renk] || renk) + '" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>'; }
/* dizi kutusu: sayı (yazı) ya da şekil ('@tip:renk') */
function mkOge(S, x, y, oge, w, vurgu) {
  return S.e(x, y, function (n) {
    svgEl('rect', { x: -w / 2, y: -32, width: w, height: 64, rx: 14, fill: vurgu ? '#FFF3C4' : '#FFFFFF', stroke: vurgu ? '#C98A00' : '#C6D3EA', 'stroke-width': 3 }, n);
    if (String(oge).charAt(0) === '@') { const p = oge.slice(1).split(':'); mkSekil(n, p[0], 0, 0, Math.min(22, w * 0.34), p[1]); }
    else yazi(n, 0, 11, oge, String(oge).length > 3 ? 24 : String(oge).length > 2 ? 28 : 32, '#22305A');
  });
}
/* Dizi sahnesi (örüntü): ögeler sırayla belirir, kural yayları gelir, gizli ögeler bulunur.
   o = { ogeler:[...], gizli:[sıra, ...], fark: yay etiketi | null, giris:[say, alt?], kural:[say, alt?], bul:[say, alt?], serit:[say, yazı] } */
function sDizi(b, baslik, o) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), n = o.ogeler.length, w = Math.min(84, (596 - (n - 1) * 12) / n), y = 176, xs = o.ogeler.map(function (v, i) { return 320 + (i - (n - 1) / 2) * (w + 12); });
    const gizli = o.gizli || [], acik = [], soru = [], cevap = [];
    o.ogeler.forEach(function (v, i) {
      if (gizli.indexOf(i) >= 0) { soru.push(mkOge(S, xs[i], y, '?', w, true)); cevap.push(mkOge(S, xs[i], y, v, w, true)); } else acik.push(mkOge(S, xs[i], y, v, w));
    });
    const yaylar = [];
    if (o.fark) for (let i = 0; i < n - 1; i++) yaylar.push(S.e(0, 0, function (g) {
      const m = (xs[i] + xs[i + 1]) / 2; svgEl('path', { d: 'M' + (xs[i] + 6) + ' ' + (y - 40) + 'Q' + m + ' ' + (y - 78) + ' ' + (xs[i + 1] - 6) + ' ' + (y - 40), fill: 'none', stroke: '#7A5AF8', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      svgEl('path', { d: 'M' + (xs[i + 1] - 15) + ' ' + (y - 47) + 'L' + (xs[i + 1] - 6) + ' ' + (y - 40) + 'L' + (xs[i + 1] - 17) + ' ' + (y - 36), fill: 'none', stroke: '#7A5AF8', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      yazi(g, m, y - 68, o.fark, 19, '#5B3FD1');
    }));
    S.adim(o.giris[0], o.giris[1] || o.giris[0], function () { gir(bs); acik.forEach(function (e, i) { gir(e, 500, 300 + i * 260); }); soru.forEach(function (e, i) { gir(e, 500, 300 + (acik.length + i) * 260); }); });
    if (o.kural) S.adim(o.kural[0], o.kural[1] || o.kural[0], function () { yaylar.forEach(function (e, i) { gir(e, 450, i * 380); }); });
    if (o.bul) S.adim(o.bul[0], o.bul[1] || o.bul[0], function () { soru.forEach(function (e) { cik(e, 300); }); cevap.forEach(function (e, i) { gir(e, 600, 250 + i * 500); }); });
    seritAdimi(S, o.serit);
  } };
}

/* ================= MAT.3.1.6 Tek ve çift sayıların toplamı ================= */
function tekMi(n) { return n % 2 === 1; }
function turAd(n) { return tekMi(n) ? 'tek' : 'çift'; }
/* Eşleştirme modeliyle toplama: iki grup ikişerli dizilir, birleştirilir; eşsiz kalanlar izlenir */
function sEsToplam(b, baslik, a, c, kuralSay, kuralYazi) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), y = 158, ad = 40, RA = tekMi(a) ? TEK : CIFT, RC = tekMi(c) ? TEK : CIFT, fa = Math.floor(a / 2), fc = Math.floor(c / 2), ta = tekMi(a), tc = tekMi(c);
    const kolA = fa + (ta ? 1 : 0), kolC = fc + (tc ? 1 : 0), xa0 = 170 - (kolA - 1) * ad / 2, xc0 = 470 - (kolC - 1) * ad / 2;
    const top = fa + fc + (ta || tc ? 1 : 0), xm0 = 320 - (top - 1) * ad / 2;
    const A = [], C = [];
    for (let i = 0; i < fa; i++) A.push(ikili(S, xa0 + i * ad, y, RA));
    for (let i = 0; i < fc; i++) C.push(ikili(S, xc0 + i * ad, y, RC));
    const nokta_ = function (x, yy, r) { return S.e(x, yy, function (g) { svgEl('circle', { cx: 0, cy: 0, r: 10, fill: r[1] }, g); }); };
    const kesik = function (x, r) { return S.e(x, y, function (g) { svgEl('rect', { x: -16, y: -30, width: 32, height: 60, rx: 14, fill: 'none', stroke: r[1], 'stroke-width': 2.5, 'stroke-dasharray': '5 5' }, g); }); };
    const xaT = xa0 + fa * ad, xcT = xc0 + fc * ad, xmT = xm0 + (fa + fc) * ad;
    const aNok = ta ? nokta_(xaT, y + 14, RA) : null, aKes = ta ? kesik(xaT, RA) : null, cNok = tc ? nokta_(xcT, y + 14, RC) : null, cKes = tc ? kesik(xcT, RC) : null;
    const karma = ta && tc ? S.e(xmT, y, function (g) { svgEl('rect', { x: -16, y: -30, width: 32, height: 60, rx: 14, fill: 'none', stroke: '#22305A', 'stroke-width': 2.5 }, g); }) : null;
    const etA = S.e(170, y + 62, function (g) { yazi(g, 0, 0, String(a), 34, RA[1]); yazi(g, 0, 24, turAd(a) + ' sayı', 17, '#5B6C93'); });
    const etC = S.e(470, y + 62, function (g) { yazi(g, 0, 0, String(c), 34, RC[1]); yazi(g, 0, 24, turAd(c) + ' sayı', 17, '#5B6C93'); });
    const arti = S.yazi(320, y + 12, '+', 40, '#5B6C93'), t = a + c, RT = tekMi(t) ? TEK : CIFT;
    const sonuc = S.e(320, y + 72, function (g) { yazi(g, 0, 0, a + ' + ' + c + ' = ' + t, 34, '#22305A'); svgEl('rect', { x: -62, y: 12, width: 124, height: 32, rx: 16, fill: RT[0], stroke: RT[1], 'stroke-width': 2.5 }, g); yazi(g, 0, 34, turAd(t) + ' sayı', 19, RT[1]); });
    const hal = [aNok, cNok].filter(Boolean).map(function (e) { return S.e(e.x, e.y, function (g) { svgEl('circle', { cx: 0, cy: 0, r: 17, fill: 'none', stroke: '#E0392B', 'stroke-width': 3.5 }, g); }); });
    const A_ = buyuk(oku(a)), C_ = oku(c), ikiTek = ta && tc, karisik = ta !== tc;
    S.adim('Şimdi ' + oku(a) + ' ile ' + C_ + ' sayılarını toplayalım. Nesneleri ikişer ikişer dizdim.', a + ' ile ' + c + ' sayılarını toplayalım. Nesneler ikişer ikişer dizildi.', function () {
      gir(bs); A.forEach(function (e, i) { gir(e, 450, 200 + i * 150); }); C.forEach(function (e, i) { gir(e, 450, 500 + i * 150); });
      [aNok, aKes].forEach(function (e) { if (e) gir(e, 450, 200 + fa * 150); }); [cNok, cKes].forEach(function (e) { if (e) gir(e, 450, 500 + fc * 150); }); gir(etA, 500, 900); gir(etC, 500, 1100); gir(arti, 500, 1000);
    });
    S.adim(ikiTek ? 'İkisi de tek sayı. Her birinde bir nesne eşsiz kalmış.' : karisik ? (ta ? A_ : buyuk(C_)) + ' tek sayı: bir nesnesi eşsiz. ' + (ta ? buyuk(C_) : A_) + ' çift sayı: bütün nesnelerinin eşi var.' : 'İkisi de çift sayı. Bütün nesnelerin eşi var.',
      ikiTek ? 'İkisi de tek sayı. Her birinde bir nesne eşsiz.' : karisik ? (ta ? a : c) + ' tek sayı: bir nesnesi eşsiz. ' + (ta ? c : a) + ' çift sayı: bütün nesnelerinin eşi var.' : 'İkisi de çift sayı. Bütün nesnelerin eşi var.', function () { hal.forEach(function (e) { gir(e, 400); }); });
    S.adim('Grupları birleştirelim. ' + (ikiTek ? 'İki eşsiz nesne yan yana geldi ve birbirinin eşi oldu.' : karisik ? 'Eşsiz nesneye eş olacak başka nesne yok; yine eşsiz kaldı.' : 'Eşsiz kalan nesne yok.'), null, function () {
      hal.forEach(function (e) { cik(e, 300); }); cik(etA, 400); cik(etC, 400); cik(arti, 400);
      A.forEach(function (e, i) { git(e, xm0 + i * ad, y, 1100); }); C.forEach(function (e, i) { git(e, xm0 + (fa + i) * ad, y, 1100); });
      if (ikiTek) { git(aNok, xmT, y + 14, 1100); git(cNok, xmT, y - 14, 1100); cik(aKes, 500); cik(cKes, 500); gir(karma, 600, 1100); }
      else if (ta) { git(aNok, xmT, y + 14, 1100); git(aKes, xmT, y, 1100); } else if (tc) { git(cNok, xmT, y + 14, 1100); git(cKes, xmT, y, 1100); }
    });
    S.adim(A_ + ' ile ' + C_ + ' ' + oku(t) + ' eder. ' + buyuk(oku(t)) + ' ' + turAd(t) + ' sayıdır.', a + ' + ' + c + ' = ' + t + '. ' + t + ' ' + turAd(t) + ' sayıdır.', function () { gir(sonuc); });
    seritAdimi(S, [kuralSay, kuralYazi]);
  } };
}
turEkle('ttSonuc', 'MAT.3.1.6', function (r) {
  const buyukMu = r() < 0.35; let a, c;
  if (buyukMu) { a = r.int(12, 58); c = r.int(11, 99 - a); } else { a = r.int(2, 9); c = r.int(2, Math.min(9, 19 - a)); }
  const t = a + c, cumle = function (sonucTek, aTek, cTek) { return 'Toplam ' + (sonucTek ? 'tektir' : 'çifttir') + '; çünkü ' + a + ' ' + (aTek ? 'tek' : 'çift') + ', ' + c + ' ' + (cTek ? 'tek' : 'çift') + ' sayıdır.'; };
  const dogru = cumle(tekMi(t), tekMi(a), tekMi(c)), s = secenekKur(r, dogru, [cumle(!tekMi(t), tekMi(a), tekMi(c)), cumle(tekMi(t) === tekMi(a), tekMi(a), !tekMi(c)), cumle(tekMi(t), !tekMi(a), !tekMi(c))]);
  return { q: a + ' + ' + c + ' toplamı için hangisi doğrudur?', opts: s.opts, ans: s.ans, uzun: true, grp: tekMi(a) === tekMi(c) ? 'ayni' : 'farkli', ust: buyukMu ? 100 : 20,
    why: a + ' ' + turAd(a) + ', ' + c + ' ' + turAd(c) + ' sayıdır. ' + (tekMi(a) === tekMi(c) ? 'Aynı türden iki sayının toplamı çifttir' : 'Bir tek ile bir çift sayının toplamı tektir') + ': ' + a + ' + ' + c + ' = ' + t + '.' };
});
turEkle('ttModel', 'MAT.3.1.6', function (r) {
  const NES = [['bilye', 'bilyesi'], ['boncuk', 'boncuğu'], ['ceviz', 'cevizi'], ['düğme', 'düğmesi'], ['kalem', 'kalemi']], AD = [["Elif'in", "Can'ın"], ["Zeynep'in", "Mert'in"], ["Defne'nin", "Ali'nin"], ["Ada'nın", "Emir'in"]], n = r.pick(NES), k = r.pick(AD);
  const a = r.int(3, 9), c = r.int(3, Math.min(9, 19 - a)), t = a + c, kalan = t % 2, s = secenekKur(r, kalan ? '1' : 'Hiç kalmaz', ['1', 'Hiç kalmaz', '2', '3'].filter(function (x) { return x !== (kalan ? '1' : 'Hiç kalmaz'); }));
  return { q: k[0] + ' ' + a + ' ' + n[1] + ', ' + k[1] + ' ' + c + ' ' + n[1] + ' var. Hepsini bir araya getirip ikişer ikişer eşleştiriyorlar. Eşi olmayan kaç ' + n[0] + ' kalır?', opts: s.opts, ans: s.ans, grp: tekMi(a) === tekMi(c) ? 'ayni' : 'farkli', ust: 20,
    why: a + ' ' + turAd(a) + ', ' + c + ' ' + turAd(c) + ' sayıdır; toplam ' + t + ' eder. ' + (kalan ? t + ' tek sayı olduğu için 1 ' + n[0] + ' eşsiz kalır.' : t + ' çift sayı olduğu için eşsiz ' + n[0] + ' kalmaz: Hiç kalmaz.') };
});
turEkle('ttHangi', 'MAT.3.1.6', function (r) {
  const tekIste = r() < 0.5, buyukMu = r() < 0.3, cift_ = function (tek) {
    for (let g = 0; g < 200; g++) { const a = buyukMu ? r.int(11, 60) : r.int(2, 9), c = buyukMu ? r.int(11, 99 - a) : r.int(2, Math.min(9, 19 - a)); if (tekMi(a + c) === tek) return [a, c]; } return tek ? [3, 4] : [3, 5];
  };
  const d = cift_(tekIste), yan = [], gor = {}; gor[d.join('+')] = 1; let g = 0;
  while (yan.length < 3 && g++ < 300) { const x = cift_(!tekIste), k = x.join('+'); if (!gor[k] && !gor[x[1] + '+' + x[0]]) { gor[k] = 1; yan.push(x); } }
  const yaz = function (x) { return x[0] + ' + ' + x[1]; }, s = secenekKur(r, yaz(d), yan.map(yaz));
  return { q: 'Aşağıdaki toplamlardan hangisinin sonucu ' + (tekIste ? 'tek' : 'çift') + ' sayıdır?', opts: s.opts, ans: s.ans, grp: 'kural', ust: buyukMu ? 100 : 20,
    why: yaz(d) + ' işleminde ' + d[0] + ' ' + turAd(d[0]) + ', ' + d[1] + ' ' + turAd(d[1]) + ' sayıdır. ' + (tekIste ? 'Bir tek ile bir çift sayının toplamı tektir' : 'Aynı türden iki sayının toplamı çifttir') + ': ' + yaz(d) + ' = ' + (d[0] + d[1]) + '.' };
});
turEkle('ttTamamla', 'MAT.3.1.6', function (r) {
  const a = r.int(2, 9), tekIste = r() < 0.5, gerekTek = tekMi(a) !== tekIste, uygun = [], uymaz = [];
  for (let x = 1; x <= Math.min(10, 19 - a); x++) (tekMi(x) === gerekTek ? uygun : uymaz).push(x);
  const d = r.pick(uygun), s = secenekKur(r, d, uymaz);
  return { q: a + ' ile aşağıdaki sayılardan hangisinin toplamı ' + (tekIste ? 'tek' : 'çift') + ' sayıdır?', opts: s.opts, ans: s.ans, grp: 'kural', ust: 20,
    why: a + ' ' + turAd(a) + ' sayıdır. Toplamın ' + (tekIste ? 'tek' : 'çift') + ' olması için öteki sayı ' + (gerekTek ? 'tek' : 'çift') + ' olmalıdır: ' + a + ' + ' + d + ' = ' + (a + d) + '.' };
});
const TT_KURAL = { tt: 'İki tek sayının toplamı çifttir', cc: 'İki çift sayının toplamı çifttir', tc: 'Bir tek ile bir çift sayının toplamı tektir' };
const TT_YANLIS = ['İki tek sayının toplamı tektir', 'İki çift sayının toplamı tektir', 'Bir tek ile bir çift sayının toplamı çifttir'];
turEkle('ttOrnek', 'MAT.3.1.6', function (r) {
  const tip = r.pick(['tt', 'cc', 'tc']), orn = [], gor = {}; let g = 0;
  while (orn.length < 3 && g++ < 300) {
    let a = r.int(1, 9), c = r.int(1, Math.min(9, 19 - a));
    const uy = tip === 'tt' ? tekMi(a) && tekMi(c) : tip === 'cc' ? !tekMi(a) && !tekMi(c) : tekMi(a) !== tekMi(c);
    if (uy && !gor[a + '+' + c] && !gor[c + '+' + a]) { gor[a + '+' + c] = 1; orn.push(a + ' + ' + c + ' = ' + (a + c)); }
  }
  const s = secenekKur(r, TT_KURAL[tip], TT_YANLIS);
  return { q: orn.join(',  ') + '. Bu örneklere göre hangisi söylenebilir?', opts: s.opts, ans: s.ans, uzun: true, grp: 'kural', ust: 20, why: 'Örneklerin hepsinde ' + (tip === 'tt' ? 'iki tek sayı toplanmış ve sonuç çift çıkmıştır' : tip === 'cc' ? 'iki çift sayı toplanmış ve sonuç çift çıkmıştır' : 'bir tek ile bir çift sayı toplanmış ve sonuç tek çıkmıştır') + '. ' + TT_KURAL[tip] + '.' };
});
turEkle('ttKac', 'MAT.3.1.6', function (r) {
  const tekIste = r() < 0.5, kac = r.int(1, 3), l = [], gor = {}; let g = 0;
  while (l.length < 4 && g++ < 600) {
    const a = r.int(2, 9), c = r.int(2, Math.min(9, 19 - a)), uy = tekMi(a + c) === tekIste, uyan = l.filter(function (x) { return x[2]; }).length;
    if (gor[a + '+' + c] || gor[c + '+' + a] || (uy && uyan >= kac) || (!uy && l.length - uyan >= 4 - kac)) continue;
    gor[a + '+' + c] = 1; l.push([a, c, uy]);
  }
  const kar = r.shuffle(l), say = kar.filter(function (x) { return x[2]; }).length, hepsi = r.shuffle([1, 2, 3, 4]);
  return { q: kar.map(function (x) { return x[0] + ' + ' + x[1]; }).join(',  ') + '. Bu toplamlardan kaç tanesinin sonucu ' + (tekIste ? 'tek' : 'çift') + ' sayıdır?', opts: hepsi.map(String), ans: hepsi.indexOf(say), grp: 'kural', ust: 20,
    why: 'Sonucu ' + (tekIste ? 'tek' : 'çift') + ' olanlar: ' + kar.filter(function (x) { return x[2]; }).map(function (x) { return x[0] + ' + ' + x[1] + ' = ' + (x[0] + x[1]); }).join(', ') + '. Toplam ' + say + ' tane.' };
});
turEkle('ttNeden', 'MAT.3.1.6', function (r) {
  const a = r.int(3, 9), c = r.int(3, Math.min(9, 19 - a)), ta = tekMi(a), tc = tekMi(c), t = a + c; let dogru, yan, q;
  if (ta && tc) { q = a + ' ile ' + c + ' toplanınca eşsiz nesne kalmıyor. Bunun nedeni hangisidir?'; dogru = 'İki sayının eşsiz nesneleri birbirinin eşi olur.'; yan = [a + ' ve ' + c + ' çift sayıdır.', a + ' sayısında eşsiz nesne yoktur.', 'Toplam tek sayıdır.']; }
  else if (ta !== tc) { const tk = ta ? a : c, cf = ta ? c : a; q = a + ' ile ' + c + ' toplanınca 1 nesne eşsiz kalıyor. Bunun nedeni hangisidir?'; dogru = tk + ' sayısının eşsiz nesnesine eş olacak nesne ' + cf + ' sayısında yoktur.'; yan = [a + ' ve ' + c + ' tek sayıdır.', cf + ' sayısında bir nesne eşsizdir.', 'Toplam çift sayıdır.']; }
  else { q = a + ' ile ' + c + ' toplanınca eşsiz nesne kalmıyor. Bunun nedeni hangisidir?'; dogru = 'İki sayıda da eşsiz nesne yoktur.'; yan = [a + ' ve ' + c + ' tek sayıdır.', c + ' sayısında bir nesne eşsizdir.', 'Toplam tek sayıdır.']; }
  const s = secenekKur(r, dogru, yan);
  return { q: q, opts: s.opts, ans: s.ans, uzun: true, grp: ta === tc ? 'ayni' : 'farkli', ust: 20, why: a + ' ' + turAd(a) + ', ' + c + ' ' + turAd(c) + ' sayıdır; ' + a + ' + ' + c + ' = ' + t + '. ' + dogru };
});
konu({ id: 'm3-1-6', sinif: 3, ders: 'mat', birim: 0, ad: 'Tek ve çift sayıların toplamı', cikti: 'MAT.3.1.6',
  bolumler: ['Aynı türden iki sayı', 'Bir tek, bir çift', 'Kural ve toplamadan bilme'],
  sahneler: [
    sEsToplam(0, 'Çift + çift', 4, 6, 'Çift ile çiftin toplamı çifttir.', 'Çift + çift = çift'),
    sEsToplam(0, 'Tek + tek', 5, 7, 'Tek ile tekin toplamı da çifttir; çünkü iki eşsiz nesne birbirinin eşi olur.', 'Tek + tek = çift'),
    sYazi(0, 'Başka örnekler', [
      ['Merhaba! Bulduğumuz kuralı başka sayılarla sınayalım.', null],
      ['İki ile sekiz on eder. Altı ile altı on iki eder. İkisi de çift artı çift; sonuçlar çift.', '2 + 8 = 10,  6 + 6 = 12', { renk: CIFT[1] }, '2 + 8 = 10 ve 6 + 6 = 12: çift + çift, sonuç çift.'],
      ['Üç ile dokuz on iki eder. Bir ile yedi sekiz eder. İkisi de tek artı tek; sonuçlar yine çift.', '3 + 9 = 12,  1 + 7 = 8', { renk: TEK[1] }, '3 + 9 = 12 ve 1 + 7 = 8: tek + tek, sonuç yine çift.']
    ], ['Toplanan iki sayı aynı türdense toplam çifttir.', 'Aynı tür + aynı tür = çift']),
    sEsToplam(1, 'Tek + çift', 3, 4, 'Bir tek ile bir çift sayının toplamı tektir; çünkü bir nesne eşsiz kalır.', 'Tek + çift = tek'),
    sYazi(1, 'Sıra değişse de', [
      ['Önce çift, sonra tek sayı gelse de sonuç değişmez.', null],
      ['Altı ile beş on bir eder: çift artı tek, sonuç tek.', '6 + 5 = 11', { renk: TEK[1] }, '6 + 5 = 11: çift + tek, sonuç tek.'],
      ['İki ile yedi dokuz eder: yine tek.', '2 + 7 = 9', { renk: TEK[1] }, '2 + 7 = 9: yine tek.'],
      ['Dokuz ile dört on üç eder: tek artı çift, sonuç tek.', '9 + 4 = 13', { renk: TEK[1] }, '9 + 4 = 13: tek + çift, sonuç tek.']
    ], ['Toplananlardan biri tek, öteki çiftse toplam tektir.', 'Farklı türler: toplam tek']),
    sKart(2, 'Üç kural', [
      ['Şimdi öğrendiklerimizi bir araya getirelim. Çift ile çiftin toplamı çifttir.', 'Çift + çift = çift  (örnek: 4 + 6 = 10)', 'Çift ile çiftin toplamı çifttir.'],
      ['Tek ile tekin toplamı çifttir.', 'Tek + tek = çift  (örnek: 5 + 7 = 12)'],
      ['Tek ile çiftin toplamı tektir.', 'Tek + çift = tek  (örnek: 3 + 4 = 7)']
    ], ['Kısaca: türler aynıysa toplam çift, farklıysa tektir.', 'Aynı tür: çift · Farklı tür: tek']),
    sYazi(2, 'Toplamadan bilelim', [
      ['Büyük sayılarda da kural aynıdır. Toplamayı yapmadan sonucun tek mi çift mi olacağını söyleyebiliriz.', '35 + 48', { boy: 40 }, 'Büyük sayılarda da kural aynıdır.'],
      ['Otuz beşin birler basamağı beş: tek sayı. Kırk sekizin birler basamağı sekiz: çift sayı.', '35 tek sayı · 48 çift sayı', { renk: '#5B6C93' }, '35 tek sayı (birler basamağı 5), 48 çift sayı (birler basamağı 8).'],
      ['Tek ile çiftin toplamı tektir. Öyleyse sonuç tek olmalı.', 'tek + çift = tek', { renk: TEK[1] }],
      ['Kontrol edelim: otuz beş, kırk sekiz daha seksen üç eder. Seksen üç gerçekten tek sayı.', '35 + 48 = 83', { boy: 34, renk: TEK[1] }, 'Kontrol: 35 + 48 = 83. 83 tek sayıdır.']
    ], ['Önce toplananlara bak: tek mi, çift mi?', 'Önce toplananların türüne bak']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Tek sayıda bir nesne eşsiz kalır; çift sayıda herkesin eşi vardır.', 'Tek sayıda 1 nesne eşsizdir; çift sayıda eşsiz nesne yoktur.', 'Tek sayıda bir nesne eşsiz kalır; çift sayıda herkesin eşi vardır.'],
      ['İki tek sayı toplanınca eşsiz iki nesne eş olur; toplam çift çıkar.', 'Tek + tek: iki eşsiz nesne eş olur → çift'],
      ['Bir tek ile bir çift toplanınca bir nesne yine eşsiz kalır; toplam tek çıkar.', 'Tek + çift: bir nesne eşsiz kalır → tek'],
      ['Çift ile çift toplanınca eşsiz nesne olmaz; toplam çift çıkar.', 'Çift + çift: eşsiz nesne yok → çift']
    ])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function (buyukMu) {
      const l = [], gor = {}; let g = 0;
      while (l.length < 6 && g++ < 400) {
        const a = buyukMu ? r.int(12, 55) : r.int(2, 9), c = buyukMu ? r.int(11, 99 - a) : r.int(2, Math.min(9, 19 - a)), tek = tekMi(a + c);
        if (l.filter(function (x) { return x.grup === (tek ? 0 : 1); }).length >= 3 || gor[a + '+' + c]) continue; gor[a + '+' + c] = 1;
        l.push({ ad: a + ' + ' + c, grup: tek ? 0 : 1, neden: a + ' ' + turAd(a) + ', ' + c + ' ' + turAd(c) + ' sayıdır. ' + (tek ? 'Bir tek ile bir çift sayının toplamı tektir.' : 'Aynı türden iki sayının toplamı çifttir.') });
      }
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Her toplamın sonucu tek mi, çift mi? Toplamayı yapmadan, toplanan sayıların türüne bakarak karar ver.', gruplar: ['Tek', 'Çift'], ogeler: tur(false), tebrik: 'Harika! Toplananlara baktın: türler aynıysa toplam çift, farklıysa tek.' },
      { yonerge: 'Bir tur daha. Toplananların türü aynı mı, farklı mı?', gruplar: ['Tek', 'Çift'], ogeler: tur(false), tebrik: 'Doğru! Kuralı çok iyi kullanıyorsun.' },
      { yonerge: 'Şimdi daha büyük sayılar var. Yalnızca birler basamağına bak: her sayı tek mi, çift mi?', ses: 'Şimdi daha büyük sayılar var. Yalnızca birler basamağına bak.', gruplar: ['Tek', 'Çift'], ogeler: tur(true), tebrik: 'Harika! Büyük sayılarda da birler basamağına bakmak yetti.' }
    ];
  }),
  turler: ['ttSonuc', 'ttModel', 'ttHangi', 'ttTamamla', 'ttOrnek', 'ttKac', 'ttNeden'],
  soru: function (b) {
    const t = b === 0 ? ['ttModel', 'ttNeden', 'ttSonuc'] : b === 1 ? ['ttModel', 'ttNeden', 'ttSonuc'] : ['ttHangi', 'ttTamamla', 'ttOrnek', 'ttKac', 'ttSonuc'];
    for (let g = 0; g < 400; g++) { const q = soruUret(t[g % t.length], Math.floor(Math.random() * 1e9) + 1); if (b === 2 || (q.ust === 20 && q.grp === (b === 0 ? 'ayni' : 'farkli'))) return q; }
    return soruUret('ttHangi', 7);
  }
});

/* ================= MAT.3.1.7 Sayı ve şekil örüntüleri ================= */
function orDizi(bas, fark, n) { const d = []; for (let i = 0; i < n; i++) d.push(bas + i * fark); return d; }
function orSec(r) {
  for (let g = 0; g < 300; g++) {
    const artan = r() < 0.6, k = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 20, 25, 50, 100]), n = 5;
    const bas = artan ? r.int(1, 12) * (k >= 20 ? 10 : 1) + (k >= 20 ? 0 : r.int(0, 40)) : r.int(k * (n + 1), Math.min(990, k * (n + 1) + 300));
    const d = orDizi(bas, artan ? k : -k, n + 1); if (d[n] >= 1 && d[n] <= 1000 && d[0] >= 1 && d[0] <= 1000) return { d: d, k: k, artan: artan };
  }
  return { d: [3, 6, 9, 12, 15, 18], k: 3, artan: true };
}
function orKuralYaz(o) { return 'her adımda ' + o.k + (o.artan ? ' artıyor' : ' azalıyor'); }
turEkle('orSonraki', 'MAT.3.1.7', function (r) {
  const o = orSec(r), d = o.d, c = d[5], s = sayiSecenek(r, c, [c + o.k, c - o.k, d[4] + (o.artan ? 1 : -1) * (o.k + 1), c + 10, c - 10, d[4]], 1, 1000);
  return { q: d.slice(0, 5).join(', ') + ', ▢  Bu örüntüde ▢ yerine hangi sayı gelmelidir?', ses: d.slice(0, 5).join(', ') + '. Bu örüntüde sıradaki sayı hangisidir?', opts: s.opts, ans: s.ans, kanit: { d: d.slice(0, 5), c: c },
    why: 'Sayılar ' + orKuralYaz(o) + '. ' + d[4] + (o.artan ? ' + ' : ' − ') + o.k + ' = ' + c + '.' };
});
turEkle('orEksik', 'MAT.3.1.7', function (r) {
  const o = orSec(r), d = o.d.slice(0, 5), i = r.int(1, 3), c = d[i], g = d.map(function (v, j) { return j === i ? '▢' : v; }), s = sayiSecenek(r, c, [c + 1, c - 1, c + o.k, c - o.k, c + 10, c - 10].filter(function (x) { return d.indexOf(x) < 0; }), 1, 1000);
  return { q: g.join(', ') + '  Bu örüntüde ▢ yerine hangi sayı gelmelidir?', ses: 'Bu örüntüde eksik olan sayı hangisidir?', opts: s.opts, ans: s.ans, kanit: { d: d, i: i },
    why: 'Sayılar ' + orKuralYaz(o) + '. ' + d[i - 1] + (o.artan ? ' + ' : ' − ') + o.k + ' = ' + c + '; sonraki sayı da ' + d[i + 1] + ' olur.' };
});
turEkle('orKural', 'MAT.3.1.7', function (r) {
  const o = orSec(r), d = o.d.slice(0, 5), yaz = function (k, artan) { return 'Her adımda ' + k + (artan ? ' artıyor' : ' azalıyor'); };
  const s = secenekKur(r, yaz(o.k, o.artan), [yaz(o.k, !o.artan), yaz(o.k + 1, o.artan), yaz(Math.max(1, o.k - 1), o.artan), yaz(o.k + 2, o.artan)]);
  return { q: d.join(', ') + '  Bu örüntünün kuralı hangisidir?', ses: 'Bu örüntünün kuralı hangisidir?', opts: s.opts, ans: s.ans, uzun: false, kanit: { d: d },
    why: 'Komşu sayıların farkına bakarız: ' + d[0] + ' ile ' + d[1] + ' arasındaki fark ' + o.k + '. Sayılar ' + (o.artan ? 'büyüdüğü' : 'küçüldüğü') + ' için kural: her adımda ' + o.k + (o.artan ? ' artıyor.' : ' azalıyor.') };
});
turEkle('orYanlis', 'MAT.3.1.7', function (r) {
  const o = orSec(r), d = o.d.slice(0, 5), i = r.int(1, 3), kay = r.pick([1, 2, -1, -2].filter(function (x) { return Math.abs(x) !== o.k; })), bozuk = d.slice(); bozuk[i] = d[i] + kay;
  const s = secenekKur(r, bozuk[i], bozuk.filter(function (v, j) { return j !== i; }));
  return { q: bozuk.join(', ') + '  Bu dizide bir sayı örüntünün kuralına uymuyor. Hangisi?', ses: 'Bu dizide bir sayı örüntünün kuralına uymuyor. Hangisi?', opts: s.opts, ans: s.ans, kanit: { d: bozuk, k: o.k, artan: o.artan },
    why: 'Kural: ' + orKuralYaz(o) + '. ' + d[i - 1] + ' sayısından sonra ' + d[i] + ' gelmeliydi; ' + bozuk[i] + ' kurala uymuyor.' };
});
turEkle('orAdim', 'MAT.3.1.7', function (r) {
  const bas = r.int(1, 6), k = r.int(2, 6), d = orDizi(bas, k, 6), hedef = r.int(5, 6), NES = r.pick(['kare', 'kibrit çöpü', 'boncuk', 'küp', 'pul']), c = d[hedef - 1];
  const s = sayiSecenek(r, c, [c + k, c - k, c + 1, c - 1, d[2] + hedef], 1, 200);
  return { q: 'Bir şekil örüntüsünün 1. adımında ' + d[0] + ', 2. adımında ' + d[1] + ', 3. adımında ' + d[2] + ' ' + NES + ' vardır. Örüntü aynı kuralla sürerse ' + hedef + '. adımda kaç ' + NES + ' olur?', opts: s.opts, ans: s.ans, uzun: false, kanit: { bas: bas, k: k, hedef: hedef },
    why: 'Her adımda ' + k + ' ' + NES + ' ekleniyor: ' + d.slice(0, hedef).join(', ') + '. ' + hedef + '. adımda ' + c + ' ' + NES + ' olur.' };
});
turEkle('orKacinci', 'MAT.3.1.7', function (r) {
  const bas = r.int(2, 20), k = r.int(2, 9), d = orDizi(bas, k, 6), i = r.int(4, 6), hepsi = r.shuffle([3, 4, 5, 6]);
  return { q: d[0] + ', ' + d[1] + ', ' + d[2] + ', … biçiminde süren örüntüde ' + d[i - 1] + ' sayısı kaçıncı adımdadır?', opts: hepsi.map(function (x) { return x + '. adım'; }), ans: hepsi.indexOf(i), kanit: { bas: bas, k: k, i: i },
    why: 'Sayılar her adımda ' + k + ' artıyor: ' + d.slice(0, i).join(', ') + '. ' + d[i - 1] + ' sayısı ' + i + '. adımdadır.' };
});
/* tekrar eden şekil örüntüsü: resimli soru */
function orSekilSvg(dizi, soruVar) {
  const n = dizi.length + (soruVar ? 1 : 0), w = 58, W = n * w + 12; let s = '<svg viewBox="0 0 ' + W + ' 76" role="img" aria-label="Şekil örüntüsü">';
  dizi.forEach(function (x, i) { s += mkSekilSvg(x[0], 6 + i * w + w / 2, 38, 21, x[1]); });
  if (soruVar) s += '<rect x="' + (6 + dizi.length * w + 5) + '" y="12" width="' + (w - 10) + '" height="52" rx="12" fill="#FFF3C4" stroke="#C98A00" stroke-width="3"/><text x="' + (6 + dizi.length * w + w / 2) + '" y="49" font-size="30" text-anchor="middle" fill="#8A6400" style="font-family:var(--f-display);font-weight:800">?</text>';
  return s + '</svg>';
}
turEkle('orSekil', 'MAT.3.1.7', function (r) {
  const tipler = r.shuffle(['daire', 'kare', 'ucgen', 'yildiz']), renkler = r.shuffle(['mavi', 'turuncu', 'yesil', 'mor']), kalip = r.pick([[0, 1], [0, 1, 1], [0, 0, 1], [0, 1, 2], [0, 1, 0, 2]]), uz = r.int(kalip.length + 2, Math.min(8, kalip.length * 2 + 2));
  const dizi = []; for (let i = 0; i < uz; i++) dizi.push([tipler[kalip[i % kalip.length]], renkler[kalip[i % kalip.length]]]);
  const c = tipler[kalip[uz % kalip.length]], s = secenekKur(r, MK_SEKIL_AD[c], ['daire', 'kare', 'ucgen', 'yildiz'].filter(function (x) { return x !== c; }).map(function (x) { return MK_SEKIL_AD[x]; }));
  const birim = kalip.map(function (k) { return MK_SEKIL_AD[tipler[k]].toLocaleLowerCase('tr'); });
  return { q: 'Şekil örüntüsünde soru işaretinin yerine hangi şekil gelmelidir?', svg: orSekilSvg(dizi, true), gk: dizi.map(function (x) { return x[0].charAt(0); }).join(''), opts: s.opts, ans: s.ans, kanit: { dizi: dizi.map(function (x) { return x[0]; }), kalip: kalip.length },
    why: 'Örüntüde "' + birim.join(', ') + '" bölümü tekrar ediyor. Sıradaki şekil ' + MK_SEKIL_AD[c].toLocaleLowerCase('tr') + ' olur.' };
});
/* büyüyen şekil örüntüsü: adım adım kare kuleleri */
function sBuyuyen(b, baslik) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), adimE = [], et = [], xs = [90, 220, 365, 525];
    for (let a = 1; a <= 4; a++) {
      adimE.push(S.e(xs[a - 1], 232, function (g) { for (let i = 0; i < a; i++) for (let j = 0; j < 2; j++) svgEl('rect', { x: (i - a / 2) * 26, y: -j * 26 - 26, width: 23, height: 23, rx: 5, fill: i === a - 1 && a > 1 ? '#FFC61A' : '#2F7BFF', stroke: '#FFFFFF', 'stroke-width': 2 }, g); }));
      et.push(S.e(xs[a - 1], 268, function (g) { yazi(g, 0, 0, a + '. adım', 17, '#5B6C93'); yazi(g, 0, 26, String(a * 2), 26, '#22305A'); }));
    }
    S.adim('Şekiller de örüntü oluşturur. Birinci adımda iki kare var.', 'Şekiller de örüntü oluşturur. 1. adımda 2 kare var.', function () { gir(bs); gir(adimE[0]); gir(et[0], 500, 300); });
    S.adim('İkinci adımda dört kare var. Yanına iki kare daha eklenmiş.', '2. adımda 4 kare var: 2 kare eklenmiş.', function () { gir(adimE[1]); gir(et[1], 500, 300); });
    S.adim('Üçüncü adımda altı, dördüncü adımda sekiz kare var. Sarı kareler her adımda eklenenleri gösteriyor.', '3. adımda 6, 4. adımda 8 kare var. Sarı kareler eklenenleri gösteriyor.', function () { gir(adimE[2]); gir(et[2], 500, 300); gir(adimE[3], 650, 900); gir(et[3], 500, 1200); });
    S.adim('Kare sayıları iki, dört, altı, sekiz. Kural: her adımda iki kare ekleniyor. Beşinci adımda on kare olur.', 'Kare sayıları: 2, 4, 6, 8. Kural: her adımda 2 kare ekleniyor. 5. adımda 10 kare olur.');
    seritAdimi(S, ['Şekil örüntüsünde her adımda neyin değiştiğine bakarız.', 'Her adımda ne ekleniyor?']);
  } };
}
konu({ id: 'm3-1-7', sinif: 3, ders: 'mat', birim: 0, ad: 'Sayı ve şekil örüntüleri', cikti: 'MAT.3.1.7',
  bolumler: ['Örüntü ve kural', 'Sayı örüntüleri', 'Şekil örüntüleri'],
  sahneler: [
    sDizi(0, 'Örüntü nedir?', { ogeler: ['@daire:mavi', '@kare:turuncu', '@daire:mavi', '@kare:turuncu', '@daire:mavi', '@kare:turuncu'], gizli: [5],
      giris: ['Merhaba! Bugün örüntüleri inceliyoruz. Şu şekillere bak: daire, kare, daire, kare, daire. Sırada hangisi var?', 'Merhaba! Bugün örüntüleri inceliyoruz. Daire, kare, daire, kare, daire… Sırada hangisi var?'],
      bul: ['Sırada kare var; çünkü daire ile kare hep aynı sırayla tekrar ediyor.', 'Sırada kare var: daire ile kare aynı sırayla tekrar ediyor.'],
      serit: ['Belli bir kurala göre dizilen şekil ya da sayılara örüntü denir.', 'Örüntü: kurala göre dizilenler'] }),
    sKart(0, 'Kuralı nasıl buluruz?', [
      ['Bir örüntünün kuralını bulmak için üç adım izleriz. Önce yan yana duran ögelere bakarız.', '1. Komşu ögelere bak: ne değişiyor?', 'Kuralı bulmak için önce yan yana duran ögelere bakarız.'],
      ['Sonra bir tahminde bulunuruz: artıyor mu, azalıyor mu, tekrar mı ediyor?', '2. Tahmin et: artıyor mu, azalıyor mu, tekrar mı ediyor?'],
      ['En sonunda tahminimizi öteki ögelerle sınarız. Hepsine uyuyorsa kuralı bulduk demektir.', '3. Tahminini bütün ögelerle sına.']
    ], ['Kural, örüntünün bütün ögelerine uymalıdır.', 'Kural her ögeye uymalı']),
    sDizi(1, 'Artan sayı örüntüsü', { ogeler: ['4', '9', '14', '19', '24', '29'], gizli: [5], fark: '+5',
      giris: ['Şimdi sayılara bakalım: dört, dokuz, on dört, on dokuz, yirmi dört. Sıradaki sayı hangisi?', '4, 9, 14, 19, 24. Sıradaki sayı hangisi?'],
      kural: ['Komşu sayıların farkına bakalım. Dörtten dokuza beş artmış. Dokuzdan on dörde yine beş. Her adımda beş artıyor.', 'Komşu sayıların farkı hep 5: her adımda 5 artıyor.'],
      bul: ['Yirmi dörde beş eklersek yirmi dokuz eder.', '24 + 5 = 29'],
      serit: ['Sayılar aynı miktarda büyüyorsa artan örüntüdür.', 'Kural: her adımda 5 artıyor'] }),
    sDizi(1, 'Azalan sayı örüntüsü', { ogeler: ['60', '54', '48', '42', '36', '30'], gizli: [4, 5], fark: '−6',
      giris: ['Bu örüntüde sayılar küçülüyor: altmış, elli dört, kırk sekiz, kırk iki. Sonraki iki sayıyı bulalım.', '60, 54, 48, 42. Sonraki iki sayıyı bulalım.'],
      kural: ['Altmıştan elli dörde altı azalmış. Elli dörtten kırk sekize yine altı. Her adımda altı azalıyor.', 'Komşu sayıların farkı hep 6: her adımda 6 azalıyor.'],
      bul: ['Kırk ikiden altı çıkarırsak otuz altı, otuz altıdan altı çıkarırsak otuz eder.', '42 − 6 = 36 ve 36 − 6 = 30'],
      serit: ['Sayılar aynı miktarda küçülüyorsa azalan örüntüdür.', 'Kural: her adımda 6 azalıyor'] }),
    sDizi(1, 'Eksik sayıyı bulalım', { ogeler: ['7', '14', '21', '28', '35'], gizli: [2], fark: '+7',
      giris: ['Bazen eksik sayı ortadadır: yedi, on dört, boşluk, yirmi sekiz, otuz beş.', '7, 14, ▢, 28, 35. Eksik sayı ortada.'],
      kural: ['Yediden on dörde yedi artmış. Yirmi sekizden otuz beşe de yedi artmış. Kural: her adımda yedi artıyor.', 'Bilinen komşulara bakarız: her adımda 7 artıyor.'],
      bul: ['On dörde yedi eklersek yirmi bir eder. Sınayalım: yirmi bire yedi eklersek yirmi sekiz. Kural tuttu.', '14 + 7 = 21. Sınama: 21 + 7 = 28.'],
      serit: ['Bulduğumuz sayıyı bir sonraki sayıyla sınarız.', 'Bul, sonra sına'] }),
    sDizi(2, 'Tekrar eden şekil örüntüsü', { ogeler: ['@ucgen:yesil', '@kare:mor', '@kare:mor', '@ucgen:yesil', '@kare:mor', '@kare:mor', '@ucgen:yesil'], gizli: [6],
      giris: ['Şekil örüntülerinde tekrar eden bölümü ararız: üçgen, kare, kare; üçgen, kare, kare.', 'Üçgen, kare, kare; üçgen, kare, kare… Tekrar eden bölümü arayalım.'],
      bul: ['Tekrar eden bölüm "üçgen, kare, kare". Bölüm bittiğine göre sıradaki şekil yeniden üçgendir.', 'Tekrar eden bölüm: üçgen, kare, kare. Sıradaki şekil üçgen.'],
      serit: ['Tekrar eden bölümü bulunca örüntüyü sürdürebiliriz.', 'Tekrar eden bölümü bul'] }),
    sBuyuyen(2, 'Büyüyen şekil örüntüsü'),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Örüntü, bir kurala göre dizilen sayı ya da şekillerdir.', 'Örüntü: bir kurala göre dizilen sayılar ya da şekiller', 'Örüntü, bir kurala göre dizilen sayı ya da şekillerdir.'],
      ['Sayı örüntüsünde komşu sayıların farkına bakarız.', 'Sayı örüntüsü: komşu sayıların farkına bak'],
      ['Şekil örüntüsünde tekrar eden bölüme ya da her adımda eklenene bakarız.', 'Şekil örüntüsü: tekrar eden bölüme ya da eklenene bak'],
      ['Bulduğumuz kuralı bütün ögelerle sınarız.', 'Kuralı bulunca bütün ögelerle sına']
    ])
  ],
  dene: DeneSayi(function (r) {
    const a = orSec(r), b2 = orSec(r), c = orSec(r), i = 2, bas = r.int(2, 5), k = r.int(2, 4);
    return [
      { yonerge: 'Örüntünün kuralını bul ve sıradaki sayıyı tuşlarla yaz.', soru: a.d.slice(0, 5).join(', ') + ', ?', cevap: a.d[5], ipucu: 'Komşu sayıların farkına bak: ' + a.d[0] + ' ile ' + a.d[1] + ' arasında kaç var? Sayılar büyüyor mu, küçülüyor mu?', tebrik: 'Doğru! Sayılar ' + orKuralYaz(a) + ': ' + a.d[4] + (a.artan ? ' + ' : ' − ') + a.k + ' = ' + a.d[5] + '.' },
      { yonerge: 'Bu kez eksik sayı ortada. Kuralı bul, eksik sayıyı yaz.', soru: b2.d.slice(0, 5).map(function (v, j) { return j === i ? '?' : v; }).join(', '), cevap: b2.d[i], ipucu: 'Bilinen komşu sayılara bak: ' + b2.d[0] + ' ile ' + b2.d[1] + ' arasındaki fark kaç?', tebrik: 'Doğru! Sayılar ' + orKuralYaz(b2) + '; eksik sayı ' + b2.d[i] + '.' },
      { yonerge: 'Bu örüntüde iki adım ileriyi bul: soru işaretinin yerine gelen sayıyı yaz.', soru: c.d.slice(0, 4).join(', ') + ', …, ?', cevap: c.d[5], ipucu: 'Önce kuralı bul, sonra iki adım ilerle: ' + c.d[3] + ' sayısından sonra hangi sayı gelir, ondan sonra hangisi?', tebrik: 'Harika! ' + c.d[3] + ' sayısından sonra ' + c.d[4] + ', ondan sonra ' + c.d[5] + ' gelir.' },
      { yonerge: 'Şekil örüntüsü: 1. adımda ' + bas + ', 2. adımda ' + (bas + k) + ', 3. adımda ' + (bas + 2 * k) + ' kare var. 5. adımda kaç kare olur?', soru: '5. adımdaki kare sayısı: ?', cevap: bas + 4 * k, ipucu: 'Her adımda kaç kare ekleniyor? 4. ve 5. adımı sırayla bul.', tebrik: 'Doğru! Her adımda ' + k + ' kare ekleniyor: ' + orDizi(bas, k, 5).join(', ') + '.' }
    ];
  }),
  turler: ['orSonraki', 'orEksik', 'orKural', 'orYanlis', 'orAdim', 'orKacinci', 'orSekil'],
  bolumTur: [['orSekil', 'orKural'], ['orSonraki', 'orEksik', 'orYanlis'], ['orSekil', 'orAdim']]
});

/* ================= MAT.3.1.8 Nesne sayısını tahmin etme ================= */
/* n noktalı dağınık küme: onluk öbekler hâlinde yerleşir (her öbek 10 nokta) */
function thYerler(n, r, W, H) {
  const yer = [], obek = Math.ceil(n / 10), sut = Math.min(obek, obek <= 4 ? obek : 5), sat = Math.ceil(obek / sut);
  for (let o = 0; o < obek; o++) {
    const cx = W * ((o % sut) + 0.5) / sut, cy = H * (Math.floor(o / sut) + 0.5) / sat, adet = Math.min(10, n - o * 10);
    for (let i = 0; i < adet; i++) { const a = i * 2.4 + r() * 0.8, d = (i === 0 ? 0 : 11 + 5.5 * Math.sqrt(i)) + r() * 3; yer.push([cx + d * Math.cos(a), cy + d * Math.sin(a) * 0.86, o]); }
  }
  return yer;
}
function thSvg(n, seed) {
  const r = Rast(seed), W = 420, H = n > 50 ? 230 : 150, yer = thYerler(n, r, W, H), renk = ['#2F7BFF', '#F47230', '#18B77E', '#7A5AF8'][seed % 4];
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Sayılacak noktalar"><rect x="1.5" y="1.5" width="' + (W - 3) + '" height="' + (H - 3) + '" rx="16" fill="#fff" stroke="#C6D3EA" stroke-width="3"/>' + yer.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5.4" fill="' + renk + '"/>'; }).join('') + '</svg>';
}
function sTahmin(b, baslik, n, giris) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), r = Rast(n * 17 + 3), W = 560, H = 190, yer = thYerler(n, r, W, H), obek = Math.ceil(n / 10), tam = Math.floor(n / 10), yak = Math.round(n / 10) * 10;
    const noktalar = S.e(40, 62, function (g) { yer.forEach(function (p) { svgEl('circle', { cx: p[0], cy: p[1], r: 6.2, fill: '#2F7BFF' }, g); }); });
    const sut = Math.min(obek, obek <= 4 ? obek : 5), sat = Math.ceil(obek / sut), merkez = function (o) { return [40 + W * ((o % sut) + 0.5) / sut, 62 + H * (Math.floor(o / sut) + 0.5) / sat]; };
    const halka_ = function (o, renk, kalin) { const m = merkez(o); return S.e(m[0], m[1], function (g) { svgEl('ellipse', { cx: 0, cy: 0, rx: 40, ry: 36, fill: 'none', stroke: renk, 'stroke-width': kalin, 'stroke-dasharray': kalin > 3 ? '' : '6 5' }, g); }); };
    const ref = halka_(0, '#E0392B', 4), digerleri = []; for (let o = 1; o < tam; o++) digerleri.push(halka_(o, '#7A5AF8', 3));
    const refEt = S.e(merkez(0)[0], merkez(0)[1] - 44, function (g) { svgEl('rect', { x: -22, y: -15, width: 44, height: 24, rx: 12, fill: '#E0392B' }, g); yazi(g, 0, 3, '10', 17, '#FFFFFF'); });
    const sonuc = S.serit('Tahmin: yaklaşık ' + yak + '   ·   Sayım: ' + n, 304);
    S.adim(giris, null, function () { gir(bs); gir(noktalar, 800); });
    S.adim('Önce bir onluk grup belirleyelim. Kırmızı halkanın içinde on tane var. Bu bizim referansımız.', 'Önce bir onluk grup belirleriz: kırmızı halkada 10 tane var. Bu bizim referansımız.', function () { gir(ref); gir(refEt, 500, 300); });
    S.adim('Şimdi buna benzer kaç grup olduğuna bakalım ve onar onar sayalım: ' + orDizi(10, 10, tam).map(oku).join(', ') + '.' + (n % 10 >= 5 ? ' Artan noktalar da neredeyse bir grup kadar.' : n % 10 ? ' Geriye birkaç nokta kalıyor.' : ''), 'Buna benzer grupları onar onar sayarız: ' + orDizi(10, 10, tam).join(', ') + '.' + (n % 10 >= 5 ? ' Artan noktalar da neredeyse bir grup kadar.' : n % 10 ? ' Geriye birkaç nokta kalıyor.' : ''), function () { digerleri.forEach(function (e, i) { gir(e, 400, i * 420); }); });
    S.adim('Tahminim: yaklaşık ' + oku(yak) + '. Tek tek sayınca ' + oku(n) + ' çıkıyor. Tahminim gerçek sayıya yakın.', 'Tahmin: yaklaşık ' + yak + '. Tek tek sayınca ' + n + ' çıkıyor. Tahmin gerçek sayıya yakın.', function () { gir(sonuc); });
  } };
}
turEkle('thNokta', 'MAT.3.1.8', function (r) {
  const n = r.pick([2, 3, 4, 5, 6, 7, 8, 9]) * 10 + r.pick([-3, -2, -1, 0, 1, 2, 3]), yak = Math.round(n / 10) * 10, seed = r.int(1, 1e6);
  const s = secenekKur(r, yak, [yak - 20, yak + 20, yak + 40, yak - 40, yak + 30, yak - 30].filter(function (x) { return x >= 10 && x <= 100; }));
  return { q: 'Kutudaki noktaları tek tek saymadan tahmin et. Yaklaşık kaç nokta vardır?', svg: thSvg(n, seed), gk: n + '-' + seed, opts: s.opts, ans: s.ans, kanit: { n: n },
    why: 'Onluk grupları sayarsak yaklaşık ' + (yak / 10) + ' grup var: yaklaşık ' + yak + ' nokta. Tek tek sayınca ' + n + ' nokta çıkar.' };
});
turEkle('thYakin', 'MAT.3.1.8', function (r) {
  const n = r.int(22, 97), yak = Math.round(n / 10) * 10, NES = r.pick(['boncuk', 'fındık', 'bilye', 'düğme', 'ataş', 'fasulye']);
  const s = secenekKur(r, yak, [yak - 20, yak + 20, yak + 30, yak - 30, yak + 40, yak - 40].filter(function (x) { return x >= 10 && x <= 130; }));
  return { q: 'Bir kavanozda ' + n + ' ' + NES + ' vardır. Aşağıdaki tahminlerden hangisi gerçek sayıya en yakındır?', opts: s.opts, ans: s.ans, kanit: { n: n },
    why: n + ' sayısına en yakın tahmin ' + yak + ' olur; aralarındaki fark yalnızca ' + Math.abs(n - yak) + '.' };
});
turEkle('thFark', 'MAT.3.1.8', function (r) {
  const AD = r.pick(['Elif', 'Can', 'Zeynep', 'Mert', 'Defne', 'Emir']), th = r.int(2, 9) * 10, n = th + r.pick([-8, -7, -6, -4, -3, 3, 4, 6, 7, 8]), f = Math.abs(n - th), NES = r.pick(['kalem', 'kitap', 'bilye', 'ceviz']);
  const s = sayiSecenek(r, f, [f + 1, f - 1, f + 10, 10 - f, f + 2], 1, 100);
  return { q: AD + ' kutudaki ' + NES + ' sayısını ' + th + ' olarak tahmin etti. Sayınca ' + n + ' ' + NES + ' çıktı. Tahmin ile gerçek sayı arasındaki fark kaçtır?', opts: s.opts, ans: s.ans, kanit: { th: th, n: n },
    why: 'Büyük sayıdan küçük sayıyı çıkarırız: ' + Math.max(n, th) + ' − ' + Math.min(n, th) + ' = ' + f + '.' };
});
turEkle('thGrup', 'MAT.3.1.8', function (r) {
  const g = r.int(3, 9), NES = r.pick(['nokta', 'boncuk', 'fasulye', 'düğme']), c = g * 10, s = sayiSecenek(r, c, [c + 10, c - 10, g, g + 10, c + 20], 1, 200);
  return { q: 'Bir yığındaki ' + NES + ' sayısını tahmin etmek için önce 10 ' + NES + ' sayıp bir grup yaptık. Yığında bu gruba benzer yaklaşık ' + g + ' grup var. Tahminimiz kaç olur?', opts: s.opts, ans: s.ans, kanit: { g: g },
    why: g + ' onluk grup var: onar onar sayarız, ' + orDizi(10, 10, g).join(', ') + '. Tahmin yaklaşık ' + c + ' olur.' };
});
turEkle('thParca', 'MAT.3.1.8', function (r) {
  const y = r.int(2, 5) * 10, YER = r.pick([['Rafın', 'kitap'], ['Kavanozun', 'şeker'], ['Sepetin', 'ceviz'], ['Kutunun', 'boncuk']]), c = y * 2, s = sayiSecenek(r, c, [y, y + 10, c + 10, c - 10, y + 5], 1, 200);
  return { q: YER[0] + ' yarısında yaklaşık ' + y + ' ' + YER[1] + ' vardır. ' + YER[0] + ' tamamında yaklaşık kaç ' + YER[1] + ' vardır?', opts: s.opts, ans: s.ans, kanit: { y: y },
    why: 'Bütün, iki yarımdan oluşur. Öteki yarıda da yaklaşık ' + y + ' ' + YER[1] + ' vardır: ' + y + ' + ' + y + ' = ' + c + '.' };
});
turEkle('thKim', 'MAT.3.1.8', function (r) {
  const n = r.int(24, 96), AD = r.shuffle(['Ali', 'Ece', 'Can', 'Ada', 'Efe', 'Nil']).slice(0, 3), NES = r.pick(['şeker', 'boncuk', 'bilye', 'fındık']);
  let f = r.shuffle([r.int(1, 4), r.int(9, 15), r.int(20, 30)]), th = f.map(function (x, i) { return n + (r() < 0.5 && n - x > 5 ? -x : x); }), en = 0;
  th.forEach(function (t, i) { if (Math.abs(t - n) < Math.abs(th[en] - n)) en = i; });
  const s = secenekKur(r, AD[en], AD.filter(function (x, i) { return i !== en; }).concat(['Üçü de aynı yakınlıkta']));
  return { q: 'Kavanozda ' + n + ' ' + NES + ' vardır. ' + AD.map(function (a, i) { return a + ' ' + th[i]; }).join(', ') + ' olarak tahmin etti. Kimin tahmini gerçek sayıya en yakındır?', opts: s.opts, ans: s.ans, kanit: { n: n, th: th, ad: AD },
    why: 'Farklara bakarız: ' + AD.map(function (a, i) { return a + ' ' + Math.abs(th[i] - n); }).join(', ') + '. En küçük fark ' + AD[en] + ' adlı öğrencinin tahminindedir.' };
});
konu({ id: 'm3-1-8', sinif: 3, ders: 'mat', birim: 0, ad: 'Nesne sayısını tahmin etme', cikti: 'MAT.3.1.8',
  bolumler: ['Tahmin nedir?', 'Onluk gruplarla tahmin', 'Tahmini kontrol etme'],
  sahneler: [
    sKart(0, 'Tahmin nedir?', [
      ['Merhaba! Bugün nesneleri saymadan, yaklaşık kaç tane olduklarını söylemeyi öğreniyoruz. Buna tahmin denir.', 'Tahmin: saymadan, yaklaşık kaç tane olduğunu söylemek', 'Merhaba! Nesneleri saymadan, yaklaşık kaç tane olduklarını söylemeye tahmin denir.'],
      ['Tahmin ederken "yaklaşık" sözcüğünü kullanırız: yaklaşık kırk tane gibi.', 'Tahminde "yaklaşık" deriz: yaklaşık 40 tane'],
      ['Tahmin gerçek sayıyla aynı olmak zorunda değildir. Gerçek sayıya yakın olması yeterlidir.', 'İyi tahmin gerçek sayıya yakındır; aynı olması gerekmez.']
    ], ['Tahmin, gözümüzle yaptığımız yaklaşık bir sayımdır.', 'Tahmin = yaklaşık sayı']),
    sTahmin(0, 'Kaç nokta var?', 34, 'Şu noktalara bak. Tek tek saymak uzun sürer. Yaklaşık kaç tane olduğunu nasıl söyleriz?'),
    sKart(1, 'Tahmin stratejisi', [
      ['İyi bir tahmin için dört adım izleriz. Bir: on tane sayıp bir grup belirleriz. Buna referans grubu diyoruz.', '1. On tane say: bu senin referans grubun.', 'İyi bir tahmin için önce on tane sayıp bir referans grubu belirleriz.'],
      ['İki: buna benzer kaç grup olduğuna gözümüzle bakarız.', '2. Buna benzer kaç grup var? Gözünle bak.'],
      ['Üç: grupları onar onar sayarız.', '3. Grupları onar onar say.'],
      ['Dört: tahminimizi "yaklaşık" diyerek söyleriz.', '4. Tahminini "yaklaşık" diyerek söyle.']
    ]),
    sTahmin(1, 'Daha kalabalık bir küme', 58, 'Bu kez noktalar daha fazla. Aynı yolu izleyelim.'),
    sYazi(2, 'Tahmin iyi mi?', [
      ['Tahminimizin iyi olup olmadığını anlamak için nesneleri sayar ve tahminle karşılaştırırız.', null],
      ['Tahmin kırk, sayım kırk üç olsun. Aradaki fark yalnızca üç. Bu iyi bir tahmin.', 'Tahmin 40, sayım 43: fark 3 (yakın)', { renk: '#0A7A4F' }, 'Tahmin 40, sayım 43: fark yalnızca 3. İyi bir tahmin.'],
      ['Tahmin yirmi, sayım kırk üç olsaydı fark yirmi üç olurdu. Bu tahmin gerçek sayıdan uzak.', 'Tahmin 20, sayım 43: fark 23 (uzak)', { renk: '#B3261E' }, 'Tahmin 20, sayım 43: fark 23. Bu tahmin uzak.']
    ], ['Fark ne kadar küçükse tahmin o kadar iyidir.', 'Küçük fark = iyi tahmin']),
    sYazi(2, 'Parçadan bütüne', [
      ['Bazen bütünün bir parçasına bakarak tahmin yaparız.', null],
      ['Bir kavanozun yarısında yaklaşık yirmi beş fındık olsun.', 'Kavanozun yarısı: yaklaşık 25 fındık', { kutu: 'sari' }],
      ['Öteki yarısında da yaklaşık yirmi beş fındık vardır.', 'Öteki yarısı: yaklaşık 25 fındık', { kutu: 'sari' }],
      ['Öyleyse kavanozun tamamında yaklaşık elli fındık vardır.', 'Tamamı: 25 + 25 = yaklaşık 50 fındık', { kutu: 'yesil' }]
    ], ['Bütün, iki yarımdan oluşur: yarıyı iki kez sayarız.', 'Yarım + yarım = bütün']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Tahmin, saymadan yaklaşık kaç tane olduğunu söylemektir.', 'Tahmin: saymadan yaklaşık sayıyı söylemek', 'Tahmin, saymadan yaklaşık kaç tane olduğunu söylemektir.'],
      ['Onluk bir referans grubu belirler, benzer grupları onar onar sayarız.', 'Onluk referans grubu belirle, grupları onar say.'],
      ['Sonra sayar, tahminimizle karşılaştırırız.', 'Say ve tahmininle karşılaştır.'],
      ['Fark küçükse tahminimiz iyidir.', 'Fark küçükse tahmin iyidir.']
    ])
  ],
  dene: DeneSecim(function (r) {
    const tur = function (lo, hi, y) {
      const n = r.int(lo, hi) * 10 + r.pick([-2, -1, 0, 1, 2]), yak = Math.round(n / 10) * 10, s = secenekKur(r, yak, [yak - 20, yak + 20, yak + 40, yak - 40].filter(function (x) { return x >= 10 && x <= 120; }));
      return { yonerge: y, gorsel: thSvg(n, r.int(1, 99999)), soru: 'Yaklaşık kaç nokta var?', secenekler: s.opts, dogru: s.ans, ipucu: 'Önce on tanelik bir grup belirle. Buna benzer kaç grup var? Onar onar say.', tebrik: 'Doğru! Yaklaşık ' + (yak / 10) + ' onluk grup var. Tek tek sayınca ' + n + ' nokta çıkıyor; tahminin çok yakın.' };
    };
    return [tur(2, 3, 'Noktaları tek tek sayma. Onluk bir grup belirle, benzer grupları say ve en yakın tahmini seç.'), tur(4, 5, 'Bu kez noktalar biraz daha fazla. Yine onluk gruplarla tahmin et.'), tur(6, 7, 'Kalabalık bir küme. Grupları onar onar say.'), tur(8, 9, 'Son tur: en kalabalık küme. Acele etme, grupları say.')];
  }),
  turler: ['thNokta', 'thYakin', 'thFark', 'thGrup', 'thParca', 'thKim'],
  bolumTur: [['thNokta', 'thGrup'], ['thNokta', 'thGrup', 'thYakin'], ['thFark', 'thKim', 'thParca', 'thYakin']]
});
