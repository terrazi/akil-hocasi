/* ===== Bilgi Atölyesi örnek ders: ekran, animasyon motoru, etkinlik, test ===== */
const $ = function (s) { return document.querySelector(s); };
const NS = 'http://www.w3.org/2000/svg';
function svgEl(tag, at, parent, text) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text !== undefined) e.textContent = text; if (parent) parent.appendChild(e); return e; }
function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* ---- kayıt (örnek sürümde cihazda, hesapsız) ---- */
const Kayit = {
  al: function () { try { return JSON.parse(localStorage.getItem('ba1') || '{}'); } catch (e) { return this.bellek || {}; } },
  yaz: function (o) { this.bellek = o; try { localStorage.setItem('ba1', JSON.stringify(o)); } catch (e) { /* yoksay */ } }
};
const st = { kar: Kayit.al().kar || 'zipir', adim: 'izle', sesAcik: true };

/* ---- sesli anlatım: cihazın Türkçe sesi, karaktere göre ton ve hız ---- */
const Ses = (function () {
  const sy = window.speechSynthesis; let ses = null, sira = 0;
  function sec() { try { const v = sy.getVoices().filter(function (x) { return /^tr/i.test(x.lang); }); ses = v[0] || null; } catch (e) { ses = null; } }
  if (sy) { sec(); try { sy.onvoiceschanged = sec; } catch (e) { /* yoksay */ } }
  return {
    var: !!sy,
    turkce: function () { return !!ses; },
    soyle: function (metin, bitince) {
      const id = ++sira;
      if (!sy || !st.sesAcik) return false;
      try {
        if (sy.speaking || sy.pending) sy.cancel();   // art arda cümlelerde gereksiz iptal, bazı cihazlarda sesi yutuyor
        const u = new SpeechSynthesisUtterance(metin), k = krBul(st.kar);
        u.lang = 'tr-TR'; if (ses) u.voice = ses; u.rate = k.hiz; u.pitch = k.perde;
        u.onend = u.onerror = function () { if (id === sira) { Canli.konus(0); if (bitince) bitince(); } };
        sy.speak(u); Canli.konus(metin.length * 140 + 5000); return true;
      } catch (e) { return false; }
    },
    sus: function () { sira++; Canli.konus(0); try { if (sy) sy.cancel(); } catch (e) { /* yoksay */ } }
  };
})();

/* ---- onluk taban blokları: birlik sarı, onluk yeşil, yüzlük mavi. Bir resimde hep aynı ölçek (u) kullanılır:
   1 birlik = onluğun bir karesi, 1 onluk = yüzlüğün bir sırası. ---- */
const RB = { b: ['#FFC61A', '#B88600'], o: ['#3CCB8A', '#12784B'], y: ['#5B9BFF', '#1A4CB0'] };
function kup(p, x, y, u) { return svgEl('rect', { x: x, y: y, width: u, height: u, rx: u * 0.18, fill: RB.b[0], stroke: RB.b[1], 'stroke-width': Math.max(1.2, u * 0.13) }, p); }
function cubuk(p, x, y, u) {
  const g = svgEl('g', {}, p);
  svgEl('rect', { x: x, y: y, width: u, height: u * 10, rx: u * 0.18, fill: RB.o[0], stroke: RB.o[1], 'stroke-width': Math.max(1.2, u * 0.13) }, g);
  let d = ''; for (let i = 1; i < 10; i++) d += 'M' + x + ' ' + (y + i * u) + 'h' + u;
  svgEl('path', { d: d, stroke: RB.o[1], 'stroke-width': Math.max(0.8, u * 0.09), fill: 'none' }, g);
  return g;
}
function levha(p, x, y, u) {
  const g = svgEl('g', {}, p);
  svgEl('rect', { x: x, y: y, width: u * 10, height: u * 10, rx: u * 0.25, fill: RB.y[0], stroke: RB.y[1], 'stroke-width': Math.max(1.4, u * 0.15) }, g);
  let d = ''; for (let i = 1; i < 10; i++) d += 'M' + x + ' ' + (y + i * u) + 'h' + (u * 10) + 'M' + (x + i * u) + ' ' + y + 'v' + (u * 10);
  svgEl('path', { d: d, stroke: RB.y[1], 'stroke-width': Math.max(0.6, u * 0.07), fill: 'none', opacity: 0.75 }, g);
  return g;
}
function yazi(p, x, y, t, boy, renk, hiza) { return svgEl('text', { x: x, y: y, 'font-size': boy, fill: renk || '#22305A', 'text-anchor': hiza || 'middle' }, p, t); }
/* Sayıyı bloklarla çizer; hepsi aynı ölçekte (u = 10). sabit: tuval yüksekliği değişmesin (etkinlik ekranı) */
function bloklariCiz(svg, k, sabit) {
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  const u = 10, satir = Math.ceil(k.y / 5), y0 = 8 + (sabit ? 2 : satir) * 108;
  for (let i = 0; i < k.y; i++) levha(svg, 8 + (i % 5) * 108, 8 + Math.floor(i / 5) * 108, u);
  for (let i = 0; i < k.o; i++) cubuk(svg, 12 + i * 18, y0, u);
  for (let i = 0; i < k.b; i++) kup(svg, 200 + i * 22, y0 + 90, u);
  svg.setAttribute('viewBox', '0 0 556 ' + (y0 + 108));
}

/* ---- animasyon motoru ----
   Her sahne adımlardan oluşur. Bir adım = anlatıcının bir cümlesi + o cümlede sözü geçen nesnelerin
   ekrana girmesi ya da çıkması. Sıradaki adıma, cümle bittiğinde ve hareket tamamlandığında geçilir;
   böylece ses ile görüntü birlikte ilerler. Bütün hareketler yumuşak (yavaş başlar, yavaş biter). */
