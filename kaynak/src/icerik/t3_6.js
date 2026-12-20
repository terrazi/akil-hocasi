/* ===== 3. sınıf Türkçe · 6-8. Temalar ===== */

/* alfabetik sıralama çalışmaları için sözcük havuzu */
const ALF_KELIME = ['armut', 'ayva', 'badem', 'balık', 'bulut', 'ceviz', 'çilek', 'çiçek', 'defter', 'deniz',
  'elma', 'erik', 'fasulye', 'fındık', 'gemi', 'gül', 'halı', 'havuç', 'ısırgan', 'ışık', 'incir', 'ipek',
  'jeton', 'kalem', 'kavun', 'kedi', 'kiraz', 'kitap', 'lale', 'limon', 'masa', 'mandalina', 'nar', 'nohut',
  'okul', 'orman', 'ödev', 'öğretmen', 'papatya', 'portakal', 'radyo', 'resim', 'salatalık', 'su', 'şeker',
  'şemsiye', 'tavşan', 'tuz', 'uçak', 'un', 'üzüm', 'ütü', 'vapur', 'vişne', 'yaprak', 'yoğurt', 'zeytin', 'zil',
  'anahtar', 'bahçe', 'ceket', 'çanta', 'dolap', 'ekmek', 'fırça', 'gözlük', 'hediye', 'iğne', 'kapı', 'lamba',
  'mektup', 'nehir', 'oyun', 'peynir', 'saat', 'tabak', 'uyku', 'yastık', 'zarf'];
const OZEL_AD_EK = [
  ['Ankara', 'ya', 'Ankara\u2019ya'], ['İstanbul', 'da', 'İstanbul\u2019da'], ['Ahmet', 'in', 'Ahmet\u2019in'],
  ['Ayşe', 'ye', 'Ayşe\u2019ye'], ['Atatürk', 'ü', 'Atatürk\u2019ü'], ['Türkiye', 'nin', 'Türkiye\u2019nin'],
  ['Ege', 'de', 'Ege\u2019de'], ['Konya', 'dan', 'Konya\u2019dan'], ['Mehmet', 'e', 'Mehmet\u2019e'],
  ['Kızılırmak', 'ı', 'Kızılırmak\u2019ı'], ['Erciyes', 'e', 'Erciyes\u2019e'], ['Zeynep', 'in', 'Zeynep\u2019in'],
  ['Sivas', 'ta', 'Sivas\u2019ta'], ['Nevşehir', 'de', 'Nevşehir\u2019de'], ['Fırat', 'ın', 'Fırat\u2019ın'],
  ['Samsun', 'a', 'Samsun\u2019a'], ['Elif', 'i', 'Elif\u2019i'], ['Van', 'da', 'Van\u2019da']
];
/* kesme işareti KULLANILMAYAN örnekler */
const KESME_YOK = [
  ['Türkçenin', 'Özel ada gelen YAPIM eki kesme ile ayrılmaz.'],
  ['Ankaralı', 'Yapım eki aldığı için kesme kullanılmaz.'],
  ['Türk Dil Kurumundan', 'Kurum adlarına gelen ekler kesme ile ayrılmaz.'],
  ['Millî Eğitim Bakanlığına', 'Kurum adlarında kesme kullanılmaz.'],
  ['Atatürk İlkokuluna', 'Okul adı bir kurum adıdır; kesme kullanılmaz.'],
  ['Avrupalılaşmak', 'Yapım ekiyle türemiştir; kesme yoktur.']
];
const VIRGUL = [
  ['Kalem, defter ve silgi aldım.', 'Sıralanan öğeler arasına virgül konur.'],
  ['Ali, buraya gel.', 'Seslenme sözünden sonra virgül konur.'],
  ['Evet, seni anladım.', '"Evet, hayır, peki" gibi sözlerden sonra virgül konur.'],
  ['Yorgundu, hemen uyudu.', 'Birbiri ardına gelen cümlecikler virgülle ayrılır.'],
  ['Küçük, sevimli bir kedi gördüm.', 'Aynı varlığı niteleyen sıfatlar virgülle ayrılır.']
];
const IKI_NOKTA = [
  ['Çantamda şunlar var: kitap, defter, kalem.', 'Örnek sıralamadan önce iki nokta konur.'],
  ['Öğretmen şöyle dedi: "Kitaplarınızı açın."', 'Aktarılan sözden önce iki nokta konur.'],
  ['Bir isteğim var: biraz sessizlik.', 'Açıklamadan önce iki nokta konur.'],
  ['Renkleri sayalım: kırmızı, mavi, sarı.', 'Sayma yapılacaksa iki nokta konur.']
];
/* kültürümüzden sözlü ürünler */
const SOZLU_URUN = [
  ['tekerleme', 'Hızlı söylenen, uyaklı ve eğlenceli sözlerdir.', 'Al bu takatukaları, takatukacıya götür.'],
  ['bilmece', 'Bir varlığı üstü kapalı anlatıp buldurmaya çalışan sözlerdir.', 'Dağdan gelir taştan gelir, bir yular sürükler.'],
  ['ninni', 'Bebekleri uyutmak için söylenen ezgili sözlerdir.', 'Dandini dandini dastana.'],
  ['mâni', 'Dört dizeden oluşan, çoğu kez yedi heceli halk şiiridir.', 'Bahçelerde mor meni.'],
  ['atasözü', 'Atalarımızdan kalan, öğüt veren kalıplaşmış sözlerdir.', 'Damlaya damlaya göl olur.'],
  ['deyim', 'En az iki sözcükten oluşan, çoğu kez mecaz anlamlı kalıplardır.', 'Göz atmak.'],
  ['fıkra', 'Güldürürken düşündüren kısa anlatılardır.', 'Nasreddin Hoca fıkraları.'],
  ['türkü', 'Halkımızın ezgiyle söylediği şiirlerdir.', 'Yöresel türküler.']
];

