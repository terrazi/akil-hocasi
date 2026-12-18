/* ===== 4. sınıf Sosyal Bilgiler · 1-3. Üniteler ===== */
BIRIM['4|sos'] = ['1. Ünite: Birey ve Toplum', '2. Ünite: Kültür ve Miras', '3. Ünite: İnsanlar, Yerler ve Çevreler',
  '4. Ünite: Bilim, Teknoloji ve Toplum', '5. Ünite: Üretim, Dağıtım ve Tüketim', '6. Ünite: Etkin Vatandaşlık', '7. Ünite: Küresel Bağlantılar'];

const COCUK_HAK = [
  ['eğitim hakkı', 'Her çocuk okula gitme ve öğrenme hakkına sahiptir.'],
  ['sağlık hakkı', 'Her çocuk sağlık hizmetlerinden yararlanma hakkına sahiptir.'],
  ['beslenme hakkı', 'Her çocuk yeterli ve dengeli beslenme hakkına sahiptir.'],
  ['barınma hakkı', 'Her çocuğun güvenli bir evde yaşama hakkı vardır.'],
  ['oyun hakkı', 'Her çocuğun dinlenme ve oyun oynama hakkı vardır.'],
  ['korunma hakkı', 'Her çocuk her türlü kötü muameleden korunma hakkına sahiptir.'],
  ['düşünceyi ifade hakkı', 'Her çocuk düşüncesini özgürce söyleyebilir.'],
  ['isim ve vatandaşlık hakkı', 'Her çocuğun bir adı ve vatandaşlığı olma hakkı vardır.']
];
const SORUMLULUK4 = [
  ['okulda', 'Derse zamanında gelmek'], ['okulda', 'Ödevlerini yapmak'], ['okulda', 'Okul eşyalarını korumak'],
  ['evde', 'Odasını toplamak'], ['evde', 'Kardeşine yardım etmek'], ['evde', 'Eşyalarını düzenli kullanmak'],
  ['toplumda', 'Çevreyi temiz tutmak'], ['toplumda', 'Kurallara uymak'], ['toplumda', 'Yaşlılara yardım etmek'],
  ['trafikte', 'Yaya geçidini kullanmak'], ['trafikte', 'Emniyet kemeri takmak']
];
const MILLI_MUCADELE = [
  ['19 Mayıs 1919', 'Atatürk Samsun\u2019a çıktı ve Kurtuluş Savaşı başladı.'],
  ['23 Nisan 1920', 'Türkiye Büyük Millet Meclisi açıldı.'],
  ['30 Ağustos 1922', 'Başkomutanlık Meydan Muharebesi kazanıldı.'],
  ['29 Ekim 1923', 'Cumhuriyet ilan edildi.'],
  ['10 Kasım 1938', 'Atatürk hayatını kaybetti.'],
  ['18 Mart 1915', 'Çanakkale Deniz Zaferi kazanıldı.']
];
const BAYRAM4 = [
  ['23 Nisan', 'Ulusal Egemenlik ve Çocuk Bayramı', 'TBMM\u2019nin açılışı kutlanır; Atatürk bu bayramı çocuklara armağan etmiştir.'],
  ['19 Mayıs', 'Atatürk\u2019ü Anma, Gençlik ve Spor Bayramı', 'Atatürk\u2019ün Samsun\u2019a çıkışı kutlanır.'],
  ['30 Ağustos', 'Zafer Bayramı', 'Büyük Taarruz\u2019un kazanılması kutlanır.'],
  ['29 Ekim', 'Cumhuriyet Bayramı', 'Cumhuriyet\u2019in ilanı kutlanır.'],
  ['18 Mart', 'Çanakkale Zaferi ve Şehitleri Anma Günü', 'Çanakkale Zaferi anılır.'],
  ['10 Kasım', 'Atatürk\u2019ü Anma Günü', 'Atatürk saygıyla anılır; bayram değildir.']
];
const KULTUR_MIRAS = [
  ['Ayasofya', 'İstanbul', 'Bizans döneminden kalan, sonra camiye dönüştürülen tarihî yapıdır.'],
  ['Topkapı Sarayı', 'İstanbul', 'Osmanlı padişahlarının yaşadığı saraydır.'],
  ['Anıtkabir', 'Ankara', 'Atatürk\u2019ün kabrinin bulunduğu anıt mezardır.'],
  ['Göbeklitepe', 'Şanlıurfa', 'Dünyanın bilinen en eski tapınağıdır.'],
  ['Efes Antik Kenti', 'İzmir', 'Roma döneminden kalan ünlü antik kenttir.'],
  ['Selimiye Camisi', 'Edirne', 'Mimar Sinan\u2019ın ustalık eseridir.'],
  ['Sümela Manastırı', 'Trabzon', 'Kayalara oyulmuş tarihî manastırdır.'],
  ['Nemrut Dağı heykelleri', 'Adıyaman', 'Kommagene Krallığı\u2019ndan kalan dev heykellerdir.'],
  ['Pamukkale travertenleri', 'Denizli', 'Suların bıraktığı kireçle oluşmuş beyaz basamaklardır.'],
  ['Mevlana Türbesi', 'Konya', 'Mevlana Celaleddin Rumi\u2019nin türbesidir.']
];
const AFET = [
  ['deprem', 'Yer kabuğundaki kırılmalarla oluşur.', 'Çök-kapan-tutun hareketi yapılır, güvenli alana çıkılır.'],
  ['sel', 'Aşırı yağışla suların taşmasıdır.', 'Dere yataklarından uzak durulur, yüksek yere çıkılır.'],
  ['heyelan', 'Toprak kütlesinin kaymasıdır.', 'Eğimli ve ağaçsız yamaçlara ev yapılmaz.'],
  ['çığ', 'Kar kütlesinin yamaçtan kaymasıdır.', 'Çığ riskli yollarda dikkatli olunur.'],
  ['orman yangını', 'Ateş ve dikkatsizlikle çıkar.', 'Ormanda ateş yakılmaz, 177 aranır.'],
  ['kuraklık', 'Uzun süre yağış olmamasıdır.', 'Su tasarruflu kullanılır.']
];
const YON_ARAC = [
  ['pusula', 'yön bulmaya yarar'], ['harita', 'bir yerin kuş bakışı küçültülmüş çizimidir'],
  ['kroki', 'kabataslak çizilen basit plandır'], ['plan', 'bir yerin ölçekli çizimidir'],
  ['ölçek', 'haritadaki küçültme oranını gösterir'], ['lejant', 'haritadaki işaretlerin anlamını gösterir']
];

