/* ===== 3. sınıf Türkçe · 1. Tema (3): nokta, soru işareti, ünlem; sözcüğün anlamını tahmin ve sözlük; dinleme ve konuşma kuralları ===== */

/* ---------- t3-1-5 Nokta, soru işareti, ünlem işareti ---------- */
/* [cümle (sonundaki işaret olmadan), işaret, ünlem için duygu] */
const NK_CUMLE = [
  ['Bugün okula yürüyerek gittim', '.'], ['Annem akşam yemeği için çorba pişirdi', '.'], ['Kitabımı çantama koydum', '.'], ['Kuşlar sonbaharda sıcak ülkelere göç eder', '.'], ['Dedem bahçeye iki fidan dikti', '.'],
  ['Yarın sınıfça müzeye gideceğiz', '.'], ['Kardeşim dişlerini fırçalıyor', '.'], ['Kütüphaneden iki kitap aldım', '.'], ['Arılar çiçeklerden bal özü toplar', '.'], ['Ödevimi bitirince parka çıkacağım', '.'],
  ['Bayrağımız göndere çekildi', '.'], ['Öğretmenimiz tahtaya bir şiir yazdı', '.'], ['Su içmek sağlığımız için çok önemlidir', '.'], ['Bugün hava bulutlu', '.'], ['Kedimiz pencerenin önünde uyuyor', '.'],
  ['Ninem bana masal anlattı', '.'], ['Kâğıtları geri dönüşüm kutusuna attık', '.'], ['Elif simidini arkadaşıyla paylaştı', '.'], ['Otobüs durağa yaklaşıyor', '.'], ['Dişlerimizi günde iki kez fırçalarız', '.'],
  ['Bu kitabı kim yazdı', '?'], ['Okula nasıl geliyorsun', '?'], ['Yarın hava yağmurlu mu olacak', '?'], ['Kalemini nerede unuttun', '?'], ['Teneffüste ne oynayacağız', '?'],
  ['Kaç yaşındasın', '?'], ['En sevdiğin renk hangisi', '?'], ['Ödevini yaptın mı', '?'], ['Bu akşam bize gelir misin', '?'], ['Tatil ne zaman başlıyor', '?'],
  ['Kütüphane saat kaçta açılıyor', '?'], ['Niçin geç kaldın', '?'], ['Bu çanta senin mi', '?'], ['Hangi kitabı okuyorsun', '?'], ['Dedenler nerede yaşıyor', '?'],
  ['Sınıfınızda kaç öğrenci var', '?'], ['Bana yardım eder misin', '?'], ['Kahvaltıda ne yedin', '?'], ['Bayrağımızda hangi renkler var', '?'], ['Kim pencereyi açtı', '?'],
  ['Yaşasın, kar yağıyor', '!', 'sevinç'], ['Eyvah, servisi kaçırdım', '!', 'telaş ve üzüntü'], ['İmdat, kedi ağaçta kaldı', '!', 'korku ve yardım isteği'], ['Dur, karşıya geçme', '!', 'uyarı'], ['Aferin, çok güzel okudun', '!', 'beğenme ve övgü'],
  ['Ah, parmağım acıdı', '!', 'acı'], ['Hey, buraya bakın', '!', 'seslenme'], ['Ne güzel bir resim yapmışsın', '!', 'beğenme ve övgü'], ['Yaşasın, tatil başladı', '!', 'sevinç'], ['Dikkat, zemin kaygan', '!', 'uyarı'],
  ['Hayret, kar mayısta yağdı', '!', 'şaşkınlık'], ['Oley, maçı kazandık', '!', 'sevinç'], ['Eyvah, süt taştı', '!', 'telaş ve üzüntü'], ['Vay, ne kadar büyük bir balık', '!', 'şaşkınlık'], ['Sakın ateşe dokunma', '!', 'uyarı'],
  ['Of, çok yoruldum', '!', 'yorgunluk ve bıkkınlık'], ['Yaşasın, dedemler geliyor', '!', 'sevinç'], ['Aman, dikkat et', '!', 'uyarı']
];
const NK_AD = { '.': 'Nokta (.)', '?': 'Soru işareti (?)', '!': 'Ünlem işareti (!)' };
const NK_NEDEN = { '.': 'Bu cümle bir düşünceyi, bir bilgiyi bildiriyor; tamamlanmış cümlelerin sonuna nokta konur.', '?': 'Bu cümle bir şey soruyor; soru cümlelerinin sonuna soru işareti konur.', '!': 'Bu cümle sevinç, korku, şaşkınlık ya da uyarı gibi güçlü bir duygu bildiriyor; sonuna ünlem işareti konur.' };
turEkle('nkSon', 'T.Y.3.3', function (r) {
  const x = r.pick(NK_CUMLE), s = secenekKur(r, NK_AD[x[1]], ['.', '?', '!'].filter(function (k) { return k !== x[1]; }).map(function (k) { return NK_AD[k]; }).concat(['Virgül (,)']));
  return okumaEkle({ q: 'Bu cümlenin sonuna hangi noktalama işareti konmalıdır?', gk: x[0], opts: s.opts, ans: s.ans, why: NK_NEDEN[x[1]] + ' Doğrusu: ' + x[0] + x[1] }, x[0] + ' ( )');
});
turEkle('nkHangi', 'T.Y.3.3', function (r) {
  const isaret = r.pick(['?', '!', '.']), d = r.pick(NK_CUMLE.filter(function (x) { return x[1] === isaret; })), y = r.shuffle(NK_CUMLE.filter(function (x) { return x[1] !== isaret; })).slice(0, 3), s = secenekKur(r, d[0], y.map(function (x) { return x[0]; }));
  return { q: 'Aşağıdaki cümlelerden hangisinin sonuna ' + { '?': 'soru işareti', '!': 'ünlem işareti', '.': 'nokta' }[isaret] + ' konmalıdır? (Cümlelerin sonundaki işaretler yazılmamıştır.)', gk: d[0] + isaret, opts: s.opts, ans: s.ans, uzun: true, why: NK_NEDEN[isaret] + ' Doğrusu: ' + d[0] + isaret };
});
turEkle('nkYanlis', 'T.Y.3.3', function (r) {
  const y = r.pick(NK_CUMLE), yi = r.pick(['.', '?', '!'].filter(function (k) { return k !== y[1] && !(y[1] === '!' && k === '.'); })), d = r.shuffle(NK_CUMLE.filter(function (x) { return x !== y; })).slice(0, 3), s = secenekKur(r, y[0] + yi, d.map(function (x) { return x[0] + x[1]; }));
  return { q: 'Aşağıdaki cümlelerden hangisinin sonundaki noktalama işareti yanlıştır?', gk: y[0] + yi, opts: s.opts, ans: s.ans, uzun: true, why: 'Yanlış yazılan: "' + y[0] + yi + '" ' + NK_NEDEN[y[1]] + ' Doğrusu: ' + y[0] + y[1] };
});
turEkle('nkDuygu', 'T.O.3.1', function (r) {
  const l = NK_CUMLE.filter(function (x) { return x[2]; }), x = r.pick(l), hepsi2 = []; l.forEach(function (k) { if (hepsi2.indexOf(k[2]) < 0) hepsi2.push(k[2]); });
  const s = secenekKur(r, trBuyuk(x[2]), hepsi2.filter(function (k) { return k !== x[2]; }).map(trBuyuk));
  return okumaEkle({ q: 'Bu cümledeki ünlem işareti hangi duyguyu ya da durumu bildirir?', gk: x[0], opts: s.opts, ans: s.ans, why: '"' + x[0] + '!" cümlesi ' + x[2] + ' bildiriyor. Ünlem işaretini görünce cümleyi bu duyguyu hissettirerek okuruz.' }, x[0] + '!');
});
soruTr('nkNokta', 'T.Y.3.3', [
  ['"3. sınıf" yazısındaki nokta hangi görevde kullanılmıştır?', 'Sayının sıra bildirdiğini gösterir (üçüncü).', ['Cümlenin bittiğini gösterir.', 'Bir soru sorulduğunu gösterir.', 'Sözcüğün kısaltıldığını gösterir.'], 'Sayılardan sonra konan nokta sıra bildirir: 3. sınıf = üçüncü sınıf.'],
  ['"Dr. Ayşe Kaya" yazısındaki nokta hangi görevde kullanılmıştır?', 'Kısaltmanın sonuna konmuştur (Doktor).', ['Sıra bildirir.', 'Cümlenin bittiğini gösterir.', 'Saati gösterir.'], 'Bazı kısaltmaların sonuna nokta konur: Dr. (Doktor), Prof. (Profesör).'],
  ['"29.10.1923" yazısındaki noktalar hangi görevde kullanılmıştır?', 'Tarihte gün, ay ve yılı birbirinden ayırır.', ['Cümleleri ayırır.', 'Sıra bildirir.', 'Soru sorar.'], 'Tarihler yazılırken gün, ay ve yıl arasına nokta konur.'],
  ['"Tören 09.30\'da başlayacak." cümlesindeki nokta hangi görevde kullanılmıştır?', 'Saat ile dakikayı birbirinden ayırır.', ['Cümlenin bittiğini gösterir.', 'Sıra bildirir.', 'Kısaltma yapıldığını gösterir.'], 'Saat ve dakika arasına nokta konur: 09.30.'],
  ['"Yarışmada 2. olduk." cümlesinde "2." nasıl okunur?', 'İkinci', ['İki', 'İkişer', 'İki nokta'], 'Sayıdan sonra gelen nokta "-inci" ekinin yerini tutar: 2. = ikinci.'],
  ['Aşağıdakilerin hangisinde nokta, cümlenin bittiğini göstermek için kullanılmıştır?', 'Kardeşim uyuyor.', ['4. kat', 'Prof. Aziz Sancar', '12.03.1921'], '"Kardeşim uyuyor." tamamlanmış bir cümledir; sonundaki nokta cümlenin bittiğini gösterir.'],
  ['Aşağıdakilerin hangisinde nokta sıra bildirmek için kullanılmıştır?', '5. soruyu çözdüm.', ['Saat 08.15 oldu.', 'Dr. Can geldi.', 'Yağmur yağıyor.'], '"5. soru" beşinci soru demektir; nokta sıra bildirir.'],
  ['Aşağıdakilerin hangisinde nokta kısaltma için kullanılmıştır?', 'Av. Selin Demir', ['3. gün', '18.03.1915', 'Kuşlar uçtu.'], '"Av." avukat sözcüğünün kısaltmasıdır.'],
  ['"23.04.1920" tarihi nasıl okunur?', 'Yirmi üç Nisan bin dokuz yüz yirmi', ['Yirmi üç nokta dört nokta bin dokuz yüz yirmi', 'Yirmi üçüncü dördüncü', 'Nisan yirmi üç'], 'Tarihte noktalar gün, ay ve yılı ayırır: 23 Nisan 1920.'],
  ['Hangi cümlede soru işareti yerine nokta konmalıdır?', 'Bugün hava çok güzel?', ['Adın ne?', 'Okula geldin mi?', 'Saat kaç?'], '"Bugün hava çok güzel" bir soru değil, bilgi veren bir cümledir; sonuna nokta konur.']
]);
soruDogruYanlis('nkOku', 'T.O.3.1', 'Noktalama işaretlerine dikkat ederek okuma', [
  'Noktayı gördüğümüzde kısa bir süre durup nefes alırız.', 'Soru işaretini gördüğümüzde cümleyi soru sorar gibi okuruz.', 'Ünlem işaretli cümleleri duyguyu hissettirerek okuruz.', 'Noktalama işaretleri yazının doğru anlaşılmasını sağlar.', 'Tamamlanmış cümlelerin sonuna nokta konur.', 'Soru cümlelerinin sonuna soru işareti konur.', 'Sevinç, korku, şaşkınlık bildiren cümlelerin sonuna ünlem işareti konur.'
], [
  ['Okurken noktalama işaretlerine dikkat etmeye gerek yoktur.', 'Noktalama işaretleri nerede duracağımızı ve sesimizi nasıl kullanacağımızı gösterir.'], ['Soru cümlelerinin sonuna nokta konur.', 'Soru cümlelerinin sonuna soru işareti konur.'], ['Ünlem işareti yalnızca korku bildirir.', 'Ünlem işareti sevinç, şaşkınlık, acı, uyarı gibi duyguları da bildirir.'],
  ['Noktayı gördüğümüzde hiç durmadan okumaya devam ederiz.', 'Noktada kısa bir süre dururuz.'], ['Bir cümlenin sonuna hiçbir işaret konmaz.', 'Her cümlenin sonuna nokta, soru işareti ya da ünlem işareti konur.']
]);
konu({ id: 't3-1-5', sinif: 3, ders: 'tur', birim: 0, ad: 'Nokta, soru işareti ve ünlem işareti', cikti: 'T.Y.3.3 · T.O.3.1',
  bolumler: ['Nokta', 'Soru işareti', 'Ünlem işareti'],
  sahneler: [
    sOrnek(0, 'Nokta ( . )', [
      ['Merhaba! Yazarken cümlelerimizin sonuna küçük işaretler koyarız. Bunlara noktalama işaretleri denir. İlki nokta.', 'Bugün okula yürüyerek gittim*.*', 'Tamamlanmış cümlenin sonuna nokta konur.', 'Merhaba! Tamamlanmış cümlenin sonuna nokta konur.'],
      ['Sayılardan sonra konan nokta sıra bildirir. Üçüncü sınıf yerine üç nokta sınıf yazarız.', '3*.* sınıf, 2*.* kat, 5*.* soru', 'Sıra bildirir: üçüncü, ikinci, beşinci'],
      ['Bazı kısaltmaların sonuna da nokta konur.', 'Dr*.* Ayşe Kaya, Prof*.* Aziz Sancar', 'Kısaltmalarda: Dr. (Doktor), Prof. (Profesör)'],
      ['Tarihlerde ve saatlerde de nokta kullanırız.', '29*.*10*.*1923 · saat 09*.*30', 'Tarih ve saat yazarken']
    ], ['Okurken noktayı görünce kısa bir süre dururuz.', 'Nokta: dur ve nefes al']),
    sOrnek(1, 'Soru işareti ( ? )', [
      ['Bir şey sorduğumuz cümlelerin sonuna soru işareti koyarız.', 'Bu kitabı kim yazdı*?*', 'Soru bildiren cümlenin sonuna konur.'],
      ['Kim, ne, nerede, ne zaman, nasıl, niçin, kaç, hangi gibi sözcükler soru sorar.', 'Tatil ne zaman başlıyor*?*', 'Soru sözcükleri: kim, ne, nerede, ne zaman, nasıl…'],
      ['Mı, mi, mu, mü ekleri de cümleyi soru cümlesi yapar.', 'Ödevini yaptın *mı?*', 'mı, mi, mu, mü: soru anlamı katar.'],
      ['Soru işaretli cümleleri okurken sesimizi soru sorar gibi kullanırız.', 'Bana yardım eder misin*?*', 'Okurken ses soru sorar gibi yükselir.']
    ], ['Soru cümlelerinin sonuna soru işareti konur.', 'Soru soruyorsan: ?']),
    sOrnek(2, 'Ünlem işareti ( ! )', [
      ['Sevinç, korku, şaşkınlık gibi güçlü duyguları anlatan cümlelerin sonuna ünlem işareti koyarız.', 'Yaşasın, kar yağıyor*!*', 'Sevinç'],
      ['Uyarı bildiren cümlelerde de ünlem kullanılır.', 'Dur, karşıya geçme*!*', 'Uyarı'],
      ['Birine seslenirken de ünlem işareti koyarız.', 'Hey, buraya bakın*!*', 'Seslenme'],
      ['Ünlemli cümleleri okurken o duyguyu sesimizle hissettiririz.', 'Eyvah, servisi kaçırdım*!*', 'Telaş ve üzüntü']
    ], ['Güçlü duygu, uyarı ya da seslenme varsa ünlem işareti konur.', 'Duygu, uyarı, seslenme: !']),
    sIki(2, 'Hangi işaret?', 'Cümle', 'İşaret', [
      ['Şimdi üç işareti karşılaştıralım. Kedimiz uyuyor. Bu cümle bir bilgi veriyor.', 0, 'Kedimiz uyuyor'],
      ['Sonuna nokta konur.', 1, 'Nokta ( . )'],
      ['Kedimiz nerede. Bu cümle bir şey soruyor.', 0, 'Kedimiz nerede'],
      ['Sonuna soru işareti konur.', 1, 'Soru işareti ( ? )'],
      ['Eyvah, kedimiz kaçtı. Bu cümlede telaş var.', 0, 'Eyvah, kedimiz kaçtı'],
      ['Sonuna ünlem işareti konur.', 1, 'Ünlem işareti ( ! )']
    ], ['Cümle ne yapıyor: bildiriyor mu, soruyor mu, duygu mu anlatıyor?', 'Bildirir: . · Sorar: ? · Duygu: !']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Tamamlanmış cümlelerin sonuna nokta konur.', 'Nokta: cümle bitti.', 'Tamamlanmış cümlelerin sonuna nokta konur.'],
      ['Nokta ayrıca sıra bildirir, kısaltmalarda, tarih ve saatlerde kullanılır.', 'Nokta: 3. sınıf · Dr. · 29.10.1923 · 09.30'],
      ['Soru cümlelerinin sonuna soru işareti konur.', 'Soru işareti: soru soruyorum.'],
      ['Güçlü duygu, uyarı ve seslenme bildiren cümlelerin sonuna ünlem işareti konur.', 'Ünlem: sevinç, korku, şaşkınlık, uyarı']
    ])
  ],
  dene: deneSoru(['nkSon', 'nkHangi', 'nkDuygu', 'nkYanlis'], ['Cümleyi oku: sonuna hangi işaret gelmeli?', 'Şimdi doğru cümleyi sen bul.', 'Ünlem işareti hangi duyguyu anlatıyor?', 'Son tur: yanlış işareti yakala.']),
  turler: ['nkSon', 'nkHangi', 'nkYanlis', 'nkDuygu', 'nkNokta', 'nkOku'],
  bolumTur: [['nkNokta', 'nkSon'], ['nkHangi', 'nkOku'], ['nkDuygu', 'nkYanlis']]
});

