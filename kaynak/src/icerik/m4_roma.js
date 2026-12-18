/* ===== 4. sınıf Matematik · Roma rakamları, ayrıntılı (MAT.4.1.5) ===== */

const RM_SEMBOL = [['I', 1], ['V', 5], ['X', 10], ['L', 50], ['C', 100], ['D', 500], ['M', 1000]];
const RM_DEGER = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
/* sayıyı Roma rakamına çevir */
function rmYaz(n) {
  const t = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  t.forEach(function (x) { while (n >= x[0]) { s += x[1]; n -= x[0]; } });
  return s;
}
function rmOku(s) {
  let t = 0;
  for (let i = 0; i < s.length; i++) {
    const d = RM_DEGER[s[i]], e = RM_DEGER[s[i + 1]] || 0;
    t += d < e ? -d : d;
  }
  return t;
}
/* yazılışın hangi kuralla kurulduğunu anlatan açıklama */
function rmNeden(n) {
  const s = rmYaz(n), par = s.match(/CM|CD|XC|XL|IX|IV|M|D|C|L|X|V|I/g) || [];
  const anlat = par.map(function (p) {
    if (p.length === 2) return p + ' = ' + rmOku(p) + ' (küçük sembol solda, çıkarılır)';
    return p + ' = ' + RM_DEGER[p];
  });
  return s + ' = ' + anlat.join(' + ').replace(/\+ ([A-Z]{2} =)/g, '+ $1') + ' = ' + n;
}
const RM_KURAL = [
  ['I, X, C ve M en çok üç kez yan yana yazılır', 'III = 3, XXX = 30 yazılabilir ama IIII yazılmaz.'],
  ['V, L ve D hiç tekrar edilmez', 'VV yazılmaz; onun yerine X yazılır.'],
  ['Küçük sembol büyüğün sağındaysa eklenir', 'VI = 5 + 1 = 6'],
  ['Küçük sembol büyüğün solundaysa çıkarılır', 'IV = 5 \u2212 1 = 4'],
  ['Yalnız I, X ve C çıkarma için kullanılır', 'IX = 9, XL = 40, CD = 400'],
  ['I yalnız V ve X\u2019ten çıkarılır', 'IV = 4, IX = 9; IL yazılmaz'],
  ['X yalnız L ve C\u2019den çıkarılır', 'XL = 40, XC = 90'],
  ['C yalnız D ve M\u2019den çıkarılır', 'CD = 400, CM = 900']
];
const RM_KULLANIM = [
  ['saat kadranı', 'I, II, III ... XII olarak yazılır', 'Eski saatlerde rakamlar Roma rakamıyla yazılır.'],
  ['yüzyıllar', 'XX. yüzyıl gibi', '1900-1999 arası XX. yüzyıldır.'],
  ['kitap bölümleri', 'I. Bölüm, II. Bölüm', 'Kitapların ön bölümleri Roma rakamıyla numaralanır.'],
  ['padişah ve kral adları', 'II. Mehmet, XIV. Louis', 'Aynı adı taşıyanlar sırayla numaralanır.'],
  ['anıt ve binalardaki tarihler', 'MCMXXIII gibi', 'Eski binaların yapım tarihi böyle yazılır.'],
  ['sınıf ve kurul numaraları', 'IV. sınıf gibi', 'Resmî belgelerde sıra bildirmek için kullanılır.'],
  ['olimpiyat sayıları', 'XXXII. Olimpiyat', 'Olimpiyatlar Roma rakamıyla sayılır.'],
  ['madde ve fıkra numaraları', 'I. madde', 'Kanun metinlerinde sıra gösterir.']
];

