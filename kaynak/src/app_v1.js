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
        sy.cancel();
        const u = new SpeechSynthesisUtterance(metin), k = krBul(st.kar);
        u.lang = 'tr-TR'; if (ses) u.voice = ses; u.rate = k.hiz; u.pitch = k.perde;
        u.onend = u.onerror = function () { if (id === sira && bitince) bitince(); };
        sy.speak(u); return true;
      } catch (e) { return false; }
    },
    sus: function () { sira++; try { if (sy) sy.cancel(); } catch (e) { /* yoksay */ } }
  };
})();

/* ---- onluk taban blokları: birlik sarı, onluk yeşil, yüzlük mavi ---- */
const RB = { b: ['#FFC61A', '#B88600'], o: ['#3CCB8A', '#12784B'], y: ['#5B9BFF', '#1A4CB0'] };
function kup(p, x, y, u) { return svgEl('rect', { x: x, y: y, width: u, height: u, rx: u * 0.2, fill: RB.b[0], stroke: RB.b[1], 'stroke-width': Math.max(1.2, u * 0.14) }, p); }
function cubuk(p, x, y, u) {
  const g = svgEl('g', {}, p);
  svgEl('rect', { x: x, y: y, width: u, height: u * 10, rx: u * 0.2, fill: RB.o[0], stroke: RB.o[1], 'stroke-width': Math.max(1.2, u * 0.14) }, g);
  let d = ''; for (let i = 1; i < 10; i++) d += 'M' + x + ' ' + (y + i * u) + 'h' + u;
  svgEl('path', { d: d, stroke: RB.o[1], 'stroke-width': Math.max(0.8, u * 0.09), fill: 'none' }, g);
  return g;
}
function levha(p, x, y, u) {
  const g = svgEl('g', {}, p);
  svgEl('rect', { x: x, y: y, width: u * 10, height: u * 10, rx: u * 0.3, fill: RB.y[0], stroke: RB.y[1], 'stroke-width': Math.max(1.4, u * 0.16) }, g);
  let d = ''; for (let i = 1; i < 10; i++) d += 'M' + x + ' ' + (y + i * u) + 'h' + (u * 10) + 'M' + (x + i * u) + ' ' + y + 'v' + (u * 10);
  svgEl('path', { d: d, stroke: RB.y[1], 'stroke-width': Math.max(0.6, u * 0.07), fill: 'none', opacity: 0.75 }, g);
  return g;
}
function yazi(p, x, y, t, boy, renk, hiza) { return svgEl('text', { x: x, y: y, 'font-size': boy, fill: renk || '#22305A', 'text-anchor': hiza || 'middle' }, p, t); }
/* Sayıyı bloklarla çizer (640x220): üstte yüzlükler, altta onluklar ve birlikler */
function bloklariCiz(svg, k) {
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  for (let i = 0; i < k.y; i++) levha(svg, 10 + i * 69.5, 8, 6.5);
  for (let i = 0; i < k.o; i++) cubuk(svg, 22 + i * 19, 86, 11.5);
  for (let i = 0; i < k.b; i++) kup(svg, 250 + i * 22, 186, 15);
}

/* ---- animasyon motoru: her sahne 0..1 arasında ilerleyen bir zaman çizgisidir ---- */
function Anim() { this.og = []; this.tw = []; }
Anim.prototype.oge = function (node, x, y) { const e = { n: node, x0: x || 0, y0: y || 0, o0: 1, x: 0, y: 0, o: 1 }; this.og.push(e); return e; };
Anim.prototype.t = function (e, k, t0, t1, a, b) { this.tw.push({ e: e, k: k, t0: t0, t1: t1, a: a, b: b }); };
Anim.prototype.gir = function (e, t) { e.o0 = 0; this.t(e, 'o', t, t + 0.035, 0, 1); this.t(e, 'y', t, t + 0.045, e.y0 - 12, e.y0); return e; };
Anim.prototype.cik = function (e, t) { this.t(e, 'o', t, t + 0.035, null, 0); return e; };
Anim.prototype.git = function (e, t0, t1, x, y) { this.t(e, 'x', t0, t1, null, x); this.t(e, 'y', t0, t1, null, y); return e; };
Anim.prototype.uygula = function (p) {
  let i;
  for (i = 0; i < this.og.length; i++) { const e = this.og[i]; e.x = e.x0; e.y = e.y0; e.o = e.o0; }
  for (i = 0; i < this.tw.length; i++) {
    const w = this.tw[i]; if (p < w.t0) continue;
    const a = w.a === null ? w.e[w.k] : w.a, u = w.t1 <= w.t0 ? 1 : Math.min(1, (p - w.t0) / (w.t1 - w.t0)), q = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    w.e[w.k] = a + (w.b - a) * q;
  }
  for (i = 0; i < this.og.length; i++) { const e = this.og[i]; e.n.setAttribute('transform', 'translate(' + e.x.toFixed(2) + ' ' + e.y.toFixed(2) + ')'); e.n.setAttribute('opacity', e.o.toFixed(3)); }
};
Anim.prototype.hazir = function () { this.tw.sort(function (a, b) { return a.t0 - b.t0; }); };

