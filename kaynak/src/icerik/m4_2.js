/* ===== 4. sınıf Matematik · 2. Ünite: Toplama ve Çıkarma · 3. Ünite: Çarpma ve Bölme ===== */

/* problem kurgusu için ortak veriler */
const M4_AD = ['Ali', 'Ayşe', 'Mehmet', 'Zeynep', 'Emre', 'Elif', 'Can', 'Defne', 'Yusuf', 'Ece', 'Mert', 'Nisa'];
const M4_NESNE = [['kitap', 'kitabı'], ['kalem', 'kalemi'], ['bilye', 'bilyesi'], ['çıkartma', 'çıkartması'],
  ['boncuk', 'boncuğu'], ['madalyon', 'madalyonu'], ['fidan', 'fidanı'], ['kutu', 'kutusu'], ['bilet', 'bileti'], ['şeker', 'şekeri']];

/* belirtme hâli: bilet → bileti, bilye → bilyeyi, boncuk → boncuğu */
function m4Bel(n) { return trUnluBiter(n[0]) ? n[0] + trEk(n[0], 'i') : n[1]; }

turEkle('m4Topla', 'MAT.4.2.1', function (r) {
  const a = r.int(1000, 99999), b = r.int(1000, 99999), c = a + b;
  const s = secenekKur(r, sayiNokta(c), tekilAl([sayiNokta(c + 10), sayiNokta(c - 10), sayiNokta(c + 100), sayiNokta(c - 1)], 3));
  return { q: sayiNokta(a) + ' + ' + sayiNokta(b) + ' = ?', gk: 'm4t|' + a + '|' + b, opts: s.opts, ans: s.ans,
    why: 'Birler basamağından başlayarak toplarız: ' + sayiNokta(a) + ' + ' + sayiNokta(b) + ' = ' + sayiNokta(c) + '.' };
});
turEkle('m4Cikar', 'MAT.4.2.2', function (r) {
  const a = r.int(10000, 999999), b = r.int(1000, a - 1), c = a - b;
  const s = secenekKur(r, sayiNokta(c), tekilAl([sayiNokta(c + 10), sayiNokta(c - 10), sayiNokta(c + 100), sayiNokta(c + 1)], 3));
  return { q: sayiNokta(a) + ' - ' + sayiNokta(b) + ' = ?', gk: 'm4c|' + a + '|' + b, opts: s.opts, ans: s.ans,
    why: 'Birler basamağından başlayarak çıkarırız: ' + sayiNokta(a) + ' - ' + sayiNokta(b) + ' = ' + sayiNokta(c) + '.' };
});
turEkle('m4Eksik', 'MAT.4.2.3', function (r) {
  const a = r.int(1000, 50000), c = a + r.int(1000, 50000), b = c - a;
  const s = secenekKur(r, sayiNokta(b), tekilAl([sayiNokta(b + 10), sayiNokta(b - 10), sayiNokta(c + a), sayiNokta(b + 100)], 3));
  return { q: sayiNokta(a) + ' + ? = ' + sayiNokta(c), gk: 'm4e|' + a + '|' + c, opts: s.opts, ans: s.ans,
    why: 'Verilmeyen toplananı bulmak için toplamdan diğer toplananı çıkarırız: ' + sayiNokta(c) + ' - ' + sayiNokta(a) + ' = ' + sayiNokta(b) + '.' };
});
turEkle('m4Tahmin', 'MAT.4.2.4', function (r) {
  const a = r.int(100, 9999), b = r.int(100, 9999);
  const yuv = function (n) { const bas = n > 999 ? 1000 : 100; const alt = Math.floor(n / bas) * bas; return (n - alt) >= bas / 2 ? alt + bas : alt; };
  const t = yuv(a) + yuv(b);
  const s = secenekKur(r, sayiNokta(t), tekilAl([sayiNokta(t + 1000), sayiNokta(Math.max(0, t - 1000)), sayiNokta(t + 100), sayiNokta(a + b)], 3));
  return { q: sayiNokta(a) + ' + ' + sayiNokta(b) + ' işleminin sonucu yaklaşık kaçtır?', gk: 'm4th|' + a + '|' + b, opts: s.opts, ans: s.ans,
    why: 'Sayıları yuvarlarız: ' + sayiNokta(a) + ' ≈ ' + sayiNokta(yuv(a)) + ', ' + sayiNokta(b) + ' ≈ ' + sayiNokta(yuv(b)) + '. Tahminî toplam ' + sayiNokta(t) + '.' };
});
turEkle('m4Problem', 'MAT.4.2.5', function (r) {
  const ad = r.pick(M4_AD), n = r.pick(M4_NESNE), a = r.int(120, 4800), b = r.int(60, 2500), artir = r() < 0.5;
  const c = artir ? a + b : a - b;
  const s = secenekKur(r, sayiNokta(c), tekilAl([sayiNokta(artir ? a - b : a + b), sayiNokta(c + 10), sayiNokta(c - 100)], 3));
  const q = artir ? ad + '\u2019' + trEk(ad, 'in') + ' ' + sayiNokta(a) + ' ' + n[1] + ' vardı. ' + sayiNokta(b) + ' ' + n[0] + ' daha aldı. ' + ad + '\u2019' + trEk(ad, 'in') + ' kaç ' + n[1] + ' oldu?'
    : ad + '\u2019' + trEk(ad, 'in') + ' ' + sayiNokta(a) + ' ' + n[1] + ' vardı. Bunların ' + sayiNokta(b) + ' tanesini arkadaşlarına verdi. Geriye kaç ' + n[1] + ' kaldı?';
  return { q: q, gk: 'm4p|' + a + '|' + b + '|' + artir, opts: s.opts, ans: s.ans, uzun: true,
    why: (artir ? 'Toplama yaparız: ' + sayiNokta(a) + ' + ' + sayiNokta(b) : 'Çıkarma yaparız: ' + sayiNokta(a) + ' - ' + sayiNokta(b)) + ' = ' + sayiNokta(c) + '.' };
});
/* --- çarpma / bölme --- */
turEkle('m4Carp', 'MAT.4.3.1', function (r) {
  const a = r.int(100, 999), b = r.int(11, 99), c = a * b;
  const s = secenekKur(r, sayiNokta(c), tekilAl([sayiNokta(c + a), sayiNokta(c - a), sayiNokta(c + b), sayiNokta(a * (b + 1))], 3));
  return { q: sayiNokta(a) + ' × ' + b + ' = ?', gk: 'm4ca|' + a + '|' + b, opts: s.opts, ans: s.ans,
    why: sayiNokta(a) + ' × ' + b + ' işlemini basamak basamak yaparız. Sonuç ' + sayiNokta(c) + '.' };
});
turEkle('m4Carp10', 'MAT.4.3.2', function (r) {
  const a = r.int(12, 980), k = r.pick([10, 100, 1000]), c = a * k;
  const s = secenekKur(r, sayiNokta(c), tekilAl([sayiNokta(c * 10), sayiNokta(Math.floor(c / 10)), sayiNokta(c + k)], 3));
  return { q: sayiNokta(a) + ' × ' + sayiNokta(k) + ' = ?', gk: 'm4c10|' + a + '|' + k, opts: s.opts, ans: s.ans,
    why: 'Bir sayıyı ' + sayiNokta(k) + ' ile çarparken sayının sağına ' + (String(k).length - 1) + ' tane sıfır ekleriz. Böylece ' + sayiNokta(a) + ' × ' + sayiNokta(k) + ' = ' + sayiNokta(c) + ' olur.' };
});
turEkle('m4Bol', 'MAT.4.3.3', function (r) {
  const b = r.int(2, 9), c = r.int(20, 999), a = b * c;
  const s = secenekKur(r, sayiNokta(c), tekilAl([sayiNokta(c + 1), sayiNokta(c - 1), sayiNokta(c * 10), sayiNokta(c + 10)], 3));
  return { q: sayiNokta(a) + ' ÷ ' + b + ' = ?', gk: 'm4b|' + a + '|' + b, opts: s.opts, ans: s.ans,
    why: sayiNokta(a) + ' ÷ ' + b + ' = ' + sayiNokta(c) + '. Sağlaması: ' + sayiNokta(c) + ' × ' + b + ' = ' + sayiNokta(a) + '.' };
});
turEkle('m4BolKalan', 'MAT.4.3.4', function (r) {
  const b = r.int(3, 9), c = r.int(15, 400), kalan = r.int(1, b - 1), a = b * c + kalan;
  const s = secenekKur(r, String(kalan), tekilAl([String((kalan + 1) % b), String(b), String(0), String(b - kalan)].filter(function (x) { return x !== String(kalan); }), 3));
  return { q: sayiNokta(a) + ' ÷ ' + b + ' işleminde kalan kaçtır?', gk: 'm4bk|' + a + '|' + b, opts: s.opts, ans: s.ans,
    why: sayiNokta(a) + ' ÷ ' + b + ' işleminde bölüm ' + sayiNokta(c) + ', kalan ' + kalan + '. Sağlama: ' + sayiNokta(c) + ' × ' + b + ' + ' + kalan + ' = ' + sayiNokta(a) + '.' };
});
turEkle('m4CarpProblem', 'MAT.4.3.5', function (r) {
  const ad = r.pick(M4_AD), n = r.pick(M4_NESNE), kutu = r.int(12, 98), icinde = r.int(6, 48), c = kutu * icinde;
  const s = secenekKur(r, sayiNokta(c), tekilAl([sayiNokta(c + icinde), sayiNokta(c - icinde), sayiNokta(kutu + icinde)], 3));
  return { q: ad + ' her birinde ' + icinde + ' ' + n[0] + ' bulunan ' + kutu + ' kutu aldı. ' + ad + ' toplam kaç ' + n[0] + ' almıştır?',
    gk: 'm4cp|' + kutu + '|' + icinde, opts: s.opts, ans: s.ans, uzun: true,
    why: 'Çarpma yaparız: ' + kutu + ' × ' + icinde + ' = ' + sayiNokta(c) + '.' };
});
turEkle('m4BolProblem', 'MAT.4.3.5', function (r) {
  const ad = r.pick(M4_AD), n = r.pick(M4_NESNE), kisi = r.int(3, 12), pay = r.int(8, 120), toplam = kisi * pay;
  const s = secenekKur(r, sayiNokta(pay), tekilAl([sayiNokta(pay + 1), sayiNokta(toplam), sayiNokta(pay * kisi + kisi)], 3));
  return { q: ad + ' ' + sayiNokta(toplam) + ' ' + m4Bel(n) + ' ' + kisi + ' arkadaşına eşit olarak paylaştırdı. Her arkadaşa kaç ' + n[0] + ' düşmüştür?',
    gk: 'm4bp|' + toplam + '|' + kisi, opts: s.opts, ans: s.ans, uzun: true,
    why: 'Bölme yaparız: ' + sayiNokta(toplam) + ' ÷ ' + kisi + ' = ' + sayiNokta(pay) + '.' };
});
soruDogruYanlis('m4IslemDy', 'MAT.4.2.1', 'Dört işlem',
  ['Toplama işleminde toplananların yeri değişse de sonuç değişmez.', 'Çıkarmada eksilenden çıkan çıkarılır.',
   'Bir sayıyı 10 ile çarparken sağına bir sıfır ekleriz.', 'Bölmede kalan, bölenden küçüktür.',
   'Çarpma, aynı sayının tekrar tekrar toplanmasıdır.', 'Bölme işleminin sağlaması çarpma ile yapılır.'],
  [['Çıkarma işleminde sayıların yeri değişse de sonuç değişmez.', 'Çıkarmada sayıların yeri değişirse sonuç değişir.'],
   ['Bölmede kalan, bölenden büyük olabilir.', 'Kalan her zaman bölenden küçüktür.'],
   ['Bir sayıyı 100 ile çarparken sağına bir sıfır ekleriz.', '100 ile çarparken sağa iki sıfır eklenir.'],
   ['Toplama işleminde elde kullanılmaz.', 'Basamaktaki toplam 9\u2019u geçerse elde bir üst basamağa aktarılır.']]);

