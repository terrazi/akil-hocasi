/* ===== 3. sınıf Matematik · 3. Tema — bölme, yönergeler, problemler, eşitlik =====
   MAT.3.2.3 / 3.2.4 bölme · MAT.3.2.5 yönergeler · MAT.3.2.6 problem çözme · MAT.3.2.7 problem kurma · MAT.3.2.8 eşitlik */

/* ================= MAT.3.2.3 – 3.2.4 Bölme işlemi ================= */
turEkle('blTablo', 'MAT.3.2.3', function (r) {
  const c = r.int(2, 9), q = r.int(2, 10), a = c * q, s = sayiSecenek(r, q, r.shuffle([q + 1, q - 1, q + 2, c, a - c, q - 2].filter(function (x) { return x !== q; })), 1, 100);
  return { q: a + ' ÷ ' + c + ' işleminin sonucu kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a, c: c }, why: c + ' ile hangi sayıyı çarparsak ' + a + ' eder? ' + q + ' × ' + c + ' = ' + a + ' olduğundan ' + a + ' ÷ ' + c + ' = ' + q + '.' };
});
turEkle('blTers', 'MAT.3.2.3', function (r) {
  let a, b; do { a = r.int(2, 9); b = r.int(2, 10); } while (a === b);
  const p = a * b, s = sayiSecenek(r, a, r.shuffle([b, a + 1, a - 1, p - b, a + 2].filter(function (x) { return x !== a; })), 1, 100);
  return { q: a + ' × ' + b + ' = ' + p + ' olduğuna göre ' + p + ' ÷ ' + b + ' işleminin sonucu kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a, b: b }, why: 'Bölme, çarpmanın ters işlemidir. ' + a + ' × ' + b + ' = ' + p + ' ise ' + p + ' ÷ ' + b + ' = ' + a + ' olur.' };
});
function bolNeden(a, c) { const q = Math.floor(a / c), r2 = a % c, A1 = Math.floor(a / 10); return (A1 >= c ? 'Onlar basamağı: ' + A1 + ' içinde ' + c + ', ' + Math.floor(A1 / c) + ' kez var; ' + (A1 % c) + ' artar. Birler basamağı indirilir: ' + ((A1 % c) * 10 + a % 10) + ' içinde ' + c + ', ' + (q % 10) + ' kez var. ' : a + ' içinde ' + c + ', ' + q + ' kez var (' + q + ' × ' + c + ' = ' + (q * c) + '). ') + 'Bölüm ' + q + (r2 ? ', kalan ' + r2 + '.' : ', kalan yok.'); }
turEkle('blIki', 'MAT.3.2.4', function (r) {
  let c, q, g = 0; do { c = r.int(2, 8); q = r.int(11, Math.floor(99 / c)); } while (q % 10 === 0 && g++ < 50);
  const a = c * q, s = sayiSecenek(r, q, r.shuffle([q + 1, q - 1, q + 10, q - 10, q + 2, Math.floor(a / 10)].filter(function (x) { return x !== q; })), 1, 100);
  return { q: a + ' ÷ ' + c + ' işleminin sonucu kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a, c: c }, why: bolNeden(a, c) };
});
function kalanliSec(r) { let a, c; do { c = r.int(2, 9); a = r.int(Math.max(11, c + 2), 99); } while (a % c === 0); return [a, c]; }
turEkle('blKalan', 'MAT.3.2.4', function (r) {
  const v = kalanliSec(r), a = v[0], c = v[1], k = a % c, s = sayiSecenek(r, k, r.shuffle([k + 1, k - 1, 0, k + 2, Math.floor(a / c), c].filter(function (x) { return x !== k; })), 0, 100);
  return { q: a + ' ÷ ' + c + ' işleminde kalan kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a, c: c }, why: bolNeden(a, c) + ' Çünkü ' + Math.floor(a / c) + ' × ' + c + ' = ' + (a - k) + ' ve ' + a + ' − ' + (a - k) + ' = ' + k + '.' };
});
turEkle('blBolum', 'MAT.3.2.4', function (r) {
  const v = kalanliSec(r), a = v[0], c = v[1], q = Math.floor(a / c), s = sayiSecenek(r, q, r.shuffle([q + 1, q - 1, a % c, q + 2, q + 10].filter(function (x) { return x !== q; })), 0, 100);
  return { q: a + ' ÷ ' + c + ' işleminde bölüm kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a, c: c }, why: bolNeden(a, c) };
});
turEkle('blSaglama', 'MAT.3.2.4', function (r) {
  const c = r.int(3, 9), q = r.int(4, Math.floor(99 / c) - 1), k = r.int(1, c - 1), a = q * c + k, s = sayiSecenek(r, a, r.shuffle([q * c, a + c, a - c, q * c - k, q + c + k, a + 1].filter(function (x) { return x !== a; })), 1, 200);
  return { q: 'Bir bölme işleminde bölen ' + c + ', bölüm ' + q + ' ve kalan ' + k + ' olarak bulunmuştur. Bölünen sayı kaçtır?', opts: s.opts, ans: s.ans, kanit: { c: c, q: q, k: k }, why: 'Bölünen = bölüm × bölen + kalan. ' + q + ' × ' + c + ' = ' + (q * c) + '; ' + (q * c) + ' + ' + k + ' = ' + a + '.' };
});
turEkle('blOn', 'MAT.3.2.3', function (r) {
  const q = r.int(2, 99), a = q * 10, s = sayiSecenek(r, q, r.shuffle([a, q + 10, q * 100, q + 1, q - 1, a - 10].filter(function (x) { return x !== q; })), 1, 10000);
  return { q: a + ' ÷ 10 işleminin sonucu kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: a }, why: 'Sonu sıfırla biten bir sayıyı 10 ile bölerken sağdaki bir sıfırı sileriz: ' + a + ' ÷ 10 = ' + q + '.' };
});
turEkle('blKalanKural', 'MAT.3.2.4', function (r) {
  const c = r.int(4, 9), olamaz = c + r.int(0, 2), kucuk = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8].filter(function (x) { return x < c; })).slice(0, 3), s = secenekKur(r, olamaz, kucuk);
  return { q: 'Bölenin ' + c + ' olduğu bir bölme işleminde kalan aşağıdakilerden hangisi olamaz?', opts: s.opts, ans: s.ans, kanit: { c: c }, why: 'Kalan her zaman bölenden küçük olmalıdır. Bölen ' + c + ' olduğuna göre kalan en çok ' + (c - 1) + ' olabilir; ' + olamaz + ' olamaz.' };
});
soruListe('blTerim', 'MAT.3.2.4', [
  ['84 ÷ 4 = 21 işleminde 84 sayısına ne denir?', 'Bölünen', ['Bölen', 'Bölüm', 'Kalan'], 'Bölme işleminde bölünen sayıya bölünen, böldüğümüz sayıya bölen, sonuca bölüm denir.'],
  ['84 ÷ 4 = 21 işleminde 4 sayısına ne denir?', 'Bölen', ['Bölünen', 'Bölüm', 'Kalan'], 'Bölme işleminde bölünen sayıya bölünen, böldüğümüz sayıya bölen, sonuca bölüm denir.'],
  ['84 ÷ 4 = 21 işleminde 21 sayısına ne denir?', 'Bölüm', ['Bölünen', 'Bölen', 'Çarpım'], 'Bölme işleminin sonucuna bölüm denir.'],
  ['Bölme işleminde artan sayıya ne denir?', 'Kalan', ['Bölüm', 'Bölen', 'Fark'], 'Eşit paylaştırıldıktan sonra artan sayıya kalan denir.'],
  ['Kalanı sıfır olan bölme işlemine ne denir?', 'Kalansız bölme', ['Kalanlı bölme', 'Eldeli bölme', 'Tekrarlı bölme'], 'Kalan 0 ise bölme kalansızdır; bölünen sayı tam olarak paylaştırılmıştır.'],
  ['Bölme işleminin sağlaması nasıl yapılır?', 'Bölüm ile bölen çarpılır, kalan eklenir', ['Bölünen ile bölen çarpılır', 'Bölüm ile kalan toplanır', 'Bölünenden bölen çıkarılır'], 'Bölüm × bölen + kalan = bölünen. Sonuç bölüneni veriyorsa işlem doğrudur.'],
  ['Bölme işleminde kalan ile bölen arasında nasıl bir ilişki vardır?', 'Kalan, bölenden küçüktür', ['Kalan, bölenden büyüktür', 'Kalan, bölene eşittir', 'Aralarında ilişki yoktur'], 'Kalan bölene eşit ya da ondan büyük olsaydı bir kez daha paylaştırabilirdik. Bu yüzden kalan her zaman bölenden küçüktür.'],
  ['Bölme işlemi hangi işlemin tersidir?', 'Çarpma', ['Toplama', 'Çıkarma', 'Yuvarlama'], 'Bölme, çarpmanın ters işlemidir: 6 × 4 = 24 ise 24 ÷ 4 = 6 olur.']
]);
konu({ id: 'm3-3-9', sinif: 3, ders: 'mat', birim: 2, ad: 'Bölme işlemi', cikti: 'MAT.3.2.3 · MAT.3.2.4',
  bolumler: ['Bölme: eşit paylaştırma', 'Kalansız bölme', 'Kalanlı bölme ve sağlama'],
  sahneler: [
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'Bölme: eşit paylaştırma'), elma = [], tabak = [], TX = [150, 320, 490];
      TX.forEach(function (x) { tabak.push(S.e(x, 186, function (n) { svgEl('ellipse', { cx: 0, cy: 18, rx: 74, ry: 30, fill: '#FFFFFF', stroke: '#8A98B8', 'stroke-width': 3 }, n); svgEl('ellipse', { cx: 0, cy: 18, rx: 52, ry: 19, fill: '#EEF3FC' }, n); })); });
      for (let i = 0; i < 12; i++) elma.push(sEmoji(S, 122 + i * 36, 92, '🍎', 26));
      const sonuc = sKutu(S, 320, 270, 300, 40, 'yesil', '12 ÷ 3 = 4', 23, 1);
      S.adim('Merhaba! Bugün bölme işlemini öğreniyoruz. On iki elmamız ve üç tabağımız var. Elmaları tabaklara eşit paylaştıralım.', 'Merhaba! 12 elmayı 3 tabağa eşit paylaştıralım.', function () { gir(bs); elma.forEach(function (e, i) { gir(e, 350, 3200 + i * 90); }); tabak.forEach(function (t, i) { gir(t, 500, 5600 + i * 250); }); });
      S.adim('Her tabağa sırayla birer elma koyalım: bir, bir, bir. Sonra yine birer tane. Elmalar bitene kadar böyle devam ederiz.', 'Her tabağa sırayla birer elma koyarız.', function () { elma.forEach(function (e, i) { const t = i % 3, s = Math.floor(i / 3); git(e, TX[t] - 28 + (s % 2) * 56, 190 + Math.floor(s / 2) * 24, 700, 400 + i * 620); }); });
      S.adim('Elmalar bitti. Her tabakta dört elma oldu. On iki bölü üç, dört eder.', 'Her tabakta 4 elma oldu: 12 ÷ 3 = 4', function () { gir(sonuc); });
      seritAdimi(S, ['Bölme, bir çokluğu eşit gruplara paylaştırmaktır.', 'Bölme: eşit paylaştırma']);
    } },
    sYazi(0, 'Bölme, çarpmanın tersidir', [
      ['Bölme işlemi çarpmanın tersidir. Dört kere üç, on iki eder.', '4 × 3 = 12', { boy: 32 }],
      ['Öyleyse on iki bölü üç, dörttür.', '12 ÷ 3 = 4', { kutu: 'mavi' }],
      ['On iki bölü dört de üçtür.', '12 ÷ 4 = 3', { kutu: 'turuncu' }],
      ['Bölünen sayıya bölünen, böldüğümüz sayıya bölen, sonuca bölüm denir.', 'Bölünen ÷ bölen = bölüm', { kutu: 'yesil' }]
    ], ['Çarpım tablosunu bilirsek bölmeyi de kolayca yaparız.', 'Bölme ↔ çarpma']),
    sBolme(1, 'Kalansız bölme', 84, 4, ['Bölmeye en büyük basamaktan, yani onlar basamağından başlarız.', 'Bölmeye onlar basamağından başla']),
    sBolme(1, 'Onluklar artarsa', 75, 3, ['Artan onlukları birliklerle birleştirip bölmeye devam ederiz.', 'Artan onluk, birliklerle birleşir']),
    sBolme(2, 'Kalanlı bölme', 47, 6, ['Kalan her zaman bölenden küçük olur.', 'Kalan, bölenden küçüktür']),
    sBolme(2, 'Kalanlı bölme ve sağlama', 95, 4, ['Bölüm ile böleni çarpıp kalanı eklersek bölüneni buluruz.', 'Bölüm × bölen + kalan = bölünen'], true),
    sYazi(2, '10 ile kısa yoldan bölme', [
      ['Sonu sıfırla biten bir sayıyı on ile bölerken sağdaki bir sıfırı sileriz.', '÷ 10: sağdaki bir sıfırı sil', { kutu: 'sari' }],
      ['Yetmiş bölü on, yedi.', '70 ÷ 10 = 7', { kutu: 'mavi' }],
      ['İki yüz elli bölü on, yirmi beş.', '250 ÷ 10 = 25', { kutu: 'turuncu' }],
      ['Çünkü yetmiş, yedi onluktur; içinde yedi tane on vardır.', '70 = 7 onluk', { kutu: 'yesil' }]
    ], ['On ile çarparken sıfır ekler, on ile bölerken sıfır sileriz.', '× 10: sıfır ekle · ÷ 10: sıfır sil']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Bölme, eşit paylaştırmaktır ve çarpmanın tersidir.', 'Bölme: eşit paylaştırma, çarpmanın tersi', 'Bölme, eşit paylaştırmaktır ve çarpmanın tersidir.'],
      ['Bölmeye onlar basamağından başlarız.', 'Bölmeye en büyük basamaktan başla.'],
      ['Kalan her zaman bölenden küçüktür.', 'Kalan, bölenden küçük olmalı.'],
      ['Sağlama için bölüm ile böleni çarpar, kalanı ekleriz.', 'Bölüm × bölen + kalan = bölünen']
    ])
  ],
  dene: DeneSayi(function (r) {
    const c1 = r.int(3, 9), q1 = r.int(3, 9), c2 = r.int(2, 4), q2 = r.int(11, Math.floor(99 / c2)), v3 = kalanliSec(r), v4 = kalanliSec(r);
    return [
      { yonerge: 'Çarpım tablosunu düşünerek böl.', soru: (c1 * q1) + ' ÷ ' + c1 + ' = ?', cevap: q1, ipucu: c1 + ' ile hangi sayıyı çarparsan ' + (c1 * q1) + ' eder?', tebrik: 'Doğru! ' + q1 + ' × ' + c1 + ' = ' + (c1 * q1) + ' olduğundan sonuç ' + q1 + '.' },
      { yonerge: 'İki basamaklı sayıyı böl. Önce onlar basamağına bak.', soru: (c2 * q2) + ' ÷ ' + c2 + ' = ?', cevap: q2, ipucu: 'Onlar basamağında ' + Math.floor(c2 * q2 / 10) + ' var. İçinde ' + c2 + ' kaç kez var? Sonra birler basamağını indir.', tebrik: 'Harika! ' + (c2 * q2) + ' ÷ ' + c2 + ' = ' + q2 + '.' },
      { yonerge: 'Bu bölme kalanlı. Önce bölümü bul.', soru: v3[0] + ' ÷ ' + v3[1] + ' işleminde bölüm kaçtır?', cevap: Math.floor(v3[0] / v3[1]), ipucu: v3[1] + ' ile çarpıldığında ' + v3[0] + ' sayısını geçmeyen en büyük sayıyı bul.', tebrik: 'Doğru! ' + Math.floor(v3[0] / v3[1]) + ' × ' + v3[1] + ' = ' + (v3[0] - v3[0] % v3[1]) + '; kalan ' + (v3[0] % v3[1]) + '.' },
      { yonerge: 'Şimdi kalanı bul.', soru: v4[0] + ' ÷ ' + v4[1] + ' işleminde kalan kaçtır?', cevap: v4[0] % v4[1], ipucu: 'Bölüm ' + Math.floor(v4[0] / v4[1]) + '. ' + Math.floor(v4[0] / v4[1]) + ' × ' + v4[1] + ' = ' + (v4[0] - v4[0] % v4[1]) + '. Bunu ' + v4[0] + ' sayısından çıkar.', tebrik: 'Harika! ' + v4[0] + ' − ' + (v4[0] - v4[0] % v4[1]) + ' = ' + (v4[0] % v4[1]) + '.' }
    ];
  }),
  turler: ['blTablo', 'blTers', 'blIki', 'blKalan', 'blBolum', 'blSaglama', 'blOn', 'blKalanKural', 'blTerim'],
  bolumTur: [['blTablo', 'blTers'], ['blIki', 'blTerim', 'blOn'], ['blKalan', 'blBolum', 'blSaglama', 'blKalanKural']]
});

