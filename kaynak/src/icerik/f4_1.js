/* ===== 4. sınıf Fen Bilimleri · 1-3. Üniteler ===== */
BIRIM['4|fen'] = ['1. Ünite: Yer Kabuğu ve Dünya\u2019mızın Hareketleri', '2. Ünite: Besinlerimiz', '3. Ünite: Kuvvetin Etkileri',
  '4. Ünite: Maddenin Özellikleri', '5. Ünite: Aydınlatma ve Ses Teknolojileri', '6. Ünite: İnsan ve Çevre', '7. Ünite: Basit Elektrik Devreleri',
  '8. Ek Ünite: Bilime Yolculuk'];

const KAYAC = [
  ['granit', 'sert ve taneli bir kayaçtır', 'Yapılarda ve mutfak tezgâhlarında kullanılır.'],
  ['mermer', 'parlatılabilen açık renkli kayaçtır', 'Heykel ve zemin kaplamasında kullanılır.'],
  ['bazalt', 'koyu renkli, yanardağ kökenli kayaçtır', 'Kaldırım taşı yapımında kullanılır.'],
  ['kireç taşı', 'kolay işlenen açık renkli kayaçtır', 'Çimento ve kireç üretiminde kullanılır.'],
  ['kum taşı', 'kum tanelerinin birleşmesiyle oluşur', 'Yapı taşı olarak kullanılır.'],
  ['tuz kayası', 'suyun buharlaşmasıyla oluşan kayaçtır', 'Kaya tuzu buradan elde edilir.'],
  ['obsidiyen', 'cam görünümlü, keskin kenarlı bir kayaçtır', 'Eski çağlarda kesici alet yapımında kullanılmıştır.'],
  ['kil', 'ıslanınca şekil alabilen ince taneli yapıdır', 'Çanak çömlek ve tuğla yapımında kullanılır.']
];
const TOPRAK = [['humus', 'bitki ve hayvan artıklarının çürümesiyle oluşur', 'Toprağı verimli kılar.'],
  ['kum', 'iri taneli, suyu çabuk geçirir', 'Suyu tutmaz.'],
  ['kil', 'ince taneli, suyu zor geçirir', 'Yağmurda çamurlaşır.'],
  ['killi tınlı toprak', 'kum ve kilin dengeli karışımı olup tarıma çok uygundur', 'Su ve havayı dengede tutar.']];
const DUNYA_HAREKET = [
  ['kendi ekseni etrafında dönme', '24 saat', 'gece ve gündüz oluşur'],
  ['Güneş etrafında dolanma', '365 gün 6 saat', 'mevsimler oluşur']
];
const BESIN_ICERIK = [
  ['karbonhidrat', 'enerji verir', 'ekmek, pirinç, makarna, patates'],
  ['protein', 'büyümeyi ve onarımı sağlar', 'et, süt, yumurta, baklagiller'],
  ['yağ', 'enerji depolar ve vücudu korur', 'zeytinyağı, tereyağı, fındık'],
  ['vitamin', 'vücudun düzenli çalışmasını sağlar', 'sebze ve meyveler'],
  ['mineral', 'kemik ve dişleri güçlendirir', 'süt, peynir, yeşil yapraklı sebzeler'],
  ['su', 'bütün yaşamsal olaylar için gereklidir', 'içme suyu, çorba, meyveler']
];
const SAGLIKSIZ = ['hazır meyve suyu', 'cips', 'gazlı içecek', 'şekerleme', 'kızartma', 'hazır çorba', 'çikolatalı gofret', 'enerji içeceği'];
const SAGLIKLI = ['taze meyve', 'yoğurt', 'ceviz', 'haşlanmış yumurta', 'tam buğday ekmeği', 'sebze çorbası', 'süt', 'kuru üzüm'];
const KUVVET4 = [
  ['Mıknatısın demir çiviyi çekmesi', 'mıknatıs kuvveti', 'Mıknatıslar demir, nikel ve kobalta etki eder.'],
  ['Elmanın yere düşmesi', 'yer çekimi', 'Dünya bütün cisimleri kendine doğru çeker.'],
  ['Kayağın karda kayması', 'sürtünme kuvveti', 'Pürüzsüz yüzeyde sürtünme azdır.'],
  ['Halı üzerinde topun yavaşlaması', 'sürtünme kuvveti', 'Pürüzlü yüzeyde sürtünme fazladır.'],
  ['Paraşütün yavaş inmesi', 'hava direnci', 'Hava, hareket eden cisme karşı koyar.'],
  ['Suda yüzen tahtanın yukarı itilmesi', 'kaldırma kuvveti', 'Sıvılar içindeki cisimleri yukarı iter.'],
  ['Yayın gerilip bırakılması', 'esneklik kuvveti', 'Esnek cisimler eski hâline dönmek ister.'],
  ['Mıknatısın aynı kutuplarının birbirini itmesi', 'mıknatıs kuvveti', 'Aynı kutuplar iter, zıt kutuplar çeker.']
];
const MIKNATIS = [['demir', 'çekilir'], ['çelik', 'çekilir'], ['nikel', 'çekilir'], ['kobalt', 'çekilir'],
  ['bakır', 'çekilmez'], ['altın', 'çekilmez'], ['gümüş', 'çekilmez'], ['alüminyum', 'çekilmez'],
  ['tahta', 'çekilmez'], ['cam', 'çekilmez'], ['plastik', 'çekilmez'], ['kâğıt', 'çekilmez']];

