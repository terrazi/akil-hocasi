/* ===== 4. sınıf Fen Bilimleri · 1-3. ünitelerin ek konuları ===== */

const FOSIL = [
  ['fosil', 'canlı kalıntılarının taş içinde korunmuş hâlidir', 'Fosiller milyonlarca yıl önce yaşamış canlıları tanıtır.'],
  ['kemik fosili', 'canlının kemiklerinin taşlaşmış hâlidir', 'Dinozor iskeletleri kemik fosillerinden kurulur.'],
  ['iz fosili', 'canlının bıraktığı ayak izinin korunmuş hâlidir', 'İz fosili canlının nasıl yürüdüğünü gösterir.'],
  ['yaprak fosili', 'yaprakların kayaç içinde bıraktığı izdir', 'Yaprak fosili o bölgede hangi bitkilerin yetiştiğini gösterir.'],
  ['kabuk fosili', 'deniz canlılarının kabuklarının taşlaşmasıdır', 'Dağda kabuk fosili bulunması orada eskiden deniz olduğunu gösterir.'],
  ['reçine fosili (kehribar)', 'ağaç reçinesi içinde kalan böceklerin korunmasıdır', 'Kehribar içindeki böcek bugün bile görülebilir.'],
  ['paleontolog', 'fosilleri inceleyen bilim insanıdır', 'Paleontologlar kazı yaparak fosilleri çıkarır.'],
  ['kazı (arazi çalışması)', 'fosillerin topraktan dikkatle çıkarılmasıdır', 'Fosiller fırça ve küçük aletlerle çıkarılır.'],
  ['müze', 'fosillerin korunduğu ve sergilendiği yerdir', 'Doğa tarihi müzelerinde fosiller sergilenir.']
];

const TOPRAK4 = [
  ['kayaçların ufalanması', 'toprağın oluşumunun ilk adımıdır', 'Sıcaklık farkı ve su, kayaçları zamanla ufalar.'],
  ['humus', 'toprağa karışan çürümüş bitki ve hayvan kalıntılarıdır', 'Humus toprağı besin yönünden zenginleştirir.'],
  ['erozyon', 'toprağın su ve rüzgârla taşınmasıdır', 'Erozyon verimli üst toprağı götürür.'],
  ['ağaçlandırma', 'erozyonu önlemenin en etkili yoludur', 'Ağaç kökleri toprağı tutar.'],
  ['teraslama', 'eğimli arazide toprağı tutmak için basamak yapmaktır', 'Teraslar suyun hızını keser.'],
  ['anız yakmak', 'toprağa zarar veren yanlış bir davranıştır', 'Anız yakmak topraktaki canlıları ve humusu yok eder.'],
  ['sel', 'toprağın hızla taşınmasına yol açan afettir', 'Bitki örtüsü azalınca sel riski artar.'],
  ['çayır örtüsü', 'toprağı yağmurun doğrudan vurmasından korur', 'Bitki örtüsü toprağı örter ve korur.'],
  ['solucan', 'toprağı havalandıran canlıdır', 'Solucanlar toprakta kanallar açar.']
];

const SINDIRIM = [
  ['ağız', 'besinleri dişlerle küçük parçalara ayırır', 'Tükürük besini yumuşatır.'],
  ['yutak', 'lokmanın yemek borusuna geçtiği yerdir', 'Yutak solunum ve sindirim yollarının kavşağıdır.'],
  ['yemek borusu', 'lokmayı mideye taşır', 'Yemek borusu kasılarak lokmayı iter.'],
  ['mide', 'besinleri salgılarıyla karıştırıp bulamaç hâline getirir', 'Mide bir torbaya benzer.'],
  ['ince bağırsak', 'besinlerin kana geçtiği yerdir', 'İnce bağırsak uzun ve kıvrımlıdır.'],
  ['kalın bağırsak', 'suyu emer ve atıkları toplar', 'Kalın bağırsak ince bağırsaktan daha geniştir.'],
  ['karaciğer', 'sindirime yardımcı salgı üreten organdır', 'Karaciğer safra üretir.'],
  ['pankreas', 'sindirim salgısı üreten yardımcı organdır', 'Pankreas salgısını ince bağırsağa gönderir.'],
  ['anüs', 'atıkların vücuttan atıldığı yerdir', 'Sindirimin son durağıdır.']
];

