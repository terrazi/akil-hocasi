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
/* ===== Sayılara gelen Türkçe ekler =====
   Ek, sayının OKUNUŞUNA göre belirlenir: "50'şer" (ellişer), "20'ye" (yirmiye), "40'tan" (kırktan).
   Bu yüzden önce sayının son sözcüğü bulunur, sonra ünlü uyumu ve ünsüz benzeşmesi uygulanır. */
const SB_ = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const SO_ = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
function sayiUcluk(n) {
  const y = Math.floor(n / 100), o = Math.floor(n / 10) % 10, b = n % 10, p = [];
  if (y) p.push(y === 1 ? 'yüz' : SB_[y] + ' yüz');
  if (o) p.push(SO_[o]);
  if (b) p.push(SB_[b]);
  return p.join(' ');
}
/* Sayının Türkçe okunuşu (0 - 999.999.999) */
function sayiSoz(n) {
  n = Math.floor(Math.abs(+n || 0));
  if (n === 0) return 'sıfır';
  const ad = ['', ' bin', ' milyon', ' milyar'], g = [], p = [];
  let x = n;
  while (x > 0 && g.length < 4) { g.push(x % 1000); x = Math.floor(x / 1000); }
  for (let i = g.length - 1; i >= 0; i--) {
    if (!g[i]) continue;
    p.push(i === 1 && g[i] === 1 ? 'bin' : sayiUcluk(g[i]) + ad[i]);
  }
  return p.join(' ');
}
const UNLU = 'aeıioöuü', KALIN = 'aıou', YUVARLAK = 'oöuü', SERT = 'pçtkfhsş';
/* Sayının okunuşundaki son sözcüğün son ünlüsü ve son harfi: ekler buna göre seçilir */
function sonSes(n) {
  const sz = sayiSoz(n).split(' ').pop();
  let u = '';
  for (let i = sz.length - 1; i >= 0; i--) if (UNLU.indexOf(sz[i]) >= 0) { u = sz[i]; break; }
  const son = sz[sz.length - 1];
  return { u: u, son: son, unluBiter: UNLU.indexOf(son) >= 0, sert: SERT.indexOf(son) >= 0,
    kalin: KALIN.indexOf(u) >= 0, yuvarlak: YUVARLAK.indexOf(u) >= 0 };
}
function dar(s) { return s.kalin ? (s.yuvarlak ? 'u' : 'ı') : (s.yuvarlak ? 'ü' : 'i'); }   /* ı i u ü */
function genis(s) { return s.kalin ? 'a' : 'e'; }                                           /* a e */
/* "-in / -nin": 2'nin, 4'ün, 6'nın */
function ekTamlayan(n) { const s = sonSes(n); return (s.unluBiter ? 'n' : '') + dar(s) + 'n'; }
/* "-e / -ye": 20'ye, 10'a, 6'ya */
function ekYonelme(n) { const s = sonSes(n); return (s.unluBiter ? 'y' : '') + genis(s); }
/* "-i / -yı": 6'yı, 4'ü, 10'u */
function ekBelirtme(n) { const s = sonSes(n); return (s.unluBiter ? 'y' : '') + dar(s); }
/* "-de / -ta": 40'ta, 20'de */
function ekBulunma(n) { const s = sonSes(n); return (s.sert ? 't' : 'd') + genis(s); }
/* "-den / -tan": 5'ten, 40'tan */
function ekAyrilma(n) { const s = sonSes(n); return (s.sert ? 't' : 'd') + genis(s) + 'n'; }
/* Üleştirme: "50'şer" (ellişer), "10'ar" (onar), "2'şer" (ikişer) — ünlüyle bitende ş düşmez */
function ekUlesme(n) { const s = sonSes(n); return (s.unluBiter ? 'ş' : '') + genis(s) + 'r'; }
/* 3. tekil iyelik: "4'ü" (dördü), "2'si" (ikisi), "6'sı" (altısı) — kesirlerde pay bu eki alır */
function ekIyelik(n) { const s = sonSes(n); return (s.unluBiter ? 's' : '') + dar(s); }
/* "-dir / -tir": 45'tir (kırk beştir), 200'dür (iki yüzdür) */
function ekBildirme(n) { const s = sonSes(n); return (s.sert ? 't' : 'd') + dar(s) + 'r'; }
/* iyelik + belirtme: 5’ini, 3’ünü, 6’sını, 2’sini, 10’unu (kesirde payda: 3/4’ünü) */
function ekIyelikBel(n) { const s = sonSes(n), v = dar(s); return (s.unluBiter ? 's' : '') + v + 'n' + v; }
/* Sayıyı ekiyle birlikte yazar: ekli(50, ekUlesme) → "50'şer" */
function ekli(n, ek) { return n + '\u2019' + ek(n); }
/* Eski kullanım: "2'nin", "4'ün" ... (tek basamaklı sayılar için) */
function nin(d) { return ekli(d, ekTamlayan); }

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
/* ===== MAT.3.1.4 ritmik sayma =====
   Program: 60 içinde altışar, 70 içinde yedişer, 80 içinde sekizer, 90 içinde dokuzar; 1000 içinde onar ve yüzer; ileri ve geri;
   örüntünün kuralını bulma. Diziler k, 2k, ..., 10k arasından alınır (onar ve yüzer saymada 100 ile 1000 arası). */
