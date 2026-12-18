/* ============================================================================================================
   SAYI YUTAN YILAN — ödül oyunu (yeni mantık).
   • Tahtada renkli sayılar belirir. Sıcak renkler (kırmızı, pembe, turuncu, sarı) PUAN KAZANDIRIR;
     soğuk renkler (mavi, mor, yeşil, turkuaz) PUAN KAYBETTİRİR. Kazanılan/kaybedilen puan sayının kendisidir.
   • Yılanın halka sayısı puanla birlikte artar ve azalır: iyi sayı yutunca uzar, kötü sayı yutunca kısalır.
   • Hız oyunun içinden ibre ile ayarlanır (1 en yavaş, 7 en hızlı); yılan eskisine göre belirgin biçimde yavaştır.
   • Oyunun kısa açıklaması tahtanın altında yazar.
   ============================================================================================================ */
/* MANTIK-BAS */
const YI_EN = 17, YI_BOY = 13;                                       /* tahta ölçüsü (hücre) */
const YI_HIZ = [520, 440, 380, 320, 270, 230, 195];                  /* ibre kademeleri: bir hamlenin süresi (ms) */
const YI_IYI = [                                                     /* puan kazandıran sıcak renkler */
  { ad: 'kırmızı', kz: '#FFD9DC', kk: '#C62828' }, { ad: 'pembe', kz: '#FFE0F0', kk: '#C2185B' },
  { ad: 'turuncu', kz: '#FFE6CC', kk: '#E65100' }, { ad: 'sarı', kz: '#FFF6CC', kk: '#B28700' }
];
const YI_KOTU = [                                                    /* puan kaybettiren soğuk renkler */
  { ad: 'mavi', kz: '#D8E7FF', kk: '#1565C0' }, { ad: 'mor', kz: '#E8DEFF', kk: '#5E35B1' },
  { ad: 'yeşil', kz: '#DCF2DC', kk: '#2E7D32' }, { ad: 'turkuaz', kz: '#D4F3F0', kk: '#00796B' }
];
const YI_ACIKLAMA = 'Yılan kenara çarpınca durur, yön tuşuyla çevirince yoluna devam eder. ' +
  'Sıcak renkli sayıları (kırmızı, pembe, turuncu, sarı) yut: puanın ve yılanın boyu artar. ' +
  'Soğuk renkli sayılardan (mavi, mor, yeşil, turkuaz) kaç: puanın ve boyun azalır. Hızı aşağıdaki ibreyle ayarlayabilirsin.';
