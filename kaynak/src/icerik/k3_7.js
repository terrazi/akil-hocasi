/* ===== 3. sınıf Kur'an-ı Kerim · tamamlayıcı konular ===== */
(function () {
  konu({ id: 'k3-14-1', sinif: 3, ders: 'kur', birim: 1, ad: 'Harflerin başta, ortada ve sonda yazılışı', cikti: 'KUR.3.2.3',
    bolumler: ['Harf şekil değiştirir', 'Bitişmeyen harfler', 'Alıştırma'],
    turler: ['k3Bitismez', 'kHarfSekil', 'k3Dy4'], bolumTur: [['k3Bitismez'], ['k3Bitismez'], ['kHarfSekil', 'k3Dy4']],
    sahneler: [
      sKart(0, 'Harf şekil değiştirir', [
        ['Arap harfleri kelimede yerine göre biraz değişir.', 'Yere göre'],
        ['Harfin başta, ortada ve sonda yazılışı farklı görünebilir.', 'Üç yazılış'],
        ['Değişen sadece şeklidir; sesi ve adı aynı kalır.', 'Ses aynı'],
        ['Bu yüzden harfi gövdesinden ve noktasından tanırız.', 'Gövde · nokta'],
        ['Alıştıkça hangi harf olduğunu hemen anlarız.', 'Alışma']
      ], ['Harfler yerine göre şekil değiştirir, sesi değişmez.', 'Şekil']),
      sArapHarf(1, 'Bitişmeyen harfler', AR_HARF.filter(function (a) { return 'اد ذ ر ز و'.indexOf(a[0]) >= 0; }).slice(0, 6).map(function (a) {
        return [a[1] + ' harfi kendinden sonraki harfe bitişmez; yanındaki harf ayrı yazılır.', a[0], a[1], a[1]];
      }), ['elif, dal, zel, ra, ze ve vav sonraki harfe bitişmez.', 'Bitişmeyenler']),
      sKart(2, 'Alıştırma', [
        ['Bir kelimede bitişmeyen harf görürsen, sonraki harf yeniden başlar.', 'Yeniden başlar'],
        ['Bitişmeyen harfler: elif, dal, zel, ra, ze, vav.', 'Altı harf'],
        ['Diğer bütün harfler iki yönden bitişebilir.', 'Diğerleri'],
        ['Kelimeyi sağdan sola doğru takip ederiz.', 'Sağdan sola'],
        ['Yazarken harf aralarını düzgün bırakırız.', 'Düzgün yazı']
      ], ['Altı harf sonraki harfe bitişmez.', 'Bitişme'])
    ]
  });

  [[0, 14, '1'], [14, 28, '2']].forEach(function (g, i) {
    const h = AR_HARF.slice(g[0], g[1]);
    konu({ id: 'k3-14-' + (i + 2), sinif: 3, ders: 'kur', birim: 0, ad: 'Elif-be tekrarı ' + g[2] + ': ' + h[0][1] + ' – ' + h[h.length - 1][1], cikti: 'KUR.3.1.1',
      bolumler: ['Sırayla sayalım', 'Seslerini hatırlayalım', 'Hızlı tanıyalım'],
      turler: ['kHarfAd', 'kHarfSira', 'kHarfSes', 'k3Dy4'],
      bolumTur: [['kHarfSira'], ['kHarfSes'], ['kHarfAd', 'k3Dy4']],
      sahneler: [
        sArapHarf(0, 'Sırayla sayalım', h.slice(0, 7).map(function (a) {
          return [a[3] + '. harf: ' + a[1] + '. Sırasını hatırlamak okumayı kolaylaştırır.', a[0], a[1], a[3] + '. ' + a[1]];
        }), [h[0][1] + ' ile başlayan harfleri sırayla gördük.', 'Sıra']),
        sKart(1, 'Seslerini hatırlayalım', h.slice(0, 5).map(function (a) {
          return [a[1] + ' harfi "' + a[2] + '" sesini verir.', a[1] + ' → ' + a[2]];
        }), ['Harflerin seslerini tekrar ettik.', 'Sesler']),
        sKart(2, 'Hızlı tanıyalım', h.slice(7, 12).map(function (a) {
          return [a[3] + '. harf ' + a[1] + ', "' + a[2] + '" sesi verir.', a[1]];
        }), ['Harfleri hızlı tanımak akıcı okumayı sağlar.', 'Hız'])
      ],
      dene: DeneEsle(function (r) {
        const sec = r.shuffle(h).slice(0, 5);
        return [{ yonerge: 'Harfi adıyla eşle.', ciftler: sec.map(function (a) { return [a[0], a[1]]; }), tebrik: 'Tebrikler!' }];
      })
    });
  });

  konu({ id: 'k3-14-4', sinif: 3, ders: 'kur', birim: 4, ad: 'Günlük dualarımız', cikti: 'KUR.3.5.4',
    bolumler: ['Dua nedir?', 'Günlük dualarımız', 'Dua ederken'],
    turler: ['kSureAnlam', 'k3Dy4'], bolumTur: [['kSureAnlam'], ['kSureAnlam'], ['kSureAnlam', 'k3Dy4']],
    sahneler: [
      sKart(0, 'Dua nedir?', [
        ['Dua, Allah\u2019a seslenmek, istemek ve şükretmektir.', 'Seslenme'],
        ['Dua için özel bir zaman ya da yer şartı yoktur.', 'Her zaman'],
        ['Kendi dilimizle, içimizden geldiği gibi de dua edebiliriz.', 'Kendi dilimizle'],
        ['Dua ederken yalnız kendimiz için değil, başkaları için de isteriz.', 'Başkaları için'],
        ['Dua, insana umut ve güç verir.', 'Umut']
      ], ['Dua, Allah\u2019a seslenmektir.', 'Dua']),
      sSira(1, 'Günlük dualarımız', [
        ['Yemekten önce besmele çeker, sonra şükrederiz.', '🍽️', 'Yemek', 'Şükür'],
        ['Uyumadan önce dua eder, güzel niyetlerle uyuruz.', '🌙', 'Uyku', 'Niyet'],
        ['Sabah kalkınca yeni güne dua ile başlarız.', '🌅', 'Sabah', 'Yeni gün'],
        ['Yola çıkarken selametle gitmeyi dileriz.', '🚗', 'Yolculuk', 'Selamet'],
        ['Hastalara şifa, çalışana kolaylık dileriz.', '💚', 'Başkaları', 'İyi dilek']
      ], ['Günün her anında dua edebiliriz.', 'Günlük dua']),
      sKart(2, 'Dua ederken', [
        ['Temiz ve sakin bir hâlde dua ederiz.', 'Sakinlik'],
        ['Ellerimizi açar, saygıyla yöneliriz.', 'Saygı'],
        ['Yüksek sesle bağırmaya gerek yoktur.', 'Ölçülü ses'],
        ['Dua ettikten sonra üzerimize düşen çalışmayı da yaparız.', 'Çalışma'],
        ['Dua ile çalışmak birlikte yürür.', 'Birlikte']
      ], ['Dua ve çalışma birlikte yürür.', 'Dua âdabı'])
    ]
  });

  konu({ id: 'k3-14-5', sinif: 3, ders: 'kur', birim: 4, ad: 'Genel tekrar: harf, hareke ve okuma', cikti: 'KUR.3.5.5',
    bolumler: ['Harfleri hatırlayalım', 'Harekeleri hatırlayalım', 'Okuma kurallarını hatırlayalım'],
    turler: ['kHarfAd', 'kHareke', 'kHece', 'kMed', 'kTenvin', 'k3Dy4'],
    bolumTur: [['kHarfAd'], ['kHareke'], ['kHece', 'kMed', 'k3Dy4']],
    sahneler: [
      sKart(0, 'Harfleri hatırlayalım', [
        ['Arap alfabesinde 28 harf vardır.', '28 harf'],
        ['Harfler sağdan sola yazılır ve okunur.', 'Sağdan sola'],
        ['Bazı harfler yalnız noktasıyla birbirinden ayrılır.', 'Nokta'],
        ['Altı harf (elif, dal, zel, ra, ze, vav) sonraki harfe bitişmez.', 'Bitişmeyenler'],
        ['Yedi harf kalın okunur: sad, dad, tı, zı, kaf, gayın, hı.', 'Kalın harfler']
      ], ['28 harf, sağdan sola okunur.', 'Harf']),
      sKart(1, 'Harekeleri hatırlayalım', [
        ['Üstün "e/a", esre "i/ı", ötre "u/ü" sesini verir.', 'Üç hareke'],
        ['Harekesiz harf okunmaz.', 'Harekesiz'],
        ['Cezm, harfin sessiz okunacağını gösterir.', 'Cezm'],
        ['Şedde, harfin iki kez okunduğunu gösterir.', 'Şedde'],
        ['Tenvin, sonuna "n" sesi katar.', 'Tenvin']
      ], ['Harekeler harfe ses verir.', 'Hareke']),
      sKart(2, 'Okuma kurallarını hatırlayalım', [
        ['Med harfleri sesi bir elif miktarı uzatır.', 'Med'],
        ['Harfleri doğru çıkış yerinden okumaya dikkat ederiz.', 'Mahreç'],
        ['Acele etmez, heceleri net okuruz.', 'Acele yok'],
        ['Her gün az da olsa düzenli alıştırma yaparız.', 'Düzenli'],
        ['Yanlış yaptığımızda tekrar deneriz; öğrenmek böyle olur.', 'Tekrar']
      ], ['Düzenli alıştırma akıcı okuma kazandırır.', 'Tekrar'])
    ]
  });
})();