const RITIM = { 6: 'altışar', 7: 'yedişer', 8: 'sekizer', 9: 'dokuzar', 10: 'onar', 100: 'yüzer' };
function ritimDizi(r, k, n, geri) { const i = r.int(1, 11 - n), d = []; for (let j = 0; j < n; j++) d.push(k * (i + j)); return geri ? d.reverse() : d; }
function tamDizi(k) { const d = []; for (let j = 1; j <= 10; j++) d.push(k * j); return d; }
/* İleri doğru: sıradaki sayı */
TURLER.rsIleri = function (r) {
  const k = r.pick([6, 7, 8, 9]), n = r.pick([3, 4]), d = ritimDizi(r, k, n + 1, false), ans = d[n], son = d[n - 1];
  const s = secenekler(r, ans, [son + k - 1, son + k + 1, ans + k, son + 10, son + 5], [ans + 2, ans - 2]);
  return { q: buyuk(RITIM[k]) + ' ileri doğru sayıyoruz: ' + d.slice(0, n).join(', ') + ', ▢. Boş yere hangi sayı gelir?', ses: buyuk(RITIM[k]) + ' ileri doğru sayıyoruz: ' + d.slice(0, n).join(', ') + '. Sıradaki sayı kaçtır?',
    opts: s.opts, ans: s.ans, k: k, cikti: 'MAT.3.1.4',
    why: buyuk(RITIM[k]) + ' ileri sayarken her adımda ' + k + ' artar. Son sayıya ' + k + ' ekleriz: ' + son + ' + ' + k + ' = ' + ans + '. Sıradaki sayı ' + ans + ' olur.' };
};
/* Geriye doğru: sıradaki sayı */
TURLER.rsGeri = function (r) {
  const k = r.pick([6, 7, 8, 9]), n = r.pick([3, 4]), d = ritimDizi(r, k, n + 1, true), ans = d[n], son = d[n - 1];
  const s = secenekler(r, ans, [son - k + 1, son - k - 1, son + k, son - 10, ans - k, son - 5], [son - 1]);
  return { q: buyuk(RITIM[k]) + ' geriye doğru sayıyoruz: ' + d.slice(0, n).join(', ') + ', ▢. Boş yere hangi sayı gelir?', ses: buyuk(RITIM[k]) + ' geriye doğru sayıyoruz: ' + d.slice(0, n).join(', ') + '. Sıradaki sayı kaçtır?',
    opts: s.opts, ans: s.ans, k: k, cikti: 'MAT.3.1.4',
    why: buyuk(RITIM[k]) + ' geriye sayarken her adımda ' + k + ' azalır. Son sayıdan ' + k + ' çıkarırız: ' + son + ' − ' + k + ' = ' + ans + '. Sıradaki sayı ' + ans + ' olur.' };
};
/* Ortadaki eksik sayı */
TURLER.rsEksik = function (r) {
  const k = r.pick([6, 7, 8, 9]), geri = r() < 0.4, d = ritimDizi(r, k, 5, geri), h = r.int(1, 3), ans = d[h], once = d[h - 1];
  const s = secenekler(r, ans, [ans + 1, ans - 1, geri ? once - 10 : once + 10, ans + 2, ans - 2], [ans + 3, ans - 3]);
  const goster = d.map(function (v, i) { return i === h ? '▢' : v; }).join(', ');
  return { q: goster + ' dizisinde boş yere hangi sayı gelmelidir?', ses: d.filter(function (v, i) { return i !== h; }).join(', ') + '. Bu sayı dizisinde ' + (h + 1) + '. sıradaki sayı eksik. Eksik sayı kaçtır?',
    opts: s.opts, ans: s.ans, k: k, cikti: 'MAT.3.1.4',
    why: 'Önce kuralı buluruz: sayılar her adımda ' + k + (geri ? ' azalıyor' : ' artıyor') + ', yani ' + (geri ? 'geriye doğru ' : '') + RITIM[k] + ' sayılıyor. ' + once + (geri ? ' − ' : ' + ') + k + ' = ' + ans + '. Boş yere ' + ans + ' gelir.' };
};
/* Kuralı bulma: kaçar kaçar sayılmış? */
TURLER.rsKural = function (r) {
  const k = r.pick([6, 7, 8, 9, 6, 7, 8, 9, 10, 100]), geri = r() < 0.35;
  let d;
  if (k === 10) { const a = 10 * r.int(10, 97); d = [a, a + 10, a + 20, a + 30]; if (geri) d.reverse(); }
  else if (k === 100) { const a = 100 * r.int(1, 7); d = [a, a + 100, a + 200, a + 300]; if (geri) d.reverse(); }
  else d = ritimDizi(r, k, 4, geri);
  const digerleri = r.shuffle([6, 7, 8, 9, 10, 100].filter(function (x) { return x !== k; })).slice(0, 3), sira = r.shuffle([k].concat(digerleri));
  const fark = k === 10 ? 'Sayıların onlar basamağı her adımda 1 ' + (geri ? 'azalıyor' : 'artıyor') + '; yani sayılar 10 ' + (geri ? 'azalıyor' : 'artıyor') + '.'
    : k === 100 ? 'Sayıların yüzler basamağı her adımda 1 ' + (geri ? 'azalıyor' : 'artıyor') + '; yani sayılar 100 ' + (geri ? 'azalıyor' : 'artıyor') + '.'
    : 'Yan yana duran iki sayının farkına bakarız: ' + Math.max(d[0], d[1]) + ' − ' + Math.min(d[0], d[1]) + ' = ' + k + '. Sayılar her adımda ' + k + (geri ? ' azalıyor.' : ' artıyor.');
  return { q: d.join(', ') + ' sayıları sırayla söylenmiştir. Bu sayma kaçar kaçar yapılmıştır?', opts: sira.map(function (x) { return buyuk(RITIM[x]); }), ans: sira.indexOf(k), k: k, cikti: 'MAT.3.1.4',
    why: fark + ' Bu sayma ' + (geri ? 'geriye doğru ' : '') + RITIM[k] + ' yapılmıştır.' };
};
/* Ritmik sayarken söylenen sayı hangisi? */
TURLER.rsVar = function (r) {
  const k = r.pick([6, 7, 8, 9]), ans = k * r.int(2, 10), kotu = r.shuffle([1, -1, 2, -2, 3, -3, 4, -4]).map(function (f) { return ans + f; }).filter(function (v) { return v % k !== 0 && v > k && v < 10 * k; });
  const s = secenekler(r, ans, kotu.slice(0, 3), kotu.slice(3));
  return { q: ekli(k, ekAyrilma) + ' başlayarak ' + RITIM[k] + ' sayıyoruz. Aşağıdaki sayılardan hangisini söyleriz?', opts: s.opts, ans: s.ans, k: k, cikti: 'MAT.3.1.4',
    why: buyuk(RITIM[k]) + ' sayalım: ' + tamDizi(k).join(', ') + '. Seçeneklerden yalnızca ' + ans + ' bu sayılar arasındadır.' };
};
/* Yanlış yazılan sayıyı bulma */
TURLER.rsYanlis = function (r) {
  const k = r.pick([6, 7, 8, 9]), d = ritimDizi(r, k, 5, false), h = r.int(1, 4), dogru = d[h], yanlis = dogru + r.pick([1, -1, 2, -2]), y = d.slice();
  y[h] = yanlis;
  const sira = r.shuffle(y.slice(1));
  return { q: buyuk(RITIM[k]) + ' ileri doğru sayarken şu sayılar yazılmış: ' + y.join(', ') + '. İlk sayı doğrudur. Hangi sayı yanlış yazılmıştır?', opts: sira.map(String), ans: sira.indexOf(yanlis), k: k, cikti: 'MAT.3.1.4',
    why: buyuk(RITIM[k]) + ' sayarken her adımda ' + k + ' artar: ' + d[h - 1] + ' + ' + k + ' = ' + dogru + '. Dizide ' + dogru + ' yerine ' + yanlis + ' yazılmış. Yanlış yazılan sayı ' + yanlis + ' olur.' };
};
/* 1000 içinde onar sayma (yüzlük geçişleri dâhil) */
TURLER.rsOnar = function (r) {
  const geri = r() < 0.4, gecis = r() < 0.45;
  let a;
  if (geri) a = gecis ? 100 * r.int(2, 9) + r.pick([10, 20]) : 10 * r.int(13, 100);
  else a = gecis ? 100 * r.int(2, 9) - r.pick([20, 30]) : 10 * r.int(10, 97);
  const d = geri ? [a, a - 10, a - 20] : [a, a + 10, a + 20], son = d[2], ans = geri ? son - 10 : son + 10, y = Math.floor(son / 10), yy = Math.floor(ans / 10);
  const s = geri ? secenekler(r, ans, [son - 100, son - 1, ans - 10, son - 5], [ans + 1, ans - 1]) : secenekler(r, ans, [son + 100, son + 1, ans + 10, son + 5], [ans + 1, ans - 1]);
  return { q: 'Onar ' + (geri ? 'geriye' : 'ileri') + ' doğru sayıyoruz: ' + d.join(', ') + ', ▢. Boş yere hangi sayı gelir?', ses: 'Onar ' + (geri ? 'geriye' : 'ileri') + ' doğru sayıyoruz: ' + d.join(', ') + '. Sıradaki sayı kaçtır?',
    opts: s.opts, ans: s.ans, k: 10, cikti: 'MAT.3.1.4',
    why: 'Onar ' + (geri ? 'geriye' : 'ileri') + ' sayarken her adımda bir onluk ' + (geri ? 'azalır' : 'artar') + '. ' + son + ' sayısı ' + y + ' onluktur; bir onluk ' + (geri ? 'azalınca ' : 'artınca ') + yy + ' onluk olur. ' + yy + ' onluk ' + ans + ' eder. Sıradaki sayı ' + ans + ' olur.' };
};
/* 1000 içinde yüzer sayma */
TURLER.rsYuzer = function (r) {
  const geri = r() < 0.4, a = geri ? 100 * r.int(4, 10) : 100 * r.int(1, 7), d = geri ? [a, a - 100, a - 200] : [a, a + 100, a + 200], son = d[2], ans = geri ? son - 100 : son + 100;
  const s = geri ? secenekler(r, ans, [son - 10, son - 1, ans - 100, son - 50], [ans + 10, ans + 50]) : secenekler(r, ans, [son + 10, son + 1, ans + 100, son + 50], [ans - 10, ans - 50]);
  return { q: 'Yüzer ' + (geri ? 'geriye' : 'ileri') + ' doğru sayıyoruz: ' + d.join(', ') + ', ▢. Boş yere hangi sayı gelir?', ses: 'Yüzer ' + (geri ? 'geriye' : 'ileri') + ' doğru sayıyoruz: ' + d.join(', ') + '. Sıradaki sayı kaçtır?',
    opts: s.opts, ans: s.ans, k: 100, cikti: 'MAT.3.1.4',
    why: 'Yüzer ' + (geri ? 'geriye' : 'ileri') + ' sayarken her adımda bir yüzlük ' + (geri ? 'azalır' : 'artar') + '. ' + son + ' sayısı ' + son / 100 + ' yüzlüktür; bir yüzlük ' + (geri ? 'azalınca ' : 'artınca ') + ans / 100 + ' yüzlük olur. ' + ans / 100 + ' yüzlük ' + ans + ' eder' + (ans === 1000 ? ' (bin)' : '') + '. Sıradaki sayı ' + ans + ' olur.' };
};

