/* ===== 4. sınıf Kur'an Okuma ===== */
BIRIM['4|kur'] = ['1. Ünite: Harflerin Birleşmesi', '2. Ünite: Okuma Kuralları', '3. Ünite: Fâtiha Sûresi',
  '4. Ünite: Felak ve Nâs Sûreleri', '5. Ünite: Fîl ve Kureyş Sûreleri'];

/* [harf, başta, ortada, sonda] */
const AR_BIRLESME = [
  ['ب', 'بـ', 'ـبـ', 'ـب'], ['ت', 'تـ', 'ـتـ', 'ـت'], ['ج', 'جـ', 'ـجـ', 'ـج'],
  ['س', 'سـ', 'ـسـ', 'ـس'], ['ع', 'عـ', 'ـعـ', 'ـع'], ['ف', 'فـ', 'ـفـ', 'ـف'],
  ['ك', 'كـ', 'ـكـ', 'ـك'], ['ل', 'لـ', 'ـلـ', 'ـل'], ['م', 'مـ', 'ـمـ', 'ـم'],
  ['ن', 'نـ', 'ـنـ', 'ـن'], ['ه', 'هـ', 'ـهـ', 'ـه'], ['ي', 'يـ', 'ـيـ', 'ـي']
];
/* bitişmeyen harfler: kendinden sonraki harfe bağlanmaz */
const AR_BITISMEZ = ['ا', 'د', 'ذ', 'ر', 'ز', 'و'];
const AR_KELIME = [
  ['بَيْت', 'beyt', 'ev'], ['كِتَاب', 'kitâb', 'kitap'], ['قَلَم', 'kalem', 'kalem'],
  ['بَاب', 'bâb', 'kapı'], ['نُور', 'nûr', 'ışık'], ['سَلَام', 'selâm', 'selâm, barış'],
  ['عِلْم', 'ilm', 'bilgi'], ['يَوْم', 'yevm', 'gün'], ['أُمّ', 'ümm', 'anne'],
  ['مَاء', 'mâ', 'su'], ['شَمْس', 'şems', 'güneş'], ['قَمَر', 'kamer', 'ay']
];
const SURE4 = [
  { ad: 'Fâtiha Sûresi', n: 1, ayet: [
      ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 'Bismillâhirrahmânirrahîm', 'Rahman ve Rahim olan Allah\u2019ın adıyla.'],
      ['الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', 'Elhamdü lillâhi rabbil-âlemîn', 'Hamd, âlemlerin Rabbi olan Allah\u2019a mahsustur.'],
      ['الرَّحْمَٰنِ الرَّحِيمِ', 'Errahmânirrahîm', 'O, Rahman ve Rahim\u2019dir.'],
      ['مَالِكِ يَوْمِ الدِّينِ', 'Mâliki yevmid-dîn', 'Hesap gününün sahibidir.'],
      ['إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', 'İyyâke na\u2019büdü ve iyyâke nesteîn', 'Yalnız sana kulluk eder, yalnız senden yardım isteriz.'],
      ['اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', 'İhdinas-sırâtal-müstakîm', 'Bizi doğru yola ilet.'],
      ['صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', 'Sırâtallezîne en\u2019amte aleyhim gayril-mağdûbi aleyhim ve lad-dâllîn', 'Kendilerine iyilikte bulunduklarının yoluna; gazaba uğrayanların ve sapmışların yoluna değil.']
    ], bilgi: 'Kur\u2019an\u2019ın ilk sûresidir, yedi âyettir. Her namazda okunur.' },
  { ad: 'Felak Sûresi', n: 113, ayet: [
      ['قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', 'Kul eûzü bi rabbil-felak', 'De ki: Sabahın Rabbine sığınırım.'],
      ['مِنْ شَرِّ مَا خَلَقَ', 'Min şerri mâ halak', 'Yarattığı şeylerin şerrinden,'],
      ['وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ', 'Ve min şerri gâsikın izâ vekab', 'Karanlığı çöktüğü zaman gecenin şerrinden,'],
      ['وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', 'Ve min şerrin-neffâsâti fil-ukad', 'Düğümlere üfleyenlerin şerrinden,'],
      ['وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ', 'Ve min şerri hâsidin izâ hased', 'Ve kıskandığı zaman kıskananın şerrinden.']
    ], bilgi: 'Beş âyettir; korunma duasıdır.' },
  { ad: 'Nâs Sûresi', n: 114, ayet: [
      ['قُلْ أَعُوذُ بِرَبِّ النَّاسِ', 'Kul eûzü bi rabbin-nâs', 'De ki: İnsanların Rabbine sığınırım.'],
      ['مَلِكِ النَّاسِ', 'Melikin-nâs', 'İnsanların yöneticisine,'],
      ['إِلَٰهِ النَّاسِ', 'İlâhin-nâs', 'İnsanların ilahına.'],
      ['مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', 'Min şerril-vesvâsil-hannâs', 'Sinsice kötülük fısıldayanın şerrinden,'],
      ['الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', 'Ellezî yüvesvisü fî sudûrin-nâs', 'O ki insanların gönlüne kötülük fısıldar,'],
      ['مِنَ الْجِنَّةِ وَالنَّاسِ', 'Minel-cinneti ven-nâs', 'Cinlerden olsun insanlardan olsun.']
    ], bilgi: 'Kur\u2019an\u2019ın son sûresidir, altı âyettir.' },
  { ad: 'Kureyş Sûresi', n: 106, ayet: [
      ['لِإِيلَافِ قُرَيْشٍ', 'Li îlâfi Kureyş', 'Kureyş\u2019in alışkanlığı için,'],
      ['إِيلَافِهِمْ رِحْلَةَ الشِّتَاءِ وَالصَّيْفِ', 'Îlâfihim rihleteş-şitâi ves-sayf', 'Kış ve yaz yolculuklarına alışmaları için,'],
      ['فَلْيَعْبُدُوا رَبَّ هَٰذَا الْبَيْتِ', 'Felya\u2019büdû rabbe hâzel-beyt', 'Bu evin Rabbine kulluk etsinler.'],
      ['الَّذِي أَطْعَمَهُمْ مِنْ جُوعٍ وَآمَنَهُمْ مِنْ خَوْفٍ', 'Ellezî at\u2019amehüm min cûin ve âmenehüm min havf', 'O, onları açlıktan doyurmuş ve korkudan güvende kılmıştır.']
    ], bilgi: 'Dört âyettir; nimetlere şükretmeyi anlatır.' }
];
const TECVID = [
  ['medd-i tabiî', 'Uzatma harfiyle bir elif miktarı (iki hareke) uzatılır.', 'قَالَ'],
  ['şedde', 'Harf iki kez, vurgulu okunur.', 'رَبِّ'],
  ['cezm (sükûn)', 'Harf harekesizdir, önceki harfe bağlanır.', 'اَلْحَمْدُ'],
  ['tenvin', 'Kelimenin sonuna "n" sesi ekler.', 'سَلَامٌ'],
  ['lafzatullah', '"Allah" lafzı, önündeki harekeye göre kalın ya da ince okunur.', 'اللَّهُ']
];