/* ---------- t3-1-6 Sözcüğün anlamını tahmin edelim, sözlük kullanalım ---------- */
soruCumle('saTahmin', 'T.Y.3.2', [
  ['Komşumuz çok *cömert* biridir; bahçesindeki meyveleri bütün mahalleye dağıtır.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Elindekini başkalarıyla paylaşmayı seven', ['Hiçbir şeyini vermeyen', 'Çok konuşan', 'Erken yatan'], 'Meyvelerini herkese dağıttığına göre "cömert", eli açık, paylaşmayı seven demektir.'],
  ['Elif harçlığının bir kısmını kumbarasına atarak *tasarruf* ediyor.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Parayı ya da eşyayı dikkatli kullanıp biriktirme', ['Hepsini bir günde harcama', 'Ödünç verme', 'Kaybetme'], 'Parasını kumbaraya attığına göre "tasarruf", biriktirmek, tutumlu davranmak demektir.'],
  ['Yarışmayı kazanan Can hiç övünmedi; çok *mütevazı* bir çocuktur.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Alçak gönüllü, büyüklenmeyen', ['Kendini beğenen', 'Çok hızlı koşan', 'Unutkan'], 'Kazandığı hâlde övünmediğine göre "mütevazı", alçak gönüllü demektir.'],
  ['Annem kendi paltosunu almayıp bana mont aldı; çok *fedakâr* bir insandır.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Başkası için kendi isteğinden vazgeçebilen', ['Yalnızca kendini düşünen', 'Çok alışveriş yapan', 'Sürekli uyuyan'], 'Kendi isteğinden vazgeçip çocuğunu düşündüğüne göre "fedakâr" bu anlama gelir.'],
  ['Mert ödevini silip yeniden yazdı; defterini çok *özenli* kullanır.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Dikkatli ve düzenli', ['Dağınık', 'Hızlı', 'İsteksiz'], 'Beğenmediği yazıyı yeniden yazdığına göre "özenli", dikkatli ve düzenli demektir.'],
  ['Yaşlı teyzeye yerini veren çocuğa herkes *nazik* olduğunu söyledi.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Kibar, saygılı davranan', ['Kaba davranan', 'Çok uzun boylu', 'Yorgun'], 'Yer vermek kibar bir davranıştır; "nazik" kibar demektir.'],
  ['Duru resmi üç kez baştan yaptı ama *azim* gösterip bırakmadı.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Bir işi başarmak için kararlılıkla çalışma', ['Çabuk vazgeçme', 'Başkasından yardım isteme', 'İşi yarıda bırakma'], 'Bırakmadan yeniden denediğine göre "azim", kararlılık demektir.'],
  ['Yavru kuşun kanadı kırılmıştı. Zeynep ona *merhamet* edip yuva yaptı.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Acıma ve şefkat duygusu', ['Öfke duygusu', 'Kıskançlık duygusu', 'Korku duygusu'], 'Yaralı kuşa yardım ettiğine göre "merhamet", acıma ve şefkat demektir.'],
  ['Dedem verdiği sözü mutlaka tutar; herkes onun *dürüst* olduğunu bilir.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Doğru sözlü, güvenilir', ['Yalan söyleyen', 'Çok şaka yapan', 'Geç kalan'], 'Sözünü tuttuğuna göre "dürüst", doğru sözlü ve güvenilir demektir.'],
  ['Kardeşim karanlıktan korkuyordu ama *cesaret* edip odasına tek başına girdi.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Korkusunu yenip bir işi yapabilme gücü', ['Çok korkma', 'Ağlama', 'Uyuyakalma'], 'Korktuğu hâlde girdiğine göre "cesaret", korkuyu yenme gücüdür.'],
  ['Bahçıvan kurumuş dalları *budadı*; ağaç ilkbaharda daha gür yaprak açtı.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Ağacın fazla dallarını kesti', ['Ağacı kökünden söktü', 'Ağaca su verdi', 'Ağaca tırmandı'], 'Kuru dallardan söz edildiğine göre "budamak", fazla dalları kesmek demektir.'],
  ['Yolculuk çok uzun sürdü; eve vardığımızda hepimiz *bitkin* düşmüştük.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Çok yorgun', ['Çok neşeli', 'Çok aç', 'Çok temiz'], 'Uzun yolculuktan sonra insan yorulur; "bitkin", çok yorgun demektir.'],
  ['Öğretmenimiz şiiri *ezbere* okudu; kâğıda hiç bakmadı.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Aklında tutarak, yazıya bakmadan', ['Çok yavaş', 'Yanlış', 'Sessizce'], 'Kâğıda bakmadığına göre "ezbere", akılda tutarak demektir.'],
  ['Dere yağmurlardan sonra *coştu*; suları köprünün kenarlarına kadar yükseldi.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Suyu çoğalıp hızlı aktı', ['Kurudu', 'Dondu', 'Sessizleşti'], 'Suların yükseldiği söylendiğine göre "coşmak", suyun çoğalıp taşkın akmasıdır.'],
  ['Köyün *muhtarı* herkesi meydanda topladı ve yeni yolu anlattı.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Köyü ya da mahalleyi yöneten kişi', ['Köyün doktoru', 'Köyün çobanı', 'Köyün öğretmeni'], 'Herkesi toplayıp köyle ilgili bir işi anlattığına göre "muhtar", köyü yöneten kişidir.'],
  ['Gökyüzü *berraktı*; tek bir bulut bile yoktu.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Açık, duru, temiz', ['Bulutlu', 'Karanlık', 'Sisli'], 'Hiç bulut olmadığına göre "berrak", açık ve duru demektir.'],
  ['Yaşlı çınar yüz yıldır meydanda *heybetle* duruyor; gören hayran kalıyor.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Büyüklüğüyle saygı uyandırarak', ['Cılız ve kuru bir hâlde', 'Yere yatmış olarak', 'Sürekli sallanarak'], 'Görenlerin hayran kaldığı söylendiğine göre "heybet", büyüklük ve görkem demektir.'],
  ['Ali soruyu bilemedi ama *pes etmedi*; bir kez daha denedi.', 'Vurgulu sözün anlamı hangisi olabilir?', 'Vazgeçmedi', ['Güldü', 'Uyudu', 'Kızdı'], 'Yeniden denediğine göre "pes etmemek", vazgeçmemek demektir.'],
  ['Müzede *antik* bir vazo gördük; iki bin yıl önce yapılmış.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Çok eski çağlardan kalma', ['Yeni yapılmış', 'Kırık', 'Plastikten yapılmış'], 'İki bin yıl önce yapıldığına göre "antik", çok eski demektir.'],
  ['Sınıfımız geziye *hevesle* hazırlandı; herkes günleri sayıyordu.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'İstekle, heyecanla', ['İstemeyerek', 'Korkarak', 'Kızarak'], 'Herkes günleri saydığına göre "heves", istek ve heyecan demektir.'],
  ['Karınca kendi ağırlığının kat kat fazlasını taşır; gerçekten *gayretli* bir hayvandır.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Çok çalışan, çabalayan', ['Tembel', 'Uykucu', 'Korkak'], 'Ağır yükler taşıdığına göre "gayretli", çalışkan demektir.'],
  ['Kütüphanede herkes *fısıldayarak* konuşuyordu; kimse rahatsız olmadı.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Çok alçak sesle', ['Bağırarak', 'Şarkı söyleyerek', 'Gülerek'], 'Kimse rahatsız olmadığına göre "fısıldamak", çok alçak sesle konuşmaktır.'],
  ['Zeynep arkadaşının hatasını *hoşgörüyle* karşıladı ve ona kızmadı.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Anlayışla', ['Öfkeyle', 'Korkuyla', 'Alayla'], 'Kızmadığına göre "hoşgörü", anlayış göstermek demektir.'],
  ['Yağmur *dinince* çocuklar yeniden bahçeye çıktı.', 'Vurgulu sözcüğün anlamı hangisi olabilir?', 'Durunca, kesilince', ['Başlayınca', 'Artınca', 'Donunca'], 'Çocuklar bahçeye çıkabildiğine göre yağmur durmuştur; "dinmek", durmak demektir.']
]);
const SA_HAVUZ = ['arı', 'ağaç', 'balık', 'bulut', 'ceviz', 'çiçek', 'deniz', 'elma', 'fındık', 'güneş', 'gemi', 'halı', 'ırmak', 'incir', 'jilet', 'kalem', 'kitap', 'limon', 'masa', 'nar', 'okul', 'ördek', 'pencere', 'resim', 'saat', 'şeker', 'tavşan', 'uçak', 'üzüm', 'vazo', 'yıldız', 'zeytin', 'bahçe', 'biber', 'dağ', 'defter', 'kapı', 'köprü', 'sabah', 'su', 'çanta', 'çorap', 'güvercin', 'ıhlamur', 'ışık', 'öğrenci', 'şapka', 'ütü'];
turEkle('saSozluk', 'T.Y.3.2', function (r) {
  const l = r.shuffle(SA_HAVUZ).slice(0, 4), sirali = l.slice().sort(trKarsilastir), once = r() < 0.6, d = once ? sirali[0] : sirali[3], s = secenekKur(r, d, l.filter(function (x) { return x !== d; }));
  return { q: 'Aşağıdaki sözcüklerden hangisi sözlükte en ' + (once ? 'önce' : 'sonra') + ' gelir?', gk: sirali.join() + once, opts: s.opts, ans: s.ans, kanit: { sirali: sirali, once: once }, why: 'Sözlükte sözcükler alfabe sırasına göre dizilir. Bu sözcüklerin sırası: ' + sirali.join(', ') + '.' };
});
turEkle('saSira', 'T.Y.3.2', function (r) {
  const l = r.shuffle(SA_HAVUZ).slice(0, 3).sort(trKarsilastir), dogru = l.join(' – '), y = [[l[1], l[0], l[2]], [l[2], l[1], l[0]], [l[0], l[2], l[1]], [l[1], l[2], l[0]]].map(function (x) { return x.join(' – '); }), s = secenekKur(r, dogru, y);
  return { q: 'Aşağıdakilerin hangisinde sözcükler sözlükteki sıraya göre dizilmiştir?', gk: dogru, opts: s.opts, ans: s.ans, uzun: true, kanit: { sirali: l }, why: 'Alfabe sırasına göre doğru diziliş: ' + dogru + '.' };
});
turEkle('saHarf', 'T.Y.3.2', function (r) {
  const sonra = r() < 0.5, i = sonra ? r.int(0, 27) : r.int(1, 28), d = TR_ALFABE.charAt(sonra ? i + 1 : i - 1), h = TR_ALFABE.charAt(i), yakin = [-3, -2, 2, 3, 4, -4, sonra ? -1 : 1].map(function (k) { return TR_ALFABE.charAt(i + k); }).filter(function (x) { return x && x !== d; });
  const s = secenekKur(r, d.toLocaleUpperCase('tr'), yakin.map(function (x) { return x.toLocaleUpperCase('tr'); }));
  return { q: 'Alfabemizde ' + h.toLocaleUpperCase('tr') + ' harfinden hemen ' + (sonra ? 'sonra' : 'önce') + ' hangi harf gelir?', opts: s.opts, ans: s.ans, kanit: { harf: h, sonra: sonra }, why: 'Alfabemiz: ' + TR_ALFABE.toLocaleUpperCase('tr').split('').join(' ') + '. ' + h.toLocaleUpperCase('tr') + ' harfinden hemen ' + (sonra ? 'sonra' : 'önce') + ' ' + d.toLocaleUpperCase('tr') + ' gelir.' };
});
/* aynı harfle başlayan sözcükler: ikinci harfe bakılır */
const SA_AYNI = [['balık', 'bebek', 'biber', 'bulut'], ['kalem', 'kedi', 'kitap', 'kuş'], ['masa', 'meyve', 'minik', 'mutlu'], ['sabah', 'sepet', 'simit', 'soba'], ['tarak', 'terzi', 'tilki', 'toprak'], ['dağ', 'deniz', 'dilek', 'dolap'], ['çanta', 'çekiç', 'çiçek', 'çorap'], ['pamuk', 'pencere', 'pilav', 'portakal'], ['yaprak', 'yemek', 'yıldız', 'yol'], ['hasta', 'hediye', 'hızlı', 'horoz']];
turEkle('saIkinci', 'T.Y.3.2', function (r) {
  const g = r.pick(SA_AYNI), l = r.shuffle(g).slice(0, 4), sirali = l.slice().sort(trKarsilastir), once = r() < 0.5, d = once ? sirali[0] : sirali[sirali.length - 1], s = secenekKur(r, d, l.filter(function (x) { return x !== d; }));
  return { q: 'Bu sözcüklerin hepsi aynı harfle başlıyor. Hangisi sözlükte en ' + (once ? 'önce' : 'sonra') + ' gelir?', gk: sirali.join() + once, opts: s.opts, ans: s.ans, kanit: { sirali: sirali, once: once }, why: 'İlk harfler aynıysa ikinci harfe bakılır. Sıra: ' + sirali.join(', ') + '.' };
});
soruDogruYanlis('saBilgi', 'T.Y.3.2', 'Sözcük anlamı ve sözlük', [
  'Anlamını bilmediğimiz bir sözcüğün anlamını önce cümleden tahmin ederiz.', 'Tahminimizin doğru olup olmadığını sözlükten kontrol ederiz.', 'Sözlükte sözcükler alfabe sırasına göre dizilir.', 'İlk harfi aynı olan sözcüklerde ikinci harfe bakılır.', 'Sözlükler sözcüklerin anlamlarını verir.', 'Cümledeki öteki sözcükler, bilmediğimiz sözcük için ipucu olur.'
], [
  ['Sözlükte sözcükler uzunluklarına göre sıralanır.', 'Sözlükte sözcükler alfabe sırasına göre sıralanır.'], ['Anlamını bilmediğimiz sözcükleri atlayıp geçmeliyiz.', 'Önce cümleden tahmin eder, sonra sözlüğe bakarız.'], ['Sözlükte "z" ile başlayan sözcükler en başta yer alır.', '"Z" alfabenin son harfidir; bu sözcükler en sonda yer alır.'],
  ['Bir sözcüğün anlamını cümleden tahmin etmek mümkün değildir.', 'Cümledeki ipuçları sözcüğün anlamını tahmin etmemize yardım eder.'], ['Alfabemizde "ç" harfi "c" harfinden önce gelir.', '"C" harfi "ç" harfinden önce gelir.']
]);
konu({ id: 't3-1-6', sinif: 3, ders: 'tur', birim: 0, ad: 'Sözcüğün anlamını tahmin edelim, sözlüğe bakalım', cikti: 'T.Y.3.2',
  bolumler: ['Cümleden tahmin', 'Sözlük sırası', 'Aynı harfle başlayanlar'],
  sahneler: [
    sOrnek(0, 'İpuçlarından anlam çıkaralım', [
      ['Merhaba! Okurken bazen anlamını bilmediğimiz bir sözcükle karşılaşırız. Hemen pes etmeyiz; cümledeki ipuçlarına bakarız.', 'Komşumuz çok *cömert* biridir.', 'Bilmediğimiz sözcük: cömert', 'Merhaba! Bilmediğimiz sözcük için cümledeki ipuçlarına bakarız.'],
      ['Cümlenin devamını okuyalım: Bahçesindeki meyveleri bütün mahalleye dağıtır.', 'Bahçesindeki meyveleri *bütün mahalleye dağıtır*.', 'İpucu: meyveleri herkese dağıtıyor.'],
      ['Demek ki cömert, elindekini paylaşmayı seven kişi demek. Bu bizim tahminimiz.', 'Tahmin: *paylaşmayı seven*', 'İpucundan tahmine ulaştık.'],
      ['Son olarak sözlüğe bakarız. Sözlükte cömert: eli açık. Tahminimiz doğruymuş!', 'Sözlük: cömert = *eli açık*', 'Tahminimizi sözlükle kontrol ettik.']
    ], ['Önce tahmin et, sonra sözlükten kontrol et.', 'İpucu → tahmin → sözlük']),
    sSira(1, 'Sözlükte nasıl ararız?', [
      ['Sözlükte sözcükler alfabe sırasına göre dizilir. Aradığımız sözcüğün ilk harfine bakarız.', '🔤', 'İlk harfe bak'],
      ['O harfin bulunduğu sayfaları açarız.', '📖', 'Harfin sayfasını aç'],
      ['İlk harfi aynı olanlar arasında ikinci harfe göre ilerleriz.', '🔎', 'İkinci harfe bak'],
      ['Sözcüğü bulunca anlamını okuruz.', '💡', 'Anlamını oku']
    ], ['Alfabe sırasını bilen, sözlükte aradığını çabuk bulur.', 'a b c ç d e f g ğ h ı i j k l m n o ö p r s ş t u ü v y z']),
    sOrnek(2, 'Hangisi önce gelir?', [
      ['Arı ile balık sözcüklerinden hangisi sözlükte önce gelir? A harfi be harfinden öncedir; öyleyse arı önce gelir.', '*a*rı – *b*alık', 'a, b\'den önce: arı önce gelir.'],
      ['Ceviz ile çiçek. Ce harfi çe harfinden önce gelir.', '*c*eviz – *ç*içek', 'c, ç\'den önce: ceviz önce gelir.'],
      ['Peki ikisi de aynı harfle başlarsa? Kalem ile kitap. İkinci harflere bakarız: a harfi i harfinden öncedir.', 'k*a*lem – k*i*tap', 'İlk harf aynı: ikinci harfe bak. kalem önce gelir.'],
      ['Ilık ile incir. I harfi i harfinden önce gelir.', '*ı*lık – *i*ncir', 'ı, i\'den önce: ılık önce gelir.']
    ], ['İlk harfler aynıysa ikinci harfe bakarız.', 'Aynı harf → ikinci harfe bak']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Bilmediğimiz sözcüğün anlamını önce cümleden tahmin ederiz.', 'Önce cümleden tahmin et.', 'Bilmediğimiz sözcüğün anlamını önce cümleden tahmin ederiz.'],
      ['Sonra sözlüğe bakarak tahminimizi kontrol ederiz.', 'Sonra sözlükten kontrol et.'],
      ['Sözlükte sözcükler alfabe sırasına göre dizilir.', 'Sözlük: alfabe sırası'],
      ['İlk harfler aynıysa ikinci harfe bakarız.', 'İlk harf aynıysa ikinci harf']
    ])
  ],
  dene: DeneSirala(function (r) {
    const l = [];
    for (let t = 0; t < 4; t++) { const g = t < 2 ? r.shuffle(SA_HAVUZ).slice(0, 4) : r.pick(SA_AYNI).slice(); const s = g.sort(trKarsilastir); l.push({ yonerge: t === 0 ? 'Sözcükleri sözlük sırasına diz: sözlükte önce gelene önce dokun.' : t === 2 ? 'Şimdi hepsi aynı harfle başlıyor: ikinci harfe bak.' : 'Bu sözcükleri de sözlük sırasına diz.', ogeler: s, tebrik: 'Harika! Sözlük sırası: ' + s.join(', ') + '.', ipucu: 'Alfabeyi hatırla: a b c ç d e f g ğ h ı i j k l m n o ö p r s ş t u ü v y z' }); }
    return l;
  }),
  turler: ['saTahmin', 'saSozluk', 'saSira', 'saHarf', 'saIkinci', 'saBilgi'],
  bolumTur: [['saTahmin', 'saBilgi'], ['saSozluk', 'saHarf', 'saSira'], ['saIkinci', 'saSira']]
});