/* ===== MAT.3.1.5 tek ve çift sayılar =====
   Program: tek ve çift sayılar eşit paylaşılabilme üzerinden kavratılır; önce 10'a, sonra 20'ye kadar; 0 çift sayıdır;
   ikişer sayma ile ilişki; ardından 100'e ve 1000'e kadar sayılar (birler basamağına bakma). */
function ciftMi(n) { return n % 2 === 0; }
function tcSayi(r, ust, cift) { let n = r.int(ust <= 20 ? 1 : ust <= 100 ? 21 : 101, ust); if (ciftMi(n) !== cift) n += n < ust ? 1 : -1; return n; }
function tcNeden(n) { return n + ' sayısının birler basamağı ' + n % 10; }
/* Verilenlerden tek / çift olanı seçme */
TURLER.tcSec = function (r) {
  const ust = r.pick([20, 20, 100, 100, 1000]), cift = r() < 0.5, gor = {}, kotu = [];
  const sifir = ust === 20 && cift && r() < 0.2, ans = sifir ? 0 : tcSayi(r, ust, cift);
  gor[ans] = 1; let g = 0;
  while (kotu.length < 3 && g++ < 200) { const c = tcSayi(r, ust, !cift); if (!gor[c]) { gor[c] = 1; kotu.push(c); } }
  const sira = r.shuffle([ans].concat(kotu));
  return { q: 'Aşağıdaki sayılardan hangisi ' + (cift ? 'çift' : 'tek') + ' sayıdır?', opts: sira.map(String), ans: sira.indexOf(ans), ust: ust, cikti: 'MAT.3.1.5',
    why: ans === 0 ? '0 çift sayıdır: hiç nesne yoksa iki kişiye eşit paylaştırırken artan olmaz. İkişer geriye sayarken de 4, 2, 0 deriz. Öteki sayıların birler basamağı tek rakamdır.'
      : (cift ? 'Çift sayıların birler basamağında 0, 2, 4, 6 ya da 8 bulunur. ' : 'Tek sayıların birler basamağında 1, 3, 5, 7 ya da 9 bulunur. ') + tcNeden(ans) + '; bu yüzden ' + ans + (cift ? ' çift' : ' tek') + ' sayıdır. Öteki sayılar ' + (cift ? 'tek' : 'çift') + ' sayıdır.' };
};
/* Gerekçesiyle: sayı neden tek / çift? */
TURLER.tcBirler = function (r) {
  const n = r() < 0.5 ? r.int(23, 98) : r.int(123, 987), cift = ciftMi(n), b = n % 10, o = Math.floor(n / 10) % 10, y = Math.floor(n / 100);
  const dogru = (cift ? 'Çift' : 'Tek') + ' sayıdır; çünkü birler basamağı ' + b;
  const ust = n > 99 ? ['yüzler basamağı ' + y, ciftMi(y)] : ['onlar basamağı ' + o, ciftMi(o)];
  const kotu = [(cift ? 'Tek' : 'Çift') + ' sayıdır; çünkü birler basamağı ' + b, (ust[1] === cift ? (cift ? 'Tek' : 'Çift') : (ust[1] ? 'Çift' : 'Tek')) + ' sayıdır; çünkü ' + ust[0], (cift ? 'Tek' : 'Çift') + ' sayıdır; çünkü ' + (n > 99 ? 'üç' : 'iki') + ' basamaklıdır'];
  const sira = r.shuffle([dogru].concat(kotu));
  return { q: n + ' sayısı için hangisi doğrudur?', opts: sira, ans: sira.indexOf(dogru), uzun: true, ust: n > 99 ? 1000 : 100, cikti: 'MAT.3.1.5',
    why: 'Bir sayının tek mi çift mi olduğunu birler basamağı gösterir; onluklar ve yüzlükler her zaman eşit paylaşılır. ' + tcNeden(n) + '. ' + b + (cift ? ' çift' : ' tek') + ' olduğu için ' + n + ' sayısı da ' + (cift ? 'çift' : 'tek') + ' sayıdır.' };
};
/* Eşit paylaşma: 20'ye kadar */
const TC_NESNE = ['ceviz', 'bilye', 'kalem', 'çilek', 'balon', 'fındık'];
TURLER.tcPaylas = function (r) {
  const n = r.int(5, 20), h = Math.floor(n / 2), artar = n % 2 === 1, ad = r.pick(TC_NESNE);
  const soz = function (k, a) { return 'Her birine ' + k + ' ' + ad + ' düşer, ' + (a ? '1 ' + ad + ' artar' : ad + ' artmaz'); };
  const dogru = soz(h, artar), sira = r.shuffle([dogru, soz(h, !artar), soz(h + 1, false), soz(h - 1, true)]);
  return { q: n + ' ' + ad + ' iki arkadaş arasında eşit paylaşılıyor. Hangisi doğrudur?', opts: sira, ans: sira.indexOf(dogru), uzun: true, ust: 20, cikti: 'MAT.3.1.5',
    why: n + ' ' + ad + ' birer birer dağıtılır: ' + h + ' + ' + h + ' = ' + 2 * h + '. ' + dogru + '. ' + (artar ? 'Artan olduğu için ' + n + ' tek sayıdır.' : 'Artan olmadığı için ' + n + ' çift sayıdır.') };
};
/* İkişer eşleştirme: eşsiz kalan var mı? */
TURLER.tcEsli = function (r) {
  const n = r.int(5, 20), ad = r.pick(['çorap', 'eldiven', 'terlik', 'patik']), artar = n % 2 === 1, sira = r.shuffle(['Hiç kalmaz', '1', '2', '3']), dogru = artar ? '1' : 'Hiç kalmaz';
  return { q: n + ' ' + ad + ' ikişer ikişer eşleştiriliyor. Eşi olmayan kaç ' + ad + ' kalır?', opts: sira, ans: sira.indexOf(dogru), ust: 20, cikti: 'MAT.3.1.5',
    why: n + ' ' + ad + ' ikişer ikişer eşleştirilince ikişerli ' + Math.floor(n / 2) + ' grup oluşur. ' + (artar ? '1 ' + ad + ' eşsiz kalır; çünkü ' + n + ' tek sayıdır.' : 'Eşsiz ' + ad + ' kalmaz; çünkü ' + n + ' çift sayıdır. Cevap: Hiç kalmaz.') };
};
/* Kaç tanesi tek / çift? */
TURLER.tcKac = function (r) {
  const ust = r.pick([20, 100, 100]), cift = r() < 0.5, kac = r.int(1, 4), gor = {}, v = [];
  let g = 0;
  while (v.length < 5 && g++ < 300) { const c = tcSayi(r, ust, v.length < kac ? cift : !cift); if (!gor[c]) { gor[c] = 1; v.push(c); } }
  const d = r.shuffle(v), uyan = d.filter(function (x) { return ciftMi(x) === cift; });
  const s = secenekler(r, kac, [kac + 1, kac - 1, kac + 2, kac - 2, 5]);
  return { q: d.join(', ') + ' sayılarından kaç tanesi ' + (cift ? 'çift' : 'tek') + ' sayıdır?', opts: s.opts, ans: s.ans, ust: ust, cikti: 'MAT.3.1.5',
    why: 'Birler basamaklarına bakarız. ' + (cift ? 'Çift' : 'Tek') + ' olanlar: ' + uyan.join(', ') + '. ' + (cift ? 'Çift' : 'Tek') + ' sayıların sayısı ' + kac + ' olur.' };
};
/* Hemen sonra / önce gelen tek ya da çift sayı */
TURLER.tcArdisik = function (r) {
  const n = r() < 0.5 ? r.int(11, 97) : r.int(102, 997), sonra = r() < 0.6, cift = r() < 0.5, yon = sonra ? 1 : -1;
  const ans = ciftMi(n + yon) === cift ? n + yon : n + 2 * yon, sira = r.shuffle([n - 2, n - 1, n + 1, n + 2]);
  return { q: n + ' sayısından hemen ' + (sonra ? 'sonra' : 'önce') + ' gelen ' + (cift ? 'çift' : 'tek') + ' sayı hangisidir?', opts: sira.map(String), ans: sira.indexOf(ans), ust: n > 99 ? 1000 : 100, cikti: 'MAT.3.1.5',
    why: 'Tek ve çift sayılar sırayla gelir. ' + n + (ciftMi(n) ? ' çift' : ' tek') + ' sayıdır. ' + (ans === n + yon ? 'Ondan hemen ' + (sonra ? 'sonra' : 'önce') + ' gelen ' + ans + (cift ? ' çift' : ' tek') + ' sayıdır.' : 'Hemen ' + (sonra ? 'sonra' : 'önce') + ' gelen ' + (n + yon) + (cift ? ' tek' : ' çift') + ' sayıdır; ondan ' + (sonra ? 'sonraki' : 'önceki') + ' ' + ans + (cift ? ' çift' : ' tek') + ' sayıdır.') + ' Cevap ' + ans + ' olur.' };
};
/* Hepsi tek / hepsi çift olan grup */
TURLER.tcGrup = function (r) {
  const cift = r() < 0.5, uc = function (bozuk) { const gor = {}, v = []; let g = 0; while (v.length < 3 && g++ < 200) { const c = tcSayi(r, r.pick([20, 100, 1000]), v.length < bozuk ? !cift : cift); if (!gor[c]) { gor[c] = 1; v.push(c); } } return r.shuffle(v); };
  const iyi = uc(0), dogru = iyi.join(', '), gor = {}, kotu = [];
  gor[dogru] = 1; let g = 0;
  while (kotu.length < 3 && g++ < 100) { const t = uc(kotu.length === 2 ? 2 : 1).join(', '); if (!gor[t]) { gor[t] = 1; kotu.push(t); } }
  const sira = r.shuffle([dogru].concat(kotu));
  return { q: 'Hangi seçenekteki sayıların hepsi ' + (cift ? 'çift' : 'tek') + ' sayıdır?', opts: sira, ans: sira.indexOf(dogru), ust: 1000, cikti: 'MAT.3.1.5',
    why: dogru + ' sayılarının birler basamakları ' + iyi.map(function (x) { return x % 10; }).join(', ') + '; hepsi ' + (cift ? 'çift' : 'tek') + ' rakamdır. Öteki seçeneklerde en az bir ' + (cift ? 'tek' : 'çift') + ' sayı vardır.' };
};