turEkle('rmOku', 'MAT.4.1.5', function (r) {
  const n = r.int(1, 39), d = rmYaz(n);
  const yan = tekilAl(r.shuffle([n + 1, n - 1, n + 5, n - 5, n + 10, n + 4].filter(function (x) { return x > 0 && x !== n; })).map(String), 3);
  const s = secenekKur(r, String(n), yan);
  return { q: 'Roma rakamıyla yazılmış ' + d + ' hangi sayıdır?', gk: 'rmo|' + n, opts: s.opts, ans: s.ans, why: rmNeden(n) + '.' };
});
turEkle('rmYaz', 'MAT.4.1.5', function (r) {
  const n = r.int(1, 39), d = rmYaz(n);
  const yan = tekilAl(r.shuffle([n + 1, n - 1, n + 4, n + 5, n - 4].filter(function (x) { return x > 0 && x !== n; })).map(rmYaz), 3);
  const s = secenekKur(r, d, yan);
  return { q: n + ' sayısı Roma rakamıyla nasıl yazılır?', gk: 'rmy|' + n, opts: s.opts, ans: s.ans, why: rmNeden(n) + '.' };
});
turEkle('rmBuyuk', 'MAT.4.1.5', function (r) {
  const n = r.pick([40, 45, 49, 50, 60, 70, 80, 90, 95, 99, 100, 150, 200, 400, 500, 900, 1000, 1500, 1900, 2000]);
  const d = rmYaz(n);
  const yan = tekilAl(r.shuffle([n + 10, n - 10, n + 50, n + 100, n - 100].filter(function (x) { return x > 0 && x !== n; })).map(rmYaz), 3);
  const s = secenekKur(r, d, yan);
  return { q: n + ' sayısı Roma rakamıyla nasıl yazılır?', gk: 'rmb|' + n, opts: s.opts, ans: s.ans,
    why: rmNeden(n) + '. (L = 50, C = 100, D = 500, M = 1000)' };
});
turEkle('rmSembol', 'MAT.4.1.5', function (r) {
  const x = r.pick(RM_SEMBOL), sor = r() < 0.5;
  if (sor) {
    const yan = tekilAl(r.shuffle(RM_SEMBOL.filter(function (y) { return y[0] !== x[0]; })).map(function (y) { return String(y[1]); }), 3);
    const s = secenekKur(r, String(x[1]), yan);
    return { q: 'Roma rakamlarında ' + x[0] + ' sembolü hangi sayıyı gösterir?', gk: 'rms|' + x[0], opts: s.opts, ans: s.ans,
      why: x[0] + ' sembolü ' + x[1] + ' demektir. (I=1, V=5, X=10, L=50, C=100, D=500, M=1000)' };
  }
  const yan = tekilAl(r.shuffle(RM_SEMBOL.filter(function (y) { return y[1] !== x[1]; })).map(function (y) { return y[0]; }), 3);
  const s = secenekKur(r, x[0], yan);
  return { q: x[1] + ' sayısı hangi Roma sembolüyle gösterilir?', gk: 'rms2|' + x[1], opts: s.opts, ans: s.ans,
    why: x[1] + ' sayısı ' + x[0] + ' sembolüyle gösterilir.' };
});
turEkle('rmKural', 'MAT.4.1.5', function (r) {
  const x = r.pick(RM_KURAL);
  const yan = tekilAl(r.shuffle(RM_KURAL.filter(function (k) { return k[0] !== x[0]; })).map(function (k) { return k[0]; }), 3);
  const s = secenekKur(r, x[0], yan);
  return { q: '"' + x[1] + '" örneği hangi kuralı anlatır?', gk: 'rmk|' + x[0], opts: s.opts, ans: s.ans, uzun: true,
    why: x[0] + '. Örnek: ' + x[1] };
});
turEkle('rmYanlis', 'MAT.4.1.5', function (r) {
  const bozuk = [['IIII', 'IV', 'I en çok üç kez yan yana yazılır'], ['VV', 'X', 'V hiç tekrar edilmez'],
    ['IC', 'XCIX', 'I yalnız V ve X\u2019ten çıkarılır'], ['XXXX', 'XL', 'X en çok üç kez yan yana yazılır'],
    ['LL', 'C', 'L hiç tekrar edilmez'], ['VX', 'V', 'V çıkarma için kullanılmaz'],
    ['IL', 'XLIX', 'I yalnız V ve X\u2019ten çıkarılır'], ['DD', 'M', 'D hiç tekrar edilmez']];
  const x = r.pick(bozuk);
  const yan = tekilAl(r.shuffle(bozuk.filter(function (b) { return b[0] !== x[0]; })).map(function (b) { return b[1]; }), 3);
  const s = secenekKur(r, x[1], yan);
  return { q: '"' + x[0] + '" yazılışı yanlıştır. Doğrusu hangisidir?', gk: 'rmn|' + x[0], opts: s.opts, ans: s.ans,
    why: x[2] + '. Doğru yazılış: ' + x[1] + ' (' + rmOku(x[1]) + ').' };
});
turEkle('rmKullan', 'MAT.4.1.5', function (r) {
  const x = r.pick(RM_KULLANIM);
  const yan = tekilAl(r.shuffle(RM_KULLANIM.filter(function (k) { return k[0] !== x[0]; })).map(function (k) { return k[0]; }), 3);
  const s = secenekKur(r, x[0], yan);
  return { q: 'Roma rakamları "' + x[1] + '" biçiminde nerede kullanılır?', gk: 'rmu|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('rmYuzyil', 'MAT.4.1.5', function (r) {
  const yil = r.int(1, 21) * 100 - r.int(0, 99), yy = Math.floor((yil - 1) / 100) + 1;
  const d = rmYaz(yy) + '. yüzyıl';
  const yan = tekilAl(r.shuffle([yy + 1, yy - 1, yy + 2].filter(function (x) { return x > 0; })).map(function (x) { return rmYaz(x) + '. yüzyıl'; }), 3);
  const s = secenekKur(r, d, yan);
  return { q: yil + ' yılı hangi yüzyıldadır?', gk: 'rmyy|' + yy, opts: s.opts, ans: s.ans,
    why: 'Yüzyıl bulmak için yıl 100\u2019e bölünür ve kalan varsa bir artırılır: ' + yil + ' → ' + yy + '. yüzyıl = ' + rmYaz(yy) + '.' };
});
soruDogruYanlis('rmDy', 'MAT.4.1.5', 'Roma rakamları',
  ['I sembolü 1 sayısını gösterir.', 'V sembolü 5 sayısını gösterir.', 'X sembolü 10 sayısını gösterir.',
   'IV sayısı 4\u2019tür.', 'IX sayısı 9\u2019dur.', 'L sembolü 50 sayısını gösterir.',
   'C sembolü 100 sayısını gösterir.', 'M sembolü 1000 sayısını gösterir.', 'Küçük sembol solda ise çıkarılır.'],
  [['IIII yazılışı doğrudur.', 'I en çok üç kez yan yana yazılır; 4 sayısı IV biçiminde yazılır.'],
   ['V sembolü iki kez yan yana yazılabilir.', 'V, L ve D hiç tekrar edilmez.'],
   ['VI sayısı 4\u2019tür.', 'VI = 5 + 1 = 6\u2019dır; 4 sayısı IV\u2019tür.'],
   ['Roma rakamlarında sıfır vardır.', 'Roma rakamlarında sıfır sembolü yoktur.'],
   ['XC sayısı 110\u2019dur.', 'XC = 100 \u2212 10 = 90\u2019dır.']]);

konu({ id: 'm4-1-6', sinif: 4, ders: 'mat', birim: 0, ad: 'Roma rakamları: semboller ve 1-39', cikti: 'MAT.4.1.5',
  bolumler: ['Semboller', 'Birden ona', 'On\u2019dan otuz dokuza'],
  turler: ['rmSembol', 'rmOku', 'rmYaz', 'rmDy'], bolumTur: [['rmSembol'], ['rmOku', 'rmYaz'], ['rmOku', 'rmYaz', 'rmDy']],
  sahneler: [
    sResim(0, 'Semboller', [
      ['Merhaba! Roma rakamları harflerle yazılır.', '🏛️', 'Roma rakamı', 'Harflerle'],
      ['I bir, V beş, X on demektir.', '🔢', 'I · V · X', '1 · 5 · 10'],
      ['L elli, C yüz demektir.', '💯', 'L · C', '50 · 100'],
      ['D beş yüz, M bin demektir.', '🏺', 'D · M', '500 · 1000']
    ], ['Yedi sembol vardır: I, V, X, L, C, D, M.', 'Roma sembolleri']),
    sSira(1, 'Birden ona', [
      ['I, II, III: I sembolü üç kez yazılabilir.', '1️⃣', 'I-III', '1 · 2 · 3'],
      ['IV: I soldaysa çıkarılır, 5 \u2212 1 = 4.', '2️⃣', 'IV', '4'],
      ['V, VI, VII, VIII: I sağda ise eklenir.', '3️⃣', 'V-VIII', '5-8'],
      ['IX: 10 \u2212 1 = 9.', '4️⃣', 'IX', '9'],
      ['X: on.', '5️⃣', 'X', '10']
    ], ['Küçük sembol solda çıkarılır, sağda eklenir.', '1\u2019den 10\u2019a']),
    sResim(2, 'On\u2019dan otuz dokuza', [
      ['XI = 11, XII = 12, XIII = 13.', '🕐', 'XI-XIII', '11-13'],
      ['XIV = 14, XV = 15, XIX = 19.', '🕑', 'XIV · XIX', '14 · 19'],
      ['XX = 20, XXX = 30.', '🕒', 'XX · XXX', '20 · 30'],
      ['XXXIX = 39: X üç kez, sonra IX.', '🕓', 'XXXIX', '39']
    ], ['Onlar X ile, birler sağa yazılarak gösterilir.', '10-39'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([1, 2, 3, 5, 6, 7, 8, 10]).slice(0, 3).forEach(function (n) { l.push({ ad: rmYaz(n), grup: 0, neden: rmYaz(n) + ' = ' + n + ': semboller toplanarak yazılmıştır.' }); });
      r.shuffle([4, 9, 14, 19, 24, 29]).slice(0, 3).forEach(function (n) { l.push({ ad: rmYaz(n), grup: 1, neden: rmYaz(n) + ' = ' + n + ': küçük sembol solda olduğu için çıkarma yapılmıştır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Roma rakamlarını yazılış kuralına göre ayır.', gruplar: ['Toplama ile', 'Çıkarma ile'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Toplama ile', 'Çıkarma ile'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Toplama ile', 'Çıkarma ile'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'm4-1-7', sinif: 4, ders: 'mat', birim: 0, ad: 'Roma rakamlarının yazım kuralları', cikti: 'MAT.4.1.5',
  bolumler: ['Tekrar kuralı', 'Toplama ve çıkarma', 'Yanlışı düzelt'],
  turler: ['rmKural', 'rmYanlis', 'rmDy'], bolumTur: [['rmKural'], ['rmKural'], ['rmYanlis', 'rmDy']],
  sahneler: [
    sResim(0, 'Tekrar kuralı', [
      ['I, X, C ve M en çok üç kez yan yana yazılır.', '3️⃣', 'En çok üç', 'I X C M'],
      ['III = 3 doğrudur ama IIII yazılmaz.', '✅', 'III', 'Doğru'],
      ['V, L ve D hiç tekrar edilmez.', '🚫', 'V L D', 'Tekrar yok'],
      ['VV yazılmaz, yerine X yazılır.', '➡️', 'VV yerine X', '10']
    ], ['I, X, C, M en çok üç kez tekrar eder; V, L, D hiç tekrar etmez.', 'Tekrar kuralı']),
    sIki(1, 'Toplanır mı, çıkarılır mı?', 'Toplanır', 'Çıkarılır', [
      ['Yazılışlara bakalım.', null, null, 'Toplama / çıkarma'],
      ['VI (I sağda).', 0, 'VI'],
      ['IV (I solda).', 1, 'IV'],
      ['XI (I sağda).', 0, 'XI'],
      ['IX (I solda).', 1, 'IX'],
      ['LX (X sağda).', 0, 'LX'],
      ['XL (X solda).', 1, 'XL']
    ], ['Küçük sembol sağdaysa eklenir, soldaysa çıkarılır.', 'Toplama · çıkarma']),
    sResim(2, 'Yanlışı düzelt', [
      ['IIII yanlıştır, doğrusu IV\u2019tür.', '❌', 'IIII → IV', '4'],
      ['VV yanlıştır, doğrusu X\u2019tir.', '❌', 'VV → X', '10'],
      ['IC yanlıştır, doğrusu XCIX\u2019tur.', '❌', 'IC → XCIX', '99'],
      ['I yalnız V ve X\u2019ten çıkarılır.', 'ℹ️', 'Kural', 'IV · IX']
    ], ['Çıkarma yalnız I, X ve C ile yapılır.', 'Yanlışı düzeltme'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(['IV', 'IX', 'XL', 'XC', 'CD', 'CM']).slice(0, 3).forEach(function (s) { l.push({ ad: s, grup: 0, neden: s + ' = ' + rmOku(s) + ': doğru yazılmıştır.' }); });
      r.shuffle(['IIII', 'VV', 'IC', 'XXXX', 'LL', 'IL']).slice(0, 3).forEach(function (s) { l.push({ ad: s, grup: 1, neden: s + ' kurallara aykırıdır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Yazılışları doğru ve yanlış olarak ayır.', gruplar: ['Doğru', 'Yanlış'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Doğru', 'Yanlış'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Doğru', 'Yanlış'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'm4-1-8', sinif: 4, ders: 'mat', birim: 0, ad: 'Büyük sayılar ve günlük hayatta Roma rakamları', cikti: 'MAT.4.1.5',
  bolumler: ['L, C, D, M', 'Yüzyıllar', 'Nerede kullanılır?'],
  turler: ['rmBuyuk', 'rmYuzyil', 'rmKullan', 'rmDy'], bolumTur: [['rmBuyuk'], ['rmYuzyil'], ['rmKullan', 'rmDy']],
  sahneler: [
    sSira(0, 'L, C, D, M', [
      ['XL = 40: X solda, 50 \u2212 10.', '1️⃣', 'XL', '40'],
      ['L = 50, LX = 60.', '2️⃣', 'L · LX', '50 · 60'],
      ['XC = 90, C = 100.', '3️⃣', 'XC · C', '90 · 100'],
      ['CD = 400, D = 500, CM = 900.', '4️⃣', 'CD · D · CM', '400 · 500 · 900'],
      ['M = 1000, MM = 2000.', '5️⃣', 'M · MM', '1000 · 2000']
    ], ['Büyük sayılarda da aynı toplama ve çıkarma kuralı işler.', 'Büyük semboller']),
    sResim(1, 'Yüzyıllar', [
      ['1923 yılı XX. yüzyıldadır.', '📜', '1923', 'XX. yüzyıl'],
      ['Yüzyıl bulmak için yıl 100\u2019e bölünür.', '➗', 'Bölme', '1923 ÷ 100'],
      ['Kalan varsa bir artırılır: 19 + 1 = 20.', '➕', 'Artır', '20'],
      ['Yirmi, Roma rakamıyla XX\u2019dir.', '🏛️', 'XX', '20']
    ], ['Yıl 100\u2019e bölünür, kalan varsa bir artırılır.', 'Yüzyıl bulma']),
    sResim(2, 'Nerede kullanılır?', [
      ['Saat kadranlarında I, II, III … XII.', '🕰️', 'Saat', 'Kadran'],
      ['Kitap bölümlerinde I. Bölüm, II. Bölüm.', '📖', 'Kitap', 'Bölüm'],
      ['Padişah ve kral adlarında II. Mehmet.', '👑', 'Ad', 'Sıra'],
      ['Anıt ve binalardaki yapım tarihlerinde.', '🏛️', 'Tarih', 'Anıt']
    ], ['Roma rakamları bugün de sıra bildirmek için kullanılır.', 'Kullanım alanları'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([40, 50, 60, 90, 100]).slice(0, 3).forEach(function (n) { l.push({ ad: rmYaz(n), grup: 0, neden: rmYaz(n) + ' = ' + n + ': yüzden küçük ya da yüze eşittir.' }); });
      r.shuffle([400, 500, 900, 1000, 1500, 2000]).slice(0, 3).forEach(function (n) { l.push({ ad: rmYaz(n), grup: 1, neden: rmYaz(n) + ' = ' + n + ': yüzden büyüktür.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Roma rakamlarını büyüklüğüne göre ayır.', gruplar: ['100 ve altı', '100\u2019den büyük'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['100 ve altı', '100\u2019den büyük'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['100 ve altı', '100\u2019den büyük'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
