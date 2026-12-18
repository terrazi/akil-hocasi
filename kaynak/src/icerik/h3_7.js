/* ===== 3. sınıf Hayat Bilgisi · ek konular ===== */

const H3_ARKADAS = [
  ['paylaşmak', 'arkadaşlığı güçlendirir', 'Oyuncağını ve kalemini paylaşmak dostluk kurar.'],
  ['özür dilemek', 'yanlış yaptığımızda gerekir', 'Kırdığımızda özür dilemek olgunluktur.'],
  ['dinlemek', 'arkadaşımıza değer verdiğimizi gösterir', 'Sözünü kesmeden dinlemek saygıdır.'],
  ['yardım etmek', 'zorlandığında arkadaşını destekler', 'Düşene elini uzatmak güzel davranıştır.'],
  ['sırasını beklemek', 'oyunda ve sırada gereklidir', 'Herkesin hakkı eşittir.'],
  ['teşekkür etmek', 'iyiliğin karşılığıdır', 'Yardım görünce teşekkür ederiz.'],
  ['kabul etmek', 'farklılıklara saygıdır', 'Herkes aynı olmak zorunda değildir.'],
  ['dürüst olmak', 'güven kazandırır', 'Yalan söylemek güveni bozar.']
];
const H3_DUYGU = [
  ['sevinç', 'güzel bir şey olduğunda hissedilir', 'Sevincimizi paylaşmak onu büyütür.'],
  ['üzüntü', 'kötü bir şey olduğunda hissedilir', 'Üzüntümüzü anlatmak rahatlatır.'],
  ['öfke', 'haksızlığa uğrayınca hissedilir', 'Öfkeliyken derin nefes alıp sakinleşiriz.'],
  ['korku', 'tehlike sezince hissedilir', 'Korkumuzu büyüklerimize anlatırız.'],
  ['heyecan', 'beklenen bir şey yaklaşınca hissedilir', 'Heyecan güzel bir duygudur.'],
  ['utanma', 'hata yapınca hissedilir', 'Utanmak yanlışı anladığımızı gösterir.'],
  ['özlem', 'sevdiğimizden ayrı kalınca hissedilir', 'Özlediğimizi söylemek iyi gelir.'],
  ['kıskançlık', 'başkasının sahip olduğuna imrenince olur', 'Kıskançlığı dostlukla yenebiliriz.']
];
const H3_MESLEK = [
  ['öğretmen', 'okulda ders verir', 'Bilgiyi öğrencilere aktarır.'],
  ['doktor', 'hastaları iyileştirir', 'Hastanede ve sağlık ocağında çalışır.'],
  ['itfaiyeci', 'yangınları söndürür', 'Acil durumlarda can kurtarır.'],
  ['polis', 'güvenliği sağlar', 'Kuralların uygulanmasına yardım eder.'],
  ['çiftçi', 'toprağı eker ve ürün yetiştirir', 'Sofradaki besinler onun emeğiyle gelir.'],
  ['fırıncı', 'ekmek ve pasta yapar', 'Hamuru yoğurup fırında pişirir.'],
  ['terzi', 'kıyafet diker', 'Kumaşı ölçüp keser ve diker.'],
  ['postacı', 'mektup ve kargo dağıtır', 'Haberleri ve paketleri ulaştırır.'],
  ['veteriner', 'hayvanları tedavi eder', 'Hasta hayvanlara bakar.'],
  ['mimar', 'binaları tasarlar', 'Evlerin ve okulların planını çizer.'],
  ['eczacı', 'ilaçları hazırlar ve verir', 'Doktorun yazdığı ilacı eczanede verir.'],
  ['aşçı', 'yemek pişirir', 'Lokanta ve okullarda yemek hazırlar.']
];
const H3_ZAMAN = [
  ['sabah', 'güne başladığımız bölümdür', 'Kahvaltı yapıp okula gideriz.'],
  ['öğle', 'günün ortasıdır', 'Öğle yemeği yeriz.'],
  ['akşam', 'günün son bölümüdür', 'Aile birlikte vakit geçirir.'],
  ['gece', 'uyuduğumuz bölümdür', 'Dinlenmek için yeterince uyumalıyız.'],
  ['hafta içi', 'okula gittiğimiz günlerdir', 'Pazartesiden cumaya kadardır.'],
  ['hafta sonu', 'dinlendiğimiz günlerdir', 'Cumartesi ve pazardır.'],
  ['mevsim', 'yılın dörde bölünmüş bölümüdür', 'İlkbahar, yaz, sonbahar ve kış.'],
  ['yıl', 'on iki aydan oluşur', 'Bir yılda 365 gün vardır.']
];