/* ================= MAT.3.2.5 Yönergeler ================= */
/* adım: [tür, sayı]; tür: 'e' ekle, 'c' çıkar, 'x' çarp, 'b' böl */
function ynUygula(n, ad) { return ad[0] === 'e' ? n + ad[1] : ad[0] === 'c' ? n - ad[1] : ad[0] === 'x' ? n * ad[1] : n / ad[1]; }
function ynYaz(ad) { return ad[0] === 'e' ? ad[1] + ' ekle' : ad[0] === 'c' ? ad[1] + ' çıkar' : ad[0] === 'x' ? ad[1] + ' ile çarp' : ad[1] + ' ile böl'; }
function ynUret(r, adet) {
  for (let g = 0; g < 300; g++) {
    let n = r.int(2, 12); const bas = n, l = [], ara = []; let tamam = true, sonTur = '';
    for (let i = 0; i < adet; i++) {
      const sec = r.shuffle(['e', 'c', 'x', 'b']); let ad = null;
      for (let j = 0; j < 4 && !ad; j++) {
        const t = sec[j]; if (t === sonTur) continue;
        if (t === 'e') ad = ['e', r.int(2, 15)]; else if (t === 'c' && n > 4) ad = ['c', r.int(2, Math.min(12, n - 1))]; else if (t === 'x' && n <= 15) ad = ['x', r.int(2, n <= 9 ? 5 : 3)];
        else if (t === 'b') { const bol = [2, 3, 4, 5].filter(function (d) { return n % d === 0 && n / d >= 2; }); if (bol.length) ad = ['b', r.pick(bol)]; }
      }
      if (!ad) { tamam = false; break; }
      n = ynUygula(n, ad); l.push(ad); ara.push(n); sonTur = ad[0];
    }
    if (tamam && n > 0 && n <= 150) return { bas: bas, l: l, ara: ara, son: n };
  }
  return { bas: 6, l: [['e', 4], ['x', 3], ['c', 5]], ara: [10, 30, 25], son: 25 };
}
function ynMetin(y) { return 'Başlangıç sayısı ' + y.bas + '. ' + y.l.map(function (ad, i) { return (i + 1) + '. adım: ' + ynYaz(ad) + '.'; }).join(' '); }
function ynCozum(y) { let n = y.bas; return y.l.map(function (ad, i) { const once = n; n = y.ara[i]; return once + (ad[0] === 'e' ? ' + ' : ad[0] === 'c' ? ' − ' : ad[0] === 'x' ? ' × ' : ' ÷ ') + ad[1] + ' = ' + n; }).join('; ') + '.'; }
turEkle('ynIzle', 'MAT.3.2.5', function (r) {
  const y = ynUret(r, r.int(3, 5)), s = sayiSecenek(r, y.son, r.shuffle([y.ara[y.ara.length - 2], y.son + 2, y.son - 2, y.son + 10, y.son + 1, y.son - 1].filter(function (x) { return x !== y.son && x > 0; })), 1, 500);
  return { q: ynMetin(y) + ' Yönergeler sırayla uygulanınca sonuç kaç olur?', opts: s.opts, ans: s.ans, uzun: false, kanit: { y: y }, why: 'Adımları sırayla uygularız: ' + ynCozum(y) + ' Sonuç ' + y.son + '.' };
});
turEkle('ynAdim', 'MAT.3.2.5', function (r) {
  const y = ynUret(r, r.int(3, 5)), k = r.int(1, y.l.length - 1), c = y.ara[k - 1], s = sayiSecenek(r, c, r.shuffle([y.bas, y.ara[k], k > 1 ? y.ara[k - 2] : c + 3, c + 1, c - 1, c + 2].filter(function (x) { return x !== c && x > 0; })), 1, 500);
  return { q: ynMetin(y) + ' ' + k + '. adım tamamlandığında elde edilen sayı kaçtır?', opts: s.opts, ans: s.ans, uzun: false, kanit: { y: y, k: k }, why: 'İlk ' + k + ' adımı uygularız: ' + ynCozum({ bas: y.bas, l: y.l.slice(0, k), ara: y.ara.slice(0, k) }) + ' Cevap ' + c + '.' };
});
turEkle('ynTers', 'MAT.3.2.5', function (r) {
  const n = r.int(2, 12), e = r.int(2, 9), x = r.int(2, 4), t = r.int(0, 1), son = t === 0 ? (n + e) * x : n * x + e;
  const s = sayiSecenek(r, n, r.shuffle([t === 0 ? son / x : son - e, n + 1, n - 1, n + e, n + 2, t === 0 ? Math.abs(son - e) : n + x].filter(function (q) { return q !== n && q > 0 && q === Math.floor(q); })), 1, 500);
  return { q: t === 0 ? 'Bir sayıya önce ' + e + ' eklendi, sonra bulunan sayı ' + x + ' ile çarpıldı. Sonuç ' + son + ' oldu. Başlangıçtaki sayı kaçtır?' : 'Bir sayı önce ' + x + ' ile çarpıldı, sonra bulunan sayıya ' + e + ' eklendi. Sonuç ' + son + ' oldu. Başlangıçtaki sayı kaçtır?', opts: s.opts, ans: s.ans, kanit: { n: n, e: e, x: x, t: t },
    why: 'Sondan başa doğru ters işlem yaparız. ' + (t === 0 ? son + ' ÷ ' + x + ' = ' + (son / x) + '; ' + (son / x) + ' − ' + e + ' = ' + n : son + ' − ' + e + ' = ' + (son - e) + '; ' + (son - e) + ' ÷ ' + x + ' = ' + n) + '.' };
});
turEkle('ynKosul', 'MAT.3.2.5', function (r) {
  const e = r.pick([1, 3, 5]), n = r.int(3, 30), uy = function (v) { return v % 2 === 0 ? v / 2 : v + e; }, a1 = uy(n), a2 = uy(a1);
  const s = sayiSecenek(r, a2, r.shuffle([a1, n, a2 + 1, a2 - 1, a2 + e, a1 % 2 === 0 ? a1 + e : a1 * 2].filter(function (x) { return x !== a2 && x > 0 && x === Math.floor(x); })), 1, 500);
  return { q: 'Yönerge: "Sayı çiftse 2 ile böl, tekse ' + e + ' ekle." Bu yönerge ' + n + ' sayısından başlanarak art arda iki kez uygulanıyor. Sonuç kaç olur?', opts: s.opts, ans: s.ans, uzun: false, kanit: { n: n, e: e }, why: n + (n % 2 === 0 ? ' çift: ' + n + ' ÷ 2 = ' + a1 : ' tek: ' + n + ' + ' + e + ' = ' + a1) + '. ' + a1 + (a1 % 2 === 0 ? ' çift: ' + a1 + ' ÷ 2 = ' + a2 : ' tek: ' + a1 + ' + ' + e + ' = ' + a2) + '. Sonuç ' + a2 + '.' };
});
turEkle('ynEksik', 'MAT.3.2.5', function (r) {
  for (let g = 0; g < 200; g++) {
    const bas = r.int(3, 12), e = r.int(2, 9), ara = bas + e, dogruAd = r.pick([['x', r.int(2, 4)], ['e', r.int(3, 12)], ['c', r.int(2, ara - 2)]]), son = ynUygula(ara, dogruAd);
    const aday = r.shuffle([['x', 2], ['x', 3], ['x', 4], ['e', r.int(3, 12)], ['c', r.int(2, ara - 2)], ['e', son > ara ? son - ara + 1 : 2], ['c', 3]]).filter(function (ad) { return ynUygula(ara, ad) !== son && ynUygula(ara, ad) > 0; });
    const d = ynYaz(dogruAd), yan = [], gor = {}; gor[d] = 1; aday.forEach(function (ad) { const m = ynYaz(ad); if (!gor[m] && yan.length < 3) { gor[m] = 1; yan.push(m); } });
    /* doğru cevapla aynı sonucu veren başka adım (örn. 2 ile çarp = aynı sayıyı ekle) seçeneklerde bulunmamalı */
    if (yan.length < 3 || son <= 0) continue;
    const s = secenekKur(r, d, yan);
    return { q: 'Başlangıç sayısı ' + bas + '. 1. adım: ' + e + ' ekle. 2. adım: ▢. Sonuç ' + son + ' oluyor. 2. adım aşağıdakilerden hangisidir?', ses: 'Başlangıç sayısı ' + bas + '. Birinci adım: ' + e + ' ekle. İkinci adım verilmemiş. Sonuç ' + son + ' oluyor. İkinci adım hangisidir?', opts: s.opts, ans: s.ans, kanit: { bas: bas, e: e, son: son }, why: '1. adımdan sonra sayı ' + bas + ' + ' + e + ' = ' + ara + ' olur. ' + ara + ' sayısından ' + son + ' sayısına ulaşmak için "' + d + '" adımı gerekir.' };
  }
  return { q: 'Başlangıç sayısı 7. 1. adım: 5 ekle. 2. adım: ▢. Sonuç 24 oluyor. 2. adım aşağıdakilerden hangisidir?', ses: 'Başlangıç sayısı 7. Birinci adım: 5 ekle. İkinci adım verilmemiş. Sonuç 24 oluyor. İkinci adım hangisidir?', opts: ['2 ile çarp', '2 ekle', '3 ile çarp', '10 ekle'], ans: 0, kanit: { bas: 7, e: 5, son: 24 }, why: '7 + 5 = 12 olur. 12 sayısından 24 sayısına ulaşmak için "2 ile çarp" adımı gerekir.' };
});
turEkle('ynHata', 'MAT.3.2.5', function (r) {
  const y = ynUret(r, 3), hatali = r.int(0, 3), gost = y.ara.slice(), opts = ['1. adımda', '2. adımda', '3. adımda', 'Hata yapılmamıştır'];
  if (hatali < 3) { const kay = r.pick([1, 2, 10, -1, -2]); gost[hatali] = Math.max(1, y.ara[hatali] + kay); if (gost[hatali] === y.ara[hatali]) gost[hatali] += 3; for (let i = hatali + 1; i < 3; i++) { const v = ynUygula(gost[i - 1], y.l[i]); if (v !== Math.floor(v) || v <= 0) return { q: 'Başlangıç sayısı 4. 1. adım: 6 ekle → 10. 2. adım: 3 ile çarp → 32. 3. adım: 8 çıkar → 24. Hangi adımda hata yapılmıştır?', opts: opts, ans: 1, kanit: { sabit: 1 }, why: '2. adımda 10 × 3 = 30 olmalıydı; 32 yazılmış.' }; gost[i] = v; } }
  let n = y.bas; const metin = y.l.map(function (ad, i) { return (i + 1) + '. adım: ' + ynYaz(ad) + ' → ' + gost[i] + '.'; }).join(' ');
  const onceki = hatali === 0 ? y.bas : y.ara[hatali - 1];
  return { q: 'Başlangıç sayısı ' + y.bas + '. ' + metin + ' Hangi adımda hata yapılmıştır?', opts: opts, ans: hatali, uzun: false, kanit: { y: y, gost: gost }, why: hatali === 3 ? 'Bütün adımlar doğru: ' + ynCozum(y) : (hatali + 1) + '. adımda "' + ynYaz(y.l[hatali]) + '" uygulanınca ' + onceki + ' sayısı ' + y.ara[hatali] + ' olmalıydı; ' + gost[hatali] + ' yazılmış.' };
});
soruListe('ynSirala', 'MAT.3.2.5', [
  ['Alt alta toplama işleminde ilk adım hangisidir?', 'Sayıları basamaklarına göre alt alta yazmak', ['Yüzler basamağını toplamak', 'Sonucu yazmak', 'Eldeyi eklemek'], 'Önce sayılar alt alta yazılır; sonra birler, onlar ve yüzler sırayla toplanır.'],
  ['Alt alta toplamada birler basamağı toplandıktan sonra hangi adım gelir?', 'Onlar basamağını (varsa eldeyle birlikte) toplamak', ['Yüzler basamağını toplamak', 'Sayıları yeniden yazmak', 'İşlemi bitirmek'], 'Sıra: birler, onlar, yüzler. Elde varsa bir sonraki basamağa eklenir.'],
  ['Bir yönergenin adımları karışık sırayla uygulanırsa ne olur?', 'Sonuç değişebilir', ['Sonuç hiçbir zaman değişmez', 'İşlem daha kısa sürer', 'Sonuç her zaman sıfır olur'], 'Yönergelerde sıra önemlidir. Örneğin "önce 2 ile çarp, sonra 3 ekle" ile "önce 3 ekle, sonra 2 ile çarp" farklı sonuçlar verir.'],
  ['Bölme işleminde bölüme rakam yazıldıktan sonra hangi adım gelir?', 'Bu rakam bölenle çarpılır ve çıkarma yapılır', ['Kalan yazılır ve işlem biter', 'Bölen yeniden yazılır', 'Bölünen sayı silinir'], 'Bölüme yazılan rakam bölenle çarpılır, sonuç alta yazılıp çıkarılır; sonra sıradaki basamak indirilir.'],
  ['Çarpma işleminde elde ne zaman eklenir?', 'Bir sonraki basamak çarpıldıktan sonra', ['Bir sonraki basamak çarpılmadan önce', 'İşlemin en başında', 'İşlem bittikten sonra'], 'Önce çarparız, sonra eldeyi ekleriz.'],
  ['"Önce 3 ekle, sonra 2 ile çarp" yönergesi 4 sayısına uygulanırsa sonuç kaç olur?', '14', ['11', '10', '24'], '4 + 3 = 7; 7 × 2 = 14.'],
  ['"Önce 2 ile çarp, sonra 3 ekle" yönergesi 4 sayısına uygulanırsa sonuç kaç olur?', '11', ['14', '10', '9'], '4 × 2 = 8; 8 + 3 = 11.'],
  ['Onluk bozarak çıkarmada, birler basamağında üstteki rakam küçükse ilk yapılacak iş nedir?', 'Onlar basamağından 1 onluk bozmak', ['Alttaki rakamdan üstteki rakamı çıkarmak', 'Birler basamağına 0 yazmak', 'Onlar basamağını çıkarmak'], 'Önce 1 onluk bozulur, birliklere 10 eklenir; sonra çıkarma yapılır.']
]);
konu({ id: 'm3-3-10', sinif: 3, ders: 'mat', birim: 2, ad: 'Yönergeleri izleyelim', cikti: 'MAT.3.2.5',
  bolumler: ['Yönerge nedir?', 'Adımları sırayla izleyelim', 'Koşullu yönergeler ve hata bulma'],
  sahneler: [
    sSira(0, 'Yönerge nedir?', [
      ['Merhaba! Bugün yönergeleri izlemeyi öğreniyoruz. Yönerge, bir işin adım adım nasıl yapılacağını söyler. Her yönergenin bir başlangıcı vardır.', '🚩', 'Başla', 'Merhaba! Yönerge, bir işin adım adım nasıl yapılacağını söyler.'],
      ['Adımlar, verilen sırayla birer birer uygulanır.', '👣', 'Adımları sırayla uygula'],
      ['Son adımdan sonra sonuca ulaşırız.', '🏁', 'Sonuca ulaş']
    ], ['Yönergelerde adımların sırası çok önemlidir.', 'Adımları sırasıyla uygula']),
    sYazi(1, 'Bir yönergeyi izleyelim', [
      ['Bir yönerge izleyelim. Başlangıç sayımız beş.', 'Başlangıç sayısı: 5', { boy: 30 }],
      ['Birinci adım: üç ile çarp. Beş kere üç, on beş.', '1. adım: 3 ile çarp  →  5 × 3 = 15', { kutu: 'mavi' }, '1. adım: 3 ile çarp. 5 × 3 = 15'],
      ['İkinci adım: dört ekle. On beş artı dört, on dokuz.', '2. adım: 4 ekle  →  15 + 4 = 19', { kutu: 'turuncu' }, '2. adım: 4 ekle. 15 + 4 = 19'],
      ['Üçüncü adım: iki çıkar. On dokuz eksi iki, on yedi. Sonuç on yedi.', '3. adım: 2 çıkar  →  19 − 2 = 17', { kutu: 'yesil' }, '3. adım: 2 çıkar. 19 − 2 = 17']
    ], ['Her adımın sonucu, bir sonraki adımın başlangıcıdır.', 'Bir adımın sonucu, sonrakinin başlangıcı']),
    sYazi(1, 'Sıra değişirse sonuç değişir', [
      ['Aynı adımları farklı sırayla uygularsak ne olur? Başlangıç sayımız yine beş.', 'Başlangıç sayısı: 5', { boy: 30 }],
      ['Önce üç ile çarp, sonra dört ekle: on beş, sonra on dokuz.', 'Önce × 3, sonra + 4:  5 → 15 → 19', { kutu: 'mavi' }, 'Önce 3 ile çarp, sonra 4 ekle: 5, 15, 19'],
      ['Önce dört ekle, sonra üç ile çarp: dokuz, sonra yirmi yedi.', 'Önce + 4, sonra × 3:  5 → 9 → 27', { kutu: 'turuncu' }, 'Önce 4 ekle, sonra 3 ile çarp: 5, 9, 27'],
      ['Sonuçlar farklı: on dokuz ve yirmi yedi.', '19 ≠ 27', { boy: 32 }, 'Sonuçlar farklı: 19 ve 27']
    ], ['Bu yüzden adımları hep verilen sırayla uygularız.', 'Sıra değişirse sonuç değişebilir']),
    sYazi(2, 'Koşullu yönergeler', [
      ['Bazı yönergeler bir koşula bağlıdır. Örneğin: sayı çiftse ikiye böl, tekse bir ekle.', 'Sayı çiftse 2 ile böl, tekse 1 ekle.', { kutu: 'sari' }],
      ['Sekiz çift bir sayıdır. İkiye böleriz: dört.', '8 çift  →  8 ÷ 2 = 4', { kutu: 'mavi' }, '8 çift: 8 ÷ 2 = 4'],
      ['Yedi tek bir sayıdır. Bir ekleriz: sekiz.', '7 tek  →  7 + 1 = 8', { kutu: 'turuncu' }, '7 tek: 7 + 1 = 8']
    ], ['Koşullu yönergede önce koşula bakar, sonra uygun adımı uygularız.', 'Önce koşula bak, sonra uygula']),
    sYazi(2, 'İşlem yaparken de yönerge izleriz', [
      ['Alt alta toplama yaparken de bir yönerge izleriz.', null],
      ['Bir: sayıları basamaklarına göre alt alta yaz.', '1. Sayıları alt alta yaz.', { kutu: 'mavi' }],
      ['İki: birler basamağını topla.', '2. Birleri topla.', { kutu: 'turuncu' }],
      ['Üç: onlar basamağını, varsa eldeyle birlikte topla.', '3. Onları (eldeyle birlikte) topla.', { kutu: 'yesil' }],
      ['Dört: yüzler basamağını topla.', '4. Yüzleri (eldeyle birlikte) topla.', { kutu: 'mor' }],
      ['Beş: sonucu tahminle karşılaştırarak kontrol et.', '5. Sonucu kontrol et.', { kutu: 'sari' }]
    ]),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Yönerge, bir işin adımlarını sırasıyla söyler.', 'Yönerge: bir işin adım adım tarifi', 'Yönerge, bir işin adımlarını sırasıyla söyler.'],
      ['Adımları verilen sırayla uygularız.', 'Adımlar verilen sırayla uygulanır.'],
      ['Sıra değişirse sonuç değişebilir.', 'Sıra değişirse sonuç değişebilir.'],
      ['Sonuç yanlışsa adımları tek tek kontrol ederek hatayı buluruz.', 'Hata varsa adımları tek tek kontrol et.']
    ])
  ],
  dene: DeneSirala(function () {
    return [
      { yonerge: 'Alt alta toplama işleminin adımları karışmış. Kartlara doğru sırayla dokun.', ogeler: ['Sayıları alt alta yaz', 'Birleri topla', 'Onları eldeyle birlikte topla', 'Yüzleri eldeyle birlikte topla', 'Sonucu kontrol et'], tebrik: 'Harika! Toplamada önce sayıları yazar, sonra birlerden başlayarak toplarız.', ipucu: 'Önce sayılar yazılır. Toplama birler basamağından başlar, en son kontrol edilir.' },
      { yonerge: 'Şimdi onluk bozarak çıkarmanın adımları. Kartlara doğru sırayla dokun.', ogeler: ['Sayıları alt alta yaz', 'Birlere bak: yetmiyorsa bir onluk boz', 'Birleri çıkar', 'Onları çıkar', 'Sonucu toplama ile kontrol et'], tebrik: 'Doğru! Önce bozma yapılır, sonra çıkarılır.', ipucu: 'Çıkarma da birler basamağından başlar. Birlikler yetmiyorsa önce onluk bozulur.' },
      { yonerge: 'Son olarak bölme işleminin adımları. Kartlara doğru sırayla dokun.', ogeler: ['Onlar basamağını böl, bölüme yaz', 'Çarp ve çıkar', 'Birler basamağını aşağı indir', 'Yeniden böl, çarp ve çıkar', 'Kalanı yaz'], tebrik: 'Harika! Bölmede böl, çarp, çıkar, indir sırasını izleriz.', ipucu: 'Bölme en büyük basamaktan başlar: böl, çarp, çıkar, sonra sıradaki basamağı indir.' }
    ];
  }),
  turler: ['ynIzle', 'ynAdim', 'ynTers', 'ynKosul', 'ynEksik', 'ynHata', 'ynSirala'],
  bolumTur: [['ynSirala'], ['ynIzle', 'ynAdim', 'ynEksik'], ['ynKosul', 'ynHata', 'ynTers']]
});

