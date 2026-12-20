/* ===== 4. sınıf Sosyal Bilgiler · 4-7. Üniteler ===== */
const BULUS = [
  ['tekerlek', 'Taşımacılığı kolaylaştırdı.', 'çok eski çağlar'],
  ['yazı', 'Bilgilerin kaydedilip aktarılmasını sağladı.', 'Sümerler'],
  ['matbaa', 'Kitapların çoğaltılmasını hızlandırdı.', 'Gutenberg'],
  ['pusula', 'Denizcilikte yön bulmayı sağladı.', 'Çinliler'],
  ['ampul', 'Geceleri aydınlatmayı sağladı.', 'Edison'],
  ['telefon', 'Uzaktan konuşmayı sağladı.', 'Bell'],
  ['uçak', 'Hızlı ulaşımı sağladı.', 'Wright Kardeşler'],
  ['bilgisayar', 'Bilgiye hızla ulaşmayı sağladı.', '20. yüzyıl'],
  ['internet', 'Dünyayı birbirine bağladı.', '20. yüzyıl sonu'],
  ['aşı', 'Birçok hastalığı önledi.', 'Jenner']
];
const TURK_BILIM = [
  ['Uluğ Bey', 'gök bilimci', 'Yıldızların haritasını çıkardı.'],
  ['İbn-i Sina', 'hekim', 'Tıp alanında yüzyıllarca okutulan eserler yazdı.'],
  ['Farabi', 'filozof', 'Bilim ve felsefeye büyük katkı sağladı.'],
  ['Ali Kuşçu', 'matematikçi ve gök bilimci', 'Matematik ve astronomi çalışmaları yaptı.'],
  ['Piri Reis', 'denizci ve haritacı', 'Ünlü dünya haritasını çizdi.'],
  ['Cahit Arf', 'matematikçi', 'Matematikte Arf değişmezini buldu.'],
  ['Aziz Sancar', 'bilim insanı', 'Kimya alanında Nobel Ödülü aldı.'],
  ['Mimar Sinan', 'mimar', 'Selimiye ve Süleymaniye camilerini yaptı.']
];
const MESLEK = [
  ['doktor', 'hastaları iyileştirir', 'hizmet'], ['öğretmen', 'öğrencileri yetiştirir', 'hizmet'],
  ['çiftçi', 'toprağı işler, ürün yetiştirir', 'üretim'], ['terzi', 'kıyafet diker', 'üretim'],
  ['fırıncı', 'ekmek üretir', 'üretim'], ['marangoz', 'ahşap eşya yapar', 'üretim'],
  ['şoför', 'yolcu ve yük taşır', 'hizmet'], ['polis', 'güvenliği sağlar', 'hizmet'],
  ['mühendis', 'tasarlar ve planlar', 'hizmet'], ['balıkçı', 'denizden balık çıkarır', 'üretim'],
  ['pazarlamacı', 'ürünlerin satışını yapar', 'dağıtım'], ['kargocu', 'ürünleri adrese ulaştırır', 'dağıtım'],
  ['tüccar', 'ürünleri alıp satar', 'dağıtım'], ['eczacı', 'ilaçları hazırlar ve satar', 'hizmet']
];
const TUKETICI = [
  ['Alışveriş listesi yapmak', 'bilinçli', 'Gereksiz alışverişi önler.'],
  ['Son kullanma tarihine bakmak', 'bilinçli', 'Sağlığımızı korur.'],
  ['Fiyatları karşılaştırmak', 'bilinçli', 'Bütçeye uygun alışveriş sağlar.'],
  ['Fiş ya da fatura almak', 'bilinçli', 'Tüketici hakkımızı korur.'],
  ['Reklamda gördüğü her şeyi almak', 'bilinçsiz', 'İhtiyacımız olmayan ürünlere para harcarız.'],
  ['İhtiyaç olmadan moda diye almak', 'bilinçsiz', 'İsrafa yol açar.'],
  ['Ürünün içeriğini okumadan almak', 'bilinçsiz', 'Sağlığımız için riskli olabilir.'],
  ['TSE damgasına bakmak', 'bilinçli', 'Ürünün standartlara uygun olduğunu gösterir.']
];
const YONETIM = [
  ['muhtar', 'mahalle ya da köyün yöneticisidir', 'Halk tarafından seçilir.'],
  ['belediye başkanı', 'ilçe ya da şehrin belediyesini yönetir', 'Halk tarafından seçilir.'],
  ['kaymakam', 'ilçenin en büyük mülkî amiridir', 'Devlet tarafından atanır.'],
  ['vali', 'ilin en büyük mülkî amiridir', 'Devlet tarafından atanır.'],
  ['milletvekili', 'TBMM\u2019de halkı temsil eder', 'Halk tarafından seçilir.'],
  ['cumhurbaşkanı', 'devletin başıdır', 'Halk tarafından seçilir.']
];
const KURUM = [
  ['hastane', 'sağlık hizmeti verir'], ['okul', 'eğitim hizmeti verir'], ['belediye', 'şehrin hizmetlerini yürütür'],
  ['emniyet', 'güvenliği sağlar'], ['PTT', 'posta ve kargo hizmeti verir'], ['itfaiye', 'yangınlara müdahale eder'],
  ['adliye', 'adaleti sağlar'], ['kütüphane', 'kitap ve bilgi sunar']
];
const ULKE = [
  ['Azerbaycan', 'Bakü', 'Dilimiz ve kültürümüz çok yakındır.'],
  ['Almanya', 'Berlin', 'Çok sayıda vatandaşımız burada yaşar.'],
  ['Japonya', 'Tokyo', 'Teknolojisiyle tanınır.'],
  ['Mısır', 'Kahire', 'Piramitleriyle ünlüdür.'],
  ['İtalya', 'Roma', 'Tarihî eserleriyle tanınır.'],
  ['Fransa', 'Paris', 'Eyfel Kulesi buradadır.'],
  ['Yunanistan', 'Atina', 'Komşumuzdur.'],
  ['Çin', 'Pekin', 'Dünyanın en kalabalık ülkelerindendir.']
];