/* ---- dersin sahneleri: 4 bölüm. alt: ekranda yazan altyazı, say: sesli anlatım (sayılar okunuşuyla) ---- */
const BOLUMLER = ['Birlik, onluk, yüzlük', 'Sayıyı bloklarla gösterelim', 'Basamak değeri', 'Sıfır ve bin'];
function etiket(A, g, x, y, t, boy, renk, zaman) { const n = svgEl('g', {}, g); yazi(n, 0, 0, t, boy, renk); const e = A.oge(n, x, y); if (zaman !== undefined) A.gir(e, zaman); return e; }
function serit(A, g, t, zaman) {
  const n = svgEl('g', {}, g);
  svgEl('rect', { x: -250, y: -27, width: 500, height: 40, rx: 20, fill: '#FFFFFF', stroke: '#C6D3EA', 'stroke-width': 2.5 }, n);
  yazi(n, 0, 2, t, 23, '#22305A');
  return A.gir(A.oge(n, 320, 334), zaman);
}
function tablo(A, g, x, y, rakamlar, zamanlar) {
  const adlar = ['Yüzler', 'Onlar', 'Birler'], renk = [RB.y, RB.o, RB.b], n = svgEl('g', {}, g);
  for (let i = 0; i < 3; i++) {
    svgEl('rect', { x: i * 92, y: 0, width: 86, height: 34, rx: 10, fill: renk[i][0], stroke: renk[i][1], 'stroke-width': 2.5 }, n);
    yazi(n, i * 92 + 43, 24, adlar[i], 19, i === 2 ? '#4A3600' : '#FFFFFF');
    svgEl('rect', { x: i * 92, y: 40, width: 86, height: 74, rx: 12, fill: '#FFFFFF', stroke: renk[i][1], 'stroke-width': 2.5 }, n);
  }
  A.gir(A.oge(n, x, y), zamanlar[0]);
  for (let i = 0; i < 3; i++) { const d = svgEl('g', {}, g); yazi(d, 0, 0, String(rakamlar[i]), 58, renk[i][1]); A.gir(A.oge(d, x + i * 92 + 43, y + 98), zamanlar[i + 1]); }
}
const SAHNELER = [
  { b: 0, alt: 'Merhaba! Bugün üç basamaklı sayıları öğreniyoruz. Önce birlikleri sayalım: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10.',
    say: 'Merhaba! Bugün üç basamaklı sayıları öğreniyoruz. Önce birlikleri sayalım. Bir. İki. Üç. Dört. Beş. Altı. Yedi. Sekiz. Dokuz. On.',
    kur: function (g, A) {
      etiket(A, g, 320, 60, 'Birlikleri sayalım', 30, '#22305A', 0.02);
      for (let i = 0; i < 10; i++) {
        const t = 0.42 + i * 0.052, n = svgEl('g', {}, g); kup(n, 0, 0, 34); A.gir(A.oge(n, 86 + i * 48, 170), t);
        const s = svgEl('g', {}, g); yazi(s, 0, 0, String(i + 1), 30, '#7A5900'); A.gir(A.oge(s, 103 + i * 48, 250), t);
      }
      serit(A, g, '10 tane birlik', 0.93);
    } },
  { b: 0, alt: '10 birlik bir araya gelince 1 onluk olur. 1 onluk, 10 demektir.',
    say: 'On tane birlik bir araya gelince bir onluk olur. Bir onluk, on demektir.',
    kur: function (g, A) {
      const kupler = [];
      for (let i = 0; i < 10; i++) { const n = svgEl('g', {}, g); kup(n, 0, 0, 26); kupler.push(A.oge(n, 80 + i * 48, 150)); }
      for (let i = 0; i < 10; i++) A.git(kupler[i], 0.12 + i * 0.03, 0.42 + i * 0.03, 150, 30 + i * 26);
      const c = svgEl('g', {}, g); cubuk(c, 0, 0, 26); const ce = A.oge(c, 150, 30); A.gir(ce, 0.74);
      for (let i = 0; i < 10; i++) A.cik(kupler[i], 0.76);
      etiket(A, g, 400, 130, '10 birlik', 34, '#7A5900', 0.2); etiket(A, g, 400, 178, '=', 34, '#22305A', 0.6); etiket(A, g, 400, 226, '1 onluk', 34, '#12784B', 0.78);
    } },
  { b: 0, alt: 'Onar onar sayalım: 10, 20, 30, 40, 50, 60, 70, 80, 90, 100. 10 onluk, 1 yüzlük eder. 1 yüzlükte 100 birlik vardır.',
    say: 'Şimdi onar onar sayalım. On. Yirmi. Otuz. Kırk. Elli. Altmış. Yetmiş. Seksen. Doksan. Yüz. On tane onluk, bir yüzlük eder. Bir yüzlükte yüz tane birlik vardır.',
    kur: function (g, A) {
      const cb = [], sy = [];
      for (let i = 0; i < 10; i++) {
        const t = 0.13 + i * 0.045, n = svgEl('g', {}, g); cubuk(n, 0, 0, 20); cb.push(A.gir(A.oge(n, 96 + i * 46, 44), t));
        const s = svgEl('g', {}, g); yazi(s, 0, 0, String((i + 1) * 10), 22, '#12784B'); sy.push(A.gir(A.oge(s, 106 + i * 46, 274), t));
      }
      for (let i = 0; i < 10; i++) { A.git(cb[i], 0.64, 0.74, 110 + i * 20, 44); A.cik(sy[i], 0.62); }
      const l = svgEl('g', {}, g); levha(l, 0, 0, 20); A.gir(A.oge(l, 110, 44), 0.76);
      for (let i = 0; i < 10; i++) A.cik(cb[i], 0.78);
      etiket(A, g, 470, 110, '10 onluk', 32, '#12784B', 0.66); etiket(A, g, 470, 156, '=', 32, '#22305A', 0.74); etiket(A, g, 470, 202, '1 yüzlük', 32, '#1A4CB0', 0.78); etiket(A, g, 470, 250, '100 birlik', 26, '#7A5900', 0.9);
    } },
  { b: 1, alt: 'Bu bloklarda 2 yüzlük, 4 onluk ve 3 birlik var. 2 yüzlük 200, 4 onluk 40, 3 birlik 3 eder.',
    say: 'Bu bloklara bakalım. İki yüzlük, dört onluk ve üç birlik var. İki yüzlük iki yüz eder. Dört onluk kırk eder. Üç birlik üç eder.',
    kur: function (g, A) {
      for (let i = 0; i < 2; i++) { const n = svgEl('g', {}, g); levha(n, 0, 0, 13); A.gir(A.oge(n, 28 + i * 142, 40), 0.1 + i * 0.05); }
      for (let i = 0; i < 4; i++) { const n = svgEl('g', {}, g); cubuk(n, 0, 0, 13); A.gir(A.oge(n, 340 + i * 26, 40), 0.24 + i * 0.03); }
      for (let i = 0; i < 3; i++) { const n = svgEl('g', {}, g); kup(n, 0, 0, 18); A.gir(A.oge(n, 490 + i * 30, 152), 0.38 + i * 0.03); }
      etiket(A, g, 163, 208, '2 yüzlük', 26, '#1A4CB0', 0.18); etiket(A, g, 386, 208, '4 onluk', 26, '#12784B', 0.32); etiket(A, g, 532, 208, '3 birlik', 26, '#7A5900', 0.46);
      etiket(A, g, 163, 256, '200', 44, '#1A4CB0', 0.58); etiket(A, g, 386, 256, '40', 44, '#12784B', 0.72); etiket(A, g, 532, 256, '3', 44, '#7A5900', 0.86);
    } },
  { b: 1, alt: 'Sayıyı basamak tablosuna yazalım: yüzler basamağına 2, onlar basamağına 4, birler basamağına 3. Sayımız 243, yani iki yüz kırk üç.',
    say: 'Sayıyı basamak tablosuna yazalım. Yüzler basamağına iki, onlar basamağına dört, birler basamağına üç yazarız. Sayımız iki yüz kırk üç.',
    kur: function (g, A) {
      for (let i = 0; i < 2; i++) { const n = svgEl('g', {}, g); levha(n, 0, 0, 7); A.oge(n, 40 + i * 78, 26); }
      for (let i = 0; i < 4; i++) { const n = svgEl('g', {}, g); cubuk(n, 0, 0, 7); A.oge(n, 210 + i * 15, 26); }
      for (let i = 0; i < 3; i++) { const n = svgEl('g', {}, g); kup(n, 0, 0, 11); A.oge(n, 288 + i * 18, 85); }
      tablo(A, g, 30, 124, [2, 4, 3], [0.1, 0.3, 0.46, 0.6]);
      etiket(A, g, 480, 150, '243', 84, '#22305A', 0.76); etiket(A, g, 480, 204, 'iki yüz kırk üç', 28, '#5A2FB0', 0.84);
    } },
  { b: 2, alt: 'Bir rakamın basamak değeri, bulunduğu basamağa göre değişir. 243 sayısında 2\'nin basamak değeri 200, 4\'ün basamak değeri 40, 3\'ün basamak değeri 3\'tür.',
    say: 'Bir rakamın basamak değeri, bulunduğu basamağa göre değişir. İki yüz kırk üç sayısında, ikinin basamak değeri iki yüz. Dördün basamak değeri kırk. Üçün basamak değeri üçtür.',
    kur: function (g, A) {
      const rk = [RB.y[1], RB.o[1], '#B88600'], rak = ['2', '4', '3'], deg = ['200', '40', '3'], ad = ['yüzler', 'onlar', 'birler'];
      etiket(A, g, 320, 44, 'Basamak değeri', 28, '#22305A', 0.02);
      for (let i = 0; i < 3; i++) {
        const x = 190 + i * 130, t = 0.36 + i * 0.2;
        const d = svgEl('g', {}, g); yazi(d, 0, 0, rak[i], 96, rk[i]); A.oge(d, x, 140);
        const ok = svgEl('g', {}, g); svgEl('path', { d: 'M0 0v44M-10 32l10 14 10-14', fill: 'none', stroke: rk[i], 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ok); A.gir(A.oge(ok, x, 160), t);
        etiket(A, g, x, 262, deg[i], 54, rk[i], t + 0.04); etiket(A, g, x, 292, ad[i] + ' basamağı', 17, '#5B6C93', t + 0.04);
      }
    } },
  { b: 2, alt: 'Basamak değerlerini toplarsak sayının kendisini buluruz: 200 + 40 + 3 = 243. Buna sayıyı çözümleme denir.',
    say: 'Basamak değerlerini toplarsak sayının kendisini buluruz. İki yüz, artı kırk, artı üç; iki yüz kırk üç eder. Buna sayıyı çözümleme denir.',
    kur: function (g, A) {
      etiket(A, g, 320, 60, 'Sayıyı çözümleme', 28, '#22305A', 0.02);
      const p = [['243', 104, '#22305A', 0.08], ['=', 198, '#22305A', 0.3], ['200', 286, RB.y[1], 0.38], ['+', 374, '#22305A', 0.5], ['40', 436, RB.o[1], 0.56], ['+', 502, '#22305A', 0.68], ['3', 552, '#B88600', 0.74]];
      p.forEach(function (x) { etiket(A, g, x[1], 180, x[0], 62, x[2], x[3]); });
      serit(A, g, '2 yüzlük + 4 onluk + 3 birlik', 0.86);
    } },
  { b: 3, alt: 'Dikkat! Bu sayıda 3 yüzlük ve 5 birlik var, hiç onluk yok. Boş basamağa 0 yazarız: 305, yani üç yüz beş. 0 yazmazsak sayı 35 olurdu.',
    say: 'Dikkat! Bu sayıda üç yüzlük ve beş birlik var, ama hiç onluk yok. Boş kalan basamağa sıfır yazarız. Sayımız üç yüz beş. Sıfır yazmazsak sayı otuz beş olurdu.',
    kur: function (g, A) {
      for (let i = 0; i < 3; i++) { const n = svgEl('g', {}, g); levha(n, 0, 0, 7); A.gir(A.oge(n, 24 + i * 78, 22), 0.06 + i * 0.04); }
      const bos = svgEl('g', {}, g); svgEl('rect', { x: 0, y: 0, width: 64, height: 70, rx: 10, fill: 'none', stroke: RB.o[1], 'stroke-width': 3, 'stroke-dasharray': '7 6' }, bos); yazi(bos, 32, 31, 'onluk', 16, RB.o[1]); yazi(bos, 32, 52, 'yok', 16, RB.o[1]); A.gir(A.oge(bos, 266, 22), 0.24);
      for (let i = 0; i < 5; i++) { const n = svgEl('g', {}, g); kup(n, 0, 0, 13); A.gir(A.oge(n, 346 + (i % 3) * 20, 30 + Math.floor(i / 3) * 22), 0.16 + i * 0.02); }
      tablo(A, g, 30, 118, [3, 0, 5], [0.34, 0.42, 0.52, 0.6]);
      etiket(A, g, 480, 160, '305', 84, '#22305A', 0.68); etiket(A, g, 480, 210, 'üç yüz beş', 28, '#5A2FB0', 0.72);
      const yn = svgEl('g', {}, g); yazi(yn, 0, 0, '35 değil!', 24, '#A82A24'); A.gir(A.oge(yn, 480, 256), 0.88);
    } },
  { b: 3, alt: 'Yüzer yüzer sayalım: 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000. 10 yüzlük bin eder. Bin, dört basamaklı bir sayıdır.',
    say: 'Yüzer yüzer sayalım. Yüz. İki yüz. Üç yüz. Dört yüz. Beş yüz. Altı yüz. Yedi yüz. Sekiz yüz. Dokuz yüz. Bin. On tane yüzlük, bin eder. Bin, dört basamaklı bir sayıdır.',
    kur: function (g, A) {
      for (let i = 0; i < 10; i++) {
        const t = 0.1 + i * 0.055, x = 44 + (i % 5) * 114, y = 22 + Math.floor(i / 5) * 132;
        const n = svgEl('g', {}, g); levha(n, 0, 0, 9); A.gir(A.oge(n, x, y), t);
        const s = svgEl('g', {}, g); yazi(s, 0, 0, String((i + 1) * 100), 21, i === 9 ? '#5A2FB0' : '#1A4CB0'); A.gir(A.oge(s, x + 45, y + 114), t);
      }
      serit(A, g, '10 yüzlük = 1000 (bin)', 0.74);
    } },
  { b: 3, alt: 'Aklında kalsın: 10 birlik 1 onluk, 10 onluk 1 yüzlük eder. Üç basamaklı sayılarda soldan sağa yüzler, onlar ve birler basamağı bulunur.',
    say: 'Aklında kalsın. On birlik bir onluk, on onluk bir yüzlük eder. Üç basamaklı sayılarda soldan sağa yüzler, onlar ve birler basamağı bulunur. Bir rakamın basamak değeri, bulunduğu basamağa bağlıdır.',
    kur: function (g, A) {
      etiket(A, g, 320, 50, 'Aklında kalsın', 32, '#5A2FB0', 0.02);
      const kart = function (y, t, zaman, renk) { const n = svgEl('g', {}, g); svgEl('rect', { x: -250, y: -30, width: 500, height: 50, rx: 16, fill: '#FFFFFF', stroke: renk, 'stroke-width': 3 }, n); yazi(n, 0, 6, t, 25, '#22305A'); A.gir(A.oge(n, 320, y), zaman); };
      kart(112, '10 birlik = 1 onluk', 0.12, RB.b[1]); kart(174, '10 onluk = 1 yüzlük', 0.26, RB.o[1]); kart(236, 'Yüzler · Onlar · Birler', 0.46, RB.y[1]); kart(298, 'Basamak değeri basamağa bağlıdır', 0.72, '#8E5BEA');
    } }
];
SAHNELER.forEach(function (s) { s.sure = Math.max(6, s.say.length * 0.082); });
/* Bölüm sonu "Anladın mı?" soruları: ilki sabit, ötekiler üreteçten */
function bolumSorusu(b) {
  if (b === 0) return { q: '10 tane onluk bir araya gelince ne olur?', opts: ['1 yüzlük', '1 onluk', '10 birlik'], ans: 0, uzun: true, why: '10 onluk, 1 yüzlük eder. 1 yüzlükte 100 birlik vardır.' };
  const seed = Math.floor(Math.random() * 1e9) + 1;
  if (b === 1) return soruUret('blok', seed);
  if (b === 2) return soruUret('deger', seed);
  for (let i = 0; i < 400; i++) { const q = soruUret('yob', seed + i); if (/ 0 onluk/.test(q.q)) return q; }
  return soruUret('yob', seed);
}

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
  /* 10 karelik şerit: 0-4 zil çalma, 5-9 yürüme. Sıra: yürüyerek gir, zili çal, kolu indir, yürüyerek çık. */
  const p = $('#perde'), yol = $('#teyze-yol'), t = $('#teyze'), hiz = window.__hiz ? 6 : 1, zamanlar = [];
  if (window.__perdeYok) { if (bitince) bitince(); return; }
  t.style.backgroundImage = 'url(' + TEYZE_SERIT + ')';
  const kare = function (k) { t.style.backgroundPosition = (k / 9 * 100) + '% 0'; };
  let seq = [7, 8, 9, 8], i = 0, bitti = false;
  const son = function () { if (bitti) return; bitti = true; zamanlar.forEach(clearTimeout); clearInterval(perde.iv); p.hidden = true; p.className = ''; p.onclick = null; if (bitince) bitince(); };
  const sonra = function (ms, f) { zamanlar.push(setTimeout(function () { if (!bitti) f(); }, ms / hiz)); };
  $('#perde-yazi').textContent = tur === 'ac' ? 'Hoş geldiniz! Ders zili çaldı.' : 'Güle güle! Yine bekleriz.';
  p.hidden = false; p.className = '';
  yol.style.transition = 'none'; yol.style.transform = 'translateX(-115vw)'; void yol.offsetWidth;
  yol.style.transition = 'transform ' + (1.15 / hiz) + 's linear'; yol.style.transform = 'translateX(0)';
  kare(seq[0]); clearInterval(perde.iv); perde.iv = setInterval(function () { i++; kare(seq[i % seq.length]); }, 125 / hiz);
  sonra(1150, function () { seq = [0, 1, 2, 3, 2, 1]; i = 0; kare(0); p.className = 'caliyor'; Zil.cal([0, 750, 1500]); });
  sonra(3400, function () { seq = [4]; i = 0; kare(4); p.className = 'ugurla'; });
  sonra(3700, function () { seq = [5, 6, 7, 8, 9, 8, 7, 8, 9, 8]; i = 0; kare(5); yol.style.transition = 'transform ' + (1.8 / hiz) + 's ease-in'; yol.style.transform = 'translateX(125vw)'; });
  sonra(5500, son);
  p.onclick = son;
}
const KONULAR = [
  ['Üç basamaklı sayılar ve basamak değeri', 'MAT.3.1.1 · MAT.3.1.2', true], ['Sayıları sıralama', 'MAT.3.1.3'], ['Ritmik sayma', 'MAT.3.1.4'], ['Tek ve çift sayılar', 'MAT.3.1.5'],
  ['Tek ve çift sayıların toplamı', 'MAT.3.1.6'], ['Sayı ve şekil örüntüleri', 'MAT.3.1.7'], ['Nesne sayısını tahmin etme', 'MAT.3.1.8'], ['Ünite sonu testi', 'Bütün konular bitince açılır']
];
function anaCiz() {
  const k = Kayit.al(), kar = krBul(st.kar);
  $('#ana-karakter').innerHTML = krCiz(st.kar);
  $('#konular').innerHTML = KONULAR.map(function (x, i) {
    const acik = !!x[2];
    let durum = acik ? '<span class="chip ok">Hazır</span>' : '<span class="chip wait">Hazırlanıyor</span>';
    if (acik && k.test) durum = '<span class="yildiz">' + yildizHtml(yildiz(k.test.en, 8)) + '</span>';
    return '<li><button class="konu' + (acik ? ' acik' : '') + '"' + (acik ? ' id="konu-1"' : ' disabled') + '><span class="no">' + (i === 7 ? '★' : i + 1) + '</span><span class="ad"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></span><span class="durum">' + durum + '</span></button></li>';
  }).join('');
  $('#kar-izgara').innerHTML = KARAKTERLER.map(function (c) { return '<button data-kar="' + c.id + '" aria-pressed="' + (c.id === st.kar) + '" title="' + esc(c.oz) + '">' + krCiz(c.id) + c.ad + '<small>' + c.tur + '</small></button>'; }).join('');
  $('#konu-1').addEventListener('click', dersAc);
  document.title = 'Bilgi Atölyesi: ' + kar.ad + ' ile Matematik';
}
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
  const k = Kayit.al(); $('#a-izle').classList.toggle('bitti', !!k.izle); $('#a-dene').classList.toggle('bitti', !!k.dene); $('#a-test').classList.toggle('bitti', !!k.test);
  if (a === 'izle') { $('#iz-karakter').innerHTML = krCiz(st.kar); Oy.sahne(Oy.i || 0); }
  if (a === 'dene') { $('#dn-karakter').innerHTML = krCiz(st.kar); Dene.basla(); }
  if (a === 'test') { $('#ts-karakter').innerHTML = krCiz(st.kar); Test.giris(); }
  const v = $('#v-ders'); if (v.scrollTo) v.scrollTo(0, 0);
}
function dersAc() { goster('ders'); Oy.i = 0; adimSec('izle'); }
$('#d-geri').addEventListener('click', function () { Oy.dur(); Ses.sus(); anaCiz(); goster('ana'); });
$('#a-izle').addEventListener('click', function () { adimSec('izle'); });
$('#a-dene').addEventListener('click', function () { adimSec('dene'); });
$('#a-test').addEventListener('click', function () { adimSec('test'); });

