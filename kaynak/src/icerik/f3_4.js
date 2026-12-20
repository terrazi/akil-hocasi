/* ===== 3. sınıf Fen Bilimleri · 6. Ünite: Canlılar Dünyası · 7. Ünite: Elektrikli Araçlar ===== */

/* [ad, grup, yaşam alanı, emoji] */
const CANLI = [
  ['Kedi', 'hayvan', 'karada', '🐈'], ['Köpek', 'hayvan', 'karada', '🐕'], ['At', 'hayvan', 'karada', '🐎'],
  ['İnek', 'hayvan', 'karada', '🐄'], ['Koyun', 'hayvan', 'karada', '🐑'], ['Tavşan', 'hayvan', 'karada', '🐇'],
  ['Aslan', 'hayvan', 'karada', '🦁'], ['Fil', 'hayvan', 'karada', '🐘'], ['Zürafa', 'hayvan', 'karada', '🦒'],
  ['Kaplumbağa', 'hayvan', 'karada', '🐢'], ['Karınca', 'hayvan', 'karada', '🐜'], ['Arı', 'hayvan', 'havada', '🐝'],
  ['Kelebek', 'hayvan', 'havada', '🦋'], ['Serçe', 'hayvan', 'havada', '🐦'], ['Kartal', 'hayvan', 'havada', '🦅'],
  ['Güvercin', 'hayvan', 'havada', '🕊️'], ['Balık', 'hayvan', 'suda', '🐟'], ['Yunus', 'hayvan', 'suda', '🐬'],
  ['Ahtapot', 'hayvan', 'suda', '🐙'], ['Yengeç', 'hayvan', 'suda', '🦀'], ['Kurbağa', 'hayvan', 'suda', '🐸'],
  ['Papatya', 'bitki', 'karada', '🌼'], ['Gül', 'bitki', 'karada', '🌹'], ['Lale', 'bitki', 'karada', '🌷'],
  ['Çam ağacı', 'bitki', 'karada', '🌲'], ['Meşe ağacı', 'bitki', 'karada', '🌳'], ['Buğday', 'bitki', 'karada', '🌾'],
  ['Domates', 'bitki', 'karada', '🍅'], ['Ayçiçeği', 'bitki', 'karada', '🌻'], ['Kaktüs', 'bitki', 'karada', '🌵'],
  ['Yosun', 'bitki', 'suda', '🌿'], ['Nilüfer', 'bitki', 'suda', '🪷'], ['Çilek', 'bitki', 'karada', '🍓'],
  ['Mantar', 'mantar', 'karada', '🍄'], ['İnsan', 'insan', 'karada', '🧒']
];
const CANSIZ = [
  ['Taş', '🪨'], ['Masa', '🪑'], ['Kalem', '✏️'], ['Araba', '🚗'], ['Kitap', '📘'], ['Bardak', '🥛'],
  ['Top', '⚽'], ['Bisiklet', '🚲'], ['Telefon', '📱'], ['Kaşık', '🥄'], ['Ayakkabı', '👟'], ['Çanta', '🎒'],
  ['Bilgisayar', '💻'], ['Saat', '⏰'], ['Anahtar', '🔑'], ['Şemsiye', '☂️']
];
/* canlıların ortak özellikleri */
const CANLI_OZELLIK = [
  ['beslenir', 'Bütün canlılar yaşamak için besine ihtiyaç duyar.'],
  ['solunum yapar', 'Canlılar havadaki oksijeni kullanır.'],
  ['büyür ve gelişir', 'Küçük bir fidan zamanla büyük bir ağaç olur.'],
  ['çoğalır', 'Canlılar kendileri gibi yeni canlılar oluşturur.'],
  ['hareket eder', 'Hayvanlar yer değiştirir, bitkiler Güneş\u2019e doğru yönelir.'],
  ['boşaltım yapar', 'Canlılar vücudundaki atık maddelerden kurtulur.'],
  ['uyarılara tepki verir', 'Dokunduğumuzda küstüm otunun yaprakları kapanır.']
];
const ATIK = [
  ['Gazete', 'kâğıt'], ['Defter kâğıdı', 'kâğıt'], ['Karton kutu', 'kâğıt'], ['Kitap sayfası', 'kâğıt'], ['Peçete kutusu', 'kâğıt'],
  ['Pet şişe', 'plastik'], ['Yoğurt kabı', 'plastik'], ['Naylon poşet', 'plastik'], ['Plastik kapak', 'plastik'], ['Şampuan şişesi', 'plastik'],
  ['Cam şişe', 'cam'], ['Kavanoz', 'cam'], ['Kırık bardak', 'cam'], ['Reçel kavanozu', 'cam'],
  ['Teneke kutu', 'metal'], ['Konserve kutusu', 'metal'], ['Alüminyum folyo', 'metal'], ['Kola kutusu', 'metal'],
  ['Meyve kabuğu', 'organik'], ['Yumurta kabuğu', 'organik'], ['Çay posası', 'organik'], ['Sebze artığı', 'organik'], ['Kuru yaprak', 'organik']
];
const CEVRE_DAVRANIS = [
  ['Çöpleri yere atmak', 'yanlış', 'Çöpler çöp kutusuna atılmalıdır.'],
  ['Pilleri atık pil kutusuna atmak', 'doğru', 'Piller toprağı ve suyu kirletir; ayrı toplanmalıdır.'],
  ['Musluğu açık bırakmak', 'yanlış', 'Suyumuz tükenebilir; musluk kapatılmalıdır.'],
  ['Kâğıtları geri dönüşüm kutusuna atmak', 'doğru', 'Geri dönüşüm ağaçların kesilmesini azaltır.'],
  ['Ağaç dikmek', 'doğru', 'Ağaçlar havayı temizler ve erozyonu önler.'],
  ['Ağaç dallarını kırmak', 'yanlış', 'Bitkiler de canlıdır; zarar vermemeliyiz.'],
  ['Kullanılmayan ışıkları söndürmek', 'doğru', 'Enerji tasarrufu sağlar.'],
  ['Denize çöp atmak', 'yanlış', 'Deniz canlılarına zarar verir.'],
  ['Kuşlara yem koymak', 'doğru', 'Özellikle kışın hayvanlara yardım etmiş oluruz.'],
  ['Toplu taşıma kullanmak', 'doğru', 'Hava kirliliğini azaltır.'],
  ['Alışverişte bez torba kullanmak', 'doğru', 'Plastik atığı azaltır.'],
  ['Sokak hayvanlarına su bırakmak', 'doğru', 'Canlılara karşı sorumluluğumuzdur.']
];

