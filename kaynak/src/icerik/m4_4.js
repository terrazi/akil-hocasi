/* ===== 4. sınıf Matematik · 5. Ünite: Geometri · 6. Ünite: Ölçme ve Veri ===== */
const ACI_TUR = [['dar açı', '0° ile 90° arasındadır', 45], ['dik açı', 'tam 90°\u2019dir', 90],
  ['geniş açı', '90° ile 180° arasındadır', 120], ['doğru açı', 'tam 180°\u2019dir', 180]];
const DORTGEN = [
  ['kare', 'Dört kenarı eşit, dört açısı dik olan dörtgendir.', 4, 4],
  ['dikdörtgen', 'Karşılıklı kenarları eşit, dört açısı dik olan dörtgendir.', 4, 4],
  ['üçgen', 'Üç kenarı ve üç açısı olan şekildir.', 3, 3],
  ['paralelkenar', 'Karşılıklı kenarları paralel ve eşit olan dörtgendir.', 4, 4],
  ['yamuk', 'Yalnız bir çift kenarı paralel olan dörtgendir.', 4, 4],
  ['eşkenar dörtgen', 'Dört kenarı eşit olan, açıları dik olmayan dörtgendir.', 4, 4]
];
const UCGEN_TUR = [['eşkenar üçgen', 'üç kenarı da eşit'], ['ikizkenar üçgen', 'iki kenarı eşit'],
  ['çeşitkenar üçgen', 'üç kenarı da farklı'], ['dik üçgen', 'bir açısı dik açı']];
/* birim kısaltmasını soruda okunuşuyla yazar: L → litre, mL → mililitre; ek bu okunuşa göre gelir */
const OLCU_AD = { km: 'kilometre', m: 'metre', cm: 'santimetre', mm: 'milimetre', kg: 'kilogram', g: 'gram', L: 'litre', mL: 'mililitre', 'yarım L': 'yarım litre' };
function olcuAd(b) { return OLCU_AD[b] || b; }
const OLCU = [
  ['km', 'm', 1000, 'uzunluk'], ['m', 'cm', 100, 'uzunluk'], ['cm', 'mm', 10, 'uzunluk'], ['m', 'mm', 1000, 'uzunluk'],
  ['ton', 'kg', 1000, 'kütle'], ['kg', 'g', 1000, 'kütle'],
  ['L', 'mL', 1000, 'sıvı'], ['L', 'yarım L', 2, 'sıvı'],
  ['saat', 'dakika', 60, 'zaman'], ['dakika', 'saniye', 60, 'zaman'], ['gün', 'saat', 24, 'zaman'],
  ['hafta', 'gün', 7, 'zaman'], ['yıl', 'ay', 12, 'zaman'], ['yüzyıl', 'yıl', 100, 'zaman']
];

