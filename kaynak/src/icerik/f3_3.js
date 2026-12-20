/* ===== 3. sınıf Fen Bilimleri · 5. Ünite: Çevremizdeki Işık ve Sesler ===== */

/* [ad, 'doğal'|'yapay', emoji, açıklama] */
const ISIK_KAYNAK = [
  ['Güneş', 'doğal', '☀️', 'Dünyamızın en büyük ışık kaynağıdır.'],
  ['Yıldızlar', 'doğal', '⭐', 'Gökyüzünde kendi ışığını veren gök cisimleridir.'],
  ['Şimşek', 'doğal', '⚡', 'Bulutlar arasında oluşan güçlü bir ışıktır.'],
  ['Ateş böceği', 'doğal', '🪲', 'Karnındaki bölümle ışık üretir.'],
  ['Yanardağ lavı', 'doğal', '🌋', 'Kızgın lavlar ışık saçar.'],
  ['Ampul', 'yapay', '💡', 'Elektrikle ışık verir.'],
  ['El feneri', 'yapay', '🔦', 'Pille çalışan taşınabilir ışık kaynağıdır.'],
  ['Mum', 'yapay', '🕯️', 'Yanarken ışık verir.'],
  ['Gaz lambası', 'yapay', '🏮', 'Gazyağı yakarak ışık verir.'],
  ['Araba farı', 'yapay', '🚗', 'Karanlıkta yolu aydınlatır.'],
  ['Sokak lambası', 'yapay', '🏙️', 'Geceleri sokakları aydınlatır.'],
  ['Telefon ekranı', 'yapay', '📱', 'Kendi ışığını veren bir ekrandır.'],
  ['Televizyon ekranı', 'yapay', '📺', 'Açıkken ışık yayar.'],
  ['Deniz feneri', 'yapay', '🗼', 'Gemilere yol gösteren güçlü bir ışıktır.'],
  ['Kamp ateşi', 'yapay', '🔥', 'Yakılan odun ışık ve ısı verir.'],
  ['Havai fişek', 'yapay', '🎆', 'Patlarken renkli ışıklar saçar.'],
  ['Trafik lambası', 'yapay', '🚦', 'Renkli ışıklarıyla trafiği düzenler.'],
  ['Projeksiyon', 'yapay', '📽️', 'Perdeye ışık düşürerek görüntü oluşturur.'],
  ['Kibrit alevi', 'yapay', '🔥', 'Çakıldığında kısa süre ışık verir.'],
  ['Lazer kalem', 'yapay', '🔴', 'İnce bir ışık demeti gönderir.']
];
/* ışık kaynağı olmayanlar: ışığı yalnızca yansıtırlar */
const ISIK_DEGIL = [
  ['Ay', '🌙', 'Ay kendi ışığını vermez; Güneş\u2019ten aldığı ışığı yansıtır.'],
  ['Ayna', '🪞', 'Ayna üzerine düşen ışığı yansıtır, kendi üretmez.'],
  ['Kitap', '📘', 'Kitap ışık vermez; ışık olmadan okunmaz.'],
  ['Masa', '🪑', 'Masa ışık kaynağı değildir.'],
  ['Cam bardak', '🥛', 'Camdan ışık geçer ama cam ışık üretmez.'],
  ['Beyaz duvar', '🧱', 'Üzerine düşen ışığı yansıtır.'],
  ['Kaşık', '🥄', 'Parlak yüzeyi ışığı yansıtır, ışık vermez.'],
  ['Dünya', '🌍', 'Dünyamız ışık kaynağı değildir; Güneş onu aydınlatır.'],
  ['Kar', '❄️', 'Beyaz karda ışık çok iyi yansır ama kar ışık üretmez.'],
  ['Su birikintisi', '💧', 'Üzerine düşen ışığı yansıtır.']
];
const SES_KAYNAK = [
  ['Kuş cıvıltısı', 'doğal', '🐦'], ['Gök gürültüsü', 'doğal', '🌩️'], ['Rüzgârın uğultusu', 'doğal', '🍃'],
  ['Dalga sesi', 'doğal', '🌊'], ['Köpek havlaması', 'doğal', '🐕'], ['İnsan sesi', 'doğal', '🗣️'],
  ['Yağmur sesi', 'doğal', '🌧️'], ['Arı vızıltısı', 'doğal', '🐝'], ['Şelale sesi', 'doğal', '💦'],
  ['Kedi miyavlaması', 'doğal', '🐈'], ['At kişnemesi', 'doğal', '🐎'], ['Yaprak hışırtısı', 'doğal', '🍂'],
  ['Zil sesi', 'yapay', '🔔'], ['Davul sesi', 'yapay', '🥁'], ['Korna sesi', 'yapay', '📣'],
  ['Telefon zili', 'yapay', '📞'], ['Radyo sesi', 'yapay', '📻'], ['Flüt sesi', 'yapay', '🎶'],
  ['Matkap sesi', 'yapay', '🔧'], ['Saat tıkırtısı', 'yapay', '⏰'], ['Araba motoru', 'yapay', '🚙'],
  ['Süpürge sesi', 'yapay', '🧹'], ['Piyano sesi', 'yapay', '🎹'], ['Okul zili', 'yapay', '🏫']
];
/* [cisim, ışığı geçirir mi: 'saydam'|'yarı saydam'|'opak'] */
const SAYDAMLIK = [
  ['Pencere camı', 'saydam'], ['Temiz su', 'saydam'], ['Şeffaf naylon poşet', 'saydam'], ['Gözlük camı', 'saydam'],
  ['Buzlu cam', 'yarı saydam'], ['Yağlı kâğıt', 'yarı saydam'], ['İnce tül perde', 'yarı saydam'], ['Sabunlu su', 'yarı saydam'],
  ['Tahta kapı', 'opak'], ['Karton kutu', 'opak'], ['Demir levha', 'opak'], ['Kalın kitap', 'opak'],
  ['Duvar', 'opak'], ['Alüminyum folyo', 'opak'], ['Deri çanta', 'opak']
];

