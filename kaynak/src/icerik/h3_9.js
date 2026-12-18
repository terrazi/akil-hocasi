/* ===== 3. sınıf Hayat Bilgisi · Bilim, Teknoloji ve Sanat ===== */

const H3_TEKNO = [
  ['buzdolabı', 'yiyecekleri soğuk tutar', 'Besinler daha uzun süre bozulmadan kalır.'],
  ['çamaşır makinesi', 'giysileri yıkar', 'Ev işlerini kolaylaştırır.'],
  ['telefon', 'uzaktaki kişiyle konuşmayı sağlar', 'Sesimizi uzağa ulaştırır.'],
  ['bilgisayar', 'bilgi işler ve saklar', 'Yazı yazar, hesap yapar, araştırma yaparız.'],
  ['televizyon', 'ses ve görüntü yayınlar', 'Haber ve programları izleriz.'],
  ['saat', 'zamanı gösterir', 'Günümüzü planlamamıza yardım eder.'],
  ['ampul', 'elektrikle ışık verir', 'Karanlıkta görmemizi sağlar.'],
  ['asansör', 'katlar arasında taşır', 'Yüksek binalarda işimizi kolaylaştırır.']
];
const H3_BULUS = [
  ['tekerlek', 'taşımayı kolaylaştırdı', 'Arabalar ve arabalı taşıtlar tekerlek sayesinde çalışır.'],
  ['yazı', 'bilgiyi sakladı', 'Düşünceler kuşaktan kuşağa aktarıldı.'],
  ['matbaa', 'kitapları çoğalttı', 'Bilgi daha çok insana ulaştı.'],
  ['ampul', 'geceyi aydınlattı', 'Gece de çalışmak ve okumak kolaylaştı.'],
  ['telefon', 'uzağı yakın etti', 'Sesimiz kilometrelerce öteye gitti.'],
  ['uçak', 'uzak yerleri yakınlaştırdı', 'Yolculuk süresi çok kısaldı.'],
  ['aşı', 'hastalıkları önledi', 'Birçok hastalıktan korunduk.'],
  ['internet', 'bilgiyi anında ulaştırdı', 'Dünyanın her yerine bağlanabiliriz.']
];
const H3_SANAT = [
  ['resim', 'boya ve çizgiyle anlatır', 'Ressamlar duygularını renkle anlatır.'],
  ['müzik', 'seslerle anlatır', 'Besteciler nota ile eser yazar.'],
  ['tiyatro', 'sahnede canlandırır', 'Oyuncular rol yapar.'],
  ['dans', 'bedenle anlatır', 'Halk oyunlarımız bir dans çeşididir.'],
  ['heykel', 'biçim vererek anlatır', 'Taş, ahşap ve madenden yapılır.'],
  ['ebru', 'su üstünde desen yapar', 'Geleneksel sanatlarımızdandır.'],
  ['hat', 'güzel yazı sanatıdır', 'Harfler özenle yazılır.'],
  ['çini', 'seramik üstüne desen işler', 'İznik çinileri ünlüdür.']
];
soruDogruYanlis('h3Dy5', 'HB.3.6.3', 'Bilim, teknoloji ve sanat',
  ['Buzdolabı besinleri daha uzun süre korur.', 'Bilgisayar bilgi işler ve saklar.',
   'Tekerleğin bulunması taşımayı kolaylaştırdı.', 'Matbaa kitapların çoğalmasını sağladı.',
   'Ebru geleneksel sanatlarımızdandır.', 'Hat güzel yazı sanatıdır.',
   'Müzik seslerle anlatan bir sanattır.', 'Teknolojik araçlar işlerimizi kolaylaştırır.'],
  [['Teknolojik araçlar her zaman tek başına kullanılmalıdır.', 'Elektrikli araçları büyüklerin gözetiminde kullanırız.'],
   ['Ekran karşısında sınırsız vakit geçirmek sağlıklıdır.', 'Ekran süresi sınırlı olmalı; oyun ve hareket de gerekir.'],
   ['Heykel yalnızca kâğıttan yapılır.', 'Heykel taş, ahşap ve madenden de yapılır.'],
   ['İnternette her bilgi doğrudur.', 'İnternetteki bilginin doğruluğu güvenilir kaynaktan araştırılmalıdır.'],
   ['Buluşlar hayatımızı değiştirmez.', 'Buluşlar günlük hayatımızı büyük ölçüde değiştirir.']]);
