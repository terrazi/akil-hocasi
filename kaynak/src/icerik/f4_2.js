/* ===== 4. sınıf Fen Bilimleri · 4-7. Üniteler ===== */
const MADDE4 = [
  ['demir', 'katı', 'sert', 'batar'], ['tahta', 'katı', 'esnek değil', 'yüzer'], ['sünger', 'katı', 'esnek', 'yüzer'],
  ['cam', 'katı', 'kırılgan', 'batar'], ['plastik', 'katı', 'esnek', 'yüzer'], ['taş', 'katı', 'sert', 'batar'],
  ['lastik', 'katı', 'esnek', 'yüzer'], ['buz', 'katı', 'kırılgan', 'yüzer'],
  ['su', 'sıvı', 'akışkan', '-'], ['süt', 'sıvı', 'akışkan', '-'], ['zeytinyağı', 'sıvı', 'akışkan', '-'],
  ['hava', 'gaz', 'yayılır', '-'], ['su buharı', 'gaz', 'yayılır', '-'], ['doğal gaz', 'gaz', 'yayılır', '-']
];
const HAL_DEGISIM = [
  ['erime', 'katı → sıvı', 'Buzun suya dönüşmesi'], ['donma', 'sıvı → katı', 'Suyun buz tutması'],
  ['buharlaşma', 'sıvı → gaz', 'Çamaşırın kuruması'], ['yoğuşma', 'gaz → sıvı', 'Cam üzerinde buğu oluşması'],
  ['kaynama', 'sıvı → gaz', 'Suyun 100 derecede kaynaması'], ['süblimleşme', 'katı → gaz', 'Naftalinin yok olması']
];
const AYDINLATMA = [
  ['mum', 'geçmişte', 'Az ışık verir, yangın riski taşır.'],
  ['gaz lambası', 'geçmişte', 'İs ve koku çıkarır.'],
  ['ampul', 'günümüzde', 'Elektrikle çalışır, güvenlidir.'],
  ['LED lamba', 'günümüzde', 'Az enerjiyle çok ışık verir.'],
  ['floresan lamba', 'günümüzde', 'Tasarrufludur.'],
  ['meşale', 'geçmişte', 'Taşınabilir ama tehlikelidir.']
];
const ISIK_KIRLILIK = [
  ['Gereksiz yere açık bırakılan sokak lambaları', 'ışık kirliliği', 'Gökyüzünü aydınlatıp yıldızları görmemizi engeller.'],
  ['Yüksek sesle çalan müzik', 'ses kirliliği', 'İşitme sağlığını bozar, dikkati dağıtır.'],
  ['Gece gökyüzüne yönelen güçlü projektörler', 'ışık kirliliği', 'Hayvanların yaşamını da etkiler.'],
  ['Araç kornalarının gereksiz kullanımı', 'ses kirliliği', 'Trafikte gürültüyü artırır.'],
  ['Reklam panolarının aşırı aydınlatılması', 'ışık kirliliği', 'Enerji israfına yol açar.'],
  ['İnşaat makinelerinin gürültüsü', 'ses kirliliği', 'Çevredekileri rahatsız eder.']
];
const CEVRE_SORUN = [
  ['hava kirliliği', 'Fabrika ve araç dumanları', 'Toplu taşıma kullanmak, filtre takmak'],
  ['su kirliliği', 'Atıkların derelere dökülmesi', 'Atık suları arıtmak'],
  ['toprak kirliliği', 'Çöplerin gelişigüzel atılması', 'Geri dönüşüm yapmak'],
  ['erozyon', 'Bitki örtüsünün yok olması', 'Ağaç dikmek, teraslama yapmak'],
  ['gürültü kirliliği', 'Yüksek sesli araç ve makineler', 'Ses yalıtımı, kurallara uymak'],
  ['orman yangını', 'Dikkatsizlik ve ateş yakmak', 'Ormanda ateş yakmamak, 177\u2019yi aramak']
];
const DEVRE = [
  ['pil', 'devreye enerji sağlar', '🔋'], ['ampul', 'ışık verir', '💡'], ['kablo', 'elektriği iletir', '🔌'],
  ['anahtar', 'devreyi açıp kapatır', '🎚️'], ['duy', 'ampulü tutar ve bağlar', '🔆'], ['pil yatağı', 'pili tutar', '📦']
];
const ILETKEN = [['bakır tel', 'iletken'], ['demir çivi', 'iletken'], ['alüminyum folyo', 'iletken'], ['su', 'iletken'],
  ['çelik kaşık', 'iletken'], ['plastik cetvel', 'yalıtkan'], ['tahta çubuk', 'yalıtkan'], ['cam bardak', 'yalıtkan'],
  ['lastik eldiven', 'yalıtkan'], ['kâğıt', 'yalıtkan'], ['kumaş', 'yalıtkan'], ['porselen', 'yalıtkan']];

