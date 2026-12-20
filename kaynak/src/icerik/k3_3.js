/* ===== Kur'an Okuma · ek konular (3. ve 4. sınıf) ===== */

/* harf öbekleri: her konu alfabenin bir bölümünü işler */
const AR_OBEK = [
  { ad: 'dal\u2019dan ze\u2019ye', bas: 7, son: 10 },
  { ad: 'sin\u2019den dad\u2019a', bas: 11, son: 14 },
  { ad: 'tı\u2019dan fe\u2019ye', bas: 15, son: 19 },
  { ad: 'kaf\u2019tan ye\u2019ye', bas: 20, son: 27 }
];
/* harflerin noktası: [harf, nokta sayısı ve yeri] */
const AR_NOKTA = [
  ['ب', 'altında bir nokta'], ['ت', 'üstünde iki nokta'], ['ث', 'üstünde üç nokta'], ['ج', 'içinde bir nokta'],
  ['خ', 'üstünde bir nokta'], ['ذ', 'üstünde bir nokta'], ['ز', 'üstünde bir nokta'], ['ش', 'üstünde üç nokta'],
  ['ض', 'üstünde bir nokta'], ['ظ', 'üstünde bir nokta'], ['غ', 'üstünde bir nokta'], ['ف', 'üstünde bir nokta'],
  ['ق', 'üstünde iki nokta'], ['ن', 'üstünde bir nokta'], ['ي', 'altında iki nokta'],
  ['ا', 'noktasız'], ['ح', 'noktasız'], ['د', 'noktasız'], ['ر', 'noktasız'], ['س', 'noktasız'],
  ['ص', 'noktasız'], ['ط', 'noktasız'], ['ع', 'noktasız'], ['ك', 'noktasız'], ['ل', 'noktasız'],
  ['م', 'noktasız'], ['و', 'noktasız'], ['ه', 'noktasız']
];
/* kalın (tefhim) ve ince okunan harfler */
const AR_KALIN = [
  ['ص', 'kalın'], ['ض', 'kalın'], ['ط', 'kalın'], ['ظ', 'kalın'], ['ق', 'kalın'], ['غ', 'kalın'], ['خ', 'kalın'],
  ['س', 'ince'], ['د', 'ince'], ['ت', 'ince'], ['ز', 'ince'], ['ك', 'ince'], ['ه', 'ince'], ['ي', 'ince']
];
/* hece çalışmaları: [yazılış, okunuş, açıklama] */
const AR_HECE = [
  ['بَ', 'be', 'be harfi üstünle "be" okunur.'], ['بِ', 'bi', 'be harfi esreyle "bi" okunur.'],
  ['بُ', 'bu', 'be harfi ötreyle "bu" okunur.'], ['تَ', 'te', 'te harfi üstünle "te" okunur.'],
  ['تِ', 'ti', 'te harfi esreyle "ti" okunur.'], ['تُ', 'tu', 'te harfi ötreyle "tu" okunur.'],
  ['سَ', 'se', 'sin harfi üstünle "se" okunur.'], ['سِ', 'si', 'sin harfi esreyle "si" okunur.'],
  ['سُ', 'su', 'sin harfi ötreyle "su" okunur.'], ['مَ', 'me', 'mim harfi üstünle "me" okunur.'],
  ['مِ', 'mi', 'mim harfi esreyle "mi" okunur.'], ['مُ', 'mu', 'mim harfi ötreyle "mu" okunur.'],
  ['نَ', 'ne', 'nun harfi üstünle "ne" okunur.'], ['لَ', 'le', 'lam harfi üstünle "le" okunur.'],
  ['كَ', 'ke', 'kef harfi üstünle "ke" okunur.'], ['رَ', 're', 'ra harfi üstünle "re" okunur.']
];
/* sûre bilgileri: [ad, iniş yeri, âyet sayısı, konusu] */
const SURE_BILGI2 = [
  ['Fil', 'Mekke', 5, 'Kâbe\u2019yi yıkmaya gelen ordunun helâk edilişini anlatır.'],
  ['Mâûn', 'Mekke', 7, 'Yetimi itip kakmayı ve yardımı engellemeyi kınar.'],
  ['Nasr', 'Medine', 3, 'Allah\u2019ın yardımını ve fethi müjdeler.'],
  ['Tebbet', 'Mekke', 5, 'İnkârda direnenlerin sonunu anlatır.'],
  ['Kâfirûn', 'Mekke', 6, 'İnanç konusunda kesin bir tutumu bildirir.'],
  ['Kadir', 'Mekke', 5, 'Kadir Gecesi\u2019nin değerini anlatır.'],
  ['Zilzâl', 'Medine', 8, 'Kıyamet gününde yerin sarsılmasını anlatır.'],
  ['Âdiyât', 'Mekke', 11, 'Koşan atlara yemin ederek insanın nankörlüğünü anlatır.'],
  ['Kâria', 'Mekke', 11, 'Kıyamet gününü anlatır.'],
  ['Tekâsür', 'Mekke', 8, 'Çoklukla övünmenin boşluğunu anlatır.'],
  ['Hümeze', 'Mekke', 9, 'İnsanları çekiştirip alay etmeyi kınar.'],
  ['Beyyine', 'Medine', 8, 'Açık delilin gelişini anlatır.']
];
/* âyet başlangıçları (meal): [sûre, ilk âyetin meali] */
const SURE_MEAL = [
  ['Fil', 'Rabbinin fil sahiplerine ne yaptığını görmedin mi?'],
  ['Mâûn', 'Dini yalanlayanı gördün mü?'],
  ['Nasr', 'Allah\u2019ın yardımı ve fetih geldiğinde…'],
  ['Kâfirûn', 'De ki: Ey kâfirler!'],
  ['Kadir', 'Biz onu Kadir Gecesi\u2019nde indirdik.'],
  ['Zilzâl', 'Yer o şiddetli sarsıntısıyla sarsıldığında…'],
  ['Kâria', 'Kapıyı çalacak olan!'],
  ['Tekâsür', 'Çoklukla övünmek sizi oyaladı.']
];

