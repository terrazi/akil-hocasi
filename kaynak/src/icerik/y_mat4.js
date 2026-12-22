/* ===== 4. sınıf Matematik · resmî programa göre eklenen yeni konular =====
   yüzer-biner ritmik sayma · 10, 100, 1000 ile çarpma ve bölme · çarpmanın özellikleri · eşitlik ve eşitsizlik ·
   çarpma-bölmede tahmin · üçgenleri kenarlarına göre sınıflama · küp ve açınımı · aynı çevreli şekiller · kütle birimleri */

/* ---------- 1. Yüzer ve biner ritmik sayma ---------- */
turEkle('m4Yuzer', 'MAT.4.1.1', function (r) {
  const adim = r.pick([100, 1000]), ad = adim === 100 ? 'yüzer' : 'biner', ileri = r() < 0.6;
  const bas = adim === 100 ? r.int(3, 85) * 100 : r.int(2, 8) * 1000;
  const dogru = ileri ? bas + adim : bas - adim;
  const s = secenekKur(r, String(dogru), tekilAl([dogru + adim, dogru - adim, bas + adim / 10, ileri ? bas - adim : bas + adim].filter(function (x) { return x > 0 && x !== dogru; }), 3).map(String));
  return { q: sayiNokta(bas) + ' sayısından sonra ' + ad + ' ' + ad + ' ' + (ileri ? 'ileri' : 'geri') + ' sayarken hangi sayı gelir?', gk: 'yz|' + bas + '|' + adim + '|' + ileri,
    opts: s.opts.map(function (x) { return sayiNokta(+x); }), ans: s.ans,
    why: ad[0].toUpperCase() + ad.slice(1) + ' ' + ad + ' ' + (ileri ? 'ileri' : 'geri') + ' sayarken her adımda ' + sayiNokta(adim) + ' ' + (ileri ? 'eklenir' : 'çıkarılır') + ': ' + sayiNokta(bas) + (ileri ? ' + ' : ' − ') + sayiNokta(adim) + ' = ' + sayiNokta(dogru) + '.' };
});
turEkle('m4YuzerEksik', 'MAT.4.1.1', function (r) {
  const adim = r.pick([100, 1000]), ad = adim === 100 ? 'yüzer' : 'biner';
  const bas = adim === 100 ? r.int(2, 60) * 100 : r.int(1, 5) * 1000;
  const dizi = [bas, bas + adim, bas + 2 * adim, bas + 3 * adim, bas + 4 * adim], gizli = r.int(1, 3), dogru = dizi[gizli];
  const gos = dizi.map(function (x, i) { return i === gizli ? '▢' : sayiNokta(x); }).join(', ');
  const s = secenekKur(r, String(dogru), tekilAl([dogru + adim, dogru - adim, dogru + 2 * adim, dogru + adim / 10].filter(function (x) { return x > 0 && x !== dogru; }), 3).map(String));
  return { q: ad[0].toUpperCase() + ad.slice(1) + ' ' + ad + ' ritmik sayma örüntüsünde ▢ yerine hangi sayı gelmelidir? ' + gos, gk: 'yze|' + bas + '|' + adim + '|' + gizli,
    opts: s.opts.map(function (x) { return sayiNokta(+x); }), ans: s.ans,
    why: 'Her sayı bir öncekinden ' + sayiNokta(adim) + ' fazladır. ▢ yerine ' + sayiNokta(dogru) + ' gelir.' };
});
soruDY('m4YuzerBilgi', 'MAT.4.1.1', 'Ritmik sayma',
  ['Yüzer yüzer sayarken her adımda 100 eklenir.', 'Biner biner sayarken her adımda 1.000 eklenir.',
   'Yüzer yüzer sayarken yüzler basamağı birer artar.', 'Biner biner sayarken binler basamağı birer artar.',
   'Geriye doğru yüzer sayarken her adımda 100 çıkarılır.', 'Ritmik sayma, aynı sayıyı tekrar tekrar ekleyerek ya da çıkararak yapılır.'],
  [['Yüzer yüzer sayarken her adımda 10 eklenir.', 'Yüzer yüzer sayarken her adımda 100 eklenir.'],
   ['Biner biner sayarken her adımda 100 eklenir.', 'Biner biner sayarken her adımda 1.000 eklenir.'],
   ['Yüzer yüzer sayarken birler basamağı değişir.', 'Yüzer yüzer sayarken yüzler basamağı değişir.'],
   ['Geriye doğru biner sayarken 1.000 eklenir.', 'Geriye doğru biner sayarken 1.000 çıkarılır.'],
   ['Ritmik saymada her adımda farklı bir sayı eklenir.', 'Ritmik saymada her adımda aynı sayı eklenir ya da çıkarılır.'],
   ['Biner biner sayarken yüzler basamağı artar.', 'Biner biner sayarken binler basamağı artar.']]);

kKonu('m4-9-1', 4, 'mat', 0, 'Yüzer ve biner ritmik saymalar', 'MAT.4.1.1', ['m4YuzerBilgi', 'm4Yuzer', 'm4YuzerEksik'], [
  ['Yüzer yüzer sayma', [
    ['Yüzer yüzer saymak, her adımda 100 eklemektir.', 'Her adım 100'],
    ['100, 200, 300, 400… diye sayarız.', 'Sayış'],
    ['Yüzer sayarken yüzler basamağı birer artar.', 'Yüzler artar'],
    ['Birler ve onlar basamağı değişmez.', 'Diğerleri aynı'],
    ['Geriye doğru yüzer sayarsak her adımda 100 çıkarırız.', 'Geri sayış'],
  ], ['Yüzer saymada her adım 100\u2019dür.', 'Yüzer']],
  ['Biner biner sayma', [
    ['Biner biner saymak, her adımda 1.000 eklemektir.', 'Her adım 1.000'],
    ['1.000, 2.000, 3.000, 4.000… diye sayarız.', 'Sayış'],
    ['Biner sayarken binler basamağı birer artar.', 'Binler artar'],
    ['4.000\u2019den sonra 5.000, 5.000\u2019den sonra 6.000 gelir.', 'Örnek'],
    ['Geriye doğru biner sayarsak her adımda 1.000 çıkarırız.', 'Geri sayış'],
  ], ['Biner saymada her adım 1.000\u2019dir.', 'Biner']],
  ['Örüntüyü tamamlayalım', [
    ['Ritmik sayma bir örüntü oluşturur.', 'Örüntü'],
    ['Örüntüde ilk sayılara bakarak adımı buluruz.', 'Adımı bulma'],
    ['2.300, 2.400, ▢, 2.600 örüntüsünde kural +100\u2019dür.', 'Kural'],
    ['▢ yerine 2.500 gelir.', 'Eksik sayı'],
    ['Aynı kuralı sürdürerek örüntüyü uzatırız.', 'Uzatma'],
  ], ['Kuralı bulursak örüntüyü tamamlarız.', 'Örüntü']],
]);

