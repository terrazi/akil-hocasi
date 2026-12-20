/* ===== 3. sınıf Kur'an Okuma · 1-3. Üniteler =====
   Bu dersi Emin ve Emine anlatır (hayvan karakterler dinî derslerde kullanılmaz).
   Arap harfleri Amiri yazı tipiyle gösterilir; seslendirmede harflerin ve okunuşların Türkçe karşılığı söylenir. */
BIRIM['3|kur'] = ['1. Ünite: Harfleri Tanıyalım', '2. Ünite: Harekeler', '3. Ünite: Cezm ve Şedde',
  '4. Ünite: Uzatma ve Tenvin', '5. Ünite: Kısa Sureler'];

/* [harf, adı, Türkçedeki yakın ses, sıra] */
const AR_HARF = [
  ['ا', 'elif', 'a', 1], ['ب', 'be', 'b', 2], ['ت', 'te', 't', 3], ['ث', 'se', 'peltek s', 4],
  ['ج', 'cim', 'c', 5], ['ح', 'ha', 'kalın h', 6], ['خ', 'hı', 'hırıltılı h', 7], ['د', 'dal', 'd', 8],
  ['ذ', 'zel', 'peltek z', 9], ['ر', 'ra', 'r', 10], ['ز', 'ze', 'z', 11], ['س', 'sin', 's', 12],
  ['ش', 'şın', 'ş', 13], ['ص', 'sad', 'kalın s', 14], ['ض', 'dad', 'kalın d', 15], ['ط', 'tı', 'kalın t', 16],
  ['ظ', 'zı', 'kalın z', 17], ['ع', 'ayın', 'boğazdan a', 18], ['غ', 'gayın', 'boğazdan g', 19], ['ف', 'fe', 'f', 20],
  ['ق', 'kaf', 'kalın k', 21], ['ك', 'kef', 'ince k', 22], ['ل', 'lam', 'l', 23], ['م', 'mim', 'm', 24],
  ['ن', 'nun', 'n', 25], ['و', 'vav', 'v', 26], ['ه', 'he', 'ince h', 27], ['ي', 'ye', 'y', 28]
];
/* harekeli okunuşlar: [harf+hareke, okunuşu, hareke adı] */
const AR_HAREKE = [['üstün', 'e / a', 'Harfin üstüne konan küçük çizgidir; harf "e" ya da "a" sesiyle okunur.'],
  ['esre', 'i / ı', 'Harfin altına konan küçük çizgidir; harf "i" ya da "ı" sesiyle okunur.'],
  ['ötre', 'u / ü', 'Harfin üstüne konan küçük "vav" işaretidir; harf "u" ya da "ü" sesiyle okunur.']];
const AR_ORNEK = [
  ['بَ', 'be', 'üstün'], ['بِ', 'bi', 'esre'], ['بُ', 'bu', 'ötre'],
  ['تَ', 'te', 'üstün'], ['تِ', 'ti', 'esre'], ['تُ', 'tu', 'ötre'],
  ['دَ', 'de', 'üstün'], ['دِ', 'di', 'esre'], ['دُ', 'du', 'ötre'],
  ['رَ', 're', 'üstün'], ['رِ', 'ri', 'esre'], ['رُ', 'ru', 'ötre'],
  ['سَ', 'se', 'üstün'], ['سِ', 'si', 'esre'], ['سُ', 'su', 'ötre'],
  ['كَ', 'ke', 'üstün'], ['كِ', 'ki', 'esre'], ['كُ', 'ku', 'ötre'],
  ['لَ', 'le', 'üstün'], ['لِ', 'li', 'esre'], ['لُ', 'lu', 'ötre'],
  ['مَ', 'me', 'üstün'], ['مِ', 'mi', 'esre'], ['مُ', 'mu', 'ötre'],
  ['نَ', 'ne', 'üstün'], ['نِ', 'ni', 'esre'], ['نُ', 'nu', 'ötre'],
  ['يَ', 'ye', 'üstün'], ['يِ', 'yi', 'esre'], ['يُ', 'yu', 'ötre']
];
/* cezm (sükûn) ve şedde örnekleri */
const AR_CEZM = [['اَبْ', 'eb', 'Cezmli harf sessiz okunur; önündeki harfe bağlanır.'],
  ['اَتْ', 'et', 'Cezm, harfin üstündeki küçük daire işaretidir.'],
  ['اَسْ', 'es', 'Cezmli harf harekesizdir, tek başına ses vermez.'],
  ['اَمْ', 'em', 'Cezmli mim, kendinden önceki harfe bağlanarak okunur.'],
  ['اَنْ', 'en', 'Cezmli nun önündeki harfle birlikte okunur.'],
  ['اَرْ', 'er', 'Cezmli ra, kendinden önceki harekeli harfe bağlanır.']];
