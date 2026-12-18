/* ============================================================================================================
   RESİMLİ SUDOKU — ödül oyunu. Rakamlar yerine programdaki figürlerin resimleri kullanılır; kural aynıdır:
   her satırda, her sütunda ve kalın çizgili her kutuda her resim yalnız bir kez bulunur.
   Seviyeler: 4 x 4 (kutu 2 x 2), 6 x 6 (kutu 2 satır x 3 sütun), 9 x 9 (kutu 3 x 3), 16 x 16 (kutu 4 x 4; 16 resmin hepsi).
   Küçük tahtalarda resimler 16 kart arasından her oyunda rastgele seçilir. Yönetici açık seviyeleri belirler.
   Bulmacalar burada üretilir: tam çözüm karıştırılır, kutular "yalnız mantıkla (tek aday / tek yer) çözülebilir"
   kaldığı sürece boşaltılır. Böylece her bulmacanın tek çözümü vardır ve tahmin gerektirmez.
   ============================================================================================================ */
const SU_SEVIYE = {
  4: { ad: 'Kolay', br: 2, bc: 2, bos: 8, ipucu: 2 },
  6: { ad: 'Orta', br: 2, bc: 3, bos: 18, ipucu: 3 },
  9: { ad: 'Zor', br: 3, bc: 3, bos: 40, ipucu: 3 },
  16: { ad: 'Usta', br: 4, bc: 4, bos: 100, ipucu: 5 }
};
function suKutu(n, br, bc, r, c) { return Math.floor(r / br) * br + Math.floor(c / bc); }
/* karıştırılmış tam çözüm: n*n dizi, değerler 0..n-1 */
function suCozum(n, br, bc, zar) {
  const kar = function (l) { return oyKaristir(l, zar); }, sira = function (k) { const l = []; for (let i = 0; i < k; i++) l.push(i); return l; };
  const sat = [], sut = [];
  kar(sira(n / br)).forEach(function (b) { kar(sira(br)).forEach(function (r) { sat.push(b * br + r); }); });      // satır bantları ve bant içi satırlar
  kar(sira(n / bc)).forEach(function (b) { kar(sira(bc)).forEach(function (c) { sut.push(b * bc + c); }); });      // sütun bantları ve bant içi sütunlar
  const sem = kar(sira(n)), g = new Array(n * n);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) g[r * n + c] = sem[(bc * (sat[r] % br) + Math.floor(sat[r] / br) + sut[c]) % n];
  return g;
}
function suBirimler(n, br, bc) {
  const l = []; for (let i = 0; i < n; i++) { const s = [], t = [], k = []; for (let j = 0; j < n; j++) { s.push(i * n + j); t.push(j * n + i); } for (let h = 0; h < n * n; h++) if (suKutu(n, br, bc, Math.floor(h / n), h % n) === i) k.push(h); l.push(s, t, k); }
  return l;
}
/* Yalnız "tek aday" ve "tek yer" adımlarıyla çözmeyi dener (t: -1 boş). Tamamen çözülürse true döner. */
function suMantik(n, br, bc, t, birimler) {
  const g = t.slice(), sat = new Int32Array(n), sut = new Int32Array(n), kut = new Int32Array(n), TAM = n === 31 ? -1 : (1 << n) - 1; let bos = 0;
  for (let h = 0; h < n * n; h++) { if (g[h] < 0) { bos++; continue; } const b = 1 << g[h], r = Math.floor(h / n), c = h % n; sat[r] |= b; sut[c] |= b; kut[suKutu(n, br, bc, r, c)] |= b; }
  const aday = function (h) { const r = Math.floor(h / n), c = h % n; return ~(sat[r] | sut[c] | kut[suKutu(n, br, bc, r, c)]) & TAM; };
  const koy = function (h, v) { const b = 1 << v, r = Math.floor(h / n), c = h % n; g[h] = v; sat[r] |= b; sut[c] |= b; kut[suKutu(n, br, bc, r, c)] |= b; bos--; };
  let ilerledi = true;
  while (bos && ilerledi) {
    ilerledi = false;
    for (let h = 0; h < n * n; h++) { if (g[h] >= 0) continue; const m = aday(h); if (!m) return false; if (!(m & (m - 1))) { koy(h, 31 - Math.clz32(m)); ilerledi = true; } }      // tek aday
    for (let u = 0; u < birimler.length && bos; u++) {                                                                                                         // tek yer
      const hl = birimler[u], ad = hl.map(function (h) { return g[h] < 0 ? aday(h) : 0; });
      for (let v = 0; v < n; v++) { const b = 1 << v; let say = 0, yer = -1; for (let i = 0; i < n; i++) if (ad[i] & b) { say++; yer = i; } if (say === 1 && g[hl[yer]] < 0) { koy(hl[yer], v); ilerledi = true; for (let i = 0; i < n; i++) ad[i] = g[hl[i]] < 0 ? aday(hl[i]) : 0; } }
    }
  }
  return bos === 0;
}
/* bulmaca: {n, br, bc, coz, bul} — bul'da boş kutular -1 */
function suBulmaca(n, zar, bosHedef) {
  const sv = SU_SEVIYE[n], br = sv.br, bc = sv.bc, coz = suCozum(n, br, bc, zar), bul = coz.slice(), birimler = suBirimler(n, br, bc), hedef = bosHedef || sv.bos; let bos = 0;
  const sira = oyKaristir(coz.map(function (x, i) { return i; }), zar);
  for (let i = 0; i < sira.length && bos < hedef; i++) { const h = sira[i], v = bul[h]; bul[h] = -1; if (suMantik(n, br, bc, bul, birimler)) bos++; else bul[h] = v; }
  return { n: n, br: br, bc: bc, coz: coz, bul: bul, bos: bos };
}

