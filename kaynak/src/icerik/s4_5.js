/* ===== 4. sınıf Sosyal Bilgiler · 3-7. ünitelerin ek konuları ===== */

const SB_YON = [
  ['kuzey', 'Kutup Yıldızı\u2019nın bulunduğu yöndür', 'Pusulanın N harfi kuzeyi gösterir.'],
  ['güney', 'kuzeyin tam karşısıdır', 'Pusulada S harfiyle gösterilir.'],
  ['doğu', 'güneşin doğduğu yöndür', 'Sabah güneş doğudan yükselir.'],
  ['batı', 'güneşin battığı yöndür', 'Akşam güneş batıdan batar.'],
  ['pusula', 'yön bulmaya yarayan araçtır', 'İğnesi her zaman kuzeyi gösterir.'],
  ['Kutup Yıldızı', 'geceleri kuzeyi gösterir', 'Gökyüzünde yerini değiştirmez.'],
  ['karınca yuvası', 'yuvanın ağzı güneye bakar', 'Doğadaki yön işaretlerindendir.'],
  ['yosun', 'ağacın kuzey yüzünde daha çok olur', 'Nemli ve gölge taraf kuzeydir.']
];
const SB_KROKI = [
  ['kroki', 'bir yerin kuş bakışı kabaca çizimidir', 'Ölçüsüz ve kabataslak çizilir.'],
  ['plan', 'ölçekli ve ayrıntılı çizimdir', 'Krokiden daha kesindir.'],
  ['harita', 'yeryüzünün küçültülerek çizilmiş hâlidir', 'Ölçek ve lejant içerir.'],
  ['kuş bakışı', 'yukarıdan bakar gibi görünümdür', 'Kroki ve haritalar böyle çizilir.'],
  ['lejant', 'haritadaki işaretlerin açıklamasıdır', 'Hangi işaretin ne demek olduğunu gösterir.'],
  ['ölçek', 'küçültme oranını gösterir', 'Haritadaki uzaklığı gerçeğe çevirir.'],
  ['yön oku', 'çizimdeki kuzeyi gösterir', 'Genelde yukarıyı kuzey kabul ederiz.']
];
const SB_AFET = [
  ['deprem', 'yer kabuğunun sarsılmasıdır', 'Çök-kapan-tutun yapılır, sarsıntı geçince dışarı çıkılır.'],
  ['sel', 'suların taşarak zarar vermesidir', 'Dere yataklarından uzak durulur.'],
  ['heyelan', 'toprağın kaymasıdır', 'Eğimli ve ağaçsız yamaçlarda olur.'],
  ['çığ', 'kar kütlesinin kaymasıdır', 'Dağlık ve karlı bölgelerde görülür.'],
  ['yangın', 'kontrolsüz yanmadır', 'Alçalarak çıkılır, 112 aranır.'],
  ['fırtına', 'şiddetli rüzgârdır', 'Pencerelerden uzak durulur.'],
  ['afet çantası', 'afette gereken malzemeleri taşır', 'Su, el feneri, düdük, ilk yardım malzemesi bulunur.'],
  ['toplanma alanı', 'afetten sonra buluşulan güvenli yerdir', 'Mahallenin toplanma alanı önceden öğrenilir.']
];
const SB_IHTIYAC = [
  ['su', 'ihtiyaç', 'Yaşamak için zorunludur.'],
  ['ekmek', 'ihtiyaç', 'Beslenmek için gereklidir.'],
  ['ev', 'ihtiyaç', 'Barınmak için gereklidir.'],
  ['kıyafet', 'ihtiyaç', 'Korunmak için gereklidir.'],
  ['ilaç', 'ihtiyaç', 'Sağlık için gereklidir.'],
  ['oyuncak', 'istek', 'Olmasa da yaşanabilir.'],
  ['bilgisayar oyunu', 'istek', 'Eğlence içindir.'],
  ['çikolata', 'istek', 'Zorunlu bir besin değildir.'],
  ['marka ayakkabı', 'istek', 'Ayakkabı ihtiyaçtır ama marka istektir.'],
  ['oyun konsolu', 'istek', 'Eğlence amaçlıdır.']
];
const SB_URETIM = [
  ['üretim', 'mal ve hizmetin ortaya çıkarılmasıdır', 'Çiftçinin buğday yetiştirmesi üretimdir.'],
  ['dağıtım', 'üretilenin tüketiciye ulaştırılmasıdır', 'Kamyonla taşınması dağıtımdır.'],
  ['tüketim', 'mal ve hizmetin kullanılmasıdır', 'Ekmeğin yenmesi tüketimdir.'],
  ['bilinçli tüketici', 'ihtiyacına göre alışveriş yapar', 'Son kullanma tarihine bakar, fiş alır.'],
  ['tasarruf', 'kaynakları ölçülü kullanmaktır', 'Suyu ve elektriği boşa harcamamaktır.'],
  ['israf', 'gereğinden çok harcamaktır', 'Yemeği çöpe atmak israftır.'],
  ['fiş', 'alışverişin belgesidir', 'Sorun olursa fişle geri verilebilir.'],
  ['son kullanma tarihi', 'ürünün ne zamana kadar kullanılacağını gösterir', 'Geçmiş ürün alınmaz.']
];
const SB_YONETIM = [
  ['muhtar', 'mahalle ya da köyü yönetir', 'Seçimle göreve gelir.'],
  ['belediye başkanı', 'ilçe ya da şehri yönetir', 'Yol, su ve çöp hizmetlerini yürütür.'],
  ['kaymakam', 'ilçenin yöneticisidir', 'Devlet tarafından atanır.'],
  ['vali', 'ilin yöneticisidir', 'Devlet tarafından atanır.'],
  ['TBMM', 'kanun yapan meclistir', 'Milletvekillerinden oluşur.'],
  ['milletvekili', 'milleti mecliste temsil eder', 'Seçimle göreve gelir.'],
  ['cumhurbaşkanı', 'devletin başıdır', 'Seçimle göreve gelir.'],
  ['millî egemenlik', 'yönetme yetkisinin millete ait olmasıdır', '23 Nisan 1920\u2019de TBMM ile gerçekleşti.']
];
const SB_KURUM = [
  ['hastane', 'sağlık hizmeti verir', 'Hasta tedavi edilir.'],
  ['okul', 'eğitim hizmeti verir', 'Öğrenciler burada öğrenir.'],
  ['itfaiye', 'yangına müdahale eder', 'Yangında 112 aranır.'],
  ['emniyet', 'güvenliği sağlar', 'Acil durumda 112 aranır.'],
  ['PTT', 'posta hizmeti verir', 'Mektup ve kargo gönderilir.'],
  ['belediye', 'şehir hizmetlerini yürütür', 'Çöp, su ve yol işlerine bakar.'],
  ['nüfus müdürlüğü', 'kimlik işlemlerini yapar', 'Kimlik kartı buradan alınır.'],
  ['kütüphane', 'kitap ödünç verir', 'Okuma alışkanlığını destekler.']
];
const SB_KOMSU = [
  ['Yunanistan', 'batı komşumuzdur', 'Ege Denizi ve Trakya\u2019da sınırımız vardır.'],
  ['Bulgaristan', 'kuzeybatı komşumuzdur', 'Trakya\u2019da sınırımız vardır.'],
  ['Gürcistan', 'kuzeydoğu komşumuzdur', 'Karadeniz kıyısında sınırımız vardır.'],
  ['Ermenistan', 'doğu komşumuzdur', 'Doğu Anadolu\u2019da sınırımız vardır.'],
  ['Azerbaycan (Nahçıvan)', 'doğu komşumuzdur', 'Iğdır üzerinden kısa bir sınırımız vardır.'],
  ['İran', 'doğu komşumuzdur', 'En uzun doğu sınırımızdır.'],
  ['Irak', 'güneydoğu komşumuzdur', 'Güneydoğu Anadolu\u2019da sınırımız vardır.'],
  ['Suriye', 'güney komşumuzdur', 'Güney sınırımızdır.']
];