/* ---- 1. adım: animasyon oynatıcı ---- */
const IKON = { oynat: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7Z" fill="#fff" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg>', dur: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></svg>' };
const Oy = {
  i: 0, anim: null, raf: 0, t0: 0, oynuyor: false, konusma: false, soru: null,
  sahne: function (i) {
    this.dur(); this.i = Math.max(0, Math.min(SAHNELER.length - 1, i)); this.soru = null;
    const s = SAHNELER[this.i], svg = $('#iz-sahne');
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const g = svgEl('g', {}, svg); this.anim = new Anim(); s.kur(g, this.anim); this.anim.hazir(); this.anim.uygula(0);
    $('#iz-bolum').textContent = (s.b + 1) + '. bölüm'; $('#iz-bolum-ad').textContent = BOLUMLER[s.b];
    $('#iz-balon').innerHTML = '<small>' + krBul(st.kar).ad + ' anlatıyor</small>' + esc(s.alt);
    $('#iz-secenek').hidden = true; $('#iz-geri').hidden = true; $('#iz-soru-dugme').hidden = true; $('#iz-kontrol').hidden = false;
    this.noktalar(); this.dugme();
    $('#iz-ses-not').hidden = !(Ses.var && !Ses.turkce() && st.sesAcik); $('#iz-ses-not').textContent = 'Bu cihazda Türkçe ses bulunamadı. Anlatım yazıyla ilerler; ses farklı bir dille okunabilir.';
  },
  noktalar: function () {
    const self = this;
    $('#iz-noktalar').innerHTML = SAHNELER.map(function (s, k) { return '<button data-s="' + k + '" class="' + (k < self.i ? 'gecti' : k === self.i ? 'simdi' : '') + '" aria-label="' + (k + 1) + '. sahne"><i></i></button>'; }).join('');
  },
  dugme: function () { $('#iz-oynat').innerHTML = this.oynuyor ? IKON.dur : IKON.oynat; $('#iz-oynat').setAttribute('aria-label', this.oynuyor ? 'Duraklat' : 'Oynat'); $('#iz-anlatici').classList.toggle('konusuyor', this.oynuyor); },
  oynat: function () {
    const self = this, s = SAHNELER[this.i];
    if (this.soru) return;
    this.anim.uygula(0); this.oynuyor = true; this.t0 = 0; this.dugme();
    this.konusma = Ses.soyle(s.say, function () { self.konusma = false; });
    const hiz = window.__hiz || 1;
    const kare = function (ts) {
      if (!self.oynuyor) return;
      if (!self.t0) self.t0 = ts;
      const p = (ts - self.t0) / 1000 * hiz / s.sure;
      self.anim.uygula(Math.min(1, p));
      if (p >= 1 && (!self.konusma || p > 2.2)) { self.bitti(); return; }
      self.raf = requestAnimationFrame(kare);
    };
    this.raf = requestAnimationFrame(kare);
  },
  dur: function () { this.oynuyor = false; cancelAnimationFrame(this.raf); clearTimeout(this.zaman); Ses.sus(); this.dugme(); },
  bitti: function () {
    const self = this, s = SAHNELER[this.i], sonraki = SAHNELER[this.i + 1];
    this.oynuyor = false; this.dugme();
    this.zaman = setTimeout(function () {
      if (!sonraki || sonraki.b !== s.b) self.soruSor(s.b);
      else { self.sahne(self.i + 1); self.oynat(); }
    }, 700 / (window.__hiz || 1));
  },
  /* bölüm sonu sorusu: karakter sorar, öğrenci seçer, açıklama gelir */
  soruSor: function (b) {
    const self = this, q = bolumSorusu(b), kar = krBul(st.kar); this.soru = q;
    if (q.blok) { const svg = $('#iz-sahne'); while (svg.firstChild) svg.removeChild(svg.firstChild); const g = svgEl('svg', { x: 0, y: 70, width: 640, height: 220, viewBox: '0 0 640 220' }, svg); bloklariCiz(g, q.blok); }
    $('#iz-balon').innerHTML = '<small>' + kar.ad + ' soruyor</small>' + esc(q.q);
    Ses.soyle('Anladın mı? ' + q.q);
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
      const an = $('#iz-anlatici'); an.classList.remove('sevinc'); if (dogru) { void an.offsetWidth; an.classList.add('sevinc'); }
      const son = self.i === SAHNELER.length - 1, d = $('#iz-soru-dugme'); d.hidden = false;
      d.innerHTML = (dogru ? '' : '<button class="btn" data-is="tekrar">Bölümü tekrar izle</button>') + '<button class="btn go" data-is="devam">' + (son ? 'Şimdi sen dene' : 'Devam et') + '</button>';
      d.onclick = function (ev) {
        const x = ev.target.closest('[data-is]'); if (!x) return;
        if (x.dataset.is === 'tekrar') { let k = self.i; while (k > 0 && SAHNELER[k - 1].b === b) k--; self.sahne(k); self.oynat(); return; }
        if (son) { const kk = Kayit.al(); kk.izle = true; Kayit.yaz(kk); adimSec('dene'); } else { self.sahne(self.i + 1); self.oynat(); }
      };
    };
  }
};
$('#iz-oynat').addEventListener('click', function () { if (Oy.oynuyor) Oy.dur(); else Oy.oynat(); });
$('#iz-onceki').addEventListener('click', function () { const o = Oy.oynuyor; Oy.sahne(Oy.i - 1); if (o) Oy.oynat(); });
$('#iz-sonraki').addEventListener('click', function () { const o = Oy.oynuyor; Oy.sahne(Oy.i + 1); if (o) Oy.oynat(); });
$('#iz-noktalar').addEventListener('click', function (e) { const b = e.target.closest('[data-s]'); if (b) { Oy.sahne(+b.dataset.s); Oy.oynat(); } });
$('#iz-ses').addEventListener('click', function () { st.sesAcik = !st.sesAcik; this.setAttribute('aria-pressed', String(st.sesAcik)); if (!st.sesAcik) Ses.sus(); });

