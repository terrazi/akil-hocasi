/* ===== Sayı okunuşu ve soru üreteçleri (ekrandan bağımsız; cevaplar hesaplanır) =====
   Kapsam: MEB İlkokul Matematik 3. sınıf, 1. Tema. MAT.3.1.1 (sayıları temsil etme, okuma, yazma)
   ve MAT.3.1.2 (basamaklar ve basamak değeri). Sayılar 1000'i geçmez. */
const BIRLER = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
/* 0-1000 arası bir sayının Türkçe okunuşu: 100 "yüz", 243 "iki yüz kırk üç", 305 "üç yüz beş", 1000 "bin" */
function oku(n) {
  if (n === 0) return 'sıfır';
  if (n === 1000) return 'bin';
  const y = Math.floor(n / 100), o = Math.floor(n / 10) % 10, b = n % 10, p = [];
  if (y) p.push(y === 1 ? 'yüz' : BIRLER[y] + ' yüz');
  if (o) p.push(ONLAR[o]);
  if (b) p.push(BIRLER[b]);
  return p.join(' ');
}
function basamaklar(n) { return { y: Math.floor(n / 100), o: Math.floor(n / 10) % 10, b: n % 10 }; }
const BASAMAK_ADI = ['birler', 'onlar', 'yüzler'];
/* Türkçe büyük harf: i → İ, ı → I */
function buyuk(t) { const c = t.charAt(0); return (c === 'i' ? 'İ' : c === 'ı' ? 'I' : c.toUpperCase()) + t.slice(1); }
/* Türkçe ek uyumu: "2'nin", "4'ün", "3'ün", "6'nın" ... (rakamın okunuşuna göre) */
const NIN = ['ın', 'in', 'nin', 'ün', 'ün', 'in', 'nın', 'nin', 'in', 'un'];
function nin(d) { return d + "'" + NIN[d]; }

/* Tohumlu rastgele sayı üreteci: aynı tohum aynı soruyu verir (soru bankası için) */
function Rast(seed) {
  let a = (seed >>> 0) || 1;
  const f = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.int = function (lo, hi) { return lo + Math.floor(f() * (hi - lo + 1)); };
  f.pick = function (arr) { return arr[Math.floor(f() * arr.length)]; };
  f.shuffle = function (arr) { const x = arr.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); const t = x[i]; x[i] = x[j]; x[j] = t; } return x; };
  return f;
}
/* Doğru cevap + çeldiriciler: yinelenenleri ve doğruyla aynı olanları eler, 4 seçeneği karıştırır */
function secenekler(r, dogru, adaylar, yedek) {
  const out = [], gor = {};
  gor[String(dogru)] = 1;
  adaylar.concat(yedek || []).forEach(function (c) {
    if (c === null || c === undefined) return;
    if (typeof c === 'number' && (c < 1 || c > 1000)) return;   // sayılar 1000'i geçmez, sıfır ve eksi olmaz
    const k = String(c); if (!gor[k] && out.length < 3) { gor[k] = 1; out.push(c); }
  });
  let guard = 0;
  while (out.length < 3 && typeof dogru === 'number' && guard++ < 200) { const c = r.int(101, 999); if (!gor[String(c)]) { gor[String(c)] = 1; out.push(c); } }
  const hepsi = r.shuffle([dogru].concat(out));
  return { opts: hepsi.map(String), ans: hepsi.indexOf(dogru) };
}
/* Rakamları birbirinden farklı ve sıfırsız üç basamaklı sayı (hangi rakamın sorulduğu karışmasın diye) */
function farkli3(r) { const d = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]); return d[0] * 100 + d[1] * 10 + d[2]; }
function sayi3(r, sifir) {
  if (sifir === 'o') return r.int(1, 9) * 100 + r.int(1, 9);
  if (sifir === 'b') return r.int(1, 9) * 100 + r.int(1, 9) * 10;
  return r.int(1, 9) * 100 + r.int(1, 9) * 10 + r.int(1, 9);
}
function parcalar(n) {
  const k = basamaklar(n), p = [];
  if (k.y) p.push(k.y * 100); if (k.o) p.push(k.o * 10); if (k.b) p.push(k.b);
  return p;
}
function yob(n) { const k = basamaklar(n); return k.y + ' yüzlük, ' + k.o + ' onluk ve ' + k.b + ' birlik'; }