const BESIN4 = [
  ['karbonhidrat', 'enerji verir', 'ekmek, pirinç, makarna'],
  ['protein', 'büyümeyi ve onarımı sağlar', 'et, yumurta, süt, mercimek'],
  ['yağ', 'enerji depolar ve vücudu korur', 'zeytinyağı, fındık, tereyağı'],
  ['vitamin', 'vücudun düzenli çalışmasını sağlar', 'portakal, havuç, ıspanak'],
  ['mineral', 'kemik ve dişleri güçlendirir', 'süt, peynir, kuru baklagil'],
  ['su', 'vücuttaki taşıma işlerini yapar', 'günde 6-8 bardak su'],
  ['posa (lif)', 'sindirimi kolaylaştırır', 'tam buğday ekmeği, sebze, meyve']
];

const KUVVET4B = [
  ['duran topa vurmak', 'cismi harekete geçirir'],
  ['giden bisikletin frenine basmak', 'cismi yavaşlatır'],
  ['hamuru yoğurmak', 'cismin şeklini değiştirir'],
  ['yayı germek', 'cismin şeklini değiştirir'],
  ['kızağı itmek', 'cismi harekete geçirir'],
  ['topu tutmak', 'cismi durdurur'],
  ['pedalı çevirmek', 'cismi hızlandırır'],
  ['kâğıdı buruşturmak', 'cismin şeklini değiştirir'],
  ['salıncağı itmek', 'cismi hızlandırır'],
  ['arabayı sağa çevirmek', 'cismin yönünü değiştirir'],
  ['topu kafayla başka yöne göndermek', 'cismin yönünü değiştirir'],
  ['süngeri sıkmak', 'cismin şeklini değiştirir']
];

const MIKNATIS4 = [
  ['buzdolabı süsü', 'kapıya yapışmak için mıknatıs kullanır'],
  ['pusula', 'yönü bulmak için mıknatıs kullanır'],
  ['hoparlör', 'ses üretmek için mıknatıs kullanır'],
  ['vinç mıknatısı', 'hurda demirleri kaldırmak için mıknatıs kullanır'],
  ['çanta kilidi', 'kapağı kapalı tutmak için mıknatıs kullanır'],
  ['kalem kutusu kapağı', 'kapağın kapalı durması için mıknatıs kullanır'],
  ['beyaz tahta tutucusu', 'kâğıdı tahtada tutmak için mıknatıs kullanır'],
  ['oyuncak tren bağlantısı', 'vagonları birbirine tutturmak için mıknatıs kullanır'],
  ['dolap kapağı mandalı', 'kapağın açılmaması için mıknatıs kullanır']
];

const MIKNATIS_CEK = [
  ['demir çivi', 1], ['toplu iğne', 1], ['ataş', 1], ['demir somun', 1], ['teneke kapak', 1], ['demir bilye', 1],
  ['plastik cetvel', 0], ['tahta kalem', 0], ['cam bilye', 0], ['kâğıt', 0], ['silgi', 0], ['bakır tel', 0], ['alüminyum folyo', 0]
];

