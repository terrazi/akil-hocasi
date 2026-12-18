/* ===== 3. sınıf Fen Bilimleri · Maarif Modeli ünitelerini tamamlayan konular =====
   1. Ünite: Bilimsel Keşif Yolculuğu · 7. Ünite: Toprağı Tanıyorum, Tarımı Keşfediyorum
   8. Ünite: Canlıların Yaşam Alanlarına Yolculuk */

const F3_BILIM = [
  ['gözlem yapmak', 'duyularımızla dikkatle incelemektir', 'Bilim insanı önce gözlem yapar.'],
  ['soru sormak', 'merak ettiğimizi açıkça sormaktır', 'Her keşif bir soruyla başlar.'],
  ['tahmin etmek', 'bildiklerimize dayanarak öngörmektir', 'Tahmin, deneyden önce yapılır.'],
  ['deney yapmak', 'tahmini sınamak için denemektir', 'Deneyde koşullar değiştirilerek sonuç izlenir.'],
  ['ölçmek', 'bir büyüklüğü araçla belirlemektir', 'Cetvel, terazi ve termometre ölçüm aracıdır.'],
  ['kaydetmek', 'gözlem ve ölçümleri yazmaktır', 'Not almadan sonuçlar unutulur.'],
  ['karşılaştırmak', 'benzerlik ve farkları bulmaktır', 'İki örneği yan yana koyarız.'],
  ['sonuç çıkarmak', 'verilere bakarak karar vermektir', 'Sonuç, elde edilen verilere dayanır.']
];
const F3_ARAC = [
  ['cetvel', 'uzunluk ölçer', 'Santimetre ve milimetre bölmeleri vardır.'],
  ['terazi', 'kütle ölçer', 'İki kefesi dengeye gelince kütle eşittir.'],
  ['termometre', 'sıcaklık ölçer', 'Derece (°C) ile gösterilir.'],
  ['büyüteç', 'küçük şeyleri büyük gösterir', 'Yaprağın damarlarını görmemizi sağlar.'],
  ['mikroskop', 'çok küçük varlıkları gösterir', 'Gözle görülmeyeni görünür kılar.'],
  ['kronometre', 'süre ölçer', 'Saniye ve dakika tutar.'],
  ['dereceli silindir', 'sıvı hacmini ölçer', 'Mililitre bölmeleri vardır.'],
  ['pusula', 'yön gösterir', 'İbresi hep kuzeyi gösterir.']
];
const F3_TOPRAK = [
  ['killi toprak', 'suyu geç geçirir', 'Taneleri çok küçüktür, elde yoğrulur.'],
  ['kumlu toprak', 'suyu çabuk geçirir', 'Taneleri iridir, elde dağılır.'],
  ['humuslu toprak', 'bitki besleyicisi bakımından zengindir', 'Çürümüş bitki ve yaprak içerir.'],
  ['kireçli toprak', 'açık renklidir', 'Suyu orta hızda geçirir.'],
  ['taşlı toprak', 'içinde çok taş bulunur', 'Tarıma pek elverişli değildir.'],
  ['erozyon', 'toprağın su ve rüzgârla taşınmasıdır', 'Ağaçlandırma erozyonu önler.'],
  ['gübre', 'toprağı besler', 'Doğal ve yapay gübre vardır.'],
  ['sulama', 'bitkiye su vermektir', 'Damlama sulama su tasarrufu sağlar.']
];
const F3_TARIM = [
  ['tohum', 'bitkinin başlangıcıdır', 'Uygun toprak ve suyla çimlenir.'],
  ['çimlenme', 'tohumun filiz vermesidir', 'Su, hava ve uygun sıcaklık gerekir.'],
  ['fide', 'genç bitkidir', 'Toprağa dikilerek büyütülür.'],
  ['büyüme', 'bitkinin gelişmesidir', 'Işık, su ve besin gerektirir.'],
  ['çiçeklenme', 'bitkinin çiçek açmasıdır', 'Tozlaşma bu dönemde olur.'],
  ['meyve verme', 'bitkinin ürün vermesidir', 'Tohumlar meyvenin içinde taşınır.'],
  ['hasat', 'ürünün toplanmasıdır', 'Zamanında yapılmazsa ürün bozulur.'],
  ['saklama', 'ürünün korunmasıdır', 'Serin ve kuru yerde daha uzun dayanır.']
];
const F3_YASAM = [
  ['orman', 'ağaçlarla kaplı yaşam alanıdır', 'Geyik, sincap ve kuşlar burada yaşar.'],
  ['göl', 'tatlı su yaşam alanıdır', 'Balık, kurbağa ve ördekler yaşar.'],
  ['deniz', 'tuzlu su yaşam alanıdır', 'Balık, yunus ve yengeçler yaşar.'],
  ['çöl', 'sıcak ve kurak yaşam alanıdır', 'Deve, akrep ve kaktüs bulunur.'],
  ['kutup', 'çok soğuk yaşam alanıdır', 'Kutup ayısı ve fok yaşar.'],
  ['çayır', 'otlarla kaplı yaşam alanıdır', 'Kelebek, arı ve koyunlar bulunur.'],
  ['dağ', 'yüksek ve serin yaşam alanıdır', 'Dağ keçisi ve kartal yaşar.'],
  ['mağara', 'karanlık yaşam alanıdır', 'Yarasalar burada barınır.']
];
soruDogruYanlis('f3Dy8', 'F.3.1.1', 'Bilimsel keşif, toprak, tarım ve yaşam alanları',
  ['Bilimsel çalışma gözlemle başlar.', 'Terazi kütle ölçer.', 'Büyüteç küçük şeyleri büyük gösterir.',
   'Humuslu toprak bitki için besleyicidir.', 'Tohumun çimlenmesi için su gerekir.',
   'Erozyon toprağın taşınmasıdır.', 'Kutup ayısı kutuplarda yaşar.', 'Yarasalar mağarada barınır.'],
  [['Tahmin, deneyden sonra yapılır.', 'Tahmin deneyden önce yapılır; deney tahmini sınar.'],
   ['Cetvel sıcaklık ölçer.', 'Cetvel uzunluk ölçer; sıcaklığı termometre ölçer.'],
   ['Kumlu toprak suyu hiç geçirmez.', 'Kumlu toprak suyu çabuk geçirir; killi toprak geç geçirir.'],
   ['Tohum ışıksız ve susuz da büyür.', 'Bitkinin büyümesi için su, hava ve ışık gerekir.'],
   ['Deve kutuplarda yaşar.', 'Deve çölde yaşar; kutuplarda kutup ayısı ve fok yaşar.']]);
