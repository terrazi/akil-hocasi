/* ===== 3. sınıf İngilizce · eklenen konular (yapı ve söz varlığı) =====
   MEB'in 3/4. sınıf İngilizce program sayfalarında yalnızca tema başlıkları görünür (öğrenme çıktısı ayrıntısına ulaşılamadı); bu konular, ders kitaplarında
   yaygın olan temel yapılardan seçilmiştir ve resmî kazanım kodu taşımaz (cikti etiketi yalnızca konu türünü söyler).
   Konuşma güvenliği: İngilizce metin yalnızca tırnak içinde ya da "kelime" (okunuş) biçiminde yazılır ve kayıtlıdır (ingKayit / ingCumleKayit);
   okunuş yazıları sese verilmez. Grup başlıklarında ve Türkçe cümlelerde çıplak İngilizce sözcük bulunmaz. */

/* İngilizce cümle seçenekli sorular: seçenek cümleleri de kayıt altına alınır (konuşma yönlendirmesi İngilizce parçayı tanısın) */
function ingYapiListe(ad, cikti, liste) {
  liste.forEach(function (x) { [x[1]].concat(x[2]).forEach(function (c) { if (/^[A-Z][A-Za-z\u2019', -]*[.?!]$/.test(c)) ingCumleKayit(c); }); });
  soruListe(ad, cikti, liste);
}
/* Ayrıntılı anlatımlarda tırnak içinde geçen İngilizce cümleler de kayıt altına alınır */
function ingEkKayit(idler) {
  idler.forEach(function (id) {
    (ANLATIM_EK[id] || []).forEach(function (e) {
      const dizi = typeof e === 'string' ? [e] : e.slice(0, 2).concat(e.length > 2 ? [e[2]] : []);
      dizi.forEach(function (t) { String(t).replace(/"([^"]{3,120})"/g, function (a, c) { if (/^[A-Z][A-Za-z\u2019', -]*[.?!]$/.test(c)) ingCumleKayit(c); return a; }); });
    });
  });
}

const ING_SEKIL = [
  ['circle', 'daire', 'sörkıl'], ['square', 'kare', 'skver'], ['triangle', 'üçgen', 'trayengıl'], ['rectangle', 'dikdörtgen', 'rektengıl'],
  ['star', 'yıldız', 'star'], ['heart', 'kalp', 'hart'], ['diamond', 'baklava dilimi', 'dayımınd'], ['oval', 'oval', 'ovıl']
];
const ING_ZIT = [
  ['big', 'büyük', 'big'], ['small', 'küçük', 'smol'], ['tall', 'uzun boylu', 'tol'], ['short', 'kısa boylu', 'şort'],
  ['hot', 'sıcak', 'hat'], ['cold', 'soğuk', 'kold'], ['fast', 'hızlı', 'fest'], ['slow', 'yavaş', 'slo'],
  ['old', 'eski', 'old'], ['new', 'yeni', 'nyu'], ['happy', 'mutlu', 'hepi'], ['sad', 'üzgün', 'sed'],
  ['clean', 'temiz', 'klin'], ['dirty', 'kirli', 'dörti']
];
const ING_BUSU = [
  ['this', 'bu', 'dis'], ['that', 'şu', 'det'], ['here', 'burada', 'hiır'], ['there', 'orada', 'der'],
  ['near', 'yakın', 'niır'], ['far', 'uzak', 'far'], ['toy', 'oyuncak', 'toy'], ['ball', 'top', 'bol'],
  ['kite', 'uçurtma', 'kayt'], ['doll', 'oyuncak bebek', 'dol']
];
const ING_YER = [
  ['in', 'içinde', 'in'], ['on', 'üstünde', 'on'], ['under', 'altında', 'andır'], ['next to', 'yanında', 'nekst tu'],
  ['behind', 'arkasında', 'bihaynd'], ['in front of', 'önünde', 'in frant ov'], ['between', 'arasında', 'bitvin'],
  ['box', 'kutu', 'boks'], ['table', 'masa', 'teybıl'], ['chair', 'sandalye', 'çer'], ['cat', 'kedi', 'ket']
];

ingTurkcesi('iSekilTr', 'İNG.3.5.3', ING_SEKIL); ingIngilizcesi('iSekilIng', 'İNG.3.5.3', ING_SEKIL); ingOkunus('iSekilOk', 'İNG.3.5.3', ING_SEKIL);
ingTurkcesi('iZitTr', 'İNG.3.3.3', ING_ZIT); ingIngilizcesi('iZitIng', 'İNG.3.3.3', ING_ZIT); ingOkunus('iZitOk', 'İNG.3.3.3', ING_ZIT);
ingTurkcesi('iBusuTr', 'İNG.3.5.4', ING_BUSU); ingIngilizcesi('iBusuIng', 'İNG.3.5.4', ING_BUSU); ingOkunus('iBusuOk', 'İNG.3.5.4', ING_BUSU);
ingTurkcesi('iYerTr', 'İNG.3.6.5', ING_YER); ingIngilizcesi('iYerIng', 'İNG.3.6.5', ING_YER); ingOkunus('iYerOk', 'İNG.3.6.5', ING_YER);

/* cümle soruları: soru Türkçe, seçenekler kayıtlı İngilizce cümleler */
ingYapiListe('iSekilYapi', 'Yapı', [
  ['Hangisi “Bu bir daire.” demektir?', 'It is a circle.', ['It is a square.', 'It is a star.', 'It is a heart.'], '“It is a circle.” cümlesi “Bu bir daire.” demektir.'],
  ['Hangisi “Bir yıldız görüyorum.” demektir?', 'I can see a star.', ['I can see a heart.', 'I can see a circle.', 'I can see a square.'], '“I can see a star.” cümlesi “Bir yıldız görüyorum.” demektir.'],
  ['Hangisi “Bu hangi şekil?” demektir?', 'What shape is it?', ['What colour is it?', 'Where is it?', 'Who is it?'], '“What shape is it?” cümlesi “Bu hangi şekil?” demektir.'],
  ['Hangisi “Üçgenin üç kenarı vardır.” demektir?', 'A triangle has three sides.', ['A square has four sides.', 'A circle has three sides.', 'A star has three sides.'], '“A triangle has three sides.” cümlesi “Üçgenin üç kenarı vardır.” demektir.'],
]);
ingYapiListe('iZitYapi', 'Yapı', [
  ['Hangisi “Fil büyüktür.” demektir?', 'The elephant is big.', ['The elephant is small.', 'The elephant is slow.', 'The elephant is sad.'], '“The elephant is big.” cümlesi “Fil büyüktür.” demektir.'],
  ['Hangisi “Fare küçüktür.” demektir?', 'The mouse is small.', ['The mouse is big.', 'The mouse is tall.', 'The mouse is old.'], '“The mouse is small.” cümlesi “Fare küçüktür.” demektir.'],
  ['Hangisi “Mutluyum, üzgün değilim.” demektir?', 'I am happy, not sad.', ['I am sad, not happy.', 'I am hot, not cold.', 'I am fast, not slow.'], '“I am happy, not sad.” cümlesi “Mutluyum, üzgün değilim.” demektir.'],
  ['Hangisi “Oda temiz mi kirli mi?” demektir?', 'Is the room clean or dirty?', ['Is the room big or small?', 'Is the room new or old?', 'Is the room hot or cold?'], '“Is the room clean or dirty?” cümlesi “Oda temiz mi kirli mi?” demektir.'],
]);
ingYapiListe('iBusuYapi', 'Yapı', [
  ['Hangisi “Bu benim oyuncağım.” demektir?', 'This is my toy.', ['That is my toy.', 'This is your toy.', 'That is your toy.'], '“This is my toy.” cümlesi “Bu benim oyuncağım.” demektir; yakındaki şey için “this” kullanılır.'],
  ['Hangisi “Şu senin topun.” demektir?', 'That is your ball.', ['This is your ball.', 'That is my ball.', 'This is my ball.'], '“That is your ball.” cümlesi “Şu senin topun.” demektir; uzaktaki şey için “that” kullanılır.'],
  ['Hangisi “Bu bir uçurtma mı?” demektir?', 'Is this a kite?', ['Is that a kite?', 'Is this a doll?', 'Is that a ball?'], '“Is this a kite?” cümlesi “Bu bir uçurtma mı?” demektir.'],
]);
ingYapiListe('iYerYapi', 'Yapı', [
  ['Hangisi “Kedi kutunun içinde.” demektir?', 'The cat is in the box.', ['The cat is on the box.', 'The cat is under the box.', 'The cat is behind the box.'], '“The cat is in the box.” cümlesi “Kedi kutunun içinde.” demektir.'],
  ['Hangisi “Kedi masanın altında.” demektir?', 'The cat is under the table.', ['The cat is on the table.', 'The cat is in the table.', 'The cat is next to the table.'], '“The cat is under the table.” cümlesi “Kedi masanın altında.” demektir.'],
  ['Hangisi “Kedi sandalyenin üstünde.” demektir?', 'The cat is on the chair.', ['The cat is under the chair.', 'The cat is behind the chair.', 'The cat is in the chair.'], '“The cat is on the chair.” cümlesi “Kedi sandalyenin üstünde.” demektir.'],
  ['Hangisi “Kedi nerede?” demektir?', 'Where is the cat?', ['Who is the cat?', 'What is the cat?', 'How old is the cat?'], '“Where is the cat?” cümlesi “Kedi nerede?” demektir.'],
]);

/* ---------- i3-13-1 Şekiller ---------- */
ingKonu({ id: 'i3-13-1', birim: 4, ad: 'Shapes: Şekiller', cikti: 'Kelime · Şekiller',
  tablo: ING_SEKIL,
  tanit: [['circle', '⚪'], ['square', '⬜'], ['triangle', '🔺'], ['star', '⭐']],
  giris: 'Şimdi şekillerin İngilizcesini öğrenelim.', seritYazi: 'Şekiller',
  ikili: ['Yuvarlak şekiller', 'Kenarlı şekiller'],
  ikiliAdim: [
    ['Bazı şekiller yuvarlaktır, bazılarının kenarları vardır.', null, null, 'Yuvarlak / kenarlı'],
    ['"circle" (sörkıl) daire demektir.', 0, 'circle'],
    ['"oval" (ovıl) oval demektir.', 0, 'oval'],
    ['"triangle" (trayengıl) üçgen demektir.', 1, 'triangle'],
    ['"square" (skver) kare demektir.', 1, 'square'],
    ['"rectangle" (rektengıl) dikdörtgen demektir.', 1, 'rectangle']
  ],
  ikiliSes: 'Şekilleri yuvarlak ve kenarlı olarak ayırabiliriz.', ikiliSerit: 'Yuvarlak · kenarlı',
  kalip: [
    ['"What shape is it?" → Bu hangi şekil?', 'What shape is it?'],
    ['"It is a circle." → Bu bir daire.', 'It is a circle.'],
    ['"It is a red square." → Bu kırmızı bir kare.', 'It is a red square.'],
    ['"I can see a star." → Bir yıldız görüyorum.', 'I can see a star.'],
    ['"A triangle has three sides." → Üçgenin üç kenarı vardır.', 'A triangle has three sides.']
  ],
  kalipSes: 'Bu kalıplarla şekilleri anlatabiliriz.', kalipSerit: 'Şekil kalıpları',
  turler: ['iSekilTr', 'iSekilIng', 'iSekilOk', 'iSekilYapi'] });

/* ---------- i3-13-2 Zıt anlamlılar ---------- */
ingKonu({ id: 'i3-13-2', birim: 2, ad: 'Opposites: Zıt anlamlılar', cikti: 'Kelime · Zıt anlamlılar',
  tablo: ING_ZIT,
  tanit: [['big', '🐘'], ['small', '🐭'], ['hot', '🔥'], ['cold', '❄️']],
  giris: 'Şimdi zıt anlamlı sözcükleri öğrenelim.', seritYazi: 'Zıt anlamlılar',
  ikili: ['Boyut sözleri', 'Durum sözleri'],
  ikiliAdim: [
    ['Bazı sözler boyu, bazıları durumu anlatır.', null, null, 'Boyut / durum'],
    ['"big" (big) büyük demektir.', 0, 'big'],
    ['"small" (smol) küçük demektir.', 0, 'small'],
    ['"tall" (tol) uzun boylu demektir.', 0, 'tall'],
    ['"short" (şort) kısa boylu demektir.', 0, 'short'],
    ['"hot" (hat) sıcak demektir.', 1, 'hot'],
    ['"cold" (kold) soğuk demektir.', 1, 'cold']
  ],
  ikiliSes: 'Boyut sözleri ile durum sözlerini ayırabiliriz.', ikiliSerit: 'Boyut · durum',
  kalip: [
    ['"The elephant is big." → Fil büyüktür.', 'The elephant is big.'],
    ['"The mouse is small." → Fare küçüktür.', 'The mouse is small.'],
    ['"Tea is hot. Ice is cold." → Çay sıcaktır. Buz soğuktur.', 'Tea is hot. Ice is cold.'],
    ['"I am happy, not sad." → Mutluyum, üzgün değilim.', 'I am happy, not sad.'],
    ['"Is the room clean or dirty?" → Oda temiz mi kirli mi?', 'Is the room clean or dirty?']
  ],
  kalipSes: 'Zıt anlamlıları cümle içinde kullanalım.', kalipSerit: 'Zıtlık kalıpları',
  turler: ['iZitTr', 'iZitIng', 'iZitOk', 'iZitYapi'] });

/* ---------- i3-13-3 This ve That ---------- */
ingKonu({ id: 'i3-13-3', birim: 4, ad: 'This and That: Bu ve şu', cikti: 'Yapı · Gösterme',
  tablo: ING_BUSU,
  tanit: [['this', '👇'], ['that', '👉'], ['toy', '🧸'], ['ball', '⚽']],
  giris: 'Şimdi yakındaki ve uzaktaki şeyleri nasıl göstereceğimizi öğrenelim.', seritYazi: 'Bu ve şu',
  ikili: ['Yakındaki', 'Uzaktaki'],
  ikiliAdim: [
    ['Yakındaki şeyi ve uzaktaki şeyi ayrı sözlerle gösteririz.', null, null, 'Yakın / uzak'],
    ['"this" (dis) bu demektir.', 0, 'this'],
    ['"here" (hiır) burada demektir.', 0, 'here'],
    ['"near" (niır) yakın demektir.', 0, 'near'],
    ['"that" (det) şu demektir.', 1, 'that'],
    ['"there" (der) orada demektir.', 1, 'there'],
    ['"far" (far) uzak demektir.', 1, 'far']
  ],
  ikiliSes: 'Yakındaki şey için bu, uzaktaki şey için şu deriz.', ikiliSerit: 'Yakın · uzak',
  kalip: [
    ['"This is my toy." → Bu benim oyuncağım.', 'This is my toy.'],
    ['"That is your ball." → Şu senin topun.', 'That is your ball.'],
    ['"Is this a kite?" → Bu bir uçurtma mı?', 'Is this a kite?'],
    ['"Yes, it is." → Evet, öyle.', 'Yes, it is.'],
    ['"No, it is not." → Hayır, değil.', 'No, it is not.']
  ],
  kalipSes: 'Bu kalıplarla yakındaki ve uzaktaki şeyleri sorabiliriz.', kalipSerit: 'Gösterme kalıpları',
  turler: ['iBusuTr', 'iBusuIng', 'iBusuOk', 'iBusuYapi'] });

/* ---------- i3-13-4 Yer bildiren sözler ---------- */
ingKonu({ id: 'i3-13-4', birim: 5, ad: 'In, On, Under: Yer bildiren sözler', cikti: 'Yapı · Yer',
  tablo: ING_YER,
  tanit: [['in', '📥'], ['on', '⬆️'], ['under', '⬇️'], ['behind', '🔙']],
  giris: 'Şimdi bir şeyin nerede olduğunu söylemeyi öğrenelim.', seritYazi: 'Nerede?',
  ikili: ['Üstte ve içte', 'Altta, yanda ve arkada'],
  ikiliAdim: [
    ['Bir şeyin yerini anlatan sözlere yer bildiren sözler diyelim.', null, null, 'Yer sözleri'],
    ['"in" (in) içinde demektir.', 0, 'in'],
    ['"on" (on) üstünde demektir.', 0, 'on'],
    ['"under" (andır) altında demektir.', 1, 'under'],
    ['"behind" (bihaynd) arkasında demektir.', 1, 'behind'],
    ['"next to" (nekst tu) yanında demektir.', 1, 'next to']
  ],
  ikiliSes: 'Yer sözlerini iki gruba ayırabiliriz.', ikiliSerit: 'Üstte · altta',
  kalip: [
    ['"Where is the cat?" → Kedi nerede?', 'Where is the cat?'],
    ['"The cat is in the box." → Kedi kutunun içinde.', 'The cat is in the box.'],
    ['"The cat is on the chair." → Kedi sandalyenin üstünde.', 'The cat is on the chair.'],
    ['"The cat is under the table." → Kedi masanın altında.', 'The cat is under the table.'],
    ['"The cat is behind the door." → Kedi kapının arkasında.', 'The cat is behind the door.']
  ],
  kalipSes: 'Bu kalıplarla bir şeyin yerini söyleyebiliriz.', kalipSerit: 'Yer kalıpları',
  turler: ['iYerTr', 'iYerIng', 'iYerOk', 'iYerYapi'] });

/* ---------- Ayrıntılı anlatım ---------- */
Object.assign(ANLATIM_EK, {
  'i3-13-1': [
    ["Etrafımızda birçok şekil var. Pencere dikdörtgen, tabak yuvarlak, yol işareti üçgen olabilir. Bu konuda şekillerin İngilizcesini ve bir şekli nasıl anlatacağımızı öğreneceğiz.", "Şekilleri İngilizce söylemeyi öğreneceğiz."],
    ["\"circle\" (sörkıl) daire demektir. \"oval\" (ovıl) ise oval, yani yumurta gibi uzamış yuvarlak demektir. İkisinin de köşesi yoktur.", "\"circle\" daire, \"oval\" ovaldir.", "\"circle\" kelimesinin Türkçesi nedir?", "Daire", ["Kare", "Üçgen", "Yıldız"]],
    ["\"triangle\" (trayengıl) üçgen demektir; üç kenarı vardır. \"square\" (skver) kare demektir; dört kenarı da eşittir. \"rectangle\" (rektengıl) dikdörtgen demektir; karşılıklı kenarları eşittir.", "\"triangle\" üçgen, \"square\" kare, \"rectangle\" dikdörtgendir.", "\"square\" kelimesinin Türkçesi nedir?", "Kare", ["Daire", "Üçgen", "Kalp"]],
    ["\"star\" (star) yıldız demektir. \"heart\" (hart) kalp demektir. \"diamond\" (dayımınd) baklava dilimi demektir. Bu üçü, günlük hayatta çok gördüğümüz şekillerdir.", "\"star\" yıldız, \"heart\" kalp, \"diamond\" baklava dilimidir."],
    ["Bir şeyin hangi şekil olduğunu sormak için \"What shape is it?\" deriz. Anlamı: Bu hangi şekil? Cevap olarak \"It is a circle.\" diyebiliriz. Anlamı: Bu bir daire.", "\"What shape is it?\" şekli sorar.", "\"What shape is it?\" cümlesi ne demektir?", "Bu hangi şekil?", ["Bu ne renk?", "Bu nerede?", "Bu kim?"]],
    ["Şekle renk de ekleyebiliriz: \"It is a red square.\" Anlamı: Bu kırmızı bir kare. Gördüğümüz bir şekli söylemek için \"I can see a star.\" deriz. Anlamı: Bir yıldız görüyorum.", "\"It is a red square.\" kırmızı bir kare demektir."],
    ["Şekillerin kenarlarını da anlatabiliriz: \"A triangle has three sides.\" Anlamı: Üçgenin üç kenarı vardır. Kenarlı şekiller üçgen, kare ve dikdörtgendir. Yuvarlak şekiller daire ve ovaldir.", "Üçgenin üç kenarı vardır.", "\"A triangle has three sides.\" cümlesi ne demektir?", "Üçgenin üç kenarı vardır.", ["Karenin dört kenarı vardır.", "Dairenin kenarı yoktur.", "Yıldızın üç kenarı vardır."]],
    ["Özetleyelim: \"circle\" daire, \"square\" kare, \"triangle\" üçgen, \"rectangle\" dikdörtgen, \"star\" yıldız, \"heart\" kalp demektir. Şekli sormak için \"What shape is it?\", söylemek için \"It is a circle.\" deriz.", "Şekilleri tanıyıp İngilizce söyleyebiliriz."]
  ],
  'i3-13-2': [
    ["Her sözün bir zıt anlamlısı vardır. Büyüğün zıttı küçük, sıcağın zıttı soğuktur. Bu konuda İngilizcede sık kullanılan zıt anlamlı sözcük çiftlerini öğreneceğiz.", "Zıt anlamlı sözleri çiftler hâlinde öğreneceğiz."],
    ["\"big\" (big) büyük demektir. Zıt anlamlısı \"small\" (smol) yani küçük demektir. Filin büyük, farenin küçük olduğunu söylerken kullanırız.", "\"big\" büyük, \"small\" küçüktür.", "\"big\" kelimesinin zıt anlamlısı hangisidir?", "small", ["tall", "fast", "new"]],
    ["\"tall\" (tol) uzun boylu demektir. Zıt anlamlısı \"short\" (şort) yani kısa boylu demektir. Bir ağaç ya da bir kişi için boyunu anlatırken kullanırız.", "\"tall\" uzun boylu, \"short\" kısa boyludur."],
    ["\"hot\" (hat) sıcak demektir. Zıt anlamlısı \"cold\" (kold) yani soğuktur. Çayın sıcak, buzun soğuk olduğunu söylerken kullanırız: \"Tea is hot. Ice is cold.\"", "\"hot\" sıcak, \"cold\" soğuktur.", "\"cold\" kelimesinin Türkçesi nedir?", "Soğuk", ["Sıcak", "Büyük", "Hızlı"]],
    ["\"fast\" (fest) hızlı demektir. Zıt anlamlısı \"slow\" (slo) yani yavaş demektir. \"old\" (old) eski, \"new\" (nyu) yeni demektir. Eski ve yeni bir kitap ya da oyuncak için kullanırız.", "\"fast\" hızlı, \"slow\" yavaş; \"old\" eski, \"new\" yenidir.", "\"slow\" kelimesinin Türkçesi nedir?", "Yavaş", ["Hızlı", "Yeni", "Temiz"]],
    ["\"happy\" (hepi) mutlu, \"sad\" (sed) üzgün demektir. \"clean\" (klin) temiz, \"dirty\" (dörti) kirli demektir. Duygularımızı ve eşyaların durumunu bu sözlerle anlatırız.", "\"happy\" mutlu, \"sad\" üzgün; \"clean\" temiz, \"dirty\" kirlidir."],
    ["Zıt anlamlı sözleri cümlede kullanalım: \"The elephant is big.\" Anlamı: Fil büyüktür. \"The mouse is small.\" Anlamı: Fare küçüktür. \"I am happy, not sad.\" Anlamı: Mutluyum, üzgün değilim. \"Is the room clean or dirty?\" Anlamı: Oda temiz mi kirli mi?", "İki zıt sözü bir cümlede karşılaştırabiliriz."],
    ["Özetleyelim: \"big\" büyük, \"small\" küçük; \"tall\" uzun boylu, \"short\" kısa boylu; \"hot\" sıcak, \"cold\" soğuk; \"fast\" hızlı, \"slow\" yavaş; \"old\" eski, \"new\" yeni; \"happy\" mutlu, \"sad\" üzgün; \"clean\" temiz, \"dirty\" kirlidir.", "Zıt anlamlıları çift çift öğreniriz."]
  ],
  'i3-13-3': [
    ["Elimizdeki oyuncağı ve masadaki oyuncağı aynı sözle göstermeyiz. Yakındaki şey için bir söz, uzaktaki şey için başka bir söz kullanırız. Bu konuda bu iki sözü öğreneceğiz.", "Yakındaki ve uzaktaki şeyi ayrı sözle gösteririz."],
    ["\"this\" (dis) bu demektir. Yakındaki bir şeyi gösterirken kullanırız. \"here\" (hiır) burada, \"near\" (niır) yakın demektir. Üçü de yakınlıkla ilgilidir.", "\"this\" yakındaki şeyi gösterir.", "Yakındaki bir şeyi göstermek için hangisi kullanılır?", "this", ["that", "far", "there"]],
    ["\"that\" (det) şu demektir. Uzaktaki bir şeyi gösterirken kullanırız. \"there\" (der) orada, \"far\" (far) uzak demektir. Üçü de uzaklıkla ilgilidir.", "\"that\" uzaktaki şeyi gösterir.", "Uzaktaki bir şeyi göstermek için hangisi kullanılır?", "that", ["this", "here", "near"]],
    ["Cümle kuralım. \"This is my toy.\" Anlamı: Bu benim oyuncağım. Oyuncak yakında olduğu için \"this\" kullandık. \"That is your ball.\" Anlamı: Şu senin topun. Top uzakta olduğu için \"that\" kullandık.", "Yakın için \"this\", uzak için \"that\" kullanırız."],
    ["\"toy\" (toy) oyuncak, \"ball\" (bol) top, \"kite\" (kayt) uçurtma, \"doll\" (dol) oyuncak bebek demektir. Bu sözlerle \"this\" ve \"that\" cümleleri kurabiliriz.", "\"toy\", \"ball\", \"kite\" ve \"doll\" oyuncak adlarıdır.", "\"kite\" kelimesinin Türkçesi nedir?", "Uçurtma", ["Top", "Oyuncak bebek", "Oyuncak"]],
    ["Soru sormak için \"Is this a kite?\" deriz. Anlamı: Bu bir uçurtma mı? Cevap olarak \"Yes, it is.\" yani Evet, öyle. ya da \"No, it is not.\" yani Hayır, değil. deriz. Uzaktaki şey için de \"Is that a kite?\" diye sorabiliriz.", "Soru ve cevaplarda aynı kalıpları kullanırız.", "\"No, it is not.\" cümlesi ne demektir?", "Hayır, değil.", ["Evet, öyle.", "Bu benim oyuncağım.", "Şu senin topun."]],
    ["Konuşurken elimizle de gösterebiliriz. Yakındaki şeye elimizi uzatır, uzaktaki şeye parmağımızla işaret ederiz. Böylece karşımızdaki kişi hangi şeyi kastettiğimizi daha kolay anlar.", "Gösterirken el hareketlerinden yararlanırız."],
    ["Özetleyelim: \"this\" bu, \"that\" şu demektir. \"This\" yakındaki, \"that\" uzaktaki şey için kullanılır. \"Here\" burada, \"there\" orada demektir. \"Is this a kite?\" diye sorar, \"Yes, it is.\" ya da \"No, it is not.\" diye cevap veririz.", "Yakın için this, uzak için that."]
  ],
  'i3-13-4': [
    ["Kedimiz kutunun içinde mi, üstünde mi, yoksa altında mı? Bir şeyin yerini söylemek için yer bildiren sözleri kullanırız. Bu konuda İngilizcedeki yer sözlerini ve \"Where is the cat?\" sorusunu öğreneceğiz.", "Bir şeyin yerini söylemeyi öğreneceğiz."],
    ["\"in\" (in) içinde demektir. \"The cat is in the box.\" Anlamı: Kedi kutunun içinde. \"box\" (boks) kutu demektir. Bir şey başka bir şeyin içindeyse \"in\" deriz.", "\"in\" içinde demektir.", "\"in\" kelimesinin Türkçesi nedir?", "İçinde", ["Üstünde", "Altında", "Arkasında"]],
    ["\"on\" (on) üstünde demektir. \"The cat is on the chair.\" Anlamı: Kedi sandalyenin üstünde. \"chair\" (çer) sandalye demektir. Bir şey başka bir şeyin üstündeyse \"on\" deriz.", "\"on\" üstünde demektir.", "\"on\" kelimesinin Türkçesi nedir?", "Üstünde", ["İçinde", "Altında", "Yanında"]],
    ["\"under\" (andır) altında demektir. \"The cat is under the table.\" Anlamı: Kedi masanın altında. \"table\" (teybıl) masa demektir. Bir şey başka bir şeyin altındaysa \"under\" deriz.", "\"under\" altında demektir.", "\"under\" kelimesinin Türkçesi nedir?", "Altında", ["Üstünde", "İçinde", "Önünde"]],
    ["\"next to\" (nekst tu) yanında demektir. \"behind\" (bihaynd) arkasında, \"in front of\" (in frant ov) önünde demektir. \"between\" (bitvin) ise arasında demektir. Hepsi bir şeyin konumunu anlatır.", "\"next to\" yanında, \"behind\" arkasında, \"in front of\" önünde demektir."],
    ["\"The cat is behind the door.\" Anlamı: Kedi kapının arkasında. Burada \"door\" kapı demektir. Bu cümleyle kedinin kapının arkasında olduğunu söyleriz. Burada \"behind\" sözü arkasında anlamını verir.", "\"behind the door\" kapının arkasında demektir."],
    ["Bir şeyin yerini sormak için \"Where is the cat?\" deriz. Anlamı: Kedi nerede? Cevap olarak yer bildiren sözü kullanırız: \"The cat is under the table.\" Aynı kalıpla başka nesnelerin yerini de sorabiliriz.", "\"Where is the cat?\" yeri sorar.", "\"Where is the cat?\" cümlesi ne demektir?", "Kedi nerede?", ["Kedi kim?", "Kedi ne?", "Kedi kaç yaşında?"]],
    ["Özetleyelim: \"in\" içinde, \"on\" üstünde, \"under\" altında, \"next to\" yanında, \"behind\" arkasında, \"in front of\" önünde, \"between\" arasında demektir. Yeri sormak için \"Where is the cat?\", söylemek için \"The cat is under the table.\" deriz.", "Yer sözleri bir şeyin konumunu söyler."]
  ]
});
ingEkKayit(['i3-13-1', 'i3-13-2', 'i3-13-3', 'i3-13-4']);
