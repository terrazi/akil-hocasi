/* ===== 3. sınıf Hayat Bilgisi · 1. Ünite: Okulumuzda Hayat =====
   Program: HB.3.1.1 – HB.3.1.10 (okul ve okulumuzdaki yaşam, kurallar, arkadaşlık, sorumluluk) */
BIRIM['3|hay'] = ['1. Ünite: Okulumuzda Hayat', '2. Ünite: Evimizde Hayat', '3. Ünite: Sağlıklı Hayat', '4. Ünite: Güvenli Hayat', '5. Ünite: Ülkemizde Hayat', '6. Ünite: Doğada Hayat',
  '7. Ek Ünite: Bilim, Teknoloji ve Sanat'];

/* ---------- h3-1-1 Okulumuzu tanıyalım ---------- */
/* [bölüm, ne işe yarar, emoji] */
const OKUL_BOLUM = [
  ['sınıf', 'derslerin işlendiği yerdir', '🪑'],
  ['kütüphane', 'kitap okunan ve ödünç alınan yerdir', '📚'],
  ['müdür odası', 'okul müdürünün çalıştığı yerdir', '🏫'],
  ['öğretmenler odası', 'öğretmenlerin dinlenip hazırlık yaptığı yerdir', '👩‍🏫'],
  ['revir', 'rahatsızlanan öğrencilere ilk yardım yapılan yerdir', '🩹'],
  ['yemekhane', 'öğrencilerin yemek yediği yerdir', '🍽️'],
  ['spor salonu', 'beden eğitimi derslerinin yapıldığı yerdir', '🤸'],
  ['bahçe', 'teneffüslerde oyun oynanan yerdir', '🌳'],
  ['kantin', 'öğrencilerin ihtiyaçlarını satın aldığı yerdir', '🥪'],
  ['bilişim sınıfı', 'bilgisayarla ders yapılan yerdir', '💻'],
  ['rehberlik servisi', 'öğrencilere rehberlik desteği verilen yerdir', '💬'],
  ['konferans salonu', 'tören ve gösterilerin yapıldığı yerdir', '🎭']
];
/* [görevli, ne yapar] */
const OKUL_GOREVLI = [
  ['okul müdürü', 'okulu yönetir', 'okulu yöneten'],
  ['müdür yardımcısı', 'müdüre yardım eder, işleri düzenler', 'müdüre yardım eden ve işleri düzenleyen'],
  ['sınıf öğretmeni', 'derslerimizi anlatır, bize rehberlik eder', 'derslerimizi anlatan ve bize rehberlik eden'],
  ['rehber öğretmen', 'sorunlarımızda bize destek olur', 'sorunlarımızda bize destek olan'],
  ['memur', 'okulun yazışma ve kayıt işlerini yürütür', 'okulun yazışma ve kayıt işlerini yürüten'],
  ['hizmetli', 'okulun temizliğini ve düzenini sağlar', 'okulun temizliğini ve düzenini sağlayan'],
  ['güvenlik görevlisi', 'okulun güvenliğini sağlar', 'okulun güvenliğini sağlayan'],
  ['kantin görevlisi', 'kantinde satış yapar', 'kantinde satış yapan'],
  ['servis şoförü', 'öğrencileri güvenle okula getirip götürür', 'öğrencileri güvenle okula getirip götüren']
];
turEkle('hobNe', 'HB.3.1.1', function (r) {
  const x = r.pick(OKUL_BOLUM), s = secenekKur(r, x[1], r.shuffle(OKUL_BOLUM.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: 'Okulumuzdaki "' + x[0] + '" ne işe yarar?', gk: 'hob|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ', ' + x[1] + '.' };
});
turEkle('hobNere', 'HB.3.1.1', function (r) {
  const x = r.pick(OKUL_BOLUM), s = secenekKur(r, x[0], r.shuffle(OKUL_BOLUM.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Okulda ' + x[1].replace(' yerdir', '') + ' yer hangi bölümdür?', gk: 'hobn|' + x[0], opts: s.opts, ans: s.ans, why: 'Bu bölüm ' + trDir(x[0]) + ': ' + x[1] + '.' };
});
turEkle('hogGorev', 'HB.3.1.2', function (r) {
  const x = r.pick(OKUL_GOREVLI), s = secenekKur(r, x[1], r.shuffle(OKUL_GOREVLI.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: 'Okulumuzda "' + x[0] + '" ne yapar?', gk: 'hog|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' };
});
turEkle('hogKim', 'HB.3.1.2', function (r) {
  const x = r.pick(OKUL_GOREVLI), s = secenekKur(r, x[0], r.shuffle(OKUL_GOREVLI.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Okulumuzda ' + x[2] + ' kişi kimdir?', gk: 'hogk|' + x[0], opts: s.opts, ans: s.ans, why: x[2].charAt(0).toLocaleUpperCase('tr') + x[2].slice(1) + ' kişi ' + trDir(x[0]) + '.' };
});
turEkle('hobDurum', 'HB.3.1.1', function (r) {
  const durum = [
    ['Dizin kanadı ve küçük bir yaran oldu.', 'revir', 'Rahatsızlanınca ya da yaralanınca revire gidilir.'],
    ['Bir masal kitabı ödünç almak istiyorsun.', 'kütüphane', 'Kitap ödünç almak için kütüphaneye gidilir.'],
    ['Öğle yemeği saati geldi.', 'yemekhane', 'Yemek yemek için yemekhaneye gidilir.'],
    ['Beden eğitimi dersin var.', 'spor salonu', 'Beden eğitimi dersleri spor salonunda yapılır.'],
    ['Okulun 23 Nisan töreni var.', 'konferans salonu', 'Törenler konferans salonunda ya da bahçede yapılır.'],
    ['Bilgisayarda araştırma yapacaksın.', 'bilişim sınıfı', 'Bilgisayarla çalışmak için bilişim sınıfına gidilir.'],
    ['Bir sorunun var, konuşmak istiyorsun.', 'rehberlik servisi', 'Sorunlarımızı rehberlik servisinde paylaşabiliriz.'],
    ['Teneffüste oyun oynayacaksın.', 'bahçe', 'Teneffüslerde bahçede oyun oynarız.']
  ];
  const x = r.pick(durum), s = secenekKur(r, x[1], r.shuffle(OKUL_BOLUM.filter(function (y) { return y[0] !== x[1]; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: x[0] + ' Okulun hangi bölümüne gitmelisin?', gk: 'hobd|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});

konu({ id: 'h3-1-1', sinif: 3, ders: 'hay', birim: 0, ad: 'Okulumuzu tanıyalım', cikti: 'HB.3.1.1 · HB.3.1.2',
  bolumler: ['Okulun bölümleri', 'Okulda çalışanlar', 'Nereye gitmeliyim?'],
  sahneler: [
    sResim(0, 'Okulumuzun bölümleri', [
      ['Merhaba! Okulumuzun her bölümünün bir görevi vardır. Derslerimizi sınıfta işleriz.', '🪑', 'Sınıf', 'Dersler burada işlenir.'],
      ['Kitap okumak ve ödünç almak için kütüphaneye gideriz.', '📚', 'Kütüphane', 'Kitaplar burada.'],
      ['Rahatsızlanırsak revire gideriz.', '🩹', 'Revir', 'İlk yardım burada.'],
      ['Beden eğitimi derslerimizi spor salonunda yaparız.', '🤸', 'Spor salonu', 'Beden eğitimi burada.']
    ], ['Her bölümün ayrı bir görevi vardır.', 'Sınıf · kütüphane · revir · spor salonu']),
    sIki(1, 'Okulda çalışanlar', 'Görevli', 'Ne yapar?', [
      ['Okulumuzda bizim için çalışan pek çok kişi vardır.', null, null, 'Okulda birçok görevli bizim için çalışır.'],
      ['Okul müdürü.', 0, 'okul müdürü'],
      ['Okulu yönetir.', 1, 'okulu yönetir'],
      ['Sınıf öğretmeni.', 0, 'sınıf öğretmeni'],
      ['Derslerimizi anlatır, bize rehberlik eder.', 1, 'derslerimizi anlatır'],
      ['Hizmetli.', 0, 'hizmetli'],
      ['Okulun temizliğini ve düzenini sağlar.', 1, 'temizliği sağlar'],
      ['Güvenlik görevlisi.', 0, 'güvenlik görevlisi'],
      ['Okulun güvenliğini sağlar.', 1, 'güvenliği sağlar']
    ], ['Okul çalışanlarına saygılı davranmalıyız.', 'Herkese saygı']),
    sKart(2, 'Aklında kalsın', [
      ['Okulumuz', 'Öğrendiğimiz, oynadığımız ve arkadaşlık kurduğumuz yerdir.'],
      ['Bölümler', 'Her bölümün ayrı bir görevi vardır; doğru bölüme gitmeliyiz.'],
      ['Çalışanlar', 'Okulda çalışan herkese selam verir, saygılı davranırız.']
    ], ['Okulumuzu tanımak, orada rahat etmemizi sağlar.', 'Okulumuzu tanıyalım'])
  ],
  dene: DeneSecim(function (r) {
    const l = [];
    for (let t = 0; t < 4; t++) {
      const x = r.pick(OKUL_BOLUM), s = secenekKur(r, x[0], r.shuffle(OKUL_BOLUM.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
      l.push({ yonerge: t === 0 ? 'Anlatılan bölüm hangisidir?' : 'Peki bu hangi bölümdür?', soru: x[2] + ' ' + x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1) + '.', secenekler: s.opts, dogru: s.ans, ipucu: 'Okulda bu işin yapıldığı yeri düşün.' });
    }
    return l;
  }),
  turler: ['hobNe', 'hobNere', 'hogGorev', 'hogKim', 'hobDurum'], bolumTur: [['hobNe', 'hobNere'], ['hogGorev', 'hogKim'], ['hobDurum', 'hobNere']] });

/* ---------- h3-1-2 Okulda ve sınıfta kurallar ---------- */
/* [kural, nedeni] */
const OKUL_KURAL = [
  ['Derse zamanında gelmek', 'ders akışı bölünmez, herkes baştan dinler'],
  ['Söz alarak konuşmak', 'herkes sırayla konuşur, kimse bölünmez'],
  ['Arkadaşımızı dinlemek', 'anlaşmak kolaylaşır, saygı gösterilmiş olur'],
  ['Sınıfı temiz tutmak', 'sağlıklı ve düzenli bir ortamda ders yaparız'],
  ['Merdivenlerde koşmamak', 'düşme ve çarpışma kazaları önlenir'],
  ['Sıramızı beklemek', 'herkes hakkını alır, karışıklık olmaz'],
  ['Ödevleri zamanında yapmak', 'öğrendiklerimiz pekişir, geride kalmayız'],
  ['Eşyalara zarar vermemek', 'okul eşyaları hepimizin ortak malıdır'],
  ['Teneffüste kavga etmemek', 'kimse incinmez, oyun keyifli olur'],
  ['Kantinde sıraya girmek', 'herkes sırayla alır, itişme olmaz'],
  ['Çöpleri çöp kutusuna atmak', 'okul temiz ve sağlıklı kalır'],
  ['Zil çalınca sınıfa geçmek', 'ders zamanında başlar'],
  ['Başkasının eşyasını izinsiz almamak', 'kimsenin hakkına girilmez'],
  ['Öğretmeni dikkatle dinlemek', 'konuyu daha iyi anlarız'],
  ['Kaba söz kullanmamak', 'kimsenin kalbi kırılmaz']
];
const DAVRANIS_DOGRU = ['Arkadaşına yardım etmek', 'Söz alıp konuşmak', 'Çöpü çöp kutusuna atmak', 'Sıraya girmek', 'Kütüphanede sessiz olmak', 'Okul eşyalarını korumak', 'Yaşlılara yer vermek', 'Selam vermek'];
const DAVRANIS_YANLIS = ['Arkadaşının sözünü kesmek', 'Koridorda koşmak', 'Sıraya girmemek', 'Duvarlara yazı yazmak', 'Çöpü yere atmak', 'Kaba söz kullanmak', 'Başkasının eşyasını izinsiz almak', 'Derste gürültü yapmak'];
turEkle('hkNeden', 'HB.3.1.4', function (r) {
  const x = r.pick(OKUL_KURAL), s = secenekKur(r, x[1], r.shuffle(OKUL_KURAL.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: '"' + x[0] + '" kuralı neden vardır?', gk: 'hkn|' + x[0], opts: s.opts, ans: s.ans, why: 'Bu kural sayesinde ' + x[1] + '.' };
});
turEkle('hkDogru', 'HB.3.1.4', function (r) {
  const d = r() < 0.5;
  if (d) { const x = r.pick(DAVRANIS_DOGRU), s = secenekKur(r, x, r.shuffle(DAVRANIS_YANLIS).slice(0, 3)); return { q: 'Hangisi okulda yapılması gereken doğru bir davranıştır?', gk: 'hkd|' + x, opts: s.opts, ans: s.ans, why: '"' + x + '" doğru bir davranıştır; herkesin rahat etmesini sağlar.' }; }
  const x = r.pick(DAVRANIS_YANLIS), s = secenekKur(r, x, r.shuffle(DAVRANIS_DOGRU).slice(0, 3));
  return { q: 'Hangisi okulda yapılmaması gereken bir davranıştır?', gk: 'hky|' + x, opts: s.opts, ans: s.ans, why: '"' + x + '" yanlış bir davranıştır; başkalarını rahatsız eder ya da zarar verir.' };
});
turEkle('hkSonuc', 'HB.3.1.4', function (r) {
  const sonuc = [
    ['Herkes aynı anda konuşursa', 'kimse kimseyi duymaz ve anlaşamayız'],
    ['Merdivenlerde koşarsak', 'düşüp yaralanabiliriz'],
    ['Çöpleri yere atarsak', 'okulumuz kirlenir ve sağlıksız olur'],
    ['Sıraya girmezsek', 'itişme olur ve kimse düzenli alamaz'],
    ['Ödevimizi yapmazsak', 'konuyu öğrenemeyiz ve geride kalırız'],
    ['Okul eşyalarına zarar verirsek', 'hepimiz o eşyadan yoksun kalırız'],
    ['Derse geç kalırsak', 'dersin başını kaçırır ve arkadaşlarımızı bölmüş oluruz'],
    ['Kaba söz kullanırsak', 'arkadaşlarımızın kalbini kırarız']
  ];
  const x = r.pick(sonuc), s = secenekKur(r, x[1], r.shuffle(sonuc.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: x[0] + ' ne olur?', gk: 'hks|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' ' + x[1] + '.' };
});

konu({ id: 'h3-1-2', sinif: 3, ders: 'hay', birim: 0, ad: 'Okulda ve sınıfta kurallar', cikti: 'HB.3.1.4',
  bolumler: ['Kurallar neden var?', 'Sınıf kurallarımız', 'Kurallara uymazsak'],
  sahneler: [
    sIki(0, 'Kurallar hepimiz için', 'Kural', 'Neden?', [
      ['Merhaba! Birlikte yaşadığımız her yerde kurallar vardır. Kurallar hepimizin rahat etmesi içindir.', null, null, 'Merhaba! Kurallar hepimizin rahatı içindir.'],
      ['Söz alarak konuşmak.', 0, 'Söz alarak konuşmak'],
      ['Böylece herkes sırayla konuşur, kimse bölünmez.', 1, 'Herkes sırayla konuşur.'],
      ['Merdivenlerde koşmamak.', 0, 'Merdivenlerde koşmamak'],
      ['Böylece düşme kazaları önlenir.', 1, 'Kazalar önlenir.'],
      ['Sınıfı temiz tutmak.', 0, 'Sınıfı temiz tutmak'],
      ['Böylece sağlıklı bir ortamda ders yaparız.', 1, 'Sağlıklı ortam']
    ], ['Her kuralın bir nedeni vardır.', 'Kuralın bir nedeni vardır.']),
    sResim(1, 'Sınıf kurallarımız', [
      ['Derse zamanında geliriz.', '⏰', 'Zamanında gel', 'Ders zamanında başlasın.'],
      ['Söz alarak konuşuruz.', '✋', 'Söz al', 'Sırayla konuşalım.'],
      ['Arkadaşımızı dikkatle dinleriz.', '👂', 'Dinle', 'Saygı gösterelim.'],
      ['Sınıfımızı temiz ve düzenli tutarız.', '🧹', 'Temiz tut', 'Sağlıklı ortam.']
    ], ['Kurallara birlikte karar verir, birlikte uyarız.', 'Birlikte karar, birlikte uygulama']),
    sKart(2, 'Kurallara uymazsak', [
      ['Düzen bozulur', 'Herkes aynı anda konuşursa kimse kimseyi duyamaz.'],
      ['Kazalar olur', 'Koridorda koşmak düşmeye ve çarpışmaya yol açar.'],
      ['Haklar çiğnenir', 'Sıraya girmezsek başkalarının hakkını yemiş oluruz.']
    ], ['Kurallar özgürlüğümüzü değil, güvenliğimizi korur.', 'Kurallar bizi korur.'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(DAVRANIS_DOGRU).slice(0, 3).forEach(function (x) { l.push({ ad: x, grup: 0, neden: 'Bu davranış herkesin rahat etmesini sağlar; doğrudur.' }); });
      r.shuffle(DAVRANIS_YANLIS).slice(0, 3).forEach(function (x) { l.push({ ad: x, grup: 1, neden: 'Bu davranış başkalarını rahatsız eder ya da zarar verir; yanlıştır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Davranışları doğru ve yanlış olarak ayır.', gruplar: ['Doğru davranış', 'Yanlış davranış'], genis: true, ogeler: tur(), tebrik: 'Harika! Doğru davranışları biliyorsun.' },
      { yonerge: 'Bir tur daha. Bu davranış başkasını rahatsız eder mi?', gruplar: ['Doğru davranış', 'Yanlış davranış'], genis: true, ogeler: tur(), tebrik: 'Doğru! Başkalarını düşünmek önemli.' },
      { yonerge: 'Son tur.', gruplar: ['Doğru davranış', 'Yanlış davranış'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Kuralları çok iyi öğrendin.' }
    ];
  }),
  turler: ['hkNeden', 'hkDogru', 'hkSonuc'], bolumTur: [['hkNeden'], ['hkDogru'], ['hkSonuc', 'hkNeden']] });