/* ---------- 2. 10, 100, 1000 ile çarpma ---------- */
turEkle('m4Carp10', 'MAT.4.3.1', function (r) {
  const k = r.pick([10, 100, 1000]), n = k === 1000 ? r.int(2, 99) : r.int(2, 999), dogru = n * k, z = String(k).length - 1;
  const s = secenekKur(r, String(dogru), tekilAl([dogru * 10, n * (k / 10), dogru / 10, dogru + k].filter(function (x) { return x !== dogru && x > 0 && x === Math.floor(x); }), 3).map(String));
  return { q: n + ' × ' + sayiNokta(k) + ' işleminin sonucu kaçtır?', gk: 'c10|' + n + '|' + k, opts: s.opts.map(function (x) { return sayiNokta(+x); }), ans: s.ans,
    why: 'Bir sayıyı ' + sayiNokta(k) + ' ile çarparken sayının sağına ' + z + ' sıfır eklenir: ' + n + ' × ' + sayiNokta(k) + ' = ' + sayiNokta(dogru) + '.' };
});
turEkle('m4Carp10Sifir', 'MAT.4.3.1', function (r) {
  const k = r.pick([10, 100, 1000]), z = String(k).length - 1;
  const s = secenekKur(r, String(z), tekilAl([z + 1, Math.max(1, z - 1), z + 2, 4].filter(function (x) { return x !== z; }), 3).map(String));
  return { q: 'Bir doğal sayıyı ' + sayiNokta(k) + ' ile kısa yoldan çarparken sayının sağına kaç sıfır eklenir?', gk: 'c10s|' + k, opts: s.opts, ans: s.ans,
    why: sayiNokta(k) + ' sayısında ' + z + ' sıfır vardır. Sayının sağına ' + z + ' sıfır eklenir.' };
});
soruDY('m4Carp10Bilgi', 'MAT.4.3.1', '10, 100 ve 1000 ile çarpma',
  ['Bir sayıyı 10 ile çarparken sayının sağına bir sıfır eklenir.', 'Bir sayıyı 100 ile çarparken sayının sağına iki sıfır eklenir.',
   'Bir sayıyı 1.000 ile çarparken sayının sağına üç sıfır eklenir.', '10, 100 ve 1.000 ile çarpma zihinden kolayca yapılır.',
   '35 × 10 = 350 olur.', '12 × 100 = 1.200 olur.'],
  [['Bir sayıyı 10 ile çarparken sayının sağına iki sıfır eklenir.', 'Bir sayıyı 10 ile çarparken sağına bir sıfır eklenir.'],
   ['Bir sayıyı 100 ile çarparken sayının sağına bir sıfır eklenir.', 'Bir sayıyı 100 ile çarparken sağına iki sıfır eklenir.'],
   ['Bir sayıyı 1.000 ile çarparken sayının sağına iki sıfır eklenir.', 'Bir sayıyı 1.000 ile çarparken sağına üç sıfır eklenir.'],
   ['35 × 10 = 3.500 olur.', '35 × 10 = 350 olur.'],
   ['12 × 100 = 120 olur.', '12 × 100 = 1.200 olur.'],
   ['Sayıyı 10 ile çarpınca sayı küçülür.', 'Sayıyı 10 ile çarpınca sayı büyür.']]);

kKonu('m4-9-2', 4, 'mat', 2, '10, 100 ve 1000 ile çarpma', 'MAT.4.3.1', ['m4Carp10Bilgi', 'm4Carp10Sifir', 'm4Carp10'], [
  ['10 ile çarpma', [
    ['10 ile çarpmak, sayıyı 10 kat büyütmektir.', '10 kat'],
    ['Sayının sağına bir sıfır eklenir.', 'Bir sıfır'],
    ['7 × 10 = 70 olur.', '7 × 10'],
    ['35 × 10 = 350 olur.', '35 × 10'],
    ['Basamaklar bir basamak sola kayar.', 'Kayma'],
  ], ['10 ile çarpınca sağa bir sıfır eklenir.', '10']],
  ['100 ve 1000 ile çarpma', [
    ['100 ile çarparken sayının sağına iki sıfır eklenir.', '100'],
    ['12 × 100 = 1.200 olur.', '12 × 100'],
    ['1.000 ile çarparken sayının sağına üç sıfır eklenir.', '1.000'],
    ['5 × 1.000 = 5.000 olur.', '5 × 1.000'],
    ['Eklenen sıfır sayısı, çarpandaki sıfır sayısı kadardır.', 'Sıfır sayısı'],
  ], ['Çarpandaki sıfır sayısı kadar sıfır eklenir.', 'Sıfır sayısı']],
  ['Zihinden hesaplama', [
    ['Alışveriş fiyatlarında kısa yol işimize yarar.', 'Alışveriş'],
    ['8 tane 100 TL\u2019lik, 800 TL eder.', '8 × 100'],
    ['40 × 10 = 400; sondaki sıfır bir tane daha artar.', 'Sıfırlı sayı'],
    ['Kısa yol işlemi çabuk ve doğru yapmamızı sağlar.', 'Hız'],
    ['Sonucu tahminle kontrol ederiz.', 'Kontrol'],
  ], ['Zihinden çarpma işlemi hızlandırır.', 'Zihinden']],
]);

/* ---------- 3. 10, 100, 1000 ile bölme ---------- */
turEkle('m4Bol10', 'MAT.4.3.3', function (r) {
  const k = r.pick([10, 100, 1000]), q = r.int(2, 99), n = q * k, z = String(k).length - 1;
  const s = secenekKur(r, String(q), tekilAl([q * 10, q * 100, q + 10, q + 1].filter(function (x) { return x !== q; }), 3).map(String));
  return { q: sayiNokta(n) + ' ÷ ' + sayiNokta(k) + ' işleminin sonucu kaçtır?', gk: 'b10|' + n + '|' + k, opts: s.opts, ans: s.ans,
    why: sayiNokta(n) + ' sayısının sağındaki ' + z + ' sıfır atılır: ' + sayiNokta(n) + ' ÷ ' + sayiNokta(k) + ' = ' + q + '.' };
});
turEkle('m4Bol10Eksik', 'MAT.4.3.3', function (r) {
  const k = r.pick([10, 100, 1000]), q = r.int(2, 60), n = q * k;
  const s = secenekKur(r, String(n), tekilAl([n * 10, n / 10, q + k, q * 10].filter(function (x) { return x !== n && x > 0 && x === Math.floor(x); }), 3).map(String));
  return { q: '▢ ÷ ' + sayiNokta(k) + ' = ' + q + ' işleminde ▢ yerine hangi sayı gelmelidir?', gk: 'b10e|' + q + '|' + k, opts: s.opts.map(function (x) { return sayiNokta(+x); }), ans: s.ans,
    why: 'Bölme ile çarpma birbirinin tersidir: ' + q + ' × ' + sayiNokta(k) + ' = ' + sayiNokta(n) + '. ▢ yerine ' + sayiNokta(n) + ' gelir.' };
});
soruDY('m4Bol10Bilgi', 'MAT.4.3.3', '10, 100 ve 1000 ile bölme',
  ['Sonu sıfırla biten bir sayıyı 10 ile bölerken sondaki bir sıfır atılır.', 'Sonu iki sıfırla biten bir sayıyı 100 ile bölerken sondaki iki sıfır atılır.',
   'Sonu üç sıfırla biten bir sayıyı 1.000 ile bölerken sondaki üç sıfır atılır.', '4.500 ÷ 100 = 45 olur.',
   '2.000 ÷ 1.000 = 2 olur.', 'Bölme ve çarpma birbirinin tersi işlemlerdir.'],
  [['Bir sayıyı 10 ile bölerken sağına bir sıfır eklenir.', 'Bir sayıyı 10 ile bölerken sondan bir sıfır atılır (sıfırla biten sayılarda).'],
   ['4.500 ÷ 100 = 450 olur.', '4.500 ÷ 100 = 45 olur.'],
   ['2.000 ÷ 1.000 = 20 olur.', '2.000 ÷ 1.000 = 2 olur.'],
   ['Bölme işlemi sayıyı hep büyütür.', 'Bölme işlemi sayıyı küçültür.'],
   ['5.000 ÷ 10 = 50 olur.', '5.000 ÷ 10 = 500 olur.'],
   ['Bölme ile çarpma birbiriyle ilişkisizdir.', 'Bölme ile çarpma birbirinin tersidir.']]);

