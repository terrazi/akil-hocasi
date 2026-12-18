/* ===== 3. sınıf Matematik · 3. Tema — ters işlem, verilmeyeni bulma, parantez; çarpım tablosu ve çarpma =====
   MAT.3.2.2 (ters işlem, verilmeyen toplanan, parantez) · MAT.3.2.3 (çarpım tablosu, zihinden çarpma, tahmin) · MAT.3.2.4 (çarpma işlemi) */

/* ================= MAT.3.2.2 Ters işlem, verilmeyeni bulma, parantez ================= */
turEkle('trSaglama', 'MAT.3.2.2', function (r) {
  const v = ikiSayi(r, 112, 880, function (a, c) { return a + c < 1000 && a > c + 20; }) || [308, 216], a = v[0], c = v[1], T = a + c;
  if (r() < 0.5) { const d = a + ' + ' + c + ' = ' + T, s = secenekKur(r, d, [T + ' + ' + c + ' = ' + (T + c), T + ' − ' + (c + 10) + ' = ' + (T - c - 10), a + ' − ' + c + ' = ' + (a - c), T + ' + ' + a + ' = ' + (T + a)]); return { q: T + ' − ' + c + ' = ' + a + ' işleminin sağlaması hangi işlemle yapılır?', opts: s.opts, ans: s.ans, uzun: true, kanit: { a: a, c: c, t: 0 }, why: 'Çıkarmanın sağlaması toplama ile yapılır: fark ile çıkanı toplarız, eksileni buluruz. ' + d + '.' }; }
  const d = T + ' − ' + c + ' = ' + a, s = secenekKur(r, d, [T + ' + ' + c + ' = ' + (T + c), a + ' − ' + c + ' = ' + (a - c), T + ' + ' + a + ' = ' + (T + a), a + ' + ' + (c + 10) + ' = ' + (T + 10)]);
  return { q: a + ' + ' + c + ' = ' + T + ' işleminin sağlaması hangi işlemle yapılır?', opts: s.opts, ans: s.ans, uzun: true, kanit: { a: a, c: c, t: 1 }, why: 'Toplamanın sağlaması çıkarma ile yapılır: toplamdan toplananlardan birini çıkarırız, öteki toplananı buluruz. ' + d + '.' };
});
turEkle('trToplanan', 'MAT.3.2.2', function (r) {
  const v = ikiSayi(r, 105, 780, function (a, c) { return a + c < 1000; }) || [240, 340], a = v[0], c = v[1], T = a + c, sol = r() < 0.5, s = sayiSecenek(r, a, r.shuffle([a + 10, a - 10, a + 100, a - 100, T + c, a + 1, a - 1]), 1, 1500);
  return { q: (sol ? '▢ + ' + c : c + ' + ▢') + ' = ' + T + ' eşitliğinde ▢ yerine hangi sayı gelmelidir?', ses: (sol ? 'Hangi sayıya ' + c + ' eklenirse ' : c + ' sayısına hangi sayı eklenirse ') + T + ' eder?', opts: s.opts, ans: s.ans, kanit: { c: c, T: T }, why: 'Verilmeyen toplananı bulmak için toplamdan verilen toplananı çıkarırız: ' + T + ' − ' + c + ' = ' + a + '.' };
});
turEkle('trEksilen', 'MAT.3.2.2', function (r) {
  const v = ikiSayi(r, 105, 780, function (a, c) { return a + c < 1000; }) || [300, 120], f = v[0], c = v[1], a = f + c, s = sayiSecenek(r, a, r.shuffle([a + 10, a - 10, a + 100, a - 100, Math.abs(f - c), a + 1, a - 1]), 1, 1500);
  return { q: '▢ − ' + c + ' = ' + f + ' eşitliğinde ▢ yerine hangi sayı gelmelidir?', ses: 'Hangi sayıdan ' + c + ' çıkarılırsa ' + f + ' kalır?', opts: s.opts, ans: s.ans, kanit: { c: c, f: f }, why: 'Verilmeyen eksileni bulmak için fark ile çıkanı toplarız: ' + f + ' + ' + c + ' = ' + a + '.' };
});
turEkle('trCikan', 'MAT.3.2.2', function (r) {
  const v = ikiSayi(r, 105, 780, function (a, c) { return a + c < 1000; }) || [320, 180], f = v[0], c = v[1], a = f + c, s = sayiSecenek(r, c, r.shuffle([c + 10, c - 10, c + 100, c - 100, a + f, c + 1, c - 1]), 1, 1500);
  return { q: a + ' − ▢ = ' + f + ' eşitliğinde ▢ yerine hangi sayı gelmelidir?', ses: a + ' sayısından hangi sayı çıkarılırsa ' + f + ' kalır?', opts: s.opts, ans: s.ans, kanit: { a: a, f: f }, why: 'Verilmeyen çıkanı bulmak için eksilenden farkı çıkarırız: ' + a + ' − ' + f + ' = ' + c + '.' };
});
function prIfadeUret(r) {
  const t = r.int(0, 4), b = r.int(12, 60), c = r.int(11, 45); let a, ifade, ic, son, T;
  if (t === 0) { a = r.int(20, 90); ic = a + b; T = ic - c; if (T <= 0) return null; ifade = '(' + a + ' + ' + b + ') − ' + c; son = ic + ' − ' + c; }
  else if (t === 1) { a = b + c + r.int(5, 60); ic = b + c; T = a - ic; ifade = a + ' − (' + b + ' + ' + c + ')'; son = a + ' − ' + ic; }
  else if (t === 2) { if (b <= c) return null; a = b + r.int(5, 60); ic = b - c; T = a - ic; ifade = a + ' − (' + b + ' − ' + c + ')'; son = a + ' − ' + ic; }
  else if (t === 3) { a = b + r.int(5, 60); ic = a - b; T = ic + c; ifade = '(' + a + ' − ' + b + ') + ' + c; son = ic + ' + ' + c; }
  else { if (b <= c) return null; a = r.int(20, 90); ic = b - c; T = a + ic; ifade = a + ' + (' + b + ' − ' + c + ')'; son = a + ' + ' + ic; }
  return { ifade: ifade, ic: ic, son: son, T: T, a: a, b: b, c: c, t: t };
}
turEkle('trParantez', 'MAT.3.2.2', function (r) {
  let p = null, g = 0; while (!p && g++ < 50) p = prIfadeUret(r); if (!p) p = { ifade: '(40 + 25) − 15', ic: 65, son: '65 − 15', T: 50, a: 40, b: 25, c: 15, t: 0 };
  const yanlis = p.t === 1 ? p.a - p.b + p.c : p.t === 2 ? p.a - p.b - p.c : p.t === 0 ? p.a + p.b + p.c : p.t === 3 ? p.a - p.b - p.c : p.a + p.b + p.c;
  const s = sayiSecenek(r, p.T, [yanlis, p.T + 10, p.T - 10, p.T + 2, p.T - 2, p.T + 20].filter(function (x) { return x > 0; }), 1, 500);
  return { q: p.ifade + ' işleminin sonucu kaçtır?', opts: s.opts, ans: s.ans, kanit: { t: p.t }, why: 'Önce parantez içindeki işlem yapılır; parantezin içi ' + p.ic + ' eder. Sonra ' + p.son + ' = ' + p.T + '.' };
});
turEkle('trParantezYer', 'MAT.3.2.2', function (r) {
  const c = r.int(11, 30), b = c + r.int(5, 30), a = b + c + r.int(10, 50), x = a - b + c, y = a - (b + c), buyukIlk = r() < 0.5;
  const d = buyukIlk ? '(' + a + ' − ' + b + ') + ' + c : a + ' − (' + b + ' + ' + c + ')', s = sayiSecenek(r, x - y, r.shuffle([c, x, y, x - y + 10, 2 * c + 10, b - c].filter(function (q) { return q !== x - y; })), 1, 500);
  return { q: '(' + a + ' − ' + b + ') + ' + c + ' işleminin sonucu ile ' + a + ' − (' + b + ' + ' + c + ') işleminin sonucu arasındaki fark kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a, b: b, c: c }, why: 'Birinci işlem: ' + (a - b) + ' + ' + c + ' = ' + x + '. İkinci işlem: ' + a + ' − ' + (b + c) + ' = ' + y + '. Fark: ' + x + ' − ' + y + ' = ' + (x - y) + '. Parantezin yeri sonucu değiştirir.' };
});
turEkle('trAile', 'MAT.3.2.2', function (r) {
  const v = ikiSayi(r, 105, 780, function (a, c) { return a + c < 1000 && a !== c; }) || [245, 132], a = v[0], c = v[1], T = a + c;
  const y = r.pick([T + ' + ' + a + ' = ' + c, a + ' − ' + c + ' = ' + T, T + ' − ' + a + ' = ' + (c + 10), c + ' − ' + T + ' = ' + a]), s = secenekKur(r, y, [T + ' − ' + a + ' = ' + c, T + ' − ' + c + ' = ' + a, c + ' + ' + a + ' = ' + T]);
  return { q: a + ' + ' + c + ' = ' + T + ' olduğuna göre aşağıdaki eşitliklerden hangisi yanlıştır?', opts: s.opts, ans: s.ans, uzun: true, kanit: { a: a, c: c }, why: a + ', ' + c + ' ve ' + T + ' sayılarıyla doğru yazılabilen işlemler: ' + a + ' + ' + c + ' = ' + T + ', ' + c + ' + ' + a + ' = ' + T + ', ' + T + ' − ' + a + ' = ' + c + ' ve ' + T + ' − ' + c + ' = ' + a + '. "' + y + '" eşitliği yanlıştır.' };
});
konu({ id: 'm3-3-5', sinif: 3, ders: 'mat', birim: 2, ad: 'Ters işlem, verilmeyen sayı ve parantez', cikti: 'MAT.3.2.2',
  bolumler: ['Toplama ile çıkarma birbirinin tersidir', 'Verilmeyen sayıyı bulalım', 'Parantezli işlemler'],
  sahneler: [
    sYazi(0, 'Toplama ile çıkarma birbirinin tersidir', [
      ['Merhaba! Bugün toplama ile çıkarmanın birbirinin tersi olduğunu göreceğiz. İki yüz kırk beş ile yüz otuz ikiyi toplarsak üç yüz yetmiş yedi eder.', '245 + 132 = 377', { boy: 32 }],
      ['Toplamdan toplananlardan birini çıkarırsak öteki toplananı buluruz.', '377 − 132 = 245', { kutu: 'mavi' }],
      ['Öteki toplananı çıkarırsak bu kez ilkini buluruz.', '377 − 245 = 132', { kutu: 'turuncu' }],
      ['Bu yüzden toplama işleminin doğruluğunu çıkarma ile kontrol ederiz. Buna sağlama denir.', 'Toplamanın sağlaması çıkarma ile yapılır.', { kutu: 'yesil' }]
    ], ['Toplama ve çıkarma birbirinin ters işlemidir.', 'Toplama ↔ çıkarma']),
    sYazi(0, 'Çıkarmanın sağlaması', [
      ['Çıkarma işleminin sağlamasını toplama ile yaparız. Beş yüz yirmi dört eksi iki yüz on altı, üç yüz sekiz.', '524 − 216 = 308', { boy: 32 }],
      ['Fark ile çıkanı toplarız.', 'Fark + çıkan = eksilen', { kutu: 'sari' }],
      ['Üç yüz sekiz artı iki yüz on altı, beş yüz yirmi dört. Eksileni bulduk; işlemimiz doğru.', '308 + 216 = 524', { kutu: 'yesil' }]
    ], ['Sağlama, işlemin doğru olup olmadığını gösterir.', 'Fark + çıkan = eksilen']),
    sYazi(1, 'Verilmeyen toplananı bulalım', [
      ['Bazen toplananlardan biri verilmez. İki yüz kırka hangi sayıyı eklersek beş yüz seksen eder?', '240 + ▢ = 580', { boy: 32 }, 'İki yüz kırka hangi sayıyı eklersek beş yüz seksen eder?'],
      ['Ters işlem yaparız: toplamdan verilen toplananı çıkarırız.', '▢ = 580 − 240', { kutu: 'mavi' }, 'Toplamdan verilen toplananı çıkarırız.'],
      ['Beş yüz seksen eksi iki yüz kırk, üç yüz kırk.', '580 − 240 = 340', { kutu: 'turuncu' }],
      ['Kontrol edelim: iki yüz kırk artı üç yüz kırk, beş yüz seksen.', '240 + 340 = 580', { kutu: 'yesil' }]
    ], ['Verilmeyen toplanan, toplamdan öteki toplanan çıkarılarak bulunur.', 'Toplam − toplanan = öteki toplanan']),
    sYazi(1, 'Verilmeyen eksilen ve çıkan', [
      ['Hangi sayıdan yüz yirmi çıkarırsak üç yüz kalır? Verilmeyen eksileni bulmak için fark ile çıkanı toplarız.', '▢ − 120 = 300  →  300 + 120 = 420', { kutu: 'mavi' }, 'Verilmeyen eksileni bulmak için fark ile çıkanı toplarız: 300 + 120 = 420.'],
      ['Beş yüzden hangi sayıyı çıkarırsak üç yüz yirmi kalır? Verilmeyen çıkanı bulmak için eksilenden farkı çıkarırız.', '500 − ▢ = 320  →  500 − 320 = 180', { kutu: 'turuncu' }, 'Verilmeyen çıkanı bulmak için eksilenden farkı çıkarırız: 500 − 320 = 180.']
    ], ['Verilmeyen sayıyı ters işlem yaparak buluruz.', 'Ters işlem yap, verilmeyeni bul']),
    sYazi(2, 'Parantezli işlemler', [
      ['İçinde parantez olan işlemlerde önce parantezin içi yapılır. Parantez içinde kırk artı yirmi beş, eksi on beş.', '(40 + 25) − 15 = ?', { boy: 32 }, 'Parantezli işlemlerde önce parantezin içi yapılır.'],
      ['Önce parantezin içi: kırk artı yirmi beş, altmış beş.', '(40 + 25) = 65', { kutu: 'mavi' }, 'Önce parantezin içi: 40 + 25 = 65.'],
      ['Sonra kalan işlem: altmış beş eksi on beş, elli.', '65 − 15 = 50', { kutu: 'yesil' }]
    ], ['Parantez, hangi işlemin önce yapılacağını gösterir.', 'Önce parantezin içi']),
    sYazi(2, 'Parantezin yeri sonucu değiştirir', [
      ['Aynı sayılarla parantezi farklı yere koyalım. Seksen eksi otuz, artı yirmi.', '(80 − 30) + 20 = 50 + 20 = 70', { kutu: 'mavi' }, 'Parantez başta: 80 − 30 = 50, sonra 50 + 20 = 70.'],
      ['Şimdi parantezi sona koyalım: seksen eksi, parantez içinde otuz artı yirmi.', '80 − (30 + 20) = 80 − 50 = 30', { kutu: 'turuncu' }, 'Parantez sonda: 30 + 20 = 50, sonra 80 − 50 = 30.'],
      ['Sonuçlar farklı çıktı: yetmiş ve otuz. Bu yüzden parantezlere çok dikkat ederiz.', '70 ≠ 30', { boy: 32 }, 'Sonuçlar farklı: 70 ve 30.']
    ], ['Önce hep parantezin içindeki işlemi yaparız.', 'Parantezin yeri değişirse sonuç değişebilir']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Toplama ile çıkarma birbirinin ters işlemidir.', 'Toplama ↔ çıkarma: ters işlemler', 'Toplama ile çıkarma birbirinin ters işlemidir.'],
      ['Toplamanın sağlaması çıkarmayla, çıkarmanın sağlaması toplamayla yapılır.', 'Sağlama: ters işlemle kontrol'],
      ['Verilmeyen sayıyı ters işlemle buluruz.', 'Verilmeyen sayı: ters işlem yap'],
      ['Parantezli işlemlerde önce parantezin içi yapılır.', 'Önce parantezin içi']
    ])
  ],
  dene: DeneSayi(function (r) {
    const v1 = ikiSayi(r, 11, 78, function (a, c) { return a % 10 === 0 && c % 10 === 0 && a + c < 100; }) || [40, 30], v2 = ikiSayi(r, 11, 78, function (a, c) { return a % 10 === 0 && c % 10 === 0 && a + c < 100; }) || [20, 50], v3 = ikiSayi(r, 11, 78, function (a, c) { return a % 10 === 0 && c % 10 === 0 && a + c < 100; }) || [30, 60], a4 = r.int(3, 6) * 10, b4 = r.int(11, 29), c4 = r.int(11, 25);
    return [
      { yonerge: 'Verilmeyen toplananı bul. Ters işlem yap: toplamdan verilen toplananı çıkar.', soru: (v1[0] * 10) + ' + ▢ = ' + ((v1[0] + v1[1]) * 10), cevap: v1[1] * 10, ipucu: ((v1[0] + v1[1]) * 10) + ' − ' + (v1[0] * 10) + ' işlemini yap.', tebrik: 'Doğru! ' + ((v1[0] + v1[1]) * 10) + ' − ' + (v1[0] * 10) + ' = ' + (v1[1] * 10) + '.' },
      { yonerge: 'Verilmeyen eksileni bul. Fark ile çıkanı topla.', soru: '▢ − ' + (v2[1] * 10) + ' = ' + (v2[0] * 10), cevap: (v2[0] + v2[1]) * 10, ipucu: (v2[0] * 10) + ' + ' + (v2[1] * 10) + ' işlemini yap.', tebrik: 'Harika! ' + (v2[0] * 10) + ' + ' + (v2[1] * 10) + ' = ' + ((v2[0] + v2[1]) * 10) + '.' },
      { yonerge: 'Verilmeyen çıkanı bul. Eksilenden farkı çıkar.', soru: ((v3[0] + v3[1]) * 10) + ' − ▢ = ' + (v3[0] * 10), cevap: v3[1] * 10, ipucu: ((v3[0] + v3[1]) * 10) + ' − ' + (v3[0] * 10) + ' işlemini yap.', tebrik: 'Doğru! ' + ((v3[0] + v3[1]) * 10) + ' − ' + (v3[0] * 10) + ' = ' + (v3[1] * 10) + '.' },
      { yonerge: 'Parantezli işlem. Önce parantezin içini yap.', soru: '(' + a4 + ' + ' + b4 + ') − ' + c4 + ' = ?', cevap: a4 + b4 - c4, ipucu: 'Parantezin içi: ' + a4 + ' + ' + b4 + ' = ' + (a4 + b4) + '. Şimdi ' + c4 + ' çıkar.', tebrik: 'Harika! ' + (a4 + b4) + ' − ' + c4 + ' = ' + (a4 + b4 - c4) + '.' }
    ];
  }),
  turler: ['trSaglama', 'trToplanan', 'trEksilen', 'trCikan', 'trParantez', 'trParantezYer', 'trAile'],
  bolumTur: [['trSaglama', 'trAile'], ['trToplanan', 'trEksilen', 'trCikan'], ['trParantez', 'trParantezYer']]
});