function ciz(e) { e.n.setAttribute('transform', 'translate(' + e.x.toFixed(2) + ' ' + e.y.toFixed(2) + ')'); e.n.setAttribute('opacity', e.o.toFixed(3)); }
const Tw = {
  l: [], raf: 0, ani: false, son: 0,
  ekle: function (e, hedef, ms, gec) {
    if (this.ani) { for (const k in hedef) e[k] = hedef[k]; ciz(e); return; }
    const hiz = window.__hiz || 1, t0 = performance.now() + (gec || 0) / hiz, d = Math.max(1, ms / hiz);
    for (const k in hedef) this.l.push({ e: e, k: k, b: hedef[k], t0: t0, d: d, a: undefined });
    this.son = Math.max(this.son, t0 + d);
    if (!this.raf) this.raf = requestAnimationFrame(Tw.kare);
  },
  kare: function () {
    const T = Tw, now = performance.now(), kalan = [];
    for (let i = 0; i < T.l.length; i++) {
      const w = T.l[i]; if (now < w.t0) { kalan.push(w); continue; }
      if (w.a === undefined) w.a = w.e[w.k];
      const u = Math.min(1, (now - w.t0) / w.d), q = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      w.e[w.k] = w.a + (w.b - w.a) * q; ciz(w.e); if (u < 1) kalan.push(w);
    }
    T.l = kalan; T.raf = kalan.length ? requestAnimationFrame(T.kare) : 0;
  },
  temizle: function () { this.l = []; this.son = 0; cancelAnimationFrame(this.raf); this.raf = 0; }
};
function gir(e, ms, gec) { if (e.o < 0.01) e.y = e.y0 + 8; Tw.ekle(e, { o: 1, y: e.y0 }, ms || 650, gec); return e; }
function cik(e, ms, gec) { Tw.ekle(e, { o: 0 }, ms || 500, gec); return e; }
function git(e, x, y, ms, gec) { e.y0 = y; Tw.ekle(e, { x: x, y: y }, ms || 1100, gec); return e; }
function Sahne(g) { this.g = g; this.adimlar = []; }
Sahne.prototype.e = function (x, y, kur) { const n = svgEl('g', {}, this.g); kur(n); const e = { n: n, x: x, y: y, y0: y, o: 0 }; ciz(e); return e; };
Sahne.prototype.adim = function (say, alt, fn) { this.adimlar.push({ say: say, alt: alt || say, fn: fn }); };
Sahne.prototype.yazi = function (x, y, t, boy, renk) { return this.e(x, y, function (n) { yazi(n, 0, 0, t, boy, renk); }); };
Sahne.prototype.kup = function (x, y, u) { return this.e(x, y, function (n) { kup(n, 0, 0, u); }); };
Sahne.prototype.cubuk = function (x, y, u) { return this.e(x, y, function (n) { cubuk(n, 0, 0, u); }); };
Sahne.prototype.levha = function (x, y, u) { return this.e(x, y, function (n) { levha(n, 0, 0, u); }); };
Sahne.prototype.serit = function (t, y) { return this.e(320, y || 334, function (n) { svgEl('rect', { x: -260, y: -27, width: 520, height: 40, rx: 20, fill: '#FFFFFF', stroke: '#C6D3EA', 'stroke-width': 2.5 }, n); yazi(n, 0, 2, t, 22, '#22305A'); }); };
Sahne.prototype.tablo = function (x, y, rakamlar) {
  const adlar = ['Yüzler', 'Onlar', 'Birler'], renk = [RB.y, RB.o, RB.b], self = this;
  const kutu = this.e(x, y, function (n) {
    for (let i = 0; i < 3; i++) {
      svgEl('rect', { x: i * 92, y: 0, width: 86, height: 34, rx: 10, fill: renk[i][0], stroke: renk[i][1], 'stroke-width': 2.5 }, n);
      yazi(n, i * 92 + 43, 24, adlar[i], 19, i === 2 ? '#4A3600' : '#FFFFFF');
      svgEl('rect', { x: i * 92, y: 40, width: 86, height: 74, rx: 12, fill: '#FFFFFF', stroke: renk[i][1], 'stroke-width': 2.5 }, n);
    }
  });
  return { kutu: kutu, r: rakamlar.map(function (d, i) { return self.yazi(x + i * 92 + 43, y + 98, String(d), 58, renk[i][1]); }) };
};

