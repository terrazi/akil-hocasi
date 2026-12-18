/* ===== 4. sınıf Sosyal Bilgiler · ek veriler ===== */
[['Hattuşa', 'Çorum', 'Hitit İmparatorluğu\u2019nun başkentidir.'],
 ['Truva Antik Kenti', 'Çanakkale', 'Truva atı efsanesiyle bilinir.'],
 ['Aspendos Tiyatrosu', 'Antalya', 'Roma döneminden kalan ünlü tiyatrodur.'],
 ['Divriği Ulu Camisi', 'Sivas', 'Taş işçiliğiyle ünlü Selçuklu eseridir.'],
 ['Safranbolu evleri', 'Karabük', 'Geleneksel Osmanlı evleriyle ünlüdür.'],
 ['Çatalhöyük', 'Konya', 'Dünyanın en eski yerleşim yerlerindendir.'],
 ['Kapadokya peri bacaları', 'Nevşehir', 'Doğal ve kültürel mirastır.'],
 ['Zeugma Mozaik Müzesi', 'Gaziantep', 'Çingene Kızı mozaiği buradadır.'],
 ['Göreme Açık Hava Müzesi', 'Nevşehir', 'Kayalara oyulmuş kiliseleriyle ünlüdür.'],
 ['Sultanahmet Camisi', 'İstanbul', 'Mavi çinileriyle bilinir.']].forEach(function (x) { KULTUR_MIRAS.push(x); });

[['1 Kasım 1928', 'Yeni Türk harfleri kabul edildi.'],
 ['5 Aralık 1934', 'Kadınlara seçme ve seçilme hakkı verildi.'],
 ['24 Temmuz 1923', 'Lozan Antlaşması imzalandı.'],
 ['13 Ekim 1923', 'Ankara başkent oldu.'],
 ['3 Mart 1924', 'Tevhid-i Tedrisat Kanunu kabul edildi.'],
 ['26 Aralık 1925', 'Yeni takvim ve saat kabul edildi.']].forEach(function (x) { MILLI_MUCADELE.push(x); });

[['İspanya', 'Madrid', 'Flamenko dansıyla tanınır.'], ['İngiltere', 'Londra', 'Big Ben saat kulesiyle bilinir.'],
 ['Rusya', 'Moskova', 'Dünyanın en geniş yüz ölçümüne sahip ülkesidir.'], ['Hindistan', 'Yeni Delhi', 'Tac Mahal buradadır.'],
 ['Brezilya', 'Brasilia', 'Amazon Ormanları bu ülkededir.'], ['Kanada', 'Ottawa', 'Akçaağaç yaprağı bayrağındadır.'],
 ['Suudi Arabistan', 'Riyad', 'Mekke ve Medine bu ülkededir.'], ['Bulgaristan', 'Sofya', 'Komşumuzdur.']].forEach(function (x) { ULKE.push(x); });

[['Katip Çelebi', 'coğrafyacı', 'Cihannüma adlı coğrafya eserini yazdı.'],
 ['Evliya Çelebi', 'gezgin', 'Seyahatname adlı ünlü gezi eserini yazdı.'],
 ['Hezarfen Ahmet Çelebi', 'mucit', 'Kanatlarla uçmayı denediği anlatılır.'],
 ['Akşemseddin', 'hekim', 'Mikropların varlığından söz etmiştir.'],
 ['Harezmi', 'matematikçi', 'Cebirin kurucusu sayılır.'],
 ['Oktay Sinanoğlu', 'kimyager', 'Genç yaşta profesör olmuş bilim insanımızdır.']].forEach(function (x) { TURK_BILIM.push(x); });

[['saat', 'Zamanı ölçmeyi sağladı.', 'eski çağlar'], ['buzdolabı', 'Yiyecekleri uzun süre saklamayı sağladı.', '20. yüzyıl'],
 ['televizyon', 'Görüntü ve sesin uzağa iletilmesini sağladı.', '20. yüzyıl'],
 ['otomobil', 'Kara ulaşımını hızlandırdı.', '19. yüzyıl'], ['radyo', 'Sesin uzağa iletilmesini sağladı.', '20. yüzyıl'],
 ['mikroskop', 'Çok küçük canlıların görülmesini sağladı.', '17. yüzyıl']].forEach(function (x) { BULUS.push(x); });

[['fırtına', 'Şiddetli rüzgâr ve yağışla oluşur.', 'Açık alanlardan uzak durulur.'],
 ['dolu', 'Buz taneleri hâlinde yağıştır.', 'Araç ve ekinler korunur.'],
 ['hortum', 'Hızla dönen güçlü rüzgârdır.', 'Sağlam bir yapıya sığınılır.'],
 ['yıldırım', 'Buluttan yere elektrik boşalmasıdır.', 'Ağaç altında durulmaz.']].forEach(function (x) { AFET.push(x); });

