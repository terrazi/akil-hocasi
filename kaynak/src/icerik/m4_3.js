/* ===== 4. sınıf Matematik · 4. Ünite: Kesirler ===== */
function ebob(a, b) { while (b) { const t = b; b = a % b; a = t; } return a; }
function kesirYaz(p, q) { return p + '/' + q; }

turEkle('m4KesirKarsi', 'MAT.4.4.1', function (r) {
  const q = r.pick([2, 3, 4, 5, 6, 8, 10, 12]), a = r.int(1, q - 1), b = r.int(1, q - 1);
  if (a === b) return { q: kesirYaz(a, q) + ' ile ' + kesirYaz(b, q) + ' kesirleri nasıldır?', gk: 'm4kk|esit' + q + a,
    opts: ['Eşittir', 'Birincisi büyüktür', 'İkincisi büyüktür', 'Karşılaştırılamaz'], ans: 0, why: 'Paydaları ve payları aynı olan kesirler eşittir.' };
  const dogru = a > b ? kesirYaz(a, q) : kesirYaz(b, q);
  const s = secenekKur(r, dogru, [a > b ? kesirYaz(b, q) : kesirYaz(a, q), kesirYaz(q, q), kesirYaz(1, q)].filter(function (x) { return x !== dogru; }).slice(0, 3));
  return { q: 'Paydaları eşit olan ' + kesirYaz(a, q) + ' ve ' + kesirYaz(b, q) + ' kesirlerinden hangisi daha büyüktür?',
    gk: 'm4kk|' + q + '|' + a + '|' + b, opts: s.opts, ans: s.ans,
    why: 'Paydaları eşit kesirlerde payı büyük olan kesir büyüktür: ' + dogru + '.' };
});
turEkle('m4KesirPayda', 'MAT.4.4.1', function (r) {
  const p = r.int(1, 5), q1 = r.pick([3, 4, 5, 6, 8]), q2 = r.pick([3, 4, 5, 6, 8, 10, 12].filter(function (x) { return x !== q1; }));
  const kq = Math.min(q1, q2), dogru = kesirYaz(p, kq);
  if (p >= kq) return { q: '1/4 ile 1/8 kesirlerinden hangisi büyüktür?', gk: 'm4kp|sabit', opts: ['1/4', '1/8', 'Eşittir', '1/2'], ans: 0,
    why: 'Payları eşit kesirlerde paydası küçük olan kesir daha büyüktür: 1/4 > 1/8.' };
  const s = secenekKur(r, dogru, [kesirYaz(p, Math.max(q1, q2)), kesirYaz(p, kq + 1), kesirYaz(p + 1, kq)].filter(function (x) { return x !== dogru; }).slice(0, 3));
  return { q: 'Payları eşit olan ' + kesirYaz(p, q1) + ' ve ' + kesirYaz(p, q2) + ' kesirlerinden hangisi daha büyüktür?',
    gk: 'm4kp|' + p + '|' + q1 + '|' + q2, opts: s.opts, ans: s.ans,
    why: 'Payları eşit kesirlerde paydası küçük olan büyüktür: ' + dogru + '.' };
});
turEkle('m4Denk', 'MAT.4.4.2', function (r) {
  const q = r.pick([2, 3, 4, 5, 6]), p = r.int(1, q - 1), k = r.int(2, 5);
  const dogru = kesirYaz(p * k, q * k);
  const s = secenekKur(r, dogru, tekilAl([kesirYaz(p * k, q), kesirYaz(p, q * k), kesirYaz(p + k, q + k), kesirYaz(p * k + 1, q * k)], 3));
  return { q: kesirYaz(p, q) + ' kesrine denk olan kesir hangisidir?', gk: 'm4d|' + p + '|' + q + '|' + k, opts: s.opts, ans: s.ans,
    why: 'Pay ve paydayı aynı sayıyla (' + k + ') çarparsak denk kesir elde ederiz: ' + kesirYaz(p, q) + ' = ' + dogru + '.' };
});
turEkle('m4KesirTopla', 'MAT.4.4.3', function (r) {
  const q = r.pick([4, 5, 6, 7, 8, 9, 10, 12]), a = r.int(1, q - 2), b = r.int(1, q - a - 1);
  const dogru = kesirYaz(a + b, q);
  const s = secenekKur(r, dogru, tekilAl([kesirYaz(a + b, q + q), kesirYaz(a * b, q), kesirYaz(a + b + 1, q)], 3));
  return { q: kesirYaz(a, q) + ' + ' + kesirYaz(b, q) + ' = ?', gk: 'm4kt|' + a + '|' + b + '|' + q, opts: s.opts, ans: s.ans,
    why: 'Paydaları eşit kesirlerde paylar toplanır, payda aynı kalır: ' + (a + b) + '/' + q + '.' };
});
turEkle('m4KesirCikar', 'MAT.4.4.3', function (r) {
  const q = r.pick([4, 5, 6, 7, 8, 9, 10, 12]), a = r.int(2, q - 1), b = r.int(1, a - 1);
  const dogru = kesirYaz(a - b, q);
  const s = secenekKur(r, dogru, tekilAl([kesirYaz(a - b, q - b), kesirYaz(a + b, q), kesirYaz(a - b + 1, q)], 3));
  return { q: kesirYaz(a, q) + ' - ' + kesirYaz(b, q) + ' = ?', gk: 'm4kc|' + a + '|' + b + '|' + q, opts: s.opts, ans: s.ans,
    why: 'Paydaları eşit kesirlerde paylar çıkarılır, payda aynı kalır: ' + (a - b) + '/' + q + '.' };
});
turEkle('m4KesirTur', 'MAT.4.4.4', function (r) {
  const tam = r() < 0.4;
  const q = r.pick([3, 4, 5, 6, 8]), p = tam ? r.int(q, q * 3) : r.int(1, q - 1);
  const dogru = p < q ? 'basit kesir' : p === q ? 'tam sayıya eşit' : 'bileşik kesir';
  const s = secenekKur(r, dogru, ['basit kesir', 'bileşik kesir', 'tam sayıya eşit', 'birim kesir'].filter(function (x) { return x !== dogru; }).slice(0, 3));
  return { q: kesirYaz(p, q) + ' kesri hangi türdendir?', gk: 'm4ktr|' + p + '|' + q, opts: s.opts, ans: s.ans,
    why: 'Payı paydasından küçük olan basit, büyük olan bileşik kesirdir. ' + kesirYaz(p, q) + ' bir ' + dogru + '.' };
});
turEkle('m4KesirProblem', 'MAT.4.4.5', function (r) {
  const q = r.pick([4, 5, 6, 8, 10]), p = r.int(1, q - 1), toplam = q * r.int(3, 12), pay = toplam / q * p;
  const nesne = r.pick(M4_NESNE), ad = r.pick(M4_AD);
  const s = secenekKur(r, String(pay), tekilAl([String(pay + toplam / q), String(toplam - pay), String(toplam / q)], 3));
  return { q: ad + '\u2019' + trEk(ad, 'in') + ' ' + toplam + ' ' + nesne[1] + ' var. Bunların ' + kesirYaz(p, q) + '\u2019' + ekIyelikBel(q) + ' kardeşine verdi. Kaç ' + nesne[0] + ' vermiştir?',
    gk: 'm4kpr|' + toplam + '|' + p + '|' + q, opts: s.opts, ans: s.ans, uzun: true,
    why: 'Önce bir parçayı buluruz: ' + toplam + ' ÷ ' + q + ' = ' + (toplam / q) + '. Sonra ' + p + ' parça alırız: ' + (toplam / q) + ' × ' + p + ' = ' + pay + '.' };
});
soruDogruYanlis('m4KesirDy', 'MAT.4.4.1', 'Kesirler',
  ['Kesir çizgisinin üstündeki sayıya pay denir.', 'Kesir çizgisinin altındaki sayıya payda denir.',
   'Payı paydasından küçük olan kesre basit kesir denir.', 'Paydaları eşit kesirlerde payı büyük olan büyüktür.',
   'Payı 1 olan kesirlere birim kesir denir.', 'Pay ve payda aynı sayıyla çarpılırsa denk kesir elde edilir.'],
  [['Payda, kesir çizgisinin üstündeki sayıdır.', 'Payda kesir çizgisinin ALTINDAKİ sayıdır.'],
   ['Payları eşit kesirlerde paydası büyük olan kesir daha büyüktür.', 'Payları eşitse paydası KÜÇÜK olan kesir büyüktür.'],
   ['Paydaları eşit kesirler toplanırken paydalar da toplanır.', 'Paydalar aynı kalır, yalnız paylar toplanır.'],
   ['Bileşik kesirde pay paydadan küçüktür.', 'Bileşik kesirde pay paydadan büyüktür.']]);