kKonu('m4-9-3', 4, 'mat', 2, '10, 100 ve 1000 ile bölme', 'MAT.4.3.3', ['m4Bol10Bilgi', 'm4Bol10', 'm4Bol10Eksik'], [
  ['10 ile bölme', [
    ['Sonu sıfırla biten sayıyı 10\u2019a bölerken sondaki bir sıfır atılır.', 'Bir sıfır atılır'],
    ['70 ÷ 10 = 7 olur.', '70 ÷ 10'],
    ['350 ÷ 10 = 35 olur.', '350 ÷ 10'],
    ['Bölme, çarpmanın tersidir: 7 × 10 = 70.', 'Ters işlem'],
    ['Basamaklar bir basamak sağa kayar.', 'Kayma'],
  ], ['10 ile bölünce sondan bir sıfır atılır.', '10']],
  ['100 ve 1000 ile bölme', [
    ['100\u2019e bölerken sondaki iki sıfır atılır.', '100'],
    ['4.500 ÷ 100 = 45 olur.', '4.500 ÷ 100'],
    ['1.000\u2019e bölerken sondaki üç sıfır atılır.', '1.000'],
    ['6.000 ÷ 1.000 = 6 olur.', '6.000 ÷ 1.000'],
    ['Atılan sıfır sayısı, bölenin sıfır sayısı kadardır.', 'Sıfır sayısı'],
  ], ['Bölenin sıfır sayısı kadar sıfır atılır.', 'Sıfır sayısı']],
  ['Çarpma ile kontrol', [
    ['Bölmenin sonucunu çarparak kontrol ederiz.', 'Kontrol'],
    ['800 ÷ 100 = 8 ise 8 × 100 = 800 olmalıdır.', 'Örnek'],
    ['Sonuç doğruysa çarpma bölünen sayıyı verir.', 'Doğrulama'],
    ['Kalansız bölmede bu yöntem hep çalışır.', 'Kalansız'],
    ['Kısa yol, uzun işlemlerden bizi kurtarır.', 'Kısa yol'],
  ], ['Kısa yoldan bölmeyi çarparak kontrol ederiz.', 'Kontrol']],
]);

/* ---------- 4. Çarpmanın özellikleri ---------- */
turEkle('m4CarpOzel', 'MAT.4.3.2', function (r) {
  const t = r.int(0, 4), a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9);
  if (t === 0) {
    const s = secenekKur(r, String(a), tekilAl([b, a * b, a + b, a + 1].filter(function (x) { return x !== a; }), 3).map(String));
    return { q: a + ' × ' + b + ' = ' + b + ' × ▢ işleminde ▢ yerine hangi sayı gelmelidir?', gk: 'co0|' + a + '|' + b, opts: s.opts, ans: s.ans,
      why: 'Çarpmada çarpanların yeri değişse de sonuç değişmez: ' + a + ' × ' + b + ' = ' + b + ' × ' + a + '.' };
  }
  if (t === 1) {
    const s = secenekKur(r, String(b), tekilAl([a, c, a * b, b + 1].filter(function (x) { return x !== b; }), 3).map(String));
    return { q: '(' + a + ' × ' + b + ') × ' + c + ' = ' + a + ' × (▢ × ' + c + ') işleminde ▢ yerine hangi sayı gelmelidir?', gk: 'co1|' + a + '|' + b + '|' + c, opts: s.opts, ans: s.ans,
      why: 'Üç sayıyı çarparken hangi ikisini önce çarptığımız sonucu değiştirmez. ▢ yerine ' + b + ' gelir.' };
  }
  if (t === 2) {
    const dogru = c * 100, s = secenekKur(r, String(dogru), tekilAl([c * 10, c * 1000, c * 25 + 4, (c + 25) * 4].filter(function (x) { return x !== dogru; }), 3).map(String));
    return { q: c + ' × 25 × 4 işlemini çarpanların sırasını değiştirerek kolayca yaparsak sonuç kaç olur?', gk: 'co2|' + c, opts: s.opts.map(function (x) { return sayiNokta(+x); }), ans: s.ans,
      why: '25 × 4 = 100 olduğundan önce onları çarparız: 100 × ' + c + ' = ' + sayiNokta(dogru) + '. Çarpanların sırası sonucu değiştirmez.' };
  }
  if (t === 3) {
    const bir = r() < 0.5, n = r.int(11, 99);
    const dogru = bir ? n : 0, aday = bir ? [0, 1, n + 1, n * 10] : [n, 1, n * 10, n + 1];
    const s = secenekKur(r, String(dogru), tekilAl(aday.filter(function (x) { return x !== dogru; }), 3).map(String));
    return { q: n + ' × ' + (bir ? 1 : 0) + ' işleminin sonucu kaçtır?', gk: 'co3|' + n + '|' + bir, opts: s.opts, ans: s.ans,
      why: bir ? 'Bir sayıyı 1 ile çarparsak sayı değişmez: ' + n + ' × 1 = ' + n + '.' : 'Bir sayıyı 0 ile çarparsak sonuç hep 0 olur: ' + n + ' × 0 = 0.' };
  }
  const ornek = [['6 × 9 = 9 × 6', 'Değişme özelliği'], ['(2 × 3) × 4 = 2 × (3 × 4)', 'Birleşme özelliği'], ['8 × 1 = 8', '1 ile çarpma'], ['7 × 0 = 0', '0 ile çarpma']];
  const e = r.pick(ornek), s = secenekKur(r, e[1], ornek.filter(function (x) { return x[1] !== e[1]; }).map(function (x) { return x[1]; }));
  return { q: e[0] + ' eşitliği çarpmanın hangi özelliğini gösterir?', gk: 'co4|' + e[0], opts: s.opts, ans: s.ans,
    why: e[0] + ' eşitliği "' + e[1].toLowerCase() + '" gösterir.' };
});
soruDY('m4CarpBilgi', 'MAT.4.3.2', 'Çarpmanın özellikleri',
  ['Çarpmada çarpanların yeri değişse de sonuç değişmez.', 'Üç sayıyı çarparken hangi iki sayıyı önce çarptığımız sonucu değiştirmez.',
   'Bir sayıyı 1 ile çarparsak sayı değişmez.', 'Bir sayıyı 0 ile çarparsak sonuç 0 olur.',
   '25 × 4 = 100 olduğundan 25 × 7 × 4 işlemi kolayca yapılır.', 'Çarpanların sırasını değiştirmek işlemi kolaylaştırabilir.'],
  [['Çarpmada çarpanların yeri değişirse sonuç değişir.', 'Çarpmada çarpanların yeri değişse de sonuç değişmez.'],
   ['Üç sayıyı çarparken çarpma sırası sonucu değiştirir.', 'Üç sayıyı çarparken çarpma sırası sonucu değiştirmez.'],
   ['Bir sayıyı 1 ile çarparsak sonuç 1 olur.', 'Bir sayıyı 1 ile çarparsak sayı değişmez.'],
   ['Bir sayıyı 0 ile çarparsak sayı değişmez.', 'Bir sayıyı 0 ile çarparsak sonuç 0 olur.'],
   ['Çarpmada çarpanların sırasını değiştirmek hiçbir işe yaramaz.', 'Çarpanların sırasını değiştirmek işlemi kolaylaştırabilir.'],
   ['4 × 9 ile 9 × 4 farklı sonuç verir.', '4 × 9 ile 9 × 4 aynı sonucu verir.']]);

