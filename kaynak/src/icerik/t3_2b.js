/* ===== 3. sınıf Türkçe · 2. Tema (2): gerçek mi hayal ürünü mü; neden-sonuç; karşılaştırma ===== */

/* ---------- t3-2-3 Gerçek mi, hayal ürünü mü? ---------- */
const GH_GERCEK = [
  'Atatürk 1881 yılında Selanik\'te doğdu.', 'Kuşlar kanatlarını çırparak uçar.', 'Arılar çiçeklerden bal özü toplar.', 'Çanakkale Savaşı\'nda askerlerimiz büyük kahramanlık gösterdi.', 'Güneş doğudan doğar.',
  'Balıklar suda yaşar.', 'Ali her sabah dişlerini fırçalar.', 'Sonbaharda bazı ağaçların yaprakları dökülür.', 'Kedi ağaca tırmandı.', 'Öğretmenimiz bize bir hikâye okudu.',
  'Cumhuriyet 29 Ekim 1923\'te ilan edildi.', 'Dedem bahçeye domates fidesi dikti.', 'Yağmur yağınca yerler ıslanır.', 'İtfaiyeciler yangını söndürdü.', 'Karıncalar yuvalarına yiyecek taşır.',
  'Elif kütüphaneden bir kitap aldı.', 'Kışın bazı kuşlar sıcak ülkelere göç eder.', 'İstiklal Marşı\'mızı Mehmet Âkif Ersoy yazdı.', 'Astronotlar uzay aracıyla uzaya gider.', 'Kaplumbağalar yavaş yürür.',
  'Kardeşim bisiklete binmeyi öğrendi.', 'Ay, Dünya\'nın çevresinde döner.', 'Çiftçi tarlasına buğday ekti.', 'Köpeğimiz yabancıları görünce havlar.', 'Annem bana atkı ördü.',
  'Deniz suyu tuzludur.', 'Tohum toprakta filizlenir.', 'Okulumuzda 23 Nisan töreni yapıldı.', 'Kar yağınca çocuklar kardan adam yaptı.', 'Papağanlar bazı sözcükleri taklit edebilir.'
];
const GH_HAYAL = [
  ['Tavşan gözlüğünü takıp gazete okudu.', 'Tavşanlar gözlük takmaz ve okuyamaz.'], ['Bulutlar pamuk şekere dönüşüp yere yağdı.', 'Bulutlar su damlacıklarından oluşur; pamuk şekere dönüşmez.'], ['Ağaç, yanından geçen çocuğa selam verdi.', 'Ağaçlar konuşamaz.'],
  ['Kedi ile fare çay içip sohbet etti.', 'Hayvanlar çay içip sohbet etmez.'], ['Ali halıya binip gökyüzünde uçtu.', 'Halılar uçmaz.'], ['Güneş bir sabah uyanmak istemedi ve yorganını başına çekti.', 'Güneş bir canlı değildir; uyumaz, yorgan örtmez.'],
  ['Balık, denizden çıkıp okula yürüdü.', 'Balıklar yürüyemez ve karada yaşayamaz.'], ['Dev, dağı sırtına alıp başka yere taşıdı.', 'Devler masal kahramanlarıdır; kimse bir dağı taşıyamaz.'], ['Karınca bir fili sırtında taşıdı.', 'Bir karınca fili taşıyamaz.'],
  ['Ay dede her gece çocuklara masal anlatır.', 'Ay konuşamaz.'], ['Kalemim canlandı ve ödevimi kendi kendine yazdı.', 'Kalemler canlanmaz.'], ['Peri değneğiyle kabağı arabaya çevirdi.', 'Periler ve sihirli değnekler masallarda bulunur.'],
  ['Kurbağa konuşarak prense yolu tarif etti.', 'Kurbağalar konuşamaz.'], ['Yıldızlar gökyüzünden inip bahçemizde saklambaç oynadı.', 'Yıldızlar yere inip oyun oynamaz.'], ['Ejderha ağzından ateş püskürterek gökyüzünde uçtu.', 'Ejderhalar hayalî varlıklardır.'],
  ['Çaydanlık şarkı söyleyerek mutfakta dans etti.', 'Eşyalar şarkı söylemez, dans etmez.'], ['Kardan adam güneşlenmek için sahile gitti.', 'Kardan adam yürüyemez; güneşte erir.'], ['Ayakkabılarım bensiz okula gitti.', 'Ayakkabılar kendi kendine yürümez.'],
  ['Ayı, kış uykusundan önce pijamalarını giyip dişlerini fırçaladı.', 'Ayılar pijama giymez, diş fırçalamaz.'], ['Rüzgâr, kapıyı çalıp içeri girmek için izin istedi.', 'Rüzgâr konuşamaz, izin isteyemez.'], ['Küçük kız sihirli sözcüğü söyleyince görünmez oldu.', 'İnsanlar sihirli sözcüklerle görünmez olamaz.'],
  ['Nehir, yorulunca durup biraz dinlendi.', 'Nehirler yorulmaz, dinlenmez.'], ['Tilki, kargaya telefon edip peynir istedi.', 'Hayvanlar telefonla konuşamaz.'], ['Kitaplar gece olunca raflardan inip sohbet etti.', 'Kitaplar yürüyemez, konuşamaz.'],
  ['Padişahın üç başlı bir kuşu varmış; her başı ayrı bir dilde şarkı söylermiş.', 'Üç başlı, şarkı söyleyen kuşlar yalnızca masallarda bulunur.'], ['Sihirli fasulye bir gecede bulutlara kadar uzadı.', 'Hiçbir bitki bir gecede bulutlara kadar uzayamaz.'], ['Kaplumbağa kanat takıp kuşlarla yarıştı.', 'Kaplumbağalar uçamaz.'],
  ['Bulut, üzülünce mavi gözyaşları döküp gölü doldurdu.', 'Bulutlar üzülmez; yağmur bir doğa olayıdır.'], ['Cüceler, uyuyan devin ayakkabısının içine ev yaptı.', 'Cüceler ve devler masal kahramanlarıdır.'], ['Denizin dibindeki balıklar okulda matematik dersi yaptı.', 'Balıklar okula gitmez, ders yapmaz.']
];
turEkle('ghHayal', 'T.O.3.9', function (r) {
  const h = r.pick(GH_HAYAL), s = secenekKur(r, h[0], GH_GERCEK);
  return { q: 'Aşağıdaki cümlelerden hangisi hayal ürünüdür?', gk: h[0], opts: s.opts, ans: s.ans, uzun: true, why: '"' + h[0] + '" cümlesi hayal ürünüdür. ' + h[1] + ' Öteki cümlelerde anlatılanlar gerçek hayatta olabilir.' };
});
turEkle('ghGercek', 'T.O.3.9', function (r) {
  const g = r.pick(GH_GERCEK), s = secenekKur(r, g, GH_HAYAL.map(function (x) { return x[0]; }));
  return { q: 'Aşağıdaki cümlelerden hangisinde anlatılan, gerçek hayatta olabilir?', gk: g, opts: s.opts, ans: s.ans, uzun: true, why: '"' + g + '" cümlesinde anlatılan gerçek hayatta olabilir. Öteki cümlelerde anlatılanlar yalnızca hayalimizde ya da masallarda olur.' };
});
turEkle('ghAyir', 'T.O.3.9', function (r) {
  const hayal = r() < 0.5, h = r.pick(GH_HAYAL), c = hayal ? h[0] : r.pick(GH_GERCEK), opts = ['Gerçek olabilir', 'Hayal ürünüdür', 'İkisi de değildir'];
  return okumaEkle({ q: 'Bu cümlede anlatılan gerçek olabilir mi, yoksa hayal ürünü müdür?', gk: c, opts: opts, ans: hayal ? 1 : 0, why: hayal ? 'Bu cümle hayal ürünüdür. ' + h[1] : 'Bu cümlede anlatılan gerçek hayatta olabilir; gözlemleyebilir ya da kaynaklardan doğrulayabiliriz.' }, c);
});
/* kısa metin: gerçek olaylar arasında bir hayal ürünü cümle */
soruTr('ghMetin', 'T.O.3.9', [
  ['Bu metindeki hayal ürünü olay hangisidir?', 'Serçenin Ece\'ye teşekkür edip ona bir şarkı öğretmesi', ['Ece\'nin erken uyanması', 'Ece\'nin pencereye ekmek kırıntısı koyması', 'Serçenin kırıntıları yemesi'], 'Kuşlar insanlarla konuşamaz; bu olay ancak hayalde olur. Öteki olaylar gerçekte yaşanabilir.', 'Ece sabah erken uyandı. Pencerenin önüne ekmek kırıntıları koydu. Bir serçe gelip kırıntıları yedi. Sonra Ece\'ye teşekkür etti ve ona yeni bir şarkı öğretti.'],
  ['Bu metindeki hayal ürünü olay hangisidir?', 'Ağacın dallarını uzatıp elmaları Can\'ın sepetine koyması', ['Can\'ın bahçeye çıkması', 'Ağaçta kırmızı elmalar olması', 'Can\'ın sepet getirmesi'], 'Ağaçlar dallarını isteyerek hareket ettiremez. Öteki olaylar gerçekte yaşanabilir.', 'Can bahçeye çıktı. Elma ağacı kırmızı elmalarla doluydu. Can bir sepet getirdi. Ağaç dallarını uzatıp elmaları tek tek sepete koydu.'],
  ['Bu metindeki hayal ürünü olay hangisidir?', 'Ay\'ın pencereden girip Defne\'nin yanağını okşaması', ['Defne\'nin yatağına yatması', 'Annesinin ışığı kapatması', 'Gökyüzünde Ay\'ın parlaması'], 'Ay gökyüzündedir; odaya giremez. Öteki olaylar gerçekte yaşanabilir.', 'Defne yatağına yattı. Annesi ışığı kapattı. Gökyüzünde Ay parlıyordu. Ay yavaşça pencereden içeri girdi ve Defne\'nin yanağını okşadı.'],
  ['Bu metindeki hayal ürünü olay hangisidir?', 'Kardan adamın şapkasını çıkarıp selam vermesi', ['Kar yağması', 'Çocukların kardan adam yapması', 'Kardan adama havuçtan burun takılması'], 'Kardan adam canlı değildir; hareket edemez. Öteki olaylar gerçekte yaşanabilir.', 'Gece boyunca kar yağdı. Sabah çocuklar bahçede kardan adam yaptı. Havuçtan bir burun taktılar. Kardan adam şapkasını çıkarıp çocuklara selam verdi.'],
  ['Bu metindeki hayal ürünü olay hangisidir?', 'Kitaptaki korsanın sayfadan çıkıp odada dolaşması', ['Mert\'in kütüphaneye gitmesi', 'Mert\'in bir macera kitabı seçmesi', 'Mert\'in kitabı okumaya başlaması'], 'Kitap kahramanları sayfadan çıkamaz. Öteki olaylar gerçekte yaşanabilir.', 'Mert kütüphaneye gitti. Bir macera kitabı seçti ve okumaya başladı. Tam o sırada kitaptaki korsan sayfadan dışarı çıktı ve odada dolaşmaya başladı.'],
  ['Bu metindeki gerçek olabilecek olay hangisidir?', 'Selin\'in ormanda mantar görmesi', ['Mantarın kapısının açılması', 'Cücenin Selin\'e çay ikram etmesi', 'Sincabın saat sorması'], 'Ormanda mantar görmek gerçekte olabilir. Öteki olaylar masallarda olur.', 'Selin ormanda yürürken kocaman bir mantar gördü. Mantarın küçük kapısı açıldı. İçeriden bir cüce çıkıp Selin\'e çay ikram etti. O sırada bir sincap gelip saati sordu.'],
  ['Bu metindeki gerçek olabilecek olay hangisidir?', 'Balıkçının ağını denize atması', ['Altın balığın konuşması', 'Balığın üç dilek hakkı vermesi', 'Kulübenin bir anda saraya dönüşmesi'], 'Balıkçılar ağlarını denize atar; bu gerçekte olur. Öteki olaylar masallarda olur.', 'Yaşlı balıkçı ağını denize attı. Ağa altın renkli bir balık takıldı. Balık dile gelip üç dilek hakkı verdi. Balıkçının kulübesi bir anda saraya dönüştü.'],
  ['Bu metin için hangisi söylenebilir?', 'Olayların tamamı gerçekte yaşanabilir.', ['Olayların tamamı hayal ürünüdür.', 'Yalnızca son cümle hayal ürünüdür.', 'Yalnızca ilk cümle hayal ürünüdür.'], 'Tören, şiir okuma ve bayrak asma gerçek hayatta yaşanan olaylardır.', 'Okulumuzda Cumhuriyet Bayramı töreni yapıldı. Sınıfımızdan Zeynep bir şiir okudu. Hepimiz bayraklarımızı salladık. Evlerin pencerelerine de bayraklar asılmıştı.'],
  ['Bu metin için hangisi söylenebilir?', 'Olayların tamamı hayal ürünüdür.', ['Olayların tamamı gerçekte yaşanabilir.', 'Yalnızca ilk cümle hayal ürünüdür.', 'Metinde hayal ürünü olay yoktur.'], 'Konuşan dağlar ve yürüyen nehirler yalnızca hayalimizde olur.', 'Bir varmış bir yokmuş. Dağlar birbirine seslenir, nehirler yürüyerek denize gidermiş. Bulutlar da canları sıkılınca yere inip çocuklarla oynarmış.']
]);
soruOkuma('ghOkuma', 'T.O.3.3', okTema(1), null);
soruDogruYanlis('ghBilgi', 'T.O.3.9', 'Gerçek ve hayal ürünü', [
  'Gerçek hayatta olabilecek olaylar gerçek unsurlardır.', 'Yalnızca hayalimizde olabilecek olaylar hayal ürünü unsurlardır.', 'Masallarda hayvanların konuşması hayal ürünüdür.', 'Masallarda hayal ürünü olaylar ve kahramanlar çok bulunur.', 'Bir hikâyede hem gerçek hem hayal ürünü olaylar birlikte bulunabilir.', 'Atatürk\'ün hayatını anlatan bir yazı gerçek olayları anlatır.', 'Devler, periler ve ejderhalar hayal ürünü varlıklardır.'
], [
  ['Masallardaki olayların hepsi gerçekte yaşanmıştır.', 'Masallarda çoğunlukla hayal ürünü olaylar anlatılır.'], ['Hayvanların insanlar gibi konuşması gerçek hayatta olur.', 'Hayvanlar insanlar gibi konuşamaz; bu hayal ürünüdür.'], ['Hayal ürünü olaylar gerçek hayatta her gün yaşanır.', 'Hayal ürünü olaylar gerçek hayatta yaşanmaz.'],
  ['Bir metinde gerçek ve hayal ürünü olaylar birlikte bulunamaz.', 'Aynı metinde ikisi birlikte bulunabilir.'], ['Uçan halı gerçek bir ulaşım aracıdır.', 'Uçan halı masallarda geçen hayal ürünü bir araçtır.'], ['Hayal ürünü bir olayı kaynaklardan araştırıp doğrulayabiliriz.', 'Doğrulanabilen şeyler gerçektir; hayal ürünü olaylar doğrulanamaz.']
]);
konu({ id: 't3-2-3', sinif: 3, ders: 'tur', birim: 1, ad: 'Gerçek mi, hayal ürünü mü?', cikti: 'T.O.3.9 · T.D.3.3',
  bolumler: ['Gerçek ve hayal', 'Metinde ayırt edelim', 'Gerçek olayları okuyalım'],
  sahneler: [
    sIki(0, 'Gerçek mi, hayal mi?', 'Gerçek olabilir', 'Hayal ürünüdür', [
      ['Merhaba! Okuduğumuz ve dinlediğimiz metinlerde bazı olaylar gerçek hayatta olabilir. Kuşlar kanat çırparak uçar. Bunu görebiliriz.', 0, 'Kuşlar kanat çırparak uçar.', 'Merhaba! Bazı olaylar gerçek hayatta olabilir.'],
      ['Bazı olaylar ise yalnızca hayalimizde olur. Ali halıya binip gökyüzünde uçtu. Halılar uçmaz; bu hayal ürünüdür.', 1, 'Ali halıya binip uçtu.'],
      ['Kedi ağaca tırmandı. Bu gerçekte olur.', 0, 'Kedi ağaca tırmandı.'],
      ['Kedi ile fare çay içip sohbet etti. Hayvanlar çay içip konuşmaz; hayal ürünü.', 1, 'Kedi ile fare sohbet etti.'],
      ['Dedem bahçeye fidan dikti. Gerçek.', 0, 'Dedem fidan dikti.'],
      ['Ağaç çocuğa selam verdi. Hayal ürünü.', 1, 'Ağaç selam verdi.']
    ], ['Kendine sor: Bu gerçek hayatta olabilir mi?', 'Soru: Gerçek hayatta olabilir mi?']),
    sKart(0, 'Nasıl anlarız?', [
      ['Bir olayın gerçek mi hayal ürünü mü olduğunu anlamak için üç soru sorarız. Birincisi: Bunu gerçek hayatta görebilir miyim?', 'Gerçek hayatta görebilir miyim?'],
      ['İkincisi: Bunu bir kaynaktan araştırıp doğrulayabilir miyim?', 'Araştırıp doğrulayabilir miyim?'],
      ['Üçüncüsü: Olayda konuşan hayvanlar, sihir, devler ve periler gibi olağanüstü şeyler var mı?', 'Olağanüstü şeyler var mı?'],
      ['Olağanüstü şeyler varsa o olay hayal ürünüdür. Masallarda böyle olaylar çok bulunur.', 'Olağanüstü olay = hayal ürünü']
    ], ['Görebiliyor ve doğrulayabiliyorsak gerçektir.', 'Gör · araştır · doğrula']),
    sMetin(1, 'Bir metinde ikisi birlikte', [
      ['Ece sabah erken uyandı.'], ['Pencerenin önüne ekmek kırıntıları koydu.'], ['Bir serçe gelip kırıntıları yedi.'],
      ['*Sonra Ece\'ye teşekkür etti ve ona bir şarkı öğretti.*', 'Sonra Ece\'ye teşekkür etti ve ona bir şarkı öğretti. İşte bu cümle hayal ürünü! Çünkü kuşlar konuşamaz.', 'Son cümle hayal ürünü: kuşlar konuşamaz.']
    ], ['İlk üç cümle gerçek olabilir, son cümle hayal ürünüdür.', 'İlk üç cümle gerçek · son cümle hayal'], ['Bazı metinlerde gerçek olaylarla hayal ürünü olaylar yan yana bulunur. Birlikte okuyalım.', 'Aynı metinde gerçek ve hayal bir arada olabilir.']),
    sResim(2, 'Gerçek olayları anlatan metinler', [
      ['Bu temada Atatürk\'ü ve kahramanlarımızı okuyoruz. Bu metinler gerçek olayları anlatır.', null, null, 'Atatürk\'ü ve kahramanlarımızı anlatan metinler gerçektir.'],
      ['Gerçek olayların tarihi bellidir. Örneğin Cumhuriyet, yirmi dokuz Ekim bin dokuz yüz yirmi üçte ilan edildi.', '🗓️', 'Tarihi bellidir'],
      ['Geçtiği yer bellidir. Atatürk Selanik\'te doğdu.', '📍', 'Yeri bellidir'],
      ['Kişileri gerçekten yaşamıştır.', '🧑', 'Kişileri gerçektir'],
      ['Bu bilgileri kitaplardan ve müzelerden doğrulayabiliriz.', '📚', 'Doğrulanabilir']
    ], ['Gerçek olaylar araştırılıp doğrulanabilir.', 'Tarih · yer · kişi · kaynak']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Gerçek hayatta olabilen olaylar gerçek unsurlardır.', 'Gerçek: hayatta olabilir.', 'Gerçek hayatta olabilen olaylar gerçek unsurlardır.'],
      ['Yalnızca hayalimizde olabilen olaylar hayal ürünüdür.', 'Hayal ürünü: yalnızca hayalde olur.'],
      ['Konuşan hayvanlar, sihir, devler ve periler hayal ürünüdür.', 'Konuşan hayvan, sihir, dev: hayal'],
      ['Bir metinde gerçek ve hayal ürünü olaylar birlikte bulunabilir.', 'İkisi aynı metinde olabilir.']
    ])
  ],
  dene: DeneSinifla(function (r) {
    const l = [], g = r.shuffle(GH_GERCEK), h = r.shuffle(GH_HAYAL);
    for (let t = 0; t < 4; t++) l.push({ yonerge: t === 0 ? 'Her cümleyi oku: gerçek olabilir mi, hayal ürünü mü?' : 'Devam: gerçek mi, hayal mi?', gruplar: ['Gerçek olabilir', 'Hayal ürünü'], ogeler: r.shuffle(g.slice(t * 2, t * 2 + 2).map(function (x) { return { ad: x, grup: 0, neden: 'Bu gerçek hayatta olabilir.' }; }).concat(h.slice(t * 2, t * 2 + 2).map(function (x) { return { ad: x[0], grup: 1, neden: x[1] }; }))), tebrik: 'Harika! Gerçek ile hayali ayırdın.' });
    return l;
  }),
  turler: ['ghHayal', 'ghGercek', 'ghAyir', 'ghMetin', 'ghOkuma', 'ghBilgi'],
  bolumTur: [['ghAyir', 'ghHayal', 'ghGercek'], ['ghMetin', 'ghBilgi'], ['ghOkuma']]
});

