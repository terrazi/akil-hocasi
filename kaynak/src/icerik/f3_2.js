/* ===== 3. sınıf Fen Bilimleri · 3. Ünite: Kuvveti Tanıyalım · 4. Ünite: Maddeyi Tanıyalım ===== */

/* ---------- f3-3-1 Kuvvet: itme ve çekme ---------- */
const KUVVET_ORNEK = [
  ['Kapıyı iterek açmak', 'itme', 'Kapıyı kendimizden uzağa doğru hareket ettiririz.'],
  ['Çekmeceyi açmak', 'çekme', 'Çekmeceyi kendimize doğru çekeriz.'],
  ['Salıncağı sallamak', 'itme', 'Salıncağı ileri doğru iteriz.'],
  ['İpi kendine doğru çekmek', 'çekme', 'İp bize doğru gelir.'],
  ['Alışveriş arabasını sürmek', 'itme', 'Arabayı önümüzde iteriz.'],
  ['Mıknatısın demir çiviyi yaklaştırması', 'çekme', 'Mıknatıs demiri kendine çeker.'],
  ['Topa vurmak', 'itme', 'Top bizden uzaklaşır.'],
  ['Balonun ipini aşağı çekmek', 'çekme', 'Balon bize doğru iner.'],
  ['Kızağı yokuş yukarı sürüklemek', 'çekme', 'Kızağı kendimize doğru çekeriz.'],
  ['Bisikletin pedalına basmak', 'itme', 'Pedala kuvvet uygularız.']
];
const KUVVET_ETKI = [
  ['duran bir cismi hareket ettirir', 'Duran topa vurunca top hareket eder.'],
  ['hareket eden cismi durdurur', 'Yuvarlanan topu elimizle tutunca durur.'],
  ['cismin hızını artırır', 'Bisiklete pedal çevirince hızlanır.'],
  ['cismin hızını azaltır', 'Frene basınca bisiklet yavaşlar.'],
  ['cismin yönünü değiştirir', 'Gelen topa yandan vurunca yön değiştirir.'],
  ['cismin şeklini değiştirir', 'Hamuru elimizle bastırınca şekli değişir.']
];
turEkle('fkTur', 'F.3.3.1', function (r) {
  const x = r.pick(KUVVET_ORNEK), s = secenekKur(r, x[1], ['itme', 'çekme', 'itme ve çekme birlikte', 'hiçbiri'].filter(function (y) { return y !== x[1]; }).slice(0, 3));
  return { q: '"' + x[0] + '" hangi tür kuvvettir?', gk: 'fk|' + x[0], opts: s.opts, ans: s.ans, why: 'Bu bir ' + x[1] + ' kuvvetidir. ' + x[2] };
});
turEkle('fkOrnek', 'F.3.3.1', function (r) {
  const itme = r() < 0.5, dogru = r.pick(KUVVET_ORNEK.filter(function (x) { return x[1] === (itme ? 'itme' : 'çekme'); }));
  const s = secenekKur(r, dogru[0], r.shuffle(KUVVET_ORNEK.filter(function (x) { return x[1] !== dogru[1]; })).slice(0, 3).map(function (x) { return x[0]; }));
  return { q: 'Hangisi bir ' + (itme ? 'itme' : 'çekme') + ' kuvvetine örnektir?', gk: 'fko|' + dogru[0], opts: s.opts, ans: s.ans, why: dogru[0] + ': ' + dogru[2] };
});
turEkle('fkEtki', 'F.3.3.2', function (r) {
  const x = r.pick(KUVVET_ETKI), s = secenekKur(r, x[0], r.shuffle(KUVVET_ETKI.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: '"' + x[1] + '" Bu örnekte kuvvet ne yapmıştır?', gk: 'fke|' + x[0], opts: s.opts, ans: s.ans, why: 'Bu örnekte kuvvet ' + x[0] + '. ' + x[1] };
});
soruDogruYanlis('fkDy', 'F.3.3.1', 'Kuvvet',
  ['Kuvvet, itme ya da çekmedir.', 'Kuvvet duran bir cismi hareket ettirebilir.', 'Kuvvet hareket eden bir cismi durdurabilir.', 'Kuvvet cismin yönünü değiştirebilir.', 'Kuvvet cismin şeklini değiştirebilir.'],
  [['Kuvvet yalnızca itmedir.', 'Kuvvet hem itme hem çekmedir.'],
   ['Kuvvet cisimlerin şeklini asla değiştiremez.', 'Hamura bastırdığımızda şekli değişir; kuvvet şekil değiştirebilir.'],
   ['Kuvvet uygulanmadan cisimler kendiliğinden durur.', 'Hareket eden bir cismi durdurmak için kuvvet gerekir.'],
   ['Kuvvet gözle görülen bir maddedir.', 'Kuvvet madde değildir; etkisiyle anlaşılır.']]);

konu({ id: 'f3-3-1', sinif: 3, ders: 'fen', birim: 2, ad: 'Kuvvet: itme ve çekme', cikti: 'F.3.3.1 · F.3.3.2',
  bolumler: ['Kuvvet nedir?', 'İtme mi, çekme mi?', 'Kuvvetin etkileri'],
  sahneler: [
    sResim(0, 'Kuvvet: itme ve çekme', [
      ['Merhaba! Cisimlere uyguladığımız itme ve çekmeye kuvvet denir.', '💪', 'Kuvvet', 'İtme ve çekme'],
      ['Kapıyı kendimizden uzağa doğru hareket ettirirsek bu itmedir.', '🚪', 'İtme', 'Bizden uzağa'],
      ['Çekmeceyi kendimize doğru hareket ettirirsek bu çekmedir.', '🗄️', 'Çekme', 'Bize doğru'],
      ['Kuvveti gözle göremeyiz ama etkisini görürüz.', '👀', 'Etkisi görülür', 'Kuvvet görünmez.']
    ], ['Kuvvet itme ya da çekmedir.', 'Kuvvet = itme / çekme']),
    sIki(1, 'İtme mi, çekme mi?', 'İtme', 'Çekme', [
      ['Cismi bizden uzağa götüren kuvvet itme, bize yaklaştıran kuvvet çekmedir.', null, null, 'Uzağa: itme · bize: çekme'],
      ['Topa vurmak.', 0, 'Topa vurmak'],
      ['İpi kendine doğru çekmek.', 1, 'İpi çekmek'],
      ['Alışveriş arabasını sürmek.', 0, 'Arabayı sürmek'],
      ['Mıknatısın çiviyi kendine çekmesi.', 1, 'Mıknatıs çeker'],
      ['Salıncağı sallamak.', 0, 'Salıncağı itmek'],
      ['Çekmeceyi açmak.', 1, 'Çekmeceyi açmak']
    ], ['Yönüne bakarak itme mi çekme mi olduğunu anlarız.', 'Yöne bak']),
    sKart(2, 'Kuvvetin etkileri', [
      ['Hareket', 'Duran cismi hareket ettirir, hareket edeni durdurur.'],
      ['Hız ve yön', 'Cismin hızını artırır ya da azaltır; yönünü değiştirebilir.'],
      ['Şekil', 'Hamur, sünger ve yay gibi cisimlerin şeklini değiştirebilir.']
    ], ['Kuvvetin etkisini hareket, hız, yön ve şekilde görürüz.', 'Hareket · hız · yön · şekil'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(KUVVET_ORNEK.filter(function (x) { return x[1] === 'itme'; })).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[2] }); });
      r.shuffle(KUVVET_ORNEK.filter(function (x) { return x[1] === 'çekme'; })).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[2] }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Örnekleri itme ve çekme olarak ayır.', gruplar: ['İtme', 'Çekme'], genis: true, ogeler: tur(), tebrik: 'Harika! İtme ve çekmeyi ayırt ediyorsun.' },
      { yonerge: 'Bir tur daha. Cisim bizden uzaklaşıyor mu, bize yaklaşıyor mu?', gruplar: ['İtme', 'Çekme'], genis: true, ogeler: tur(), tebrik: 'Doğru! Yöne bakmak işe yarıyor.' },
      { yonerge: 'Son tur.', gruplar: ['İtme', 'Çekme'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Kuvveti öğrendin.' }
    ];
  }),
  turler: ['fkTur', 'fkOrnek', 'fkEtki', 'fkDy', 'fkCift'], bolumTur: [['fkTur', 'fkDy'], ['fkOrnek', 'fkTur'], ['fkEtki', 'fkDy']] });

