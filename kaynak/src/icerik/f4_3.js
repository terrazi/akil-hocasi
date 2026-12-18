/* ===== 4. sınıf Fen Bilimleri · ek veri ve soru türleri ===== */
[['andezit', 'orta sertlikte, yanardağ kökenli kayaçtır', 'Kaplama taşı olarak kullanılır.'],
 ['pomza (sünger taşı)', 'gözenekli ve hafif bir kayaçtır', 'Yapı malzemesi ve temizlikte kullanılır.'],
 ['linyit', 'yakıt olarak kullanılan kayaçtır', 'Isınmada ve enerji üretiminde kullanılır.'],
 ['traverten', 'suların bıraktığı kireçle oluşur', 'Pamukkale travertenleri ünlüdür.'],
 ['alçı taşı', 'kolay toz hâline gelen kayaçtır', 'Alçı yapımında kullanılır.'],
 ['serpantin', 'yeşilimsi, damarlı bir kayaçtır', 'Süs eşyası yapımında kullanılır.'],
 ['konglomera', 'çakılların birleşmesiyle oluşur', 'Yapı taşı olarak kullanılır.'],
 ['şist', 'ince tabakalar hâlinde ayrılan kayaçtır', 'Yapı kaplamasında kullanılır.']].forEach(function (x) { KAYAC.push(x); });

[['altın', 'katı', 'yumuşak metal', 'batar'], ['kurşun', 'katı', 'ağır', 'batar'], ['mantar tapa', 'katı', 'hafif', 'yüzer'],
 ['köpük', 'katı', 'çok hafif', 'yüzer'], ['kiremit', 'katı', 'gözenekli', 'batar'], ['porselen', 'katı', 'kırılgan', 'batar'],
 ['balmumu', 'katı', 'yumuşak', 'yüzer'], ['kâğıt', 'katı', 'hafif', 'yüzer'],
 ['sirke', 'sıvı', 'akışkan', '-'], ['bal', 'sıvı', 'yoğun akışkan', '-'], ['kolonya', 'sıvı', 'uçucu', '-'],
 ['şampuan', 'sıvı', 'akışkan', '-'], ['oksijen', 'gaz', 'yayılır', '-'], ['karbondioksit', 'gaz', 'yayılır', '-'],
 ['helyum', 'gaz', 'çok hafif', '-'], ['su buharı (buğu)', 'gaz', 'yayılır', '-']].forEach(function (x) { MADDE4.push(x); });

[['gümüş kaşık', 'iletken'], ['altın yüzük', 'iletken'], ['pirinç anahtar', 'iletken'], ['kurşun kalem ucu', 'iletken'],
 ['tuzlu su', 'iletken'], ['nikel para', 'iletken'],
 ['seramik tabak', 'yalıtkan'], ['kauçuk top', 'yalıtkan'], ['yün atkı', 'yalıtkan'], ['karton kutu', 'yalıtkan'],
 ['saf su', 'yalıtkan'], ['köpük bardak', 'yalıtkan']].forEach(function (x) { ILETKEN.push(x); });

[['küresel ısınma', 'Fosil yakıtların aşırı kullanımı', 'Yenilenebilir enerji kullanmak'],
 ['su kaynaklarının azalması', 'Suyun bilinçsiz kullanımı', 'Tasarruflu su kullanmak'],
 ['çölleşme', 'Ormanların yok edilmesi', 'Ağaçlandırma yapmak'],
 ['canlı türlerinin azalması', 'Doğal yaşam alanlarının yok olması', 'Millî parklar kurmak'],
 ['plastik kirliliği', 'Tek kullanımlık plastikler', 'Bez torba ve cam şişe kullanmak']].forEach(function (x) { CEVRE_SORUN.push(x); });

