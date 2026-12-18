/* ===== 3. sınıf Fen Bilimleri · ek konular ===== */

const F3_DUNYA = [
  ['Dünya', 'küre biçimindedir', 'Uzaydan bakınca yuvarlak görünür.'],
  ['kara parçaları', 'Dünya yüzeyinin küçük bölümünü kaplar', 'Dünya yüzeyinin dörtte biri karadır.'],
  ['su kütleleri', 'Dünya yüzeyinin büyük bölümünü kaplar', 'Yüzeyin dörtte üçü sudur; bu yüzden Dünya mavi görünür.'],
  ['hava katmanı', 'Dünya\u2019yı saran gaz örtüsüdür', 'Solunum için gerekli havayı sağlar.'],
  ['Güneş', 'Dünya\u2019ya ışık ve ısı veren yıldızdır', 'Güneş olmadan canlı yaşayamaz.'],
  ['Ay', 'Dünya\u2019nın uydusudur', 'Dünya çevresinde döner, kendi ışığı yoktur.'],
  ['gece ve gündüz', 'Dünya\u2019nın kendi ekseninde dönmesiyle oluşur', 'Güneş gören yüz gündüz, görmeyen yüz gecedir.'],
  ['mevsimler', 'Dünya\u2019nın Güneş çevresinde dolanmasıyla oluşur', 'Bir dolanım bir yıl sürer.']
];
const F3_DUYU = [
  ['göz', 'görme', 'Işığı algılar; renkleri ve şekilleri görürüz.'],
  ['kulak', 'işitme', 'Sesleri algılar; aynı zamanda dengeyi sağlar.'],
  ['burun', 'koklama', 'Kokuları algılar.'],
  ['dil', 'tatma', 'Tatlı, tuzlu, ekşi ve acıyı ayırt eder.'],
  ['deri', 'dokunma', 'Sıcak-soğuk, sert-yumuşak ve acıyı hisseder.']
];
const F3_DUYU_KORUMA = [
  ['gözlerimizi korumak için', 'kitabı uygun uzaklıkta tutarız', 'Göz sağlığı için ışık yeterli olmalıdır.'],
  ['kulaklarımızı korumak için', 'yüksek sesle müzik dinlemeyiz', 'Gürültü işitmeyi zedeler.'],
  ['burnumuzu korumak için', 'sert cisim sokmayız', 'Burun içi çok hassastır.'],
  ['dilimizi korumak için', 'çok sıcak yiyecek yemeyiz', 'Sıcak yiyecek tat alma tomurcuklarını yakar.'],
  ['derimizi korumak için', 'güneşten korunuruz', 'Uzun süre güneşte kalmak deriye zarar verir.'],
  ['tüm duyu organları için', 'temizliğe dikkat ederiz', 'Temizlik enfeksiyonları önler.']
];
const F3_MADDE = [
  ['katı', 'belirli şekli ve hacmi vardır', 'taş, tahta, buz'],
  ['sıvı', 'bulunduğu kabın şeklini alır', 'su, süt, zeytinyağı'],
  ['gaz', 'bulunduğu kabı tümüyle doldurur', 'hava, su buharı, doğal gaz']
];
const F3_ISIK = [
  ['Güneş', 'doğal ışık kaynağıdır', 'En büyük doğal ışık kaynağımızdır.'],
  ['yıldızlar', 'doğal ışık kaynağıdır', 'Kendi ışıklarını üretirler.'],
  ['ateş', 'doğal ışık kaynağıdır', 'Yanma sonucu ışık verir.'],
  ['şimşek', 'doğal ışık kaynağıdır', 'Bulutlar arasındaki elektriklenmeyle oluşur.'],
  ['ateş böceği', 'doğal ışık kaynağıdır', 'Vücudunda ışık üretir.'],
  ['ampul', 'yapay ışık kaynağıdır', 'Elektrikle çalışır.'],
  ['el feneri', 'yapay ışık kaynağıdır', 'Pille çalışır.'],
  ['mum', 'yapay ışık kaynağıdır', 'İnsan yapımıdır.'],
  ['far', 'yapay ışık kaynağıdır', 'Araçların önünü aydınlatır.'],
  ['ekran', 'yapay ışık kaynağıdır', 'Telefon ve televizyon ışık verir.']
];
const F3_CANLI = [
  ['beslenme', 'canlıların ortak özelliğidir', 'Bütün canlılar beslenerek enerji alır.'],
  ['solunum', 'canlıların ortak özelliğidir', 'Canlılar oksijen alıp karbondioksit verir.'],
  ['büyüme', 'canlıların ortak özelliğidir', 'Canlılar zamanla büyür ve gelişir.'],
  ['üreme', 'canlıların ortak özelliğidir', 'Canlılar kendilerine benzer yavrular meydana getirir.'],
  ['hareket', 'canlıların ortak özelliğidir', 'Bitkiler bile yavaş da olsa hareket eder.'],
  ['boşaltım', 'canlıların ortak özelliğidir', 'Canlılar atıklarını dışarı atar.']
];

