/* ===== 3. sınıf Hayat Bilgisi · 6. Ünite: Doğada Hayat ===== */

/* ---------- h3-6-1 Canlıları tanıyalım ve doğayı koruyalım ---------- */
const CANLI_GRUP = [
  ['kedi', 'hayvan', 'memeli'], ['köpek', 'hayvan', 'memeli'], ['inek', 'hayvan', 'memeli'], ['at', 'hayvan', 'memeli'], ['tavşan', 'hayvan', 'memeli'],
  ['serçe', 'hayvan', 'kuş'], ['leylek', 'hayvan', 'kuş'], ['güvercin', 'hayvan', 'kuş'], ['kartal', 'hayvan', 'kuş'],
  ['sazan', 'hayvan', 'balık'], ['hamsi', 'hayvan', 'balık'], ['alabalık', 'hayvan', 'balık'],
  ['kaplumbağa', 'hayvan', 'sürüngen'], ['kertenkele', 'hayvan', 'sürüngen'], ['yılan', 'hayvan', 'sürüngen'],
  ['kurbağa', 'hayvan', 'çift yaşamlı'],
  ['çam', 'bitki', 'ağaç'], ['meşe', 'bitki', 'ağaç'], ['kavak', 'bitki', 'ağaç'], ['zeytin ağacı', 'bitki', 'ağaç'],
  ['papatya', 'bitki', 'çiçek'], ['gül', 'bitki', 'çiçek'], ['lale', 'bitki', 'çiçek'],
  ['buğday', 'bitki', 'tarım bitkisi'], ['domates', 'bitki', 'tarım bitkisi'], ['mısır', 'bitki', 'tarım bitkisi']
];
const CANLI_IHTIYAC = [
  ['su', 'bütün canlılar yaşamak için suya ihtiyaç duyar'],
  ['hava', 'canlılar solunum yapmak için havaya ihtiyaç duyar'],
  ['besin', 'canlılar büyümek ve enerji almak için besine ihtiyaç duyar'],
  ['barınak', 'canlılar korunmak için bir yuvaya ihtiyaç duyar'],
  ['ışık', 'bitkiler besin üretmek için güneş ışığına ihtiyaç duyar']
];
const DOGA_KORUMA = [
  ['Ağaç dikmek', 'ormanlar büyür, hava temizlenir'],
  ['Çöpleri yere atmamak', 'doğa kirlenmez, hayvanlar zarar görmez'],
  ['Atıkları ayrıştırmak', 'kâğıt, plastik ve cam yeniden kullanılır'],
  ['Suyu tasarruflu kullanmak', 'temiz su kaynaklarımız tükenmez'],
  ['Hayvanlara zarar vermemek', 'doğadaki denge korunur'],
  ['Pilleri kutusuna atmak', 'toprak ve su zehirlenmez'],
  ['Kuşlara yem ve su bırakmak', 'kışın hayvanlar beslenebilir'],
  ['Ormanda ateş yakmamak', 'orman yangınları önlenir']
];
turEkle('hcGrup', 'HB.3.6.1', function (r) {
  const x = r.pick(CANLI_GRUP), s = secenekKur(r, x[2], tekilAl(r.shuffle(CANLI_GRUP.filter(function (y) { return y[2] !== x[2]; })).map(function (y) { return y[2]; }), 3));
  return { q: '"' + x[0] + '" hangi canlı grubundadır?', gk: 'hc|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' bir ' + trDir(x[1]) + ' ve ' + x[2] + ' grubundadır.' };
});
turEkle('hcTur', 'HB.3.6.1', function (r) {
  const bitkiMi = r() < 0.5, dogru = r.pick(CANLI_GRUP.filter(function (x) { return (x[1] === 'bitki') === bitkiMi; }))[0];
  const s = secenekKur(r, dogru, r.shuffle(CANLI_GRUP.filter(function (x) { return (x[1] === 'bitki') !== bitkiMi; })).slice(0, 3).map(function (x) { return x[0]; }));
  return { q: 'Hangisi bir ' + (bitkiMi ? 'bitkidir' : 'hayvandır') + '?', gk: 'hct|' + dogru, opts: s.opts, ans: s.ans, why: dogru.charAt(0).toLocaleUpperCase('tr') + dogru.slice(1) + ' bir ' + (bitkiMi ? 'bitkidir' : 'hayvandır') + '.' };
});
turEkle('hcIhtiyac', 'HB.3.6.1', function (r) {
  const x = r.pick(CANLI_IHTIYAC), s = secenekKur(r, x[1], r.shuffle(CANLI_IHTIYAC.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: 'Canlılar için "' + x[0] + '" neden gereklidir?', gk: 'hci|' + x[0], opts: s.opts, ans: s.ans, why: 'Çünkü ' + x[1] + '.' };
});
turEkle('hdkKoru', 'HB.3.6.4', function (r) {
  const x = r.pick(DOGA_KORUMA), s = secenekKur(r, x[1], r.shuffle(DOGA_KORUMA.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: '"' + x[0] + '" doğaya nasıl yardım eder?', gk: 'hdk|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' sayesinde ' + x[1] + '.' };
});
turEkle('hdkSec', 'HB.3.6.4', function (r) {
  const zarar = ['Ormanda ateş yakmak', 'Çöpü dereye atmak', 'Ağaç dallarını kırmak', 'Kuş yuvasını bozmak', 'Pili toprağa gömmek', 'Suyu boşa akıtmak'];
  const iyi = r() < 0.5;
  if (iyi) { const x = r.pick(DOGA_KORUMA), s = secenekKur(r, x[0], r.shuffle(zarar).slice(0, 3)); return { q: 'Hangisi doğayı korur?', gk: 'hdki|' + x[0], opts: s.opts, ans: s.ans, why: '"' + x[0] + '" doğayı korur: ' + x[1] + '.' }; }
  const x = r.pick(zarar), s = secenekKur(r, x, r.shuffle(DOGA_KORUMA).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Hangisi doğaya zarar verir?', gk: 'hdkz|' + x, opts: s.opts, ans: s.ans, why: '"' + x + '" doğaya zarar verir.' };
});

konu({ id: 'h3-6-1', sinif: 3, ders: 'hay', birim: 5, ad: 'Canlılar ve doğayı koruma', cikti: 'HB.3.6.1 · HB.3.6.4',
  bolumler: ['Canlıları tanıyalım', 'Canlıların ihtiyaçları', 'Doğayı koruyalım'],
  sahneler: [
    sResim(0, 'Çevremizdeki canlılar', [
      ['Merhaba! Çevremizde pek çok canlı vardır. Hayvanlar bunlardan biridir.', '🐾', 'Hayvanlar', 'Kedi, kuş, balık…'],
      ['Bitkiler de canlıdır; büyür, çoğalır.', '🌱', 'Bitkiler', 'Ağaç, çiçek, buğday'],
      ['Hayvanlar memeli, kuş, balık, sürüngen gibi gruplara ayrılır.', '🐦', 'Gruplar', 'Memeli, kuş, balık…'],
      ['İnsan da bir canlıdır ve doğanın bir parçasıdır.', '🧒', 'İnsan', 'Doğanın parçası']
    ], ['Canlılar doğar, büyür, çoğalır ve ölür.', 'Doğar · büyür · çoğalır']),
    sSira(1, 'Bütün canlıların ihtiyaçları', [
      ['Bütün canlıların suya ihtiyacı vardır.', '💧', 'Su', 'Susuz yaşanmaz.'],
      ['Solunum için havaya ihtiyaç duyarlar.', '🌬️', 'Hava', 'Solunum için'],
      ['Büyümek ve enerji almak için besine ihtiyaç duyarlar.', '🍎', 'Besin', 'Enerji için'],
      ['Korunmak için bir barınağa ihtiyaç duyarlar.', '🏠', 'Barınak', 'Korunmak için']
    ], ['Su, hava, besin ve barınak: temel ihtiyaçlar.', 'Su · hava · besin · barınak']),
    sKart(2, 'Doğayı korumak elimizde', [
      ['Ağaç dikmek', 'Her dikilen ağaç havayı temizler, toprağı tutar.'],
      ['Atıkları ayrıştırmak', 'Kâğıt, plastik, cam ve pili ayrı kutulara atarız.'],
      ['Canlılara saygı', 'Hayvanlara zarar vermez, yuvalarını bozmayız.']
    ], ['Doğayı korumak hepimizin görevidir.', 'Doğa hepimizin.'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [], gruplar = ['memeli', 'kuş', 'balık', 'bitki'];
      gruplar.forEach(function (g) {
        const havuz = g === 'bitki' ? CANLI_GRUP.filter(function (x) { return x[1] === 'bitki'; }) : CANLI_GRUP.filter(function (x) { return x[2] === g; });
        r.shuffle(havuz).slice(0, g === 'bitki' ? 3 : 2).forEach(function (x) { l.push({ ad: x[0], grup: gruplar.indexOf(g), neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + (g === 'bitki' ? 'bir bitkidir' : g + ' grubundadır') + '.' }); });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Canlıları gruplarına göre ayır.', gruplar: ['Memeli', 'Kuş', 'Balık', 'Bitki'], genis: true, ogeler: tur(), tebrik: 'Harika! Canlı gruplarını biliyorsun.' },
      { yonerge: 'Bir tur daha.', gruplar: ['Memeli', 'Kuş', 'Balık', 'Bitki'], genis: true, ogeler: tur(), tebrik: 'Doğru! Canlıları iyi tanıyorsun.' },
      { yonerge: 'Son tur.', gruplar: ['Memeli', 'Kuş', 'Balık', 'Bitki'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Canlıları öğrendin.' }
    ];
  }),
  turler: ['hcGrup', 'hcTur', 'hcIhtiyac', 'hdkKoru', 'hdkSec'], bolumTur: [['hcGrup', 'hcTur'], ['hcIhtiyac'], ['hdkKoru', 'hdkSec']] });