turEkle('kHarfObek', 'KUR.3.1.1', function (r) {
  const x = r.pick(AR_HARF), y = tekilAl(r.shuffle(AR_HARF.filter(function (h) { return h[1] !== x[1]; })).map(function (h) { return h[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: 'Bu harfin adı nedir: ' + x[0], gk: 'kho|' + x[1], opts: s.opts, ans: s.ans,
    why: x[0] + ' harfinin adı "' + x[1] + '", sesi "' + x[2] + '"dır. Alfabede ' + x[3] + '. sıradadır.' };
});
turEkle('kNokta', 'KUR.3.1.2', function (r) {
  const x = r.pick(AR_NOKTA), y = tekilAl(r.shuffle(AR_NOKTA.filter(function (n) { return n[1] !== x[1]; })).map(function (n) { return n[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  const h = AR_HARF.filter(function (a) { return a[0] === x[0]; })[0];
  return { q: x[0] + ' harfinin noktası nasıldır?', gk: 'knk|' + x[0], opts: s.opts, ans: s.ans,
    why: (h ? h[1] + ' harfi' : 'Bu harf') + ' ' + trDir(x[1]) + '. Noktalar harfleri birbirinden ayırır.' };
});
turEkle('kKalin', 'KUR.4.2.1', function (r) {
  const x = r.pick(AR_KALIN), dogru = x[1] === 'kalın' ? 'kalın okunur' : 'ince okunur';
  const s = secenekKur(r, dogru, ['ince okunur', 'kalın okunur', 'hiç okunmaz'].filter(function (o) { return o !== dogru; }).concat(['uzatılarak okunur']).slice(0, 3));
  const h = AR_HARF.filter(function (a) { return a[0] === x[0]; })[0];
  return { q: x[0] + ' (' + (h ? h[1] : '') + ') harfi nasıl okunur?', gk: 'kkl|' + x[0], opts: s.opts, ans: s.ans,
    why: (h ? h[1] : 'Bu harf') + ' ' + dogru + '. Kalın okunan harfler: sad, dad, tı, zı, kaf, gayın, hı.' };
});
turEkle('kHece', 'KUR.3.2.1', function (r) {
  const x = r.pick(AR_HECE), y = tekilAl(r.shuffle(AR_HECE.filter(function (h) { return h[1] !== x[1]; })).map(function (h) { return h[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: 'Bu hece nasıl okunur: ' + x[0], gk: 'khc|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('kSureBilgi2', 'KUR.3.5.1', function (r) {
  const x = r.pick(SURE_BILGI2), hangi = r.int(0, 2);
  if (hangi === 0) {
    const y = tekilAl(r.shuffle(SURE_BILGI2.filter(function (s2) { return s2[2] !== x[2]; })).map(function (s2) { return String(s2[2]); }), 3);
    const s = secenekKur(r, String(x[2]), y);
    return { q: x[0] + ' Sûresi kaç âyettir?', gk: 'ksb|' + x[0] + '|a', opts: s.opts, ans: s.ans,
      why: x[0] + ' Sûresi ' + x[2] + ' âyettir ve ' + x[1] + '\u2019de inmiştir.' };
  }
  if (hangi === 1) {
    const s = secenekKur(r, x[1], [x[1] === 'Mekke' ? 'Medine' : 'Mekke', 'Taif', 'Kudüs']);
    return { q: x[0] + ' Sûresi nerede inmiştir?', gk: 'ksb|' + x[0] + '|y', opts: s.opts, ans: s.ans,
      why: x[0] + ' Sûresi ' + x[1] + '\u2019de inmiştir; ' + x[2] + ' âyettir.' };
  }
  const y = tekilAl(r.shuffle(SURE_BILGI2.filter(function (s2) { return s2[0] !== x[0]; })).map(function (s2) { return s2[3]; }), 3);
  const s = secenekKur(r, x[3], y);
  return { q: x[0] + ' Sûresi neyi anlatır?', gk: 'ksb|' + x[0] + '|k', opts: s.opts, ans: s.ans, uzun: true,
    why: x[0] + ' Sûresi: ' + x[3] };
});
turEkle('kSureMeal', 'KUR.3.5.1', function (r) {
  const x = r.pick(SURE_MEAL), y = tekilAl(r.shuffle(SURE_MEAL.filter(function (m) { return m[0] !== x[0]; })).map(function (m) { return m[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[1] + '" meali hangi sûrenin ilk âyetidir?', gk: 'ksm|' + x[0], opts: s.opts, ans: s.ans, uzun: true,
    why: 'Bu âyet ' + x[0] + ' Sûresi\u2019nin ilk âyetinin mealidir.' };
});
soruDogruYanlis('kDy2', 'KUR.3.1.1', 'Harfler, harekeler ve sûreler',
  ['Arap alfabesinde 28 harf vardır.', 'Arapça sağdan sola yazılır.', 'Üstün harfi "e" sesiyle okutur.',
   'Esre harfi "ı, i" sesiyle okutur.', 'Ötre harfi "u, ü" sesiyle okutur.', 'Şedde harfin iki kez okunduğunu gösterir.',
   'Cezmli harf sessiz okunur.', 'Fâtiha Sûresi namazda her rekâtta okunur.'],
  [['Arap alfabesinde 20 harf vardır.', 'Arap alfabesinde 28 harf vardır.'],
   ['Arapça soldan sağa yazılır.', 'Arapça sağdan sola yazılır.'],
   ['Şedde harfi uzatarak okutur.', 'Şedde harfi iki kez okutur; uzatmayı med sağlar.'],
   ['Elif harfinin altında bir nokta vardır.', 'Elif noktasız bir harftir.'],
   ['Kalın okunan harf yoktur.', 'Sad, dad, tı, zı, kaf, gayın ve hı kalın okunur.']]);

konu({ id: 'k3-1-2', sinif: 3, ders: 'kur', birim: 0, ad: 'Arap alfabesini tanıyalım (2)', cikti: 'KUR.3.1.1',
  bolumler: ['Dal\u2019dan ze\u2019ye', 'Sin\u2019den dad\u2019a', 'Noktalar'],
  turler: ['kHarfObek', 'kNokta', 'kDy2'], bolumTur: [['kHarfObek'], ['kHarfObek'], ['kNokta', 'kDy2']],
  sahneler: [
    sSira(0, 'Dal\u2019dan ze\u2019ye', [
      ['Sekizinci harf: dal.', 'د', 'dal', '8. harf'],
      ['Dokuzuncu harf: zel, üstünde bir nokta.', 'ذ', 'zel', '9. harf'],
      ['Onuncu harf: ra.', 'ر', 'ra', '10. harf'],
      ['On birinci harf: ze, üstünde bir nokta.', 'ز', 'ze', '11. harf']
    ], ['Dal, zel, ra ve ze harflerini öğreniyoruz.', 'dal · zel · ra · ze']),
    sSira(1, 'Sin\u2019den dad\u2019a', [
      ['On ikinci harf: sin.', 'س', 'sin', '12. harf'],
      ['On üçüncü harf: şın, üstünde üç nokta.', 'ش', 'şın', '13. harf'],
      ['On dördüncü harf: sad, kalın okunur.', 'ص', 'sad', '14. harf'],
      ['On beşinci harf: dad, kalın okunur.', 'ض', 'dad', '15. harf']
    ], ['Sin, şın, sad ve dad harflerini öğreniyoruz.', 'sin · şın · sad · dad']),
    sKart(2, 'Noktalar harfleri ayırır', [
      ['"dal" noktasızdır, "zel"in üstünde bir nokta vardır.', 'د / ذ'],
      ['"ra" noktasızdır, "ze"nin üstünde bir nokta vardır.', 'ر / ز'],
      ['"sin" noktasızdır, "şın"ın üstünde üç nokta vardır.', 'س / ش'],
      ['"sad" noktasızdır, "dad"ın üstünde bir nokta vardır.', 'ص / ض']
    ], ['Benzer harfler noktalarıyla ayrılır.', 'Noktalar'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(AR_NOKTA.filter(function (n) { return n[1] === 'noktasız'; })).slice(0, 3)
        .forEach(function (x) { const h = AR_HARF.filter(function (a) { return a[0] === x[0]; })[0]; l.push({ ad: x[0] + ' (' + (h ? h[1] : '') + ')', grup: 0, neden: (h ? h[1] : 'Bu harf') + ' noktasızdır.' }); });
      r.shuffle(AR_NOKTA.filter(function (n) { return n[1] !== 'noktasız'; })).slice(0, 3)
        .forEach(function (x) { const h = AR_HARF.filter(function (a) { return a[0] === x[0]; })[0]; l.push({ ad: x[0] + ' (' + (h ? h[1] : '') + ')', grup: 1, neden: (h ? h[1] : 'Bu harf') + ' ' + trDir(x[1]) + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Harfleri noktasına göre ayır.', gruplar: ['Noktasız', 'Noktalı'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Noktasız', 'Noktalı'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Noktasız', 'Noktalı'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'k3-1-3', sinif: 3, ders: 'kur', birim: 0, ad: 'Arap alfabesini tanıyalım (3)', cikti: 'KUR.3.1.1',
  bolumler: ['Tı\u2019dan fe\u2019ye', 'Kaf\u2019tan ye\u2019ye', 'Alfabeyi tamamlayalım'],
  turler: ['kHarfObek', 'kNokta', 'kDy2'], bolumTur: [['kHarfObek'], ['kHarfObek'], ['kHarfObek', 'kNokta', 'kDy2']],
  sahneler: [
    sSira(0, 'Tı\u2019dan fe\u2019ye', [
      ['On altıncı harf: tı, kalın okunur.', 'ط', 'tı', '16. harf'],
      ['On yedinci harf: zı, kalın okunur.', 'ظ', 'zı', '17. harf'],
      ['On sekizinci harf: ayın, boğazdan çıkar.', 'ع', 'ayın', '18. harf'],
      ['On dokuzuncu harf: gayın.', 'غ', 'gayın', '19. harf'],
      ['Yirminci harf: fe.', 'ف', 'fe', '20. harf']
    ], ['Tı, zı, ayın, gayın ve fe harflerini öğreniyoruz.', 'tı · zı · ayın · gayın · fe']),
    sSira(1, 'Kaf\u2019tan ye\u2019ye', [
      ['Yirmi birinci harf: kaf, kalın okunur.', 'ق', 'kaf', '21. harf'],
      ['Yirmi ikinci harf: kef, ince okunur.', 'ك', 'kef', '22. harf'],
      ['Yirmi üçüncü harf: lam.', 'ل', 'lam', '23. harf'],
      ['Yirmi dördüncü harf: mim.', 'م', 'mim', '24. harf'],
      ['Son harf: ye.', 'ي', 'ye', '28. harf']
    ], ['Kaf, kef, lam, mim ve ye harflerini öğreniyoruz.', 'kaf · kef · lam · mim · ye']),
    sKart(2, 'Alfabeyi tamamlayalım', [
      ['Arap alfabesinde 28 harf vardır.', '28 harf'],
      ['İlk harf elif, son harf yedir.', 'ا … ي'],
      ['Yedi harf kalın okunur: sad, dad, tı, zı, kaf, gayın, hı.', 'Kalın harfler'],
      ['Altı harf kendinden sonraki harfe bitişmez.', 'ا د ذ ر ز و']
    ], ['Alfabeyi tamamladık.', 'Alfabe tamam'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(AR_KALIN.filter(function (k) { return k[1] === 'kalın'; })).slice(0, 3)
        .forEach(function (x) { const h = AR_HARF.filter(function (a) { return a[0] === x[0]; })[0]; l.push({ ad: x[0] + ' (' + (h ? h[1] : '') + ')', grup: 0, neden: (h ? h[1] : 'Bu harf') + ' kalın okunur.' }); });
      r.shuffle(AR_KALIN.filter(function (k) { return k[1] === 'ince'; })).slice(0, 3)
        .forEach(function (x) { const h = AR_HARF.filter(function (a) { return a[0] === x[0]; })[0]; l.push({ ad: x[0] + ' (' + (h ? h[1] : '') + ')', grup: 1, neden: (h ? h[1] : 'Bu harf') + ' ince okunur.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Harfleri okunuşuna göre ayır.', gruplar: ['Kalın', 'İnce'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Kalın', 'İnce'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Kalın', 'İnce'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'k3-2-2', sinif: 3, ders: 'kur', birim: 1, ad: 'Harekelerle heceler', cikti: 'KUR.3.2.1',
  bolumler: ['Üstünlü heceler', 'Esreli ve ötreli heceler', 'Hece okuma alıştırması'],
  turler: ['kHece', 'kDy2'], bolumTur: [['kHece'], ['kHece'], ['kHece', 'kDy2']],
  sahneler: [
    sSira(0, 'Üstünlü heceler', [
      ['Üstün harfi "e" sesiyle okutur.', 'بَ', 'be', 'Üstün'],
      ['"te" harfi üstünle "te" okunur.', 'تَ', 'te', 'Üstün'],
      ['"sin" harfi üstünle "se" okunur.', 'سَ', 'se', 'Üstün'],
      ['"mim" harfi üstünle "me" okunur.', 'مَ', 'me', 'Üstün']
    ], ['Üstün harfe "e" sesi verir.', 'Üstünlü heceler']),
    sSira(1, 'Esreli ve ötreli heceler', [
      ['Esre harfi "i" sesiyle okutur.', 'بِ', 'bi', 'Esre'],
      ['Ötre harfi "u" sesiyle okutur.', 'بُ', 'bu', 'Ötre'],
      ['"te" esreyle "ti", ötreyle "tu" okunur.', 'تِ تُ', 'ti · tu', 'Esre · ötre'],
      ['"mim" esreyle "mi", ötreyle "mu" okunur.', 'مِ مُ', 'mi · mu', 'Esre · ötre']
    ], ['Esre "i", ötre "u" sesi verir.', 'Esre · ötre']),
    sKart(2, 'Hece okuma alıştırması', [
      ['بَ تَ سَ مَ → be te se me', 'Üstünlü sıra'],
      ['بِ تِ سِ مِ → bi ti si mi', 'Esreli sıra'],
      ['بُ تُ سُ مُ → bu tu su mu', 'Ötreli sıra'],
      ['نَ لَ كَ رَ → ne le ke re', 'Karışık alıştırma']
    ], ['Heceleri harekeye göre okuyoruz.', 'Hece alıştırması'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(AR_HECE.filter(function (h) { return /[aeı]e$|e$/.test(h[1]) && h[0].indexOf('َ') >= 0; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0] + ' (' + x[1] + ')', grup: 0, neden: x[2] }); });
      r.shuffle(AR_HECE.filter(function (h) { return h[0].indexOf('ُ') >= 0; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0] + ' (' + x[1] + ')', grup: 1, neden: x[2] }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Heceleri harekesine göre ayır.', gruplar: ['Üstünlü', 'Ötreli'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Üstünlü', 'Ötreli'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Üstünlü', 'Ötreli'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'k3-5-2', sinif: 3, ders: 'kur', birim: 4, ad: 'Fil ve Mâûn sûreleri', cikti: 'KUR.3.5.1',
  bolumler: ['Fil Sûresi', 'Mâûn Sûresi', 'Ne anlatıyor?'],
  turler: ['kSureBilgi2', 'kSureMeal', 'kDy2'], bolumTur: [['kSureBilgi2'], ['kSureBilgi2'], ['kSureMeal', 'kDy2']],
  sahneler: [
    sKart(0, 'Fil Sûresi', [
      ['Fil Sûresi Mekke\u2019de inmiştir ve 5 âyettir.', 'Fil · 5 âyet'],
      ['Kâbe\u2019yi yıkmaya gelen ordunun helâk edilişini anlatır.', 'Konusu'],
      ['"Rabbinin fil sahiplerine ne yaptığını görmedin mi?" diye başlar.', 'İlk âyetin meali'],
      ['Allah\u2019ın Kâbe\u2019yi koruduğunu öğretir.', 'Öğüdü']
    ], ['Fil Sûresi Kâbe\u2019nin korunuşunu anlatır.', 'Fil Sûresi']),
    sKart(1, 'Mâûn Sûresi', [
      ['Mâûn Sûresi Mekke\u2019de inmiştir ve 7 âyettir.', 'Mâûn · 7 âyet'],
      ['Yetimi itip kakmayı kınar.', 'Konusu'],
      ['Namazı gereği gibi kılmayanları uyarır.', 'Uyarısı'],
      ['Yardımlaşmanın önemini öğretir.', 'Öğüdü']
    ], ['Mâûn Sûresi yardımlaşmayı öğütler.', 'Mâûn Sûresi']),
    sIki(2, 'Hangi sûre?', 'Fil', 'Mâûn', [
      ['Konuları ayıralım.', null, null, 'Fil / Mâûn'],
      ['Kâbe\u2019yi yıkmaya gelen ordu.', 0, 'Fil'],
      ['Yetimi itip kakmak.', 1, 'Mâûn'],
      ['Beş âyettir.', 0, 'Fil'],
      ['Yedi âyettir.', 1, 'Mâûn'],
      ['Ebâbil kuşları.', 0, 'Fil'],
      ['Yardımı engellemek.', 1, 'Mâûn']
    ], ['İki sûrenin konularını ayırt ediyoruz.', 'Fil · Mâûn'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(SURE_BILGI2.filter(function (s) { return s[1] === 'Mekke'; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0] + ' Sûresi', grup: 0, neden: x[0] + ' Sûresi Mekke\u2019de inmiştir.' }); });
      r.shuffle(SURE_BILGI2.filter(function (s) { return s[1] === 'Medine'; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0] + ' Sûresi', grup: 1, neden: x[0] + ' Sûresi Medine\u2019de inmiştir.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Sûreleri iniş yerine göre ayır.', gruplar: ['Mekke', 'Medine'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Mekke', 'Medine'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Mekke', 'Medine'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'k4-2-2', sinif: 4, ders: 'kur', birim: 1, ad: 'Kalın ve ince okunan harfler', cikti: 'KUR.4.2.1',
  bolumler: ['Kalın harfler', 'İnce harfler', 'Ayırt edelim'],
  turler: ['kKalin', 'kDy2'], bolumTur: [['kKalin'], ['kKalin'], ['kKalin', 'kDy2']],
  sahneler: [
    sKart(0, 'Kalın harfler', [
      ['Yedi harf kalın okunur.', 'Kalın harfler'],
      ['Sad, dad, tı ve zı kalındır.', 'ص ض ط ظ'],
      ['Kaf, gayın ve hı da kalındır.', 'ق غ خ'],
      ['Kalın harflerde ses ağzın arkasından gelir.', 'Tefhim']
    ], ['Yedi harf kalın okunur.', 'Kalın harfler']),
    sKart(1, 'İnce harfler', [
      ['Diğer harfler ince okunur.', 'İnce harfler'],
      ['Sin, te, dal ve ze incedir.', 'س ت د ز'],
      ['Kef, he ve ye de incedir.', 'ك ه ي'],
      ['İnce harflerde ses ağzın önünden gelir.', 'Terkik']
    ], ['Kalın harfler dışındakiler ince okunur.', 'İnce harfler']),
    sIki(2, 'Kalın mı, ince mi?', 'Kalın', 'İnce', [
      ['Harfleri ayıralım.', null, null, 'Kalın / ince'],
      ['ص (sad).', 0, 'sad'],
      ['س (sin).', 1, 'sin'],
      ['ط (tı).', 0, 'tı'],
      ['ت (te).', 1, 'te'],
      ['ق (kaf).', 0, 'kaf'],
      ['ك (kef).', 1, 'kef']
    ], ['Benzer sesli harflerin kalın ve ince olanları vardır.', 'Kalın · ince'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(AR_KALIN.filter(function (k) { return k[1] === 'kalın'; })).slice(0, 3)
        .forEach(function (x) { const h = AR_HARF.filter(function (a) { return a[0] === x[0]; })[0]; l.push({ ad: x[0] + ' (' + (h ? h[1] : '') + ')', grup: 0, neden: (h ? h[1] : '') + ' kalın okunur.' }); });
      r.shuffle(AR_KALIN.filter(function (k) { return k[1] === 'ince'; })).slice(0, 3)
        .forEach(function (x) { const h = AR_HARF.filter(function (a) { return a[0] === x[0]; })[0]; l.push({ ad: x[0] + ' (' + (h ? h[1] : '') + ')', grup: 1, neden: (h ? h[1] : '') + ' ince okunur.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Harfleri kalınlık-incelik durumuna göre ayır.', gruplar: ['Kalın', 'İnce'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Kalın', 'İnce'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Kalın', 'İnce'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'k4-5-2', sinif: 4, ders: 'kur', birim: 4, ad: 'Kadir, Nasr ve Kâfirûn sûreleri', cikti: 'KUR.4.5.1',
  bolumler: ['Kadir Sûresi', 'Nasr Sûresi', 'Kâfirûn Sûresi'],
  turler: ['kSureBilgi2', 'kSureMeal', 'kDy2'], bolumTur: [['kSureBilgi2'], ['kSureBilgi2'], ['kSureMeal', 'kDy2']],
  sahneler: [
    sKart(0, 'Kadir Sûresi', [
      ['Kadir Sûresi Mekke\u2019de inmiştir ve 5 âyettir.', 'Kadir · 5 âyet'],
      ['Kadir Gecesi\u2019nin değerini anlatır.', 'Konusu'],
      ['"Biz onu Kadir Gecesi\u2019nde indirdik." diye başlar.', 'İlk âyetin meali'],
      ['Bu gece bin aydan hayırlıdır.', 'Değeri']
    ], ['Kadir Sûresi Kadir Gecesi\u2019ni anlatır.', 'Kadir Sûresi']),
    sKart(1, 'Nasr Sûresi', [
      ['Nasr Sûresi Medine\u2019de inmiştir ve 3 âyettir.', 'Nasr · 3 âyet'],
      ['Allah\u2019ın yardımını ve fethi müjdeler.', 'Konusu'],
      ['"Allah\u2019ın yardımı ve fetih geldiğinde…" diye başlar.', 'İlk âyetin meali'],
      ['Şükretmeyi öğütler.', 'Öğüdü']
    ], ['Nasr Sûresi yardım ve fethi müjdeler.', 'Nasr Sûresi']),
    sKart(2, 'Kâfirûn Sûresi', [
      ['Kâfirûn Sûresi Mekke\u2019de inmiştir ve 6 âyettir.', 'Kâfirûn · 6 âyet'],
      ['İnanç konusunda kesin bir tutumu bildirir.', 'Konusu'],
      ['"De ki: Ey kâfirler!" diye başlar.', 'İlk âyetin meali'],
      ['Herkesin inancının kendine olduğunu bildirir.', 'Öğüdü']
    ], ['Kâfirûn Sûresi inançta kararlılığı anlatır.', 'Kâfirûn Sûresi'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(SURE_BILGI2.filter(function (s) { return s[2] <= 6; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0] + ' Sûresi', grup: 0, neden: x[0] + ' Sûresi ' + x[2] + ' âyettir: kısa sûrelerdendir.' }); });
      r.shuffle(SURE_BILGI2.filter(function (s) { return s[2] > 6; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0] + ' Sûresi', grup: 1, neden: x[0] + ' Sûresi ' + x[2] + ' âyettir: daha uzundur.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Sûreleri âyet sayısına göre ayır.', gruplar: ['6 âyet ve altı', '7 âyet ve üstü'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['6 âyet ve altı', '7 âyet ve üstü'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['6 âyet ve altı', '7 âyet ve üstü'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