/* ================= MAT.3.2.6 – 3.2.7 Problem çözme ve kurma ================= */
const PB_AD = ['Elif', 'Can', 'Zeynep', 'Mert', 'Defne', 'Emir', 'Ada', 'Ali', 'Nil', 'Efe'];
const PB_NESNE = [['kütüphanede', 'kitap'], ['manavda', 'elma'], ['çiftlikte', 'tavuk'], ['fidanlıkta', 'fidan'], ['kırtasiyede', 'kalem'], ['fırında', 'simit'], ['okulda', 'öğrenci'], ['otoparkta', 'araç']];
turEkle('pbTek', 'MAT.3.2.6', function (r) {
  const y = r.pick(PB_NESNE), t = r.int(0, 2), v = ikiSayi(r, 105, 620, function (a, c) { return a + c < 1000 && a > c + 20; }) || [345, 128], a = v[0], c = v[1]; let q, C, why;
  if (t === 0) { C = a + c; q = 'Bir ' + y[0] + ' ' + a + ' ' + y[1] + ' vardı. ' + c + ' ' + y[1] + ' daha geldi. Şimdi kaç ' + y[1] + ' vardır?'; why = 'Gelenler eklenir: ' + a + ' + ' + c + ' = ' + C + '.'; }
  else if (t === 1) { C = a - c; q = 'Bir ' + y[0] + ' ' + a + ' ' + y[1] + ' vardı. ' + c + ' tanesi gitti. Geriye kaç ' + y[1] + ' kaldı?'; why = 'Gidenler çıkarılır: ' + a + ' − ' + c + ' = ' + C + '.'; }
  else { C = a - c; q = 'Bir ' + y[0] + ' sabah ' + a + ', öğleden sonra ' + c + ' ' + y[1] + ' sayıldı. Sabah, öğleden sonraya göre kaç ' + y[1] + ' fazladır?'; why = 'Fark bulunur: ' + a + ' − ' + c + ' = ' + C + '.'; }
  const s = sayiSecenek(r, C, r.shuffle([a + c, a - c, C + 10, C - 10, C + 100, C - 100, C + 1].filter(function (x) { return x !== C && x > 0; })), 1, 1500);
  return { q: q, opts: s.opts, ans: s.ans, kanit: { a: a, c: c, t: t }, why: why };
});
turEkle('pbIki', 'MAT.3.2.6', function (r) {
  const y = r.pick(PB_NESNE), t = r.int(0, 2), a = r.int(120, 420), b = r.int(105, 380), c = r.int(25, 190); let q, C, why;
  if (t === 0) { C = a + b - c; q = 'Bir ' + y[0] + ' ' + a + ' ' + y[1] + ' vardı. ' + b + ' ' + y[1] + ' daha geldi, sonra ' + c + ' tanesi gitti. Şimdi kaç ' + y[1] + ' vardır?'; why = 'Önce gelenler eklenir: ' + a + ' + ' + b + ' = ' + (a + b) + '. Sonra gidenler çıkarılır: ' + (a + b) + ' − ' + c + ' = ' + C + '.'; }
  else if (t === 1) { const top = a + b + r.int(40, 180); C = top - a - b; q = 'Bir ' + y[0] + ' toplam ' + top + ' ' + y[1] + ' vardır. Bunların ' + a + ' tanesi birinci bölümde, ' + b + ' tanesi ikinci bölümdedir. Geri kalanlar üçüncü bölümdedir. Üçüncü bölümde kaç ' + y[1] + ' vardır?'; why = 'İlk iki bölüm: ' + a + ' + ' + b + ' = ' + (a + b) + '. Geri kalan: ' + top + ' − ' + (a + b) + ' = ' + C + '.'; }
  else { C = a + a + c; q = PB_AD[r.int(0, 9)] + ' ' + a + ' ' + y[1] + ' saydı. Arkadaşı ondan ' + c + ' fazla saydı. İkisi birlikte kaç ' + y[1] + ' saymıştır?'; why = 'Arkadaşı: ' + a + ' + ' + c + ' = ' + (a + c) + '. İkisi birlikte: ' + a + ' + ' + (a + c) + ' = ' + C + '.'; }
  if (C <= 0 || C >= 1000) return TURLER.pbTek(r);
  const s = sayiSecenek(r, C, r.shuffle([t === 2 ? a + c : a + b, t === 0 ? a + b + c : C + 20, C + 10, C - 10, C + 100, C - 100].filter(function (x) { return x !== C && x > 0; })), 1, 1500);
  return { q: q, opts: s.opts, ans: s.ans, kanit: { a: a, b: b, c: c, t: t }, why: why };
});
turEkle('pbUc', 'MAT.3.2.6', function (r) {
  const ad = r.pick(PB_AD), a = r.int(150, 400), b = r.int(60, 240), c = r.int(30, 140), d = r.int(20, 120), t = r.int(0, 1); let q, C, why;
  if (t === 0) { C = a + b - c - d; q = ad + ' kumbarasında ' + a + ' lira biriktirdi. Kumbarasına ' + b + ' lira daha attı. Sonra ' + c + ' liralık bir kitap ve ' + d + ' liralık bir oyuncak aldı. Kumbarada kaç lira kaldı?'; why = 'Önce toplam para: ' + a + ' + ' + b + ' = ' + (a + b) + '. Kitap alınca: ' + (a + b) + ' − ' + c + ' = ' + (a + b - c) + '. Oyuncak alınca: ' + (a + b - c) + ' − ' + d + ' = ' + C + '.'; }
  else { C = a - b + c + d; if (a <= b) return TURLER.pbIki(r); q = 'Bir otobüste ' + a + ' yolcu vardı. İlk durakta ' + b + ' yolcu indi. Sonraki iki durakta ' + c + ' ve ' + d + ' yolcu bindi. Otobüste şimdi kaç yolcu vardır?'; why = 'İnenler çıkarılır: ' + a + ' − ' + b + ' = ' + (a - b) + '. Binenler eklenir: ' + (a - b) + ' + ' + c + ' = ' + (a - b + c) + '; ' + (a - b + c) + ' + ' + d + ' = ' + C + '.'; }
  if (C <= 0 || C >= 1000) return TURLER.pbIki(r);
  const s = sayiSecenek(r, C, r.shuffle([C + 10, C - 10, C + 100, C - 100, a + b, C + d, C + 20].filter(function (x) { return x !== C && x > 0; })), 1, 1500);
  return { q: q, opts: s.opts, ans: s.ans, kanit: { a: a, b: b, c: c, d: d, t: t }, why: why };
});
const PB_KUTU = [['kutuda', 'kalem', 'kutu'], ['pakette', 'bisküvi', 'paket'], ['sırada', 'öğrenci', 'sıra'], ['rafta', 'kitap', 'raf'], ['tabakta', 'kurabiye', 'tabak'], ['sepette', 'yumurta', 'sepet']];
turEkle('pbCarp', 'MAT.3.2.6', function (r) {
  const y = r.pick(PB_KUTU), n = r.int(3, 9), k = r.int(4, 24), C = n * k, s = sayiSecenek(r, C, r.shuffle([n + k, C + n, C - n, C + k, C - k, C + 10].filter(function (x) { return x !== C && x > 0; })), 1, 1500);
  return { q: 'Her ' + y[0] + ' ' + k + ' ' + y[1] + ' vardır. ' + n + ' ' + y[2] + ' içinde toplam kaç ' + y[1] + ' vardır?', opts: s.opts, ans: s.ans, kanit: { n: n, k: k }, why: 'Eşit gruplar çarpma ile bulunur: ' + n + ' × ' + k + ' = ' + C + '.' };
});
turEkle('pbBol', 'MAT.3.2.6', function (r) {
  const y = r.pick(PB_KUTU), n = r.int(2, 9), k = r.int(3, Math.min(24, Math.floor(99 / n))), T = n * k, s = sayiSecenek(r, k, r.shuffle([k + 1, k - 1, T - n, n, k + 2, T + n].filter(function (x) { return x !== k && x > 0; })), 1, 1500);
  return { q: T + ' ' + y[1] + ' ' + n + ' ' + y[2] + ' içine eşit olarak paylaştırılıyor. Her ' + y[0] + ' kaç ' + y[1] + ' olur?', opts: s.opts, ans: s.ans, kanit: { T: T, n: n }, why: 'Eşit paylaştırma bölme ile bulunur: ' + T + ' ÷ ' + n + ' = ' + k + '.' };
});
turEkle('pbCarpBol', 'MAT.3.2.6', function (r) {
  const y = r.pick([PB_KUTU[0], PB_KUTU[1], PB_KUTU[4], PB_KUTU[5]]), t = r.int(0, 2); let q, C, why, yan;
  if (t === 0) { const n = r.pick([2, 3, 4, 6]), k = r.pick([4, 6, 8, 12]), m = r.pick([2, 3, 4].filter(function (d) { return (n * k) % d === 0; })); C = n * k / m; q = 'Her ' + y[0] + ' ' + k + ' ' + y[1] + ' olan ' + n + ' ' + y[2] + ' vardır. Bunların hepsi ' + m + ' kişiye eşit paylaştırılıyor. Her kişiye kaç ' + y[1] + ' düşer?'; why = 'Önce toplam bulunur: ' + n + ' × ' + k + ' = ' + (n * k) + '. Sonra paylaştırılır: ' + (n * k) + ' ÷ ' + m + ' = ' + C + '.'; yan = [n * k, C + 1, C - 1, k, C + m, C * 2]; }
  else if (t === 1) { const n = r.int(3, 8), k = r.int(5, 12), e = r.int(3, 20); C = n * k + e; q = 'Her ' + y[0] + ' ' + k + ' ' + y[1] + ' olan ' + n + ' ' + y[2] + ' ve ayrıca ' + e + ' ' + y[1] + ' vardır. Toplam kaç ' + y[1] + ' vardır?'; why = 'Önce eşit gruplardaki ' + y[1] + ' sayısı bulunur: ' + n + ' × ' + k + ' = ' + (n * k) + '. Sonra ötekiler eklenir: ' + (n * k) + ' + ' + e + ' = ' + C + '.'; yan = [n * k, n + k + e, C + k, C - e - e, C + 10, (n + e) * k]; }
  else { const m = r.int(2, 5), k = r.int(3, 9), n = r.int(2, 5), T = m * k; C = k * n; q = T + ' ' + y[1] + ' ' + m + ' ' + y[2] + ' içine eşit paylaştırılmıştır. Buna göre ' + n + ' ' + y[2] + ' içinde kaç ' + y[1] + ' vardır?'; why = 'Önce bir ' + y[2] + ' içindeki sayı bulunur: ' + T + ' ÷ ' + m + ' = ' + k + '. Sonra ' + n + ' ile çarpılır: ' + n + ' × ' + k + ' = ' + C + '.'; yan = [k, T * n, C + k, C - k, T + n, C + 1]; if (n === m) yan.push(C + 2); }
  const s = sayiSecenek(r, C, r.shuffle(yan.filter(function (x) { return x !== C && x > 0 && x === Math.floor(x); })), 1, 1500);
  return { q: q, opts: s.opts, ans: s.ans, kanit: { t: t }, why: why };
});
turEkle('pbIslem', 'MAT.3.2.6', function (r) {
  const t = r.int(0, 3), a = r.int(4, 9), b = r.int(12, 60), opts = r.shuffle(['Toplama', 'Çıkarma', 'Çarpma', 'Bölme']), ad = r.pick(PB_AD);
  const liste = [
    [ad + ' bugün ' + b + ' sayfa kitap okudu. Ertesi gün ' + (b + 7) + ' sayfa daha okudu. İki günde toplam kaç sayfa okuduğunu bulmak için hangi işlem yapılır?', 'Toplama', 'İki miktar birleştirildiği için toplama yapılır.'],
    [(b + 30) + ' sayfalık bir kitabın ' + b + ' sayfası okundu. Geriye kaç sayfa kaldığını bulmak için hangi işlem yapılır?', 'Çıkarma', 'Bütünden okunan kısım ayrıldığı için çıkarma yapılır.'],
    ['Bir sınıfta ' + a + ' sıra ve her sırada 3 öğrenci vardır. Toplam öğrenci sayısını en kısa yoldan bulmak için hangi işlem yapılır?', 'Çarpma', 'Eşit gruplar olduğu için çarpma yapılır.'],
    [(a * 6) + ' ceviz ' + a + ' arkadaş arasında eşit paylaştırılacaktır. Her birine kaç ceviz düştüğünü bulmak için hangi işlem yapılır?', 'Bölme', 'Eşit paylaştırma olduğu için bölme yapılır.']
  ][t];
  return { q: liste[0], opts: opts, ans: opts.indexOf(liste[1]), kanit: { t: t }, why: liste[2] };
});
turEkle('pbKur', 'MAT.3.2.7', function (r) {
  const a = r.int(3, 9), b = r.int(2, 8), n = r.pick(['ceviz', 'bilye', 'kalem', 'balon', 'çilek']), t = r.int(0, 3);
  const P = [
    ['Bir sepette ' + (a * b) + ' ' + n + ' vardı. Sepete ' + b + ' ' + n + ' daha kondu. Sepette kaç ' + n + ' oldu?', (a * b) + ' + ' + b],
    ['Bir sepette ' + (a * b) + ' ' + n + ' vardı. ' + b + ' tanesi sepetten alındı. Sepette kaç ' + n + ' kaldı?', (a * b) + ' − ' + b],
    [a + ' çocuğun her birinde ' + b + ' ' + n + ' vardır. Toplam kaç ' + n + ' vardır?', a + ' × ' + b],
    [(a * b) + ' ' + n + ' ' + b + ' çocuğa eşit paylaştırıldı. Her çocuğa kaç ' + n + ' düştü?', (a * b) + ' ÷ ' + b]
  ], opts = r.shuffle(P.map(function (p) { return p[0]; }));
  return { q: 'Aşağıdaki problemlerden hangisi ' + P[t][1] + ' işlemiyle çözülür?', opts: opts, ans: opts.indexOf(P[t][0]), uzun: true, kanit: { a: a, b: b, t: t }, why: '"' + P[t][0] + '" problemi ' + P[t][1] + ' işlemiyle çözülür; ' + ['çünkü miktarlar birleştirilir.', 'çünkü bir miktar eksilir.', 'çünkü eşit gruplar vardır.', 'çünkü eşit paylaştırma vardır.'][t] };
});
konu({ id: 'm3-3-11', sinif: 3, ders: 'mat', birim: 2, ad: 'Problem çözelim, problem kuralım', cikti: 'MAT.3.2.6 · MAT.3.2.7',
  bolumler: ['Problem çözme adımları', 'Toplama ve çıkarma problemleri', 'Çarpma ve bölme problemleri', 'Problem kuralım'],
  sahneler: [
    sSira(0, 'Problem çözme adımları', [
      ['Merhaba! Bugün problem çözmeyi ve problem kurmayı öğreniyoruz. Bir problemi dört adımda çözeriz. Birinci adım: problemi anla. Ne verilmiş, ne isteniyor?', '🔍', 'Anla', 'Merhaba! 1. adım: problemi anla. Ne verilmiş, ne isteniyor?'],
      ['İkinci adım: plan yap. Hangi işlemleri, hangi sırayla yapacağına karar ver.', '📝', 'Planla', '2. adım: plan yap. Hangi işlemler, hangi sırayla?'],
      ['Üçüncü adım: planı uygula ve işlemleri yap.', '✏️', 'Uygula', '3. adım: planı uygula, işlemleri yap.'],
      ['Dördüncü adım: sonucu kontrol et. Cevap mantıklı mı?', '✅', 'Kontrol et', '4. adım: sonucu kontrol et.']
    ], ['Anla, planla, uygula, kontrol et.', 'Anla → planla → uygula → kontrol et']),
    sYazi(1, 'Toplama ve çıkarma problemi', [
      ['Bir kütüphanede iki yüz kırk beş hikâye, yüz otuz iki şiir kitabı var. Elli sekiz kitap ödünç verildi. Kütüphanede kaç kitap kaldı?', '245 hikâye + 132 şiir kitabı − 58 ödünç', { kutu: 'gri' }, '245 hikâye ve 132 şiir kitabı var. 58 kitap ödünç verildi. Kaç kitap kaldı?'],
      ['Önce bütün kitapları buluruz: iki yüz kırk beş artı yüz otuz iki, üç yüz yetmiş yedi.', '1. işlem: 245 + 132 = 377', { kutu: 'mavi' }],
      ['Sonra ödünç verilenleri çıkarırız: üç yüz yetmiş yedi eksi elli sekiz, üç yüz on dokuz.', '2. işlem: 377 − 58 = 319', { kutu: 'turuncu' }],
      ['Kütüphanede üç yüz on dokuz kitap kaldı.', 'Cevap: 319 kitap', { kutu: 'yesil' }]
    ], ['Bazı problemler birden fazla işlemle çözülür.', 'Adım adım, işlem işlem']),
    sYazi(2, 'Çarpma ve bölme problemi', [
      ['Her kutuda altı kalem var. Sekiz kutudaki kalemler dört sınıfa eşit paylaştırılıyor. Her sınıfa kaç kalem düşer?', '8 kutu × 6 kalem, 4 sınıfa eşit paylaşım', { kutu: 'gri' }, 'Her kutuda 6 kalem var. 8 kutudaki kalemler 4 sınıfa eşit paylaştırılıyor.'],
      ['Önce bütün kalemleri buluruz: sekiz kere altı, kırk sekiz.', '1. işlem: 8 × 6 = 48', { kutu: 'mavi' }],
      ['Sonra dört sınıfa paylaştırırız: kırk sekiz bölü dört, on iki.', '2. işlem: 48 ÷ 4 = 12', { kutu: 'turuncu' }],
      ['Her sınıfa on iki kalem düşer.', 'Cevap: 12 kalem', { kutu: 'yesil' }]
    ]),
    sKart(2, 'Hangi işlemi yapmalıyım?', [
      ['Problemde hangi işlemin yapılacağını düşünürken şunlara bakarız. Miktarlar birleşiyorsa toplama yaparız.', 'Birleştirme, ekleme: toplama', 'Miktarlar birleşiyorsa toplama yaparız.'],
      ['Bir miktar eksiliyorsa ya da fark soruluyorsa çıkarma yaparız.', 'Eksilme, fark, kalan: çıkarma'],
      ['Eşit gruplar varsa çarpma yaparız.', 'Eşit gruplar, kat: çarpma'],
      ['Eşit paylaştırma ya da gruplama varsa bölme yaparız.', 'Eşit paylaştırma, gruplama: bölme']
    ]),
    sYazi(3, 'Problem kuralım', [
      ['Şimdi biz bir problem kuralım. Elimizde yirmi dört bölü dört işlemi var.', '24 ÷ 4 = ?', { boy: 32 }],
      ['Bölme, eşit paylaştırmadır. Öyleyse bir paylaştırma hikâyesi yazarız.', 'Bölme: eşit paylaştırma hikâyesi', { kutu: 'sari' }],
      ['Örneğin: yirmi dört ceviz dört arkadaş arasında eşit paylaştırılıyor. Her birine kaç ceviz düşer?', '24 ceviz, 4 arkadaş: her birine kaç ceviz?', { kutu: 'mavi' }],
      ['İyi bir problemde verilenler ve sorulan açıkça belli olur.', 'Verilenler belli, soru açık olmalı.', { kutu: 'yesil' }]
    ], ['Problem kurarken işleme uygun bir hikâye ve açık bir soru yazarız.', 'İşleme uygun hikâye + açık soru']),
    sKart(3, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Problemi dört adımda çözeriz: anla, planla, uygula, kontrol et.', 'Anla → planla → uygula → kontrol et', 'Problemi dört adımda çözeriz: anla, planla, uygula, kontrol et.'],
      ['Birleştirmede toplama, eksilmede çıkarma yaparız.', 'Birleştirme: toplama · Eksilme: çıkarma'],
      ['Eşit gruplarda çarpma, eşit paylaştırmada bölme yaparız.', 'Eşit gruplar: çarpma · Paylaştırma: bölme'],
      ['Problem kurarken işleme uygun bir hikâye ve açık bir soru yazarız.', 'Problem kur: uygun hikâye + açık soru']
    ])
  ],
  dene: DeneSecim(function (r) {
    const l = [];
    for (let i = 0; i < 4; i++) { const q = TURLER[['pbIslem', 'pbTek', 'pbCarp', 'pbBol'][i]](Rast(r.int(1, 999999))); l.push({ yonerge: i === 0 ? 'Problemi dikkatle oku. Önce ne verildiğini, ne istendiğini düşün.' : 'Sıradaki problem. Hangi işlemi yapacağına karar ver.', soru: q.q, secenekler: q.opts, dogru: q.ans, ipucu: 'Problemi yeniden oku: miktarlar birleşiyor mu, eksiliyor mu, eşit gruplar mı var, paylaştırılıyor mu?', tebrik: 'Doğru! ' + q.why }); }
    return l;
  }),
  turler: ['pbTek', 'pbIki', 'pbUc', 'pbCarp', 'pbBol', 'pbCarpBol', 'pbIslem', 'pbKur'],
  bolumTur: [['pbIslem'], ['pbTek', 'pbIki', 'pbUc'], ['pbCarp', 'pbBol', 'pbCarpBol'], ['pbKur']]
});

