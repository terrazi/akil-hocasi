/* ===== 4. sınıf Sosyal Bilgiler · 1-2. ünitelerin ek konuları ===== */

const SB_HAK = [
  ['eğitim hakkı', 'her çocuğun okula gidip öğrenme hakkıdır', 'Okul çağındaki her çocuk ücretsiz eğitim alır.'],
  ['sağlık hakkı', 'her çocuğun bakım ve tedavi görme hakkıdır', 'Hastalandığında doktora gitmek senin hakkındır.'],
  ['barınma hakkı', 'her çocuğun güvenli bir evde yaşama hakkıdır', 'Her çocuğun başını sokacak bir evi olmalıdır.'],
  ['beslenme hakkı', 'her çocuğun yeterli ve düzenli beslenme hakkıdır', 'Sağlıklı büyümek için düzenli beslenmek gerekir.'],
  ['oyun hakkı', 'her çocuğun oynama ve dinlenme hakkıdır', 'Oyun, çocuğun gelişiminin bir parçasıdır.'],
  ['korunma hakkı', 'her çocuğun şiddetten ve ihmalden korunma hakkıdır', 'Hiçbir çocuk incitilemez ya da ihmal edilemez.'],
  ['görüşünü söyleme hakkı', 'her çocuğun kendini ifade etme hakkıdır', 'Seni ilgilendiren konularda fikrin sorulmalıdır.'],
  ['isim ve vatandaşlık hakkı', 'her çocuğun bir adı ve vatandaşlığı olma hakkıdır', 'Doğan her çocuk nüfusa kaydedilir.']
];
const SB_SORUMLU = [
  ['ders çalışmak', 'öğrenci', 'Öğrenci olarak derslerine düzenli çalışmalısın.'],
  ['odasını toplamak', 'birey', 'Kendi eşyalarını toplamak kişisel sorumluluktur.'],
  ['kardeşine yardım etmek', 'aile', 'Ailede birbirine yardım etmek bir sorumluluktur.'],
  ['sınıfı temiz tutmak', 'okul', 'Okulda ortak alanları temiz tutmak hepimizin sorumluluğudur.'],
  ['çöpü çöp kutusuna atmak', 'toplum', 'Çevreyi temiz tutmak toplumsal bir sorumluluktur.'],
  ['trafik kurallarına uymak', 'toplum', 'Kurallar herkesin güvenliği içindir.'],
  ['söz verdiğini yapmak', 'birey', 'Verdiğin sözü tutmak güven kazandırır.'],
  ['kütüphane kitabını zamanında vermek', 'okul', 'Ortak kullanılan şeyler zamanında geri verilir.']
];
const SB_KIMLIK = [
  ['T.C. kimlik kartı', 'kişinin adını, soyadını ve T.C. kimlik numarasını gösterir', 'Nüfus müdürlüğünden alınır.'],
  ['nüfus cüzdanı', 'kimlik kartının eski adıdır', 'Bugün yerini kimlik kartı almıştır.'],
  ['pasaport', 'yurt dışına çıkarken kullanılan belgedir', 'Nüfus müdürlüğünden alınır.'],
  ['öğrenci belgesi', 'kişinin hangi okulda okuduğunu gösterir', 'Okul idaresinden alınır.'],
  ['sağlık karnesi', 'kişinin sağlık hizmetlerinden yararlanmasını sağlar', 'Bugün kimlik numarasıyla kullanılır.'],
  ['ehliyet', 'araç kullanma yetkisi veren belgedir', 'On sekiz yaşından önce alınamaz.'],
  ['doğum belgesi', 'kişinin doğum bilgilerini gösterir', 'Doğumdan hemen sonra düzenlenir.'],
  ['ikametgâh belgesi', 'kişinin nerede oturduğunu gösterir', 'Adres kayıt sisteminden alınır.']
];
const SB_BAYRAM = [
  ['23 Nisan', 'Ulusal Egemenlik ve Çocuk Bayramı', '1920\u2019de TBMM\u2019nin açıldığı gündür; Atatürk bu bayramı çocuklara armağan etmiştir.'],
  ['19 Mayıs', 'Atatürk\u2019ü Anma, Gençlik ve Spor Bayramı', 'Atatürk\u2019ün 1919\u2019da Samsun\u2019a çıkışını anlatır.'],
  ['30 Ağustos', 'Zafer Bayramı', '1922\u2019de Büyük Taarruz\u2019un kazanıldığı gündür.'],
  ['29 Ekim', 'Cumhuriyet Bayramı', '1923\u2019te Cumhuriyet\u2019in ilan edildiği gündür.'],
  ['Ramazan Bayramı', 'dinî bayram', 'Ramazan ayının sonunda kutlanır.'],
  ['Kurban Bayramı', 'dinî bayram', 'Hac mevsiminde kutlanır.']
];
const SB_MIRAS = [
  ['Mevlevî sema töreni', 'Konya', 'UNESCO listesindeki kültürel mirasımızdandır.'],
  ['Karagöz ve Hacivat', 'gölge oyunu', 'Perde arkasında deriden figürlerle oynatılır.'],
  ['Nasreddin Hoca fıkraları', 'Akşehir', 'Düşündüren ve güldüren halk fıkralarıdır.'],
  ['Dede Korkut hikâyeleri', 'sözlü miras', 'Türk boylarının hikâyelerini anlatır.'],
  ['halk oyunları', 'yöresel danslar', 'Her yörenin kendi oyunu ve kıyafeti vardır.'],
  ['ebru sanatı', 'kâğıt süsleme', 'Su üzerine boya verilerek yapılır.'],
  ['çini sanatı', 'İznik ve Kütahya', 'Pişmiş toprak üzerine desen yapılır.'],
  ['hat sanatı', 'güzel yazı', 'Harfler kamış kalemle güzelce yazılır.'],
  ['Türk kahvesi geleneği', 'UNESCO mirası', 'Pişirilişi ve ikramı bir gelenektir.'],
  ['nazar boncuğu', 'halk inancı', 'Anadolu\u2019da yaygın bir süs ve gelenektir.']
];
const SB_ESKIYENI = [
  ['mektup', 'e-posta'], ['at arabası', 'otomobil'], ['gaz lambası', 'elektrik ampulü'], ['çamaşır teknesi', 'çamaşır makinesi'],
  ['buzluk', 'buzdolabı'], ['daktilo', 'bilgisayar'], ['pikap', 'telefon uygulaması'], ['sobalı ısınma', 'kombi'],
  ['el değirmeni', 'elektrikli değirmen'], ['telgraf', 'kısa mesaj']
];