turEkle('f4Madde', 'FEN.4.4.1', function (r) {
  const h = r.pick(['katı', 'sıvı', 'gaz']), x = r.pick(MADDE4.filter(function (m) { return m[1] === h; }));
  const y = tekilAl(r.shuffle(MADDE4.filter(function (m) { return m[1] !== h; })).map(function (m) { return m[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + h + ' hâldedir?', gk: 'f4md|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + h + ' hâldedir.' };
});
turEkle('f4Yuzme', 'FEN.4.4.2', function (r) {
  const yuz = r() < 0.5, l = MADDE4.filter(function (m) { return m[3] === (yuz ? 'yüzer' : 'batar'); });
  const x = r.pick(l), y = tekilAl(r.shuffle(MADDE4.filter(function (m) { return m[3] === (yuz ? 'batar' : 'yüzer'); })).map(function (m) { return m[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Suya bırakıldığında hangisi ' + (yuz ? 'YÜZER' : 'BATAR') + '?', gk: 'f4yz|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' suda ' + x[3] + '. Suya göre daha ' + (yuz ? 'hafif' : 'ağır') + ' olan cisimler ' + x[3] + '.' };
});
turEkle('f4HalDegisim', 'FEN.4.4.3', function (r) {
  const x = r.pick(HAL_DEGISIM), y = tekilAl(r.shuffle(HAL_DEGISIM.filter(function (h) { return h[0] !== x[0]; })).map(function (h) { return h[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[2] + '" olayı hangi hâl değişimidir?', gk: 'f4hd|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[2] + ': ' + x[0] + ' (' + x[1] + ').' };
});
turEkle('f4Aydinlatma', 'FEN.4.5.1', function (r) {
  const gecmis = r() < 0.5;
  const x = r.pick(AYDINLATMA.filter(function (a) { return a[1] === (gecmis ? 'geçmişte' : 'günümüzde'); }));
  const y = tekilAl(r.shuffle(AYDINLATMA.filter(function (a) { return a[1] !== x[1]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + (gecmis ? 'geçmişte' : 'günümüzde') + ' kullanılan bir aydınlatma aracıdır?', gk: 'f4ay|' + x[0] + '|' + y[0],
    opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + ' kullanılmıştır. ' + x[2] };
});
turEkle('f4Kirlilik', 'FEN.4.5.2', function (r) {
  const x = r.pick(ISIK_KIRLILIK), s = secenekKur(r, x[1], ['ışık kirliliği', 'ses kirliliği', 'hava kirliliği', 'su kirliliği'].filter(function (k) { return k !== x[1]; }).slice(0, 3));
  return { q: '"' + x[0] + '" hangi kirliliğe yol açar?', gk: 'f4kl|' + x[0] + '|' + s.opts[0], opts: s.opts, ans: s.ans, why: x[0] + ' → ' + x[1] + '. ' + x[2], uzun: true };
});
turEkle('f4Cevre', 'FEN.4.6.1', function (r) {
  const x = r.pick(CEVRE_SORUN), tip = r.int(0, 1);
  if (tip === 0) {
    const y = tekilAl(r.shuffle(CEVRE_SORUN.filter(function (c) { return c[0] !== x[0]; })).map(function (c) { return c[0]; }), 3);
    const s = secenekKur(r, x[0], y);
    return { q: '"' + x[1] + '" hangi çevre sorununa yol açar?', gk: 'f4cv0|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[1] + ' → ' + x[0] + '. Çözüm: ' + x[2] + '.', uzun: true };
  }
  const y = tekilAl(r.shuffle(CEVRE_SORUN.filter(function (c) { return c[2] !== x[2]; })).map(function (c) { return c[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' için hangi çözüm uygundur?', gk: 'f4cv1|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0] + ' sorununun çözümü: ' + x[2] + '. Nedeni: ' + x[1] + '.', uzun: true };
});
turEkle('f4Devre', 'FEN.4.7.1', function (r) {
  const x = r.pick(DEVRE), y = tekilAl(r.shuffle(DEVRE.filter(function (d) { return d[0] !== x[0]; })).map(function (d) { return d[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Basit elektrik devresinde hangi eleman ' + x[1] + '?', gk: 'f4dv|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[2] + ' ' + x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' devrede ' + x[1] + '.' };
});
turEkle('f4Iletken', 'FEN.4.7.2', function (r) {
  const ilet = r() < 0.5;
  const x = r.pick(ILETKEN.filter(function (i) { return i[1] === (ilet ? 'iletken' : 'yalıtkan'); }));
  const y = tekilAl(r.shuffle(ILETKEN.filter(function (i) { return i[1] !== x[1]; })).map(function (i) { return i[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi elektriği ' + (ilet ? 'İLETİR' : 'İLETMEZ') + '?', gk: 'f4il|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' bir ' + trDir(x[1]) + '. ' + (ilet ? 'Metaller ve su elektriği iletir.' : 'Plastik, tahta, cam ve kumaş elektriği iletmez.') };
});
soruDogruYanlis('f4Dy2', 'FEN.4.4.1', 'Madde, ışık, çevre ve elektrik',
  ['Maddeler katı, sıvı ve gaz hâlde bulunur.', 'Buzun erimesi katıdan sıvıya geçiştir.', 'LED lambalar az enerjiyle çok ışık verir.',
   'Gereksiz ışık kullanımı ışık kirliliğine yol açar.', 'Basit bir elektrik devresinde pil, ampul ve kablo bulunur.',
   'Metaller elektriği iletir.', 'Erozyonu önlemek için ağaç dikilir.'],
  [['Plastik elektriği iletir.', 'Plastik yalıtkandır; elektriği iletmez.'],
   ['Suyun buharlaşması gazdan sıvıya geçiştir.', 'Buharlaşma sıvıdan gaza geçiştir.'],
   ['Mum günümüzün en verimli aydınlatma aracıdır.', 'Günümüzde LED lambalar çok daha verimlidir.'],
   ['Gürültü kirliliği sağlığımızı etkilemez.', 'Gürültü işitme sağlığını ve dikkati olumsuz etkiler.']]);

konu({ id: 'f4-4-1', sinif: 4, ders: 'fen', birim: 3, ad: 'Maddenin özellikleri ve hâl değişimi', cikti: 'FEN.4.4.1 · FEN.4.4.3',
  bolumler: ['Maddenin hâlleri', 'Yüzme ve batma', 'Hâl değişimi'],
  turler: ['f4Madde', 'f4Yuzme', 'f4HalDegisim', 'f4Dy2'], bolumTur: [['f4Madde'], ['f4Yuzme'], ['f4HalDegisim', 'f4Dy2']],
  sahneler: [
    sResim(0, 'Maddenin hâlleri', [
      ['Merhaba! Maddeler katı, sıvı ve gaz hâlde bulunur.', '🧊', 'Üç hâl', 'Katı · sıvı · gaz'],
      ['Katıların belirli şekli ve hacmi vardır.', '🪵', 'Katı', 'Şekli belli'],
      ['Sıvılar bulundukları kabın şeklini alır.', '💧', 'Sıvı', 'Kabın şekli'],
      ['Gazlar bulundukları kabın her yerini doldurur.', '💨', 'Gaz', 'Her yeri doldurur']
    ], ['Maddeler üç hâlde bulunur.', 'Maddenin hâlleri']),
    sIki(1, 'Yüzer mi, batar mı?', 'Yüzer', 'Batar', [
      ['Suya bırakılan cisimler yüzebilir ya da batabilir.', null, null, 'Yüzme / batma'],
      ['Tahta parçası.', 0, 'Tahta'],
      ['Demir çivi.', 1, 'Demir'],
      ['Plastik kapak.', 0, 'Plastik'],
      ['Cam bilye.', 1, 'Cam'],
      ['Buz parçası.', 0, 'Buz'],
      ['Taş.', 1, 'Taş']
    ], ['Sudan hafif cisimler yüzer, ağır olanlar batar.', 'Yüzme · batma']),
    sSira(2, 'Hâl değişimi', [
      ['Erime: katı → sıvı (buzun erimesi)', '🧊', 'Erime', 'Katı → sıvı'],
      ['Donma: sıvı → katı (suyun donması)', '❄️', 'Donma', 'Sıvı → katı'],
      ['Buharlaşma: sıvı → gaz (çamaşırın kuruması)', '💨', 'Buharlaşma', 'Sıvı → gaz'],
      ['Yoğuşma: gaz → sıvı (camda buğu)', '🌫️', 'Yoğuşma', 'Gaz → sıvı']
    ], ['Maddeler ısı alıp vererek hâl değiştirir.', 'Hâl değişimi'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(HAL_DEGISIM).slice(0, 4).map(function (x) { return [x[0], x[1]]; }); };
    return [
      { yonerge: 'Hâl değişimlerini eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-5-1', sinif: 4, ders: 'fen', birim: 4, ad: 'Aydınlatma teknolojileri, ışık ve ses kirliliği', cikti: 'FEN.4.5.1 · FEN.4.5.2',
  bolumler: ['Geçmişten bugüne', 'Işık kirliliği', 'Ses kirliliği'],
  turler: ['f4Aydinlatma', 'f4Kirlilik', 'f4Dy2'], bolumTur: [['f4Aydinlatma'], ['f4Kirlilik'], ['f4Kirlilik', 'f4Dy2']],
  sahneler: [
    sResim(0, 'Geçmişten bugüne aydınlatma', [
      ['Merhaba! İnsanlar önce ateş ve meşaleyle aydınlandı.', '🔥', 'Meşale', 'İlk araçlar'],
      ['Sonra mum ve gaz lambası kullanıldı.', '🕯️', 'Mum', 'Gaz lambası'],
      ['Elektriğin bulunmasıyla ampul kullanılmaya başlandı.', '💡', 'Ampul', 'Elektrik'],
      ['Bugün az enerjiyle çok ışık veren LED lambalar kullanılıyor.', '🔆', 'LED', 'Tasarruflu']
    ], ['Aydınlatma araçları zamanla gelişmiştir.', 'Aydınlatma']),
    sIki(1, 'Hangi kirlilik?', 'Işık kirliliği', 'Ses kirliliği', [
      ['Gereksiz ışık ve gürültü çevremizi kirletir.', null, null, 'Işık / ses'],
      ['Gece gökyüzüne yönelen projektörler.', 0, 'Projektör'],
      ['Yüksek sesle çalan müzik.', 1, 'Müzik'],
      ['Gereksiz yanan sokak lambaları.', 0, 'Sokak lambası'],
      ['Gereksiz korna çalmak.', 1, 'Korna'],
      ['Aşırı aydınlatılan reklam panoları.', 0, 'Reklam panosu'],
      ['İnşaat makinelerinin gürültüsü.', 1, 'İnşaat']
    ], ['Işık ve ses kirliliği yaşamı olumsuz etkiler.', 'Kirlilik']),
    sKart(2, 'Nasıl azaltırız?', [
      ['Gereksiz lambaları söndürelim.', 'Işığı azalt'],
      ['Aydınlatmayı yukarı değil aşağı yönlendirelim.', 'Yönlendirme'],
      ['Müziği kısık sesle dinleyelim.', 'Sesi kıs'],
      ['Gereksiz korna çalmayalım.', 'Korna yok']
    ], ['Küçük davranışlar kirliliği azaltır.', 'Çözüm'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      ['ışık kirliliği', 'ses kirliliği'].forEach(function (k, i) {
        r.shuffle(ISIK_KIRLILIK.filter(function (x) { return x[1] === k; })).slice(0, 3).forEach(function (x) { l.push({ ad: x[0].slice(0, 36), grup: i, neden: x[2] }); });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Hangi kirliliğe yol açar? Ayır.', gruplar: ['Işık kirliliği', 'Ses kirliliği'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Işık kirliliği', 'Ses kirliliği'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Işık kirliliği', 'Ses kirliliği'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-6-1', sinif: 4, ders: 'fen', birim: 5, ad: 'İnsan ve çevre', cikti: 'FEN.4.6.1',
  bolumler: ['Çevre sorunları', 'Nedenleri', 'Çözümler'],
  turler: ['f4Cevre', 'f4Dy2'], bolumTur: [['f4Cevre'], ['f4Cevre'], ['f4Cevre', 'f4Dy2']],
  sahneler: [
    sResim(0, 'Çevre sorunları', [
      ['Merhaba! İnsan faaliyetleri çevreyi olumsuz etkileyebilir.', '🌍', 'Çevre', 'Etkimiz var'],
      ['Hava, su ve toprak kirliliği en yaygın sorunlardır.', '🏭', 'Kirlilik', 'Hava · su · toprak'],
      ['Erozyon, verimli toprağın taşınıp gitmesidir.', '⛰️', 'Erozyon', 'Toprak kaybı'],
      ['Orman yangınları doğaya büyük zarar verir.', '🔥', 'Yangın', 'Ormanlar']
    ], ['Çevre sorunlarının başlıca nedeni insandır.', 'Çevre sorunları']),
    sSira(1, 'Nedenleri', [
      ['Fabrika ve araç dumanları havayı kirletir.', '🏭', 'Hava', 'Duman'],
      ['Atıkların derelere dökülmesi suyu kirletir.', '🏞️', 'Su', 'Atık'],
      ['Çöplerin gelişigüzel atılması toprağı kirletir.', '🗑️', 'Toprak', 'Çöp'],
      ['Bitki örtüsünün yok olması erozyona yol açar.', '🌳', 'Erozyon', 'Bitki örtüsü']
    ], ['Her sorunun bir nedeni vardır.', 'Nedenler']),
    sKart(2, 'Çözümler', [
      ['Toplu taşıma kullanalım, yürüyelim.', 'Hava'],
      ['Atık suları arıtalım, dereleri koruyalım.', 'Su'],
      ['Geri dönüşüm yapalım, çöpü ayıralım.', 'Toprak'],
      ['Ağaç dikelim, ormanda ateş yakmayalım.', 'Orman']
    ], ['Çözüm bizim elimizde.', 'Çözümler'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(CEVRE_SORUN).slice(0, 4).map(function (x) { return [x[0], x[2].slice(0, 30)]; }); };
    return [
      { yonerge: 'Çevre sorunlarını çözümleriyle eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-7-1', sinif: 4, ders: 'fen', birim: 6, ad: 'Basit elektrik devreleri', cikti: 'FEN.4.7.1 · FEN.4.7.2',
  bolumler: ['Devre elemanları', 'Devreyi kuralım', 'İletken ve yalıtkan'],
  turler: ['f4Devre', 'f4Iletken', 'f4Dy2'], bolumTur: [['f4Devre'], ['f4Devre'], ['f4Iletken', 'f4Dy2']],
  sahneler: [
    sResim(0, 'Devre elemanları', [
      ['Merhaba! Basit bir elektrik devresinde pil, ampul, kablo ve anahtar bulunur.', '🔋', 'Devre', 'Dört eleman'],
      ['Pil devreye enerji sağlar.', '🔋', 'Pil', 'Enerji kaynağı'],
      ['Ampul ışık verir.', '💡', 'Ampul', 'Işık'],
      ['Anahtar devreyi açıp kapatır.', '🎚️', 'Anahtar', 'Aç-kapa']
    ], ['Devre elemanlarının ayrı görevleri vardır.', 'Devre elemanları']),
    sSira(1, 'Devreyi kuralım', [
      ['Pili pil yatağına yerleştir.', '1️⃣', 'Pil', 'Yerleştir'],
      ['Ampulü duya tak.', '2️⃣', 'Ampul', 'Duya tak'],
      ['Kabloları pil ve duy arasına bağla.', '3️⃣', 'Kablo', 'Bağla'],
      ['Anahtarı kapatınca devre tamamlanır, ampul yanar.', '4️⃣', 'Anahtar', 'Ampul yanar']
    ], ['Devre tamamlanınca ampul yanar.', 'Devre kurma']),
    sIki(2, 'İletken mi, yalıtkan mı?', 'İletken', 'Yalıtkan', [
      ['Bazı maddeler elektriği iletir, bazıları iletmez.', null, null, 'İletken / yalıtkan'],
      ['Bakır tel.', 0, 'Bakır'],
      ['Plastik cetvel.', 1, 'Plastik'],
      ['Demir çivi.', 0, 'Demir'],
      ['Tahta çubuk.', 1, 'Tahta'],
      ['Alüminyum folyo.', 0, 'Alüminyum'],
      ['Cam bardak.', 1, 'Cam']
    ], ['Metaller iletken, plastik ve tahta yalıtkandır.', 'İletken · yalıtkan'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      ['iletken', 'yalıtkan'].forEach(function (k, i) {
        r.shuffle(ILETKEN.filter(function (x) { return x[1] === k; })).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: i, neden: x[0] + ' bir ' + trDir(k) + '.' }); });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Maddeleri iletken ve yalıtkan olarak ayır.', gruplar: ['İletken', 'Yalıtkan'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['İletken', 'Yalıtkan'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['İletken', 'Yalıtkan'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
