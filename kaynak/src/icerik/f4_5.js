/* ===== 4. sınıf Fen Bilimleri · 4-7. ünitelerin ek konuları ===== */

const F4_OZELLIK = [
  ['sertlik', 'çizilmeye direnen maddelerin özelliğidir', 'Elmas çok serttir, tebeşir yumuşaktır.'],
  ['esneklik', 'çekildiğinde uzayıp bırakılınca eski hâline dönmedir', 'Lastik esnek, cam esnek değildir.'],
  ['kırılganlık', 'kolay kırılan maddelerin özelliğidir', 'Cam kırılgandır, plastik kırılgan değildir.'],
  ['saydamlık', 'arkasını gösteren maddelerin özelliğidir', 'Cam saydam, tahta saydam değildir.'],
  ['pürüzlülük', 'yüzeyi engebeli olan maddelerin özelliğidir', 'Zımpara pürüzlü, cam düzgündür.'],
  ['yüzme', 'suda batmayıp üstte kalmadır', 'Tahta suda yüzer, demir batar.'],
  ['batma', 'suda dibe inmedir', 'Taş ve demir suda batar.'],
  ['mıknatıstan etkilenme', 'mıknatısın çektiği maddelerin özelliğidir', 'Demir mıknatıstan etkilenir, plastik etkilenmez.']
];
const F4_HAL = [
  ['erime', 'katıdan sıvıya', 'Buzun suya dönüşmesi erimedir.'],
  ['donma', 'sıvıdan katıya', 'Suyun buz olması donmadır.'],
  ['buharlaşma', 'sıvıdan gaza', 'Çaydanlıktaki suyun buhar olması buharlaşmadır.'],
  ['yoğuşma', 'gazdan sıvıya', 'Cam üzerinde biriken su damlaları yoğuşmadır.'],
  ['kaynama', 'sıvının her yerinden buharlaşması', 'Su 100 derecede kaynar.'],
  ['süblimleşme', 'katıdan doğrudan gaza', 'Naftalinin kokusunun yayılması süblimleşmedir.']
];
const F4_AYIR = [
  ['eleme', 'un ile bulgur', 'Tanecik büyüklükleri farklı olan katılar elekle ayrılır.'],
  ['süzme', 'su ile kum', 'Suda çözünmeyen katılar süzgeçle ayrılır.'],
  ['mıknatısla ayırma', 'demir tozu ile kum', 'Mıknatıs demir tozunu çeker.'],
  ['buharlaştırma', 'tuzlu su', 'Su buharlaşınca tuz geride kalır.'],
  ['yüzdürme', 'talaş ile çakıl', 'Suda yüzen madde üstte toplanır.'],
  ['elle ayıklama', 'fasulye ile taş', 'Büyük ve görünür parçalar elle ayrılır.']
];
const F4_AYDINLATMA = [
  ['meşale', 'en eski aydınlatma aracıdır', 'Ateşle aydınlatma en eski yöntemdir.'],
  ['mum', 'eriyen bir fitille yanar', 'Elektrikten önce yaygın kullanılırdı.'],
  ['gaz lambası', 'gazyağıyla yanar', 'Elektrik gelmeden önce evleri aydınlatırdı.'],
  ['ampul', 'elektrikle ışık verir', 'Edison\u2019ın geliştirdiği ampul aydınlatmayı değiştirdi.'],
  ['floresan lamba', 'ampulden daha az enerji harcar', 'Uzun tüp biçimindedir.'],
  ['LED lamba', 'en az enerjiyle en çok ışığı verir', 'Bugün en verimli aydınlatma aracıdır.']
];
const F4_SES_ARAC = [
  ['davul', 'deri titreşerek ses çıkarır', 'Vurmalı çalgılardandır.'],
  ['gramofon', 'plaktan ses veren eski araçtır', 'İlk ses kayıt araçlarındandır.'],
  ['radyo', 'sesi dalgalarla uzağa taşır', 'Elektrikle çalışır.'],
  ['teyp', 'sesi kasete kaydeder', 'Dijital araçlardan önce kullanılırdı.'],
  ['CD çalar', 'sesi diskten okur', 'Dijital ses kaydının ilk yaygın biçimidir.'],
  ['akıllı telefon', 'sesi kaydeder, çalar ve iletir', 'Bugün çok işlevi bir arada yapar.']
];
const F4_ZINCIR = [
  ['çimen → çekirge → kurbağa → yılan', 'çimen'], ['yaprak → tırtıl → kuş → şahin', 'yaprak'],
  ['buğday → fare → baykuş', 'buğday'], ['yosun → balık → martı', 'yosun'],
  ['ot → tavşan → tilki', 'ot'], ['meyve → sincap → kartal', 'meyve']
];
const F4_GERI = [
  ['kâğıt', 'mavi kutu', 'Gazete, defter ve karton kâğıt kutusuna atılır.'],
  ['plastik', 'sarı kutu', 'Pet şişe ve plastik kaplar plastik kutusuna atılır.'],
  ['cam', 'yeşil kutu', 'Cam şişe ve kavanozlar cam kutusuna atılır.'],
  ['metal', 'gri kutu', 'Teneke kutular metal kutusuna atılır.'],
  ['pil', 'pil kutusu', 'Piller ayrı kutuya atılır, çöpe atılmaz.'],
  ['organik atık', 'kompost', 'Meyve ve sebze artıkları gübreye dönüştürülebilir.']
];