konu({ id: 'm4-2-1', sinif: 4, ders: 'mat', birim: 1, ad: 'Toplama işlemi', cikti: 'MAT.4.2.1',
  bolumler: ['Nasıl toplarız?', 'Elde', 'Problem'],
  turler: ['m4Topla', 'm4Eksik', 'm4IslemDy'], bolumTur: [['m4Topla'], ['m4Topla', 'm4IslemDy'], ['m4Eksik']],
  sahneler: [
    sResim(0, 'Toplama işlemi', [
      ['Merhaba! Toplama işleminde sayıları basamakları alt alta gelecek şekilde yazarız.', '➕', 'Alt alta', 'Basamaklar hizalı'],
      ['Birler basamağından başlayarak toplarız.', '1️⃣', 'Birlerden başla', 'Sağdan sola'],
      ['Bir basamaktaki toplam 9\u2019u geçerse elde bir üst basamağa yazılır.', '🔟', 'Elde', 'Elde var 1'],
      ['Toplananların yeri değişse de sonuç değişmez.', '🔄', 'Değişme özelliği', 'a + b = b + a']
    ], ['Toplamayı basamak basamak yaparız.', 'Toplama']),
    sSira(1, 'Adım adım', [
      ['Sayıları basamakları hizalı yaz.', '1️⃣', 'Hizala', 'Alt alta'],
      ['Birler basamağını topla.', '2️⃣', 'Birler', 'Sağdan başla'],
      ['Elde varsa bir üst basamağa ekle.', '3️⃣', 'Elde', 'Üste taşı'],
      ['Diğer basamakları sırayla topla.', '4️⃣', 'Devam', 'Sola doğru']
    ], ['Toplama sağdan sola yapılır.', 'Adımlar']),
    sKart(2, 'Örnek', [
      ['24.675 + 13.482 işlemini yapalım.', 'İşlem'],
      ['Birler: 5 + 2 = 7', 'Birler'],
      ['Onlar: 7 + 8 = 15 → 5 yaz, elde 1', 'Elde var'],
      ['Sonuç: 38.157', 'Sonuç']
    ], ['Elde kuralına dikkat ederiz.', 'Örnek'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const a = r.int(1000, 49999), b = r.int(1000, 49999);
      return { yonerge: 'Toplama işlemini yap.', soru: sayiNokta(a) + ' + ' + sayiNokta(b) + ' = ?', cevap: a + b,
        ipucu: 'Birler basamağından başla, eldeyi unutma.', tebrik: sayiNokta(a) + ' + ' + sayiNokta(b) + ' = ' + sayiNokta(a + b) };
    });
  })
});

