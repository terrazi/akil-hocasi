/* ===== 3. sınıf Matematik · tamamlayıcı konular (2) ===== */

turEkle('m3Takvim', 'MAT.3.2.7', function (r) {
  const veri = [['Bir yılda kaç ay vardır?', '12'], ['Bir haftada kaç gün vardır?', '7'],
    ['Bir yılda kaç mevsim vardır?', '4'], ['Ocak ayı kaç gün çeker?', '31'],
    ['Nisan ayı kaç gün çeker?', '30'], ['Bir yıl kaç gündür?', '365'],
    ['Şubat ayı normal yıllarda kaç gün çeker?', '28']];
  const x = r.pick(veri);
  const s = secenekKur(r, x[1], tekilAl(['12', '7', '4', '31', '30', '365', '28', '24', '52', '366'].filter(function (y) { return y !== x[1]; }), 3));
  return { q: x[0], gk: 'tk|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' Cevap: ' + x[1] + '.' };
});
turEkle('m3AySira', 'MAT.3.2.7', function (r) {
  const aylar = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const i = r.int(0, 11);
  const sonraki = r() < 0.5;
  const dogru = sonraki ? aylar[(i + 1) % 12] : aylar[(i + 11) % 12];
  const s = secenekKur(r, dogru, tekilAl(aylar.filter(function (a) { return a !== dogru; }), 3));
  return { q: aylar[i] + ' ayından ' + (sonraki ? 'sonra' : 'önce') + ' hangi ay gelir?', gk: 'as|' + i + (sonraki ? 's' : 'o'),
    opts: s.opts, ans: s.ans, why: aylar[i] + ' ayından ' + (sonraki ? 'sonra' : 'önce') + ' ' + dogru + ' ayı gelir.' };
});

kKonu('m3-2-14', 3, 'mat', 1, 'Takvimi okuyalım', 'MAT.3.2.7', ['m3Takvim', 'm3AySira'], [
  ['Gün ve hafta', [
    ['Bir haftada 7 gün vardır.', '7 gün'],
    ['Günler pazartesiden pazara sıralanır.', 'Sıra'],
    ['Cumartesi ve pazar hafta sonudur.', 'Hafta sonu'],
    ['Bir günde 24 saat vardır.', '24 saat'],
    ['Takvim günleri takip etmemizi sağlar.', 'Takvim'],
  ], ['Hafta 7 günden oluşur.', 'Hafta']],
  ['Aylar', [
    ['Bir yılda 12 ay vardır.', '12 ay'],
    ['Ocak yılın ilk ayıdır.', 'Ocak'],
    ['Aralık yılın son ayıdır.', 'Aralık'],
    ['Bazı aylar 30, bazıları 31 gün çeker.', 'Gün sayısı'],
    ['Şubat 28 gün çeker, artık yılda 29 olur.', 'Şubat'],
  ], ['Yıl 12 aydan oluşur.', 'Ay']],
  ['Yıl ve mevsim', [
    ['Bir yıl 365 gündür.', '365'],
    ['Artık yıl 366 gündür.', 'Artık yıl'],
    ['Bir yılda 4 mevsim vardır.', '4 mevsim'],
    ['Her mevsim 3 ay sürer.', '3 ay'],
    ['Takvimle özel günleri izleriz.', 'Özel gün'],
  ], ['Yıl, ay ve mevsim birbirine bağlıdır.', 'Yıl']],
]);

turEkle('m3ParaUstu', 'MAT.3.2.8', function (r) {
  const odenen = r.pick([20, 50, 100]);
  const fiyat = r.int(5, odenen - 3);
  const dogru = odenen - fiyat;
  const s = sayiSecenek(r, dogru, [odenen + fiyat, dogru + 5, dogru - 5, fiyat], 1, 200);
  return { q: 'Fiyatı ' + fiyat + ' lira olan bir ürün için ' + odenen + ' lira verildi. Para üstü kaç liradır?',
    gk: 'pu|' + odenen + '|' + fiyat, opts: s.opts, ans: s.ans,
    why: odenen + ' - ' + fiyat + ' = ' + dogru + ' lira para üstü alınır.' };
});

kKonu('m3-2-15', 3, 'mat', 1, 'Para üstü hesaplama', 'MAT.3.2.8', ['m3ParaUstu', 'prToplam'], [
  ['Paramızı tanıyalım', [
    ['Paralarımız kuruş ve liradan oluşur.', 'Lira · kuruş'],
    ['Madenî paralar ve kâğıt paralar vardır.', 'İki tür'],
    ['1 lira 100 kuruştur.', '100 kuruş'],
    ['5, 10, 20, 50, 100 ve 200 liralık kâğıt paralar vardır.', 'Kâğıt'],
    ['Paraları doğru tanımak alışverişi kolaylaştırır.', 'Tanıma'],
  ], ['Lira ve kuruş paramızın birimleridir.', 'Para']],
  ['Para üstü', [
    ['Verdiğimiz paradan fiyat çıkarılır.', 'Çıkarma'],
    ['Kalan miktara para üstü denir.', 'Para üstü'],
    ['50 lira verip 32 liralık ürün alırsak 18 lira üstü alırız.', 'Örnek'],
    ['Para üstünü saymadan almayız.', 'Say'],
    ['Fişimizi kontrol ederiz.', 'Fiş'],
  ], ['Para üstü çıkarma işlemiyle bulunur.', 'Hesap']],
  ['Yeterli mi?', [
    ['Alışverişten önce toplam tutarı tahmin ederiz.', 'Tahmin'],
    ['Paramızın yeteceğini kontrol ederiz.', 'Kontrol'],
    ['Yetmezse listeden çıkarma yaparız.', 'Liste'],
    ['Fiyatları karşılaştırmak tasarruf sağlar.', 'Karşılaştırma'],
    ['Bilinçli alışveriş para kazandırır.', 'Bilinç'],
  ], ['Önceden hesap yapmak kolaylık sağlar.', 'Planlama']],
]);

turEkle('m3CarpBolIliski', 'MAT.3.3.13', function (r) {
  const a = r.int(2, 9), b = r.int(2, 9), c = a * b;
  const tur = r.int(0, 2);
  let q, dogru, nic;
  if (tur === 0) { q = a + ' × ' + b + ' = ' + c + ' ise ' + c + ' : ' + a + ' kaçtır?'; dogru = b; nic = 'Çarpmanın tersi bölmedir: ' + c + ' : ' + a + ' = ' + b + '.'; }
  else if (tur === 1) { q = c + ' : ' + b + ' = ' + a + ' ise ' + a + ' × ' + b + ' kaçtır?'; dogru = c; nic = 'Bölmenin tersi çarpmadır: ' + a + ' × ' + b + ' = ' + c + '.'; }
  else { q = c + ' : ' + a + ' işleminin sonucu kaçtır?'; dogru = b; nic = a + ' × ' + b + ' = ' + c + ' olduğundan ' + c + ' : ' + a + ' = ' + b + '.'; }
  const s = sayiSecenek(r, dogru, [dogru + 1, dogru - 1, dogru * 2, c], 1, 200);
  return { q: q, gk: 'cb|' + tur + '|' + a + '|' + b, opts: s.opts, ans: s.ans, why: nic };
});

kKonu('m3-3-13', 3, 'mat', 2, 'Çarpma ve bölme arasındaki ilişki', 'MAT.3.3.13', ['m3CarpBolIliski', 'ctCarp', 'blBolum'], [
  ['Ters işlemler', [
    ['Çarpmanın tersi bölmedir.', 'Ters'],
    ['Bölmenin tersi çarpmadır.', 'Karşılık'],
    ['6 × 4 = 24 ise 24 : 4 = 6\u2019dır.', 'Örnek'],
    ['24 : 6 = 4 de doğrudur.', 'İkinci'],
    ['Bir çarpmadan iki bölme yazılır.', 'İki bölme'],
  ], ['Çarpma ve bölme birbirinin tersidir.', 'İlişki']],
  ['Sağlama yapalım', [
    ['Bölme sonucunu çarpma ile kontrol ederiz.', 'Kontrol'],
    ['Bölüm × bölen = bölünen olmalıdır.', 'Kural'],
    ['35 : 5 = 7 ise 7 × 5 = 35\u2019tir.', 'Örnek'],
    ['Kalan varsa ona da eklenir.', 'Kalan'],
    ['Sağlama hataları yakalar.', 'Hata'],
  ], ['Sağlama işlemin doğruluğunu gösterir.', 'Sağlama']],
  ['Problemde kullanalım', [
    ['Eşit paylaştırmada bölme kullanırız.', 'Paylaştırma'],
    ['Tekrarlı toplamada çarpma kullanırız.', 'Tekrar'],
    ['Soruda "her birine" varsa bölme olabilir.', 'İpucu'],
    ['"Toplam kaç" varsa çarpma olabilir.', 'Toplam'],
    ['İşlemi seçerken soruyu dikkatle okuruz.', 'Dikkat'],
  ], ['Doğru işlem seçimi çözümü getirir.', 'Seçim']],
]);

turEkle('m3IkiIslem', 'MAT.3.3.14', function (r) {
  const kisi = r.int(3, 8), adet = r.int(3, 9), ek = r.int(2, 15);
  const dogru = kisi * adet + ek;
  const s = sayiSecenek(r, dogru, [kisi * adet, kisi * (adet + ek), dogru + kisi, dogru - ek], 1, 300);
  return { q: 'Bir kutuda ' + adet + ' kalem vardır. ' + kisi + ' kutu alındı ve ayrıca ' + ek + ' kalem hediye edildi. Toplam kaç kalem oldu?',
    gk: 'ii|' + kisi + '|' + adet + '|' + ek, opts: s.opts, ans: s.ans,
    why: 'Önce çarpma: ' + kisi + ' × ' + adet + ' = ' + (kisi * adet) + '. Sonra toplama: ' + (kisi * adet) + ' + ' + ek + ' = ' + dogru + '.' };
});

kKonu('m3-3-14', 3, 'mat', 2, 'İki işlemli problemler', 'MAT.3.3.14', ['m3IkiIslem', 'pbIslem', 'm3CarpBolIliski'], [
  ['İki adım gerekir', [
    ['Bazı problemler tek işlemle çözülmez.', 'Tek değil'],
    ['İki işlem arka arkaya yapılır.', 'İki işlem'],
    ['Önce birinci sonucu buluruz.', 'Birinci'],
    ['Sonra ikinci işlemi uygularız.', 'İkinci'],
    ['Her adımı ayrı yazarız.', 'Yazma'],
  ], ['İki adımlı problem iki işlem ister.', 'İki adım']],
  ['Hangi işlem önce?', [
    ['Soruyu dikkatle okuyup sırayı belirleriz.', 'Sıra'],
    ['Gruplama varsa önce çarpma yaparız.', 'Çarpma'],
    ['Sonra ekleme ya da çıkarma yaparız.', 'Toplama'],
    ['Olayların sırası işlem sırasını verir.', 'Olay sırası'],
    ['Yanlış sıra yanlış sonuç getirir.', 'Dikkat'],
  ], ['Doğru sıra doğru sonuç demektir.', 'Sıra']],
  ['Kontrol edelim', [
    ['Bulduğumuz sonucu soruyla karşılaştırırız.', 'Karşılaştır'],
    ['Mantıklı mı diye düşünürüz.', 'Mantık'],
    ['Tahmin ettiğimiz değere yakın mı bakarız.', 'Tahmin'],
    ['Gerekirse işlemi tekrar yaparız.', 'Tekrar'],
    ['Kontrol alışkanlığı hatayı azaltır.', 'Alışkanlık'],
  ], ['Kontrol çözümün son adımıdır.', 'Kontrol']],
]);