/* ---- 2. adım: sen dene (bloklarla sayı oluşturma) ---- */
const Dene = {
  tur: 0, hedef: 0, k: { y: 0, o: 0, b: 0 }, hedefler: [],
  basla: function () {
    const r = Rast(Math.floor(Math.random() * 1e9) + 1);
    this.hedefler = [sayi3(r, ''), sayi3(r, 'o'), sayi3(r, 'b'), sayi3(r, '')]; this.tur = 0; this.yeni();
  },
  yeni: function () {
    this.hedef = this.hedefler[this.tur]; this.k = { y: 0, o: 0, b: 0 };
    $('#dn-sayi').textContent = this.hedef; $('#dn-okunus').textContent = buyuk(oku(this.hedef));
    $('#dn-balon').innerHTML = '<small>' + krBul(st.kar).ad + '</small>Artı ve eksi düğmeleriyle blok ekle, bu sayıyı oluştur.';
    $('#dn-geri').hidden = true; $('#dn-kontrol').hidden = false; $('#dn-sonraki').hidden = true;
    const self = this; $('#dn-tur').innerHTML = this.hedefler.map(function (x, i) { return '<i class="' + (i < self.tur ? 'ok' : i === self.tur ? 'simdi' : '') + '"></i>'; }).join('');
    this.ciz(); Ses.soyle(oku(this.hedef) + ' sayısını bloklarla oluştur.');
  },
  ciz: function () { $('#dn-y').textContent = this.k.y; $('#dn-o').textContent = this.k.o; $('#dn-b').textContent = this.k.b; bloklariCiz($('#dn-blok'), this.k); },
  kontrol: function () {
    const h = basamaklar(this.hedef), k = this.k, gb = $('#dn-geri'), an = $('#dn-karakter').parentNode; let m;
    const dogru = h.y === k.y && h.o === k.o && h.b === k.b;
    if (dogru) m = 'Harika! ' + h.y + ' yüzlük, ' + h.o + ' onluk ve ' + h.b + ' birlik: ' + parcalar(this.hedef).join(' + ') + ' = ' + this.hedef + '.';
    else if (h.y !== k.y) m = 'Yüzlüklere bak: ' + this.hedef + ' sayısının yüzler basamağında ' + h.y + ' var. ' + h.y + ' yüzlük olmalı.';
    else if (h.o !== k.o) m = 'Onluklara bak: ' + this.hedef + ' sayısının onlar basamağında ' + h.o + ' var. ' + (h.o === 0 ? 'Hiç onluk olmamalı.' : h.o + ' onluk olmalı.');
    else m = 'Birliklere bak: ' + this.hedef + ' sayısının birler basamağında ' + h.b + ' var. ' + (h.b === 0 ? 'Hiç birlik olmamalı.' : h.b + ' birlik olmalı.');
    gb.hidden = false; gb.className = 'geri-bildirim ' + (dogru ? 'iyi' : 'yanlis'); gb.textContent = m; Ses.soyle(m);
    an.classList.remove('sevinc');
    if (dogru) { void an.offsetWidth; an.classList.add('sevinc'); $('#dn-kontrol').hidden = true; const b = $('#dn-sonraki'); b.hidden = false; b.textContent = this.tur === this.hedefler.length - 1 ? 'Teste geç' : 'Sıradaki sayı'; }
  },
  sonraki: function () { if (this.tur === this.hedefler.length - 1) { const k = Kayit.al(); k.dene = true; Kayit.yaz(k); adimSec('test'); } else { this.tur++; this.yeni(); } }
};
document.querySelector('.sayaclar').addEventListener('click', function (e) {
  const b = e.target.closest('[data-k]'); if (!b) return;
  const k = b.dataset.k; Dene.k[k] = Math.max(0, Math.min(9, Dene.k[k] + (+b.dataset.d))); Dene.ciz(); $('#dn-geri').hidden = true;
});
$('#dn-kontrol').addEventListener('click', function () { Dene.kontrol(); });
$('#dn-sonraki').addEventListener('click', function () { Dene.sonraki(); });

