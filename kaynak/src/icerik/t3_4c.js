/* ===== 3. sınıf Türkçe · 4. Tema (3): cümlede anlam (olumlu, olumsuz, soru); "mi" ve "ki" yazımı =====
   Program: T.D.3.4, T.Y.3.3 */

/* ---------- t3-4-5 Cümlede anlam: olumlu, olumsuz, soru ---------- */
/* [olumlu, olumsuz, soru] — aynı düşüncenin üç biçimi */
const CUMLE_UC = [
  ['Ali kitabını okudu.', 'Ali kitabını okumadı.', 'Ali kitabını okudu mu?'],
  ['Hava bugün çok güzel.', 'Hava bugün güzel değil.', 'Hava bugün güzel mi?'],
  ['Zeynep ödevini bitirdi.', 'Zeynep ödevini bitirmedi.', 'Zeynep ödevini bitirdi mi?'],
  ['Kardeşim erken uyudu.', 'Kardeşim erken uyumadı.', 'Kardeşim erken uyudu mu?'],
  ['Çiçekler bu sabah açtı.', 'Çiçekler bu sabah açmadı.', 'Çiçekler bu sabah açtı mı?'],
  ['Öğretmenimiz sınıfa geldi.', 'Öğretmenimiz sınıfa gelmedi.', 'Öğretmenimiz sınıfa geldi mi?'],
  ['Sepette elma var.', 'Sepette elma yok.', 'Sepette elma var mı?'],
  ['Bu soruyu anladım.', 'Bu soruyu anlamadım.', 'Bu soruyu anladın mı?'],
  ['Yarın pikniğe gideceğiz.', 'Yarın pikniğe gitmeyeceğiz.', 'Yarın pikniğe gidecek miyiz?'],
  ['Kedimiz süt içiyor.', 'Kedimiz süt içmiyor.', 'Kedimiz süt içiyor mu?'],
  ['Defterimi çantama koydum.', 'Defterimi çantama koymadım.', 'Defterimi çantama koydum mu?'],
  ['Dedem her sabah yürüyor.', 'Dedem her sabah yürümüyor.', 'Dedem her sabah yürüyor mu?'],
  ['Bu kitap çok ilgi çekici.', 'Bu kitap ilgi çekici değil.', 'Bu kitap ilgi çekici mi?'],
  ['Arkadaşım bana yardım etti.', 'Arkadaşım bana yardım etmedi.', 'Arkadaşım bana yardım etti mi?'],
  ['Pazar günü kütüphane açık.', 'Pazar günü kütüphane açık değil.', 'Pazar günü kütüphane açık mı?'],
  ['Yağmur yağmaya başladı.', 'Yağmur yağmaya başlamadı.', 'Yağmur yağmaya başladı mı?'],
  ['Annem börek yaptı.', 'Annem börek yapmadı.', 'Annem börek yaptı mı?'],
  ['Bisikletimin lastiği patladı.', 'Bisikletimin lastiği patlamadı.', 'Bisikletimin lastiği patladı mı?'],
  ['Sınıfımız çok temiz.', 'Sınıfımız temiz değil.', 'Sınıfımız temiz mi?'],
  ['Kuşlar güneye göç etti.', 'Kuşlar güneye göç etmedi.', 'Kuşlar güneye göç etti mi?']
];
const CUMLE_AD = ['olumlu cümle', 'olumsuz cümle', 'soru cümlesi'];
turEkle('tcaTur', 'T.D.3.4', function (r) {
  const x = r.pick(CUMLE_UC), i = r.int(0, 2);
  const s = secenekKur(r, CUMLE_AD[i], CUMLE_AD.filter(function (a, j) { return j !== i; }).concat(['ünlem cümlesi']));
  return { q: '"' + x[i] + '" cümlesi nasıl bir cümledir?', gk: 'tca|' + x[0] + i, opts: s.opts, ans: s.ans,
    why: i === 0 ? 'Bir işin yapıldığını ya da bir durumun var olduğunu bildiriyor: olumlu cümledir.' : i === 1 ? 'Bir işin yapılmadığını ya da bir durumun olmadığını bildiriyor: olumsuz cümledir. "' + (x[1].indexOf('değil') > 0 ? 'değil' : 'me/ma eki') + '" olumsuzluk katıyor.' : 'Bir şey soruluyor ve sonunda soru işareti var: soru cümlesidir.' };
});
turEkle('tcaCevir', 'T.D.3.4', function (r) {
  const x = r.pick(CUMLE_UC), k = r.int(0, 2); let h = r.int(0, 2); if (h === k) h = (k + 1) % 3;
  const s = secenekKur(r, x[h], [x[k], x[(h + 1) % 3], x[(h + 2) % 3]].filter(function (y, i, a) { return y !== x[h] && a.indexOf(y) === i; }));
  return { q: '"' + x[k] + '" cümlesinin ' + CUMLE_AD[h] + ' biçimi hangisidir?', gk: 'tcc|' + x[0] + k + h, opts: s.opts, ans: s.ans, why: CUMLE_AD[h] + ': ' + x[h] };
});
turEkle('tcaIsaret', 'T.Y.3.3', function (r) {
  const x = r.pick(CUMLE_UC), soru = r() < 0.5, c = soru ? x[2] : x[r.int(0, 1)];
  const s = secenekKur(r, soru ? 'soru işareti (?)' : 'nokta (.)', soru ? ['nokta (.)', 'ünlem (!)', 'virgül (,)'] : ['soru işareti (?)', 'ünlem (!)', 'iki nokta (:)']);
  return { q: '"' + c.slice(0, -1) + '" cümlesinin sonuna hangi noktalama işareti gelmelidir?', gk: 'tci|' + x[0] + (soru ? 's' : 'd'), opts: s.opts, ans: s.ans,
    why: soru ? 'Cümlede bir şey soruluyor; sonuna soru işareti konur.' : 'Cümle bir yargı bildiriyor ve tamamlanmış; sonuna nokta konur.' };
});

