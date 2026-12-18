/* ===== 4. konu: Tek ve çift sayılar (MAT.3.1.5) =====
   Program: tek ve çift sayılar eşit paylaşılabilme üzerinden kavratılır; önce 10'a, sonra 20'ye kadar; 0 çift sayıdır;
   ikişer sayma ile ilişkilendirilir; ardından 100'e ve 1000'e kadar sayılar. Konu önceki sınıflarda işlenmemiştir.
   Renk dili: çift mavi, tek turuncu (bütün sahnelerde, etkinlikte ve açıklamalarda aynı). */
const CIFT = ['#D9E8FF', '#1A4CB0'], TEK = ['#FFE4C7', '#B85A00'], NOTR = ['#FFFFFF', '#8A98B8'];
function elma(S, x, y) {
  return S.e(x, y, function (g) {
    svgEl('circle', { cx: 0, cy: 0, r: 13, fill: '#F4473F', stroke: '#A82A24', 'stroke-width': 2.5 }, g);
    svgEl('path', { d: 'M0 -13q2 -8 9 -9', fill: 'none', stroke: '#12784B', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    svgEl('circle', { cx: -4.5, cy: -4.5, r: 3, fill: '#FFFFFF', opacity: 0.7 }, g);
  });
}
function tabak(S, x, y, ad) {
  return S.e(x, y, function (g) {
    svgEl('ellipse', { cx: 0, cy: 0, rx: 92, ry: 26, fill: '#FFFFFF', stroke: '#C6D3EA', 'stroke-width': 3 }, g);
    svgEl('ellipse', { cx: 0, cy: -3, rx: 66, ry: 15, fill: '#F2F6FD', stroke: '#DCE5F5', 'stroke-width': 2 }, g);
    if (ad) yazi(g, 0, 52, ad, 18, '#5B6C93');
  });
}
function kutucuk(S, x, y, t, r) { return S.e(x, y, function (g) { svgEl('rect', { x: -24, y: -26, width: 48, height: 50, rx: 12, fill: r[0], stroke: r[1], 'stroke-width': 3 }, g); yazi(g, 0, 8, t, 26, r[1] === NOTR[1] ? '#22305A' : r[1]); }); }
function ikili(S, x, y, r) { return S.e(x, y, function (g) { svgEl('rect', { x: -16, y: -30, width: 32, height: 60, rx: 14, fill: r[0], stroke: r[1], 'stroke-width': 2.5 }, g); svgEl('circle', { cx: 0, cy: -14, r: 10, fill: r[1] }, g); svgEl('circle', { cx: 0, cy: 14, r: 10, fill: r[1] }, g); }); }
function tekli(S, x, y, r) { return S.e(x, y, function (g) { svgEl('rect', { x: -16, y: -30, width: 32, height: 60, rx: 14, fill: 'none', stroke: r[1], 'stroke-width': 2.5, 'stroke-dasharray': '5 5' }, g); svgEl('circle', { cx: 0, cy: 14, r: 10, fill: r[1] }, g); }); }

/* n elmayı iki tabağa birer birer dağıtma (6: artan yok, 7: bir elma artar) */
function paylasSahne(S, n, o) {
  const yarim = Math.floor(n / 2), artan = n % 2 === 1, bas = S.yazi(320, 40, o.baslik, 30, o.renk[1]);
  const t1 = tabak(S, 180, 236, 'Elif'), t2 = tabak(S, 460, 236, 'Can'), el = [];
  for (let i = 0; i < n; i++) el.push(elma(S, 320 + (i - (n - 1) / 2) * 44, 96));
  const s1 = S.yazi(180, 188, String(yarim), 34, '#22305A'), s2 = S.yazi(460, 188, String(yarim), 34, '#22305A');
  const halka = S.e(320, 150, function (g) { svgEl('circle', { cx: 0, cy: 0, r: 24, fill: 'none', stroke: TEK[1], 'stroke-width': 3.5, 'stroke-dasharray': '6 5' }, g); yazi(g, 0, 50, 'artan', 18, TEK[1]); });
  const sr = S.serit(o.serit, 334);
  S.adim(o.s1, o.a1, function () { gir(bas); el.forEach(function (e, i) { gir(e, 450, 200 + i * 90); }); gir(t1, 600, 500); gir(t2, 600, 650); });
  S.adim('Elmaları birer birer dağıtıyoruz: bir Elif\'e, bir Can\'a.', null, function () { for (let i = 0; i < 2 * yarim; i++) { const j = Math.floor(i / 2); git(el[i], (i % 2 === 0 ? 180 : 460) + (j - (yarim - 1) / 2) * 36, 222, 800, i * 330); } });
  S.adim(o.s3, o.a3, function () { gir(s1); gir(s2, 650, 150); if (artan) { git(el[n - 1], 320, 150, 800, 300); gir(halka, 600, 900); } });
  S.adim(o.s4, o.a4, function () { gir(sr); });
}
/* on kutucukluk sayı şeridi: önce nötr, sonra çiftler mavi, tekler turuncu */
function seritKur(S, bas0, y) {
  const x = function (i) { return 68 + i * 56; }, n = [], c = [], t = [];
  for (let i = 0; i < 10; i++) { const v = bas0 + i; n.push(kutucuk(S, x(i), y, String(v), NOTR)); (v % 2 === 0 ? c : t).push(kutucuk(S, x(i), y, String(v), v % 2 === 0 ? CIFT : TEK)); }
  return { x: x, notr: n, cift: c, tek: t };
}

const SAHNELER4 = [
  { b: 0, kur: function (S) {
      paylasSahne(S, 6, { baslik: 'Çift sayı', renk: CIFT, serit: '6 çift sayıdır: eşit paylaşılır, artan olmaz',
        s1: 'Merhaba! Bugün tek ve çift sayıları öğreniyoruz. Altı elmayı iki arkadaş arasında eşit paylaştıralım.', a1: 'Bugün tek ve çift sayıları öğreniyoruz. 6 elmayı iki arkadaş arasında eşit paylaştıralım.',
        s3: 'İkisine de üçer elma düştü. Hiç elma artmadı.', a3: 'İkisine de 3\'er elma düştü. Hiç elma artmadı.',
        s4: 'Altı, eşit paylaşılabiliyor. Böyle sayılara çift sayı deriz.', a4: '6 eşit paylaşılabiliyor. Böyle sayılara çift sayı deriz.' });
    } },
  { b: 0, kur: function (S) {
      paylasSahne(S, 7, { baslik: 'Tek sayı', renk: TEK, serit: '7 tek sayıdır: eşit paylaşılınca 1 artar',
        s1: 'Şimdi yedi elmayı paylaştıralım.', a1: 'Şimdi 7 elmayı paylaştıralım.',
        s3: 'İkisine de üçer elma düştü; ama bir elma arttı.', a3: 'İkisine de 3\'er elma düştü; ama 1 elma arttı.',
        s4: 'Yedi, eşit paylaşılamıyor. Böyle sayılara tek sayı deriz.', a4: '7 eşit paylaşılamıyor. Böyle sayılara tek sayı deriz.' });
    } },
  { b: 0, kur: function (S) {
      const bas = S.yazi(320, 40, 'İkişer ikişer eşleştirelim', 30, '#22305A'), sol = [], sag = [];
      for (let j = 0; j < 4; j++) { sol.push(ikili(S, 92 + j * 44, 140, CIFT)); sag.push(ikili(S, 372 + j * 44, 140, TEK)); }
      const yalniz = tekli(S, 372 + 4 * 44, 140, TEK);
      const n8 = S.yazi(158, 238, '8', 46, CIFT[1]), n9 = S.yazi(460, 238, '9', 46, TEK[1]), e8 = S.yazi(158, 274, 'çift sayı', 24, CIFT[1]), e9 = S.yazi(460, 274, 'tek sayı', 24, TEK[1]);
      const sr = S.serit('Çift: herkesin eşi var · Tek: biri eşsiz kalır', 334);
      S.adim('Bir sayının tek mi çift mi olduğunu, nesneleri ikişer ikişer eşleştirerek de anlarız.', null, function () { gir(bas); });
      S.adim('Sekiz nesneyi ikişer ikişer dizelim. Her nesnenin bir eşi var.', '8 nesneyi ikişer ikişer dizelim. Her nesnenin bir eşi var.', function () { sol.forEach(function (e, j) { gir(e, 500, j * 260); }); gir(n8, 600, 1100); });
      S.adim('Eşsiz kalan yok. Sekiz çift sayıdır.', 'Eşsiz kalan yok. 8 çift sayıdır.', function () { gir(e8); });
      S.adim('Şimdi dokuz nesneyi dizelim. Bir tanesi eşsiz kaldı.', 'Şimdi 9 nesneyi dizelim. Bir tanesi eşsiz kaldı.', function () { sag.forEach(function (e, j) { gir(e, 500, j * 260); }); gir(yalniz, 600, 1100); gir(n9, 600, 1300); });
      S.adim('Dokuz tek sayıdır.', '9 tek sayıdır.', function () { gir(e9); });
      S.adim('Çift sayılarda herkesin eşi vardır; tek sayılarda biri eşsiz kalır.', null, function () { gir(sr); });
    } },
  { b: 1, kur: function (S) {
      const bas = S.yazi(320, 34, '10\'a kadar tek ve çift sayılar', 28, '#22305A'), s = seritKur(S, 1, 160), yay = [];
      for (let i = 1; i < 9; i += 2) yay.push(kopru(S, s.x(i), s.x(i + 2), 160 - 30, '+2', CIFT[1]));
      const c = S.yazi(200, 232, 'çift: 2, 4, 6, 8, 10', 24, CIFT[1]), t = S.yazi(450, 232, 'tek: 1, 3, 5, 7, 9', 24, TEK[1]), sr = S.serit('Bir tek, bir çift: sırayla gelirler', 310);
      S.adim('Birden ona kadar olan sayılara bakalım.', '1\'den 10\'a kadar olan sayılara bakalım.', function () { gir(bas); s.notr.forEach(function (e, i) { gir(e, 420, 200 + i * 70); }); });
      S.adim('İki, dört, altı, sekiz ve on çift sayılardır.', '2, 4, 6, 8 ve 10 çift sayılardır.', function () { s.cift.forEach(function (e, i) { gir(e, 450, i * 200); }); gir(c, 600, 900); });
      S.adim('Bunlar, ikişer sayarken söylediğimiz sayılardır.', null, function () { yay.forEach(function (e, i) { gir(e, 450, i * 220); }); });
      S.adim('Bir, üç, beş, yedi ve dokuz ise tek sayılardır.', '1, 3, 5, 7 ve 9 ise tek sayılardır.', function () { s.tek.forEach(function (e, i) { gir(e, 450, i * 200); }); gir(t, 600, 900); });
      S.adim('Bir tek, bir çift: tek ve çift sayılar sırayla gelir.', null, function () { gir(sr); });
    } },
  { b: 1, kur: function (S) {
      const bas = S.yazi(320, 34, '20\'ye kadar ve sıfır', 28, '#22305A'), s = seritKur(S, 11, 104);
      const t1 = tabak(S, 150, 246, ''), t2 = tabak(S, 490, 246, ''), z0 = kutucuk(S, 320, 240, '0', NOTR), z1 = kutucuk(S, 320, 240, '0', CIFT), bos = S.yazi(320, 194, 'iki tabak da boş, artan yok', 20, '#5B6C93'), sr = S.serit('0 çift sayıdır', 322);
      S.adim('On birden yirmiye kadar da aynı düzen sürer.', '11\'den 20\'ye kadar da aynı düzen sürer.', function () { gir(bas); s.notr.forEach(function (e, i) { gir(e, 420, 200 + i * 70); }); });
      S.adim('On iki, on dört, on altı, on sekiz ve yirmi çift;', '12, 14, 16, 18 ve 20 çift;', function () { s.cift.forEach(function (e, i) { gir(e, 450, i * 200); }); });
      S.adim('on bir, on üç, on beş, on yedi ve on dokuz tek sayılardır.', '11, 13, 15, 17 ve 19 tek sayılardır.', function () { s.tek.forEach(function (e, i) { gir(e, 450, i * 200); }); });
      S.adim('Peki sıfır tek mi, çift mi?', 'Peki 0 tek mi, çift mi?', function () { gir(z0); });
      S.adim('Hiç elma yoksa iki tabak da boş kalır; artan elma olmaz.', null, function () { gir(t1); gir(t2, 650, 200); gir(bos, 600, 700); });
      S.adim('Bu yüzden sıfır çift sayıdır.', 'Bu yüzden 0 çift sayıdır.', function () { gir(z1); gir(sr, 600, 300); });
    } },
  { b: 2, kur: function (S) {
      const bas = S.yazi(320, 40, 'Birler basamağına bak', 30, '#22305A'), on = S.yazi(96, 196, '3', 96, '#5B6C93'), bir = S.yazi(152, 196, '4', 96, CIFT[1]), cer = cerceve(S, 152, 196, 58, 82, CIFT[1]), cb = [], kp = [];
      for (let i = 0; i < 3; i++) cb.push(S.cubuk(266 + i * 24, 90, 12));
      for (let i = 0; i < 4; i++) kp.push(S.kup(456 + (i % 2) * 22, 164 + Math.floor(i / 2) * 22, 18));
      const n1 = S.yazi(296, 244, '10 = 5 + 5', 22, RB.o[1]), n2 = S.yazi(476, 244, '4 = 2 + 2', 22, RB.b[1]), sr = S.serit('34 → birler basamağı 4 → çift sayı', 322);
      S.adim('Büyük sayılarda nesneleri tek tek paylaştırmamıza gerek yok.', null, function () { gir(bas); });
      S.adim('Otuz dört sayısına bakalım: üç onluk ve dört birlik.', '34 sayısına bakalım: 3 onluk ve 4 birlik.', function () { gir(on); gir(bir, 650, 120); cb.forEach(function (e, i) { gir(e, 500, 500 + i * 150); }); kp.forEach(function (e, i) { gir(e, 400, 1000 + i * 110); }); });
      S.adim('Onluklar her zaman eşit paylaşılır; çünkü on, beş ve beş eder.', 'Onluklar her zaman eşit paylaşılır; çünkü 10, 5 ve 5 eder.', function () { gir(n1); });
      S.adim('Öyleyse yalnızca birliklere bakmak yeter. Dört birlik eşit paylaşılır.', 'Öyleyse yalnızca birliklere bakmak yeter. 4 birlik eşit paylaşılır.', function () { gir(cer); gir(n2, 650, 300); });
      S.adim('Birler basamağı çift olduğu için otuz dört çift sayıdır.', 'Birler basamağı çift olduğu için 34 çift sayıdır.', function () { gir(sr); });
    } },
  { b: 2, kur: function (S) {
      const bas = S.yazi(320, 36, 'Tek mi, çift mi?', 30, '#22305A'), on = S.yazi(84, 178, '5', 84, '#5B6C93'), bir = S.yazi(134, 178, '7', 84, TEK[1]), cer = cerceve(S, 134, 178, 52, 72, TEK[1]), et = S.yazi(110, 226, 'tek sayı', 24, TEK[1]);
      const ck = [0, 2, 4, 6, 8].map(function (d, i) { return kutucuk(S, 290 + i * 62, 116, String(d), CIFT); }), tk = [1, 3, 5, 7, 9].map(function (d, i) { return kutucuk(S, 290 + i * 62, 214, String(d), TEK); });
      const cl = S.yazi(414, 76, 'birler basamağı böyleyse çift', 20, CIFT[1]), tl = S.yazi(414, 174, 'birler basamağı böyleyse tek', 20, TEK[1]), sr = S.serit('Tek mi, çift mi? Birler basamağı söyler', 322);
      S.adim('Elli yedi sayısında birler basamağı yedi.', '57 sayısında birler basamağı 7.', function () { gir(bas); gir(on); gir(bir, 650, 120); gir(cer, 600, 600); });
      S.adim('Yedi nesne eşit paylaşılamaz, biri artar. Elli yedi tek sayıdır.', '7 nesne eşit paylaşılamaz, biri artar. 57 tek sayıdır.', function () { gir(et); });
      S.adim('Kuralı toplayalım. Birler basamağı sıfır, iki, dört, altı ya da sekiz olan sayılar çifttir.', 'Birler basamağı 0, 2, 4, 6 ya da 8 olan sayılar çifttir.', function () { gir(cl); ck.forEach(function (e, i) { gir(e, 450, 200 + i * 170); }); });
      S.adim('Birler basamağı bir, üç, beş, yedi ya da dokuz olan sayılar tektir.', 'Birler basamağı 1, 3, 5, 7 ya da 9 olan sayılar tektir.', function () { gir(tl); tk.forEach(function (e, i) { gir(e, 450, 200 + i * 170); }); });
      S.adim('Bir sayının tek mi çift mi olduğunu birler basamağı söyler.', null, function () { gir(sr); });
    } },
  { b: 2, kur: function (S) {
      const bas = S.yazi(320, 40, '1000\'e kadar sayılarda', 30, '#22305A');
      const uc = function (x, n, r, ad) { const d = String(n); return [S.yazi(x - 18.5, 168, d.slice(0, 2), 64, '#5B6C93'), S.yazi(x + 37, 168, d.charAt(2), 64, r[1]), cerceve(S, x + 37, 168, 42, 56, r[1]), S.yazi(x + 9, 222, ad, 24, r[1])]; };
      const a = uc(112, 358, CIFT, 'çift sayı'), b = uc(320, 721, TEK, 'tek sayı'), c = uc(528, 600, CIFT, 'çift sayı'), sr = S.serit('Yüzlük ve onluklar eşit paylaşılır; birlere bak', 322);
      const goster = function (v) { gir(v[0]); gir(v[1], 650, 100); gir(v[2], 600, 550); gir(v[3], 600, 900); };
      S.adim('Bu kural bine kadar bütün sayılarda işe yarar.', 'Bu kural 1000\'e kadar bütün sayılarda işe yarar.', function () { gir(bas); });
      S.adim('Üç yüz elli sekizin birler basamağı sekiz: çift sayı.', '358: birler basamağı 8, çift sayı.', function () { goster(a); });
      S.adim('Yedi yüz yirmi birin birler basamağı bir: tek sayı.', '721: birler basamağı 1, tek sayı.', function () { goster(b); });
      S.adim('Altı yüzün birler basamağı sıfır: çift sayı.', '600: birler basamağı 0, çift sayı.', function () { goster(c); });
      S.adim('Yüzlükler ve onluklar her zaman eşit paylaşılır; birler basamağına bakmak yeter.', null, function () { gir(sr); });
    } },
  { b: 2, kur: function (S) {
      const bas = S.yazi(320, 48, 'Aklında kalsın', 32, '#5A2FB0');
      const kart = function (y, t, renk, boy) { return S.e(320, y, function (n) { svgEl('rect', { x: -275, y: -30, width: 550, height: 50, rx: 16, fill: '#FFFFFF', stroke: renk, 'stroke-width': 3 }, n); yazi(n, 0, 6, t, boy || 21, '#22305A'); }); };
      const k1 = kart(110, 'Çift sayı: eşit paylaşılır, artan olmaz', CIFT[1]), k2 = kart(172, 'Tek sayı: eşit paylaşılınca 1 artar', TEK[1]), k3 = kart(234, '0 çift sayıdır · Tek ve çift sayılar sırayla gelir', '#8E5BEA'), k4 = kart(296, 'Birler basamağı 0, 2, 4, 6, 8 ise çift; 1, 3, 5, 7, 9 ise tek', RB.o[1], 18.5);
      S.adim('Aklında kalsın.', null, function () { gir(bas); });
      S.adim('Çift sayılar eşit paylaşılır, artan olmaz.', null, function () { gir(k1); });
      S.adim('Tek sayılar eşit paylaşılınca bir artar.', 'Tek sayılar eşit paylaşılınca 1 artar.', function () { gir(k2); });
      S.adim('Sıfır çift sayıdır. Tek ve çift sayılar sırayla gelir.', '0 çift sayıdır. Tek ve çift sayılar sırayla gelir.', function () { gir(k3); });
      S.adim('Birler basamağı sıfır, iki, dört, altı ya da sekiz ise sayı çifttir; bir, üç, beş, yedi ya da dokuz ise tektir.', 'Birler basamağı 0, 2, 4, 6, 8 ise sayı çifttir; 1, 3, 5, 7, 9 ise tektir.', function () { gir(k4); });
    } }
];

/* Sen dene: 2 tur eşleştirme (nesneleri ikişer eşleştir, tek mi çift mi karar ver) + 2 tur sınıflandırma (her sayıya tek ya da çift de) */
const DeneTekCift = {
  tur: 0, g: [], es: 0, secim: null, sec: {},
  basla: function () {
    const r = Rast(Math.floor(Math.random() * 1e9) + 1), ilkTek = r() < 0.5;
    let a = r.int(7, 12), b = r.int(13, 20);
    if ((a % 2 === 1) !== ilkTek) a += a < 12 ? 1 : -1;
    if ((b % 2 === 1) === ilkTek) b += b < 20 ? 1 : -1;
    const alti = function (lo, hi) {
      const gor = {}, v = []; let g = 0;
      while (v.length < 6 && g++ < 300) { let c = r.int(lo, hi); if ((c % 2 === 0) !== (v.length % 2 === 0)) c += c < hi ? 1 : -1; if (!gor[c]) { gor[c] = 1; v.push(c); } }
      return r.shuffle(v);
    };
    this.g = [{ t: 'es', n: a }, { t: 'es', n: b }, { t: 'sinif', v: alti(21, 99) }, { t: 'sinif', v: alti(101, 999) }];
    this.tur = 0; this.yeni();
  },
  yeni: function () {
    const g = this.g[this.tur]; this.es = 0; this.secim = null; this.sec = {}; dnSifirla(); dnTur(this.g.length, this.tur);
    if (g.t === 'es') { dnBalon(g.n + ' nesne var. "İkişer eşleştir" düğmesine basarak hepsini eşleştir; sonra bu sayının tek mi çift mi olduğuna karar ver.'); Ses.soyle(oku(g.n) + ' nesneyi ikişer ikişer eşleştir. Sonra bu sayının tek mi çift mi olduğuna karar ver.'); }
    else { dnBalon('Her sayının altındaki düğmelerden birine dokun: tek mi, çift mi? Birler basamağına bak.'); Ses.soyle('Her sayı için tek mi çift mi olduğunu seç. Birler basamağına bak.'); }
    this.ciz();
  },
  ciz: function () {
    const g = this.g[this.tur], self = this, alan = $('#dn-alan');
    if (g.t === 'es') {
      const kalan = g.n - 2 * this.es; let h = '';
      for (let i = 0; i < this.es; i++) h += '<span class="es"><i></i><i></i></span>';
      for (let i = 0; i < kalan; i++) h += '<i></i>';
      alan.innerHTML = '<div class="hedef"><div class="num">' + g.n + '</div><p>' + this.es + ' ikili, ' + kalan + ' eşsiz nesne</p></div><div class="esler" role="img" aria-label="' + this.es + ' ikili, ' + kalan + ' eşsiz nesne">' + h + '</div>' +
        '<div class="orta"><button class="btn sun" data-es="1"' + (kalan < 2 ? ' disabled' : '') + '>İkişer eşleştir</button><button class="btn" data-es="0"' + (this.es ? '' : ' disabled') + '>Baştan başla</button></div>' +
        '<div class="secenekler">' + [['tek', 'Tek sayı'], ['cift', 'Çift sayı']].map(function (x) { return '<button data-tc="' + x[0] + '" aria-pressed="' + (self.secim === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
      return;
    }
    alan.innerHTML = '<div class="tc-izgara">' + g.v.map(function (v) {
      return '<div class="tc-kart"><b>' + v + '</b><div><button data-sn="' + v + '" data-d="tek" aria-pressed="' + (self.sec[v] === 'tek') + '">Tek</button><button data-sn="' + v + '" data-d="cift" aria-pressed="' + (self.sec[v] === 'cift') + '">Çift</button></div></div>';
    }).join('') + '</div>';
  },
  tikla: function (e) {
    const g = this.g[this.tur], es = e.target.closest('[data-es]'), tc = e.target.closest('[data-tc]'), sn = e.target.closest('[data-sn]');
    if (!$('#dn-sonraki').hidden) return;
    if (es && !es.disabled) this.es = es.dataset.es === '1' ? Math.min(Math.floor(g.n / 2), this.es + 1) : 0;
    else if (tc) this.secim = tc.dataset.tc; else if (sn) this.sec[sn.dataset.sn] = sn.dataset.d; else return;
    $('#dn-geri').hidden = true; this.ciz();
  },
  kontrol: function () {
    const g = this.g[this.tur], self = this, son = this.tur === this.g.length - 1;
    if (g.t === 'es') {
      const kalan = g.n - 2 * this.es, tek = g.n % 2 === 1;
      if (kalan >= 2) { dnGeri(false, 'Önce eşleştirmeyi bitir: eşi olmayan ' + kalan + ' nesne var. "İkişer eşleştir" düğmesine basmaya devam et.'); return; }
      if (!this.secim) { dnGeri(false, 'Eşleştirme bitti. Şimdi karar ver: ' + g.n + ' tek mi, çift mi?'); return; }
      if ((this.secim === 'tek') === tek) { dnGeri(true, 'Doğru! ' + g.n + ' nesneden ' + this.es + ' ikili oluştu, ' + (tek ? '1 nesne eşsiz kaldı. ' + g.n + ' tek sayıdır.' : 'eşsiz kalan olmadı. ' + g.n + ' çift sayıdır.'), son); return; }
      dnGeri(false, 'Tekrar bak. ' + (tek ? '1 nesne eşsiz kaldı. Eşsiz kalan varsa sayı tektir.' : 'Eşsiz kalan nesne yok. Herkesin eşi varsa sayı çifttir.'));
      return;
    }
    const bos = g.v.filter(function (v) { return !self.sec[v]; }).length;
    if (bos) { dnGeri(false, 'Önce bütün sayılar için seçim yap: ' + bos + ' sayı kaldı.'); return; }
    const yanlis = g.v.filter(function (v) { return (self.sec[v] === 'cift') !== (v % 2 === 0); });
    if (!yanlis.length) {
      dnGeri(true, 'Harika! Çift sayılar: ' + g.v.filter(function (v) { return v % 2 === 0; }).join(', ') + '. Tek sayılar: ' + g.v.filter(function (v) { return v % 2 === 1; }).join(', ') + '. Hepsinde birler basamağına baktın.', son); return;
    }
    const w = yanlis[0], d = w % 10;
    dnGeri(false, w + ' sayısına tekrar bak: birler basamağı ' + d + '. ' + (d % 2 === 0 ? '0, 2, 4, 6 ve 8 çift rakamlardır.' : '1, 3, 5, 7 ve 9 tek rakamlardır.') + (yanlis.length > 1 ? ' Düzeltilecek ' + yanlis.length + ' sayı var.' : ''));
  },
  sonraki: function () { if (this.tur === this.g.length - 1) dnBitir(); else { this.tur++; this.yeni(); } }
};
DERSLER.push({ sinif: 3, ders: 'mat', birim: 0, id: 'm3-1-5', ad: 'Tek ve çift sayılar', cikti: 'MAT.3.1.5', bolumler: ['Eşit paylaşma ve eşleştirme', '20\'ye kadar tek ve çift sayılar', 'Birler basamağı kuralı'], sahneler: SAHNELER4, dene: DeneTekCift,
  turler: ['tcSec', 'tcBirler', 'tcPaylas', 'tcEsli', 'tcKac', 'tcArdisik', 'tcGrup'],
  soru: function (b) {
    for (let g = 0; g < 80; g++) {
      const seed = Math.floor(Math.random() * 1e9) + 1;
      const tur = b === 0 ? (seed % 2 ? 'tcPaylas' : 'tcEsli') : b === 1 ? (seed % 2 ? 'tcSec' : 'tcKac') : ['tcBirler', 'tcArdisik', 'tcGrup', 'tcSec'][seed % 4];
      const q = soruUret(tur, seed);
      if ((b === 1 && q.ust !== 20) || (b === 2 && q.ust === 20)) continue;
      return q;
    }
    return soruUret('tcPaylas', 7);
  } });