turEkle('s4Hak', 'SB.4.1.3', function (r) {
  const x = r.pick(SB_HAK), y = tekilAl(r.shuffle(SB_HAK.filter(function (h) { return h[0] !== x[0]; })).map(function (h) { return h[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 's4hk|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('s4Sorumluluk', 'SB.4.1.2', function (r) {
  const x = r.pick(SB_SORUMLU), alan = ['birey', 'aile', 'okul', 'öğrenci', 'toplum'];
  const y = tekilAl(r.shuffle(alan.filter(function (a) { return a !== x[1]; })), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + '" hangi alandaki sorumluluğumuzdur?', gk: 's4sr|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('s4Kimlik', 'SB.4.1.4', function (r) {
  const x = r.pick(SB_KIMLIK), y = tekilAl(r.shuffle(SB_KIMLIK.filter(function (k) { return k[0] !== x[0]; })).map(function (k) { return k[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi belge ' + x[1] + '?', gk: 's4km|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('s4Bayram', 'SB.4.2.2', function (r) {
  const x = r.pick(SB_BAYRAM), tarih = r() < 0.5;
  if (tarih) {
    const y = tekilAl(r.shuffle(SB_BAYRAM.filter(function (b) { return b[1] !== x[1]; })).map(function (b) { return b[1]; }), 3);
    const s = secenekKur(r, x[1], y);
    return { q: x[0] + ' hangi bayramdır?', gk: 's4by|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
  }
  const y = tekilAl(r.shuffle(SB_BAYRAM.filter(function (b) { return b[0] !== x[0]; })).map(function (b) { return b[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1) + ' ne zaman kutlanır?', gk: 's4by2|' + x[1], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('s4Miras', 'SB.4.2.3', function (r) {
  const x = r.pick(SB_MIRAS), y = tekilAl(r.shuffle(SB_MIRAS.filter(function (m) { return m[0] !== x[0]; })).map(function (m) { return m[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1) + '" hangi kültürel mirasımızla ilgilidir?', gk: 's4mr|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ': ' + x[2] };
});
turEkle('s4EskiYeni', 'SB.4.4.1', function (r) {
  const x = r.pick(SB_ESKIYENI), eski = r() < 0.5;
  const dogru = eski ? x[1] : x[0];
  const y = tekilAl(r.shuffle(SB_ESKIYENI.filter(function (e) { return e[0] !== x[0]; })).map(function (e) { return eski ? e[1] : e[0]; }), 3);
  const s = secenekKur(r, dogru, y);
  return { q: eski ? 'Geçmişte "' + x[0] + '" kullanılırdı. Bugün yerini hangisi aldı?' : 'Bugün "' + x[1] + '" kullanıyoruz. Geçmişte bunun yerine ne kullanılırdı?',
    gk: 's4ey|' + x[0] + '|' + (eski ? 'y' : 'e'), opts: s.opts, ans: s.ans,
    why: 'Teknoloji geliştikçe araçlar değişir: ' + x[0] + ' → ' + x[1] + '.' };
});
soruDogruYanlis('s4Dy2', 'SB.4.1.3', 'Haklar, sorumluluklar, bayramlar ve kültür',
  ['Her çocuğun eğitim hakkı vardır.', 'Çocukların oyun oynama hakkı vardır.', '23 Nisan Ulusal Egemenlik ve Çocuk Bayramı\u2019dır.',
   '29 Ekim Cumhuriyet Bayramı\u2019dır.', 'Karagöz ve Hacivat bir gölge oyunudur.', 'Kimlik kartı nüfus müdürlüğünden alınır.',
   'Sınıfı temiz tutmak hepimizin sorumluluğudur.', 'Ebru sanatı su üzerine boya verilerek yapılır.'],
  [['Çocukların sorumluluğu yoktur.', 'Hakların yanında sorumluluklar da vardır.'],
   ['30 Ağustos Cumhuriyet Bayramı\u2019dır.', '30 Ağustos Zafer Bayramı\u2019dır; Cumhuriyet Bayramı 29 Ekim\u2019dir.'],
   ['Pasaport okula kayıt için kullanılır.', 'Pasaport yurt dışına çıkarken kullanılır.'],
   ['Kültürel miras yalnız müzelerdeki eşyalardır.', 'Oyunlar, hikâyeler, el sanatları ve gelenekler de kültürel mirastır.']]);

konu({ id: 's4-1-2', sinif: 4, ders: 'sos', birim: 0, ad: 'Çocuk hakları ve sorumluluklarımız', cikti: 'SB.4.1.2 · SB.4.1.3',
  bolumler: ['Haklarımız', 'Sorumluluklarımız', 'Hak ve sorumluluk birlikte'],
  turler: ['s4Hak', 's4Sorumluluk', 's4Dy2'], bolumTur: [['s4Hak'], ['s4Sorumluluk'], ['s4Hak', 's4Sorumluluk', 's4Dy2']],
  sahneler: [
    sResim(0, 'Haklarımız', [
      ['Merhaba! Her çocuğun doğuştan gelen hakları vardır.', '🧒', 'Çocuk hakları', 'Doğuştan'],
      ['Eğitim hakkı: okula gidip öğrenirsin.', '🏫', 'Eğitim', 'Okul'],
      ['Sağlık hakkı: hastalanınca tedavi olursun.', '🏥', 'Sağlık', 'Tedavi'],
      ['Oyun hakkı: oynamak da senin hakkındır.', '⚽', 'Oyun', 'Dinlenme']
    ], ['Her çocuğun eğitim, sağlık, barınma ve oyun hakkı vardır.', 'Çocuk hakları']),
    sResim(1, 'Sorumluluklarımız', [
      ['Hakların yanında sorumluluklarımız da vardır.', '✅', 'Sorumluluk', 'Görevimiz'],
      ['Derslerine çalışmak öğrenci sorumluluğudur.', '📚', 'Ders', 'Öğrenci'],
      ['Odanı toplamak kişisel sorumluluktur.', '🧹', 'Oda', 'Birey'],
      ['Çevreyi temiz tutmak toplumsal sorumluluktur.', '🌳', 'Çevre', 'Toplum']
    ], ['Sorumluluk, yapmamız gereken işleri üstlenmektir.', 'Sorumluluklarımız']),
    sIki(2, 'Hak mı, sorumluluk mu?', 'Hak', 'Sorumluluk', [
      ['Örnekleri ayıralım.', null, null, 'Hak / sorumluluk'],
      ['Okula gitmek ve öğrenmek.', 0, 'Eğitim'],
      ['Ödevlerini zamanında yapmak.', 1, 'Ödev'],
      ['Doktora gidip tedavi olmak.', 0, 'Sağlık'],
      ['Sınıf eşyalarını korumak.', 1, 'Eşya'],
      ['Görüşünü söyleyebilmek.', 0, 'Görüş'],
      ['Arkadaşının görüşünü dinlemek.', 1, 'Dinleme']
    ], ['Her hakkın yanında bir sorumluluk vardır.', 'Hak · sorumluluk'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(SB_HAK).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' bir çocuk hakkıdır.' }); });
      r.shuffle(SB_SORUMLU).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[2] }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Hakları ve sorumlulukları ayır.', gruplar: ['Hak', 'Sorumluluk'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Hak', 'Sorumluluk'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Hak', 'Sorumluluk'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-1-3', sinif: 4, ders: 'sos', birim: 0, ad: 'Kimlik belgelerimiz', cikti: 'SB.4.1.4',
  bolumler: ['Kimlik kartı', 'Başka belgeler', 'Belgeler nereden alınır?'],
  turler: ['s4Kimlik', 's4Dy2'], bolumTur: [['s4Kimlik'], ['s4Kimlik'], ['s4Kimlik', 's4Dy2']],
  sahneler: [
    sResim(0, 'Kimlik kartı', [
      ['T.C. kimlik kartı seni tanıtan resmî belgedir.', '🪪', 'Kimlik', 'Resmî belge'],
      ['Üzerinde adın, soyadın ve doğum tarihin yazar.', '✍️', 'Bilgiler', 'Ad · soyad'],
      ['11 haneli T.C. kimlik numaran vardır.', '🔢', 'Numara', '11 hane'],
      ['Bu numara sana özeldir, başkasında yoktur.', '⭐', 'Özel', 'Tek'],
    ], ['Kimlik kartı kişiyi tanıtan resmî belgedir.', 'Kimlik kartı']),
    sResim(1, 'Başka belgeler', [
      ['Pasaport yurt dışına çıkarken kullanılır.', '🛂', 'Pasaport', 'Yurt dışı'],
      ['Öğrenci belgesi hangi okulda okuduğunu gösterir.', '🎓', 'Öğrenci', 'Okul'],
      ['Ehliyet araç kullanma yetkisi verir.', '🚗', 'Ehliyet', 'Sürücü'],
      ['Her belgenin ayrı bir amacı vardır.', '📄', 'Amaç', 'Farklı']
    ], ['Pasaport, öğrenci belgesi ve ehliyet başka resmî belgelerdir.', 'Resmî belgeler']),
    sSira(2, 'Belgeler nereden alınır?', [
      ['Kimlik kartı için nüfus müdürlüğüne gidilir.', '1️⃣', 'Nüfus md.', 'Kimlik'],
      ['Randevu alınır ve başvuru yapılır.', '2️⃣', 'Randevu', 'Başvuru'],
      ['Fotoğraf ve parmak izi alınır.', '3️⃣', 'Fotoğraf', 'Kayıt'],
      ['Belge adrese gönderilir.', '4️⃣', 'Teslim', 'Adres']
    ], ['Resmî belgeler devletin ilgili kurumundan alınır.', 'Belge almak'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['T.C. kimlik kartı', 'nüfus müdürlüğü'], ['pasaport', 'nüfus müdürlüğü'], ['ikametgâh belgesi', 'nüfus müdürlüğü'], ['doğum belgesi', 'nüfus müdürlüğü']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' nüfus müdürlüğünden alınır.' }); });
      r.shuffle([['öğrenci belgesi', 'okul'], ['karne', 'okul'], ['öğrenci kimliği', 'okul']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' okuldan alınır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Belgeleri alındıkları yere göre ayır.', gruplar: ['Nüfus müdürlüğü', 'Okul'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Nüfus müdürlüğü', 'Okul'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Nüfus müdürlüğü', 'Okul'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-2-3', sinif: 4, ders: 'sos', birim: 1, ad: 'Millî bayramlarımız', cikti: 'SB.4.2.2',
  bolumler: ['Millî bayramlar', 'Neden kutlarız?', 'Bayram hazırlığı'],
  turler: ['s4Bayram', 's4Dy2'], bolumTur: [['s4Bayram'], ['s4Bayram'], ['s4Bayram', 's4Dy2']],
  sahneler: [
    sResim(0, 'Millî bayramlar', [
      ['23 Nisan Ulusal Egemenlik ve Çocuk Bayramı\u2019dır.', '🎈', '23 Nisan', 'Çocuk Bayramı'],
      ['19 Mayıs Gençlik ve Spor Bayramı\u2019dır.', '🏃', '19 Mayıs', 'Gençlik'],
      ['30 Ağustos Zafer Bayramı\u2019dır.', '🎖️', '30 Ağustos', 'Zafer'],
      ['29 Ekim Cumhuriyet Bayramı\u2019dır.', '🇹🇷', '29 Ekim', 'Cumhuriyet']
    ], ['Dört millî bayramımız vardır.', 'Millî bayramlar']),
    sResim(1, 'Neden kutlarız?', [
      ['23 Nisan\u2019da TBMM açıldı, egemenlik millete geçti.', '🏛️', 'TBMM', '1920'],
      ['19 Mayıs\u2019ta Atatürk Samsun\u2019a çıktı.', '🚢', 'Samsun', '1919'],
      ['30 Ağustos\u2019ta Büyük Taarruz kazanıldı.', '⚔️', 'Taarruz', '1922'],
      ['29 Ekim\u2019de Cumhuriyet ilan edildi.', '📜', 'Cumhuriyet', '1923']
    ], ['Her bayram önemli bir olayı anmak için kutlanır.', 'Bayramların anlamı']),
    sIki(2, 'Millî mi, dinî mi?', 'Millî bayram', 'Dinî bayram', [
      ['Bayramları ayıralım.', null, null, 'Millî / dinî'],
      ['23 Nisan.', 0, '23 Nisan'],
      ['Ramazan Bayramı.', 1, 'Ramazan'],
      ['29 Ekim.', 0, '29 Ekim'],
      ['Kurban Bayramı.', 1, 'Kurban'],
      ['30 Ağustos.', 0, '30 Ağustos'],
      ['19 Mayıs.', 0, '19 Mayıs']
    ], ['Millî bayramlar tarihî olayları, dinî bayramlar inancımızı anar.', 'Bayram çeşitleri'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(SB_BAYRAM.filter(function (b) { return b[1] !== 'dinî bayram'; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0] + ': ' + x[1] + '.' }); });
      r.shuffle([['Ramazan Bayramı', 'Ramazan ayının sonunda kutlanır'], ['Kurban Bayramı', 'hac mevsiminde kutlanır'], ['Kadir Gecesi', 'Ramazan ayındadır']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0] + ' ' + x[1] + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Millî ve dinî günleri ayır.', gruplar: ['Millî bayram', 'Dinî gün'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Millî bayram', 'Dinî gün'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Millî bayram', 'Dinî gün'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-2-4', sinif: 4, ders: 'sos', birim: 1, ad: 'Kültürel mirasımızı tanıyalım', cikti: 'SB.4.2.3',
  bolumler: ['El sanatlarımız', 'Sözlü mirasımız', 'Mirası korumak'],
  turler: ['s4Miras', 's4Dy2'], bolumTur: [['s4Miras'], ['s4Miras'], ['s4Miras', 's4Dy2']],
  sahneler: [
    sResim(0, 'El sanatlarımız', [
      ['Ebru, su üzerine boya verilerek yapılır.', '🎨', 'Ebru', 'Su üstü'],
      ['Çini, pişmiş toprak üzerine desen yapmaktır.', '🏺', 'Çini', 'İznik'],
      ['Hat, güzel yazı sanatıdır.', '🖋️', 'Hat', 'Kamış kalem'],
      ['Halı ve kilim dokumacılığı yörelere göre değişir.', '🧶', 'Dokuma', 'Yöresel']
    ], ['El sanatlarımız kültürel mirasımızın bir parçasıdır.', 'El sanatları']),
    sResim(1, 'Sözlü mirasımız', [
      ['Nasreddin Hoca fıkraları düşündürerek güldürür.', '😄', 'Fıkra', 'Akşehir'],
      ['Dede Korkut hikâyeleri boyların hikâyeleridir.', '📖', 'Dede Korkut', 'Hikâye'],
      ['Karagöz ve Hacivat bir gölge oyunudur.', '🎭', 'Karagöz', 'Gölge oyunu'],
      ['Türküler ve maniler de sözlü mirastır.', '🎵', 'Türkü', 'Mani']
    ], ['Fıkra, hikâye, türkü ve oyunlar sözlü mirasımızdır.', 'Sözlü miras']),
    sSira(2, 'Mirası korumak', [
      ['Önce kültürel mirası tanırız.', '1️⃣', 'Tanı', 'Öğren'],
      ['Ustalardan öğreniriz.', '2️⃣', 'Öğren', 'Usta'],
      ['Yaşatır ve uygularız.', '3️⃣', 'Yaşat', 'Uygula'],
      ['Gelecek kuşaklara aktarırız.', '4️⃣', 'Aktar', 'Gelecek']
    ], ['Kültürel miras öğrenilerek ve yaşatılarak korunur.', 'Mirası korumak'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['ebru', 'el sanatı'], ['çini', 'el sanatı'], ['hat', 'el sanatı'], ['halı dokuma', 'el sanatı']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' bir el sanatıdır.' }); });
      r.shuffle([['Nasreddin Hoca fıkraları', 'sözlü'], ['Dede Korkut hikâyeleri', 'sözlü'], ['türküler', 'sözlü'], ['maniler', 'sözlü']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' sözlü mirasımızdandır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Kültürel mirası türüne göre ayır.', gruplar: ['El sanatı', 'Sözlü miras'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['El sanatı', 'Sözlü miras'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['El sanatı', 'Sözlü miras'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 's4-4-2', sinif: 4, ders: 'sos', birim: 3, ad: 'Geçmişten bugüne teknoloji', cikti: 'SB.4.4.1',
  bolumler: ['Eskiden nasıldı?', 'Bugün nasıl?', 'Teknoloji hayatı değiştirir'],
  turler: ['s4EskiYeni', 's4Dy2'], bolumTur: [['s4EskiYeni'], ['s4EskiYeni'], ['s4EskiYeni', 's4Dy2']],
  sahneler: [
    sResim(0, 'Eskiden nasıldı?', [
      ['Haberleşme mektupla yapılırdı.', '✉️', 'Mektup', 'Günlerce'],
      ['Evler gaz lambasıyla aydınlanırdı.', '🪔', 'Gaz lambası', 'Aydınlatma'],
      ['Çamaşır tekne ve elle yıkanırdı.', '🧺', 'Tekne', 'Elde'],
      ['Yolculuk at arabasıyla yapılırdı.', '🐴', 'At arabası', 'Yavaş']
    ], ['Geçmişte işler daha çok emek ve zaman isterdi.', 'Geçmişte']),
    sResim(1, 'Bugün nasıl?', [
      ['E-posta ile saniyeler içinde haberleşiriz.', '💻', 'E-posta', 'Saniyeler'],
      ['Elektrik ampulü evi aydınlatır.', '💡', 'Ampul', 'Elektrik'],
      ['Çamaşır makinesi işi kolaylaştırır.', '🌀', 'Makine', 'Kolay'],
      ['Otomobille yolculuk kısalır.', '🚗', 'Otomobil', 'Hızlı']
    ], ['Teknoloji işlerimizi hızlandırır ve kolaylaştırır.', 'Bugün']),
    sIki(2, 'Geçmiş mi, bugün mü?', 'Geçmişte', 'Bugün', [
      ['Araçları ayıralım.', null, null, 'Geçmiş / bugün'],
      ['Daktilo.', 0, 'Daktilo'],
      ['Bilgisayar.', 1, 'Bilgisayar'],
      ['Telgraf.', 0, 'Telgraf'],
      ['Cep telefonu.', 1, 'Telefon'],
      ['El değirmeni.', 0, 'Değirmen'],
      ['Buzdolabı.', 1, 'Buzdolabı']
    ], ['Araçlar değişir ama amaç aynı kalır.', 'Araçlar değişir'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(SB_ESKIYENI).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' geçmişte kullanılırdı; yerini ' + x[1] + ' aldı.' }); });
      r.shuffle(SB_ESKIYENI).slice(0, 3).forEach(function (x) { l.push({ ad: x[1], grup: 1, neden: x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1) + ' bugün kullandığımız araçtır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Araçları dönemine göre ayır.', gruplar: ['Geçmişte', 'Bugün'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Geçmişte', 'Bugün'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Geçmişte', 'Bugün'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