kKonu('m4-9-4', 4, 'mat', 2, 'Çarpmanın özellikleri', 'MAT.4.3.2', ['m4CarpBilgi', 'm4CarpOzel'], [
  ['Çarpanların yeri', [
    ['Çarpmada çarpanların yeri değişse de sonuç değişmez.', 'Yer değişir'],
    ['6 × 9 = 54 ve 9 × 6 = 54 olur.', 'Örnek'],
    ['Buna çarpmanın değişme özelliği denir.', 'Değişme'],
    ['Çarpma tablosunda her sonuç iki kez görünür.', 'Tablo'],
    ['Bilinen çarpımı ters çevirerek bulmak işimizi kolaylaştırır.', 'Kolaylık'],
  ], ['Çarpanların yeri değişse sonuç aynı kalır.', 'Değişme']],
  ['Üç sayının çarpımı', [
    ['Üç sayıyı çarparken önce hangi ikisini çarptığımız önemli değildir.', 'Sıra serbest'],
    ['(2 × 3) × 4 = 6 × 4 = 24 olur.', 'Birinci yol'],
    ['2 × (3 × 4) = 2 × 12 = 24 olur.', 'İkinci yol'],
    ['Sonuç aynıdır; buna birleşme özelliği denir.', 'Birleşme'],
    ['Kolay çarpılacak ikiliyi önce seçebiliriz.', 'Kolay yol'],
  ], ['Üç sayının çarpımında sıra sonucu değiştirmez.', 'Birleşme']],
  ['1 ve 0 ile çarpma', [
    ['Bir sayıyı 1 ile çarparsak sayı aynı kalır.', '1 ile'],
    ['48 × 1 = 48 olur.', '48 × 1'],
    ['Bir sayıyı 0 ile çarparsak sonuç 0 olur.', '0 ile'],
    ['48 × 0 = 0 olur.', '48 × 0'],
    ['25 × 4 = 100 olduğundan 25 × 7 × 4 işleminde önce 25 × 4\u2019ü çarparız.', 'Kolay işlem'],
  ], ['Özellikleri bilmek işlemleri kolaylaştırır.', 'Özellikler']],
]);

/* ---------- 5. Eşitlik ve eşitsizlik ---------- */
turEkle('m4Esitlik', 'MAT.4.2.4', function (r) {
  const t = r.int(0, 5), x = r.int(5, 60), a = r.int(3, 40);
  let q, dogru, why;
  if (t === 0) { q = '▢ + ' + a + ' = ' + (x + a); dogru = x; why = 'Toplananı bulmak için toplamdan diğer toplananı çıkarırız: ' + (x + a) + ' − ' + a + ' = ' + x + '.'; }
  else if (t === 1) { q = a + ' + ▢ = ' + (x + a); dogru = x; why = (x + a) + ' − ' + a + ' = ' + x + '.'; }
  else if (t === 2) { q = '▢ − ' + a + ' = ' + x; dogru = x + a; why = 'Eksileni bulmak için farka çıkanı ekleriz: ' + x + ' + ' + a + ' = ' + (x + a) + '.'; }
  else if (t === 3) { const k = r.int(2, 9); q = '▢ × ' + k + ' = ' + (x * k); dogru = x; why = 'Çarpanı bulmak için çarpımı diğer çarpana böleriz: ' + (x * k) + ' ÷ ' + k + ' = ' + x + '.'; }
  else if (t === 4) { const k = r.int(2, 9); q = '▢ ÷ ' + k + ' = ' + x; dogru = x * k; why = 'Bölüneni bulmak için bölümü bölenle çarparız: ' + x + ' × ' + k + ' = ' + (x * k) + '.'; }
  else { q = (x + a) + ' − ▢ = ' + x; dogru = a; why = 'Çıkanı bulmak için eksilenden farkı çıkarırız: ' + (x + a) + ' − ' + x + ' = ' + a + '.'; }
  const s = secenekKur(r, String(dogru), tekilAl([dogru + 1, dogru - 1, dogru + 10, dogru * 2, dogru + a].filter(function (v) { return v > 0 && v !== dogru; }), 3).map(String));
  return { q: q + ' eşitliğinde ▢ yerine hangi sayı gelmelidir?', gk: 'es|' + t + '|' + x + '|' + a, opts: s.opts, ans: s.ans, why: why };
});
turEkle('m4EsitYap', 'MAT.4.2.4', function (r) {
  if (r() < 0.5) {
    const a = r.int(10, 40), b = r.int(5, 30), c = r.int(5, a + b - 3), dogru = a + b - c;
    const s = secenekKur(r, String(dogru), tekilAl([dogru + 1, dogru - 1, dogru + 10, a + b + c].filter(function (v) { return v > 0 && v !== dogru; }), 3).map(String));
    return { q: a + ' + ' + b + ' = ' + c + ' + ▢ eşitliğini sağlayan sayı kaçtır?', gk: 'ey0|' + a + '|' + b + '|' + c, opts: s.opts, ans: s.ans,
      why: 'Eşitliğin sol tarafı ' + (a + b) + ' eder. Sağ taraf da ' + (a + b) + ' olmalıdır: ' + c + ' + ' + dogru + ' = ' + (a + b) + '.' };
  }
  const P = r.pick([12, 16, 18, 20, 24, 30, 36, 40, 48, 60]), bol = [];
  for (let i = 2; i < P; i++) if (P % i === 0) bol.push(i);
  const a = r.pick(bol); let c = r.pick(bol); if (c === a) c = bol.find(function (v) { return v !== a; });
  const b = P / a, dogru = P / c;
  const s = secenekKur(r, String(dogru), tekilAl([dogru + 1, dogru - 1, dogru + 2, a + b].filter(function (v) { return v > 0 && v !== dogru; }), 3).map(String));
  return { q: a + ' × ' + b + ' = ' + c + ' × ▢ eşitliğini sağlayan sayı kaçtır?', gk: 'ey1|' + a + '|' + b + '|' + c, opts: s.opts, ans: s.ans,
    why: 'Eşitliğin sol tarafı ' + P + ' eder. Sağ taraf da ' + P + ' olmalıdır: ' + c + ' × ' + dogru + ' = ' + P + '.' };
});
turEkle('m4EsitSimge', 'MAT.4.2.4', function (r) {
  const a = r.int(10, 50), b = r.int(2, 30), c = r.int(2, 9), d = r.int(3, 12);
  const sol = a + b, sag = c * d;
  const dogru = sol > sag ? '>' : sol < sag ? '<' : '=';
  const s = secenekKur(r, dogru, ['>', '<', '=', '+'].filter(function (x) { return x !== dogru; }));
  return { q: a + ' + ' + b + ' ile ' + c + ' × ' + d + ' ifadelerini karşılaştırırken araya hangi simge konur?', gk: 'esy|' + a + '|' + b + '|' + c + '|' + d, opts: s.opts, ans: s.ans,
    why: a + ' + ' + b + ' = ' + sol + ' ve ' + c + ' × ' + d + ' = ' + sag + '. ' + sol + (dogru === '=' ? ' = ' : dogru === '>' ? ' > ' : ' < ') + sag + ' olduğundan ' + dogru + ' konur.' };
});
soruDY('m4EsitBilgi', 'MAT.4.2.4', 'Eşitlik ve eşitsizlik',
  ['Eşit işareti (=), iki tarafın aynı değerde olduğunu gösterir.', 'Eşitliğin iki tarafına aynı sayıyı eklersek eşitlik bozulmaz.',
   'Eşit olmayan iki ifade, küçük olana fark kadar eklenerek eşit yapılabilir.', 'Eşitlikte bilinmeyen sayı, işlemin tersiyle bulunur.',
   '7 + 5 = 12 bir eşitliktir.', 'Terazi dengedeyse iki kefedeki değer eşittir.'],
  [['Eşit işareti, solun sağdan büyük olduğunu gösterir.', 'Eşit işareti, iki tarafın aynı değerde olduğunu gösterir.'],
   ['Eşitliğin yalnız bir tarafına bir şey eklersek eşitlik bozulmaz.', 'Eşitliğin yalnız bir tarafına bir şey eklersek eşitlik bozulur.'],
   ['Eşitlikte bilinmeyen sayı tahminle bulunur, işlem gerekmez.', 'Eşitlikte bilinmeyen sayı işlemin tersiyle bulunur.'],
   ['7 + 5 = 13 bir eşitliktir.', '7 + 5 = 12 bir eşitliktir.'],
   ['Terazi bir yana eğikse iki kefedeki değer eşittir.', 'Terazi dengedeyse iki kefedeki değer eşittir.'],
   ['Eşit olmayan iki ifade hiçbir zaman eşit yapılamaz.', 'Eşit olmayan iki ifade, fark kadar eklenerek eşit yapılabilir.']]);

