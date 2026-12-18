/* ===== 3. sınıf Hayat Bilgisi · ek konular 2 ===== */

const H3_GUVENLIK = [
  ['yaya geçidi', 'karşıdan karşıya geçerken kullanılır', 'Önce sola, sonra sağa bakarız.'],
  ['emniyet kemeri', 'araçta takılır', 'Kaza anında bizi korur.'],
  ['kask', 'bisiklete binerken takılır', 'Başımızı darbelerden korur.'],
  ['kırmızı ışık', 'durmamız gerektiğini bildirir', 'Yeşil yanmadan geçilmez.'],
  ['can yeleği', 'denizde ve teknede giyilir', 'Suda batmamızı önler.'],
  ['yangın tüpü', 'küçük yangınları söndürür', 'Büyüklerin kullanması gerekir.'],
  ['acil çıkış', 'tehlikede binadan çıkmayı sağlar', 'Yeşil tabelayla gösterilir.'],
  ['112', 'acil çağrı numarasıdır', 'Hastalık ve kaza anında aranır.']
];
const H3_TEMIZLIK = [
  ['el yıkamak', 'mikropları uzaklaştırır', 'Yemekten önce ve sonra yıkarız.'],
  ['diş fırçalamak', 'dişleri çürükten korur', 'Günde iki kez fırçalarız.'],
  ['tırnak kesmek', 'mikrop birikmesini önler', 'Tırnaklar kısa ve temiz olmalıdır.'],
  ['banyo yapmak', 'bedeni temizler', 'Düzenli yıkanmak sağlığı korur.'],
  ['saç taramak', 'bakımlı görünmeyi sağlar', 'Her gün tararız.'],
  ['odayı havalandırmak', 'temiz hava girmesini sağlar', 'Pencereyi her gün açarız.'],
  ['çöpü kutuya atmak', 'çevreyi temiz tutar', 'Yere çöp atmayız.'],
  ['maske takmak', 'hastalık bulaşmasını azaltır', 'Hasta olduğumuzda takarız.']
];
const H3_TASARRUF = [
  ['su', 'dişimizi fırçalarken musluğu kapatırız', 'Su hayattır, boşa akıtmayız.'],
  ['elektrik', 'odadan çıkarken ışığı söndürürüz', 'Kullanılmayan cihaz fişten çekilir.'],
  ['ekmek', 'ihtiyacımız kadar alırız', 'Bayat ekmek israf edilmez.'],
  ['kağıt', 'defterin arka yüzünü de kullanırız', 'Kağıt ağaçtan yapılır.'],
  ['doğal gaz', 'kapıları açık bırakmayız', 'Isı kaçmasın diye dikkat ederiz.'],
  ['para', 'ihtiyaç ile isteği ayırırız', 'Kumbarada biriktiririz.'],
  ['yemek', 'tabağımıza yiyebileceğimiz kadar koyarız', 'Artan yemek israftır.'],
  ['kıyafet', 'küçülen kıyafeti ihtiyacı olana veririz', 'Eşyayı özenle kullanırız.']
];
const H3_KURUM = [
  ['okul', 'eğitim verir', 'Öğretmenler ders anlatır.'],
  ['hastane', 'sağlık hizmeti verir', 'Doktor ve hemşireler çalışır.'],
  ['belediye', 'şehrin düzenine bakar', 'Yolları ve parkları yapar.'],
  ['postane', 'mektup ve kargo gönderir', 'Postacılar dağıtır.'],
  ['itfaiye', 'yangınları söndürür', 'İtfaiyeciler görev yapar.'],
  ['emniyet', 'güvenliği sağlar', 'Polisler görev yapar.'],
  ['kütüphane', 'kitap ödünç verir', 'Sessizce okunur.'],
  ['muhtarlık', 'mahallenin işlerini yürütür', 'Muhtar görev yapar.']
];
turEkle('h3Guvenlik', 'HB.3.2.3', function (r) {
  const x = r.pick(H3_GUVENLIK), y = tekilAl(r.shuffle(H3_GUVENLIK.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 'h3gv|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('h3Temizlik', 'HB.3.2.1', function (r) {
  const x = r.pick(H3_TEMIZLIK), y = tekilAl(r.shuffle(H3_TEMIZLIK.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi davranış ' + x[1] + '?', gk: 'h3tm|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('h3Tasarruf', 'HB.3.4.2', function (r) {
  const x = r.pick(H3_TASARRUF), y = tekilAl(r.shuffle(H3_TASARRUF.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisini korumak için "' + x[1] + '"?', gk: 'h3ts|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('h3Kurum', 'HB.3.6.1', function (r) {
  const x = r.pick(H3_KURUM), ters = r() < 0.5;
  const digerleri = H3_KURUM.filter(function (k) { return k[0] !== x[0]; });
  if (ters) {
    const y = tekilAl(r.shuffle(digerleri).map(function (k) { return k[0]; }), 3);
    const s = secenekKur(r, x[0], y);
    return { q: 'Hangi kurum ' + x[1] + '?', gk: 'h3km|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
  }
  const y2 = tekilAl(r.shuffle(digerleri).map(function (k) { return k[1]; }), 3);
  const s2 = secenekKur(r, x[1], y2);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ne yapar?', gk: 'h3km2|' + x[0], opts: s2.opts, ans: s2.ans, why: x[2] };
});
soruDogruYanlis('h3Dy4', 'HB.3.2.3', 'Güvenlik, temizlik, tasarruf ve kurumlar',
  ['Yaya geçidinden geçmek güvenlidir.', 'Araçta emniyet kemeri takılmalıdır.',
   'Acil durumda 112 aranır.', 'Yemekten önce eller yıkanır.',
   'Odadan çıkarken ışık söndürülür.', 'Dişler günde iki kez fırçalanır.',
   'İtfaiye yangınları söndürür.', 'Çöpler çöp kutusuna atılır.'],
  [['Bisiklete kasksız binmek doğrudur.', 'Kask başımızı darbelerden korur.'],
   ['Kırmızı ışıkta karşıya geçilir.', 'Kırmızı ışıkta durulur, yeşilde geçilir.'],
   ['Musluğu açık bırakmak tasarrufludur.', 'Su boşa akıtılmaz; musluk kapatılır.'],
   ['Tabağa yiyebileceğimizden fazla koymak iyidir.', 'Artan yemek israftır; yiyeceğimiz kadar koyarız.'],
   ['Kütüphanede yüksek sesle konuşulur.', 'Kütüphanede sessiz olunur.']]);
konu({ id: 'h3-2-4', sinif: 3, ders: 'hay', birim: 1, ad: 'Güvenli yaşam', cikti: 'HB.3.2.3',
  bolumler: ['Yolda güvenlik', 'Evde ve okulda', 'Acil durum'],
  turler: ['h3Guvenlik', 'h3Dy4'], bolumTur: [['h3Guvenlik'], ['h3Guvenlik'], ['h3Guvenlik', 'h3Dy4']],
  sahneler: [
    sResim(0, 'Yolda güvenlik', [
      ['Merhaba! Karşıya geçerken yaya geçidini kullanırız.', '🚸', 'Yaya geçidi', 'Güvenli geçiş'],
      ['Önce sola, sonra sağa, yine sola bakarız.', '👀', 'Bak', 'Dikkat'],
      ['Araçta emniyet kemerimizi takarız.', '🚗', 'Kemer', 'Koruma'],
      ['Bisiklete binerken kask takarız.', '🚲', 'Kask', 'Baş koruması']
    ], ['Yolda kurallara uymak hayat kurtarır.', 'Yolda güvenlik']),
    sSira(1, 'Evde ve okulda', [
      ['Elektrik prizlerine dokunmayız.', '⚡', 'Priz', 'Tehlike'],
      ['Islak elle cihaza dokunmayız.', '💧', 'Islak el', 'Elektrik'],
      ['Merdivenden koşarak inmeyiz.', '🪜', 'Merdiven', 'Yavaş'],
      ['Keskin aletleri büyüklerle kullanırız.', '✂️', 'Keskin alet', 'Dikkat']
    ], ['Evde ve okulda dikkatli olmak kazaları önler.', 'Evde güvenlik']),
    sIki(2, 'Güvenli mi, tehlikeli mi?', 'Güvenli', 'Tehlikeli', [
      ['Davranışları ayıralım.', null, null, 'Güvenli / tehlikeli'],
      ['Yaya geçidinden geçmek.', 0, 'Yaya geçidi'],
      ['Koşarak caddeye fırlamak.', 1, 'Fırlamak'],
      ['Emniyet kemeri takmak.', 0, 'Kemer'],
      ['Prizle oynamak.', 1, 'Priz'],
      ['Kask takmak.', 0, 'Kask'],
      ['Balkondan sarkmak.', 1, 'Balkon']
    ], ['Güvenli davranışlar bizi korur.', 'Acil durum'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['yaya geçidini kullanmak', 'güvenli geçiş sağlar'], ['kask takmak', 'başı korur'], ['kemer takmak', 'kazada korur'], ['112 aramak', 'yardım getirir'], ['yavaş yürümek', 'düşmeyi önler']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      r.shuffle([['prizle oynamak', 'elektrik çarpabilir'], ['balkondan sarkmak', 'düşme tehlikesi vardır'], ['caddeye fırlamak', 'araç çarpabilir'], ['kibritle oynamak', 'yangın çıkarabilir'], ['ıslak elle fişe dokunmak', 'tehlikelidir']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Davranışları ayır.', gruplar: ['Güvenli', 'Tehlikeli'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Güvenli', 'Tehlikeli'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Güvenli', 'Tehlikeli'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
konu({ id: 'h3-2-5', sinif: 3, ders: 'hay', birim: 1, ad: 'Temizlik ve sağlık', cikti: 'HB.3.2.1',
  bolumler: ['Beden temizliği', 'Çevre temizliği', 'Sağlıklı alışkanlık'],
  turler: ['h3Temizlik', 'h3Dy4'], bolumTur: [['h3Temizlik'], ['h3Temizlik'], ['h3Temizlik', 'h3Dy4']],
  sahneler: [
    sResim(0, 'Beden temizliği', [
      ['Ellerimizi sabunla yıkarız.', '🧼', 'El yıkama', '20 saniye'],
      ['Dişlerimizi günde iki kez fırçalarız.', '🪥', 'Diş fırçalama', 'Sabah-akşam'],
      ['Tırnaklarımızı kısa tutarız.', '✂️', 'Tırnak', 'Mikrop'],
      ['Düzenli banyo yaparız.', '🚿', 'Banyo', 'Temizlik']
    ], ['Beden temizliği hastalıklardan korur.', 'Beden temizliği']),
    sSira(1, 'Çevre temizliği', [
      ['Çöpü kutuya atarız.', '1️⃣', 'Çöp', 'Kutu'],
      ['Sınıfımızı düzenli tutarız.', '2️⃣', 'Sınıf', 'Düzen'],
      ['Odamızı havalandırırız.', '3️⃣', 'Havalandırma', 'Temiz hava'],
      ['Parkları ve sokakları kirletmeyiz.', '4️⃣', 'Çevre', 'Duyarlılık']
    ], ['Temiz çevre sağlıklı yaşam demektir.', 'Çevre temizliği']),
    sKart(2, 'Sağlıklı alışkanlık', [
      ['Dengeli beslenmek', 'Her besin grubundan yeriz.'],
      ['Yeterli uyumak', 'Çocuklar günde 9-11 saat uyumalıdır.'],
      ['Hareket etmek', 'Her gün oyun ve spor yaparız.'],
      ['Su içmek', 'Günde yeterince su içeriz.']
    ], ['Sağlıklı alışkanlıklar küçük yaşta kazanılır.', 'Sağlıklı alışkanlık'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(H3_TEMIZLIK).slice(0, 5);
    return [{ yonerge: 'Davranışı yararıyla eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
konu({ id: 'h3-4-3', sinif: 3, ders: 'hay', birim: 3, ad: 'Tasarruf ve israf', cikti: 'HB.3.4.2',
  bolumler: ['Tasarruf nedir', 'Neleri koruruz', 'İhtiyaç ve istek'],
  turler: ['h3Tasarruf', 'h3Dy4'], bolumTur: [['h3Tasarruf'], ['h3Tasarruf'], ['h3Tasarruf', 'h3Dy4']],
  sahneler: [
    sResim(0, 'Tasarruf nedir', [
      ['Tasarruf, gereksiz kullanımdan kaçınmaktır.', '💡', 'Tasarruf', 'Ölçülü kullanım'],
      ['İsraf ise gereğinden fazla harcamaktır.', '🚱', 'İsraf', 'Boşa harcama'],
      ['Tasarruf hem bize hem doğaya iyi gelir.', '🌍', 'Doğa', 'Kaynak'],
      ['Küçük davranışlar büyük fark yaratır.', '🤏', 'Küçük adım', 'Büyük etki']
    ], ['Tasarruf, kaynakları ölçülü kullanmaktır.', 'Tasarruf nedir']),
    sSira(1, 'Neleri koruruz', [
      ['Suyu: musluğu kapatırız.', '💧', 'Su', 'Musluk'],
      ['Elektriği: ışığı söndürürüz.', '💡', 'Elektrik', 'Işık'],
      ['Ekmeği: ihtiyacımız kadar alırız.', '🍞', 'Ekmek', 'Ölçü'],
      ['Kağıdı: iki yüzünü de kullanırız.', '📄', 'Kağıt', 'Ağaç']
    ], ['Su, elektrik, ekmek ve kağıt korunması gereken kaynaklardır.', 'Neleri koruruz']),
    sIki(2, 'İhtiyaç mı, istek mi?', 'İhtiyaç', 'İstek', [
      ['Ayıralım bakalım.', null, null, 'İhtiyaç / istek'],
      ['Ekmek almak.', 0, 'Ekmek'],
      ['Üçüncü oyuncak arabayı almak.', 1, 'Oyuncak'],
      ['Kışın mont almak.', 0, 'Mont'],
      ['Her gün çikolata almak.', 1, 'Çikolata'],
      ['Defter almak.', 0, 'Defter'],
      ['Aynı oyundan bir tane daha almak.', 1, 'Aynı oyun']
    ], ['İhtiyaç yaşamak için gerekli olandır; istek olmasa da olur.', 'İhtiyaç ve istek'])
  ],
  dene: DeneSecim(function (r) {
    const l = r.shuffle(H3_TASARRUF).slice(0, 4);
    return l.map(function (x) {
      return { yonerge: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' için ne yaparız?', secenekler: r.shuffle([x[1], 'boşa harcarız', 'hiç kullanmayız']), dogru: x[1], neden: x[2] };
    });
  })
});
konu({ id: 'h3-6-2', sinif: 3, ders: 'hay', birim: 5, ad: 'Çevremizdeki kurumlar', cikti: 'HB.3.6.1',
  bolumler: ['Kurumlar', 'Kim çalışır', 'Nereye başvururuz'],
  turler: ['h3Kurum', 'h3Dy4'], bolumTur: [['h3Kurum'], ['h3Kurum'], ['h3Kurum', 'h3Dy4']],
  sahneler: [
    sResim(0, 'Kurumlar', [
      ['Okul eğitim verir.', '🏫', 'Okul', 'Eğitim'],
      ['Hastane sağlık hizmeti verir.', '🏥', 'Hastane', 'Sağlık'],
      ['Belediye şehrin düzenine bakar.', '🏛️', 'Belediye', 'Düzen'],
      ['İtfaiye yangınları söndürür.', '🚒', 'İtfaiye', 'Güvenlik']
    ], ['Kurumlar toplumun ihtiyaçlarını karşılar.', 'Kurumlar']),
    sKart(1, 'Kim çalışır', [
      ['Okulda', 'Öğretmen, müdür ve memurlar çalışır.'],
      ['Hastanede', 'Doktor, hemşire ve teknisyen çalışır.'],
      ['İtfaiyede', 'İtfaiyeciler görev yapar.'],
      ['Emniyette', 'Polis memurları görev yapar.']
    ], ['Her kurumda farklı meslekler görev yapar.', 'Kim çalışır']),
    sIki(2, 'Nereye başvururuz?', 'Hastane', 'Belediye', [
      ['Doğru kurumu seçelim.', null, null, 'Doğru adres'],
      ['Ateşimiz çıktı.', 0, 'Ateş'],
      ['Sokak lambası yanmıyor.', 1, 'Lamba'],
      ['Ayağımız burkuldu.', 0, 'Burkulma'],
      ['Parktaki salıncak kırık.', 1, 'Salıncak'],
      ['Aşı olmamız gerekiyor.', 0, 'Aşı'],
      ['Çöpler toplanmamış.', 1, 'Çöp']
    ], ['Her sorun için doğru kuruma başvururuz.', 'Nereye başvururuz'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(H3_KURUM).slice(0, 5);
    return [{ yonerge: 'Kurumu görevi ile eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