turEkle('tAlfIlk', 'T.3.6.1', function (r) {
  const l = tekilAl(r.shuffle(ALF_KELIME), 4);
  const sirali = l.slice().sort(function (a, b) { return szKarsilastir(a, b); });
  const s = secenekKur(r, sirali[0], l.filter(function (x) { return x !== sirali[0]; }));
  return { q: 'Hangi sözcük sözlükte en önce gelir?', gk: 'tai|' + sirali.join(','), opts: s.opts, ans: s.ans,
    why: 'Alfabetik sıra: ' + sirali.join(' → ') + '. Bu yüzden önce "' + sirali[0] + '" gelir.' };
});
turEkle('tAlfSon', 'T.3.6.1', function (r) {
  const l = tekilAl(r.shuffle(ALF_KELIME), 4);
  const sirali = l.slice().sort(function (a, b) { return szKarsilastir(a, b); });
  const son = sirali[sirali.length - 1];
  const s = secenekKur(r, son, l.filter(function (x) { return x !== son; }));
  return { q: 'Hangi sözcük sözlükte en sonra gelir?', gk: 'tas|' + sirali.join(','), opts: s.opts, ans: s.ans,
    why: 'Alfabetik sıra: ' + sirali.join(' → ') + '. En sonda "' + son + '" bulunur.' };
});
turEkle('tAlfSira', 'T.3.6.1', function (r) {
  const l = tekilAl(r.shuffle(ALF_KELIME), 3), sirali = l.slice().sort(function (a, b) { return szKarsilastir(a, b); });
  const a = sirali[0], b = sirali[1], c = sirali[2];
  const yanlislar = r.shuffle([[a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]]).slice(0, 3).map(function (p) { return p.join(' - '); });
  const s = secenekKur(r, sirali.join(' - '), yanlislar);
  return { q: 'Bu sözcükler sözlükte hangi sırayla yer alır?', gk: 'tasr|' + sirali.join(','), opts: s.opts, ans: s.ans,
    why: 'Doğru sıra: ' + sirali.join(' - ') + '.', uzun: true };
});
turEkle('tKesme', 'T.3.7.2', function (r) {
  const x = r.pick(OZEL_AD_EK);
  const yanlis = [x[0] + x[1], x[0] + '\u2019' + x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1), x[0].toLocaleLowerCase('tr') + '\u2019' + x[1]];
  const s = secenekKur(r, x[2], yanlis);
  return { q: 'Hangisi doğru yazılmıştır?', gk: 'tk|' + x[2], opts: s.opts, ans: s.ans,
    why: 'Özel adlara gelen çekim ekleri kesme işaretiyle ayrılır: ' + x[2] + '.' };
});
turEkle('tKesmeYok', 'T.3.7.2', function (r) {
  const x = r.pick(KESME_YOK);
  const yanlis = tekilAl(r.shuffle(OZEL_AD_EK).map(function (y) { return y[0] + y[1]; }), 3);
  const s = secenekKur(r, x[0], yanlis);
  return { q: 'Hangisi doğru yazılmıştır?', gk: 'tky|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] };
});
turEkle('tVirgul', 'T.3.6.2', function (r) {
  const x = r.pick(VIRGUL), y = tekilAl(r.shuffle(VIRGUL.filter(function (v) { return v[1] !== x[1]; })).map(function (v) { return v[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" Bu cümlede virgül neden kullanılmıştır?', gk: 'tv|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' → ' + x[1], uzun: true };
});
turEkle('tIkiNokta', 'T.3.6.2', function (r) {
  const x = r.pick(IKI_NOKTA), y = tekilAl(r.shuffle(IKI_NOKTA.filter(function (v) { return v[1] !== x[1]; })).map(function (v) { return v[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" Bu cümlede iki nokta neden kullanılmıştır?', gk: 'tin|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' → ' + x[1], uzun: true };
});
turEkle('tSozluUrun', 'T.3.7.1', function (r) {
  const x = r.pick(SOZLU_URUN), y = tekilAl(r.shuffle(SOZLU_URUN.filter(function (v) { return v[0] !== x[0]; })).map(function (v) { return v[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[1] + '" Bu tanım hangisine aittir?', gk: 'tsu|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ': ' + x[1] + ' Örnek: ' + x[2], uzun: true };
});
turEkle('tSozluOrnek', 'T.3.7.1', function (r) {
  const x = r.pick(SOZLU_URUN), y = tekilAl(r.shuffle(SOZLU_URUN.filter(function (v) { return v[2] !== x[2]; })).map(function (v) { return v[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: 'Hangisi bir ' + x[0] + ' örneğidir?', gk: 'tso|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: '"' + x[2] + '" bir ' + x[0] + ' örneğidir. ' + x[1], uzun: true };
});

konu({ id: 't3-6-1', sinif: 3, ders: 'tur', birim: 5, ad: 'Alfabetik sıralama ve sözlük kullanımı', cikti: 'T.3.6.1',
  bolumler: ['Alfabemiz', 'Sözlükte arama', 'Sıralama alıştırması'],
  turler: ['tAlfIlk', 'tAlfSon', 'tAlfSira'], bolumTur: [['tAlfIlk'], ['tAlfSon'], ['tAlfSira']],
  sahneler: [
    sResim(0, 'Alfabemiz', [
      ['Merhaba! Türk alfabesinde 29 harf vardır.', '🔤', '29 harf', 'Türk alfabesi'],
      ['Sözlükler sözcükleri alfabetik sıraya göre dizer.', '📚', 'Alfabetik', 'Sözlük sırası'],
      ['Önce ilk harfe bakarız: "armut" "balık"tan önce gelir.', '🍐', 'İlk harf', 'a → b'],
      ['İlk harfler aynıysa ikinci harfe bakarız: "kalem" "kitap"tan önce gelir.', '✏️', 'İkinci harf', 'ka → ki']
    ], ['Sözlükte sözcükler alfabetik sırayla bulunur.', 'Alfabetik sıra']),
    sSira(1, 'Sözlükte nasıl ararız?', [
      ['Aradığımız sözcüğün ilk harfini buluruz.', '1️⃣', 'İlk harf', 'Harfi bul'],
      ['O harfin sayfalarına gideriz.', '2️⃣', 'Sayfayı aç', 'Harfin sayfası'],
      ['İkinci ve üçüncü harflere bakarak ilerleriz.', '3️⃣', 'Sonraki harf', 'Harf harf ilerle'],
      ['Sözcüğü bulunca anlamını okuruz.', '4️⃣', 'Anlamı oku', 'Anlamı öğren']
    ], ['Sözlükte arama adım adım yapılır.', 'Harf harf ara']),
    sKart(2, 'Örnekler', [
      ['armut - balık - ceviz: ilk harfler a, b, c sırasındadır.', 'a → b → c'],
      ['kalem - kedi - kitap: ilk harf aynı, ikinci harfe bakılır (a, e, i).', 'ka → ke → ki'],
      ['su - süt: ikinci harflerde u, ü sırası vardır.', 'u → ü'],
      ['Programımızdaki Türkçe Sözlük de bu sırayla dizilmiştir.', 'Sözlüğümüz']
    ], ['Alfabetik sıra sözlük kullanmayı kolaylaştırır.', 'Sıra bilmek işe yarar'])
  ],
  dene: DeneSirala(function (r) {
    const tur = function () {
      const l = tekilAl(r.shuffle(ALF_KELIME), 4);
      return { yonerge: 'Sözcükleri sözlükteki sıraya göre diz.', ogeler: l.slice().sort(function (a, b) { return szKarsilastir(a, b); }),
        ipucu: 'Önce ilk harfe, aynıysa ikinci harfe bak.', tebrik: 'Harika! Alfabetik sıralamayı biliyorsun.' };
    };
    return [tur(), tur(), tur()];
  })
});

konu({ id: 't3-6-2', sinif: 3, ders: 'tur', birim: 5, ad: 'Virgül ve iki nokta', cikti: 'T.3.6.2',
  bolumler: ['Virgül', 'İki nokta', 'Birlikte kullanalım'],
  turler: ['tVirgul', 'tIkiNokta'], bolumTur: [['tVirgul'], ['tIkiNokta'], ['tVirgul', 'tIkiNokta']],
  sahneler: [
    sResim(0, 'Virgül ( , )', [
      ['Merhaba! Virgül, cümlede kısa bir duraklama yapmamızı sağlar.', '✒️', 'Virgül', 'Kısa duraklama'],
      ['Sıralanan öğeleri ayırır: "Kalem, defter ve silgi aldım."', '📝', 'Sıralama', 'Öğeleri ayırır'],
      ['Seslenmelerden sonra konur: "Ali, buraya gel."', '🗣️', 'Seslenme', 'Ali, gel'],
      ['"Evet" ve "hayır" sözlerinden sonra konur.', '✅', 'Evet, hayır', 'Evet, anladım']
    ], ['Virgül cümlede duraklama yerini gösterir.', 'Virgül ( , )']),
    sSira(1, 'İki nokta ( : )', [
      ['Örnek sıralamadan önce konur.', '📋', 'Sıralama', 'Şunlar var:'],
      ['Aktarılan sözden önce konur.', '💬', 'Söz aktarma', 'Dedi ki:'],
      ['Açıklamadan önce konur.', '💡', 'Açıklama', 'Bir isteğim var:'],
      ['İki noktadan sonra genellikle küçük harfle devam edilir.', '🔡', 'Küçük harf', 'Devamı küçük']
    ], ['İki nokta açıklama ve sıralamayı tanıtır.', 'İki nokta ( : )']),
    sKart(2, 'Birlikte kullanalım', [
      ['"Çantamda şunlar var: kitap, defter, kalem."', 'İki nokta + virgül'],
      ['"Öğretmen şöyle dedi: \u2018Kitaplarınızı açın.\u2019"', 'Söz aktarma'],
      ['"Ali, Ayşe ve Zeynep geldi."', 'Sıralama virgülü'],
      ['Noktalama işaretleri yazımızı anlaşılır kılar.', 'Anlaşılır yazı']
    ], ['Noktalama işaretleri anlamı netleştirir.', 'Doğru noktalama'])
  ],
  dene: DeneSecim(function (r) {
    const hepsi = VIRGUL.map(function (x) { return [x[0], 'Virgül', x[1]]; }).concat(IKI_NOKTA.map(function (x) { return [x[0], 'İki nokta', x[1]]; }));
    return r.shuffle(hepsi).slice(0, 5).map(function (x) {
      return { yonerge: 'Bu cümlede hangi noktalama işareti kullanılmıştır?', soru: x[0], secenekler: ['Virgül', 'İki nokta'],
        dogru: x[1] === 'Virgül' ? 0 : 1, ipucu: x[2], tebrik: x[2] };
    });
  })
});

konu({ id: 't3-7-1', sinif: 3, ders: 'tur', birim: 6, ad: 'Kültürümüzden sözlü ürünler', cikti: 'T.3.7.1',
  bolumler: ['Sözlü kültür', 'Türleri tanıyalım', 'Örnekler'],
  turler: ['tSozluUrun', 'tSozluOrnek'], bolumTur: [['tSozluUrun'], ['tSozluOrnek'], ['tSozluUrun', 'tSozluOrnek']],
  sahneler: [
    sResim(0, 'Sözlü kültürümüz', [
      ['Merhaba! Atalarımız pek çok sözü yazmadan, söyleyerek kuşaktan kuşağa aktarmıştır.', '🗣️', 'Sözlü kültür', 'Kuşaktan kuşağa'],
      ['Tekerlemeler hızlı söylenen, eğlenceli sözlerdir.', '🎵', 'Tekerleme', 'Hızlı ve uyaklı'],
      ['Bilmeceler bir varlığı üstü kapalı anlatır.', '🧩', 'Bilmece', 'Buldurmaca'],
      ['Ninniler bebekleri uyutmak için söylenir.', '🌙', 'Ninni', 'Ezgili söz']
    ], ['Sözlü ürünler kültürümüzün hazinesidir.', 'Sözlü kültür']),
    sSira(1, 'Türleri', [
      ['Atasözleri öğüt verir.', '🌿', 'Atasözü', 'Öğüt verir'],
      ['Deyimler çoğu kez mecaz anlamlıdır.', '💬', 'Deyim', 'Mecaz anlam'],
      ['Mâniler dört dizeden oluşur.', '📜', 'Mâni', 'Dört dize'],
      ['Fıkralar güldürürken düşündürür.', '😄', 'Fıkra', 'Güldürür']
    ], ['Her türün kendine özgü bir biçimi vardır.', 'Türler']),
    sKart(2, 'Örnekler', [
      ['Atasözü: "Damlaya damlaya göl olur."', 'Atasözü 🌿'],
      ['Deyim: "Göz atmak."', 'Deyim 💬'],
      ['Tekerleme: "Al bu takatukaları, takatukacıya götür."', 'Tekerleme 🎵'],
      ['Programımızın Teneffüs Arası bölümünde bunların yüzlercesi var.', 'Teneffüs Arası']
    ], ['Sözlü ürünlerimizi tanıyıp yaşatalım.', 'Kültürümüz'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { return r.shuffle(SOZLU_URUN).slice(0, 4).map(function (x) { return [x[0], x[2]]; }); };
    return [
      { yonerge: 'Türleri örnekleriyle eşleştir.', ciftler: tur(), tebrik: 'Aferin! Sözlü ürünleri tanıyorsun.' },
      { yonerge: 'Bir tur daha eşleştirelim.', ciftler: tur(), tebrik: 'Çok güzel!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler! Kültürümüzü öğrendin.' }
    ];
  })
});

konu({ id: 't3-7-2', sinif: 3, ders: 'tur', birim: 6, ad: 'Kesme işaretinin kullanımı', cikti: 'T.3.7.2',
  bolumler: ['Kesme işareti nedir?', 'Nerede kullanılır?', 'Nerede kullanılmaz?'],
  turler: ['tKesme', 'tKesmeYok'], bolumTur: [['tKesme'], ['tKesme'], ['tKesmeYok']],
  sahneler: [
    sResim(0, 'Kesme işareti ( \u2019 )', [
      ['Merhaba! Kesme işareti özel adlara gelen ekleri ayırır.', '✂️', 'Kesme', 'Ekleri ayırır'],
      ['"Ankara\u2019ya gittik." cümlesinde kesme işareti vardır.', '🏙️', 'Ankara\u2019ya', 'Özel ad + ek'],
      ['"Ahmet\u2019in kalemi" yazılışında da kesme kullanılır.', '✏️', 'Ahmet\u2019in', 'İyelik eki'],
      ['Sayılara ve kısaltmalara gelen ekler de kesme ile ayrılır.', '🔢', '1923\u2019te', 'Sayı + ek']
    ], ['Kesme işareti özel adlara gelen çekim eklerini ayırır.', 'Kesme işareti']),
    sIki(1, 'Kesme var mı, yok mu?', 'Kesme var', 'Kesme yok', [
      ['Bazı yazılışlarda kesme kullanılır, bazılarında kullanılmaz.', null, null, 'Var / yok'],
      ['Ankara\u2019ya: özel ad + çekim eki.', 0, 'Ankara\u2019ya'],
      ['Türkçenin: özel ad + yapım eki.', 1, 'Türkçenin'],
      ['Atatürk\u2019ü: özel ad + belirtme eki.', 0, 'Atatürk\u2019ü'],
      ['Türk Dil Kurumundan: kurum adı.', 1, 'Kurum adı'],
      ['1923\u2019te: sayı + ek.', 0, '1923\u2019te'],
      ['Ankaralı: yapım eki almış.', 1, 'Ankaralı']
    ], ['Yapım eki ve kurum adlarında kesme kullanılmaz.', 'Kural']),
    sKart(2, 'Hatırlayalım', [
      ['Özel ad + çekim eki → kesme VAR: İstanbul\u2019da', 'Kesme var ✓'],
      ['Özel ad + yapım eki → kesme YOK: Türkçeyi', 'Kesme yok ✗'],
      ['Kurum adları → kesme YOK: Millî Eğitim Bakanlığına', 'Kurum adı ✗'],
      ['Kısaltmalar → kesme VAR: TDK\u2019nın', 'Kısaltma ✓']
    ], ['Kuralı bilirsek doğru yazarız.', 'Doğru yazım'])
  ],
  dene: DeneSecim(function (r) {
    return r.shuffle(OZEL_AD_EK).slice(0, 5).map(function (x) {
      const sec = r.shuffle([x[2], x[0] + x[1]]);
      return { yonerge: 'Hangisi doğru yazılmıştır?', soru: x[0] + ' + -' + x[1], secenekler: sec, dogru: sec.indexOf(x[2]),
        ipucu: 'Özel ada gelen çekim eki kesme ile ayrılır.', tebrik: 'Doğrusu: ' + x[2] };
    });
  })
});

/* ---- 8. Tema: Hak ve Sorumluluklarımız ---- */
/* [metin, özeti, yanlış özet] */
const OZET_METIN = [
  ['Ayşe her sabah erken kalkar, yatağını toplar ve kahvaltısını yapar. Sonra çantasını hazırlayıp okula gider.',
   'Ayşe sabahları düzenli bir şekilde hazırlanıp okula gider.', 'Ayşe sabahları geç kalkar.'],
  ['Sınıfımızda bir kitap köşesi kurduk. Herkes evinden birer kitap getirdi. Artık teneffüslerde kitap okuyoruz.',
   'Sınıfa getirilen kitaplarla bir kitap köşesi kuruldu.', 'Sınıfta kitap okumak yasaklandı.'],
  ['Mahallemizdeki park çok kirliydi. Komşularla birlikte temizledik, çiçek diktik. Şimdi çocuklar rahatça oynuyor.',
   'Komşular el birliğiyle parkı temizleyip güzelleştirdi.', 'Park belediye tarafından kapatıldı.'],
  ['Deniz, kardeşine ödevinde yardım etti. Kardeşi konuyu anlayınca ikisi de çok sevindi.',
   'Deniz kardeşine yardım etti ve ikisi de mutlu oldu.', 'Deniz kardeşinin ödevini kendi yaptı.'],
  ['Okulumuzda atık kâğıt kutusu var. Kullanılmış kâğıtları oraya atıyoruz. Böylece ağaçların kesilmesini azaltıyoruz.',
   'Okulda toplanan atık kâğıtlar geri dönüşüme gönderiliyor.', 'Okulda kâğıt kullanmak yasak.'],
  ['Her çocuğun eğitim hakkı vardır. Okula gitmek hem hakkımız hem de sorumluluğumuzdur.',
   'Eğitim her çocuğun hakkıdır ve okula gitmek bir sorumluluktur.', 'Okula gitmek isteğe bağlıdır.'],
  ['Kardeşim bisiklete binmeyi öğrenmek istedi. Babam yanında koştu, düşse de pes etmedi. Üçüncü günün sonunda tek başına sürdü.',
   'Kardeşim çalışarak ve pes etmeyerek bisiklete binmeyi öğrendi.', 'Kardeşim bisiklete binmekten vazgeçti.'],
  ['Okulumuzda kitap okuma saati var. Her gün öğleden sonra yirmi dakika hep birlikte kitap okuyoruz. Bu saati çok seviyoruz.',
   'Okulda her gün yirmi dakikalık sevilen bir kitap okuma saati yapılıyor.', 'Okulda kitap okumaya vakit ayrılmıyor.'],
  ['Dedem balkonda domates yetiştiriyor. Her sabah suluyor, yapraklarını kontrol ediyor. Yazın kendi domatesimizi yiyoruz.',
   'Dedem balkonda özenle domates yetiştiriyor ve yazın onları yiyoruz.', 'Dedem balkonda çiçek yetiştiriyor.'],
  ['Sınıfça müzeye gittik. Rehber bize eski eşyaları anlattı. En çok eski okul sıralarını merak ettik.',
   'Sınıfça gittiğimiz müzede eski eşyaları öğrendik.', 'Müze gezisi iptal oldu.'],
  ['Elif, kaybolan kalemini aradı. Sonunda çantasının yan cebinde buldu. Bundan sonra eşyalarını düzenli koymaya karar verdi.',
   'Elif kalemini bulunca eşyalarını düzenli tutmaya karar verdi.', 'Elif kalemini hiç bulamadı.'],
  ['Komşumuz Ayşe teyze yürümekte zorlanıyor. Alışverişini biz yapıyoruz. O da bize hikâyeler anlatıyor.',
   'Komşumuza yardım ediyoruz, o da bize hikâyeler anlatıyor.', 'Komşumuz bizden yardım istemiyor.']
];
/* [tür, tanımı, örnek] */
const BILGI_METIN = [
  ['duyuru', 'Bir haberi herkese bildirmek için yazılır.', '"Yarın okulumuzda kermes yapılacaktır."'],
  ['afiş', 'Bir etkinliği görselle duyuran, dikkat çekici yazıdır.', 'Büyük harflerle yazılmış kitap fuarı afişi.'],
  ['davetiye', 'Bir kişiyi bir etkinliğe çağırmak için yazılır.', '"Doğum günü partime bekliyorum."'],
  ['liste', 'Yapılacakları ya da alınacakları sırayla gösterir.', 'Alışveriş listesi: ekmek, süt, peynir.'],
  ['tarif', 'Bir işin nasıl yapılacağını adım adım anlatır.', 'Kek tarifi: önce yumurtaları çırpın.'],
  ['yönerge', 'Bir işin kurallarını sırayla açıklar.', '"Önce ellerinizi yıkayın, sonra masaya oturun."']
];
const HAK_SORUMLULUK = [
  ['Eğitim almak', 'hak', 'Her çocuğun okula gitme hakkı vardır.'],
  ['Derse zamanında gelmek', 'sorumluluk', 'Öğrenci olarak yerine getirmemiz gereken bir görevdir.'],
  ['Sağlıklı beslenmek', 'hak', 'Her çocuğun sağlıklı besine ulaşma hakkı vardır.'],
  ['Ödevlerini yapmak', 'sorumluluk', 'Öğrencilik görevimizdir.'],
  ['Oyun oynamak', 'hak', 'Çocukların dinlenme ve oyun hakkı vardır.'],
  ['Eşyalarını korumak', 'sorumluluk', 'Kendi ve okul eşyalarını korumak görevimizdir.'],
  ['Düşüncesini söylemek', 'hak', 'Herkes düşüncesini saygı çerçevesinde söyleyebilir.'],
  ['Arkadaşlarına saygılı olmak', 'sorumluluk', 'Toplum içinde yerine getirmemiz gereken bir davranıştır.'],
  ['Korunmak ve güvende olmak', 'hak', 'Her çocuk güvende yaşama hakkına sahiptir.'],
  ['Çevreyi temiz tutmak', 'sorumluluk', 'Doğaya karşı sorumluluğumuzdur.']
];

turEkle('tOzet', 'T.3.8.1', function (r) {
  const x = r.pick(OZET_METIN);
  const yanlis = [x[2]].concat(tekilAl(r.shuffle(OZET_METIN.filter(function (y) { return y !== x; })).map(function (y) { return y[1]; }), 2));
  const s = secenekKur(r, x[1], yanlis);
  return { q: '"' + x[0] + '" Bu metnin özeti hangisidir?', gk: 'to|' + x[1], opts: s.opts, ans: s.ans, why: 'Özet: ' + x[1], uzun: true };
});
turEkle('tBilgiTur', 'T.3.8.2', function (r) {
  const x = r.pick(BILGI_METIN), y = tekilAl(r.shuffle(BILGI_METIN.filter(function (b) { return b[0] !== x[0]; })).map(function (b) { return b[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[1] + '" Bu tanım hangi metne aittir?', gk: 'tbt|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ': ' + x[1] + ' Örnek: ' + x[2], uzun: true };
});
turEkle('tBilgiOrnek', 'T.3.8.2', function (r) {
  const x = r.pick(BILGI_METIN), y = tekilAl(r.shuffle(BILGI_METIN.filter(function (b) { return b[2] !== x[2]; })).map(function (b) { return b[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: 'Hangisi bir ' + x[0] + ' örneğidir?', gk: 'tbo|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[2] + ' Bu bir ' + x[0] + ' örneğidir.', uzun: true };
});
turEkle('tHak', 'T.3.8.3', function (r) {
  const hak = r() < 0.5, x = r.pick(HAK_SORUMLULUK.filter(function (y) { return y[1] === (hak ? 'hak' : 'sorumluluk'); }));
  const y = tekilAl(r.shuffle(HAK_SORUMLULUK.filter(function (z) { return z[1] !== x[1]; })).map(function (z) { return z[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi bir ' + (hak ? 'HAKTIR' : 'SORUMLULUKTUR') + '?', gk: 'th|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[2], uzun: true };
});

konu({ id: 't3-8-1', sinif: 3, ders: 'tur', birim: 7, ad: 'Metni özetleyelim', cikti: 'T.3.8.1',
  bolumler: ['Özet nedir?', 'Nasıl özetlenir?', 'Deneyelim'],
  turler: ['tOzet', 'tBilgiTur', 'tHak'], bolumTur: [['tOzet'], ['tOzet'], ['tOzet', 'tHak']],
  sahneler: [
    sResim(0, 'Özet nedir?', [
      ['Merhaba! Özet, bir metnin en önemli bilgilerini kısaca anlatmaktır.', '📝', 'Özet', 'Kısaca anlatmak'],
      ['Özette her cümle değil, ana düşünce yer alır.', '💡', 'Ana düşünce', 'Önemli olan'],
      ['Ayrıntılar ve tekrarlar özete alınmaz.', '✂️', 'Ayrıntı yok', 'Kısalt'],
      ['Özet, metni okumayan birinin konuyu anlamasını sağlar.', '🙋', 'Anlaşılır', 'Kısa ve net']
    ], ['Özet, metnin kısa ve öz hâlidir.', 'Özet = kısa anlatım']),
    sSira(1, 'Nasıl özetleriz?', [
      ['Metni dikkatle okuruz.', '1️⃣', 'Oku', 'Dikkatle oku'],
      ['Önemli cümlelerin altını çizeriz.', '2️⃣', 'Altını çiz', 'Önemliyi işaretle'],
      ['Tekrarları ve ayrıntıları çıkarırız.', '3️⃣', 'Çıkar', 'Ayrıntıyı at'],
      ['Kalanları kendi cümlelerimizle yazarız.', '4️⃣', 'Yaz', 'Kendi cümlen']
    ], ['Özetlemenin dört adımı vardır.', 'Oku · çiz · çıkar · yaz']),
    sKart(2, 'Örnek', [
      ['Metin: "Ayşe her sabah erken kalkar, yatağını toplar, kahvaltısını yapar ve okula gider."', 'Metin'],
      ['Özet: "Ayşe sabahları düzenli hazırlanıp okula gider."', 'Özet'],
      ['Özette bütün ayrıntılar değil, ana düşünce vardır.', 'Fark'],
      ['Özet metinden kısadır ama anlamı korur.', 'Anlamı koru']
    ], ['Özet kısadır ama anlamı korur.', 'Kısa ve doğru'])
  ],
  dene: DeneSecim(function (r) {
    return r.shuffle(OZET_METIN).slice(0, 5).map(function (x) {
      const sec = r.shuffle([x[1], x[2]]);
      return { yonerge: 'Bu metnin özeti hangisidir?', soru: x[0], secenekler: sec, dogru: sec.indexOf(x[1]), uzun: true,
        ipucu: 'Ana düşünceyi bulmaya çalış.', tebrik: 'Özet: ' + x[1] };
    });
  })
});

konu({ id: 't3-8-2', sinif: 3, ders: 'tur', birim: 7, ad: 'Duyuru, afiş ve haklarımız', cikti: 'T.3.8.2 · T.3.8.3',
  bolumler: ['Bilgilendirici metinler', 'Afiş ve duyuru', 'Hak ve sorumluluk'],
  turler: ['tBilgiTur', 'tBilgiOrnek', 'tHak'], bolumTur: [['tBilgiTur'], ['tBilgiOrnek'], ['tHak']],
  sahneler: [
    sResim(0, 'Bilgilendirici metinler', [
      ['Merhaba! Bazı yazılar bize bilgi verir, duyurur ya da çağırır.', '📢', 'Bilgi verir', 'Bilgilendirici metin'],
      ['Duyuru, bir haberi herkese bildirir.', '📣', 'Duyuru', 'Haber bildirir'],
      ['Afiş, görselle dikkat çeker ve etkinliği duyurur.', '🖼️', 'Afiş', 'Görselli duyuru'],
      ['Davetiye bizi bir etkinliğe çağırır.', '💌', 'Davetiye', 'Çağrı']
    ], ['Bilgilendirici metinler bizi haberdar eder.', 'Duyuru · afiş · davetiye']),
    sIki(1, 'Afiş mi, duyuru mu?', 'Afiş', 'Duyuru', [
      ['Afiş görsellidir ve uzaktan okunur; duyuru daha çok yazıyla bilgi verir.', null, null, 'Afiş / duyuru'],
      ['Büyük harfler ve renkli resimlerle hazırlanır.', 0, 'Afiş'],
      ['Panoya asılan kısa bilgi yazısıdır.', 1, 'Duyuru'],
      ['Uzaktan görülmesi için tasarlanır.', 0, 'Afiş'],
      ['Tarih, saat ve yer bilgisi içerir.', 1, 'Duyuru'],
      ['Kitap fuarını tanıtan renkli kâğıt.', 0, 'Afiş'],
      ['"Yarın kermes yapılacaktır." yazısı.', 1, 'Duyuru']
    ], ['Afiş görsellidir, duyuru bilgi verir.', 'Afiş · duyuru']),
    sKart(2, 'Hak ve sorumluluk', [
      ['Eğitim almak, oyun oynamak ve güvende olmak haklarımızdandır.', 'Haklarımız'],
      ['Ödevlerimizi yapmak ve eşyalarımızı korumak sorumluluğumuzdur.', 'Sorumluluklarımız'],
      ['Haklarımızı kullanırken başkalarının hakkına saygı göstermeliyiz.', 'Saygı'],
      ['Sorumluluklarını yerine getiren çocuk güvenilir olur.', 'Güvenilir olmak']
    ], ['Haklarımız kadar sorumluluklarımız da vardır.', 'Hak + sorumluluk'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      ['hak', 'sorumluluk'].forEach(function (t, i) {
        r.shuffle(HAK_SORUMLULUK.filter(function (x) { return x[1] === t; })).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: i, neden: x[2] }); });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Hangisi hak, hangisi sorumluluk? Ayır.', gruplar: ['Hak', 'Sorumluluk'], genis: true, ogeler: tur(), tebrik: 'Aferin! Hak ve sorumluluğu ayırt ediyorsun.' },
      { yonerge: 'Bir tur daha deneyelim.', gruplar: ['Hak', 'Sorumluluk'], genis: true, ogeler: tur(), tebrik: 'Çok güzel!' },
      { yonerge: 'Son tur!', gruplar: ['Hak', 'Sorumluluk'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Bu konuyu öğrendin.' }
    ];
  })
});