konu({ id: 'm4-4-1', sinif: 4, ders: 'mat', birim: 3, ad: 'Kesirleri karşılaştırma', cikti: 'MAT.4.4.1 · MAT.4.4.4',
  bolumler: ['Pay ve payda', 'Paydaları eşitse', 'Payları eşitse'],
  turler: ['m4KesirKarsi', 'm4KesirPayda', 'm4KesirTur', 'm4KesirDy'],
  bolumTur: [['m4KesirTur', 'm4KesirDy'], ['m4KesirKarsi'], ['m4KesirPayda']],
  sahneler: [
    sResim(0, 'Pay ve payda', [
      ['Merhaba! Bir bütünün eşit parçalarını kesirle gösteririz.', '🍕', 'Kesir', 'Eşit parçalar'],
      ['Kesir çizgisinin üstündeki sayı paydır: alınan parça sayısı.', '⬆️', 'Pay', 'Alınan parça'],
      ['Altındaki sayı paydadır: bütünün kaç eşit parçaya ayrıldığı.', '⬇️', 'Payda', 'Toplam parça'],
      ['3/8 kesrinde bütün 8 parçaya ayrılmış, 3 parça alınmıştır.', '🔢', '3/8', 'Örnek']
    ], ['Pay alınan, payda toplam parça sayısıdır.', 'Pay · payda']),
    sIki(1, 'Hangisi büyük?', 'Paydalar eşit', 'Paylar eşit', [
      ['Kesirleri karşılaştırırken paylara ve paydalara bakarız.', null, null, 'Karşılaştırma'],
      ['3/8 ile 5/8: payı büyük olan 5/8 büyüktür.', 0, '5/8 > 3/8'],
      ['1/4 ile 1/8: paydası küçük olan 1/4 büyüktür.', 1, '1/4 > 1/8'],
      ['2/5 ile 4/5: payı büyük olan 4/5 büyüktür.', 0, '4/5 > 2/5'],
      ['3/4 ile 3/10: paydası küçük olan 3/4 büyüktür.', 1, '3/4 > 3/10'],
      ['7/9 ile 2/9: 7/9 büyüktür.', 0, '7/9 > 2/9'],
      ['5/6 ile 5/12: 5/6 büyüktür.', 1, '5/6 > 5/12']
    ], ['Paydalar eşitse pay, paylar eşitse küçük payda kazanır.', 'Karşılaştırma kuralı']),
    sKart(2, 'Kesir türleri', [
      ['Payı paydasından küçükse basit kesirdir: 3/5', 'Basit kesir'],
      ['Payı paydasından büyükse bileşik kesirdir: 7/5', 'Bileşik kesir'],
      ['Payı 1 olan kesirlere birim kesir denir: 1/4', 'Birim kesir'],
      ['Pay ve payda eşitse kesir 1 bütüne eşittir: 5/5 = 1', 'Bütün']
    ], ['Kesirler türlerine göre adlandırılır.', 'Kesir türleri'])
  ],
  dene: DeneSecim(function (r) {
    return [1, 2, 3, 4, 5].map(function () {
      const q = r.pick([4, 5, 6, 8, 10]), a = r.int(1, q - 1);
      let b = r.int(1, q - 1); if (b === a) b = a === 1 ? a + 1 : a - 1;
      const sec = r.shuffle([kesirYaz(a, q), kesirYaz(b, q)]);
      const dogru = a > b ? kesirYaz(a, q) : kesirYaz(b, q);
      return { yonerge: 'Hangi kesir daha büyüktür?', soru: kesirYaz(a, q) + ' mi, ' + kesirYaz(b, q) + ' mi?', secenekler: sec,
        dogru: sec.indexOf(dogru), ipucu: 'Paydaları eşit; payı büyük olan büyüktür.', tebrik: dogru + ' daha büyüktür.' };
    });
  })
});