turEkle('s4Yon', 'SB.4.3.1', function (r) {
  const x = r.pick(SB_YON), y = tekilAl(r.shuffle(SB_YON.filter(function (k) { return k[0] !== x[0]; })).map(function (k) { return k[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 's4yn|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('s4Kroki', 'SB.4.3.2', function (r) {
  const x = r.pick(SB_KROKI), y = tekilAl(r.shuffle(SB_KROKI.filter(function (k) { return k[0] !== x[0]; })).map(function (k) { return k[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 's4kr|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('s4Afet', 'SB.4.3.4', function (r) {
  const x = r.pick(SB_AFET), ters = r() < 0.5;
  if (ters) {
    const y = tekilAl(r.shuffle(SB_AFET.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
    const s = secenekKur(r, x[0], y);
    return { q: 'Hangisi ' + x[1] + '?', gk: 's4af|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
  }
  const y = tekilAl(r.shuffle(SB_AFET.filter(function (a) { return a[2] !== x[2]; })).map(function (a) { return a[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' için doğru bilgi hangisidir?', gk: 's4af2|' + x[0], opts: s.opts, ans: s.ans, uzun: true,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '. ' + x[2] };
});
turEkle('s4Ihtiyac', 'SB.4.5.1', function (r) {
  const x = r.pick(SB_IHTIYAC);
  const s = secenekKur(r, x[1], [x[1] === 'ihtiyaç' ? 'istek' : 'ihtiyaç', 'hizmet', 'üretim']);
  return { q: '"' + x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + '" bir ihtiyaç mıdır, istek midir?', gk: 's4ih|' + x[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' bir ' + trDir(x[1]) + '. ' + x[2] };
});
turEkle('s4Uretim', 'SB.4.5.2', function (r) {
  const x = r.pick(SB_URETIM), y = tekilAl(r.shuffle(SB_URETIM.filter(function (u) { return u[0] !== x[0]; })).map(function (u) { return u[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 's4ur|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('s4Yonetim', 'SB.4.6.1', function (r) {
  const x = r.pick(SB_YONETIM), ters = r() < 0.5;
  if (ters) {
    const y = tekilAl(r.shuffle(SB_YONETIM.filter(function (k) { return k[0] !== x[0]; })).map(function (k) { return k[0]; }), 3);
    const s = secenekKur(r, x[0], y);
    return { q: 'Hangisi ' + x[1] + '?', gk: 's4yo|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
  }
  const y = tekilAl(r.shuffle(SB_YONETIM.filter(function (k) { return k[1] !== x[1]; })).map(function (k) { return k[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0] + ' ne yapar?', gk: 's4yo2|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('s4Kurum', 'SB.4.6.2', function (r) {
  const x = r.pick(SB_KURUM), y = tekilAl(r.shuffle(SB_KURUM.filter(function (k) { return k[0] !== x[0]; })).map(function (k) { return k[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi kurum ' + x[1] + '?', gk: 's4ku|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('s4Komsu', 'SB.4.7.1', function (r) {
  const x = r.pick(SB_KOMSU), y = tekilAl(r.shuffle(SB_KOMSU.filter(function (k) { return k[1] !== x[1]; })).map(function (k) { return k[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi ülke ' + x[1] + '?', gk: 's4ko|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' ' + x[1] + '. ' + x[2] };
});
soruDogruYanlis('s4Dy3', 'SB.4.3.1', 'Yönler, afetler, üretim ve yönetim',
  ['Pusulanın iğnesi kuzeyi gösterir.', 'Güneş doğudan doğar.', 'Kroki kuş bakışı çizilir.',
   'Depremde çök-kapan-tutun yapılır.', 'Su bir ihtiyaçtır.', 'Muhtar seçimle göreve gelir.',
   'TBMM kanun yapar.', 'İran doğu komşumuzdur.'],
  [['Güneş batıdan doğar.', 'Güneş doğudan doğar, batıdan batar.'],
   ['Oyuncak bir ihtiyaçtır.', 'Oyuncak bir istektir; ihtiyaç yaşamak için zorunlu olandır.'],
   ['Vali seçimle göreve gelir.', 'Vali devlet tarafından atanır; muhtar ve belediye başkanı seçimle gelir.'],
   ['Yangında asansör kullanılır.', 'Yangında asansör kullanılmaz; merdivenden alçalarak çıkılır.'],
   ['Yunanistan doğu komşumuzdur.', 'Yunanistan batı komşumuzdur.']]);

konu({ id: 's4-3-2', sinif: 4, ders: 'sos', birim: 2, ad: 'Yön bulma yöntemleri', cikti: 'SB.4.3.1',
  bolumler: ['Ana yönler', 'Pusula ile', 'Doğadan yön bulma'],
  turler: ['s4Yon', 's4Dy3'], bolumTur: [['s4Yon'], ['s4Yon'], ['s4Yon', 's4Dy3']],
  sahneler: [
    sResim(0, 'Ana yönler', [
      ['Dört ana yön vardır: kuzey, güney, doğu, batı.', '🧭', 'Dört yön', 'Ana yönler'],
      ['Güneş doğudan doğar.', '🌅', 'Doğu', 'Gün doğumu'],
      ['Güneş batıdan batar.', '🌇', 'Batı', 'Gün batımı'],
      ['Kuzeyi Kutup Yıldızı gösterir.', '⭐', 'Kuzey', 'Kutup Yıldızı']
    ], ['Dört ana yön: kuzey, güney, doğu ve batı.', 'Ana yönler']),
    sSira(1, 'Pusula ile', [
      ['Pusulayı düz bir yere koy.', '1️⃣', 'Düz zemin', 'Pusula'],
      ['İğnenin durmasını bekle.', '2️⃣', 'Bekle', 'İğne'],
      ['İğnenin kırmızı ucu kuzeyi gösterir.', '3️⃣', 'Kuzey', 'N'],
      ['Kuzeye dönünce sağın doğu, solun batıdır.', '4️⃣', 'Diğer yönler', 'Sağ · sol']
    ], ['Pusula iğnesi her zaman kuzeyi gösterir.', 'Pusula ile yön']),
    sIki(2, 'Doğadan yön bulma', 'Kuzeyi gösterir', 'Güneyi gösterir', [
      ['Doğadaki işaretleri ayıralım.', null, null, 'Kuzey / güney'],
      ['Kutup Yıldızı.', 0, 'Kutup Yıldızı'],
      ['Karınca yuvasının ağzı.', 1, 'Karınca yuvası'],
      ['Ağaçtaki yosun.', 0, 'Yosun'],
      ['Ağacın gür dalları.', 1, 'Gür dallar'],
      ['Kar en geç kuzeyde erir.', 0, 'Kar'],
      ['Mezar taşlarının yönü.', 1, 'Mezar taşı']
    ], ['Doğadaki işaretlerle de yön bulunabilir.', 'Doğadan yön'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['kuzey', 'ana yön'], ['güney', 'ana yön'], ['doğu', 'ana yön'], ['batı', 'ana yön']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' bir ana yöndür.' }); });
      r.shuffle([['pusula', 'araç'], ['Kutup Yıldızı', 'işaret'], ['yosun', 'işaret'], ['karınca yuvası', 'işaret']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' yön bulmaya yarayan bir ' + trDir(x[1]) + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Yön kavramlarını ayır.', gruplar: ['Ana yön', 'Yön bulma aracı'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Ana yön', 'Yön bulma aracı'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Ana yön', 'Yön bulma aracı'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-3-3', sinif: 4, ders: 'sos', birim: 2, ad: 'Kroki ve harita okuma', cikti: 'SB.4.3.2',
  bolumler: ['Kroki nedir?', 'Harita ögeleri', 'Kroki çizelim'],
  turler: ['s4Kroki', 's4Dy3'], bolumTur: [['s4Kroki'], ['s4Kroki'], ['s4Kroki', 's4Dy3']],
  sahneler: [
    sResim(0, 'Kroki nedir?', [
      ['Kroki, bir yerin kuş bakışı kabaca çizimidir.', '🗺️', 'Kroki', 'Kuş bakışı'],
      ['Ölçüsüz çizilir, kabataslaktır.', '✏️', 'Ölçüsüz', 'Kabataslak'],
      ['Okula giden yolu krokiyle anlatabiliriz.', '🏫', 'Örnek', 'Yol tarifi'],
      ['Harita ise ölçekli ve ayrıntılıdır.', '📐', 'Harita', 'Ölçekli']
    ], ['Kroki kabataslak, harita ölçeklidir.', 'Kroki · harita']),
    sResim(1, 'Harita ögeleri', [
      ['Lejant işaretlerin açıklamasıdır.', '🔖', 'Lejant', 'Açıklama'],
      ['Ölçek küçültme oranını gösterir.', '📏', 'Ölçek', 'Oran'],
      ['Yön oku kuzeyi gösterir.', '🧭', 'Yön oku', 'Kuzey'],
      ['Başlık haritanın neyi gösterdiğini söyler.', '🏷️', 'Başlık', 'Konu']
    ], ['Haritada lejant, ölçek, yön oku ve başlık bulunur.', 'Harita ögeleri']),
    sSira(2, 'Kroki çizelim', [
      ['Çizeceğin yeri belirle: sınıfın.', '1️⃣', 'Yer', 'Sınıf'],
      ['Kuzeyi bul ve yön okunu çiz.', '2️⃣', 'Yön', 'Kuzey'],
      ['Büyük eşyaları kuş bakışı yerleştir.', '3️⃣', 'Eşyalar', 'Kuş bakışı'],
      ['İşaretlerin açıklamasını yaz.', '4️⃣', 'Lejant', 'Açıklama']
    ], ['Kroki çizerken yön ve lejant eklenir.', 'Kroki çizme'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['kroki', 'kabataslak'], ['el çizimi', 'kabataslak'], ['yol tarifi çizimi', 'kabataslak']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ölçüsüz ve kabataslaktır.' }); });
      r.shuffle([['harita', 'ölçekli'], ['plan', 'ölçekli'], ['atlas', 'ölçekli']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ölçekli ve ayrıntılıdır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Çizimleri türüne göre ayır.', gruplar: ['Ölçüsüz', 'Ölçekli'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Ölçüsüz', 'Ölçekli'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Ölçüsüz', 'Ölçekli'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-3-4', sinif: 4, ders: 'sos', birim: 2, ad: 'Doğal afetler ve korunma', cikti: 'SB.4.3.4',
  bolumler: ['Afet çeşitleri', 'Depremde ne yapmalı?', 'Afet çantası'],
  turler: ['s4Afet', 's4Dy3'], bolumTur: [['s4Afet'], ['s4Afet'], ['s4Afet', 's4Dy3']],
  sahneler: [
    sResim(0, 'Afet çeşitleri', [
      ['Deprem yer kabuğunun sarsılmasıdır.', '🌍', 'Deprem', 'Sarsıntı'],
      ['Sel suların taşmasıdır.', '🌊', 'Sel', 'Taşma'],
      ['Heyelan toprağın kaymasıdır.', '⛰️', 'Heyelan', 'Kayma'],
      ['Çığ kar kütlesinin kaymasıdır.', '🏔️', 'Çığ', 'Kar']
    ], ['Ülkemizde deprem, sel, heyelan ve çığ görülür.', 'Afet çeşitleri']),
    sSira(1, 'Depremde ne yapmalı?', [
      ['Çök: dizlerinin üstüne çök.', '1️⃣', 'Çök', 'Diz üstü'],
      ['Kapan: başını ve enseni koru.', '2️⃣', 'Kapan', 'Başını koru'],
      ['Tutun: sağlam bir yere tutun.', '3️⃣', 'Tutun', 'Sağlam yer'],
      ['Sarsıntı geçince toplanma alanına git.', '4️⃣', 'Toplanma', 'Güvenli alan']
    ], ['Depremde çök-kapan-tutun yapılır.', 'Çök · kapan · tutun']),
    sIki(2, 'Afet çantasına koyalım mı?', 'Konur', 'Konmaz', [
      ['Malzemeleri ayıralım.', null, null, 'Konur / konmaz'],
      ['Su.', 0, 'Su'],
      ['Oyun konsolu.', 1, 'Konsol'],
      ['El feneri.', 0, 'El feneri'],
      ['Cam bardak.', 1, 'Cam bardak'],
      ['Düdük.', 0, 'Düdük'],
      ['Ağır kitap.', 1, 'Ağır kitap']
    ], ['Afet çantasında su, el feneri, düdük ve ilk yardım malzemesi bulunur.', 'Afet çantası'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(['su', 'el feneri', 'düdük', 'ilk yardım çantası', 'battaniye', 'yedek pil']).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x, grup: 0, neden: x.charAt(0).toLocaleUpperCase('tr') + x.slice(1) + ' afet çantasında bulunmalıdır.' }); });
      r.shuffle(['oyun konsolu', 'cam bardak', 'ağır kitap', 'süs eşyası', 'bozuk pil']).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x, grup: 1, neden: x.charAt(0).toLocaleUpperCase('tr') + x.slice(1) + ' afet çantasına konmaz.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Afet çantası için malzemeleri ayır.', gruplar: ['Konur', 'Konmaz'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Konur', 'Konmaz'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Konur', 'Konmaz'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-5-2', sinif: 4, ders: 'sos', birim: 4, ad: 'İstek mi, ihtiyaç mı?', cikti: 'SB.4.5.1',
  bolumler: ['İhtiyaç', 'İstek', 'Bilinçli tüketici'],
  turler: ['s4Ihtiyac', 's4Uretim', 's4Dy3'], bolumTur: [['s4Ihtiyac'], ['s4Ihtiyac'], ['s4Uretim', 's4Dy3']],
  sahneler: [
    sResim(0, 'İhtiyaç', [
      ['İhtiyaç, yaşamak için zorunlu olandır.', '💧', 'İhtiyaç', 'Zorunlu'],
      ['Su, yiyecek ve barınma ihtiyaçtır.', '🏠', 'Örnek', 'Su · ev'],
      ['Sağlık ve eğitim de ihtiyaçtır.', '🏥', 'Sağlık', 'Eğitim'],
      ['İhtiyaçlar önce karşılanır.', '✅', 'Öncelik', 'Önce ihtiyaç']
    ], ['İhtiyaç yaşamak için zorunlu olandır.', 'İhtiyaç']),
    sResim(1, 'İstek', [
      ['İstek, olmasa da yaşanabilen şeydir.', '🎮', 'İstek', 'Zorunlu değil'],
      ['Oyuncak ve çikolata istektir.', '🍫', 'Örnek', 'Oyuncak'],
      ['İstekler sonsuzdur, kaynak sınırlıdır.', '♾️', 'Sınır', 'Kaynak'],
      ['Bu yüzden seçim yapmalıyız.', '🤔', 'Seçim', 'Öncelik']
    ], ['İstekler sonsuzdur, kaynaklar sınırlıdır.', 'İstek']),
    sSira(2, 'Bilinçli tüketici', [
      ['Önce ihtiyacım mı diye sorarım.', '1️⃣', 'Soru', 'İhtiyaç mı?'],
      ['Fiyatları karşılaştırırım.', '2️⃣', 'Karşılaştır', 'Fiyat'],
      ['Son kullanma tarihine bakarım.', '3️⃣', 'Tarih', 'SKT'],
      ['Fişimi alırım ve saklarım.', '4️⃣', 'Fiş', 'Belge']
    ], ['Bilinçli tüketici ihtiyacına göre alışveriş yapar.', 'Bilinçli tüketici'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(SB_IHTIYAC.filter(function (x) { return x[1] === 'ihtiyaç'; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' bir ihtiyaçtır. ' + x[2] }); });
      r.shuffle(SB_IHTIYAC.filter(function (x) { return x[1] === 'istek'; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' bir istektir. ' + x[2] }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'İstek ve ihtiyaçları ayır.', gruplar: ['İhtiyaç', 'İstek'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['İhtiyaç', 'İstek'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['İhtiyaç', 'İstek'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-5-3', sinif: 4, ders: 'sos', birim: 4, ad: 'Üretimden tüketime', cikti: 'SB.4.5.2',
  bolumler: ['Üretim', 'Dağıtım', 'Tüketim ve tasarruf'],
  turler: ['s4Uretim', 's4Dy3'], bolumTur: [['s4Uretim'], ['s4Uretim'], ['s4Uretim', 's4Dy3']],
  sahneler: [
    sSira(0, 'Ekmeğin yolculuğu', [
      ['Çiftçi buğdayı eker ve hasat eder.', '1️⃣', 'Üretim', 'Çiftçi'],
      ['Değirmen buğdayı un yapar.', '2️⃣', 'İşleme', 'Un'],
      ['Kamyon unu fırına taşır.', '3️⃣', 'Dağıtım', 'Taşıma'],
      ['Fırıncı ekmeği pişirir.', '4️⃣', 'Üretim', 'Fırın'],
      ['Biz ekmeği satın alıp yeriz.', '5️⃣', 'Tüketim', 'Tüketici']
    ], ['Üretimden tüketime uzun bir yolculuk vardır.', 'Ekmeğin yolculuğu']),
    sResim(1, 'Dağıtım', [
      ['Dağıtım, ürünü tüketiciye ulaştırmaktır.', '🚚', 'Dağıtım', 'Ulaştırma'],
      ['Kamyon, tren ve gemiyle taşınır.', '🚢', 'Araçlar', 'Taşıma'],
      ['Depolarda saklanır.', '🏭', 'Depo', 'Saklama'],
      ['Marketlerde satışa sunulur.', '🏪', 'Market', 'Satış']
    ], ['Dağıtım, ürünü üreticiden tüketiciye ulaştırır.', 'Dağıtım']),
    sIki(2, 'Tasarruf mu, israf mı?', 'Tasarruf', 'İsraf', [
      ['Davranışları ayıralım.', null, null, 'Tasarruf / israf'],
      ['Alışveriş listesi yapmak.', 0, 'Liste'],
      ['Yemeği çöpe atmak.', 1, 'Çöp'],
      ['Gereksiz ışığı söndürmek.', 0, 'Işık'],
      ['İhtiyacı olmayanı almak.', 1, 'Gereksiz alım'],
      ['Fiş almak ve saklamak.', 0, 'Fiş'],
      ['Musluğu açık bırakmak.', 1, 'Musluk']
    ], ['Tasarruf kaynakları korur.', 'Tasarruf · israf'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['çiftçinin buğday yetiştirmesi', 'üretim'], ['fırıncının ekmek pişirmesi', 'üretim'], ['terzinin elbise dikmesi', 'üretim']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: 'Bu bir ' + x[1] + ' işidir.' }); });
      r.shuffle([['ekmeğin yenmesi', 'tüketim'], ['suyun içilmesi', 'tüketim'], ['kıyafetin giyilmesi', 'tüketim']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: 'Bu bir ' + x[1] + ' işidir.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Olayları üretim ve tüketim olarak ayır.', gruplar: ['Üretim', 'Tüketim'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Üretim', 'Tüketim'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Üretim', 'Tüketim'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-6-2', sinif: 4, ders: 'sos', birim: 5, ad: 'Yönetim birimleri ve millî egemenlik', cikti: 'SB.4.6.1',
  bolumler: ['Yerel yönetim', 'TBMM ve millî egemenlik', 'Seçim'],
  turler: ['s4Yonetim', 's4Dy3'], bolumTur: [['s4Yonetim'], ['s4Yonetim'], ['s4Yonetim', 's4Dy3']],
  sahneler: [
    sResim(0, 'Yerel yönetim', [
      ['Muhtar mahalleyi ya da köyü yönetir.', '🏘️', 'Muhtar', 'Mahalle'],
      ['Belediye başkanı şehri yönetir.', '🏛️', 'Belediye', 'Şehir'],
      ['Kaymakam ilçenin yöneticisidir.', '🏢', 'Kaymakam', 'İlçe'],
      ['Vali ilin yöneticisidir.', '🏙️', 'Vali', 'İl']
    ], ['Yerel yönetimde muhtar, belediye başkanı, kaymakam ve vali görev yapar.', 'Yerel yönetim']),
    sResim(1, 'TBMM ve millî egemenlik', [
      ['TBMM 23 Nisan 1920\u2019de açıldı.', '🏛️', 'TBMM', '1920'],
      ['Millî egemenlik millete aittir.', '🇹🇷', 'Egemenlik', 'Millet'],
      ['Milletvekilleri milleti temsil eder.', '👥', 'Milletvekili', 'Temsil'],
      ['TBMM kanun yapar.', '📜', 'Kanun', 'Meclis']
    ], ['Yönetme yetkisi millete aittir; TBMM bunu temsil eder.', 'Millî egemenlik']),
    sIki(2, 'Seçimle mi, atamayla mı?', 'Seçimle gelir', 'Atamayla gelir', [
      ['Görevlileri ayıralım.', null, null, 'Seçim / atama'],
      ['Muhtar.', 0, 'Muhtar'],
      ['Vali.', 1, 'Vali'],
      ['Belediye başkanı.', 0, 'Belediye başkanı'],
      ['Kaymakam.', 1, 'Kaymakam'],
      ['Milletvekili.', 0, 'Milletvekili'],
      ['Okul müdürü.', 1, 'Müdür']
    ], ['Bazı görevliler seçimle, bazıları atamayla gelir.', 'Seçim · atama'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['muhtar', 'seçim'], ['belediye başkanı', 'seçim'], ['milletvekili', 'seçim'], ['cumhurbaşkanı', 'seçim']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' seçimle göreve gelir.' }); });
      r.shuffle([['vali', 'atama'], ['kaymakam', 'atama'], ['okul müdürü', 'atama']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' atamayla göreve gelir.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Görevlileri göreve geliş biçimine göre ayır.', gruplar: ['Seçimle', 'Atamayla'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Seçimle', 'Atamayla'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Seçimle', 'Atamayla'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-6-3', sinif: 4, ders: 'sos', birim: 5, ad: 'Kurumlar ve görevleri', cikti: 'SB.4.6.2',
  bolumler: ['Kurumlar', 'Acil numaralar', 'Hangi kuruma?'],
  turler: ['s4Kurum', 's4Dy3'], bolumTur: [['s4Kurum'], ['s4Kurum'], ['s4Kurum', 's4Dy3']],
  sahneler: [
    sResim(0, 'Kurumlar', [
      ['Hastane sağlık hizmeti verir.', '🏥', 'Hastane', 'Sağlık'],
      ['Okul eğitim hizmeti verir.', '🏫', 'Okul', 'Eğitim'],
      ['İtfaiye yangına müdahale eder.', '🚒', 'İtfaiye', 'Yangın'],
      ['PTT posta hizmeti verir.', '📮', 'PTT', 'Posta']
    ], ['Her kurumun ayrı bir görevi vardır.', 'Kurumlar']),
    sResim(1, 'Acil numaralar', [
      ['112 acil çağrı merkezidir.', '🚑', '112', 'Acil'],
      ['Yangında 112 aranır, itfaiye gelir.', '🚒', '112', 'İtfaiye'],
      ['Güvenlik gerektiğinde 112 aranır, polis gelir.', '🚓', '112', 'Polis'],
      ['Acil numaralar şaka için aranmaz.', '⚠️', 'Uyarı', 'Şaka yok']
    ], ['Acil durumda doğru numara aranır.', 'Acil numaralar']),
    sIki(2, 'Hangi kuruma gidilir?', 'Sağlık · güvenlik', 'Belge · posta', [
      ['Durumları ayıralım.', null, null, 'Kurum seçimi'],
      ['Ateşin çıktı.', 0, 'Hastane'],
      ['Kimlik kartı çıkaracaksın.', 1, 'Nüfus md.'],
      ['Evde yangın çıktı.', 0, 'İtfaiye'],
      ['Kargo göndereceksin.', 1, 'PTT'],
      ['Kaybolan eşyayı bildireceksin.', 0, 'Emniyet'],
      ['Kitap ödünç alacaksın.', 1, 'Kütüphane']
    ], ['Her ihtiyaç için doğru kuruma başvururuz.', 'Kurum seçimi'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['hastane', 'sağlık'], ['sağlık ocağı', 'sağlık'], ['eczane', 'sağlık']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' sağlık alanında hizmet verir.' }); });
      r.shuffle([['itfaiye', 'güvenlik'], ['emniyet', 'güvenlik'], ['jandarma', 'güvenlik']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' güvenlik alanında hizmet verir.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Kurumları hizmet alanına göre ayır.', gruplar: ['Sağlık', 'Güvenlik'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Sağlık', 'Güvenlik'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Sağlık', 'Güvenlik'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-7-2', sinif: 4, ders: 'sos', birim: 6, ad: 'Komşu ülkelerimiz', cikti: 'SB.4.7.1',
  bolumler: ['Komşularımız', 'Hangi yönde?', 'Ortak mirasımız'],
  turler: ['s4Komsu', 's4Dy3'], bolumTur: [['s4Komsu'], ['s4Komsu'], ['s4Komsu', 's4Dy3']],
  sahneler: [
    sResim(0, 'Komşularımız', [
      ['Türkiye\u2019nin sekiz komşusu vardır.', '🗺️', 'Sekiz komşu', 'Sınır'],
      ['Batıda Yunanistan ve Bulgaristan.', '⬅️', 'Batı', 'Yunanistan · Bulgaristan'],
      ['Doğuda Gürcistan, Ermenistan, Azerbaycan ve İran.', '➡️', 'Doğu', 'Dört komşu'],
      ['Güneyde Irak ve Suriye.', '⬇️', 'Güney', 'Irak · Suriye']
    ], ['Türkiye\u2019nin sekiz komşu ülkesi vardır.', 'Komşularımız']),
    sIki(1, 'Hangi yönde?', 'Batıda', 'Doğuda', [
      ['Komşuları ayıralım.', null, null, 'Batı / doğu'],
      ['Yunanistan.', 0, 'Yunanistan'],
      ['İran.', 1, 'İran'],
      ['Bulgaristan.', 0, 'Bulgaristan'],
      ['Ermenistan.', 1, 'Ermenistan'],
      ['Ege Denizi kıyısı.', 0, 'Ege'],
      ['Gürcistan.', 1, 'Gürcistan']
    ], ['Komşularımızı yönlerine göre tanırız.', 'Yönler']),
    sResim(2, 'Ortak mirasımız', [
      ['Komşu ülkelerle ortak tarihimiz vardır.', '🏛️', 'Tarih', 'Ortak'],
      ['Benzer yemekler ve müzikler paylaşırız.', '🍲', 'Kültür', 'Benzerlik'],
      ['Turizm iki ülkeyi de tanıtır.', '✈️', 'Turizm', 'Tanıtım'],
      ['İyi komşuluk barışı güçlendirir.', '🤝', 'Barış', 'Komşuluk']
    ], ['Komşularımızla ortak kültürel mirasımız vardır.', 'Ortak miras'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(SB_KOMSU.filter(function (k) { return /bat/.test(k[1]); })).slice(0, 2)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0] + ' ' + x[1] + '.' }); });
      l.push({ ad: 'Ege Denizi', grup: 0, neden: 'Ege Denizi batımızdadır.' });
      r.shuffle(SB_KOMSU.filter(function (k) { return /doğu/.test(k[1]); })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0] + ' ' + x[1] + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Komşularımızı yönüne göre ayır.', gruplar: ['Batıda', 'Doğuda'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Batıda', 'Doğuda'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Batıda', 'Doğuda'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
