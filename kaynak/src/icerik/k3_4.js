/* ===== 3. sınıf Kur'an Okuma · harfleri büyük puntoyla tanıma ve ayırt etme =====
   Harfler sahnede 158 punto ile gösterilir; anlatım ve sahne düzeni sağdan sola akar. */

const K3_BENZER = [
  ['ب', 'be', 'ت', 'te', 'Noktası altında bir tanedir; te\u2019nin üstünde iki noktadır.'],
  ['ت', 'te', 'ث', 'se', 'Te\u2019nin üstünde iki, se\u2019nin üstünde üç nokta vardır.'],
  ['ج', 'cim', 'ح', 'ha', 'Cim\u2019in içinde nokta vardır; ha\u2019nın noktası yoktur.'],
  ['ح', 'ha', 'خ', 'hı', 'Hı\u2019nın üstünde bir nokta vardır; ha noktasızdır.'],
  ['د', 'dal', 'ذ', 'zel', 'Zel\u2019in üstünde bir nokta vardır; dal noktasızdır.'],
  ['ر', 'ra', 'ز', 'ze', 'Ze\u2019nin üstünde bir nokta vardır; ra noktasızdır.'],
  ['س', 'sin', 'ش', 'şın', 'Şın\u2019ın üstünde üç nokta vardır; sin noktasızdır.'],
  ['ص', 'sad', 'ض', 'dad', 'Dad\u2019ın üstünde bir nokta vardır; sad noktasızdır.'],
  ['ط', 'tı', 'ظ', 'zı', 'Zı\u2019nın üstünde bir nokta vardır; tı noktasızdır.'],
  ['ع', 'ayın', 'غ', 'gayın', 'Gayın\u2019ın üstünde bir nokta vardır; ayın noktasızdır.'],
  ['ف', 'fe', 'ق', 'kaf', 'Fe\u2019nin üstünde bir, kaf\u2019ın üstünde iki nokta vardır.']
];
function k3HarfBul(g) { for (let i = 0; i < AR_HARF.length; i++) if (AR_HARF[i][0] === g) return AR_HARF[i]; return null; }
turEkle('k3Benzer', 'KUR.3.1.3', function (r) {
  const x = r.pick(K3_BENZER), ilk = r() < 0.5;
  const dogru = ilk ? x[1] : x[3], glif = ilk ? x[0] : x[2];
  const yanlis = tekilAl(r.shuffle(AR_HARF.filter(function (h) { return h[1] !== dogru; })).map(function (h) { return h[1]; }), 3);
  const s = secenekKur(r, dogru, yanlis);
  return { q: glif + ' harfinin adı nedir?', gk: 'k3bz|' + glif, opts: s.opts, ans: s.ans, why: x[4] };
});
turEkle('k3BenzerFark', 'KUR.3.1.3', function (r) {
  const x = r.pick(K3_BENZER);
  const yanlis = tekilAl(r.shuffle(K3_BENZER.filter(function (y) { return y[4] !== x[4]; })).map(function (y) { return y[4]; }), 3);
  const s = secenekKur(r, x[4], yanlis);
  return { q: x[0] + ' ile ' + x[2] + ' harfleri arasındaki fark nedir?', gk: 'k3bf|' + x[0] + x[2], opts: s.opts, ans: s.ans,
    why: x[1] + ' ve ' + x[3] + ' harfleri birbirine benzer; farkı noktalarıdır.' };
});
turEkle('k3Bitismez', 'KUR.3.2.1', function (r) {
  const bitismez = ['ا', 'د', 'ذ', 'ر', 'ز', 'و'];
  const bitisen = AR_HARF.filter(function (h) { return bitismez.indexOf(h[0]) < 0; });
  const sor = r() < 0.5;
  if (sor) {
    const dogru = r.pick(bitismez), yanlis = tekilAl(r.shuffle(bitisen).map(function (h) { return h[0]; }), 3);
    const s = secenekKur(r, dogru, yanlis);
    const h = k3HarfBul(dogru);
    return { q: 'Hangi harf kendinden sonraki harfe bitişmez?', gk: 'k3bt|' + dogru, opts: s.opts, ans: s.ans,
      why: (h ? h[1] : dogru) + ' harfi kendinden sonraki harfe bitişmeyen altı harften biridir.' };
  }
  const dogru2 = r.pick(bitisen)[0], yanlis2 = tekilAl(r.shuffle(bitismez), 3);
  const s2 = secenekKur(r, dogru2, yanlis2);
  const h2 = k3HarfBul(dogru2);
  return { q: 'Hangi harf kendinden sonraki harfe bitişir?', gk: 'k3bt2|' + dogru2, opts: s2.opts, ans: s2.ans,
    why: (h2 ? h2[1] : dogru2) + ' harfi sonraki harfe bitişir. Bitişmeyen harfler: elif, dal, zel, ra, ze, vav.' };
});
soruDogruYanlis('k3Dy4', 'KUR.3.1.3', 'Harfleri ayırt etme',
  ['Arap alfabesinde 28 harf vardır.', 'Arapça sağdan sola doğru yazılır ve okunur.',
   'Be harfinin noktası altındadır.', 'Se harfinin üstünde üç nokta vardır.',
   'Elif harfi kendinden sonraki harfe bitişmez.', 'Dal harfi kendinden sonraki harfe bitişmez.',
   'Sad, dad, tı ve zı kalın harflerdendir.', 'Harflerin başta, ortada ve sonda yazılışı farklı olabilir.'],
  [['Arapça soldan sağa yazılır.', 'Arapça sağdan sola doğru yazılır ve okunur.'],
   ['Te harfinin üstünde üç nokta vardır.', 'Te\u2019nin üstünde iki nokta vardır; üç nokta se\u2019dedir.'],
   ['Ha harfinin üstünde bir nokta vardır.', 'Ha noktasızdır; bir nokta hı harfindedir.'],
   ['Bütün harfler sonraki harfe bitişir.', 'Elif, dal, zel, ra, ze ve vav sonraki harfe bitişmez.'],
   ['Harekesiz harf okunamaz diye harf yazılmaz.', 'Harf yazılır; okunabilmesi için hareke konur.']]);