konu({ id: 'm4-4-2', sinif: 4, ders: 'mat', birim: 3, ad: 'Denk kesirler', cikti: 'MAT.4.4.2',
  bolumler: ['Denklik nedir?', 'Nasıl bulunur?', 'Örnekler'],
  turler: ['m4Denk', 'm4KesirDy'], bolumTur: [['m4Denk'], ['m4Denk'], ['m4Denk', 'm4KesirDy']],
  sahneler: [
    sResim(0, 'Denk kesirler', [
      ['Merhaba! Aynı büyüklüğü gösteren kesirlere denk kesirler denir.', '🟰', 'Denk kesir', 'Aynı büyüklük'],
      ['Bir pastanın yarısı ile iki çeyreği aynıdır: 1/2 = 2/4.', '🍰', 'Örnek', '1/2 = 2/4'],
      ['Pay ve paydayı aynı sayıyla çarparsak denk kesir buluruz.', '✖️', 'Çarpma', 'Aynı sayıyla'],
      ['Pay ve paydayı aynı sayıya bölersek de denk kesir buluruz.', '➗', 'Bölme', 'Sadeleştirme']
    ], ['Denk kesirler aynı büyüklüğü gösterir.', 'Denklik']),
    sSira(1, 'Nasıl bulunur?', [
      ['Kesri seç: 2/3', '1️⃣', '2/3', 'Başlangıç'],
      ['Pay ve paydayı 2 ile çarp: 4/6', '2️⃣', '4/6', '× 2'],
      ['3 ile çarp: 6/9', '3️⃣', '6/9', '× 3'],
      ['Hepsi birbirine denktir: 2/3 = 4/6 = 6/9', '4️⃣', 'Denk', 'Hepsi eşit']
    ], ['Aynı sayıyla çarparak denk kesir buluruz.', 'Denk kesir bulma']),
    sKart(2, 'Günlük hayatta', [
      ['Yarım ekmek = 1/2, iki çeyrek ekmek = 2/4', 'Ekmek'],
      ['Bir saatin yarısı 30 dakika: 1/2 saat = 30 dk', 'Saat'],
      ['Bir pastanın 4/8\u2019i yarısına eşittir.', 'Pasta'],
      ['Denklik, kesirlerle işlem yapmayı kolaylaştırır.', 'Kolaylık']
    ], ['Denk kesirleri günlük hayatta kullanırız.', 'Denk kesirler'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () {
      const l = [];
      while (l.length < 4) {
        const q = r.pick([2, 3, 4, 5]), p = r.int(1, q - 1), k = r.int(2, 4);
        const sol = kesirYaz(p, q), sag = kesirYaz(p * k, q * k);
        if (!l.filter(function (x) { return x[0] === sol; }).length) l.push([sol, sag]);
      }
      return l;
    };
    return [
      { yonerge: 'Denk kesirleri eşleştir.', ciftler: tur(), tebrik: 'Harika! Denk kesirleri buldun.' },
      { yonerge: 'Bir tur daha eşleştirelim.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'm4-4-3', sinif: 4, ders: 'mat', birim: 3, ad: 'Kesirlerle toplama ve çıkarma', cikti: 'MAT.4.4.3 · MAT.4.4.5',
  bolumler: ['Toplama', 'Çıkarma', 'Problem'],
  turler: ['m4KesirTopla', 'm4KesirCikar', 'm4KesirProblem'],
  bolumTur: [['m4KesirTopla'], ['m4KesirCikar'], ['m4KesirProblem']],
  sahneler: [
    sResim(0, 'Kesirlerle toplama', [
      ['Merhaba! Paydaları eşit kesirleri toplarken yalnız payları toplarız.', '➕', 'Paylar', 'Payları topla'],
      ['Payda aynı kalır: 2/7 + 3/7 = 5/7', '7️⃣', 'Payda aynı', 'Payda değişmez'],
      ['Bir pizzanın 2 dilimi ile 3 dilimi 5 dilim eder.', '🍕', 'Örnek', '2 + 3 = 5 dilim'],
      ['Paydalar eşit olmalı; değilse önce eşitlenir.', '⚖️', 'Eşit payda', 'Şart']
    ], ['Paylar toplanır, payda aynı kalır.', 'Kesir toplama']),
    sSira(1, 'Çıkarma', [
      ['Paydaları eşit kesirlerde payları çıkarırız.', '1️⃣', 'Payları çıkar', 'Payda aynı'],
      ['5/8 - 2/8 = 3/8', '2️⃣', '3/8', 'Sonuç'],
      ['Sonuç yine aynı paydalıdır.', '3️⃣', 'Aynı payda', 'Değişmez'],
      ['Sonucu sadeleştirebiliriz: 4/8 = 1/2', '4️⃣', 'Sadeleştir', 'Daha basit']
    ], ['Paylar çıkarılır, payda aynı kalır.', 'Kesir çıkarma']),
    sKart(2, 'Problem', [
      ['Bir bahçenin 3/8\u2019ine domates, 2/8\u2019ine biber ekildi.', 'Veriler'],
      ['Toplam ekilen alan: 3/8 + 2/8 = 5/8', 'Toplam'],
      ['Boş kalan alan: 8/8 - 5/8 = 3/8', 'Kalan'],
      ['Kesirlerle problem çözmek böyle yapılır.', 'Sonuç']
    ], ['Kesirlerle problem çözebiliriz.', 'Problem'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const q = r.pick([5, 6, 8, 10, 12]), a = r.int(1, q - 2), b = r.int(1, q - a - 1);
      return { yonerge: 'Toplamın payını yaz.', soru: kesirYaz(a, q) + ' + ' + kesirYaz(b, q) + ' = ? / ' + q, cevap: a + b,
        ipucu: 'Yalnız payları topla.', tebrik: kesirYaz(a, q) + ' + ' + kesirYaz(b, q) + ' = ' + kesirYaz(a + b, q) };
    });
  })
});