/* ================= MAT.3.2.3 Çarpım tablosu ================= */
function diziSvg(sat, sut, renk) {
  const ara = Math.min(34, 300 / Math.max(sut, sat * 1.4)), W = 440, H = sat * ara + 16; let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + sat + ' sıra, her sırada ' + sut + ' nokta">';
  for (let i = 0; i < sat; i++) for (let j = 0; j < sut; j++) s += '<circle cx="' + (W / 2 + (j - (sut - 1) / 2) * ara).toFixed(1) + '" cy="' + (8 + ara / 2 + i * ara).toFixed(1) + '" r="' + (ara * 0.36).toFixed(1) + '" fill="' + (renk || '#2F7BFF') + '" stroke="#fff" stroke-width="2"/>';
  return s + '</svg>';
}
function tekrar(b, a) { const l = []; for (let i = 0; i < a; i++) l.push(b); return l.join(' + '); }
const RITIM_AD = { 2: 'İkişer', 3: 'Üçer', 4: 'Dörder', 5: 'Beşer', 6: 'Altışar', 7: 'Yedişer', 8: 'Sekizer', 9: 'Dokuzar', 10: 'Onar' };
/* çarpım tablosu sahnesi: n × 1 … n × 10, ritmik saymayla eşzamanlı belirir */
function sTablo(b, n, serit) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, n + ' ile çarpma'), k = [], ilk = [], son = [];
    for (let i = 1; i <= 10; i++) { const sut = (i - 1) % 5, sat = Math.floor((i - 1) / 5); k.push(S.e(84 + sut * 118, 122 + sat * 92, (function (i2, renk) { return function (g) { kutuCiz(g, 0, 0, 110, 78, renk); yazi(g, 0, -12, n + ' × ' + i2, 17, RENK[renk][1]); yazi(g, 0, 22, n * i2, 28, '#22305A'); }; })(i, sat ? 'turuncu' : 'mavi'))); (i <= 5 ? ilk : son).push(n * i); }
    S.adim(RITIM_AD[n] + ' ritmik sayarak ' + oku(n) + ' ile çarpmayı öğrenelim: ' + ilk.map(oku).join(', ') + '.', RITIM_AD[n] + ' sayalım: ' + ilk.join(', '), function () { gir(bs); k.slice(0, 5).forEach(function (e, i) { gir(e, 450, 2600 + i * 750); }); });
    S.adim('Saymaya devam edelim: ' + son.map(oku).join(', ') + '.', 'Devam: ' + son.join(', '), function () { k.slice(5).forEach(function (e, i) { gir(e, 450, 1300 + i * 750); }); });
    seritAdimi(S, serit);
  } };
}
turEkle('ctCarp', 'MAT.3.2.3', function (r) {
  const a = r.int(2, 10), b = r.int(2, 10), p = a * b, s = sayiSecenek(r, p, r.shuffle([p + a, p - a, p + b, p - b, a + b, p + 1, p - 1, p + 10].filter(function (x) { return x !== p; })), 0, 120);
  return { q: a + ' × ' + b + ' işleminin sonucu kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a, b: b }, why: a + ' × ' + b + ', ' + a + ' tane ' + b + ' demektir: ' + tekrar(b, a) + ' = ' + p + '.' };
});
turEkle('ctTekrarli', 'MAT.3.2.3', function (r) {
  let a, b; do { a = r.int(3, 6); b = r.int(2, 9); } while (a === b);
  const d = a + ' × ' + b, s = secenekKur(r, d, [a + ' × ' + a, b + ' × ' + b, (a + 1) + ' × ' + b, a + ' + ' + b, (a - 1) + ' × ' + b]);
  return { q: tekrar(b, a) + ' işleminin çarpma olarak yazılışı hangisidir?', opts: s.opts, ans: s.ans, kanit: { a: a, b: b }, why: b + ' sayısı ' + a + ' kez toplanmış. ' + a + ' tane ' + b + ', ' + d + ' biçiminde yazılır ve ' + (a * b) + ' eder.' };
});
turEkle('ctKat', 'MAT.3.2.3', function (r) {
  const a = r.int(2, 10), k = r.int(2, 9), p = a * k, s = sayiSecenek(r, p, r.shuffle([a + k, p + a, p - a, p + k, p + 1, a * (k + 1) + 1].filter(function (x) { return x !== p; })), 0, 120);
  return { q: a + ' sayısının ' + k + ' katı kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a, k: k }, why: 'Bir sayının ' + k + ' katı, o sayının ' + k + ' ile çarpımıdır: ' + k + ' × ' + a + ' = ' + p + '.' };
});
turEkle('ctEksik', 'MAT.3.2.3', function (r) {
  const a = r.int(2, 10), b = r.int(2, 10), p = a * b, sol = r() < 0.5, s = sayiSecenek(r, b, r.shuffle([b + 1, b - 1, b + 2, b - 2, p - a, a].filter(function (x) { return x !== b; })), 1, 100);
  return { q: (sol ? '▢ × ' + a : a + ' × ▢') + ' = ' + p + ' eşitliğinde ▢ yerine hangi sayı gelmelidir?', ses: a + ' ile hangi sayının çarpımı ' + p + ' eder?', opts: s.opts, ans: s.ans, kanit: { a: a, p: p }, why: a + ' ile hangi sayıyı çarparsak ' + p + ' eder? ' + a + ' × ' + b + ' = ' + p + ' olduğundan cevap ' + b + '.' };
});
turEkle('ctSifirBir', 'MAT.3.2.3', function (r) {
  const a = r.int(2, 99), t = r.int(0, 3), ifade = [a + ' × 1', '1 × ' + a, a + ' × 0', '0 × ' + a][t], c = t < 2 ? a : 0, s = sayiSecenek(r, c, [a, 0, 1, a + 1, a * 10, 10].filter(function (x) { return x !== c; }), 0, 1000);
  return { q: ifade + ' işleminin sonucu kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a, t: t }, why: t < 2 ? 'Bir sayının 1 ile çarpımı o sayının kendisidir: ' + ifade + ' = ' + a + '.' : 'Bir sayının 0 ile çarpımı 0 olur: ' + ifade + ' = 0.' };
});
turEkle('ctDizi', 'MAT.3.2.3', function (r) {
  let a, b; do { a = r.int(2, 6); b = r.int(2, 9); } while (a === b);
  if (r() < 0.5) { const p = a * b, s = sayiSecenek(r, p, r.shuffle([p + a, p - a, p + b, p - b, a + b, p + 1].filter(function (x) { return x !== p; })), 0, 120); return { q: 'Şekilde ' + a + ' sıra ve her sırada ' + b + ' nokta vardır. Toplam kaç nokta vardır?', svg: diziSvg(a, b, '#2F7BFF'), gk: a + 'x' + b, opts: s.opts, ans: s.ans, kanit: { a: a, b: b, t: 0 }, why: a + ' sıra, her sırada ' + b + ' nokta: ' + a + ' × ' + b + ' = ' + (a * b) + ' nokta.' }; }
  const d = a + ' × ' + b, s = secenekKur(r, d, [a + ' + ' + b, (a + 1) + ' × ' + b, a + ' × ' + (b + 1), a + ' × ' + a, b + ' × ' + b, (a + 1) + ' × ' + (b - 1)].filter(function (x) { const m = x.split(' × '); return m.length < 2 || +m[0] * +m[1] !== a * b; }));
  return { q: 'Şekildeki noktaların sayısı hangi çarpma işlemiyle bulunur?', svg: diziSvg(a, b, '#F47230'), gk: a + 'x' + b + 'i', opts: s.opts, ans: s.ans, kanit: { a: a, b: b, t: 1 }, why: 'Şekilde ' + a + ' sıra ve her sırada ' + b + ' nokta var: ' + d + ' = ' + (a * b) + '.' };
});
turEkle('ctYerDegis', 'MAT.3.2.3', function (r) {
  let a, b; do { a = r.int(2, 10); b = r.int(2, 10); } while (a === b);
  const p = a * b, t = r.int(0, 1);
  if (t === 0) { const s = sayiSecenek(r, p, r.shuffle([p + a, p - a, a + b, p + b, p + 1].filter(function (x) { return x !== p; })), 0, 120); return { q: a + ' × ' + b + ' = ' + p + ' olduğuna göre ' + b + ' × ' + a + ' işleminin sonucu kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a, b: b, t: t }, why: 'Çarpanların yeri değişse de çarpım değişmez: ' + b + ' × ' + a + ' = ' + p + '.' }; }
  const d = b + ' × ' + a, s = secenekKur(r, d, [a + ' + ' + b, (a + 1) + ' × ' + b, b + ' × ' + (a + 1), a + ' × ' + a, b + ' × ' + b].filter(function (x) { const m = x.split(' × '); return m.length < 2 || +m[0] * +m[1] !== p; }));
  return { q: 'Hangi işlemin sonucu ' + a + ' × ' + b + ' işleminin sonucuna eşittir?', opts: s.opts, ans: s.ans, kanit: { a: a, b: b, t: t }, why: 'Çarpanların yeri değişse de çarpım değişmez: ' + a + ' × ' + b + ' = ' + d + ' = ' + p + '.' };
});
turEkle('ctHangi', 'MAT.3.2.3', function (r) {
  const a = r.int(3, 9), b = r.int(3, 9), p = a * b, d = a + ' × ' + b, aday = []; let g = 0;
  while (aday.length < 3 && g++ < 200) { const x = r.int(2, 9), y = r.int(2, 9), f = x + ' × ' + y; if (x * y !== p && Math.abs(x * y - p) <= 14 + Math.floor(g / 40) * 8 && aday.indexOf(f) < 0) aday.push(f); }
  const s = secenekKur(r, d, aday);
  return { q: 'Hangi çarpma işleminin sonucu ' + p + ' olur?', opts: s.opts, ans: s.ans, kanit: { p: p }, why: d + ' = ' + p + '. Öteki işlemlerin sonuçları: ' + aday.map(function (f) { const m = f.split(' × '); return f + ' = ' + (+m[0] * +m[1]); }).join(', ') + '.' };
});
konu({ id: 'm3-3-6', sinif: 3, ders: 'mat', birim: 2, ad: 'Çarpım tablosu', cikti: 'MAT.3.2.3',
  bolumler: ['Çarpma, tekrarlı toplamadır', '6, 7, 8 ve 9 ile çarpma', '0, 1 ve 10 ile çarpma; çarpanların yeri'],
  sahneler: [
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'Çarpma, tekrarlı toplamadır'), RK = ['#2F7BFF', '#F47230', '#18B77E', '#7A5AF8'], sat = [], say = [];
      for (let i = 0; i < 4; i++) { sat.push(S.e(190, 102 + i * 42, (function (i2) { return function (n) { for (let j = 0; j < 6; j++) svgEl('circle', { cx: (j - 2.5) * 40, cy: 0, r: 15, fill: RK[i2], stroke: '#fff', 'stroke-width': 2.5 }, n); }; })(i))); say.push(S.e(338, 102 + i * 42, (function (i2) { return function (n) { yazi(n, 0, 8, (i2 + 1) * 6, 24, RK[i2]); }; })(i))); }
      const t1 = sKutu(S, 496, 132, 236, 54, 'mavi', '6 + 6 + 6 + 6 = 24', 21, 1), t2 = sKutu(S, 496, 204, 236, 54, 'yesil', '4 × 6 = 24', 25, 1);
      S.adim('Merhaba! Bugün çarpım tablosunu öğreniyoruz. Bakalım burada kaç top olacak? Her sırada altı top var.', 'Merhaba! Her sırada 6 top var.', function () { gir(bs); gir(sat[0], 600, 3500); gir(say[0], 400, 3900); });
      S.adim('İki sıra on iki, üç sıra on sekiz, dört sıra yirmi dört top eder.', '2 sıra 12, 3 sıra 18, 4 sıra 24 top.', function () { [1, 2, 3].forEach(function (i) { gir(sat[i], 500, (i - 1) * 1300); gir(say[i], 400, (i - 1) * 1300 + 300); }); });
      S.adim('Altıyı dört kez topladık: altı artı altı artı altı artı altı, yirmi dört.', 'Tekrarlı toplama: 6 + 6 + 6 + 6 = 24', function () { gir(t1); });
      S.adim('Bunu kısaca çarpma ile yazarız: dört kere altı, yirmi dört. Çarpma, aynı sayıyı tekrar tekrar toplamanın kısa yoludur.', 'Çarpma: 4 × 6 = 24', function () { gir(t2); });
      seritAdimi(S, ['Dört kere altı demek, dört tane altı demektir.', '4 × 6 = 4 tane 6']);
    } },
    sYazi(0, 'Kat ne demek?', [
      ['Çarpmayı "kat" sözcüğüyle de söyleriz. Üçün dört katı, dört tane üç demektir.', '3 sayısının 4 katı = 4 × 3', { kutu: 'mavi' }, 'Üçün dört katı, dört tane üç demektir.'],
      ['Üç artı üç artı üç artı üç, on iki eder.', '3 + 3 + 3 + 3 = 12', { kutu: 'turuncu' }],
      ['Öyleyse üçün dört katı on ikidir.', '4 × 3 = 12', { boy: 32 }],
      ['Bir sayının iki katı o sayının iki ile, üç katı üç ile çarpımıdır.', '2 katı: × 2 · 3 katı: × 3 · 5 katı: × 5', { kutu: 'yesil' }, 'Bir sayının iki katı iki ile, üç katı üç ile çarpımıdır.']
    ], ['Çarpma işlemindeki sayılara çarpan, sonuca çarpım denir.', 'Çarpan × çarpan = çarpım']),
    sTablo(1, 6, ['Altı ile çarparken altışar sayarız.', '6, 12, 18, 24, 30, 36, 42, 48, 54, 60']),
    sTablo(1, 7, ['Yedi ile çarparken yedişer sayarız.', '7, 14, 21, 28, 35, 42, 49, 56, 63, 70']),
    sTablo(1, 8, ['Sekiz ile çarparken sekizer sayarız.', '8, 16, 24, 32, 40, 48, 56, 64, 72, 80']),
    sTablo(1, 9, ['Dokuz ile çarparken dokuzar sayarız.', '9, 18, 27, 36, 45, 54, 63, 72, 81, 90']),
    sYazi(2, '1, 0 ve 10 ile çarpma', [
      ['Bir sayıyı bir ile çarparsak sonuç o sayının kendisidir. Bir tane yedi, yedidir.', '7 × 1 = 7', { kutu: 'mavi' }],
      ['Bir sayıyı sıfır ile çarparsak sonuç sıfırdır. Sıfır tane yedi, hiç yok demektir.', '7 × 0 = 0', { kutu: 'turuncu' }],
      ['Bir sayıyı on ile çarparken sayının sağına bir sıfır yazarız. Yedi onluk, yetmiş eder.', '7 × 10 = 70', { kutu: 'yesil' }]
    ], ['Bir ile çarpım sayının kendisi, sıfır ile çarpım sıfırdır.', '× 1: kendisi · × 0: sıfır']),
    { b: 2, kur: function (S) {
      const bs = sBaslik(S, 'Çarpanların yeri değişirse'), d1 = sSvg(S, 170, 150, diziSvg(3, 7, '#2F7BFF'), 420), d2 = sSvg(S, 470, 150, diziSvg(7, 3, '#F47230'), 290);
      const e1 = sKutu(S, 170, 252, 190, 44, 'mavi', '3 × 7 = 21', 22, 1), e2 = sKutu(S, 470, 252, 190, 44, 'turuncu', '7 × 3 = 21', 22, 1);
      S.adim('Üç sıra, her sırada yedi top: üç kere yedi, yirmi bir.', '3 sıra, her sırada 7 top: 3 × 7 = 21', function () { gir(bs); gir(d1); gir(e1, 500, 1800); });
      S.adim('Şimdi topları çevirelim. Yedi sıra, her sırada üç top: yedi kere üç, yine yirmi bir.', '7 sıra, her sırada 3 top: 7 × 3 = 21', function () { gir(d2); gir(e2, 500, 2500); });
      seritAdimi(S, ['Çarpanların yeri değişse de çarpım değişmez.', '3 × 7 = 7 × 3']);
    } },
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Çarpma, tekrarlı toplamanın kısa yoludur.', 'Çarpma: tekrarlı toplamanın kısa yolu', 'Çarpma, tekrarlı toplamanın kısa yoludur.'],
      ['Bir sayının katını bulmak için o sayıyı çarparız.', '3 sayısının 4 katı: 4 × 3 = 12'],
      ['Bir ile çarpım sayının kendisi, sıfır ile çarpım sıfırdır.', '× 1: kendisi · × 0: sıfır · × 10: sağına 0'],
      ['Çarpanların yeri değişse de çarpım değişmez.', 'Çarpanların yeri değişse de çarpım aynı']
    ])
  ],
  dene: DeneEsle(function (r) {
    const tur = function (alt, ust, y) { const l = [], gor = {}; let g = 0; while (l.length < 4 && g++ < 300) { const a = r.int(alt, ust), b = r.int(2, 10), p = a * b, f = a + ' × ' + b; if (!gor[p] && !gor[f]) { gor[p] = gor[f] = 1; l.push([f, String(p)]); } } return { yonerge: y, ses: 'Çarpma işlemlerini sonuçlarıyla eşleştir.', ciftler: l, tebrik: 'Harika! Çarpım tablosunu iyi biliyorsun.', neden: function (sol) { const m = String(sol).split(' × '); return sol + ' = ' + (+m[0] * +m[1]) + '.'; } }; };
    return [tur(2, 5, 'Çarpma işlemlerini sonuçlarıyla eşleştir. Önce soldaki işleme, sonra sağdaki sonucuna dokun.'), tur(6, 7, 'Şimdi 6 ve 7 ile çarpma.'), tur(8, 9, 'Son tur: 8 ve 9 ile çarpma.')];
  }),
  turler: ['ctCarp', 'ctTekrarli', 'ctKat', 'ctEksik', 'ctSifirBir', 'ctDizi', 'ctYerDegis', 'ctHangi'],
  bolumTur: [['ctTekrarli', 'ctDizi', 'ctKat'], ['ctCarp', 'ctEksik', 'ctHangi'], ['ctSifirBir', 'ctYerDegis']]
});