kKonu('m4-9-5', 4, 'mat', 2, 'Eşitlik ve eşitsizlik', 'MAT.4.2.4', ['m4EsitBilgi', 'm4Esitlik', 'm4EsitYap', 'm4EsitSimge'], [
  ['Eşitlik nedir?', [
    ['Eşitlik, iki tarafın aynı değerde olmasıdır.', 'Eşitlik'],
    ['Eşit işareti (=) iki tarafın dengede olduğunu gösterir.', '= işareti'],
    ['7 + 5 = 12 bir eşitliktir; her iki taraf 12\u2019dir.', 'Örnek'],
    ['Dengedeki bir terazide iki kefe eşit ağırlıktadır.', 'Terazi'],
    ['Eşitliğin iki tarafına aynı sayıyı ekleyince denge bozulmaz.', 'Denge'],
  ], ['Eşitlikte iki taraf aynı değerdedir.', 'Eşitlik']],
  ['Bilinmeyeni bulalım', [
    ['Eşitlikte bazen bir sayı bilinmez.', 'Bilinmeyen'],
    ['▢ + 8 = 20 ise ▢ 20 − 8 = 12 olur.', 'Toplama'],
    ['▢ − 5 = 9 ise ▢ 9 + 5 = 14 olur.', 'Çıkarma'],
    ['▢ × 4 = 36 ise ▢ 36 ÷ 4 = 9 olur.', 'Çarpma'],
    ['Bilinmeyeni bulmak için ters işlem kullanırız.', 'Ters işlem'],
  ], ['Bilinmeyen sayı ters işlemle bulunur.', 'Ters işlem']],
  ['Eşit olmayanları eşitleme', [
    ['İki ifade her zaman eşit olmayabilir.', 'Eşit değil'],
    ['12 + 9 = 21 ile 30 − 4 = 26 eşit değildir; 21 < 26.', 'Karşılaştırma'],
    ['Küçük olana farkı eklersek eşit olurlar: 21 + 5 = 26.', 'Fark kadar ekle'],
    ['Karşılaştırmada <, > ve = simgelerini kullanırız.', 'Simgeler'],
    ['Önce iki tarafı ayrı ayrı hesaplar, sonra karşılaştırırız.', 'Sıra'],
  ], ['İfadeleri hesaplayıp eşitlerken farkı buluruz.', 'Eşitleme']],
]);

/* ---------- 6. Çarpma ve bölmede tahmin ---------- */
turEkle('m4CarpTahmin', 'MAT.4.3.5', function (r) {
  const a = r.int(21, 98), b = r.int(12, 98), ra = Math.round(a / 10) * 10, rb = Math.round(b / 10) * 10, dogru = ra * rb;
  const s = secenekKur(r, String(dogru), tekilAl([a * b, dogru * 10, dogru / 10, dogru + 100, dogru - 100].filter(function (x) { return x !== dogru && x > 0; }), 3).map(String));
  return { q: a + ' × ' + b + ' işleminin sonucunu sayıları en yakın onluğa yuvarlayarak tahmin edersek yaklaşık kaç olur?', gk: 'ct|' + a + '|' + b, opts: s.opts.map(function (x) { return sayiNokta(+x); }), ans: s.ans,
    why: a + ' sayısı en yakın onluğa ' + ra + ', ' + b + ' sayısı ' + rb + ' olur. ' + ra + ' × ' + rb + ' = ' + sayiNokta(dogru) + '.' };
});
turEkle('m4BolTahmin', 'MAT.4.3.5', function (r) {
  const dr = r.int(2, 5) * 10, d = dr + r.int(-4, 4), q = r.int(5, 30), nr = dr * q, n = nr + r.int(-4, 4);
  const s = secenekKur(r, String(q), tekilAl([q * 10, q + 10, Math.round(q / 2) + 1, q + 5].filter(function (x) { return x !== q && x > 0; }), 3).map(String));
  return { q: n + ' ÷ ' + d + ' işleminin sonucunu sayıları en yakın onluğa yuvarlayarak tahmin edersek yaklaşık kaç olur?', gk: 'bt|' + n + '|' + d, opts: s.opts, ans: s.ans,
    why: n + ' sayısı en yakın onluğa ' + nr + ', ' + d + ' sayısı ' + dr + ' olur. ' + nr + ' ÷ ' + dr + ' = ' + q + '.' };
});
soruDY('m4TahminBilgi', 'MAT.4.3.5', 'Çarpma ve bölmede tahmin',
  ['Tahmin, kesin sonuca yakın bir sonuç bulmaktır.', 'Tahmin için sayıları en yakın onluğa ya da yüzlüğe yuvarlarız.',
   'Birler basamağı 5 ya da daha büyükse sayı yukarı yuvarlanır.', 'Birler basamağı 4 ya da daha küçükse sayı aşağı yuvarlanır.',
   'Tahmin, sonucun mantıklı olup olmadığını kontrol etmemize yardım eder.', '48 × 21 işleminde 50 × 20 = 1.000 tahmini yapılır.'],
  [['Tahmin kesin sonucu verir.', 'Tahmin kesin sonuca yakın bir sonuç verir.'],
   ['Birler basamağı 7 ise sayı aşağı yuvarlanır.', 'Birler basamağı 7 ise sayı yukarı yuvarlanır.'],
   ['Birler basamağı 3 ise sayı yukarı yuvarlanır.', 'Birler basamağı 3 ise sayı aşağı yuvarlanır.'],
   ['Tahmin yapmak işlemlerde işe yaramaz.', 'Tahmin, sonucun mantıklı olup olmadığını kontrol etmemize yardım eder.'],
   ['Tahmin için sayıları büyütüp 1.000\u2019e yuvarlarız.', 'Tahmin için sayıları en yakın onluğa ya da yüzlüğe yuvarlarız.'],
   ['Yuvarlarken birler basamağı hiç dikkate alınmaz.', 'Yuvarlarken birler basamağına bakılır.']]);

kKonu('m4-9-6', 4, 'mat', 2, 'Çarpma ve bölmede tahmin', 'MAT.4.3.5', ['m4TahminBilgi', 'm4CarpTahmin', 'm4BolTahmin'], [
  ['Neden tahmin ederiz?', [
    ['Tahmin, kesin sonuca yakın bir sonuç bulmaktır.', 'Tahmin'],
    ['Alışverişte kabaca toplamı bulmak için tahmin yaparız.', 'Alışveriş'],
    ['Tahmin, bulduğumuz sonucu kontrol etmemizi sağlar.', 'Kontrol'],
    ['Tahmin için sayıları yuvarlarız.', 'Yuvarlama'],
    ['Yuvarlanan sayılarla işlem daha kolaydır.', 'Kolay işlem'],
  ], ['Tahmin, hızlı ve yaklaşık bir hesaptır.', 'Tahmin']],
  ['Çarpmada tahmin', [
    ['Sayıları en yakın onluğa yuvarlarız.', 'Yuvarla'],
    ['48 sayısı 50, 21 sayısı 20 olur.', 'Yuvarlanan'],
    ['50 × 20 = 1.000 yaklaşık sonucu verir.', 'Yaklaşık'],
    ['Kesin sonuç 48 × 21 = 1.008 olur.', 'Kesin sonuç'],
    ['İki sonuç birbirine çok yakındır.', 'Yakın'],
  ], ['Çarpmada yuvarlayıp çarparak tahmin ederiz.', 'Çarpma']],
  ['Bölmede tahmin', [
    ['Bölünen ve böleni en yakın onluğa yuvarlarız.', 'Yuvarla'],
    ['602 sayısı 600, 31 sayısı 30 olur.', 'Yuvarlanan'],
    ['600 ÷ 30 = 20 yaklaşık sonucu verir.', 'Kolay yol'],
    ['Tahminimiz sonuca yakın olur.', 'Yakın sonuç'],
    ['Sonucun yaklaşık olduğunu unutmayız.', 'Yaklaşık'],
  ], ['Bölmede de yuvarlayıp tahmin ederiz.', 'Bölme']],
]);