turEkle('fcGrup', 'F.3.6.1', function (r) {
  const x = r.pick(CANLI), s = secenekKur(r, x[1], ['bitki', 'hayvan', 'insan', 'mantar'].filter(function (y) { return y !== x[1]; }).slice(0, 3));
  return { q: x[3] + ' ' + x[0] + ' hangi canlı grubundadır?', gk: 'fcg|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' bir ' + trDir(x[1]) + '.' };
});
turEkle('fcYer', 'F.3.6.1', function (r) {
  const x = r.pick(CANLI), s = secenekKur(r, x[2], ['karada', 'suda', 'havada'].filter(function (y) { return y !== x[2]; }));
  return { q: x[3] + ' ' + x[0] + ' çoğunlukla nerede yaşar?', gk: 'fcy|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' ' + x[2] + ' yaşar.' };
});
turEkle('fcCanli', 'F.3.6.1', function (r) {
  const canli = r() < 0.5;
  if (canli) {
    const x = r.pick(CANLI), s = secenekKur(r, x[0], r.shuffle(CANSIZ).slice(0, 3).map(function (y) { return y[0]; }));
    return { q: 'Hangisi canlıdır?', gk: 'fcc|' + x[0], opts: s.opts, ans: s.ans, why: x[3] + ' ' + x[0] + ' canlıdır: beslenir, büyür ve çoğalır.' };
  }
  const x = r.pick(CANSIZ), s = secenekKur(r, x[0], r.shuffle(CANLI).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Hangisi cansızdır?', gk: 'fcz|' + x[0], opts: s.opts, ans: s.ans, why: x[1] + ' ' + x[0] + ' cansızdır: beslenmez, büyümez, çoğalmaz.' };
});
turEkle('fcOzellik', 'F.3.6.1', function (r) {
  const x = r.pick(CANLI_OZELLIK), s = secenekKur(r, x[0], r.shuffle(CANLI_OZELLIK.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: '"' + x[1] + '" Bu cümle canlıların hangi özelliğini anlatır?', gk: 'fco|' + x[0], opts: s.opts, ans: s.ans, why: 'Bütün canlılar ' + x[0] + '. ' + x[1] };
});
turEkle('fgKutu', 'F.3.6.3', function (r) {
  const x = r.pick(ATIK), s = secenekKur(r, x[1], ['kâğıt', 'plastik', 'cam', 'metal', 'organik'].filter(function (y) { return y !== x[1]; }).slice(0, 3));
  return { q: x[0] + ' hangi geri dönüşüm kutusuna atılmalıdır?', gk: 'fgk|' + x[0], opts: s.opts, ans: s.ans,
    why: x[0] + ' ' + x[1] + ' kutusuna atılır. Atıkları ayırmak doğayı korur.' };
});
turEkle('fgDavranis', 'F.3.6.3', function (r) {
  const x = r.pick(CEVRE_DAVRANIS), dogruMu = x[1] === 'doğru';
  const karsi = r.shuffle(CEVRE_DAVRANIS.filter(function (y) { return y[1] !== x[1]; })).slice(0, 3).map(function (y) { return y[0]; });
  const s = secenekKur(r, x[0], karsi);
  return { q: 'Hangisi çevremizi korumak için ' + (dogruMu ? 'DOĞRU' : 'YANLIŞ') + ' bir davranıştır?', gk: 'fgd|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[2] };
});
soruDogruYanlis('fcDy', 'F.3.6.1', 'Canlılar',
  ['Bitkiler de canlıdır.', 'Canlılar beslenir, büyür ve çoğalır.', 'Mantarlar canlı varlıklardır.', 'Geri dönüşüm doğal kaynakları korur.',
   'Atık piller ayrı kutulara atılmalıdır.', 'Cansız varlıklar büyüyüp çoğalmaz.'],
  [['Bitkiler cansızdır çünkü hareket etmezler.', 'Bitkiler canlıdır; beslenir, büyür ve çoğalırlar.'],
   ['Taşlar zamanla büyüdüğü için canlıdır.', 'Taş cansızdır; beslenmez ve çoğalmaz.'],
   ['Bütün çöpler aynı kutuya atılmalıdır.', 'Atıklar türlerine göre ayrı kutulara atılmalıdır.'],
   ['Su kaynaklarımız hiç tükenmez.', 'Su sınırlıdır; tasarruflu kullanmalıyız.']]);

konu({ id: 'f3-6-1', sinif: 3, ders: 'fen', birim: 5, ad: 'Canlılar ve cansızlar', cikti: 'F.3.6.1 · F.3.6.2',
  bolumler: ['Canlı mı, cansız mı?', 'Canlı grupları', 'Nerede yaşarlar?'],
  sahneler: [
    sResim(0, 'Canlı mı, cansız mı?', [
      ['Merhaba! Çevremizde canlı ve cansız varlıklar vardır.', '🌍', 'Çevremiz', 'Canlı ve cansız'],
      ['Canlılar beslenir, solunum yapar, büyür, çoğalır ve hareket eder.', '🌱', 'Canlı', 'Beslenir, büyür, çoğalır'],
      ['Cansızlar beslenmez, büyümez ve çoğalmaz.', '🪨', 'Cansız', 'Büyümez, çoğalmaz'],
      ['Bitkiler de canlıdır; sadece bizim gibi yer değiştiremezler.', '🌳', 'Bitkiler canlıdır', 'Bitki de canlı']
    ], ['Canlılar beslenir, büyür ve çoğalır.', 'Canlı · cansız']),
    sIki(1, 'Canlı grupları', 'Bitkiler', 'Hayvanlar', [
      ['Canlıları bitkiler, hayvanlar, mantarlar ve insanlar olarak gruplandırırız.', null, null, 'Canlı grupları'],
      ['Papatya topraktan su alır, Güneş\u2019e doğru uzanır.', 0, 'Papatya'],
      ['Kedi yer değiştirerek besinini arar.', 1, 'Kedi'],
      ['Çam ağacı yıllarca aynı yerde büyür.', 0, 'Çam ağacı'],
      ['Kartal kanatlarıyla uçar.', 1, 'Kartal'],
      ['Buğday tarlada yetişir, ekmeğimiz olur.', 0, 'Buğday'],
      ['Balık suda yüzgeçleriyle hareket eder.', 1, 'Balık']
    ], ['Bitkiler ve hayvanlar iki büyük canlı grubudur.', 'Bitki · hayvan']),
    sSira(2, 'Nerede yaşarlar?', [
      ['Kara canlıları toprak üzerinde yaşar: kedi, at, papatya.', '🌳', 'Karada', 'Kedi, at'],
      ['Su canlıları denizde, gölde ve ırmakta yaşar: balık, yunus, yosun.', '🐟', 'Suda', 'Balık, yunus'],
      ['Uçan canlılar havada hareket eder: kuşlar, arılar, kelebekler.', '🦋', 'Havada', 'Kuş, arı'],
      ['Her canlı kendi yaşam alanına uygun özelliklere sahiptir.', '🧩', 'Uyum', 'Uyum sağlar']
    ], ['Canlılar yaşadıkları yere uyum sağlar.', 'Karada · suda · havada'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(CANLI).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0] + ' canlıdır: beslenir, büyür ve çoğalır.' }); });
      r.shuffle(CANSIZ).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0] + ' cansızdır: beslenmez ve büyümez.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Varlıkları canlı ve cansız olarak ayır.', gruplar: ['Canlı', 'Cansız'], genis: true, ogeler: tur(), tebrik: 'Aferin! Canlıları tanıyorsun.' },
      { yonerge: 'Bir tur daha: canlı mı, cansız mı?', gruplar: ['Canlı', 'Cansız'], genis: true, ogeler: tur(), tebrik: 'Çok güzel! Bitkilerin de canlı olduğunu unutma.' },
      { yonerge: 'Son tur!', gruplar: ['Canlı', 'Cansız'], genis: true, ogeler: tur(), tebrik: 'Mükemmel! Canlı ve cansızı ayırt ediyorsun.' }
    ];
  }),
  turler: ['fcGrup', 'fcYer', 'fcCanli', 'fcOzellik', 'fcDy', 'fcCift', 'fcGrupCift', 'fcYerCift'], bolumTur: [['fcCanli', 'fcOzellik'], ['fcGrup', 'fcDy'], ['fcYer']]
});