turEkle('fiKaynak', 'F.3.5.1', function (r) {
  const x = r.pick(ISIK_KAYNAK), dogal = x[1] === 'doğal';
  const yanlis = r.shuffle(ISIK_KAYNAK.filter(function (y) { return y[1] !== x[1]; })).slice(0, 3).map(function (y) { return y[0]; });
  const s = secenekKur(r, x[0], yanlis);
  return { q: 'Hangisi ' + (dogal ? 'doğal' : 'yapay') + ' bir ışık kaynağıdır?', gk: 'fik|' + x[0], opts: s.opts, ans: s.ans,
    why: x[2] + ' ' + x[0] + ' ' + x[1] + ' bir ışık kaynağıdır. ' + x[3] };
});
turEkle('fiTur', 'F.3.5.1', function (r) {
  const x = r.pick(ISIK_KAYNAK), s = secenekKur(r, x[1] + ' ışık kaynağı', [x[1] === 'doğal' ? 'yapay ışık kaynağı' : 'doğal ışık kaynağı', 'ışık kaynağı değil', 'ses kaynağı']);
  return { q: x[2] + ' ' + x[0] + ' nedir?', gk: 'fit|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ', ' + x[1] + ' bir ışık kaynağıdır. ' + x[3] };
});
turEkle('fiDegil', 'F.3.5.1', function (r) {
  const x = r.pick(ISIK_DEGIL);
  const s = secenekKur(r, x[0], r.shuffle(ISIK_KAYNAK).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Hangisi ışık kaynağı DEĞİLDİR?', gk: 'fid|' + x[0], opts: s.opts, ans: s.ans, why: x[1] + ' ' + x[2] };
});
turEkle('fiSaydam', 'F.3.5.2', function (r) {
  const x = r.pick(SAYDAMLIK), s = secenekKur(r, x[1], ['saydam', 'yarı saydam', 'opak'].filter(function (y) { return y !== x[1]; }));
  const ac = { 'saydam': 'Işığın tamamına yakınını geçirir, arkası net görünür.', 'yarı saydam': 'Işığın bir kısmını geçirir, arkası bulanık görünür.', 'opak': 'Işığı geçirmez, arkası görünmez.' };
  return { q: x[0] + ' hangi tür maddedir?', gk: 'fis|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + '. ' + ac[x[1]] };
});
turEkle('fsKaynak', 'F.3.5.3', function (r) {
  const x = r.pick(SES_KAYNAK), dogal = x[1] === 'doğal';
  const s = secenekKur(r, x[0], r.shuffle(SES_KAYNAK.filter(function (y) { return y[1] !== x[1]; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Hangisi ' + (dogal ? 'doğal' : 'yapay') + ' bir ses kaynağıdır?', gk: 'fsk|' + x[0], opts: s.opts, ans: s.ans,
    why: x[2] + ' ' + x[0] + ', ' + x[1] + ' bir ses kaynağıdır. ' + (dogal ? 'Doğada kendiliğinden oluşur.' : 'İnsanlar tarafından yapılmış araçlardan çıkar.') };
});
turEkle('fsTur', 'F.3.5.3', function (r) {
  const x = r.pick(SES_KAYNAK), s = secenekKur(r, x[1] + ' ses kaynağı', [x[1] === 'doğal' ? 'yapay ses kaynağı' : 'doğal ses kaynağı', 'ışık kaynağı', 'ses kaynağı değil']);
  return { q: x[2] + ' ' + x[0] + ' nedir?', gk: 'fst|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ', ' + x[1] + ' bir ses kaynağıdır.' };
});
soruDogruYanlis('fisDy', 'F.3.5.1', 'Işık ve ses',
  ['Güneş doğal bir ışık kaynağıdır.', 'Ampul yapay bir ışık kaynağıdır.', 'Ay kendi ışığını vermez.', 'Sesi kulağımızla duyarız.',
   'Işık olmadan cisimleri göremeyiz.', 'Ses kaynakları titreşerek ses çıkarır.', 'Gök gürültüsü doğal bir sestir.'],
  [['Ay kendi ışığını veren bir ışık kaynağıdır.', 'Ay, Güneş\u2019ten aldığı ışığı yansıtır; kendi ışığı yoktur.'],
   ['Karanlık bir odada cisimleri rahatça görürüz.', 'Görebilmek için ışığa ihtiyacımız vardır.'],
   ['Mum doğal bir ışık kaynağıdır.', 'Mumu insanlar yapar; yapay bir ışık kaynağıdır.'],
   ['Ses, ışıktan daha hızlı yayılır.', 'Işık sesten çok daha hızlıdır; şimşeği gök gürültüsünden önce görürüz.'],
   ['Aynalar ışık üretir.', 'Aynalar ışığı yalnızca yansıtır.']]);

konu({ id: 'f3-5-1', sinif: 3, ders: 'fen', birim: 4, ad: 'Işık kaynakları', cikti: 'F.3.5.1 · F.3.5.2',
  bolumler: ['Görmek için ışık', 'Doğal ve yapay ışık kaynakları', 'Işığı geçiren maddeler'],
  sahneler: [
    sResim(0, 'Görmek için ışık gerekir', [
      ['Merhaba! Karanlık bir odada gözümüz açık olsa bile cisimleri göremeyiz.', '🌑', 'Karanlık', 'Işık yoksa göremeyiz'],
      ['Işık olunca cisimler görünür hâle gelir.', '💡', 'Işık', 'Işık varsa görürüz'],
      ['Kendi ışığını veren cisimlere ışık kaynağı denir.', '☀️', 'Işık kaynağı', 'Kendi ışığını verir'],
      ['Ay ve ayna ışık kaynağı değildir; üzerlerine düşen ışığı yansıtırlar.', '🌙', 'Yansıtır', 'Ay ışık üretmez']
    ], ['Görmek için ışığa ihtiyaç vardır.', 'Işık olmadan göremeyiz']),
    sIki(1, 'Doğal mı, yapay mı?', 'Doğal', 'Yapay', [
      ['Doğada kendiliğinden bulunan ışık kaynakları doğal, insanların yaptıkları yapaydır.', null, null, 'Doğal / yapay'],
      ['Güneş gökyüzünün en büyük ışık kaynağıdır.', 0, 'Güneş'],
      ['Ampul elektrikle ışık verir.', 1, 'Ampul'],
      ['Şimşek bulutlar arasında oluşur.', 0, 'Şimşek'],
      ['El feneri pille çalışır.', 1, 'El feneri'],
      ['Ateş böceği karnıyla ışık üretir.', 0, 'Ateş böceği'],
      ['Mumu insanlar yapar.', 1, 'Mum']
    ], ['Güneş doğal, ampul yapay ışık kaynağıdır.', 'Doğal: Güneş · Yapay: ampul']),
    sSira(2, 'Işığı geçiren maddeler', [
      ['Saydam maddeler ışığı geçirir; camın arkasını net görürüz.', '🪟', 'Saydam', 'Cam, su'],
      ['Yarı saydam maddeler ışığın bir kısmını geçirir; arkası bulanık görünür.', '🌫️', 'Yarı saydam', 'Buzlu cam'],
      ['Opak maddelerin arkasını göremeyiz.', '🚪', 'Opak', 'Tahta, karton'],
      ['Opak bir cisim ışığın önüne geçerse arkasında gölge oluşur.', '🌑', 'Gölge', 'Gölge oluşur']
    ], ['Maddeler ışığı geçirme durumuna göre üçe ayrılır.', 'Saydam · yarı saydam · opak']),
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(ISIK_KAYNAK).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0] + ' kendi ışığını verir. ' + x[3] }); });
      r.shuffle(ISIK_DEGIL).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[2] }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Hangisi ışık kaynağı, hangisi değil? Her kart için doğru kutuyu seç.', gruplar: ['Işık kaynağı', 'Işık kaynağı değil'], genis: true, ogeler: tur(), tebrik: 'Harika! Işık kaynaklarını tanıyorsun.' },
      { yonerge: 'Bir tur daha: ışık kaynağı olanları ayır.', gruplar: ['Işık kaynağı', 'Işık kaynağı değil'], genis: true, ogeler: tur(), tebrik: 'Çok iyi! Ay ve aynanın ışık üretmediğini unutma.' },
      { yonerge: 'Son tur! Işık kaynaklarını seç.', gruplar: ['Işık kaynağı', 'Işık kaynağı değil'], genis: true, ogeler: tur(), tebrik: 'Mükemmel! Bu konuyu öğrendin.' }
    ];
  }),
  turler: ['fiKaynak', 'fiTur', 'fiDegil', 'fiSaydam', 'fisDy', 'fiCift', 'fiSayCift'], bolumTur: [['fiKaynak', 'fisDy'], ['fiTur', 'fiKaynak', 'fiDegil'], ['fiSaydam']]
});