/* ---------- 7. Üçgenleri kenarlarına göre sınıflama ---------- */
turEkle('m4UcgenKenar', 'MAT.4.5.2', function (r) {
  const t = r.int(0, 2); let k, ad, cev;
  if (t === 0) { const a = r.int(3, 12); k = [a, a, a]; ad = 'Eşkenar üçgen'; cev = ['Çeşitkenar üçgen', 'Kare', 'Dikdörtgen']; }
  else if (t === 1) { const a = r.int(4, 12); let b = r.int(2, 2 * a - 1); if (b === a) b = a + 1; k = r.shuffle([a, a, b]); ad = 'İkizkenar üçgen'; cev = ['Eşkenar üçgen', 'Çeşitkenar üçgen', 'Kare']; }
  else { const a = r.int(3, 8), b = a + r.int(1, 3), c = b + r.int(1, 3); if (a + b <= c) return TURLER.m4UcgenKenar(r); k = [a, b, c]; ad = 'Çeşitkenar üçgen'; cev = ['Eşkenar üçgen', 'İkizkenar üçgen', 'Kare']; }
  const s = secenekKur(r, ad, cev);
  return { q: 'Kenar uzunlukları ' + k.join(' cm, ') + ' cm olan üçgen hangi üçgendir?', gk: 'uk|' + k.join('-'), opts: s.opts, ans: s.ans,
    why: t === 0 ? 'Üç kenarı da eşit olan üçgene eşkenar üçgen denir.' : t === 1 ? 'Yalnız iki kenarı eşit olan üçgene ikizkenar üçgen denir.' : 'Üç kenarı da farklı uzunlukta olan üçgene çeşitkenar üçgen denir.' };
});
turEkle('m4UcgenCevre', 'MAT.4.5.2', function (r) {
  if (r() < 0.5) {
    const a = r.int(3, 15), dogru = 3 * a, s = secenekKur(r, String(dogru), tekilAl([a * a, 2 * a, 4 * a, a + 3].filter(function (x) { return x !== dogru; }), 3).map(String));
    return { q: 'Bir kenarı ' + a + ' cm olan eşkenar üçgenin çevresi kaç cm\u2019dir?', gk: 'ucf|' + a, opts: s.opts, ans: s.ans, why: 'Eşkenar üçgenin üç kenarı eşittir: 3 × ' + a + ' = ' + dogru + ' cm.' };
  }
  const a = r.int(4, 14); let b = r.int(2, 2 * a - 1); if (b === a) b = a + 1;
  const dogru = 2 * a + b, s = secenekKur(r, String(dogru), tekilAl([3 * a, a + b, 2 * (a + b), 3 * b].filter(function (x) { return x !== dogru; }), 3).map(String));
  return { q: 'Eş kenarları ' + a + ' cm, üçüncü kenarı ' + b + ' cm olan ikizkenar üçgenin çevresi kaç cm\u2019dir?', gk: 'ucf2|' + a + '|' + b, opts: s.opts, ans: s.ans,
    why: 'Çevre, kenar uzunlukları toplamıdır: ' + a + ' + ' + a + ' + ' + b + ' = ' + dogru + ' cm.' };
});
soruDY('m4UcgenBilgi', 'MAT.4.5.2', 'Üçgenlerin kenarlara göre sınıflandırılması',
  ['Üç kenarı da eşit olan üçgene eşkenar üçgen denir.', 'İki kenarı eşit olan üçgene ikizkenar üçgen denir.',
   'Üç kenarı da farklı olan üçgene çeşitkenar üçgen denir.', 'Eşkenar üçgenin üç kenarı da aynı uzunluktadır.',
   'Çevre, bir şeklin kenar uzunlukları toplamıdır.', 'Üçgenler kenar uzunluklarına göre sınıflandırılır.'],
  [['Üç kenarı farklı olan üçgene eşkenar üçgen denir.', 'Üç kenarı da eşit olan üçgene eşkenar üçgen denir.'],
   ['Üç kenarı eşit olan üçgene çeşitkenar üçgen denir.', 'Üç kenarı farklı olan üçgene çeşitkenar üçgen denir.'],
   ['İkizkenar üçgenin hiçbir kenarı eşit değildir.', 'İkizkenar üçgenin iki kenarı eşittir.'],
   ['Eşkenar üçgenin kenarları farklı uzunluktadır.', 'Eşkenar üçgenin kenarları aynı uzunluktadır.'],
   ['Çevre, bir şeklin içinin büyüklüğüdür.', 'Çevre, bir şeklin kenar uzunlukları toplamıdır.'],
   ['Üçgenler yalnızca renklerine göre sınıflandırılır.', 'Üçgenler kenar uzunluklarına göre sınıflandırılır.']]);

kKonu('m4-9-7', 4, 'mat', 4, 'Üçgenleri kenarlarına göre sınıflayalım', 'MAT.4.5.2', ['m4UcgenBilgi', 'm4UcgenKenar', 'm4UcgenCevre'], [
  ['Üç tür üçgen', [
    ['Üçgenler kenar uzunluklarına göre sınıflandırılır.', 'Sınıflama'],
    ['Üç kenarı da eşit olana eşkenar üçgen denir.', 'Eşkenar'],
    ['İki kenarı eşit olana ikizkenar üçgen denir.', 'İkizkenar'],
    ['Üç kenarı farklı olana çeşitkenar üçgen denir.', 'Çeşitkenar'],
    ['Kenarları cetvelle ölçerek türünü buluruz.', 'Ölçme'],
  ], ['Kenarlara göre üç üçgen türü vardır.', 'Üç tür']],
  ['Kenarlara bakarak ayıralım', [
    ['5 cm, 5 cm, 5 cm: eşkenar üçgen.', 'Eşkenar'],
    ['4 cm, 4 cm, 6 cm: ikizkenar üçgen.', 'İkizkenar'],
    ['3 cm, 4 cm, 5 cm: çeşitkenar üçgen.', 'Çeşitkenar'],
    ['Eşit kenar sayısına bakmak yeterlidir.', 'Eşit kenar'],
    ['Kâğıt katlayarak eşit kenarları da bulabiliriz.', 'Katlama'],
  ], ['Eşit kenar sayısı üçgenin türünü belirler.', 'Ayırma']],
  ['Çevre bulalım', [
    ['Çevre, kenar uzunluklarının toplamıdır.', 'Çevre'],
    ['Eşkenar üçgenin çevresi: 3 × kenar.', 'Eşkenar çevre'],
    ['Kenarı 6 cm olan eşkenar üçgenin çevresi 18 cm\u2019dir.', 'Örnek'],
    ['İkizkenar üçgende 4 + 4 + 6 = 14 cm olur.', 'İkizkenar çevre'],
    ['Çevre birimi uzunluk birimidir: cm, m.', 'Birim'],
  ], ['Üçgenin çevresi üç kenarın toplamıdır.', 'Çevre']],
]);