konu({ id: 'f3-6-2', sinif: 3, ders: 'fen', birim: 5, ad: 'Doğayı koruyoruz: geri dönüşüm', cikti: 'F.3.6.3',
  bolumler: ['Atıklarımız', 'Geri dönüşüm kutuları', 'Doğayı korumak'],
  sahneler: [
    sResim(0, 'Atıklarımız ne oluyor?', [
      ['Merhaba! Her gün çok fazla çöp üretiyoruz.', '🗑️', 'Atık', 'Günlük çöpler'],
      ['Bazı atıklar doğada yüzlerce yıl yok olmaz.', '⏳', 'Uzun süre kalır', 'Plastik 400 yıl'],
      ['Atıkları ayırırsak yeniden kullanılabilir hâle gelirler.', '♻️', 'Geri dönüşüm', 'Yeniden kullanım'],
      ['Geri dönüşüm ağaçları, suyu ve enerjiyi korur.', '🌳', 'Doğayı korur', 'Kaynakları korur']
    ], ['Atıkları ayırmak doğayı korur.', 'Geri dönüşüm']),
    sKart(1, 'Hangi kutuya?', [
      ['Gazete, defter ve karton kutular → kâğıt kutusu', 'Kâğıt 📄'],
      ['Pet şişe, yoğurt kabı ve poşetler → plastik kutusu', 'Plastik 🧴'],
      ['Şişe ve kavanozlar → cam kutusu', 'Cam 🫙'],
      ['Teneke ve konserve kutuları → metal kutusu', 'Metal 🥫'],
      ['Meyve kabuğu ve yaprak → organik atık', 'Organik 🍌']
    ], ['Her atığın kendi kutusu vardır.', 'Kâğıt · plastik · cam · metal · organik']),
    sSira(2, 'Doğayı korumak için', [
      ['Suyu tasarruflu kullan, musluğu açık bırakma.', '💧', 'Su', 'Suyu koru'],
      ['Kullanılmayan ışıkları söndür, elektrikten tasarruf et.', '💡', 'Enerji', 'Işığı söndür'],
      ['Atık pilleri özel kutulara at.', '🔋', 'Pil', 'Ayrı at'],
      ['Alışverişte bez torba kullan.', '👜', 'Bez torba', 'Plastik yok'],
      ['Ağaç dik, canlılara zarar verme.', '🌱', 'Ağaç', 'Ağaç dik']
    ], ['Küçük davranışlar doğayı korur.', 'Sen de koru'])
  ],
  dene: DeneSinifla(function (r) {
    const kutular = ['kâğıt', 'plastik', 'cam'];
    const tur = function () {
      const l = [];
      kutular.forEach(function (k, i) {
        r.shuffle(ATIK.filter(function (x) { return x[1] === k; })).slice(0, 2).forEach(function (x) { l.push({ ad: x[0], grup: i, neden: x[0] + ' ' + k + ' kutusuna atılır.' }); });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Atıkları doğru geri dönüşüm kutusuna yerleştir.', gruplar: ['Kâğıt', 'Plastik', 'Cam'], genis: true, ogeler: tur(), tebrik: 'Teşekkürler! Doğaya iyi baktın.' },
      { yonerge: 'Bir tur daha: hangi atık hangi kutuya?', gruplar: ['Kâğıt', 'Plastik', 'Cam'], genis: true, ogeler: tur(), tebrik: 'Harika! Geri dönüşümü öğrendin.' },
      { yonerge: 'Son tur!', gruplar: ['Kâğıt', 'Plastik', 'Cam'], genis: true, ogeler: tur(), tebrik: 'Mükemmel! Artık atıkları doğru ayırabilirsin.' }
    ];
  }),
  turler: ['fgKutu', 'fgDavranis', 'fcDy', 'fgCift'], bolumTur: [['fgDavranis', 'fcDy'], ['fgKutu'], ['fgDavranis', 'fgKutu']]
});

/* ikili karşılaştırma soruları */
turEkle('fcCift', 'F.3.6.1', function (r) {
  const canliSor = r() < 0.5;
  const dogru = canliSor ? r.pick(CANLI) : r.pick(CANSIZ);
  const yanlis = r.shuffle(canliSor ? CANSIZ : CANLI).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, dogru[0], yanlis);
  return { q: canliSor ? 'Hangisi beslenir, büyür ve çoğalır?' : 'Hangisi beslenmez ve büyümez?',
    gk: 'fcc2|' + dogru[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: canliSor ? dogru[0] + ' canlıdır.' : dogru[0] + ' cansızdır.' };
});
turEkle('fcGrupCift', 'F.3.6.1', function (r) {
  const grup = r.pick(['bitki', 'hayvan']);
  const dogru = r.pick(CANLI.filter(function (x) { return x[1] === grup; }));
  const yanlis = r.shuffle(CANLI.filter(function (x) { return x[1] !== grup && x[1] !== 'insan'; })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, dogru[0], yanlis);
  return { q: 'Hangisi bir ' + trDir(grup) + '?', gk: 'fcgc|' + dogru[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: dogru[3] + ' ' + dogru[0] + ' bir ' + trDir(grup) + '.' };
});
turEkle('fcYerCift', 'F.3.6.2', function (r) {
  const yer = r.pick(['karada', 'suda', 'havada']);
  const dogru = r.pick(CANLI.filter(function (x) { return x[2] === yer; }));
  const yanlis = r.shuffle(CANLI.filter(function (x) { return x[2] !== yer; })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, dogru[0], yanlis);
  return { q: 'Hangi canlı ' + yer + ' yaşar?', gk: 'fcyc|' + dogru[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: dogru[3] + ' ' + dogru[0] + ' ' + yer + ' yaşar.' };
});
turEkle('fgCift', 'F.3.6.3', function (r) {
  const kutu = r.pick(['kâğıt', 'plastik', 'cam', 'metal', 'organik']);
  const dogru = r.pick(ATIK.filter(function (x) { return x[1] === kutu; }));
  const yanlis = r.shuffle(ATIK.filter(function (x) { return x[1] !== kutu; })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, dogru[0], yanlis);
  return { q: 'Hangisi ' + kutu + ' kutusuna atılır?', gk: 'fgc|' + dogru[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: dogru[0] + ' ' + kutu + ' kutusuna atılır.' };
});