konu({ id: 'f3-5-2', sinif: 3, ders: 'fen', birim: 4, ad: 'Ses kaynakları ve işitme', cikti: 'F.3.5.3 · F.3.5.4',
  bolumler: ['Ses nasıl oluşur?', 'Doğal ve yapay sesler', 'Sesten korunma'],
  sahneler: [
    sResim(0, 'Ses nasıl oluşur?', [
      ['Merhaba! Ses, titreşen cisimlerden çıkar.', '🔊', 'Titreşim', 'Ses = titreşim'],
      ['Davula vurunca davulun derisi titrer ve ses çıkar.', '🥁', 'Davul', 'Deri titrer'],
      ['Gitarın teline dokununca tel titreşir.', '🎸', 'Tel titrer', 'Titreşim durunca ses biter'],
      ['Boğazımıza elimizi koyup konuşursak titreşimi hissederiz.', '🗣️', 'Ses tellerimiz', 'Biz de titreşimle konuşuruz']
    ], ['Ses, cisimlerin titreşmesiyle oluşur.', 'Titreşen cisim ses çıkarır']),
    sIki(1, 'Doğal mı, yapay mı?', 'Doğal ses', 'Yapay ses', [
      ['Doğada kendiliğinden oluşan sesler doğal, araçlardan çıkan sesler yapaydır.', null, null, 'Doğal / yapay ses'],
      ['Kuşların cıvıltısı.', 0, 'Kuş sesi'],
      ['Okul zilinin çalması.', 1, 'Zil sesi'],
      ['Gök gürültüsü.', 0, 'Gök gürültüsü'],
      ['Araba kornası.', 1, 'Korna'],
      ['Denizin dalga sesi.', 0, 'Dalga sesi'],
      ['Davul sesi.', 1, 'Davul']
    ], ['Kuş sesi doğal, korna yapay bir sestir.', 'Doğal: kuş · Yapay: korna']),
    sKart(2, 'Kulağımızı koruyalım', [
      ['Çok yüksek sesler kulağımıza zarar verir.', 'Yüksek ses zararlıdır'],
      ['Kulaklıkla müzik dinlerken sesi kısık tutmalıyız.', 'Sesi kısık tut'],
      ['Gürültü dikkatimizi dağıtır, uykumuzu bozar.', 'Gürültü rahatsız eder'],
      ['Sınıfta ve evde kısık sesle konuşmak nezaket kuralıdır.', 'Kısık sesle konuş']
    ], ['Gürültüden korunmak sağlığımız için önemlidir.', 'Kulağını koru'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      ['doğal', 'yapay'].forEach(function (t, k) {
        r.shuffle(SES_KAYNAK.filter(function (x) { return x[1] === t; })).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: k, neden: x[0] + ', ' + t + ' bir ses kaynağıdır.' }); });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Sesleri doğal ve yapay olarak ayır.', gruplar: ['Doğal ses', 'Yapay ses'], genis: true, ogeler: tur(), tebrik: 'Süper! Sesleri doğru ayırdın.' },
      { yonerge: 'Bir tur daha deneyelim.', gruplar: ['Doğal ses', 'Yapay ses'], genis: true, ogeler: tur(), tebrik: 'Harika! Kulağın çok iyi.' },
      { yonerge: 'Son tur!', gruplar: ['Doğal ses', 'Yapay ses'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Ses kaynaklarını öğrendin.' }
    ];
  }),
  turler: ['fsKaynak', 'fsTur', 'fisDy', 'fsCift'], bolumTur: [['fsKaynak', 'fisDy'], ['fsTur', 'fsKaynak'], ['fisDy']]
});