/* ---------- 8. Küp ve açınımı ---------- */
turEkle('m4KupYapi', 'MAT.4.5.1', function (r) {
  if (r() < 0.5) {
    const a = r.int(5, 12), b = r.int(3, a - 1), c = r.int(1, b - 1), dogru = a + b + c;
    const s = secenekKur(r, String(dogru), tekilAl([a + b, a * 3, dogru + 1, dogru - 1].filter(function (x) { return x !== dogru && x > 0; }), 3).map(String));
    return { q: 'Eş küplerle yapılan bir yapıda alt katta ' + a + ', ortada ' + b + ', üstte ' + c + ' küp vardır. Yapıda toplam kaç küp kullanılmıştır?', gk: 'kyp|' + a + '|' + b + '|' + c, opts: s.opts, ans: s.ans,
      why: 'Her katın küp sayısını toplarız: ' + a + ' + ' + b + ' + ' + c + ' = ' + dogru + '.' };
  }
  const n = r.int(3, 9), k = r.int(2, 5), dogru = n * k;
  const s = secenekKur(r, String(dogru), tekilAl([n + k, dogru + n, dogru - k, dogru + 1].filter(function (x) { return x !== dogru && x > 0; }), 3).map(String));
  return { q: 'Her katında ' + n + ' eş küp bulunan ' + k + ' katlı bir yapıda toplam kaç küp vardır?', gk: 'kyp2|' + n + '|' + k, opts: s.opts, ans: s.ans,
    why: 'Her katta ' + n + ' küp var, ' + k + ' kat olduğundan ' + n + ' × ' + k + ' = ' + dogru + ' küp kullanılmıştır.' };
});
soruDY('m4KupBilgi', 'MAT.4.5.1', 'Küp ve açınımı',
  ['Küpün 6 yüzü vardır.', 'Küpün bütün yüzleri eş karelerdir.', 'Küpün 12 kenarı (ayrıtı) vardır.', 'Küpün 8 köşesi vardır.',
   'Küpün açınımı 6 kareden oluşur.', 'Açınımı kesip katlayınca küp elde edilir.'],
  [['Küpün 4 yüzü vardır.', 'Küpün 6 yüzü vardır.'],
   ['Küpün yüzleri dikdörtgendir.', 'Küpün yüzleri eş karelerdir.'],
   ['Küpün 8 kenarı vardır.', 'Küpün 12 kenarı vardır.'],
   ['Küpün 12 köşesi vardır.', 'Küpün 8 köşesi vardır.'],
   ['Küpün açınımı 4 kareden oluşur.', 'Küpün açınımı 6 kareden oluşur.'],
   ['Açınımı katlayınca silindir elde edilir.', 'Açınımı katlayınca küp elde edilir.']]);

kKonu('m4-9-8', 4, 'mat', 4, 'Küp ve açınımı', 'MAT.4.5.1', ['m4KupBilgi', 'm4KupYapi'], [
  ['Küpü tanıyalım', [
    ['Zar, küpe benzeyen bir nesnedir.', 'Zar'],
    ['Küpün 6 yüzü vardır ve hepsi eş karedir.', '6 yüz'],
    ['Küpün 12 kenarı ve 8 köşesi vardır.', '12 kenar · 8 köşe'],
    ['Bütün kenarlar aynı uzunluktadır.', 'Eş kenar'],
    ['Küp, üç boyutlu bir cisimdir.', '3 boyut'],
  ], ['Küp, 6 eş kareden oluşan bir cisimdir.', 'Küp']],
  ['Küpün açınımı', [
    ['Küpü kenarlarından keserek açarsak açınımını elde ederiz.', 'Açınım'],
    ['Açınımda 6 kare vardır.', '6 kare'],
    ['Bu kareler yan yana ve üst üste bağlanmıştır.', 'Bağlantı'],
    ['Açınımı katlayarak küpü yeniden oluştururuz.', 'Katlama'],
    ['Her açınım küp yapmaz; kareler üst üste gelmemelidir.', 'Dikkat'],
  ], ['Açınım katlanınca küp olur.', 'Açınım']],
  ['Eş küplerle yapı', [
    ['Eş küplerle çeşitli yapılar oluşturabiliriz.', 'Yapı'],
    ['Bir yapıda katlardaki küpleri sayarız.', 'Sayma'],
    ['Alt katta 6, üstte 4, en üstte 2 küp varsa toplam 12 olur.', 'Örnek'],
    ['Her katta aynı sayıda küp varsa çarpma işlemi kullanırız.', 'Çarpma'],
    ['Gizli kalan küpleri de hesaba katmak gerekir.', 'Gizli küp'],
  ], ['Küpleri sayarak yapıların büyüklüğünü buluruz.', 'Küp sayısı']],
]);

/* ---------- 9. Aynı çevreli şekiller ---------- */
turEkle('m4AyniCevre', 'MAT.4.5.3', function (r) {
  const t = r.int(0, 2);
  if (t === 0) {
    const a = r.int(2, 9); let b = a + 2 * r.int(1, 4);
    const dogru = (a + b) / 2, s = secenekKur(r, String(dogru), tekilAl([a, b, a + b, dogru + 1, dogru - 1].filter(function (x) { return x !== dogru && x > 0; }), 3).map(String));
    return { q: 'Kısa kenarı ' + a + ' cm, uzun kenarı ' + b + ' cm olan dikdörtgenle çevresi aynı olan karenin bir kenarı kaç cm\u2019dir?', gk: 'ac0|' + a + '|' + b, opts: s.opts, ans: s.ans,
      why: 'Dikdörtgenin çevresi 2 × (' + a + ' + ' + b + ') = ' + 2 * (a + b) + ' cm\u2019dir. Karenin çevresi de ' + 2 * (a + b) + ' cm olmalıdır: ' + 2 * (a + b) + ' : 4 = ' + dogru + ' cm.' };
  }
  if (t === 1) {
    const a = r.int(2, 12), b = a + r.int(1, 10), dogru = b;
    const s = secenekKur(r, String(dogru), tekilAl([a, a + b, 2 * b, dogru + 1, dogru - 1].filter(function (x) { return x !== dogru && x > 0; }), 3).map(String));
    return { q: 'Çevresi ' + 2 * (a + b) + ' cm olan bir dikdörtgenin kısa kenarı ' + a + ' cm ise uzun kenarı kaç cm\u2019dir?', gk: 'ac1|' + a + '|' + b, opts: s.opts, ans: s.ans,
      why: 'Yarım çevre ' + (a + b) + ' cm\u2019dir (' + 2 * (a + b) + ' : 2). Uzun kenar ' + (a + b) + ' − ' + a + ' = ' + b + ' cm olur.' };
  }
  const sk = r.int(4, 15), a = r.int(1, sk - 1), dogru = 2 * sk - a;
  const s = secenekKur(r, String(dogru), tekilAl([sk, a, 4 * sk - a, dogru + 1, dogru - 1].filter(function (x) { return x !== dogru && x > 0; }), 3).map(String));
  return { q: 'Kenarı ' + sk + ' cm olan karenin çevresine eşit çevreli bir dikdörtgenin kısa kenarı ' + a + ' cm ise uzun kenarı kaç cm\u2019dir?', gk: 'ac2|' + sk + '|' + a, opts: s.opts, ans: s.ans,
    why: 'Karenin çevresi 4 × ' + sk + ' = ' + 4 * sk + ' cm, yarım çevre ' + 2 * sk + ' cm\u2019dir. Uzun kenar ' + 2 * sk + ' − ' + a + ' = ' + dogru + ' cm olur.' };
});
soruDY('m4AyniCevreBilgi', 'MAT.4.5.3', 'Aynı çevreli şekiller',
  ['Çevresi eşit olan şekillerin biçimleri farklı olabilir.', 'Çevresi aynı olan iki şeklin alanları farklı olabilir.',
   'Dikdörtgenin çevresi iki kısa ile iki uzun kenarın toplamıdır.', 'Karenin çevresi, bir kenarın 4 katıdır.',
   'Çevresi 16 cm olan bir karenin kenarı 4 cm\u2019dir.', 'Aynı ipi farklı biçimlere sokarak çevresi aynı şekiller yapabiliriz.'],
  [['Çevresi eşit olan şekiller hep aynı biçimdedir.', 'Çevresi eşit olan şekillerin biçimleri farklı olabilir.'],
   ['Çevresi aynı olan şekillerin alanı hep aynıdır.', 'Çevresi aynı olan şekillerin alanları farklı olabilir.'],
   ['Karenin çevresi bir kenarın 2 katıdır.', 'Karenin çevresi bir kenarın 4 katıdır.'],
   ['Çevresi 16 cm olan karenin kenarı 8 cm\u2019dir.', 'Çevresi 16 cm olan karenin kenarı 4 cm\u2019dir.'],
   ['Dikdörtgenin çevresi yalnız iki kenarın toplamıdır.', 'Dikdörtgenin çevresi dört kenarın toplamıdır.'],
   ['İpin uzunluğu değişirse çevre aynı kalır.', 'İp aynı uzunlukta kalırsa çevre aynı kalır.']]);

