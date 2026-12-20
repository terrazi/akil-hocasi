/* ===== 4. sınıf Matematik · tamamlayıcı konular (2) ===== */

turEkle('m4Simetri', 'MAT.4.5.5', function (r) {
  const veri = [['kare', 4], ['dikdörtgen', 2], ['eşkenar üçgen', 3], ['daire', 'sonsuz'], ['ikizkenar üçgen', 1]];
  const x = r.pick(veri);
  const dogru = String(x[1]);
  const s = secenekKur(r, dogru, veri.map(function (y) { return String(y[1]); }).filter(function (y) { return y !== dogru; }));
  return { q: 'Bir ' + x[0] + trEk(x[0], 'in') + ' kaç simetri ekseni vardır?', gk: 'sm|' + x[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + trEk(x[0], 'in') + ' ' + x[1] + ' simetri ekseni vardır.' };
});
turEkle('m4SimetriHarf', 'MAT.4.5.5', function (r) {
  const simetrik = ['A', 'H', 'İ', 'M', 'O', 'T', 'U', 'V', 'Y'];
  const degil = ['B', 'F', 'G', 'J', 'L', 'N', 'P', 'R', 'S', 'Z'];
  const varMi = r() < 0.5;
  const dogru = varMi ? r.pick(simetrik) : r.pick(degil);
  const havuz = (varMi ? degil : simetrik).slice();
  const s = secenekKur(r, dogru, tekilAl(r.shuffle(havuz), 3));
  return { q: 'Aşağıdaki harflerden hangisinin dikey simetri ekseni ' + (varMi ? 'vardır' : 'yoktur') + '?',
    gk: 'smh|' + dogru, opts: s.opts, ans: s.ans,
    why: dogru + ' harfi ortadan dikey bir çizgiyle katlandığında iki yarısı ' + (varMi ? 'üst üste çakışır' : 'çakışmaz') + '.' };
});

kKonu('m4-5-7', 4, 'mat', 4, 'Simetri', 'MAT.4.5.5', ['m4Simetri', 'm4SimetriHarf'], [
  ['Simetri nedir?', [
    ['Bir şekil katlandığında iki yarısı çakışıyorsa simetriktir.', 'Simetri'],
    ['Katlama çizgisine simetri ekseni denir.', 'Eksen'],
    ['Kelebek kanatları simetriktir.', 'Kelebek'],
    ['Aynadaki görüntümüz simetriktir.', 'Ayna'],
    ['Doğada pek çok simetri örneği vardır.', 'Doğa'],
  ], ['Simetri, katlanınca çakışmadır.', 'Simetri']],
  ['Şekillerde simetri', [
    ['Karenin 4 simetri ekseni vardır.', 'Kare'],
    ['Dikdörtgenin 2 simetri ekseni vardır.', 'Dikdörtgen'],
    ['Eşkenar üçgenin 3 ekseni vardır.', 'Eşkenar üçgen'],
    ['İkizkenar üçgenin 1 ekseni vardır.', 'İkizkenar'],
    ['Dairenin sonsuz sayıda ekseni vardır.', 'Daire'],
  ], ['Her şeklin eksen sayısı farklıdır.', 'Eksen']],
  ['Harflerde simetri', [
    ['A harfi dikey eksene göre simetriktir.', 'A'],
    ['M, O, T, U, V, Y harfleri de simetriktir.', 'Harfler'],
    ['B ve R harflerinin dikey simetrisi yoktur.', 'Simetrisiz'],
    ['Bazı harflerin yatay simetrisi vardır.', 'Yatay'],
    ['Desen ve süslemelerde simetri kullanılır.', 'Desen'],
  ], ['Harfler ve desenler simetri taşıyabilir.', 'Harf']],
]);

turEkle('m4Dogru', 'MAT.4.5.6', function (r) {
  const veri = [
    ['İki ucu da sınırlı olan', 'doğru parçası'],
    ['Bir ucu sınırlı, diğer ucu sonsuza giden', 'ışın'],
    ['İki yönde de sonsuza giden', 'doğru'],
    ['Belirli bir yeri gösteren, boyutu olmayan', 'nokta'],
    ['Cetvelle çizilen, uzunluğu ölçülebilen', 'doğru parçası'],
    ['Güneş\u2019ten gelen aydınlığın modellendiği', 'ışın'],
    ['Uzunluğu ölçülemeyen, sonsuz uzayan', 'doğru'],
    ['Kalem ucunun kâğıda değdiği yerin modeli olan', 'nokta'],
    ['Bir üçgenin kenarlarını oluşturan', 'doğru parçası'],
    ['El fenerinin ışığını modelleyen', 'ışın'],
  ];
  const x = r.pick(veri);
  const s = secenekKur(r, x[1], veri.map(function (y) { return y[1]; }).filter(function (y) { return y !== x[1]; }));
  return { q: x[0] + ' geometrik şekle ne ad verilir?', gk: 'dg|' + x[1], opts: s.opts, ans: s.ans,
    why: x[0] + ' şekle ' + x[1] + ' denir.' };
});
turEkle('m4Konum', 'MAT.4.5.6', function (r) {
  const veri = [['Hiç kesişmeyen, aralarındaki uzaklık değişmeyen doğrular', 'paralel'],
    ['Dik açıyla kesişen doğrular', 'dik'], ['Bir noktada birleşen doğrular', 'kesişen'],
    ['Tren raylarının modellediği doğrular', 'paralel'],
    ['Bir karenin komşu kenarlarının oluşturduğu doğrular', 'dik'],
    ['Defter çizgilerinin modellediği doğrular', 'paralel'],
    ['Bir artı işaretinin çizgilerinin oluşturduğu doğrular', 'dik'],
    ['Yolların kavşakta oluşturduğu doğrular', 'kesişen']];
  const x = r.pick(veri);
  const s = secenekKur(r, x[1], veri.map(function (y) { return y[1]; }).filter(function (y) { return y !== x[1]; }).concat(['eğik']));
  return { q: x[0] + ' nasıl adlandırılır?', gk: 'kn|' + x[1], opts: s.opts, ans: s.ans,
    why: x[0] + ' için "' + x[1] + ' doğrular" denir.' };
});

kKonu('m4-5-8', 4, 'mat', 4, 'Doğru, doğru parçası ve ışın', 'MAT.4.5.6', ['m4Dogru', 'm4Konum'], [
  ['Temel kavramlar', [
    ['Nokta belirli bir yeri gösterir.', 'Nokta'],
    ['Noktanın boyutu yoktur.', 'Boyutsuz'],
    ['Doğru iki yönde de sonsuza gider.', 'Doğru'],
    ['Doğru parçasının iki ucu sınırlıdır.', 'Doğru parçası'],
    ['Işının bir ucu sınırlı, diğeri sonsuzdur.', 'Işın'],
  ], ['Nokta, doğru, doğru parçası ve ışın temeldir.', 'Kavram']],
  ['Nasıl gösterilir?', [
    ['Noktalar büyük harfle adlandırılır.', 'Harf'],
    ['Doğru parçası iki uç noktasıyla gösterilir.', 'Uçlar'],
    ['Işın başlangıç noktasıyla belirtilir.', 'Başlangıç'],
    ['Cetvel doğru parçası çizmeye yarar.', 'Cetvel'],
    ['Güneş ışınları ışına örnektir.', 'Güneş'],
  ], ['Gösterim şekli kavramı belirtir.', 'Gösterim']],
  ['Doğruların konumu', [
    ['Hiç kesişmeyen doğrular paraleldir.', 'Paralel'],
    ['Tren rayları paralel doğrulara örnektir.', 'Ray'],
    ['Bir noktada birleşen doğrular kesişir.', 'Kesişen'],
    ['Dik açıyla kesişenlere dik doğrular denir.', 'Dik'],
    ['Defter çizgileri paralel, köşeler diktir.', 'Defter'],
  ], ['Doğrular paralel, kesişen ya da dik olabilir.', 'Konum']],
]);

turEkle('m4Uzunluk', 'MAT.4.6.6', function (r) {
  const tur = r.int(0, 3);
  let q, dogru, nic;
  if (tur === 0) { const km = r.int(2, 40); dogru = km * 1000; q = km + ' km kaç metredir?'; nic = '1 km = 1000 m olduğundan ' + km + ' × 1000 = ' + dogru + ' m.'; }
  else if (tur === 1) { const m = r.int(2, 90); dogru = m * 100; q = m + ' m kaç santimetredir?'; nic = '1 m = 100 cm olduğundan ' + m + ' × 100 = ' + dogru + ' cm.'; }
  else if (tur === 2) { const cm = r.int(3, 95); dogru = cm * 10; q = cm + ' cm kaç milimetredir?'; nic = '1 cm = 10 mm olduğundan ' + cm + ' × 10 = ' + dogru + ' mm.'; }
  else { const m = r.int(2, 60) * 100; dogru = m / 100; q = m + ' cm kaç metredir?'; nic = '100 cm = 1 m olduğundan ' + m + ' : 100 = ' + dogru + ' m.'; }
  const s = sayiSecenek(r, dogru, [dogru * 10, Math.round(dogru / 10), dogru + 10, dogru - 10], 1, 100000);
  return { q: q, gk: 'uz|' + q, opts: s.opts, ans: s.ans, why: nic };
});

kKonu('m4-6-11', 4, 'mat', 5, 'Uzunluk ölçüleri', 'MAT.4.6.6', ['m4Uzunluk', 'm4Donusum'], [
  ['Birimler', [
    ['Uzunluğun temel birimi metredir.', 'Metre'],
    ['Kısa uzunluklarda santimetre kullanılır.', 'cm'],
    ['Daha kısası milimetredir.', 'mm'],
    ['Uzun mesafelerde kilometre kullanılır.', 'km'],
    ['Birimi uzunluğa göre seçeriz.', 'Seçim'],
  ], ['km, m, cm ve mm uzunluk birimleridir.', 'Birim']],
  ['Dönüşümler', [
    ['1 km = 1000 m\u2019dir.', 'km → m'],
    ['1 m = 100 cm\u2019dir.', 'm → cm'],
    ['1 cm = 10 mm\u2019dir.', 'cm → mm'],
    ['Büyükten küçüğe geçerken çarparız.', 'Çarpma'],
    ['Küçükten büyüğe geçerken böleriz.', 'Bölme'],
  ], ['Çarpma ve bölme dönüşümü sağlar.', 'Dönüşüm']],
  ['Hangi birim uygun?', [
    ['Kalemin boyu santimetreyle ölçülür.', 'Kalem'],
    ['Sınıfın uzunluğu metreyle ölçülür.', 'Sınıf'],
    ['Şehirler arası mesafe kilometreyledir.', 'Şehir'],
    ['Bir kâğıdın kalınlığı milimetreyledir.', 'Kâğıt'],
    ['Doğru birim ölçümü kolaylaştırır.', 'Kolaylık'],
  ], ['Uygun birim doğru ölçüm demektir.', 'Uygunluk']],
]);

turEkle('m4Tartma', 'MAT.4.6.7', function (r) {
  const tur = r.int(0, 2);
  let q, dogru, nic;
  if (tur === 0) { const kg = r.int(2, 90); dogru = kg * 1000; q = kg + ' kg kaç gramdır?'; nic = '1 kg = 1000 g olduğundan ' + kg + ' × 1000 = ' + dogru + ' g.'; }
  else if (tur === 1) { const t = r.int(2, 20); dogru = t * 1000; q = t + ' ton kaç kilogramdır?'; nic = '1 ton = 1000 kg olduğundan ' + t + ' × 1000 = ' + dogru + ' kg.'; }
  else { const g = r.int(2, 50) * 1000; dogru = g / 1000; q = g + ' g kaç kilogramdır?'; nic = '1000 g = 1 kg olduğundan ' + g + ' : 1000 = ' + dogru + ' kg.'; }
  const s = sayiSecenek(r, dogru, [dogru * 10, Math.round(dogru / 10), dogru + 100, Math.max(1, dogru - 100)], 1, 200000);
  return { q: q, gk: 'tr|' + q, opts: s.opts, ans: s.ans, why: nic };
});
turEkle('m4Sivi', 'MAT.4.6.8', function (r) {
  const tur = r.int(0, 1);
  let q, dogru, nic;
  if (tur === 0) { const l = r.int(2, 60); dogru = l * 1000; q = l + ' litre kaç mililitredir?'; nic = '1 L = 1000 mL olduğundan ' + l + ' × 1000 = ' + dogru + ' mL.'; }
  else { const ml = r.int(2, 40) * 1000; dogru = ml / 1000; q = ml + ' mL kaç litredir?'; nic = '1000 mL = 1 L olduğundan ' + ml + ' : 1000 = ' + dogru + ' L.'; }
  const s = sayiSecenek(r, dogru, [dogru * 10, Math.round(dogru / 10), dogru + 100, Math.max(1, dogru - 100)], 1, 100000);
  return { q: q, gk: 'sv|' + q, opts: s.opts, ans: s.ans, why: nic };
});

kKonu('m4-6-12', 4, 'mat', 5, 'Tartma ve sıvı ölçüleri', 'MAT.4.6.7', ['m4Tartma', 'm4Sivi'], [
  ['Tartı birimleri', [
    ['Kütlenin temel birimi kilogramdır.', 'kg'],
    ['Daha küçük kütleler gramla ölçülür.', 'g'],
    ['Çok büyük kütleler tonla ölçülür.', 'ton'],
    ['1 kg = 1000 g\u2019dır.', 'kg → g'],
    ['1 ton = 1000 kg\u2019dır.', 'ton → kg'],
  ], ['Ton, kilogram ve gram tartı birimleridir.', 'Tartı']],
  ['Sıvı ölçüleri', [
    ['Sıvıların temel birimi litredir.', 'Litre'],
    ['Küçük miktarlar mililitreyle ölçülür.', 'mL'],
    ['1 litre = 1000 mililitredir.', 'L → mL'],
    ['Su şişeleri genelde 0,5 L ya da 1,5 L\u2019dir.', 'Şişe'],
    ['İlaç ölçekleri mililitre gösterir.', 'İlaç'],
  ], ['Litre ve mililitre sıvı birimleridir.', 'Sıvı']],
  ['Günlük hayatta', [
    ['Markette meyve kilogramla tartılır.', 'Market'],
    ['Baharat gramla satılır.', 'Baharat'],
    ['Kamyon yükü tonla ifade edilir.', 'Kamyon'],
    ['Süt litreyle alınır.', 'Süt'],
    ['Doğru birim alışverişi kolaylaştırır.', 'Kolaylık'],
  ], ['Birimler alışverişte sürekli kullanılır.', 'Hayat']],
]);

turEkle('m4Olasilik', 'MAT.4.6.9', function (r) {
  const veri = [
    ['Bir madenî paranın atılmasında yazı gelmesi', 'olası'],
    ['Bir zarın atılmasında 7 gelmesi', 'imkânsız'],
    ['Bir zarın atılmasında 1 ile 6 arasında bir sayı gelmesi', 'kesin'],
    ['Yarın güneşin doğması', 'kesin'],
    ['Torbadaki tek renk kırmızı toplardan mavi çekilmesi', 'imkânsız'],
    ['Bir zarın atılmasında çift sayı gelmesi', 'olası'],
  ];
  const x = r.pick(veri);
  const s = secenekKur(r, x[1], ['olası', 'imkânsız', 'kesin'].filter(function (y) { return y !== x[1]; }));
  return { q: x[0] + ' olayı nasıl bir olaydır?', gk: 'ol|' + x[0], opts: s.opts, ans: s.ans,
    why: x[0] + ' olayı ' + x[1] + ' bir olaydır.' };
});

kKonu('m4-6-13', 4, 'mat', 5, 'Olası durumlar', 'MAT.4.6.9', ['m4Olasilik', 'm4Grafik'], [
  ['Üç tür olay', [
    ['Gerçekleşmesi kesin olan olaylar vardır.', 'Kesin'],
    ['Hiç gerçekleşmeyecek olaylar imkânsızdır.', 'İmkânsız'],
    ['Gerçekleşebilecek olaylara olası denir.', 'Olası'],
    ['Zarda 7 gelmesi imkânsızdır.', 'Zar'],
    ['Zarda çift sayı gelmesi olasıdır.', 'Çift'],
  ], ['Olaylar kesin, olası ya da imkânsızdır.', 'Olay']],
  ['Olası durumları sayma', [
    ['Bir paranın iki olası sonucu vardır.', 'Para'],
    ['Yazı ya da tura gelir.', 'Yazı · tura'],
    ['Bir zarın altı olası sonucu vardır.', 'Zar'],
    ['Torbadaki her top bir olası sonuçtur.', 'Torba'],
    ['Olasılıkları listeleyerek sayarız.', 'Liste'],
  ], ['Olası durumlar sayılabilir.', 'Sayma']],
  ['Hangi daha olası?', [
    ['Çok sayıda olan sonucun gelmesi daha olasıdır.', 'Çokluk'],
    ['8 kırmızı, 2 mavi topta kırmızı daha olasıdır.', 'Örnek'],
    ['Eşit sayıda ise olasılıklar eşittir.', 'Eşit'],
    ['Olasılık tahmin yapmamızı sağlar.', 'Tahmin'],
    ['Oyunlarda sık sık kullanılır.', 'Oyun'],
  ], ['Sayı arttıkça olasılık artar.', 'Karşılaştırma']],
]);
