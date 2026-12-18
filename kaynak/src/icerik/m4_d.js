/* ===== 4. sınıf Matematik · tamamlayıcı konular (3) ===== */

turEkle('m4CokAdim', 'MAT.4.2.4', function (r) {
  const a = r.int(120, 480), b = r.int(60, 240), c = r.int(30, 150);
  const dogru = a + b - c;
  const s = sayiSecenek(r, dogru, [a + b + c, a - b + c, a + b, dogru + 10], 1, 2000);
  return { q: 'Bir kitaplıkta ' + a + ' kitap vardı. ' + b + ' kitap daha eklendi, sonra ' + c + ' kitap başka sınıfa verildi. Kitaplıkta kaç kitap kaldı?',
    gk: 'ca|' + a + '|' + b + '|' + c, opts: s.opts, ans: s.ans,
    why: 'Önce ekleme: ' + a + ' + ' + b + ' = ' + (a + b) + '. Sonra çıkarma: ' + (a + b) + ' - ' + c + ' = ' + dogru + '.' };
});
turEkle('m4Verilmeyen', 'MAT.4.2.5', function (r) {
  const toplam = r.int(200, 900), bilinen = r.int(50, toplam - 50), dogru = toplam - bilinen;
  const s = sayiSecenek(r, dogru, [toplam + bilinen, dogru + 10, dogru - 10, bilinen], 1, 2000);
  return { q: 'Bir sayı ile ' + bilinen + ' sayısının toplamı ' + ekli(toplam, ekBildirme) + '. Bu sayı kaçtır?',
    gk: 'vr|' + toplam + '|' + bilinen, opts: s.opts, ans: s.ans,
    why: 'Toplamdan bilinen sayıyı çıkarırız: ' + toplam + ' - ' + bilinen + ' = ' + dogru + '.' };
});

kKonu('m4-2-7', 4, 'mat', 1, 'Çok adımlı toplama ve çıkarma problemleri', 'MAT.4.2.4', ['m4CokAdim', 'm4Verilmeyen', 'm4Problem'], [
  ['Problemi anlamak', [
    ['Problemi en az iki kez okuruz.', 'Oku'],
    ['Verilenleri ve isteneni belirleriz.', 'Veriler'],
    ['Hangi işlemlerin gerektiğini düşünürüz.', 'İşlem'],
    ['Artma varsa toplama, azalma varsa çıkarma yaparız.', 'Karar'],
    ['Sıralamaya dikkat ederiz.', 'Sıra'],
  ], ['Önce anlamak, sonra çözmek gerekir.', 'Anlama']],
  ['İki adımlı çözüm', [
    ['Bazı problemler iki işlem gerektirir.', 'İki işlem'],
    ['Önce birinci işlemi yaparız.', 'Birinci'],
    ['Sonucu ikinci işlemde kullanırız.', 'İkinci'],
    ['300 + 120 = 420, sonra 420 - 80 = 340.', 'Örnek'],
    ['Her adımı ayrı yazarız.', 'Yazma'],
  ], ['Adım adım çözüm hatayı azaltır.', 'Adım']],
  ['Verilmeyen sayı', [
    ['Bazı problemlerde bir sayı bilinmez.', 'Bilinmeyen'],
    ['Toplamdan bilineni çıkarırız.', 'Çıkarma'],
    ['Farka çıkanı ekleriz.', 'Toplama'],
    ['Bulduğumuzu yerine koyup kontrol ederiz.', 'Kontrol'],
    ['Kontrol doğruluğu gösterir.', 'Doğruluk'],
  ], ['Ters işlem bilinmeyeni bulur.', 'Bilinmeyen']],
]);

turEkle('m4IslemSira', 'MAT.4.3.8', function (r) {
  const a = r.int(3, 12), b = r.int(2, 9), c = r.int(5, 40);
  const dogru = a * b + c;
  const s = sayiSecenek(r, dogru, [a * (b + c), a + b * c, a * b - c, dogru + a], 1, 2000);
  return { q: a + ' × ' + b + ' + ' + c + ' işleminin sonucu kaçtır?', gk: 'is|' + a + '|' + b + '|' + c,
    opts: s.opts, ans: s.ans,
    why: 'Önce çarpma yapılır: ' + a + ' × ' + b + ' = ' + (a * b) + '. Sonra toplama: ' + (a * b) + ' + ' + c + ' = ' + dogru + '.' };
});
turEkle('m4Paylastir', 'MAT.4.3.9', function (r) {
  const kisi = r.int(3, 12), pay = r.int(4, 25), toplam = kisi * pay;
  const s = sayiSecenek(r, pay, [toplam, kisi, pay + 1, pay - 1], 1, 500);
  return { q: toplam + ' kalem ' + kisi + ' öğrenciye eşit olarak dağıtılırsa her öğrenciye kaç kalem düşer?',
    gk: 'py|' + toplam + '|' + kisi, opts: s.opts, ans: s.ans,
    why: toplam + ' : ' + kisi + ' = ' + pay + '. Her öğrenciye ' + pay + ' kalem düşer.' };
});

kKonu('m4-3-9', 4, 'mat', 2, 'İşlem önceliği ve paylaştırma problemleri', 'MAT.4.3.8', ['m4IslemSira', 'm4Paylastir', 'm4CarpProblem'], [
  ['İşlem önceliği', [
    ['Bir işlemde çarpma ve toplama birlikte olabilir.', 'Birlikte'],
    ['Önce çarpma ve bölme yapılır.', 'Önce'],
    ['Sonra toplama ve çıkarma yapılır.', 'Sonra'],
    ['5 × 4 + 10 işleminde önce 5 × 4 = 20.', 'Örnek'],
    ['Sonra 20 + 10 = 30 bulunur.', 'Sonuç'],
  ], ['Çarpma ve bölme önce yapılır.', 'Öncelik']],
  ['Parantez', [
    ['Parantez varsa önce parantez içi yapılır.', 'Parantez'],
    ['(5 + 3) × 2 işleminde önce 5 + 3 = 8.', 'Örnek'],
    ['Sonra 8 × 2 = 16 bulunur.', 'Sonuç'],
    ['Parantez sırayı değiştirir.', 'Değişim'],
    ['Aynı sayılarla farklı sonuç çıkabilir.', 'Fark'],
  ], ['Parantez her zaman önce hesaplanır.', 'Parantez']],
  ['Paylaştırma', [
    ['Eşit paylaştırmada bölme kullanılır.', 'Bölme'],
    ['Toplam sayıyı kişi sayısına böleriz.', 'Yöntem'],
    ['48 : 6 = 8 ile her kişiye 8 düşer.', 'Örnek'],
    ['Kalan varsa artan miktarı gösterir.', 'Kalan'],
    ['Çarpma ile kontrol ederiz.', 'Kontrol'],
  ], ['Bölme eşit paylaştırmayı sağlar.', 'Paylaştırma']],
]);