/* ikili karşılaştırma soruları: iki örnek arasından doğru olanı seçtirir (çok sayıda farklı soru üretir) */
turEkle('fiCift', 'F.3.5.1', function (r) {
  const a = r.pick(ISIK_KAYNAK), b = r.pick(ISIK_DEGIL), c = r.pick(ISIK_DEGIL.filter(function (x) { return x !== b; })), d = r.pick(ISIK_KAYNAK.filter(function (x) { return x !== a; }));
  const kaynakSor = r() < 0.5;
  const dogru = kaynakSor ? a[0] : b[0];
  const yanlis = kaynakSor ? [b[0], c[0], r.pick(ISIK_DEGIL.filter(function (x) { return x !== b && x !== c; }))[0]] : [a[0], d[0], r.pick(ISIK_KAYNAK.filter(function (x) { return x !== a && x !== d; }))[0]];
  const s = secenekKur(r, dogru, yanlis);
  return { q: kaynakSor ? 'Aşağıdakilerden hangisi kendi ışığını verir?' : 'Aşağıdakilerden hangisi ışığı yalnızca yansıtır?',
    gk: 'fic|' + dogru + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: kaynakSor ? a[0] + ' bir ışık kaynağıdır. ' + a[3] : b[2] };
});
turEkle('fiSayCift', 'F.3.5.2', function (r) {
  const hedef = r.pick(['saydam', 'yarı saydam', 'opak']);
  const dogru = r.pick(SAYDAMLIK.filter(function (x) { return x[1] === hedef; }));
  const yanlis = r.shuffle(SAYDAMLIK.filter(function (x) { return x[1] !== hedef; })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, dogru[0], yanlis);
  const ac = { 'saydam': 'ışığın tamamına yakınını geçirir', 'yarı saydam': 'ışığın bir kısmını geçirir', 'opak': 'ışığı geçirmez' };
  return { q: 'Hangisi ' + hedef + ' bir maddedir?', gk: 'fisc|' + dogru[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: dogru[0] + ' ' + hedef + ' bir maddedir; ' + ac[hedef] + '.' };
});
turEkle('fsCift', 'F.3.5.3', function (r) {
  const dogal = r() < 0.5;
  const dogru = r.pick(SES_KAYNAK.filter(function (x) { return x[1] === (dogal ? 'doğal' : 'yapay'); }));
  const yanlis = r.shuffle(SES_KAYNAK.filter(function (x) { return x[1] !== dogru[1]; })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, dogru[0], yanlis);
  return { q: dogal ? 'Hangi ses doğada kendiliğinden oluşur?' : 'Hangi ses insanların yaptığı bir araçtan çıkar?',
    gk: 'fsc|' + dogru[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: dogru[2] + ' ' + dogru[0] + ', ' + dogru[1] + ' bir ses kaynağıdır.' };
});