konu({ id: 'm4-2-2', sinif: 4, ders: 'mat', birim: 1, ad: 'Çıkarma işlemi', cikti: 'MAT.4.2.2',
  bolumler: ['Nasıl çıkarırız?', 'Onluk bozma', 'Sağlama'],
  turler: ['m4Cikar', 'm4Eksik', 'm4IslemDy'], bolumTur: [['m4Cikar'], ['m4Cikar'], ['m4Eksik', 'm4IslemDy']],
  sahneler: [
    sResim(0, 'Çıkarma işlemi', [
      ['Merhaba! Çıkarma işleminde büyük sayı üstte, küçük sayı altta yazılır.', '➖', 'Eksilen üstte', 'Büyük üstte'],
      ['Birler basamağından başlayarak çıkarırız.', '1️⃣', 'Birlerden', 'Sağdan sola'],
      ['Üstteki rakam küçükse bir üst basamaktan onluk bozarız.', '🔄', 'Onluk bozma', 'Komşudan al'],
      ['Sonucu kontrol etmek için sağlama yaparız.', '✅', 'Sağlama', 'Fark + çıkan']
    ], ['Çıkarmayı basamak basamak yaparız.', 'Çıkarma']),
    sSira(1, 'Onluk bozma', [
      ['Üstteki rakam alttakinden küçükse bozma yaparız.', '1️⃣', 'Küçükse', 'Bozma gerekir'],
      ['Soldaki komşu basamaktan 1 alırız.', '2️⃣', 'Komşudan al', '1 al'],
      ['Aldığımız 1, sağdaki basamağa 10 olarak eklenir.', '3️⃣', '10 ekle', '10 olur'],
      ['Sonra çıkarma işlemini yaparız.', '4️⃣', 'Çıkar', 'Şimdi çıkar']
    ], ['Onluk bozmayı doğru yaparsak sonuç doğru olur.', 'Onluk bozma']),
    sKart(2, 'Sağlama', [
      ['45.280 - 17.635 = 27.645', 'İşlem'],
      ['Sağlama: 27.645 + 17.635 = 45.280', 'Sağlama'],
      ['Fark ile çıkanı toplarsak eksileni buluruz.', 'Kural'],
      ['Sağlama yapmak hatayı fark etmemizi sağlar.', 'Neden?']
    ], ['Çıkarmanın sağlaması toplama ile yapılır.', 'Sağlama'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const a = r.int(10000, 99999), b = r.int(1000, a - 1);
      return { yonerge: 'Çıkarma işlemini yap.', soru: sayiNokta(a) + ' - ' + sayiNokta(b) + ' = ?', cevap: a - b,
        ipucu: 'Gerekirse onluk boz.', tebrik: sayiNokta(a) + ' - ' + sayiNokta(b) + ' = ' + sayiNokta(a - b) };
    });
  })
});