/* ================= MAT.3.2.8 Eşitlik ================= */
/* terazi: kefelerde ifadeler. egim: 0 dengede, -1 sol ağır, 1 sağ ağır */
function teraziIfadeSvg(sol, sag, egim) {
  const dy = egim === 0 ? 0 : egim < 0 ? 16 : -16, yl = 52 + dy, yr = 52 - dy;
  const kefe = function (x, y, metin, renk) { return '<path d="M' + x + ' ' + y + 'L' + (x - 58) + ' ' + (y + 74) + 'M' + x + ' ' + y + 'L' + (x + 58) + ' ' + (y + 74) + '" stroke="#8A98B8" stroke-width="2.5"/><path d="M' + (x - 70) + ' ' + (y + 74) + 'H' + (x + 70) + 'q-8 20 -70 20q-62 0 -70 -20Z" fill="#FFE9A8" stroke="#A8842A" stroke-width="3"/><rect x="' + (x - 64) + '" y="' + (y + 24) + '" width="128" height="50" rx="12" fill="' + renk[0] + '" stroke="' + renk[1] + '" stroke-width="2.5"/><text x="' + x + '" y="' + (y + 59) + '" font-size="' + (String(metin).length > 7 ? 23 : 28) + '" text-anchor="middle" fill="' + renk[1] + '" style="font-family:var(--f-display);font-weight:800">' + metin + '</text>'; };
  return '<svg viewBox="0 0 440 210" role="img" aria-label="Eşit kollu terazi: sol kefede ' + sol + ', sağ kefede ' + sag + '"><path d="M220 46V188M160 196H280" stroke="#5B6C93" stroke-width="8" stroke-linecap="round"/><path d="M80 ' + yl + 'L360 ' + yr + '" stroke="#22305A" stroke-width="7" stroke-linecap="round"/><circle cx="220" cy="52" r="9" fill="#22305A"/>' + kefe(80, yl, sol, RENK.mavi) + kefe(360, yr, sag, RENK.turuncu) + '</svg>';
}
function esIfade(r, hedef) {
  const t = r.int(0, 2);
  if (t === 0 && hedef >= 4) { const a = r.int(1, hedef - 1); return a + ' + ' + (hedef - a); }
  if (t === 1) { const b = r.int(1, 12); return (hedef + b) + ' − ' + b; }
  const bol = [2, 3, 4, 5, 6, 7, 8, 9].filter(function (d) { return hedef % d === 0 && hedef / d >= 2 && hedef / d <= 10; });
  if (bol.length) { const d = r.pick(bol); return d + ' × ' + (hedef / d); }
  const a = r.int(1, Math.max(1, hedef - 1)); return a + ' + ' + (hedef - a);
}
function esDeger(f) { const m = String(f).split(' '); return m[1] === '+' ? +m[0] + +m[2] : m[1] === '−' ? +m[0] - +m[2] : +m[0] * +m[2]; }
function esCift(r, esit) { for (let g = 0; g < 100; g++) { const h = r.int(8, 40), sol = esIfade(r, h), sag = esIfade(r, esit ? h : h + r.pick([-2, -1, 1, 2, 3])); if (sol !== sag && (esDeger(sol) === esDeger(sag)) === esit && sol.split(' ').reverse().join(' ') !== sag) return sol + ' = ' + sag; } return esit ? '5 + 3 = 6 + 2' : '5 + 3 = 6 + 3'; }
turEkle('esDogru', 'MAT.3.2.8', function (r) {
  const d = esCift(r, true), yan = []; let g = 0; while (yan.length < 3 && g++ < 50) { const y = esCift(r, false); if (yan.indexOf(y) < 0) yan.push(y); }
  const s = secenekKur(r, d, yan), m = d.split(' = ');
  return { q: 'Aşağıdaki eşitliklerden hangisi doğrudur?', opts: s.opts, ans: s.ans, uzun: false, gk: d, kanit: {}, why: m[0] + ' işleminin sonucu ' + esDeger(m[0]) + ', ' + m[1] + ' işleminin sonucu da ' + esDeger(m[1]) + ' olur. İki taraf aynı değerdedir.' };
});
turEkle('esYanlis', 'MAT.3.2.8', function (r) {
  const y = esCift(r, false), dog = []; let g = 0; while (dog.length < 3 && g++ < 50) { const d = esCift(r, true); if (dog.indexOf(d) < 0) dog.push(d); }
  const s = secenekKur(r, y, dog), m = y.split(' = ');
  return { q: 'Aşağıdaki eşitliklerden hangisi yanlıştır?', opts: s.opts, ans: s.ans, uzun: false, gk: y, kanit: {}, why: m[0] + ' işleminin sonucu ' + esDeger(m[0]) + ', ' + m[1] + ' işleminin sonucu ise ' + esDeger(m[1]) + ' olur. İki taraf aynı değerde olmadığı için bu eşitlik yanlıştır.' };
});
turEkle('esEksik', 'MAT.3.2.8', function (r) {
  const t = r.int(0, 2); let a, b, c, x, sol, sag, ses;
  if (t === 0) { a = r.int(5, 40); b = r.int(4, 30); c = r.int(2, a + b - 2); x = a + b - c; sol = a + ' + ' + b; sag = '▢ + ' + c; ses = a + ' artı ' + b + ', hangi sayı artı ' + c + ' işlemine eşittir?'; }
  else if (t === 1) { b = r.int(3, 20); a = b + r.int(5, 40); c = r.int(2, 15); x = a - b + c; sol = a + ' − ' + b; sag = '▢ − ' + c; ses = a + ' eksi ' + b + ', hangi sayı eksi ' + c + ' işlemine eşittir?'; }
  else { a = r.int(12, 60); b = r.int(3, 20); c = r.int(2, 15); x = a + b + c; sol = a + ' + ' + b; sag = '▢ − ' + c; ses = a + ' artı ' + b + ', hangi sayı eksi ' + c + ' işlemine eşittir?'; }
  const T = esDeger(sol), s = sayiSecenek(r, x, r.shuffle([T, x + 1, x - 1, x + c, Math.abs(x - c), x + 2, x + 10].filter(function (q) { return q !== x && q > 0; })), 1, 500);
  return { q: sol + ' = ' + sag + ' eşitliğinde ▢ yerine hangi sayı gelmelidir?', ses: ses, opts: s.opts, ans: s.ans, kanit: { t: t }, why: 'Sol taraf: ' + sol + ' = ' + T + '. Sağ taraf da ' + T + ' olmalıdır: ' + sag.replace('▢', x) + ' = ' + T + '. Cevap ' + x + '.' };
});
turEkle('esEksikCarp', 'MAT.3.2.8', function (r) {
  const L = [[2, 6, 3, 4], [2, 6, 4, 3], [3, 8, 4, 6], [3, 8, 6, 4], [2, 9, 3, 6], [2, 9, 6, 3], [4, 5, 2, 10], [4, 5, 10, 2], [3, 6, 2, 9], [3, 6, 9, 2], [4, 6, 3, 8], [4, 6, 8, 3], [2, 8, 4, 4], [4, 9, 6, 6], [2, 10, 4, 5], [2, 10, 5, 4], [3, 10, 5, 6], [3, 10, 6, 5], [5, 8, 4, 10], [5, 8, 10, 4], [3, 4, 2, 6], [3, 4, 6, 2], [6, 6, 4, 9], [6, 6, 9, 4]], v = r.pick(L), p = v[0] * v[1];
  const s = sayiSecenek(r, v[2], r.shuffle([v[0], v[1], v[2] + 1, v[2] - 1, v[2] + 2, p - v[3]].filter(function (q) { return q !== v[2] && q > 0; })), 1, 200);
  return { q: v[0] + ' × ' + v[1] + ' = ▢ × ' + v[3] + ' eşitliğinde ▢ yerine hangi sayı gelmelidir?', ses: v[0] + ' çarpı ' + v[1] + ', hangi sayı çarpı ' + v[3] + ' işlemine eşittir?', opts: s.opts, ans: s.ans, kanit: { v: v }, why: 'Sol taraf: ' + v[0] + ' × ' + v[1] + ' = ' + p + '. Sağ taraf da ' + p + ' olmalıdır: ' + v[2] + ' × ' + v[3] + ' = ' + p + '. Cevap ' + v[2] + '.' };
});
turEkle('esTerazi', 'MAT.3.2.8', function (r) {
  const a = r.int(4, 20), b = r.int(3, 15), c = r.int(2, a + b - 2), x = a + b - c, s = sayiSecenek(r, x, r.shuffle([a + b, x + 1, x - 1, x + c, x + 2, Math.abs(a - c)].filter(function (q) { return q !== x && q > 0; })), 1, 200);
  return { q: 'Terazi dengededir. Sağ kefedeki ? yerine hangi sayı gelmelidir?', svg: teraziIfadeSvg(a + ' + ' + b, '? + ' + c, 0), gk: a + '+' + b + '=' + c, opts: s.opts, ans: s.ans, kanit: { a: a, b: b, c: c }, why: 'Terazi dengede olduğuna göre iki kefe aynı değerdedir. Sol kefe: ' + a + ' + ' + b + ' = ' + (a + b) + '. Sağ kefe: ' + x + ' + ' + c + ' = ' + (a + b) + '. Cevap ' + x + '.' };
});
turEkle('esIsaret', 'MAT.3.2.8', function (r) {
  const m = r.int(0, 2), h = r.int(8, 40), sol = esIfade(r, h), sag = esIfade(r, m === 0 ? h : m === 1 ? h + r.int(1, 4) : Math.max(2, h - r.int(1, 4))), vs = esDeger(sol), vg = esDeger(sag), opts = ['=', '<', '>'];
  return { q: sol + ' ▢ ' + sag + ' : kutuya hangi işaret gelmelidir?', ses: sol + ' ile ' + sag + ' işlemlerinin sonuçları karşılaştırılıyor. Araya hangi işaret gelmelidir?', opts: opts, ans: vs === vg ? 0 : vs < vg ? 1 : 2, gk: sol + '|' + sag, kanit: {}, why: 'Sol taraf: ' + sol + ' = ' + vs + '. Sağ taraf: ' + sag + ' = ' + vg + '. ' + vs + (vs === vg ? ' = ' : vs < vg ? ' < ' : ' > ') + vg + ' olduğundan "' + opts[vs === vg ? 0 : vs < vg ? 1 : 2] + '" işareti gelir.' };
});
turEkle('esAyni', 'MAT.3.2.8', function (r) {
  const h = r.int(8, 40), ana = esIfade(r, h); let d, g = 0; do { d = esIfade(r, h); } while ((d === ana || d.split(' ').reverse().join(' ') === ana) && g++ < 50);
  const yan = []; g = 0; while (yan.length < 3 && g++ < 80) { const y = esIfade(r, h + r.pick([-3, -2, -1, 1, 2, 3])); if (esDeger(y) !== h && yan.indexOf(y) < 0 && esDeger(y) > 0) yan.push(y); }
  const s = secenekKur(r, d, yan);
  return { q: 'Hangi ifade ' + ana + ' ile aynı değerdedir?', opts: s.opts, ans: s.ans, gk: ana + '|' + d, kanit: {}, why: ana + ' = ' + h + '. ' + d + ' = ' + h + '. İkisi de ' + h + ' ettiği için ' + ana + ' = ' + d + ' yazılabilir.' };
});
konu({ id: 'm3-3-12', sinif: 3, ders: 'mat', birim: 2, ad: 'Eşitlik', cikti: 'MAT.3.2.8',
  bolumler: ['Eşit işareti ne anlatır?', 'Terazi gibi düşün', 'Eşitliği sağlayan sayıyı bulalım'],
  sahneler: [
    sYazi(0, 'Eşit işareti ne anlatır?', [
      ['Merhaba! Bugün eşit işaretinin ne anlattığını öğreniyoruz. Eşit işareti, iki tarafın aynı değerde olduğunu gösterir.', 'Eşit işareti (=): iki taraf aynı değerde', { kutu: 'sari' }, 'Merhaba! Eşit işareti, iki tarafın aynı değerde olduğunu gösterir.'],
      ['Beş artı üç, sekize eşittir.', '5 + 3 = 8', { kutu: 'mavi' }],
      ['İşlemi sağa da yazabiliriz: sekiz, beş artı üçe eşittir.', '8 = 5 + 3', { kutu: 'turuncu' }],
      ['İki tarafta da işlem olabilir: beş artı üç, altı artı ikiye eşittir. Çünkü ikisi de sekiz eder.', '5 + 3 = 6 + 2', { kutu: 'yesil' }]
    ], ['Eşit işareti "sonucu yaz" demek değildir; "iki taraf aynı" demektir.', '= : iki taraf aynı değerde']),
    { b: 1, kur: function (S) {
      const bs = sBaslik(S, 'Terazi gibi düşün'), t1 = sSvg(S, 180, 150, teraziIfadeSvg('5 + 3', '6 + 2', 0), 300), t2 = sSvg(S, 470, 150, teraziIfadeSvg('5 + 3', '6 + 3', 1), 300);
      const e1 = sKutu(S, 180, 252, 220, 40, 'yesil', '5 + 3 = 6 + 2', 21, 1), e2 = sKutu(S, 470, 252, 220, 40, 'pembe', '5 + 3 ≠ 6 + 3', 21, 1);
      S.adim('Eşitliği bir terazi gibi düşünebiliriz. Sol kefede beş artı üç, sağ kefede altı artı iki var. İkisi de sekiz ettiği için terazi dengede durur.', 'Sol kefe 5 + 3, sağ kefe 6 + 2: ikisi de 8, terazi dengede.', function () { gir(bs); gir(t1); gir(e1, 500, 5200); });
      S.adim('Sağ kefeye altı artı üç koyarsak dokuz eder. Dokuz sekizden büyüktür; terazi sağa eğilir. Artık eşitlik yoktur.', 'Sağ kefe 6 + 3 = 9 olursa terazi sağa eğilir: eşitlik bozulur.', function () { gir(t2); gir(e2, 500, 4200); });
      seritAdimi(S, ['Terazi dengedeyse iki taraf eşittir.', 'Denge = eşitlik']);
    } },
    sYazi(1, 'Eşit mi, değil mi?', [
      ['Bir eşitliğin doğru olup olmadığını anlamak için iki tarafı ayrı ayrı hesaplarız.', null],
      ['Yedi artı beş, on iki. Altı artı altı da on iki. Eşitlik doğru.', '7 + 5 = 6 + 6   (12 = 12)', { kutu: 'yesil' }, '7 + 5 = 12 ve 6 + 6 = 12: eşitlik doğru.'],
      ['Dört kere üç, on iki. Altı kere iki de on iki. Eşitlik doğru.', '4 × 3 = 6 × 2   (12 = 12)', { kutu: 'mavi' }, '4 × 3 = 12 ve 6 × 2 = 12: eşitlik doğru.'],
      ['Dokuz artı iki, on bir. Beş artı beş, on. On bir ile on eşit değildir.', '9 + 2 ≠ 5 + 5   (11 ≠ 10)', { kutu: 'pembe' }, '9 + 2 = 11 ve 5 + 5 = 10: eşit değil.']
    ], ['Eşit olmayan durumlar için eşit değildir işaretini kullanırız.', '≠ : eşit değildir']),
    sYazi(2, 'Eşitliği sağlayan sayıyı bulalım', [
      ['Sekiz artı dört, hangi sayı artı beşe eşittir?', '8 + 4 = ▢ + 5', { boy: 32 }, 'Sekiz artı dört, hangi sayı artı beşe eşittir?'],
      ['Önce bildiğimiz tarafı hesaplarız: sekiz artı dört, on iki.', 'Sol taraf: 8 + 4 = 12', { kutu: 'mavi' }],
      ['Sağ taraf da on iki olmalı. Hangi sayıya beş eklersek on iki eder? Yedi.', 'Sağ taraf: ▢ + 5 = 12  →  ▢ = 7', { kutu: 'turuncu' }, 'Sağ taraf da 12 olmalı: 7 + 5 = 12.'],
      ['Kontrol edelim: sekiz artı dört, on iki; yedi artı beş, on iki.', '8 + 4 = 7 + 5', { kutu: 'yesil' }]
    ], ['Önce bilinen tarafı hesapla, sonra öteki tarafı ona eşitle.', 'Bilinen tarafı hesapla, ötekini eşitle']),
    sYazi(2, 'Çarpmada eşitlik', [
      ['Aynı yolu çarpmada da kullanırız. Üç kere sekiz, hangi sayı kere altıya eşittir?', '3 × 8 = ▢ × 6', { boy: 32 }, 'Üç kere sekiz, hangi sayı kere altıya eşittir?'],
      ['Sol taraf: üç kere sekiz, yirmi dört.', 'Sol taraf: 3 × 8 = 24', { kutu: 'mavi' }],
      ['Hangi sayıyı altı ile çarparsak yirmi dört eder? Dört.', 'Sağ taraf: ▢ × 6 = 24  →  ▢ = 4', { kutu: 'turuncu' }, 'Sağ taraf da 24 olmalı: 4 × 6 = 24.'],
      ['Üç kere sekiz, dört kere altıya eşittir.', '3 × 8 = 4 × 6', { kutu: 'yesil' }]
    ]),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Eşit işareti, iki tarafın aynı değerde olduğunu gösterir.', '= : iki taraf aynı değerde', 'Eşit işareti, iki tarafın aynı değerde olduğunu gösterir.'],
      ['Eşitlik, dengede duran bir terazi gibidir.', 'Eşitlik: dengede duran terazi'],
      ['Eşitliğin doğruluğunu görmek için iki tarafı ayrı ayrı hesaplarız.', 'İki tarafı ayrı ayrı hesapla, karşılaştır.'],
      ['Verilmeyen sayıyı bulmak için önce bilinen tarafı hesaplarız.', 'Önce bilinen taraf, sonra verilmeyen sayı']
    ])
  ],
  dene: DeneSayi(function (r) {
    const tur = function (y) { const a = r.int(4, 15), b = r.int(3, 12), c = r.int(2, a + b - 2), x = a + b - c; return { yonerge: y, gorsel: teraziIfadeSvg(a + ' + ' + b, '? + ' + c, 0), soru: a + ' + ' + b + ' = ? + ' + c, cevap: x, ipucu: 'Sol kefe ' + a + ' + ' + b + ' = ' + (a + b) + ' eder. Sağ kefe de ' + (a + b) + ' olmalı: hangi sayıya ' + c + ' eklersen ' + (a + b) + ' eder?', tebrik: 'Doğru! ' + a + ' + ' + b + ' = ' + x + ' + ' + c + ' (ikisi de ' + (a + b) + ').' }; };
    const v = r.pick([[2, 6, 3, 4], [3, 8, 4, 6], [2, 9, 3, 6], [4, 5, 2, 10], [3, 6, 2, 9], [4, 6, 3, 8]]);
    return [tur('Terazi dengede. Önce sol kefeyi hesapla, sonra ? yerine gelecek sayıyı tuşlarla yaz.'), tur('Bir terazi daha. İki kefe aynı değerde olmalı.'), tur('Devam edelim.'),
      { yonerge: 'Son tur: çarpmada eşitlik.', gorsel: teraziIfadeSvg(v[0] + ' × ' + v[1], '? × ' + v[3], 0), soru: v[0] + ' × ' + v[1] + ' = ? × ' + v[3], cevap: v[2], ipucu: 'Sol kefe ' + v[0] + ' × ' + v[1] + ' = ' + (v[0] * v[1]) + ' eder. Hangi sayıyı ' + v[3] + ' ile çarparsan ' + (v[0] * v[1]) + ' eder?', tebrik: 'Harika! ' + v[0] + ' × ' + v[1] + ' = ' + v[2] + ' × ' + v[3] + ' (ikisi de ' + (v[0] * v[1]) + ').' }];
  }),
  turler: ['esDogru', 'esYanlis', 'esEksik', 'esEksikCarp', 'esTerazi', 'esIsaret', 'esAyni'],
  bolumTur: [['esDogru', 'esAyni'], ['esTerazi', 'esIsaret', 'esYanlis'], ['esEksik', 'esEksikCarp']]
});
