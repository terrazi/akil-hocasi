/* ===== 3. sınıf Fen Bilimleri · 7. Ünite: Elektrikli Araçlar ===== */

/* [araç, ne işe yarar, 'pil'|'priz'|'ikisi', emoji] */
const ELEKTRIKLI = [
  ['Buzdolabı', 'yiyecekleri soğuk tutar', 'priz', '🧊'],
  ['Çamaşır makinesi', 'çamaşırları yıkar', 'priz', '🧺'],
  ['Bulaşık makinesi', 'bulaşıkları yıkar', 'priz', '🍽️'],
  ['Elektrikli süpürge', 'tozları temizler', 'priz', '🧹'],
  ['Ütü', 'kıyafetlerin kırışığını açar', 'priz', '👕'],
  ['Saç kurutma makinesi', 'saçı kurutur', 'priz', '💨'],
  ['Fırın', 'yemek pişirir', 'priz', '🍞'],
  ['Televizyon', 'görüntü ve ses verir', 'priz', '📺'],
  ['Mikrodalga', 'yemeği ısıtır', 'priz', '🍲'],
  ['Klima', 'odayı serinletir ya da ısıtır', 'priz', '❄️'],
  ['Elektrikli ısıtıcı', 'odayı ısıtır', 'priz', '🔥'],
  ['Su ısıtıcısı', 'suyu kaynatır', 'priz', '☕'],
  ['Masa lambası', 'çalışma masasını aydınlatır', 'priz', '💡'],
  ['Bilgisayar', 'yazı yazmaya ve araştırmaya yarar', 'ikisi', '💻'],
  ['Cep telefonu', 'konuşmaya ve mesajlaşmaya yarar', 'pil', '📱'],
  ['El feneri', 'karanlıkta yolu aydınlatır', 'pil', '🔦'],
  ['Duvar saati', 'zamanı gösterir', 'pil', '🕰️'],
  ['Oyuncak araba', 'oyun oynamaya yarar', 'pil', '🚗'],
  ['Kumanda', 'cihazları uzaktan çalıştırır', 'pil', '🎛️'],
  ['Hesap makinesi', 'işlem yapar', 'pil', '🧮'],
  ['Tablet', 'ders çalışmaya ve okumaya yarar', 'pil', '📲'],
  ['Kol saati', 'saati gösterir', 'pil', '⌚'],
  ['Elektrikli diş fırçası', 'dişleri temizler', 'pil', '🪥'],
  ['Radyo', 'haber ve müzik dinletir', 'ikisi', '📻'],
  ['Vantilatör', 'serin hava üfler', 'priz', '🌀'],
  ['Şarj aleti', 'cihazların pilini doldurur', 'priz', '🔌']
];
/* elektrikle çalışmayan araçlar */
const ELEKTRIKSIZ = [
  ['Kalem', '✏️'], ['Makas', '✂️'], ['Bisiklet', '🚲'], ['Tahta kaşık', '🥄'], ['Kitap', '📘'],
  ['Süpürge (çalı)', '🧹'], ['Şemsiye', '☂️'], ['Top', '⚽'], ['Cetvel', '📏'], ['Bardak', '🥛']
];
const ELEKTRIK_GUVENLIK = [
  ['Islak elle prize dokunmak', 'tehlikeli', 'Su elektriği iletir; çarpılabiliriz.'],
  ['Prize metal cisim sokmak', 'tehlikeli', 'Elektrik çarpmasına yol açar.'],
  ['Bozuk kabloyu kullanmak', 'tehlikeli', 'Yangın çıkarabilir.'],
  ['Fişi kablodan çekerek çıkarmak', 'tehlikeli', 'Kablo zarar görür; fişten tutulmalıdır.'],
  ['Tek prize çok sayıda alet takmak', 'tehlikeli', 'Priz ısınır, yangın çıkabilir.'],
  ['Kullanmadığımız aletin fişini çekmek', 'güvenli', 'Hem enerji tasarrufu sağlar hem de güvenlidir.'],
  ['Fişi kuru elle, fişten tutarak çıkarmak', 'güvenli', 'Doğru ve güvenli kullanımdır.'],
  ['Elektrik direğine tırmanmamak', 'güvenli', 'Yüksek gerilim çok tehlikelidir.'],
  ['Bir sorun olduğunda büyüklerden yardım istemek', 'güvenli', 'Elektrik işlerini çocuklar yapmamalıdır.'],
  ['Prizlere çocuk koruma kapağı takmak', 'güvenli', 'Küçük kardeşler için güvenlik sağlar.'],
  ['Banyoda ıslak zeminde elektrikli alet kullanmak', 'tehlikeli', 'Su ve elektrik bir arada çok tehlikelidir.'],
  ['Elektrik kesildiğinde fişleri çekmek', 'güvenli', 'Elektrik geldiğinde ani yüklenmeyi önler.']
];
const ELEKTRIK_TASARRUF = [
  ['Odadan çıkarken ışığı söndürmek', 'Boşa yanan lamba enerji harcar.'],
  ['Buzdolabının kapağını uzun süre açık bırakmamak', 'Soğuk hava kaçar, dolap daha çok çalışır.'],
  ['Televizyonu izlemiyorken kapatmak', 'Açık duran cihaz elektrik tüketir.'],
  ['Gündüz perdeleri açıp Güneş ışığından yararlanmak', 'Lamba yakmaya gerek kalmaz.'],
  ['Tasarruflu ampul kullanmak', 'Aynı ışığı daha az enerjiyle verir.'],
  ['Şarj biten aletin fişini çekmek', 'Prizde kalan şarj aleti enerji harcar.']
];