[['veteriner', 'hayvanları tedavi eder', 'hizmet'], ['itfaiyeci', 'yangınları söndürür', 'hizmet'],
 ['aşçı', 'yemek hazırlar', 'üretim'], ['dokumacı', 'kumaş üretir', 'üretim'],
 ['madenci', 'yer altından maden çıkarır', 'üretim'], ['arıcı', 'bal üretir', 'üretim'],
 ['tır şoförü', 'ürünleri şehirlerarası taşır', 'dağıtım'], ['depocu', 'ürünleri saklar ve sevk eder', 'dağıtım'],
 ['hemşire', 'hastalara bakar', 'hizmet'], ['kuyumcu', 'takı yapar ve satar', 'üretim']].forEach(function (x) { MESLEK.push(x); });

[['kaymakamlık', 'ilçenin yönetim işlerini yürütür'], ['valilik', 'ilin yönetim işlerini yürütür'],
 ['muhtarlık', 'mahalle ve köy işlerini yürütür'], ['nüfus müdürlüğü', 'kimlik işlemlerini yapar'],
 ['tapu müdürlüğü', 'arazi ve ev kayıtlarını tutar'], ['AFAD', 'afetlerde arama kurtarma yapar']].forEach(function (x) { KURUM.push(x); });

/* ek soru türleri */
turEkle('s4UlkeBilgi', 'SOS.4.7.1', function (r) {
  const x = r.pick(ULKE), y = tekilAl(r.shuffle(ULKE.filter(function (u) { return u[2] !== x[2]; })).map(function (u) { return u[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: x[0] + ' hangi özelliğiyle tanınır?', gk: 's4ub|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0] + ' (başkenti ' + x[1] + '): ' + x[2], uzun: true };
});
turEkle('s4BulusDonem', 'SOS.4.4.1', function (r) {
  const x = r.pick(BULUS), y = tekilAl(r.shuffle(BULUS.filter(function (b) { return b[2] !== x[2]; })).map(function (b) { return b[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' hangi dönemde ya da kim tarafından bulunmuştur?', gk: 's4bd|' + x[0] + '|' + y[0],
    opts: s.opts, ans: s.ans, why: x[0] + ' (' + x[2] + '): ' + x[1] };
});
turEkle('s4HakCift', 'SOS.4.1.1', function (r) {
  const x = r.pick(COCUK_HAK), y = tekilAl(r.shuffle(COCUK_HAK.filter(function (h) { return h[1] !== x[1]; })).map(function (h) { return h[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" ne anlama gelir?', gk: 's4hc|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1], uzun: true };
});
turEkle('s4AfetTur', 'SOS.4.3.1', function (r) {
  const x = r.pick(AFET), y = tekilAl(r.shuffle(AFET.filter(function (a) { return a[1] !== x[1]; })).map(function (a) { return a[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' nasıl oluşur?', gk: 's4at|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ': ' + x[1] + ' Korunma: ' + x[2], uzun: true };
});
turEkle('s4KurumCift', 'SOS.4.6.2', function (r) {
  const x = r.pick(KURUM), y = tekilAl(r.shuffle(KURUM.filter(function (k) { return k[1] !== x[1]; })).map(function (k) { return k[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ne yapar?', gk: 's4kc|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' };
});
turEkle('s4MirasCift', 'SOS.4.2.3', function (r) {
  const x = r.pick(KULTUR_MIRAS), y = tekilAl(r.shuffle(KULTUR_MIRAS.filter(function (k) { return k[2] !== x[2]; })).map(function (k) { return k[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: x[0] + ' ile ilgili hangisi doğrudur?', gk: 's4mc|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ' (' + x[1] + '): ' + x[2], uzun: true };
});

(function () {
  const bul = function (id) { return DERSLER.filter(function (d) { return d.id === id; })[0]; };
  const ekle = function (id, l) { const k = bul(id); if (k && k.turler) l.forEach(function (t) { if (k.turler.indexOf(t) < 0) k.turler.push(t); }); };
  ekle('s4-1-1', ['s4HakCift']);
  ekle('s4-2-2', ['s4MirasCift']);
  ekle('s4-3-1', ['s4AfetTur']);
  ekle('s4-4-1', ['s4BulusDonem']);
  ekle('s4-6-1', ['s4KurumCift']);
  ekle('s4-7-1', ['s4UlkeBilgi']);
})();
