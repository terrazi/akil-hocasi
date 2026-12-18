/* ===== 3. sınıf Kur'an Okuma · 4-5. Üniteler ===== */

/* uzatma (med) örnekleri: [yazılış, okunuş, açıklama] */
const AR_MED = [
  ['بَا', 'bâ', 'Üstünden sonra elif gelirse ses uzatılır.'],
  ['بِي', 'bî', 'Esreden sonra ye gelirse ses uzatılır.'],
  ['بُو', 'bû', 'Ötreden sonra vav gelirse ses uzatılır.'],
  ['مَا', 'mâ', 'Üstün + elif: uzun "a" sesi.'],
  ['فِي', 'fî', 'Esre + ye: uzun "i" sesi.'],
  ['نُو', 'nû', 'Ötre + vav: uzun "u" sesi.'],
  ['قَا', 'kâ', 'Üstün + elif uzatma harfidir.'],
  ['سِي', 'sî', 'Esre + ye uzatma harfidir.'],
  ['لُو', 'lû', 'Ötre + vav uzatma harfidir.']
];
/* tenvin: [yazılış, okunuş, tenvin adı] */
const AR_TENVIN = [
  ['بً', 'ben', 'iki üstün'], ['بٍ', 'bin', 'iki esre'], ['بٌ', 'bun', 'iki ötre'],
  ['دً', 'den', 'iki üstün'], ['دٍ', 'din', 'iki esre'], ['دٌ', 'dun', 'iki ötre'],
  ['مً', 'men', 'iki üstün'], ['مٍ', 'min', 'iki esre'], ['مٌ', 'mun', 'iki ötre'],
  ['رً', 'ren', 'iki üstün'], ['رٍ', 'rin', 'iki esre'], ['رٌ', 'run', 'iki ötre']
];
/* kısa sureler: [ad, âyetler: [[arapça, okunuş, anlam], ...], bilgi] */
const SURE = [
  { ad: 'İhlâs Sûresi', n: 112, ayet: [
      ['قُلْ هُوَ اللَّهُ أَحَدٌ', 'Kul hüvallâhü ehad', 'De ki: O Allah birdir.'],
      ['اللَّهُ الصَّمَدُ', 'Allâhüs-samed', 'Allah her şeyin kendisine muhtaç olduğu, hiçbir şeye muhtaç olmayandır.'],
      ['لَمْ يَلِدْ وَلَمْ يُولَدْ', 'Lem yelid ve lem yûled', 'O doğurmamış ve doğmamıştır.'],
      ['وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ', 'Ve lem yekün lehû küfüven ehad', 'Hiçbir şey O\u2019nun dengi değildir.']
    ], bilgi: 'Dört âyetten oluşur; Allah\u2019ın birliğini anlatır. Mekke\u2019de inmiştir.' },
  { ad: 'Asr Sûresi', n: 103, ayet: [
      ['وَالْعَصْرِ', 'Vel-asr', 'Zamana yemin olsun ki,'],
      ['إِنَّ الْإِنْسَانَ لَفِي خُسْرٍ', 'İnnel-insâne lefî husr', 'insan gerçekten ziyandadır.'],
      ['إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ', 'İllellezîne âmenû ve amilüs-sâlihâti ve tevâsav bil-hakkı ve tevâsav bis-sabr', 'Ancak inanıp iyi işler yapanlar, birbirine doğruyu ve sabrı öğütleyenler başka.']
    ], bilgi: 'Üç âyettir; zamanın değerini ve iyilik yapmayı anlatır.' },
  { ad: 'Kevser Sûresi', n: 108, ayet: [
      ['إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ', 'İnnâ a\u2019taynâkel-kevser', 'Şüphesiz biz sana Kevser\u2019i verdik.'],
      ['فَصَلِّ لِرَبِّكَ وَانْحَرْ', 'Fesalli li-rabbike venhar', 'Öyleyse Rabbin için namaz kıl ve kurban kes.'],
      ['إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ', 'İnne şânieke hüvel-ebter', 'Asıl sana düşmanlık eden, soyu kesik olanın kendisidir.']
    ], bilgi: 'Kur\u2019an\u2019ın en kısa sûresidir; üç âyettir.' }
];

