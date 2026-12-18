/* ===== 3. sınıf Kur'an-ı Kerim · hece, benzer harf, adap ve bilgi konuları ===== */
(function () {
  /* --- hece okuma turları --- */
  for (let i = 0; i < 4; i++) {
    const d = AR_HECE.slice(i * 6, i * 6 + 6);
    if (d.length < 3) break;
    konu({ id: 'k3-11-' + (i + 1), sinif: 3, ders: 'kur', birim: 1, ad: 'Hece okuma alıştırması ' + (i + 1), cikti: 'KUR.3.2.2',
      bolumler: ['Hece nedir?', 'Heceleri okuyalım', 'Hızlı okuyalım'],
      turler: ['kHece', 'kHarekeOku', 'k3Dy4'], bolumTur: [['kHece'], ['kHece', 'kHarekeOku'], ['kHece', 'k3Dy4']],
      sahneler: [
        sKart(0, 'Hece nedir?', [
          ['Harf ile harekenin birleşmesine hece denir.', 'Harf + hareke'],
          ['Önce harfi tanırız, sonra harekesine bakarız.', 'Önce harf'],
          ['Hece okurken sesi net ve acele etmeden çıkarırız.', 'Net ses'],
          ['Heceleri birleştirerek kelimeleri okuruz.', 'Hece → kelime'],
          ['Şimdi birkaç hece okuyalım.', 'Haydi']
        ], ['Hece, harf ile harekenin birleşmesidir.', 'Hece']),
        sResim(1, 'Heceleri okuyalım', d.map(function (h) {
          return [(h[2] || (h[0] + ' hecesi "' + h[1] + '" okunur.')), h[0], h[1], h[1]];
        }), ['Her hecede harf ve harekeyi birlikte okuduk.', 'Okuma']),
        sKart(2, 'Hızlı okuyalım', d.slice(0, 5).map(function (h) {
          return ['"' + h[1] + '" — bu heceyi bir kez daha, duraksamadan oku.', h[1]];
        }), ['Alıştırma yaptıkça okuma hızlanır.', 'Alıştırma'])
      ]
    });
  }

  /* --- benzer harfleri ayırt etme --- */
  const BENZER = [
    ['Noktayla ayrılan harfler: be, te, se', ['ب', 'ت', 'ث'], 'Üçünün de şekli aynıdır; farkı noktalarıdır.'],
    ['Birbirine benzeyen harfler: cim, ha, hı', ['ج', 'ح', 'خ'], 'Üçünün gövdesi aynıdır; nokta yeri farklıdır.'],
    ['Birbirine benzeyen harfler: dal, zel, ra, ze', ['د', 'ذ', 'ر', 'ز'], 'Dal ve zel yuvarlakça, ra ve ze daha kıvrıktır.'],
    ['Birbirine benzeyen harfler: sin, şın, sad, dad', ['س', 'ش', 'ص', 'ض'], 'Sin ve şın dişlidir; sad ve dad halkalıdır.'],
    ['Birbirine benzeyen harfler: tı, zı, ayın, gayın', ['ط', 'ظ', 'ع', 'غ'], 'Tı ve zı dik çizgilidir; ayın ve gayın yuvarlaktır.']
  ];
  BENZER.forEach(function (x, i) {
    const h = AR_HARF.filter(function (a) { return x[1].indexOf(a[0]) >= 0; });
    konu({ id: 'k3-12-' + (i + 1), sinif: 3, ders: 'kur', birim: 0, ad: x[0], cikti: 'KUR.3.1.2',
      bolumler: ['Nerede benziyorlar?', 'Tek tek görelim', 'Ayırt edelim'],
      turler: ['k3Benzer', 'k3BenzerFark', 'kNokta', 'k3Dy4'],
      bolumTur: [['k3Benzer'], ['k3BenzerFark'], ['kNokta', 'k3Dy4']],
      sahneler: [
        sKart(0, 'Nerede benziyorlar?', [
          [x[2], 'Benzerlik'],
          ['Bu harfleri karıştırmamak için noktalarına dikkat ederiz.', 'Noktaya dikkat'],
          ['Noktanın sayısı kadar yeri de önemlidir: üstte mi, altta mı?', 'Nokta yeri'],
          ['Yanlış harf okumak kelimenin anlamını değiştirir.', 'Anlam değişir'],
          ['Şimdi harfleri tek tek görelim.', 'Haydi']
        ], [x[2], 'Benzerlik']),
        sArapHarf(1, 'Tek tek görelim', h.map(function (a) {
          return [a[1] + ' harfi "' + a[2] + '" sesini verir. Alfabenin ' + a[3] + '. harfidir.', a[0], a[1], a[1]];
        }), [h.map(function (a) { return a[1]; }).join(' · ') + ' harflerini gördük.', 'Harfler']),
        sKart(2, 'Ayırt edelim', h.map(function (a) {
          return [a[1] + ': ' + (a[2]) + ' sesi. Şeklini ve noktasını hatırla.', a[1] + ' → ' + a[2]];
        }), ['Benzeyen harfleri noktasıyla ayırt ederiz.', 'Ayırt etme'])
      ],
      dene: DeneEsle(function (r) {
        const sec = r.shuffle(h.concat(AR_HARF.slice(0, 4))).slice(0, 5);
        return [{ yonerge: 'Harfi adıyla eşle.', ciftler: sec.map(function (a) { return [a[0], a[1]]; }), tebrik: 'Tebrikler!' }];
      })
    });
  });

  /* --- bilgi ve adap konuları --- */
  konu({ id: 'k3-13-1', sinif: 3, ders: 'kur', birim: 0, ad: 'Kur\u2019an-ı Kerim\u2019i tanıyalım', cikti: 'KUR.3.1.3',
    bolumler: ['Kur\u2019an nedir?', 'Yapısı', 'Nasıl korunmuştur?'],
    turler: ['kHarfAd', 'k3Dy4'], bolumTur: [['kHarfAd'], ['kHarfAd'], ['kHarfAd', 'k3Dy4']],
    sahneler: [
      sKart(0, 'Kur\u2019an nedir?', [
        ['Kur\u2019an-ı Kerim, Allah\u2019ın Peygamberimiz Hz. Muhammed\u2019e gönderdiği kitaptır.', 'Kutsal kitabımız'],
        ['Arapça olarak indirilmiştir; bu yüzden Arap harflerini öğreniyoruz.', 'Arapça'],
        ['Yirmi üç yılda, bölüm bölüm indirilmiştir.', '23 yıl'],
        ['İlk inen âyetler okumayı ve öğrenmeyi öğütler.', 'Oku'],
        ['Kur\u2019an bize güzel ahlakı ve doğruluğu öğretir.', 'Güzel ahlak']
      ], ['Kur\u2019an, Arapça indirilmiş kutsal kitabımızdır.', 'Kur\u2019an']),
      sKart(1, 'Yapısı', [
        ['Kur\u2019an 114 sûreden oluşur.', '114 sûre'],
        ['Sûreler âyetlerden meydana gelir.', 'Âyet'],
        ['En uzun sûre Bakara, en kısa sûre Kevser\u2019dir.', 'En uzun · en kısa'],
        ['Kur\u2019an 30 cüze ayrılmıştır; bu, okumayı kolaylaştırır.', '30 cüz'],
        ['Sayfaları sağdan sola çevrilir.', 'Sağdan sola']
      ], ['Kur\u2019an 114 sûre ve 30 cüzden oluşur.', 'Yapısı']),
      sKart(2, 'Nasıl korunmuştur?', [
        ['İnen âyetler hemen yazıya geçirilmiştir.', 'Yazı'],
        ['Birçok kişi âyetleri ezberlemiştir; bunlara hafız denir.', 'Hafız'],
        ['Hz. Ebubekir döneminde bir araya getirilmiş, Hz. Osman döneminde çoğaltılmıştır.', 'Toplanması'],
        ['Bugün dünyanın her yerinde aynı metin okunur.', 'Aynı metin'],
        ['Kur\u2019an\u2019a temiz elle dokunur, saygıyla davranırız.', 'Saygı']
      ], ['Kur\u2019an yazı ve ezberle korunmuştur.', 'Korunma'])
    ]
  });

  konu({ id: 'k3-13-2', sinif: 3, ders: 'kur', birim: 0, ad: 'Kur\u2019an okuma adabı', cikti: 'KUR.3.1.4',
    bolumler: ['Okumaya hazırlık', 'Okurken', 'Okuduktan sonra'],
    turler: ['kHarfAd', 'k3Dy4'], bolumTur: [['kHarfAd'], ['kHarfAd'], ['kHarfAd', 'k3Dy4']],
    sahneler: [
      sSira(0, 'Okumaya hazırlık', [
        ['Ellerimizi yıkar, temiz oluruz.', '🧼', 'Temizlik', 'El yıkama'],
        ['Temiz ve sakin bir yer seçeriz.', '🏠', 'Yer', 'Sakin'],
        ['Kur\u2019an\u2019ı yüksek ve temiz bir yere koyarız.', '📖', 'Yerleştirme', 'Saygı'],
        ['Kıbleye dönmek güzel bir davranıştır.', '🧭', 'Kıble', 'Yönelme'],
        ['Besmele ile başlarız.', '🤲', 'Besmele', 'Başlangıç']
      ], ['Okumaya temizlik ve besmele ile başlarız.', 'Hazırlık']),
      sKart(1, 'Okurken', [
        ['Acele etmeden, harfleri doğru çıkararak okuruz.', 'Acele yok'],
        ['Sesimizi ne çok yükseltir ne de duyulmayacak kadar kısarız.', 'Ölçülü ses'],
        ['Anlamını da öğrenmeye çalışırız.', 'Anlam'],
        ['Yanlış okursak kızmayız, tekrar deneriz.', 'Tekrar'],
        ['Başkası okurken dinler, sözünü kesmeyiz.', 'Dinleme']
      ], ['Okurken acele etmez, saygılı davranırız.', 'Okurken']),
      sKart(2, 'Okuduktan sonra', [
        ['Kur\u2019an\u2019ı kapatıp temiz yerine kaldırırız.', 'Yerine koy'],
        ['Öğrendiğimizi günlük hayatta uygulamaya çalışırız.', 'Uygula'],
        ['Öğrendiklerimizi arkadaşlarımızla paylaşırız.', 'Paylaş'],
        ['Her gün az da olsa düzenli okumak önemlidir.', 'Düzenli'],
        ['Okumak kadar anlamak da değerlidir.', 'Anlamak']
      ], ['Düzenli okumak ve uygulamak esastır.', 'Sonrası'])
    ]
  });

  konu({ id: 'k3-13-3', sinif: 3, ders: 'kur', birim: 4, ad: 'Besmele ve anlamı', cikti: 'KUR.3.5.3',
    bolumler: ['Besmele nedir?', 'Anlamı', 'Ne zaman çekilir?'],
    turler: ['kSureAnlam', 'k3Dy4'], bolumTur: [['kSureAnlam'], ['kSureAnlam'], ['kSureAnlam', 'k3Dy4']],
    sahneler: [
      sResim(0, 'Besmele nedir?', [
        ['Besmele, "Bismillâhirrahmânirrahîm" sözüdür.', 'بِسْمِ اللَّهِ', 'Besmele', 'Bismillâh'],
        ['Kur\u2019an\u2019ın Tevbe dışındaki bütün sûreleri besmele ile başlar.', '📖', 'Sûreler', 'Besmele ile'],
        ['Her güzel işe besmele ile başlarız.', '🤲', 'Her işte', 'Başlangıç'],
        ['Besmele, işimize Allah\u2019ın adıyla başlamak demektir.', '✨', 'Anlamı', 'Allah\u2019ın adıyla'],
        ['Besmele bize her işte iyi niyeti hatırlatır.', '💚', 'İyi niyet', 'Hatırlatma']
      ], ['Besmele, Allah\u2019ın adıyla başlamaktır.', 'Besmele']),
      sKart(1, 'Anlamı', [
        ['"Bismillâh": Allah\u2019ın adıyla.', 'Bismillâh'],
        ['"er-Rahmân": Dünyada bütün canlılara merhamet eden.', 'Rahmân'],
        ['"er-Rahîm": Merhameti sonsuz olan.', 'Rahîm'],
        ['Yani: "Rahman ve Rahim olan Allah\u2019ın adıyla."', 'Tam anlamı'],
        ['Besmele merhameti hatırlatır; biz de merhametli oluruz.', 'Merhamet']
      ], ['Besmele merhameti hatırlatır.', 'Anlam']),
      sKart(2, 'Ne zaman çekilir?', [
        ['Yemeğe başlarken besmele çekeriz.', 'Yemekte'],
        ['Derse ve ödeve başlarken besmele çekeriz.', 'Derste'],
        ['Yola çıkarken besmele çekeriz.', 'Yolda'],
        ['Kur\u2019an okumaya başlarken besmele çekeriz.', 'Okurken'],
        ['Besmele, işi güzelleştiren bir başlangıçtır.', 'Güzel başlangıç']
      ], ['Her güzel işe besmele ile başlanır.', 'Ne zaman'])
    ]
  });

  konu({ id: 'k3-13-4', sinif: 3, ders: 'kur', birim: 4, ad: 'Sûre, âyet ve cüz', cikti: 'KUR.3.5.3',
    bolumler: ['Âyet nedir?', 'Sûre nedir?', 'Cüz ve sayfa'],
    turler: ['kSureBilgi', 'kSureBilgi2', 'k3Dy4'], bolumTur: [['kSureBilgi'], ['kSureBilgi2'], ['kSureBilgi', 'k3Dy4']],
    sahneler: [
      sKart(0, 'Âyet nedir?', [
        ['Kur\u2019an\u2019ın en küçük bölümüne âyet denir.', 'Âyet'],
        ['Âyetlerin sonunda küçük bir durak işareti vardır.', 'Durak işareti'],
        ['Âyetler kısa ya da uzun olabilir.', 'Uzunluk'],
        ['Her âyetin bir numarası vardır.', 'Numara'],
        ['Âyetleri tek tek okumak öğrenmeyi kolaylaştırır.', 'Tek tek oku']
      ], ['Âyet, Kur\u2019an\u2019ın en küçük bölümüdür.', 'Âyet']),
      sKart(1, 'Sûre nedir?', [
        ['Âyetlerin bir araya gelmesiyle sûre oluşur.', 'Sûre'],
        ['Kur\u2019an\u2019da 114 sûre vardır.', '114'],
        ['Sûrelerin adları çoğunlukla içinde geçen bir kelimeden gelir.', 'Adları'],
        ['İlk sûre Fâtiha, son sûre Nâs\u2019tır.', 'İlk · son'],
        ['Kısa sûreler namazda okunur.', 'Namazda']
      ], ['Sûre, âyetlerden oluşan bölümdür.', 'Sûre']),
      sKart(2, 'Cüz ve sayfa', [
        ['Kur\u2019an 30 cüze ayrılmıştır.', '30 cüz'],
        ['Her cüz yaklaşık 20 sayfadır.', '20 sayfa'],
        ['Cüzler, okumayı planlamayı kolaylaştırır.', 'Plan'],
        ['Ramazan ayında her gün bir cüz okunabilir.', 'Ramazan'],
        ['Düzenli az okumak, bir seferde çok okumaktan iyidir.', 'Düzen']
      ], ['Kur\u2019an 30 cüze ayrılmıştır.', 'Cüz'])
    ]
  });

  konu({ id: 'k3-13-5', sinif: 3, ders: 'kur', birim: 0, ad: 'Harflerin kalını ve incesi', cikti: 'KUR.3.1.2',
    bolumler: ['Kalın harfler', 'İnce harfler', 'Dikkat edelim'],
    turler: ['kKalin', 'kHarfSes', 'k3Dy4'], bolumTur: [['kKalin'], ['kHarfSes'], ['kKalin', 'k3Dy4']],
    sahneler: [
      sArapHarf(0, 'Kalın okunan harfler', AR_HARF.filter(function (a) { return /kalın|boğaz|hırıltı/.test(a[2]); }).slice(0, 6).map(function (a) {
        return [a[1] + ' harfi ' + a[2] + ' sesiyle, ağzın arka kısmından kalın okunur.', a[0], a[1], a[1]];
      }), ['Bu harfler kalın okunur.', 'Kalın harfler']),
      sArapHarf(1, 'İnce okunan harfler', AR_HARF.filter(function (a) { return !/kalın|boğaz|hırıltı/.test(a[2]); }).slice(0, 6).map(function (a) {
        return [a[1] + ' harfi "' + a[2] + '" sesiyle ince okunur.', a[0], a[1], a[1]];
      }), ['Bu harfler ince okunur.', 'İnce harfler']),
      sKart(2, 'Dikkat edelim', [
        ['Kalın harfler ağzın arkasından, ince harfler önünden çıkar.', 'Çıkış yeri'],
        ['sad, dad, tı, zı, kaf, gayın, hı kalın harflerdir.', 'Kalın yedili'],
        ['Kalın harfi ince okursak kelime değişebilir.', 'Anlam farkı'],
        ['Aynaya bakarak ağız şeklimizi gözlemleyebiliriz.', 'Gözlem'],
        ['Dinleyerek ve tekrar ederek doğru söyleyiş yerleşir.', 'Tekrar']
      ], ['Kalın ve ince harfleri doğru okumak önemlidir.', 'Kalın · ince'])
    ]
  });
})();