turEkle('m4Aci', 'MAT.4.5.1', function (r) {
  const x = r.pick(ACI_TUR), olc = x[0] === 'dik açı' ? 90 : x[0] === 'doğru açı' ? 180 : x[0] === 'dar açı' ? r.int(10, 89) : r.int(91, 179);
  const s = secenekKur(r, x[0], ACI_TUR.filter(function (y) { return y[0] !== x[0]; }).map(function (y) { return y[0]; }));
  return { q: 'Ölçüsü ' + olc + '° olan açı hangi türdendir?', gk: 'm4a|' + olc, opts: s.opts, ans: s.ans,
    why: olc + '° bir ' + trDir(x[0]) + '; ' + x[1] + '.' };
});
turEkle('m4AciOlc', 'MAT.4.5.1', function (r) {
  const a = r.int(10, 170), tam = r.pick([90, 180]), b = tam - a;
  if (b <= 0) return { q: '60° ve 30°\u2019lik açıların toplamı kaç derecedir?', gk: 'm4ao|sabit', opts: ['90°', '80°', '100°', '120°'], ans: 0, why: '60 + 30 = 90°' };
  const s = secenekKur(r, b + '°', tekilAl([(b + 10) + '°', Math.max(1, b - 10) + '°', (tam + a) + '°'], 3));
  return { q: 'Toplamları ' + tam + '° olan iki açıdan biri ' + a + '° ise diğeri kaç derecedir?', gk: 'm4ao|' + a + '|' + tam,
    opts: s.opts, ans: s.ans, why: tam + '° - ' + a + '° = ' + b + '°.' };
});
turEkle('m4Sekil', 'MAT.4.5.2', function (r) {
  const x = r.pick(DORTGEN), s = secenekKur(r, x[0], r.shuffle(DORTGEN.filter(function (y) { return y[0] !== x[0]; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: '"' + x[1] + '" Bu tanım hangi şekle aittir?', gk: 'm4se|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ': ' + x[1], uzun: true };
});
turEkle('m4Ucgen', 'MAT.4.5.2', function (r) {
  const x = r.pick(UCGEN_TUR), s = secenekKur(r, x[0], UCGEN_TUR.filter(function (y) { return y[0] !== x[0]; }).map(function (y) { return y[0]; }));
  return { q: 'Hangi üçgende ' + trDir(x[1]) + '?', gk: 'm4u|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ': ' + x[1] + '.' };
});
turEkle('m4Cevre', 'MAT.4.5.3', function (r) {
  const tur = r.pick(['kare', 'dikdörtgen', 'üçgen']);
  let soru, cevap, acik;
  if (tur === 'kare') { const a = r.int(3, 60); cevap = 4 * a; soru = 'Bir kenarı ' + a + ' cm olan karenin çevresi kaç cm\u2019dir?'; acik = 'Karenin çevresi = 4 × kenar = 4 × ' + a + ' = ' + cevap + ' cm.'; }
  else if (tur === 'dikdörtgen') { const a = r.int(3, 50), b = r.int(3, 50); cevap = 2 * (a + b); soru = 'Kısa kenarı ' + Math.min(a, b) + ' cm, uzun kenarı ' + Math.max(a, b) + ' cm olan dikdörtgenin çevresi kaç cm\u2019dir?'; acik = 'Dikdörtgenin çevresi = 2 × (kısa + uzun) = 2 × (' + Math.min(a, b) + ' + ' + Math.max(a, b) + ') = ' + cevap + ' cm.'; }
  else { const a = r.int(3, 30), b = r.int(3, 30), c = r.int(Math.abs(a - b) + 1, a + b - 1); cevap = a + b + c; soru = 'Kenarları ' + a + ' cm, ' + b + ' cm ve ' + c + ' cm olan üçgenin çevresi kaç cm\u2019dir?'; acik = 'Üçgenin çevresi kenarların toplamıdır: ' + a + ' + ' + b + ' + ' + c + ' = ' + cevap + ' cm.'; }
  const s = secenekKur(r, cevap + ' cm', tekilAl([(cevap + 2) + ' cm', (cevap - 2) + ' cm', (cevap * 2) + ' cm', Math.round(cevap / 2) + ' cm'], 3));
  return { q: soru, gk: 'm4cv|' + tur + '|' + cevap, opts: s.opts, ans: s.ans, why: acik };
});
turEkle('m4Alan', 'MAT.4.5.4', function (r) {
  const kare = r() < 0.5, a = r.int(2, 30), b = kare ? a : r.int(2, 30), alan = a * b;
  const s = secenekKur(r, alan + ' birim kare', tekilAl([(2 * (a + b)) + ' birim kare', (alan + a) + ' birim kare', (alan - a) + ' birim kare'], 3));
  return { q: (kare ? 'Bir kenarı ' + a + ' birim olan karenin' : 'Kenarları ' + a + ' birim ve ' + b + ' birim olan dikdörtgenin') + ' alanı kaç birim karedir?',
    gk: 'm4al|' + a + '|' + b, opts: s.opts, ans: s.ans,
    why: 'Alan = kısa kenar × uzun kenar = ' + a + ' × ' + b + ' = ' + alan + ' birim kare. (Çevre ile karıştırmayalım.)' };
});
turEkle('m4Donusum', 'MAT.4.6.1', function (r) {
  const x = r.pick(OLCU), n = r.int(2, 48), c = n * x[2];
  const s = secenekKur(r, sayiNokta(c) + ' ' + x[1], tekilAl([sayiNokta(c * 10) + ' ' + x[1], sayiNokta(Math.floor(c / 10)) + ' ' + x[1], sayiNokta(n) + ' ' + x[1]], 3));
  return { q: n + ' ' + x[0] + ' kaç ' + trDir(olcuAd(x[1])) + '?', gk: 'm4dn|' + x[0] + '|' + n, opts: s.opts, ans: s.ans,
    why: '1 ' + x[0] + ' = ' + sayiNokta(x[2]) + ' ' + x[1] + '. ' + n + ' × ' + sayiNokta(x[2]) + ' = ' + sayiNokta(c) + ' ' + x[1] + '.' };
});
turEkle('m4DonusumTers', 'MAT.4.6.1', function (r) {
  const x = r.pick(OLCU), n = r.int(2, 20), c = n * x[2];
  const s = secenekKur(r, n + ' ' + x[0], tekilAl([(n * 10) + ' ' + x[0], (n + 1) + ' ' + x[0], Math.max(1, Math.floor(n / 2)) + ' ' + x[0]], 3));
  return { q: sayiNokta(c) + ' ' + x[1] + ' kaç ' + trDir(olcuAd(x[0])) + '?', gk: 'm4dt|' + x[0] + '|' + n, opts: s.opts, ans: s.ans,
    why: sayiNokta(c) + ' ÷ ' + sayiNokta(x[2]) + ' = ' + n + ' ' + x[0] + '.' };
});
turEkle('m4Zaman', 'MAT.4.6.2', function (r) {
  const s1 = r.int(0, 22), d1 = r.pick([0, 10, 15, 20, 30, 40, 45, 50]);
  const sure = r.pick([20, 25, 30, 40, 45, 50, 60, 75, 90, 100, 120]);
  const t1 = s1 * 60 + d1, t2 = t1 + sure, s2 = Math.floor(t2 / 60) % 24, d2 = t2 % 60;
  const ik = function (n) { return (n < 10 ? '0' : '') + n; };
  const dogru = ik(s2) + '.' + ik(d2);
  const s = secenekKur(r, dogru, tekilAl([ik((s2 + 1) % 24) + '.' + ik(d2), ik(s2) + '.' + ik((d2 + 10) % 60), ik((s2 + 23) % 24) + '.' + ik(d2)], 3));
  return { q: 'Saat ' + ik(s1) + '.' + ik(d1) + '\u2019' + saatEk(s1, d1) + ' başlayan ' + sure + ' dakikalık bir etkinlik saat kaçta biter?',
    gk: 'm4z|' + t1 + '|' + sure, opts: s.opts, ans: s.ans,
    why: ik(s1) + '.' + ik(d1) + ' + ' + sure + ' dakika = ' + dogru + '. (60 dakika 1 saattir.)' };
});
turEkle('m4Grafik', 'MAT.4.6.3', function (r) {
  const gun = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'], v = gun.map(function () { return r.int(2, 30); });
  const enB = Math.max.apply(null, v), enK = Math.min.apply(null, v), toplam = v.reduce(function (a, b) { return a + b; }, 0);
  const tip = r.int(0, 2);
  const tablo = gun.map(function (g, i) { return g + ': ' + v[i]; }).join(' · ');
  if (tip === 0) {
    const dogru = gun[v.indexOf(enB)];
    const s = secenekKur(r, dogru, r.shuffle(gun.filter(function (g) { return g !== dogru; })).slice(0, 3));
    return { q: 'Bir sınıfta okunan kitap sayıları — ' + tablo + '. En çok hangi gün kitap okunmuştur?', gk: 'm4g0|' + v.join(','), opts: s.opts, ans: s.ans, uzun: true, why: 'En büyük değer ' + enB + ', bu da ' + dogru + ' gününe aittir.' };
  }
  if (tip === 1) {
    const s = secenekKur(r, String(toplam), tekilAl([String(toplam + 5), String(toplam - 5), String(enB + enK)], 3));
    return { q: 'Bir sınıfta okunan kitap sayıları — ' + tablo + '. Toplam kaç kitap okunmuştur?', gk: 'm4g1|' + v.join(','), opts: s.opts, ans: s.ans, uzun: true, why: 'Bütün günlerin değerlerini toplarız: ' + v.join(' + ') + ' = ' + toplam + ' kitap.' };
  }
  const fark = enB - enK;
  const s = secenekKur(r, String(fark), tekilAl([String(fark + 2), String(Math.max(0, fark - 2)), String(enB)], 3));
  return { q: 'Bir sınıfta okunan kitap sayıları — ' + tablo + '. En çok ve en az okunan gün arasındaki fark kaçtır?', gk: 'm4g2|' + v.join(','), opts: s.opts, ans: s.ans, uzun: true, why: 'En büyük değer ' + enB + ', en küçük değer ' + enK + '. Aradaki fark: ' + enB + ' - ' + enK + ' = ' + fark + '.' };
});
soruDogruYanlis('m4GeoDy', 'MAT.4.5.2', 'Geometri ve ölçme',
  ['Karenin dört kenarı birbirine eşittir.', 'Dikdörtgenin karşılıklı kenarları eşittir.', 'Dik açı 90 derecedir.',
   'Çevre, kenar uzunluklarının toplamıdır.', '1 metre 100 santimetredir.', '1 saat 60 dakikadır.'],
  [['Dar açı 90 dereceden büyüktür.', 'Dar açı 90 dereceden küçüktür.'],
   ['Alan, kenar uzunluklarının toplamıdır.', 'Alan kenarların çarpımıyla, çevre toplamıyla bulunur.'],
   ['1 kilogram 100 gramdır.', '1 kilogram 1000 gramdır.'],
   ['Üçgenin dört kenarı vardır.', 'Üçgenin üç kenarı vardır.']]);

konu({ id: 'm4-5-1', sinif: 4, ders: 'mat', birim: 4, ad: 'Açılar', cikti: 'MAT.4.5.1',
  bolumler: ['Açı nedir?', 'Açı türleri', 'Açı ölçme'],
  turler: ['m4Aci', 'm4AciOlc', 'm4GeoDy'], bolumTur: [['m4Aci'], ['m4Aci', 'm4GeoDy'], ['m4AciOlc']],
  sahneler: [
    sResim(0, 'Açı nedir?', [
      ['Merhaba! Başlangıç noktası aynı olan iki ışının oluşturduğu şekle açı denir.', '📐', 'Açı', 'İki ışın'],
      ['Açılar derece (°) ile ölçülür.', '🔢', 'Derece', '° ile ölçülür'],
      ['Açıyı ölçmek için açıölçer (iletki) kullanırız.', '📏', 'İletki', 'Açıölçer'],
      ['Saatin kolları da bir açı oluşturur.', '🕐', 'Örnek', 'Saat kolları']
    ], ['Açı iki ışınla oluşur ve derece ile ölçülür.', 'Açı · derece']),
    sSira(1, 'Açı türleri', [
      ['Dar açı: 90°\u2019den küçüktür.', '📐', 'Dar açı', '< 90°'],
      ['Dik açı: tam 90°\u2019dir.', '📐', 'Dik açı', '= 90°'],
      ['Geniş açı: 90° ile 180° arasındadır.', '📐', 'Geniş açı', '> 90°'],
      ['Doğru açı: tam 180°\u2019dir.', '📏', 'Doğru açı', '= 180°']
    ], ['Açılar ölçülerine göre adlandırılır.', 'Dar · dik · geniş · doğru']),
    sKart(2, 'Açıölçer kullanımı', [
      ['Açıölçerin merkezini açının köşesine koy.', '1. adım'],
      ['Bir kenarı sıfır çizgisine yerleştir.', '2. adım'],
      ['Diğer kenarın gösterdiği sayıyı oku.', '3. adım'],
      ['Okuduğun sayı açının ölçüsüdür.', 'Sonuç']
    ], ['Açıölçerle açıyı doğru ölçeriz.', 'Ölçme'])
  ],
  dene: DeneSecim(function (r) {
    return [1, 2, 3, 4, 5].map(function () {
      const olc = r.int(10, 179);
      const dogru = olc < 90 ? 'Dar açı' : olc === 90 ? 'Dik açı' : 'Geniş açı';
      const sec = ['Dar açı', 'Dik açı', 'Geniş açı'];
      return { yonerge: 'Bu açı hangi türdendir?', soru: olc + '°', secenekler: sec, dogru: sec.indexOf(dogru),
        ipucu: '90° dik açıdır.', tebrik: olc + '° bir ' + trDir(dogru.toLocaleLowerCase('tr')) + '.' };
    });
  })
});

konu({ id: 'm4-5-2', sinif: 4, ders: 'mat', birim: 4, ad: 'Üçgen, kare ve dikdörtgen', cikti: 'MAT.4.5.2',
  bolumler: ['Çokgenler', 'Üçgen türleri', 'Dörtgenler'],
  turler: ['m4Sekil', 'm4Ucgen', 'm4GeoDy'], bolumTur: [['m4Sekil'], ['m4Ucgen'], ['m4Sekil', 'm4GeoDy']],
  sahneler: [
    sResim(0, 'Çokgenler', [
      ['Merhaba! Doğru parçalarının birleşmesiyle oluşan kapalı şekillere çokgen denir.', '🔷', 'Çokgen', 'Kapalı şekil'],
      ['Üçgenin 3, dörtgenin 4 kenarı vardır.', '🔺', 'Kenar sayısı', '3 ve 4'],
      ['Kenar sayısı kadar köşe ve açı vardır.', '📐', 'Köşe', 'Kenar = köşe'],
      ['Kare, dikdörtgen, paralelkenar ve yamuk birer dörtgendir.', '⬜', 'Dörtgenler', 'Dört kenar']
    ], ['Çokgenler kenar sayısına göre adlandırılır.', 'Çokgen']),
    sSira(1, 'Üçgen türleri', [
      ['Eşkenar üçgen: üç kenarı da eşittir.', '🔺', 'Eşkenar', 'Üçü eşit'],
      ['İkizkenar üçgen: iki kenarı eşittir.', '🔺', 'İkizkenar', 'İkisi eşit'],
      ['Çeşitkenar üçgen: üç kenarı da farklıdır.', '🔺', 'Çeşitkenar', 'Üçü farklı'],
      ['Dik üçgen: bir açısı 90°\u2019dir.', '📐', 'Dik üçgen', 'Bir dik açı']
    ], ['Üçgenler kenar ve açılarına göre ayrılır.', 'Üçgen türleri']),
    sKart(2, 'Kare ve dikdörtgen', [
      ['Karenin dört kenarı eşit, dört açısı diktir.', 'Kare'],
      ['Dikdörtgenin karşılıklı kenarları eşit, açıları diktir.', 'Dikdörtgen'],
      ['Her kare aynı zamanda bir dikdörtgendir.', 'İlişki'],
      ['Paralelkenarda karşılıklı kenarlar paraleldir.', 'Paralelkenar']
    ], ['Dörtgenleri özelliklerine göre tanırız.', 'Dörtgenler'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(DORTGEN).slice(0, 4).map(function (x) { return [x[0], x[1].slice(0, 32) + '...']; }); };
    return [
      { yonerge: 'Şekilleri tanımlarıyla eşleştir.', ciftler: tur(), tebrik: 'Harika! Şekilleri tanıyorsun.' },
      { yonerge: 'Bir tur daha eşleştirelim.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'm4-5-3', sinif: 4, ders: 'mat', birim: 4, ad: 'Çevre ve alan', cikti: 'MAT.4.5.3 · MAT.4.5.4',
  bolumler: ['Çevre', 'Alan', 'Karıştırmayalım'],
  turler: ['m4Cevre', 'm4Alan', 'm4GeoDy'], bolumTur: [['m4Cevre'], ['m4Alan'], ['m4Cevre', 'm4Alan']],
  sahneler: [
    sResim(0, 'Çevre', [
      ['Merhaba! Bir şeklin etrafını dolaşan uzunluğa çevre denir.', '🔲', 'Çevre', 'Etrafı'],
      ['Çevre, kenar uzunluklarının toplamıdır.', '➕', 'Toplam', 'Kenarları topla'],
      ['Karenin çevresi = 4 × kenar', '⬜', 'Kare', '4 × kenar'],
      ['Dikdörtgenin çevresi = 2 × (kısa + uzun)', '▭', 'Dikdörtgen', '2 × (a + b)']
    ], ['Çevre kenar uzunluklarının toplamıdır.', 'Çevre']),
    sSira(1, 'Alan', [
      ['Alan, şeklin kapladığı yüzeydir.', '🟦', 'Alan', 'Kapladığı yer'],
      ['Birim karelerle ölçeriz.', '🔳', 'Birim kare', 'Kaç kare?'],
      ['Dikdörtgenin alanı = kısa kenar × uzun kenar', '✖️', 'Çarpma', 'a × b'],
      ['Karenin alanı = kenar × kenar', '⬜', 'Kare', 'a × a']
    ], ['Alan çarpma ile bulunur.', 'Alan']),
    sKart(2, 'Karıştırmayalım', [
      ['Çevre: etrafını dolaşırız, kenarları toplarız.', 'Çevre ➕'],
      ['Alan: içini doldururuz, kenarları çarparız.', 'Alan ✖️'],
      ['5 cm kenarlı kare: çevre 20 cm, alan 25 birim kare.', 'Örnek'],
      ['Bir bahçenin çitini çevre, çimini alan belirler.', 'Günlük hayat']
    ], ['Çevre toplama, alan çarpma ile bulunur.', 'Fark'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const kare = r() < 0.5, a = r.int(3, 25), b = kare ? a : r.int(3, 25), cevre = r() < 0.5;
      return { yonerge: cevre ? 'Çevreyi hesapla.' : 'Alanı hesapla.',
        soru: (kare ? 'Bir kenarı ' + a + ' birim olan kare' : 'Kenarları ' + a + ' ve ' + b + ' birim olan dikdörtgen') + ' için ' + (cevre ? 'çevre' : 'alan') + ' kaçtır?',
        cevap: cevre ? 2 * (a + b) : a * b, birim: cevre ? 'birim' : 'birim kare',
        ipucu: cevre ? 'Kenarları topla.' : 'Kenarları çarp.',
        tebrik: cevre ? '2 × (' + a + ' + ' + b + ') = ' + (2 * (a + b)) : a + ' × ' + b + ' = ' + (a * b) };
    });
  })
});

konu({ id: 'm4-6-1', sinif: 4, ders: 'mat', birim: 5, ad: 'Ölçü birimlerini dönüştürelim', cikti: 'MAT.4.6.1',
  bolumler: ['Uzunluk', 'Kütle ve sıvı', 'Dönüşüm'],
  turler: ['m4Donusum', 'm4DonusumTers', 'm4GeoDy'], bolumTur: [['m4Donusum'], ['m4DonusumTers'], ['m4Donusum', 'm4GeoDy']],
  sahneler: [
    sResim(0, 'Uzunluk ölçüleri', [
      ['Merhaba! Uzunluk ölçerken mm, cm, m ve km kullanırız.', '📏', 'Uzunluk', 'mm · cm · m · km'],
      ['1 cm = 10 mm', '🔢', 'cm → mm', '× 10'],
      ['1 m = 100 cm', '🔢', 'm → cm', '× 100'],
      ['1 km = 1000 m', '🔢', 'km → m', '× 1000']
    ], ['Uzunluk birimleri 10\u2019un katlarıyla dönüşür.', 'Uzunluk']),
    sSira(1, 'Kütle ve sıvı', [
      ['1 kg = 1000 g', '⚖️', 'kg → g', '× 1000'],
      ['1 ton = 1000 kg', '🏋️', 'ton → kg', '× 1000'],
      ['1 L = 1000 mL', '🥛', 'L → mL', '× 1000'],
      ['Yarım litre 500 mL\u2019dir.', '🧃', 'Yarım L', '500 mL']
    ], ['Kütle ve sıvı birimleri de 1000 katıyla dönüşür.', 'Kütle · sıvı']),
    sKart(2, 'Dönüşüm kuralı', [
      ['Büyük birimden küçüğe geçerken ÇARPARIZ.', 'Büyük → küçük ✖️'],
      ['Küçük birimden büyüğe geçerken BÖLERİZ.', 'Küçük → büyük ➗'],
      ['Örnek: 3 m = 3 × 100 = 300 cm', 'Örnek 1'],
      ['Örnek: 5000 g = 5000 ÷ 1000 = 5 kg', 'Örnek 2']
    ], ['Yön büyükten küçüğe ise çarpılır.', 'Kural'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const x = r.pick(OLCU.filter(function (o) { return o[3] !== 'zaman'; })), n = r.int(2, 30);
      return { yonerge: 'Dönüşümü yap.', soru: n + ' ' + x[0] + ' kaç ' + trDir(olcuAd(x[1])) + '?', cevap: n * x[2], birim: x[1],
        ipucu: '1 ' + x[0] + ' = ' + sayiNokta(x[2]) + ' ' + x[1], tebrik: n + ' × ' + sayiNokta(x[2]) + ' = ' + sayiNokta(n * x[2]) + ' ' + x[1] };
    });
  })
});

konu({ id: 'm4-6-2', sinif: 4, ders: 'mat', birim: 5, ad: 'Zaman ölçüleri', cikti: 'MAT.4.6.2',
  bolumler: ['Zaman birimleri', 'Saat problemleri', 'Takvim'],
  turler: ['m4Zaman', 'm4Donusum', 'm4GeoDy'], bolumTur: [['m4Donusum'], ['m4Zaman'], ['m4Zaman', 'm4GeoDy']],
  sahneler: [
    sResim(0, 'Zaman birimleri', [
      ['Merhaba! Zamanı saniye, dakika, saat, gün, hafta, ay ve yıl ile ölçeriz.', '⏰', 'Zaman', 'Birimler'],
      ['1 dakika = 60 saniye, 1 saat = 60 dakika', '🕐', 'Saat', '60 dakika'],
      ['1 gün = 24 saat, 1 hafta = 7 gün', '📅', 'Gün', '24 saat'],
      ['1 yıl = 12 ay = 365 gün (artık yılda 366)', '🗓️', 'Yıl', '12 ay']
    ], ['Zaman birimlerini birbirine çevirebiliriz.', 'Zaman']),
    sSira(1, 'Saat problemleri', [
      ['Başlangıç saatini yaz.', '1️⃣', 'Başlangıç', 'Saat kaç?'],
      ['Geçen süreyi ekle.', '2️⃣', 'Süreyi ekle', '+ dakika'],
      ['60 dakikayı 1 saate çevir.', '3️⃣', '60 = 1 saat', 'Çevir'],
      ['Bitiş saatini yaz.', '4️⃣', 'Bitiş', 'Sonuç']
    ], ['Saat problemlerinde 60 dakikaya dikkat ederiz.', 'Saat hesabı']),
    sKart(2, 'Takvim', [
      ['Bir yılda 12 ay vardır.', '12 ay'],
      ['Ocak, mart, mayıs, temmuz, ağustos, ekim ve aralık 31 gündür.', '31 gün'],
      ['Nisan, haziran, eylül ve kasım 30 gündür.', '30 gün'],
      ['Şubat 28, artık yıllarda 29 gündür.', 'Şubat']
    ], ['Takvimi bilirsek plan yapabiliriz.', 'Takvim'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const x = r.pick(OLCU.filter(function (o) { return o[3] === 'zaman'; })), n = r.int(2, 12);
      return { yonerge: 'Dönüşümü yap.', soru: n + ' ' + x[0] + ' kaç ' + trDir(olcuAd(x[1])) + '?', cevap: n * x[2], birim: x[1],
        ipucu: '1 ' + x[0] + ' = ' + x[2] + ' ' + x[1], tebrik: n + ' × ' + x[2] + ' = ' + (n * x[2]) + ' ' + x[1] };
    });
  })
});

konu({ id: 'm4-6-3', sinif: 4, ders: 'mat', birim: 5, ad: 'Veri toplama ve sütun grafiği', cikti: 'MAT.4.6.3',
  bolumler: ['Veri toplama', 'Sütun grafiği', 'Yorumlama'],
  turler: ['m4Grafik', 'm4GeoDy'], bolumTur: [['m4Grafik'], ['m4Grafik'], ['m4Grafik', 'm4GeoDy']],
  sahneler: [
    sResim(0, 'Veri toplama', [
      ['Merhaba! Bir soruya cevap aramak için veri toplarız.', '❓', 'Araştırma sorusu', 'Soru sor'],
      ['Verileri çetele ve sıklık tablosuyla kaydederiz.', '📋', 'Tablo', 'Çetele'],
      ['Sonra bu verileri grafiğe dönüştürürüz.', '📊', 'Grafik', 'Görselleştir'],
      ['Grafikler verileri daha kolay anlamamızı sağlar.', '👀', 'Kolay anlama', 'Görerek anla']
    ], ['Veriler toplanır, kaydedilir ve grafikle gösterilir.', 'Veri']),
    sSira(1, 'Sütun grafiği', [
      ['Yatay eksene kategorileri yazarız.', '1️⃣', 'Yatay', 'Kategoriler'],
      ['Dikey eksene sayıları yazarız.', '2️⃣', 'Dikey', 'Sayılar'],
      ['Her kategori için sütun çizeriz.', '3️⃣', 'Sütun', 'Yüksekliği = sayı'],
      ['Grafiğe bir başlık yazarız.', '4️⃣', 'Başlık', 'Ne gösteriyor?']
    ], ['Sütun grafiğinde sütun yüksekliği sayıyı gösterir.', 'Sütun grafiği']),
    sKart(2, 'Yorumlayalım', [
      ['En uzun sütun en büyük değeri gösterir.', 'En çok'],
      ['En kısa sütun en küçük değeri gösterir.', 'En az'],
      ['Sütunları toplarsak toplam değeri buluruz.', 'Toplam'],
      ['Grafiğe bakarak karşılaştırma yapabiliriz.', 'Karşılaştırma']
    ], ['Grafikten bilgi çıkarmayı öğreniriz.', 'Yorumlama'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const gun = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe'], v = gun.map(function () { return r.int(3, 25); });
      const toplam = v.reduce(function (a, b) { return a + b; }, 0);
      return { yonerge: 'Grafiği yorumla.', soru: gun.map(function (g, i) { return g + ': ' + v[i]; }).join(' · ') + ' — Toplam kaçtır?',
        cevap: toplam, ipucu: 'Bütün değerleri topla.', tebrik: v.join(' + ') + ' = ' + toplam };
    });
  })
});