turEkle('f3Bilim', 'F.3.1.1', function (r) {
  const x = r.pick(F3_BILIM), y = tekilAl(r.shuffle(F3_BILIM.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Bilimsel çalışmada hangisi "' + x[1] + '"?', gk: 'f3bl|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f3Arac', 'F.3.1.2', function (r) {
  const x = r.pick(F3_ARAC), ters = r() < 0.5, diger = F3_ARAC.filter(function (a) { return a[0] !== x[0]; });
  if (ters) {
    const y = tekilAl(r.shuffle(diger).map(function (a) { return a[0]; }), 3), s = secenekKur(r, x[0], y);
    return { q: 'Hangi araç ' + x[1] + '?', gk: 'f3ar|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
  }
  const y2 = tekilAl(r.shuffle(diger).map(function (a) { return a[1]; }), 3), s2 = secenekKur(r, x[1], y2);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ne işe yarar?', gk: 'f3ar2|' + x[0], opts: s2.opts, ans: s2.ans, why: x[2] };
});
turEkle('f3Toprak', 'F.3.7.1', function (r) {
  const x = r.pick(F3_TOPRAK), y = tekilAl(r.shuffle(F3_TOPRAK.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 'f3tp|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f3Tarim', 'F.3.7.2', function (r) {
  const x = r.pick(F3_TARIM), y = tekilAl(r.shuffle(F3_TARIM.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 'f3tr|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f3Yasam', 'F.3.8.1', function (r) {
  const x = r.pick(F3_YASAM), ters = r() < 0.5, diger = F3_YASAM.filter(function (a) { return a[0] !== x[0]; });
  if (ters) {
    const y = tekilAl(r.shuffle(diger).map(function (a) { return a[0]; }), 3), s = secenekKur(r, x[0], y);
    return { q: 'Hangi yaşam alanı ' + x[1] + '?', gk: 'f3ys|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
  }
  const y2 = tekilAl(r.shuffle(diger).map(function (a) { return a[2]; }), 3), s2 = secenekKur(r, x[2], y2);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' için hangisi doğrudur?', gk: 'f3ys2|' + x[0], opts: s2.opts, ans: s2.ans, why: x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1) + '.' };
});
konu({ id: 'f3-8-1', sinif: 3, ders: 'fen', birim: 7, ad: 'Bilim insanı gibi düşünelim', cikti: 'F.3.1.1',
  bolumler: ['Bilimsel çalışma', 'Gözlem ve tahmin', 'Deney ve sonuç'],
  turler: ['f3Bilim', 'f3Dy8'], bolumTur: [['f3Bilim'], ['f3Bilim'], ['f3Bilim', 'f3Dy8']],
  sahneler: [
    sResim(0, 'Bilimsel çalışma', [
      ['Merhaba! Bilim insanı önce merak eder ve soru sorar.', '❓', 'Soru', 'Merak'],
      ['Sonra dikkatle gözlem yapar.', '🔎', 'Gözlem', 'Dikkat'],
      ['Bildiklerine dayanarak tahminde bulunur.', '💭', 'Tahmin', 'Öngörü'],
      ['Tahminini deneyle sınar ve sonucu kaydeder.', '🧪', 'Deney', 'Kayıt']
    ], ['Bilimsel çalışma soru, gözlem, tahmin, deney ve sonuç basamaklarından oluşur.', 'Bilimsel çalışma']),
    sSira(1, 'Gözlem ve tahmin', [
      ['Gözlem duyularımızla yapılır.', '1️⃣', 'Gözlem', 'Duyular'],
      ['Gördüklerimizi not alırız.', '2️⃣', 'Kayıt', 'Not'],
      ['Benzerlik ve farkları karşılaştırırız.', '3️⃣', 'Karşılaştırma', 'Benzerlik'],
      ['Ne olacağını tahmin ederiz.', '4️⃣', 'Tahmin', 'Öngörü']
    ], ['Gözlem ve karşılaştırma, doğru tahmin yapmamızı sağlar.', 'Gözlem ve tahmin']),
    sIki(2, 'Bilimsel mi?', 'Bilimsel davranış', 'Bilimsel değil', [
      ['Davranışları ayıralım.', null, null, 'Bilimsel / değil'],
      ['Ölçümleri not almak.', 0, 'Kayıt'],
      ['Sonucu olduğundan farklı yazmak.', 1, 'Yanlış kayıt'],
      ['Deneyi birkaç kez tekrarlamak.', 0, 'Tekrar'],
      ['Tek bir denemeyle kesin karar vermek.', 1, 'Tek deneme'],
      ['Verilere bakarak sonuç çıkarmak.', 0, 'Veri'],
      ['Arkadaşının söylediğine sorgusuz inanmak.', 1, 'Sorgulamamak']
    ], ['Bilimsel çalışma dürüst kayıt, tekrar ve veriye dayalı sonuç ister.', 'Deney ve sonuç'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['not almak', 'sonuçları saklar'], ['deneyi tekrarlamak', 'güvenilirliği artırır'], ['ölçüm yapmak', 'kesin bilgi verir'], ['gözlem yapmak', 'veriyi toplar'], ['soru sormak', 'araştırmayı başlatır']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      r.shuffle([['sonucu değiştirmek', 'dürüst değildir'], ['tahminle yetinmek', 'kanıt sağlamaz'], ['ölçmeden karar vermek', 'yanıltır'], ['tek denemeye güvenmek', 'yeterli değildir'], ['kaydı atlamak', 'bilgiyi kaybettirir']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Davranışları ayır.', gruplar: ['Bilimsel', 'Bilimsel değil'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Bilimsel', 'Bilimsel değil'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Bilimsel', 'Bilimsel değil'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
konu({ id: 'f3-8-2', sinif: 3, ders: 'fen', birim: 7, ad: 'Ölçme araçlarını tanıyalım', cikti: 'F.3.1.2',
  bolumler: ['Ölçme araçları', 'Neyi neyle ölçeriz', 'Ölçerken dikkat'],
  turler: ['f3Arac', 'f3Dy8'], bolumTur: [['f3Arac'], ['f3Arac'], ['f3Arac', 'f3Dy8']],
  sahneler: [
    sResim(0, 'Ölçme araçları', [
      ['Cetvel uzunluk ölçer.', '📏', 'Cetvel', 'Uzunluk'],
      ['Terazi kütle ölçer.', '⚖️', 'Terazi', 'Kütle'],
      ['Termometre sıcaklık ölçer.', '🌡️', 'Termometre', 'Sıcaklık'],
      ['Kronometre süre ölçer.', '⏱️', 'Kronometre', 'Süre']
    ], ['Her büyüklük kendi aracıyla ölçülür.', 'Ölçme araçları']),
    sKart(1, 'Neyi neyle ölçeriz', [
      ['Kalemin boyu', 'Cetvelle santimetre olarak ölçülür.'],
      ['Elmanın kütlesi', 'Teraziyle gram olarak ölçülür.'],
      ['Odanın sıcaklığı', 'Termometreyle derece olarak ölçülür.'],
      ['Sudaki miktar', 'Dereceli silindirle mililitre olarak ölçülür.']
    ], ['Ölçüm sonucu hem sayı hem birim içerir.', 'Neyi neyle ölçeriz']),
    sIki(2, 'Doğru mu ölçüyoruz?', 'Doğru', 'Yanlış', [
      ['Ölçüm davranışlarını ayıralım.', null, null, 'Doğru / yanlış'],
      ['Cetveli sıfır çizgisinden başlatmak.', 0, 'Sıfır çizgisi'],
      ['Teraziyi eğik zemine koymak.', 1, 'Eğik zemin'],
      ['Termometreyi bekletip öyle okumak.', 0, 'Beklemek'],
      ['Cetveli ortadan başlatmak.', 1, 'Ortadan'],
      ['Ölçümü iki kez yapmak.', 0, 'Tekrar'],
      ['Birimi yazmadan sadece sayı yazmak.', 1, 'Birimsiz']
    ], ['Doğru ölçüm, doğru araç ve dikkatli okuma ister.', 'Ölçerken dikkat'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(F3_ARAC).slice(0, 5);
    return [{ yonerge: 'Aracı görevi ile eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
konu({ id: 'f3-8-3', sinif: 3, ders: 'fen', birim: 7, ad: 'Toprağı tanıyalım', cikti: 'F.3.7.1',
  bolumler: ['Toprak çeşitleri', 'Toprak ve su', 'Toprağı koruma'],
  turler: ['f3Toprak', 'f3Dy8'], bolumTur: [['f3Toprak'], ['f3Toprak'], ['f3Toprak', 'f3Dy8']],
  sahneler: [
    sResim(0, 'Toprak çeşitleri', [
      ['Killi toprağın taneleri çok küçüktür, suyu geç geçirir.', '🧱', 'Killi', 'Geç geçirir'],
      ['Kumlu toprağın taneleri iridir, suyu çabuk geçirir.', '🏖️', 'Kumlu', 'Çabuk geçirir'],
      ['Humuslu toprak çürümüş bitki içerir, besleyicidir.', '🌱', 'Humuslu', 'Besleyici'],
      ['Kireçli toprak açık renklidir.', '⚪', 'Kireçli', 'Açık renk']
    ], ['Toprak çeşitleri tane büyüklüğü ve içeriğiyle ayrılır.', 'Toprak çeşitleri']),
    sSira(1, 'Toprak ve su', [
      ['Üç bardağa killi, kumlu ve humuslu toprak koyarız.', '1️⃣', 'Hazırlık', 'Üç toprak'],
      ['Her birine aynı miktarda su dökeriz.', '2️⃣', 'Aynı su', 'Eşit koşul'],
      ['Suyun ne kadar hızlı süzüldüğünü izleriz.', '3️⃣', 'Gözlem', 'Süzülme'],
      ['Sonucu kaydeder, karşılaştırırız.', '4️⃣', 'Kayıt', 'Karşılaştırma']
    ], ['Kumlu toprak suyu en hızlı, killi toprak en yavaş geçirir.', 'Toprak ve su']),
    sIki(2, 'Toprağı korur mu?', 'Korur', 'Zarar verir', [
      ['Davranışları ayıralım.', null, null, 'Koruma / zarar'],
      ['Ağaç dikmek.', 0, 'Ağaçlandırma'],
      ['Ormanı yakmak.', 1, 'Yangın'],
      ['Teraslama yapmak.', 0, 'Teraslama'],
      ['Toprağa çöp dökmek.', 1, 'Çöp'],
      ['Doğal gübre kullanmak.', 0, 'Doğal gübre'],
      ['Eğimli araziyi çıplak bırakmak.', 1, 'Çıplak arazi']
    ], ['Bitki örtüsü toprağı erozyondan korur.', 'Toprağı koruma'])
  ],
  dene: DeneSecim(function (r) {
    const l = r.shuffle(F3_TOPRAK).slice(0, 4);
    return l.map(function (x) {
      return { yonerge: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' için hangisi doğrudur?', secenekler: r.shuffle([x[1], 'hiç su tutmaz', 'bitki yetişmesini engeller']), dogru: x[1], neden: x[2] };
    });
  })
});
konu({ id: 'f3-8-4', sinif: 3, ders: 'fen', birim: 7, ad: 'Tohumdan sofraya', cikti: 'F.3.7.2',
  bolumler: ['Tohumdan bitkiye', 'Tarımda işler', 'Topraktan sofraya'],
  turler: ['f3Tarim', 'f3Dy8'], bolumTur: [['f3Tarim'], ['f3Tarim'], ['f3Tarim', 'f3Dy8']],
  sahneler: [
    sSira(0, 'Tohumdan bitkiye', [
      ['Tohum toprağa ekilir.', '🌰', 'Ekim', 'Tohum'],
      ['Su, hava ve sıcaklıkla çimlenir.', '🌱', 'Çimlenme', 'Filiz'],
      ['Işık ve besinle büyür.', '🌿', 'Büyüme', 'Gelişme'],
      ['Çiçek açar ve meyve verir.', '🍅', 'Meyve', 'Ürün']
    ], ['Bitki; ekim, çimlenme, büyüme ve meyve verme aşamalarından geçer.', 'Tohumdan bitkiye']),
    sKart(1, 'Tarımda işler', [
      ['Toprağı hazırlamak', 'Sürülür, taşları ayıklanır.'],
      ['Ekim yapmak', 'Tohum uygun derinliğe ekilir.'],
      ['Sulamak', 'Damlama sulama suyu boşa harcamaz.'],
      ['Hasat etmek', 'Ürün zamanında toplanır.']
    ], ['Tarım; hazırlık, ekim, bakım ve hasat ister.', 'Tarımda işler']),
    sIki(2, 'Hangi sırada?', 'Önce', 'Sonra', [
      ['İşleri sıraya koyalım.', null, null, 'Önce / sonra'],
      ['Tohumu ekmek.', 0, 'Ekim'],
      ['Ürünü toplamak.', 1, 'Hasat'],
      ['Toprağı sürmek.', 0, 'Sürme'],
      ['Ürünü pazara götürmek.', 1, 'Pazar'],
      ['Fideyi sulamak.', 0, 'Sulama'],
      ['Ürünü depolamak.', 1, 'Depolama']
    ], ['Tarımda her işin kendi zamanı vardır.', 'Topraktan sofraya'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(F3_TARIM).slice(0, 5);
    return [{ yonerge: 'Aşamayı anlamıyla eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
konu({ id: 'f3-8-5', sinif: 3, ders: 'fen', birim: 5, ad: 'Canlıların yaşam alanları', cikti: 'F.3.8.1',
  bolumler: ['Yaşam alanları', 'Kim nerede yaşar', 'Yaşam alanlarını koruma'],
  turler: ['f3Yasam', 'f3Dy8'], bolumTur: [['f3Yasam'], ['f3Yasam'], ['f3Yasam', 'f3Dy8']],
  sahneler: [
    sResim(0, 'Yaşam alanları', [
      ['Orman ağaçlarla kaplıdır; birçok canlıya ev olur.', '🌳', 'Orman', 'Ağaçlar'],
      ['Göl ve denizler su canlılarının yuvasıdır.', '🌊', 'Su', 'Balıklar'],
      ['Çöl sıcak ve kuraktır.', '🏜️', 'Çöl', 'Kurak'],
      ['Kutuplar çok soğuktur.', '🧊', 'Kutup', 'Buz']
    ], ['Her canlı kendine uygun yaşam alanında yaşar.', 'Yaşam alanları']),
    sKart(1, 'Kim nerede yaşar', [
      ['Ormanda', 'Geyik, sincap, tilki ve baykuş yaşar.'],
      ['Denizde', 'Balık, yunus, yengeç ve ahtapot yaşar.'],
      ['Çölde', 'Deve, akrep, kertenkele ve kaktüs bulunur.'],
      ['Kutupta', 'Kutup ayısı, fok ve penguen yaşar.']
    ], ['Canlının vücut yapısı yaşadığı ortama uyumludur.', 'Kim nerede yaşar']),
    sIki(2, 'Korur mu, bozar mı?', 'Korur', 'Bozar', [
      ['Davranışları ayıralım.', null, null, 'Koruma / bozma'],
      ['Ağaç dikmek.', 0, 'Ağaç'],
      ['Denize çöp atmak.', 1, 'Deniz kirliliği'],
      ['Yuvaları rahatsız etmemek.', 0, 'Yuva'],
      ['Ormanda ateş yakmak.', 1, 'Yangın'],
      ['Geri dönüşüm yapmak.', 0, 'Geri dönüşüm'],
      ['Yaban hayvanını evde beslemek.', 1, 'Yaban hayvanı']
    ], ['Yaşam alanlarını korumak canlıları korumaktır.', 'Yaşam alanlarını koruma'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['geyik', 'ormanda yaşar'], ['sincap', 'ormanda yaşar'], ['baykuş', 'ormanda yaşar'], ['tilki', 'ormanda yaşar'], ['ayı', 'ormanda yaşar']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      r.shuffle([['yunus', 'denizde yaşar'], ['yengeç', 'denizde yaşar'], ['ahtapot', 'denizde yaşar'], ['köpek balığı', 'denizde yaşar'], ['denizyıldızı', 'denizde yaşar']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Canlıları yaşam alanına göre ayır.', gruplar: ['Orman', 'Deniz'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Orman', 'Deniz'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Orman', 'Deniz'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