const AR_SEDDE = [['بَّ', 'bbe', 'Şedde, harfin iki kez okunduğunu gösterir.'],
  ['دَّ', 'dde', 'Şeddeli harf vurgulu ve uzatmadan, çift okunur.'],
  ['رَّ', 'rre', 'Şedde harfin üstüne konan küçük "w" işaretidir.'],
  ['سَّ', 'sse', 'Şeddeli harf bir kez yazılır, iki kez okunur.'],
  ['لَّ', 'lle', 'Şeddeli lam çift okunur.'],
  ['مَّ', 'mme', 'Şeddeli mim çift okunur.']];

turEkle('kHarfAd', 'KUR.3.1.1', function (r) {
  const x = r.pick(AR_HARF), y = tekilAl(r.shuffle(AR_HARF.filter(function (h) { return h[1] !== x[1]; })).map(function (h) { return h[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" harfinin adı nedir?', gk: 'kha|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0] + ' harfinin adı ' + x[1] + '. Alfabede ' + x[3] + '. sıradadır.' };
});
turEkle('kHarfSekil', 'KUR.3.1.1', function (r) {
  const x = r.pick(AR_HARF), y = tekilAl(r.shuffle(AR_HARF.filter(function (h) { return h[0] !== x[0]; })).map(function (h) { return h[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[1] + '" harfi hangisidir?', gk: 'khs|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[1] + ' harfi ' + x[0] + ' biçiminde yazılır.' };
});
turEkle('kHarfSes', 'KUR.3.1.2', function (r) {
  const x = r.pick(AR_HARF), y = tekilAl(r.shuffle(AR_HARF.filter(function (h) { return h[2] !== x[2]; })).map(function (h) { return h[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: '"' + x[1] + '" (' + x[0] + ') harfi Türkçedeki hangi sese yakındır?', gk: 'khe|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[1] + ' harfi "' + x[2] + '" sesine yakındır.' };
});
turEkle('kHarfSira', 'KUR.3.1.1', function (r) {
  const x = r.pick(AR_HARF), y = tekilAl(r.shuffle(AR_HARF.filter(function (h) { return h[3] !== x[3]; })).map(function (h) { return String(h[3]); }), 3);
  const s = secenekKur(r, String(x[3]), y);
  return { q: '"' + x[1] + '" harfi Arap alfabesinde kaçıncı sıradadır?', gk: 'khr|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[1] + ' harfi ' + x[3] + '. sıradadır.' };
});
turEkle('kHareke', 'KUR.3.2.1', function (r) {
  const x = r.pick(AR_HAREKE), y = AR_HAREKE.filter(function (h) { return h[0] !== x[0]; }).map(function (h) { return h[1]; });
  const s = secenekKur(r, x[1], y.concat(['uzatma']).slice(0, 3));
  return { q: '"' + x[0] + '" harekesi harfi hangi sesle okutur?', gk: 'kh|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('kHarekeOku', 'KUR.3.2.2', function (r) {
  const x = r.pick(AR_ORNEK), y = tekilAl(r.shuffle(AR_ORNEK.filter(function (h) { return h[1] !== x[1]; })).map(function (h) { return h[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" nasıl okunur?', gk: 'kho|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0] + ' hecesinde ' + x[2] + ' harekesi var; "' + x[1] + '" diye okunur.' };      /* harekeli yazı hecedir, harf değil */
});
turEkle('kHarekeAd', 'KUR.3.2.2', function (r) {
  const x = r.pick(AR_ORNEK), s = secenekKur(r, x[2], ['üstün', 'esre', 'ötre'].filter(function (h) { return h !== x[2]; }).concat(['cezm']).slice(0, 3));
  return { q: '"' + x[0] + '" (' + x[1] + ') okunuşunda hangi hareke vardır?', gk: 'kha2|' + x[0] + '|' + s.opts[0], opts: s.opts, ans: s.ans,
    why: '"' + x[1] + '" okunuşu ' + x[2] + ' harekesiyle olur.' };
});
turEkle('kCezm', 'KUR.3.3.1', function (r) {
  const x = r.pick(AR_CEZM), y = tekilAl(r.shuffle(AR_CEZM.filter(function (h) { return h[1] !== x[1]; })).map(function (h) { return h[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" nasıl okunur?', gk: 'kc|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ' → "' + x[1] + '". ' + x[2] };
});
turEkle('kSedde', 'KUR.3.3.2', function (r) {
  const x = r.pick(AR_SEDDE), y = tekilAl(r.shuffle(AR_SEDDE.filter(function (h) { return h[1] !== x[1]; })).map(function (h) { return h[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: 'Şeddeli "' + x[0] + '" nasıl okunur?', gk: 'ks|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ' → "' + x[1] + '". ' + x[2] };
});
soruDogruYanlis('kDy', 'KUR.3.1.1', 'Kur\u2019an harfleri',
  ['Arap alfabesinde 28 harf vardır.', 'Arapça sağdan sola doğru yazılır ve okunur.', 'Üstün harekesi harfi "e" sesiyle okutur.',
   'Esre harekesi harfin altına konur.', 'Cezmli harf harekesizdir.', 'Şeddeli harf iki kez okunur.'],
  [['Arapça soldan sağa doğru okunur.', 'Arapça sağdan sola doğru okunur.'],
   ['Ötre harekesi harfi "i" sesiyle okutur.', 'Ötre harfi "u" ya da "ü" sesiyle okutur.'],
   ['Şedde harfin bir kez okunduğunu gösterir.', 'Şedde harfin iki kez okunduğunu gösterir.'],
   ['Cezm harfin uzatılarak okunmasını sağlar.', 'Cezm harfin harekesiz, sessiz okunmasını sağlar.']]);

konu({ id: 'k3-1-1', sinif: 3, ders: 'kur', birim: 0, ad: 'Arap alfabesini tanıyalım (1)', cikti: 'KUR.3.1.1',
  bolumler: ['Harfleri tanıyalım', 'İlk harfler', 'Yazma yönü'],
  turler: ['kHarfAd', 'kHarfSekil', 'kHarfSes', 'kDy'], bolumTur: [['kHarfAd', 'kDy'], ['kHarfSekil', 'kHarfSes'], ['kHarfAd', 'kHarfSira']],
  sahneler: [
    sResim(0, 'Arap alfabesi', [
      ['Merhaba! Kur\u2019an\u2019ın yazıldığı Arap alfabesinde 28 harf vardır.', '📖', '28 harf', 'Arap alfabesi'],
      ['Arapça sağdan sola doğru yazılır ve okunur.', '➡️', 'Sağdan sola', 'Yön: sağdan sola'],
      ['İlk harfin adı "elif"tir.', 'ا', 'elif', 'Birinci harf'],
      ['İkinci harfin adı "be"dir; altında bir nokta vardır.', 'ب', 'be', 'İkinci harf']
    ], ['Arap alfabesinde 28 harf vardır.', '28 harf · sağdan sola']),
    sSira(1, 'İlk altı harf', [
      ['Birinci harf: elif.', 'ا', 'elif', '1. harf'],
      ['İkinci harf: be.', 'ب', 'be', '2. harf'],
      ['Üçüncü harf: te.', 'ت', 'te', '3. harf'],
      ['Dördüncü harf: se.', 'ث', 'se', '4. harf'],
      ['Beşinci harf: cim.', 'ج', 'cim', '5. harf']
    ], ['Harfleri sırayla öğreniyoruz.', 'elif · be · te · se · cim']),
    sKart(2, 'Nokta ve biçim', [
      ['"be" harfinin altında bir nokta vardır.', 'ب be'],
      ['"te" harfinin üstünde iki nokta vardır.', 'ت te'],
      ['"se" harfinin üstünde üç nokta vardır.', 'ث se'],
      ['Noktalar harfleri birbirinden ayırır; dikkatle bakmalıyız.', 'Noktalara dikkat']
    ], ['Noktalar harfleri ayırt etmemizi sağlar.', 'Noktalara dikkat'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(AR_HARF).slice(0, 5).map(function (x) { return [x[0], x[1]]; }); };
    return [
      { yonerge: 'Harfleri adlarıyla eşleştir.', ciftler: tur(), tebrik: 'Aferin! Harfleri tanıyorsun.' },
      { yonerge: 'Bir tur daha eşleştirelim.', ciftler: tur(), tebrik: 'Çok güzel!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler! Harfleri öğrendin.' }
    ];
  })
});

konu({ id: 'k3-2-1', sinif: 3, ders: 'kur', birim: 1, ad: 'Harekeler: üstün, esre, ötre', cikti: 'KUR.3.2.1 · KUR.3.2.2',
  bolumler: ['Hareke nedir?', 'Üç hareke', 'Okuyalım'],
  turler: ['kHareke', 'kHarekeOku', 'kHarekeAd', 'kDy'], bolumTur: [['kHareke', 'kDy'], ['kHarekeAd'], ['kHarekeOku']],
  sahneler: [
    sResim(0, 'Hareke nedir?', [
      ['Merhaba! Arap harflerinin altına ve üstüne konan küçük işaretlere hareke denir.', '✏️', 'Hareke', 'Küçük işaretler'],
      ['Hareke, harfin hangi sesle okunacağını gösterir.', '🔊', 'Sesi gösterir', 'Nasıl okunur?'],
      ['Üç temel hareke vardır: üstün, esre, ötre.', '3️⃣', 'Üç hareke', 'üstün · esre · ötre'],
      ['Harekesiz harf tek başına okunamaz.', '❓', 'Harekesiz', 'Hareke gerekir']
    ], ['Harekeler harfin sesini belirler.', 'Hareke = ses']),
    sSira(1, 'Üç hareke', [
      ['Üstün harfin üstüne konur, "e" ya da "a" sesi verir.', 'بَ', 'üstün', '"be" okunur'],
      ['Esre harfin altına konur, "i" ya da "ı" sesi verir.', 'بِ', 'esre', '"bi" okunur'],
      ['Ötre harfin üstüne konur, "u" ya da "ü" sesi verir.', 'بُ', 'ötre', '"bu" okunur']
    ], ['Üstün, esre ve ötre harfin sesini değiştirir.', 'üstün · esre · ötre']),
    sKart(2, 'Birlikte okuyalım', [
      ['بَ "be" diye okunur.', 'üstün'],
      ['بِ "bi" diye okunur.', 'esre'],
      ['بُ "bu" diye okunur.', 'ötre'],
      ['Aynı kural bütün harfler için geçerlidir: تَ "te", تِ "ti", تُ "tu".', 'Her harfte aynı']
    ], ['Harekeyi görünce harfi doğru okuyabiliriz.', 'Oku ve dinle'])
  ],
  dene: DeneSecim(function (r) {
    return r.shuffle(AR_ORNEK).slice(0, 5).map(function (x) {
      const yanlis = tekilAl(r.shuffle(AR_ORNEK.filter(function (y) { return y[1] !== x[1]; })).map(function (y) { return y[1]; }), 3);
      const sec = r.shuffle([x[1]].concat(yanlis));
      return { yonerge: 'Bu hece nasıl okunur?', soru: x[0], secenekler: sec, dogru: sec.indexOf(x[1]),
        ipucu: x[2] + ' harekesi var.', tebrik: x[0] + ' → "' + x[1] + '"' };
    });
  })
});

konu({ id: 'k3-3-1', sinif: 3, ders: 'kur', birim: 2, ad: 'Cezm ve şedde', cikti: 'KUR.3.3.1 · KUR.3.3.2',
  bolumler: ['Cezm', 'Şedde', 'Okuyalım'],
  turler: ['kCezm', 'kSedde', 'kDy'], bolumTur: [['kCezm'], ['kSedde'], ['kCezm', 'kSedde']],
  sahneler: [
    sResim(0, 'Cezm (sükûn)', [
      ['Merhaba! Harfin üstündeki küçük daireye cezm denir.', '⭕', 'Cezm', 'Küçük daire'],
      ['Cezmli harf harekesizdir, tek başına ses vermez.', '🔇', 'Harekesiz', 'Sessiz harf'],
      ['Cezmli harf kendinden önceki harekeli harfe bağlanarak okunur.', '🔗', 'Bağlanır', 'Önceki harfe bağlanır'],
      ['Örnek: اَبْ "eb" diye okunur.', 'اَبْ', 'eb', 'Cezm örneği']
    ], ['Cezmli harf önceki harfe bağlanarak okunur.', 'Cezm = sessiz harf']),
    sSira(1, 'Şedde', [
      ['Şedde, harfin üstüne konan küçük bir işarettir.', 'ّ', 'şedde', 'Küçük işaret'],
      ['Şeddeli harf bir kez yazılır, iki kez okunur.', 'بَّ', 'bbe', 'İki kez okunur'],
      ['Şeddeli harf vurgulu okunur, uzatılmaz.', 'مَّ', 'mme', 'Vurgulu'],
      ['Şeddeyi görünce harfe basarak okuruz.', '💪', 'Basarak', 'Vurgu yap']
    ], ['Şeddeli harf iki kez okunur.', 'Şedde = çift harf']),
    sKart(2, 'Karşılaştıralım', [
      ['Cezm: harf sessizdir, önceki harfe bağlanır.', 'Cezm ⭕'],
      ['Şedde: harf iki kez, vurgulu okunur.', 'Şedde ّ'],
      ['اَبْ "eb" · بَّ "bbe"', 'Fark burada'],
      ['Bu iki işareti karıştırmamak için dikkatle bakmalıyız.', 'Dikkat et']
    ], ['Cezm ile şeddeyi karıştırmayalım.', 'Cezm ≠ şedde'])
  ],
  dene: DeneSecim(function (r) {
    const hepsi = AR_CEZM.concat(AR_SEDDE);
    return r.shuffle(hepsi).slice(0, 5).map(function (x) {
      const yanlis = tekilAl(r.shuffle(hepsi.filter(function (y) { return y[1] !== x[1]; })).map(function (y) { return y[1]; }), 3);
      const sec = r.shuffle([x[1]].concat(yanlis));
      return { yonerge: 'Bu nasıl okunur?', soru: x[0], secenekler: sec, dogru: sec.indexOf(x[1]), ipucu: x[2], tebrik: x[0] + ' → "' + x[1] + '"' };
    });
  })
});