turEkle('k4Birlesme', 'KUR.4.1.1', function (r) {
  const x = r.pick(AR_BIRLESME), yer = r.int(1, 3), adlar = ['', 'başta', 'ortada', 'sonda'];
  const y = tekilAl(r.shuffle(AR_BIRLESME.filter(function (h) { return h[0] !== x[0]; })).map(function (h) { return h[yer]; }), 3);
  const s = secenekKur(r, x[yer], y);
  return { q: '"' + x[0] + '" harfinin kelime ' + adlar[yer] + ' yazılışı hangisidir?', gk: 'k4b|' + x[0] + '|' + yer,
    opts: s.opts, ans: s.ans, why: x[0] + ' harfi ' + adlar[yer] + ' ' + x[yer] + ' biçiminde yazılır.' };
});
turEkle('k4Bitismez', 'KUR.4.1.2', function (r) {
  const bitismez = r() < 0.5;
  const x = bitismez ? r.pick(AR_BITISMEZ) : r.pick(AR_BIRLESME)[0];
  const y = tekilAl(r.shuffle(bitismez ? AR_BIRLESME.map(function (h) { return h[0]; }) : AR_BITISMEZ), 3);
  const s = secenekKur(r, x, y);
  return { q: 'Hangi harf kendinden sonraki harfe ' + (bitismez ? 'BİTİŞMEZ' : 'BİTİŞİR') + '?', gk: 'k4bt|' + x + '|' + y[0],
    opts: s.opts, ans: s.ans, why: bitismez ? x + ' harfi kendinden sonraki harfe bitişmez. Bitişmeyen altı harf vardır: elif, dal, zel, ra, ze, vav.' : x + ' harfi kendinden sonraki harfe bitişerek yazılır.' };
});
turEkle('k4Kelime', 'KUR.4.1.3', function (r) {
  const x = r.pick(AR_KELIME), y = tekilAl(r.shuffle(AR_KELIME.filter(function (k) { return k[1] !== x[1]; })).map(function (k) { return k[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" kelimesi nasıl okunur?', gk: 'k4k|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ' → "' + x[1] + '" okunur, "' + x[2] + '" demektir.' };
});
turEkle('k4KelimeAnlam', 'KUR.4.1.3', function (r) {
  const x = r.pick(AR_KELIME), y = tekilAl(r.shuffle(AR_KELIME.filter(function (k) { return k[2] !== x[2]; })).map(function (k) { return k[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: '"' + x[1] + '" kelimesi ne anlama gelir?', gk: 'k4ka|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ' (' + x[1] + ') = ' + x[2] };
});
turEkle('k4Tecvid', 'KUR.4.2.1', function (r) {
  const x = r.pick(TECVID), y = tekilAl(r.shuffle(TECVID.filter(function (t) { return t[0] !== x[0]; })).map(function (t) { return t[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[1] + '" Bu kural hangisidir?', gk: 'k4t|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ': ' + x[1] + ' Örnek: ' + x[2], uzun: true };
});
turEkle('k4Sure', 'KUR.4.3.1', function (r) {
  const su = r.pick(SURE4), a = r.pick(su.ayet);
  const otekiler = [];
  SURE4.forEach(function (x) { x.ayet.forEach(function (y) { if (y[1] !== a[1]) otekiler.push(y[1]); }); });
  const s = secenekKur(r, a[1], tekilAl(r.shuffle(otekiler), 3));
  return { q: '"' + a[0] + '" âyeti nasıl okunur?', gk: 'k4s|' + a[1] + '|' + s.opts[0], opts: s.opts, ans: s.ans, why: su.ad + ': "' + a[1] + '" Anlamı: ' + a[2], uzun: true };
});
turEkle('k4SureAnlam', 'KUR.4.3.1', function (r) {
  const su = r.pick(SURE4), a = r.pick(su.ayet);
  const otekiler = [];
  SURE4.forEach(function (x) { x.ayet.forEach(function (y) { if (y[2] !== a[2]) otekiler.push(y[2]); }); });
  const s = secenekKur(r, a[2], tekilAl(r.shuffle(otekiler), 3));
  return { q: '"' + a[1] + '" âyetinin anlamı nedir?', gk: 'k4sa|' + a[1] + '|' + s.opts[0], opts: s.opts, ans: s.ans, why: su.ad + ' · "' + a[1] + '" → ' + a[2], uzun: true };
});
turEkle('k4SureBilgi', 'KUR.4.3.2', function (r) {
  const su = r.pick(SURE4), sor = r.int(0, 1);
  if (sor === 0) {
    /* Çeldiriler doğru sayının çevresinden seçilir: sûrelerin âyet sayısı 3 ile 11 arasında değişiyor. */
    const dg = su.ayet.length;
    const yakin = [dg - 2, dg - 1, dg + 1, dg + 2, dg + 3].filter(function (n) { return n >= 3 && n <= 14 && n !== dg; });
    const s = secenekKur(r, String(dg), r.shuffle(yakin).slice(0, 3).map(String));
    return { q: su.ad + ' kaç âyettir?', gk: 'k4sb0|' + su.ad, opts: s.opts, ans: s.ans, why: su.ad + ' ' + su.ayet.length + ' âyettir. ' + su.bilgi };
  }
  const y = tekilAl(r.shuffle(SURE4.filter(function (x) { return x.ad !== su.ad; })).map(function (x) { return x.ad; }), 3);
  const s = secenekKur(r, su.ad, y);
  return { q: '"' + su.bilgi + '" Bu bilgi hangi sûreye aittir?', gk: 'k4sb1|' + su.ad, opts: s.opts, ans: s.ans, why: su.ad + ': ' + su.bilgi, uzun: true };
});

konu({ id: 'k4-1-1', sinif: 4, ders: 'kur', birim: 0, ad: 'Harflerin birleşmesi', cikti: 'KUR.4.1.1 · KUR.4.1.2',
  bolumler: ['Harfler birleşir', 'Bitişmeyen harfler', 'Kelime okuyalım'],
  turler: ['k4Birlesme', 'k4Bitismez', 'k4Kelime'], bolumTur: [['k4Birlesme'], ['k4Bitismez'], ['k4Kelime', 'k4KelimeAnlam']],
  sahneler: [
    sResim(0, 'Harfler birleşir', [
      ['Merhaba! Arapçada harfler birleşerek kelime oluşturur.', '🔗', 'Birleşme', 'Harfler bağlanır'],
      ['Harfin kelime başındaki, ortasındaki ve sonundaki yazılışı farklıdır.', '✍️', 'Üç yazılış', 'Baş · orta · son'],
      ['Örnek: ب harfi başta بـ, ortada ـبـ, sonda ـب biçimindedir.', 'ب', 'be', 'Üç biçim'],
      ['Harfin sesi değişmez, yalnız biçimi değişir.', '🔊', 'Ses aynı', 'Biçim değişir']
    ], ['Harfler yerine göre farklı yazılır.', 'Birleşme']),
    sSira(1, 'Bitişmeyen harfler', [
      ['Altı harf kendinden sonraki harfe bitişmez.', '6️⃣', 'Altı harf', 'Bitişmez'],
      ['Bunlar: elif, dal, zel, ra, ze, vav.', 'ا د ذ ر ز و', 'Harfler', 'Altı harf'],
      ['Bu harflerden sonra yeni harf ayrı yazılır.', '✂️', 'Ayrı', 'Bağlanmaz'],
      ['Diğer harfler iki yandan da bitişebilir.', '🔗', 'Diğerleri', 'Bitişir']
    ], ['Altı harf sonraki harfe bitişmez.', 'Bitişmeyenler']),
    sKart(2, 'Kelime okuyalım', [
      ['بَيْت → "beyt" (ev)', 'beyt'],
      ['كِتَاب → "kitâb" (kitap)', 'kitâb'],
      ['قَلَم → "kalem" (kalem)', 'kalem'],
      ['نُور → "nûr" (ışık)', 'nûr']
    ], ['Harfleri birleştirerek kelime okuruz.', 'Kelimeler'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(AR_KELIME).slice(0, 5).map(function (x) { return [x[0], x[1]]; }); };
    return [
      { yonerge: 'Kelimeleri okunuşlarıyla eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'k4-2-1', sinif: 4, ders: 'kur', birim: 1, ad: 'Okuma kuralları (tecvid)', cikti: 'KUR.4.2.1',
  bolumler: ['Tecvid nedir?', 'Temel kurallar', 'Dikkatli okuma'],
  turler: ['k4Tecvid', 'k4Kelime'], bolumTur: [['k4Tecvid'], ['k4Tecvid'], ['k4Kelime', 'k4Tecvid']],
  sahneler: [
    sResim(0, 'Tecvid nedir?', [
      ['Merhaba! Kur\u2019an\u2019ı güzel ve doğru okuma kurallarına tecvid denir.', '📖', 'Tecvid', 'Güzel okuma'],
      ['Harfleri yerinden ve doğru çıkarmak önemlidir.', '🗣️', 'Doğru çıkış', 'Harf yeri'],
      ['Uzatmalara ve şeddelere dikkat ederiz.', '📏', 'Uzatma', 'Şedde'],
      ['Yavaş ve dikkatli okumak en güzelidir.', '🐢', 'Yavaş oku', 'Acele etme']
    ], ['Tecvid, Kur\u2019an\u2019ı doğru okuma sanatıdır.', 'Tecvid']),
    sSira(1, 'Temel kurallar', [
      ['Medd-i tabiî: bir elif miktarı uzatılır.', '📏', 'Uzatma', 'İki hareke'],
      ['Şedde: harf iki kez, vurgulu okunur.', 'ّ', 'Şedde', 'Çift okunur'],
      ['Cezm: harf harekesizdir.', 'ْ', 'Cezm', 'Sessiz'],
      ['Tenvin: sona "n" sesi eklenir.', 'ً', 'Tenvin', 'n sesi']
    ], ['Temel kuralları öğrenip uygularız.', 'Kurallar']),
    sKart(2, 'Dikkatli okuma', [
      ['Önce harfleri doğru tanı.', 'Tanı'],
      ['Harekeleri doğru oku.', 'Oku'],
      ['Uzatmaları ölçüsünde uzat.', 'Uzat'],
      ['Acele etme, yavaş ve düzgün oku.', 'Yavaş ol']
    ], ['Dikkatli okuma güzel okumanın yoludur.', 'Dikkat'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(TECVID).slice(0, 4).map(function (x) { return [x[0], x[1].slice(0, 34)]; }); };
    return [
      { yonerge: 'Kuralları açıklamalarıyla eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'k4-3-1', sinif: 4, ders: 'kur', birim: 2, ad: 'Fâtiha Sûresi', cikti: 'KUR.4.3.1 · KUR.4.3.2',
  bolumler: ['Fâtiha\u2019yı tanıyalım', 'Âyetleri', 'Anlamı'],
  turler: ['k4Sure', 'k4SureAnlam', 'k4SureBilgi'], bolumTur: [['k4SureBilgi'], ['k4Sure'], ['k4SureAnlam']],
  sahneler: [
    sResim(0, 'Fâtiha Sûresi', [
      ['Merhaba! Fâtiha, Kur\u2019an\u2019ın ilk sûresidir.', '📖', 'Fâtiha', 'İlk sûre'],
      ['Yedi âyettir ve her namazda okunur.', '7️⃣', 'Yedi âyet', 'Namazda'],
      ['"Fâtiha" açılış demektir.', '🔑', 'Anlamı', 'Açılış'],
      ['Besmele ile başlar.', 'بِسْمِ اللَّهِ', 'Besmele', 'Başlangıç']
    ], ['Fâtiha yedi âyetlik ilk sûredir.', 'Fâtiha']),
    sSira(1, 'İlk âyetler', [
      ['Bismillâhirrahmânirrahîm', 'بِسْمِ اللَّهِ', '1. âyet', 'Besmele'],
      ['Elhamdü lillâhi rabbil-âlemîn', 'الْحَمْدُ', '2. âyet', 'Hamd'],
      ['Errahmânirrahîm', 'الرَّحْمَٰنِ', '3. âyet', 'Rahman'],
      ['Mâliki yevmid-dîn', 'مَالِكِ', '4. âyet', 'Din günü']
    ], ['Âyetleri sırayla öğreniyoruz.', 'Âyetler']),
    sKart(2, 'Anlamı', [
      ['"Hamd, âlemlerin Rabbi olan Allah\u2019a mahsustur."', '2. âyet'],
      ['"Yalnız sana kulluk eder, yalnız senden yardım isteriz."', '5. âyet'],
      ['"Bizi doğru yola ilet."', '6. âyet'],
      ['Fâtiha bir dua sûresidir.', 'Dua']
    ], ['Fâtiha\u2019nın anlamını öğrendik.', 'Anlam'])
  ],
  dene: DeneEsle(function (r) {
    const f = SURE4[0];
    const tur = function () { return r.shuffle(f.ayet).slice(0, 4).map(function (a) { return [a[1], a[2].slice(0, 34)]; }); };
    return [
      { yonerge: 'Âyetleri anlamlarıyla eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'k4-4-1', sinif: 4, ders: 'kur', birim: 3, ad: 'Felak ve Nâs sûreleri', cikti: 'KUR.4.4.1',
  bolumler: ['Felak Sûresi', 'Nâs Sûresi', 'Korunma duaları'],
  turler: ['k4Sure', 'k4SureAnlam', 'k4SureBilgi'], bolumTur: [['k4Sure'], ['k4SureAnlam'], ['k4SureBilgi', 'k4Sure']],
  sahneler: [
    sResim(0, 'Felak Sûresi', [
      ['Merhaba! Felak Sûresi beş âyettir.', '🌅', 'Felak', '5 âyet'],
      ['"Felak" sabah aydınlığı demektir.', '☀️', 'Anlamı', 'Sabah'],
      ['Birinci âyet: "Kul eûzü bi rabbil-felak"', 'قُلْ أَعُوذُ', '1. âyet', 'Sığınırım'],
      ['Bu sûre kötülüklerden korunmak için okunur.', '🛡️', 'Korunma', 'Dua']
    ], ['Felak Sûresi bir korunma duasıdır.', 'Felak']),
    sSira(1, 'Nâs Sûresi', [
      ['Nâs Sûresi altı âyettir.', '6️⃣', 'Nâs', '6 âyet'],
      ['"Nâs" insanlar demektir.', '👥', 'Anlamı', 'İnsanlar'],
      ['Birinci âyet: "Kul eûzü bi rabbin-nâs"', 'قُلْ أَعُوذُ', '1. âyet', 'Sığınırım'],
      ['Kur\u2019an\u2019ın son sûresidir.', '📕', 'Son sûre', '114. sûre']
    ], ['Nâs Sûresi Kur\u2019an\u2019ın son sûresidir.', 'Nâs']),
    sKart(2, 'Korunma duaları', [
      ['Felak ve Nâs sûrelerine "Muavvizeteyn" denir.', 'Muavvizeteyn'],
      ['İkisi de "Kul eûzü" diye başlar.', 'Ortak başlangıç'],
      ['Kötülüklerden korunmak için okunur.', 'Korunma'],
      ['Yatmadan önce okumak güzel bir alışkanlıktır.', 'Alışkanlık']
    ], ['İki sûre birlikte korunma duasıdır.', 'Muavvizeteyn'])
  ],
  dene: DeneEsle(function (r) {
    const l = SURE4[1].ayet.concat(SURE4[2].ayet);
    const tur = function () { return r.shuffle(l).slice(0, 4).map(function (a) { return [a[1], a[2].slice(0, 32)]; }); };
    return [
      { yonerge: 'Âyetleri anlamlarıyla eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'k4-5-1', sinif: 4, ders: 'kur', birim: 4, ad: 'Kureyş Sûresi ve tekrar', cikti: 'KUR.4.5.1',
  bolumler: ['Kureyş Sûresi', 'Anlamı', 'Öğrendiklerimiz'],
  turler: ['k4Sure', 'k4SureAnlam', 'k4SureBilgi', 'k4Tecvid'], bolumTur: [['k4Sure'], ['k4SureAnlam'], ['k4SureBilgi', 'k4Tecvid']],
  sahneler: [
    sResim(0, 'Kureyş Sûresi', [
      ['Merhaba! Kureyş Sûresi dört âyettir.', '4️⃣', 'Kureyş', '4 âyet'],
      ['Kureyş, Mekke\u2019de yaşayan bir kabilenin adıdır.', '🏜️', 'Kureyş', 'Kabile adı'],
      ['Sûre, nimetlere şükretmeyi anlatır.', '🤲', 'Konu', 'Şükür'],
      ['Birinci âyet: "Li îlâfi Kureyş"', 'لِإِيلَافِ', '1. âyet', 'Alışkanlık']
    ], ['Kureyş Sûresi şükrü anlatır.', 'Kureyş']),
    sSira(1, 'Âyetlerin anlamı', [
      ['Kureyş\u2019in alışkanlığı için,', '1️⃣', '1. âyet', 'Alışkanlık'],
      ['Kış ve yaz yolculuklarına alışmaları için,', '2️⃣', '2. âyet', 'Yolculuk'],
      ['Bu evin Rabbine kulluk etsinler.', '3️⃣', '3. âyet', 'Kulluk'],
      ['O, onları açlıktan doyurmuş ve güvende kılmıştır.', '4️⃣', '4. âyet', 'Nimet']
    ], ['Sûre nimetleri hatırlatır.', 'Anlam']),
    sKart(2, 'Öğrendiklerimiz', [
      ['Arap alfabesini ve harekeleri öğrendik.', 'Alfabe'],
      ['Cezm, şedde, uzatma ve tenvini öğrendik.', 'Kurallar'],
      ['İhlâs, Asr, Kevser, Fâtiha, Felak, Nâs ve Kureyş sûrelerini tanıdık.', 'Sûreler'],
      ['Düzenli tekrar en güzel öğrenme yoludur.', 'Tekrar']
    ], ['Öğrendiklerimizi tekrar edelim.', 'Tekrar'])
  ],
  dene: DeneEsle(function (r) {
    const l = SURE4[3].ayet.concat(SURE4[0].ayet.slice(0, 3));
    const tur = function () { return r.shuffle(l).slice(0, 4).map(function (a) { return [a[1], a[2].slice(0, 32)]; }); };
    return [
      { yonerge: 'Âyetleri anlamlarıyla eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
