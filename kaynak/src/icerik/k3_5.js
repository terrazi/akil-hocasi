/* ===== 3. sınıf Kur'an-ı Kerim · harf, hareke ve okuma alıştırmaları (veriden üretilir) ===== */
(function () {
  /* --- 28 harf, dörder dörder: yakından tanıyalım --- */
  const GRUP = [[0, 4], [4, 8], [8, 12], [12, 16], [16, 20], [20, 24], [24, 28]];
  GRUP.forEach(function (g, i) {
    const h = AR_HARF.slice(g[0], g[1]);
    if (!h.length) return;
    const adlar = h.map(function (x) { return x[1]; }).join(' · ');
    konu({ id: 'k3-7-' + (i + 1), sinif: 3, ders: 'kur', birim: 0, ad: 'Harfleri yakından tanıyalım ' + (i + 1) + ': ' + h[0][1] + ' – ' + h[h.length - 1][1], cikti: 'KUR.3.1.1',
      bolumler: ['Harfleri görelim', 'Seslerini duyalım', 'Ayırt edelim'],
      turler: ['kHarfAd', 'kHarfSekil', 'kHarfSes', 'k3Dy4'],
      bolumTur: [['kHarfAd'], ['kHarfSes'], ['kHarfSekil', 'k3Dy4']],
      sahneler: [
        sArapHarf(0, 'Harfleri görelim', h.map(function (x, j) {
          return [x[1] + ' harfi, alfabenin ' + x[3] + '. harfidir. Dikkatle bak: şekli böyledir.', x[0], x[1], (g[0] + j + 1) + '. harf: ' + x[1]];
        }), ['Bu bölümde ' + adlar + ' harflerini gördük.', adlar]),
        sKart(1, 'Seslerini duyalım', h.map(function (x) {
          return [x[1] + ' harfi "' + x[2] + '" sesini verir. Sesi ağzında hissederek tekrar et.', x[1] + ' → ' + x[2]];
        }).concat([['Her harfin kendine ait bir çıkış yeri vardır; buna mahreç denir.', 'Mahreç']]),
          ['Harflerin sesleri birbirine benzese de çıkış yerleri farklıdır.', 'Ses · mahreç']),
        sIki(2, 'Noktası var mı?', 'Noktalı', 'Noktasız',
          [['Harfleri noktalı ve noktasız olarak ayıralım.', null, null, 'Noktalı / noktasız']].concat(
            h.map(function (x) { return [x[1], /[بتثجخذزشضظغفقنية]/.test(x[0]) ? 0 : 1, x[0]]; })),
          ['Nokta, benzeyen harfleri birbirinden ayırır.', 'Nokta'])
      ],
      dene: DeneEsle(function (r) {
        const sec = r.shuffle(AR_HARF.slice(Math.max(0, g[0] - 2), g[1] + 2)).slice(0, 5);
        return [{ yonerge: 'Harfi adıyla eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
      })
    });
  });

  /* --- hareke alıştırmaları: üstün, esre, ötre ayrı ayrı --- */
  const HAREKE = [
    ['Üstün (fetha)', 'üstün', 'َ', 'e / a', 'Harfin üstüne konan eğik çizgidir.', /َ$/],
    ['Esre (kesra)', 'esre', 'ِ', 'i / ı', 'Harfin altına konan eğik çizgidir.', /ِ$/],
    ['Ötre (damme)', 'ötre', 'ُ', 'u / ü', 'Harfin üstüne konan küçük vav işaretidir.', /ُ$/]
  ];
  HAREKE.forEach(function (x, i) {
    const ornek = AR_HECE.filter(function (h) { return x[5].test(h[0]); }).slice(0, 6);
    konu({ id: 'k3-8-' + (i + 1), sinif: 3, ders: 'kur', birim: 1, ad: x[0] + ' ile okuma', cikti: 'KUR.3.2.1',
      bolumler: ['Hareke nedir?', 'Örneklerle okuyalım', 'Hatırlayalım'],
      turler: ['kHareke', 'kHarekeAd', 'kHarekeOku', 'kHece', 'k3Dy4'],
      bolumTur: [['kHarekeAd'], ['kHarekeOku', 'kHece'], ['kHareke', 'k3Dy4']],
      sahneler: [
        sKart(0, 'Hareke nedir?', [
          ['Arap harfleri tek başına sessizdir; sesi harekeler verir.', 'Hareke ses verir'],
          [x[0] + ': ' + x[4], x[1] + ' işareti'],
          [x[1] + ' harfe "' + x[3] + '" sesini kazandırır.', x[1] + ' → ' + x[3]],
          ['Harekesi olmayan harf okunmaz, bekler.', 'Harekesiz = sessiz'],
          ['Şimdi ' + x[1] + ' ile birkaç hece okuyalım.', 'Haydi okuyalım']
        ], [x[0] + ', harfe "' + x[3] + '" sesi verir.', x[0]]),
        sArapHarf(1, x[1] + ' ile heceler', ornek.map(function (h) {
          return [h[2] || (h[0] + ' hecesi "' + h[1] + '" diye okunur.'), h[0], h[1], h[1]];
        }), ['Her hecede ' + x[1] + ' aynı sesi verdi.', x[1] + ' hecesi']),
        sKart(2, 'Hatırlayalım', [
          [x[0] + ' nerede durur? ' + x[4], 'Yeri'],
          ['Hangi sesi verir? "' + x[3] + '"', 'Sesi'],
          ['Harekeyi görünce sesi hemen söyleyebilmeliyiz.', 'Hızlı tanıma'],
          ['Harekeler Kur\u2019an\u2019ı doğru okumamız için konmuştur.', 'Niçin var'],
          ['Okurken acele etmeyiz; harfi ve harekeyi birlikte görürüz.', 'Acele yok']
        ], [x[0] + ' ile okumayı öğrendik.', 'Özet'])
      ]
    });
  });

  /* --- cezm, şedde, med, tenvin: ayrı ayrı alıştırma --- */
  const KURAL = [
    ['Cezm ile okuma', 2, AR_CEZM, 'kCezm', 'Cezm, harfin üstündeki küçük dairedir; harf sessiz okunur.'],
    ['Şedde ile okuma', 2, AR_SEDDE, 'kSedde', 'Şedde, harfin iki kez okunduğunu gösterir.'],
    ['Med (uzatma) ile okuma', 3, AR_MED, 'kMed', 'Med harfleri sesi bir elif miktarı uzatır.'],
    ['Tenvin ile okuma', 3, AR_TENVIN, 'kTenvin', 'Tenvin, kelimenin sonuna "n" sesi katar.']
  ];
  KURAL.forEach(function (x, i) {
    const d = (x[2] || []).slice(0, 6);
    if (!d.length) return;
    konu({ id: 'k3-9-' + (i + 1), sinif: 3, ders: 'kur', birim: x[1], ad: x[0], cikti: 'KUR.3.3.1',
      bolumler: ['Kural', 'Örnekler', 'Dikkat edelim'],
      turler: [x[3], 'k3Dy4'], bolumTur: [[x[3]], [x[3]], [x[3], 'k3Dy4']],
      sahneler: [
        sKart(0, 'Kural', [
          [x[4], 'Kural'],
          ['İşareti gördüğümüzde ne yapacağımızı bilmeliyiz.', 'İşareti tanı'],
          ['Önce harfi, sonra işareti okuruz.', 'Sıra'],
          ['Acele etmeden, sesi düzgün çıkararak okuruz.', 'Düzgün ses'],
          ['Şimdi örneklere bakalım.', 'Örnekler']
        ], [x[4], x[0]]),
        sResim(1, 'Örnekler', d.map(function (h) {
          return [(h[2] || '') + ' Bu örnek "' + h[1] + '" diye okunur.', h[0], h[1], h[1]];
        }), ['Örneklerin hepsinde aynı kural uygulandı.', x[0]]),
        sKart(2, 'Dikkat edelim', d.slice(0, 4).map(function (h) {
          return [h[2] || (h[0] + ' örneği "' + h[1] + '" okunur.'), h[1]];
        }).concat([['Kuralı bilmek, okumayı hem kolaylaştırır hem güzelleştirir.', 'Kural = kolaylık']]),
          ['Kuralı örneklerle pekiştirdik.', 'Pekiştirme'])
      ]
    });
  });

  /* --- sûreleri tek tek okuyalım --- */
  (typeof SURE !== 'undefined' ? SURE : []).forEach(function (s, i) {
    konu({ id: 'k3-10-' + (i + 1), sinif: 3, ders: 'kur', birim: 4, ad: s.ad + '\u2019ni okuyalım', cikti: 'KUR.3.5.1',
      bolumler: ['Sûreyi tanıyalım', 'Âyet âyet okuyalım', 'Anlamını öğrenelim'],
      turler: ['kSureAyet', 'kSureAnlam', 'kSureBilgi', 'k3Dy4'],
      bolumTur: [['kSureBilgi'], ['kSureAyet'], ['kSureAnlam', 'k3Dy4']],
      sahneler: [
        sKart(0, 'Sûreyi tanıyalım', [
          [s.ad + ', Kur\u2019an-ı Kerim\u2019in ' + s.n + '. sûresidir.', s.n + '. sûre'],
          [s.ad + ' ' + s.ayet.length + ' âyetten oluşur.', s.ayet.length + ' âyet'],
          ['Kısa sûreler namazda sıkça okunur.', 'Namazda'],
          ['Okumaya başlamadan önce besmele çekeriz.', 'Besmele'],
          ['Şimdi âyetleri tek tek okuyalım.', 'Haydi okuyalım']
        ], [s.ad + ': ' + s.n + '. sûre, ' + s.ayet.length + ' âyet.', s.ad]),
        /* Âyetler yan yana küçük döşemelere sığmıyordu; her âyet sırayla büyük gösterilir, altında okunuşu yazar. */
        sArapHarf(1, 'Âyet âyet', s.ayet.slice(0, 5).map(function (a, j) {
          return [(j + 1) + '. âyet: ' + a[1] + ' — ' + a[2], a[0], (j + 1) + '. âyet · ' + a[1], (j + 1) + '. âyet'];
        }), [s.ad + '\u2019ni âyet âyet okuduk.', 'Okuma']),
        sKart(2, 'Anlamını öğrenelim', s.ayet.slice(0, 5).map(function (a, j) {
          return [(j + 1) + '. âyetin anlamı: ' + a[2], (j + 1) + '. âyet'];
        }), [s.ad + '\u2019nin anlamını öğrendik.', 'Anlam'])
      ]
    });
  });
})();
