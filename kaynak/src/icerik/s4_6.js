/* ===== 4. sınıf Sosyal Bilgiler · yeni veri ve soru türleri ===== */
const S4_DUYGU = [
  ['sevinç', 'Güzel bir olay yaşadığımızda hissettiğimiz duygudur.', 'Sınıfça başardığımızda seviniriz.'],
  ['üzüntü', 'İstemediğimiz bir şey olduğunda hissettiğimiz duygudur.', 'Oyuncağımız kırılınca üzülürüz.'],
  ['öfke', 'Haksızlığa uğradığımızda yükselen duygudur.', 'Öfkelenince derin nefes almak gerekir.'],
  ['korku', 'Tehlike sezdiğimizde hissettiğimiz duygudur.', 'Karanlıkta korkmak doğaldır.'],
  ['heyecan', 'Beklediğimiz güzel bir şey yaklaşınca duyulur.', 'Bayram sabahı heyecanlanırız.'],
  ['utanma', 'Yanlış yaptığımızı düşününce hissedilir.', 'Özür dilemek utanmayı hafifletir.'],
  ['gurur', 'Emeğimizin karşılığını görünce duyulur.', 'Bayrağımız göndere çekilince gurur duyarız.'],
  ['kaygı', 'Olacakları bilmediğimizde duyulan tedirginliktir.', 'Sınav öncesi kaygı duyulabilir.']
];
const S4_FARK = [
  ['ilgi alanı', 'Kimimiz resim, kimimiz futbol sever.'],
  ['yetenek', 'Kimimiz iyi şarkı söyler, kimimiz iyi koşar.'],
  ['dış görünüş', 'Boyumuz, saç ve göz rengimiz farklı olabilir.'],
  ['öğrenme biçimi', 'Kimimiz görerek, kimimiz dinleyerek daha iyi öğrenir.'],
  ['duygu tepkisi', 'Aynı olaya herkes aynı tepkiyi vermez.'],
  ['beslenme alışkanlığı', 'Herkesin sevdiği yemek farklıdır.']
];
const S4_GRUP = [
  ['aile', 'En küçük toplumsal gruptur.', 'grup'],
  ['sınıf', 'Birlikte öğrendiğimiz arkadaş grubudur.', 'grup'],
  ['takım', 'Ortak amaç için bir araya gelen gruptur.', 'grup'],
  ['okul', 'Eğitim veren kurumdur.', 'kurum'],
  ['hastane', 'Sağlık hizmeti veren kurumdur.', 'kurum'],
  ['belediye', 'Şehrin hizmetlerini yürüten kurumdur.', 'kurum'],
  ['Kızılay', 'İhtiyaç sahiplerine yardım eden kuruluştur.', 'sivil toplum kuruluşu'],
  ['TEMA Vakfı', 'Toprağı ve ormanı korumak için çalışır.', 'sivil toplum kuruluşu'],
  ['AKUT', 'Afetlerde arama kurtarma yapar.', 'sivil toplum kuruluşu'],
  ['LÖSEV', 'Lösemili çocuklara destek olur.', 'sivil toplum kuruluşu']
];
const S4_ATA_OZ = [
  ['vatanseverlik', 'Atatürk ömrünü vatanı için harcamıştır.'],
  ['ileri görüşlülük', 'Yıllar sonrasını önceden görüp planlamıştır.'],
  ['çok yönlülük', 'Askerlik, siyaset, eğitim ve sanatla ilgilenmiştir.'],
  ['kararlılık', 'Doğru bildiği işten vazgeçmemiştir.'],
  ['bilimsellik', '"Hayatta en hakiki mürşit ilimdir." demiştir.'],
  ['açık sözlülük', 'Düşüncelerini açıkça söylemiştir.'],
  ['sabır', 'Zorluklar karşısında sabırla çalışmıştır.'],
  ['liderlik', 'Milletini birlikte hareket ettirmeyi başarmıştır.']
];
const S4_ATA_HAYAT = [
  ['1881', 'Selanik\u2019te doğdu.'], ['1893', 'Askerî Rüştiye\u2019ye girdi ve "Kemal" adını aldı.'],
  ['1905', 'Harp Akademisi\u2019ni kurmay yüzbaşı olarak bitirdi.'], ['1915', 'Çanakkale\u2019de büyük başarı kazandı.'],
  ['1919', 'Samsun\u2019a çıkarak Millî Mücadele\u2019yi başlattı.'], ['1921', 'Sakarya Zaferi sonrası "Gazi" unvanını aldı.'],
  ['1923', 'Cumhuriyet\u2019i ilan etti ve ilk cumhurbaşkanı oldu.'], ['1934', '"Atatürk" soyadını aldı.']
];
const S4_SOZLU = [
  ['atasözü', 'Uzun deneyimlerden doğan kısa, özlü sözlerdir.', 'Damlaya damlaya göl olur.'],
  ['deyim', 'Anlatımı güzelleştiren kalıplaşmış sözlerdir.', 'Ağzı kulaklarına varmak'],
  ['masal', 'Olağanüstü olayların anlatıldığı ürünlerdir.', 'Keloğlan masalları'],
  ['destan', 'Kahramanlık olaylarını anlatan uzun ürünlerdir.', 'Oğuz Kağan Destanı'],
  ['bilmece', 'Bir şeyi buldurmaya yönelik sorulardır.', 'Küçük bir kutu, içi dolu altın.'],
  ['tekerleme', 'Söylemesi güç, kafiyeli eğlenceli sözlerdir.', 'Bir berber bir berbere...'],
  ['ninni', 'Bebekleri uyutmak için söylenen türkülerdir.', 'Dandini dandini dastana'],
  ['türkü', 'Halkın ortak duygularını anlatan ezgilerdir.', 'Uzun hava ve kırık hava']
];
const S4_SANAT = [
  ['ebru', 'Su üzerine boya ile desen yapma sanatıdır.'],
  ['hat', 'Güzel yazı yazma sanatıdır.'],
  ['çini', 'Toprak üzerine renkli desen işleme sanatıdır.'],
  ['tezhip', 'Kitap sayfalarını altın yaldızla süsleme sanatıdır.'],
  ['halı dokuma', 'İplikleri düğümleyerek halı üretme sanatıdır.'],
  ['bakır işlemeciliği', 'Bakır kapları dövüp süsleme sanatıdır.'],
  ['gölge oyunu', 'Karagöz ve Hacivat ile yapılan perde oyunudur.'],
  ['âşıklık geleneği', 'Saz eşliğinde şiir söyleme geleneğidir.']
];
const S4_OYUN = [
  ['yağ satarım bal satarım', 'Çocuklar halka olur, ebe mendili birinin arkasına bırakır.'],
  ['körebe', 'Gözü bağlı ebe arkadaşlarını yakalamaya çalışır.'],
  ['mendil kapmaca', 'İki takım, ortadaki mendili kapmaya çalışır.'],
  ['seksek', 'Yere çizilen kutularda tek ayakla zıplanır.'],
  ['beş taş', 'Beş küçük taşla el becerisi gerektiren oyundur.'],
  ['saklambaç', 'Ebe sayarken diğerleri saklanır.'],
  ['cirit', 'At üstünde değnek atılan geleneksel sporumuzdur.'],
  ['yağlı güreş', 'Kırkpınar\u2019da yapılan geleneksel güreşimizdir.']
];
const S4_YERSEKLI = [
  ['dağ', 'Çevresine göre çok yüksek yer şeklidir.', 'Ağrı Dağı'],
  ['ova', 'Düz ve alçak, tarıma elverişli alandır.', 'Çukurova'],
  ['plato', 'Akarsularla yarılmış yüksek düzlüktür.', 'Cumra Platosu'],
  ['vadi', 'Akarsuyun açtığı uzun çukurluktur.', 'Göksu Vadisi'],
  ['göl', 'Karayla çevrili su birikintisidir.', 'Van Gölü'],
  ['akarsu', 'Yatağında sürekli akan sudur.', 'Kızılırmak'],
  ['yarımada', 'Üç yanı suyla çevrili karadır.', 'Kapıdağ Yarımadası'],
  ['delta', 'Akarsuyun denize taşıdığı toprakla oluşan ovadır.', 'Çukurova deltası']
];
const S4_IKLIM = [
  ['Karadeniz iklimi', 'Her mevsim yağışlıdır, yazlar serin geçer.', 'gür ormanlar, çay ve fındık'],
  ['Akdeniz iklimi', 'Yazları sıcak ve kurak, kışları ılık ve yağışlıdır.', 'zeytin, narenciye'],
  ['Karasal iklim', 'Yazları sıcak, kışları çok soğuk ve kar yağışlıdır.', 'bozkır, tahıl'],
  ['Marmara iklimi', 'Karadeniz ve Akdeniz ikliminin arasında geçiş gösterir.', 'ayçiçeği, bağcılık']
];
const S4_HAVA = [
  ['sıcaklık', 'Havanın ne kadar sıcak olduğunu gösterir.', 'termometre'],
  ['yağış', 'Yağmur, kar, dolu biçiminde düşen sudur.', 'plüviyometre'],
  ['rüzgâr', 'Havanın yatay hareketidir.', 'anemometre'],
  ['nem', 'Havadaki su buharı miktarıdır.', 'higrometre'],
  ['basınç', 'Havanın yeryüzüne yaptığı ağırlıktır.', 'barometre']
];
const S4_CEVRE = [
  ['hava kirliliği', 'Fabrika ve araç dumanıyla oluşur.', 'Toplu taşıma kullanmak'],
  ['su kirliliği', 'Atıkların sulara karışmasıyla oluşur.', 'Atıkları arıtmak'],
  ['toprak kirliliği', 'Çöp ve kimyasalların toprağa karışmasıdır.', 'Çöpleri ayrıştırmak'],
  ['gürültü kirliliği', 'Yüksek ses insanı rahatsız eder.', 'Korna çalmamak'],
  ['erozyon', 'Toprağın su ve rüzgârla taşınmasıdır.', 'Ağaç dikmek'],
  ['küresel ısınma', 'Dünyanın ortalama sıcaklığının artmasıdır.', 'Enerji tasarrufu yapmak']
];
const S4_EKONOMI = [
  ['tarım', 'Toprağı işleyerek ürün yetiştirmedir.', 'çiftçi'],
  ['hayvancılık', 'Hayvan yetiştirip ürün elde etmedir.', 'besici'],
  ['sanayi', 'Ham maddeyi fabrikada işlemedir.', 'işçi'],
  ['madencilik', 'Yer altından maden çıkarmadır.', 'madenci'],
  ['ticaret', 'Ürünlerin alınıp satılmasıdır.', 'tüccar'],
  ['turizm', 'Gezi ve konaklama hizmetleridir.', 'rehber'],
  ['ulaştırma', 'İnsan ve yükün taşınmasıdır.', 'şoför'],
  ['balıkçılık', 'Sulardan balık elde etmedir.', 'balıkçı']
];
const S4_INTERNET = [
  ['şifreni kimseyle paylaşma', 'Şifre, evin anahtarı gibidir.'],
  ['tanımadığın kişiyle konuşma', 'İnternette herkes göründüğü gibi olmayabilir.'],
  ['kişisel bilgini yazma', 'Adres ve telefon bilgisi paylaşılmaz.'],
  ['rahatsız olunca büyüğüne söyle', 'Kötü bir durumda hemen yardım istenir.'],
  ['ekran süreni sınırla', 'Uzun süre ekrana bakmak göz ve uyku sağlığını bozar.'],
  ['doğruluğunu araştır', 'İnternetteki her bilgi doğru değildir.']
];
const S4_TASARRUF = [
  ['su tasarrufu', 'Dişini fırçalarken musluğu kapat.'],
  ['elektrik tasarrufu', 'Çıkarken ışıkları söndür.'],
  ['kâğıt tasarrufu', 'Kâğıdın iki yüzünü de kullan.'],
  ['para tasarrufu', 'Harçlığının bir kısmını biriktir.'],
  ['yemek israfını önleme', 'Tabağına yiyebileceğin kadar al.'],
  ['bütçe yapma', 'Gelir ve giderini yazarak planla.']
];
const S4_DEMOKRASI = [
  ['seçim', 'Halkın yöneticilerini oyla belirlemesidir.'],
  ['oy', 'Seçimde kullanılan tercihtir.'],
  ['sandık', 'Oyların atıldığı kapalı kutudur.'],
  ['aday', 'Seçilmek için başvuran kişidir.'],
  ['çoğunluk', 'En çok oyu alan tarafın kazanmasıdır.'],
  ['azınlığın hakkı', 'Kazanamayanların da görüşüne saygı gösterilir.'],
  ['uzlaşma', 'Farklı görüşlerin ortak noktada buluşmasıdır.'],
  ['eşitlik', 'Herkesin oyu eşit değerdedir.']
];