/* ---- soru türleri ---- */
turEkle('f4Fosil', 'FEN.4.1.1', function (r) {
  const x = r.pick(FOSIL), y = tekilAl(r.shuffle(FOSIL.filter(function (f) { return f[0] !== x[0]; })).map(function (f) { return f[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 'f4fs|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f4Toprak2', 'FEN.4.1.2', function (r) {
  const x = r.pick(TOPRAK4), y = tekilAl(r.shuffle(TOPRAK4.filter(function (t) { return t[0] !== x[0]; })).map(function (t) { return t[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 'f4tp|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f4Sindirim', 'FEN.4.2.2', function (r) {
  const x = r.pick(SINDIRIM), y = tekilAl(r.shuffle(SINDIRIM.filter(function (o) { return o[0] !== x[0]; })).map(function (o) { return o[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Sindirimde hangi organ ' + x[1] + '?', gk: 'f4sd|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f4SindirimSira', 'FEN.4.2.2', function (r) {
  const yol = ['ağız', 'yemek borusu', 'mide', 'ince bağırsak', 'kalın bağırsak'];
  const i = r.int(0, yol.length - 2), dogru = yol[i + 1];
  const y = tekilAl(r.shuffle(yol.filter(function (o) { return o !== dogru && o !== yol[i]; })).concat(['karaciğer', 'pankreas']), 3);
  const s = secenekKur(r, dogru, y);
  return { q: 'Besin ' + yol[i] + ' bölümünden sonra nereye gider?', gk: 'f4ss|' + yol[i], opts: s.opts, ans: s.ans,
    why: 'Sindirim yolu sırası: ağız → yemek borusu → mide → ince bağırsak → kalın bağırsak.' };
});
turEkle('f4Besin4', 'FEN.4.2.1', function (r) {
  const x = r.pick(BESIN4), sor = r() < 0.5;
  if (sor) {
    const y = tekilAl(r.shuffle(BESIN4.filter(function (b) { return b[0] !== x[0]; })).map(function (b) { return b[0]; }), 3);
    const s = secenekKur(r, x[0], y);
    return { q: 'Vücutta ' + x[1] + ' besin içeriği hangisidir?', gk: 'f4bs|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
      why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '. Örnek: ' + x[2] + '.' };
  }
  const dogru = x[2].split(', ')[0];
  const y = tekilAl(r.shuffle(BESIN4.filter(function (b) { return b[0] !== x[0]; })).map(function (b) { return b[2].split(', ')[0]; }), 3);
  const s = secenekKur(r, dogru, y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' bakımından hangisi zengindir?', gk: 'f4bs2|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: dogru.charAt(0).toLocaleUpperCase('tr') + dogru.slice(1) + ' ' + x[0] + ' bakımından zengindir; bu içerik ' + x[1] + '.' };
});
turEkle('f4Kuvvet2', 'FEN.4.3.1', function (r) {
  const x = r.pick(KUVVET4B), y = tekilAl(r.shuffle(KUVVET4B.filter(function (k) { return k[1] !== x[1]; })).map(function (k) { return k[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + '" hareketinde kuvvet ne yapar?', gk: 'f4kv|' + x[0], opts: s.opts, ans: s.ans,
    why: 'Bu durumda uygulanan kuvvet ' + x[1] + '.' };
});
turEkle('f4Miknatis2', 'FEN.4.3.2', function (r) {
  const ceker = r() < 0.5;
  const x = r.pick(MIKNATIS_CEK.filter(function (m) { return m[1] === (ceker ? 1 : 0); }));
  const y = tekilAl(r.shuffle(MIKNATIS_CEK.filter(function (m) { return m[1] !== x[1]; })).map(function (m) { return m[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Mıknatıs hangisini ' + (ceker ? 'ÇEKER' : 'ÇEKMEZ') + '?', gk: 'f4mk|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: 'Mıknatıs demir, nikel ve çelikten yapılmış cisimleri çeker; plastik, tahta, cam, kâğıt, bakır ve alüminyumu çekmez.' };
});
turEkle('f4MiknatisKul', 'FEN.4.3.2', function (r) {
  const x = r.pick(MIKNATIS4), y = tekilAl(r.shuffle(MIKNATIS4.filter(function (m) { return m[0] !== x[0]; })).map(function (m) { return m[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1].replace('mıknatıs kullanır', 'mıknatıstan yararlanır') + '?', gk: 'f4mkk|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' };
});
soruDogruYanlis('f4Dy3', 'FEN.4.1.1', 'Fosiller, toprak, sindirim ve kuvvet',
  ['Fosiller geçmişte yaşamış canlıların kalıntılarıdır.', 'Erozyonu önlemek için ağaç dikilir.',
   'Humus toprağı verimli hâle getirir.', 'Sindirim ağızda başlar.', 'Besinler ince bağırsakta kana geçer.',
   'Mıknatıs demir çiviyi çeker.', 'Kuvvet cisimlerin şeklini değiştirebilir.', 'Su vücut için gerekli bir besin içeriğidir.'],
  [['Fosiller sadece müzelerde üretilir.', 'Fosiller doğada oluşur; müzelerde yalnız sergilenir.'],
   ['Anız yakmak toprağa yarar sağlar.', 'Anız yakmak humusu ve topraktaki canlıları yok eder.'],
   ['Sindirim midede başlar.', 'Sindirim ağızda dişler ve tükürükle başlar.'],
   ['Mıknatıs plastik cetveli çeker.', 'Mıknatıs plastiği çekmez; demir, nikel ve çeliği çeker.'],
   ['Kuvvet yalnızca cisimleri durdurur.', 'Kuvvet cisimleri hareket ettirebilir, durdurabilir, hızlandırabilir, yönünü ve şeklini değiştirebilir.']]);

/* ---- konular ---- */
konu({ id: 'f4-1-3', sinif: 4, ders: 'fen', birim: 0, ad: 'Fosiller: geçmişin izleri', cikti: 'FEN.4.1.1',
  bolumler: ['Fosil nedir?', 'Fosil çeşitleri', 'Fosil nasıl bulunur?'],
  turler: ['f4Fosil', 'f4Dy3'], bolumTur: [['f4Fosil'], ['f4Fosil'], ['f4Fosil', 'f4Dy3']],
  sahneler: [
    sResim(0, 'Fosil nedir?', [
      ['Merhaba! Fosil, çok eskiden yaşamış canlıların taş içinde kalan izidir.', '🦴', 'Fosil', 'Taşlaşmış iz'],
      ['Canlı öldükten sonra üzeri toprakla örtülür.', '⛰️', 'Örtülme', 'Toprak altında'],
      ['Yıllar geçtikçe sert kısımları taşlaşır.', '🪨', 'Taşlaşma', 'Milyonlarca yıl'],
      ['Böylece bugün o canlıyı tanıyabiliriz.', '🔍', 'İz', 'Geçmişin kaydı']
    ], ['Fosil, geçmişte yaşamış canlıların taşlaşmış kalıntısıdır.', 'Fosil nedir']),
    sResim(1, 'Fosil çeşitleri', [
      ['Kemik fosilleri iskeletleri gösterir.', '🦖', 'Kemik', 'İskelet'],
      ['İz fosilleri ayak izlerini korur.', '🐾', 'İz', 'Ayak izi'],
      ['Yaprak fosilleri bitkileri gösterir.', '🍃', 'Yaprak', 'Bitki izi'],
      ['Kehribar içindeki böcekler bile korunur.', '🪲', 'Kehribar', 'Reçine']
    ], ['Kemik, iz, yaprak ve kabuk fosilleri vardır.', 'Fosil çeşitleri']),
    sSira(2, 'Fosil nasıl bulunur?', [
      ['Paleontologlar uygun bir arazi seçer.', '1️⃣', 'Arazi', 'Seçim'],
      ['Toprak dikkatle kazılır.', '2️⃣', 'Kazı', 'Dikkatle'],
      ['Fosil fırçayla temizlenir.', '3️⃣', 'Fırça', 'Temizlik'],
      ['Müzede sergilenerek korunur.', '4️⃣', 'Müze', 'Koruma']
    ], ['Fosiller kazıyla çıkarılır ve müzelerde korunur.', 'Fosil kazısı'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(FOSIL.slice(1, 6)).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0] + ' bir fosil çeşididir.' }); });
      r.shuffle([['paleontolog', 'fosilleri inceleyen bilim insanıdır'], ['kazı', 'fosilin çıkarılma işidir'], ['müze', 'fosilin sergilendiği yerdir'], ['fırça', 'fosil temizlemede kullanılan alettir']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0] + ' ' + x[1] + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Fosil çeşitlerini ve fosil çalışmasını ayır.', gruplar: ['Fosil çeşidi', 'Fosil çalışması'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Fosil çeşidi', 'Fosil çalışması'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Fosil çeşidi', 'Fosil çalışması'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-1-4', sinif: 4, ders: 'fen', birim: 0, ad: 'Toprağın oluşumu ve erozyon', cikti: 'FEN.4.1.2',
  bolumler: ['Toprak nasıl oluşur?', 'Erozyon', 'Toprağı koruyalım'],
  turler: ['f4Toprak2', 'f4Dy3'], bolumTur: [['f4Toprak2'], ['f4Toprak2'], ['f4Toprak2', 'f4Dy3']],
  sahneler: [
    sSira(0, 'Toprak nasıl oluşur?', [
      ['Kayaçlar sıcak-soğuk farkıyla çatlar.', '1️⃣', 'Çatlama', 'Sıcaklık farkı'],
      ['Su ve rüzgâr kayaçları ufalar.', '2️⃣', 'Ufalanma', 'Su ve rüzgâr'],
      ['Bitki ve hayvan kalıntıları karışır.', '3️⃣', 'Humus', 'Çürüme'],
      ['Uzun yıllarda verimli toprak oluşur.', '4️⃣', 'Toprak', 'Çok uzun sürer']
    ], ['Toprak, kayaçların ufalanıp humusla karışmasıyla oluşur.', 'Toprağın oluşumu']),
    sResim(1, 'Erozyon', [
      ['Erozyon, verimli üst toprağın taşınmasıdır.', '💨', 'Erozyon', 'Taşınma'],
      ['Yağmur suyu eğimli yamaçta toprağı sürükler.', '🌧️', 'Su', 'Yamaç'],
      ['Bitki örtüsü azalınca erozyon hızlanır.', '🏜️', 'Çıplak toprak', 'Risk artar'],
      ['Türkiye erozyon riski yüksek bir ülkedir.', '🇹🇷', 'Ülkemiz', 'Dikkat']
    ], ['Erozyon, verimli toprağın su ve rüzgârla taşınmasıdır.', 'Erozyon']),
    sIki(2, 'Toprağa yararlı mı, zararlı mı?', 'Yararlı', 'Zararlı', [
      ['Davranışları ayıralım.', null, null, 'Yararlı / zararlı'],
      ['Ağaç dikmek.', 0, 'Ağaç'],
      ['Anız yakmak.', 1, 'Anız'],
      ['Teraslama yapmak.', 0, 'Teras'],
      ['Ormanı kesmek.', 1, 'Kesim'],
      ['Çayır örtüsünü korumak.', 0, 'Çayır'],
      ['Çöpü toprağa gömmek.', 1, 'Çöp']
    ], ['Ağaç dikmek ve teraslama toprağı korur.', 'Toprağı koruma'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['ağaç dikmek', 'kökler toprağı tutar'], ['teraslama', 'suyun hızını keser'], ['çayırı korumak', 'toprağı örter'], ['nöbetleşe ekim', 'toprağı dinlendirir']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0] + ': ' + x[1] + '.' }); });
      r.shuffle([['anız yakmak', 'humusu yok eder'], ['orman kesmek', 'toprağı açıkta bırakır'], ['aşırı otlatma', 'bitki örtüsünü yok eder'], ['yamacı sürmek', 'toprağın kaymasını artırır']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0] + ': ' + x[1] + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Toprağa yararlı ve zararlı davranışları ayır.', gruplar: ['Yararlı', 'Zararlı'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Yararlı', 'Zararlı'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Yararlı', 'Zararlı'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-2-2', sinif: 4, ders: 'fen', birim: 1, ad: 'Sindirim sistemimiz', cikti: 'FEN.4.2.2',
  bolumler: ['Sindirim yolculuğu', 'Organlar ve görevleri', 'Yardımcı organlar'],
  turler: ['f4Sindirim', 'f4SindirimSira', 'f4Dy3'], bolumTur: [['f4SindirimSira'], ['f4Sindirim'], ['f4Sindirim', 'f4Dy3']],
  sahneler: [
    sSira(0, 'Sindirim yolculuğu', [
      ['Lokma ağızda dişlerle parçalanır.', '1️⃣', 'Ağız', 'Çiğneme'],
      ['Yemek borusundan mideye iner.', '2️⃣', 'Yemek borusu', 'Taşıma'],
      ['Midede karıştırılıp bulamaç olur.', '3️⃣', 'Mide', 'Karıştırma'],
      ['İnce bağırsakta besinler kana geçer.', '4️⃣', 'İnce bağırsak', 'Emilim'],
      ['Kalın bağırsak suyu emer, atık dışarı atılır.', '5️⃣', 'Kalın bağırsak', 'Atık']
    ], ['Sindirim ağızda başlar, bağırsaklarda tamamlanır.', 'Sindirim yolu']),
    sResim(1, 'Organlar ve görevleri', [
      ['Ağız besini küçültür.', '👄', 'Ağız', 'Parçalama'],
      ['Mide salgısıyla karıştırır.', '🫃', 'Mide', 'Salgı'],
      ['İnce bağırsak uzun ve kıvrımlıdır.', '🌀', 'İnce bağırsak', 'Uzun'],
      ['Kalın bağırsak suyu emer.', '💧', 'Kalın bağırsak', 'Su emilimi']
    ], ['Her organın sindirimde ayrı bir görevi vardır.', 'Organların görevleri']),
    sResim(2, 'Yardımcı organlar', [
      ['Karaciğer safra üreterek yardım eder.', '🫀', 'Karaciğer', 'Safra'],
      ['Pankreas sindirim salgısı üretir.', '🧪', 'Pankreas', 'Salgı'],
      ['Bu organlardan besin geçmez; yalnız salgı gönderirler.', '➡️', 'Yardımcı', 'Salgı yollar'],
      ['Bol su içmek sindirime yardımcı olur.', '🥤', 'Su', 'Kolaylaştırır']
    ], ['Karaciğer ve pankreas sindirime yardımcı organlardır.', 'Yardımcı organlar'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['ağız', 'besin buradan geçer'], ['mide', 'besin buradan geçer'], ['ince bağırsak', 'besin buradan geçer'], ['kalın bağırsak', 'besin buradan geçer'], ['yemek borusu', 'besin buradan geçer']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' sindirim yolu üzerindedir.' }); });
      r.shuffle([['karaciğer', 'safra üretir'], ['pankreas', 'sindirim salgısı üretir'], ['tükürük bezi', 'tükürük üretir']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' yardımcı organdır: ' + x[1] + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Sindirim yolu organlarını ve yardımcı organları ayır.', gruplar: ['Sindirim yolu', 'Yardımcı organ'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Sindirim yolu', 'Yardımcı organ'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Sindirim yolu', 'Yardımcı organ'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-2-3', sinif: 4, ders: 'fen', birim: 1, ad: 'Besin içerikleri ve dengeli öğün', cikti: 'FEN.4.2.1',
  bolumler: ['Besin içerikleri', 'Dengeli tabak', 'Su ve posa'],
  turler: ['f4Besin4', 'f4Dy3'], bolumTur: [['f4Besin4'], ['f4Besin4'], ['f4Besin4', 'f4Dy3']],
  sahneler: [
    sResim(0, 'Besin içerikleri', [
      ['Karbonhidratlar enerji verir.', '🍞', 'Karbonhidrat', 'Enerji'],
      ['Proteinler büyümeyi sağlar.', '🥚', 'Protein', 'Büyüme'],
      ['Yağlar enerji depolar.', '🫒', 'Yağ', 'Depo'],
      ['Vitamin ve mineraller düzeni sağlar.', '🥕', 'Vitamin', 'Düzen']
    ], ['Besinlerde karbonhidrat, protein, yağ, vitamin, mineral ve su bulunur.', 'Besin içerikleri']),
    sResim(1, 'Dengeli tabak', [
      ['Tabağın yarısı sebze ve meyve olmalı.', '🥗', 'Sebze-meyve', 'Yarısı'],
      ['Çeyreği tam tahıl olmalı.', '🌾', 'Tahıl', 'Çeyreği'],
      ['Çeyreği protein olmalı.', '🍗', 'Protein', 'Çeyreği'],
      ['Yanında bir bardak süt iyi gider.', '🥛', 'Süt', 'Kalsiyum']
    ], ['Dengeli tabakta sebze, tahıl ve protein birlikte bulunur.', 'Dengeli tabak']),
    sIki(2, 'Her gün mü, ara sıra mı?', 'Her gün', 'Ara sıra', [
      ['Besinleri ayıralım.', null, null, 'Sıklık'],
      ['Süt.', 0, 'Süt'],
      ['Şekerli gazoz.', 1, 'Gazoz'],
      ['Sebze yemeği.', 0, 'Sebze'],
      ['Cips.', 1, 'Cips'],
      ['Meyve.', 0, 'Meyve'],
      ['Hazır kek.', 1, 'Kek']
    ], ['Sebze, meyve ve süt her gün; şekerli ve hazır gıdalar ara sıra tüketilir.', 'Ne sıklıkta?'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['ekmek', 'karbonhidrat'], ['pirinç', 'karbonhidrat'], ['makarna', 'karbonhidrat'], ['patates', 'karbonhidrat']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' karbonhidrat bakımından zengindir.' }); });
      r.shuffle([['yumurta', 'protein'], ['et', 'protein'], ['mercimek', 'protein'], ['peynir', 'protein']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' protein bakımından zengindir.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Besinleri içeriklerine göre ayır.', gruplar: ['Karbonhidrat', 'Protein'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Karbonhidrat', 'Protein'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Karbonhidrat', 'Protein'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-3-2', sinif: 4, ders: 'fen', birim: 2, ad: 'Kuvvetin cisimler üzerindeki etkileri', cikti: 'FEN.4.3.1',
  bolumler: ['Hareket değişir', 'Şekil değişir', 'Günlük hayatta kuvvet'],
  turler: ['f4Kuvvet2', 'f4Dy3'], bolumTur: [['f4Kuvvet2'], ['f4Kuvvet2'], ['f4Kuvvet2', 'f4Dy3']],
  sahneler: [
    sResim(0, 'Hareket değişir', [
      ['Kuvvet duran cismi harekete geçirir.', '⚽', 'Başlatır', 'Duran → hareketli'],
      ['Kuvvet hareketli cismi durdurur.', '🛑', 'Durdurur', 'Fren'],
      ['Kuvvet cismi hızlandırır.', '🚴', 'Hızlandırır', 'Pedal'],
      ['Kuvvet cismin yönünü değiştirir.', '↩️', 'Yön', 'Dönüş']
    ], ['Kuvvet hareketi başlatır, durdurur, hızlandırır ve yönünü değiştirir.', 'Hareket etkisi']),
    sResim(1, 'Şekil değişir', [
      ['Hamuru yoğurunca şekli değişir.', '🥟', 'Hamur', 'Şekil'],
      ['Yayı gerince uzar.', '🪢', 'Yay', 'Uzama'],
      ['Kâğıdı buruşturunca şekli değişir.', '📄', 'Kâğıt', 'Buruşma'],
      ['Süngeri sıkınca küçülür.', '🧽', 'Sünger', 'Sıkışma']
    ], ['Kuvvet cisimlerin şeklini de değiştirebilir.', 'Şekil etkisi']),
    sIki(2, 'Hangi etki?', 'Hareket', 'Şekil', [
      ['Örnekleri ayıralım.', null, null, 'Hareket / şekil'],
      ['Topa vurmak.', 0, 'Top'],
      ['Hamuru açmak.', 1, 'Hamur'],
      ['Frene basmak.', 0, 'Fren'],
      ['Teneke kutuyu ezmek.', 1, 'Teneke'],
      ['Salıncağı itmek.', 0, 'Salıncak'],
      ['Lastiği germek.', 1, 'Lastik']
    ], ['Kuvvet hem hareketi hem şekli değiştirebilir.', 'Kuvvetin etkileri'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(KUVVET4B.filter(function (k) { return k[1].indexOf('şekl') < 0; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: 'Bu örnekte kuvvet ' + x[1] + '.' }); });
      r.shuffle(KUVVET4B.filter(function (k) { return k[1].indexOf('şekl') >= 0; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: 'Bu örnekte kuvvet ' + x[1] + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Kuvvetin etkisine göre ayır.', gruplar: ['Hareketi değiştirir', 'Şekli değiştirir'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Hareketi değiştirir', 'Şekli değiştirir'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Hareketi değiştirir', 'Şekli değiştirir'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'f4-3-3', sinif: 4, ders: 'fen', birim: 2, ad: 'Mıknatıs: çekim ve kullanım alanları', cikti: 'FEN.4.3.2',
  bolumler: ['Mıknatıs neyi çeker?', 'Kutuplar', 'Nerede kullanılır?'],
  turler: ['f4Miknatis2', 'f4MiknatisKul', 'f4Dy3'], bolumTur: [['f4Miknatis2'], ['f4Miknatis2'], ['f4MiknatisKul', 'f4Dy3']],
  sahneler: [
    sIki(0, 'Mıknatıs neyi çeker?', 'Çeker', 'Çekmez', [
      ['Cisimleri deneyerek ayıralım.', null, null, 'Çeker / çekmez'],
      ['Demir çivi.', 0, 'Demir'],
      ['Plastik cetvel.', 1, 'Plastik'],
      ['Ataş.', 0, 'Ataş'],
      ['Cam bilye.', 1, 'Cam'],
      ['Çelik kaşık.', 0, 'Çelik'],
      ['Tahta kalem.', 1, 'Tahta']
    ], ['Mıknatıs demir, nikel ve çeliği çeker.', 'Mıknatısın çekimi']),
    sResim(1, 'Kutuplar', [
      ['Her mıknatısın iki kutbu vardır: N ve S.', '🧲', 'Kutup', 'N ve S'],
      ['Aynı kutuplar birbirini iter.', '↔️', 'İtme', 'N-N, S-S'],
      ['Zıt kutuplar birbirini çeker.', '🧲', 'Çekme', 'N-S'],
      ['Pusula iğnesi de bir mıknatıstır.', '🧭', 'Pusula', 'Yön bulma']
    ], ['Aynı kutuplar iter, zıt kutuplar çeker.', 'Mıknatısın kutupları']),
    sResim(2, 'Nerede kullanılır?', [
      ['Buzdolabı kapağında mıknatıs vardır.', '🧊', 'Buzdolabı', 'Kapak'],
      ['Hoparlörlerde mıknatıs ses üretir.', '🔊', 'Hoparlör', 'Ses'],
      ['Vinç mıknatısı hurda demir kaldırır.', '🏗️', 'Vinç', 'Hurda'],
      ['Pusula yön bulmayı sağlar.', '🧭', 'Pusula', 'Yön']
    ], ['Mıknatıs günlük hayatta birçok yerde kullanılır.', 'Kullanım alanları'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(MIKNATIS_CEK.filter(function (m) { return m[1] === 1; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' demir, nikel veya çelik içerir; mıknatıs çeker.' }); });
      r.shuffle(MIKNATIS_CEK.filter(function (m) { return m[1] === 0; })).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' mıknatıs tarafından çekilmez.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Mıknatısın çektiği ve çekmediği cisimleri ayır.', gruplar: ['Çeker', 'Çekmez'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Çeker', 'Çekmez'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Çeker', 'Çekmez'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