/* ================= MAT.3.2.4 Çarpma işlemi ================= */
function carpNeden(a, c) { return carpPlan(a, c).adimlar.map(function (x) { return x.alt; }).join(' ') + ' Sonuç ' + (a * c) + '.'; }
function carpYakin(r, p, a, c) { return r.shuffle([p + c, p - c, p + 10, p - 10, p + a, p - a, p + 100, p - 100, p + 1, p + 20].filter(function (x) { return x !== p; })); }
turEkle('cmIki', 'MAT.3.2.4', function (r) {
  const a = r.int(12, 99), c = r.int(2, 9), p = a * c, s = sayiSecenek(r, p, carpYakin(r, p, a, c), 10, 999);
  return { q: 'Çarpma işleminin sonucu kaçtır?', svg: islemSvg(a, c, '×', p >= 100 ? '■■■' : '■■'), gk: a + 'x' + c, opts: s.opts, ans: s.ans, kanit: { a: a, c: c }, why: carpNeden(a, c) };
});
turEkle('cmUc', 'MAT.3.2.4', function (r) {
  let a, c, g = 0; do { c = r.int(2, 8); a = r.int(101, Math.floor(999 / c)); } while ((a % 10 === 0 || a * c >= 1000) && g++ < 100);
  const p = a * c, s = sayiSecenek(r, p, carpYakin(r, p, a, c), 100, 999);
  return { q: 'Çarpma işleminin sonucu kaçtır?', svg: islemSvg(a, c, '×', '■■■'), gk: a + 'x' + c, opts: s.opts, ans: s.ans, kanit: { a: a, c: c }, why: carpNeden(a, c) };
});
turEkle('cmIkiIki', 'MAT.3.2.4', function (r) {
  let a, c, g = 0; do { a = r.int(11, 48); c = r.int(11, 39); } while ((a * c >= 1000 || c % 10 === 0 || a % 10 === 0) && g++ < 200);
  const p = a * c, b = c % 10, o = c - b, s = sayiSecenek(r, p, r.shuffle([a * b + a * (o / 10), p + a, p - a, p + 10, p - 10, p + 100, p + c].filter(function (x) { return x !== p; })), 100, 999);
  return { q: a + ' × ' + c + ' işleminin sonucu kaçtır?', svg: islemSvg(a, c, '×', '■■■'), gk: a + 'x' + c, opts: s.opts, ans: s.ans, kanit: { a: a, c: c }, why: 'Önce birlerle çarparız: ' + a + ' × ' + b + ' = ' + (a * b) + '. Sonra onluklarla çarparız: ' + a + ' × ' + o + ' = ' + (a * o) + '. İki çarpımı toplarız: ' + (a * b) + ' + ' + (a * o) + ' = ' + p + '.' };
});
turEkle('cmParca', 'MAT.3.2.4', function (r) {
  let a, c, g = 0; do { a = r.int(11, 48); c = r.int(11, 39); } while ((a * c >= 1000 || c % 10 === 0) && g++ < 200);
  const b = c % 10, o = c - b, d = a + ' × ' + o, s = secenekKur(r, d, [a + ' × ' + (o / 10), a + ' × ' + c, o + ' × ' + b, a + ' × ' + (o + 10), (a - a % 10 || 10) + ' × ' + b].filter(function (x) { return x !== d && x !== a + ' × ' + b; }));
  return { q: a + ' × ' + c + ' işlemi yapılırken ' + a + ' × ' + b + ' çarpımı ile hangi çarpım toplanır?', opts: s.opts, ans: s.ans, kanit: { a: a, c: c }, why: c + ' sayısı ' + o + ' ile ' + b + ' sayısının toplamıdır. Bu yüzden ' + a + ' × ' + b + ' ile ' + d + ' çarpımları toplanır: ' + (a * b) + ' + ' + (a * o) + ' = ' + (a * c) + '.' };
});
turEkle('cmEksik', 'MAT.3.2.4', function (r) {
  const a = r.int(12, 99), c = r.int(2, 9), p = a * c, k = r.int(0, 1), sa = String(a), rakam = +sa.charAt(1 - k), gizli = sa.slice(0, 1 - k) + '■' + sa.slice(2 - k), uy = [];
  for (let d = 0; d < 10; d++) if (+(sa.slice(0, 1 - k) + d + sa.slice(2 - k)) * c === p) uy.push(d);
  const s = sayiSecenek(r, rakam, r.shuffle([rakam + 1, rakam - 1, rakam + 2, rakam - 2, 9 - rakam, c].filter(function (x) { return x !== rakam; })), k === 1 ? 1 : 0, 9);
  return { q: 'Çarpma işleminde ? yerine hangi rakam gelmelidir?', svg: islemSvg(gizli, c, '×', p), gk: a + 'x' + c + k, opts: s.opts, ans: s.ans, kanit: { a: a, c: c, k: k, tek: uy.length }, why: 'Rakamları sırayla deneriz: ' + a + ' × ' + c + ' = ' + p + ' olduğundan ? yerine ' + rakam + ' gelir.' };
});
soruListe('cmTerim', 'MAT.3.2.4', [
  ['47 × 6 = 282 işleminde 47 ve 6 sayılarına ne denir?', 'Çarpan', ['Çarpım', 'Toplanan', 'Bölen'], 'Çarpma işleminde çarpılan sayılara çarpan, sonuca çarpım denir.'],
  ['47 × 6 = 282 işleminde 282 sayısına ne denir?', 'Çarpım', ['Çarpan', 'Toplam', 'Bölüm'], 'Çarpma işleminin sonucuna çarpım denir.'],
  ['Alt alta çarpma işlemine hangi basamaktan başlanır?', 'Birler basamağından', ['Onlar basamağından', 'Yüzler basamağından', 'İstenilen basamaktan'], 'Çarpmaya birler basamağından başlarız; oluşan elde soldaki basamağın çarpımına eklenir.'],
  ['6 × 7 = 42 bulundu ve sayının başka basamakları da var. Ne yapılır?', '2 yazılır, 4 elde tutulur', ['42 yazılır', '4 yazılır, 2 elde tutulur', '2 yazılır, elde atılır'], '42; 4 onluk ve 2 birliktir. 2 yazılır, 4 onluk bir sonraki çarpıma eklenmek üzere elde tutulur.'],
  ['Çarpmada elde ne zaman eklenir?', 'Bir sonraki basamak çarpıldıktan sonra', ['Bir sonraki basamak çarpılmadan önce', 'İşlemin en sonunda', 'Hiç eklenmez'], 'Önce soldaki basamak çarpılır, sonra eldeki sayı bu çarpıma eklenir.'],
  ['İki basamaklı bir sayı ile çarparken onlar basamağıyla çarpmaya başlamadan önce ne yapılır?', 'Birler basamağına 0 yazılır', ['Birler basamağı boş bırakılır ve sonuç silinir', 'Sayılar yer değiştirilir', 'Elde 1 yazılır'], 'Onlar basamağındaki rakam onlukları gösterir; bu yüzden ikinci çarpımda birler basamağına 0 yazılır.'],
  ['24 × 13 işleminde 24 × 3 = 72 ve 24 × 10 = 240 bulundu. Sonuç nasıl bulunur?', '72 ile 240 toplanır', ['72 ile 240 çarpılır', '240 sayısından 72 çıkarılır', 'Yalnızca 240 alınır'], 'İki çarpım toplanır: 72 + 240 = 312.']
]);
konu({ id: 'm3-3-7', sinif: 3, ders: 'mat', birim: 2, ad: 'Çarpma işlemi', cikti: 'MAT.3.2.4',
  bolumler: ['Eldesiz çarpma', 'Eldeli çarpma', 'İki basamaklı sayıyla çarpma'],
  sahneler: [
    sIslem(0, 'Eldesiz çarpma', 23, 3, '×', ['Çarpılan sayılara çarpan, sonuca çarpım denir.', 'Çarpan × çarpan = çarpım']),
    sIslem(1, 'Eldeli çarpma', 47, 6, '×', ['Eldeyi, bir sonraki basamağı çarptıktan sonra ekleriz.', 'Önce çarp, sonra eldeyi ekle']),
    sIslem(1, 'Üç basamaklı sayıyla çarpma', 126, 4, '×', ['Üç basamaklı sayılarda da birlerden başlar, sırayla onları ve yüzleri çarparız.', 'Birler → onlar → yüzler']),
    (function () {
      const dx = IS.dx, cx = 250, Y = [94, 138, 162, 190, 232, 256, 284], og = {}, koy = function (id, kol, y, t, renk) { og[id] = { x: cx - kol * dx, y: y, t: t, boy: 38, renk: renk }; return id; };
      koy('u1', 1, Y[0], 2); koy('u0', 0, Y[0], 4); koy('a1', 1, Y[1], 1); koy('a0', 0, Y[1], 3); og.iz = { x: cx - 3 * dx + 14, y: Y[1], t: '×', boy: 32, renk: '#5B6C93' }; og.c1 = { cizgi: [cx - 3 * dx - 6, cx + 28], y: Y[2] };
      koy('p10', 0, Y[3], 2, '#1A4CB0'); koy('p11', 1, Y[3], 7, '#1A4CB0'); koy('p20', 0, Y[4], 0, '#B85A00'); koy('p21', 1, Y[4], 4, '#B85A00'); koy('p22', 2, Y[4], 2, '#B85A00');
      og.ar = { x: cx - 3 * dx + 14, y: Y[4], t: '+', boy: 32, renk: '#5B6C93' }; og.c2 = { cizgi: [cx - 3 * dx - 6, cx + 28], y: Y[5] }; koy('s0', 0, Y[6], 2, '#0A7A4F'); koy('s1', 1, Y[6], 1, '#0A7A4F'); koy('s2', 2, Y[6], 3, '#0A7A4F');
      return sIslemGenel(2, 'İki basamaklı sayıyla çarpma', og, [
        { say: 'Yirmi dört ile on üçü çarpalım. Sayıları alt alta yazarız.', alt: '24 × 13: sayıları alt alta yazarız.', kutu: ['24 × 13 = ?'], renk: 'mavi', gir: ['u1', 'u0', 'a1', 'a0', 'iz', 'c1'], hizli: true },
        { say: 'Önce yirmi dördü, on üçün birler basamağındaki üç ile çarparız. Üç kere dört, on iki; ikiyi yazarız, elde bir. Üç kere iki, altı; eldeki bir ile yedi. Birinci çarpım yetmiş iki.', alt: 'Birlerle çarp: 24 × 3 = 72', kutu: ['24 × 3 = 72', 'birinci çarpım'], gir: ['p10', 'p11'] },
        { say: 'Şimdi onlar basamağındaki bir ile çarpacağız. Bu bir, aslında bir onluktur; yani on demektir. Bu yüzden önce birler basamağına sıfır yazarız.', alt: 'Onlar basamağındaki 1, 10 demektir: birler basamağına 0 yazılır.', kutu: ['1 onluk = 10', 'birler basamağına 0 yaz'], renk: 'turuncu', gir: ['p20'] },
        { say: 'Bir kere dört, dört. Bir kere iki, iki. İkinci çarpım iki yüz kırk.', alt: 'Onluklarla çarp: 24 × 10 = 240', kutu: ['24 × 10 = 240', 'ikinci çarpım'], renk: 'turuncu', gir: ['p21', 'p22'] },
        { say: 'Son olarak iki çarpımı toplarız: yetmiş iki artı iki yüz kırk, üç yüz on iki.', alt: 'Çarpımları topla: 72 + 240 = 312', kutu: ['72 + 240 = 312', 'çarpımları topla'], gir: ['ar', 'c2', 's0', 's1', 's2'] },
        { say: 'Sonuç: yirmi dört çarpı on üç, üç yüz on iki eder.', alt: '24 × 13 = 312', kutu: ['24 × 13 = 312'], renk: 'yesil' }
      ], null, { ky: 170 });
    })(),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Çarpmaya birler basamağından başlarız.', 'Çarpmaya birler basamağından başla.', 'Çarpmaya birler basamağından başlarız.'],
      ['Çarpım on ya da daha fazlaysa birliğini yazar, onluğunu elde tutarız.', 'Çarpım 10 ya da fazlaysa: birliği yaz, onluğu elde tut.'],
      ['Eldeyi, bir sonraki basamağı çarptıktan sonra ekleriz.', 'Önce çarp, sonra eldeyi ekle.'],
      ['İki basamaklı sayıyla çarparken iki çarpımı buluruz ve toplarız.', '24 × 13 = 24 × 3 + 24 × 10']
    ])
  ],
  dene: DeneSayi(function (r) {
    const a1 = r.int(1, 4) * 10 + r.int(1, 3), c1 = r.int(2, 3), a2 = r.int(13, 49), c2 = r.int(4, 7), c3 = r.int(2, 4), a3 = r.int(105, Math.floor(999 / c3) - 10), a4 = r.int(12, 34), c4 = r.int(11, 19);
    const tur = function (a, c, y, ip) { return { yonerge: y, gorsel: islemSvg(a, c, '×', a * c >= 100 ? '■■■' : '■■'), soru: a + ' × ' + c + ' = ?', cevap: a * c, ipucu: ip, tebrik: 'Doğru! ' + a + ' × ' + c + ' = ' + (a * c) + '.' }; };
    return [tur(a1, c1, 'Birler basamağından başlayarak çarp ve sonucu tuşlarla yaz.', 'Önce ' + c1 + ' × ' + (a1 % 10) + ', sonra ' + c1 + ' × ' + Math.floor(a1 / 10) + '. Bu işlemde elde yok.'),
      tur(a2, c2, 'Bu işlemde elde olabilir. Eldeyi çarptıktan sonra ekle.', c2 + ' × ' + (a2 % 10) + ' = ' + (c2 * (a2 % 10)) + '. Birliğini yaz, onluğunu elde tut. Sonra ' + c2 + ' × ' + Math.floor(a2 / 10) + ' çarpımına eldeyi ekle.'),
      tur(a3, c3, 'Üç basamaklı bir sayı. Birler, onlar, yüzler sırasıyla çarp.', 'Her basamağı ' + c3 + ' ile çarp; elde varsa bir sonraki çarpıma ekle.'),
      tur(a4, c4, 'Son tur: iki basamaklı sayıyla çarpma. İki çarpımı bulup topla.', a4 + ' × ' + (c4 % 10) + ' = ' + (a4 * (c4 % 10)) + ' ve ' + a4 + ' × 10 = ' + (a4 * 10) + '. Bu iki çarpımı topla.')];
  }),
  turler: ['cmIki', 'cmUc', 'cmIkiIki', 'cmParca', 'cmEksik', 'cmTerim'],
  bolumTur: [['cmTerim', 'cmIki'], ['cmUc', 'cmEksik'], ['cmIkiIki', 'cmParca']]
});

