/* ============================================================================================================
   ADAM ASMACA (kelime bulma) — ödül oyunu. Ortak kelime havuzundan (KELIME) bir kelime seçilir, tanımı ipucu
   olarak verilir, çocuk harflere dokunarak kelimeyi bulmaya çalışır. Her yanlış harfte çizgi film adamının bir
   parçası çizilir; AS_HATA yanlışta kelime açılır. Bir oyun AS_KELIME kelimeden oluşur.
   ============================================================================================================ */
/* MANTIK-BAS */
const AS_ALFABE = ['A', 'B', 'C', 'Ç', 'D', 'E', 'F', 'G', 'Ğ', 'H', 'I', 'İ', 'J', 'K', 'L', 'M', 'N', 'O', 'Ö', 'P', 'R', 'S', 'Ş', 'T', 'U', 'Ü', 'V', 'Y', 'Z'];
function asKelimeSec(havuz, zar, n) {                                /* oyunun kelimeleri: aynı kelime iki kez gelmez */
  const uy = havuz.filter(function (x) { const s = bmHarf(x.s); return s.length >= 4 && s.length <= 9; }), out = [], gor = {};
  for (let g = 0; g < 400 && out.length < n; g++) { const x = uy[Math.floor(zar() * uy.length)]; const s = bmHarf(x.s); if (!gor[s]) { gor[s] = 1; out.push({ s: s, t: x.t, k: x.k }); } }
  return out;
}
function asAcik(kelime, harfler) { return kelime.split('').every(function (h) { return harfler.indexOf(h) >= 0; }); }
/* MANTIK-SON */
const AS_PARCA = ['kafa', 'govde', 'kol1', 'kol2', 'bacak1', 'bacak2'];
const AS_PARCA_AD = { kafa: 'başı', govde: 'gövdesi', kol1: 'bir kolu', kol2: 'öteki kolu', bacak1: 'bir bacağı', bacak2: 'öteki bacağı' };
const Asmaca = {
  kod: 'as', st: null, deneme: false, zar: Math.random,
  hak: function () { return this.deneme ? 1 : Odul.durum().hak.as; },
  ac: function (o) { o = o || {}; this.dur(); this.deneme = !!o.deneme; this.st = null; Masa.ac(this, o.geri); this.giris(); },
  dur: function () { if (this.sayac) { clearInterval(this.sayac); this.sayac = null; } },
  giris: function () {
    const a = Ayar.oyun().as, hak = this.hak();
    Masa.skor('<b>Adam Asmaca</b><span>' + (this.deneme ? 'Deneme oyunu' : hak ? hak + ' oyun hakkın var' : 'Kilitli') + '</span>'); Masa.ipucu(''); $('#ms-alan').innerHTML = '';
    if (hak <= 0) { Masa.pano('<h2>Adam Asmaca kilitli</h2><p>Bir testte ' + Odul.esikYazi('as') + ', ' + Odul.hakYazi('as', a.hak) + ' kazan!</p><div class="orta"><button class="btn primary" data-ms="cik">Geri dön</button></div>'); return; }
    Masa.pano('<div class="as-ornek">🔤</div><h2>Adam Asmaca</h2><p>Gizli kelimenin harflerini bul. Her oyunda <b>' + a.kelime + ' kelime</b> var, her kelimede <b>' + a.hata + ' yanlış</b> hakkın var.</p>' +
      '<p class="small">' + (a.ipucu ? 'Kelimenin tanımı ipucu olarak verilir.' : 'İpucu kapalı: yalnız harf sayısı gösterilir.') + '</p>' +
      '<div class="orta"><button class="btn go" data-ms="basla">Başla</button><button class="btn" data-ms="cik">Geri dön</button></div>');
  },
  dugme: function (is) { if (is === 'basla') this.basla(); else if (is === 'giris') this.giris(); else if (is === 'sonraki') this.sonraki(); },
  basla: function () {
    if (!this.deneme && !Odul.harca('as')) { Masa.kapat(); return; }
    const a = Ayar.oyun().as, k = asKelimeSec(KELIME, this.zar, a.kelime);
    this.st = { a: a, kelimeler: k, i: 0, bulunan: 0, harfler: [], yanlis: [], bitti: false };
    Masa.pano(''); this.kelimeKur();
  },
  kelimeKur: function () { const s = this.st; s.harfler = []; s.yanlis = []; s.bitti = false; s.kazandi = false; this.ciz(); this.skor(); Masa.ipucu('Bir harfe dokun.'); },
  skor: function () { const s = this.st; Masa.skor('<b>Adam Asmaca</b><span>Kelime ' + (s.i + 1) + ' / ' + s.kelimeler.length + ' · Bulunan ' + s.bulunan + '</span>'); },
  harf: function (h) {
    const s = this.st; if (!s || s.bitti || s.harfler.indexOf(h) >= 0 || s.yanlis.indexOf(h) >= 0) return;
    const k = s.kelimeler[s.i].s;
    if (k.indexOf(h) >= 0) {
      s.harfler.push(h); OyunSes.kisa('dogru', [[620, 0.07, 0.16], [820, 0.1, 0.16]]);
      if (asAcik(k, s.harfler)) { s.bitti = true; s.kazandi = true; s.bulunan++; this.bitir(true); return; }
    } else {
      s.yanlis.push(h); OyunSes.kisa('yanlis', [[300, 0.1, 0.16], [220, 0.14, 0.16]]);
      if (s.yanlis.length >= s.a.hata) { s.bitti = true; s.kazandi = false; this.bitir(false); return; }
    }
    this.ciz(); this.skor();
  },
  bitir: function (kazandi) {
    const s = this.st, k = s.kelimeler[s.i]; this.ciz(); this.skor();
    const son = s.i >= s.kelimeler.length - 1;
    if (kazandi) OyunSes.kisa('as-ok', [[523, .09], [659, .09], [784, .16]]); else OyunSes.kisa('as-yok', [[392, .12], [294, .2]]);
    /* sonuç penceresi çizimin üstünü kapatmasın: adam resmi pencerenin içinde küçük olarak gösterilir */
    Masa.pano('<div class="as-sonuc-resim">' + this.adamResim() + '</div>' +
      '<h2>' + (kazandi ? '🎉 Buldun!' : '😊 Bu seferlik olmadı') + '</h2><p>Kelime: <b class="as-cevap">' + k.s + '</b></p><p class="small">' + esc(k.t) + '</p>' +
      (son ? '<p><b>' + s.bulunan + ' / ' + s.kelimeler.length + '</b> kelime buldun.</p><div class="orta"><button class="btn go" data-ms="basla">Yeniden oyna</button><button class="btn" data-ms="cik">Geri dön</button></div>'
        : '<div class="orta"><button class="btn go" data-ms="sonraki">Sonraki kelime</button><button class="btn" data-ms="cik">Geri dön</button></div>'));
  },
  sonraki: function () { const s = this.st; s.i++; Masa.pano(''); this.kelimeKur(); },
  /* kullanıcı çizimi: 10 kareli şerit. 0-7 yanlış sayısı, 8 kazandı (el sallayan adam), 9 kaybetti */
  adamKare: function () {
    const s = this.st;
    if (s.bitti) return s.kazandi ? 8 : 9;
    return Math.min(7, s.yanlis.length);
  },
  adamResim: function () {
    const k = this.adamKare();
    return '<div class="as-resim"><div class="as-resim-ic" style="background-image:url(' + ASMACA_SERIT + ');background-size:' + (ASMACA_KARE * 100) + '% 100%;background-position:' + (k / (ASMACA_KARE - 1) * 100) + '% 0"></div></div>';
  },
  ciz: function () {
    const s = this.st, k = s.kelimeler[s.i], kalan = s.a.hata - s.yanlis.length;
    const kutular = k.s.split('').map(function (h, i) {
      const acik = s.harfler.indexOf(h) >= 0 || s.bitti, r = EG_RENK[i % EG_RENK.length];
      return '<span class="as-kutu' + (acik ? ' acik' : '') + '" style="--kz:' + r[0] + ';--kk:' + r[1] + '">' + (acik ? h : '') + '</span>';
    }).join('');
    const tuslar = AS_ALFABE.map(function (h) {
      const d = s.harfler.indexOf(h) >= 0, y = s.yanlis.indexOf(h) >= 0;
      return '<button class="as-tus' + (d ? ' dogru' : y ? ' yanlis' : '') + '" data-as-harf="' + h + '"' + (d || y || s.bitti ? ' disabled' : '') + '>' + h + '</button>';
    }).join('');
    $('#ms-alan').innerHTML = '<div class="as-kap">' +
      '<div class="as-sol">' + this.adamResim() +
      '<p class="as-kalan">' + (s.bitti ? '&nbsp;' : kalan + ' yanlış hakkın kaldı') + '</p></div>' +
      '<div class="as-sag">' + (s.a.ipucu ? '<p class="as-ipucu"><b>' + esc(k.k) + '</b> · ' + esc(k.t) + '</p>' : '<p class="as-ipucu">' + k.s.length + ' harfli bir kelime</p>') +
      '<div class="as-kelime">' + kutular + '</div><div class="as-tuslar">' + tuslar + '</div></div></div>';
  },
  tikla: function (e) { const b = e.target.closest('[data-as-harf]'); if (b && !b.disabled) this.harf(b.dataset.asHarf); }
};
