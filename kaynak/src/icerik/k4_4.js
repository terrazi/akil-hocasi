/* ===== 4. sınıf Kur'an Okuma · üretilen konular ===== */
(function () {
  /* 1) harflerin birleşmesi: üçerli gruplar */
  for (let i = 0; i < 4; i++) {
    const h = AR_BIRLESME.slice(i * 3, i * 3 + 3);
    if (h.length < 2) break;
    konu({ id: 'k4-6-' + (i + 1), sinif: 4, ders: 'kur', birim: 0,
      ad: 'Harflerin birleşmesi ' + (i + 1) + ': ' + h.map(function (x) { return x[0]; }).join(' · '), cikti: 'KUR.4.1.1',
      bolumler: ['Üç ayrı yazılış', 'Harfleri görelim', 'Pekiştirelim'],
      turler: ['k4Birlesme', 'k4HarfTekrar', 'k4Dy'], bolumTur: [['k4Birlesme'], ['k4Birlesme'], ['k4HarfTekrar', 'k4Dy']],
      sahneler: [
        sKart(0, 'Üç ayrı yazılış', [
          ['Arap harfleri kelimedeki yerine göre üç biçimde yazılır: başta, ortada, sonda.', 'Üç biçim'],
          ['Harfin gövdesi aynı kalır, yalnız bağlantı çizgisi değişir.', 'Gövde aynı'],
          ['Bu yüzden harfi noktasından ve gövdesinden tanırız.', 'Nokta · gövde'],
          ['Sesi ve adı hiç değişmez.', 'Ses aynı'],
          ['Şimdi harfleri tek tek görelim.', 'Haydi']
        ], ['Harf yerine göre üç biçimde yazılır.', 'Üç yazılış']),
        sIki(1, 'Başta ve sonda', 'Başta', 'Sonda',
          [['Aynı harfin başta ve sonda yazılışını karşılaştıralım.', null, null, 'Başta / sonda']].concat(
            h.map(function (x) { return [x[0] + ' harfi', 0, x[1]]; })).concat(
            h.map(function (x) { return [x[0] + ' harfi', 1, x[3]]; })),
          ['Bağlantı çizgisi harfin yerine göre değişir.', 'Bağlantı']),
        sArapHarf(2, 'Ortada yazılışı', h.map(function (x) {
          return [x[0] + ' harfi kelime ortasında ' + x[2] + ' biçiminde yazılır; iki yandan bağlanır.', x[2], x[0], 'ortada'];
        }), ['Ortadaki harf iki yandan bağlanır.', 'Ortada'])
      ]
    });
  }

  /* 2) tecvid kurallari: her kural ayri konu */
  TECVID.forEach(function (t, i) {
    konu({ id: 'k4-7-' + (i + 1), sinif: 4, ders: 'kur', birim: 1, ad: 'Okuma kuralı: ' + t[0], cikti: 'KUR.4.2.1',
      bolumler: ['Kural nedir?', 'Örnek üzerinde', 'Dikkat edilecekler'],
      turler: ['k4Tecvid', 'k4TecvidOrnek', 'k4Dy'], bolumTur: [['k4Tecvid'], ['k4TecvidOrnek'], ['k4Tecvid', 'k4Dy']],
      sahneler: [
        sKart(0, 'Kural nedir?', [
          [t[0] + ': ' + t[1], t[0]],
          ['Kur\u2019an\u2019ı güzel okumanın kurallarına tecvid denir.', 'Tecvid'],
          ['Tecvid, kelimeleri doğru ve anlaşılır okumamızı sağlar.', 'Niçin var'],
          ['Kuralı önce tanır, sonra örnekte uygularız.', 'Tanı · uygula'],
          ['Acele etmeden okumak kuralları uygulamayı kolaylaştırır.', 'Acele yok']
        ], [t[0] + ': ' + t[1], t[0]]),
        sResim(1, 'Örnek üzerinde', [
          ['Bu örnekte ' + t[0] + ' kuralı uygulanır.', t[2], t[0], 'Örnek'],
          [t[1], '📖', 'Kural', 'Hatırla'],
          ['Örneği yavaşça, kuralı düşünerek oku.', '🔁', 'Oku', 'Yavaş'],
          ['Sonra normal hızda tekrar oku.', '⏱️', 'Tekrar', 'Normal hız'],
          ['Kural yerleşene kadar birkaç kez tekrar et.', '✅', 'Pekiştir', 'Tekrar']
        ], [t[0] + ' örneği: ' + t[2], 'Örnek']),
        sKart(2, 'Dikkat edilecekler', [
          ['Kuralı bilmeden okumak, kelimeyi yanlış söyletebilir.', 'Yanlış okuma'],
          ['Uzatmaları ne kısa ne de gereğinden uzun yaparız.', 'Ölçü'],
          ['Harflerin çıkış yerlerine (mahreç) dikkat ederiz.', 'Mahreç'],
          ['Öğretmenimizden dinleyip taklit etmek en iyi yoldur.', 'Dinle · taklit et'],
          ['Her gün kısa süreli, düzenli alıştırma yaparız.', 'Düzen']
        ], ['Kuralı uygulayarak okumak gerekir.', 'Dikkat'])
      ]
    });
  });

  /* 3) sureler: her sure ayri konu */
  SURE4.forEach(function (s, i) {
    konu({ id: 'k4-8-' + (i + 1), sinif: 4, ders: 'kur', birim: 2, ad: s.ad + '\u2019ni okuyalım', cikti: 'KUR.4.3.1',
      bolumler: ['Sûreyi tanıyalım', 'Âyet âyet', 'Anlamı'],
      turler: ['k4Sure', 'k4SureAnlam', 'k4SureBilgi', 'k4SureSira', 'k4Dy'],
      bolumTur: [['k4SureBilgi'], ['k4Sure', 'k4SureSira'], ['k4SureAnlam', 'k4Dy']],
      sahneler: [
        sKart(0, 'Sûreyi tanıyalım', [
          [s.ad + ', Kur\u2019an\u2019ın ' + s.n + '. sûresidir.', s.n + '. sûre'],
          [s.ad + ' ' + s.ayet.length + ' âyetten oluşur.', s.ayet.length + ' âyet'],
          [s.bilgi || 'Kısa sûreler namazda okunur.', 'Bilgi'],
          ['Okumaya besmele ile başlarız.', 'Besmele'],
          ['Âyetleri tek tek, acele etmeden okuyacağız.', 'Haydi']
        ], [s.ad + ': ' + s.n + '. sûre, ' + s.ayet.length + ' âyet.', s.ad]),
        sResim(1, 'Âyet âyet', s.ayet.slice(0, 5).map(function (a, j) {
          return [(j + 1) + '. âyet: ' + a[1], a[0].length <= 26 ? a[0] : '📖', (j + 1) + '. âyet',
            a[1].length <= 22 ? a[1] : (j + 1) + '. âyet'];
        }), [s.ad + '\u2019ni âyet âyet okuduk.', 'Okuma']),
        sKart(2, 'Anlamı', s.ayet.slice(0, 5).map(function (a, j) {
          return [(j + 1) + '. âyetin anlamı: ' + a[2], (j + 1) + '. âyet'];
        }), [s.ad + '\u2019nin anlamını öğrendik.', 'Anlam'])
      ]
    });
  });

  /* 4) kelime okuma: ucerli gruplar */
  for (let i = 0; i < 4; i++) {
    const w = AR_KELIME.slice(i * 3, i * 3 + 3);
    if (w.length < 2) break;
    konu({ id: 'k4-9-' + (i + 1), sinif: 4, ders: 'kur', birim: 0,
      ad: 'Kelime okuma ' + (i + 1) + ': ' + w.map(function (x) { return x[1]; }).join(' · '), cikti: 'KUR.4.1.3',
      bolumler: ['Kelimeyi okuyalım', 'Anlamını öğrenelim', 'Pekiştirelim'],
      turler: ['k4Kelime', 'k4KelimeAnlam', 'k4KelimeCift', 'k4Dy'],
      bolumTur: [['k4Kelime'], ['k4KelimeAnlam'], ['k4KelimeCift', 'k4Dy']],
      sahneler: [
        sResim(0, 'Kelimeyi okuyalım', w.map(function (x) {
          return [x[0] + ' kelimesi "' + x[1] + '" diye okunur. Harf harf takip et.', x[0], x[1], x[1]];
        }), ['Kelimeleri harf harf okuduk.', 'Okuma']),
        sKart(1, 'Anlamını öğrenelim', w.map(function (x) {
          return ['"' + x[1] + '" kelimesi "' + x[2] + '" demektir.', x[1] + ' = ' + x[2]];
        }).concat([['Anlamını bilerek okumak, okumayı anlamlı kılar.', 'Anlamak']]),
          ['Kelimelerin anlamlarını öğrendik.', 'Anlam']),
        sKart(2, 'Pekiştirelim', w.map(function (x) {
          return [x[1] + ' (' + x[2] + ') — bir kez daha, duraksamadan oku.', x[1]];
        }).concat([['Her gün birkaç kelime okumak hızı artırır.', 'Düzenli alıştırma']]),
          ['Alıştırma akıcı okumayı getirir.', 'Pekiştirme'])
      ],
      dene: DeneEsle(function (r) {
        const sec = r.shuffle(AR_KELIME).slice(0, 5);
        return [{ yonerge: 'Kelimeyi anlamıyla eşle.', ciftler: sec.map(function (x) { return [x[0], x[2]]; }), tebrik: 'Tebrikler!' }];
      })
    });
  }

  /* 5) Esmâ-i Hüsnâ: beserli gruplar */
  for (let i = 0; i < 4; i++) {
    const e = K4_ESMA.slice(i * 5, i * 5 + 5);
    if (e.length < 3) break;
    konu({ id: 'k4-10-' + (i + 1), sinif: 4, ders: 'kur', birim: 4,
      ad: 'Allah\u2019ın güzel isimleri ' + (i + 1), cikti: 'KUR.4.6.1',
      bolumler: ['Güzel isimler', 'Anlamları', 'Hayatımızda'],
      turler: ['k4Esma', 'k4Dy2'], bolumTur: [['k4Esma'], ['k4Esma'], ['k4Esma', 'k4Dy2']],
      sahneler: [
        sKart(0, 'Güzel isimler', [
          ['Allah\u2019ın güzel isimlerine Esmâ-i Hüsnâ denir.', 'Esmâ-i Hüsnâ'],
          ['Bu isimler Allah\u2019ı tanımamıza yardım eder.', 'Tanımak']
        ].concat(e.slice(0, 3).map(function (x) { return [x[0] + ': ' + x[1], x[0]]; })),
          ['Esmâ-i Hüsnâ, Allah\u2019ın güzel isimleridir.', 'İsimler']),
        sKart(1, 'Anlamları', e.map(function (x) { return [x[0] + ' demek, ' + x[1].toLocaleLowerCase('tr') + ' demektir.', x[0]]; }),
          [e.map(function (x) { return x[0]; }).join(' · '), 'Anlamlar']),
        sKart(2, 'Hayatımızda', [
          ['Allah her şeyi işitir ve görür; bu yüzden gizli de olsa doğru davranırız.', 'Doğruluk'],
          ['Allah çok bağışlayıcıdır; hata yapınca umutsuzluğa düşmeyiz.', 'Umut'],
          ['Allah merhametlidir; biz de insanlara ve hayvanlara merhametli oluruz.', 'Merhamet'],
          ['Allah rızık verendir; nimetlere şükreder, israf etmeyiz.', 'Şükür'],
          ['Güzel isimleri öğrenmek, güzel davranmayı öğretir.', 'Güzel ahlak']
        ], ['Güzel isimler güzel davranışa yol gösterir.', 'Hayatımızda'])
      ]
    });
  }

  /* 6) gunluk dualar */
  for (let i = 0; i < 2; i++) {
    const d = K4_DUA.slice(i * 4, i * 4 + 4);
    konu({ id: 'k4-11-' + (i + 1), sinif: 4, ders: 'kur', birim: 4, ad: 'Günlük dua ve sözlerimiz ' + (i + 1), cikti: 'KUR.4.6.2',
      bolumler: ['Ne zaman söylenir?', 'Anlamları', 'Alışkanlık hâline getirelim'],
      turler: ['k4Dua', 'k4Dy2'], bolumTur: [['k4Dua'], ['k4Dua'], ['k4Dua', 'k4Dy2']],
      sahneler: [
        sSira(0, 'Ne zaman söylenir?', d.map(function (x) {
          return [x[0] + ': "' + x[1] + '" deriz.', '🤲', x[0], x[1]];
        }), ['Her durumun bir güzel sözü vardır.', 'Ne zaman']),
        sKart(1, 'Anlamları', d.map(function (x) { return ['"' + x[1] + '" sözü "' + x[2] + '" demektir.', x[1]]; }),
          ['Söylediğimiz sözün anlamını bilmek önemlidir.', 'Anlam']),
        sKart(2, 'Alışkanlık hâline getirelim', [
          ['Güzel sözler alışkanlık hâline gelince kolaylaşır.', 'Alışkanlık'],
          ['Bir işe başlarken besmele çekmek bize dikkat kazandırır.', 'Besmele'],
          ['Teşekkür etmek ve şükretmek insanı mutlu eder.', 'Şükür'],
          ['Hata yapınca özür dilemek olgunluktur.', 'Özür'],
          ['Güzel söz, güzel davranışın başlangıcıdır.', 'Güzel söz']
        ], ['Güzel sözler alışkanlık hâline getirilir.', 'Alışkanlık'])
      ]
    });
  }

  /* 7) mahrec, vakif, bilgi */
  konu({ id: 'k4-12-1', sinif: 4, ders: 'kur', birim: 1, ad: 'Harflerin çıkış yerleri (mahreç)', cikti: 'KUR.4.2.3',
    bolumler: ['Mahreç nedir?', 'Çıkış bölgeleri', 'Doğru söyleyiş'],
    turler: ['k4Mahrec', 'k4Dy2'], bolumTur: [['k4Mahrec'], ['k4Mahrec'], ['k4Mahrec', 'k4Dy2']],
    sahneler: [
      sKart(0, 'Mahreç nedir?', [
        ['Her harfin ağızda çıktığı bir yer vardır; buna mahreç denir.', 'Mahreç'],
        ['Mahreci doğru olan harf, doğru duyulur.', 'Doğru ses'],
        ['Benzer sesli harfler mahreçleriyle ayrılır.', 'Ayırt etme'],
        ['Mahreci öğrenmenin yolu dinlemek ve tekrar etmektir.', 'Dinle · tekrar et'],
        ['Aynaya bakarak ağız şeklimizi gözlemleyebiliriz.', 'Gözlem']
      ], ['Mahreç, harfin çıkış yeridir.', 'Mahreç']),
      sKart(1, 'Çıkış bölgeleri', K4_MAHREC.map(function (m) { return [m[0] + ': ' + m[2], m[0]]; }),
        ['Harfler boğaz, dil ve dudaktan çıkar.', 'Bölgeler']),
      sKart(2, 'Doğru söyleyiş', [
        ['Boğaz harflerini zorlamadan, doğal çıkarırız.', 'Boğaz'],
        ['Dil harflerinde dilin değdiği yer önemlidir.', 'Dil'],
        ['Dudak harflerinde dudaklar tam kapanır ya da yuvarlanır.', 'Dudak'],
        ['Şeddeli nûn ve mîm\u2019de geniz sesi (gunne) duyulur.', 'Gunne'],
        ['Yavaş okumak doğru mahreci yerleştirir.', 'Yavaş oku']
      ], ['Doğru mahreç, güzel okumanın temelidir.', 'Söyleyiş'])
    ]
  });

  konu({ id: 'k4-12-2', sinif: 4, ders: 'kur', birim: 1, ad: 'Durak işaretleri (vakıf)', cikti: 'KUR.4.2.4',
    bolumler: ['Niçin durak var?', 'İşaretler', 'Uygulama'],
    turler: ['k4Vakif', 'k4Dy2'], bolumTur: [['k4Vakif'], ['k4Vakif'], ['k4Vakif', 'k4Dy2']],
    sahneler: [
      sKart(0, 'Niçin durak var?', [
        ['Uzun âyetleri bir nefeste okumak zordur.', 'Nefes'],
        ['Yanlış yerde durmak anlamı bozabilir.', 'Anlam'],
        ['Bu yüzden mushafta durak işaretleri konmuştur.', 'İşaretler'],
        ['İşaretler nerede durulacağını, nerede geçileceğini gösterir.', 'Yol gösterir'],
        ['Durduğumuz yerden devam ederken kelimeyi baştan alırız.', 'Devam']
      ], ['Durak işaretleri anlamı korur.', 'Vakıf']),
      sKart(1, 'İşaretler', K4_VAKIF.map(function (v) { return [v[0] + ': ' + v[1], v[0]]; }),
        ['Her işaretin ayrı bir anlamı vardır.', 'İşaretler']),
      sKart(2, 'Uygulama', [
        ['Önce işareti görür, sonra karar veririz.', 'Gör · karar ver'],
        ['Nefesimiz yetmezse uygun bir yerde dururuz.', 'Nefes'],
        ['Durduktan sonra besmele değil, kaldığımız yerden devam ederiz.', 'Devam'],
        ['Acele etmeden okumak duraklara dikkat etmeyi kolaylaştırır.', 'Acele yok'],
        ['Öğretmenimizi dinleyerek doğru duraklamayı öğreniriz.', 'Dinle']
      ], ['İşarete göre durur ya da geçeriz.', 'Uygulama'])
    ]
  });

  konu({ id: 'k4-12-3', sinif: 4, ders: 'kur', birim: 4, ad: 'Kur\u2019an-ı Kerim hakkında bilgiler', cikti: 'KUR.4.6.3',
    bolumler: ['Temel bilgiler', 'Sûreler ve cüzler', 'Korunması'],
    turler: ['k4Bilgi', 'k4SureBilgi', 'k4Dy2'], bolumTur: [['k4Bilgi'], ['k4Bilgi'], ['k4SureBilgi', 'k4Dy2']],
    sahneler: [
      sKart(0, 'Temel bilgiler', K4_BILGI.slice(0, 5).map(function (b) { return [b[0] + ' ' + b[1] + '.', b[1]]; }),
        ['Kur\u2019an hakkında temel bilgileri öğrendik.', 'Bilgiler']),
      sKart(1, 'Sûreler ve cüzler', K4_BILGI.slice(5, 10).map(function (b) { return [b[0] + ' ' + b[1] + '.', b[1]]; }),
        ['Sûre ve cüz bilgilerini öğrendik.', 'Sûre · cüz']),
      sKart(2, 'Korunması', [
        ['İnen âyetler hem yazıldı hem ezberlendi.', 'Yazı · ezber'],
        ['Ezberleyen kişilere hâfız denir.', 'Hâfız'],
        ['Hz. Ebubekir döneminde bir araya getirildi.', 'Toplanma'],
        ['Hz. Osman döneminde çoğaltılıp şehirlere gönderildi.', 'Çoğaltma'],
        ['Bugün dünyanın her yerinde aynı metin okunur.', 'Aynı metin']
      ], ['Kur\u2019an yazı ve ezberle korunmuştur.', 'Korunma'])
    ]
  });
})();