turEkle('f4Ozellik', 'FEN.4.4.1', function (r) {
  const x = r.pick(F4_OZELLIK), y = tekilAl(r.shuffle(F4_OZELLIK.filter(function (o) { return o[0] !== x[0]; })).map(function (o) { return o[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 'f4oz|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f4Hal', 'FEN.4.4.3', function (r) {
  const x = r.pick(F4_HAL), y = tekilAl(r.shuffle(F4_HAL.filter(function (h) { return h[0] !== x[0]; })).map(function (h) { return h[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Maddenin ' + x[1] + ' geçmesine ne denir?', gk: 'f4hl|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f4Ayir', 'FEN.4.4.4', function (r) {
  const x = r.pick(F4_AYIR), y = tekilAl(r.shuffle(F4_AYIR.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[1] + '" karışımı hangi yöntemle ayrılır?', gk: 'f4ay|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f4Isik', 'FEN.4.5.1', function (r) {
  const x = r.pick(F4_AYDINLATMA), y = tekilAl(r.shuffle(F4_AYDINLATMA.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi aydınlatma aracı ' + x[1] + '?', gk: 'f4is|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f4SesArac', 'FEN.4.5.3', function (r) {
  const x = r.pick(F4_SES_ARAC), y = tekilAl(r.shuffle(F4_SES_ARAC.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi araç için "' + x[1] + '" denir?', gk: 'f4sa|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f4Zincir', 'FEN.4.6.1', function (r) {
  const x = r.pick(F4_ZINCIR), hal = x[0].split(' → ');
  const i = r.int(1, hal.length - 1), dogru = hal[i];
  const baska = []; F4_ZINCIR.forEach(function (z) { z[0].split(' → ').forEach(function (c) { if (c !== dogru) baska.push(c); }); });
  const s = secenekKur(r, dogru, tekilAl(r.shuffle(baska), 3));
  return { q: 'Besin zinciri: ' + hal.map(function (c, j) { return j === i ? '?' : c; }).join(' → ') + '. "?" yerine ne gelir?',
    gk: 'f4zn|' + x[0] + '|' + i, opts: s.opts, ans: s.ans,
    why: 'Besin zinciri üreticiyle (bitki) başlar, tüketicilerle devam eder: ' + x[0] + '.' };
});
turEkle('f4Geri', 'FEN.4.6.2', function (r) {
  const x = r.pick(F4_GERI), y = tekilAl(r.shuffle(F4_GERI.filter(function (g) { return g[1] !== x[1]; })).map(function (g) { return g[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' atıkları hangi kutuya atılır?', gk: 'f4gr|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
soruDogruYanlis('f4Dy4', 'FEN.4.4.1', 'Madde, ışık, ses, çevre ve geri dönüşüm',
  ['Buzun erimesi katıdan sıvıya geçiştir.', 'Suyun donması sıvıdan katıya geçiştir.', 'LED lamba en az enerjiyle çalışır.',
   'Besin zinciri bitkiyle başlar.', 'Cam atıklar yeşil kutuya atılır.', 'Tuzlu sudan tuz buharlaştırmayla elde edilir.',
   'Mıknatısla ayırma demir tozu için kullanılır.', 'Pilleri ayrı kutuya atmalıyız.'],
  [['Buharlaşma gazdan sıvıya geçiştir.', 'Buharlaşma sıvıdan gaza geçiştir; gazdan sıvıya geçiş yoğuşmadır.'],
   ['Mum, LED lambadan daha verimlidir.', 'LED lamba çok daha az enerjiyle çok daha fazla ışık verir.'],
   ['Besin zinciri avcı hayvanla başlar.', 'Besin zinciri üretici olan bitkiyle başlar.'],
   ['Cam atıkları normal çöpe atılır.', 'Cam atıklar geri dönüşüm için cam kutusuna atılır.'],
   ['Su ile kum eleme ile ayrılır.', 'Su ile kum süzme ile ayrılır; eleme katı-katı karışımlar içindir.']]);

konu({ id: 'f4-4-2', sinif: 4, ders: 'fen', birim: 3, ad: 'Maddeyi niteleyen özellikler', cikti: 'FEN.4.4.1',
  bolumler: ['Özellikleri tanıyalım', 'Yüzen ve batan', 'Deneyle sınayalım'],
  turler: ['f4Ozellik', 'f4Dy4'], bolumTur: [['f4Ozellik'], ['f4Ozellik'], ['f4Ozellik', 'f4Dy4']],
  sahneler: [
    sResim(0, 'Özellikleri tanıyalım', [
      ['Merhaba! Her maddenin kendine özgü özellikleri vardır.', '🔍', 'Özellik', 'Her madde'],
      ['Sertlik: elmas çok sert, tebeşir yumuşaktır.', '💎', 'Sertlik', 'Çizilme'],
      ['Esneklik: lastik çekilince uzar, bırakılınca döner.', '🪢', 'Esneklik', 'Uzayıp döner'],
      ['Saydamlık: camın arkası görünür, tahtanınki görünmez.', '🪟', 'Saydamlık', 'Arkası görünür']
    ], ['Sertlik, esneklik, kırılganlık ve saydamlık maddeyi niteler.', 'Maddenin özellikleri']),
    sIki(1, 'Suda yüzer mi, batar mı?', 'Yüzer', 'Batar', [
      ['Maddeleri suya atıp deneyelim.', null, null, 'Yüzme / batma'],
      ['Tahta parçası.', 0, 'Tahta'],
      ['Demir çivi.', 1, 'Demir'],
      ['Mantar tıpa.', 0, 'Mantar'],
      ['Taş.', 1, 'Taş'],
      ['Plastik kapak.', 0, 'Plastik'],
      ['Cam bilye.', 1, 'Cam']
    ], ['Bazı maddeler suda yüzer, bazıları batar.', 'Yüzme ve batma']),
    sSira(2, 'Deneyle sınayalım', [
      ['Önce ne öğrenmek istediğimizi belirleriz.', '1️⃣', 'Soru', 'Merak'],
      ['Tahminimizi yazarız.', '2️⃣', 'Tahmin', 'Yazalım'],
      ['Deneyi yapar, gözlem yaparız.', '3️⃣', 'Deney', 'Gözlem'],
      ['Sonucu tahminimizle karşılaştırırız.', '4️⃣', 'Sonuç', 'Karşılaştır']
    ], ['Bilim insanları da böyle çalışır: soru, tahmin, deney, sonuç.', 'Deney basamakları'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['tahta', 'yüzer'], ['mantar', 'yüzer'], ['plastik kapak', 'yüzer'], ['köpük', 'yüzer']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' suda yüzer.' }); });
      r.shuffle([['demir çivi', 'batar'], ['taş', 'batar'], ['cam bilye', 'batar'], ['madenî para', 'batar']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' suda batar.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Maddeleri suda yüzme durumuna göre ayır.', gruplar: ['Yüzer', 'Batar'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Yüzer', 'Batar'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Yüzer', 'Batar'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-4-3', sinif: 4, ders: 'fen', birim: 3, ad: 'Hâl değişimi ve ısı', cikti: 'FEN.4.4.3',
  bolumler: ['Üç hâl', 'Hâl değişimleri', 'Günlük hayatta'],
  turler: ['f4Hal', 'f4Dy4'], bolumTur: [['f4Hal'], ['f4Hal'], ['f4Hal', 'f4Dy4']],
  sahneler: [
    sResim(0, 'Üç hâl', [
      ['Madde katı, sıvı ve gaz hâlde bulunur.', '🧊', 'Üç hâl', 'Katı · sıvı · gaz'],
      ['Katının şekli ve hacmi bellidir.', '🧱', 'Katı', 'Şekli belli'],
      ['Sıvı bulunduğu kabın şeklini alır.', '💧', 'Sıvı', 'Kabın şekli'],
      ['Gaz bulunduğu kabı tümüyle doldurur.', '💨', 'Gaz', 'Her yeri doldurur']
    ], ['Maddenin üç hâli vardır: katı, sıvı, gaz.', 'Maddenin hâlleri']),
    sSira(1, 'Hâl değişimleri', [
      ['Isı verilince buz erir, su olur.', '1️⃣', 'Erime', 'Katı → sıvı'],
      ['Isı artınca su buharlaşır.', '2️⃣', 'Buharlaşma', 'Sıvı → gaz'],
      ['Soğuyunca buhar yoğuşur, su olur.', '3️⃣', 'Yoğuşma', 'Gaz → sıvı'],
      ['Daha da soğuyunca su donar, buz olur.', '4️⃣', 'Donma', 'Sıvı → katı']
    ], ['Isı alıp vermeyle madde hâl değiştirir.', 'Hâl değişimi']),
    sIki(2, 'Isı alır mı, verir mi?', 'Isı alır', 'Isı verir', [
      ['Hâl değişimlerini ayıralım.', null, null, 'Isı alma / verme'],
      ['Erime.', 0, 'Erime'],
      ['Donma.', 1, 'Donma'],
      ['Buharlaşma.', 0, 'Buharlaşma'],
      ['Yoğuşma.', 1, 'Yoğuşma'],
      ['Kaynama.', 0, 'Kaynama'],
      ['Buzun oluşması.', 1, 'Buz']
    ], ['Erime ve buharlaşmada ısı alınır; donma ve yoğuşmada ısı verilir.', 'Isı alma · verme'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['erime', 'ısı alır'], ['buharlaşma', 'ısı alır'], ['kaynama', 'ısı alır'], ['süblimleşme', 'ısı alır']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' sırasında madde ısı alır.' }); });
      r.shuffle([['donma', 'ısı verir'], ['yoğuşma', 'ısı verir'], ['buz oluşumu', 'ısı verir']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' sırasında madde ısı verir.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Hâl değişimlerini ısı alma-verme durumuna göre ayır.', gruplar: ['Isı alır', 'Isı verir'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Isı alır', 'Isı verir'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Isı alır', 'Isı verir'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-4-4', sinif: 4, ders: 'fen', birim: 3, ad: 'Karışımları ayıralım', cikti: 'FEN.4.4.4',
  bolumler: ['Karışım nedir?', 'Ayırma yöntemleri', 'Hangi yöntem?'],
  turler: ['f4Ayir', 'f4Dy4'], bolumTur: [['f4Ayir'], ['f4Ayir'], ['f4Ayir', 'f4Dy4']],
  sahneler: [
    sResim(0, 'Karışım nedir?', [
      ['İki ya da daha çok madde birleşince karışım olur.', '🥣', 'Karışım', 'Birden çok madde'],
      ['Pilav, salata ve çorba birer karışımdır.', '🥗', 'Örnek', 'Yemekler'],
      ['Karışımdaki maddeler özelliğini korur.', '🔎', 'Özellik', 'Korunur'],
      ['Bu yüzden karışımlar ayrılabilir.', '✂️', 'Ayrılır', 'Yöntemle']
    ], ['Karışımdaki maddeler özelliklerini korur, bu yüzden ayrılabilir.', 'Karışım']),
    sResim(1, 'Ayırma yöntemleri', [
      ['Eleme: tanecik büyüklüğü farklıysa elek kullanılır.', '🫓', 'Eleme', 'Elek'],
      ['Süzme: suda çözünmeyen katı süzgeçle ayrılır.', '🧃', 'Süzme', 'Süzgeç'],
      ['Mıknatısla ayırma: demir tozu çekilir.', '🧲', 'Mıknatıs', 'Demir'],
      ['Buharlaştırma: su uçar, tuz kalır.', '🧂', 'Buharlaştırma', 'Tuz kalır']
    ], ['Her karışım, maddelerin özelliğine göre ayrılır.', 'Ayırma yöntemleri']),
    sIki(2, 'Hangi yöntem?', 'Mıknatısla', 'Süzme ile', [
      ['Karışımları ayıralım.', null, null, 'Yöntem seçimi'],
      ['Demir tozu ile kum.', 0, 'Demir tozu'],
      ['Su ile kum.', 1, 'Su-kum'],
      ['Ataş ile pirinç.', 0, 'Ataş'],
      ['Su ile çay yaprağı.', 1, 'Çay'],
      ['Toplu iğne ile un.', 0, 'İğne'],
      ['Su ile talaş.', 1, 'Talaş']
    ], ['Demir içeren maddeler mıknatısla, suda çözünmeyen katılar süzme ile ayrılır.', 'Yöntem seçimi'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['demir tozu-kum', 'mıknatıs'], ['ataş-pirinç', 'mıknatıs'], ['toplu iğne-un', 'mıknatıs']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0] + ' karışımı mıknatısla ayrılır.' }); });
      r.shuffle([['su-kum', 'süzme'], ['su-çay yaprağı', 'süzme'], ['su-talaş', 'süzme'], ['su-nohut', 'süzme']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0] + ' karışımı süzme ile ayrılır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Karışımları ayırma yöntemine göre ayır.', gruplar: ['Mıknatısla', 'Süzme ile'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Mıknatısla', 'Süzme ile'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Mıknatısla', 'Süzme ile'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-5-2', sinif: 4, ders: 'fen', birim: 4, ad: 'Geçmişten bugüne aydınlatma', cikti: 'FEN.4.5.1',
  bolumler: ['Aydınlatmanın tarihi', 'Verimli aydınlatma', 'Göz sağlığı'],
  turler: ['f4Isik', 'f4Dy4'], bolumTur: [['f4Isik'], ['f4Isik'], ['f4Isik', 'f4Dy4']],
  sahneler: [
    sSira(0, 'Aydınlatmanın tarihi', [
      ['Önce ateş ve meşale kullanıldı.', '🔥', 'Meşale', 'En eski'],
      ['Sonra mum ve kandil geldi.', '🕯️', 'Mum', 'Fitil'],
      ['Gaz lambası evleri aydınlattı.', '🪔', 'Gaz lambası', 'Gazyağı'],
      ['Elektrikli ampul her şeyi değiştirdi.', '💡', 'Ampul', 'Elektrik'],
      ['Bugün LED lambalar kullanılıyor.', '🔆', 'LED', 'Verimli']
    ], ['Aydınlatma araçları ateşten LED\u2019e doğru gelişti.', 'Aydınlatmanın tarihi']),
    sResim(1, 'Verimli aydınlatma', [
      ['LED lambalar az enerjiyle çok ışık verir.', '🔆', 'LED', 'Az enerji'],
      ['Gereksiz lambaları söndürmeliyiz.', '🔌', 'Tasarruf', 'Söndür'],
      ['Gündüz gün ışığından yararlanmalıyız.', '☀️', 'Gün ışığı', 'Bedava'],
      ['Böylece hem enerji hem para biriktiririz.', '💰', 'Kazanç', 'Tasarruf']
    ], ['Verimli aydınlatma enerji ve para biriktirir.', 'Verimli aydınlatma']),
    sIki(2, 'Doğru mu, yanlış mı?', 'Doğru', 'Yanlış', [
      ['Aydınlatma alışkanlıklarını ayıralım.', null, null, 'Doğru / yanlış'],
      ['Odadan çıkınca lambayı söndürmek.', 0, 'Söndür'],
      ['Karanlıkta ekrana uzun süre bakmak.', 1, 'Karanlık ekran'],
      ['Ders çalışırken masayı iyi aydınlatmak.', 0, 'Masa lambası'],
      ['Doğrudan güneşe bakmak.', 1, 'Güneşe bakma'],
      ['Gündüz perdeyi açmak.', 0, 'Gün ışığı'],
      ['Çok parlak ışığa uzun bakmak.', 1, 'Parlak ışık']
    ], ['Uygun aydınlatma göz sağlığını korur.', 'Göz sağlığı'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['meşale', 'eski'], ['mum', 'eski'], ['gaz lambası', 'eski'], ['kandil', 'eski']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' geçmişte kullanılan aydınlatma aracıdır.' }); });
      r.shuffle([['ampul', 'yeni'], ['floresan lamba', 'yeni'], ['LED lamba', 'yeni'], ['el feneri', 'yeni']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' elektrikle çalışan aydınlatma aracıdır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Aydınlatma araçlarını dönemine göre ayır.', gruplar: ['Geçmişte', 'Elektrikli'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Geçmişte', 'Elektrikli'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Geçmişte', 'Elektrikli'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-6-2', sinif: 4, ders: 'fen', birim: 5, ad: 'Besin zinciri', cikti: 'FEN.4.6.1',
  bolumler: ['Üretici ve tüketici', 'Zincirin halkaları', 'Zincir kopunca'],
  turler: ['f4Zincir', 'f4Dy4'], bolumTur: [['f4Zincir'], ['f4Zincir'], ['f4Zincir', 'f4Dy4']],
  sahneler: [
    sResim(0, 'Üretici ve tüketici', [
      ['Bitkiler kendi besinini üretir: üreticidir.', '🌱', 'Üretici', 'Bitki'],
      ['Hayvanlar besinini dışarıdan alır: tüketicidir.', '🐇', 'Tüketici', 'Hayvan'],
      ['Otçullar bitkilerle beslenir.', '🐄', 'Otçul', 'Bitki yer'],
      ['Etçiller başka hayvanlarla beslenir.', '🦅', 'Etçil', 'Et yer']
    ], ['Besin zinciri üreticiyle başlar, tüketicilerle sürer.', 'Üretici · tüketici']),
    sSira(1, 'Zincirin halkaları', [
      ['Çimen güneş ışığıyla besin üretir.', '1️⃣', 'Çimen', 'Üretici'],
      ['Çekirge çimeni yer.', '2️⃣', 'Çekirge', 'Otçul'],
      ['Kurbağa çekirgeyi yer.', '3️⃣', 'Kurbağa', 'Etçil'],
      ['Yılan kurbağayı yer.', '4️⃣', 'Yılan', 'Etçil']
    ], ['Besin zinciri halkalar hâlinde ilerler.', 'Besin zinciri']),
    sIki(2, 'Üretici mi, tüketici mi?', 'Üretici', 'Tüketici', [
      ['Canlıları ayıralım.', null, null, 'Üretici / tüketici'],
      ['Çimen.', 0, 'Çimen'],
      ['Tavşan.', 1, 'Tavşan'],
      ['Ağaç.', 0, 'Ağaç'],
      ['Tilki.', 1, 'Tilki'],
      ['Yosun.', 0, 'Yosun'],
      ['Kartal.', 1, 'Kartal']
    ], ['Bitkiler üretici, hayvanlar tüketicidir.', 'Üretici · tüketici'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['çimen', 'bitki'], ['ağaç', 'bitki'], ['yosun', 'bitki'], ['buğday', 'bitki']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' kendi besinini üretir: üreticidir.' }); });
      r.shuffle([['tavşan', 'hayvan'], ['tilki', 'hayvan'], ['kartal', 'hayvan'], ['çekirge', 'hayvan']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' besinini dışarıdan alır: tüketicidir.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Canlıları üretici ve tüketici olarak ayır.', gruplar: ['Üretici', 'Tüketici'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Üretici', 'Tüketici'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Üretici', 'Tüketici'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-6-3', sinif: 4, ders: 'fen', birim: 5, ad: 'Geri dönüşüm ve tasarruf', cikti: 'FEN.4.6.2',
  bolumler: ['Atıkları ayıralım', 'Geri dönüşüm neden önemli?', 'Tasarruf'],
  turler: ['f4Geri', 'f4Dy4'], bolumTur: [['f4Geri'], ['f4Geri'], ['f4Geri', 'f4Dy4']],
  sahneler: [
    sResim(0, 'Atıkları ayıralım', [
      ['Kâğıt atıklar mavi kutuya atılır.', '📰', 'Kâğıt', 'Mavi'],
      ['Plastikler sarı kutuya atılır.', '🧴', 'Plastik', 'Sarı'],
      ['Cam atıklar yeşil kutuya atılır.', '🍾', 'Cam', 'Yeşil'],
      ['Metaller gri kutuya atılır.', '🥫', 'Metal', 'Gri']
    ], ['Atıklar türüne göre ayrı kutulara atılır.', 'Atık ayırma']),
    sResim(1, 'Neden önemli?', [
      ['Geri dönüşüm ağaçları korur.', '🌳', 'Ağaç', 'Korunur'],
      ['Enerji ve su biriktirir.', '⚡', 'Enerji', 'Tasarruf'],
      ['Çöp miktarını azaltır.', '🗑️', 'Çöp', 'Azalır'],
      ['Doğayı temiz tutar.', '🌍', 'Doğa', 'Temiz']
    ], ['Geri dönüşüm kaynakları ve doğayı korur.', 'Geri dönüşümün yararı']),
    sIki(2, 'Tasarruf mu, israf mı?', 'Tasarruf', 'İsraf', [
      ['Davranışları ayıralım.', null, null, 'Tasarruf / israf'],
      ['Dişini fırçalarken musluğu kapatmak.', 0, 'Musluk'],
      ['Odadan çıkarken lambayı açık bırakmak.', 1, 'Lamba'],
      ['Kâğıdın iki yüzünü de kullanmak.', 0, 'Kâğıt'],
      ['Yarım kalan ekmeği çöpe atmak.', 1, 'Ekmek'],
      ['Alışverişe bez torba götürmek.', 0, 'Bez torba'],
      ['Buzdolabı kapağını açık bırakmak.', 1, 'Buzdolabı']
    ], ['Tasarruf hem kaynakları hem bütçeyi korur.', 'Tasarruf'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['gazete', 'kâğıt'], ['defter', 'kâğıt'], ['karton kutu', 'kâğıt'], ['kitap', 'kâğıt']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' kâğıt atıktır, mavi kutuya atılır.' }); });
      r.shuffle([['pet şişe', 'plastik'], ['plastik kap', 'plastik'], ['poşet', 'plastik'], ['plastik kapak', 'plastik']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' plastik atıktır, sarı kutuya atılır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Atıkları türüne göre ayır.', gruplar: ['Kâğıt (mavi)', 'Plastik (sarı)'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Kâğıt (mavi)', 'Plastik (sarı)'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Kâğıt (mavi)', 'Plastik (sarı)'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