konu({ id: 'k3-6-1', sinif: 3, ders: 'kur', birim: 0, ad: 'Harfleri büyük görelim: elif – cim', cikti: 'KUR.3.1.1',
  bolumler: ['Yazı yönü', 'İlk beş harf', 'Hatırlayalım'],
  turler: ['kHarfAd', 'kHarfSekil', 'k3Dy4'], bolumTur: [['kHarfAd'], ['kHarfAd', 'kHarfSekil'], ['kHarfSekil', 'k3Dy4']],
  sahneler: [
    sKart(0, 'Önce yazı yönü', [
      ['Arapça sağdan sola doğru yazılır ve okunur.', 'Sağdan ← sola'],
      ['Bu yüzden sayfadaki harfler de sağdan sola sıralanır.', 'Harf sırası sağdan sola'],
      ['Kitabın sayfaları da sağdan sola çevrilir.', 'Sayfa yönü sağdan sola'],
      ['Harfleri okurken gözümüz sağdan başlar.', 'Göz sağdan başlar']
    ], ['Arapçada yazı, okuma ve sayfa yönü sağdan soladır.', 'Sağdan sola']),
    sArapHarf(1, 'İlk beş harf', [
      ['Birinci harf: elif. Düz bir çizgi gibidir.', 'ا', 'elif', '1. harf: elif'],
      ['İkinci harf: be. Altında bir nokta vardır.', 'ب', 'be', '2. harf: be'],
      ['Üçüncü harf: te. Üstünde iki nokta vardır.', 'ت', 'te', '3. harf: te'],
      ['Dördüncü harf: se. Üstünde üç nokta vardır.', 'ث', 'se', '4. harf: se'],
      ['Beşinci harf: cim. İçinde bir nokta vardır.', 'ج', 'cim', '5. harf: cim']
    ], ['elif, be, te, se, cim: ilk beş harf.', 'elif · be · te · se · cim']),
    sIki(2, 'Noktası var mı?', 'Noktalı', 'Noktasız', [
      ['Harfleri noktasına göre ayıralım.', null, null, 'Noktalı / noktasız'],
      ['be', 0, 'ب'],
      ['elif', 1, 'ا'],
      ['te', 0, 'ت'],
      ['ha', 1, 'ح'],
      ['se', 0, 'ث'],
      ['ra', 1, 'ر']
    ], ['Bazı harfler noktalı, bazıları noktasızdır.', 'Noktalı · noktasız'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(AR_HARF.slice(0, 10)).slice(0, 5);
    return [{ yonerge: 'Harfi adıyla eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
konu({ id: 'k3-6-2', sinif: 3, ders: 'kur', birim: 0, ad: 'Harfleri büyük görelim: ha – ze', cikti: 'KUR.3.1.1',
  bolumler: ['Altı harf', 'Benzerleri', 'Hatırlayalım'],
  turler: ['kHarfAd', 'kHarfSekil', 'k3Dy4'], bolumTur: [['kHarfAd'], ['kHarfSekil'], ['kHarfAd', 'k3Dy4']],
  sahneler: [
    sArapHarf(0, 'Altı harf', [
      ['Altıncı harf: ha. Boğazdan çıkan ince bir "h" sesidir.', 'ح', 'ha', '6. harf: ha'],
      ['Yedinci harf: hı. Üstünde bir nokta vardır.', 'خ', 'hı', '7. harf: hı'],
      ['Sekizinci harf: dal.', 'د', 'dal', '8. harf: dal'],
      ['Dokuzuncu harf: zel. Üstünde bir nokta vardır.', 'ذ', 'zel', '9. harf: zel'],
      ['Onuncu harf: ra.', 'ر', 'ra', '10. harf: ra'],
      ['On birinci harf: ze. Üstünde bir nokta vardır.', 'ز', 'ze', '11. harf: ze']
    ], ['ha, hı, dal, zel, ra, ze harflerini tanıdık.', 'ha · hı · dal · zel · ra · ze']),
    sKart(1, 'Birbirine benzeyenler', [
      ['ح ile خ: hı\u2019nın üstünde nokta vardır.', 'ح – خ'],
      ['د ile ذ: zel\u2019in üstünde nokta vardır.', 'د – ذ'],
      ['ر ile ز: ze\u2019nin üstünde nokta vardır.', 'ر – ز'],
      ['Nokta, benzer harfleri ayırmamızı sağlar.', 'Noktaya dikkat']
    ], ['Benzer harfleri noktalarından ayırırız.', 'Benzer harfler']),
    sIki(2, 'Hangisi?', 'Noktalı olan', 'Noktasız olan', [
      ['Benzer harf çiftlerini ayıralım.', null, null, 'Nokta farkı'],
      ['hı', 0, 'خ'],
      ['ha', 1, 'ح'],
      ['zel', 0, 'ذ'],
      ['dal', 1, 'د'],
      ['ze', 0, 'ز'],
      ['ra', 1, 'ر']
    ], ['Nokta harfin adını ve sesini değiştirir.', 'Noktalı · noktasız'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(AR_HARF.slice(5, 14)).slice(0, 5);
    return [{ yonerge: 'Harfi adıyla eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
konu({ id: 'k3-6-3', sinif: 3, ders: 'kur', birim: 0, ad: 'Harfleri büyük görelim: sin – fe', cikti: 'KUR.3.1.1',
  bolumler: ['Altı harf', 'Kalın ve ince', 'Hatırlayalım'],
  turler: ['kHarfAd', 'kKalin', 'k3Dy4'], bolumTur: [['kHarfAd'], ['kKalin'], ['kHarfAd', 'k3Dy4']],
  sahneler: [
    sArapHarf(0, 'Altı harf', [
      ['On ikinci harf: sin.', 'س', 'sin', '12. harf: sin'],
      ['On üçüncü harf: şın. Üstünde üç nokta vardır.', 'ش', 'şın', '13. harf: şın'],
      ['On dördüncü harf: sad. Kalın okunur.', 'ص', 'sad', '14. harf: sad'],
      ['On beşinci harf: dad. Kalın okunur.', 'ض', 'dad', '15. harf: dad'],
      ['On altıncı harf: tı. Kalın okunur.', 'ط', 'tı', '16. harf: tı'],
      ['On yedinci harf: zı. Kalın okunur.', 'ظ', 'zı', '17. harf: zı']
    ], ['sin, şın, sad, dad, tı, zı harflerini tanıdık.', 'sin · şın · sad · dad · tı · zı']),
    sIki(1, 'Kalın mı, ince mi?', 'Kalın harf', 'İnce harf', [
      ['Harfleri kalınlık bakımından ayıralım.', null, null, 'Kalın / ince'],
      ['sad', 0, 'ص'],
      ['sin', 1, 'س'],
      ['tı', 0, 'ط'],
      ['te', 1, 'ت'],
      ['dad', 0, 'ض'],
      ['dal', 1, 'د']
    ], ['Kalın harfler ağzı doldurarak okunur.', 'Kalın · ince']),
    sKart(2, 'Hatırlayalım', [
      ['Kalın harfler: sad, dad, tı, zı, kaf, gayın, hı.', 'Kalın harfler'],
      ['İnce harfler ağzın ön kısmından çıkar.', 'İnce harfler'],
      ['Kalınlık, okuyuşu güzelleştirir.', 'Doğru okuyuş'],
      ['Her harfin kendi çıkış yeri vardır.', 'Çıkış yeri']
    ], ['Kalın ve ince harfleri ayırmak doğru okumayı sağlar.', 'Kalın · ince'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(AR_HARF.slice(11, 20)).slice(0, 5);
    return [{ yonerge: 'Harfi adıyla eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
konu({ id: 'k3-6-4', sinif: 3, ders: 'kur', birim: 0, ad: 'Harfleri büyük görelim: kaf – ye', cikti: 'KUR.3.1.1',
  bolumler: ['Son harfler', 'Hepsi bir arada', 'Hatırlayalım'],
  turler: ['kHarfAd', 'kHarfSira', 'k3Dy4'], bolumTur: [['kHarfAd'], ['kHarfSira'], ['kHarfAd', 'k3Dy4']],
  sahneler: [
    sArapHarf(0, 'Son harfler', [
      ['Yirmi birinci harf: kaf. Kalın okunur.', 'ق', 'kaf', '21. harf: kaf'],
      ['Yirmi ikinci harf: kef. İnce okunur.', 'ك', 'kef', '22. harf: kef'],
      ['Yirmi üçüncü harf: lam.', 'ل', 'lam', '23. harf: lam'],
      ['Yirmi dördüncü harf: mim.', 'م', 'mim', '24. harf: mim'],
      ['Yirmi beşinci harf: nun.', 'ن', 'nun', '25. harf: nun'],
      ['Yirmi sekizinci harf: ye.', 'ي', 'ye', '28. harf: ye']
    ], ['kaf, kef, lam, mim, nun ve ye harflerini tanıdık.', 'kaf · kef · lam · mim · nun · ye']),
    sKart(1, 'Hepsi bir arada', [
      ['Alfabede 28 harf vardır.', '28 harf'],
      ['Harfler sırayla ezberlenir.', 'Sıra önemli'],
      ['Her harfin bir adı ve sesi vardır.', 'Ad ve ses'],
      ['Harfler kelimelerde birleşerek yazılır.', 'Birleşme']
    ], ['28 harfi tanıdık; şimdi harekelerle okuyacağız.', '28 harf']),
    sIki(2, 'Kalın mı, ince mi?', 'Kalın harf', 'İnce harf', [
      ['Son harfleri ayıralım.', null, null, 'Kalın / ince'],
      ['kaf', 0, 'ق'],
      ['kef', 1, 'ك'],
      ['gayın', 0, 'غ'],
      ['lam', 1, 'ل'],
      ['hı', 0, 'خ'],
      ['mim', 1, 'م']
    ], ['Kalın harfleri ayırt etmeyi öğrendik.', 'Kalın · ince'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(AR_HARF.slice(19)).slice(0, 5);
    return [{ yonerge: 'Harfi adıyla eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
konu({ id: 'k3-6-5', sinif: 3, ders: 'kur', birim: 0, ad: 'Benzer harfleri ayırt edelim', cikti: 'KUR.3.1.3',
  bolumler: ['Benzer çiftler', 'Nokta farkı', 'Alıştırma'],
  turler: ['k3Benzer', 'k3BenzerFark', 'k3Dy4'], bolumTur: [['k3Benzer'], ['k3BenzerFark'], ['k3Benzer', 'k3Dy4']],
  sahneler: [
    sArapHarf(0, 'Benzer çiftler', [
      ['Be harfinin noktası altında bir tanedir.', 'ب', 'be', 'be: altta bir nokta'],
      ['Te harfinin üstünde iki nokta vardır.', 'ت', 'te', 'te: üstte iki nokta'],
      ['Se harfinin üstünde üç nokta vardır.', 'ث', 'se', 'se: üstte üç nokta'],
      ['Nun harfinin üstünde bir nokta vardır.', 'ن', 'nun', 'nun: üstte bir nokta']
    ], ['Benzer harfleri noktalarından ayırırız.', 'Nokta farkı']),
    sKart(1, 'Nokta farkı', [
      ['ج içinde nokta vardır, ح noktasızdır.', 'ج – ح'],
      ['ص noktasızdır, ض üstünde bir nokta taşır.', 'ص – ض'],
      ['ع noktasızdır, غ üstünde bir nokta taşır.', 'ع – غ'],
      ['ف üstünde bir, ق üstünde iki nokta vardır.', 'ف – ق']
    ], ['Nokta sayısı ve yeri harfi değiştirir.', 'Benzer harfler']),
    sIki(2, 'Hangi harf?', 'Noktası üstte', 'Noktası altta', [
      ['Harfleri noktasının yerine göre ayıralım.', null, null, 'Üstte / altta'],
      ['te', 0, 'ت'],
      ['be', 1, 'ب'],
      ['se', 0, 'ث'],
      ['ye', 1, 'ي'],
      ['nun', 0, 'ن'],
      ['cim', 1, 'ج']
    ], ['Noktanın yeri de harfi belirler.', 'Nokta yeri'])
  ],
  dene: DeneSecim(function (r) {
    const l = r.shuffle(K3_BENZER).slice(0, 4);
    return l.map(function (x) {
      return { yonerge: x[0] + ' harfinin adı nedir?', secenekler: r.shuffle([x[1], x[3], 'lam']), dogru: x[1], neden: x[4] };
    });
  })
});
konu({ id: 'k3-6-6', sinif: 3, ders: 'kur', birim: 1, ad: 'Bitişen ve bitişmeyen harfler', cikti: 'KUR.3.2.1',
  bolumler: ['Bitişme nedir', 'Bitişmeyen altı harf', 'Alıştırma'],
  turler: ['k3Bitismez', 'k3Dy4'], bolumTur: [['k3Bitismez'], ['k3Bitismez'], ['k3Bitismez', 'k3Dy4']],
  sahneler: [
    sKart(0, 'Bitişme nedir', [
      ['Arapçada harfler kelimede birbirine bitişerek yazılır.', 'Harfler bitişir'],
      ['Bitişince harfin biçimi kısalır.', 'Biçim değişir'],
      ['Harf başta, ortada ve sonda farklı yazılabilir.', 'Başta · ortada · sonda'],
      ['Altı harf ise kendinden sonrakine bitişmez.', 'Altı harf ayrı kalır']
    ], ['Harfler bitişir; altı harf sonrakine bitişmez.', 'Bitişme']),
    sArapHarf(1, 'Bitişmeyen altı harf', [
      ['Elif sonraki harfe bitişmez.', 'ا', 'elif', 'elif'],
      ['Dal sonraki harfe bitişmez.', 'د', 'dal', 'dal'],
      ['Zel sonraki harfe bitişmez.', 'ذ', 'zel', 'zel'],
      ['Ra sonraki harfe bitişmez.', 'ر', 'ra', 'ra'],
      ['Ze sonraki harfe bitişmez.', 'ز', 'ze', 'ze'],
      ['Vav sonraki harfe bitişmez.', 'و', 'vav', 'vav']
    ], ['Bitişmeyen harfler: elif, dal, zel, ra, ze, vav.', 'Altı harf']),
    sIki(2, 'Bitişir mi?', 'Sonrakine bitişmez', 'Sonrakine bitişir', [
      ['Harfleri ayıralım.', null, null, 'Bitişir / bitişmez'],
      ['elif', 0, 'ا'],
      ['be', 1, 'ب'],
      ['dal', 0, 'د'],
      ['sin', 1, 'س'],
      ['ra', 0, 'ر'],
      ['mim', 1, 'م']
    ], ['Bu altı harften sonra yeni harf ayrı yazılır.', 'Bitişme kuralı'])
  ],
  dene: DeneSinifla(function (r) {
    const bitismez = ['ا', 'د', 'ذ', 'ر', 'ز', 'و'];
    const tur = function () {
      const l = [];
      r.shuffle(bitismez).slice(0, 3).forEach(function (g) { const h = k3HarfBul(g); l.push({ ad: h ? h[1] : g, grup: 0, neden: (h ? h[1] : g) + ' harfi sonraki harfe bitişmez.' }); });
      r.shuffle(AR_HARF.filter(function (h) { return bitismez.indexOf(h[0]) < 0; })).slice(0, 3).forEach(function (h) { l.push({ ad: h[1], grup: 1, neden: h[1] + ' harfi sonraki harfe bitişir.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Harfleri ayır.', gruplar: ['Bitişmez', 'Bitişir'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Bitişmez', 'Bitişir'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Bitişmez', 'Bitişir'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