turEkle('s4Hak', 'SOS.4.1.1', function (r) {
  const x = r.pick(COCUK_HAK), y = tekilAl(r.shuffle(COCUK_HAK.filter(function (h) { return h[0] !== x[0]; })).map(function (h) { return h[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[1] + '" Bu hangi çocuk hakkıdır?', gk: 's4h|' + x[0] + '|' + y[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ': ' + x[1], uzun: true };
});
turEkle('s4Sorumluluk', 'SOS.4.1.2', function (r) {
  const yer = r.pick(['okulda', 'evde', 'toplumda', 'trafikte']);
  const x = r.pick(SORUMLULUK4.filter(function (o) { return o[0] === yer; }));
  const y = tekilAl(r.shuffle(SORUMLULUK4.filter(function (o) { return o[0] !== yer; })).map(function (o) { return o[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: 'Hangisi ' + yer + ' sorumluluklarımızdandır?', gk: 's4s|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: '"' + x[1] + '" ' + yer + ' yerine getirmemiz gereken bir sorumluluktur.', uzun: true };
});
turEkle('s4Tarih', 'SOS.4.2.1', function (r) {
  const x = r.pick(MILLI_MUCADELE), tip = r.int(0, 1);
  if (tip === 0) {
    const y = tekilAl(r.shuffle(MILLI_MUCADELE.filter(function (m) { return m[0] !== x[0]; })).map(function (m) { return m[0]; }), 3);
    const s = secenekKur(r, x[0], y);
    return { q: '"' + x[1] + '" Bu olay hangi tarihte gerçekleşmiştir?', gk: 's4t0|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1], uzun: true };
  }
  const y = tekilAl(r.shuffle(MILLI_MUCADELE.filter(function (m) { return m[1] !== x[1]; })).map(function (m) { return m[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0] + ' tarihinde ne olmuştur?', gk: 's4t1|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1], uzun: true };
});
turEkle('s4Bayram', 'SOS.4.2.2', function (r) {
  const x = r.pick(BAYRAM4), tip = r.int(0, 1);
  if (tip === 0) {
    const y = tekilAl(r.shuffle(BAYRAM4.filter(function (b) { return b[1] !== x[1]; })).map(function (b) { return b[1]; }), 3);
    const s = secenekKur(r, x[1], y);
    return { q: x[0] + ' hangi gün olarak kutlanır?', gk: 's4b0|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + '. ' + x[2], uzun: true };
  }
  const y = tekilAl(r.shuffle(BAYRAM4.filter(function (b) { return b[0] !== x[0]; })).map(function (b) { return b[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: x[1] + ' hangi tarihte kutlanır?', gk: 's4b1|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[1] + ' ' + x[0] + ' tarihinde kutlanır. ' + x[2], uzun: true };
});
turEkle('s4Miras', 'SOS.4.2.3', function (r) {
  const x = r.pick(KULTUR_MIRAS), tip = r.int(0, 1);
  if (tip === 0) {
    const y = tekilAl(r.shuffle(KULTUR_MIRAS.filter(function (k) { return k[1] !== x[1]; })).map(function (k) { return k[1]; }), 3);
    const s = secenekKur(r, x[1], y);
    return { q: x[0] + ' hangi ilimizdedir?', gk: 's4m0|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ' ' + x[1] + ' ilimizdedir. ' + x[2], uzun: true };
  }
  const y = tekilAl(r.shuffle(KULTUR_MIRAS.filter(function (k) { return k[0] !== x[0]; })).map(function (k) { return k[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[2] + '" Bu hangi kültürel mirasımızdır?', gk: 's4m1|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ' (' + x[1] + '): ' + x[2], uzun: true };
});
turEkle('s4Afet', 'SOS.4.3.1', function (r) {
  const x = r.pick(AFET), tip = r.int(0, 1);
  if (tip === 0) {
    const y = tekilAl(r.shuffle(AFET.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
    const s = secenekKur(r, x[0], y);
    return { q: '"' + x[1] + '" Bu hangi doğal afettir?', gk: 's4a0|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ': ' + x[1] + ' Korunma: ' + x[2], uzun: true };
  }
  const y = tekilAl(r.shuffle(AFET.filter(function (a) { return a[2] !== x[2]; })).map(function (a) { return a[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' sırasında ya da öncesinde ne yapmalıyız?', gk: 's4a1|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ' için: ' + x[2], uzun: true };
});
turEkle('s4Yon', 'SOS.4.3.2', function (r) {
  const x = r.pick(YON_ARAC), y = tekilAl(r.shuffle(YON_ARAC.filter(function (k) { return k[0] !== x[0]; })).map(function (k) { return k[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 's4y|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' };
});
soruDogruYanlis('s4Dy1', 'SOS.4.1.1', 'Birey, toplum, kültür ve çevre',
  ['Her çocuğun eğitim hakkı vardır.', 'Haklarımız kadar sorumluluklarımız da vardır.', 'Cumhuriyet 29 Ekim 1923\u2019te ilan edilmiştir.',
   'TBMM 23 Nisan 1920\u2019de açılmıştır.', 'Anıtkabir Ankara\u2019dadır.', 'Depremde çök-kapan-tutun yapılır.',
   'Harita, bir yerin kuş bakışı küçültülmüş çizimidir.'],
  [['Çocukların yalnız sorumlulukları vardır, hakları yoktur.', 'Çocukların hem hakları hem sorumlulukları vardır.'],
   ['19 Mayıs 1919\u2019da Cumhuriyet ilan edilmiştir.', '19 Mayıs 1919\u2019da Atatürk Samsun\u2019a çıkmış, Kurtuluş Savaşı başlamıştır.'],
   ['Kroki ölçekli ve ayrıntılı bir çizimdir.', 'Kroki kabataslak çizilir; ölçekli olan plandır.'],
   ['Selde dere yatağına yaklaşmakta sakınca yoktur.', 'Selde dere yataklarından uzak durulmalıdır.']]);

konu({ id: 's4-1-1', sinif: 4, ders: 'sos', birim: 0, ad: 'Haklarımız ve sorumluluklarımız', cikti: 'SOS.4.1.1 · SOS.4.1.2',
  bolumler: ['Çocuk hakları', 'Sorumluluklarımız', 'Birlikte yaşam'],
  turler: ['s4Hak', 's4Sorumluluk', 's4Dy1'], bolumTur: [['s4Hak'], ['s4Sorumluluk'], ['s4Hak', 's4Dy1']],
  sahneler: [
    sResim(0, 'Çocuk hakları', [
      ['Merhaba! Her çocuğun doğuştan sahip olduğu haklar vardır.', '🧒', 'Çocuk hakları', 'Doğuştan'],
      ['Eğitim, sağlık, beslenme ve barınma temel haklarımızdandır.', '🏫', 'Temel haklar', 'Eğitim · sağlık'],
      ['Oyun oynamak da bir çocuk hakkıdır.', '⚽', 'Oyun hakkı', 'Dinlenme'],
      ['Haklarımızı bilmek, onları korumamızı sağlar.', '📜', 'Bilmek', 'Koruma']
    ], ['Her çocuğun temel hakları vardır.', 'Çocuk hakları']),
    sSira(1, 'Sorumluluklarımız', [
      ['Okulda derslerimize zamanında gelmek.', '🏫', 'Okulda', 'Zamanında'],
      ['Evde odamızı toplamak.', '🏠', 'Evde', 'Düzen'],
      ['Toplumda çevreyi temiz tutmak.', '🌳', 'Toplumda', 'Temizlik'],
      ['Trafikte kurallara uymak.', '🚦', 'Trafikte', 'Kurallar']
    ], ['Her ortamda sorumluluklarımız vardır.', 'Sorumluluk']),
    sKart(2, 'Birlikte yaşam', [
      ['Haklarımızı kullanırken başkalarının hakkına saygı göstermeliyiz.', 'Saygı'],
      ['Farklılıklarımız bizi zenginleştirir.', 'Farklılık'],
      ['Yardımlaşma ve dayanışma toplumu güçlendirir.', 'Dayanışma'],
      ['Sorumluluklarını yerine getiren birey güvenilir olur.', 'Güven']
    ], ['Hak ve sorumluluk birlikte yürür.', 'Birlikte yaşam'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(COCUK_HAK).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[1] }); });
      r.shuffle(SORUMLULUK4).slice(0, 3).forEach(function (x) { l.push({ ad: x[1], grup: 1, neden: x[0] + ' yerine getirmemiz gereken bir görevdir.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Hangisi hak, hangisi sorumluluk? Ayır.', gruplar: ['Hak', 'Sorumluluk'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Hak', 'Sorumluluk'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Hak', 'Sorumluluk'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-2-1', sinif: 4, ders: 'sos', birim: 1, ad: 'Millî Mücadele ve bayramlarımız', cikti: 'SOS.4.2.1 · SOS.4.2.2',
  bolumler: ['Millî Mücadele', 'Cumhuriyet', 'Bayramlarımız'],
  turler: ['s4Tarih', 's4Bayram', 's4Dy1'], bolumTur: [['s4Tarih'], ['s4Tarih'], ['s4Bayram', 's4Dy1']],
  sahneler: [
    sResim(0, 'Millî Mücadele', [
      ['Merhaba! Birinci Dünya Savaşı sonrası yurdumuz işgal edilmişti.', '🗺️', 'İşgal', 'Zor günler'],
      ['19 Mayıs 1919\u2019da Atatürk Samsun\u2019a çıktı.', '🚢', '19 Mayıs', 'Samsun'],
      ['23 Nisan 1920\u2019de TBMM açıldı.', '🏛️', '23 Nisan', 'TBMM'],
      ['30 Ağustos 1922\u2019de Büyük Zafer kazanıldı.', '🎖️', '30 Ağustos', 'Zafer']
    ], ['Millî Mücadele ile vatanımız kurtarıldı.', 'Millî Mücadele']),
    sSira(1, 'Cumhuriyet\u2019e giden yol', [
      ['18 Mart 1915: Çanakkale Zaferi', '⚓', '1915', 'Çanakkale'],
      ['19 Mayıs 1919: Millî Mücadele başladı', '🚩', '1919', 'Başlangıç'],
      ['23 Nisan 1920: TBMM açıldı', '🏛️', '1920', 'Meclis'],
      ['29 Ekim 1923: Cumhuriyet ilan edildi', '🇹🇷', '1923', 'Cumhuriyet']
    ], ['Cumhuriyet büyük fedakârlıklarla kuruldu.', 'Tarih sırası']),
    sKart(2, 'Bayramlarımız', [
      ['23 Nisan: Ulusal Egemenlik ve Çocuk Bayramı', '23 Nisan'],
      ['19 Mayıs: Atatürk\u2019ü Anma, Gençlik ve Spor Bayramı', '19 Mayıs'],
      ['30 Ağustos: Zafer Bayramı', '30 Ağustos'],
      ['29 Ekim: Cumhuriyet Bayramı', '29 Ekim']
    ], ['Millî bayramlarımız tarihimizi yaşatır.', 'Bayramlar'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(MILLI_MUCADELE).slice(0, 4).map(function (x) { return [x[0], x[1].slice(0, 34)]; }); };
    return [
      { yonerge: 'Tarihleri olaylarla eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-2-2', sinif: 4, ders: 'sos', birim: 1, ad: 'Kültürel mirasımız', cikti: 'SOS.4.2.3',
  bolumler: ['Kültürel miras nedir?', 'Mirasımızdan örnekler', 'Korumak'],
  turler: ['s4Miras', 's4Dy1'], bolumTur: [['s4Miras'], ['s4Miras'], ['s4Miras', 's4Dy1']],
  sahneler: [
    sResim(0, 'Kültürel miras', [
      ['Merhaba! Atalarımızdan bize kalan eserlere kültürel miras denir.', '🏛️', 'Kültürel miras', 'Atalarımızdan'],
      ['Camiler, saraylar, antik kentler ve el sanatları mirasımızdandır.', '🕌', 'Örnekler', 'Eserler'],
      ['Türküler, oyunlar ve yemekler de mirasımızın parçasıdır.', '🎶', 'Somut olmayan', 'Türkü · oyun'],
      ['Bu eserleri korumak hepimizin görevidir.', '🛡️', 'Koruma', 'Görevimiz']
    ], ['Kültürel miras geçmişle bağımızdır.', 'Miras']),
    sSira(1, 'Mirasımızdan örnekler', [
      ['Ayasofya ve Topkapı Sarayı İstanbul\u2019dadır.', '🕌', 'İstanbul', 'Ayasofya'],
      ['Anıtkabir Ankara\u2019dadır.', '🏛️', 'Ankara', 'Anıtkabir'],
      ['Göbeklitepe Şanlıurfa\u2019dadır.', '🗿', 'Şanlıurfa', 'Göbeklitepe'],
      ['Efes Antik Kenti İzmir\u2019dedir.', '🏺', 'İzmir', 'Efes']
    ], ['Her bölgemizde tarihî eserler vardır.', 'Örnekler']),
    sKart(2, 'Nasıl koruruz?', [
      ['Tarihî eserlere zarar vermeyiz.', 'Zarar verme'],
      ['Müzeleri ve ören yerlerini ziyaret ederiz.', 'Ziyaret'],
      ['Kurallara uyar, duvarlara yazı yazmayız.', 'Kurallar'],
      ['Kültürümüzü öğrenip başkalarına anlatırız.', 'Anlat']
    ], ['Mirasımızı koruyup geleceğe taşırız.', 'Koruma'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(KULTUR_MIRAS).slice(0, 5).map(function (x) { return [x[0], x[1]]; }); };
    return [
      { yonerge: 'Eserleri bulundukları illerle eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-3-1', sinif: 4, ders: 'sos', birim: 2, ad: 'Doğal afetler ve yön bulma', cikti: 'SOS.4.3.1 · SOS.4.3.2',
  bolumler: ['Doğal afetler', 'Korunma yolları', 'Harita ve yön'],
  turler: ['s4Afet', 's4Yon', 's4Dy1'], bolumTur: [['s4Afet'], ['s4Afet'], ['s4Yon', 's4Dy1']],
  sahneler: [
    sResim(0, 'Doğal afetler', [
      ['Merhaba! Doğa olayları bazen afete dönüşebilir.', '🌪️', 'Doğal afet', 'Doğa olayları'],
      ['Ülkemizde en sık görülen afet depremdir.', '🏚️', 'Deprem', 'En sık'],
      ['Sel, heyelan, çığ ve orman yangını da afetlerdendir.', '🌊', 'Diğerleri', 'Sel · heyelan'],
      ['Hazırlıklı olmak zararı azaltır.', '🎒', 'Hazırlık', 'Afet çantası']
    ], ['Afetlere hazırlıklı olmalıyız.', 'Doğal afetler']),
    sSira(1, 'Depremde ne yaparız?', [
      ['Çök: hemen yere çök.', '1️⃣', 'Çök', 'Yere çök'],
      ['Kapan: başını ve boynunu koru.', '2️⃣', 'Kapan', 'Başını koru'],
      ['Tutun: sağlam bir yere tutun.', '3️⃣', 'Tutun', 'Sıkıca tutun'],
      ['Sarsıntı bitince güvenli alana çık.', '4️⃣', 'Çık', 'Toplanma alanı']
    ], ['Depremde çök-kapan-tutun hareketini yaparız.', 'Çök · kapan · tutun']),
    sKart(2, 'Harita ve yön', [
      ['Harita, bir yerin kuş bakışı küçültülmüş çizimidir.', 'Harita 🗺️'],
      ['Kroki kabataslak, plan ölçekli çizimdir.', 'Kroki · plan'],
      ['Pusula bize yönü gösterir.', 'Pusula 🧭'],
      ['Haritada kuzey genellikle yukarıdadır.', 'Kuzey']
    ], ['Harita ve pusula yolumuzu bulmamızı sağlar.', 'Yön bulma'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(AFET).slice(0, 4).map(function (x) { return [x[0], x[2].slice(0, 34)]; }); };
    return [
      { yonerge: 'Afetleri korunma yollarıyla eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