/* ---- dersin sahneleri: 4 bölüm. Her adımda: say = sesli anlatım (sayılar okunuşuyla), alt = ekrandaki altyazı ---- */
const BOLUMLER = ['Birlik, onluk, yüzlük', 'Üç basamaklı sayıyı oluşturalım', 'Basamak değeri ve çözümleme', 'Sıfır olan basamaklar'];
const YUZLER = ['Yüz.', 'İki yüz.', 'Üç yüz.', 'Dört yüz.', 'Beş yüz.', 'Altı yüz.', 'Yedi yüz.', 'Sekiz yüz.', 'Dokuz yüz.'];
const SAHNELER = [
  { b: 0, kur: function (S) {
      const bas = S.yazi(320, 170, 'Üç basamaklı sayılar', 44, '#22305A'), alt = S.yazi(320, 214, '1000\'e kadar', 26, '#5A2FB0');
      const kupler = [], cubuklar = [];
      for (let i = 0; i < 10; i++) kupler.push(S.kup(40 + i * 30, 150, 22));
      const ilk = S.cubuk(40, 40, 22);
      for (let i = 1; i < 10; i++) cubuklar.push(S.cubuk(40 + i * 30, 40, 22));
      const lev = S.levha(40, 40, 22);
      const e1 = S.yazi(470, 110, '10 birlik = 1 onluk', 25, '#12784B'), e2 = S.yazi(470, 166, '10 onluk = 1 yüzlük', 25, '#1A4CB0'), e3 = S.yazi(470, 222, '1 yüzlük = 100 birlik', 25, '#7A5900');
      S.adim('Merhaba! Bugün üç basamaklı sayıları öğreniyoruz.', null, function () { gir(bas); gir(alt, 650, 250); });
      S.adim('Önce hatırlayalım. On birlik, bir onluk eder.', 'Önce hatırlayalım: 10 birlik, 1 onluk eder.', function () {
        cik(bas); cik(alt);
        kupler.forEach(function (k, i) { gir(k, 500, 350 + i * 40); git(k, 40, 40 + i * 22, 1200, 1500); cik(k, 450, 2950); });
        gir(ilk, 500, 2800); gir(e1, 650, 2900);
      });
      S.adim('On onluk, bir yüzlük eder.', '10 onluk, 1 yüzlük eder.', function () {
        cubuklar.forEach(function (c, i) { gir(c, 500, i * 45); git(c, 40 + (i + 1) * 22, 40, 1200, 1300); cik(c, 450, 2750); });
        cik(ilk, 450, 2750); gir(lev, 500, 2600); gir(e2, 650, 2700);
      });
      S.adim('Bir yüzlükte yüz tane birlik vardır.', '1 yüzlükte 100 tane birlik vardır.', function () { gir(e3); });
    } },
  { b: 0, kur: function (S) {
      const lv = [], sy = [];
      for (let i = 0; i < 10; i++) { const x = 44 + (i % 5) * 114, y = 20 + Math.floor(i / 5) * 132; lv.push(S.levha(x, y, 9)); sy.push(S.yazi(x + 45, y + 114, String((i + 1) * 100), 22, i === 9 ? '#5A2FB0' : '#1A4CB0')); }
      const sr = S.serit('10 yüzlük = 1000 (bin)');
      S.adim('Şimdi yüzlükleri yüzer yüzer sayalım.', 'Yüzlükleri yüzer yüzer sayalım.', null);
      YUZLER.forEach(function (t, i) { S.adim(t, String((i + 1) * 100), function () { gir(lv[i], 550); gir(sy[i], 550, 120); }); });
      S.adim('Bin.', '1000', function () { gir(lv[9], 550); gir(sy[9], 550, 120); });
      S.adim('On tane yüzlük, bin eder. Bin, dört basamaklı bir sayıdır.', '10 yüzlük bin eder. Bin, dört basamaklı bir sayıdır.', function () { gir(sr); });
    } },
  { b: 1, kur: function (S) {
      const u = 13, lv = [S.levha(24, 36, u), S.levha(164, 36, u)], cb = [], kp = [];
      for (let i = 0; i < 4; i++) cb.push(S.cubuk(322 + i * 24, 36, u));
      for (let i = 0; i < 3; i++) kp.push(S.kup(446 + i * 24, 36 + 9 * u, u));
      const a1 = S.yazi(159, 204, '2 yüzlük', 25, '#1A4CB0'), a2 = S.yazi(364, 204, '4 onluk', 25, '#12784B'), a3 = S.yazi(476, 204, '3 birlik', 25, '#7A5900');
      const d1 = S.yazi(159, 254, '200', 44, '#1A4CB0'), d2 = S.yazi(364, 254, '40', 44, '#12784B'), d3 = S.yazi(476, 254, '3', 44, '#7A5900');
      S.adim('Bu bloklara bakalım.', null, function () { lv.concat(cb, kp).forEach(function (e, i) { gir(e, 600, i * 60); }); });
      S.adim('İki yüzlük,', '2 yüzlük,', function () { gir(a1); });
      S.adim('dört onluk', '4 onluk', function () { gir(a2); });
      S.adim('ve üç birlik var.', 've 3 birlik var.', function () { gir(a3); });
      S.adim('İki yüzlük, iki yüz eder.', '2 yüzlük 200 eder.', function () { gir(d1); });
      S.adim('Dört onluk, kırk eder.', '4 onluk 40 eder.', function () { gir(d2); });
      S.adim('Üç birlik, üç eder.', '3 birlik 3 eder.', function () { gir(d3); });
    } },
  { b: 1, kur: function (S) {
      const u = 7, kucuk = [S.levha(40, 22, u), S.levha(118, 22, u)];
      for (let i = 0; i < 4; i++) kucuk.push(S.cubuk(200 + i * 13, 22, u));
      for (let i = 0; i < 3; i++) kucuk.push(S.kup(262 + i * 13, 22 + 9 * u, u));
      const t = S.tablo(30, 124, [2, 4, 3]), buyuk = S.yazi(480, 150, '243', 84, '#22305A'), oku1 = S.yazi(480, 204, 'iki yüz kırk üç', 28, '#5A2FB0');
      S.adim('Sayıyı basamak tablosuna yazalım.', null, function () { kucuk.forEach(function (e) { gir(e, 500); }); gir(t.kutu, 650, 300); });
      S.adim('Yüzler basamağına iki,', 'Yüzler basamağına 2,', function () { gir(t.r[0]); });
      S.adim('onlar basamağına dört,', 'onlar basamağına 4,', function () { gir(t.r[1]); });
      S.adim('birler basamağına üç yazarız.', 'birler basamağına 3 yazarız.', function () { gir(t.r[2]); });
      S.adim('Sayımız iki yüz kırk üç.', 'Sayımız 243: iki yüz kırk üç.', function () { gir(buyuk); gir(oku1, 650, 350); });
    } },
  { b: 2, kur: function (S) {
      const rk = [RB.y[1], RB.o[1], '#B88600'], rak = ['2', '4', '3'], deg = ['200', '40', '3'], ad = ['yüzler', 'onlar', 'birler'], bas = S.yazi(320, 40, 'Basamak değeri', 28, '#22305A');
      const R = [], O = [], D = [], A = [];
      for (let i = 0; i < 3; i++) {
        const x = 190 + i * 130;
        R.push(S.yazi(x, 136, rak[i], 96, rk[i]));
        O.push(S.e(x, 156, function (n) { svgEl('path', { d: 'M0 0v44M-10 32l10 14 10-14', fill: 'none', stroke: rk[i], 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, n); }));
        D.push(S.yazi(x, 258, deg[i], 54, rk[i])); A.push(S.yazi(x, 288, ad[i] + ' basamağı', 17, '#5B6C93'));
      }
      const tek = S.serit('4 tek başına 4; onlar basamağında 40');
      S.adim('Bir rakamın basamak değeri, bulunduğu basamağa göre değişir.', null, function () { gir(bas); R.forEach(function (e, i) { gir(e, 650, 250 + i * 120); }); });
      S.adim('İki yüz kırk üç sayısında, ikinin basamak değeri iki yüz.', '243 sayısında 2\'nin basamak değeri 200.', function () { gir(O[0], 500); gir(D[0], 650, 250); gir(A[0], 650, 250); });
      S.adim('Dördün basamak değeri kırk.', '4\'ün basamak değeri 40.', function () { gir(O[1], 500); gir(D[1], 650, 250); gir(A[1], 650, 250); });
      S.adim('Üçün basamak değeri üçtür.', '3\'ün basamak değeri 3\'tür.', function () { gir(O[2], 500); gir(D[2], 650, 250); gir(A[2], 650, 250); });
      S.adim('Dört rakamı tek başına dörttür. Ama onlar basamağında olduğu için burada değeri kırktır.', '4 rakamı tek başına 4\'tür. Onlar basamağında olduğu için burada değeri 40\'tır.', function () { A.forEach(function (e) { cik(e); }); gir(tek, 650, 300); });
    } },
  { b: 2, kur: function (S) {
      const bas = S.yazi(320, 58, 'Sayıyı çözümleme', 28, '#22305A');
      const p = [['243', 104, '#22305A'], ['=', 198, '#22305A'], ['200', 286, RB.y[1]], ['+', 374, '#22305A'], ['40', 436, RB.o[1]], ['+', 502, '#22305A'], ['3', 552, '#B88600']].map(function (x) { return S.yazi(x[1], 180, x[0], 62, x[2]); });
      const sr = S.serit('2 yüzlük + 4 onluk + 3 birlik', 262), ad = S.serit('Buna "çözümleme" denir');
      S.adim('Basamak değerlerini toplarsak sayının kendisini buluruz.', null, function () { gir(bas); gir(p[0], 650, 250); gir(p[1], 650, 500); });
      S.adim('İki yüz,', '200', function () { gir(p[2]); });
      S.adim('artı kırk,', '+ 40', function () { gir(p[3], 450); gir(p[4], 650, 200); });
      S.adim('artı üç,', '+ 3', function () { gir(p[5], 450); gir(p[6], 650, 200); });
      S.adim('iki yüz kırk üç eder.', '200 + 40 + 3 = 243', function () { gir(sr); });
      S.adim('Buna sayıyı çözümleme denir.', null, function () { gir(ad); });
    } },
  { b: 3, kur: function (S) {
      const u = 7, lv = [S.levha(24, 20, u), S.levha(102, 20, u), S.levha(180, 20, u)], kp = [];
      const bos = S.e(262, 20, function (n) { svgEl('rect', { x: 0, y: 0, width: 58, height: 70, rx: 10, fill: 'none', stroke: RB.o[1], 'stroke-width': 3, 'stroke-dasharray': '7 6' }, n); yazi(n, 29, 31, 'onluk', 16, RB.o[1]); yazi(n, 29, 52, 'yok', 16, RB.o[1]); });
      for (let i = 0; i < 5; i++) kp.push(S.kup(338 + i * 13, 20 + 9 * u, u));
      const t = S.tablo(30, 118, [3, 0, 5]), buyuk = S.yazi(480, 160, '305', 84, '#22305A'), oku1 = S.yazi(480, 210, 'üç yüz beş', 28, '#5A2FB0'), yn = S.yazi(480, 256, '35 değil!', 24, '#A82A24');
      S.adim('Dikkat! Bu sayıda üç yüzlük', 'Dikkat! Bu sayıda 3 yüzlük', function () { lv.forEach(function (e, i) { gir(e, 600, i * 120); }); });
      S.adim('ve beş birlik var.', 've 5 birlik var.', function () { kp.forEach(function (e, i) { gir(e, 500, i * 70); }); });
      S.adim('Ama hiç onluk yok.', null, function () { gir(bos); });
      S.adim('Boş kalan basamağa sıfır yazarız.', 'Boş kalan basamağa 0 yazarız.', function () { gir(t.kutu, 600); gir(t.r[0], 600, 350); gir(t.r[2], 600, 350); gir(t.r[1], 700, 1000); });
      S.adim('Sayımız üç yüz beş.', 'Sayımız 305: üç yüz beş.', function () { gir(buyuk); gir(oku1, 650, 350); });
      S.adim('Sıfır yazmazsak sayı otuz beş olurdu.', '0 yazmazsak sayı 35 olurdu.', function () { gir(yn); });
    } },
  { b: 3, kur: function (S) {
      const u = 5, sol = [], sag = [];
      for (let i = 0; i < 3; i++) { sol.push(S.levha(34 + i * 56, 30, u)); sag.push(S.levha(354 + i * 56, 30, u)); }
      for (let i = 0; i < 4; i++) { sol.push(S.kup(210 + i * 11, 30 + 9 * u, u)); sag.push(S.cubuk(530 + i * 11, 30, u)); }
      const n1 = S.yazi(160, 160, '304', 72, '#22305A'), o1 = S.yazi(160, 200, 'üç yüz dört', 24, '#5A2FB0'), n2 = S.yazi(480, 160, '340', 72, '#22305A'), o2 = S.yazi(480, 200, 'üç yüz kırk', 24, '#5A2FB0');
      const cz = S.e(320, 20, function (n) { svgEl('path', { d: 'M0 0v200', stroke: '#C6D3EA', 'stroke-width': 3, 'stroke-dasharray': '8 8' }, n); }), sr = S.serit('Rakamlar aynı, yerleri farklı: sayılar da farklı', 262);
      S.adim('Şimdi iki sayıyı karşılaştıralım. Üç yüzlük ve dört birlik: üç yüz dört.', '3 yüzlük ve 4 birlik: 304, üç yüz dört.', function () { sol.forEach(function (e, i) { gir(e, 550, i * 70); }); gir(n1, 650, 700); gir(o1, 650, 900); });
      S.adim('Üç yüzlük ve dört onluk: üç yüz kırk.', '3 yüzlük ve 4 onluk: 340, üç yüz kırk.', function () { gir(cz, 500); sag.forEach(function (e, i) { gir(e, 550, i * 70); }); gir(n2, 650, 700); gir(o2, 650, 900); });
      S.adim('Rakamlar aynı, ama sıfırın yeri değişince sayı da değişir.', null, function () { gir(sr); });
    } },
  { b: 3, kur: function (S) {
      const bas = S.yazi(320, 48, 'Aklında kalsın', 32, '#5A2FB0'), self = S;
      const kart = function (y, t, renk) { return self.e(320, y, function (n) { svgEl('rect', { x: -255, y: -30, width: 510, height: 50, rx: 16, fill: '#FFFFFF', stroke: renk, 'stroke-width': 3 }, n); yazi(n, 0, 6, t, 24, '#22305A'); }); };
      const k1 = kart(110, '10 birlik = 1 onluk · 10 onluk = 1 yüzlük', RB.o[1]), k2 = kart(172, 'Yüzler · Onlar · Birler basamağı', RB.y[1]), k3 = kart(234, 'Basamak değeri basamağa bağlıdır', '#8E5BEA'), k4 = kart(296, 'Boş basamağa 0 yazılır', RB.b[1]);
      S.adim('Aklında kalsın.', null, function () { gir(bas); });
      S.adim('On birlik bir onluk, on onluk bir yüzlük eder.', '10 birlik 1 onluk, 10 onluk 1 yüzlük eder.', function () { gir(k1); });
      S.adim('Üç basamaklı sayılarda soldan sağa yüzler, onlar ve birler basamağı bulunur.', null, function () { gir(k2); });
      S.adim('Bir rakamın basamak değeri, bulunduğu basamağa bağlıdır.', null, function () { gir(k3); });
      S.adim('Boş kalan basamağa sıfır yazılır.', 'Boş kalan basamağa 0 yazılır.', function () { gir(k4); });
    } }
];
/* Bölüm sonu "Anladın mı?" soruları (üreteçten; cevaplar hesaplanır) */
function bolumSorusu(b) {
  const seed = Math.floor(Math.random() * 1e9) + 1;
  if (b === 0) return soruUret('iliski', seed);
  if (b === 1) return soruUret('blok', seed);
  if (b === 2) return soruUret('deger', seed);
  for (let i = 0; i < 400; i++) { const q = soruUret('yob', seed + i); if (/ 0 onluk| 0 birlik/.test(q.q)) return q; }
  return soruUret('yob', seed);
}

/* ---- ders kaydı: her ders kendi sahnelerini, bölüm sorularını, etkinliğini ve soru türlerini taşır ---- */
const DERSLER = [{ id: 'm3-1-1', ad: 'Üç basamaklı sayılar ve basamak değeri', cikti: 'MAT.3.1.1 · MAT.3.1.2', bolumler: BOLUMLER, sahneler: SAHNELER, soru: bolumSorusu,
  turler: ['blok', 'yob', 'deger', 'hane', 'yaz', 'okunus', 'topla', 'cozumle', 'iliski'] }];
let D = DERSLER[0];
function durum(id) { const k = Kayit.al(); return (k.d && k.d[id || D.id]) || {}; }
function durumYaz(degis) { const k = Kayit.al(); k.d = k.d || {}; const x = k.d[D.id] || {}; degis(x); k.d[D.id] = x; Kayit.yaz(k); }

/* ---- görünümler ---- */
function goster(v) { $('#v-ana').hidden = v !== 'ana'; $('#v-ders').hidden = v !== 'ders'; $('#v-kapali').hidden = v !== 'kapali'; const el = $('#v-' + v); if (el.scrollTo) el.scrollTo(0, 0); }

/* ---- açılış ve kapanış: Adile Teyze zil çalar ---- */
const Zil = {
  ctx: null,
  cal: function (anlar) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const c = this.ctx || (this.ctx = new AC()); if (c.state === 'suspended' && c.resume) c.resume();
      anlar.forEach(function (ms) {
        [[1318, 0.28], [2637, 0.13], [3951, 0.06]].forEach(function (f) {
          const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + ms / 1000;
          o.type = 'sine'; o.frequency.value = f[0]; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(f[1], t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
          o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.9);
        });
      });
    } catch (e) { /* ses yoksa sessiz geç */ }
  }
};
function perde(tur, bitince) {
  /* 10 karelik şerit: 0-4 zil çalma, 5-9 yürüme. Kareler birbirine yumuşak geçer (iki katman arasında solma).
     Sıra: yürüyerek gir, zili çal, kolu indir, yürüyerek çık. */
  const p = $('#perde'), yol = $('#teyze-yol'), kat = [$('#tk1'), $('#tk2')], hiz = window.__hiz ? 6 : 1, zamanlar = [];
  if (window.__perdeYok) { if (bitince) bitince(); return; }
  kat.forEach(function (k) { k.style.backgroundImage = 'url(' + TEYZE_SERIT + ')'; });
  let on = 0, seq = [7, 8, 9, 8], i = 0, bitti = false;
  const kare = function (k) { on = 1 - on; kat[on].style.backgroundPosition = (k / 9 * 100) + '% 0'; kat[on].classList.add('acik'); kat[1 - on].classList.remove('acik'); };
  const son = function () { if (bitti) return; bitti = true; zamanlar.forEach(clearTimeout); clearInterval(perde.iv); p.hidden = true; p.className = ''; p.onclick = null; if (bitince) bitince(); };
  const sonra = function (ms, f) { zamanlar.push(setTimeout(function () { if (!bitti) f(); }, ms / hiz)); };
  $('#perde-yazi').textContent = tur === 'ac' ? 'Hoş geldiniz! Ders zili çaldı.' : 'Güle güle! Yine bekleriz.';
  p.hidden = false; p.className = '';
  yol.style.transition = 'none'; yol.style.transform = 'translateX(-115vw)'; void yol.offsetWidth;
  yol.style.transition = 'transform ' + (1.6 / hiz) + 's cubic-bezier(.2,.7,.25,1)'; yol.style.transform = 'translateX(0)';
  kare(seq[0]); clearInterval(perde.iv); perde.iv = setInterval(function () { i++; kare(seq[i % seq.length]); }, 230 / hiz);
  sonra(1600, function () { seq = [0, 1, 2, 1]; i = 0; kare(0); p.className = 'caliyor'; Zil.cal([0, 920, 1840]); });
  sonra(4400, function () { seq = [4]; i = 0; kare(4); p.className = 'ugurla'; });
  sonra(4800, function () { seq = [5, 6, 7, 8, 9, 8, 7, 8, 9, 8]; i = 0; kare(5); yol.style.transition = 'transform ' + (2.2 / hiz) + 's cubic-bezier(.45,0,.75,.45)'; yol.style.transform = 'translateX(125vw)'; });
  sonra(7000, son);
  p.onclick = son;
}
const BEKLEYEN = [['Ritmik sayma', 'MAT.3.1.4'], ['Tek ve çift sayılar', 'MAT.3.1.5'], ['Tek ve çift sayıların toplamı', 'MAT.3.1.6'], ['Sayı ve şekil örüntüleri', 'MAT.3.1.7'], ['Nesne sayısını tahmin etme', 'MAT.3.1.8'], ['Ünite sonu testi', 'Bütün konular bitince açılır']];
function anaCiz() {
  const kar = krBul(st.kar);
  $('#ana-karakter').innerHTML = krCiz(st.kar);
  let h = DERSLER.map(function (d, i) {
    const t = durum(d.id).test;
    const dr = t ? '<span class="yildiz">' + yildizHtml(yildiz(t.en, 8)) + '</span>' : '<span class="chip ok">Hazır</span>';
    return '<li><button class="konu acik" data-ders="' + i + '" id="konu-' + (i + 1) + '"><span class="no">' + (i + 1) + '</span><span class="ad"><b>' + esc(d.ad) + '</b><span>' + esc(d.cikti) + '</span></span><span class="durum">' + dr + '</span></button></li>';
  }).join('');
  h += BEKLEYEN.slice(DERSLER.length - 2 < 0 ? 0 : DERSLER.length - 2).map(function (x, i, a) {
    return '<li><button class="konu" disabled><span class="no">' + (i === a.length - 1 ? '★' : DERSLER.length + i + 1) + '</span><span class="ad"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></span><span class="durum"><span class="chip wait">Hazırlanıyor</span></span></button></li>';
  }).join('');
  $('#konular').innerHTML = h;
  $('#kar-izgara').innerHTML = KARAKTERLER.map(function (c) { return '<button data-kar="' + c.id + '" aria-pressed="' + (c.id === st.kar) + '" title="' + esc(c.oz) + '">' + krCiz(c.id) + c.ad + '<small>' + c.tur + '</small></button>'; }).join('');
  document.title = 'Bilgi Atölyesi: ' + kar.ad + ' ile Matematik';
}
$('#konular').addEventListener('click', function (e) { const b = e.target.closest('[data-ders]'); if (b) dersAc(+b.dataset.ders); });
function yildiz(d, n) { const o = d / n; return o >= 0.85 ? 3 : o >= 0.6 ? 2 : o >= 0.35 ? 1 : 0; }
function yildizHtml(k) { let h = ''; for (let i = 0; i < 3; i++) h += '<i class="' + (i < k ? 'dolu' : 'bos') + '">★</i>'; return h; }
$('#kar-izgara').addEventListener('click', function (e) {
  const b = e.target.closest('[data-kar]'); if (!b) return;
  st.kar = b.dataset.kar; const k = Kayit.al(); k.kar = st.kar; Kayit.yaz(k); anaCiz();
  const c = krBul(st.kar); Ses.soyle('Merhaba! Ben ' + c.ad + '.');
});