function yiSayilar(n, zar, dolu, kotuPay) {                          /* boş hücrelere renkli sayılar serpiştirir */
  const out = [], gor = {}; dolu.forEach(function (p) { gor[p] = 1; });
  for (let g = 0; g < 600 && out.length < n; g++) {
    const x = Math.floor(zar() * YI_EN), y = Math.floor(zar() * YI_BOY), k = y * YI_EN + x;
    if (gor[k]) continue;
    gor[k] = 1;
    const kotu = zar() < (kotuPay === undefined ? 0.42 : kotuPay);
    const renk = kotu ? YI_KOTU[Math.floor(zar() * YI_KOTU.length)] : YI_IYI[Math.floor(zar() * YI_IYI.length)];
    out.push({ x: x, y: y, d: 1 + Math.floor(zar() * 9), kotu: kotu, r: renk });
  }
  return out;
}
/* bir sonraki kare; tahtanın dışına çıkılmaz (kenarda null döner) */
function yiIleri(bas, yon) {
  const d = [[0, -1], [1, 0], [0, 1], [-1, 0]][yon];
  const x = bas.x + d[0], y = bas.y + d[1];
  if (x < 0 || y < 0 || x >= YI_EN || y >= YI_BOY) return null;
  return { x: x, y: y };
}
function yiHizKademe(a) { const h = a && a.hiz ? a.hiz : 2; return Math.max(1, Math.min(YI_HIZ.length, h)); }
/* MANTIK-SON */
const Yilan = {
  kod: 'yi', st: null, deneme: false, zar: Math.random, vuru: null, sayac: null,
  hak: function () { return this.deneme ? 1 : Odul.durum().hak.yi; },
  ac: function (o) { o = o || {}; this.dur(); this.deneme = !!o.deneme; this.st = null; Masa.ac(this, o.geri); this.giris(); },
  dur: function () {
    if (this.vuru) { clearInterval(this.vuru); this.vuru = null; }
    if (this.sayac) { clearInterval(this.sayac); this.sayac = null; }
    YiMuzik.dur(); if (this.st) this.st.calisiyor = false;
    if (this.tus) { window.removeEventListener('keydown', this.tus); this.tus = null; }
  },
  giris: function () {
    const a = Ayar.oyun().yi, hak = this.hak();
    Masa.skor('<b>Sayı Yutan Yılan</b><span>' + (this.deneme ? 'Deneme oyunu' : hak ? hak + ' oyun hakkın var' : 'Kilitli') + '</span>'); Masa.ipucu(''); $('#ms-alan').innerHTML = '';
    if (hak <= 0) { Masa.pano('<h2>Sayı Yutan Yılan kilitli</h2><p>Bir testte ' + Odul.esikYazi('yi') + ', ' + Odul.hakYazi('yi', a.hak) + ' kazan!</p><div class="orta"><button class="btn primary" data-ms="cik">Geri dön</button></div>'); return; }
    Masa.pano('<div class="yi-ornek"><b class="iyi">7</b>🐍<b class="kotu">4</b></div><h2>Sayı Yutan Yılan</h2>' +
      '<p>' + YI_ACIKLAMA + '</p>' +
      '<p class="small">Her bölüm ' + a.sure + ' saniye · ' + a.tur + ' bölüm · yılan üç halkanın altına inerse oyun biter</p>' +
      '<div class="orta"><button class="btn go" data-ms="basla">Başla</button><button class="btn" data-ms="cik">Geri dön</button></div>');
  },
  dugme: function (is) { if (is === 'basla') this.basla(); else if (is === 'giris') this.giris(); else if (is === 'muzik') { YiMuzik.degistir(); this.ust(); } },
  basla: function () {
    if (!this.deneme && !Odul.harca('yi')) { Masa.kapat(); return; }
    const a = Ayar.oyun().yi;
    this.st = { a: a, tur: 0, puan: 0, kademe: yiHizKademe(a), calisiyor: true, bitti: false };
    Masa.pano(''); this.kur(); this.bolum();
  },
  bolum: function () {
    const s = this.st, orta = { x: Math.floor(YI_EN / 2), y: Math.floor(YI_BOY / 2) };
    s.yilan = [orta, { x: orta.x - 1, y: orta.y }, { x: orta.x - 2, y: orta.y }, { x: orta.x - 3, y: orta.y }, { x: orta.x - 4, y: orta.y }];
    s.yon = 1; s.istek = 1; s.kalan = s.a.sure; s.bolumPuan = 0;
    s.sayi = yiSayilar(12, this.zar, s.yilan.map(function (p) { return p.y * YI_EN + p.x; }));
    this.ciz(); this.ust(); Masa.ipucu(YI_ACIKLAMA);
    this.zamanla();
    if (this.sayac) clearInterval(this.sayac);
    const self = this;
    this.sayac = setInterval(function () { self.saniye(); }, 1000);
    YiMuzik.basla();
  },
  zamanla: function () {                                             /* seçili hıza göre hareket zamanlayıcısını kurar */
    const s = this.st, self = this; if (!s) return;
    if (this.vuru) clearInterval(this.vuru);
    this.vuru = setInterval(function () { self.hamle(); }, YI_HIZ[s.kademe - 1]);
  },
  hizDegistir: function (k) {
    const s = this.st; if (!s) return;
    s.kademe = Math.max(1, Math.min(YI_HIZ.length, k));
    Ayar.oyunYaz('yi.hiz', s.kademe);
    this.zamanla(); this.ust();
  },
  saniye: function () {
    const s = this.st; if (!s || !s.calisiyor) return;
    s.kalan--; this.ust();
    if (s.kalan <= 5 && s.kalan > 0) OyunSes.kisa('yi-tik', [[s.kalan % 2 ? 880 : 660, 0.06, 0.22]], 'square');
    if (s.kalan <= 0) this.bolumBitti();
  },
  kur: function () {
    let h = '<div class="yi-kap"><div class="yi-ust" id="yi-ust"></div><div class="yi-tahta" id="yi-tahta"></div>' +
      '<div class="yi-hiz" id="yi-hiz"></div>' +
      '<p class="yi-aciklama">' + YI_ACIKLAMA + '</p>' +
      '<div class="yi-tuslar"><button data-yi-yon="3" aria-label="Sol">◀</button><div><button data-yi-yon="0" aria-label="Yukarı">▲</button><button data-yi-yon="2" aria-label="Aşağı">▼</button></div><button data-yi-yon="1" aria-label="Sağ">▶</button></div></div>';
    $('#ms-alan').innerHTML = h; this.tahta = $('#yi-tahta'); this.yerlestir();
    const self = this, t = this.tahta;
    let bx = 0, by = 0;
    t.addEventListener('touchstart', function (e) { const p = e.touches[0]; bx = p.clientX; by = p.clientY; }, { passive: true });
    t.addEventListener('touchend', function (e) {
      const p = e.changedTouches[0], dx = p.clientX - bx, dy = p.clientY - by;
      if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
      self.yonVer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
    }, { passive: true });
    this.tus = function (e) { const m = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key]; if (m !== undefined) { e.preventDefault(); self.yonVer(m); } };
    window.addEventListener('keydown', this.tus);
  },
  yerlestir: function () {
    const al = Masa.alan(), kap = $('.yi-kap'); if (!kap) return;
    const h = Math.max(13, Math.min(Math.floor((al.w - 8) / YI_EN), Math.floor((al.h - 230) / YI_BOY), 30));
    this.h = h; kap.style.width = (h * YI_EN + 8) + 'px';
    if (this.tahta) { this.tahta.style.width = (h * YI_EN) + 'px'; this.tahta.style.height = (h * YI_BOY) + 'px'; }
    this.ciz();
  },
  yonVer: function (y) { const s = this.st; if (!s || !s.calisiyor) return; if ((y + 2) % 4 === s.yon) return; s.istek = y; },
  hamle: function () {
    const s = this.st; if (!s || !s.calisiyor) return;
    s.yon = s.istek;
    const yeni = yiIleri(s.yilan[0], s.yon);
    if (!yeni) {                                                     /* kenara çarptı: olduğu yerde bekler */
      if (!s.duvarda) { s.duvarda = true; if (typeof YiMuzik === 'object' && YiMuzik.carp) YiMuzik.carp(); }
      this.ciz(); this.ust(); return;
    }
    s.duvarda = false;
    s.yilan.unshift(yeni);
    const i = s.sayi.findIndex(function (r) { return r.x === yeni.x && r.y === yeni.y; });
    if (i >= 0) {
      const r = s.sayi[i]; s.sayi.splice(i, 1);
      if (r.kotu) this.kotuYut(r); else this.iyiYut(r);
      const dolu = s.yilan.map(function (p) { return p.y * YI_EN + p.x; }).concat(s.sayi.map(function (x) { return x.y * YI_EN + x.x; }));
      if (s.sayi.length < 7) s.sayi = s.sayi.concat(yiSayilar(6, this.zar, dolu));
    } else s.yilan.pop();
    if (s.yilan.length < 3) { this.bitir(false, 'Yılan çok kısaldı!'); return; }
    this.ciz(); this.ust();
  },
  iyiYut: function (r) {                                             /* sıcak renk: puan ve boy artar */
    const s = this.st;
    s.puan += r.d; s.bolumPuan += r.d;
    for (let i = 0; i < Math.min(3, Math.ceil(r.d / 3)); i++) s.yilan.push(s.yilan[s.yilan.length - 1]);
    OyunSes.kisa('yi-iyi', [[420 + r.d * 40, 0.07, 0.22], [620 + r.d * 40, 0.09, 0.2]]);
    this.balon('+' + r.d, r, true);
  },
  kotuYut: function (r) {                                            /* soğuk renk: puan ve boy azalır */
    const s = this.st;
    s.puan = Math.max(0, s.puan - r.d); s.bolumPuan -= r.d;
    for (let i = 0; i < Math.min(3, Math.ceil(r.d / 3)) && s.yilan.length > 2; i++) s.yilan.pop();
    OyunSes.kisa('yi-kotu', [[300, 0.1, 0.26], [200, 0.16, 0.24]], 'sawtooth');
    this.balon('−' + r.d, r, false);
    const t = $('#yi-tahta'); if (t) { t.classList.add('yandi'); setTimeout(function () { t.classList.remove('yandi'); }, 380); }
  },
  balon: function (yazi, r, iyi) {
    const t = this.tahta, h = this.h || 22; if (!t) return;
    const e = document.createElement('span');
    e.className = 'yi-balon ' + (iyi ? 'iyi' : 'kotu');
    e.style.left = (r.x * h) + 'px'; e.style.top = (r.y * h) + 'px'; e.style.fontSize = Math.round(h * 0.8) + 'px';
    e.textContent = yazi; t.appendChild(e);
    setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 700);
  },
  bolumBitti: function () {
    const s = this.st; s.tur++;
    OyunSes.kisa('yi-ok', [[523, .09], [659, .09], [784, .09], [1047, .18]]);
    if (s.tur >= s.a.tur) { this.bitir(true, ''); return; }
    const self = this; s.calisiyor = false;
    if (this.vuru) { clearInterval(this.vuru); this.vuru = null; }
    Masa.pano('<h2>⏱ Bölüm bitti</h2><p>Bu bölümde <b>' + s.bolumPuan + '</b> puan topladın.</p><p class="small">' + (s.tur + 1) + '. bölüm başlıyor.</p>');
    setTimeout(function () { if (!self.st) return; Masa.pano(''); self.st.calisiyor = true; self.bolum(); }, 1400);
  },
  ust: function () {
    const s = this.st, u = $('#yi-ust'); if (!u || !s || !s.yilan) return;
    const kalanYuzde = Math.max(0, s.kalan) / s.a.sure * 100;
    u.innerHTML = '<div class="yi-toplam"><span>PUAN</span><b class="' + (s.puan ? 'dolu' : '') + '">' + s.puan + '</b></div>' +
      '<div class="yi-boy"><span>BOY</span><b>' + s.yilan.length + '</b></div>' +
      '<div class="yi-sure' + (s.kalan <= 5 ? ' az' : '') + '"><span>SÜRE</span><b>' + Math.max(0, s.kalan) + '</b><i style="width:' + kalanYuzde + '%"></i></div>' +
      '<div class="yi-bolum"><span>BÖLÜM</span><b>' + (s.tur + 1) + ' / ' + s.a.tur + '</b></div>' +
      '<button class="btn kucuk" data-ms-ic="muzik" data-yi-muzik aria-pressed="' + YiMuzik.acik + '">' + (YiMuzik.acik ? '🎵 Müzik açık' : '🔇 Müzik kapalı') + '</button>';
    const hz = $('#yi-hiz');
    if (hz) {
      hz.innerHTML = '<label for="yi-ibre">Hız</label><button class="yi-hiz-ok" data-yi-hiz="' + (s.kademe - 1) + '" aria-label="Yavaşlat">−</button>' +
        '<input id="yi-ibre" type="range" min="1" max="' + YI_HIZ.length + '" step="1" value="' + s.kademe + '" aria-label="Yılanın hızı">' +
        '<button class="yi-hiz-ok" data-yi-hiz="' + (s.kademe + 1) + '" aria-label="Hızlandır">+</button><b>' + s.kademe + '</b>';
      const self = this, ib = $('#yi-ibre');
      if (ib) ib.addEventListener('input', function () { self.hizDegistir(parseInt(ib.value, 10)); });
    }
    Masa.skor('<b>Sayı Yutan Yılan</b><span>Puan ' + s.puan + ' · Boy ' + s.yilan.length + '</span>');
  },
  ciz: function () {
    const s = this.st, t = this.tahta; if (!s || !t || !s.sayi || !s.yilan) return;
    const h = this.h || 22, hh = Math.round(h * 0.76), bos = Math.round((h - hh) / 2);
    let html = '';
    s.sayi.forEach(function (r) {
      html += '<span class="yi-rakam' + (r.kotu ? ' kotu' : ' iyi') + '" style="left:' + (r.x * h) + 'px;top:' + (r.y * h) + 'px;width:' + h + 'px;height:' + h + 'px;--kz:' + r.r.kz + ';--kk:' + r.r.kk + ';font-size:' + Math.round(h * 0.6) + 'px">' + r.d + '</span>';
    });
    s.yilan.forEach(function (p, i) {
      const bas = i === 0, ton = 50 - Math.min(22, i * 1.4);
      html += '<span class="yi-halka' + (bas ? ' bas' : '') + '" style="left:' + (p.x * h + (bas ? 0 : bos)) + 'px;top:' + (p.y * h + (bas ? 0 : bos)) + 'px;width:' + (bas ? h : hh) + 'px;height:' + (bas ? h : hh) + 'px;background:hsl(' + (104 + i * 3) + ' 62% ' + ton + '%)">' +
        (bas ? '<i class="yi-goz sol"></i><i class="yi-goz sag"></i><i class="yi-dil"></i>' : '') + '</span>';
    });
    t.innerHTML = html;
  },
  bitir: function (kazandi, neden) {
    const s = this.st; s.calisiyor = false; this.dur(); s.bitti = true;
    if (kazandi) OyunSes.kisa('yi-son', [[523, .1], [659, .1], [784, .1], [1047, .24]]); else OyunSes.kisa('yi-bitti', [[392, .14], [262, .24]], 'sawtooth');
    Masa.pano('<h2>' + (kazandi ? '🏆 Bütün bölümleri bitirdin!' : '🐍 Oyun bitti') + '</h2>' + (neden ? '<p>' + neden + '</p>' : '') +
      '<p><b>' + s.puan + '</b> puan · ' + s.tur + ' bölüm</p>' +
      '<div class="orta"><button class="btn go" data-ms="basla">Yeniden oyna</button><button class="btn" data-ms="cik">Geri dön</button></div>');
  },
  tikla: function (e) {
    const m = e.target.closest('[data-yi-muzik]'); if (m) { YiMuzik.degistir(); this.ust(); return; }
    const hz = e.target.closest('[data-yi-hiz]'); if (hz) { this.hizDegistir(parseInt(hz.dataset.yiHiz, 10)); return; }
    const b = e.target.closest('[data-yi-yon]'); if (b) this.yonVer(parseInt(b.dataset.yiYon, 10));
  }
};
/* hafif, motive eden fon müziği: programa özel yazılmış döngü (pentatonik bas + basit ezgi) */
const YiMuzik = {
  acik: true, zaman: null, adim: 0,
  carp: function () {                                                /* kenara çarpma sesi */
    const c = OyunSes.hazir('yi-carp'); if (!c) return;
    try {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + 0.01;
      o.type = 'square'; o.frequency.setValueAtTime(120, t);
      g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.13);
    } catch (e) { /* ses yoksa sessiz geç */ }
  },
  nota: [0, 3, 5, 7, 10, 7, 5, 3], bas: [0, 0, 5, 5, 3, 3, 7, 7],
  basla: function () { this.dur(); if (!this.acik) return; const self = this; this.adim = 0; this.zaman = setInterval(function () { self.vur(); }, 300); },
  dur: function () { if (this.zaman) { clearInterval(this.zaman); this.zaman = null; } },
  degistir: function () { this.acik = !this.acik; if (this.acik) this.basla(); else this.dur(); },
  vur: function () {
    const c = OyunSes.hazir('yi-muzik'); if (!c) return;
    const t = c.currentTime + 0.01, i = this.adim % 8, f = function (y) { return 220 * Math.pow(2, y / 12); };
    OyunSes.nota(t, f(this.bas[i] - 12), 0.22, 0.1, 'sine');
    if (i % 2 === 0) OyunSes.nota(t, f(this.nota[i] + 12), 0.2, 0.055, 'triangle');
    this.adim++;
  }
};