turEkle('h3Arkadas', 'HB.3.1.4', function (r) {
  const x = r.pick(H3_ARKADAS), y = tekilAl(r.shuffle(H3_ARKADAS.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi davranış ' + x[1] + '?', gk: 'h3ar|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('h3Duygu', 'HB.3.1.2', function (r) {
  const x = r.pick(H3_DUYGU), y = tekilAl(r.shuffle(H3_DUYGU.filter(function (d) { return d[0] !== x[0]; })).map(function (d) { return d[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi duygu ' + x[1] + '?', gk: 'h3dg|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('h3Meslek', 'HB.3.5.3', function (r) {
  const x = r.pick(H3_MESLEK), ters = r() < 0.5;
  if (ters) {
    const y = tekilAl(r.shuffle(H3_MESLEK.filter(function (m) { return m[0] !== x[0]; })).map(function (m) { return m[0]; }), 3);
    const s = secenekKur(r, x[0], y);
    return { q: 'Hangi meslek sahibi ' + x[1] + '?', gk: 'h3ms|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
  }
  const y = tekilAl(r.shuffle(H3_MESLEK.filter(function (m) { return m[1] !== x[1]; })).map(function (m) { return m[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ne iş yapar?', gk: 'h3ms2|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('h3Zaman', 'HB.3.3.5', function (r) {
  const x = r.pick(H3_ZAMAN), y = tekilAl(r.shuffle(H3_ZAMAN.filter(function (z) { return z[0] !== x[0]; })).map(function (z) { return z[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 'h3zm|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
soruDogruYanlis('h3Dy3', 'HB.3.1.4', 'Arkadaşlık, duygular, meslekler ve zaman',
  ['Paylaşmak arkadaşlığı güçlendirir.', 'Yanlış yapınca özür dileriz.', 'Sırasını beklemek herkesin hakkıdır.',
   'Öfkeliyken derin nefes alıp sakinleşiriz.', 'Öğretmen okulda ders verir.', 'Veteriner hayvanları tedavi eder.',
   'Hafta sonu cumartesi ve pazardır.', 'Bir yılda on iki ay vardır.'],
  [['Arkadaşımızın sözünü kesmek saygılı bir davranıştır.', 'Sözünü kesmeden dinlemek saygıdır.'],
   ['Kıskançlık dostluğu güçlendirir.', 'Kıskançlık dostluğu zedeler; paylaşmak güçlendirir.'],
   ['İtfaiyeci hastaları iyileştirir.', 'Hastaları doktor iyileştirir; itfaiyeci yangınları söndürür.'],
   ['Bir yılda dört mevsim ve on ay vardır.', 'Bir yılda dört mevsim ve on iki ay vardır.'],
   ['Duygularımızı kimseye anlatmamalıyız.', 'Duygularımızı güvendiğimiz kişilere anlatmak bize iyi gelir.']]);

konu({ id: 'h3-1-3', sinif: 3, ders: 'hay', birim: 0, ad: 'Arkadaşlık ve iyi davranışlar', cikti: 'HB.3.1.4',
  bolumler: ['İyi arkadaş', 'Anlaşmazlık olunca', 'Birlikte yaşamak'],
  turler: ['h3Arkadas', 'h3Dy3'], bolumTur: [['h3Arkadas'], ['h3Arkadas'], ['h3Arkadas', 'h3Dy3']],
  sahneler: [
    sResim(0, 'İyi arkadaş', [
      ['Merhaba! İyi bir arkadaş paylaşmayı bilir.', '🤝', 'Paylaşmak', 'Dostluk'],
      ['Arkadaşını sözünü kesmeden dinler.', '👂', 'Dinlemek', 'Saygı'],
      ['Zorlandığında yardım eder.', '🙌', 'Yardım', 'Destek'],
      ['Dürüst davranır, güven verir.', '✅', 'Dürüstlük', 'Güven']
    ], ['İyi arkadaş paylaşır, dinler, yardım eder ve dürüst olur.', 'İyi arkadaş']),
    sSira(1, 'Anlaşmazlık olunca', [
      ['Önce sakinleşiriz.', '1️⃣', 'Sakinleş', 'Derin nefes'],
      ['Karşımızdakini dinleriz.', '2️⃣', 'Dinle', 'Anlamaya çalış'],
      ['Kendi düşüncemizi kırmadan söyleriz.', '3️⃣', 'Anlat', 'Kırmadan'],
      ['Gerekirse özür diler, uzlaşırız.', '4️⃣', 'Uzlaş', 'Özür']
    ], ['Anlaşmazlıklar sakin konuşmayla çözülür.', 'Anlaşmazlık']),
    sIki(2, 'Doğru mu, yanlış mı?', 'Doğru davranış', 'Yanlış davranış', [
      ['Davranışları ayıralım.', null, null, 'Doğru / yanlış'],
      ['Sırasını beklemek.', 0, 'Sıra'],
      ['Arkadaşına lakap takmak.', 1, 'Lakap'],
      ['Oyuncağını paylaşmak.', 0, 'Paylaşma'],
      ['Alay etmek.', 1, 'Alay'],
      ['Özür dilemek.', 0, 'Özür'],
      ['Sözünü kesmek.', 1, 'Sözünü kesme']
    ], ['Doğru davranışlar arkadaşlığı güçlendirir.', 'Birlikte yaşamak'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(H3_ARKADAS).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      r.shuffle([['lakap takmak', 'arkadaşı incitir'], ['alay etmek', 'kırıcıdır'], ['sözünü kesmek', 'saygısızlıktır'], ['dışlamak', 'üzücüdür']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Davranışları ayır.', gruplar: ['Arkadaşlığı güçlendirir', 'Arkadaşlığı zedeler'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Arkadaşlığı güçlendirir', 'Arkadaşlığı zedeler'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Arkadaşlığı güçlendirir', 'Arkadaşlığı zedeler'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'h3-1-4', sinif: 3, ders: 'hay', birim: 0, ad: 'Duygularımızı tanıyalım', cikti: 'HB.3.1.2',
  bolumler: ['Duygular', 'Duyguyu anlatmak', 'Sakinleşme yolları'],
  turler: ['h3Duygu', 'h3Dy3'], bolumTur: [['h3Duygu'], ['h3Duygu'], ['h3Duygu', 'h3Dy3']],
  sahneler: [
    sResim(0, 'Duygular', [
      ['Sevinç güzel bir şey olduğunda gelir.', '😊', 'Sevinç', 'Mutluluk'],
      ['Üzüntü kötü bir şey olduğunda gelir.', '😢', 'Üzüntü', 'Keder'],
      ['Öfke haksızlığa uğrayınca gelir.', '😠', 'Öfke', 'Kızgınlık'],
      ['Korku tehlike sezince gelir.', '😨', 'Korku', 'Tehlike']
    ], ['Her duygu doğaldır; önemli olan nasıl davrandığımızdır.', 'Duygular']),
    sResim(1, 'Duyguyu anlatmak', [
      ['Duygumuzu sözle anlatabiliriz.', '💬', 'Anlatmak', 'Söz'],
      ['"Üzgünüm çünkü…" diye başlayabiliriz.', '🗣️', 'Cümle', 'Çünkü'],
      ['Güvendiğimiz kişilere anlatırız.', '👨‍👩‍👧', 'Aile', 'Öğretmen'],
      ['Anlatmak bizi rahatlatır.', '🌤️', 'Rahatlama', 'İyi gelir']
    ], ['Duygularımızı anlatmak bizi rahatlatır.', 'Duyguyu anlatmak']),
    sSira(2, 'Sakinleşme yolları', [
      ['Önce durur, derin nefes alırız.', '1️⃣', 'Nefes', 'Derin'],
      ['Ondan geriye doğru sayarız.', '2️⃣', 'Sayma', '10 → 1'],
      ['Su içip biraz yürürüz.', '3️⃣', 'Su · yürüyüş', 'Rahatlama'],
      ['Sonra sakin sakin konuşuruz.', '4️⃣', 'Konuşma', 'Sakin']
    ], ['Öfkeliyken önce sakinleşmek gerekir.', 'Sakinleşme'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['sevinç', 'olumlu'], ['heyecan', 'olumlu'], ['gurur', 'olumlu'], ['umut', 'olumlu']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' bizi iyi hissettiren bir duygudur.' }); });
      r.shuffle([['üzüntü', 'zor'], ['öfke', 'zor'], ['korku', 'zor'], ['kıskançlık', 'zor']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' zorlayıcı bir duygudur; anlatmak iyi gelir.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Duyguları ayır.', gruplar: ['İyi hissettiren', 'Zorlayan'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['İyi hissettiren', 'Zorlayan'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['İyi hissettiren', 'Zorlayan'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'h3-5-3', sinif: 3, ders: 'hay', birim: 4, ad: 'Meslekleri tanıyalım', cikti: 'HB.3.5.3',
  bolumler: ['Meslekler ne yapar?', 'Nerede çalışırlar?', 'Her meslek değerlidir'],
  turler: ['h3Meslek', 'h3Dy3'], bolumTur: [['h3Meslek'], ['h3Meslek'], ['h3Meslek', 'h3Dy3']],
  sahneler: [
    sResim(0, 'Meslekler ne yapar?', [
      ['Öğretmen okulda ders verir.', '👩‍🏫', 'Öğretmen', 'Ders'],
      ['Doktor hastaları iyileştirir.', '👨‍⚕️', 'Doktor', 'Tedavi'],
      ['İtfaiyeci yangınları söndürür.', '🧑‍🚒', 'İtfaiyeci', 'Yangın'],
      ['Çiftçi ürün yetiştirir.', '👨‍🌾', 'Çiftçi', 'Tarla']
    ], ['Her meslek topluma farklı bir hizmet sunar.', 'Meslekler']),
    sResim(1, 'Nerede çalışırlar?', [
      ['Öğretmen okulda çalışır.', '🏫', 'Okul', 'Öğretmen'],
      ['Doktor hastanede çalışır.', '🏥', 'Hastane', 'Doktor'],
      ['Fırıncı fırında çalışır.', '🥖', 'Fırın', 'Fırıncı'],
      ['Eczacı eczanede çalışır.', '💊', 'Eczane', 'Eczacı']
    ], ['Her mesleğin kendine uygun bir çalışma yeri vardır.', 'Çalışma yerleri']),
    sIki(2, 'Hangi mekân?', 'Okul · hastane', 'Dükkân · tarla', [
      ['Meslekleri çalıştıkları yere göre ayıralım.', null, null, 'Mekân'],
      ['Öğretmen.', 0, 'Öğretmen'],
      ['Fırıncı.', 1, 'Fırıncı'],
      ['Doktor.', 0, 'Doktor'],
      ['Çiftçi.', 1, 'Çiftçi'],
      ['Hemşire.', 0, 'Hemşire'],
      ['Terzi.', 1, 'Terzi']
    ], ['Meslekler çalıştıkları yere göre de tanınır.', 'Meslek ve mekân'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['öğretmen', 'okul'], ['doktor', 'hastane'], ['hemşire', 'hastane'], ['eczacı', 'eczane']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + 'de çalışır.' }); });
      r.shuffle([['çiftçi', 'tarla'], ['fırıncı', 'fırın'], ['terzi', 'atölye'], ['aşçı', 'mutfak']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + 'da çalışır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Meslekleri çalışma yerine göre ayır.', gruplar: ['Okul · sağlık', 'Üretim · dükkân'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Okul · sağlık', 'Üretim · dükkân'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Okul · sağlık', 'Üretim · dükkân'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'h3-3-3', sinif: 3, ders: 'hay', birim: 2, ad: 'Günümüzü ve zamanımızı planlayalım', cikti: 'HB.3.3.5',
  bolumler: ['Günün bölümleri', 'Haftamız', 'Planlı olmak'],
  turler: ['h3Zaman', 'h3Dy3'], bolumTur: [['h3Zaman'], ['h3Zaman'], ['h3Zaman', 'h3Dy3']],
  sahneler: [
    sResim(0, 'Günün bölümleri', [
      ['Sabah kalkar, kahvaltı yaparız.', '🌅', 'Sabah', 'Kahvaltı'],
      ['Öğlen yemek yer, dinleniriz.', '☀️', 'Öğle', 'Yemek'],
      ['Akşam ailemizle vakit geçiririz.', '🌇', 'Akşam', 'Aile'],
      ['Gece uyur, dinleniriz.', '🌙', 'Gece', 'Uyku']
    ], ['Gün sabah, öğle, akşam ve gece olarak bölünür.', 'Günün bölümleri']),
    sResim(1, 'Haftamız', [
      ['Hafta yedi gündür.', '📅', 'Hafta', '7 gün'],
      ['Pazartesiden cumaya okula gideriz.', '🏫', 'Hafta içi', 'Okul'],
      ['Cumartesi ve pazar hafta sonudur.', '🎈', 'Hafta sonu', 'Dinlenme'],
      ['Dört hafta yaklaşık bir aydır.', '🗓️', 'Ay', '4 hafta']
    ], ['Hafta yedi gün, yıl on iki aydır.', 'Haftamız']),
    sSira(2, 'Planlı olmak', [
      ['Yapacaklarımızı yazarız.', '1️⃣', 'Liste', 'Yaz'],
      ['Önemli olandan başlarız.', '2️⃣', 'Öncelik', 'Önce önemli'],
      ['Her işe zaman ayırırız.', '3️⃣', 'Zaman', 'Ayır'],
      ['Bitirince işaretleriz.', '4️⃣', 'İşaret', 'Tamam']
    ], ['Planlı olmak zamanı iyi kullanmamızı sağlar.', 'Planlı olmak'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(['pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma']).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x, grup: 0, neden: x.charAt(0).toLocaleUpperCase('tr') + x.slice(1) + ' hafta içi bir gündür.' }); });
      r.shuffle(['cumartesi', 'pazar']).forEach(function (x) { l.push({ ad: x, grup: 1, neden: x.charAt(0).toLocaleUpperCase('tr') + x.slice(1) + ' hafta sonudur.' }); });
      l.push({ ad: 'tatil günü', grup: 1, neden: 'Tatil günleri de okula gidilmez.' });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Günleri ayır.', gruplar: ['Hafta içi', 'Hafta sonu'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Hafta içi', 'Hafta sonu'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Hafta içi', 'Hafta sonu'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