konu({ id: 'm4-2-3', sinif: 4, ders: 'mat', birim: 1, ad: 'Tahmin ve problem çözme', cikti: 'MAT.4.2.4 · MAT.4.2.5',
  bolumler: ['Tahmin', 'Problem adımları', 'Deneyelim'],
  turler: ['m4Tahmin', 'm4Problem'], bolumTur: [['m4Tahmin'], ['m4Problem'], ['m4Problem', 'm4Tahmin']],
  sahneler: [
    sResim(0, 'Tahmin edelim', [
      ['Merhaba! İşlem yapmadan önce sonucu tahmin etmek işimizi kolaylaştırır.', '🤔', 'Tahmin', 'Önce tahmin'],
      ['Sayıları yuvarlayıp kolayca toplarız.', '🔵', 'Yuvarla', 'Kolay sayılar'],
      ['Tahmin, sonucumuzun doğru olup olmadığını anlamamıza yardım eder.', '✅', 'Kontrol', 'Mantıklı mı?'],
      ['Alışverişte de tahmin yaparak ne kadar ödeyeceğimizi buluruz.', '🛒', 'Günlük hayat', 'Alışveriş']
    ], ['Tahmin, sonucu kontrol etmemizi sağlar.', 'Tahmin et']),
    sSira(1, 'Problem çözme adımları', [
      ['Problemi dikkatle oku, ne sorulduğunu anla.', '1️⃣', 'Anla', 'Ne soruluyor?'],
      ['Verilenleri ve istenileni belirle.', '2️⃣', 'Belirle', 'Veriler'],
      ['Hangi işlemi yapacağına karar ver.', '3️⃣', 'Karar ver', 'İşlemi seç'],
      ['İşlemi yap ve sonucu kontrol et.', '4️⃣', 'Yap ve kontrol et', 'Sağlama']
    ], ['Problem çözmenin dört adımı vardır.', 'Dört adım']),
    sKart(2, 'Örnek problem', [
      ['Bir kütüphanede 12.480 kitap vardı. 3.250 kitap daha geldi.', 'Veriler'],
      ['Soru: Kütüphanede kaç kitap oldu?', 'İstenen'],
      ['Artış olduğu için toplama yaparız.', 'İşlem'],
      ['12.480 + 3.250 = 15.730 kitap.', 'Sonuç']
    ], ['Problemi adım adım çözeriz.', 'Çözüm'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const ad = r.pick(M4_AD), n = r.pick(M4_NESNE), a = r.int(200, 9000), b = r.int(100, 4000), artir = r() < 0.5;
      return { yonerge: 'Problemi çöz.', soru: artir ? ad + '\u2019' + trEk(ad, 'in') + ' ' + sayiNokta(a) + ' ' + n[1] + ' vardı, ' + sayiNokta(b) + ' tane daha aldı. Kaç ' + n[1] + ' oldu?'
          : ad + '\u2019' + trEk(ad, 'in') + ' ' + sayiNokta(a) + ' ' + n[1] + ' vardı, ' + sayiNokta(b) + ' tanesini verdi. Kaç ' + n[1] + ' kaldı?',
        cevap: artir ? a + b : a - b, ipucu: artir ? 'Arttığı için toplama yap.' : 'Azaldığı için çıkarma yap.',
        tebrik: sayiNokta(a) + (artir ? ' + ' : ' - ') + sayiNokta(b) + ' = ' + sayiNokta(artir ? a + b : a - b) };
    });
  })
});