/* ---- ders: adımlar ---- */
function adimSec(a) {
  st.adim = a; Oy.dur(); Ses.sus();
  ['izle', 'dene', 'test'].forEach(function (x) { $('#p-' + x).hidden = x !== a; $('#a-' + x).setAttribute('aria-selected', String(x === a)); });
  const k = durum(); $('#a-izle').classList.toggle('bitti', !!k.izle); $('#a-dene').classList.toggle('bitti', !!k.dene); $('#a-test').classList.toggle('bitti', !!k.test);
  if (a === 'izle') { $('#iz-karakter').innerHTML = krCiz(st.kar); Oy.sahne(Oy.i || 0, Oy.i > 0); }
  if (a === 'dene') { $('#dn-karakter').innerHTML = krCiz(st.kar); D.dene.basla(); }
  if (a === 'test') { $('#ts-karakter').innerHTML = krCiz(st.kar); Test.giris(); }
  const v = $('#v-ders'); if (v.scrollTo) v.scrollTo(0, 0);
}
function dersAc(i) { D = DERSLER[i || 0]; $('#d-baslik').innerHTML = esc(D.ad) + '<small>1. Tema · ' + ((i || 0) + 1) + '. konu · ' + esc(D.cikti.replace(/ · /g, ', ')) + '</small>'; goster('ders'); Oy.i = 0; adimSec('izle'); }
$('#d-geri').addEventListener('click', function () { Oy.dur(); Ses.sus(); anaCiz(); goster('ana'); });
$('#a-izle').addEventListener('click', function () { adimSec('izle'); });
$('#a-dene').addEventListener('click', function () { adimSec('dene'); });
$('#a-test').addEventListener('click', function () { adimSec('test'); });