turEkle('kMed', 'KUR.3.4.1', function (r) {
  const x = r.pick(AR_MED), y = tekilAl(r.shuffle(AR_MED.filter(function (m) { return m[1] !== x[1]; })).map(function (m) { return m[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" nasıl okunur?', gk: 'km|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ' → "' + x[1] + '". ' + x[2] };
});
turEkle('kTenvin', 'KUR.3.4.2', function (r) {
  const x = r.pick(AR_TENVIN), y = tekilAl(r.shuffle(AR_TENVIN.filter(function (t) { return t[1] !== x[1]; })).map(function (t) { return t[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: 'Tenvinli "' + x[0] + '" nasıl okunur?', gk: 'kt|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0] + ' → "' + x[1] + '". ' + x[2] + ' sonuna "n" sesi ekler.' };
});
turEkle('kTenvinAd', 'KUR.3.4.2', function (r) {
  const x = r.pick(AR_TENVIN), s = secenekKur(r, x[2], ['iki üstün', 'iki esre', 'iki ötre'].filter(function (t) { return t !== x[2]; }).concat(['şedde']).slice(0, 3));
  return { q: '"' + x[0] + '" (' + x[1] + ') okunuşunda hangi tenvin vardır?', gk: 'kta|' + x[0] + '|' + s.opts[0], opts: s.opts, ans: s.ans,
    why: '"' + x[1] + '" okunuşu ' + x[2] + ' tenviniyle olur.' };
});
turEkle('kSureAyet', 'KUR.3.5.1', function (r) {
  const su = r.pick(SURE), a = r.pick(su.ayet);
  const otekiler = [];
  SURE.forEach(function (x) { x.ayet.forEach(function (y) { if (y[1] !== a[1]) otekiler.push(y[1]); }); });
  const s = secenekKur(r, a[1], tekilAl(r.shuffle(otekiler), 3));
  return { q: '"' + a[0] + '" âyeti nasıl okunur?', gk: 'ksa|' + a[1] + '|' + s.opts[0], opts: s.opts, ans: s.ans,
    why: su.ad + ': "' + a[1] + '" Anlamı: ' + a[2], uzun: true };
});
turEkle('kSureAnlam', 'KUR.3.5.1', function (r) {
  const su = r.pick(SURE), a = r.pick(su.ayet);
  const otekiler = [];
  SURE.forEach(function (x) { x.ayet.forEach(function (y) { if (y[2] !== a[2]) otekiler.push(y[2]); }); });
  const s = secenekKur(r, a[2], tekilAl(r.shuffle(otekiler), 3));
  return { q: '"' + a[1] + '" âyetinin anlamı nedir?', gk: 'ksm|' + a[1] + '|' + s.opts[0], opts: s.opts, ans: s.ans,
    why: su.ad + ' · "' + a[1] + '" → ' + a[2], uzun: true };
});
turEkle('kSureBilgi', 'KUR.3.5.2', function (r) {
  const su = r.pick(SURE), s = secenekKur(r, String(su.ayet.length), ['1', '3', '4', '5', '6', '7'].filter(function (n) { return n !== String(su.ayet.length); }).slice(0, 3));
  return { q: su.ad + ' kaç âyettir?', gk: 'ksb|' + su.ad, opts: s.opts, ans: s.ans, why: su.ad + ' ' + su.ayet.length + ' âyettir. ' + su.bilgi };
});

konu({ id: 'k3-4-1', sinif: 3, ders: 'kur', birim: 3, ad: 'Uzatma (med) ve tenvin', cikti: 'KUR.3.4.1 · KUR.3.4.2',
  bolumler: ['Uzatma harfleri', 'Tenvin', 'Okuyalım'],
  turler: ['kMed', 'kTenvin', 'kTenvinAd'], bolumTur: [['kMed'], ['kTenvin', 'kTenvinAd'], ['kMed', 'kTenvin']],
  sahneler: [
    sResim(0, 'Uzatma harfleri', [
      ['Merhaba! Bazı harfler sesi uzatır: elif, vav ve ye.', '📏', 'Uzatma', 'elif · vav · ye'],
      ['Üstünden sonra elif gelirse ses uzar: بَا "bâ".', 'بَا', 'bâ', 'üstün + elif'],
      ['Esreden sonra ye gelirse ses uzar: بِي "bî".', 'بِي', 'bî', 'esre + ye'],
      ['Ötreden sonra vav gelirse ses uzar: بُو "bû".', 'بُو', 'bû', 'ötre + vav']
    ], ['Uzatma harfleri sesi uzatır.', 'Uzatma = med']),
    sSira(1, 'Tenvin', [
      ['İki üstün sonuna "n" sesi ekler: بً "ben".', 'بً', 'iki üstün', '"ben"'],
      ['İki esre sonuna "n" sesi ekler: بٍ "bin".', 'بٍ', 'iki esre', '"bin"'],
      ['İki ötre sonuna "n" sesi ekler: بٌ "bun".', 'بٌ', 'iki ötre', '"bun"'],
      ['Tenvin yalnızca kelimenin sonunda bulunur.', '🔚', 'Sonda', 'Kelime sonunda']
    ], ['Tenvin sona "n" sesi ekler.', 'Tenvin = n sesi']),
    sKart(2, 'Dikkat edelim', [
      ['Uzatma ile normal okunuşu karıştırmayalım: بَ "be", بَا "bâ".', 'Kısa / uzun'],
      ['Tenvinli harf "n" sesiyle biter: بً "ben".', 'Tenvin'],
      ['Uzatmalar bir elif miktarı (iki hareke) uzatılır.', 'Ölçü'],
      ['Yavaş ve dikkatli okumak en güzelidir.', 'Acele etme']
    ], ['Uzatma ve tenvini ayırt edelim.', 'Dikkatli oku'])
  ],
  dene: DeneSecim(function (r) {
    const hepsi = AR_MED.concat(AR_TENVIN);
    return r.shuffle(hepsi).slice(0, 5).map(function (x) {
      const yanlis = tekilAl(r.shuffle(hepsi.filter(function (y) { return y[1] !== x[1]; })).map(function (y) { return y[1]; }), 3);
      const sec = r.shuffle([x[1]].concat(yanlis));
      return { yonerge: 'Bu nasıl okunur?', soru: x[0], secenekler: sec, dogru: sec.indexOf(x[1]), ipucu: x[2], tebrik: x[0] + ' → "' + x[1] + '"' };
    });
  })
});

konu({ id: 'k3-5-1', sinif: 3, ders: 'kur', birim: 4, ad: 'Kısa sûreler: İhlâs, Asr, Kevser', cikti: 'KUR.3.5.1 · KUR.3.5.2',
  bolumler: ['İhlâs Sûresi', 'Asr Sûresi', 'Kevser Sûresi'],
  turler: ['kSureAyet', 'kSureAnlam', 'kSureBilgi'], bolumTur: [['kSureAyet', 'kSureBilgi'], ['kSureAnlam'], ['kSureAyet', 'kSureAnlam']],
  sahneler: [
    sResim(0, 'İhlâs Sûresi', [
      ['Merhaba! İhlâs Sûresi dört âyettir ve Allah\u2019ın birliğini anlatır.', '📖', 'İhlâs', '4 âyet'],
      ['Birinci âyet: "Kul hüvallâhü ehad" — De ki: O Allah birdir.', 'قُلْ هُوَ اللَّهُ أَحَدٌ', '1. âyet', 'Kul hüvallâhü ehad'],
      ['İkinci âyet: "Allâhüs-samed" — Allah hiçbir şeye muhtaç değildir.', 'اللَّهُ الصَّمَدُ', '2. âyet', 'Allâhüs-samed'],
      ['Üçüncü ve dördüncü âyetler O\u2019nun eşi ve benzeri olmadığını anlatır.', '🤲', '3-4. âyet', 'Eşi benzeri yok']
    ], ['İhlâs Sûresi Allah\u2019ın birliğini anlatır.', 'İhlâs · 4 âyet']),
    sSira(1, 'Asr Sûresi', [
      ['Birinci âyet: "Vel-asr" — Zamana yemin olsun.', 'وَالْعَصْرِ', '1. âyet', 'Vel-asr'],
      ['İkinci âyet: "İnnel-insâne lefî husr" — İnsan ziyandadır.', 'إِنَّ الْإِنْسَانَ', '2. âyet', 'Ziyandadır'],
      ['Üçüncü âyet: inanıp iyi iş yapanlar, doğruyu ve sabrı öğütleyenler bundan başkadır.', '🤝', '3. âyet', 'İyi işler'],
      ['Asr Sûresi bize zamanın değerini öğretir.', '⏳', 'Zaman', 'Zaman değerlidir']
    ], ['Asr Sûresi zamanın değerini anlatır.', 'Asr · 3 âyet']),
    sKart(2, 'Kevser Sûresi', [
      ['"İnnâ a\u2019taynâkel-kevser" — Şüphesiz biz sana Kevser\u2019i verdik.', '1. âyet'],
      ['"Fesalli li-rabbike venhar" — Rabbin için namaz kıl ve kurban kes.', '2. âyet'],
      ['"İnne şânieke hüvel-ebter" — Asıl soyu kesik olan sana düşmanlık edendir.', '3. âyet'],
      ['Kevser, Kur\u2019an\u2019ın en kısa sûresidir.', 'En kısa sûre']
    ], ['Kevser Sûresi üç âyettir.', 'Kevser · 3 âyet'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () {
      const l = [];
      SURE.forEach(function (su) { l.push([r.pick(su.ayet)[1], su.ad]); });
      r.shuffle(SURE[0].ayet).slice(0, 2).forEach(function (a) { l.push([a[1], a[2].slice(0, 28) + '...']); });
      return l;
    };
    return [
      { yonerge: 'Âyetleri sûre adlarıyla eşleştir.', ciftler: SURE.map(function (su) { return [su.ayet[0][1], su.ad]; }), tebrik: 'Aferin! Sûreleri tanıyorsun.' },
      { yonerge: 'Âyetleri anlamlarıyla eşleştir.', ciftler: SURE[0].ayet.slice(0, 4).map(function (a) { return [a[1], a[2]]; }), tebrik: 'Çok güzel okudun!' },
      { yonerge: 'Son tur: Asr Sûresi\u2019ni eşleştir.', ciftler: SURE[1].ayet.map(function (a) { return [a[1], a[2]]; }), tebrik: 'Tebrikler! Sûreleri öğrendin.' }
    ];
  })
});

/* harekeli okuma örneklerini genişlet */
[['جَ', 'ce', 'üstün'], ['جِ', 'ci', 'esre'], ['جُ', 'cu', 'ötre'],
 ['دَ', 'de', 'üstün'], ['رَ', 're', 'üstün'], ['زَ', 'ze', 'üstün'], ['زِ', 'zi', 'esre'], ['زُ', 'zu', 'ötre'],
 ['شَ', 'şe', 'üstün'], ['شِ', 'şi', 'esre'], ['شُ', 'şu', 'ötre'],
 ['فَ', 'fe', 'üstün'], ['فِ', 'fi', 'esre'], ['فُ', 'fu', 'ötre'],
 ['هَ', 'he', 'üstün'], ['هِ', 'hi', 'esre'], ['هُ', 'hu', 'ötre'],
 ['وَ', 've', 'üstün'], ['وِ', 'vi', 'esre'], ['وُ', 'vu', 'ötre'],
 ['طَ', 'ta', 'üstün'], ['طِ', 'tı', 'esre'], ['طُ', 'tu', 'ötre'],
 ['صَ', 'sa', 'üstün'], ['صِ', 'sı', 'esre'], ['صُ', 'su', 'ötre'],
 ['قَ', 'ka', 'üstün'], ['قِ', 'kı', 'esre'], ['قُ', 'ku', 'ötre']].forEach(function (x) { AR_ORNEK.push(x); });

[['تَا', 'tâ', 'Üstün + elif uzatma harfidir.'], ['دَا', 'dâ', 'Üstün + elif ile uzun "a" olur.'],
 ['رِي', 'rî', 'Esre + ye ile uzun "i" olur.'], ['مِي', 'mî', 'Esre + ye uzatma harfidir.'],
 ['كُو', 'kû', 'Ötre + vav ile uzun "u" olur.'], ['رُو', 'rû', 'Ötre + vav uzatma harfidir.'],
 ['شَا', 'şâ', 'Üstün + elif uzatmasıdır.'], ['هِي', 'hî', 'Esre + ye uzatmasıdır.'],
 ['يُو', 'yû', 'Ötre + vav uzatmasıdır.'], ['جَا', 'câ', 'Üstün + elif uzatmasıdır.']].forEach(function (x) { AR_MED.push(x); });

[['تً', 'ten', 'iki üstün'], ['تٍ', 'tin', 'iki esre'], ['تٌ', 'tun', 'iki ötre'],
 ['سً', 'sen', 'iki üstün'], ['سٍ', 'sin', 'iki esre'], ['سٌ', 'sun', 'iki ötre'],
 ['كً', 'ken', 'iki üstün'], ['كٍ', 'kin', 'iki esre'], ['كٌ', 'kun', 'iki ötre'],
 ['لً', 'len', 'iki üstün'], ['لٍ', 'lin', 'iki esre'], ['لٌ', 'lun', 'iki ötre']].forEach(function (x) { AR_TENVIN.push(x); });

[['اَكْ', 'ek', 'Cezmli kef önceki harfe bağlanır.'], ['اَلْ', 'el', 'Cezmli lam sessiz okunur.'],
 ['اَدْ', 'ed', 'Cezmli dal harekesizdir.'], ['اَشْ', 'eş', 'Cezmli şın önceki harfe bağlanır.'],
 ['اَفْ', 'ef', 'Cezmli fe sessizdir.'], ['اَقْ', 'ak', 'Cezmli kaf kalın okunur.']].forEach(function (x) { AR_CEZM.push(x); });

[['كَّ', 'kke', 'Şeddeli kef çift okunur.'], ['نَّ', 'nne', 'Şeddeli nun çift okunur.'],
 ['تَّ', 'tte', 'Şeddeli te çift okunur.'], ['شَّ', 'şşe', 'Şeddeli şın çift okunur.'],
 ['جَّ', 'cce', 'Şeddeli cim çift okunur.'], ['فَّ', 'ffe', 'Şeddeli fe çift okunur.']].forEach(function (x) { AR_SEDDE.push(x); });