/* ek soru türleri */
turEkle('f4MaddeOzellik', 'FEN.4.4.1', function (r) {
  const x = r.pick(MADDE4), y = tekilAl(r.shuffle(MADDE4.filter(function (m) { return m[2] !== x[2]; })).map(function (m) { return m[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' maddesinin özelliği hangisidir?', gk: 'f4mo|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + ' hâldedir ve ' + x[2] + '.' };
});
turEkle('f4KayacCift', 'FEN.4.1.1', function (r) {
  const x = r.pick(KAYAC), y = tekilAl(r.shuffle(KAYAC.filter(function (k) { return k[0] !== x[0]; })).map(function (k) { return k[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[2] + '" Bu bilgi hangi kayaca aittir?', gk: 'f4kc|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '. ' + x[2], uzun: true };
});
turEkle('f4CevreCift', 'FEN.4.6.1', function (r) {
  const x = r.pick(CEVRE_SORUN), y = tekilAl(r.shuffle(CEVRE_SORUN.filter(function (c) { return c[1] !== x[1]; })).map(function (c) { return c[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' sorununun nedeni hangisidir?', gk: 'f4cc|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0] + ' sorununun nedeni: ' + x[1] + '. Çözümü: ' + x[2] + '.', uzun: true };
});
turEkle('f4BesinCift', 'FEN.4.2.1', function (r) {
  const x = r.pick(BESIN_ICERIK), y = tekilAl(r.shuffle(BESIN_ICERIK.filter(function (b) { return b[1] !== x[1]; })).map(function (b) { return b[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' vücudumuzda ne işe yarar?', gk: 'f4bc|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '. Kaynakları: ' + x[2] + '.' };
});
turEkle('f4DevreCift', 'FEN.4.7.1', function (r) {
  const x = r.pick(DEVRE), y = tekilAl(r.shuffle(DEVRE.filter(function (d) { return d[1] !== x[1]; })).map(function (d) { return d[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[2] + ' ' + x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' devrede ne yapar?', gk: 'f4dc|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' devrede ' + x[1] + '.' };
});
turEkle('f4HalCift', 'FEN.4.4.3', function (r) {
  const x = r.pick(HAL_DEGISIM), y = tekilAl(r.shuffle(HAL_DEGISIM.filter(function (h) { return h[2] !== x[2]; })).map(function (h) { return h[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: 'Hangisi ' + x[0] + ' olayına örnektir?', gk: 'f4hc|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[2] + ' bir ' + x[0] + ' örneğidir (' + x[1] + ').' };
});

/* yeni türleri konulara bağla */
(function () {
  const bul = function (id) { return DERSLER.filter(function (d) { return d.id === id; })[0]; };
  const ekle = function (id, l) { const k = bul(id); if (k && k.turler) l.forEach(function (t) { if (k.turler.indexOf(t) < 0) k.turler.push(t); }); };
  ekle('f4-1-1', ['f4KayacCift']);
  ekle('f4-2-1', ['f4BesinCift']);
  ekle('f4-4-1', ['f4MaddeOzellik', 'f4HalCift']);
  ekle('f4-6-1', ['f4CevreCift']);
  ekle('f4-7-1', ['f4DevreCift']);
})();

/* --- tabloları daha da genişlet (soru çeşitliliği için) --- */
[['Kapının menteşesinin gıcırdaması', 'sürtünme kuvveti', 'Yağlayınca sürtünme azalır.'],
 ['Bisiklet frenine basılması', 'sürtünme kuvveti', 'Fren balatası tekerleği yavaşlatır.'],
 ['Yağmur damlasının düşmesi', 'yer çekimi', 'Bütün cisimler yere doğru çekilir.'],
 ['Topun havada yavaşlayıp düşmesi', 'yer çekimi', 'Yer çekimi topu aşağı çeker.'],
 ['Buzda kaymak', 'sürtünme kuvveti', 'Buz çok kaygan olduğu için sürtünme azdır.'],
 ['Geminin suda yüzmesi', 'kaldırma kuvveti', 'Su, cismi yukarı doğru iter.'],
 ['Dalgıcın suda hafiflemesi', 'kaldırma kuvveti', 'Sıvılar cisimleri yukarı iter.'],
 ['Lastiğin gerilip bırakılması', 'esneklik kuvveti', 'Esnek cisim eski hâline döner.'],
 ['Yayla fırlatılan oyuncak', 'esneklik kuvveti', 'Yay enerjisini cisme aktarır.'],
 ['Uçurtmanın havada kalması', 'hava direnci', 'Hava, uçurtmayı yukarı tutar.'],
 ['Pusula iğnesinin kuzeyi göstermesi', 'mıknatıs kuvveti', 'Dünya büyük bir mıknatıs gibidir.'],
 ['Buzdolabı magnetinin kapıya yapışması', 'mıknatıs kuvveti', 'Mıknatıs demir kapıyı çeker.']].forEach(function (x) { KUVVET4.push(x); });

[['pirinç', 'çekilmez'], ['kurşun', 'çekilmez'], ['bronz', 'çekilmez'], ['seramik', 'çekilmez'],
 ['kauçuk', 'çekilmez'], ['porselen', 'çekilmez'], ['demir toz', 'çekilir'], ['çelik ataç', 'çekilir'],
 ['demir anahtar', 'çekilir'], ['çelik bıçak', 'çekilir'], ['nikel kaplama', 'çekilir'], ['kobalt parçası', 'çekilir']].forEach(function (x) { MIKNATIS.push(x); });

[['el feneri', 'günümüzde', 'Pille çalışır, taşınabilir.'],
 ['ateş', 'geçmişte', 'İnsanların ilk aydınlatma aracıdır.'],
 ['kandil', 'geçmişte', 'İçindeki yağ yakılarak kullanılırdı.'],
 ['sokak lambası', 'günümüzde', 'Geceleri yolları aydınlatır.'],
 ['projektör', 'günümüzde', 'Geniş alanları aydınlatır.'],
 ['çıra', 'geçmişte', 'Reçineli ağaç parçası yakılırdı.']].forEach(function (x) { AYDINLATMA.push(x); });

[['Gece geç saatte yüksek sesle müzik dinlemek', 'ses kirliliği', 'Komşuların uykusunu böler.'],
 ['Evin bütün lambalarını boşuna açık bırakmak', 'ışık kirliliği', 'Enerji israfı ve gökyüzü kirliliği oluşturur.'],
 ['Okul koridorunda bağırarak konuşmak', 'ses kirliliği', 'Derslerde dikkati dağıtır.'],
 ['Bahçe aydınlatmasını gökyüzüne yöneltmek', 'ışık kirliliği', 'Işık boşa gider ve kuşları şaşırtır.'],
 ['Havai fişek gösterileri', 'ses kirliliği', 'Hayvanları ürkütür, işitmeyi zorlar.'],
 ['Tabela ışıklarının gece boyu yanması', 'ışık kirliliği', 'Gereksiz enerji tüketilir.'],
 ['Motosiklet egzoz gürültüsü', 'ses kirliliği', 'Çevrede rahatsızlık yaratır.'],
 ['Stadyum projektörlerinin yanlış yönlendirilmesi', 'ışık kirliliği', 'Çevredeki evleri rahatsız eder.']].forEach(function (x) { ISIK_KIRLILIK.push(x); });

[['devre şeması', 'devreyi sembollerle gösterir', '📐'], ['ampermetre', 'akımı ölçer', '🔬'],
 ['direnç', 'akımı sınırlar', '🎛️'], ['anahtarlı duy', 'ampulü tutar ve açıp kapatır', '🔆']].forEach(function (x) { DEVRE.push(x); });

[['çiy oluşumu', 'gaz → sıvı', 'Sabah çimenlerde su damlacıklarının oluşması'],
 ['kırağı oluşumu', 'gaz → katı', 'Soğuk sabahlarda yapraklarda buz tanecikleri'],
 ['mumun erimesi', 'katı → sıvı', 'Yanan mumun akması'],
 ['dondurmanın erimesi', 'katı → sıvı', 'Sıcakta dondurmanın sulanması']].forEach(function (x) { HAL_DEGISIM.push(x); });

[['tınlı toprak', 'kum ve kilin dengeli karışımıdır', 'Tarım için uygundur.'],
 ['kireçli toprak', 'içinde bol kireç bulunur', 'Bazı bitkiler için uygundur.'],
 ['taşlı toprak', 'içinde çok taş parçası vardır', 'Tarıma elverişsizdir.'],
 ['kumlu tınlı toprak', 'suyu iyi geçirir ve havalanır', 'Sebze tarımında kullanılır.']].forEach(function (x) { TOPRAK.push(x); });