turEkle('feArac', 'F.3.7.1', function (r) {
  const x = r.pick(ELEKTRIKLI);
  const s = secenekKur(r, x[0], r.shuffle(ELEKTRIKSIZ).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Hangisi elektrikle çalışan bir araçtır?', gk: 'fea|' + x[0], opts: s.opts, ans: s.ans, why: x[3] + ' ' + x[0] + ' elektrikle çalışır; ' + x[1] + '.' };
});
turEkle('feDegil', 'F.3.7.1', function (r) {
  const x = r.pick(ELEKTRIKSIZ);
  const s = secenekKur(r, x[0], r.shuffle(ELEKTRIKLI).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Hangisi elektrikle çalışMAZ?', gk: 'fed|' + x[0], opts: s.opts, ans: s.ans, why: x[1] + ' ' + x[0] + ' elektriğe ihtiyaç duymaz.' };
});
turEkle('feIs', 'F.3.7.1', function (r) {
  const x = r.pick(ELEKTRIKLI);
  const s = secenekKur(r, x[1], r.shuffle(ELEKTRIKLI.filter(function (y) { return y[1] !== x[1]; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: x[3] + ' ' + x[0] + ' ne işe yarar?', gk: 'fei|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' ' + x[1] + '.' };
});
turEkle('feKaynak', 'F.3.7.2', function (r) {
  const x = r.pick(ELEKTRIKLI.filter(function (y) { return y[2] !== 'ikisi'; }));
  const s = secenekKur(r, x[2] === 'pil' ? 'Pille' : 'Prizden aldığı elektrikle', [x[2] === 'pil' ? 'Prizden aldığı elektrikle' : 'Pille', 'Rüzgârla', 'Suyla']);
  return { q: x[3] + ' ' + x[0] + ' genellikle nasıl çalışır?', gk: 'fek|' + x[0], opts: s.opts, ans: s.ans,
    why: x[0] + ' ' + (x[2] === 'pil' ? 'pille çalışır; taşınabilir olduğu için pil kullanılır.' : 'prizden aldığı elektrikle çalışır.') };
});
turEkle('feGuvenlik', 'F.3.7.3', function (r) {
  const tehlike = r() < 0.5, x = r.pick(ELEKTRIK_GUVENLIK.filter(function (y) { return y[1] === (tehlike ? 'tehlikeli' : 'güvenli'); }));
  const s = secenekKur(r, x[0], r.shuffle(ELEKTRIK_GUVENLIK.filter(function (y) { return y[1] !== x[1]; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Hangisi elektrik kullanırken ' + (tehlike ? 'TEHLİKELİDİR' : 'GÜVENLİDİR') + '?', gk: 'feg|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[2] };
});
turEkle('feTasarruf', 'F.3.7.4', function (r) {
  const x = r.pick(ELEKTRIK_TASARRUF);
  const s = secenekKur(r, x[0], r.shuffle(ELEKTRIK_GUVENLIK.filter(function (y) { return y[1] === 'tehlikeli'; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Hangisi elektrik tasarrufu sağlar?', gk: 'fet|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] };
});
soruDogruYanlis('feDy', 'F.3.7.3', 'Elektrik',
  ['Elektrikli araçlar hayatımızı kolaylaştırır.', 'Islak elle prize dokunmak tehlikelidir.', 'Fiş, kablodan değil fişten tutularak çekilir.',
   'Kullanmadığımız aletlerin fişini çekmeliyiz.', 'Pille çalışan araçlar taşınabilir.', 'Elektrik işlerini uzman kişiler yapmalıdır.'],
  [['Prize metal cisim sokmakta bir sakınca yoktur.', 'Prize metal sokmak elektrik çarpmasına yol açar; çok tehlikelidir.'],
   ['Bozuk kablolar rahatlıkla kullanılabilir.', 'Bozuk kablo yangın çıkarabilir; kullanılmamalıdır.'],
   ['Elektrik tasarrufu gereksizdir.', 'Elektriği tasarruflu kullanmak hem bütçeyi hem doğayı korur.'],
   ['Banyoda ıslak zeminde elektrikli alet kullanmak güvenlidir.', 'Su elektriği ilettiği için bu çok tehlikelidir.']]);

konu({ id: 'f3-7-1', sinif: 3, ders: 'fen', birim: 6, ad: 'Elektrikli araçlar', cikti: 'F.3.7.1 · F.3.7.2',
  bolumler: ['Evimizdeki elektrikli araçlar', 'Pil mi, priz mi?', 'Ne işe yarar?'],
  sahneler: [
    sResim(0, 'Evimizdeki elektrikli araçlar', [
      ['Merhaba! Evimizde pek çok araç elektrikle çalışır.', '🏠', 'Elektrik', 'Hayatı kolaylaştırır'],
      ['Buzdolabı yiyeceklerimizi soğuk ve taze tutar.', '🧊', 'Buzdolabı', 'Soğutur'],
      ['Çamaşır makinesi çamaşırlarımızı yıkar.', '🧺', 'Çamaşır makinesi', 'Yıkar'],
      ['Ampul karanlık odamızı aydınlatır.', '💡', 'Ampul', 'Aydınlatır']
    ], ['Elektrikli araçlar işlerimizi kolaylaştırır.', 'Elektrikli araçlar']),
    sIki(1, 'Pil mi, priz mi?', 'Pille', 'Prizle', [
      ['Taşınabilir araçlar pille, evde sabit duranlar prizle çalışır.', null, null, 'Pil / priz'],
      ['El feneri gezerken de kullanılır.', 0, 'El feneri'],
      ['Buzdolabı mutfakta sabit durur.', 1, 'Buzdolabı'],
      ['Duvar saati küçük bir pille uzun süre çalışır.', 0, 'Duvar saati'],
      ['Çamaşır makinesi çok enerji ister.', 1, 'Çamaşır makinesi'],
      ['Oyuncak araba pille hareket eder.', 0, 'Oyuncak araba'],
      ['Ütü prizden aldığı elektrikle ısınır.', 1, 'Ütü']
    ], ['Küçük ve taşınabilir araçlar genelde pille çalışır.', 'Pil: taşınabilir · Priz: sabit']),
    sKart(2, 'Hangi araç ne yapar?', [
      ['Elektrikli süpürge tozları çeker.', 'Süpürge 🧹'],
      ['Saç kurutma makinesi sıcak hava üfler.', 'Kurutma makinesi 💨'],
      ['Su ısıtıcısı suyu kaynatır.', 'Su ısıtıcısı ☕'],
      ['Klima odayı serinletir.', 'Klima ❄️'],
      ['Bilgisayar araştırma yapmamızı sağlar.', 'Bilgisayar 💻']
    ], ['Her aracın bir görevi vardır.', 'Araçlar ve görevleri'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(ELEKTRIKLI).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0] + ' elektrikle çalışır; ' + x[1] + '.' }); });
      r.shuffle(ELEKTRIKSIZ).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0] + ' elektriğe ihtiyaç duymaz.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Araçları elektrikle çalışanlar ve çalışmayanlar olarak ayır.', gruplar: ['Elektrikle çalışır', 'Elektriksiz'], genis: true, ogeler: tur(), tebrik: 'Harika! Elektrikli araçları tanıyorsun.' },
      { yonerge: 'Bir tur daha deneyelim.', gruplar: ['Elektrikle çalışır', 'Elektriksiz'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Elektrikle çalışır', 'Elektriksiz'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Bu konuyu öğrendin.' }
    ];
  }),
  turler: ['feArac', 'feDegil', 'feIs', 'feKaynak', 'feCift', 'feGucCift'], bolumTur: [['feArac', 'feDegil'], ['feKaynak'], ['feIs', 'feArac']]
});

konu({ id: 'f3-7-2', sinif: 3, ders: 'fen', birim: 6, ad: 'Elektriği güvenli ve tasarruflu kullanalım', cikti: 'F.3.7.3 · F.3.7.4',
  bolumler: ['Elektrik tehlikeli olabilir', 'Güvenlik kuralları', 'Tasarruf edelim'],
  sahneler: [
    sResim(0, 'Elektrik tehlikeli olabilir', [
      ['Merhaba! Elektrik çok faydalıdır ama dikkatsiz kullanılırsa tehlikelidir.', '⚠️', 'Dikkat', 'Elektrik tehlikeli olabilir'],
      ['Islak elle prize dokunmak çok tehlikelidir; su elektriği iletir.', '💧', 'Islak el', 'Asla dokunma'],
      ['Prize metal cisim sokmak elektrik çarpmasına yol açar.', '🚫', 'Metal cisim', 'Asla sokma'],
      ['Bir sorun gördüğünde hemen bir büyüğüne haber ver.', '🧑\u200d🔧', 'Yardım iste', 'Büyüklerine söyle']
    ], ['Elektriği kurallara uyarak kullanmalıyız.', 'Güvenlik önce gelir']),
    sIki(1, 'Güvenli mi, tehlikeli mi?', 'Güvenli', 'Tehlikeli', [
      ['Elektrikle ilgili davranışlarımız güvenli ya da tehlikeli olabilir.', null, null, 'Güvenli / tehlikeli'],
      ['Fişi kuru elle, fişten tutarak çekmek.', 0, 'Fişten tut'],
      ['Islak elle prize dokunmak.', 1, 'Islak el'],
      ['Prizlere koruma kapağı takmak.', 0, 'Koruma kapağı'],
      ['Tek prize çok sayıda alet takmak.', 1, 'Aşırı yükleme'],
      ['Kullanmadığın aletin fişini çekmek.', 0, 'Fişi çek'],
      ['Bozuk kabloyu kullanmaya devam etmek.', 1, 'Bozuk kablo']
    ], ['Güvenlik kurallarına uymalıyız.', 'Kurallara uy']),
    sSira(2, 'Elektrikten tasarruf', [
      ['Odadan çıkarken ışığı söndür.', '💡', 'Işık', 'Söndür'],
      ['Buzdolabının kapağını uzun süre açık bırakma.', '🧊', 'Buzdolabı', 'Kapağı kapat'],
      ['İzlemediğin televizyonu kapat.', '📺', 'TV', 'Kapat'],
      ['Gündüz perdeleri aç, Güneş ışığından yararlan.', '☀️', 'Güneş', 'Doğal ışık'],
      ['Tasarruf hem ailenin bütçesini hem doğayı korur.', '💚', 'Tasarruf', 'Koruma']
    ], ['Elektriği tasarruflu kullanmalıyız.', 'Tasarruf et'])
  ],
  dene: DeneSecim(function (r) {
    return r.shuffle(ELEKTRIK_GUVENLIK).slice(0, 5).map(function (x) {
      return { yonerge: 'Bu davranış güvenli mi, tehlikeli mi?', soru: x[0], secenekler: ['Güvenli', 'Tehlikeli'],
        dogru: x[1] === 'güvenli' ? 0 : 1, ipucu: x[2], tebrik: x[2] };
    });
  }),
  turler: ['feGuvenlik', 'feTasarruf', 'feDy', 'feGuvCift'], bolumTur: [['feGuvenlik', 'feDy'], ['feGuvenlik'], ['feTasarruf', 'feDy']]
});

/* ikili karşılaştırma soruları */
turEkle('feCift', 'F.3.7.1', function (r) {
  const elSor = r() < 0.5;
  const dogru = elSor ? r.pick(ELEKTRIKLI) : r.pick(ELEKTRIKSIZ);
  const yanlis = r.shuffle(elSor ? ELEKTRIKSIZ : ELEKTRIKLI).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, dogru[0], yanlis);
  return { q: elSor ? 'Hangisi çalışmak için elektriğe ihtiyaç duyar?' : 'Hangisi elektriksiz çalışır?',
    gk: 'fec|' + dogru[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: elSor ? dogru[0] + ' elektrikle çalışır; ' + dogru[1] + '.' : dogru[0] + ' elektriğe ihtiyaç duymaz.' };
});
turEkle('feGucCift', 'F.3.7.2', function (r) {
  const pil = r() < 0.5;
  const dogru = r.pick(ELEKTRIKLI.filter(function (x) { return x[2] === (pil ? 'pil' : 'priz'); }));
  const yanlis = r.shuffle(ELEKTRIKLI.filter(function (x) { return x[2] === (pil ? 'priz' : 'pil'); })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, dogru[0], yanlis);
  return { q: pil ? 'Hangisi genellikle pille çalışır?' : 'Hangisi prizden aldığı elektrikle çalışır?',
    gk: 'fegc|' + dogru[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: dogru[3] + ' ' + dogru[0] + ' ' + (pil ? 'pille' : 'prizle') + ' çalışır.' };
});
turEkle('feGuvCift', 'F.3.7.3', function (r) {
  const guv = r() < 0.5;
  const dogru = r.pick(ELEKTRIK_GUVENLIK.filter(function (x) { return x[1] === (guv ? 'güvenli' : 'tehlikeli'); }));
  const yanlis = r.shuffle(ELEKTRIK_GUVENLIK.filter(function (x) { return x[1] !== dogru[1]; })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, dogru[0], yanlis);
  return { q: guv ? 'Hangisi doğru ve güvenli bir davranıştır?' : 'Hangisi tehlikeli bir davranıştır?',
    gk: 'fevc|' + dogru[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans, why: dogru[0] + ': ' + dogru[2] };
});