konu({ id: 't3-4-5', sinif: 3, ders: 'tur', birim: 3, ad: 'Cümlede anlam: olumlu, olumsuz, soru', cikti: 'T.D.3.4 · T.Y.3.3',
  bolumler: ['Üç tür cümle', 'Olumsuz nasıl yapılır?', 'Soru cümlesi'],
  sahneler: [
    sIki(0, 'Aynı düşünce, üç biçim', 'Cümle', 'Türü', [
      ['Merhaba! Aynı düşünceyi üç farklı biçimde söyleyebiliriz.', null, null, 'Merhaba! Cümleler olumlu, olumsuz ya da soru olabilir.'],
      ['Ali kitabını okudu.', 0, 'Ali kitabını okudu.'],
      ['Bu bir olumlu cümledir; iş yapılmıştır.', 1, 'olumlu'],
      ['Ali kitabını okumadı.', 0, 'Ali kitabını okumadı.'],
      ['Bu bir olumsuz cümledir; iş yapılmamıştır.', 1, 'olumsuz'],
      ['Ali kitabını okudu mu?', 0, 'Ali kitabını okudu mu?'],
      ['Bu bir soru cümlesidir; bir şey soruluyor.', 1, 'soru']
    ], ['Olumlu, olumsuz ve soru: üç cümle türü.', 'Olumlu · Olumsuz · Soru']),
    sOrnek(1, 'Olumsuzluk nasıl katılır?', [
      ['Fiile "-me" ya da "-ma" eki getiririz.', 'oku*du* → oku*ma*dı', '-me / -ma eki'],
      ['Bazı cümlelerde "değil" sözcüğünü kullanırız.', 'Hava güzel. → Hava güzel *değil*.', '"değil" sözcüğü'],
      ['"Var" sözcüğünün olumsuzu "yok"tur.', 'Sepette elma *var*. → Sepette elma *yok*.', 'var → yok'],
      ['Olumsuz cümle, işin yapılmadığını bildirir.', 'Zeynep ödevini bitir*me*di.', 'Yapılmadı']
    ], ['Olumsuzluk: -me/-ma eki, "değil" ya da "yok".', '-me/-ma · değil · yok']),
    sKart(2, 'Soru cümlesi', [
      ['Nasıl yapılır?', 'Cümleye "mi, mı, mu, mü" soru eki ya da soru sözcüğü ekleriz.'],
      ['Soru sözcükleri', 'kim, ne, nerede, ne zaman, nasıl, kaç, hangi, niçin.'],
      ['Noktalama', 'Soru cümlesinin sonuna soru işareti (?) konur.']
    ], ['Soru cümlesi soru işaretiyle biter.', 'Soru cümlesi → ?'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [], se = r.shuffle(CUMLE_UC).slice(0, 6);
      se.forEach(function (x, i) {
        const k = i % 3;
        l.push({ ad: x[k], grup: k, neden: k === 0 ? 'İşin yapıldığını bildiriyor: olumlu cümle.' : k === 1 ? 'İşin yapılmadığını bildiriyor: olumsuz cümle.' : 'Bir şey soruyor ve soru işaretiyle bitiyor: soru cümlesi.' });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Cümleleri türlerine göre ayır. İş yapılmış mı, yapılmamış mı, yoksa soruluyor mu?', gruplar: ['Olumlu', 'Olumsuz', 'Soru'], genis: true, ogeler: tur(), tebrik: 'Harika! Cümle türlerini ayırt ediyorsun.' },
      { yonerge: 'Bir tur daha. "-me/-ma", "değil", "yok" varsa olumsuzdur.', gruplar: ['Olumlu', 'Olumsuz', 'Soru'], genis: true, ogeler: tur(), tebrik: 'Doğru! Olumsuzluk işaretlerini buldun.' },
      { yonerge: 'Son tur. Soru işareti olan cümleler soru cümlesidir.', gruplar: ['Olumlu', 'Olumsuz', 'Soru'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Üç türü de öğrendin.' }
    ];
  }),
  turler: ['tcaTur', 'tcaCevir', 'tcaIsaret'], bolumTur: [['tcaTur'], ['tcaCevir'], ['tcaIsaret', 'tcaTur']] });

/* ---------- t3-4-6 "mi" ve "ki" yazımı ---------- */
const MI_FIIL = [['geldi', 'mi'], ['gitti', 'mi'], ['okudu', 'mu'], ['yazdı', 'mı'], ['buldu', 'mu'], ['gördü', 'mü'], ['anladı', 'mı'], ['bitirdi', 'mi'], ['uyudu', 'mu'], ['güldü', 'mü'], ['başladı', 'mı'], ['duydu', 'mu']];
const KI_BAGLAC = [
  ['Duydum ki kardeşin okulu birincilikle bitirmiş.', 'bağlaç', 'Cümleleri birbirine bağlıyor; ayrı yazılır.'],
  ['Öyle yoruldum ki hemen uyudum.', 'bağlaç', 'İki cümleyi bağlıyor; ayrı yazılır.'],
  ['Bilmiyordum ki bugün tatil.', 'bağlaç', 'Cümleleri bağlıyor; ayrı yazılır.'],
  ['Masadaki kitap senin mi?', 'ek', '"Masada olan" demek; sözcüğe bitişik yazılır.'],
  ['Sabahki dersimiz matematikti.', 'ek', '"Sabah olan" demek; bitişik yazılır.'],
  ['Elindeki çanta çok güzel.', 'ek', '"Elinde olan" demek; bitişik yazılır.'],
  ['Akşamki maçı izledin mi?', 'ek', '"Akşam olan" demek; bitişik yazılır.'],
  ['Söyledim ki beni dinlemedi.', 'bağlaç', 'Cümleleri bağlıyor; ayrı yazılır.'],
  ['Bahçedeki çiçekler açmış.', 'ek', '"Bahçede olan" demek; bitişik yazılır.'],
  ['Öyle sevindim ki anlatamam.', 'bağlaç', 'İki cümleyi bağlıyor; ayrı yazılır.'],
  ['Dünkü yağmur toprağı ıslattı.', 'ek', '"Dün olan" demek; bitişik yazılır.'],
  ['Baktım ki kimse kalmamış.', 'bağlaç', 'Cümleleri bağlıyor; ayrı yazılır.']
];
turEkle('tmiAyri', 'T.Y.3.3', function (r) {
  const f = r.pick(MI_FIIL), ad = r.pick(TR_ADLAR);
  const dogru = ad + ' ' + f[0] + ' ' + f[1] + '?', yanlis = [ad + ' ' + f[0] + f[1] + '?', ad + ' ' + f[0] + '\'' + f[1] + '?', ad + ' ' + f[0] + ' ' + f[1] + '.'];
  const s = secenekKur(r, dogru, yanlis);
  return { q: 'Hangi cümle doğru yazılmıştır?', gk: 'tmi|' + f[0] + ad, opts: s.opts, ans: s.ans,
    why: 'Soru eki "' + f[1] + '" her zaman ayrı yazılır ve kesme işaretiyle ayrılmaz. Soru cümlesi soru işaretiyle biter.' };
});
turEkle('tmiUyum', 'T.Y.3.3', function (r) {
  const f = r.pick(MI_FIIL), ad = r.pick(TR_ADLAR);
  const s = secenekKur(r, f[1], ['mi', 'mı', 'mu', 'mü'].filter(function (x) { return x !== f[1]; }));
  return { q: '"' + ad + ' ' + f[0] + ' ____?" cümlesinde boşluğa hangi soru eki gelmelidir?', gk: 'tmu|' + f[0], opts: s.opts, ans: s.ans,
    why: '"' + f[0] + '" sözcüğünün son ünlüsü "' + trSonUnlu(f[0]) + '". Soru eki bu ünlüye uyar: ' + f[1] };
});
turEkle('tkiTur', 'T.Y.3.3', function (r) {
  const x = r.pick(KI_BAGLAC);
  const s = secenekKur(r, x[1] === 'bağlaç' ? 'Ayrı yazılır; bağlaçtır.' : 'Bitişik yazılır; ektir.', x[1] === 'bağlaç' ? ['Bitişik yazılır; ektir.', 'Kesme işaretiyle ayrılır.', 'Büyük harfle yazılır.'] : ['Ayrı yazılır; bağlaçtır.', 'Kesme işaretiyle ayrılır.', 'Hiç yazılmaz.']);
  return { q: '"' + x[0] + '" cümlesindeki "ki" nasıl yazılır?', gk: 'tki|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
soruDogruYanlis('tmkBilgi', 'T.Y.3.3', 'Soru eki "mi" ve "ki"',
  ['Soru eki "mi, mı, mu, mü" her zaman ayrı yazılır.', 'Soru eki kendinden önceki sözcüğün son ünlüsüne uyar.', 'Bağlaç olan "ki" ayrı yazılır.', 'Sözcüğe "-de olan" anlamı katan "-ki" bitişik yazılır.', 'Soru cümlesinin sonuna soru işareti konur.'],
  [['Soru eki kendinden önceki sözcüğe bitişik yazılır.', 'Soru eki her zaman ayrı yazılır: geldi mi?'],
   ['Soru eki kesme işaretiyle ayrılır.', 'Soru eki ayrı yazılır, kesme işareti kullanılmaz.'],
   ['Bütün "ki"ler bitişik yazılır.', 'Bağlaç olan "ki" ayrı, ek olan "-ki" bitişik yazılır.'],
   ['Soru cümlesinin sonuna nokta konur.', 'Soru cümlesinin sonuna soru işareti konur.']]);

konu({ id: 't3-4-6', sinif: 3, ders: 'tur', birim: 3, ad: 'Soru eki "mi" ve "ki" yazımı', cikti: 'T.Y.3.3',
  bolumler: ['Soru eki ayrı yazılır', 'Hangi biçim gelir?', '"ki" nasıl yazılır?'],
  sahneler: [
    sOrnek(0, 'Soru eki her zaman ayrı', [
      ['Soru eki "mi, mı, mu, mü" kendinden önceki sözcükten ayrı yazılır.', 'Geldi *mi*? ✓ · Geldimi? ✗', 'Her zaman ayrı'],
      ['Kesme işaretiyle de ayrılmaz.', 'Okudu *mu*? ✓ · Okudu\'mu? ✗', 'Kesme yok'],
      ['Soru cümlesinin sonuna soru işareti konur.', 'Zeynep ödevini bitirdi *mi*?', 'Sonunda ?'],
      ['Kendisinden sonra ek alabilir, yine ayrı yazılır.', 'Gidecek *miyiz*?', 'Ek alsa da ayrı']
    ], ['Soru eki her zaman ayrı yazılır.', 'Soru eki → ayrı']),
    sIki(1, 'Soru eki ünlüye uyar', 'Son ünlü', 'Soru eki', [
      ['Soru eki, kendinden önceki sözcüğün son ünlüsüne uyar.', null, null, 'Soru eki son ünlüye uyar.'],
      ['Geldi: son ünlü i.', 0, 'i (geldi)'],
      ['mi: Geldi mi?', 1, 'mi'],
      ['Yazdı: son ünlü ı.', 0, 'ı (yazdı)'],
      ['mı: Yazdı mı?', 1, 'mı'],
      ['Okudu: son ünlü u.', 0, 'u (okudu)'],
      ['mu: Okudu mu?', 1, 'mu'],
      ['Gördü: son ünlü ü.', 0, 'ü (gördü)'],
      ['mü: Gördü mü?', 1, 'mü']
    ], ['i→mi, ı→mı, u→mu, ü→mü.', 'i·ı·u·ü → mi·mı·mu·mü']),
    sKart(2, '"ki" iki türlüdür', [
      ['Bağlaç olan "ki"', 'İki cümleyi birbirine bağlar, ayrı yazılır: "Duydum ki gelmiş."'],
      ['Ek olan "-ki"', 'Sözcüğe "-de olan" anlamı katar, bitişik yazılır: "masadaki kitap".'],
      ['Nasıl ayırırız?', 'Yerine "olan" koyabiliyorsak ektir, bitişik yazılır.']
    ], ['Bağlaç ayrı, ek bitişik yazılır.', 'Duydum ki ✓ · masadaki ✓'])
  ],
  dene: DeneSecim(function (r) {
    const l = [];
    for (let t = 0; t < 4; t++) {
      if (t % 2 === 0) {
        const f = r.pick(MI_FIIL), ad = r.pick(TR_ADLAR), s = secenekKur(r, f[1], ['mi', 'mı', 'mu', 'mü'].filter(function (x) { return x !== f[1]; }));
        l.push({ yonerge: 'Boşluğa hangi soru eki gelmelidir?', soru: ad + ' ' + f[0] + ' ____?', secenekler: s.opts, dogru: s.ans, ipucu: '"' + f[0] + '" sözcüğünün son ünlüsüne bak: ' + trSonUnlu(f[0]) });
      } else {
        const x = r.pick(KI_BAGLAC), d = x[1] === 'bağlaç' ? 'Ayrı yazılır' : 'Bitişik yazılır';
        const s = secenekKur(r, d, [d === 'Ayrı yazılır' ? 'Bitişik yazılır' : 'Ayrı yazılır', 'Kesme işaretiyle ayrılır']);
        l.push({ yonerge: 'Bu cümledeki "ki" nasıl yazılır?', soru: x[0], secenekler: s.opts, dogru: s.ans, ipucu: 'Yerine "olan" koyabiliyor musun? Koyabiliyorsan bitişik yazılır.' });
      }
    }
    return l;
  }),
  turler: ['tmiAyri', 'tmiUyum', 'tkiTur', 'tmkBilgi'], bolumTur: [['tmiAyri', 'tmkBilgi'], ['tmiUyum'], ['tkiTur', 'tmkBilgi']] });
