/* ===== 3. sınıf Matematik · tamamlayıcı konular (1) ===== */

turEkle('m3Yaziyla', 'MAT.3.1.7', function (r) {
  const n = r.int(101, 999);
  const dogru = oku(n);
  const yanlis = tekilAl([oku(n + 1), oku(n - 1), oku(n + 10), oku(n + 100 <= 999 ? n + 100 : n - 100)].filter(function (x) { return x !== dogru; }), 3);
  const s = secenekKur(r, dogru, yanlis);
  return { q: n + ' sayısının okunuşu aşağıdakilerden hangisidir?', gk: 'yz|' + n, opts: s.opts, ans: s.ans,
    why: n + ' sayısı "' + dogru + '" diye okunur.' };
});
turEkle('m3YaziRakam', 'MAT.3.1.7', function (r) {
  const n = r.int(101, 999);
  const s = sayiSecenek(r, n, [n + 1, n - 1, n + 10, n + 100], 100, 999);
  return { q: '"' + oku(n) + '" sayısı rakamlarla nasıl yazılır?', gk: 'yr|' + n, opts: s.opts, ans: s.ans,
    why: '"' + oku(n) + '" sayısı ' + n + ' biçiminde yazılır.' };
});

kKonu('m3-1-9', 3, 'mat', 0, 'Sayıları okuma ve yazma', 'MAT.3.1.7', ['m3Yaziyla', 'm3YaziRakam'], [
  ['Basamakları okuyalım', [
    ['Üç basamaklı sayıda yüzler, onlar ve birler vardır.', 'Basamak'],
    ['Önce yüzler basamağı okunur.', 'Yüzler'],
    ['Sonra onlar, en son birler okunur.', 'Sıra'],
    ['462 sayısı "dört yüz altmış iki" diye okunur.', 'Örnek'],
    ['Okunuşta basamak adları sırayla söylenir.', 'Kural'],
  ], ['Okuma yüzlerden birlere doğrudur.', 'Okuma']],
  ['Sıfırlara dikkat', [
    ['Bir basamakta sıfır varsa o basamak okunmaz.', 'Sıfır'],
    ['305 sayısı "üç yüz beş" diye okunur.', '305'],
    ['Onlar basamağı okunmaz.', 'Atlama'],
    ['540 sayısı "beş yüz kırk" diye okunur.', '540'],
    ['600 sayısı "altı yüz" diye okunur.', '600'],
  ], ['Sıfır olan basamak söylenmez.', 'Sıfır']],
  ['Yazıyla yazalım', [
    ['Sayıları yazıyla da yazabiliriz.', 'Yazı'],
    ['Çek ve senette yazıyla yazılır.', 'Kullanım'],
    ['"iki yüz yetmiş sekiz" = 278.', 'Örnek'],
    ['Okunuşu dinleyip rakamla yazarız.', 'Dinleme'],
    ['Dikkatli okumak hatayı önler.', 'Dikkat'],
  ], ['Okunuş ve yazılış birbirini verir.', 'Yazma']],
]);

turEkle('m3Yuvarla', 'MAT.3.1.8', function (r) {
  const onluk = r() < 0.5;
  const n = r.int(112, 988);
  const dogru = onluk ? Math.round(n / 10) * 10 : Math.round(n / 100) * 100;
  const s = sayiSecenek(r, dogru, [dogru + (onluk ? 10 : 100), dogru - (onluk ? 10 : 100), n, dogru + 1], 0, 2000);
  return { q: n + ' sayısı en yakın ' + (onluk ? 'onluğa' : 'yüzlüğe') + ' yuvarlanırsa kaç olur?', gk: 'yv|' + n + '|' + (onluk ? 'o' : 'y'),
    opts: s.opts, ans: s.ans,
    why: onluk ? (n + ' sayısının birler basamağı ' + (n % 10) + '. ' + ((n % 10) >= 5 ? 'Beş ve üzeri olduğu için yukarı yuvarlanır' : 'Beşten küçük olduğu için aşağı yuvarlanır') + ': ' + dogru + '.')
      : (n + ' sayısının onlar basamağı ' + Math.floor((n % 100) / 10) + '. ' + ((n % 100) >= 50 ? 'Elli ve üzeri olduğu için yukarı yuvarlanır' : 'Elliden küçük olduğu için aşağı yuvarlanır') + ': ' + dogru + '.') };
});

