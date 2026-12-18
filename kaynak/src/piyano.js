/* ============================================================================================================
   PİYANO KAROLARI (Piano Tiles türü) — ödül oyunu. Ekranda dört sütun vardır, yukarıdan aşağı siyah ve beyaz
   karolar akar. Çocuk yalnız en alttaki siyah karoya dokunur; her dokunuşta ezginin bir sonraki notası çalar ve
   tahta bir satır kayar. Beyaz karoya dokunmak ya da siyah karoyu kaçırmak oyunu bitirir. Karolar ilerledikçe hızlanır.
   Ezgiler programa özel yazılmıştır (hiçbir eserden alınmamıştır): majör ve pentatonik diziler üzerinde basit motifler.
   ============================================================================================================ */
/* MANTIK-BAS */
const PI_NOTA = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392.00, A: 440.00, B: 493.88, c: 523.25, d: 587.33, e: 659.25, f: 698.46, g: 783.99, a: 880.00 };
/* parça listesi src/piyano_sarki.js dosyasındadır (PI_SARKI, 120 parça); aşağıdaki kısa liste yedektir */
const PI_EZGI = [
  { ad: 'Neşeli Basamaklar', n: 'CDEG EGec gedc EGED CEGc eGEC DEGA'.replace(/ /g, '') },
  { ad: 'Pencereden Bak', n: 'EGAc AGEC DEGA GEDC EGce dcAG EDCE'.replace(/ /g, '') },
  { ad: 'Zıp Zıp Tavşan', n: 'CEGE cGEC DFAF dAFD EGce gecG'.replace(/ /g, '') },
  { ad: 'Mavi Deniz', n: 'GABd cBAG EGBd cAGE DGBc dcBG'.replace(/ /g, '') },
  { ad: 'Küçük Tren', n: 'CCEE GGcc ggee ccGG EECC DDFF'.replace(/ /g, '') },
  { ad: 'Yıldız Tozu', n: 'EcGE DAFD CGEC EGce gceg ecGE'.replace(/ /g, '') }
];
function piEzgiNota(e, i) { const s = e.n; return PI_NOTA[s[i % s.length]] || 440; }
function piSatirlar(n, zar) {                                        /* her satırda bir siyah karo; aynı sütun üst üste en çok iki kez */
  const out = []; let son = -1, tekrar = 0;
  for (let i = 0; i < n; i++) {
    let k = Math.floor(zar() * 4);
    if (k === son) { tekrar++; if (tekrar >= 2) { k = (k + 1 + Math.floor(zar() * 3)) % 4; tekrar = 0; } } else tekrar = 0;
    son = k; out.push(k);
  }
  return out;
}
function piHiz(vurulan, taban) { return taban * (1 + vurulan * 0.022); }   /* satır/saniye */
/* MANTIK-SON */
const Piyano = {
  kod: 'pi', st: null, deneme: false, zar: Math.random, cerceve: null,
  hak: function () { return this.deneme ? 1 : Odul.durum().hak.pi; },
  ac: function (o) { o = o || {}; this.dur(); this.deneme = !!o.deneme; this.st = null; Masa.ac(this, o.geri); this.giris(); },
  dur: function () { if (this.cerceve) { cancelAnimationFrame(this.cerceve); this.cerceve = null; } if (this.st) this.st.calisiyor = false; },
  giris: function () {
    const a = Ayar.oyun().pi, hak = this.hak();
    Masa.skor('<b>Piyano Karoları</b><span>' + (this.deneme ? 'Deneme oyunu' : hak ? hak + ' oyun hakkın var' : 'Kilitli') + '</span>'); Masa.ipucu(''); $('#ms-alan').innerHTML = '';
    if (hak <= 0) { Masa.pano('<h2>Piyano Karoları kilitli</h2><p>Bir testte ' + Odul.esikYazi('pi') + ', ' + Odul.hakYazi('pi', a.hak) + ' kazan!</p><div class="orta"><button class="btn primary" data-ms="cik">Geri dön</button></div>'); return; }
    const sec = this.secili || PI_SARKI[0];
    const karoSec = [50, 100, 150, 200].map(function (n) {
      return '<button class="pi-sec' + (a.karo === n ? ' secili' : '') + '" data-ms="karo" data-i="' + n + '">' + n + '</button>';
    }).join('');
    const hizSec = [1, 2, 3, 4, 5].map(function (n) {
      return '<button class="pi-sec' + (a.hiz === n ? ' secili' : '') + '" data-ms="hiz" data-i="' + n + '">' + ['Çok yavaş', 'Yavaş', 'Orta', 'Hızlı', 'Çok hızlı'][n - 1] + '</button>';
    }).join('');
    Masa.pano('<div class="pi-ornek"><span></span><span class="siyah"></span><span></span><span></span></div><h2>Piyano Karoları</h2>' +
      '<p>Yalnız <b>siyah karolara</b> dokun. Her dokunuşta seçtiğin parçanın bir notası çalar. Beyaz karoya dokunursan ya da siyah karoyu kaçırırsan oyun biter.</p>' +
      '<div class="pi-kurulum">' +
      '<div class="pi-satir-sec"><span>1. Parça</span><button class="btn kucuk" data-ms="liste">🎵 ' + sec.ad + '</button></div>' +
      '<div class="pi-satir-sec"><span>2. Karo sayısı</span><div class="pi-secenek">' + karoSec + '</div></div>' +
      '<div class="pi-satir-sec"><span>3. Hız</span><div class="pi-secenek">' + hizSec + '</div></div>' +
      '</div>' +
      '<p class="small">Hızı oyunun içinden de değiştirebilirsin.</p>' +
      '<div class="orta"><button class="btn go" data-ms="basla">Başla</button>' +
      '<button class="btn" data-ms="cik">Geri dön</button></div>');
  },
  /* 120 parçalık liste: türlere ayrılmış, dokununca seçilir */
  liste: function () {
    const self = this, sec = this.secili || PI_SARKI[0];
    Masa.skor('<b>Parça seç</b><span>' + PI_SARKI.length + ' parça</span>'); Masa.ipucu('Çalmak istediğin parçaya dokun.');
    Masa.pano('<div class="pi-liste">' + piSarkiGrup().map(function (g) {
      return '<h3 class="pi-grup">' + g.ad + '</h3><div class="pi-izgara">' + g.liste.map(function (x) {
        const i = PI_SARKI.indexOf(x);
        return '<button class="pi-parca' + (x.ad === sec.ad ? ' secili' : '') + '" data-ms="sarki" data-i="' + i + '">' + x.ad + '</button>';
      }).join('') + '</div>';
    }).join('') + '</div><div class="orta"><button class="btn" data-ms="giris">← Geri</button></div>');
  },
  parcaSec: function (i) {
    this.secili = PI_SARKI[i] || PI_SARKI[0];
    this.giris();
  },
  dugme: function (is, b) {
    if (is === 'basla') this.basla();
    else if (is === 'giris') this.giris();
    else if (is === 'liste') this.liste();
    else if (is === 'sarki') this.parcaSec(+(b && b.dataset.i));
    else if (is === 'karo') { Ayar.oyunYaz('pi.karo', +(b && b.dataset.i)); this.giris(); }
    else if (is === 'hiz') { Ayar.oyunYaz('pi.hiz', +(b && b.dataset.i)); this.giris(); }
  },
  hizDegistir: function (n) {                                        /* oyun içinden hız değiştirme */
    const s = this.st; if (!s) return;
    const h = Math.max(1, Math.min(5, n));
    s.a = Object.assign({}, s.a, { hiz: h }); s.taban = 0.72 + h * 0.12;
    Ayar.oyunYaz('pi.hiz', h); this.skor();
  },
  basla: function () {
    if (!this.deneme && !Odul.harca('pi')) { Masa.kapat(); return; }
    const a = Ayar.oyun().pi, ez = this.secili || PI_SARKI[Math.floor(this.zar() * PI_SARKI.length)];
    this.st = { a: a, ezgi: ez, satir: piSatirlar(a.karo + 6, this.zar), bas: 0, kayma: 0, vurulan: 0, taban: 0.72 + a.hiz * 0.12, calisiyor: true, bitti: false, t: 0 };
    Masa.pano(''); this.kur(); this.skor(); Masa.ipucu('Parça: ' + ez.ad + ' · yalnız siyah karolara dokun.');
    const self = this; this.st.t = performance.now(); this.cerceve = requestAnimationFrame(function (t) { self.adim(t); });
  },
  skor: function () {
    const s = this.st;
    Masa.skor('<b>Piyano Karoları</b><span>' + s.vurulan + ' / ' + s.a.karo + ' karo</span>');
    const k = $('#pi-hiz');
    if (k) {
      k.innerHTML = '<label>Hız</label><button class="yi-hiz-ok" data-pi-hiz="' + (s.a.hiz - 1) + '" aria-label="Yavaşlat">−</button>' +
        '<input id="pi-ibre" type="range" min="1" max="5" step="1" value="' + s.a.hiz + '" aria-label="Karo hızı">' +
        '<button class="yi-hiz-ok" data-pi-hiz="' + (s.a.hiz + 1) + '" aria-label="Hızlandır">+</button><b>' + s.a.hiz + '</b>';
      const self = this, ib = $('#pi-ibre');
      if (ib) ib.addEventListener('input', function () { self.hizDegistir(parseInt(ib.value, 10)); });
    }
  },
  kur: function () {
    let h = '<div class="pi-kap"><div class="pi-tahta" id="pi-tahta">';
    for (let i = 0; i < 6; i++) { h += '<div class="pi-satir" data-pi-satir="' + i + '">'; for (let k = 0; k < 4; k++) h += '<div class="pi-karo" data-pi-kol="' + k + '"></div>'; h += '</div>'; }
    h += '</div><div class="pi-cizgi"></div></div><div class="yi-hiz" id="pi-hiz"></div>' +
      '<p class="yi-aciklama">Yalnız siyah karolara dokun; her dokunuşta parçanın bir notası çalar. Hızı yukarıdaki ibreyle değiştirebilirsin.</p>';
    $('#ms-alan').innerHTML = h; this.el = $('#pi-tahta'); this.yerlestir();
  },
  yerlestir: function () {
    const al = Masa.alan(), g = Math.min(al.w, 440), y = Math.min(al.h - 120, 620);
    const kap = $('.pi-kap'); if (!kap) return;
    kap.style.width = g + 'px'; kap.style.height = y + 'px'; this.sh = y / 4; this.ciz();
  },
  ciz: function () {
    const s = this.st; if (!s || !this.el) return;
    const sh = this.sh, satirlar = this.el.children;
    for (let j = 0; j < 6; j++) {
      const i = s.bas + j - 1, el = satirlar[j];
      el.style.transform = 'translateY(' + (3 * sh - j * sh + s.kayma) + 'px)';
      el.style.height = sh + 'px';
      const kol = i >= 0 && i < s.satir.length ? s.satir[i] : -1;
      for (let k = 0; k < 4; k++) {
        const c = el.children[k], siyah = k === kol, siradaki = siyah && i === s.bas;
        c.className = 'pi-karo' + (siyah ? ' siyah' : '') + (siradaki ? ' sira' : '') + (siyah && i < s.bas ? ' vuruldu' : '');
        c.dataset.piSatirNo = i;
      }
    }
  },
  adim: function (t) {
    const s = this.st; if (!s || !s.calisiyor) return;
    const dt = Math.min(0.05, (t - s.t) / 1000); s.t = t;
    s.kayma += piHiz(s.vurulan, s.taban) * this.sh * dt;
    if (s.kayma >= this.sh) { this.bitir(false, 'Siyah karoyu kaçırdın!'); return; }
    this.ciz();
    const self = this; this.cerceve = requestAnimationFrame(function (tt) { self.adim(tt); });
  },
  tikla: function (e) {
    const hz = e.target.closest('[data-pi-hiz]'); if (hz) { this.hizDegistir(parseInt(hz.dataset.piHiz, 10)); return; }
    const s = this.st, c = e.target.closest('[data-pi-kol]'); if (!s || !s.calisiyor || !c) return;
    const i = parseInt(c.dataset.piSatirNo, 10), kol = parseInt(c.dataset.piKol, 10);
    if (i !== s.bas || s.satir[i] !== kol) { this.bitir(false, 'Beyaz karoya dokundun!'); return; }
    OyunSes.kisa('pi' + (s.vurulan % 4), [[piEzgiNota(s.ezgi, s.vurulan), 0.16, 0.3]], 'triangle');
    s.vurulan++; s.bas++; s.kayma = Math.max(0, s.kayma - this.sh); this.skor(); this.ciz();
    if (s.vurulan >= s.a.karo) this.bitir(true, '');
  },
  bitir: function (kazandi, neden) {
    const s = this.st; s.calisiyor = false; this.dur(); s.bitti = true;
    if (kazandi) OyunSes.kisa('pi-ok', [[523, .1], [659, .1], [784, .1], [1047, .22]]); else OyunSes.kisa('pi-yok', [[392, .12], [294, .22]]);
    Masa.pano('<h2>' + (kazandi ? '🎹 Ezgiyi tamamladın!' : '🎵 Oyun bitti') + '</h2>' + (neden ? '<p>' + neden + '</p>' : '') +
      '<p><b>' + s.vurulan + ' / ' + s.a.karo + '</b> karoya doğru dokundun.</p><p class="small">Ezgi: ' + s.ezgi.ad + '</p>' +
      '<div class="orta"><button class="btn go" data-ms="basla">Yeniden oyna</button><button class="btn" data-ms="cik">Geri dön</button></div>');
  }
};