const Sudoku = {
  kod: 'su', st: null, deneme: false, sayac: null, zamanlar: [],
  zar: function () { return Math.random(); },
  bekle: function (ms, fn) { const self = this, id = setTimeout(function () { self.zamanlar = self.zamanlar.filter(function (x) { return x !== id; }); fn(); }, ms / (window.__hiz || 1)); this.zamanlar.push(id); },
  dur: function () { clearInterval(this.sayac); this.sayac = null; this.zamanlar.forEach(clearTimeout); this.zamanlar = []; if (this.st) this.st.bitti = true; },
  hak: function () { return this.deneme ? 1 : Odul.durum().hak.su; },
  /* açık seviyeler; ekran 16 x 16 için çok küçükse o seviye gösterilmez */
  seviyeler: function () { const a = Ayar.oyun().su, kisa = Math.min(window.innerWidth, window.innerHeight - 150); return [4, 6, 9, 16].filter(function (n) { return a['s' + n] && (n < 16 || kisa >= 16 * 27); }); },
  ac: function (o) { o = o || {}; this.dur(); this.deneme = !!o.deneme; this.st = null; Masa.ac(this, o.geri); this.giris(); },
  giris: function () {
    const hak = this.hak(), a = Ayar.oyun().su, sv = this.seviyeler();
    Masa.skor('<b>Resimli Sudoku</b><span>' + (this.deneme ? 'Deneme oyunu' : hak ? hak + ' oyun hakkın var' : 'Kilitli') + '</span>'); Masa.ipucu(''); $('#ms-alan').innerHTML = '';
    if (hak <= 0) { Masa.pano('<h2>Resimli Sudoku kilitli</h2><p>Bir testte ' + Odul.esikYazi('su') + ', ' + Odul.hakYazi('su', a.hak) + ' kazan!</p><div class="orta"><button class="btn primary" data-ms="cik">Geri dön</button></div>'); return; }
    Masa.pano('<h2>Resimli Sudoku</h2><p>Boş kutuları resimlerle doldur. <b>Her satırda, her sütunda ve kalın çizgili her kutuda her resim yalnız bir kez</b> bulunmalı.</p><div class="su-seviye">' +
      sv.map(function (n) { const s = SU_SEVIYE[n]; return '<button data-ms="seviye" data-n="' + n + '"><span class="su-on su-on' + n + '" style="--n:' + n + '">' + Array.apply(null, Array(Math.min(n, 4) * Math.min(n, 4))).map(function (x, i) { return (i * 7 + n) % 3 ? kartHtml((i * 5 + n) % 16) : '<i></i>'; }).join('') + '</span><b>' + s.ad + '</b><span>' + n + ' x ' + n + ' · ' + n + ' resim</span></button>'; }).join('') +
      '</div><div class="orta"><button class="btn" data-ms="cik">Geri dön</button></div>');
  },
  dugme: function (is, b) { if (is === 'seviye') this.basla(+b.dataset.n); else if (is === 'giris') this.giris(); },
  basla: function (n) {
    if (!SU_SEVIYE[n]) return; if (!this.deneme && !Odul.harca('su')) { Masa.kapat(); return; }
    const self = this, p = suBulmaca(n, this.zar), resim = n === 16 ? KARTLAR.map(function (x, i) { return i; }) : kartSec(n, this.zar).sort(function (a, b) { return a - b; });
    this.st = { n: n, br: p.br, bc: p.bc, coz: p.coz, t: p.bul.slice(), verili: p.bul.map(function (v) { return v >= 0; }), resim: resim, sec: -1, hata: 0, ipucu: SU_SEVIYE[n].ipucu, ipucuKullanilan: 0, bas: Date.now(), bitti: false };
    Masa.pano(''); this.ciz(); this.skor(); Masa.ipucu('Boş bir kutuya dokun, sonra oraya gelecek resmi seç.');
    clearInterval(this.sayac); this.sayac = setInterval(function () { if (self.st && !self.st.bitti) self.skor(); }, 1000);
  },
  gecen: function () { return (Date.now() - this.st.bas) / 1000; },
  bosSay: function () { return this.st.t.filter(function (v) { return v < 0; }).length; },
  skor: function () {
    const s = this.st; Masa.skor('<b>Sudoku ' + s.n + ' x ' + s.n + '</b><span class="oy-tabela"><em id="su-sure">Süre ' + oySure(this.gecen()) + '</em><em id="su-bos" class="ben">Boş kutu ' + this.bosSay() + '</em><em id="su-hata" class="' + (s.hata ? 'az' : '') + '">Yanlış ' + s.hata + '</em></span>');
  },
  ciz: function () {
    const s = this.st, n = s.n; let h = '<div class="su-kap" id="su-kap"><div class="su-tahta" id="su-tahta" style="--n:' + n + '">';
    for (let i = 0; i < n * n; i++) { const r = Math.floor(i / n), c = i % n; h += '<button class="su-h' + (s.verili[i] ? ' verili' : '') + ((c + 1) % s.bc === 0 && c < n - 1 ? ' sag' : '') + ((r + 1) % s.br === 0 && r < n - 1 ? ' alt' : '') + '" data-h="' + i + '"></button>'; }
    h += '</div><div class="su-yan"><div class="su-palet" id="su-palet">' + s.resim.map(function (ri, v) { return '<button class="su-p" data-p="' + v + '" aria-label="' + esc(KARTLAR[ri].ad) + '">' + kartHtml(ri) + '<span class="su-kalan"></span></button>'; }).join('') + '</div>' +
      '<button class="btn kucuk su-ipucu" id="su-ipucu" data-ipucu="1"></button></div></div>';
    $('#ms-alan').innerHTML = h; this.yerlestir(); this.guncelle();
  },
  /* tahta ve resim paleti ekrana göre yerleşir: yatay ekranda palet sağda, dikeyde altta */
  yerlestir: function () {
    const s = this.st, kap = $('#su-kap'); if (!s || !kap) return; const a = Masa.alan(), n = s.n, yatay = a.w > a.h * 1.12; let S, p, sut;
    if (yatay) { sut = n === 16 ? 4 : n === 9 ? 3 : n === 6 ? 2 : 2; const sat = n / sut; p = Math.floor(Math.max(34, Math.min(92, (a.h - 56) / sat - 8))); S = Math.floor(Math.min(a.h, a.w - sut * (p + 8) - 26)); }
    else { sut = n <= 6 ? n : n === 9 ? 9 : 8; p = Math.floor(Math.min(78, (a.w - 8 * (sut - 1)) / sut)); S = Math.floor(Math.min(a.w, a.h - (n / sut) * (p + 8) - 60)); }
    kap.className = 'su-kap ' + (yatay ? 'yatay' : 'dikey'); kap.style.setProperty('--s', S + 'px'); kap.style.setProperty('--p', p + 'px'); $('#su-palet').style.gridTemplateColumns = 'repeat(' + sut + ', ' + p + 'px)';
  },
  /* kutuların içeriği, seçim ve vurgu */
  guncelle: function () {
    const s = this.st, n = s.n, sec = s.sec, sr = sec >= 0 ? Math.floor(sec / n) : -1, sc = sec >= 0 ? sec % n : -1, sk = sec >= 0 ? suKutu(n, s.br, s.bc, sr, sc) : -1, sv = sec >= 0 ? s.t[sec] : -1, say = new Array(n).fill(0);
    hepsi('#su-tahta .su-h').forEach(function (el, i) {
      const v = s.t[i], r = Math.floor(i / n), c = i % n;
      if (v >= 0) { say[v]++; if (el.dataset.v !== String(v)) { el.innerHTML = kartHtml(s.resim[v]); el.dataset.v = v; el.setAttribute('aria-label', KARTLAR[s.resim[v]].ad); } } else if (el.dataset.v !== '') { el.innerHTML = ''; el.dataset.v = ''; el.setAttribute('aria-label', 'Boş kutu'); }
      el.classList.toggle('sec', i === sec); el.classList.toggle('ilgili', sec >= 0 && i !== sec && (r === sr || c === sc || suKutu(n, s.br, s.bc, r, c) === sk)); el.classList.toggle('ayni', sv >= 0 && v === sv && i !== sec);
    });
    hepsi('#su-palet .su-p').forEach(function (el, v) { const kalan = n - say[v]; el.disabled = kalan <= 0; el.querySelector('.su-kalan').textContent = kalan > 0 ? kalan : '✓'; });
    const ib = $('#su-ipucu'); ib.textContent = 'İpucu (' + s.ipucu + ')'; ib.disabled = s.ipucu <= 0;
  },
  tikla: function (e) {
    const s = this.st; if (!s || s.bitti) return;
    const h = e.target.closest('[data-h]'), p = e.target.closest('[data-p]');
    if (e.target.closest('[data-ipucu]')) { this.ipucuVer(); return; }
    if (h) { const i = +h.dataset.h; s.sec = s.sec === i ? -1 : i; this.guncelle(); if (s.sec >= 0) Masa.ipucu(s.t[i] < 0 ? 'Şimdi bu kutuya gelecek resmi seç.' : 'Aynı resimler işaretlendi. Boş bir kutuya dokun.'); return; }
    if (p && !p.disabled) this.koy(+p.dataset.p);
  },
  /* seçili kutuya v resmini koymayı dener: kural çakışması ya da yanlış yer varsa koymaz, nedenini söyler */
  koy: function (v) {
    const s = this.st, n = s.n, i = s.sec, self = this;
    if (i < 0 || s.t[i] >= 0) { Masa.ipucu('Önce boş bir kutuya dokun.'); return; }
    const r = Math.floor(i / n), c = i % n, k = suKutu(n, s.br, s.bc, r, c), cak = [], yer = {};
    for (let j = 0; j < n * n; j++) { if (s.t[j] !== v) continue; const r2 = Math.floor(j / n), c2 = j % n; if (r2 === r) { cak.push(j); yer.satir = 1; } else if (c2 === c) { cak.push(j); yer.sutun = 1; } else if (suKutu(n, s.br, s.bc, r2, c2) === k) { cak.push(j); yer.kutu = 1; } }
    if (cak.length || s.coz[i] !== v) {
      s.hata++; OyunSes.olmadi(); this.skor(); const el = $('#su-tahta [data-h="' + i + '"]'); el.classList.add('salla'); this.bekle(500, function () { el.classList.remove('salla'); });
      cak.forEach(function (j) { const ce = $('#su-tahta [data-h="' + j + '"]'); ce.classList.add('cakisma'); self.bekle(1400, function () { ce.classList.remove('cakisma'); }); });
      const ad = KARTLAR[s.resim[v]].ad, yerler = [yer.satir ? 'satırda' : '', yer.sutun ? 'sütunda' : '', yer.kutu ? 'kutuda' : ''].filter(Boolean);
      Masa.ipucu(cak.length ? ad + ' bu ' + yerler.join(' ve ') + ' zaten var. Başka bir resim dene.' : 'Bu kutuya başka bir resim gelmeli. Satıra, sütuna ve kutuya bir daha bak.'); return;
    }
    this.yerlesti(i, v, false);
  },
  yerlesti: function (i, v, ipucu) {
    const s = this.st, n = s.n, self = this, r = Math.floor(i / n), c = i % n, k = suKutu(n, s.br, s.bc, r, c);
    s.t[i] = v; s.sec = -1; this.guncelle(); this.skor(); OyunSes.koydu(); const el = $('#su-tahta [data-h="' + i + '"]'); el.classList.add('yeni'); this.bekle(600, function () { el.classList.remove('yeni'); });
    /* tamamlanan satır, sütun ya da kutu kısa bir süre parlar */
    const dolu = function (f) { for (let j = 0; j < n * n; j++) if (f(Math.floor(j / n), j % n) && s.t[j] < 0) return false; return true; }, parla = function (f) { hepsi('#su-tahta .su-h').forEach(function (e2, j) { if (f(Math.floor(j / n), j % n)) { e2.classList.add('tamam'); self.bekle(900, function () { e2.classList.remove('tamam'); }); } }); };
    const fs = function (r2) { return r2 === r; }, fc = function (r2, c2) { return c2 === c; }, fk = function (r2, c2) { return suKutu(n, s.br, s.bc, r2, c2) === k; }; let tam = [];
    if (dolu(fs)) { parla(fs); tam.push('satır'); } if (dolu(fc)) { parla(fc); tam.push('sütun'); } if (dolu(fk)) { parla(fk); tam.push('kutu'); }
    Masa.ipucu(ipucu ? 'İpucu: ' + KARTLAR[s.resim[v]].ad + ' buraya geliyor.' : tam.length ? 'Harika! Bir ' + tam.join(' ve bir ') + ' tamamlandı.' : 'Doğru! Sıradaki boş kutuya dokun.');
    if (this.bosSay() === 0) this.bitir();
  },
  /* ipucu: seçili boş kutuyu, yoksa adayı en az olan boş kutuyu doldurur */
  ipucuVer: function () {
    const s = this.st, n = s.n; if (s.ipucu <= 0) return; let i = s.sec >= 0 && s.t[s.sec] < 0 ? s.sec : -1;
    if (i < 0) { let en = 99; for (let j = 0; j < n * n; j++) { if (s.t[j] >= 0) continue; const r = Math.floor(j / n), c = j % n, k = suKutu(n, s.br, s.bc, r, c), gor = {}; for (let x = 0; x < n * n; x++) { if (s.t[x] < 0) continue; const r2 = Math.floor(x / n), c2 = x % n; if (r2 === r || c2 === c || suKutu(n, s.br, s.bc, r2, c2) === k) gor[s.t[x]] = 1; } const a = n - Object.keys(gor).length; if (a < en) { en = a; i = j; } } }
    if (i < 0) return; s.ipucu--; s.ipucuKullanilan++; this.yerlesti(i, s.coz[i], true);
  },
  bitir: function () {
    const s = this.st, self = this; s.bitti = true; clearInterval(this.sayac); this.sayac = null; s.gecen = Math.round(this.gecen());
    const ceza = s.hata + s.ipucuKullanilan, yz = ceza <= 1 ? 3 : ceza <= 4 ? 2 : 1, hak = this.deneme ? 0 : Odul.durum().hak.su;
    if (!this.deneme) Odul.ist('su', { tamam: 1 });
    $('#su-tahta').classList.add('kutlama'); this.bekle(450, function () { OyunSes.zafer(yz); });
    this.bekle(1400, function () {
      Masa.pano('<h2>Tebrikler, sudokuyu çözdün!</h2><div class="yildiz ms-yildiz">' + yildizHtml(yz) + '</div><p>' + s.n + ' x ' + s.n + ' tahtayı ' + oySure(s.gecen) + ' sürede tamamladın. Yanlış deneme: ' + s.hata + (s.ipucuKullanilan ? ' · ipucu: ' + s.ipucuKullanilan : '') + '.</p>' +
        '<div class="orta">' + (self.deneme || hak > 0 ? '<button class="btn go" data-ms="giris">' + (self.deneme ? 'Yeniden dene' : 'Yeni sudoku (' + hak + ' hak kaldı)') + '</button>' : '') + '<button class="btn' + (self.deneme || hak > 0 ? '' : ' primary') + '" data-ms="cik">' + (self.deneme ? 'Ayarlara dön' : 'Oyun köşesine dön') + '</button></div>' +
        (self.deneme || hak > 0 ? '' : '<p class="small">Yeni oyun için bir testte ' + Odul.esikYazi('su') + '.</p>'));
    });
  }
};
