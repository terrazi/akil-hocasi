/* ===== 3. sınıf Hayat Bilgisi · 4. Ünite: Güvenli Hayat ===== */

/* ---------- h3-4-1 Trafikte güvenlik ---------- */
const TRAFIK_ISARET = [
  ['Yaya geçidi', 'yayaların karşıdan karşıya geçtiği yer', 'Karşıya geçerken burayı kullanırız.'],
  ['Kırmızı ışık', 'dur anlamına gelir', 'Kırmızı yanınca durur, beklemeye devam ederiz.'],
  ['Sarı ışık', 'hazırlan anlamına gelir', 'Sarı yanınca hazırlanırız ama geçmeyiz.'],
  ['Yeşil ışık', 'geç anlamına gelir', 'Yeşil yanınca sağa sola bakıp geçeriz.'],
  ['Alt geçit', 'yolun altından geçilen güvenli yer', 'Yoğun yollarda alt geçit kullanılır.'],
  ['Üst geçit', 'yolun üstünden geçilen güvenli yer', 'Köprü gibi yolun üstünden geçeriz.'],
  ['Kaldırım', 'yayaların yürüdüğü yer', 'Yolda değil kaldırımda yürürüz.'],
  ['Okul geçidi levhası', 'yakında okul olduğunu bildirir', 'Sürücüler burada yavaşlar.'],
  ['Emniyet kemeri', 'araçta bizi koruyan kemer', 'Araca biner binmez takarız.'],
  ['Kask', 'bisiklette başı koruyan koruyucu', 'Bisiklete binerken mutlaka takılır.']
];
const TRAFIK_DOGRU = ['Kaldırımda yürümek', 'Yaya geçidinden geçmek', 'Yeşil ışıkta geçmek', 'Araçta emniyet kemeri takmak', 'Bisiklette kask takmak', 'Karşıya geçmeden önce sağa sola bakmak', 'Yolda oyun oynamamak'];
const TRAFIK_YANLIS = ['Yolun ortasında koşmak', 'Kırmızı ışıkta geçmek', 'Araçtan başını dışarı çıkarmak', 'Park hâlindeki araçların arasından çıkmak', 'Emniyet kemeri takmamak', 'Yolda top oynamak', 'Telefona bakarak karşıya geçmek'];
turEkle('htrIsaret', 'HB.3.4.2', function (r) {
  const x = r.pick(TRAFIK_ISARET), s = secenekKur(r, x[1], r.shuffle(TRAFIK_ISARET.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: 'Trafikte "' + x[0] + '" ne demektir?', gk: 'htr|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + '. ' + x[2] };
});
turEkle('htrNe', 'HB.3.4.2', function (r) {
  const x = r.pick(TRAFIK_ISARET), s = secenekKur(r, x[0], r.shuffle(TRAFIK_ISARET.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Trafikte ' + x[1] + ' hangisidir?', gk: 'htrn|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('htrDogru', 'HB.3.4.2', function (r) {
  const d = r() < 0.5;
  if (d) { const x = r.pick(TRAFIK_DOGRU), s = secenekKur(r, x, r.shuffle(TRAFIK_YANLIS).slice(0, 3)); return { q: 'Trafikte hangisi doğru bir davranıştır?', gk: 'htrd|' + x, opts: s.opts, ans: s.ans, why: '"' + x + '" güvenliğimizi sağlar; doğru bir davranıştır.' }; }
  const x = r.pick(TRAFIK_YANLIS), s = secenekKur(r, x, r.shuffle(TRAFIK_DOGRU).slice(0, 3));
  return { q: 'Trafikte hangisi tehlikeli bir davranıştır?', gk: 'htry|' + x, opts: s.opts, ans: s.ans, why: '"' + x + '" kazaya yol açabilir; tehlikelidir.' };
});

konu({ id: 'h3-4-1', sinif: 3, ders: 'hay', birim: 3, ad: 'Trafikte güvenlik', cikti: 'HB.3.4.2',
  bolumler: ['Trafik işaretleri', 'Yaya olarak biz', 'Araçta ve bisiklette'],
  sahneler: [
    sResim(0, 'Işıklar ne anlatır?', [
      ['Merhaba! Trafik ışıkları hepimize ne yapacağımızı söyler. Kırmızı: dur.', '🔴', 'Kırmızı: DUR', 'Durur, bekleriz.'],
      ['Sarı: hazırlan. Sarıda geçmeye kalkmayız.', '🟡', 'Sarı: HAZIRLAN', 'Hazırlanırız.'],
      ['Yeşil: geç. Önce sağa sola bakar, sonra geçeriz.', '🟢', 'Yeşil: GEÇ', 'Bakıp geçeriz.'],
      ['Yaya geçidi, karşıya güvenle geçtiğimiz yerdir.', '🚸', 'Yaya geçidi', 'Buradan geçeriz.']
    ], ['Işıklara ve işaretlere uymak hayat kurtarır.', 'Kırmızı dur · sarı hazırlan · yeşil geç']),
    sSira(1, 'Karşıdan karşıya nasıl geçeriz?', [
      ['Önce yaya geçidine ya da alt-üst geçide gideriz.', '🚸', 'Geçide git', 'Yaya geçidi, alt geçit, üst geçit'],
      ['Işık varsa yeşili bekleriz.', '🟢', 'Yeşili bekle', 'Işık yoksa araç gelmesin diye bekleriz.'],
      ['Önce sola, sonra sağa, tekrar sola bakarız.', '👀', 'Sağa sola bak', 'Üç kez kontrol'],
      ['Koşmadan, yürüyerek geçeriz.', '🚶', 'Yürüyerek geç', 'Koşmak tehlikelidir.']
    ], ['Acele etmek değil, dikkatli olmak bizi korur.', 'Geçide git · bekle · bak · yürü']),
    sKart(2, 'Araçta ve bisiklette', [
      ['Emniyet kemeri', 'Araca biner binmez takarız; kaza anında bizi korur.'],
      ['Kask', 'Bisiklete binerken mutlaka kask takarız.'],
      ['Araçta kurallar', 'Başımızı ve kolumuzu dışarı çıkarmayız, sürücüyü rahatsız etmeyiz.']
    ], ['Güvenlik önce gelir.', 'Kemer ve kask şart.'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(TRAFIK_DOGRU).slice(0, 3).forEach(function (x) { l.push({ ad: x, grup: 0, neden: 'Bu davranış güvenliğimizi sağlar; doğrudur.' }); });
      r.shuffle(TRAFIK_YANLIS).slice(0, 3).forEach(function (x) { l.push({ ad: x, grup: 1, neden: 'Bu davranış kazaya yol açabilir; tehlikelidir.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Trafikteki davranışları doğru ve tehlikeli olarak ayır.', gruplar: ['Doğru', 'Tehlikeli'], genis: true, ogeler: tur(), tebrik: 'Harika! Trafikte güvenliği biliyorsun.' },
      { yonerge: 'Bir tur daha. Bu davranış kazaya yol açar mı?', gruplar: ['Doğru', 'Tehlikeli'], genis: true, ogeler: tur(), tebrik: 'Doğru! Dikkatli bir yayasın.' },
      { yonerge: 'Son tur.', gruplar: ['Doğru', 'Tehlikeli'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Trafik kurallarını öğrendin.' }
    ];
  }),
  turler: ['htrIsaret', 'htrNe', 'htrDogru'], bolumTur: [['htrIsaret'], ['htrNe', 'htrDogru'], ['htrDogru']] });

/* ---------- h3-4-2 Evde ve okulda güvenlik, acil durumlar ---------- */
const ACIL_NUMARA = [['112', 'Acil Çağrı Merkezi: ambulans, itfaiye, polis ve jandarma için tek numara', 'Acil durumda ambulans, itfaiye, polis ve jandarma için hangi numara aranır?'],
  ['155', 'Eskiden polis imdat için kullanılan numara', 'Eskiden polis imdat için kullanılan numara hangisiydi?'],
  ['156', 'Eskiden jandarma imdat için kullanılan numara', 'Eskiden jandarma imdat için kullanılan numara hangisiydi?'],
  ['110', 'Eskiden itfaiye için kullanılan numara', 'Eskiden itfaiye için kullanılan numara hangisiydi?'],
  ['177', 'ALO 177 Orman Yangını İhbar Hattı', 'Orman yangını ihbar hattı hangi numaradır?']];
const TEHLIKE = [
  ['Prizle oynamak', 'elektrik çarpabilir', 'Prizlere kesinlikle dokunmayız.'],
  ['Islak elle elektrikli alete dokunmak', 'elektrik çarpabilir', 'Elimizi kurulamadan elektriğe dokunmayız.'],
  ['Ocağın üstündeki tencereye uzanmak', 'yanık olabilir', 'Ocağa yalnız büyükler dokunur.'],
  ['Kibritle oynamak', 'yangın çıkabilir', 'Kibrit ve çakmak oyuncak değildir.'],
  ['Balkon korkuluğuna tırmanmak', 'düşme tehlikesi vardır', 'Balkonda tırmanmayız.'],
  ['Temizlik malzemesini karıştırmak', 'zehirlenme olabilir', 'Temizlik ürünlerine dokunmayız.'],
  ['Tanımadığı kişinin aracına binmek', 'güvenliğimiz tehlikeye girer', 'Tanımadığımız kişiyle gitmeyiz.'],
  ['İlacı kendi başına almak', 'zehirlenme olabilir', 'İlaçları yalnız büyükler verir.'],
  ['Makasla koşmak', 'yaralanma olabilir', 'Sivri cisimle koşmayız.'],
  ['Merdivenden atlamak', 'kırık ve yaralanma olabilir', 'Merdivenden tutunarak ineriz.']
];
turEkle('hacNumara', 'HB.3.4.4', function (r) {
  const x = r.pick(ACIL_NUMARA), s = secenekKur(r, x[0], r.shuffle(ACIL_NUMARA.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: x[2], gk: 'hac|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + '.' };
});
turEkle('hacNe', 'HB.3.4.4', function (r) {
  const x = r.pick(ACIL_NUMARA), s = secenekKur(r, x[1], r.shuffle(ACIL_NUMARA.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: '"' + x[0] + '" hangi numaradır?', gk: 'hacn|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] + '.' };
});
turEkle('htehNeden', 'HB.3.4.1', function (r) {
  const x = r.pick(TEHLIKE), s = secenekKur(r, x[1], r.shuffle(TEHLIKE.filter(function (y) { return y[1] !== x[1]; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: '"' + x[0] + '" neden tehlikelidir?', gk: 'hteh|' + x[0], opts: s.opts, ans: s.ans, why: 'Çünkü ' + x[1] + '. ' + x[2] };
});
turEkle('htehSec', 'HB.3.4.1', function (r) {
  const guvenli = ['Oyuncakları yerine kaldırmak', 'Islak zeminde yavaş yürümek', 'Elektrikli aleti büyüklerden istemek', 'Merdivenden tutunarak inmek', 'Sivri cisimleri dikkatli taşımak'];
  const x = r.pick(TEHLIKE), s = secenekKur(r, x[0], r.shuffle(guvenli).slice(0, 3));
  return { q: 'Hangisi tehlikeli bir davranıştır?', gk: 'htehs|' + x[0], opts: s.opts, ans: s.ans, why: '"' + x[0] + '" tehlikelidir; ' + x[1] + '. ' + x[2] };
});

konu({ id: 'h3-4-2', sinif: 3, ders: 'hay', birim: 3, ad: 'Evde güvenlik ve acil durumlar', cikti: 'HB.3.4.1 · HB.3.4.4',
  bolumler: ['Evdeki tehlikeler', 'Acil numaralar', 'Acil durumda ne yaparız?'],
  sahneler: [
    sResim(0, 'Evde dikkat edilecekler', [
      ['Merhaba! Ev güvenli bir yerdir ama bazı şeylere dikkat etmeliyiz. Prizlere dokunmayız.', '⚡', 'Prize dokunma', 'Elektrik çarpabilir.'],
      ['Kibrit ve çakmak oyuncak değildir.', '🔥', 'Kibritle oynama', 'Yangın çıkabilir.'],
      ['Ocağa ve sıcak tencereye uzanmayız.', '🍳', 'Ocağa uzanma', 'Yanık olabilir.'],
      ['İlaçları ve temizlik malzemelerini kendi başımıza almayız.', '🧴', 'İlaca dokunma', 'Zehirlenme olabilir.']
    ], ['Tehlikeyi önceden bilmek bizi korur.', 'Dikkat et, güvende kal.']),
    sIki(1, 'Acil numaralar', 'Numara', 'Ne için?', [
      ['Acil bir durumda doğru numarayı aramayı bilmeliyiz.', null, null, 'Acil numaraları öğrenelim.'],
      ['112.', 0, '112'],
      ['Acil Çağrı Merkezi: ambulans, itfaiye, polis ve jandarma.', 1, 'Acil Çağrı Merkezi'],
      ['110.', 0, '110'],
      ['Eskiden itfaiye numarasıydı.', 1, 'eski itfaiye'],
      ['155.', 0, '155'],
      ['Eskiden polis imdat numarasıydı.', 1, 'eski polis'],
      ['177.', 0, '177'],
      ['Orman yangını ihbar hattıdır.', 1, 'orman yangını']
    ], ['Artık acil durumlarda 112 tek numaradır. 110, 155 ve 156 eski numaralardır.', '112: tek acil numara']),
    sSira(2, 'Acil durumda ne yaparız?', [
      ['Önce sakin oluruz; panik yapmak işi zorlaştırır.', '😌', 'Sakin ol', 'Panik yapma.'],
      ['Hemen bir büyüğe haber veririz.', '🗣️', 'Büyüğe haber ver', 'Anne, baba, öğretmen'],
      ['Gerekirse 112\'yi arar, adresimizi net söyleriz.', '📞', '112\'yi ara', 'Adresi net söyle.'],
      ['Güvenli bir yere geçer, yardım gelene kadar bekleriz.', '🛟', 'Güvenli yere geç', 'Yardımı bekle.']
    ], ['Sakin olmak ve doğru kişiye haber vermek en önemlisidir.', 'Sakin ol · haber ver · 112 · bekle'])
  ],
  dene: DeneSecim(function (r) {
    const l = [];
    for (let t = 0; t < 4; t++) {
      if (t % 2 === 0) { const x = r.pick(ACIL_NUMARA), s = secenekKur(r, x[0], r.shuffle(ACIL_NUMARA.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
        l.push({ yonerge: 'Doğru numarayı seç.', soru: x[2], secenekler: s.opts, dogru: s.ans, ipucu: 'Bugün acil durumlarda 112 aranır; 110, 155 ve 156 eski numaralardır.' }); }
      else { const x = r.pick(TEHLIKE), guvenli = ['Oyuncakları yerine kaldırmak', 'Merdivenden tutunarak inmek', 'Islak zeminde yavaş yürümek'];
        const s = secenekKur(r, x[0], r.shuffle(guvenli).slice(0, 3));
        l.push({ yonerge: 'Hangisi tehlikelidir?', soru: 'Evde güvenlik', secenekler: s.opts, dogru: s.ans, ipucu: 'Hangi davranış yaralanmaya ya da zarara yol açabilir?' }); }
    }
    return l;
  }),
  turler: ['hacNumara', 'hacNe', 'htehNeden', 'htehSec'], bolumTur: [['htehNeden', 'htehSec'], ['hacNumara', 'hacNe'], ['hacNumara', 'htehSec']] });