turEkle('s4Bulus', 'SOS.4.4.1', function (r) {
  const x = r.pick(BULUS), y = tekilAl(r.shuffle(BULUS.filter(function (b) { return b[0] !== x[0]; })).map(function (b) { return b[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[1] + '" Bu hangi buluşun katkısıdır?', gk: 's4bu|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ': ' + x[1] + ' (' + x[2] + ')', uzun: true };
});
turEkle('s4Bilim', 'SOS.4.4.2', function (r) {
  const x = r.pick(TURK_BILIM), tip = r.int(0, 1);
  if (tip === 0) {
    const y = tekilAl(r.shuffle(TURK_BILIM.filter(function (b) { return b[0] !== x[0]; })).map(function (b) { return b[0]; }), 3);
    const s = secenekKur(r, x[0], y);
    return { q: '"' + x[2] + '" Bu bilgi hangi bilim insanımıza aittir?', gk: 's4bi0|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ' bir ' + trDir(x[1]) + '. ' + x[2], uzun: true };
  }
  const y = tekilAl(r.shuffle(TURK_BILIM.filter(function (b) { return b[1] !== x[1]; })).map(function (b) { return b[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0] + ' hangi alanda çalışmıştır?', gk: 's4bi1|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ' bir ' + trDir(x[1]) + '. ' + x[2] };
});
turEkle('s4Meslek', 'SOS.4.5.1', function (r) {
  const x = r.pick(MESLEK), tip = r.int(0, 1);
  if (tip === 0) {
    const y = tekilAl(r.shuffle(MESLEK.filter(function (m) { return m[0] !== x[0]; })).map(function (m) { return m[0]; }), 3);
    const s = secenekKur(r, x[0], y);
    return { q: 'Hangi meslek sahibi ' + x[1] + '?', gk: 's4me0|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' };
  }
  const s = secenekKur(r, x[2], ['üretim', 'dağıtım', 'hizmet', 'tüketim'].filter(function (g) { return g !== x[2]; }).slice(0, 3));
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' hangi alanda çalışır?', gk: 's4me1|' + x[0] + '|' + s.opts[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '; bu bir ' + x[2] + ' işidir.' };
});
turEkle('s4Tuketici', 'SOS.4.5.2', function (r) {
  const bil = r() < 0.5;
  const x = r.pick(TUKETICI.filter(function (t) { return t[1] === (bil ? 'bilinçli' : 'bilinçsiz'); }));
  const y = tekilAl(r.shuffle(TUKETICI.filter(function (t) { return t[1] !== x[1]; })).map(function (t) { return t[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + (bil ? 'bilinçli' : 'bilinçsiz') + ' bir tüketici davranışıdır?', gk: 's4tu|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: '"' + x[0] + '" ' + x[1] + ' bir davranıştır. ' + x[2], uzun: true };
});
turEkle('s4Yonetim', 'SOS.4.6.1', function (r) {
  const x = r.pick(YONETIM), y = tekilAl(r.shuffle(YONETIM.filter(function (m) { return m[0] !== x[0]; })).map(function (m) { return m[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 's4yo|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '. ' + x[2] };
});
turEkle('s4Kurum', 'SOS.4.6.2', function (r) {
  const x = r.pick(KURUM), y = tekilAl(r.shuffle(KURUM.filter(function (k) { return k[0] !== x[0]; })).map(function (k) { return k[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi kurum ' + x[1] + '?', gk: 's4ku|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' };
});
turEkle('s4Ulke', 'SOS.4.7.1', function (r) {
  const x = r.pick(ULKE), tip = r.int(0, 1);
  if (tip === 0) {
    const y = tekilAl(r.shuffle(ULKE.filter(function (u) { return u[1] !== x[1]; })).map(function (u) { return u[1]; }), 3);
    const s = secenekKur(r, x[1], y);
    return { q: x[0] + ' ülkesinin başkenti neresidir?', gk: 's4u0|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + '\u2019' + trEk(x[0], 'in') + ' başkenti ' + x[1] + '. ' + x[2] };
  }
  const y = tekilAl(r.shuffle(ULKE.filter(function (u) { return u[0] !== x[0]; })).map(function (u) { return u[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Başkenti ' + x[1] + ' olan ülke hangisidir?', gk: 's4u1|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[1] + ', ' + x[0] + ' ülkesinin başkentidir. ' + x[2] };
});
soruDogruYanlis('s4Dy2', 'SOS.4.4.1', 'Bilim, üretim ve vatandaşlık',
  ['Matbaa kitapların çoğaltılmasını hızlandırmıştır.', 'Piri Reis ünlü dünya haritasını çizmiştir.',
   'Bilinçli tüketici fiş ya da fatura alır.', 'Vali ilin en büyük mülkî amiridir.', 'Muhtar halk tarafından seçilir.',
   'İtfaiye yangınlara müdahale eder.', 'Aziz Sancar Nobel Ödülü almıştır.'],
  [['Kaymakam halk tarafından seçilir.', 'Kaymakam devlet tarafından atanır; muhtar ve belediye başkanı seçilir.'],
   ['Reklamda görülen her ürünü almak bilinçli tüketiciliktir.', 'İhtiyaç olmadan almak bilinçsiz tüketimdir.'],
   ['Mimar Sinan bir gök bilimcidir.', 'Mimar Sinan büyük bir mimardır.'],
   ['Üretim ve hizmet aynı anlama gelir.', 'Üretim mal üretmek, hizmet insanlara yardım sunmaktır.']]);

konu({ id: 's4-4-1', sinif: 4, ders: 'sos', birim: 3, ad: 'Buluşlar ve bilim insanlarımız', cikti: 'SOS.4.4.1 · SOS.4.4.2',
  bolumler: ['Buluşlar', 'Bilim insanlarımız', 'Teknolojiyi doğru kullanmak'],
  turler: ['s4Bulus', 's4Bilim', 's4Dy2'], bolumTur: [['s4Bulus'], ['s4Bilim'], ['s4Bulus', 's4Dy2']],
  sahneler: [
    sResim(0, 'Buluşlar hayatı değiştirir', [
      ['Merhaba! Buluşlar insanların hayatını kolaylaştırır.', '💡', 'Buluş', 'Hayatı kolaylaştırır'],
      ['Tekerlek taşımacılığı kolaylaştırdı.', '🛞', 'Tekerlek', 'Taşımacılık'],
      ['Yazı bilgilerin aktarılmasını sağladı.', '📜', 'Yazı', 'Bilgi aktarımı'],
      ['İnternet dünyayı birbirine bağladı.', '🌐', 'İnternet', 'Bağlantı']
    ], ['Buluşlar hayatımızı değiştirir.', 'Buluşlar']),
    sSira(1, 'Bilim insanlarımız', [
      ['İbn-i Sina tıp alanında eserler yazdı.', '🩺', 'İbn-i Sina', 'Tıp'],
      ['Piri Reis ünlü dünya haritasını çizdi.', '🗺️', 'Piri Reis', 'Harita'],
      ['Mimar Sinan Selimiye\u2019yi yaptı.', '🕌', 'Mimar Sinan', 'Mimarlık'],
      ['Aziz Sancar Nobel Ödülü aldı.', '🏅', 'Aziz Sancar', 'Nobel']
    ], ['Bilim insanlarımız dünyaya katkı sağlamıştır.', 'Bilim insanları']),
    sKart(2, 'Teknolojiyi doğru kullanalım', [
      ['Ekran başında geçirdiğimiz süreyi sınırlayalım.', 'Süre'],
      ['İnternette kişisel bilgilerimizi paylaşmayalım.', 'Güvenlik'],
      ['Bilgiyi güvenilir kaynaklardan arayalım.', 'Doğru bilgi'],
      ['Teknolojiyi öğrenmek için kullanalım.', 'Öğrenme']
    ], ['Teknoloji doğru kullanılırsa faydalıdır.', 'Doğru kullanım'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(BULUS).slice(0, 4).map(function (x) { return [x[0], x[1].slice(0, 32)]; }); };
    return [
      { yonerge: 'Buluşları katkılarıyla eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-5-1', sinif: 4, ders: 'sos', birim: 4, ad: 'Meslekler ve bilinçli tüketim', cikti: 'SOS.4.5.1 · SOS.4.5.2',
  bolumler: ['Meslekler', 'Üretim, dağıtım, tüketim', 'Bilinçli tüketici'],
  turler: ['s4Meslek', 's4Tuketici', 's4Dy2'], bolumTur: [['s4Meslek'], ['s4Meslek'], ['s4Tuketici', 's4Dy2']],
  sahneler: [
    sResim(0, 'Meslekler', [
      ['Merhaba! İnsanlar farklı meslekler yaparak birbirine katkı sağlar.', '👷', 'Meslek', 'Herkes katkı sağlar'],
      ['Çiftçi ürün yetiştirir, fırıncı ekmek üretir.', '🌾', 'Üretim', 'Mal üretmek'],
      ['Kargocu ürünleri adrese ulaştırır.', '📦', 'Dağıtım', 'Ulaştırmak'],
      ['Doktor ve öğretmen hizmet üretir.', '🩺', 'Hizmet', 'İnsana hizmet']
    ], ['Her meslek toplum için değerlidir.', 'Meslekler']),
    sSira(1, 'Üretimden tüketime', [
      ['Çiftçi buğday yetiştirir.', '1️⃣', 'Üretim', 'Buğday'],
      ['Fabrika buğdayı una çevirir.', '2️⃣', 'İşleme', 'Un'],
      ['Kamyon unu fırınlara dağıtır.', '3️⃣', 'Dağıtım', 'Taşıma'],
      ['Biz ekmeği satın alır ve tüketiriz.', '4️⃣', 'Tüketim', 'Ekmek']
    ], ['Üretim, dağıtım ve tüketim birbirine bağlıdır.', 'Zincir']),
    sKart(2, 'Bilinçli tüketici', [
      ['Alışveriş listesi yaparız.', 'Liste'],
      ['Son kullanma tarihine bakarız.', 'Tarih'],
      ['Fiyatları karşılaştırırız.', 'Karşılaştırma'],
      ['Fiş ya da fatura alırız.', 'Fiş']
    ], ['Bilinçli tüketici hakkını korur.', 'Bilinçli tüketim'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      ['üretim', 'dağıtım', 'hizmet'].forEach(function (g, i) {
        r.shuffle(MESLEK.filter(function (m) { return m[2] === g; })).slice(0, 2).forEach(function (m) { l.push({ ad: m[0], grup: i, neden: m[0] + ' ' + m[1] + '.' }); });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Meslekleri alanlarına göre ayır.', gruplar: ['Üretim', 'Dağıtım', 'Hizmet'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Üretim', 'Dağıtım', 'Hizmet'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Üretim', 'Dağıtım', 'Hizmet'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-6-1', sinif: 4, ders: 'sos', birim: 5, ad: 'Yönetim birimleri ve kurumlar', cikti: 'SOS.4.6.1 · SOS.4.6.2',
  bolumler: ['Yönetim birimleri', 'Seçim ve atama', 'Kurumlar'],
  turler: ['s4Yonetim', 's4Kurum', 's4Dy2'], bolumTur: [['s4Yonetim'], ['s4Yonetim'], ['s4Kurum', 's4Dy2']],
  sahneler: [
    sResim(0, 'Yönetim birimleri', [
      ['Merhaba! Ülkemiz illere, iller ilçelere ayrılır.', '🗺️', 'İl · ilçe', 'Yönetim'],
      ['Mahalle ve köyleri muhtar yönetir.', '🏘️', 'Muhtar', 'Mahalle · köy'],
      ['İlçeyi kaymakam, ili vali yönetir.', '🏛️', 'Kaymakam · vali', 'Atanır'],
      ['Belediye başkanı şehrin hizmetlerini yürütür.', '🏙️', 'Belediye', 'Seçilir']
    ], ['Her yönetim biriminin bir sorumlusu vardır.', 'Yönetim']),
    sIki(1, 'Seçilir mi, atanır mı?', 'Seçilir', 'Atanır', [
      ['Bazı yöneticiler halk tarafından seçilir, bazıları devlet tarafından atanır.', null, null, 'Seçim / atama'],
      ['Muhtar.', 0, 'Muhtar'],
      ['Kaymakam.', 1, 'Kaymakam'],
      ['Belediye başkanı.', 0, 'Belediye başkanı'],
      ['Vali.', 1, 'Vali'],
      ['Milletvekili.', 0, 'Milletvekili'],
      ['İl millî eğitim müdürü.', 1, 'Müdür']
    ], ['Seçilenleri halk, atananları devlet belirler.', 'Seçim · atama']),
    sKart(2, 'Kurumlar', [
      ['Hastane sağlık hizmeti verir.', 'Hastane 🏥'],
      ['Okul eğitim hizmeti verir.', 'Okul 🏫'],
      ['Emniyet güvenliği sağlar.', 'Emniyet 👮'],
      ['İtfaiye yangınlara müdahale eder.', 'İtfaiye 🚒']
    ], ['Kurumlar bize hizmet eder.', 'Kurumlar'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(KURUM).slice(0, 5).map(function (x) { return [x[0], x[1].slice(0, 28)]; }); };
    return [
      { yonerge: 'Kurumları görevleriyle eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-7-1', sinif: 4, ders: 'sos', birim: 6, ad: 'Dünyadaki komşularımız', cikti: 'SOS.4.7.1',
  bolumler: ['Ülkeler ve başkentler', 'Ortak mirasımız', 'Dostluk'],
  turler: ['s4Ulke', 's4Dy2'], bolumTur: [['s4Ulke'], ['s4Ulke'], ['s4Ulke', 's4Dy2']],
  sahneler: [
    sResim(0, 'Dünyadaki ülkeler', [
      ['Merhaba! Dünyada yüzlerce ülke ve pek çok kültür vardır.', '🌍', 'Dünya', 'Çok kültür'],
      ['Her ülkenin bir başkenti ve bayrağı vardır.', '🏳️', 'Başkent', 'Bayrak'],
      ['Azerbaycan\u2019ın başkenti Bakü\u2019dür; dilimiz çok yakındır.', '🇦🇿', 'Azerbaycan', 'Bakü'],
      ['Japonya teknolojisiyle, Mısır piramitleriyle tanınır.', '🗾', 'Örnekler', 'Japonya · Mısır']
    ], ['Her ülkenin kendine özgü özellikleri vardır.', 'Ülkeler']),
    sSira(1, 'Ortak mirasımız', [
      ['Tarihî eserler insanlığın ortak mirasıdır.', '🏛️', 'Eserler', 'Ortak miras'],
      ['UNESCO bu mirası korumak için çalışır.', '🛡️', 'UNESCO', 'Koruma'],
      ['Ülkemizde de UNESCO listesinde pek çok eser vardır.', '🇹🇷', 'Türkiye', 'Listede'],
      ['Göbeklitepe ve Efes bunlardan ikisidir.', '🗿', 'Örnek', 'Göbeklitepe']
    ], ['Kültürel miras bütün insanlığındır.', 'Ortak miras']),
    sKart(2, 'Dostluk ve iş birliği', [
      ['Ülkeler ticaret, spor ve bilimde iş birliği yapar.', 'İş birliği'],
      ['Doğal afetlerde ülkeler birbirine yardım eder.', 'Yardımlaşma'],
      ['Farklı kültürleri tanımak bizi zenginleştirir.', 'Tanımak'],
      ['Barış, bütün dünyanın ortak dileğidir.', 'Barış']
    ], ['Dünya ülkeleri birbirine bağlıdır.', 'Dostluk'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(ULKE).slice(0, 5).map(function (x) { return [x[0], x[1]]; }); };
    return [
      { yonerge: 'Ülkeleri başkentleriyle eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