konu({ id: 'm4-3-1', sinif: 4, ders: 'mat', birim: 2, ad: 'Çarpma işlemi', cikti: 'MAT.4.3.1 · MAT.4.3.2',
  bolumler: ['Çarpma nedir?', '10, 100, 1000 ile çarpma', 'İki basamaklıyla çarpma'],
  turler: ['m4Carp', 'm4Carp10', 'm4CarpProblem'], bolumTur: [['m4Carp10'], ['m4Carp10'], ['m4Carp', 'm4CarpProblem']],
  sahneler: [
    sResim(0, 'Çarpma işlemi', [
      ['Merhaba! Çarpma, aynı sayının tekrar tekrar toplanmasıdır.', '✖️', 'Çarpma', 'Tekrarlı toplama'],
      ['4 × 3, "3 + 3 + 3 + 3" demektir.', '🔢', 'Örnek', '4 × 3 = 12'],
      ['Çarpanların yeri değişse de sonuç değişmez.', '🔄', 'Değişme', 'a × b = b × a'],
      ['Bir sayıyı 1 ile çarparsak kendisi, 0 ile çarparsak 0 olur.', '0️⃣', 'Özel durum', '× 1 ve × 0']
    ], ['Çarpma tekrarlı toplamadır.', 'Çarpma']),
    sSira(1, '10, 100, 1000 ile çarpma', [
      ['10 ile çarparken sayının sağına bir sıfır ekleriz.', '1️⃣', '× 10', 'Bir sıfır'],
      ['100 ile çarparken iki sıfır ekleriz.', '2️⃣', '× 100', 'İki sıfır'],
      ['1000 ile çarparken üç sıfır ekleriz.', '3️⃣', '× 1000', 'Üç sıfır'],
      ['Örnek: 46 × 100 = 4.600', '4️⃣', 'Örnek', '46 × 100']
    ], ['Sıfır sayısı kadar sıfır eklenir.', 'Kolay yol']),
    sKart(2, 'İki basamaklı çarpan', [
      ['247 × 36 işlemini yapalım.', 'İşlem'],
      ['Önce 247 × 6 = 1.482', 'Birler'],
      ['Sonra 247 × 30 = 7.410', 'Onlar'],
      ['Toplarız: 1.482 + 7.410 = 8.892', 'Sonuç']
    ], ['Basamakları ayrı ayrı çarpıp toplarız.', 'Çarpma yöntemi'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const a = r.int(12, 480), b = r.pick([10, 100, 1000, r.int(3, 9)]);
      return { yonerge: 'Çarpma işlemini yap.', soru: sayiNokta(a) + ' × ' + sayiNokta(b) + ' = ?', cevap: a * b,
        ipucu: b >= 10 ? 'Sıfırları saymayı unutma.' : 'Basamak basamak çarp.', tebrik: sayiNokta(a) + ' × ' + sayiNokta(b) + ' = ' + sayiNokta(a * b) };
    });
  })
});