/* ---- 1. adım: animasyon oynatıcı (adım adım, sesle eşli) ---- */
const IKON = { oynat: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7Z" fill="#fff" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg>', dur: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></svg>' };
const Oy = {
  i: 0, k: 0, S: null, oynuyor: false, soru: null, bek: 0, zaman: 0,
  /* sonHal: sahneyi bütün adımları tamamlanmış hâliyle göster (gezinirken) */
  sahne: function (i, sonHal) {
    tepki($('#iz-anlatici'));
    this.dur(); Tw.temizle(); this.i = Math.max(0, Math.min(D.sahneler.length - 1, i)); this.soru = null;
    const s = D.sahneler[this.i], svg = $('#iz-sahne');
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const g = svgEl('g', { 'class': 'sahne-g' }, svg); this.S = new Sahne(g); s.kur(this.S);
    if (sonHal) { Tw.ani = true; this.S.adimlar.forEach(function (a) { if (a.fn) a.fn(); }); Tw.ani = false; this.k = this.S.adimlar.length; } else this.k = 0;
    $('#iz-bolum').textContent = (s.b + 1) + '. bölüm'; $('#iz-bolum-ad').textContent = D.bolumler[s.b];
    this.altyazi(sonHal ? this.S.adimlar.map(function (a) { return a.alt; }).join(' ') : this.S.adimlar[0].alt);
    $('#iz-secenek').hidden = true; $('#iz-geri').hidden = true; $('#iz-soru-dugme').hidden = true; $('#iz-kontrol').hidden = false;
    this.noktalar(); this.dugme();
    $('#iz-ses-not').hidden = !(Ses.var && !Ses.turkce() && st.sesAcik); $('#iz-ses-not').textContent = 'Bu cihazda Türkçe ses bulunamadı. Anlatım yazıyla ilerler; ses farklı bir dille okunabilir.';
  },
  altyazi: function (t) { $('#iz-balon').innerHTML = '<small>' + krBul(st.kar).ad + ' anlatıyor</small>' + esc(t); },
  noktalar: function () {
    const self = this;
    $('#iz-noktalar').innerHTML = D.sahneler.map(function (s, k) { return '<button data-s="' + k + '" class="' + (k < self.i ? 'gecti' : k === self.i ? 'simdi' : '') + '" aria-label="' + (k + 1) + '. sahne"><i></i></button>'; }).join('');
  },
  dugme: function () { $('#iz-oynat').innerHTML = this.oynuyor ? IKON.dur : IKON.oynat; $('#iz-oynat').setAttribute('aria-label', this.oynuyor ? 'Duraklat' : 'Oynat'); $('#iz-anlatici').classList.toggle('konusuyor', this.oynuyor); },
  oynat: function () {
    if (this.soru) return;
    if (!this.S || this.k >= this.S.adimlar.length) this.sahne(this.i);
    this.oynuyor = true; this.dugme(); this.adim();
  },
  /* bir adım: nesneler girer/çıkar, cümle söylenir; ikisi de bitince sıradaki adıma geçilir */
  adim: function () {
    const self = this, a = this.S.adimlar[this.k], hiz = window.__hiz || 1, t0 = performance.now();
    Tw.son = 0; if (a.fn) a.fn(); this.altyazi(a.alt);
    let bitti = false; const konusuyor = Ses.soyle(a.say, function () { bitti = true; });
    const enAz = konusuyor ? 350 : a.say.length * 74 + 650, sinir = a.say.length * 140 + 5000;
    clearInterval(this.bek);
    this.bek = setInterval(function () {
      if (!self.oynuyor) return;
      const n = performance.now(), gecen = (n - t0) * hiz;
      if ((bitti || !konusuyor || gecen > sinir) && gecen >= enAz && n >= Tw.son + 200 / hiz) {
        clearInterval(self.bek); self.k++;
        if (self.k < self.S.adimlar.length) self.adim(); else self.bitti();
      }
    }, 40);
  },
  dur: function () { this.oynuyor = false; clearInterval(this.bek); clearTimeout(this.zaman); Ses.sus(); this.dugme(); },
  bitti: function () {
    const self = this, s = SAHNELER[this.i], sonraki = D.sahneler[this.i + 1];
    this.oynuyor = false; this.dugme();
    this.zaman = setTimeout(function () {
      if (!sonraki || sonraki.b !== s.b) self.soruSor(s.b);
      else { self.sahne(self.i + 1); self.oynat(); }
    }, 900 / (window.__hiz || 1));
  },
  /* bölüm sonu sorusu: karakter sorar, öğrenci seçer, açıklama gelir */
  soruSor: function (b) {
    const self = this, q = D.soru(b), kar = krBul(st.kar); this.soru = q;
    if (q.blok) { const svg = $('#iz-sahne'); while (svg.firstChild) svg.removeChild(svg.firstChild); const g = svgEl('svg', { x: 20, y: 14, width: 600, height: 332, preserveAspectRatio: 'xMidYMid meet' }, svg); bloklariCiz(g, q.blok); }
    $('#iz-balon').innerHTML = '<small>' + kar.ad + ' soruyor</small>' + esc(q.q);
    Ses.soyle('Anladın mı? ' + q.q); tepki($('#iz-anlatici')); $('#iz-anlatici').classList.add('soruyor');
    const kutu = $('#iz-secenek'); kutu.hidden = false; kutu.className = 'secenekler' + (q.uzun ? ' tek' : '');
    kutu.innerHTML = q.opts.map(function (o, k) { return '<button data-o="' + k + '"' + (q.uzun ? ' class="uzun"' : '') + '>' + esc(o) + '</button>'; }).join('');
    $('#iz-geri').hidden = true; $('#iz-soru-dugme').hidden = true; $('#iz-kontrol').hidden = true;
    kutu.onclick = function (e) {
      const btn = e.target.closest('[data-o]'); if (!btn || btn.disabled) return;
      const sec = +btn.dataset.o, dogru = sec === q.ans;
      Array.prototype.forEach.call(kutu.children, function (c, k) { c.disabled = true; if (k === q.ans) c.classList.add('dogru'); else if (k === sec) c.classList.add('yanlis'); });
      const gb = $('#iz-geri'); gb.hidden = false; gb.className = 'geri-bildirim ' + (dogru ? 'iyi' : 'yanlis');
      gb.textContent = (dogru ? 'Aferin, doğru! ' : 'Olmadı, birlikte bakalım. ') + q.why;
      Ses.soyle((dogru ? 'Aferin, doğru! ' : 'Olmadı, birlikte bakalım. ') + q.why);
      tepki($('#iz-anlatici'), dogru ? 'sevinc' : 'uzgun');
      const son = self.i === D.sahneler.length - 1, d = $('#iz-soru-dugme'); d.hidden = false;
      d.innerHTML = (dogru ? '' : '<button class="btn" data-is="tekrar">Bölümü tekrar izle</button>') + '<button class="btn go" data-is="devam">' + (son ? 'Şimdi sen dene' : 'Devam et') + '</button>';
      d.onclick = function (ev) {
        const x = ev.target.closest('[data-is]'); if (!x) return;
        if (x.dataset.is === 'tekrar') { let k = self.i; while (k > 0 && D.sahneler[k - 1].b === b) k--; self.sahne(k); self.oynat(); return; }
        if (son) { durumYaz(function (x) { x.izle = true; }); adimSec('dene'); } else { self.sahne(self.i + 1); self.oynat(); }
      };
    };
  }
};
$('#iz-oynat').addEventListener('click', function () { if (Oy.oynuyor) Oy.dur(); else Oy.oynat(); });
$('#iz-onceki').addEventListener('click', function () { const o = Oy.oynuyor; Oy.sahne(Oy.i - 1, !o); if (o) Oy.oynat(); });
$('#iz-sonraki').addEventListener('click', function () { const o = Oy.oynuyor; Oy.sahne(Oy.i + 1, !o); if (o) Oy.oynat(); });
$('#iz-noktalar').addEventListener('click', function (e) { const b = e.target.closest('[data-s]'); if (b) { Oy.sahne(+b.dataset.s); Oy.oynat(); } });
$('#iz-ses').addEventListener('click', function () { st.sesAcik = !st.sesAcik; this.setAttribute('aria-pressed', String(st.sesAcik)); if (!st.sesAcik) Ses.sus(); });

/* karakterin tepkisi: doğruda sevinir (güler, zıplar), yanlışta üzülür (başını eğer); tur boşsa sıfırlanır */
function tepki(an, tur) {
  an.classList.remove('sevinc', 'uzgun', 'soruyor');
  if (!tur) return;
  void an.offsetWidth; an.classList.add(tur); Canli.tepki(an, tur);
}
/* ---- 2. adım: sen dene (bloklarla sayı oluşturma) ---- */
/* Ortak etkinlik iskeleti: tur çubuğu, karakter balonu, geri bildirim ve düğmeler sabit; #dn-alan dersin kendi etkinliğidir */
function dnTur(n, simdi) { let h = ''; for (let i = 0; i < n; i++) h += '<i class="' + (i < simdi ? 'ok' : i === simdi ? 'simdi' : '') + '"></i>'; $('#dn-tur').innerHTML = h; }
function dnBalon(t) { $('#dn-balon').innerHTML = '<small>' + krBul(st.kar).ad + '</small>' + esc(t); }
function dnGeri(dogru, m, sonMu) {
  const gb = $('#dn-geri'), an = $('#dn-karakter').parentNode;
  gb.hidden = false; gb.className = 'geri-bildirim ' + (dogru ? 'iyi' : 'yanlis'); gb.textContent = m; Ses.soyle(m);
  tepki(an, dogru ? 'sevinc' : 'uzgun');
  if (dogru) { $('#dn-kontrol').hidden = true; const b = $('#dn-sonraki'); b.hidden = false; b.textContent = sonMu ? 'Teste geç' : 'Sıradaki'; }
}
function dnSifirla() { tepki($('#dn-karakter').parentNode); $('#dn-geri').hidden = true; $('#dn-kontrol').hidden = false; $('#dn-sonraki').hidden = true; }
function dnBitir() { durumYaz(function (x) { x.dene = true; }); adimSec('test'); }
const DeneBlok = {
  tur: 0, hedef: 0, k: { y: 0, o: 0, b: 0 }, hedefler: [],
  basla: function () {
    $('#dn-alan').innerHTML = '<div class="hedef"><div class="num" id="dn-sayi"></div><p id="dn-okunus"></p></div><div class="sahne"><svg id="dn-blok" viewBox="0 0 556 332" role="img" aria-label="Seçtiğin bloklar"></svg></div>' +
      '<div class="sayaclar">' + [['yuz', 'Yüzlük', 'y'], ['on', 'Onluk', 'o'], ['bir', 'Birlik', 'b']].map(function (x) { return '<div class="' + x[0] + '"><div class="ad">' + x[1] + '</div><div class="satir"><button data-k="' + x[2] + '" data-d="-1" aria-label="' + x[1] + ' azalt">−</button><span class="num" id="dn-' + x[2] + '">0</span><button data-k="' + x[2] + '" data-d="1" aria-label="' + x[1] + ' ekle">+</button></div></div>'; }).join('') + '</div>';
    const r = Rast(Math.floor(Math.random() * 1e9) + 1);
    this.hedefler = [sayi3(r, ''), sayi3(r, 'o'), sayi3(r, 'b'), sayi3(r, '')]; this.tur = 0; this.yeni();
  },
  yeni: function () {
    this.hedef = this.hedefler[this.tur]; this.k = { y: 0, o: 0, b: 0 };
    $('#dn-sayi').textContent = this.hedef; $('#dn-okunus').textContent = buyuk(oku(this.hedef));
    dnBalon('Artı ve eksi düğmeleriyle blok ekle, bu sayıyı oluştur.'); dnSifirla(); dnTur(this.hedefler.length, this.tur);
    this.ciz(); Ses.soyle(oku(this.hedef) + ' sayısını bloklarla oluştur.');
  },
  ciz: function () { $('#dn-y').textContent = this.k.y; $('#dn-o').textContent = this.k.o; $('#dn-b').textContent = this.k.b; bloklariCiz($('#dn-blok'), this.k, true); },
  kontrol: function () {
    const h = basamaklar(this.hedef), k = this.k; let m;
    const dogru = h.y === k.y && h.o === k.o && h.b === k.b;
    if (dogru) m = 'Harika! ' + h.y + ' yüzlük, ' + h.o + ' onluk ve ' + h.b + ' birlik: ' + parcalar(this.hedef).join(' + ') + ' = ' + this.hedef + '.';
    else if (h.y !== k.y) m = 'Yüzlüklere bak: ' + this.hedef + ' sayısının yüzler basamağında ' + h.y + ' var. ' + h.y + ' yüzlük olmalı.';
    else if (h.o !== k.o) m = 'Onluklara bak: ' + this.hedef + ' sayısının onlar basamağında ' + h.o + ' var. ' + (h.o === 0 ? 'Hiç onluk olmamalı.' : h.o + ' onluk olmalı.');
    else m = 'Birliklere bak: ' + this.hedef + ' sayısının birler basamağında ' + h.b + ' var. ' + (h.b === 0 ? 'Hiç birlik olmamalı.' : h.b + ' birlik olmalı.');
    dnGeri(dogru, m, this.tur === this.hedefler.length - 1);
  },
  sonraki: function () { if (this.tur === this.hedefler.length - 1) dnBitir(); else { this.tur++; this.yeni(); } }
};
DERSLER[0].dene = DeneBlok;
$('#dn-alan').addEventListener('click', function (e) {
  const b = e.target.closest('[data-k]');
  if (b && D.dene === DeneBlok) { const k = b.dataset.k; DeneBlok.k[k] = Math.max(0, Math.min(9, DeneBlok.k[k] + (+b.dataset.d))); DeneBlok.ciz(); $('#dn-geri').hidden = true; return; }
  if (D.dene.tikla) D.dene.tikla(e);
});
$('#dn-kontrol').addEventListener('click', function () { D.dene.kontrol(); });
$('#dn-sonraki').addEventListener('click', function () { D.dene.sonraki(); });

/* ---- 3. adım: test ve açıklamalı çözümler ---- */
const DINLE = '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5Z" fill="currentColor"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const Test = {
  sorular: [], cevap: [], i: 0,
  giris: function () { $('#ts-giris').hidden = false; $('#ts-soru').hidden = true; $('#ts-sonuc').hidden = true; },
  basla: function (sorular) {
    this.sorular = sorular || testUret(Math.floor(Math.random() * 1e9) + 1, 8, D.turler); this.cevap = []; this.i = 0;
    $('#ts-giris').hidden = true; $('#ts-sonuc').hidden = true; $('#ts-soru').hidden = false; this.ciz();
  },
  ciz: function () {
    const q = this.sorular[this.i], self = this, n = this.sorular.length;
    $('#ts-say').textContent = 'Soru ' + (this.i + 1) + ' / ' + n; $('#ts-ilerleme').style.width = (this.i / n * 100) + '%';
    $('#ts-metin').textContent = q.q;
    const g = $('#ts-gorsel'); g.hidden = !q.blok; if (q.blok) { g.innerHTML = '<svg viewBox="0 0 556 224" role="img" aria-label="Bloklarla gösterilen sayı"></svg>'; bloklariCiz(g.firstChild, q.blok); }
    const kutu = $('#ts-secenek'); kutu.className = 'secenekler' + (q.uzun ? ' tek' : '');
    kutu.innerHTML = q.opts.map(function (o, k) { return '<button data-o="' + k + '" aria-pressed="' + (self.cevap[self.i] === k) + '"' + (q.uzun ? ' class="uzun"' : '') + '>' + esc(o) + '</button>'; }).join('');
    const b = $('#ts-ileri'); b.disabled = this.cevap[this.i] === undefined; b.textContent = this.i === n - 1 ? 'Testi bitir' : 'Sonraki soru';
    Ses.soyle(q.q);
  },
  sec: function (k) { this.cevap[this.i] = k; Array.prototype.forEach.call($('#ts-secenek').children, function (c, j) { c.setAttribute('aria-pressed', String(j === k)); }); $('#ts-ileri').disabled = false; },
  ileri: function () { if (this.i === this.sorular.length - 1) this.bitir(); else { this.i++; this.ciz(); const v = $('#v-ders'); if (v.scrollTo) v.scrollTo(0, 0); } },
  bitir: function () {
    Ses.sus();
    const self = this, n = this.sorular.length, kar = krBul(st.kar); let d = 0;
    this.sorular.forEach(function (q, i) { if (self.cevap[i] === q.ans) d++; });
    durumYaz(function (x) { x.test = { en: Math.max(d, x.test ? x.test.en : 0), son: d, kez: (x.test ? x.test.kez : 0) + 1 }; });
    const yz = yildiz(d, n), yanlis = n - d;
    const soz = d === n ? 'Hepsi doğru! Bu konuyu çok iyi öğrenmişsin.' : yz >= 2 ? 'Çok iyi gidiyorsun. Yanlışlarına birlikte bakalım.' : 'Emeğine sağlık. Açıklamaları dinle, sonra yanlışlarını tekrar çözelim.';
    let h = '<div class="card"><div class="puan"><div class="halka" style="--yuzde:' + (d / n * 100) + '%"><b>' + d + '/' + n + '</b></div><div><div class="yildiz" style="font-size:30px">' + yildizHtml(yz) + '</div><h3>' + d + ' doğru, ' + yanlis + ' yanlış</h3></div></div>' +
      '<div class="anlatici' + (yz >= 2 ? ' sevinc' : '') + '"><span class="kar">' + krCiz(st.kar) + '</span><div class="balon"><small>' + kar.ad + '</small>' + soz + '</div></div>' +
      '<div class="orta">' + (yanlis ? '<button class="btn sun" id="ts-yanlis">Yanlışlarımı tekrar çöz</button>' : '') + '<button class="btn primary" id="ts-yeni">Yeni test</button><button class="btn" id="ts-ana">Konulara dön</button></div></div>';
    h += '<div class="card"><h3 style="font-size:21px">Sorular ve açıklamalar</h3>';
    this.sorular.forEach(function (q, i) {
      const dogru = self.cevap[i] === q.ans;
      h += '<div class="cozum ' + (dogru ? 'd' : 'y') + '"><div class="bas"><span class="isaret">' + (dogru ? '✓' : '✗') + '</span><div class="metin">' + (i + 1) + '. ' + esc(q.q) + '</div></div>' +
        (q.blok ? '<div class="gorsel-k" data-blok="' + i + '"></div>' : '') +
        '<div class="cevaplar">' + (dogru ? 'Cevabın: <b>' + esc(q.opts[q.ans]) + '</b>' : 'Senin cevabın: <b>' + esc(q.opts[self.cevap[i]]) + '</b> · Doğru cevap: <b>' + esc(q.opts[q.ans]) + '</b>') + '</div>' +
        '<div class="neden"><small>Neden?</small>' + esc(q.why) + '</div><button class="dinle" data-dinle="' + i + '" aria-pressed="false">' + DINLE + 'Açıklamayı dinle</button></div>';
    });
    h += '</div>';
    const s = $('#ts-sonuc'); s.innerHTML = h; s.hidden = false; $('#ts-soru').hidden = true;
    if (yz >= 2) Canli.tepki(s, 'sevinc');
    Array.prototype.forEach.call(s.querySelectorAll('[data-blok]'), function (el) { el.innerHTML = '<svg viewBox="0 0 556 224" style="display:block;width:100%;max-width:380px;height:auto;margin:8px 0 0 40px"></svg>'; bloklariCiz(el.firstChild, self.sorular[+el.dataset.blok].blok); });
    $('#a-test').classList.add('bitti'); const v = $('#v-ders'); if (v.scrollTo) v.scrollTo(0, 0);
    Ses.soyle(soz);
  }
};
$('#ts-basla').addEventListener('click', function () { Test.basla(); });
$('#ts-secenek').addEventListener('click', function (e) { const b = e.target.closest('[data-o]'); if (b) Test.sec(+b.dataset.o); });
$('#ts-ileri').addEventListener('click', function () { Test.ileri(); });
$('#ts-sonuc').addEventListener('click', function (e) {
  const dn = e.target.closest('[data-dinle]');
  if (dn) {
    const q = Test.sorular[+dn.dataset.dinle], acik = dn.getAttribute('aria-pressed') === 'true';
    Array.prototype.forEach.call($('#ts-sonuc').querySelectorAll('[data-dinle]'), function (b) { b.setAttribute('aria-pressed', 'false'); });
    if (acik) { Ses.sus(); return; }
    dn.setAttribute('aria-pressed', 'true');
    const ok = Ses.soyle(q.q + ' Doğru cevap: ' + q.opts[q.ans] + '. ' + q.why, function () { dn.setAttribute('aria-pressed', 'false'); });
    if (!ok) dn.setAttribute('aria-pressed', 'false');
    return;
  }
  if (e.target.closest('#ts-yeni')) { Test.basla(); return; }
  if (e.target.closest('#ts-ana')) { Ses.sus(); anaCiz(); goster('ana'); return; }
  if (e.target.closest('#ts-yanlis')) {
    const yeni = []; Test.sorular.forEach(function (q, i) { if (Test.cevap[i] !== q.ans) yeni.push(soruUret(q.tur, Math.floor(Math.random() * 1e9) + 1)); });
    Test.basla(yeni);
  }
});

anaCiz();
$('#kapat').addEventListener('click', function () { Ses.sus(); perde('kapat', function () { goster('kapali'); }); });
$('#yeniden-ac').addEventListener('click', function () { goster('ana'); perde('ac'); });
perde('ac');
window.__ba = { Oy: Oy, Test: Test, Dene: DeneBlok, st: st, D: function () { return D; }, Canli: Canli };