turEkle('f4Kayac', 'FEN.4.1.1', function (r) {
  const x = r.pick(KAYAC), y = tekilAl(r.shuffle(KAYAC.filter(function (k) { return k[0] !== x[0]; })).map(function (k) { return k[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 'f4k|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '. ' + x[2] };
});
turEkle('f4KayacKul', 'FEN.4.1.1', function (r) {
  const x = r.pick(KAYAC), y = tekilAl(r.shuffle(KAYAC.filter(function (k) { return k[2] !== x[2]; })).map(function (k) { return k[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' nerede kullanılır?', gk: 'f4kk|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ': ' + x[2] + ' Bu kayaç ' + x[1] + '.', uzun: true };
});
turEkle('f4Toprak', 'FEN.4.1.2', function (r) {
  const x = r.pick(TOPRAK), y = tekilAl(r.shuffle(TOPRAK.filter(function (t) { return t[0] !== x[0]; })).map(function (t) { return t[0]; }), 3);
  const s = secenekKur(r, x[0], y.concat(['granit', 'bazalt']).slice(0, 3));
  return { q: 'Hangisi ' + x[1] + '?', gk: 'f4t|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '. ' + x[2] };
});
turEkle('f4Hareket', 'FEN.4.1.3', function (r) {
  const x = r.pick(DUNYA_HAREKET), sorTur = r.int(0, 1);
  if (sorTur === 0) {
    const s = secenekKur(r, x[2], [DUNYA_HAREKET.filter(function (h) { return h !== x; })[0][2], 'ay tutulması oluşur', 'rüzgâr oluşur']);
    return { q: 'Dünya\u2019nın ' + x[0] + ' hareketi sonucunda ne oluşur?', gk: 'f4h0|' + x[0], opts: s.opts, ans: s.ans,
      why: 'Dünya\u2019nın ' + x[0] + ' hareketi ' + x[1] + ' sürer ve sonucunda ' + x[2] + '.' };
  }
  const s = secenekKur(r, x[1], [DUNYA_HAREKET.filter(function (h) { return h !== x; })[0][1], '12 saat', '30 gün']);
  return { q: 'Dünya\u2019nın ' + x[0] + ' hareketi ne kadar sürer?', gk: 'f4h1|' + x[0], opts: s.opts, ans: s.ans,
    why: 'Bu hareket ' + x[1] + ' sürer; sonucunda ' + x[2] + '.' };
});
turEkle('f4Besin', 'FEN.4.2.1', function (r) {
  const x = r.pick(BESIN_ICERIK), y = tekilAl(r.shuffle(BESIN_ICERIK.filter(function (b) { return b[0] !== x[0]; })).map(function (b) { return b[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Vücudumuzda ' + x[1] + ' besin içeriği hangisidir?', gk: 'f4b|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '. Kaynakları: ' + x[2] + '.' };
});
turEkle('f4BesinKaynak', 'FEN.4.2.1', function (r) {
  const x = r.pick(BESIN_ICERIK), kaynak = r.pick(x[2].split(', '));
  const otekiler = [];
  BESIN_ICERIK.forEach(function (b) { if (b[0] !== x[0]) b[2].split(', ').forEach(function (k) { otekiler.push(k); }); });
  const s = secenekKur(r, kaynak, tekilAl(r.shuffle(otekiler), 3));
  return { q: 'Hangisi ' + x[0] + ' bakımından zengindir?', gk: 'f4bk|' + x[0] + '|' + kaynak, opts: s.opts, ans: s.ans,
    why: kaynak.charAt(0).toLocaleUpperCase('tr') + kaynak.slice(1) + ' ' + x[0] + ' kaynağıdır; ' + x[1] + '.' };
});
turEkle('f4Saglikli', 'FEN.4.2.2', function (r) {
  const saglikli = r() < 0.5;
  const dogru = r.pick(saglikli ? SAGLIKLI : SAGLIKSIZ);
  const s = secenekKur(r, dogru, r.shuffle(saglikli ? SAGLIKSIZ : SAGLIKLI).slice(0, 3));
  return { q: 'Hangisi ' + (saglikli ? 'sağlıklı' : 'sağlıksız') + ' bir besin seçimidir?', gk: 'f4s|' + dogru + '|' + s.opts[0], opts: s.opts, ans: s.ans,
    why: saglikli ? dogru.charAt(0).toLocaleUpperCase('tr') + dogru.slice(1) + ' doğal ve besleyicidir.' : dogru.charAt(0).toLocaleUpperCase('tr') + dogru.slice(1) + ' çok şeker, tuz ya da yağ içerir; sık tüketilmemelidir.' };
});
turEkle('f4Kuvvet', 'FEN.4.3.1', function (r) {
  const x = r.pick(KUVVET4), y = tekilAl(r.shuffle(KUVVET4.filter(function (k) { return k[1] !== x[1]; })).map(function (k) { return k[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" olayında hangi kuvvet etkilidir?', gk: 'f4kv|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + '. ' + x[2], uzun: true };
});
turEkle('f4Miknatis', 'FEN.4.3.2', function (r) {
  const cekilir = r() < 0.5;
  const x = r.pick(MIKNATIS.filter(function (m) { return m[1] === (cekilir ? 'çekilir' : 'çekilmez'); }));
  const y = tekilAl(r.shuffle(MIKNATIS.filter(function (m) { return m[1] !== x[1]; })).map(function (m) { return m[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi mıknatıs tarafından ' + (cekilir ? 'ÇEKİLİR' : 'ÇEKİLMEZ') + '?', gk: 'f4m|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' mıknatıs tarafından ' + x[1] + '. Mıknatıslar yalnız demir, çelik, nikel ve kobalta etki eder.' };
});
soruDogruYanlis('f4Dy1', 'FEN.4.1.1', 'Yer kabuğu, besinler ve kuvvet',
  ['Yer kabuğu kayaçlardan oluşur.', 'Dünya kendi ekseni etrafında 24 saatte bir tur atar.', 'Dünya\u2019nın Güneş etrafındaki dolanımı mevsimleri oluşturur.',
   'Protein büyümemiz için gereklidir.', 'Mıknatıslar demiri çeker.', 'Yer çekimi cisimleri Dünya\u2019nın merkezine doğru çeker.',
   'Sürtünme kuvveti hareketi zorlaştırır.'],
  [['Dünya kendi ekseni etrafındaki dönüşünü bir yılda tamamlar.', 'Kendi ekseni etrafındaki dönüş 24 saat sürer.'],
   ['Mıknatıslar bütün metalleri çeker.', 'Mıknatıslar yalnız demir, çelik, nikel ve kobaltı çeker.'],
   ['Vitaminler bize enerji verir.', 'Enerjiyi karbonhidrat ve yağlar verir; vitaminler düzenleyicidir.'],
   ['Sürtünme kuvveti her zaman zararlıdır.', 'Sürtünme yürümemizi ve frenlerin çalışmasını da sağlar.']]);

konu({ id: 'f4-1-1', sinif: 4, ders: 'fen', birim: 0, ad: 'Yer kabuğu, kayaçlar ve toprak', cikti: 'FEN.4.1.1 · FEN.4.1.2',
  bolumler: ['Yer kabuğu', 'Kayaçlar', 'Toprak'],
  turler: ['f4Kayac', 'f4KayacKul', 'f4Toprak', 'f4Dy1'], bolumTur: [['f4Dy1'], ['f4Kayac', 'f4KayacKul'], ['f4Toprak']],
  sahneler: [
    sResim(0, 'Yer kabuğu', [
      ['Merhaba! Dünya\u2019mızın en dış katmanına yer kabuğu denir.', '🌍', 'Yer kabuğu', 'En dış katman'],
      ['Yer kabuğu kayaçlardan oluşur.', '🪨', 'Kayaç', 'Taş yapı'],
      ['Kayaçların ufalanmasıyla toprak oluşur.', '🌱', 'Toprak', 'Kayaçtan oluşur'],
      ['Toprak, bitkilerin yetiştiği canlı bir örtüdür.', '🌾', 'Canlı örtü', 'Bitkiler burada']
    ], ['Yer kabuğu kayaç ve topraktan oluşur.', 'Yer kabuğu']),
    sSira(1, 'Kayaçları tanıyalım', [
      ['Granit sert ve tanelidir.', '🪨', 'Granit', 'Sert'],
      ['Mermer parlatılabilir.', '⬜', 'Mermer', 'Parlak'],
      ['Bazalt yanardağ kökenlidir.', '🌋', 'Bazalt', 'Koyu renk'],
      ['Kireç taşı kolay işlenir.', '🧱', 'Kireç taşı', 'Çimento']
    ], ['Her kayacın kendine özgü özellikleri vardır.', 'Kayaçlar']),
    sKart(2, 'Toprak çeşitleri', [
      ['Humuslu toprak en verimlisidir.', 'Humus 🌱'],
      ['Kumlu toprak suyu çabuk geçirir.', 'Kum 🏖️'],
      ['Killi toprak suyu zor geçirir.', 'Kil 🧱'],
      ['Toprağı korumak gelecek için çok önemlidir.', 'Koruma 🛡️']
    ], ['Toprak çeşitleri farklı özellikler taşır.', 'Toprak'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(KAYAC).slice(0, 4).map(function (x) { return [x[0], x[1].slice(0, 30)]; }); };
    return [
      { yonerge: 'Kayaçları özellikleriyle eşleştir.', ciftler: tur(), tebrik: 'Harika! Kayaçları tanıyorsun.' },
      { yonerge: 'Bir tur daha eşleştirelim.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-1-2', sinif: 4, ders: 'fen', birim: 0, ad: 'Dünya\u2019mızın hareketleri', cikti: 'FEN.4.1.3',
  bolumler: ['Kendi ekseni etrafında', 'Güneş etrafında', 'Sonuçları'],
  turler: ['f4Hareket', 'f4Dy1'], bolumTur: [['f4Hareket'], ['f4Hareket'], ['f4Hareket', 'f4Dy1']],
  sahneler: [
    sResim(0, 'İki hareket', [
      ['Merhaba! Dünya aynı anda iki hareket yapar.', '🌍', 'İki hareket', 'Dönme ve dolanma'],
      ['Kendi ekseni etrafında 24 saatte bir tur döner.', '🔄', 'Dönme', '24 saat'],
      ['Güneş etrafında bir yılda bir tur dolanır.', '☀️', 'Dolanma', '365 gün 6 saat'],
      ['Bu hareketler gece-gündüz ve mevsimleri oluşturur.', '🌗', 'Sonuç', 'Gece · mevsim']
    ], ['Dünya hem döner hem dolanır.', 'Dönme · dolanma']),
    sIki(1, 'Hangi hareket?', 'Kendi ekseni', 'Güneş etrafında', [
      ['Her sonucun bağlı olduğu hareket farklıdır.', null, null, 'Dönme / dolanma'],
      ['Gece ve gündüzün oluşması.', 0, 'Gece-gündüz'],
      ['Mevsimlerin oluşması.', 1, 'Mevsimler'],
      ['24 saatte tamamlanır.', 0, '24 saat'],
      ['365 gün 6 saatte tamamlanır.', 1, '1 yıl'],
      ['Güneş\u2019in doğup batıyor gibi görünmesi.', 0, 'Doğuş-batış'],
      ['Yılın dört mevsime ayrılması.', 1, 'Dört mevsim']
    ], ['Her hareketin ayrı sonuçları vardır.', 'Sonuçlar']),
    sKart(2, 'Önemli bilgiler', [
      ['Dünya batıdan doğuya doğru döner.', 'Yön'],
      ['Bu yüzden Güneş doğudan doğar, batıdan batar.', 'Güneş'],
      ['Dünya\u2019nın ekseni eğiktir; bu yüzden mevsimler oluşur.', 'Eksen eğikliği'],
      ['Dört yılda bir şubat 29 çeker: artık yıl.', 'Artık yıl']
    ], ['Dünya\u2019nın hareketleri hayatımızı düzenler.', 'Hareketler'])
  ],
  dene: DeneSinifla(function (r) {
    const ogeler = [['Gece ve gündüz', 0], ['Mevsimler', 1], ['24 saatlik süre', 0], ['Bir yıllık süre', 1],
      ['Güneş\u2019in doğup batması', 0], ['Yaz ve kış', 1]];
    const tur = function () { return r.shuffle(ogeler).slice(0, 6).map(function (x) { return { ad: x[0], grup: x[1], neden: x[1] === 0 ? 'Kendi ekseni etrafındaki dönme ile ilgilidir.' : 'Güneş etrafındaki dolanma ile ilgilidir.' }; }); };
    return [
      { yonerge: 'Hangi hareketle ilgili? Ayır.', gruplar: ['Kendi ekseni', 'Güneş etrafında'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Kendi ekseni', 'Güneş etrafında'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Kendi ekseni', 'Güneş etrafında'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-2-1', sinif: 4, ders: 'fen', birim: 1, ad: 'Besin içerikleri ve sağlıklı beslenme', cikti: 'FEN.4.2.1 · FEN.4.2.2',
  bolumler: ['Besin içerikleri', 'Dengeli beslenme', 'Sağlıklı seçimler'],
  turler: ['f4Besin', 'f4BesinKaynak', 'f4Saglikli', 'f4Dy1'], bolumTur: [['f4Besin'], ['f4BesinKaynak'], ['f4Saglikli', 'f4Dy1']],
  sahneler: [
    sResim(0, 'Besin içerikleri', [
      ['Merhaba! Besinlerde karbonhidrat, protein, yağ, vitamin, mineral ve su bulunur.', '🍽️', 'İçerikler', 'Altı grup'],
      ['Karbonhidrat ve yağlar bize enerji verir.', '⚡', 'Enerji', 'Karbonhidrat · yağ'],
      ['Protein büyümemizi ve onarımı sağlar.', '💪', 'Protein', 'Büyüme'],
      ['Vitamin ve mineraller vücudumuzu düzenler.', '🥦', 'Düzenleyici', 'Vitamin · mineral']
    ], ['Her besin içeriğinin ayrı görevi vardır.', 'Besin içerikleri']),
    sSira(1, 'Dengeli beslenme', [
      ['Her öğünde farklı besin gruplarından yemeliyiz.', '1️⃣', 'Çeşitli', 'Hepsinden'],
      ['Kahvaltı günün en önemli öğünüdür.', '2️⃣', 'Kahvaltı', 'Atlanmaz'],
      ['Bol su içmeliyiz.', '3️⃣', 'Su', 'Günde 6-8 bardak'],
      ['Şekerli ve çok yağlı besinleri sınırlamalıyız.', '4️⃣', 'Sınırla', 'Az tüket']
    ], ['Dengeli beslenme sağlıklı büyümemizi sağlar.', 'Dengeli beslenme']),
    sKart(2, 'Sağlıklı seçimler', [
      ['Cips yerine kuruyemiş tercih edebiliriz.', 'Cips ❌ · ceviz ✅'],
      ['Gazlı içecek yerine su ya da ayran içebiliriz.', 'Gazlı ❌ · su ✅'],
      ['Şekerleme yerine taze meyve yiyebiliriz.', 'Şeker ❌ · meyve ✅'],
      ['Besinlerin son kullanma tarihine bakmalıyız.', 'Tarih kontrolü']
    ], ['Sağlıklı seçimler yapabiliriz.', 'Seçim senin'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(SAGLIKLI).slice(0, 3).forEach(function (x) { l.push({ ad: x, grup: 0, neden: x + ' doğal ve besleyicidir.' }); });
      r.shuffle(SAGLIKSIZ).slice(0, 3).forEach(function (x) { l.push({ ad: x, grup: 1, neden: x + ' çok şeker, tuz ya da yağ içerir.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Besinleri sağlıklı ve sağlıksız olarak ayır.', gruplar: ['Sağlıklı', 'Sınırlı tüket'], genis: true, ogeler: tur(), tebrik: 'Harika seçimler!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Sağlıklı', 'Sınırlı tüket'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Sağlıklı', 'Sınırlı tüket'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-3-1', sinif: 4, ders: 'fen', birim: 2, ad: 'Kuvvetin etkileri ve mıknatıs', cikti: 'FEN.4.3.1 · FEN.4.3.2',
  bolumler: ['Kuvvet çeşitleri', 'Mıknatıs', 'Sürtünme'],
  turler: ['f4Kuvvet', 'f4Miknatis', 'f4Dy1'], bolumTur: [['f4Kuvvet'], ['f4Miknatis'], ['f4Kuvvet', 'f4Dy1']],
  sahneler: [
    sResim(0, 'Kuvvet çeşitleri', [
      ['Merhaba! Çevremizde farklı kuvvetler iş başındadır.', '💪', 'Kuvvet', 'Çeşitleri var'],
      ['Yer çekimi cisimleri Dünya\u2019ya doğru çeker.', '🍎', 'Yer çekimi', 'Aşağı çeker'],
      ['Sürtünme kuvveti hareketi yavaşlatır.', '🛑', 'Sürtünme', 'Yavaşlatır'],
      ['Mıknatıs kuvveti bazı metalleri çeker.', '🧲', 'Mıknatıs', 'Metalleri çeker']
    ], ['Kuvvetler cisimlerin hareketini etkiler.', 'Kuvvet çeşitleri']),
    sIki(1, 'Mıknatıs çeker mi?', 'Çeker', 'Çekmez', [
      ['Mıknatıslar yalnız bazı metallere etki eder.', null, null, 'Çeker / çekmez'],
      ['Demir çivi.', 0, 'Demir'],
      ['Bakır tel.', 1, 'Bakır'],
      ['Çelik kaşık.', 0, 'Çelik'],
      ['Alüminyum folyo.', 1, 'Alüminyum'],
      ['Nikel para.', 0, 'Nikel'],
      ['Plastik bardak.', 1, 'Plastik']
    ], ['Mıknatıs demir, çelik, nikel ve kobaltı çeker.', 'Mıknatıs']),
    sKart(2, 'Sürtünme', [
      ['Pürüzlü yüzeylerde sürtünme fazladır.', 'Pürüzlü'],
      ['Kaygan yüzeylerde sürtünme azdır.', 'Kaygan'],
      ['Sürtünme yürümemizi ve frenlerin çalışmasını sağlar.', 'Faydası'],
      ['Makine parçalarında sürtünmeyi azaltmak için yağ kullanılır.', 'Azaltma']
    ], ['Sürtünme hem faydalı hem zararlı olabilir.', 'Sürtünme'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(MIKNATIS.filter(function (m) { return m[1] === 'çekilir'; })).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0] + ' mıknatıs tarafından çekilir.' }); });
      r.shuffle(MIKNATIS.filter(function (m) { return m[1] === 'çekilmez'; })).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0] + ' mıknatıs tarafından çekilmez.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Mıknatıs hangilerini çeker? Ayır.', gruplar: ['Çekilir', 'Çekilmez'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Çekilir', 'Çekilmez'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Çekilir', 'Çekilmez'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
