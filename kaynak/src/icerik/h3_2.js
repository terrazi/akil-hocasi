/* ===== 3. sınıf Hayat Bilgisi · 2. Ünite: Evimizde Hayat ===== */

/* ---------- h3-2-1 Ailemiz ve ev içindeki rollerimiz ---------- */
const AILE_UYE = [
  ['anne', 'çocuklarını büyüten, ailesine bakan kadın', 'çocuklarını büyüten, ailesine bakan kadına'], ['baba', 'çocuklarını büyüten, ailesine bakan erkek', 'çocuklarını büyüten, ailesine bakan erkeğe'],
  ['kardeş', 'aynı anne babadan olan çocuklardan her biri', 'aynı anne babadan olan çocuklardan her birine'], ['abla', 'kendisinden küçük kardeşi olan kız', 'kendisinden küçük kardeşi olan kıza'], ['ağabey', 'kendisinden küçük kardeşi olan erkek', 'kendisinden küçük kardeşi olan erkeğe'],
  ['dede', 'annemizin ya da babamızın babası', 'annemizin ya da babamızın babasına'], ['nine', 'annemizin ya da babamızın annesi', 'annemizin ya da babamızın annesine'],
  ['teyze', 'annemizin kız kardeşi', 'annemizin kız kardeşine'], ['dayı', 'annemizin erkek kardeşi', 'annemizin erkek kardeşine'], ['hala', 'babamızın kız kardeşi', 'babamızın kız kardeşine'], ['amca', 'babamızın erkek kardeşi', 'babamızın erkek kardeşine'],
  ['kuzen', 'teyze, dayı, hala ya da amcamızın çocuğu', 'teyze, dayı, hala ya da amcamızın çocuğuna'], ['yeğen', 'kardeşimizin çocuğu', 'kardeşimizin çocuğuna']
];
const EV_GOREV = [
  ['sofrayı kurmak', 'yemekten önce tabak ve çatalları yerleştirmek'],
  ['odasını toplamak', 'oyuncakları ve kitapları yerine koymak'],
  ['çöpü çıkarmak', 'çöp torbasını çöp kutusuna götürmek'],
  ['çiçekleri sulamak', 'saksılardaki bitkilere düzenli su vermek'],
  ['yatağını düzeltmek', 'sabah kalkınca yorganı ve yastığı toplamak'],
  ['kirli giysileri sepete koymak', 'giysileri yere değil çamaşır sepetine bırakmak'],
  ['kardeşine yardım etmek', 'küçük kardeşe oyun ve ödevde destek olmak'],
  ['masayı silmek', 'yemekten sonra masanın üstünü temizlemek'],
  ['ayakkabıları düzenlemek', 'ayakkabıları ayakkabılığa dizmek'],
  ['evcil hayvanın mamasını vermek', 'besleme saatinde mama ve su koymak']
];
turEkle('haUye', 'HB.3.2.1', function (r) {
  const x = r.pick(AILE_UYE), s = secenekKur(r, x[0], r.shuffle(AILE_UYE.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Ailemizde ' + x[1] + ' kimdir?', gk: 'hau|' + x[0], opts: s.opts, ans: s.ans, why: x[2].charAt(0).toLocaleUpperCase('tr') + x[2].slice(1) + ' "' + x[0] + '" denir.' };
});
turEkle('haKim', 'HB.3.2.1', function (r) {
  const x = r.pick(AILE_UYE), s = secenekKur(r, x[1], r.shuffle(AILE_UYE.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: '"' + x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + '" kime denir?', gk: 'hak|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ', ' + x[1] + '.' };
});
turEkle('hevGorev', 'HB.3.2.3', function (r) {
  const x = r.pick(EV_GOREV), s = secenekKur(r, x[1], r.shuffle(EV_GOREV.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: 'Evde "' + x[0] + '" ne demektir?', gk: 'hev|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ': ' + x[1] + '.' };
});
turEkle('hevSorumluluk', 'HB.3.2.3', function (r) {
  const durum = [
    ['Yemek bitti, masanın üstü dağınık.', 'masayı silmek'],
    ['Oyuncaklar yerlere saçılmış.', 'odasını toplamak'],
    ['Sabah kalktın, yatak dağınık.', 'yatağını düzeltmek'],
    ['Saksıdaki çiçeğin toprağı kurumuş.', 'çiçekleri sulamak'],
    ['Çöp torbası dolmuş.', 'çöpü çıkarmak'],
    ['Yemek saati geldi, sofra boş.', 'sofrayı kurmak'],
    ['Kedinin mama kabı boş.', 'evcil hayvanın mamasını vermek'],
    ['Giysilerini çıkardın, yerde duruyor.', 'kirli giysileri sepete koymak']
  ];
  const x = r.pick(durum), s = secenekKur(r, x[1], r.shuffle(EV_GOREV.filter(function (y) { return y[0] !== x[1]; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: x[0] + ' Hangi sorumluluğu yerine getirmelisin?', gk: 'hevs|' + x[0], opts: s.opts, ans: s.ans, why: 'Bu durumda yapılacak iş: ' + x[1] + '.' };
});

konu({ id: 'h3-2-1', sinif: 3, ders: 'hay', birim: 1, ad: 'Ailemiz ve evdeki sorumluluklarımız', cikti: 'HB.3.2.1 · HB.3.2.3',
  bolumler: ['Ailemiz', 'Akrabalarımız', 'Evdeki sorumluluklarımız'],
  sahneler: [
    sResim(0, 'Ailemiz', [
      ['Merhaba! Aile, birlikte yaşayan ve birbirini seven insanlardan oluşur.', '👨‍👩‍👧‍👦', 'Aile', 'Birlikte yaşarız.'],
      ['Anne ve baba bizi büyütür, bize bakar.', '💕', 'Anne ve baba', 'Bize bakarlar.'],
      ['Kardeşlerimizle oynar, paylaşmayı öğreniriz.', '🧒', 'Kardeşler', 'Paylaşmayı öğretir.'],
      ['Dedemiz ve ninemiz bize deneyimlerini aktarır.', '👵', 'Dede ve nine', 'Deneyim aktarırlar.']
    ], ['Ailede herkesin yeri ve değeri vardır.', 'Aile sevgi ve paylaşmadır.']),
    sIki(1, 'Akrabalarımızı tanıyalım', 'Akraba', 'Kim?', [
      ['Ailemizin dışında akrabalarımız da vardır.', null, null, 'Akrabalarımızı tanıyalım.'],
      ['Teyze.', 0, 'teyze'],
      ['Annemizin kız kardeşi.', 1, 'annemizin kız kardeşi'],
      ['Dayı.', 0, 'dayı'],
      ['Annemizin erkek kardeşi.', 1, 'annemizin erkek kardeşi'],
      ['Hala.', 0, 'hala'],
      ['Babamızın kız kardeşi.', 1, 'babamızın kız kardeşi'],
      ['Amca.', 0, 'amca'],
      ['Babamızın erkek kardeşi.', 1, 'babamızın erkek kardeşi']
    ], ['Teyze ve dayı anne tarafından, hala ve amca baba tarafındandır.', 'Anne tarafı · baba tarafı']),
    sKart(2, 'Evdeki sorumluluklarım', [
      ['Kendim için', 'Yatağımı düzeltirim, odamı toplarım, kirli giysilerimi sepete koyarım.'],
      ['Ailem için', 'Sofrayı kurarım, masayı silerim, çöpü çıkarırım.'],
      ['Neden önemli?', 'Sorumluluklarımızı yerine getirince ev düzenli olur ve herkes rahat eder.']
    ], ['Küçük yaşta sorumluluk almak bizi güçlendirir.', 'Sorumluluk bizi büyütür.'])
  ],
  dene: DeneEsle(function (r) {
    const l = [], h = r.shuffle(AILE_UYE);
    for (let t = 0; t < 3; t++) l.push({ yonerge: t === 0 ? 'Her akrabayı tanımıyla eşleştir.' : 'Bunları da eşleştir.', ciftler: h.slice(t * 4, t * 4 + 4).map(function (x) { return [x[0], x[1]]; }), tebrik: 'Harika! Akrabalarını çok iyi tanıyorsun.' });
    return l;
  }),
  turler: ['haUye', 'haKim', 'hevGorev', 'hevSorumluluk'], bolumTur: [['haUye'], ['haKim', 'haUye'], ['hevGorev', 'hevSorumluluk']] });

/* ---------- h3-2-2 Evde tasarruf ve kaynakları doğru kullanma ---------- */
const TASARRUF = [
  ['Dişlerini fırçalarken musluğu kapatmak', 'su', 'Musluk açık kalırsa boşa litrelerce su akar.'],
  ['Odadan çıkarken lambayı söndürmek', 'elektrik', 'Boş odada yanan lamba elektriği boşa harcar.'],
  ['Buzdolabının kapağını uzun süre açık bırakmamak', 'elektrik', 'Kapak açık kalırsa dolap daha çok elektrik harcar.'],
  ['Kısa mesafeleri yürüyerek gitmek', 'yakıt', 'Araç yerine yürümek yakıt tasarrufu sağlar ve sağlıklıdır.'],
  ['Tabağımıza yiyebileceğimiz kadar koymak', 'yiyecek', 'Artan yemek çöpe gider; israf olur.'],
  ['Defterin arka yüzünü de kullanmak', 'kâğıt', 'Kâğıt ağaçtan yapılır; tutumlu kullanmak ormanı korur.'],
  ['Kapı ve pencereleri kapalı tutarak ısınmak', 'ısı', 'Açık pencere ısıyı kaçırır, daha çok yakıt harcanır.'],
  ['Eski oyuncakları ihtiyacı olana vermek', 'kaynak', 'Kullanılmayan eşyayı paylaşmak israfı önler.'],
  ['Pilleri ve kâğıtları ayrı kutulara atmak', 'geri dönüşüm', 'Ayrıştırılan atıklar yeniden kullanılabilir.'],
  ['Çamaşır makinesini dolu çalıştırmak', 'su ve elektrik', 'Yarım makine çalıştırmak su ve elektriği boşa harcar.']
];
const ISRAF = ['Musluğu açık bırakmak', 'Lambayı sürekli yanık bırakmak', 'Yiyeceği çöpe atmak', 'Kâğıdın tek yüzünü kullanıp atmak', 'Pencere açıkken sobayı yakmak', 'İhtiyaç olmayan şeyi satın almak'];
turEkle('htTasarruf', 'HB.3.2.5', function (r) {
  const x = r.pick(TASARRUF), s = secenekKur(r, x[2], r.shuffle(TASARRUF.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[2]; }));
  return { q: '"' + x[0] + '" neden önemlidir?', gk: 'ht|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('htKaynak', 'HB.3.2.5', function (r) {
  const x = r.pick(TASARRUF), kaynaklar = ['su', 'elektrik', 'yakıt', 'yiyecek', 'kâğıt', 'ısı'];
  const s = secenekKur(r, x[1], r.shuffle(kaynaklar.filter(function (k) { return k !== x[1]; })).slice(0, 3));
  return { q: '"' + x[0] + '" hangi kaynağı korumaya yarar?', gk: 'htk|' + x[0], opts: s.opts, ans: s.ans, why: 'Bu davranış ' + x[1] + ' tasarrufu sağlar. ' + x[2] };
});
turEkle('htIsraf', 'HB.3.2.5', function (r) {
  const israf = r() < 0.5;
  if (israf) { const x = r.pick(ISRAF), s = secenekKur(r, x, r.shuffle(TASARRUF).slice(0, 3).map(function (y) { return y[0]; })); return { q: 'Hangisi israftır?', gk: 'hti|' + x, opts: s.opts, ans: s.ans, why: '"' + x + '" kaynakları boşa harcar; israftır.' }; }
  const x = r.pick(TASARRUF), s = secenekKur(r, x[0], r.shuffle(ISRAF).slice(0, 3));
  return { q: 'Hangisi tasarruflu bir davranıştır?', gk: 'htt|' + x[0], opts: s.opts, ans: s.ans, why: '"' + x[0] + '" tasarruflu bir davranıştır. ' + x[2] };
});

konu({ id: 'h3-2-2', sinif: 3, ders: 'hay', birim: 1, ad: 'Evde tasarruf ve israftan kaçınma', cikti: 'HB.3.2.5',
  bolumler: ['Tasarruf nedir?', 'Evde neleri koruruz?', 'İsraftan kaçınmak'],
  sahneler: [
    sResim(0, 'Tasarruf nedir?', [
      ['Merhaba! Tasarruf, elimizdekileri dikkatli ve gerektiği kadar kullanmaktır.', '💡', 'Tasarruf', 'Gerektiği kadar kullanmak'],
      ['Dişlerimizi fırçalarken musluğu kapatırız.', '🚿', 'Suyu koru', 'Musluk açık kalmasın.'],
      ['Odadan çıkarken lambayı söndürürüz.', '🔌', 'Elektriği koru', 'Boş odada lamba yanmasın.'],
      ['Tabağımıza yiyebileceğimiz kadar koyarız.', '🍽️', 'Yiyeceği koru', 'Artan yemek israftır.']
    ], ['Tasarruf hem bütçemizi hem doğayı korur.', 'Tasarruf = dikkatli kullanım']),
    sIki(1, 'Hangi kaynağı koruyoruz?', 'Davranış', 'Korunan kaynak', [
      ['Her tasarruflu davranış bir kaynağı korur.', null, null, 'Her davranış bir kaynağı korur.'],
      ['Musluğu kapatmak.', 0, 'Musluğu kapatmak'],
      ['Su.', 1, 'su'],
      ['Lambayı söndürmek.', 0, 'Lambayı söndürmek'],
      ['Elektrik.', 1, 'elektrik'],
      ['Kâğıdın iki yüzünü de kullanmak.', 0, 'Kâğıdın iki yüzü'],
      ['Kâğıt, yani ağaçlar.', 1, 'kâğıt / ağaç'],
      ['Kısa yolu yürümek.', 0, 'Yürüyerek gitmek'],
      ['Yakıt.', 1, 'yakıt']
    ], ['Küçük davranışlar büyük kaynakları korur.', 'Küçük davranış, büyük koruma']),
    sKart(2, 'İsraf nedir?', [
      ['İsraf', 'Gereğinden fazla ve dikkatsizce harcamaktır.'],
      ['Örnekler', 'Musluğu açık bırakmak, yemeği çöpe atmak, lambayı yanık unutmak.'],
      ['Nasıl önleriz?', 'İhtiyacımız kadar kullanır, eşyaları özenli kullanır, atıkları ayrıştırırız.']
    ], ['İsraftan kaçınmak hem bize hem doğaya iyi gelir.', 'İsraf etme, koru.'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(TASARRUF).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[2] }); });
      r.shuffle(ISRAF).slice(0, 3).forEach(function (x) { l.push({ ad: x, grup: 1, neden: 'Bu davranış kaynakları boşa harcar; israftır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Davranışları tasarruf ve israf olarak ayır.', gruplar: ['Tasarruf', 'İsraf'], genis: true, ogeler: tur(), tebrik: 'Harika! Tasarrufu iyi biliyorsun.' },
      { yonerge: 'Bir tur daha. Bu davranış kaynağı koruyor mu, harcıyor mu?', gruplar: ['Tasarruf', 'İsraf'], genis: true, ogeler: tur(), tebrik: 'Doğru! Kaynakları korumak önemli.' },
      { yonerge: 'Son tur.', gruplar: ['Tasarruf', 'İsraf'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Tasarruflu bir çocuksun.' }
    ];
  }),
  turler: ['htTasarruf', 'htKaynak', 'htIsraf'], bolumTur: [['htTasarruf'], ['htKaynak'], ['htIsraf', 'htTasarruf']] });