kKonu('m3-1-10', 3, 'mat', 0, 'En yakın onluğa ve yüzlüğe yuvarlama', 'MAT.3.1.8', ['m3Yuvarla', 'm3Yaziyla'], [
  ['Yuvarlama nedir?', [
    ['Sayıyı yakın bir düzgün sayıya çevirmeye yuvarlama denir.', 'Yuvarlama'],
    ['Yuvarlama tahmin yapmayı kolaylaştırır.', 'Tahmin'],
    ['Alışverişte sık kullanılır.', 'Alışveriş'],
    ['Kesin sonuç gerekmediğinde işe yarar.', 'Yaklaşık'],
    ['Yuvarlanan sayı gerçek sayıya yakındır.', 'Yakın'],
  ], ['Yuvarlama yaklaşık değer verir.', 'Yuvarlama']],
  ['En yakın onluğa', [
    ['Birler basamağına bakarız.', 'Birler'],
    ['5 ve üzeriyse yukarı yuvarlarız.', 'Yukarı'],
    ['5\u2019ten küçükse aşağı yuvarlarız.', 'Aşağı'],
    ['47 → 50 olur.', '47'],
    ['43 → 40 olur.', '43'],
  ], ['Birler basamağı yönü belirler.', 'Onluk']],
  ['En yakın yüzlüğe', [
    ['Onlar basamağına bakarız.', 'Onlar'],
    ['50 ve üzeriyse yukarı yuvarlarız.', 'Yukarı'],
    ['50\u2019den küçükse aşağı yuvarlarız.', 'Aşağı'],
    ['362 → 400 olur.', '362'],
    ['238 → 200 olur.', '238'],
  ], ['Onlar basamağı yönü belirler.', 'Yüzlük']],
]);

turEkle('m3Karsi', 'MAT.3.1.9', function (r) {
  const a = r.int(100, 999); let b = r.int(100, 999); while (b === a) b = r.int(100, 999);
  const dogru = a > b ? '>' : '<';
  const s = secenekKur(r, dogru, ['>', '<', '='].filter(function (x) { return x !== dogru; }));
  return { q: a + ' ile ' + b + ' arasına hangi işaret gelmelidir?  ' + a + ' ___ ' + b, gk: 'ks|' + a + '|' + b,
    opts: s.opts, ans: s.ans,
    why: a + ' sayısı ' + b + ' sayısından ' + (a > b ? 'büyüktür' : 'küçüktür') + ', bu yüzden "' + dogru + '" işareti gelir.' };
});
turEkle('m3EnBuyuk', 'MAT.3.1.9', function (r) {
  const liste = []; while (liste.length < 4) { const c = r.int(100, 999); if (liste.indexOf(c) < 0) liste.push(c); }
  const buyuk = r() < 0.5;
  const dogru = buyuk ? Math.max.apply(null, liste) : Math.min.apply(null, liste);
  const s = secenekKur(r, String(dogru), liste.filter(function (x) { return x !== dogru; }).map(String));
  return { q: liste.join(', ') + ' sayılarından en ' + (buyuk ? 'büyüğü' : 'küçüğü') + ' hangisidir?',
    gk: 'eb|' + liste.join('-') + '|' + (buyuk ? 'b' : 'k'), opts: s.opts, ans: s.ans,
    why: 'Sayılar sıralandığında en ' + (buyuk ? 'büyük' : 'küçük') + ' sayı ' + dogru + ' olur.' };
});

kKonu('m3-1-11', 3, 'mat', 0, 'Sayıları karşılaştırma işaretleri', 'MAT.3.1.9', ['m3Karsi', 'm3EnBuyuk'], [
  ['Üç işaret', [
    ['Büyüktür işareti ">" biçiminde yazılır.', 'Büyüktür'],
    ['Küçüktür işareti "<" biçiminde yazılır.', 'Küçüktür'],
    ['Eşittir işareti "=" biçiminde yazılır.', 'Eşittir'],
    ['İşaretin açık ağzı büyük sayıya bakar.', 'Açık ağız'],
    ['Sivri ucu küçük sayıyı gösterir.', 'Sivri uç'],
  ], ['Üç işaret karşılaştırmayı gösterir.', 'İşaret']],
  ['Nasıl karşılaştırırız?', [
    ['Önce basamak sayısına bakarız.', 'Basamak'],
    ['Basamağı çok olan sayı daha büyüktür.', 'Çok basamak'],
    ['Basamak sayısı eşitse soldan karşılaştırırız.', 'Soldan'],
    ['Yüzler basamağı büyük olan büyüktür.', 'Yüzler'],
    ['Eşitse onlar, sonra birler basamağına bakarız.', 'Sıra'],
  ], ['Soldan sağa basamak basamak bakarız.', 'Yöntem']],
  ['Sıralama', [
    ['Sayıları küçükten büyüğe sıralayabiliriz.', 'Artan'],
    ['Büyükten küçüğe de sıralarız.', 'Azalan'],
    ['Önce en büyüğü ya da en küçüğü buluruz.', 'Bul'],
    ['Sonra kalanlar arasında devam ederiz.', 'Devam'],
    ['Sıralama tabloları okumayı kolaylaştırır.', 'Tablo'],
  ], ['Sıralama karşılaştırmanın uzantısıdır.', 'Sıralama']],
]);