/* ---------- t3-2-4 Neden-sonuç ilişkisi ---------- */
/* [neden (tam cümle), neden ("... için" biçimi), sonuç (tam cümle)] */
const TR_NS = [
  ['Yağmur yağdı', 'Yağmur yağdığı için', 'Maç ertelendi'], ['Hava karardı', 'Hava karardığı için', 'Sokak lambaları yandı'], ['Zil çaldı', 'Zil çaldığı için', 'Öğrenciler sınıfa girdi'],
  ['Elektrikler kesildi', 'Elektrikler kesildiği için', 'Mum yaktık'], ['Gece boyunca kar yağdı', 'Gece boyunca kar yağdığı için', 'Okullar tatil oldu'], ['Otobüs gecikti', 'Otobüs geciktiği için', 'Okula geç kaldım'],
  ['Çiçekler sulanmadı', 'Çiçekler sulanmadığı için', 'Yaprakları soldu'], ['Buzdolabının kapağı açık kaldı', 'Buzdolabının kapağı açık kaldığı için', 'Dondurma eridi'], ['Güneş açtı', 'Güneş açtığı için', 'Karlar eridi'],
  ['Rüzgâr çok sert esti', 'Rüzgâr çok sert estiği için', 'Uçurtmanın ipi koptu'], ['Pencere açık kaldı', 'Pencere açık kaldığı için', 'Oda soğudu'], ['Köprü onarıma alındı', 'Köprü onarıma alındığı için', 'Araçlar başka yoldan gitti'],
  ['Sular kesildi', 'Sular kesildiği için', 'Bulaşıklar yıkanamadı'], ['Hava çok sıcaktı', 'Hava çok sıcak olduğu için', 'Herkes gölgeye kaçtı'], ['Yollar buz tuttu', 'Yollar buz tuttuğu için', 'Arabalar çok yavaş gitti'],
  ['Top cama çarptı', 'Top cama çarptığı için', 'Cam kırıldı'], ['Musluk açık unutuldu', 'Musluk açık unutulduğu için', 'Lavabo taştı'], ['Kedi vazoya çarptı', 'Kedi vazoya çarptığı için', 'Vazo yere düştü'],
  ['Bahçeye gübre verildi', 'Bahçeye gübre verildiği için', 'Domatesler iri oldu'], ['Askerlerimiz kahramanca savaştı', 'Askerlerimiz kahramanca savaştığı için', 'Çanakkale geçilmedi'], ['Milletimiz birlik oldu', 'Milletimiz birlik olduğu için', 'Kurtuluş Savaşı kazanıldı'],
  ['Tren rötar yaptı', 'Tren rötar yaptığı için', 'Yolcular istasyonda bekledi'], ['Mert kahvaltı yapmadı', 'Mert kahvaltı yapmadığı için', 'Derste karnı acıktı'], ['Sonbahar geldi', 'Sonbahar geldiği için', 'Ağaçların yaprakları döküldü'],
  ['Çöpler yere atıldı', 'Çöpler yere atıldığı için', 'Park kirlendi'], ['Fidanlar düzenli sulandı', 'Fidanlar düzenli sulandığı için', 'Bahçe yemyeşil oldu'], ['Saatin pili bitti', 'Saatin pili bittiği için', 'Saat durdu'],
  ['Yol çalışması başladı', 'Yol çalışması başladığı için', 'Cadde trafiğe kapatıldı'], ['Tiyatro biletleri tükendi', 'Tiyatro biletleri tükendiği için', 'Oyunu izleyemedik'], ['Süt ocakta unutuldu', 'Süt ocakta unutulduğu için', 'Süt taştı']
];
const TR_NS_OZEL = ['Çanakkale', 'Kurtuluş', 'Mert', 'Ali'];
function nsKucuk(s) { return TR_NS_OZEL.indexOf(s.split(' ')[0]) >= 0 ? s : trIlkKucuk(s); }
const TR_NS_KALIP = [
  function (x) { return [x[1] + ' ' + nsKucuk(x[2]) + '.', 'için']; },
  function (x) { return [x[2] + ', çünkü ' + nsKucuk(x[0]) + '.', 'çünkü']; },
  function (x) { return [x[0] + '. Bu yüzden ' + nsKucuk(x[2]) + '.', 'bu yüzden']; },
  function (x) { return [x[0] + '. Bu nedenle ' + nsKucuk(x[2]) + '.', 'bu nedenle']; }
];
function nsSoru(neden) {
  return function (r) {
    const i = r.int(0, TR_NS.length - 1), x = TR_NS[i], k = r.int(0, TR_NS_KALIP.length - 1), c = TR_NS_KALIP[k](x), dogru = (neden ? x[0] : x[2]) + '.', ters = (neden ? x[2] : x[0]) + '.';
    const baska = r.shuffle(TR_NS.filter(function (y) { return y !== x; })).slice(0, 2).map(function (y, n) { return (n ? y[0] : y[2]) + '.'; }), s = secenekKur(r, dogru, [ters].concat(baska));
    return okumaEkle({ q: neden ? 'Burada anlatılan olayın nedeni (sebebi) hangisidir?' : 'Burada anlatılan durumun sonucu hangisidir?', gk: i + '|' + k, opts: s.opts, ans: s.ans, uzun: true, kanit: { ns: [x[0], x[2]], neden: neden },
      why: 'Neden: "' + x[0] + '." Sonuç: "' + x[2] + '." Bir olayın niçin olduğunu neden, o olay yüzünden ortaya çıkan durumu sonuç anlatır.' }, c[0]);
  };
}
turEkle('nsNeden', 'T.O.3.8', nsSoru(true));
turEkle('nsSonuc', 'T.O.3.8', nsSoru(false));
turEkle('nsSozcuk', 'T.O.3.8', function (r) {
  const i = r.int(0, TR_NS.length - 1), k = r.int(0, TR_NS_KALIP.length - 1), c = TR_NS_KALIP[k](TR_NS[i]), s = secenekKur(r, c[1], ['ama', 've', 'ile', 'gibi', 'kadar', 'bile']);
  return okumaEkle({ q: 'Burada neden ile sonucu birbirine bağlayan söz hangisidir?', gk: i + '|' + k, opts: s.opts, ans: s.ans, kanit: { baglac: c[1] }, why: '"' + trBuyuk(c[1]) + '" sözü, nedeni sonuca bağlar. "İçin, çünkü, bu yüzden, bu nedenle" sözleri neden-sonuç ilişkisi kurar.' }, c[0]);
});
turEkle('nsVar', 'T.O.3.8', function (r) {
  const var_ = r() < 0.55, x = r.pick(TR_NS), c = TR_NS_KALIP[r.int(0, 1)](x)[0];
  if (var_) { const s = secenekKur(r, c, DK_TAM); return { q: 'Aşağıdaki cümlelerin hangisinde neden-sonuç ilişkisi vardır?', gk: 'v' + c, opts: s.opts, ans: s.ans, uzun: true, why: '"' + c + '" cümlesinde bir olayın nedeni ve sonucu birlikte verilmiştir. Neden: ' + x[0] + '. Sonuç: ' + x[2] + '.' }; }
  const d = r.pick(DK_TAM), s = secenekKur(r, d, r.shuffle(TR_NS).slice(0, 3).map(function (y) { return TR_NS_KALIP[r.int(0, 1)](y)[0]; }));
  return { q: 'Aşağıdaki cümlelerin hangisinde neden-sonuç ilişkisi yoktur?', gk: 'y' + d, opts: s.opts, ans: s.ans, uzun: true, why: '"' + d + '" cümlesi yalnızca bir olayı bildiriyor; olayın nedeni söylenmemiş. Öteki cümlelerde "için" ya da "çünkü" ile neden-sonuç ilişkisi kurulmuştur.' };
});
soruTr('nsTamamla', 'T.O.3.8', [
  ['"Çok terlediği için …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'su içti.', ['kalın mont giydi.', 'şemsiyesini açtı.', 'ışığı kapattı.'], 'Terleyen kişi susar; bu yüzden su içer.'],
  ['"Hava çok soğuk olduğu için …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'atkısını ve eldivenini taktı.', ['denize girdi.', 'dondurma aldı.', 'pencereleri sonuna kadar açtı.'], 'Soğuk havada üşümemek için atkı ve eldiven takılır.'],
  ['"Çok yorulduğu için …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'erkenden uyudu.', ['koşuya çıktı.', 'bütün gece oyun oynadı.', 'dağa tırmandı.'], 'Yorulan kişi dinlenmek ister; erken uyur.'],
  ['"Dişini düzenli fırçalamadığı için …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'dişi çürüdü.', ['dişleri parladı.', 'boyu uzadı.', 'gözlük taktı.'], 'Fırçalanmayan dişler çürür.'],
  ['"Kitap okumayı çok sevdiği için …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'kütüphaneye üye oldu.', ['kitaplarını sakladı.', 'hiç kitap almadı.', 'televizyonu açtı.'], 'Okumayı seven biri daha çok kitaba ulaşmak için kütüphaneye üye olur.'],
  ['"Yol kaygan olduğu için …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'dikkatli yürüdü.', ['koşarak gitti.', 'gözlerini kapattı.', 'şarkı söyledi.'], 'Kaygan yolda düşmemek için dikkatli yürünür.'],
  ['"Arkadaşına yardım ettiği için …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'öğretmeni ona teşekkür etti.', ['öğretmeni ona kızdı.', 'arkadaşı ona küstü.', 'sınıfta kimse onu sevmedi.'], 'Yardımseverlik teşekkürle karşılanır.'],
  ['"Tohumu toprağa ekip suladığı için …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'tohum filizlendi.', ['tohum kayboldu.', 'toprak dondu.', 'saksı kırıldı.'], 'Ekilen ve sulanan tohum filizlenir.'],
  ['"… çünkü ödevini bitirmişti." cümlesinin başına hangisi gelmelidir?', 'Zeynep parka gidebildi,', ['Zeynep ödevine başladı,', 'Zeynep defterini aradı,', 'Zeynep öğretmenden süre istedi,'], 'Ödevini bitiren Zeynep parka gidebilir; neden: ödevini bitirmesi.'],
  ['"… çünkü çok acıkmıştı." cümlesinin başına hangisi gelmelidir?', 'Emre yemeğinin hepsini bitirdi,', ['Emre yemeğine hiç dokunmadı,', 'Emre sofradan kalktı,', 'Emre tabağını geri verdi,'], 'Çok acıkan kişi yemeğini bitirir.'],
  ['"… çünkü gözlüğünü evde unutmuştu." cümlesinin başına hangisi gelmelidir?', 'Dedem gazeteyi okuyamadı,', ['Dedem gazeteyi rahatça okudu,', 'Dedem hemen uyudu,', 'Dedem yürüyüşe çıktı,'], 'Gözlüğü olmayınca yazıları okuyamaz.'],
  ['"… çünkü yarın sabah erken kalkacaktı." cümlesinin başına hangisi gelmelidir?', 'Duru erken yattı,', ['Duru geç saate kadar oturdu,', 'Duru alarmı kapattı,', 'Duru film izlemeye başladı,'], 'Erken kalkacak olan kişi erken yatar.'],
  ['"Ali geç kalmıştı. Bu yüzden …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'koşarak gitti.', ['yavaş yavaş yürüdü.', 'parkta oturdu.', 'yolda oyun oynadı.'], 'Geç kalan kişi yetişmek için acele eder.'],
  ['"Ormanda yangın çıktı. Bu yüzden …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'itfaiye ekipleri ormana gitti.', ['herkes ormanda piknik yaptı.', 'ağaçlar çiçek açtı.', 'kuşlar yuva yaptı.'], 'Yangını söndürmek için itfaiye gelir.'],
  ['"Mustafa Kemal okumayı ve öğrenmeyi çok severdi. Bu nedenle …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'okulda çok başarılı oldu.', ['okula gitmek istemedi.', 'kitaplardan uzak durdu.', 'derslerini hiç dinlemedi.'], 'Okumayı ve öğrenmeyi seven öğrenci okulda başarılı olur.'],
  ['"Kumbarasında para biriktirdiği için …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'istediği kitabı alabildi.', ['hiç parası kalmadı.', 'kumbarası kayboldu.', 'harçlığını unuttu.'], 'Para biriktiren kişi istediği şeyi alabilir.'],
  ['"Kütüphanede sessiz olmak gerekir, çünkü …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'insanlar orada kitap okur ve çalışır.', ['kitaplar gürültüden bozulur.', 'kütüphane çok küçüktür.', 'orada kimse bulunmaz.'], 'Gürültü, okuyan ve çalışan insanları rahatsız eder.'],
  ['"Elektriği boşa harcamamalıyız, çünkü …" cümlesi hangisiyle tamamlanırsa anlamlı olur?', 'enerji kaynaklarımız sınırlıdır.', ['lambalar çok güzeldir.', 'karanlık eğlencelidir.', 'elektrik hiç bitmez.'], 'Kaynaklar sınırlı olduğu için tasarruf etmeliyiz.']
]);
soruOkuma('nsOkuma', 'T.O.3.8', OKUMA3, okEtiket('neden', 'sonuc'));
soruDogruYanlis('nsBilgi', 'T.O.3.8', 'Neden-sonuç ilişkisi', [
  'Bir olayın niçin olduğunu "neden" anlatır.', 'Bir olay yüzünden ortaya çıkan durum "sonuç"tur.', '"Çünkü" sözünden sonra olayın nedeni söylenir.', '"Bu yüzden" sözünden sonra sonuç söylenir.', '"Yağmur yağdığı için ıslandık." cümlesinde neden, yağmurun yağmasıdır.', 'Nedeni bulmak için "Niçin?" sorusunu sorarız.', '"İçin, çünkü, bu yüzden, bu nedenle" sözleri neden-sonuç ilişkisi kurar.'
], [
  ['"Çünkü" sözünden sonra olayın sonucu söylenir.', '"Çünkü" sözünden sonra olayın nedeni söylenir.'], ['"Yağmur yağdığı için ıslandık." cümlesinde sonuç, yağmurun yağmasıdır.', 'Yağmurun yağması nedendir; sonuç ıslanmamızdır.'], ['Sonuç her zaman nedenden önce olur.', 'Önce neden olur, sonuç onun ardından ortaya çıkar.'],
  ['Nedeni bulmak için "Nerede?" sorusunu sorarız.', 'Nedeni bulmak için "Niçin?" ya da "Neden?" sorusunu sorarız.'], ['"Bu yüzden" sözünden sonra olayın nedeni söylenir.', '"Bu yüzden" sözünden sonra sonuç söylenir.'], ['"Ve" sözcüğü neden-sonuç ilişkisi kurar.', '"Ve" yalnızca sözcükleri ve cümleleri birbirine bağlar; neden bildirmez.']
]);
konu({ id: 't3-2-4', sinif: 3, ders: 'tur', birim: 1, ad: 'Neden-sonuç ilişkisi', cikti: 'T.O.3.8 · T.D.3.4',
  bolumler: ['Neden ve sonuç', 'Bağlayan sözler', 'Metinde neden-sonuç'],
  sahneler: [
    sIki(0, 'Niçin oldu? Ne oldu?', 'Neden', 'Sonuç', [
      ['Merhaba! Her olayın bir nedeni vardır. Nedenin ardından da bir sonuç ortaya çıkar. Yağmur yağdı.', 0, 'Yağmur yağdı.', 'Merhaba! Her olayın bir nedeni, her nedenin bir sonucu vardır.'],
      ['Bunun sonucunda maç ertelendi.', 1, 'Maç ertelendi.'],
      ['Top cama çarptı.', 0, 'Top cama çarptı.'], ['Cam kırıldı.', 1, 'Cam kırıldı.'],
      ['Çiçekler sulanmadı.', 0, 'Çiçekler sulanmadı.'], ['Yaprakları soldu.', 1, 'Yaprakları soldu.'],
      ['Askerlerimiz kahramanca savaştı.', 0, 'Askerler cesurca savaştı.'], ['Çanakkale geçilmedi.', 1, 'Çanakkale geçilmedi.']
    ], ['Neden önce olur, sonuç onun ardından gelir.', 'Önce neden, sonra sonuç']),
    sOrnek(1, 'Nedeni sonuca bağlayan sözler', [
      ['Nedeni ve sonucu tek cümlede söylemek için bazı sözler kullanırız. Birincisi için sözü.', 'Yağmur yağdığı *için* maç ertelendi.', '"için": önce neden, sonra sonuç'],
      ['İkincisi çünkü. Dikkat et: çünkü sözünden sonra neden gelir.', 'Maç ertelendi, *çünkü* yağmur yağdı.', '"çünkü": önce sonuç, sonra neden'],
      ['Üçüncüsü bu yüzden. Ondan sonra sonuç gelir.', 'Yağmur yağdı. *Bu yüzden* maç ertelendi.', '"bu yüzden": sonra sonuç gelir'],
      ['Bu nedenle sözü de aynı işi görür.', 'Yağmur yağdı. *Bu nedenle* maç ertelendi.', '"bu nedenle": sonra sonuç gelir']
    ], ['Dört cümle de aynı nedeni ve aynı sonucu anlatıyor.', 'için · çünkü · bu yüzden · bu nedenle']),
    sKart(1, 'Nedeni ve sonucu nasıl buluruz?', [
      ['Nedeni bulmak için cümleye niçin diye sorarız. Maç niçin ertelendi?', 'Soru: Maç niçin ertelendi?'],
      ['Cevap nedendir: Çünkü yağmur yağdı.', 'Neden: Yağmur yağdı.'],
      ['Sonucu bulmak için bunun sonunda ne oldu diye sorarız. Yağmur yağınca ne oldu?', 'Soru: Yağmur yağınca ne oldu?'],
      ['Cevap sonuçtur: Maç ertelendi.', 'Sonuç: Maç ertelendi.']
    ], ['Niçin sorusunun cevabı neden, ne oldu sorusunun cevabı sonuçtur.', 'Niçin? → neden · Ne oldu? → sonuç']),
    sMetin(2, 'Metinde neden-sonuç', [
      ['Gece boyunca kar yağdı.'], ['*Bu yüzden* yollar kapandı.', 'Bu yüzden yollar kapandı. Kar yağması neden, yolların kapanması sonuç.', 'Neden: kar yağdı. Sonuç: yollar kapandı.'],
      ['Okullar tatil oldu, *çünkü* servisler yola çıkamadı.', 'Okullar tatil oldu, çünkü servisler yola çıkamadı. Burada neden, çünkü sözünden sonra söylendi.', 'Sonuç: okullar tatil. Neden: servisler çıkamadı.'],
      ['Çocuklar çok sevindiği *için* bahçeye koştu.', 'Çocuklar çok sevindiği için bahçeye koştu. Sevinmeleri neden, bahçeye koşmaları sonuç.', 'Neden: sevindiler. Sonuç: bahçeye koştular.']
    ], ['Bir sonuç, bir sonraki olayın nedeni olabilir.', 'Kar → yollar kapandı → okullar tatil'], ['Şimdi kısa bir metinde nedenleri ve sonuçları birlikte bulalım.', 'Metinde nedenleri ve sonuçları bulalım.']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Bir olayın niçin olduğunu neden anlatır.', 'Neden: olay niçin oldu?', 'Bir olayın niçin olduğunu neden anlatır.'],
      ['O olay yüzünden ortaya çıkan durum sonuçtur.', 'Sonuç: bunun ardından ne oldu?'],
      ['İçin, çünkü, bu yüzden, bu nedenle sözleri nedeni sonuca bağlar.', 'için · çünkü · bu yüzden · bu nedenle'],
      ['Çünkü sözünden sonra neden, bu yüzden sözünden sonra sonuç gelir.', 'çünkü → neden · bu yüzden → sonuç']
    ])
  ],
  dene: DeneEsle(function (r) {
    const l = [], h = r.shuffle(TR_NS);
    for (let t = 0; t < 4; t++) l.push({ yonerge: t === 0 ? 'Her nedeni kendi sonucuyla eşleştir.' : 'Bu nedenlerin de sonuçlarını bul.', ciftler: h.slice(t * 4, t * 4 + 4).map(function (x) { return [x[0] + '.', x[2] + '.']; }), tebrik: 'Harika! Nedenleri sonuçlarıyla eşleştirdin.' });
    return l;
  }),
  turler: ['nsNeden', 'nsSonuc', 'nsSozcuk', 'nsVar', 'nsTamamla', 'nsOkuma', 'nsBilgi'],
  bolumTur: [['nsNeden', 'nsSonuc'], ['nsSozcuk', 'nsVar', 'nsBilgi'], ['nsTamamla', 'nsOkuma']]
});

/* ---------- t3-2-5 Karşılaştırma: benzerlikler ve farklılıklar ---------- */
/* [soru başı ("Kedi ile köpeğin"), benzerlikler, yanlış benzerlikler, farklılıklar, yanlış farklılıklar] */
const KR_CIFT = [
  ['Kedi ile köpeğin', ['İkisi de evcil hayvandır.', 'İkisi de dört ayaklıdır.'], ['İkisi de miyavlar.', 'İkisi de yumurtlar.', 'İkisi de uçar.'], ['Kedi miyavlar, köpek havlar.'], ['Kedi dört ayaklıdır, köpek iki ayaklıdır.', 'Kedi suda, köpek karada yaşar.', 'Kedi tüylüdür, köpek pulludur.']],
  ['Otobüs ile trenin', ['İkisi de çok sayıda yolcu taşır.', 'İkisi de kara taşıtıdır.'], ['İkisi de raylar üzerinde gider.', 'İkisi de havada uçar.', 'İkisi de suda yüzer.'], ['Tren raylar üzerinde, otobüs kara yolunda gider.'], ['Otobüs yolcu taşır, tren taşımaz.', 'Otobüs havada, tren karada gider.', 'Otobüsün tekerleği vardır, trenin yoktur.']],
  ['Elma ile portakalın', ['İkisi de meyvedir.', 'İkisi de ağaçta yetişir.'], ['İkisi de sebzedir.', 'İkisi de toprağın altında yetişir.', 'İkisi de kabuğuyla birlikte yenir.'], ['Portakalın kabuğu soyularak yenir, elma kabuğuyla da yenebilir.'], ['Elma ağaçta, portakal toprağın altında yetişir.', 'Elma meyvedir, portakal sebzedir.', 'Portakalın çekirdeği olabilir, elmanın hiç çekirdeği olmaz.']],
  ['Kitap ile gazetenin', ['İkisi de okunur.', 'İkisi de kâğıda basılır.'], ['İkisi de her gün yeniden basılır.', 'İkisinin de kalın kapağı vardır.', 'İkisi de yalnızca resimlerden oluşur.'], ['Gazete her gün çıkar ve günün haberlerini verir, kitap böyle değildir.'], ['Kitap okunur, gazete okunmaz.', 'Gazete kâğıda, kitap taşa basılır.', 'Kitap yalnızca haber verir, gazete yalnızca masal anlatır.']],
  ['Yaz ile kışın', ['İkisi de birer mevsimdir.', 'İkisi de üçer ay sürer.'], ['İkisinde de kar yağar.', 'İkisinde de hava çok sıcaktır.', 'İkisinde de ağaçlar çiçek açar.'], ['Yazın hava sıcak, kışın soğuk olur.'], ['Yaz bir mevsimdir, kış bir aydır.', 'Yazın günler kısa, kışın uzundur.', 'Yazın kalın, kışın ince giyiniriz.']],
  ['Köy ile şehrin', ['İkisi de insanların yaşadığı yerleşim yeridir.', 'İkisinde de evler ve yollar bulunur.'], ['İkisinde de çok katlı binalar çoğunluktadır.', 'İkisinde de nüfus çok kalabalıktır.', 'İkisinde de herkes çiftçilik yapar.'], ['Şehirde nüfus kalabalıktır, köyde azdır.'], ['Köyde insanlar yaşar, şehirde yaşamaz.', 'Şehirde evler vardır, köyde yoktur.', 'Köyde nüfus kalabalık, şehirde azdır.']],
  ['Kuş ile uçağın', ['İkisi de uçar.', 'İkisinin de kanatları vardır.'], ['İkisi de canlıdır.', 'İkisi de yumurtlar.', 'İkisi de yakıtla çalışır.'], ['Kuş canlıdır, uçak bir taşıttır.'], ['Kuş uçar, uçak uçamaz.', 'Uçağın kanadı vardır, kuşun yoktur.', 'Kuş yolcu taşır, uçak taşımaz.']],
  ['Bisiklet ile otomobilin', ['İkisi de kara taşıtıdır.', 'İkisinin de tekerlekleri vardır.'], ['İkisi de motorla çalışır.', 'İkisinin de dört tekerleği vardır.', 'İkisi de pedal çevrilerek gider.'], ['Bisiklet pedal çevrilerek, otomobil motorla gider.'], ['Bisiklet karada, otomobil denizde gider.', 'Otomobilin tekerleği vardır, bisikletin yoktur.', 'Bisiklet dört, otomobil iki tekerleklidir.']],
  ['Masal ile hikâyenin', ['İkisinde de olaylar anlatılır.', 'İkisinde de kişiler (kahramanlar) vardır.'], ['İkisinde de olayların hepsi gerçektir.', 'İkisi de mutlaka şiir biçiminde yazılır.', 'İkisinde de kişi bulunmaz.'], ['Masalda olağanüstü olaylar bulunur, hikâyedeki olaylar gerçek hayatta olabilecek türdendir.'], ['Masalda kişiler vardır, hikâyede yoktur.', 'Hikâyede olay anlatılır, masalda anlatılmaz.', 'Masal yazıyla, hikâye yalnızca resimle anlatılır.']],
  ['Arı ile karıncanın', ['İkisi de böcektir.', 'İkisi de topluluk hâlinde yaşar.'], ['İkisi de bal yapar.', 'İkisi de dört ayaklıdır.', 'İkisi de suda yaşar.'], ['Arı bal yapar, karınca yapmaz.'], ['Arı böcektir, karınca kuştur.', 'Karınca çalışır, arı hiç çalışmaz.', 'Arı topluluk hâlinde, karınca tek başına yaşar.']],
  ['Mektup ile telefon görüşmesinin', ['İkisi de haberleşmek için kullanılır.', 'İkisiyle de uzaktaki biriyle iletişim kurulur.'], ['İkisinde de karşımızdakinin sesini duyarız.', 'İkisi de kâğıda yazılır.', 'İkisi de zarfa konur.'], ['Mektup yazılır, telefonda konuşulur.'], ['Mektup haberleşme aracıdır, telefon değildir.', 'Telefonla uzaktakilere ulaşılır, mektupla ulaşılamaz.', 'Mektupta ses duyulur, telefonda duyulmaz.']],
  ['23 Nisan ile 29 Ekim\'in', ['İkisi de millî bayramımızdır.', 'İkisinde de törenler yapılır.'], ['İkisi de aynı gün kutlanır.', 'İkisi de dinî bayramdır.', 'İkisi de yaz mevsiminde kutlanır.'], ['23 Nisan ilkbaharda, 29 Ekim sonbaharda kutlanır.', '23 Nisan\'da Türkiye Büyük Millet Meclisinin açılışı, 29 Ekim\'de Cumhuriyet\'in ilanı kutlanır.'], ['23 Nisan millî bayramdır, 29 Ekim değildir.', '29 Ekim\'de tören yapılır, 23 Nisan\'da yapılmaz.', '23 Nisan kışın, 29 Ekim yazın kutlanır.']],
  ['Göl ile denizin', ['İkisi de büyük su birikintisidir.', 'İkisinde de balıklar yaşayabilir.'], ['İkisi de akarsudur.', 'İkisinin de suyu içilir.', 'İkisinde de hiç canlı yaşamaz.'], ['Deniz, gölden çok daha büyüktür.'], ['Gölde su vardır, denizde yoktur.', 'Denizde balık yaşar, gölde hiçbir canlı yaşamaz.', 'Göl, denizden çok daha büyüktür.']],
  ['Kalem ile silginin', ['İkisi de okul aracıdır.', 'İkisi de kalem kutusuna konabilir.'], ['İkisi de yazı yazmaya yarar.', 'İkisi de yazıyı silmeye yarar.', 'İkisi de kâğıttan yapılır.'], ['Kalem yazmaya, silgi silmeye yarar.'], ['Kalem okul aracıdır, silgi değildir.', 'Silgi yazar, kalem siler.', 'Kalem kâğıttan, silgi camdan yapılır.']]
];
turEkle('krBenzer', 'T.O.3.7', function (r) {
  const x = r.pick(KR_CIFT), d = r.pick(x[1]), s = secenekKur(r, d, x[2]);
  return { q: x[0] + ' benzer (ortak) yönü hangisidir?', gk: d, opts: s.opts, ans: s.ans, uzun: true, kanit: { kr: x[0], tur: 'b' }, why: 'Benzerlik, iki şeyin ortak yönüdür: ' + d + ' Öteki seçenekler ikisi için de doğru değildir.' };
});
turEkle('krFark', 'T.O.3.7', function (r) {
  const x = r.pick(KR_CIFT), d = r.pick(x[3]), s = secenekKur(r, d, x[4]);
  return { q: x[0] + ' farklı yönü hangisidir?', gk: d, opts: s.opts, ans: s.ans, uzun: true, kanit: { kr: x[0], tur: 'f' }, why: 'Farklılık, iki şeyi birbirinden ayıran yöndür: ' + d + ' Öteki seçeneklerde yanlış bilgi verilmiştir.' };
});
turEkle('krTur', 'T.O.3.7', function (r) {
  const x = r.pick(KR_CIFT), benzer = r() < 0.5, c = r.pick(benzer ? x[1] : x[3]);
  return okumaEkle({ q: 'Bu cümle, karşılaştırılan iki şeyin benzerliğini mi yoksa farklılığını mı bildirir?', gk: c, opts: ['Benzerliğini', 'Farklılığını', 'İkisini de bildirmez'], ans: benzer ? 0 : 1, kanit: { tur: benzer ? 'b' : 'f' }, why: benzer ? '"İkisi de" sözü ortak bir yönü, yani benzerliği gösterir.' : 'Cümlede iki şeyin birbirinden ayrılan yönü söylenmiştir; bu bir farklılıktır.' }, c);
});
/* [sıfat, karşıtı, "aynı" biçimi] — ek almış biçimler elle yazıldı */
const KR_SIFAT = [['uzundur', 'kısadır', 'aynı boydadır', 'uzun', 'kısa'], ['hızlıdır', 'yavaştır', 'aynı hızdadır', 'hızlı', 'yavaş'], ['büyüktür', 'küçüktür', 'aynı yaştadır', 'büyük', 'küçük'], ['güçlüdür', 'güçsüzdür', 'aynı güçtedir', 'güçlü', 'güçsüz']];
function krAdlar(r, n) { return r.shuffle(TR_ADLAR).slice(0, n); }
function krDen(ad) { return ad + '\'' + trEk(ad, 'den'); }
turEkle('krDaha', 'T.O.3.7', function (r) {
  const a = krAdlar(r, 2), si = r.pick(KR_SIFAT), ters = r() < 0.5, c = a[0] + ', ' + krDen(a[1]) + ' daha ' + si[ters ? 1 : 0] + '.';
  const d = a[1] + ', ' + krDen(a[0]) + ' daha ' + si[ters ? 0 : 1] + '.', s = secenekKur(r, d, [a[1] + ', ' + krDen(a[0]) + ' daha ' + si[ters ? 1 : 0] + '.', a[0] + ' ile ' + a[1] + ' ' + si[2] + '.', a[0] + ', ' + krDen(a[1]) + ' daha ' + si[ters ? 0 : 1] + '.']);
  return okumaEkle({ q: 'Bu cümleye göre aşağıdakilerden hangisi doğrudur?', gk: c, opts: s.opts, ans: s.ans, uzun: true, kanit: { daha: [a[0], a[1], si[ters ? 4 : 3]] }, why: a[0] + ' daha ' + si[ters ? 4 : 3] + ' olduğuna göre ' + a[1] + ' daha ' + si[ters ? 3 : 4] + ' olur. Karşılaştırma yaparken "daha" sözcüğünü kullanırız.' }, c);
});
turEkle('krEn', 'T.O.3.7', function (r) {
  const a = krAdlar(r, 3), si = r.pick(KR_SIFAT), en = r() < 0.5, da = 'aıou'.indexOf(trSonUnlu(a[1])) >= 0 ? ' da ' : ' de ';
  const c = a[0] + ', ' + krDen(a[1]) + ' daha ' + si[0] + '. ' + a[1] + da + krDen(a[2]) + ' daha ' + si[0] + '.', d = en ? a[0] : a[2], s = secenekKur(r, d, a.filter(function (x) { return x !== d; }).concat(['Bilinemez']));
  return okumaEkle({ q: 'Buna göre en ' + si[en ? 3 : 4] + ' olan kimdir?', gk: c + en, opts: s.opts, ans: s.ans, kanit: { sira: a, en: en },
    why: 'Sıralama: ' + a.join(', ') + ' (en ' + si[3] + ' olandan en ' + si[4] + ' olana). En ' + si[en ? 3 : 4] + ' olan ' + d + '. Üç ya da daha çok şeyi karşılaştırırken "en" sözcüğünü kullanırız.' }, c);
});
soruDogruYanlis('krBilgi', 'T.O.3.7', 'Karşılaştırma', [
  'Karşılaştırma yaparken iki şeyin benzer ve farklı yönlerine bakarız.', 'Benzerlik, iki şeyin ortak yönüdür.', 'Farklılık, iki şeyi birbirinden ayıran yöndür.', '"İkisi de" sözü bir benzerliği anlatır.', '"Daha" sözcüğü karşılaştırma yaparken kullanılır.', '"En" sözcüğü, bir şeyin ötekilerin hepsinden üstün olduğunu bildirir.', '"Gibi" ve "kadar" sözcükleri benzerlik bildirir.'
], [
  ['Benzerlik, iki şeyi birbirinden ayıran yöndür.', 'İki şeyi ayıran yön farklılıktır; benzerlik ortak yöndür.'], ['Karşılaştırma yalnızca tek bir şey hakkında yapılır.', 'Karşılaştırma en az iki şey arasında yapılır.'], ['"İkisi de" sözü bir farklılığı anlatır.', '"İkisi de" sözü ortak yönü, yani benzerliği anlatır.'],
  ['İki şeyin hem benzer hem farklı yönleri birlikte bulunamaz.', 'İki şeyin benzer yönleri de farklı yönleri de olabilir.'], ['"Ali, Can\'dan daha uzundur." cümlesinde karşılaştırma yoktur.', 'Bu cümlede Ali ile Can\'ın boyları karşılaştırılmıştır.'], ['"En" sözcüğü iki şeyin eşit olduğunu bildirir.', '"En" sözcüğü, bir şeyin hepsinden üstün olduğunu bildirir; eşitlik için "kadar" kullanılır.']
]);
konu({ id: 't3-2-5', sinif: 3, ders: 'tur', birim: 1, ad: 'Karşılaştırma: benzerlikler ve farklılıklar', cikti: 'T.O.3.7 · T.D.3.4',
  bolumler: ['Benzer yönler', 'Farklı yönler', 'Karşılaştırma sözleri'],
  sahneler: [
    sIki(0, 'Kedi ile köpeği karşılaştıralım', 'Benzerlikler', 'Farklılıklar', [
      ['Merhaba! İki şeyi yan yana koyup benzer ve farklı yönlerine bakmaya karşılaştırma denir. Kedi ile köpeği karşılaştıralım. İkisi de evcil hayvandır.', 0, 'İkisi de evcil hayvandır.', 'Merhaba! Karşılaştırma: benzer ve farklı yönleri bulmak.'],
      ['İkisi de dört ayaklıdır. Bunlar benzerliklerdir.', 0, 'İkisi de dört ayaklıdır.'],
      ['Şimdi farklılıklara bakalım. Kedi miyavlar, köpek havlar.', 1, 'Kedi miyavlar, köpek havlar.'],
      ['Kedi ağaca tırmanır, köpek tırmanamaz.', 1, 'Kedi tırmanır, köpek tırmanamaz.']
    ], ['Benzerlik ortak yöndür, farklılık ayıran yöndür.', 'İkisi de … → benzerlik']),
    sIki(1, 'İki millî bayramımız', '23 Nisan', '29 Ekim', [
      ['Bu temada millî bayramlarımızı öğreniyoruz. İkisini karşılaştıralım. Yirmi üç Nisan ilkbaharda kutlanır.', 0, 'İlkbaharda kutlanır.'],
      ['Yirmi dokuz Ekim sonbaharda kutlanır.', 1, 'Sonbaharda kutlanır.'],
      ['Yirmi üç Nisan\'da Meclisimizin açılışını kutlarız.', 0, 'Meclisin açılışı'],
      ['Yirmi dokuz Ekim\'de Cumhuriyet\'in ilanını kutlarız.', 1, 'Cumhuriyet\'in ilanı'],
      ['Peki benzerlikleri ne? İkisi de millî bayramımızdır.', 0, 'Millî bayram'],
      ['İkisinde de törenler yapılır, bayraklar asılır.', 1, 'Millî bayram']
    ], ['İki şeyin hem benzer hem farklı yönleri olabilir.', 'Benzer: millî bayram · Farklı: tarih ve anlam']),
    sOrnek(2, 'Karşılaştırma sözleri', [
      ['Karşılaştırma yaparken bazı sözcükler bize yardım eder. Daha sözcüğü iki şeyi karşılaştırır.', 'Ali, Can\'dan *daha* uzundur.', '"daha": iki şey arasında'],
      ['En sözcüğü, birinin hepsinden üstün olduğunu söyler.', 'Sınıfın *en* uzunu Ali\'dir.', '"en": hepsinin içinde'],
      ['Kadar sözcüğü eşitlik bildirir.', 'Ece, Elif *kadar* hızlı koşar.', '"kadar": eşit'],
      ['Gibi sözcüğü benzerlik bildirir.', 'Kardeşim tavşan *gibi* zıplıyor.', '"gibi": benzer']
    ], ['Daha, en, kadar, gibi: karşılaştırma sözleridir.', 'daha · en · kadar · gibi']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Karşılaştırma yaparken benzer ve farklı yönlere bakarız.', 'Karşılaştırma: benzer + farklı yönler', 'Karşılaştırma yaparken benzer ve farklı yönlere bakarız.'],
      ['Benzerlik ortak yöndür. İkisi de sözüyle anlatılır.', 'Benzerlik: "İkisi de …"'],
      ['Farklılık, iki şeyi birbirinden ayıran yöndür.', 'Farklılık: "Biri …, öteki …"'],
      ['Daha, en, kadar, gibi sözcükleri karşılaştırma yapar.', 'daha · en · kadar · gibi']
    ])
  ],
  dene: DeneSinifla(function (r) {
    const l = [], h = r.shuffle(KR_CIFT).slice(0, 4);
    h.forEach(function (x, t) { const o = x[1].map(function (c) { return { ad: c, grup: 0, neden: '"İkisi de" ortak yönü gösterir: benzerlik.' }; }).concat(x[3].map(function (c) { return { ad: c, grup: 1, neden: 'Burada iki şeyi ayıran yön söyleniyor: farklılık.' }; })); l.push({ yonerge: x[0] + ' karşılaştırması: her cümle benzerlik mi, farklılık mı?', gruplar: ['Benzerlik', 'Farklılık'], ogeler: r.shuffle(o), tebrik: 'Harika! Benzerlik ile farklılığı ayırdın.' }); });
    return l;
  }),
  turler: ['krBenzer', 'krFark', 'krTur', 'krDaha', 'krEn', 'krBilgi'],
  bolumTur: [['krBenzer', 'krTur'], ['krFark', 'krBilgi'], ['krDaha', 'krEn']]
});