/* ---------- t3-1-7 Dinleme ve konuşma kuralları, nezaket ifadeleri ---------- */
const DK_NEZAKET = [
  ['Arkadaşın sana kalemini ödünç verdi.', 'Teşekkür ederim.'], ['Yanlışlıkla arkadaşının ayağına bastın.', 'Özür dilerim.'], ['Sabah sınıfa girdin ve öğretmenini gördün.', 'Günaydın.'], ['Akşam yatmaya gidiyorsun.', 'İyi geceler.'],
  ['Arkadaşın hastalanmış; onu ziyarete gittin.', 'Geçmiş olsun.'], ['Sofradan kalkarken yemek yiyenlere seslendin.', 'Afiyet olsun.'], ['Evinize misafir geldi; kapıyı sen açtın.', 'Hoş geldiniz.'], ['Yolda çalışan işçilerin yanından geçiyorsun.', 'Kolay gelsin.'],
  ['Arkadaşın yarışmada birinci oldu.', 'Tebrik ederim.'], ['Biri sana "Teşekkür ederim." dedi.', 'Rica ederim.'], ['Okuldan çıkarken arkadaşlarından ayrılıyorsun.', 'Hoşça kalın.'], ['Arkadaşın yeni bir kazak giymiş.', 'Güle güle giy.'],
  ['Komşunuz yeni evine taşındı.', 'Güle güle oturun.'], ['Arkadaşın yolculuğa çıkıyor.', 'İyi yolculuklar.'], ['Bayram sabahı büyüklerinin elini öptün.', 'Bayramınız kutlu olsun.'], ['Arkadaşının doğum günü.', 'Nice yıllara.']
];
turEkle('dkNezaket', 'T.K.3.1', function (r) {
  const x = r.pick(DK_NEZAKET), ters = r() < 0.4;
  if (!ters) { const s = secenekKur(r, x[1], DK_NEZAKET.filter(function (k) { return k !== x; }).map(function (k) { return k[1]; })); return { q: x[0] + ' Bu durumda hangi sözü söylersin?', gk: x[0], opts: s.opts, ans: s.ans, why: 'Bu durumda "' + x[1] + '" demek naziktir.' }; }
  const s = secenekKur(r, x[0], DK_NEZAKET.filter(function (k) { return k !== x; }).map(function (k) { return k[0]; }));
  return { q: '"' + x[1] + '" sözü aşağıdaki durumların hangisinde söylenir?', gk: 't' + x[1], opts: s.opts, ans: s.ans, uzun: true, why: '"' + x[1] + '" sözü şu durumda söylenir: ' + x[0] };
});
soruTr('dkDurum', 'T.D.3.1', [
  ['Öğretmen konu anlatırken aklına bir soru geldi. Ne yapmalısın?', 'Parmak kaldırıp söz verilmesini beklemeliyim.', ['Hemen bağırarak sormalıyım.', 'Yanımdaki arkadaşımla konuşmalıyım.', 'Sorumu hiç sormamalıyım.'], 'Düşüncemizi söylemek için uygun zamanda söz alırız.'],
  ['Arkadaşın sınıfta sunum yapıyor. Nasıl dinlemelisin?', 'Ona bakarak, sözünü kesmeden dinlemeliyim.', ['Defterime resim çizerek dinlemeliyim.', 'Arkamı dönerek dinlemeliyim.', 'Kendi sunumumu çalışarak dinlemeliyim.'], 'Konuşanın yüzüne bakmak ve sözünü kesmemek dinleme kurallarındandır.'],
  ['İki arkadaşın konuşurken yanlarına geldin ve bir şey söylemek istiyorsun. Ne yapmalısın?', 'Konuşmalarının bitmesini beklemeliyim.', ['Hemen araya girmeliyim.', 'Yüksek sesle konuşmalıyım.', 'Birini kolundan çekmeliyim.'], 'Başkalarının sözünü kesmemek saygılı bir davranıştır.'],
  ['Kütüphanedesin ve arkadaşına bir şey söylemen gerekiyor. Sesin nasıl olmalı?', 'Fısıltıyla, alçak sesle konuşmalıyım.', ['Bağırarak konuşmalıyım.', 'Şarkı söyler gibi konuşmalıyım.', 'Masaya vurarak dikkat çekmeliyim.'], 'Ses düzeyimizi bulunduğumuz ortama göre ayarlarız.'],
  ['Sınıfta herkese bir duyuru yapacaksın. Sesin nasıl olmalı?', 'Herkesin duyacağı kadar yüksek ve anlaşılır', ['Fısıltıyla', 'Çok hızlı ve mırıldanarak', 'Yere bakarak ve sessizce'], 'Kalabalığa konuşurken sesimizi herkes duyacak biçimde ayarlarız.'],
  ['Biriyle konuşurken nereye bakmalısın?', 'Konuştuğum kişinin yüzüne', ['Yere', 'Tavana', 'Telefonuma'], 'Göz teması kurmak, karşımızdakine değer verdiğimizi gösterir.'],
  ['Arkadaşın anlattığı bir şeye katılmıyorsun. Ne yapmalısın?', 'Sözünü bitirmesini bekleyip düşüncemi nazikçe söylemeliyim.', ['Hemen "Yanlış!" diye bağırmalıyım.', 'Onunla alay etmeliyim.', 'Yanından gitmeliyim.'], 'Farklı düşünsek de karşımızdakini dinler, düşüncemizi kırmadan söyleriz.'],
  ['Müdür Bey ile konuşurken hangisini söylemek uygundur?', '"Müdürüm, size bir şey sorabilir miyim?"', ['"Hey, baksana!"', '"Sen bana bir şey söyle."', '"Gel buraya."'], 'Büyüklerimizle konuşurken "siz" deriz ve saygılı bir dil kullanırız.'],
  ['Dinlediğin bir şeyi anlamadın. Ne yapmalısın?', 'Konuşma bitince nazikçe soru sormalıyım.', ['Anlamış gibi yapmalıyım.', 'Konuşanı durdurup gülmeliyim.', 'Dinlemeyi bırakmalıyım.'], 'Anlamadığımız yerleri uygun zamanda sorarak öğreniriz.'],
  ['Arkadaşın sana bir derdini anlatıyor. Hangisi iyi bir dinleyicinin davranışıdır?', 'Başımla onaylayarak dikkatle dinlemek', ['Sürekli saate bakmak', 'Kendi derdimi anlatmaya başlamak', 'Başka biriyle konuşmak'], 'İyi dinleyici dikkatini konuşana verir ve dinlediğini belli eder.'],
  ['Telefonda konuşurken hangisi doğrudur?', 'Önce selam verip kendimi tanıtırım.', ['Hiçbir şey söylemeden beklerim.', 'Hemen bağırarak konuşurum.', 'Selam vermeden istediğimi söylerim.'], 'Konuşmaya selamla başlamak nezaket kuralıdır.'],
  ['Bir şey isterken hangi sözcüğü kullanmak naziktir?', 'Lütfen', ['Hemen', 'Çabuk', 'Derhal'], '"Lütfen" sözcüğü isteğimizi kibarca söylememizi sağlar.'],
  ['Sınıfta herkes aynı anda konuşursa ne olur?', 'Kimse kimseyi anlayamaz.', ['Herkes daha iyi anlaşılır.', 'Ders daha çabuk biter.', 'Sesler daha güzel olur.'], 'Sırayla konuşmak, herkesin anlaşılmasını sağlar.'],
  ['Anlatacaklarını düşünmeden konuşmaya başlayan biri için hangisi söylenebilir?', 'Söyledikleri karışık ve anlaşılmaz olabilir.', ['Çok etkili konuşur.', 'Herkes onu alkışlar.', 'Hiç hata yapmaz.'], 'Konuşmadan önce ne söyleyeceğimizi düşünmek, anlaşılır konuşmamızı sağlar.']
]);
const DK_TAM = ['Kuşlar sabah erkenden ötmeye başladı.', 'Annem bana sıcak bir çorba pişirdi.', 'Öğretmenimiz yarın geziye gideceğimizi söyledi.', 'Kardeşim yeni bisikletine bindi.', 'Bahçedeki çiçekleri her gün sularım.', 'Dedem bana eski bir fotoğraf gösterdi.', 'Kütüphaneden aldığım kitabı bitirdim.', 'Arkadaşımla birlikte resim yaptık.', 'Yağmur yağınca şemsiyemi açtım.', 'Ninem akşamları bize masal anlatır.', 'Sınıfımız bu hafta çok temizdi.', 'Bayramda büyüklerimizi ziyaret ettik.', 'Kedim pencerenin önünde uyuyor.', 'Okulumuzun bahçesine fidan diktik.', 'Babam beni parka götürdü.', 'Zeynep ödevini zamanında bitirdi.'];
const DK_EKSIK = ['Kitap masanın', 'Yarın sabah erkenden', 'Güzel bir çiçek ve', 'Okula giderken yolda', 'Annemin yaptığı kek', 'Çünkü çok yağmur', 'Arkadaşımla birlikte parkta', 'En sevdiğim renk olan', 'Dün akşam yemekten sonra', 'Kırmızı balonu olan çocuk', 'Bahçedeki büyük ağacın', 'Kardeşim ve ben her zaman', 'Dedemin anlattığı o eski', 'Sınıfın en arka sırasında'];
turEkle('dkCumle', 'T.K.3.3', function (r) {
  const d = r.pick(DK_TAM), s = secenekKur(r, d, r.shuffle(DK_EKSIK).slice(0, 3).map(function (x) { return x + '.'; }));
  return { q: 'Aşağıdakilerden hangisi anlamlı ve tamamlanmış bir cümledir?', gk: d, opts: s.opts, ans: s.ans, uzun: true, why: 'Cümle, bir duyguyu, düşünceyi ya da olayı tam olarak anlatır. "' + d + '" tam bir düşünce bildiriyor; öteki seçenekler yarım kalmış söz gruplarıdır.' };
});
turEkle('dkSon', 'T.K.3.3', function (r) {
  const d = r.pick(DK_TAM), w = d.replace('.', '').split(' '), son = w[w.length - 1], kar = r.shuffle(w), s = secenekKur(r, son, w.slice(0, -1));
  return okumaEkle({ q: 'Bu sözcüklerle kurallı bir cümle kurulursa cümlenin son sözcüğü hangisi olur?', gk: d, opts: s.opts, ans: s.ans, why: 'Kurallı cümlede iş, oluş ya da durum bildiren sözcük (yüklem) sonda bulunur: "' + d + '"' }, kar.join('  /  '));
});
soruDogruYanlis('dkBilgi', 'T.D.3.1', 'Dinleme ve konuşma kuralları', [
  'Dinlerken konuşan kişiye bakarız.', 'Başkası konuşurken sözünü kesmeyiz.', 'Konuşmak için uygun zamanda söz alırız.', 'Ses düzeyimizi bulunduğumuz ortama göre ayarlarız.', 'Konuşurken karşımızdakiyle göz teması kurarız.', '"Lütfen, teşekkür ederim, özür dilerim" nezaket sözleridir.', 'Konuşurken sözcükleri açık ve anlaşılır söyleriz.', 'Büyüklerimizle konuşurken saygılı bir dil kullanırız.'
], [
  ['Dinlerken başka işlerle uğraşmak dinlemeyi kolaylaştırır.', 'İyi dinlemek için dikkatimizi konuşana veririz.'], ['Aklımıza bir şey gelince hemen konuşanın sözünü kesmeliyiz.', 'Söz almak için konuşmanın bitmesini bekleriz.'], ['Kütüphanede ve sınıfta aynı ses düzeyiyle bağırarak konuşuruz.', 'Sesimizi ortama göre ayarlarız; kütüphanede alçak sesle konuşuruz.'],
  ['Konuşurken yere bakmak karşımızdakine saygıdır.', 'Konuşurken karşımızdakinin yüzüne bakarız.'], ['Nezaket sözleri yalnızca büyükler tarafından söylenir.', 'Nezaket sözlerini herkes, her yaşta kullanır.'], ['Hızlı ve mırıldanarak konuşmak daha iyi anlaşılmamızı sağlar.', 'Açık, anlaşılır ve uygun hızda konuşmak gerekir.']
]);
konu({ id: 't3-1-7', sinif: 3, ders: 'tur', birim: 0, ad: 'Dinleme ve konuşma kuralları, nezaket sözleri', cikti: 'T.D.3.1 · T.K.3.1 · T.K.3.3',
  bolumler: ['İyi bir dinleyici', 'İyi bir konuşmacı', 'Nezaket sözleri'],
  sahneler: [
    sResim(0, 'İyi bir dinleyici ne yapar?', [
      ['Merhaba! Bugün iyi bir dinleyici ve iyi bir konuşmacı olmayı öğreniyoruz. Önce dinlemeyle başlayalım.', null, null, 'Merhaba! İyi bir dinleyici olmayı öğreniyoruz.'],
      ['İyi dinleyici, konuşan kişiye bakar.', '👀', 'Konuşana bak'],
      ['Dikkatini verir, başka işle uğraşmaz.', '👂', 'Dikkatle dinle'],
      ['Konuşanın sözünü kesmez.', '🤐', 'Söz kesme'],
      ['Bir şey söylemek isterse parmak kaldırır ve sırasını bekler.', '✋', 'Söz iste, sıranı bekle']
    ], ['Dinlemek, karşımızdakine saygı göstermektir.', 'Bak · dinle · söz kesme · söz iste']),
    sResim(1, 'İyi bir konuşmacı ne yapar?', [
      ['Şimdi konuşmaya geçelim. İyi konuşmacı önce ne söyleyeceğini düşünür.', '💭', 'Önce düşün'],
      ['Sesini ortama göre ayarlar: kütüphanede alçak, bahçede yüksek sesle.', '🔉', 'Sesini ayarla'],
      ['Sözcükleri açık açık söyler, acele etmez.', '🗣️', 'Açık konuş'],
      ['Karşısındakinin yüzüne bakar.', '🙂', 'Göz teması kur'],
      ['Tam ve kurallı cümleler kurar.', '✅', 'Tam cümle kur']
    ], ['Anlaşılır konuşan, kendini iyi anlatır.', 'Düşün · sesini ayarla · açık konuş']),
    sIki(2, 'Hangi durumda ne deriz?', 'Durum', 'Nezaket sözü', [
      ['Güzel konuşmanın bir yolu da nezaket sözleridir. Arkadaşın sana yardım ettiğinde.', 0, 'Biri sana yardım etti.'],
      ['Teşekkür ederim, deriz.', 1, 'Teşekkür ederim.'],
      ['Yanlışlıkla birine çarptığında.', 0, 'Yanlışlıkla birine çarptın.'],
      ['Özür dilerim, deriz.', 1, 'Özür dilerim.'],
      ['Bir şey isterken.', 0, 'Bir şey istiyorsun.'],
      ['Lütfen, deriz.', 1, 'Lütfen.'],
      ['Hasta bir arkadaşını ziyaret ettiğinde.', 0, 'Arkadaşın hasta.'],
      ['Geçmiş olsun, deriz.', 1, 'Geçmiş olsun.']
    ], ['Nezaket sözleri insanları birbirine yaklaştırır.', 'Lütfen · Teşekkür ederim · Özür dilerim']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Dinlerken konuşana bakar, sözünü kesmeyiz.', 'Dinlerken: bak, söz kesme.', 'Dinlerken konuşana bakar, sözünü kesmeyiz.'],
      ['Konuşmak için uygun zamanda söz alırız.', 'Uygun zamanda söz al.'],
      ['Konuşurken sesimizi ortama göre ayarlar, açık ve anlaşılır konuşuruz.', 'Sesini ayarla, anlaşılır konuş.'],
      ['Lütfen, teşekkür ederim, özür dilerim gibi nezaket sözlerini kullanırız.', 'Nezaket sözlerini kullan.']
    ])
  ],
  dene: DeneEsle(function (r) {
    const l = []; let h = r.shuffle(DK_NEZAKET);
    for (let t = 0; t < 4; t++) l.push({ yonerge: t === 0 ? 'Her durumu, o durumda söylenecek nezaket sözüyle eşleştir.' : 'Bu durumlar için de doğru sözü bul.', ciftler: h.slice(t * 4, t * 4 + 4).map(function (x) { return [x[0], x[1]]; }), tebrik: 'Harika! Nezaket sözlerini yerinde kullandın.' });
    return l;
  }),
  turler: ['dkNezaket', 'dkDurum', 'dkCumle', 'dkSon', 'dkBilgi'],
  bolumTur: [['dkDurum', 'dkBilgi'], ['dkCumle', 'dkSon', 'dkDurum'], ['dkNezaket']]
});
