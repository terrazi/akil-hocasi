/* ===== 3. sınıf Fen Bilimleri · 1. Ünite: Gezegenimizi Tanıyalım · 2. Ünite: Beş Duyumuz ===== */
BIRIM['3|fen'] = ['1. Ünite: Gezegenimizi Tanıyalım', '2. Ünite: Beş Duyumuz', '3. Ünite: Kuvveti Tanıyalım', '4. Ünite: Maddeyi Tanıyalım', '5. Ünite: Çevremizdeki Işık ve Sesler', '6. Ünite: Canlılar Dünyası', '7. Ünite: Elektrikli Araçlar',
  '8. Ek Ünite: Bilimsel Keşif, Toprak ve Tarım'];

/* ---------- f3-1-1 Dünyamızın şekli ve yapısı ---------- */
const DUNYA_BILGI = [
  ['Dünya\'nın şekli', 'küreye benzer; kutuplardan hafif basık, ekvatordan şişkindir', 'Bu şekle geoit denir.'],
  ['Kara parçaları', 'Dünya yüzeyinin yaklaşık dörtte birini kaplar', 'Kıtalar ve adalar kara parçalarıdır.'],
  ['Su', 'Dünya yüzeyinin yaklaşık dörtte üçünü kaplar', 'Okyanuslar, denizler, göller ve nehirler.'],
  ['Hava katmanı', 'Dünya\'yı saran gaz tabakasıdır', 'Solunum yapmamızı sağlar, bizi zararlı ışınlardan korur.'],
  ['Dünya\'nın uydusu', 'Ay\'dır', 'Ay, Dünya\'nın çevresinde döner.'],
  ['Dünya\'nın kendi ekseni', 'etrafında dönmesi gece ve gündüzü oluşturur', 'Bir tam dönüş yaklaşık 24 saattir.'],
  ['Dünya\'nın Güneş etrafında dönmesi', 'mevsimleri oluşturur', 'Bir tam tur yaklaşık 365 gündür.']
];
const DUNYA_MODEL = [
  ['küre', 'Dünya\'nın şekline en çok benzeyen geometrik şekildir'],
  ['küre modeli', 'Dünya\'nın küçültülmüş bir örneğidir'],
  ['harita', 'Dünya yüzeyinin düzlem üzerine çizilmiş hâlidir'],
  ['uzaydan çekilen fotoğraflar', 'Dünya\'nın şeklini doğrudan gösteren kanıtlardır']
];
turEkle('fdBilgi', 'F.3.1.1', function (r) {
  const x = r.pick(DUNYA_BILGI), s = secenekKur(r, x[1], r.shuffle(DUNYA_BILGI.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: x[0] + ' ile ilgili hangisi doğrudur?', gk: 'fd|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ', ' + x[1] + '. ' + x[2] };
});
turEkle('fdOran', 'F.3.1.1', function (r) {
  const su = r() < 0.5;
  const s = secenekKur(r, su ? 'dörtte üçü su' : 'dörtte biri kara', ['yarısı su yarısı kara', su ? 'dörtte biri su' : 'dörtte üçü kara', 'tamamı kara']);
  return { q: 'Dünya yüzeyinin ne kadarı ' + (su ? 'sularla' : 'karalarla') + ' kaplıdır?', gk: 'fdo|' + (su ? 's' : 'k'), opts: s.opts, ans: s.ans,
    why: 'Dünya yüzeyinin yaklaşık dörtte üçü sularla, dörtte biri karalarla kaplıdır.' };
});
turEkle('fdKanit', 'F.3.1.1', function (r) {
  const x = r.pick(DUNYA_MODEL), s = secenekKur(r, x[1], r.shuffle(DUNYA_MODEL.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: '"' + x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + '" nedir?', gk: 'fdk|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ', ' + x[1] + '.' };
});
soruDogruYanlis('fdDy', 'F.3.1.1', 'Dünyamız',
  ['Dünya\'nın şekli küreye benzer.', 'Dünya yüzeyinin çoğu sularla kaplıdır.', 'Dünya\'yı bir hava katmanı sarar.', 'Ay, Dünya\'nın uydusudur.', 'Dünya hem kendi ekseni etrafında hem Güneş\'in çevresinde döner.'],
  [['Dünya düz bir tepsi gibidir.', 'Dünya\'nın şekli küreye benzer; kutuplardan hafif basıktır.'],
   ['Dünya yüzeyinin çoğu karalarla kaplıdır.', 'Yüzeyin yaklaşık dörtte üçü sularla kaplıdır.'],
   ['Dünya\'nın çevresinde hava yoktur.', 'Dünya\'yı saran bir hava katmanı vardır.'],
   ['Dünya hareketsizdir, hiç dönmez.', 'Dünya hem kendi ekseni etrafında hem de Güneş\'in çevresinde döner.']]);

konu({ id: 'f3-1-1', sinif: 3, ders: 'fen', birim: 0, ad: 'Dünyamızın şekli ve yapısı', cikti: 'F.3.1.1 · F.3.1.2',
  bolumler: ['Dünya\'nın şekli', 'Dünya\'nın yapısı', 'Nasıl biliyoruz?'],
  sahneler: [
    sResim(0, 'Dünya nasıl bir şekle sahip?', [
      ['Merhaba! Dünyamızın şekli küreye benzer.', '🌍', 'Küreye benzer', 'Top gibi yuvarlak'],
      ['Kutuplardan hafif basık, ekvatordan şişkindir. Bu şekle geoit denir.', '🔵', 'Geoit', 'Hafif basık küre'],
      ['Uzaydan çekilen fotoğraflar bunu açıkça gösterir.', '🛰️', 'Uzay fotoğrafı', 'Kanıt'],
      ['Küre modeli, Dünya\'nın küçültülmüş örneğidir.', '🗺️', 'Küre modeli', 'Küçük örnek']
    ], ['Dünya\'nın şekli küreye benzer.', 'Dünya ≈ küre']),
    sIki(1, 'Dünya neyden oluşur?', 'Bölüm', 'Ne kadar / ne işe yarar', [
      ['Dünya yüzeyinde karalar ve sular vardır.', null, null, 'Dünya\'da karalar, sular ve hava vardır.'],
      ['Sular.', 0, 'sular'],
      ['Yüzeyin yaklaşık dörtte üçünü kaplar.', 1, 'yaklaşık 3/4'],
      ['Karalar.', 0, 'karalar'],
      ['Yüzeyin yaklaşık dörtte birini kaplar.', 1, 'yaklaşık 1/4'],
      ['Hava katmanı.', 0, 'hava katmanı'],
      ['Solunum yapmamızı sağlar, bizi korur.', 1, 'solunum ve koruma']
    ], ['Karalar, sular ve hava katmanı Dünya\'yı oluşturur.', 'Kara · su · hava']),
    sKart(2, 'Nasıl biliyoruz?', [
      ['Uzaydan fotoğraf', 'Uydular ve uzay araçları Dünya\'nın fotoğrafını çeker.'],
      ['Gemilerin ufukta kaybolması', 'Uzaklaşan gemi önce gövdesinden kaybolur; bu, yüzeyin eğri olduğunu gösterir.'],
      ['Küre modeli ve haritalar', 'Dünya\'yı küçülterek inceleyebiliriz.']
    ], ['Bilim, gözlem ve kanıtla ilerler.', 'Gözlem + kanıt = bilgi'])
  ],
  dene: DeneSecim(function (r) {
    const l = [];
    for (let t = 0; t < 4; t++) {
      const x = r.pick(DUNYA_BILGI), s = secenekKur(r, x[1], r.shuffle(DUNYA_BILGI.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
      l.push({ yonerge: t === 0 ? 'Doğru bilgiyi seç.' : 'Bu da doğru bilgiyi seç.', soru: x[0], secenekler: s.opts, dogru: s.ans, ipucu: 'Dünyamızla ilgili öğrendiklerini hatırla.' });
    }
    return l;
  }),
  turler: ['fdBilgi', 'fdOran', 'fdKanit', 'fdDy'], bolumTur: [['fdBilgi', 'fdDy'], ['fdOran', 'fdBilgi'], ['fdKanit', 'fdDy']] });

/* ---------- f3-2-1 Beş duyumuz ---------- */
const DUYU = [
  ['görme', 'göz', 'ışık, renk, şekil ve hareketi algılarız', 'Gözümüzü korumak için ekrana uzun bakmaz, iyi ışıkta okuruz.'],
  ['işitme', 'kulak', 'sesleri algılarız', 'Kulağımızı korumak için yüksek sesle müzik dinlemeyiz.'],
  ['koklama', 'burun', 'kokuları algılarız', 'Burnumuzu temiz tutar, içine cisim sokmayız.'],
  ['tatma', 'dil', 'tatlı, tuzlu, ekşi ve acı tatları algılarız', 'Dilimizi korumak için çok sıcak yiyecekleri yemeyiz.'],
  ['dokunma', 'deri', 'sıcak, soğuk, sert, yumuşak ve pürüzlü olanı algılarız', 'Derimizi korumak için sıcak yüzeylere dokunmayız.']
];
const DUYU_DURUM = [
  ['Gökkuşağının renklerini fark etmek', 'görme', 'göz'],
  ['Zilin sesini duymak', 'işitme', 'kulak'],
  ['Fırından gelen ekmek kokusunu almak', 'koklama', 'burun'],
  ['Limonun ekşi olduğunu anlamak', 'tatma', 'dil'],
  ['Suyun soğuk olduğunu hissetmek', 'dokunma', 'deri'],
  ['Kedinin tüyünün yumuşaklığını anlamak', 'dokunma', 'deri'],
  ['Çiçeğin kokusunu almak', 'koklama', 'burun'],
  ['Uzaktaki arkadaşını tanımak', 'görme', 'göz'],
  ['Kuş cıvıltısını fark etmek', 'işitme', 'kulak'],
  ['Çorbanın tuzlu olduğunu anlamak', 'tatma', 'dil']
];
turEkle('fduOrgan', 'F.3.2.1', function (r) {
  const x = r.pick(DUYU), s = secenekKur(r, x[1], DUYU.filter(function (y) { return y !== x; }).map(function (y) { return y[1]; }));
  return { q: '"' + x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + '" duyusunun organı hangisidir?', gk: 'fdu|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' duyusunun organı ' + trDir(x[1]) + '; onunla ' + x[2] + '.' };
});
turEkle('fduNe', 'F.3.2.1', function (r) {
  const x = r.pick(DUYU), s = secenekKur(r, x[2], DUYU.filter(function (y) { return y !== x; }).map(function (y) { return y[2]; }));
  return { q: '"' + x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1) + '" organımızla neyi algılarız?', gk: 'fdun|' + x[1], opts: s.opts, ans: s.ans, why: x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1) + ' organımızla ' + x[2] + '.' };
});
turEkle('fduDurum', 'F.3.2.1', function (r) {
  const x = r.pick(DUYU_DURUM), organMi = r() < 0.5;
  const s = organMi ? secenekKur(r, x[2], DUYU.filter(function (y) { return y[1] !== x[2]; }).map(function (y) { return y[1]; }))
    : secenekKur(r, x[1], DUYU.filter(function (y) { return y[0] !== x[1]; }).map(function (y) { return y[0]; }));
  return { q: '"' + x[0] + '" hangi ' + (organMi ? 'organımızla' : 'duyumuzla') + ' gerçekleşir?', gk: 'fdud|' + x[0] + (organMi ? 'o' : 'd'), opts: s.opts, ans: s.ans,
    why: 'Bu durumda ' + x[1] + ' duyumuzu, yani ' + x[2] + ' organımızı kullanırız.' };
});
turEkle('fduKoru', 'F.3.2.3', function (r) {
  const x = r.pick(DUYU), s = secenekKur(r, x[3], DUYU.filter(function (y) { return y !== x; }).map(function (y) { return y[3]; }));
  return { q: '"' + x[1].charAt(0).toLocaleUpperCase('tr') + x[1].slice(1) + '" organımızı nasıl koruruz?', gk: 'fduk|' + x[1], opts: s.opts, ans: s.ans, why: x[3] };
});

konu({ id: 'f3-2-1', sinif: 3, ders: 'fen', birim: 1, ad: 'Beş duyumuz ve duyu organlarımız', cikti: 'F.3.2.1 · F.3.2.3',
  bolumler: ['Beş duyumuz', 'Hangi duyu çalışıyor?', 'Duyu organlarımızı koruyalım'],
  sahneler: [
    sResim(0, 'Beş duyumuz', [
      ['Merhaba! Çevremizi beş duyumuzla tanırız. Gözümüzle görürüz.', '👁️', 'Görme · göz', 'Işık, renk, şekil'],
      ['Kulağımızla sesleri duyarız.', '👂', 'İşitme · kulak', 'Sesler'],
      ['Burnumuzla kokuları alırız.', '👃', 'Koklama · burun', 'Kokular'],
      ['Dilimizle tatları, derimizle dokunduğumuzu algılarız.', '👅', 'Tatma · dil', 'Tatlı, tuzlu, ekşi, acı']
    ], ['Beş duyumuz çevremizi tanımamızı sağlar.', 'Görme · işitme · koklama · tatma · dokunma']),
    sIki(1, 'Hangi duyu, hangi organ?', 'Duyu', 'Organ', [
      ['Her duyunun bir organı vardır.', null, null, 'Her duyunun bir organı var.'],
      ['Görme.', 0, 'görme'], ['Göz.', 1, 'göz'],
      ['İşitme.', 0, 'işitme'], ['Kulak.', 1, 'kulak'],
      ['Koklama.', 0, 'koklama'], ['Burun.', 1, 'burun'],
      ['Tatma.', 0, 'tatma'], ['Dil.', 1, 'dil'],
      ['Dokunma.', 0, 'dokunma'], ['Deri.', 1, 'deri']
    ], ['Duyu organlarımız bize bilgi taşır.', 'Duyu → organ']),
    sKart(2, 'Duyu organlarımızı koruyalım', [
      ['Göz', 'İyi ışıkta okuruz, ekrana uzun süre bakmayız, düzenli göz kontrolü yaptırırız.'],
      ['Kulak', 'Yüksek sesle müzik dinlemez, kulağımıza cisim sokmayız.'],
      ['Dil, burun ve deri', 'Çok sıcak yiyecek yemez, temiz tutar, sıcak yüzeylere dokunmayız.']
    ], ['Duyu organlarımız olmadan çevremizi tanıyamayız.', 'Koru ki tanıyabilesin.'])
  ],
  dene: DeneEsle(function (r) {
    const l = [];
    l.push({ yonerge: 'Her duyuyu organıyla eşleştir.', ciftler: DUYU.map(function (x) { return [x[0], x[1]]; }).slice(0, 4), tebrik: 'Harika! Duyu organlarını biliyorsun.' });
    l.push({ yonerge: 'Her durumu doğru duyuyla eşleştir.', ciftler: r.shuffle(DUYU_DURUM).slice(0, 4).map(function (x) { return [x[0], x[1]]; }), tebrik: 'Doğru! Hangi duyunun çalıştığını buldun.' });
    l.push({ yonerge: 'Bunları da eşleştir.', ciftler: r.shuffle(DUYU_DURUM).slice(0, 4).map(function (x) { return [x[0], x[2]]; }), tebrik: 'Tebrikler! Beş duyuyu öğrendin.' });
    return l;
  }),
  turler: ['fduOrgan', 'fduNe', 'fduDurum', 'fduKoru', 'fduCift'], bolumTur: [['fduOrgan', 'fduNe'], ['fduDurum'], ['fduKoru', 'fduOrgan']] });

/* duyu örneklerini genişlet (daha çok farklı soru için) */
[['Trafik lambasının kırmızı yandığını fark etmek', 'görme', 'göz'],
 ['Kitaptaki yazıları okumak', 'görme', 'göz'],
 ['Gece yıldızları seyretmek', 'görme', 'göz'],
 ['Annenin sesini tanımak', 'işitme', 'kulak'],
 ['Kapının çaldığını duymak', 'işitme', 'kulak'],
 ['Yağmurun sesini dinlemek', 'işitme', 'kulak'],
 ['Portakalın kokusunu almak', 'koklama', 'burun'],
 ['Yanık kokusunu fark etmek', 'koklama', 'burun'],
 ['Toprağın yağmur sonrası kokusunu almak', 'koklama', 'burun'],
 ['Çayın şekerli olduğunu anlamak', 'tatma', 'dil'],
 ['Zeytinin tuzlu olduğunu anlamak', 'tatma', 'dil'],
 ['Çikolatanın acı mı tatlı mı olduğunu anlamak', 'tatma', 'dil'],
 ['Buzun soğuk olduğunu hissetmek', 'dokunma', 'deri'],
 ['Çarşafın yumuşaklığını hissetmek', 'dokunma', 'deri'],
 ['Zımparanın pürüzlü olduğunu anlamak', 'dokunma', 'deri'],
 ['Bardağın sıcak olduğunu fark etmek', 'dokunma', 'deri'],
 ['Uzaktan gelen arabanın rengini görmek', 'görme', 'göz'],
 ['Kuşun kanat sesini duymak', 'işitme', 'kulak'],
 ['Nane kokusunu almak', 'koklama', 'burun'],
 ['Limonun ekşiliğini tatmak', 'tatma', 'dil']].forEach(function (x) { DUYU_DURUM.push(x); });

turEkle('fduCift', 'F.3.2.1', function (r) {
  const d = r.pick(DUYU), dogru = r.pick(DUYU_DURUM.filter(function (x) { return x[1] === d[0]; }));
  const yanlis = r.shuffle(DUYU_DURUM.filter(function (x) { return x[1] !== d[0]; })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, dogru[0], yanlis);
  return { q: 'Hangisini ' + ({ göz: 'gözümüzle', kulak: 'kulağımızla', burun: 'burnumuzla', dil: 'dilimizle', deri: 'derimizle' }[d[1]] || d[1] + ' organımızla') + ' algılarız?', gk: 'fduc|' + dogru[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: '"' + dogru[0] + '" ' + d[0] + ' duyusuyla, yani ' + d[1] + ' organımızla algılanır.' };
});