const TUR_ADLARI = Object.keys(TURLER);
function soruUret(tur, seed) { const q = TURLER[tur](Rast(seed)); q.tur = tur; q.seed = seed; return q; }
/* Konu testi: her türden en az bir soru, toplam n soru; aynı soru metni yinelenmez */
function testUret(seed, n, turler) {
  const r = Rast(seed), sira = r.shuffle(turler || TUR_ADLARI), out = [], gor = {};
  /* konu testi: yalnız o konuda anlatılan bilgiden sor; ünite ve ara sınavda ilgili konularda anlatılan bilgilerin birleşiminden */
  let sin = null, kn = null;
  try { if (typeof D !== 'undefined' && D) { if (D.sinav && D.sinav.konular) sin = D.sinav.konular; else if (D.sahneler && D.sahneler.length && !D.sinav) kn = D; } } catch (e) { sin = kn = null; }
  const uygun = function (q) { try { if (sin) return bilgiTamamSinav(q, sin); if (kn) return bilgiTamam(q, kn); } catch (e) { /* süzgeçsiz */ } return true; };
  let i = 0, guard = 0;
  while (out.length < n && guard++ < 1500) {
    const q = soruUret(sira[i % sira.length], r.int(1, 2000000000));
    const key = q.q + '|' + (q.blok ? q.blok.y + '' + q.blok.o + q.blok.b : '') + '|' + (q.gk || '');
    if (!gor[key] && uygun(q)) { gor[key] = 1; out.push(q); i++; }
  }
  /* havuz küçükse aynı bilgiyi yeni seçenek dizilişiyle yeniden sor (anlatılmamış bilgiye hiç inme) */
  for (let g = 0; out.length < n && g < 1500; g++) {
    const q = soruUret(sira[g % sira.length], r.int(1, 2000000000));
    if (uygun(q)) out.push(q);
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = { RITIM: RITIM, karsilastirma: karsilastirma, buyuk: buyuk, oku: oku, basamaklar: basamaklar, soruUret: soruUret, testUret: testUret, TUR_ADLARI: TUR_ADLARI, nin: nin };
