/* ===== 4. sınıf Türkçe · dil bilgisi ek konuları ===== */

const T4_ISIM = [
  ['kalem', 'varlık adı', 'somut'], ['sevgi', 'kavram adı', 'soyut'], ['masa', 'varlık adı', 'somut'],
  ['düşünce', 'kavram adı', 'soyut'], ['kuş', 'varlık adı', 'somut'], ['umut', 'kavram adı', 'soyut'],
  ['kitap', 'varlık adı', 'somut'], ['korku', 'kavram adı', 'soyut'], ['ağaç', 'varlık adı', 'somut'],
  ['akıl', 'kavram adı', 'soyut'], ['su', 'varlık adı', 'somut'], ['mutluluk', 'kavram adı', 'soyut'],
  ['ev', 'varlık adı', 'somut'], ['özlem', 'kavram adı', 'soyut'], ['kedi', 'varlık adı', 'somut'],
  ['saygı', 'kavram adı', 'soyut'], ['çiçek', 'varlık adı', 'somut'], ['hayal', 'kavram adı', 'soyut'],
  ['bardak', 'varlık adı', 'somut'], ['cesaret', 'kavram adı', 'soyut'], ['köprü', 'varlık adı', 'somut'],
  ['dostluk', 'kavram adı', 'soyut'], ['güneş', 'varlık adı', 'somut'], ['merak', 'kavram adı', 'soyut'],
  ['defter', 'varlık adı', 'somut'], ['heyecan', 'kavram adı', 'soyut'], ['dağ', 'varlık adı', 'somut'],
  ['barış', 'kavram adı', 'soyut']
];
const T4_OZEL = [
  ['Ankara', 'özel ad', 'şehir adı'], ['kitap', 'tür adı', 'genel ad'], ['Ayşe', 'özel ad', 'kişi adı'],
  ['defter', 'tür adı', 'genel ad'], ['Türkiye', 'özel ad', 'ülke adı'], ['öğretmen', 'tür adı', 'genel ad'],
  ['Kızılırmak', 'özel ad', 'nehir adı'], ['nehir', 'tür adı', 'genel ad'], ['Atatürk', 'özel ad', 'kişi adı'],
  ['okul', 'tür adı', 'genel ad'], ['İstanbul', 'özel ad', 'şehir adı'], ['şehir', 'tür adı', 'genel ad'],
  ['Mehmet', 'özel ad', 'kişi adı'], ['çocuk', 'tür adı', 'genel ad'], ['Van Gölü', 'özel ad', 'göl adı'],
  ['göl', 'tür adı', 'genel ad'], ['Ağrı Dağı', 'özel ad', 'dağ adı'], ['dağ', 'tür adı', 'genel ad'],
  ['Türkçe', 'özel ad', 'dil adı'], ['kalem', 'tür adı', 'genel ad'], ['Ege Denizi', 'özel ad', 'deniz adı'],
  ['deniz', 'tür adı', 'genel ad'], ['Ramazan', 'özel ad', 'ay adı'], ['ay', 'tür adı', 'genel ad'],
  ['Zeynep', 'özel ad', 'kişi adı'], ['kuş', 'tür adı', 'genel ad'], ['Konya', 'özel ad', 'şehir adı'],
  ['ağaç', 'tür adı', 'genel ad']
];
const T4_SIFAT = [
  ['kırmızı elma', 'kırmızı', 'niteleme sıfatı', 'Elmanın rengini bildirir.'],
  ['üç kalem', 'üç', 'sayı sıfatı', 'Kalemin sayısını bildirir.'],
  ['bu kitap', 'bu', 'işaret sıfatı', 'Hangi kitap olduğunu gösterir.'],
  ['hangi öğrenci', 'hangi', 'soru sıfatı', 'Öğrenciyi soruyor.'],
  ['birkaç çocuk', 'birkaç', 'belgisiz sıfat', 'Sayıyı belirsiz bildirir.'],
  ['büyük ev', 'büyük', 'niteleme sıfatı', 'Evin büyüklüğünü bildirir.'],
  ['beşinci sıra', 'beşinci', 'sayı sıfatı', 'Sıranın derecesini bildirir.'],
  ['şu ağaç', 'şu', 'işaret sıfatı', 'Hangi ağaç olduğunu gösterir.'],
  ['kaç gün', 'kaç', 'soru sıfatı', 'Gün sayısını soruyor.'],
  ['bazı kuşlar', 'bazı', 'belgisiz sıfat', 'Kuşların bir bölümünü bildirir.'],
  ['tatlı çay', 'tatlı', 'niteleme sıfatı', 'Çayın tadını bildirir.'],
  ['yedi gün', 'yedi', 'sayı sıfatı', 'Günün sayısını bildirir.'],
  ['o ev', 'o', 'işaret sıfatı', 'Hangi ev olduğunu gösterir.'],
  ['nasıl bir gün', 'nasıl', 'soru sıfatı', 'Günü soruyor.'],
  ['her çocuk', 'her', 'belgisiz sıfat', 'Çocukların tamamını bildirir.'],
  ['soğuk su', 'soğuk', 'niteleme sıfatı', 'Suyun sıcaklığını bildirir.'],
  ['ikinci sıra', 'ikinci', 'sayı sıfatı', 'Sıranın derecesini bildirir.'],
  ['şu kalem', 'şu', 'işaret sıfatı', 'Hangi kalem olduğunu gösterir.'],
  ['kaçıncı kat', 'kaçıncı', 'soru sıfatı', 'Katın sırasını soruyor.'],
  ['hiçbir öğrenci', 'hiçbir', 'belgisiz sıfat', 'Öğrencilerin hiçbirini bildirir.'],
  ['yeşil yaprak', 'yeşil', 'niteleme sıfatı', 'Yaprağın rengini bildirir.'],
  ['yarım elma', 'yarım', 'sayı sıfatı', 'Elmanın miktarını bildirir.']
];
const T4_FIIL = [
  ['koşmak', 'iş bildirir', 'Bir eylem yapılır.'], ['uyumak', 'durum bildirir', 'Bir hâl anlatılır.'],
  ['büyümek', 'oluş bildirir', 'Kendiliğinden gerçekleşir.'], ['yazmak', 'iş bildirir', 'Bir eylem yapılır.'],
  ['sararmak', 'oluş bildirir', 'Kendiliğinden gerçekleşir.'], ['oturmak', 'durum bildirir', 'Bir hâl anlatılır.'],
  ['okumak', 'iş bildirir', 'Bir eylem yapılır.'], ['solmak', 'oluş bildirir', 'Kendiliğinden gerçekleşir.'],
  ['beklemek', 'durum bildirir', 'Bir hâl anlatılır.'], ['çizmek', 'iş bildirir', 'Bir eylem yapılır.'],
  ['kesmek', 'iş bildirir', 'Bir eylem yapılır.'], ['durmak', 'durum bildirir', 'Bir hâl anlatılır.'],
  ['kurumak', 'oluş bildirir', 'Kendiliğinden gerçekleşir.'], ['silmek', 'iş bildirir', 'Bir eylem yapılır.'],
  ['çürümek', 'oluş bildirir', 'Kendiliğinden gerçekleşir.'], ['susmak', 'durum bildirir', 'Bir hâl anlatılır.'],
  ['dikmek', 'iş bildirir', 'Bir eylem yapılır.'], ['paslanmak', 'oluş bildirir', 'Kendiliğinden gerçekleşir.'],
  ['yatmak', 'durum bildirir', 'Bir hâl anlatılır.'], ['boyamak', 'iş bildirir', 'Bir eylem yapılır.'],
  ['erimek', 'oluş bildirir', 'Kendiliğinden gerçekleşir.'], ['kalmak', 'durum bildirir', 'Bir hâl anlatılır.']
];
const T4_ZAMAN = [
  ['geldi', 'geçmiş zaman', 'Eylem daha önce olmuştur.'], ['geliyor', 'şimdiki zaman', 'Eylem şu anda olmaktadır.'],
  ['gelecek', 'gelecek zaman', 'Eylem sonradan olacaktır.'], ['gelir', 'geniş zaman', 'Her zaman olur.'],
  ['okudu', 'geçmiş zaman', 'Eylem daha önce olmuştur.'], ['okuyor', 'şimdiki zaman', 'Eylem şu anda olmaktadır.'],
  ['okuyacak', 'gelecek zaman', 'Eylem sonradan olacaktır.'], ['okur', 'geniş zaman', 'Her zaman olur.'],
  ['yazdı', 'geçmiş zaman', 'Eylem daha önce olmuştur.'], ['yazacak', 'gelecek zaman', 'Eylem sonradan olacaktır.'],
  ['yazıyor', 'şimdiki zaman', 'Eylem şu anda olmaktadır.'], ['yazar', 'geniş zaman', 'Her zaman olur.'],
  ['gitti', 'geçmiş zaman', 'Eylem daha önce olmuştur.'], ['gidiyor', 'şimdiki zaman', 'Eylem şu anda olmaktadır.'],
  ['gidecek', 'gelecek zaman', 'Eylem sonradan olacaktır.'], ['gider', 'geniş zaman', 'Her zaman olur.'],
  ['baktı', 'geçmiş zaman', 'Eylem daha önce olmuştur.'], ['bakıyor', 'şimdiki zaman', 'Eylem şu anda olmaktadır.'],
  ['bakacak', 'gelecek zaman', 'Eylem sonradan olacaktır.'], ['bakar', 'geniş zaman', 'Her zaman olur.'],
  ['koştu', 'geçmiş zaman', 'Eylem daha önce olmuştur.'], ['koşuyor', 'şimdiki zaman', 'Eylem şu anda olmaktadır.']
];
const T4_CUMLE = [
  ['Ali kitap okudu.', 'olumlu cümle', 'Eylemin yapıldığını bildirir.'],
  ['Ali kitap okumadı.', 'olumsuz cümle', 'Eylemin yapılmadığını bildirir.'],
  ['Ali kitap okudu mu?', 'soru cümlesi', 'Soru sorar.'],
  ['Kitabı oku!', 'emir cümlesi', 'Buyruk bildirir.'],
  ['Ne güzel bir gün!', 'ünlem cümlesi', 'Duygu bildirir.'],
  ['Yarın pikniğe gideceğiz.', 'olumlu cümle', 'Eylemin yapılacağını bildirir.'],
  ['Hiç kimse gelmedi.', 'olumsuz cümle', 'Eylemin yapılmadığını bildirir.'],
  ['Saat kaç?', 'soru cümlesi', 'Soru sorar.'],
  ['Pencereyi aç!', 'emir cümlesi', 'Buyruk bildirir.'],
  ['Aman ne kadar soğuk!', 'ünlem cümlesi', 'Duygu bildirir.'],
  ['Bugün hava güzel.', 'olumlu cümle', 'Bir durumun olduğunu bildirir.'],
  ['Bugün hava güzel değil.', 'olumsuz cümle', 'Durumun olmadığını bildirir.'],
  ['Nereye gidiyorsun?', 'soru cümlesi', 'Soru sorar.'],
  ['Ellerini yıka!', 'emir cümlesi', 'Buyruk bildirir.'],
  ['Yaşasın, tatil geldi!', 'ünlem cümlesi', 'Duygu bildirir.'],
  ['Kardeşim ödevini bitirdi.', 'olumlu cümle', 'Eylemin yapıldığını bildirir.'],
  ['Kimse cevap vermedi.', 'olumsuz cümle', 'Eylemin yapılmadığını bildirir.'],
  ['Kitabı okudun mu?', 'soru cümlesi', 'Soru sorar.'],
  ['Sessiz olun!', 'emir cümlesi', 'Buyruk bildirir.'],
  ['Ne kadar güzel bir manzara!', 'ünlem cümlesi', 'Duygu bildirir.'],
  ['Yarın sınavımız var.', 'olumlu cümle', 'Bir durumun olduğunu bildirir.'],
  ['Hiçbir şey anlamadım.', 'olumsuz cümle', 'Eylemin yapılmadığını bildirir.']
];