kKonu('m4-9-9', 4, 'mat', 5, 'Aynı çevreli şekiller', 'MAT.4.5.3', ['m4AyniCevreBilgi', 'm4AyniCevre'], [
  ['Çevre hatırlatması', [
    ['Çevre, bir şeklin kenar uzunlukları toplamıdır.', 'Çevre'],
    ['Karenin çevresi: 4 × kenar.', 'Kare'],
    ['Dikdörtgenin çevresi: 2 × (kısa kenar + uzun kenar).', 'Dikdörtgen'],
    ['Çevreyi, şekil boyunca ipi dolaştırarak da ölçebiliriz.', 'İp'],
    ['Çevre uzunluk birimiyle ölçülür.', 'Birim'],
  ], ['Çevre, tüm kenarların toplamıdır.', 'Çevre']],
  ['Aynı çevreli farklı şekiller', [
    ['Aynı çevreli şekiller farklı biçimlerde olabilir.', 'Farklı biçim'],
    ['6 cm × 2 cm dikdörtgenin çevresi 16 cm\u2019dir.', '6 × 2'],
    ['5 cm × 3 cm dikdörtgenin çevresi de 16 cm\u2019dir.', '5 × 3'],
    ['4 cm kenarlı karenin çevresi de 16 cm\u2019dir.', '4 × 4'],
    ['Üçünün çevresi aynı, biçimleri farklıdır.', 'Karşılaştırma'],
  ], ['Çevre aynı kalırken şekil değişebilir.', 'Aynı çevre']],
  ['Alan aynı mı?', [
    ['6 × 2 dikdörtgenin alanı 12 birimkaredir.', '12'],
    ['5 × 3 dikdörtgenin alanı 15 birimkaredir.', '15'],
    ['4 × 4 karenin alanı 16 birimkaredir.', '16'],
    ['Çevreleri aynı olduğu hâlde alanları farklıdır.', 'Farklı alan'],
    ['Çevre ve alan farklı kavramlardır.', 'Fark'],
  ], ['Çevre eşit olsa da alan farklı olabilir.', 'Alan']],
]);

/* ---------- 10. Kütle birimleri ---------- */
turEkle('m4Kutle', 'MAT.4.6.7', function (r) {
  const t = r.int(0, 4), n = r.int(2, 9);
  let q, dogru, why, ad;
  if (t === 0) { q = n + ' ton kaç kilogramdır?'; dogru = n * 1000; why = '1 ton 1.000 kilogramdır: ' + n + ' × 1.000 = ' + sayiNokta(dogru) + ' kg.'; }
  else if (t === 1) { q = n + ' kilogram kaç gramdır?'; dogru = n * 1000; why = '1 kilogram 1.000 gramdır: ' + n + ' × 1.000 = ' + sayiNokta(dogru) + ' g.'; }
  else if (t === 2) { q = n + ' gram kaç miligramdır?'; dogru = n * 1000; why = '1 gram 1.000 miligramdır: ' + n + ' × 1.000 = ' + sayiNokta(dogru) + ' mg.'; }
  else if (t === 3) { const y = r.pick([['Yarım kilogram', 500], ['Çeyrek kilogram', 250]]); q = y[0] + ' kaç gramdır?'; dogru = y[1]; why = y[0] + ' ' + y[1] + ' gramdır.'; }
  else { ad = true; }
  if (ad) {
    const o = [['bir kamyonun', 'Ton'], ['bir yük gemisinin', 'Ton'], ['bir elmanın', 'Gram'], ['bir kalemin', 'Gram'], ['bir ilaç tabletindeki etken maddenin', 'Miligram'], ['bir filin', 'Ton']];
    const e = r.pick(o), s = secenekKur(r, e[1], ['Ton', 'Gram', 'Miligram', 'Kilogram'].filter(function (x) { return x !== e[1]; }));
    return { q: e[0] + ' kütlesini ölçmek için hangi birimi kullanmak en uygundur?', gk: 'kt5|' + e[0], opts: s.opts, ans: s.ans, why: 'Bunun için en uygun birim ' + e[1].toLowerCase() + '\u2019dir.' };
  }
  const s = secenekKur(r, String(dogru), tekilAl([dogru * 10, dogru / 10, dogru + 100, dogru * 2].filter(function (x) { return x !== dogru && x > 0 && x === Math.floor(x); }), 3).map(String));
  return { q: q, gk: 'kt|' + t + '|' + n, opts: s.opts.map(function (x) { return sayiNokta(+x); }), ans: s.ans, why: why };
});
soruDY('m4KutleBilgi', 'MAT.4.6.7', 'Kütle ölçüleri',
  ['1 kilogram 1.000 gramdır.', '1 gram 1.000 miligramdır.', '1 ton 1.000 kilogramdır.', 'Yarım kilogram 500 gramdır.',
   'Çeyrek kilogram 250 gramdır.', 'Çok ağır cisimlerin kütlesi ton ile ölçülür.'],
  [['1 kilogram 100 gramdır.', '1 kilogram 1.000 gramdır.'],
   ['1 gram 100 miligramdır.', '1 gram 1.000 miligramdır.'],
   ['1 ton 100 kilogramdır.', '1 ton 1.000 kilogramdır.'],
   ['Yarım kilogram 250 gramdır.', 'Yarım kilogram 500 gramdır.'],
   ['Çeyrek kilogram 500 gramdır.', 'Çeyrek kilogram 250 gramdır.'],
   ['Bir kalemin kütlesi ton ile ölçülür.', 'Çok ağır cisimlerin kütlesi ton ile ölçülür.']]);

kKonu('m4-9-10', 4, 'mat', 5, 'Kütle birimleri: miligram, gram, kilogram, ton', 'MAT.4.6.7', ['m4KutleBilgi', 'm4Kutle'], [
  ['Kilogram ve gram', [
    ['Kütleyi terazi ile ölçeriz.', 'Terazi'],
    ['Kütle birimleri: gram (g) ve kilogram (kg).', 'g · kg'],
    ['1 kilogram 1.000 gramdır.', '1 kg'],
    ['Yarım kilogram 500 gramdır.', 'Yarım'],
    ['Çeyrek kilogram 250 gramdır.', 'Çeyrek'],
  ], ['1 kg = 1.000 g.', 'kg · g']],
  ['Ton ve miligram', [
    ['Çok ağır cisimlerin kütlesi ton ile ölçülür.', 'Ton'],
    ['1 ton 1.000 kilogramdır.', '1 t'],
    ['Çok hafif şeylerin kütlesi miligram ile ölçülür.', 'Miligram'],
    ['1 gram 1.000 miligramdır.', '1 g'],
    ['Kamyon ton, elma gram ile ölçülür.', 'Örnek'],
  ], ['Her nesne için uygun birim seçilir.', 'Uygun birim']],
  ['Birim dönüştürme', [
    ['Büyük birimden küçüğe 1.000 ile çarparız.', 'Büyükten küçüğe'],
    ['3 kg = 3 × 1.000 = 3.000 g olur.', '3 kg'],
    ['Küçük birimden büyüğe 1.000\u2019e böleriz.', 'Küçükten büyüğe'],
    ['2.000 g = 2.000 ÷ 1.000 = 2 kg olur.', '2.000 g'],
    ['Dönüştürürken birimlerin sırasına dikkat ederiz.', 'Dikkat'],
  ], ['Kütle dönüşümlerinde 1.000 ile çarpar ya da böleriz.', 'Dönüşüm']],
]);
