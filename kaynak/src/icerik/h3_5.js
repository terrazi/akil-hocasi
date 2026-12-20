/* ===== 3. sınıf Hayat Bilgisi · 5. Ünite: Ülkemizde Hayat ===== */

/* ---------- h3-5-1 Millî bayramlarımız ve Atatürk ---------- */
const BAYRAM = [
  ['23 Nisan Ulusal Egemenlik ve Çocuk Bayramı', 'Türkiye Büyük Millet Meclisi\'nin açıldığı gün', '1920', 'Atatürk bu bayramı dünya çocuklarına armağan etmiştir.'],
  ['19 Mayıs Atatürk\'ü Anma, Gençlik ve Spor Bayramı', 'Atatürk\'ün Samsun\'a çıkıp Kurtuluş Savaşı\'nı başlattığı gün', '1919', 'Atatürk bu bayramı Türk gençliğine armağan etmiştir.'],
  ['30 Ağustos Zafer Bayramı', 'Büyük Taarruz\'un zaferle sonuçlandığı gün', '1922', 'Başkomutanlık Meydan Muharebesi bu tarihte kazanılmıştır.'],
  ['29 Ekim Cumhuriyet Bayramı', 'Cumhuriyet\'in ilan edildiği gün', '1923', 'Türkiye Cumhuriyeti bu tarihte ilan edilmiştir.']
];
const ATATURK = [
  ['Mustafa Kemal Atatürk', 'Türkiye Cumhuriyeti\'nin kurucusudur'],
  ['1881', 'Atatürk\'ün doğduğu yıldır'],
  ['Selanik', 'Atatürk\'ün doğduğu şehirdir'],
  ['Zübeyde Hanım', 'Atatürk\'ün annesidir'],
  ['Ali Rıza Efendi', 'Atatürk\'ün babasıdır'],
  ['10 Kasım 1938', 'Atatürk\'ün vefat ettiği tarihtir'],
  ['Anıtkabir', 'Atatürk\'ün Ankara\'daki anıt mezarıdır'],
  ['Nutuk', 'Atatürk\'ün Kurtuluş Savaşı\'nı anlattığı eseridir']
];
turEkle('hbyTarih', 'HB.3.5.3', function (r) {
  const x = r.pick(BAYRAM), s = secenekKur(r, x[1], r.shuffle(BAYRAM.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: '"' + x[0] + '" hangi olayı kutlar?', gk: 'hby|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ', ' + trDir(x[1]) + ' (' + x[2] + '). ' + x[3] };
});
turEkle('hbyHangi', 'HB.3.5.3', function (r) {
  const x = r.pick(BAYRAM), s = secenekKur(r, x[0], r.shuffle(BAYRAM.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1) + ' hangi bayramda kutlanır?', gk: 'hbyh|' + x[0], opts: s.opts, ans: s.ans, why: x[3] };
});
turEkle('hbyYil', 'HB.3.5.3', function (r) {
  const x = r.pick(BAYRAM), s = secenekKur(r, x[2], BAYRAM.filter(function (y) { return y !== x; }).map(function (y) { return y[2]; }));
  return { q: '"' + x[0] + '"na konu olan olay hangi yıl gerçekleşmiştir?', gk: 'hbyy|' + x[0], opts: s.opts, ans: s.ans, why: x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1) + ': ' + x[2] + '.' };
});
turEkle('hatBilgi', 'HB.3.5.2', function (r) {
  const x = r.pick(ATATURK), s = secenekKur(r, x[0], r.shuffle(ATATURK.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
  const kisi = /annesi|babası|kurucusu/.test(x[1]), yil = /yıl/.test(x[1]);
  const govde = x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1).replace(/dir$|dır$|dur$|dür$/, '');
  return { q: govde + (kisi ? ' kimdir?' : yil ? ' hangisidir?' : ' nedir?'), gk: 'hat|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ', ' + x[1] + '.' };
});

konu({ id: 'h3-5-1', sinif: 3, ders: 'hay', birim: 4, ad: 'Millî bayramlarımız ve Atatürk', cikti: 'HB.3.5.2 · HB.3.5.3',
  bolumler: ['Millî bayramlarımız', 'Atatürk\'ü tanıyalım', 'Bayramları nasıl kutlarız?'],
  sahneler: [
    sSira(0, 'Dört millî bayramımız', [
      ['23 Nisan 1920\'de Türkiye Büyük Millet Meclisi açıldı. Bugün Ulusal Egemenlik ve Çocuk Bayramı\'dır.', '🎈', '23 Nisan', 'TBMM açıldı (1920).'],
      ['19 Mayıs 1919\'da Atatürk Samsun\'a çıktı; Kurtuluş Savaşı başladı.', '🏃', '19 Mayıs', 'Samsun\'a çıkış (1919).'],
      ['30 Ağustos 1922\'de Büyük Taarruz zaferle sonuçlandı.', '🏆', '30 Ağustos', 'Zafer (1922).'],
      ['29 Ekim 1923\'te Cumhuriyet ilan edildi.', '🇹🇷', '29 Ekim', 'Cumhuriyet (1923).']
    ], ['Millî bayramlar tarihimizin dönüm noktalarıdır.', '23 Nisan · 19 Mayıs · 30 Ağustos · 29 Ekim']),
    sIki(1, 'Atatürk\'ü tanıyalım', 'Bilgi', 'Açıklama', [
      ['Mustafa Kemal Atatürk, Türkiye Cumhuriyeti\'nin kurucusudur.', null, null, 'Atatürk Cumhuriyet\'imizin kurucusudur.'],
      ['1881, Selanik.', 0, '1881 · Selanik'],
      ['Doğum yılı ve doğduğu şehir.', 1, 'Doğum yılı ve şehri'],
      ['Zübeyde Hanım ve Ali Rıza Efendi.', 0, 'Zübeyde Hanım · Ali Rıza Efendi'],
      ['Annesi ve babası.', 1, 'Annesi ve babası'],
      ['10 Kasım 1938.', 0, '10 Kasım 1938'],
      ['Vefat ettiği tarih; her yıl saygıyla anarız.', 1, 'Vefat tarihi'],
      ['Anıtkabir.', 0, 'Anıtkabir'],
      ['Ankara\'daki anıt mezarı.', 1, 'Anıt mezarı']
    ], ['Atatürk\'ü sevgi ve saygıyla anıyoruz.', 'Atatürk: Cumhuriyet\'in kurucusu']),
    sKart(2, 'Bayramları nasıl kutlarız?', [
      ['Törenler', 'Okullarda ve meydanlarda törenler düzenlenir, İstiklal Marşı okunur.'],
      ['Gösteriler', 'Şiirler okunur, halk oyunları ve gösteriler yapılır.'],
      ['Saygı', 'Bayrağımıza ve İstiklal Marşı\'mıza saygı gösteririz; törende sessiz ve düzgün dururuz.']
    ], ['Bayramlar birlik ve beraberliğimizi güçlendirir.', 'Birlik ve beraberlik'])
  ],
  dene: DeneEsle(function (r) {
    const l = [];
    l.push({ yonerge: 'Her bayramı anlattığı olayla eşleştir.', ciftler: BAYRAM.map(function (x) { return [x[0].split(' ').slice(0, 2).join(' '), x[1]]; }), tebrik: 'Harika! Millî bayramlarımızı biliyorsun.' });
    l.push({ yonerge: 'Bayramları yıllarıyla eşleştir.', ciftler: BAYRAM.map(function (x) { return [x[0].split(' ').slice(0, 2).join(' '), x[2]]; }), tebrik: 'Doğru! Tarihleri de öğrendin.' });
    l.push({ yonerge: 'Atatürk ile ilgili bilgileri eşleştir.', ciftler: r.shuffle(ATATURK).slice(0, 4).map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler! Atatürk\'ü iyi tanıyorsun.' });
    return l;
  }),
  turler: ['hbyTarih', 'hbyHangi', 'hbyYil', 'hatBilgi'], bolumTur: [['hbyTarih', 'hbyHangi'], ['hatBilgi'], ['hbyYil', 'hbyTarih']] });

/* ---------- h3-5-2 Ülkemizin güzellikleri ve kültürümüz ---------- */
const ILIMIZ = [
  ['Ankara', 'başkentimizdir', 'Anıtkabir ve Türkiye Büyük Millet Meclisi buradadır.'],
  ['İstanbul', 'iki kıtada yer alan şehrimizdir', 'Boğaz köprüleri ve tarihî yapılarıyla ünlüdür.'],
  ['İzmir', 'Ege kıyısındaki şehrimizdir', 'Saat Kulesi ve Efes Antik Kenti buradadır.'],
  ['Nevşehir', 'Kapadokya\'nın bulunduğu ilimizdir', 'Peri bacaları ve yeraltı şehirleriyle ünlüdür.'],
  ['Denizli', 'Pamukkale\'nin bulunduğu ilimizdir', 'Beyaz travertenleriyle ünlüdür.'],
  ['Trabzon', 'Karadeniz kıyısındaki şehrimizdir', 'Sümela Manastırı ve yaylalarıyla ünlüdür.'],
  ['Konya', 'Mevlana\'nın türbesinin bulunduğu ilimizdir', 'Geniş ovaları ve tahıl üretimiyle bilinir.'],
  ['Antalya', 'Akdeniz kıyısındaki turizm şehrimizdir', 'Plajları ve antik kentleriyle ünlüdür.'],
  ['Bursa', 'Uludağ\'ın bulunduğu ilimizdir', 'Osmanlı\'nın ilk başkentidir.'],
  ['Şanlıurfa', 'Göbeklitepe\'nin bulunduğu ilimizdir', 'Dünyanın bilinen en eski tapınağı buradadır.']
];
const KULTUR = [
  ['bayrağımız', 'ay yıldızlı al bayrak, bağımsızlığımızın simgesidir'],
  ['İstiklal Marşı', 'Mehmet Akif Ersoy\'un yazdığı millî marşımızdır'],
  ['halk oyunları', 'yörelere göre değişen geleneksel danslarımızdır'],
  ['Karagöz ve Hacivat', 'geleneksel gölge oyunumuzdur'],
  ['Nasreddin Hoca', 'fıkralarıyla bize ders veren düşünürümüzdür'],
  ['ebru', 'su üzerine yapılan geleneksel kâğıt süsleme sanatımızdır'],
  ['çini', 'özel toprakla yapılan, renkli desenli süsleme sanatımızdır'],
  ['hat', 'güzel yazı sanatımızdır'],
  ['bayram ziyaretleri', 'bayramlarda büyükleri ziyaret etme geleneğimizdir'],
  ['komşuluk', 'komşularla yardımlaşma ve paylaşma geleneğimizdir']
];
turEkle('hilNe', 'HB.3.5.5', function (r) {
  const x = r.pick(ILIMIZ), s = secenekKur(r, x[0], r.shuffle(ILIMIZ.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Hangi ilimiz ' + x[1] + '?', gk: 'hil|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' ' + x[1] + '. ' + x[2] };
});
turEkle('hilOzellik', 'HB.3.5.5', function (r) {
  const x = r.pick(ILIMIZ), s = secenekKur(r, x[2], r.shuffle(ILIMIZ.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[2]; }));
  return { q: '"' + x[0] + '" ili ile ilgili hangisi doğrudur?', gk: 'hilo|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' ' + x[1] + '. ' + x[2] };
});
turEkle('hkuNe', 'HB.3.5.6', function (r) {
  const x = r.pick(KULTUR), s = secenekKur(r, x[1], r.shuffle(KULTUR.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: '"' + x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + '" nedir?', gk: 'hku|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ', ' + x[1] + '.' };
});
turEkle('hkuHangi', 'HB.3.5.6', function (r) {
  const x = r.pick(KULTUR), s = secenekKur(r, x[0], r.shuffle(KULTUR.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Hangisi ' + x[1] + '?', gk: 'hkuh|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ', ' + x[1] + '.' };
});

konu({ id: 'h3-5-2', sinif: 3, ders: 'hay', birim: 4, ad: 'Ülkemizin güzellikleri ve kültürümüz', cikti: 'HB.3.5.5 · HB.3.5.6',
  bolumler: ['Şehirlerimiz', 'Kültürümüz', 'Geleneklerimiz'],
  sahneler: [
    sResim(0, 'Ülkemizin güzellikleri', [
      ['Merhaba! Ülkemizin her köşesinde ayrı bir güzellik vardır. Ankara başkentimizdir.', '🏛️', 'Ankara', 'Başkentimiz'],
      ['Kapadokya\'nın peri bacaları Nevşehir\'dedir.', '🎈', 'Kapadokya', 'Peri bacaları'],
      ['Pamukkale\'nin beyaz travertenleri Denizli\'dedir.', '💧', 'Pamukkale', 'Beyaz travertenler'],
      ['Göbeklitepe, Şanlıurfa\'dadır; dünyanın bilinen en eski tapınağıdır.', '🗿', 'Göbeklitepe', 'En eski tapınak']
    ], ['Ülkemizi tanımak, onu daha çok sevmemizi sağlar.', 'Ülkemizi tanıyalım.']),
    sIki(1, 'Kültürümüzden izler', 'Değerimiz', 'Nedir?', [
      ['Kültürümüz, bizi biz yapan ortak değerlerimizdir.', null, null, 'Kültürümüz ortak değerlerimizdir.'],
      ['Bayrağımız.', 0, 'bayrağımız'],
      ['Ay yıldızlı al bayrak, bağımsızlığımızın simgesidir.', 1, 'bağımsızlığın simgesi'],
      ['İstiklal Marşı.', 0, 'İstiklal Marşı'],
      ['Mehmet Akif Ersoy\'un yazdığı millî marşımızdır.', 1, 'millî marşımız'],
      ['Karagöz ve Hacivat.', 0, 'Karagöz ve Hacivat'],
      ['Geleneksel gölge oyunumuzdur.', 1, 'gölge oyunu'],
      ['Ebru.', 0, 'ebru'],
      ['Su üzerine yapılan kâğıt süsleme sanatımızdır.', 1, 'kâğıt süsleme sanatı']
    ], ['Kültürümüzü öğrenmek ve yaşatmak hepimizin görevidir.', 'Kültürümüzü yaşatalım.']),
    sKart(2, 'Geleneklerimiz', [
      ['Bayram ziyaretleri', 'Bayramlarda büyüklerimizi ziyaret eder, ellerini öperiz.'],
      ['Komşuluk', 'Komşularımızla yardımlaşır, yemek paylaşırız.'],
      ['İmece', 'Zor işleri hep birlikte yaparız; dayanışma geleneğimizdir.']
    ], ['Geleneklerimiz bizi birbirimize bağlar.', 'Gelenek bizi bağlar.'])
  ],
  dene: DeneEsle(function (r) {
    const l = [], h = r.shuffle(ILIMIZ), k = r.shuffle(KULTUR);
    l.push({ yonerge: 'İlleri özellikleriyle eşleştir.', ciftler: h.slice(0, 4).map(function (x) { return [x[0], x[1]]; }), tebrik: 'Harika! Şehirlerimizi tanıyorsun.' });
    l.push({ yonerge: 'Bu illeri de eşleştir.', ciftler: h.slice(4, 8).map(function (x) { return [x[0], x[1]]; }), tebrik: 'Doğru! Ülkemizi iyi biliyorsun.' });
    l.push({ yonerge: 'Kültür değerlerimizi tanımlarıyla eşleştir.', ciftler: k.slice(0, 4).map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler! Kültürümüzü öğrendin.' });
    return l;
  }),
  turler: ['hilNe', 'hilOzellik', 'hkuNe', 'hkuHangi'], bolumTur: [['hilNe', 'hilOzellik'], ['hkuNe', 'hkuHangi'], ['hkuHangi', 'hilNe']] });