turEkle('t4Isim', 'T.4.3.6', function (r) {
  const x = r.pick(T4_ISIM), s = secenekKur(r, x[2], [x[2] === 'somut' ? 'soyut' : 'somut', 'fiil', 'sıfat']);
  return { q: '"' + x[0] + '" sözcüğü somut mu, soyut mu bir addır?', gk: 't4is|' + x[0], opts: s.opts, ans: s.ans,
    why: '"' + x[0] + '" bir ' + trDir(x[1]) + ' ve ' + x[2] + ' bir addır. ' + (x[2] === 'somut' ? 'Duyu organlarımızla algılanır.' : 'Duyu organlarımızla algılanamaz.') };
});
turEkle('t4Ozel', 'T.4.4.8', function (r) {
  const x = r.pick(T4_OZEL), s = secenekKur(r, x[1], [x[1] === 'özel ad' ? 'tür adı' : 'özel ad', 'sıfat', 'fiil']);
  return { q: '"' + x[0] + '" özel ad mıdır, tür adı mıdır?', gk: 't4oz|' + x[0], opts: s.opts, ans: s.ans,
    why: '"' + x[0] + '" bir ' + trDir(x[1]) + ' (' + x[2] + '). ' + (x[1] === 'özel ad' ? 'Özel adlar büyük harfle başlar.' : 'Tür adları küçük harfle yazılır.') };
});
turEkle('t4Sifat', 'T.4.3.6', function (r) {
  const x = r.pick(T4_SIFAT), y = tekilAl(r.shuffle(T4_SIFAT.filter(function (s2) { return s2[2] !== x[2]; })).map(function (s2) { return s2[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: '"' + x[0] + '" sözünde "' + x[1] + '" hangi tür sıfattır?', gk: 't4sf|' + x[1], opts: s.opts, ans: s.ans, why: x[3] + ' Bu yüzden ' + trDir(x[2]) + '.' };
});
turEkle('t4Fiil', 'T.4.3.6', function (r) {
  const x = r.pick(T4_FIIL), y = tekilAl(r.shuffle(T4_FIIL.filter(function (f) { return f[1] !== x[1]; })).map(function (f) { return f[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" fiili ne bildirir?', gk: 't4fl|' + x[0], opts: s.opts, ans: s.ans,
    why: '"' + x[0] + '" ' + x[1] + '. ' + x[2] };
});
turEkle('t4Zaman', 'T.4.3.6', function (r) {
  const x = r.pick(T4_ZAMAN), y = tekilAl(r.shuffle(T4_ZAMAN.filter(function (z) { return z[1] !== x[1]; })).map(function (z) { return z[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" fiili hangi zamandadır?', gk: 't4zm|' + x[0], opts: s.opts, ans: s.ans, why: '"' + x[0] + '" ' + trDir(x[1]) + '. ' + x[2] };
});
turEkle('t4CumleTur', 'T.4.3.7', function (r) {
  const x = r.pick(T4_CUMLE), y = tekilAl(r.shuffle(T4_CUMLE.filter(function (c) { return c[1] !== x[1]; })).map(function (c) { return c[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" hangi tür cümledir?', gk: 't4ct|' + x[0], opts: s.opts, ans: s.ans, why: '"' + x[0] + '" bir ' + trDir(x[1]) + '. ' + x[2] };
});
soruDogruYanlis('t4Dy3', 'T.4.3.6', 'Sözcük türleri ve cümle',
  ['Varlıklara verilen adlara isim denir.', 'Özel adlar büyük harfle başlar.', 'Sıfatlar ismi niteler ya da belirtir.',
   'Fiiller iş, oluş ve durum bildirir.', 'Soru cümlesinin sonuna soru işareti konur.', '"Üç kalem" sözünde "üç" sayı sıfatıdır.',
   '"Geliyor" fiili şimdiki zamandadır.', '"Sevgi" soyut bir addır.'],
  [['"Masa" soyut bir addır.', '"Masa" somut bir addır; duyu organlarımızla algılanır.'],
   ['Sıfatlar fiilleri niteler.', 'Sıfatlar isimleri niteler ya da belirtir.'],
   ['"Geldi" fiili gelecek zamandadır.', '"Geldi" geçmiş zamandadır.'],
   ['Tür adları büyük harfle başlar.', 'Tür adları küçük harfle yazılır; özel adlar büyük harfle başlar.'],
   ['Emir cümlesi soru sorar.', 'Emir cümlesi buyruk bildirir; soru cümlesi soru sorar.']]);

konu({ id: 't4-5-2', sinif: 4, ders: 'tur', birim: 4, ad: 'İsimler: somut ve soyut', cikti: 'T.4.3.6',
  bolumler: ['İsim nedir?', 'Somut ve soyut', 'Özel ad ve tür adı'],
  turler: ['t4Isim', 't4Ozel', 't4Dy3'], bolumTur: [['t4Isim'], ['t4Isim'], ['t4Ozel', 't4Dy3']],
  sahneler: [
    sResim(0, 'İsim nedir?', [
      ['Varlıklara verilen adlara isim denir.', '🏷️', 'İsim', 'Ad'],
      ['Kalem, masa ve kuş birer isimdir.', '✏️', 'Örnek', 'Varlık adı'],
      ['Sevgi ve umut da isimdir.', '💭', 'Kavram', 'Kavram adı'],
      ['İsimler cümlenin temel ögelerindendir.', '🧩', 'Cümlede', 'Temel öge']
    ], ['Varlıklara ve kavramlara verilen adlara isim denir.', 'İsim']),
    sIki(1, 'Somut mu, soyut mu?', 'Somut', 'Soyut', [
      ['İsimleri ayıralım.', null, null, 'Somut / soyut'],
      ['kalem.', 0, 'kalem'],
      ['sevgi.', 1, 'sevgi'],
      ['masa.', 0, 'masa'],
      ['düşünce.', 1, 'düşünce'],
      ['ağaç.', 0, 'ağaç'],
      ['korku.', 1, 'korku']
    ], ['Duyu organlarıyla algılananlar somut, algılanamayanlar soyuttur.', 'Somut · soyut']),
    sResim(2, 'Özel ad ve tür adı', [
      ['Tek bir varlığa verilen ada özel ad denir.', '⭐', 'Özel ad', 'Tek varlık'],
      ['Ankara, Ayşe ve Türkiye özel addır.', '🇹🇷', 'Örnek', 'Büyük harf'],
      ['Aynı türden varlıkların ortak adı tür adıdır.', '📚', 'Tür adı', 'Ortak ad'],
      ['Kitap, defter ve okul tür adıdır.', '🏫', 'Örnek', 'Küçük harf']
    ], ['Özel adlar büyük, tür adları küçük harfle yazılır.', 'Özel ad · tür adı'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(T4_ISIM.filter(function (x) { return x[2] === 'somut'; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: '"' + x[0] + '" somut bir addır; duyu organlarıyla algılanır.' }); });
      r.shuffle(T4_ISIM.filter(function (x) { return x[2] === 'soyut'; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: '"' + x[0] + '" soyut bir addır; duyu organlarıyla algılanamaz.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'İsimleri somut ve soyut olarak ayır.', gruplar: ['Somut', 'Soyut'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Somut', 'Soyut'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Somut', 'Soyut'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 't4-5-3', sinif: 4, ders: 'tur', birim: 4, ad: 'Sıfatlar: niteleme ve belirtme', cikti: 'T.4.3.6',
  bolumler: ['Niteleme sıfatları', 'Belirtme sıfatları', 'Sıfatı bulalım'],
  turler: ['t4Sifat', 't4Dy3'], bolumTur: [['t4Sifat'], ['t4Sifat'], ['t4Sifat', 't4Dy3']],
  sahneler: [
    sResim(0, 'Niteleme sıfatları', [
      ['Sıfatlar ismi niteler ya da belirtir.', '🎨', 'Sıfat', 'İsmi anlatır'],
      ['"Kırmızı elma" sözünde kırmızı niteleme sıfatıdır.', '🍎', 'kırmızı', 'Renk'],
      ['"Büyük ev" sözünde büyük niteleme sıfatıdır.', '🏠', 'büyük', 'Büyüklük'],
      ['Niteleme sıfatları "nasıl?" sorusuna yanıt verir.', '❓', 'Soru', 'Nasıl?']
    ], ['Niteleme sıfatları ismin nasıl olduğunu bildirir.', 'Niteleme']),
    sResim(1, 'Belirtme sıfatları', [
      ['"Üç kalem" sözünde üç sayı sıfatıdır.', '3️⃣', 'Sayı', 'Kaç tane?'],
      ['"Bu kitap" sözünde bu işaret sıfatıdır.', '👉', 'İşaret', 'Hangi?'],
      ['"Hangi öğrenci" sözünde hangi soru sıfatıdır.', '❔', 'Soru', 'Soruyor'],
      ['"Birkaç çocuk" sözünde birkaç belgisiz sıfattır.', '👥', 'Belgisiz', 'Belirsiz']
    ], ['Belirtme sıfatları sayı, işaret, soru ve belirsizlik bildirir.', 'Belirtme']),
    sIki(2, 'Niteleme mi, belirtme mi?', 'Niteleme', 'Belirtme', [
      ['Sıfatları ayıralım.', null, null, 'Niteleme / belirtme'],
      ['kırmızı elma.', 0, 'kırmızı'],
      ['üç kalem.', 1, 'üç'],
      ['büyük ev.', 0, 'büyük'],
      ['bu kitap.', 1, 'bu'],
      ['tatlı çay.', 0, 'tatlı'],
      ['hangi gün.', 1, 'hangi']
    ], ['Niteleme nasıl olduğunu, belirtme hangisi olduğunu bildirir.', 'Sıfat türleri'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(T4_SIFAT.filter(function (x) { return x[2] === 'niteleme sıfatı'; })).slice(0, 2)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: '"' + x[1] + '" niteleme sıfatıdır. ' + x[3] }); });
      l.push({ ad: 'tatlı çay', grup: 0, neden: '"Tatlı" niteleme sıfatıdır; çayın tadını bildirir.' });
      r.shuffle(T4_SIFAT.filter(function (x) { return x[2] !== 'niteleme sıfatı'; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: '"' + x[1] + '" ' + trDir(x[2]) + '. ' + x[3] }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Sıfatları türüne göre ayır.', gruplar: ['Niteleme', 'Belirtme'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Niteleme', 'Belirtme'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Niteleme', 'Belirtme'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 't4-6-2', sinif: 4, ders: 'tur', birim: 5, ad: 'Fiiller ve zamanlar', cikti: 'T.4.3.6',
  bolumler: ['Fiil nedir?', 'İş, oluş, durum', 'Fiilde zaman'],
  turler: ['t4Fiil', 't4Zaman', 't4Dy3'], bolumTur: [['t4Fiil'], ['t4Fiil'], ['t4Zaman', 't4Dy3']],
  sahneler: [
    sResim(0, 'Fiil nedir?', [
      ['Fiiller iş, oluş ve durum bildirir.', '🏃', 'Fiil', 'Eylem'],
      ['"Koşmak" bir iştir.', '🏃‍♂️', 'İş', 'Yapılır'],
      ['"Sararmak" bir oluştur.', '🍂', 'Oluş', 'Kendiliğinden'],
      ['"Uyumak" bir durumdur.', '😴', 'Durum', 'Hâl']
    ], ['Fiiller iş, oluş ve durum bildiren sözcüklerdir.', 'Fiil']),
    sIki(1, 'İş mi, oluş mu?', 'İş (yapılır)', 'Oluş (kendiliğinden)', [
      ['Fiilleri ayıralım.', null, null, 'İş / oluş'],
      ['yazmak.', 0, 'yazmak'],
      ['sararmak.', 1, 'sararmak'],
      ['okumak.', 0, 'okumak'],
      ['büyümek.', 1, 'büyümek'],
      ['çizmek.', 0, 'çizmek'],
      ['solmak.', 1, 'solmak']
    ], ['İş fiilleri yapılır, oluş fiilleri kendiliğinden gerçekleşir.', 'İş · oluş']),
    sResim(2, 'Fiilde zaman', [
      ['"Geldi" geçmiş zamandır.', '⏮️', 'Geçmiş', '-di'],
      ['"Geliyor" şimdiki zamandır.', '⏯️', 'Şimdiki', '-yor'],
      ['"Gelecek" gelecek zamandır.', '⏭️', 'Gelecek', '-ecek'],
      ['"Gelir" geniş zamandır.', '🔁', 'Geniş', '-r']
    ], ['Fiiller geçmiş, şimdiki, gelecek ve geniş zamanda çekimlenir.', 'Fiilde zaman'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(T4_ZAMAN.filter(function (x) { return x[1] === 'geçmiş zaman'; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: '"' + x[0] + '" geçmiş zamandadır. ' + x[2] }); });
      r.shuffle(T4_ZAMAN.filter(function (x) { return x[1] === 'gelecek zaman'; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: '"' + x[0] + '" gelecek zamandadır. ' + x[2] }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Fiilleri zamanına göre ayır.', gruplar: ['Geçmiş zaman', 'Gelecek zaman'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Geçmiş zaman', 'Gelecek zaman'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Geçmiş zaman', 'Gelecek zaman'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 't4-7-2', sinif: 4, ders: 'tur', birim: 6, ad: 'Cümle çeşitleri', cikti: 'T.4.3.7',
  bolumler: ['Olumlu ve olumsuz', 'Soru ve emir', 'Ünlem cümlesi'],
  turler: ['t4CumleTur', 't4Dy3'], bolumTur: [['t4CumleTur'], ['t4CumleTur'], ['t4CumleTur', 't4Dy3']],
  sahneler: [
    sResim(0, 'Olumlu ve olumsuz', [
      ['Eylemin yapıldığını bildiren cümle olumludur.', '✅', 'Olumlu', 'Yapıldı'],
      ['"Ali kitap okudu." olumlu cümledir.', '📖', 'Örnek', 'Okudu'],
      ['Yapılmadığını bildiren cümle olumsuzdur.', '❌', 'Olumsuz', 'Yapılmadı'],
      ['"Ali kitap okumadı." olumsuz cümledir.', '🚫', 'Örnek', 'Okumadı']
    ], ['Olumlu cümle eylemin yapıldığını, olumsuz yapılmadığını bildirir.', 'Olumlu · olumsuz']),
    sResim(1, 'Soru ve emir', [
      ['Soru cümlesi soru sorar.', '❓', 'Soru', 'Soru işareti'],
      ['"Saat kaç?" bir soru cümlesidir.', '🕐', 'Örnek', 'Kaç?'],
      ['Emir cümlesi buyruk bildirir.', '❗', 'Emir', 'Buyruk'],
      ['"Kitabı oku!" bir emir cümlesidir.', '📘', 'Örnek', 'Oku!']
    ], ['Soru cümlesi sorar, emir cümlesi buyurur.', 'Soru · emir']),
    sIki(2, 'Hangi tür cümle?', 'Soru', 'Emir', [
      ['Cümleleri ayıralım.', null, null, 'Soru / emir'],
      ['Saat kaç?', 0, 'Saat kaç?'],
      ['Kitabı oku!', 1, 'Oku!'],
      ['Nereye gidiyorsun?', 0, 'Nereye?'],
      ['Sessiz ol!', 1, 'Sessiz ol!'],
      ['Adın ne?', 0, 'Adın ne?'],
      ['Elini yıka!', 1, 'Yıka!']
    ], ['Soru cümlesi soru işaretiyle, emir cümlesi ünlemle biter.', 'Cümle çeşitleri'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(T4_CUMLE.filter(function (c) { return c[1] === 'olumlu cümle'; })).slice(0, 2)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: '"' + x[0] + '" olumlu cümledir. ' + x[2] }); });
      l.push({ ad: 'Bugün hava güzel.', grup: 0, neden: 'Olumlu cümledir; bir durumun olduğunu bildirir.' });
      r.shuffle(T4_CUMLE.filter(function (c) { return c[1] === 'olumsuz cümle'; })).slice(0, 2)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: '"' + x[0] + '" olumsuz cümledir. ' + x[2] }); });
      l.push({ ad: 'Bugün hava güzel değil.', grup: 1, neden: 'Olumsuz cümledir; "değil" olumsuzluk bildirir.' });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Cümleleri olumlu ve olumsuz olarak ayır.', gruplar: ['Olumlu', 'Olumsuz'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Olumlu', 'Olumsuz'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Olumlu', 'Olumsuz'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