konu({ id: 'm4-3-2', sinif: 4, ders: 'mat', birim: 2, ad: 'Bölme işlemi ve kalan', cikti: 'MAT.4.3.3 · MAT.4.3.4',
  bolumler: ['Bölme nedir?', 'Kalanlı bölme', 'Sağlama'],
  turler: ['m4Bol', 'm4BolKalan', 'm4BolProblem'], bolumTur: [['m4Bol'], ['m4BolKalan'], ['m4BolProblem', 'm4Bol']],
  sahneler: [
    sResim(0, 'Bölme işlemi', [
      ['Merhaba! Bölme, bir çokluğu eşit parçalara ayırmaktır.', '➗', 'Bölme', 'Eşit paylaştırma'],
      ['12 şekeri 3 kişiye bölersek herkese 4 şeker düşer.', '🍬', 'Örnek', '12 ÷ 3 = 4'],
      ['Bölünen, bölen, bölüm ve kalan bölmenin öğeleridir.', '📘', 'Öğeler', 'Bölünen ÷ bölen'],
      ['Kalan her zaman bölenden küçüktür.', '⚠️', 'Kalan', 'Bölenden küçük']
    ], ['Bölme eşit paylaştırmadır.', 'Bölme']),
    sSira(1, 'Kalanlı bölme', [
      ['17 şekeri 5 kişiye bölelim.', '1️⃣', '17 ÷ 5', 'Paylaştır'],
      ['Herkese 3 şeker düşer: 5 × 3 = 15.', '2️⃣', 'Bölüm 3', '15 dağıtıldı'],
      ['Geriye 2 şeker kalır: kalan 2.', '3️⃣', 'Kalan 2', '17 - 15 = 2'],
      ['Kalan, bölenden (5) küçüktür.', '4️⃣', 'Kural', 'Kalan < bölen']
    ], ['Her bölme tam bölünmeyebilir.', 'Kalanlı bölme']),
    sKart(2, 'Sağlama', [
      ['Bölüm × bölen + kalan = bölünen', 'Formül'],
      ['17 ÷ 5 işleminde bölüm 3, kalan 2.', 'Örnek'],
      ['Sağlama: 3 × 5 + 2 = 17 ✓', 'Sağlama'],
      ['Sağlama doğruysa işlemimiz doğrudur.', 'Kontrol']
    ], ['Bölmenin sağlaması çarpma ve toplama ile yapılır.', 'Sağlama'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const b = r.int(2, 9), c = r.int(12, 400), a = b * c;
      return { yonerge: 'Bölme işlemini yap.', soru: sayiNokta(a) + ' ÷ ' + b + ' = ?', cevap: c,
        ipucu: 'Soldan başlayarak böl.', tebrik: sayiNokta(a) + ' ÷ ' + b + ' = ' + sayiNokta(c) };
    });
  })
});