turEkle('m3KesirKars', 'MAT.3.2.6', function (r) {
  const payda = r.pick([3, 4, 5, 6, 8, 10]);
  let p1 = r.int(1, payda), p2 = r.int(1, payda); while (p2 === p1) p2 = r.int(1, payda);
  const dogru = p1 > p2 ? '>' : '<';
  const s = secenekKur(r, dogru, ['>', '<', '='].filter(function (x) { return x !== dogru; }));
  return { q: p1 + '/' + payda + ' ile ' + p2 + '/' + payda + ' kesirleri arasına hangi işaret gelir?',
    gk: 'kk|' + p1 + '|' + p2 + '|' + payda, opts: s.opts, ans: s.ans,
    why: 'Paydaları aynı olduğu için payı büyük olan kesir büyüktür. ' + p1 + ' ' + dogru + ' ' + p2 + ' olduğundan ' + p1 + '/' + payda + ' ' + dogru + ' ' + p2 + '/' + payda + '.' };
});
turEkle('m3KesirBirim', 'MAT.3.2.6', function (r) {
  const a = r.pick([2, 3, 4, 5, 6, 8, 10]); let b = r.pick([2, 3, 4, 5, 6, 8, 10]); while (b === a) b = r.pick([2, 3, 4, 5, 6, 8, 10]);
  const dogru = a < b ? '1/' + a : '1/' + b;
  const s = secenekKur(r, dogru, ['1/' + a, '1/' + b].filter(function (x) { return x !== dogru; }).concat(['Eşittir', 'Karşılaştırılamaz']));
  return { q: '1/' + a + ' ile 1/' + b + ' birim kesirlerinden hangisi daha büyüktür?', gk: 'kb|' + a + '|' + b,
    opts: s.opts, ans: s.ans,
    why: 'Birim kesirlerde payda büyüdükçe parça küçülür. Paydası küçük olan ' + dogru + ' daha büyüktür.' };
});

kKonu('m3-2-13', 3, 'mat', 1, 'Kesirleri karşılaştırma', 'MAT.3.2.6', ['m3KesirKars', 'm3KesirBirim'], [
  ['Aynı paydalılar', [
    ['Paydaları aynı olan kesirleri kolay karşılaştırırız.', 'Aynı payda'],
    ['Payı büyük olan kesir büyüktür.', 'Pay'],
    ['3/5 kesri 2/5 kesrinden büyüktür.', 'Örnek'],
    ['Çünkü aynı büyüklükte 3 parça alınmıştır.', 'Neden'],
    ['Parçalar eşit olduğu için sayı belirleyicidir.', 'Eşit parça'],
  ], ['Aynı paydada pay belirleyicidir.', 'Payda eşit']],
  ['Birim kesirler', [
    ['Payı 1 olan kesirlere birim kesir denir.', 'Birim kesir'],
    ['1/2, 1/4 ve 1/8 birim kesirdir.', 'Örnek'],
    ['Payda büyüdükçe parça küçülür.', 'Küçülme'],
    ['1/2 kesri 1/4 kesrinden büyüktür.', 'Karşılaştırma'],
    ['Pizza dilimi örneği bunu gösterir.', 'Pizza'],
  ], ['Birim kesirde payda büyükse kesir küçüktür.', 'Birim']],
  ['Bütünle karşılaştırma', [
    ['Payı paydaya eşitse kesir bir bütündür.', 'Bütün'],
    ['4/4 bir bütüne eşittir.', '4/4'],
    ['Payı paydadan küçükse kesir bütünden küçüktür.', 'Küçük'],
    ['Payı paydadan büyükse bütünden büyüktür.', 'Büyük'],
    ['Şekil çizerek karşılaştırabiliriz.', 'Çizim'],
  ], ['Kesirler bütünle de karşılaştırılır.', 'Bütün']],
]);