/* Soru türleri. Her biri { q, blok?, opts[4], ans, why, tur, cikti } döndürür. */
const TURLER = {
  /* Bloklarla gösterilen sayıyı bulma */
  blok: function (r) {
    const n = sayi3(r, r.pick(['', '', 'o', 'b'])), k = basamaklar(n);
    const s = secenekler(r, n, [k.o * 100 + k.y * 10 + k.b, k.y * 100 + k.b * 10 + k.o, k.y * 10 + k.o + k.b, k.y + k.o + k.b, n + 10, n - 10], [n + 100, n - 100]);
    return { q: 'Bloklarla gösterilen sayı kaçtır?', blok: k, opts: s.opts, ans: s.ans, cikti: 'MAT.3.1.1',
      why: 'Blokları sayalım: ' + yob(n) + ' var. Yüzler basamağına ' + k.y + ', onlar basamağına ' + k.o + ', birler basamağına ' + k.b + ' yazılır. Sayı ' + n + ' olur, "' + oku(n) + '" diye okunur.' };
  },
  /* Yüzlük, onluk, birlik sayısı verilen sayıyı yazma */
  yob: function (r) {
    const n = sayi3(r, r.pick(['', 'o', 'b', ''])), k = basamaklar(n);
    const s = secenekler(r, n, [k.y * 10 + k.o + k.b, k.y * 100 + k.b * 10 + k.o, k.o * 100 + k.y * 10 + k.b, k.b * 100 + k.o * 10 + k.y, (k.y * 10 + (k.o || k.b)) * 10], [n + 10, n + 1, n - 1]);
    return { q: yob(n) + ' hangi sayıyı oluşturur?', opts: s.opts, ans: s.ans, cikti: 'MAT.3.1.2',
      why: k.y + ' yüzlük ' + k.y * 100 + ', ' + k.o + ' onluk ' + k.o * 10 + ', ' + k.b + ' birlik ' + k.b + ' eder. ' + (k.o === 0 ? 'Onluk olmadığı için onlar basamağına 0 yazılır. ' : k.b === 0 ? 'Birlik olmadığı için birler basamağına 0 yazılır. ' : '') + 'Sayı ' + n + ' olur.' };
  },
  /* Bir rakamın basamak değeri */
  deger: function (r) {
    const n = farkli3(r), k = basamaklar(n), hane = r.int(0, 2), d = [k.b, k.o, k.y][hane], dogru = d * Math.pow(10, hane);
    const s = secenekler(r, dogru, [d, d * 10, d * 100, [k.b, k.o * 10, k.y * 100][(hane + 1) % 3]], [n, d + 10]);
    return { q: n + ' sayısında ' + nin(d) + ' basamak değeri kaçtır?', opts: s.opts, ans: s.ans, cikti: 'MAT.3.1.2',
      why: n + ' sayısında ' + d + ' rakamı ' + BASAMAK_ADI[hane] + ' basamağındadır. ' + buyuk(BASAMAK_ADI[hane]) + ' basamağındaki ' + d + ', ' + d + ' tane ' + ['birlik', 'onluk', 'yüzlük'][hane] + ' demektir. Bu yüzden basamak değeri ' + dogru + ' olur.' };
  },
  /* Bir rakamın bulunduğu basamak */
  hane: function (r) {
    const n = farkli3(r), k = basamaklar(n), hane = r.int(0, 2), d = [k.b, k.o, k.y][hane];
    const adlar = ['Birler basamağı', 'Onlar basamağı', 'Yüzler basamağı'];
    const sira = r.shuffle([0, 1, 2]);
    return { q: n + ' sayısında ' + d + ' rakamı hangi basamaktadır?', opts: sira.map(function (i) { return adlar[i]; }), ans: sira.indexOf(hane), uzun: true, cikti: 'MAT.3.1.2',
      why: 'Üç basamaklı sayılarda basamaklar sağdan sola doğru birler, onlar ve yüzler basamağıdır. ' + n + ' sayısında ' + d + ' rakamı ' + BASAMAK_ADI[hane] + ' basamağındadır.' };
  },
  /* Okunuşu verilen sayıyı yazma */
  yaz: function (r) {
    const n = sayi3(r, r.pick(['', 'o', 'b', ''])), k = basamaklar(n);
    const s = secenekler(r, n, [k.y * 100 + k.b * 10 + k.o, k.y * 100 + (k.o ? k.o : k.b * 10), k.o * 100 + k.y * 10 + k.b, k.y * 10 + k.o + k.b, k.b * 100 + k.o * 10 + k.y], [n + 10, n - 10, n + 1]);
    return { q: '"' + buyuk(oku(n)) + '" sayısı rakamla nasıl yazılır?', opts: s.opts, ans: s.ans, cikti: 'MAT.3.1.1',
      why: '"' + oku(n) + '" sayısında ' + yob(n) + ' vardır. ' + (k.o === 0 ? 'Onlar basamağı boş kalmaz, 0 yazılır. ' : k.b === 0 ? 'Birler basamağı boş kalmaz, 0 yazılır. ' : '') + 'Rakamla ' + n + ' yazılır.' };
  },
  /* Rakamla verilen sayının okunuşu */
  okunus: function (r) {
    const n = sayi3(r, r.pick(['', 'o', 'b', ''])), k = basamaklar(n);
    const s = secenekler(r, n, [k.y * 100 + k.b * 10 + k.o, k.o * 100 + k.y * 10 + k.b, k.y * 100 + (k.o ? k.o : k.b * 10), k.b * 100 + k.o * 10 + k.y, n + 10, n - 10], [n + 1, n - 1, n + 100, n - 100]);
    return { q: n + ' sayısı nasıl okunur?', opts: s.opts.map(function (t) { return buyuk(oku(+t)); }), ans: s.ans, uzun: true, cikti: 'MAT.3.1.1',
      why: n + ' sayısında ' + yob(n) + ' vardır. ' + (k.y === 1 ? 'Bir yüzlük "yüz" diye okunur. ' : '') + (k.o === 0 ? 'Onlar basamağında 0 olduğu için onluk okunmaz. ' : k.b === 0 ? 'Birler basamağında 0 olduğu için birlik okunmaz. ' : '') + 'Sayı "' + oku(n) + '" diye okunur.' };
  },
  /* Çözümlenmiş hâli verilen sayı */
  topla: function (r) {
    const n = sayi3(r, r.pick(['', 'o', 'b', ''])), k = basamaklar(n), p = parcalar(n);
    const s = secenekler(r, n, [k.y * 10 + k.o + k.b, k.y * 100 + k.b * 10 + k.o, k.y + k.o + k.b, k.y * 100 + (k.o + k.b) * 10, k.o * 100 + k.y * 10 + k.b], [n + 10, n - 1, n + 100]);
    return { q: p.join(' + ') + ' işleminin sonucu hangi sayıdır?', opts: s.opts, ans: s.ans, cikti: 'MAT.3.1.2',
      why: 'Basamak değerlerini toplarız: ' + p.join(' + ') + ' = ' + n + '. Sayıda ' + yob(n) + ' vardır.' };
  },
  /* Sayının çözümlenmiş hâlini seçme */
  cozumle: function (r) {
    const n = farkli3(r), k = basamaklar(n);
    const dogru = k.y * 100 + ' + ' + k.o * 10 + ' + ' + k.b;
    const s = secenekler(r, dogru, [k.y * 100 + ' + ' + k.o + ' + ' + k.b, k.y * 10 + ' + ' + k.o * 10 + ' + ' + k.b, k.y + ' + ' + k.o + ' + ' + k.b, k.y * 100 + ' + ' + k.b * 10 + ' + ' + k.o, k.o * 100 + ' + ' + k.y * 10 + ' + ' + k.b]);
    return { q: n + ' sayısının çözümlenmiş hâli hangisidir?', opts: s.opts, ans: s.ans, uzun: true, cikti: 'MAT.3.1.2',
      why: n + ' sayısında ' + nin(k.y) + ' basamak değeri ' + k.y * 100 + ', ' + nin(k.o) + ' basamak değeri ' + k.o * 10 + ', ' + nin(k.b) + ' basamak değeri ' + k.b + ' olur. Çözümlenmiş hâli ' + dogru + ' şeklindedir.' };
  }
};
/* Basamaklar arasındaki ilişki: 1 yüzlük = 10 onluk = 100 birlik, 1 onluk = 10 birlik (MAT.3.1.2) */
TURLER.iliski = function (r) {
  const a = r.int(2, 9), t = r.int(0, 3); let q, dogru, why;
  if (t === 0) { q = a + ' yüzlük kaç onluk eder?'; dogru = a * 10; why = '1 yüzlük 10 onluk eder. ' + a + ' yüzlük için onar onar ' + a + ' kez sayarız: ' + a * 10 + ' onluk eder.'; }
  else if (t === 1) { q = a + ' onluk kaç birlik eder?'; dogru = a * 10; why = '1 onluk 10 birlik eder. ' + a + ' onluk için onar onar ' + a + ' kez sayarız: ' + a * 10 + ' birlik eder.'; }
  else if (t === 2) { q = a * 10 + ' onluk kaç yüzlük eder?'; dogru = a; why = '10 onluk 1 yüzlük eder. ' + a * 10 + ' onlukta ' + a + ' tane 10 onluk vardır: ' + a + ' yüzlük eder.'; }
  else { q = a + ' yüzlük kaç birlik eder?'; dogru = a * 100; why = '1 yüzlük 100 birlik eder. ' + a + ' yüzlük için yüzer yüzer ' + a + ' kez sayarız: ' + a * 100 + ' birlik eder.'; }
  const s = secenekler(r, dogru, [a, a * 10, a * 100, a + 10], [a + 1, a * 10 + 10]);
  return { q: q, opts: s.opts, ans: s.ans, cikti: 'MAT.3.1.2', why: why };
};
/* ===== MAT.3.1.3 Sayıları sıralama: öncelik-sonralık, karşılaştırma, onluk ve yüzlüklere göre ayırma, en yakın onluk ve yüzlük ===== */
const DEN = ["0'dan", "1'den", "2'den", "3'ten", "4'ten", "5'ten", "6'dan", "7'den", "8'den", "9'dan"];
/* İki sayıyı basamak basamak karşılaştırmanın açıklaması (a ve b farklı, üç basamaklı) */
function karsilastirma(a, b) {
  const x = basamaklar(a), y = basamaklar(b), buyuk1 = a > b ? a : b, kucuk1 = a > b ? b : a;
  const de = function (p, q) { return p > q ? p + ', ' + DEN[q] + ' büyük' : p + ', ' + DEN[q] + ' küçük'; };
  let t;
  if (x.y !== y.y) t = 'Önce yüzler basamağına bakarız: ' + de(x.y, y.y) + '.';
  else if (x.o !== y.o) t = 'Yüzler basamakları eşit (' + x.y + '). Onlar basamağına bakarız: ' + de(x.o, y.o) + '.';
  else t = 'Yüzler ve onlar basamakları eşit. Birler basamağına bakarız: ' + de(x.b, y.b) + '.';
  return t + ' ' + buyuk1 + ' > ' + kucuk1 + '.';
}
/* Rakamları ortak, birbirine yakın üç basamaklı farklı sayılar (karşılaştırma basamak bilgisi gerektirsin) */
function yakinSayilar(r, n) {
  const out = [], gor = {}; let guard = 0;
  const d = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
  while (out.length < n && guard++ < 300) {
    const p = guard < 60 ? r.shuffle(d) : [r.int(1, 9), r.int(0, 9), r.int(0, 9)], v = p[0] * 100 + p[1] * 10 + p[2];
    if (v >= 100 && !gor[v]) { gor[v] = 1; out.push(v); }
  }
  return out;
}
TURLER.onceki = function (r) {
  const sonra = r() < 0.5, t = r.int(0, 3);
  let n = t === 0 ? r.int(1, 9) * 100 + (sonra ? 99 : 0) : t === 1 ? r.int(10, 98) * 10 + (sonra ? 9 : 0) : r.int(102, 997);
  if (n >= 999) n = 899; if (n <= 100) n = 200;
  const dogru = sonra ? n + 1 : n - 1;
  const s = secenekler(r, dogru, [sonra ? n - 1 : n + 1, sonra ? n + 10 : n - 10, sonra ? n + 2 : n - 2, sonra ? n + 100 : n - 100], [n + 11, n - 11]);
  return { q: n + ' sayısından bir ' + (sonra ? 'sonra' : 'önce') + ' gelen sayı hangisidir?', opts: s.opts, ans: s.ans, cikti: 'MAT.3.1.3',
    why: 'Sayı doğrusunda bir ' + (sonra ? 'sonraki sayı bir fazlasıdır' : 'önceki sayı bir eksiğidir') + '. ' + n + ' sayısından bir ' + (sonra ? 'sonra' : 'önce') + ' ' + dogru + ' gelir.' };
};
TURLER.karsilastir = function (r) {
  const v = yakinSayilar(r, 2), a = v[0], b = v[1], isaretler = ['>', '<', '='], dogru = a > b ? '>' : '<';
  return { q: a + ' ▢ ' + b + ' : kutuya hangi işaret gelmelidir?', opts: isaretler, ans: isaretler.indexOf(dogru), cikti: 'MAT.3.1.3',
    why: karsilastirma(a, b) + ' Bu yüzden ' + a + ' ' + dogru + ' ' + b + ' yazılır; işaretin açık ağzı büyük sayıya bakar.' };
};
TURLER.enbuyuk = function (r) {
  const v = yakinSayilar(r, 4), buyukMu = r() < 0.5, sirali = v.slice().sort(function (p, q) { return p - q; }), dogru = buyukMu ? sirali[3] : sirali[0];
  const kar = r.shuffle(v);
  return { q: kar.join(', ') + ' sayılarından en ' + (buyukMu ? 'büyüğü' : 'küçüğü') + ' hangisidir?', opts: kar.map(String), ans: kar.indexOf(dogru), cikti: 'MAT.3.1.3',
    why: 'Önce yüzler basamağına, eşitse onlar, o da eşitse birler basamağına bakarız. Küçükten büyüğe sıralama: ' + sirali.join(' < ') + '. En ' + (buyukMu ? 'büyük' : 'küçük') + ' sayı ' + dogru + ' olur.' };
};
TURLER.sirala = function (r) {
  const v = yakinSayilar(r, 3), kb = r() < 0.5, s0 = v.slice().sort(function (p, q) { return kb ? p - q : q - p; }), im = kb ? ' < ' : ' > ';
  const dogru = s0.join(im), yanlis = [[s0[1], s0[0], s0[2]], [s0[0], s0[2], s0[1]], [s0[2], s0[1], s0[0]], [s0[1], s0[2], s0[0]]].map(function (x) { return x.join(im); });
  const s = secenekler(r, dogru, yanlis);
  return { q: v.join(', ') + ' sayılarının ' + (kb ? 'küçükten büyüğe' : 'büyükten küçüğe') + ' sıralanışı hangisidir?', opts: s.opts, ans: s.ans, uzun: true, cikti: 'MAT.3.1.3',
    why: 'Önce yüzler basamağına, eşitse onlar, o da eşitse birler basamağına bakarız. ' + (kb ? 'Küçükten büyüğe' : 'Büyükten küçüğe') + ' sıralama: ' + dogru + '.' };
};
TURLER.arasinda = function (r) {
  const yuz = r() < 0.4; let n = r.int(101, 989); while (n % (yuz ? 100 : 10) === 0) n++;
  const adim = yuz ? 100 : 10, alt = Math.floor(n / adim) * adim, ust = alt + adim, bic = function (a) { return a + ' ile ' + (a + adim); };
  const s = secenekler(r, bic(alt), [bic(alt + adim), alt - adim >= 0 ? bic(alt - adim) : null, yuz ? Math.floor(n / 10) * 10 + ' ile ' + (Math.floor(n / 10) * 10 + 10) : Math.floor(n / 100) * 100 + ' ile ' + (Math.floor(n / 100) * 100 + 100), bic(alt + 2 * adim)]);
  return { q: n + ' sayısı hangi iki ' + (yuz ? 'yüzlüğün' : 'onluğun') + ' arasındadır?', opts: s.opts, ans: s.ans, uzun: true, cikti: 'MAT.3.1.3',
    why: (yuz ? 'Yüzer yüzer' : 'Onar onar') + ' sayarsak ' + n + ' sayısından önce ' + alt + ', sonra ' + ust + ' gelir. ' + n + ', ' + alt + ' ile ' + ust + ' arasındadır.' };
};
TURLER.yuvarla10 = function (r) {
  let n = r.int(101, 994); while (n % 10 === 0) n++;
  const b = n % 10, alt = n - b, ust = alt + 10, dogru = b >= 5 ? ust : alt;
  const s = secenekler(r, dogru, [b >= 5 ? alt : ust, Math.floor(n / 100) * 100, Math.floor(n / 100) * 100 + 100, dogru + 10, dogru - 10]);
  return { q: n + ' sayısı en yakın onluğa yuvarlanırsa kaç olur?', opts: s.opts, ans: s.ans, cikti: 'MAT.3.1.3',
    why: n + ' sayısı ' + alt + ' ile ' + ust + ' arasındadır. Birler basamağı ' + b + '; ' + (b >= 5 ? '5 ya da daha büyük olduğu için üst onluğa' : '5\'ten küçük olduğu için alt onluğa') + ' yuvarlanır. En yakın onluk ' + dogru + ' olur.' };
};
TURLER.yuvarla100 = function (r) {
  let n = r.int(101, 949); while (n % 100 === 0) n++;
  const o = Math.floor(n / 10) % 10, alt = Math.floor(n / 100) * 100, ust = alt + 100, dogru = o >= 5 ? ust : alt;
  const s = secenekler(r, dogru, [o >= 5 ? alt : ust, Math.floor(n / 10) * 10, Math.floor(n / 10) * 10 + 10, dogru + 100, dogru - 100]);
  return { q: n + ' sayısı en yakın yüzlüğe yuvarlanırsa kaç olur?', opts: s.opts, ans: s.ans, cikti: 'MAT.3.1.3',
    why: n + ' sayısı ' + alt + ' ile ' + ust + ' arasındadır. Onlar basamağı ' + o + '; ' + (o >= 5 ? '5 ya da daha büyük olduğu için üst yüzlüğe' : '5\'ten küçük olduğu için alt yüzlüğe') + ' yuvarlanır. En yakın yüzlük ' + dogru + ' olur.' };
};
const TUR_ADLARI = Object.keys(TURLER);
function soruUret(tur, seed) { const q = TURLER[tur](Rast(seed)); q.tur = tur; q.seed = seed; return q; }
/* Konu testi: her türden en az bir soru, toplam n soru; aynı soru metni yinelenmez */
function testUret(seed, n, turler) {
  const r = Rast(seed), sira = r.shuffle(turler || TUR_ADLARI), out = [], gor = {};
  let i = 0, guard = 0;
  while (out.length < n && guard++ < 500) {
    const q = soruUret(sira[i % sira.length], r.int(1, 2000000000));
    const key = q.q + '|' + (q.blok ? q.blok.y + '' + q.blok.o + q.blok.b : '');
    if (!gor[key]) { gor[key] = 1; out.push(q); i++; }
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = { karsilastirma: karsilastirma, buyuk: buyuk, oku: oku, basamaklar: basamaklar, soruUret: soruUret, testUret: testUret, TUR_ADLARI: TUR_ADLARI, nin: nin };