turEkle('f3Dunya', 'FEN.3.1.1', function (r) {
  const x = r.pick(F3_DUNYA), y = tekilAl(r.shuffle(F3_DUNYA.filter(function (d) { return d[0] !== x[0]; })).map(function (d) { return d[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 'f3dn|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f3Duyu', 'FEN.3.2.1', function (r) {
  const x = r.pick(F3_DUYU), ters = r() < 0.5;
  if (ters) {
    const y = tekilAl(r.shuffle(F3_DUYU.filter(function (d) { return d[0] !== x[0]; })).map(function (d) { return d[0]; }), 3);
    const s = secenekKur(r, x[0], y);
    return { q: x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1) + ' duyusunu hangi organ sağlar?', gk: 'f3dy|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
  }
  const y = tekilAl(r.shuffle(F3_DUYU.filter(function (d) { return d[1] !== x[1]; })).map(function (d) { return d[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' hangi duyumuzu sağlar?', gk: 'f3dy2|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f3DuyuKoru', 'FEN.3.2.2', function (r) {
  const x = r.pick(F3_DUYU_KORUMA), y = tekilAl(r.shuffle(F3_DUYU_KORUMA.filter(function (d) { return d[1] !== x[1]; })).map(function (d) { return d[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ne yapmalıyız?', gk: 'f3dk|' + x[0], opts: s.opts, ans: s.ans, uzun: true, why: x[2] };
});
turEkle('f3Madde2', 'FEN.3.4.1', function (r) {
  const x = r.pick(F3_MADDE), ornek = x[2].split(', '), dogru = r.pick(ornek);
  const baska = []; F3_MADDE.forEach(function (m) { if (m[0] !== x[0]) m[2].split(', ').forEach(function (o) { baska.push(o); }); });
  const s = secenekKur(r, dogru, tekilAl(r.shuffle(baska), 3));
  return { q: 'Hangisi ' + x[0] + ' hâldedir?', gk: 'f3md|' + x[0] + '|' + dogru, opts: s.opts, ans: s.ans,
    why: dogru.charAt(0).toLocaleUpperCase('tr') + dogru.slice(1) + ' ' + x[0] + ' hâldedir; çünkü ' + x[1] + '.' };
});
turEkle('f3Isik2', 'FEN.3.5.1', function (r) {
  const dogal = r() < 0.5;
  const x = r.pick(F3_ISIK.filter(function (i) { return (i[1].indexOf('doğal') === 0) === dogal; }));
  const y = tekilAl(r.shuffle(F3_ISIK.filter(function (i) { return (i[1].indexOf('doğal') === 0) !== dogal; })).map(function (i) { return i[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + (dogal ? 'DOĞAL' : 'YAPAY') + ' ışık kaynağıdır?', gk: 'f3is|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '. ' + x[2] };
});
turEkle('f3Canli2', 'FEN.3.6.1', function (r) {
  const x = r.pick(F3_CANLI), y = tekilAl(r.shuffle(F3_CANLI.filter(function (c) { return c[0] !== x[0]; })).map(function (c) { return c[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[2] + '" cümlesi hangi ortak özelliği anlatır?', gk: 'f3cn|' + x[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' bütün canlılarda görülür. ' + x[2] };
});
soruDogruYanlis('f3Dy5', 'FEN.3.1.1', 'Dünya, duyular, madde ve ışık',
  ['Dünya küre biçimindedir.', 'Dünya yüzeyinin çoğu sudur.', 'Ay, Dünya\u2019nın uydusudur.',
   'Gözümüz görme duyusunu sağlar.', 'Katı maddelerin belirli şekli vardır.', 'Sıvılar bulunduğu kabın şeklini alır.',
   'Güneş doğal bir ışık kaynağıdır.', 'Bütün canlılar beslenir ve solunum yapar.'],
  [['Dünya düzdür.', 'Dünya küre biçimindedir.'],
   ['Ampul doğal ışık kaynağıdır.', 'Ampul insan yapımıdır; yapay ışık kaynağıdır.'],
   ['Gazların belirli şekli vardır.', 'Gazlar bulundukları kabı tümüyle doldurur, belirli şekilleri yoktur.'],
   ['Ay kendi ışığını üretir.', 'Ay\u2019ın kendi ışığı yoktur; Güneş\u2019ten aldığı ışığı yansıtır.'],
   ['Taşlar canlıdır.', 'Taşlar beslenmez, büyümez ve üremez; cansızdır.']]);

konu({ id: 'f3-1-2', sinif: 3, ders: 'fen', birim: 0, ad: 'Dünya\u2019mız, Güneş ve Ay', cikti: 'FEN.3.1.1',
  bolumler: ['Dünya\u2019nın yapısı', 'Güneş ve Ay', 'Gece ve gündüz'],
  turler: ['f3Dunya', 'f3Dy5'], bolumTur: [['f3Dunya'], ['f3Dunya'], ['f3Dunya', 'f3Dy5']],
  sahneler: [
    sResim(0, 'Dünya\u2019nın yapısı', [
      ['Merhaba! Dünya\u2019mız küre biçimindedir.', '🌍', 'Küre', 'Yuvarlak'],
      ['Yüzeyin dörtte üçü su, dörtte biri karadır.', '🌊', 'Su ve kara', '3/4 su'],
      ['Bu yüzden uzaydan mavi görünür.', '🔵', 'Mavi gezegen', 'Uzaydan'],
      ['Dünya\u2019yı bir hava katmanı sarar.', '💨', 'Hava', 'Solunum']
    ], ['Dünya küre biçimindedir; yüzeyinin çoğu sudur.', 'Dünya\u2019nın yapısı']),
    sResim(1, 'Güneş ve Ay', [
      ['Güneş bir yıldızdır; ışık ve ısı verir.', '☀️', 'Güneş', 'Yıldız'],
      ['Dünya Güneş çevresinde dolanır.', '🔄', 'Dolanma', 'Bir yıl'],
      ['Ay, Dünya\u2019nın uydusudur.', '🌙', 'Ay', 'Uydu'],
      ['Ay\u2019ın kendi ışığı yoktur, yansıtır.', '✨', 'Yansıma', 'Güneş ışığı']
    ], ['Güneş yıldız, Ay ise Dünya\u2019nın uydusudur.', 'Güneş ve Ay']),
    sSira(2, 'Gece ve gündüz', [
      ['Dünya kendi ekseninde döner.', '1️⃣', 'Dönme', 'Kendi ekseni'],
      ['Güneş gören yüzde gündüz olur.', '2️⃣', 'Gündüz', 'Aydınlık'],
      ['Görmeyen yüzde gece olur.', '3️⃣', 'Gece', 'Karanlık'],
      ['Bir tam dönüş 24 saat sürer.', '4️⃣', 'Bir gün', '24 saat']
    ], ['Gece ve gündüz, Dünya\u2019nın kendi ekseninde dönmesiyle oluşur.', 'Gece · gündüz'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['Güneş', 'yıldızdır'], ['yıldızlar', 'kendi ışığını üretir'], ['ateş', 'ışık ve ısı verir']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '; ışık kaynağıdır.' }); });
      r.shuffle([['Ay', 'uydudur'], ['Dünya', 'gezegendir'], ['Mars', 'gezegendir']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0] + ' ' + x[1] + '; kendi ışığı yoktur.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Gök cisimlerini ışık üretip üretmemesine göre ayır.', gruplar: ['Işık üretir', 'Işık üretmez'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Işık üretir', 'Işık üretmez'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Işık üretir', 'Işık üretmez'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f3-2-2', sinif: 3, ders: 'fen', birim: 1, ad: 'Duyu organlarımızı koruyalım', cikti: 'FEN.3.2.2',
  bolumler: ['Organ ve görevi', 'Korumak için', 'Sağlıklı alışkanlıklar'],
  turler: ['f3Duyu', 'f3DuyuKoru', 'f3Dy5'], bolumTur: [['f3Duyu'], ['f3DuyuKoru'], ['f3Duyu', 'f3DuyuKoru', 'f3Dy5']],
  sahneler: [
    sResim(0, 'Organ ve görevi', [
      ['Göz görmeyi, kulak işitmeyi sağlar.', '👁️', 'Göz · kulak', 'Görme · işitme'],
      ['Burun koklama, dil tatma duyusunu sağlar.', '👃', 'Burun · dil', 'Koklama · tatma'],
      ['Deri dokunma duyusunu sağlar.', '✋', 'Deri', 'Dokunma'],
      ['Beş duyu çevremizi tanımamızı sağlar.', '🧠', 'Beş duyu', 'Tanıma']
    ], ['Beş duyu organımız çevremizi tanımamızı sağlar.', 'Duyu organları']),
    sResim(1, 'Korumak için', [
      ['Kitabı uygun uzaklıkta tutarız.', '📖', 'Göz', 'Uzaklık'],
      ['Yüksek sesle müzik dinlemeyiz.', '🎧', 'Kulak', 'Ses düzeyi'],
      ['Çok sıcak yiyecek yemeyiz.', '🍲', 'Dil', 'Sıcaklık'],
      ['Güneşten korunuruz.', '🧴', 'Deri', 'Güneş']
    ], ['Her duyu organını kendine uygun biçimde koruruz.', 'Koruma']),
    sIki(2, 'Doğru mu, yanlış mı?', 'Doğru', 'Yanlış', [
      ['Davranışları ayıralım.', null, null, 'Doğru / yanlış'],
      ['Ellerimizi yıkamak.', 0, 'El yıkama'],
      ['Kulağa sivri cisim sokmak.', 1, 'Sivri cisim'],
      ['Yeterli ışıkta kitap okumak.', 0, 'Işık'],
      ['Doğrudan güneşe bakmak.', 1, 'Güneşe bakma'],
      ['Düzenli göz muayenesi.', 0, 'Muayene'],
      ['Kulaklıkla çok yüksek ses.', 1, 'Yüksek ses']
    ], ['Duyu organlarımızı doğru alışkanlıklarla koruruz.', 'Sağlıklı alışkanlık'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['göz', 'görme'], ['kulak', 'işitme'], ['burun', 'koklama']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' baştaki duyu organlarındandır.' }); });
      r.shuffle([['dil', 'tatma'], ['deri', 'dokunma']]).slice(0, 2)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + ' duyusunu sağlar.' }); });
      l.push({ ad: 'parmak uçları', grup: 1, neden: 'Parmak uçları deriyle dokunma duyusunu sağlar.' });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Duyu organlarını yerine göre ayır.', gruplar: ['Başta bulunur', 'Tat ve dokunma'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Başta bulunur', 'Tat ve dokunma'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Başta bulunur', 'Tat ve dokunma'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f3-4-2', sinif: 3, ders: 'fen', birim: 3, ad: 'Maddeyi hâllerine göre tanıyalım', cikti: 'FEN.3.4.1',
  bolumler: ['Katı', 'Sıvı ve gaz', 'Hangi hâl?'],
  turler: ['f3Madde2', 'f3Dy5'], bolumTur: [['f3Madde2'], ['f3Madde2'], ['f3Madde2', 'f3Dy5']],
  sahneler: [
    sResim(0, 'Katı', [
      ['Katıların belirli şekli vardır.', '🧱', 'Katı', 'Şekli belli'],
      ['Elle tutulabilir, kolay şekil değiştirmez.', '✊', 'Tutma', 'Sert'],
      ['Taş, tahta ve buz katıdır.', '🪨', 'Örnek', 'Taş · tahta'],
      ['Kaba konunca şeklini korur.', '📦', 'Kap', 'Şekil korunur']
    ], ['Katıların belirli şekli ve hacmi vardır.', 'Katı']),
    sResim(1, 'Sıvı ve gaz', [
      ['Sıvılar bulundukları kabın şeklini alır.', '💧', 'Sıvı', 'Kabın şekli'],
      ['Su, süt ve zeytinyağı sıvıdır.', '🥛', 'Örnek', 'Su · süt'],
      ['Gazlar kabı tümüyle doldurur.', '💨', 'Gaz', 'Her yeri'],
      ['Hava ve su buharı gazdır.', '🎈', 'Örnek', 'Hava']
    ], ['Sıvılar kabın şeklini alır, gazlar kabı doldurur.', 'Sıvı · gaz']),
    sIki(2, 'Katı mı, sıvı mı?', 'Katı', 'Sıvı', [
      ['Maddeleri ayıralım.', null, null, 'Katı / sıvı'],
      ['Buz.', 0, 'Buz'],
      ['Su.', 1, 'Su'],
      ['Tahta kaşık.', 0, 'Tahta'],
      ['Süt.', 1, 'Süt'],
      ['Taş.', 0, 'Taş'],
      ['Zeytinyağı.', 1, 'Yağ']
    ], ['Katıların şekli bellidir, sıvılar kabın şeklini alır.', 'Katı · sıvı'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(['taş', 'tahta', 'buz', 'demir', 'cam', 'kitap']).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x, grup: 0, neden: x.charAt(0).toLocaleUpperCase('tr') + x.slice(1) + ' katıdır: belirli şekli vardır.' }); });
      r.shuffle(['su', 'süt', 'zeytinyağı', 'meyve suyu', 'çay']).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x, grup: 1, neden: x.charAt(0).toLocaleUpperCase('tr') + x.slice(1) + ' sıvıdır: kabın şeklini alır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Maddeleri hâllerine göre ayır.', gruplar: ['Katı', 'Sıvı'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Katı', 'Sıvı'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Katı', 'Sıvı'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f3-5-3', sinif: 3, ders: 'fen', birim: 4, ad: 'Doğal ve yapay ışık kaynakları', cikti: 'FEN.3.5.1',
  bolumler: ['Doğal kaynaklar', 'Yapay kaynaklar', 'Ayırt edelim'],
  turler: ['f3Isik2', 'f3Dy5'], bolumTur: [['f3Isik2'], ['f3Isik2'], ['f3Isik2', 'f3Dy5']],
  sahneler: [
    sResim(0, 'Doğal kaynaklar', [
      ['Güneş en büyük doğal ışık kaynağımızdır.', '☀️', 'Güneş', 'Doğal'],
      ['Yıldızlar kendi ışığını üretir.', '⭐', 'Yıldız', 'Doğal'],
      ['Şimşek gökyüzünde ışık verir.', '⚡', 'Şimşek', 'Doğal'],
      ['Ateş böceği vücudunda ışık üretir.', '🪲', 'Ateş böceği', 'Doğal']
    ], ['Doğal ışık kaynakları insan yapımı değildir.', 'Doğal ışık']),
    sResim(1, 'Yapay kaynaklar', [
      ['Ampul elektrikle ışık verir.', '💡', 'Ampul', 'Yapay'],
      ['El feneri pille çalışır.', '🔦', 'Fener', 'Yapay'],
      ['Mum yakılarak ışık verir.', '🕯️', 'Mum', 'Yapay'],
      ['Ekranlar da ışık kaynağıdır.', '📱', 'Ekran', 'Yapay']
    ], ['Yapay ışık kaynakları insan yapımıdır.', 'Yapay ışık']),
    sIki(2, 'Doğal mı, yapay mı?', 'Doğal', 'Yapay', [
      ['Işık kaynaklarını ayıralım.', null, null, 'Doğal / yapay'],
      ['Güneş.', 0, 'Güneş'],
      ['Ampul.', 1, 'Ampul'],
      ['Şimşek.', 0, 'Şimşek'],
      ['El feneri.', 1, 'Fener'],
      ['Ateş böceği.', 0, 'Ateş böceği'],
      ['Araba farı.', 1, 'Far']
    ], ['Doğada kendiliğinden olanlar doğal, insan yapımı olanlar yapaydır.', 'Doğal · yapay'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(F3_ISIK.filter(function (i) { return i[1].indexOf('doğal') === 0; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      r.shuffle(F3_ISIK.filter(function (i) { return i[1].indexOf('yapay') === 0; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Işık kaynaklarını ayır.', gruplar: ['Doğal', 'Yapay'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Doğal', 'Yapay'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Doğal', 'Yapay'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f3-6-3', sinif: 3, ders: 'fen', birim: 5, ad: 'Canlıların ortak özellikleri', cikti: 'FEN.3.6.1',
  bolumler: ['Ortak özellikler', 'Bitkiler de canlıdır', 'Canlı mı, cansız mı?'],
  turler: ['f3Canli2', 'f3Dy5'], bolumTur: [['f3Canli2'], ['f3Canli2'], ['f3Canli2', 'f3Dy5']],
  sahneler: [
    sResim(0, 'Ortak özellikler', [
      ['Bütün canlılar beslenir.', '🍽️', 'Beslenme', 'Enerji'],
      ['Bütün canlılar solunum yapar.', '🌬️', 'Solunum', 'Oksijen'],
      ['Bütün canlılar büyür ve gelişir.', '📈', 'Büyüme', 'Gelişme'],
      ['Bütün canlılar ürer.', '🐣', 'Üreme', 'Yavru']
    ], ['Beslenme, solunum, büyüme, üreme, hareket ve boşaltım ortak özelliklerdir.', 'Ortak özellikler']),
    sResim(1, 'Bitkiler de canlıdır', [
      ['Bitkiler kökleriyle su ve besin alır.', '🌱', 'Beslenme', 'Kök'],
      ['Yapraklarıyla solunum yapar.', '🍃', 'Solunum', 'Yaprak'],
      ['Tohumla ürer.', '🌰', 'Üreme', 'Tohum'],
      ['Işığa doğru yavaşça hareket eder.', '🌻', 'Hareket', 'Işığa doğru']
    ], ['Bitkiler de canlıların bütün özelliklerini taşır.', 'Bitkiler canlıdır']),
    sIki(2, 'Canlı mı, cansız mı?', 'Canlı', 'Cansız', [
      ['Varlıkları ayıralım.', null, null, 'Canlı / cansız'],
      ['Ağaç.', 0, 'Ağaç'],
      ['Taş.', 1, 'Taş'],
      ['Kedi.', 0, 'Kedi'],
      ['Masa.', 1, 'Masa'],
      ['Çiçek.', 0, 'Çiçek'],
      ['Kalem.', 1, 'Kalem']
    ], ['Canlılar beslenir, büyür ve ürer; cansızlar bunları yapmaz.', 'Canlı · cansız'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(['ağaç', 'kedi', 'çiçek', 'kuş', 'balık', 'çimen']).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x, grup: 0, neden: x.charAt(0).toLocaleUpperCase('tr') + x.slice(1) + ' beslenir, büyür ve ürer: canlıdır.' }); });
      r.shuffle(['taş', 'masa', 'kalem', 'bardak', 'araba', 'kitap']).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x, grup: 1, neden: x.charAt(0).toLocaleUpperCase('tr') + x.slice(1) + ' beslenmez ve üremez: cansızdır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Varlıkları canlı ve cansız olarak ayır.', gruplar: ['Canlı', 'Cansız'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Canlı', 'Cansız'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Canlı', 'Cansız'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
