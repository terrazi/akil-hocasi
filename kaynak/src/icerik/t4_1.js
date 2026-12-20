/* ===== 4. sınıf Türkçe · 1-4. Temalar =====
   3. sınıfta kurulan soru üreteçlerinin bir bölümü burada da kullanılır; 4. sınıfa özgü konular için
   yeni üreteçler eklenir (kök-ek, özne-yüklem, zamir, uyak). */
BIRIM['4|tur'] = ['1. Tema: Erdemler', '2. Tema: Millî Mücadele ve Atatürk', '3. Tema: Doğa ve Evren',
  '4. Tema: Birey ve Toplum', '5. Tema: Sağlık ve Spor', '6. Tema: Bilim ve Teknoloji',
  '7. Tema: Okuma Kültürü', '8. Tema: Hak ve Özgürlükler'];

/* [kelime, kök, ek(ler), açıklama] */
const KOK_EK = [
  ['kitaplık', 'kitap', '-lık', 'Yapım eki alarak yeni bir sözcük oluşmuştur.'],
  ['gözlük', 'göz', '-lük', 'Yapım ekiyle yeni bir araç adı oluşmuştur.'],
  ['tuzluk', 'tuz', '-luk', 'Yapım ekiyle kap adı oluşmuştur.'],
  ['yolcu', 'yol', '-cu', 'Yapım ekiyle kişi adı oluşmuştur.'],
  ['balıkçı', 'balık', '-çı', 'Yapım ekiyle meslek adı oluşmuştur.'],
  ['sevgi', 'sev-', '-gi', 'Fiilden isim yapan ek almıştır.'],
  ['bilgi', 'bil-', '-gi', 'Fiilden isim yapan ek almıştır.'],
  ['yazar', 'yaz-', '-ar', 'Fiilden isim yapan ek almıştır.'],
  ['kalemler', 'kalem', '-ler', 'Çokluk eki almıştır; çekim ekidir.'],
  ['evde', 'ev', '-de', 'Bulunma durumu ekidir; çekim ekidir.'],
  ['okula', 'okul', '-a', 'Yönelme durumu ekidir; çekim ekidir.'],
  ['defterim', 'defter', '-im', 'İyelik ekidir; çekim ekidir.'],
  ['sular', 'su', '-lar', 'Çokluk ekidir.'],
  ['çiçekçi', 'çiçek', '-çi', 'Meslek adı yapan yapım ekidir.'],
  ['sütçü', 'süt', '-çü', 'Yapım ekiyle meslek adı oluşmuştur.'],
  ['başlık', 'baş', '-lık', 'Yapım ekiyle yeni sözcük oluşmuştur.'],
  ['sözlük', 'söz', '-lük', 'Yapım ekiyle kitap adı oluşmuştur.'],
  ['kardeşlik', 'kardeş', '-lik', 'Yapım ekiyle soyut ad oluşmuştur.']
];
/* [cümle, özne, yüklem] */
const OZNE_YUKLEM = [
  ['Ayşe kitabı okudu.', 'Ayşe', 'okudu'], ['Kuşlar gökyüzünde uçuyor.', 'Kuşlar', 'uçuyor'],
  ['Öğretmen soruyu açıkladı.', 'Öğretmen', 'açıkladı'], ['Çocuklar bahçede oynuyor.', 'Çocuklar', 'oynuyor'],
  ['Babam akşam geldi.', 'Babam', 'geldi'], ['Yağmur sabaha kadar yağdı.', 'Yağmur', 'yağdı'],
  ['Dedem hikâye anlattı.', 'Dedem', 'anlattı'], ['Kedi sütü içti.', 'Kedi', 'içti'],
  ['Arkadaşım bana yardım etti.', 'Arkadaşım', 'yardım etti'], ['Rüzgâr yaprakları savurdu.', 'Rüzgâr', 'savurdu'],
  ['Annem güzel bir yemek yaptı.', 'Annem', 'yaptı'], ['Takımımız maçı kazandı.', 'Takımımız', 'kazandı']
];
const ZAMIR = [
  ['ben', 'kişi zamiri', 'Konuşan kişiyi karşılar.'], ['sen', 'kişi zamiri', 'Dinleyen kişiyi karşılar.'],
  ['o', 'kişi zamiri', 'Sözü edilen kişiyi karşılar.'], ['biz', 'kişi zamiri', 'Konuşanı ve yanındakileri karşılar.'],
  ['siz', 'kişi zamiri', 'Dinleyenleri karşılar.'], ['onlar', 'kişi zamiri', 'Sözü edilenleri karşılar.'],
  ['bu', 'işaret zamiri', 'Yakındaki varlığı gösterir.'], ['şu', 'işaret zamiri', 'Biraz uzaktaki varlığı gösterir.'],
  ['o (işaret)', 'işaret zamiri', 'Uzaktaki varlığı gösterir.'], ['bunlar', 'işaret zamiri', 'Yakındaki varlıkları gösterir.'],
  ['kim', 'soru zamiri', 'Kişiyi sormak için kullanılır.'], ['ne', 'soru zamiri', 'Varlığı sormak için kullanılır.'],
  ['hangisi', 'soru zamiri', 'Seçenekler arasından sormak için kullanılır.'], ['kaçı', 'soru zamiri', 'Sayıyı sormak için kullanılır.'],
  ['herkes', 'belgisiz zamir', 'Belli olmayan çokluğu karşılar.'], ['kimse', 'belgisiz zamir', 'Belirsiz kişiyi karşılar.'],
  ['bazısı', 'belgisiz zamir', 'Belirsiz bir bölümü karşılar.'], ['hepsi', 'belgisiz zamir', 'Tamamını karşılar.']
];
/* dörtlükler: [dörtlük dizeleri, uyak türü] - özgün yazılmıştır */
const DORTLUK = [
  [['Bahçemizde açtı güller', 'Kokusuyla doldu yollar', 'Arı gelir, kuş da gelir', 'Neşe olur bütün dallar'], 'ab', 'güller-yollar, gelir-dallar'],
  [['Deftere yazdım adını', 'Sildim yine yazdım yine', 'Öğrendikçe büyüdü', 'Sevgim bu güzel bilime'], 'serbest', 'Dizeler serbest uyaklıdır.'],
  [['Sabah oldu uyandım', 'Pencereden baktım ben', 'Güneş gülüyor bana', 'Günaydın dedim hemen'], 'serbest', 'Dizeler arasında tam uyak yoktur.'],
  [['Yağmur yağar damlaya', 'Toprak doyar damlaya', 'Yeşerir tohum yine', 'Can gelir her dallaya'], 'aaa', 'damlaya-damlaya-dallaya']
];
const SIIR_TERIM = [
  ['dize', 'şiirin her bir satırına denir'], ['dörtlük', 'dört dizeden oluşan bölümdür'],
  ['uyak', 'dize sonlarındaki ses benzerliğidir'], ['redif', 'dize sonlarında yinelenen aynı ektir'],
  ['ölçü', 'dizelerdeki hece sayısı düzenidir'], ['temа', 'şiirin işlediği konudur']
];