turEkle('h3Tekno', 'HB.3.6.2', function (r) {
  const x = r.pick(H3_TEKNO), ters = r() < 0.5, diger = H3_TEKNO.filter(function (a) { return a[0] !== x[0]; });
  if (ters) {
    const y = tekilAl(r.shuffle(diger).map(function (a) { return a[0]; }), 3), s = secenekKur(r, x[0], y);
    return { q: 'Hangi araç ' + x[1] + '?', gk: 'h3tk|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
  }
  const y2 = tekilAl(r.shuffle(diger).map(function (a) { return a[1]; }), 3), s2 = secenekKur(r, x[1], y2);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ne işe yarar?', gk: 'h3tk2|' + x[0], opts: s2.opts, ans: s2.ans, why: x[2] };
});
turEkle('h3Bulus', 'HB.3.6.3', function (r) {
  const x = r.pick(H3_BULUS), y = tekilAl(r.shuffle(H3_BULUS.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi buluş ' + x[1] + '?', gk: 'h3bu|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('h3Sanat', 'HB.3.6.4', function (r) {
  const x = r.pick(H3_SANAT), y = tekilAl(r.shuffle(H3_SANAT.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi sanat dalı ' + x[1] + '?', gk: 'h3sn|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
konu({ id: 'h3-7-1', sinif: 3, ders: 'hay', birim: 6, ad: 'Teknolojik araçlar hayatımızda', cikti: 'HB.3.6.2',
  bolumler: ['Araçlar ve işleri', 'Güvenli kullanım', 'Ölçülü kullanım'],
  turler: ['h3Tekno', 'h3Dy5'], bolumTur: [['h3Tekno'], ['h3Tekno'], ['h3Tekno', 'h3Dy5']],
  sahneler: [
    sResim(0, 'Araçlar ve işleri', [
      ['Merhaba! Buzdolabı besinleri soğuk tutar.', '🧊', 'Buzdolabı', 'Soğutma'],
      ['Çamaşır makinesi giysileri yıkar.', '🧺', 'Çamaşır makinesi', 'Yıkama'],
      ['Bilgisayar bilgi işler ve saklar.', '💻', 'Bilgisayar', 'Bilgi'],
      ['Telefon uzaktakiyle konuşmayı sağlar.', '📞', 'Telefon', 'İletişim']
    ], ['Teknolojik araçlar günlük işlerimizi kolaylaştırır.', 'Araçlar ve işleri']),
    sSira(1, 'Güvenli kullanım', [
      ['Elektrikli araçları büyüklerle kullanırız.', '1️⃣', 'Gözetim', 'Büyükler'],
      ['Islak elle fişe dokunmayız.', '2️⃣', 'Islak el', 'Tehlike'],
      ['Kullanım kılavuzunu okuruz.', '3️⃣', 'Kılavuz', 'Talimat'],
      ['İşimiz bitince kapatırız.', '4️⃣', 'Kapatma', 'Tasarruf']
    ], ['Güvenli kullanım hem bizi hem aracı korur.', 'Güvenli kullanım']),
    sIki(2, 'Doğru mu?', 'Doğru kullanım', 'Yanlış kullanım', [
      ['Davranışları ayıralım.', null, null, 'Doğru / yanlış'],
      ['Ekran süresini sınırlamak.', 0, 'Ekran süresi'],
      ['Gece geç saate kadar tablet kullanmak.', 1, 'Geç saat'],
      ['Cihazı kullandıktan sonra kapatmak.', 0, 'Kapatma'],
      ['Prize ıslak elle dokunmak.', 1, 'Islak el'],
      ['İnternette güvenilir kaynağa bakmak.', 0, 'Güvenilir kaynak'],
      ['Tanımadığı kişiyle bilgi paylaşmak.', 1, 'Bilgi paylaşımı']
    ], ['Teknolojiyi ölçülü ve güvenli kullanmalıyız.', 'Ölçülü kullanım'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(H3_TEKNO).slice(0, 5);
    return [{ yonerge: 'Aracı işiyle eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
konu({ id: 'h3-7-2', sinif: 3, ders: 'hay', birim: 6, ad: 'Buluşlar hayatımızı değiştirdi', cikti: 'HB.3.6.3',
  bolumler: ['Önemli buluşlar', 'Önce ve sonra', 'Merak eden bulur'],
  turler: ['h3Bulus', 'h3Dy5'], bolumTur: [['h3Bulus'], ['h3Bulus'], ['h3Bulus', 'h3Dy5']],
  sahneler: [
    sResim(0, 'Önemli buluşlar', [
      ['Tekerlek taşımayı kolaylaştırdı.', '🛞', 'Tekerlek', 'Taşıma'],
      ['Yazı bilgiyi sakladı.', '✍️', 'Yazı', 'Kayıt'],
      ['Matbaa kitapları çoğalttı.', '📚', 'Matbaa', 'Çoğaltma'],
      ['Ampul geceyi aydınlattı.', '💡', 'Ampul', 'Işık']
    ], ['Buluşlar insan hayatını kolaylaştırır ve değiştirir.', 'Önemli buluşlar']),
    sIki(1, 'Önce mi, sonra mı?', 'Buluştan önce', 'Buluştan sonra', [
      ['Durumları ayıralım.', null, null, 'Önce / sonra'],
      ['Yükler sırtta taşınırdı.', 0, 'Tekerlekten önce'],
      ['Arabalarla yük taşınır.', 1, 'Tekerlekten sonra'],
      ['Kitaplar elle çoğaltılırdı.', 0, 'Matbaadan önce'],
      ['Kitaplar hızla basılır.', 1, 'Matbaadan sonra'],
      ['Geceleri mum yakılırdı.', 0, 'Ampulden önce'],
      ['Odalar elektrikle aydınlanır.', 1, 'Ampulden sonra']
    ], ['Her buluş günlük hayatı değiştirmiştir.', 'Önce ve sonra']),
    sKart(2, 'Merak eden bulur', [
      ['Merak', 'Bilim insanları önce merak eder.'],
      ['Araştırma', 'Sorularının cevabını araştırır.'],
      ['Deneme', 'Defalarca dener, yanılır ve tekrar dener.'],
      ['Paylaşma', 'Bulduklarını herkesle paylaşır.']
    ], ['Buluşlar merak, araştırma ve çok sayıda denemenin sonucudur.', 'Merak eden bulur'])
  ],
  dene: DeneSecim(function (r) {
    const l = r.shuffle(H3_BULUS).slice(0, 4);
    return l.map(function (x) {
      return { yonerge: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ne sağladı?', secenekler: r.shuffle([x[1], 'hayatı zorlaştırdı', 'hiçbir şey değiştirmedi']), dogru: x[1], neden: x[2] };
    });
  })
});
konu({ id: 'h3-7-3', sinif: 3, ders: 'hay', birim: 6, ad: 'Sanat ve geleneksel sanatlarımız', cikti: 'HB.3.6.4',
  bolumler: ['Sanat dalları', 'Geleneksel sanatlarımız', 'Ben de yapabilirim'],
  turler: ['h3Sanat', 'h3Dy5'], bolumTur: [['h3Sanat'], ['h3Sanat'], ['h3Sanat', 'h3Dy5']],
  sahneler: [
    sResim(0, 'Sanat dalları', [
      ['Resim boya ve çizgiyle anlatır.', '🎨', 'Resim', 'Renk'],
      ['Müzik seslerle anlatır.', '🎵', 'Müzik', 'Ses'],
      ['Tiyatro sahnede canlandırır.', '🎭', 'Tiyatro', 'Oyun'],
      ['Dans bedenle anlatır.', '💃', 'Dans', 'Hareket']
    ], ['Sanat, duygu ve düşünceleri farklı yollarla anlatmaktır.', 'Sanat dalları']),
    sKart(1, 'Geleneksel sanatlarımız', [
      ['Ebru', 'Su üstüne boya ile desen yapılır.'],
      ['Hat', 'Harfler güzel yazı sanatıyla yazılır.'],
      ['Çini', 'Seramik üstüne desen işlenir.'],
      ['Halı dokuma', 'İpler düğümlenerek desen oluşturulur.']
    ], ['Geleneksel sanatlarımız kültürümüzün önemli parçasıdır.', 'Geleneksel sanatlarımız']),
    sIki(2, 'Hangi sanat?', 'Sesle', 'Görüntüyle', [
      ['Sanatları ayıralım.', null, null, 'Ses / görüntü'],
      ['Şarkı söylemek.', 0, 'Şarkı'],
      ['Resim yapmak.', 1, 'Resim'],
      ['Keman çalmak.', 0, 'Keman'],
      ['Heykel yontmak.', 1, 'Heykel'],
      ['Türkü söylemek.', 0, 'Türkü'],
      ['Ebru yapmak.', 1, 'Ebru']
    ], ['Sanat; ses, görüntü ve hareketle anlatır.', 'Ben de yapabilirim'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(H3_SANAT).slice(0, 5);
    return [{ yonerge: 'Sanat dalını anlatımıyla eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
