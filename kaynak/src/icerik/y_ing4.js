/* ===== 4. sınıf İngilizce · eklenen konular (yapı ve söz varlığı) =====
   MEB'in 3/4. sınıf İngilizce program sayfalarında yalnızca tema başlıkları görünür; bu konular, ders kitaplarında yaygın olan temel yapılardan seçilmiştir
   ve resmî kazanım kodu taşımaz (cikti etiketi yalnızca konu türünü söyler).
   Konuşma güvenliği: İngilizce metin yalnızca tırnak içinde ya da "kelime" (okunuş) biçiminde yazılır ve kayıtlıdır; okunuş yazıları sese verilmez. */

/* ikili sahnedeki adımlarda tırnak içindeki İngilizce cümleler de kayıt altına alınır */
function ingAdimKayit(adimlar) {
  adimlar.forEach(function (a) { String(a[0]).replace(/"([^"]{3,120})"/g, function (m, c) { if (/^[A-Z][A-Za-z\u2019', -]*[.?!]$/.test(c)) ingCumleKayit(c); return m; }); });
}

const ING4_YETENEK = [
  ['swim', 'yüzmek', 'svim'], ['run', 'koşmak', 'ran'], ['jump', 'zıplamak', 'cemp'], ['fly', 'uçmak', 'flay'],
  ['sing', 'şarkı söylemek', 'sing'], ['dance', 'dans etmek', 'dens'], ['draw', 'çizmek', 'dro'], ['read', 'okumak', 'rid'],
  ['write', 'yazmak', 'rayt'], ['play', 'oynamak', 'pley'], ['ride a bike', 'bisiklete binmek', 'rayd ı bayk'], ['climb', 'tırmanmak', 'klaym']
];
const ING4_SAHIP = [
  ['hair', 'saç', 'her'], ['eyes', 'gözler', 'ayz'], ['brown', 'kahverengi', 'braun'], ['black', 'siyah', 'blek'],
  ['blue', 'mavi', 'blu'], ['green', 'yeşil', 'grin'], ['curly', 'kıvırcık', 'körli'], ['straight', 'düz', 'streyt'],
  ['glasses', 'gözlük', 'glasiz'], ['pet', 'evcil hayvan', 'pet'], ['brother', 'erkek kardeş', 'bradır'], ['sister', 'kız kardeş', 'sistır']
];
const ING4_VARLIK = [
  ['lamp', 'lamba', 'lemp'], ['window', 'pencere', 'vindo'], ['door', 'kapı', 'dor'], ['bed', 'yatak', 'bed'],
  ['sofa', 'koltuk', 'soufa'], ['table', 'masa', 'teybıl'], ['mirror', 'ayna', 'mirır'], ['carpet', 'halı', 'karpit'],
  ['picture', 'resim', 'pikçır'], ['clock', 'saat', 'klok'], ['shelf', 'raf', 'şelf'], ['curtain', 'perde', 'körtın']
];
const ING4_COGUL = [
  ['books', 'kitaplar', 'buks'], ['pencils', 'kalemler', 'pensılz'], ['cats', 'kediler', 'kets'], ['dogs', 'köpekler', 'dogz'],
  ['boxes', 'kutular', 'boksız'], ['buses', 'otobüsler', 'basız'], ['children', 'çocuklar', 'çildrın'], ['men', 'erkekler', 'men'],
  ['women', 'kadınlar', 'vimin'], ['feet', 'ayaklar', 'fit'], ['teeth', 'dişler', 'tith'], ['mice', 'fareler', 'mays']
];
const ING4_SORU = [
  ['what', 'ne', 'vat'], ['where', 'nerede', 'ver'], ['who', 'kim', 'hu'], ['when', 'ne zaman', 'ven'],
  ['why', 'neden', 'vay'], ['how', 'nasıl', 'hav'], ['which', 'hangisi', 'viç'], ['how old', 'kaç yaşında', 'hav old'], ['how many', 'kaç tane', 'hav meni']
];
/* yalnızca anlatımda kullanılan ek sözler (kayıt amaçlı) */
ingKayit([['can’t', 'yapamamak', 'kent'], ['mouse', 'fare', 'maus'], ['have', 'sahip olmak', 'hev'], ['has', 'sahip olmak (o)', 'hez'], ['there is', 'var (tek şey)', 'der iz'], ['there are', 'var (çok şey)', 'der ar']]);

ingTurkcesi('i4YetTr', 'Kelime', ING4_YETENEK); ingIngilizcesi('i4YetIng', 'Kelime', ING4_YETENEK); ingOkunus('i4YetOk', 'Kelime', ING4_YETENEK);
ingTurkcesi('i4SahipTr', 'Kelime', ING4_SAHIP); ingIngilizcesi('i4SahipIng', 'Kelime', ING4_SAHIP); ingOkunus('i4SahipOk', 'Kelime', ING4_SAHIP);
ingTurkcesi('i4VarlikTr', 'Kelime', ING4_VARLIK); ingIngilizcesi('i4VarlikIng', 'Kelime', ING4_VARLIK); ingOkunus('i4VarlikOk', 'Kelime', ING4_VARLIK);
ingTurkcesi('i4CogulTr', 'Kelime', ING4_COGUL); ingIngilizcesi('i4CogulIng', 'Kelime', ING4_COGUL); ingOkunus('i4CogulOk', 'Kelime', ING4_COGUL);
ingTurkcesi('i4SoruTr', 'Kelime', ING4_SORU); ingIngilizcesi('i4SoruIng', 'Kelime', ING4_SORU); ingOkunus('i4SoruOk', 'Kelime', ING4_SORU);

ingYapiListe('i4YetYapi', 'Yapı', [
  ['Hangisi “Yüzebilirim.” demektir?', 'I can swim.', ['I can run.', 'I can fly.', 'I can sing.'], '“I can swim.” cümlesi “Yüzebilirim.” demektir.'],
  ['Hangisi “Uçamam.” demektir?', 'I can’t fly.', ['I can fly.', 'I can’t swim.', 'I can’t run.'], '“I can’t fly.” cümlesi “Uçamam.” demektir; “can’t” yapamam anlamına gelir.'],
  ['Hangisi “Dans edebilir misin?” demektir?', 'Can you dance?', ['Can you sing?', 'Can you run?', 'Can you swim?'], '“Can you dance?” cümlesi “Dans edebilir misin?” demektir.'],
  ['Hangisi “Hayır, yapamam.” demektir?', 'No, I can’t.', ['Yes, I can.', 'No, I am not.', 'Yes, I am.'], '“No, I can’t.” cümlesi “Hayır, yapamam.” demektir.'],
  ['Hangisi “Kuşlar uçabilir.” demektir?', 'Birds can fly.', ['Fish can fly.', 'Cats can fly.', 'Dogs can fly.'], '“Birds can fly.” cümlesi “Kuşlar uçabilir.” demektir.'],
]);
ingYapiListe('i4SahipYapi', 'Yapı', [
  ['Hangisi “Evcil hayvanım var.” demektir?', 'I have a pet.', ['I have a bike.', 'I have a brother.', 'I have glasses.'], '“I have a pet.” cümlesi “Evcil hayvanım var.” demektir; ben için “have” kullanılır.'],
  ['Hangisi “Onun uzun saçı var.” demektir?', 'She has long hair.', ['She has curly hair.', 'She has black hair.', 'She has a pet.'], '“She has long hair.” cümlesi “Onun uzun saçı var.” demektir; kız ya da erkek çocuk için “has” kullanılır.'],
  ['Hangisi “Onun kahverengi gözleri var.” demektir?', 'He has brown eyes.', ['He has blue eyes.', 'He has green eyes.', 'He has black eyes.'], '“He has brown eyes.” cümlesi “Onun kahverengi gözleri var.” demektir.'],
  ['Hangisi “Evcil hayvanın var mı?” demektir?', 'Do you have a pet?', ['Do you have a bike?', 'Do you have a brother?', 'Do you have glasses?'], '“Do you have a pet?” cümlesi “Evcil hayvanın var mı?” demektir.'],
  ['Hangisi “Evet, var.” demektir?', 'Yes, I do.', ['No, I don’t.', 'Yes, I can.', 'No, I can’t.'], '“Yes, I do.” cümlesi “Evet, var.” demektir; “Do you have a pet?” sorusuna böyle cevap verilir.'],
]);
ingYapiListe('i4VarlikYapi', 'Yapı', [
  ['Hangisi “Odada bir lamba var.” demektir?', 'There is a lamp in the room.', ['There are two lamps in the room.', 'There is a clock in the room.', 'There is a bed in the room.'], '“There is a lamp in the room.” cümlesi “Odada bir lamba var.” demektir; tek şey için “there is” kullanılır.'],
  ['Hangisi “İki pencere var.” demektir?', 'There are two windows.', ['There is a window.', 'There are two doors.', 'There are three windows.'], '“There are two windows.” cümlesi “İki pencere var.” demektir; birden çok şey için “there are” kullanılır.'],
  ['Hangisi “Koltuk var mı?” demektir?', 'Is there a sofa?', ['Is there a table?', 'Is there a mirror?', 'Is there a carpet?'], '“Is there a sofa?” cümlesi “Koltuk var mı?” demektir.'],
  ['Hangisi “Hayır, yok.” demektir?', 'No, there isn’t.', ['Yes, there is.', 'No, I can’t.', 'Yes, there are.'], '“No, there isn’t.” cümlesi “Hayır, yok.” demektir.'],
  ['Hangisi “Üç yatak var.” demektir?', 'There are three beds.', ['There is a bed.', 'There are two beds.', 'There are three tables.'], '“There are three beds.” cümlesi “Üç yatak var.” demektir.'],
]);
ingYapiListe('i4CogulYapi', 'Yapı', [
  ['Hangisi “İki kitabım var.” demektir?', 'I have two books.', ['I have two pens.', 'I have one book.', 'I have three books.'], '“I have two books.” cümlesi “İki kitabım var.” demektir; “two” ten sonra “books” çoğul olur.'],
  ['Hangisi “Üç kedi var.” demektir?', 'There are three cats.', ['There are two cats.', 'There is a cat.', 'There are four cats.'], '“There are three cats.” cümlesi “Üç kedi var.” demektir.'],
  ['Hangisi “Kaç kutu var?” demektir?', 'How many boxes are there?', ['How many books are there?', 'How many cats are there?', 'How old are you?'], '“How many boxes are there?” cümlesi “Kaç kutu var?” demektir.'],
  ['Hangisi “İki çocuk bahçede.” demektir?', 'Two children are in the garden.', ['Two children are in the house.', 'Two dogs are in the garden.', 'One child is in the garden.'], '“Two children are in the garden.” cümlesi “İki çocuk bahçede.” demektir.'],
]);
ingYapiListe('i4SoruYapi', 'Yapı', [
  ['Hangisi “Adın ne?” demektir?', 'What is your name?', ['Where is your name?', 'Who is your name?', 'How old is your name?'], '“What is your name?” cümlesi “Adın ne?” demektir.'],
  ['Hangisi “Nerelisin?” demektir?', 'Where are you from?', ['What are you from?', 'Who are you from?', 'How old are you?'], '“Where are you from?” cümlesi “Nerelisin?” demektir.'],
  ['Hangisi “O kim?” demektir?', 'Who is he?', ['What is he?', 'Where is he?', 'When is he?'], '“Who is he?” cümlesi “O kim?” demektir.'],
  ['Hangisi “Doğum günün ne zaman?” demektir?', 'When is your birthday?', ['Where is your birthday?', 'Who is your birthday?', 'What is your birthday?'], '“When is your birthday?” cümlesi “Doğum günün ne zaman?” demektir.'],
  ['Hangisi “Kaç yaşındasın?” demektir?', 'How old are you?', ['How are you?', 'Who are you?', 'Where are you?'], '“How old are you?” cümlesi “Kaç yaşındasın?” demektir.'],
]);

/* ---------- i4-13-1 Can ve Can’t ---------- */
const i4Y_adim = [
  ['Yapabildiklerimizi ve yapamadıklarımızı iki farklı kalıpla söyleriz.', null, null, 'can / can’t'],
  ['"I can swim." Yüzebilirim demektir.', 0, 'I can swim.'],
  ['"She can dance." O dans edebilir demektir.', 0, 'She can dance.'],
  ['"Birds can fly." Kuşlar uçabilir demektir.', 0, 'Birds can fly.'],
  ['"I can’t fly." Uçamam demektir.', 1, 'I can’t fly.'],
  ['"He can’t swim." O yüzemez demektir.', 1, 'He can’t swim.']
];
ingAdimKayit(i4Y_adim);
ingKonu({ id: 'i4-13-1', sinif: 4, birim: 3, ad: 'Can and Can’t: Yapabilirim, yapamam', cikti: 'Yapı · Yapabilme',
  tablo: ING4_YETENEK,
  tanit: [['swim', '🏊'], ['run', '🏃'], ['fly', '🕊️'], ['sing', '🎤']],
  giris: 'Şimdi neler yapabildiğimizi anlatmayı öğrenelim.', seritYazi: 'Neler yapabiliriz?',
  ikili: ['Yapabilirim', 'Yapamam'],
  ikiliAdim: i4Y_adim,
  ikiliSes: 'Yapabildiklerimiz ile yapamadıklarımızı ayrı söyleriz.', ikiliSerit: 'Yapabilir · yapamaz',
  kalip: [
    ['"I can swim." → Yüzebilirim.', 'I can swim.'],
    ['"I can’t fly." → Uçamam.', 'I can’t fly.'],
    ['"Can you dance?" → Dans edebilir misin?', 'Can you dance?'],
    ['"Yes, I can." → Evet, yapabilirim.', 'Yes, I can.'],
    ['"No, I can’t." → Hayır, yapamam.', 'No, I can’t.']
  ],
  kalipSes: 'Bu kalıplarla yapabildiklerimizi sorup anlatabiliriz.', kalipSerit: 'Yapabilme kalıpları',
  turler: ['i4YetTr', 'i4YetIng', 'i4YetOk', 'i4YetYapi'] });

/* ---------- i4-13-2 Have ve Has ---------- */
const i4S_adim = [
  ['Ben, sen, biz ve onlar için bir söz, o için başka bir söz kullanırız.', null, null, 'have / has'],
  ['"I have a pet." Evcil hayvanım var demektir.', 0, 'I have a pet.'],
  ['"You have a bike." Senin bisikletin var demektir.', 0, 'You have a bike.'],
  ['"We have a brother." Bizim bir erkek kardeşimiz var demektir.', 0, 'We have a brother.'],
  ['"She has long hair." Onun uzun saçı var demektir.', 1, 'She has long hair.'],
  ['"He has brown eyes." Onun kahverengi gözleri var demektir.', 1, 'He has brown eyes.']
];
ingAdimKayit(i4S_adim);
ingKonu({ id: 'i4-13-2', sinif: 4, birim: 2, ad: 'Have and Has: Sahip olmak', cikti: 'Yapı · Sahip olma',
  tablo: ING4_SAHIP,
  tanit: [['hair', '💇'], ['eyes', '👀'], ['glasses', '👓'], ['pet', '🐶']],
  giris: 'Şimdi sahip olduğumuz şeyleri ve görünüşümüzü anlatmayı öğrenelim.', seritYazi: 'Sahip olmak',
  ikili: ['Ben, sen, biz', 'O (kız, erkek)'],
  ikiliAdim: i4S_adim,
  ikiliSes: 'Kişiye göre farklı söz kullanırız.', ikiliSerit: 'Kişi · söz',
  kalip: [
    ['"I have a pet." → Evcil hayvanım var.', 'I have a pet.'],
    ['"She has long hair." → Onun uzun saçı var.', 'She has long hair.'],
    ['"He has brown eyes." → Onun kahverengi gözleri var.', 'He has brown eyes.'],
    ['"Do you have a pet?" → Evcil hayvanın var mı?', 'Do you have a pet?'],
    ['"Yes, I do." → Evet, var.', 'Yes, I do.']
  ],
  kalipSes: 'Bu kalıplarla sahip olduklarımızı anlatabiliriz.', kalipSerit: 'Sahip olma kalıpları',
  turler: ['i4SahipTr', 'i4SahipIng', 'i4SahipOk', 'i4SahipYapi'] });

/* ---------- i4-13-3 There is ve There are ---------- */
const i4V_adim = [
  ['Bir şeyden tek varsa bir söz, birden çok varsa başka bir söz kullanırız.', null, null, 'tek / çok'],
  ['"There is a lamp." Bir lamba var demektir.', 0, 'There is a lamp.'],
  ['"There are two lamps." İki lamba var demektir.', 1, 'There are two lamps.'],
  ['"There is a door." Bir kapı var demektir.', 0, 'There is a door.'],
  ['"There are three chairs." Üç sandalye var demektir.', 1, 'There are three chairs.'],
  ['"There is a clock." Bir saat var demektir.', 0, 'There is a clock.'],
  ['"There are four windows." Dört pencere var demektir.', 1, 'There are four windows.']
];
ingAdimKayit(i4V_adim);
ingKonu({ id: 'i4-13-3', sinif: 4, birim: 10, ad: 'There is and There are: Var', cikti: 'Yapı · Var / yok',
  tablo: ING4_VARLIK,
  tanit: [['lamp', '💡'], ['window', '🪟'], ['mirror', '🪞'], ['clock', '🕒']],
  giris: 'Şimdi bir yerde neler olduğunu anlatmayı öğrenelim.', seritYazi: 'Neler var?',
  ikili: ['Tek şey var', 'Çok şey var'],
  ikiliAdim: i4V_adim,
  ikiliSes: 'Tek şey için bir kalıp, çok şey için başka bir kalıp kullanırız.', ikiliSerit: 'Tek · çok',
  kalip: [
    ['"There is a lamp in the room." → Odada bir lamba var.', 'There is a lamp in the room.'],
    ['"There are two windows." → İki pencere var.', 'There are two windows.'],
    ['"Is there a sofa?" → Koltuk var mı?', 'Is there a sofa?'],
    ['"Yes, there is." → Evet, var.', 'Yes, there is.'],
    ['"No, there isn’t." → Hayır, yok.', 'No, there isn’t.']
  ],
  kalipSes: 'Bu kalıplarla bir yerde neler olduğunu anlatabiliriz.', kalipSerit: 'Var kalıpları',
  turler: ['i4VarlikTr', 'i4VarlikIng', 'i4VarlikOk', 'i4VarlikYapi'] });

/* ---------- i4-13-4 Çoğul isimler ---------- */
const i4C_adim = [
  ['Çoğu sözcüğü sonuna bir ses ekleyerek çoğul yaparız; bazı sözcüklerin çoğulu özeldir.', null, null, 'Düzenli / özel'],
  ['"books" (buks) kitaplar demektir.', 0, 'books'],
  ['"cats" (kets) kediler demektir.', 0, 'cats'],
  ['"boxes" (boksız) kutular demektir.', 0, 'boxes'],
  ['"children" (çildrın) çocuklar demektir.', 1, 'children'],
  ['"feet" (fit) ayaklar demektir.', 1, 'feet'],
  ['"mice" (mays) fareler demektir.', 1, 'mice']
];
ingKonu({ id: 'i4-13-4', sinif: 4, birim: 0, ad: 'Plural Nouns: Çoğul isimler', cikti: 'Yapı · Çoğul',
  tablo: ING4_COGUL,
  tanit: [['books', '📚'], ['cats', '🐱'], ['children', '🧒'], ['mice', '🐭']],
  giris: 'Şimdi birden çok şeyi İngilizce söylemeyi öğrenelim.', seritYazi: 'Çoğul isimler',
  ikili: ['Düzenli çoğullar', 'Özel çoğullar'],
  ikiliAdim: i4C_adim,
  ikiliSes: 'Düzenli çoğulları ve özel çoğulları ayırabiliriz.', ikiliSerit: 'Düzenli · özel',
  kalip: [
    ['"I have two books." → İki kitabım var.', 'I have two books.'],
    ['"There are three cats." → Üç kedi var.', 'There are three cats.'],
    ['"How many boxes are there?" → Kaç kutu var?', 'How many boxes are there?'],
    ['"Two children are in the garden." → İki çocuk bahçede.', 'Two children are in the garden.'],
    ['"Look at the mice!" → Farelere bak!', 'Look at the mice!']
  ],
  kalipSes: 'Bu kalıplarla birden çok şeyi anlatabiliriz.', kalipSerit: 'Çoğul kalıpları',
  turler: ['i4CogulTr', 'i4CogulIng', 'i4CogulOk', 'i4CogulYapi'] });

/* ---------- i4-13-5 Soru sözcükleri ---------- */
const i4Q_adim = [
  ['Bazı soru sözcükleri kişiyi ve şeyi, bazıları yeri ve zamanı sorar.', null, null, 'Kim, ne / nerede, ne zaman'],
  ['"what" (vat) ne demektir.', 0, 'what'],
  ['"who" (hu) kim demektir.', 0, 'who'],
  ['"which" (viç) hangisi demektir.', 0, 'which'],
  ['"where" (ver) nerede demektir.', 1, 'where'],
  ['"when" (ven) ne zaman demektir.', 1, 'when']
];
ingKonu({ id: 'i4-13-5', sinif: 4, birim: 1, ad: 'Question Words: Soru sözcükleri', cikti: 'Yapı · Soru',
  tablo: ING4_SORU,
  tanit: [['what', '❓'], ['where', '📍'], ['who', '🧑'], ['when', '🕒']],
  giris: 'Şimdi İngilizcede soru sormayı öğrenelim.', seritYazi: 'Soru sözcükleri',
  ikili: ['Kim, ne, hangisi', 'Nerede, ne zaman'],
  ikiliAdim: i4Q_adim,
  ikiliSes: 'Soru sözcüklerini sordukları şeye göre ayırabiliriz.', ikiliSerit: 'Ne sorar?',
  kalip: [
    ['"What is your name?" → Adın ne?', 'What is your name?'],
    ['"Where are you from?" → Nerelisin?', 'Where are you from?'],
    ['"Who is he?" → O kim?', 'Who is he?'],
    ['"When is your birthday?" → Doğum günün ne zaman?', 'When is your birthday?'],
    ['"How old are you?" → Kaç yaşındasın?', 'How old are you?']
  ],
  kalipSes: 'Bu kalıplarla birine soru sorabiliriz.', kalipSerit: 'Soru kalıpları',
  turler: ['i4SoruTr', 'i4SoruIng', 'i4SoruOk', 'i4SoruYapi'] });

/* ---------- Ayrıntılı anlatım ---------- */
Object.assign(ANLATIM_EK, {
  'i4-13-1': [
    ["Bazı şeyleri yapabiliriz, bazılarını yapamayız. Balık yüzebilir, kuş uçabilir, ama kedi uçamaz. Bu konuda neler yapabildiğimizi İngilizce söylemeyi öğreneceğiz.", "Yapabildiklerimizi ve yapamadıklarımızı söyleyeceğiz."],
    ["\"swim\" (svim) yüzmek, \"run\" (ran) koşmak, \"jump\" (cemp) zıplamak, \"fly\" (flay) uçmak demektir. Bunlar vücudumuzla yaptığımız hareketlerdir.", "\"swim\" yüzmek, \"run\" koşmak, \"jump\" zıplamak, \"fly\" uçmaktır.", "\"jump\" kelimesinin Türkçesi nedir?", "Zıplamak", ["Yüzmek", "Koşmak", "Uçmak"]],
    ["\"sing\" (sing) şarkı söylemek, \"dance\" (dens) dans etmek, \"draw\" (dro) çizmek, \"read\" (rid) okumak, \"write\" (rayt) yazmak, \"play\" (pley) oynamak demektir.", "\"sing\" şarkı söylemek, \"dance\" dans etmek, \"draw\" çizmek, \"read\" okumaktır."],
    ["\"ride a bike\" (rayd ı bayk) bisiklete binmek, \"climb\" (klaym) tırmanmak demektir. Bu sözlerin hepsi yapabileceğimiz ya da yapamayacağımız eylemlerdir.", "\"ride a bike\" bisiklete binmek, \"climb\" tırmanmaktır.", "\"climb\" kelimesinin Türkçesi nedir?", "Tırmanmak", ["Bisiklete binmek", "Zıplamak", "Çizmek"]],
    ["Yapabildiğimiz bir şeyi söylemek için eylemden önce \"can\" deriz. \"I can swim.\" Anlamı: Yüzebilirim. \"She can dance.\" Anlamı: O dans edebilir. Eylem, \"can\" sözünden sonra değişmez.", "\"can\" yapabilmek demektir.", "\"I can swim.\" cümlesi ne demektir?", "Yüzebilirim.", ["Yüzemem.", "Koşabilirim.", "Uçabilirim."]],
    ["Yapamadığımız bir şeyi söylemek için \"can’t\" deriz. \"I can’t fly.\" Anlamı: Uçamam. \"He can’t swim.\" Anlamı: O yüzemez. \"can’t\" sözü yapamamak anlamına gelir.", "\"can’t\" yapamamak demektir.", "\"I can’t fly.\" cümlesi ne demektir?", "Uçamam.", ["Uçabilirim.", "Yüzemem.", "Koşamam."]],
    ["Birine yapıp yapamadığını sormak için \"Can you dance?\" deriz. Anlamı: Dans edebilir misin? Cevap olarak \"Yes, I can.\" yani Evet, yapabilirim. ya da \"No, I can’t.\" yani Hayır, yapamam. deriz.", "\"Can you dance?\" yapıp yapamadığını sorar.", "\"No, I can’t.\" cümlesi ne demektir?", "Hayır, yapamam.", ["Evet, yapabilirim.", "Hayır, değilim.", "Evet, varım."]],
    ["Özetleyelim: \"can\" yapabilmek, \"can’t\" yapamamak demektir. \"I can swim.\" yüzebilirim, \"I can’t fly.\" uçamam demektir. \"Can you dance?\" diye sorar, \"Yes, I can.\" ya da \"No, I can’t.\" diye cevap veririz. Kuşlar için \"Birds can fly.\" deriz.", "Yapabildiklerimizi \"can\" ile söyleriz."]
  ],
  'i4-13-2': [
    ["Evcil hayvanımız var mı? Saçımız uzun mu? Gözümüz hangi renk? Bir şeye sahip olmayı ve görünüşümüzü anlatmak için iki söz kullanırız. Bu konuda onları öğreneceğiz.", "Sahip olduklarımızı anlatacağız."],
    ["\"hair\" (her) saç, \"eyes\" (ayz) gözler demektir. Bunlar görünüşümüzü anlatırken kullandığımız sözlerdir.", "\"hair\" saç, \"eyes\" gözlerdir."],
    ["Renkleri hatırlayalım: \"brown\" (braun) kahverengi, \"black\" (blek) siyah, \"blue\" (blu) mavi, \"green\" (grin) yeşil demektir. Gözümüzün ve saçımızın rengini bu sözlerle söyleriz.", "\"brown\" kahverengi, \"black\" siyah, \"blue\" mavi, \"green\" yeşildir.", "\"green\" kelimesinin Türkçesi nedir?", "Yeşil", ["Mavi", "Siyah", "Kahverengi"]],
    ["\"curly\" (körli) kıvırcık, \"straight\" (streyt) düz demektir. Saçımızın şeklini bu sözlerle anlatırız. \"glasses\" (glasiz) gözlük, \"pet\" (pet) evcil hayvan demektir.", "\"curly\" kıvırcık, \"straight\" düz, \"glasses\" gözlük, \"pet\" evcil hayvandır.", "\"curly\" kelimesinin Türkçesi nedir?", "Kıvırcık", ["Düz", "Uzun", "Siyah"]],
    ["Ben, sen, biz ve onlar için \"have\" (hev) kullanırız. \"I have a pet.\" Anlamı: Evcil hayvanım var. \"You have a bike.\" Anlamı: Senin bisikletin var. \"We have a brother.\" Anlamı: Bizim bir erkek kardeşimiz var.", "Ben, sen, biz, onlar için \"have\" kullanırız.", "\"I have a pet.\" cümlesi ne demektir?", "Evcil hayvanım var.", ["Evcil hayvanım yok.", "Bisikletim var.", "Gözlüğüm var."]],
    ["O için, yani bir kız ya da bir erkek çocuk için \"has\" (hez) kullanırız. \"She has long hair.\" Anlamı: Onun uzun saçı var. \"He has brown eyes.\" Anlamı: Onun kahverengi gözleri var.", "O için \"has\" kullanırız.", "\"He has brown eyes.\" cümlesi ne demektir?", "Onun kahverengi gözleri var.", ["Benim kahverengi gözlerim var.", "Onun mavi gözleri var.", "Onun kahverengi saçı var."]],
    ["Sahip olup olmadığımızı sormak için \"Do you have a pet?\" deriz. Anlamı: Evcil hayvanın var mı? Cevap olarak \"Yes, I do.\" yani Evet, var. ya da \"No, I don’t.\" yani Hayır, yok. deriz.", "\"Do you have a pet?\" sahip olup olmadığını sorar."],
    ["Özetleyelim: Ben, sen ve biz için \"have\", kız ya da erkek çocuk için \"has\" kullanırız. \"I have a pet.\" evcil hayvanım var, \"She has long hair.\" onun uzun saçı var demektir. \"Do you have a pet?\" diye sorar, \"Yes, I do.\" diye cevap veririz.", "Kişiye göre \"have\" ya da \"has\" kullanırız."]
  ],
  'i4-13-3': [
    ["Odamızda neler var? Sınıfımızda kaç pencere var? Bir yerde bir şeyin olduğunu söylemek için özel kalıplar kullanırız. Bu konuda odadaki eşyaları ve bu kalıpları öğreneceğiz.", "Bir yerde neler olduğunu anlatacağız."],
    ["\"lamp\" (lemp) lamba, \"window\" (vindo) pencere, \"door\" (dor) kapı, \"bed\" (bed) yatak demektir. Bunlar odamızda sık gördüğümüz şeylerdir.", "\"lamp\" lamba, \"window\" pencere, \"door\" kapı, \"bed\" yataktır.", "\"window\" kelimesinin Türkçesi nedir?", "Pencere", ["Kapı", "Lamba", "Yatak"]],
    ["\"sofa\" (soufa) koltuk, \"table\" (teybıl) masa, \"mirror\" (mirır) ayna, \"carpet\" (karpit) halı demektir. Bu sözler de odadaki eşyaları anlatır.", "\"sofa\" koltuk, \"table\" masa, \"mirror\" ayna, \"carpet\" halıdır."],
    ["\"picture\" (pikçır) resim, \"clock\" (klok) saat, \"shelf\" (şelf) raf, \"curtain\" (körtın) perde demektir. Duvarda ve pencerede gördüğümüz şeylerdir.", "\"picture\" resim, \"clock\" saat, \"shelf\" raf, \"curtain\" perdedir.", "\"curtain\" kelimesinin Türkçesi nedir?", "Perde", ["Raf", "Saat", "Resim"]],
    ["Bir şeyden tek tane varsa \"There is\" deriz. \"There is a lamp in the room.\" Anlamı: Odada bir lamba var. \"There is a clock.\" Anlamı: Bir saat var.", "Tek şey için \"there is\" kullanırız.", "Hangisi tek bir şey için kullanılır?", "there is", ["there are", "have", "has"]],
    ["Bir şeyden birden çok varsa \"There are\" deriz. \"There are two windows.\" Anlamı: İki pencere var. \"There are three beds.\" Anlamı: Üç yatak var. Sayıdan sonra gelen isim de çoğul olur.", "Çok şey için \"there are\" kullanırız.", "\"There are two windows.\" cümlesi ne demektir?", "İki pencere var.", ["Bir pencere var.", "İki kapı var.", "Üç pencere var."]],
    ["Bir şeyin olup olmadığını sormak için \"Is there a sofa?\" deriz. Anlamı: Koltuk var mı? Cevap olarak \"Yes, there is.\" yani Evet, var. ya da \"No, there isn’t.\" yani Hayır, yok. deriz. Çoğul soruda \"Are there two beds?\" deriz; cevabı \"Yes, there are.\" olur.", "Soru için \"Is there a sofa?\" ya da \"Are there two beds?\" kullanırız.", "\"No, there isn’t.\" cümlesi ne demektir?", "Hayır, yok.", ["Evet, var.", "Hayır, yapamam.", "Evet, yapabilirim."]],
    ["Özetleyelim: Tek şey için \"there is\", çok şey için \"there are\" deriz. \"There is a lamp in the room.\" odada bir lamba var, \"There are two windows.\" iki pencere var demektir. Sormak için \"Is there a sofa?\", cevap için \"Yes, there is.\" ya da \"No, there isn’t.\" deriz.", "Tek için there is, çok için there are."]
  ],
  'i4-13-4': [
    ["Bir kitap, iki kitap, üç kitap... Birden çok şeyi söylerken isim değişir. Bu konuda İngilizcede isimlerin çoğul hâlini öğreneceğiz.", "Birden çok şeyi söylemeyi öğreneceğiz."],
    ["Çoğu ismin çoğulunu yapmak için sonuna bir ses ekleriz. \"book\" kitap, \"books\" (buks) kitaplar demektir. \"cat\" kedi, \"cats\" (kets) kediler demektir. \"dog\" köpek, \"dogs\" (dogz) köpekler demektir.", "Çoğu isme bir ses eklenir.", "\"books\" kelimesinin Türkçesi nedir?", "Kitaplar", ["Kitap", "Kalemler", "Kediler"]],
    ["\"pencils\" (pensılz) kalemler demektir. Bu sözcük de \"pencil\" yani kalem sözcüğünün sonuna ses eklenerek yapılmıştır. Bir tane için \"I have a pencil.\", iki tane için \"I have two pencils.\" deriz.", "\"pencils\" kalemler demektir."],
    ["Bazı isimlerin sonuna bir hece eklenir. \"box\" kutu, \"boxes\" (boksız) kutular demektir. \"bus\" otobüs, \"buses\" (basız) otobüsler demektir. Sonu s ya da x harfiyle biten isimler böyle çoğul olur.", "\"boxes\" kutular, \"buses\" otobüslerdir.", "\"boxes\" kelimesinin Türkçesi nedir?", "Kutular", ["Kutu", "Otobüsler", "Kitaplar"]],
    ["Bazı isimlerin çoğulu özeldir ve kurala uymaz. \"child\" çocuk, \"children\" (çildrın) çocuklar demektir. \"man\" erkek, \"men\" (men) erkekler demektir. \"woman\" kadın, \"women\" (vimin) kadınlar demektir.", "\"children\" çocuklar, \"men\" erkekler, \"women\" kadınlardır.", "\"children\" kelimesinin Türkçesi nedir?", "Çocuklar", ["Erkekler", "Kadınlar", "Ayaklar"]],
    ["Başka özel çoğullar da vardır. \"foot\" ayak, \"feet\" (fit) ayaklar demektir. \"tooth\" diş, \"teeth\" (tith) dişler demektir. \"mouse\" fare, \"mice\" (mays) fareler demektir. Bu özel çoğulları ezberlemek gerekir.", "\"feet\" ayaklar, \"teeth\" dişler, \"mice\" farelerdir.", "\"mice\" kelimesinin Türkçesi nedir?", "Fareler", ["Fare", "Dişler", "Ayaklar"]],
    ["Çoğul isimleri cümlede kullanalım. \"I have two books.\" Anlamı: İki kitabım var. \"There are three cats.\" Anlamı: Üç kedi var. \"How many boxes are there?\" Anlamı: Kaç kutu var? \"Two children are in the garden.\" Anlamı: İki çocuk bahçede.", "Sayıdan sonra isim çoğul olur."],
    ["Özetleyelim: Çoğu isme ses ekleyerek çoğul yaparız: \"books\", \"cats\", \"pencils\". Bazı isimlere bir hece eklenir: \"boxes\", \"buses\". Bazı çoğullar özeldir: \"children\", \"men\", \"women\", \"feet\", \"teeth\", \"mice\".", "Düzenli ve özel çoğulları ayırabiliriz."]
  ],
  'i4-13-5': [
    ["Birine bir şey sormak istediğimizde soru sözcüklerini kullanırız. Adını, yaşını, nerede olduğunu bu sözlerle öğreniriz. Bu konuda İngilizcedeki soru sözcüklerini öğreneceğiz.", "Soru sormayı öğreneceğiz."],
    ["\"what\" (vat) ne demektir. Bir şeyin ne olduğunu sormak için kullanırız. \"What is your name?\" Anlamı: Adın ne?", "\"what\" ne demektir.", "\"what\" kelimesinin Türkçesi nedir?", "Ne", ["Kim", "Nerede", "Ne zaman"]],
    ["\"who\" (hu) kim demektir. Bir kişiyi sormak için kullanırız. \"Who is he?\" Anlamı: O kim? \"which\" (viç) ise hangisi demektir; birkaç şey arasından seçmeyi sorar.", "\"who\" kim, \"which\" hangisi demektir.", "\"who\" kelimesinin Türkçesi nedir?", "Kim", ["Ne", "Nerede", "Hangisi"]],
    ["\"where\" (ver) nerede demektir. Yeri sormak için kullanırız. \"Where are you from?\" Anlamı: Nerelisin? Cevap olarak ülkemizi ya da şehrimizi söyleriz.", "\"where\" nerede demektir.", "\"Where are you from?\" cümlesi ne demektir?", "Nerelisin?", ["Adın ne?", "O kim?", "Kaç yaşındasın?"]],
    ["\"when\" (ven) ne zaman demektir. Zamanı sormak için kullanırız. \"When is your birthday?\" Anlamı: Doğum günün ne zaman? \"why\" (vay) ise neden demektir; bir şeyin sebebini sorar.", "\"when\" ne zaman, \"why\" neden demektir.", "\"when\" kelimesinin Türkçesi nedir?", "Ne zaman", ["Neden", "Nerede", "Kim"]],
    ["\"how\" (hav) nasıl demektir. \"how old\" (hav old) kaç yaşında demektir. \"How old are you?\" Anlamı: Kaç yaşındasın? Cevap olarak yaşımızı söyleriz.", "\"how old\" kaç yaşında demektir.", "\"How old are you?\" cümlesi ne demektir?", "Kaç yaşındasın?", ["Nerelisin?", "Adın ne?", "Nasılsın?"]],
    ["\"how many\" (hav meni) kaç tane demektir. Sayılabilen şeylerin sayısını sorarız. \"How many boxes are there?\" Anlamı: Kaç kutu var? Burada \"boxes\" çoğul olduğu için kutuların sayısı sorulur.", "\"how many\" kaç tane demektir."],
    ["Özetleyelim: \"what\" ne, \"who\" kim, \"which\" hangisi, \"where\" nerede, \"when\" ne zaman, \"why\" neden, \"how\" nasıl, \"how old\" kaç yaşında, \"how many\" kaç tane demektir. \"What is your name?\" adın ne, \"Where are you from?\" nerelisin demektir.", "Soru sözcüğü sorulan şeyi belirler."]
  ]
});
ingEkKayit(['i4-13-1', 'i4-13-2', 'i4-13-3', 'i4-13-4', 'i4-13-5']);