turEkle('t4Kok', 'T.4.5.1', function (r) {
  const x = r.pick(KOK_EK), y = tekilAl(r.shuffle(KOK_EK.filter(function (k) { return k[1] !== x[1]; })).map(function (k) { return k[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" sözcüğünün kökü hangisidir?', gk: 't4k|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: '"' + x[0] + '" sözcüğünün kökü "' + x[1] + '", eki "' + x[2] + '". ' + x[3] };
});
turEkle('t4Ek', 'T.4.5.1', function (r) {
  const x = r.pick(KOK_EK), y = tekilAl(r.shuffle(KOK_EK.filter(function (k) { return k[2] !== x[2]; })).map(function (k) { return k[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: '"' + x[0] + '" sözcüğü hangi eki almıştır?', gk: 't4e|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: '"' + x[0] + '" = ' + x[1] + ' + ' + x[2] + '. ' + x[3] };
});
turEkle('t4Ozne', 'T.4.4.1', function (r) {
  const x = r.pick(OZNE_YUKLEM), y = tekilAl(r.shuffle(OZNE_YUKLEM.filter(function (o) { return o[1] !== x[1]; })).map(function (o) { return o[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" cümlesinin öznesi hangisidir?', gk: 't4o|' + x[0], opts: s.opts, ans: s.ans,
    why: 'Yükleme "kim?" ya da "ne?" diye sorarız: "' + x[2] + '" eylemini yapan "' + x[1] + '"dır.' };
});
turEkle('t4Yuklem', 'T.4.4.1', function (r) {
  const x = r.pick(OZNE_YUKLEM), y = tekilAl(r.shuffle(OZNE_YUKLEM.filter(function (o) { return o[2] !== x[2]; })).map(function (o) { return o[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: '"' + x[0] + '" cümlesinin yüklemi hangisidir?', gk: 't4y|' + x[0], opts: s.opts, ans: s.ans,
    why: 'Yüklem, cümlede iş ya da oluşu bildiren sözdür: "' + x[2] + '".' };
});
turEkle('t4Zamir', 'T.4.4.2', function (r) {
  const x = r.pick(ZAMIR), s = secenekKur(r, x[1], ['kişi zamiri', 'işaret zamiri', 'soru zamiri', 'belgisiz zamir'].filter(function (z) { return z !== x[1]; }).slice(0, 3));
  return { q: '"' + x[0] + '" hangi tür zamirdir?', gk: 't4z|' + x[0], opts: s.opts, ans: s.ans, why: '"' + x[0] + '" bir ' + trDir(x[1]) + '. ' + x[2] };
});
turEkle('t4ZamirBul', 'T.4.4.2', function (r) {
  const tur = r.pick(['kişi zamiri', 'işaret zamiri', 'soru zamiri', 'belgisiz zamir']);
  const x = r.pick(ZAMIR.filter(function (z) { return z[1] === tur; }));
  const y = tekilAl(r.shuffle(ZAMIR.filter(function (z) { return z[1] !== tur; })).map(function (z) { return z[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi bir ' + trDir(tur) + '?', gk: 't4zb|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: '"' + x[0] + '" bir ' + trDir(tur) + '. ' + x[2] };
});
turEkle('t4SiirTerim', 'T.4.7.1', function (r) {
  const x = r.pick(SIIR_TERIM), y = tekilAl(r.shuffle(SIIR_TERIM.filter(function (t) { return t[0] !== x[0]; })).map(function (t) { return t[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Şiirde ' + x[1] + ' neye denir?', gk: 't4st|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ': ' + x[1] + '.' };
});
turEkle('t4Dortluk', 'T.4.7.1', function (r) {
  const x = r.pick(DORTLUK), tip = r.int(0, 1);
  if (tip === 0) {
    const s = secenekKur(r, '4', ['2', '3', '5']);
    return { q: '"' + x[0][0] + ' / ' + x[0][1] + ' / ' + x[0][2] + ' / ' + x[0][3] + '" Bu bölüm kaç dizeden oluşur?',
      gk: 't4d0|' + x[0][0], opts: s.opts, ans: s.ans, uzun: true, why: 'Dört dizeden oluşan bölüme dörtlük denir.' };
  }
  const s = secenekKur(r, 'dörtlük', ['dize', 'uyak', 'redif']);
  return { q: 'Dört dizeden oluşan şiir bölümüne ne denir?', gk: 't4d1|' + x[0][0], opts: s.opts, ans: s.ans,
    why: 'Dört dizelik bölüme dörtlük denir. Her satır bir dizedir.' };
});

konu({ id: 't4-1-1', sinif: 4, ders: 'tur', birim: 0, ad: 'Sözcükte kök ve ek', cikti: 'T.4.5.1',
  bolumler: ['Kök nedir?', 'Yapım eki', 'Çekim eki'],
  turler: ['t4Kok', 't4Ek'], bolumTur: [['t4Kok'], ['t4Ek'], ['t4Kok', 't4Ek']],
  sahneler: [
    sResim(0, 'Kök ve ek', [
      ['Merhaba! Bir sözcüğün anlamlı en küçük parçasına kök denir.', '🌱', 'Kök', 'En küçük parça'],
      ['"Kitaplık" sözcüğünün kökü "kitap"tır.', '📚', 'Örnek', 'kitap + lık'],
      ['Köke eklenen parçalara ek denir.', '➕', 'Ek', 'Köke eklenir'],
      ['Ekler sözcüğün anlamını ya da görevini değiştirir.', '🔄', 'Görev', 'Anlam değişir']
    ], ['Sözcükler kök ve eklerden oluşur.', 'Kök · ek']),
    sIki(1, 'Yapım eki mi, çekim eki mi?', 'Yapım eki', 'Çekim eki', [
      ['Yapım eki yeni sözcük türetir; çekim eki görev kazandırır.', null, null, 'Yapım / çekim'],
      ['kitap + lık → kitaplık (yeni sözcük).', 0, 'kitaplık'],
      ['kitap + lar → kitaplar (çokluk).', 1, 'kitaplar'],
      ['göz + lük → gözlük (yeni araç adı).', 0, 'gözlük'],
      ['ev + de → evde (bulunma).', 1, 'evde'],
      ['bal + ık + çı → balıkçı (meslek).', 0, 'balıkçı'],
      ['defter + im → defterim (iyelik).', 1, 'defterim']
    ], ['Yapım eki yeni sözcük yapar, çekim eki yapmaz.', 'Yapım · çekim']),
    sKart(2, 'Nasıl buluruz?', [
      ['Sözcüğü parçalara ayırırız.', 'Ayır'],
      ['Anlamlı en küçük parça köktür.', 'Kök'],
      ['Kalan parçalar ektir.', 'Ek'],
      ['Yeni sözcük oluştuysa yapım ekidir.', 'Karar ver']
    ], ['Kök ve eki ayırt edebiliriz.', 'Yöntem'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(KOK_EK).slice(0, 5).map(function (x) { return [x[0], x[1]]; }); };
    return [
      { yonerge: 'Sözcükleri kökleriyle eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 't4-4-1', sinif: 4, ders: 'tur', birim: 3, ad: 'Cümlenin ögeleri: özne ve yüklem', cikti: 'T.4.4.1',
  bolumler: ['Yüklem', 'Özne', 'Birlikte bulalım'],
  turler: ['t4Yuklem', 't4Ozne'], bolumTur: [['t4Yuklem'], ['t4Ozne'], ['t4Ozne', 't4Yuklem']],
  sahneler: [
    sResim(0, 'Yüklem', [
      ['Merhaba! Cümlede iş, oluş ya da durumu bildiren söze yüklem denir.', '⚡', 'Yüklem', 'İşi bildirir'],
      ['"Ayşe kitabı okudu." cümlesinde yüklem "okudu"dur.', '📖', 'Örnek', 'okudu'],
      ['Yüklem genellikle cümlenin sonunda bulunur.', '🔚', 'Yeri', 'Çoğunlukla sonda'],
      ['Yüklemi bulmak için "ne yapıldı?" diye sorarız.', '❓', 'Soru', 'Ne yapıldı?']
    ], ['Yüklem cümlenin temel ögesidir.', 'Yüklem']),
    sSira(1, 'Özne', [
      ['Özne, işi yapan ya da olan varlıktır.', '👤', 'Özne', 'İşi yapan'],
      ['Yükleme "kim?" ya da "ne?" diye sorarız.', '❓', 'Soru', 'Kim? Ne?'],
      ['"Ayşe kitabı okudu." → Okuyan kim? Ayşe.', '🙋', 'Cevap', 'Ayşe'],
      ['Bulduğumuz cevap öznedir.', '✅', 'Özne', 'Cevap = özne']
    ], ['Özneyi yükleme soru sorarak buluruz.', 'Özne']),
    sKart(2, 'Örnekler', [
      ['"Kuşlar gökyüzünde uçuyor." → Özne: Kuşlar, Yüklem: uçuyor', 'Örnek 1'],
      ['"Babam akşam geldi." → Özne: Babam, Yüklem: geldi', 'Örnek 2'],
      ['"Yağmur sabaha kadar yağdı." → Özne: Yağmur, Yüklem: yağdı', 'Örnek 3'],
      ['Önce yüklemi, sonra özneyi buluruz.', 'Sıra']
    ], ['Önce yüklem, sonra özne bulunur.', 'Yöntem'])
  ],
  dene: DeneSecim(function (r) {
    return r.shuffle(OZNE_YUKLEM).slice(0, 5).map(function (x) {
      const yanlis = tekilAl(r.shuffle(OZNE_YUKLEM.filter(function (o) { return o[1] !== x[1]; })).map(function (o) { return o[1]; }), 3);
      const sec = r.shuffle([x[1]].concat(yanlis));
      return { yonerge: 'Bu cümlenin öznesi hangisidir?', soru: x[0], secenekler: sec, dogru: sec.indexOf(x[1]),
        ipucu: 'Yükleme "kim?" ya da "ne?" diye sor.', tebrik: 'Özne: ' + x[1] + ', yüklem: ' + x[2] };
    });
  })
});

konu({ id: 't4-4-2', sinif: 4, ders: 'tur', birim: 3, ad: 'Zamirler (adıllar)', cikti: 'T.4.4.2',
  bolumler: ['Zamir nedir?', 'Zamir türleri', 'Cümlede zamir'],
  turler: ['t4Zamir', 't4ZamirBul'], bolumTur: [['t4Zamir'], ['t4ZamirBul'], ['t4Zamir', 't4ZamirBul']],
  sahneler: [
    sResim(0, 'Zamir nedir?', [
      ['Merhaba! Adların yerini tutan sözcüklere zamir (adıl) denir.', '🔁', 'Zamir', 'Adın yerine'],
      ['"Ali geldi. O çok yorgundu." cümlesinde "o" zamirdir.', '🧒', 'Örnek', '"o" = Ali'],
      ['Zamirler tekrarı önler, anlatımı akıcı kılar.', '✨', 'Faydası', 'Tekrarı önler'],
      ['Zamirler dört gruba ayrılır.', '4️⃣', 'Türleri', 'Dört grup']
    ], ['Zamirler adların yerini tutar.', 'Zamir']),
    sSira(1, 'Zamir türleri', [
      ['Kişi zamirleri: ben, sen, o, biz, siz, onlar', '👥', 'Kişi', 'ben, sen, o'],
      ['İşaret zamirleri: bu, şu, o, bunlar', '👉', 'İşaret', 'bu, şu, o'],
      ['Soru zamirleri: kim, ne, hangisi, kaçı', '❓', 'Soru', 'kim, ne'],
      ['Belgisiz zamirler: herkes, kimse, bazısı, hepsi', '🤷', 'Belgisiz', 'herkes, hepsi']
    ], ['Zamirler dört türe ayrılır.', 'Türler']),
    sKart(2, 'Dikkat edelim', [
      ['"Bu kitap güzel." → "bu" sıfattır (adı niteler).', 'Sıfat'],
      ['"Bu, benim kitabım." → "bu" zamirdir (adın yerini tutar).', 'Zamir'],
      ['Zamir tek başına kullanılır, sıfat addan önce gelir.', 'Fark'],
      ['Zamirler anlatımı kısaltır.', 'Faydası']
    ], ['Zamir ile sıfatı karıştırmayalım.', 'Dikkat'])
  ],
  dene: DeneSinifla(function (r) {
    const turler = ['kişi zamiri', 'işaret zamiri', 'soru zamiri'];
    const tur = function () {
      const l = [];
      turler.forEach(function (t, i) {
        r.shuffle(ZAMIR.filter(function (z) { return z[1] === t; })).slice(0, 2).forEach(function (z) { l.push({ ad: z[0], grup: i, neden: z[2] }); });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Zamirleri türlerine göre ayır.', gruplar: ['Kişi', 'İşaret', 'Soru'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Kişi', 'İşaret', 'Soru'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Kişi', 'İşaret', 'Soru'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 't4-7-1', sinif: 4, ders: 'tur', birim: 6, ad: 'Şiir: dize, dörtlük ve uyak', cikti: 'T.4.7.1',
  bolumler: ['Şiirin yapısı', 'Uyak', 'Şiir okuyalım'],
  turler: ['t4SiirTerim', 't4Dortluk'], bolumTur: [['t4SiirTerim'], ['t4SiirTerim'], ['t4Dortluk', 't4SiirTerim']],
  sahneler: [
    sResim(0, 'Şiirin yapısı', [
      ['Merhaba! Şiirin her satırına dize denir.', '📜', 'Dize', 'Her satır'],
      ['Dört dizeden oluşan bölüme dörtlük denir.', '4️⃣', 'Dörtlük', 'Dört dize'],
      ['Dize sonlarındaki ses benzerliğine uyak denir.', '🎵', 'Uyak', 'Ses benzerliği'],
      ['Şiirler duygularımızı anlatmanın güzel bir yoludur.', '💗', 'Duygu', 'Anlatım']
    ], ['Şiir dize ve dörtlüklerden oluşur.', 'Şiir yapısı']),
    sSira(1, 'Uyak ve redif', [
      ['"Güller" ve "yollar" dizelerinde "ller/llar" benzerliği uyaktır.', '🎵', 'Uyak', 'Ses benzerliği'],
      ['Dize sonlarında yinelenen aynı ek rediftir.', '🔁', 'Redif', 'Aynı ek'],
      ['Uyak şiire ahenk katar.', '✨', 'Ahenk', 'Kulağa hoş gelir'],
      ['Her şiirde uyak bulunmak zorunda değildir.', '🆓', 'Serbest', 'Serbest şiir']
    ], ['Uyak şiire müzik katar.', 'Uyak · redif']),
    sKart(2, 'Bir dörtlük', [
      ['Bahçemizde açtı güller', 'Birinci dize'],
      ['Kokusuyla doldu yollar', 'İkinci dize'],
      ['Arı gelir, kuş da gelir', 'Üçüncü dize'],
      ['Neşe olur bütün dallar', 'Dördüncü dize']
    ], ['Dört dize bir dörtlük oluşturur.', 'Dörtlük'])
  ],
  dene: DeneSecim(function (r) {
    return r.shuffle(SIIR_TERIM).slice(0, 5).map(function (x) {
      const yanlis = tekilAl(r.shuffle(SIIR_TERIM.filter(function (t) { return t[0] !== x[0]; })).map(function (t) { return t[0]; }), 3);
      const sec = r.shuffle([x[0]].concat(yanlis));
      return { yonerge: 'Bu tanım hangi kavrama aittir?', soru: x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1), secenekler: sec,
        dogru: sec.indexOf(x[0]), ipucu: 'Şiir terimlerini hatırla.', tebrik: x[0] + ': ' + x[1] };
    });
  })
});