/* ---------- f3-4-1 Maddeyi tanıyalım: katı, sıvı, gaz ---------- */
const MADDE = [
  ['taş', 'katı', 'belirli şekli ve hacmi vardır'], ['kalem', 'katı', 'belirli şekli ve hacmi vardır'], ['buz', 'katı', 'belirli şekli ve hacmi vardır'],
  ['tahta', 'katı', 'belirli şekli ve hacmi vardır'], ['demir', 'katı', 'belirli şekli ve hacmi vardır'], ['cam', 'katı', 'belirli şekli ve hacmi vardır'],
  ['su', 'sıvı', 'bulunduğu kabın şeklini alır'], ['süt', 'sıvı', 'bulunduğu kabın şeklini alır'], ['zeytinyağı', 'sıvı', 'bulunduğu kabın şeklini alır'],
  ['meyve suyu', 'sıvı', 'bulunduğu kabın şeklini alır'], ['sirke', 'sıvı', 'bulunduğu kabın şeklini alır'],
  ['hava', 'gaz', 'bulunduğu kabın her yerini doldurur'], ['su buharı', 'gaz', 'bulunduğu kabın her yerini doldurur'],
  ['balondaki gaz', 'gaz', 'bulunduğu kabın her yerini doldurur'], ['doğal gaz', 'gaz', 'bulunduğu kabın her yerini doldurur']
];
const MADDE_OZELLIK = [
  ['katı', 'belirli bir şekli ve hacmi vardır', 'Elle tutulabilir, şekli kolay değişmez.'],
  ['sıvı', 'belirli bir hacmi vardır ama bulunduğu kabın şeklini alır', 'Akar, dökülür.'],
  ['gaz', 'belirli bir şekli ve hacmi yoktur, kabın her yerini doldurur', 'Her yöne yayılır.']
];
const MADDE_DEGISIM = [
  ['Buzun erimesi', 'katıdan sıvıya', 'Isı alınca buz suya dönüşür.'],
  ['Suyun donması', 'sıvıdan katıya', 'Isı kaybedince su buza dönüşür.'],
  ['Suyun buharlaşması', 'sıvıdan gaza', 'Isı alınca su, su buharına dönüşür.'],
  ['Su buharının yoğuşması', 'gazdan sıvıya', 'Soğuyunca su buharı tekrar suya dönüşür.'],
  ['Çikolatanın erimesi', 'katıdan sıvıya', 'Isı alınca çikolata akıcı hâle gelir.'],
  ['Mumun donması', 'sıvıdan katıya', 'Soğuyan erimiş mum katılaşır.']
];
turEkle('fmHal', 'F.3.4.1', function (r) {
  const x = r.pick(MADDE), s = secenekKur(r, x[1], ['katı', 'sıvı', 'gaz'].filter(function (y) { return y !== x[1]; }).concat(['hiçbiri']));
  return { q: '"' + x[0] + '" hangi hâldedir?', gk: 'fm|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + ' hâldedir; ' + x[2] + '.' };
});
turEkle('fmOzellik', 'F.3.4.1', function (r) {
  const x = r.pick(MADDE_OZELLIK), s = secenekKur(r, x[1], MADDE_OZELLIK.filter(function (y) { return y !== x; }).map(function (y) { return y[1]; }).concat(['hiçbir özelliği yoktur']));
  return { q: '"' + x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + '" maddelerin özelliği nedir?', gk: 'fmo|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' maddelerin ' + x[1] + '. ' + x[2] };
});
turEkle('fmDegisim', 'F.3.4.2', function (r) {
  const x = r.pick(MADDE_DEGISIM), s = secenekKur(r, x[1], ['katıdan sıvıya', 'sıvıdan katıya', 'sıvıdan gaza', 'gazdan sıvıya'].filter(function (y) { return y !== x[1]; }));
  return { q: '"' + x[0] + '" hangi hâl değişimidir?', gk: 'fmd|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + ' geçiştir. ' + x[2] };
});
turEkle('fmOrnek', 'F.3.4.1', function (r) {
  const h = r.pick(['katı', 'sıvı', 'gaz']), dogru = r.pick(MADDE.filter(function (x) { return x[1] === h; }))[0];
  const s = secenekKur(r, dogru, r.shuffle(MADDE.filter(function (x) { return x[1] !== h; })).slice(0, 3).map(function (x) { return x[0]; }));
  return { q: 'Hangisi ' + h + ' hâldedir?', gk: 'fmr|' + h + dogru, opts: s.opts, ans: s.ans, why: dogru.charAt(0).toLocaleUpperCase('tr') + dogru.slice(1) + ' ' + h + ' hâldedir.' };
});

konu({ id: 'f3-4-1', sinif: 3, ders: 'fen', birim: 3, ad: 'Maddenin hâlleri: katı, sıvı, gaz', cikti: 'F.3.4.1 · F.3.4.2',
  bolumler: ['Üç hâl', 'Özellikleri', 'Hâl değişimleri'],
  sahneler: [
    sResim(0, 'Maddenin üç hâli', [
      ['Merhaba! Çevremizdeki maddeler katı, sıvı ya da gaz hâlde bulunur.', '🧊', 'Katı', 'Taş, buz, kalem'],
      ['Katıların belirli bir şekli ve hacmi vardır.', '🪨', 'Şekli belli', 'Şekli kolay değişmez.'],
      ['Sıvılar bulundukları kabın şeklini alır.', '💧', 'Sıvı', 'Su, süt, yağ'],
      ['Gazlar bulundukları kabın her yerini doldurur.', '💨', 'Gaz', 'Hava, su buharı']
    ], ['Katı, sıvı ve gaz: maddenin üç hâli.', 'Katı · sıvı · gaz']),
    sIki(1, 'Hâllerin özellikleri', 'Hâl', 'Özelliği', [
      ['Her hâlin kendine özgü özellikleri vardır.', null, null, 'Her hâlin ayrı özelliği var.'],
      ['Katı.', 0, 'katı'],
      ['Belirli şekli ve hacmi vardır.', 1, 'şekli ve hacmi belli'],
      ['Sıvı.', 0, 'sıvı'],
      ['Hacmi bellidir, kabın şeklini alır.', 1, 'kabın şeklini alır'],
      ['Gaz.', 0, 'gaz'],
      ['Şekli ve hacmi yoktur, her yeri doldurur.', 1, 'her yeri doldurur']
    ], ['Şekil ve hacme bakarak hâli anlarız.', 'Şekil + hacim → hâl']),
    sSira(2, 'Hâl değişimleri', [
      ['Buz ısı alınca erir ve suya dönüşür.', '🧊', 'Erime', 'katı → sıvı'],
      ['Su ısı kaybedince donar ve buz olur.', '❄️', 'Donma', 'sıvı → katı'],
      ['Su ısı alınca buharlaşır ve su buharı olur.', '♨️', 'Buharlaşma', 'sıvı → gaz'],
      ['Su buharı soğuyunca yoğuşur ve tekrar su olur.', '💦', 'Yoğuşma', 'gaz → sıvı']
    ], ['Isı alıp vermek maddenin hâlini değiştirir.', 'Isı → hâl değişimi'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      ['katı', 'sıvı', 'gaz'].forEach(function (h) {
        r.shuffle(MADDE.filter(function (x) { return x[1] === h; })).slice(0, 2).forEach(function (x) { l.push({ ad: x[0], grup: ['katı', 'sıvı', 'gaz'].indexOf(h), neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + h + ' hâldedir; ' + x[2] + '.' }); });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Maddeleri hâllerine göre ayır.', gruplar: ['Katı', 'Sıvı', 'Gaz'], genis: true, ogeler: tur(), tebrik: 'Harika! Maddenin hâllerini biliyorsun.' },
      { yonerge: 'Bir tur daha. Şekli belli mi, kabın şeklini mi alıyor?', gruplar: ['Katı', 'Sıvı', 'Gaz'], genis: true, ogeler: tur(), tebrik: 'Doğru! Özelliklere bakmak işe yarıyor.' },
      { yonerge: 'Son tur.', gruplar: ['Katı', 'Sıvı', 'Gaz'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Üç hâli de öğrendin.' }
    ];
  }),
  turler: ['fmHal', 'fmOzellik', 'fmDegisim', 'fmOrnek', 'fmCift'], bolumTur: [['fmHal', 'fmOrnek'], ['fmOzellik'], ['fmDegisim', 'fmHal']] });

/* madde örneklerini genişlet */
[['kitap', 'katı', 'belirli şekli ve hacmi vardır'], ['kaşık', 'katı', 'belirli şekli ve hacmi vardır'],
 ['tuz', 'katı', 'belirli şekli ve hacmi vardır'], ['şeker', 'katı', 'belirli şekli ve hacmi vardır'],
 ['tebeşir', 'katı', 'belirli şekli ve hacmi vardır'], ['toprak', 'katı', 'belirli şekli ve hacmi vardır'],
 ['anahtar', 'katı', 'belirli şekli ve hacmi vardır'], ['top', 'katı', 'belirli şekli ve hacmi vardır'],
 ['ayran', 'sıvı', 'bulunduğu kabın şeklini alır'], ['çay', 'sıvı', 'bulunduğu kabın şeklini alır'],
 ['bal', 'sıvı', 'bulunduğu kabın şeklini alır'], ['şampuan', 'sıvı', 'bulunduğu kabın şeklini alır'],
 ['kolonya', 'sıvı', 'bulunduğu kabın şeklini alır'], ['deniz suyu', 'sıvı', 'bulunduğu kabın şeklini alır'],
 ['oksijen', 'gaz', 'bulunduğu kabın her yerini doldurur'], ['karbondioksit', 'gaz', 'bulunduğu kabın her yerini doldurur'],
 ['balondaki helyum', 'gaz', 'bulunduğu kabın her yerini doldurur'], ['buhar', 'gaz', 'bulunduğu kabın her yerini doldurur'],
 ['tüpteki gaz', 'gaz', 'bulunduğu kabın her yerini doldurur']].forEach(function (x) { MADDE.push(x); });

/* kuvvet örneklerini genişlet */
[['Kapıyı çekerek kapatmak', 'çekme', 'Kapı bize doğru gelir.'],
 ['Masayı öne doğru sürmek', 'itme', 'Masa bizden uzaklaşır.'],
 ['Perdeyi kendine doğru çekmek', 'çekme', 'Perde bize yaklaşır.'],
 ['Düğmeye basmak', 'itme', 'Düğmeyi içeri doğru iteriz.'],
 ['Bahçe hortumunu çekmek', 'çekme', 'Hortum bize doğru gelir.'],
 ['Sandalyeyi geriye itmek', 'itme', 'Sandalye uzaklaşır.'],
 ['Kızağı iple çekmek', 'çekme', 'Kızak bize doğru gelir.'],
 ['Bisikleti ileri itmek', 'itme', 'Bisiklet önümüze doğru gider.'],
 ['Zile basmak', 'itme', 'Zilin düğmesini iteriz.'],
 ['Balığı oltayla çekmek', 'çekme', 'Olta yukarı doğru çekilir.'],
 ['Arabanın camını yukarı itmek', 'itme', 'Cam yukarı doğru itilir.'],
 ['Kovayı kuyudan çekmek', 'çekme', 'Kova yukarı, bize doğru gelir.']].forEach(function (x) { KUVVET_ORNEK.push(x); });

turEkle('fmCift', 'F.3.4.1', function (r) {
  const h = r.pick(['katı', 'sıvı', 'gaz']), dogru = r.pick(MADDE.filter(function (x) { return x[1] === h; }));
  const yanlis = r.shuffle(MADDE.filter(function (x) { return x[1] !== h; })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, dogru[0], yanlis);
  return { q: 'Hangisi ' + h + ' hâldedir?', gk: 'fmc|' + dogru[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: dogru[0].charAt(0).toLocaleUpperCase('tr') + dogru[0].slice(1) + ' ' + h + ' hâldedir; ' + dogru[2] + '.' };
});
turEkle('fkCift', 'F.3.3.1', function (r) {
  const itme = r() < 0.5, dogru = r.pick(KUVVET_ORNEK.filter(function (x) { return x[1] === (itme ? 'itme' : 'çekme'); }));
  const yanlis = r.shuffle(KUVVET_ORNEK.filter(function (x) { return x[1] !== dogru[1]; })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, dogru[0], yanlis);
  return { q: 'Hangisinde cisme ' + (itme ? 'itme' : 'çekme') + ' kuvveti uygulanır?', gk: 'fkc|' + dogru[0] + '|' + yanlis[0],
    opts: s.opts, ans: s.ans, why: dogru[0] + ': ' + dogru[2] };
});