/* ---- 3. adım: test ve açıklamalı çözümler ---- */
const DINLE = '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5Z" fill="currentColor"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const Test = {
  sorular: [], cevap: [], i: 0,
  giris: function () { $('#ts-giris').hidden = false; $('#ts-soru').hidden = true; $('#ts-sonuc').hidden = true; },
  basla: function (sorular) {
    this.sorular = sorular || testUret(Math.floor(Math.random() * 1e9) + 1, 8); this.cevap = []; this.i = 0;
    $('#ts-giris').hidden = true; $('#ts-sonuc').hidden = true; $('#ts-soru').hidden = false; this.ciz();
  },
  ciz: function () {
    const q = this.sorular[this.i], self = this, n = this.sorular.length;
    $('#ts-say').textContent = 'Soru ' + (this.i + 1) + ' / ' + n; $('#ts-ilerleme').style.width = (this.i / n * 100) + '%';
    $('#ts-metin').textContent = q.q;
    const g = $('#ts-gorsel'); g.hidden = !q.blok; if (q.blok) { g.innerHTML = '<svg viewBox="0 0 640 220" role="img" aria-label="Bloklarla gösterilen sayı"></svg>'; bloklariCiz(g.firstChild, q.blok); }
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
    const k = Kayit.al(); k.test = { en: Math.max(d, k.test ? k.test.en : 0), son: d, kez: (k.test ? k.test.kez : 0) + 1 }; Kayit.yaz(k);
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
    Array.prototype.forEach.call(s.querySelectorAll('[data-blok]'), function (el) { el.innerHTML = '<svg viewBox="0 0 640 220" style="display:block;width:100%;max-width:420px;height:auto;margin:8px 0 0 40px"></svg>'; bloklariCiz(el.firstChild, self.sorular[+el.dataset.blok].blok); });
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
window.__ba = { Oy: Oy, Test: Test, Dene: Dene, st: st };