/* ================= MAT.3.2.3 Kısa yoldan ve zihinden çarpma, tahmin ================= */
turEkle('koOn', 'MAT.3.2.3', function (r) {
  const a = r.int(2, 99), p = a * 10, s = sayiSecenek(r, p, r.shuffle([a * 100, a + 10, p + 10, p - 10, a, a * 10 + a].filter(function (x) { return x !== p; })), 1, 10000);
  return { q: a + ' × 10 işleminin sonucu kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a }, why: 'Bir sayıyı 10 ile çarparken sayının sağına bir sıfır yazarız: ' + a + ' × 10 = ' + p + '.' };
});
turEkle('koYuz', 'MAT.3.2.3', function (r) {
  const a = r.int(2, 9), p = a * 100, s = sayiSecenek(r, p, r.shuffle([a * 10, a * 1000, a + 100, p + 100, p - 100].filter(function (x) { return x !== p; })), 1, 10000);
  return { q: a + ' × 100 işleminin sonucu kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a }, why: 'Bir sayıyı 100 ile çarparken sayının sağına iki sıfır yazarız: ' + a + ' × 100 = ' + p + '.' };
});
turEkle('koOnluk', 'MAT.3.2.3', function (r) {
  const yuz = r() < 0.35, k = yuz ? r.int(2, 4) : r.int(2, 9), c = r.int(2, yuz ? Math.floor(9 / k) : 9), a = k * (yuz ? 100 : 10), p = a * c;
  const s = sayiSecenek(r, p, r.shuffle([k * c, p * 10, p + a, p - a, a + c, p + 10].filter(function (x) { return x !== p; })), 1, 10000);
  return { q: a + ' × ' + c + ' işleminin sonucu kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a, c: c }, why: a + ', ' + k + (yuz ? ' yüzlük' : ' onluk') + ' demektir. ' + k + (yuz ? ' yüzlük' : ' onluk') + ' × ' + c + ' = ' + (k * c) + (yuz ? ' yüzlük' : ' onluk') + '. Sonuç ' + p + '.' };
});
turEkle('koParcala', 'MAT.3.2.3', function (r) {
  let a = r.int(11, 19), c = r.int(2, 6); const t = r.int(0, 1); if (t === 1 && a % 10 === c) a = a === 19 ? 18 : a + 1;
  const b = a % 10, p = a * c;
  if (t === 0) { const s = sayiSecenek(r, p, r.shuffle([10 * c + b, p + c, p - c, p + 10, p - 10, 10 * c].filter(function (x) { return x !== p; })), 1, 500); return { q: 'Zihinden çarpalım: ' + a + ' × ' + c + ' = ?', opts: s.opts, ans: s.ans, kanit: { a: a, c: c, t: t }, why: a + ' sayısını 10 ve ' + b + ' olarak ayırırız: 10 × ' + c + ' = ' + (10 * c) + ', ' + b + ' × ' + c + ' = ' + (b * c) + '. Toplarız: ' + (10 * c) + ' + ' + (b * c) + ' = ' + p + '.' }; }
  const d = '10 × ' + c + ' ile ' + b + ' × ' + c, s = secenekKur(r, d, ['10 × ' + c + ' ile ' + b + ' × 10', '10 × ' + b + ' ile ' + c + ' × ' + c, '10 × ' + c + ' ile ' + b + ' + ' + c, a + ' × 10 ile ' + c]);
  return { q: a + ' × ' + c + ' işlemi zihinden yapılırken ' + a + ' sayısı 10 ve ' + b + ' olarak ayrılıyor. Hangi iki çarpım toplanır?', opts: s.opts, ans: s.ans, uzun: true, kanit: { a: a, c: c, t: t }, why: 'Her parça ' + c + ' ile çarpılır: ' + d + '. ' + (10 * c) + ' + ' + (b * c) + ' = ' + p + '.' };
});
turEkle('koTahmin', 'MAT.3.2.3', function (r) {
  let a; do { a = r.int(12, 98); } while (a % 10 === 0 || a % 10 === 5);
  const c = r.int(2, 9), ya = yuv(a, 10), E = ya * c, s = sayiSecenek(r, E, r.shuffle([E + 10 * c, E - 10 * c, a * c, E + 10, ya + c, E + 100].filter(function (x) { return x !== E && x > 0; })), 1, 2000);
  return { q: a + ' × ' + c + ' işleminin sonucu, ' + a + ' sayısı en yakın onluğa yuvarlanarak tahmin ediliyor. Tahmini sonuç kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a, c: c }, why: a + ' sayısı ' + ya + ' sayısına yuvarlanır. ' + ya + ' × ' + c + ' = ' + E + '. (Gerçek sonuç ' + (a * c) + '.)' };
});
turEkle('koEksik', 'MAT.3.2.3', function (r) {
  const t = r.int(0, 2); let q, ses, c, why, yan;
  if (t === 0) { c = r.int(2, 99); q = '▢ × 10 = ' + (c * 10); ses = 'Hangi sayının 10 ile çarpımı ' + c * 10 + ' eder?'; why = 'Sonucun sağındaki bir sıfırı sileriz: ' + c + ' × 10 = ' + (c * 10) + '.'; yan = [c * 10, c + 10, c + 1, c - 1, c * 100]; }
  else if (t === 1) { c = r.int(2, 9); q = '▢ × 100 = ' + (c * 100); ses = 'Hangi sayının 100 ile çarpımı ' + c * 100 + ' eder?'; why = 'Sonucun sağındaki iki sıfırı sileriz: ' + c + ' × 100 = ' + (c * 100) + '.'; yan = [c * 10, c + 100, c + 1, c - 1, c * 100]; }
  else { const a = r.int(2, 9); c = r.pick([10, 100]); q = a + ' × ▢ = ' + (a * c); ses = a + ' ile hangi sayının çarpımı ' + a * c + ' eder?'; why = a + ' sayısının sağına ' + (c === 10 ? 'bir' : 'iki') + ' sıfır gelmiş: ' + a + ' × ' + c + ' = ' + (a * c) + '.'; yan = [c === 10 ? 100 : 10, a, 1, a * 10, 1000]; }
  const s = sayiSecenek(r, c, r.shuffle(yan.filter(function (x) { return x !== c && x > 0; })), 1, 10000);
  return { q: q + ' eşitliğinde ▢ yerine hangi sayı gelmelidir?', ses: ses, opts: s.opts, ans: s.ans, kanit: { t: t }, why: why };
});
turEkle('koAzCok', 'MAT.3.2.3', function (r) {
  let a; do { a = r.int(12, 98); } while (a % 10 === 0 || a % 10 === 5);
  const c = r.int(2, 9), E = yuv(a, 10) * c, T = a * c;
  return { q: a + ' × ' + c + ' işleminin sonucu, ' + a + ' sayısı en yakın onluğa yuvarlanarak tahmin ediliyor. Tahmin ile gerçek sonuç için hangisi doğrudur?', opts: AZ_COK, ans: E < T ? 0 : 1, uzun: true, kanit: { a: a, c: c }, why: 'Tahmin: ' + yuv(a, 10) + ' × ' + c + ' = ' + E + '. Gerçek sonuç: ' + a + ' × ' + c + ' = ' + T + '. ' + (E < T ? a + ' sayısını aşağı yuvarladığımız için tahmin azdır.' : a + ' sayısını yukarı yuvarladığımız için tahmin çoktur.') };
});
konu({ id: 'm3-3-8', sinif: 3, ders: 'mat', birim: 2, ad: 'Kısa yoldan ve zihinden çarpma, tahmin', cikti: 'MAT.3.2.3',
  bolumler: ['10 ve 100 ile kısa yoldan çarpma', 'Zihinden çarpma', 'Çarpmada tahmin'],
  sahneler: [
    sYazi(0, '10 ile kısa yoldan çarpma', [
      ['Merhaba! Bugün çarpmayı kısa yoldan ve zihinden yapmayı öğreniyoruz. Bir sayıyı on ile çarparken sayının sağına bir sıfır yazarız.', '× 10: sayının sağına bir sıfır', { kutu: 'sari' }, 'Merhaba! Bir sayıyı on ile çarparken sağına bir sıfır yazarız.'],
      ['Altı kere on, altmış.', '6 × 10 = 60', { kutu: 'mavi' }],
      ['Yirmi üç kere on, iki yüz otuz.', '23 × 10 = 230', { kutu: 'turuncu' }],
      ['Çünkü her birlik bir onluğa, her onluk bir yüzlüğe dönüşür.', '2 onluk → 2 yüzlük · 3 birlik → 3 onluk', { kutu: 'yesil' }, 'Her birlik bir onluğa, her onluk bir yüzlüğe dönüşür.']
    ], ['On ile çarpınca sayı on katına çıkar.', '× 10: sağına 0']),
    sYazi(0, '100 ile kısa yoldan çarpma', [
      ['Bir sayıyı yüz ile çarparken sayının sağına iki sıfır yazarız.', '× 100: sayının sağına iki sıfır', { kutu: 'sari' }],
      ['Dört kere yüz, dört yüz.', '4 × 100 = 400', { kutu: 'mavi' }],
      ['Dokuz kere yüz, dokuz yüz.', '9 × 100 = 900', { kutu: 'turuncu' }]
    ], ['Yüz ile çarpınca her birlik bir yüzlüğe dönüşür.', '× 100: sağına 00']),
    sYazi(1, 'Onluklar ve yüzlüklerle çarpma', [
      ['Onlukları çarparken onluk sayısına bakarız. Yirmi, iki onluktur. İki onluk çarpı dört, sekiz onluk eder.', '20 × 4 = 2 onluk × 4 = 8 onluk = 80', { kutu: 'mavi' }, 'İki onluk çarpı dört, sekiz onluk: 80.'],
      ['Üç yüz, üç yüzlüktür. Üç yüzlük çarpı üç, dokuz yüzlük eder.', '300 × 3 = 3 yüzlük × 3 = 9 yüzlük = 900', { kutu: 'turuncu' }, 'Üç yüzlük çarpı üç, dokuz yüzlük: 900.'],
      ['Kısacası önce sıfırsız çarpar, sonra sıfırları yerine koyarız.', '2 × 4 = 8  →  20 × 4 = 80', { kutu: 'yesil' }, 'Önce sıfırsız çarp, sonra sıfırı yerine koy.']
    ]),
    sYazi(1, 'Zihinden çarpma: parçala ve topla', [
      ['İki basamaklı bir sayıyı zihinden çarparken onluk ve birliklerine ayırırız. On dört kere beş.', '14 × 5 = ?', { boy: 34 }],
      ['On dört; on ile dörttür. Önce on kere beş, elli.', '10 × 5 = 50', { kutu: 'turuncu' }],
      ['Sonra dört kere beş, yirmi.', '4 × 5 = 20', { kutu: 'mavi' }],
      ['İkisini toplarız: elli artı yirmi, yetmiş.', '14 × 5 = 50 + 20 = 70', { kutu: 'yesil' }]
    ], ['Parçaları ayrı ayrı çarpar, sonra toplarız.', 'Parçala, çarp, topla']),
    sYazi(2, 'Çarpmada tahmin', [
      ['Çarpmanın sonucunu tahmin etmek için sayıyı en yakın onluğa yuvarlarız. Kırk sekiz kere altı.', '48 × 6 = ?', { boy: 34 }],
      ['Kırk sekiz, elliye yakındır.', '48 → 50', { kutu: 'mavi' }],
      ['Elli kere altı, üç yüz. Tahminimiz üç yüz.', 'Tahmin: 50 × 6 = 300', { kutu: 'sari' }],
      ['Gerçek sonuç iki yüz seksen sekiz. Sayıyı yukarı yuvarladığımız için tahminimiz biraz çok çıktı.', 'Gerçek sonuç: 48 × 6 = 288', { kutu: 'yesil' }]
    ], ['Tahmin, çarpmanın sonucunu kontrol etmemize yardım eder.', 'Yuvarla, çarp, karşılaştır']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. On ile çarparken sayının sağına bir sıfır yazarız.', '× 10: sağına bir sıfır (23 × 10 = 230)', 'On ile çarparken sayının sağına bir sıfır yazarız.'],
      ['Yüz ile çarparken sağına iki sıfır yazarız.', '× 100: sağına iki sıfır (4 × 100 = 400)'],
      ['Zihinden çarparken sayıyı parçalara ayırırız.', '14 × 5 = 10 × 5 + 4 × 5 = 70'],
      ['Tahmin için sayıyı en yakın onluğa yuvarlarız.', '48 × 6 → 50 × 6 = 300']
    ])
  ],
  dene: DeneSayi(function (r) {
    const a1 = r.int(11, 89), a2 = r.int(2, 9), k3 = r.int(2, 9), c3 = r.int(2, 9), a4 = r.int(11, 19), c4 = r.int(3, 6);
    return [
      { yonerge: '10 ile kısa yoldan çarp.', soru: a1 + ' × 10 = ?', cevap: a1 * 10, ipucu: a1 + ' sayısının sağına bir sıfır yaz.', tebrik: 'Doğru! ' + a1 + ' × 10 = ' + (a1 * 10) + '.' },
      { yonerge: '100 ile kısa yoldan çarp.', soru: a2 + ' × 100 = ?', cevap: a2 * 100, ipucu: a2 + ' sayısının sağına iki sıfır yaz.', tebrik: 'Harika! ' + a2 + ' × 100 = ' + (a2 * 100) + '.' },
      { yonerge: 'Onluklarla çarp. Önce sıfırsız çarp, sonra sıfırı yerine koy.', soru: (k3 * 10) + ' × ' + c3 + ' = ?', cevap: k3 * 10 * c3, ipucu: k3 + ' × ' + c3 + ' = ' + (k3 * c3) + '. Şimdi sağına bir sıfır yaz.', tebrik: 'Doğru! ' + k3 + ' onluk × ' + c3 + ' = ' + (k3 * c3) + ' onluk = ' + (k3 * 10 * c3) + '.' },
      { yonerge: 'Zihinden çarp: sayıyı 10 ve birliklerine ayır.', soru: a4 + ' × ' + c4 + ' = ?', cevap: a4 * c4, ipucu: '10 × ' + c4 + ' = ' + (10 * c4) + ' ve ' + (a4 % 10) + ' × ' + c4 + ' = ' + ((a4 % 10) * c4) + '. İkisini topla.', tebrik: 'Harika! ' + (10 * c4) + ' + ' + ((a4 % 10) * c4) + ' = ' + (a4 * c4) + '.' }
    ];
  }),
  turler: ['koOn', 'koYuz', 'koOnluk', 'koParcala', 'koTahmin', 'koEksik', 'koAzCok'],
  bolumTur: [['koOn', 'koYuz', 'koEksik'], ['koOnluk', 'koParcala'], ['koTahmin', 'koAzCok']]
});