turEkle('s4Duygu', 'SOS.4.1.1', function (r) {
  const x = r.pick(S4_DUYGU), y = tekilAl(r.shuffle(S4_DUYGU.filter(function (d) { return d[1] !== x[1]; })).map(function (d) { return d[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" duygusu ne zaman hissedilir?', gk: 's4dg|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + ' ' + x[2], uzun: true };
});
turEkle('s4Grup', 'SOS.4.1.3', function (r) {
  const x = r.pick(S4_GRUP), y = tekilAl(r.shuffle(S4_GRUP.filter(function (g) { return g[1] !== x[1]; })).map(function (g) { return g[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0] + ' ne yapar?', gk: 's4gr|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ' bir ' + trDir(x[2]) + '. ' + x[1], uzun: true };
});
turEkle('s4AtaOzellik', 'SOS.4.2.1', function (r) {
  const x = r.pick(S4_ATA_OZ), y = tekilAl(r.shuffle(S4_ATA_OZ.filter(function (a) { return a[1] !== x[1]; })).map(function (a) { return a[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: 'Atatürk\u2019ün "' + x[0] + '" özelliği hangi davranışında görülür?', gk: 's4ao|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1], uzun: true };
});
turEkle('s4AtaYil', 'SOS.4.2.1', function (r) {
  const x = r.pick(S4_ATA_HAYAT), y = tekilAl(r.shuffle(S4_ATA_HAYAT.filter(function (a) { return a[1] !== x[1]; })).map(function (a) { return a[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: 'Atatürk\u2019ün hayatında ' + x[0] + ' yılında ne olmuştur?', gk: 's4ay|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1], uzun: true };
});
turEkle('s4Sozlu', 'SOS.4.2.2', function (r) {
  const x = r.pick(S4_SOZLU), y = tekilAl(r.shuffle(S4_SOZLU.filter(function (s2) { return s2[1] !== x[1]; })).map(function (s2) { return s2[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" nedir?', gk: 's4sz|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + ' Örnek: ' + x[2], uzun: true };
});
turEkle('s4Sanat', 'SOS.4.2.3', function (r) {
  const x = r.pick(S4_SANAT), y = tekilAl(r.shuffle(S4_SANAT.filter(function (a) { return a[1] !== x[1]; })).map(function (a) { return a[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: 'Geleneksel sanatlarımızdan "' + x[0] + '" nedir?', gk: 's4sn|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] };
});
turEkle('s4Oyun', 'SOS.4.2.2', function (r) {
  const x = r.pick(S4_OYUN), y = tekilAl(r.shuffle(S4_OYUN.filter(function (o) { return o[1] !== x[1]; })).map(function (o) { return o[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: 'Geleneksel oyunlarımızdan "' + x[0] + '" nasıl oynanır?', gk: 's4oy|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1], uzun: true };
});
turEkle('s4YerSekli', 'SOS.4.3.1', function (r) {
  const x = r.pick(S4_YERSEKLI), y = tekilAl(r.shuffle(S4_YERSEKLI.filter(function (v) { return v[1] !== x[1]; })).map(function (v) { return v[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' nedir?', gk: 's4ys|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + ' Örnek: ' + x[2] };
});
turEkle('s4Iklim', 'SOS.4.3.2', function (r) {
  const x = r.pick(S4_IKLIM), y = tekilAl(r.shuffle(S4_IKLIM.filter(function (i) { return i[1] !== x[1]; })).map(function (i) { return i[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0] + trEk(x[0], 'in') + ' özelliği nedir?', gk: 's4ik|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + ' Yetişen ürünler: ' + x[2], uzun: true };
});
turEkle('s4HavaOlcu', 'SOS.4.3.2', function (r) {
  const x = r.pick(S4_HAVA), y = tekilAl(r.shuffle(S4_HAVA.filter(function (h) { return h[2] !== x[2]; })).map(function (h) { return h[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' hangi araçla ölçülür?', gk: 's4ho|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + ' ' + x[2] + ' ile ölçülür.' };
});
turEkle('s4Cevre', 'SOS.4.3.3', function (r) {
  const x = r.pick(S4_CEVRE), y = tekilAl(r.shuffle(S4_CEVRE.filter(function (c) { return c[2] !== x[2]; })).map(function (c) { return c[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' için hangisi çözümdür?', gk: 's4cv|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + ' Çözüm: ' + x[2], uzun: true };
});
turEkle('s4Ekonomi', 'SOS.4.5.1', function (r) {
  const x = r.pick(S4_EKONOMI), y = tekilAl(r.shuffle(S4_EKONOMI.filter(function (e) { return e[1] !== x[1]; })).map(function (e) { return e[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ne demektir?', gk: 's4ek|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + ' Bu işi ' + x[2] + ' yapar.' };
});
turEkle('s4Internet', 'SOS.4.4.3', function (r) {
  const x = r.pick(S4_INTERNET), y = tekilAl(r.shuffle(S4_INTERNET.filter(function (i) { return i[1] !== x[1]; })).map(function (i) { return i[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: 'İnternette "' + x[0] + '" kuralı neden önemlidir?', gk: 's4in|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1], uzun: true };
});
turEkle('s4Tasarruf', 'SOS.4.5.3', function (r) {
  const x = r.pick(S4_TASARRUF), y = tekilAl(r.shuffle(S4_TASARRUF.filter(function (t) { return t[1] !== x[1]; })).map(function (t) { return t[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' için ne yapmalıyız?', gk: 's4ts|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] };
});
turEkle('s4Demokrasi', 'SOS.4.6.1', function (r) {
  const x = r.pick(S4_DEMOKRASI), y = tekilAl(r.shuffle(S4_DEMOKRASI.filter(function (d) { return d[1] !== x[1]; })).map(function (d) { return d[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: 'Demokraside "' + x[0] + '" ne demektir?', gk: 's4dm|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] };
});
turEkle('s4Fark', 'SOS.4.1.2', function (r) {
  const x = r.pick(S4_FARK), y = tekilAl(r.shuffle(S4_FARK.filter(function (f) { return f[1] !== x[1]; })).map(function (f) { return f[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: 'İnsanlar arasındaki "' + x[0] + '" farkına örnek hangisidir?', gk: 's4fk|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] };
});
soruDogruYanlis('s4Dy4', 'SOS.4.1.1', 'Birey ve toplum',
  ['Her çocuğun eğitim hakkı vardır.', 'Öfkelendiğimizde derin nefes almak bize iyi gelir.', 'İnsanların ilgi alanları birbirinden farklı olabilir.',
   'Sivil toplum kuruluşları gönüllülük esasına dayanır.', 'Demokraside herkesin oyu eşit değerdedir.', 'Atatürk 1881 yılında Selanik\u2019te doğmuştur.',
   'Erozyonu önlemek için ağaç dikilir.', 'Karadeniz ikliminde her mevsim yağış görülür.'],
  ['Sadece büyüklerin hakları vardır.', 'Öfkelenince bağırmak doğru bir davranıştır.', 'Herkesin ilgi alanı aynıdır.',
   'Sivil toplum kuruluşları devlet kurumudur.', 'Seçimde zenginlerin oyu daha değerlidir.', 'Atatürk Ankara\u2019da doğmuştur.',
   'Erozyonu önlemek için ağaçlar kesilir.', 'Akdeniz ikliminde yazlar yağışlı geçer.']);
