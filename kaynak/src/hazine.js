/* ============================================================================================================
   BİLGİ HAZİNESİ — yarışma bölümü (Teneffüs Arası · eğlence köşesi). 12 basamaklı puan merdiveni, A-B-C-D şıkları,
   süre, üç joker (yarı yarıya, seyirci, telefon) ve basamak barajları vardır. Sorular MILYONER havuzundan
   (1000 soru) zorluğa göre seçilir. Sahne, ışıklar, jenerik ezgisi ve logo bu program için özgün üretilmiştir.
   ============================================================================================================ */
/* MANTIK-BAS */
const HZ_MERDIVEN = [1000, 2000, 3000, 5000, 7500, 15000, 30000, 60000, 125000, 250000, 500000, 1000000];
const HZ_BARAJ = [4, 9];                                             /* bu basamakları geçince puan garantilenir */
const HZ_ZORLUK = [1, 1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5];              /* basamağa göre soru zorluğu */
const HZ_SURE = [45, 45, 45, 45, 45, 60, 60, 60, 75, 75, 90, 90];
function hzSoruSec(havuz, zar) {                                     /* her basamak için zorluğuna uygun, tekrarsız soru */
  const out = [], gor = {};
  HZ_ZORLUK.forEach(function (z) {
    let aday = havuz.filter(function (q) { return q.z === z && !gor[q.s]; });
    if (!aday.length) aday = havuz.filter(function (q) { return !gor[q.s]; });
    const q = aday[Math.floor(zar() * aday.length)]; gor[q.s] = 1;
    const sik = [{ t: q.d, dogru: true }].concat(q.y.map(function (y) { return { t: y, dogru: false }; }));
    for (let i = sik.length - 1; i > 0; i--) { const j = Math.floor(zar() * (i + 1)); const tmp = sik[i]; sik[i] = sik[j]; sik[j] = tmp; }
    out.push({ s: q.s, k: q.k, sik: sik, dogruIx: sik.findIndex(function (x) { return x.dogru; }) });
  });
  return out;
}
function hzBaraj(basamak) { let p = 0; HZ_BARAJ.forEach(function (b) { if (basamak > b) p = HZ_MERDIVEN[b]; }); return p; }
function hzSeyirci(dogruIx, kalanSik, zar) {                         /* seyirci oyu: doğru şık öne çıkar, ötekiler dağılır */
  const pay = {}; let toplam = 0;
  kalanSik.forEach(function (i) { const v = i === dogruIx ? 45 + zar() * 30 : 5 + zar() * 22; pay[i] = v; toplam += v; });
  kalanSik.forEach(function (i) { pay[i] = Math.round(pay[i] / toplam * 100); });
  let f = 100 - kalanSik.reduce(function (a, i) { return a + pay[i]; }, 0); pay[dogruIx] += f;
  return pay;
}
/* MANTIK-SON */
const HZ_HARF = ['A', 'B', 'C', 'D'];
const Hazine = {
  kod: 'hz', st: null, zar: Math.random, sayac: null,
  ac: function () { this.dur(); this.st = null; Masa.ac(this, null); this.giris(); },
  dur: function () { if (this.sayac) { clearInterval(this.sayac); this.sayac = null; } HzMuzik.dur(); },
  giris: function () {
    Masa.skor('<b>💎 Bilgi Hazinesi</b><span>' + MILYONER.length + ' soruluk hazine</span>'); Masa.ipucu(''); $('#ms-alan').innerHTML = '<div class="hz-sahne bos">' + this.logo() + '</div>';
    Masa.pano('<h2>💎 Bilgi Hazinesi</h2><p>12 soru, 12 basamak. Her doğru cevap seni bir üst basamağa taşır.</p>' +
      '<p class="small">Üç jokerin var: <b>yarı yarıya</b>, <b>seyirci</b> ve <b>telefon</b>. ' + (HZ_BARAJ.map(function (b) { return (b + 1) + '. basamak'; }).join(' ve ')) + ' birer barajdır: oraya ulaşırsan puanın garanti olur.</p>' +
      '<div class="orta"><button class="btn go" data-ms="basla">Yarışmaya başla</button><button class="btn" data-ms="cik">Geri dön</button></div>');
  },
  logo: function () {
    return '<svg class="hz-logo" viewBox="0 0 320 120" aria-hidden="true">' +
      '<defs><linearGradient id="hz-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset="0.5" stop-color="#FFC63D"/><stop offset="1" stop-color="#C98A00"/></linearGradient>' +
      '<radialGradient id="hz-p" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#8FD9FF"/><stop offset="1" stop-color="#1A6FB0"/></radialGradient></defs>' +
      '<g transform="translate(160 50)"><path d="M-26-18h52l16 18-42 34L-42 0z" fill="url(#hz-p)" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M-26-18l10 18h32l10-18M-42 0h84M-16 0l16 34 16-34" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/></g>' +
      '<text x="160" y="110" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="30" fill="url(#hz-a)" stroke="#6B4A00" stroke-width="1">BİLGİ HAZİNESİ</text></svg>';
  },
  dugme: function (is, el) {
    if (is === 'basla') this.basla();
    else if (is === 'giris') this.giris();
    else if (is === 'devam') { Masa.pano(''); this.soruKur(); }
    else if (is === 'cek') this.bitir('cek');
  },
  basla: function () {
    this.st = { sorular: hzSoruSec(MILYONER, this.zar), basamak: 0, joker: { yari: true, seyirci: true, telefon: true }, kalan: [0, 1, 2, 3], secili: -1, kilit: false, bitti: false, pano: null };
    Masa.pano(''); HzMuzik.jenerik(); this.soruKur();
  },
  soruKur: function () {
    const s = this.st; s.kalan = [0, 1, 2, 3]; s.secili = -1; s.kilit = false; s.ipucuYazi = '';
    s.acik = false;                                                  /* yeni soruda doğru şık işareti kalkar (yoksa 2. sorudan sonra cevap görünür kalıyordu) */
    s.sure = HZ_SURE[s.basamak]; this.ciz();
    const self = this; if (this.sayac) clearInterval(this.sayac);
    this.sayac = setInterval(function () { self.saniye(); }, 1000);
    HzMuzik.dusun();
  },
  saniye: function () {
    const s = this.st; if (!s || s.kilit || s.bitti) return;
    s.sure--; this.sureCiz();
    if (s.sure <= 5 && s.sure > 0) OyunSes.kisa('hz-tik', [[760, 0.05, 0.2]], 'square');
    if (s.sure <= 0) { clearInterval(this.sayac); this.sayac = null; s.kilit = true; this.sonuc(-1); }
  },
  sec: function (i) {
    const s = this.st; if (!s || s.kilit || s.bitti || s.kalan.indexOf(i) < 0) return;
    s.secili = i; s.kilit = true; this.ciz();
    if (this.sayac) { clearInterval(this.sayac); this.sayac = null; }
    OyunSes.kisa('hz-kilit', [[330, 0.1, 0.22], [247, 0.16, 0.2]]);
    const self = this; setTimeout(function () { self.sonuc(i); }, 1600);
  },
  sonuc: function (i) {
    const s = this.st, q = s.sorular[s.basamak], dogru = i === q.dogruIx;
    s.acik = true; this.ciz();
    if (dogru) {
      OyunSes.kisa('hz-ok', [[523, .1], [659, .1], [784, .12], [1047, .26]]); HzMuzik.dogru();
      s.basamak++;
      const self = this;
      if (s.basamak >= HZ_MERDIVEN.length) { setTimeout(function () { self.bitir('kazandi'); }, 900); return; }
      const baraj = HZ_BARAJ.indexOf(s.basamak - 1) >= 0;
      setTimeout(function () {
        Masa.pano('<h2>✅ Doğru cevap!</h2><p><b>' + HZ_MERDIVEN[s.basamak - 1].toLocaleString('tr-TR') + '</b> puana ulaştın.</p>' +
          (baraj ? '<p class="small">🏅 Baraj geçildi: bu puan artık garanti.</p>' : '') +
          '<div class="orta"><button class="btn go" data-ms="devam">' + (s.basamak + 1) + '. soruya geç</button><button class="btn" data-ms="cek">Çekil, puanı al</button></div>');
      }, 1100);
    } else {
      OyunSes.kisa('hz-yok', [[300, 0.14, 0.26], [200, 0.22, 0.24]], 'sawtooth'); HzMuzik.yanlis();
      const self = this; setTimeout(function () { self.bitir(i < 0 ? 'sure' : 'yanlis'); }, 1200);
    }
  },
  joker: function (t) {
    const s = this.st, q = s.sorular[s.basamak]; if (!s || s.kilit || !s.joker[t]) return;
    s.joker[t] = false;
    if (t === 'yari') {
      const yanlislar = s.kalan.filter(function (i) { return i !== q.dogruIx; });
      for (let i = yanlislar.length - 1; i > 0; i--) { const j = Math.floor(this.zar() * (i + 1)); const tmp = yanlislar[i]; yanlislar[i] = yanlislar[j]; yanlislar[j] = tmp; }
      const kalsin = yanlislar.slice(0, 1);
      s.kalan = s.kalan.filter(function (i) { return i === q.dogruIx || kalsin.indexOf(i) >= 0; });
      s.ipucuYazi = 'Yarı yarıya: iki şık elendi.';
      OyunSes.kisa('hz-yari', [[660, .08, .2], [440, .12, .2]]);
    } else if (t === 'seyirci') {
      const pay = hzSeyirci(q.dogruIx, s.kalan, this.zar);
      s.seyirci = pay; s.ipucuYazi = 'Seyirci oyladı.';
      OyunSes.kisa('hz-alkis', [[520, .06, .14], [620, .06, .14], [720, .08, .14]]);
    } else {
      const bil = this.zar() < 0.72, sec = bil ? q.dogruIx : s.kalan[Math.floor(this.zar() * s.kalan.length)];
      s.ipucuYazi = 'Telefondaki arkadaşın: "Bence cevap <b>' + HZ_HARF[sec] + '</b> şıkkı' + (bil ? '. Oldukça eminim.' : ', ama pek emin değilim.') + '"';
      OyunSes.kisa('hz-tel', [[880, .06, .18], [660, .06, .18], [880, .06, .18]]);
    }
    this.ciz();
  },
  sureCiz: function () {
    const s = this.st, e = $('#hz-sure'); if (!e) return;
    e.textContent = s.sure; e.parentNode.classList.toggle('az', s.sure <= 10);
    const d = $('#hz-sure-yay'); if (d) d.style.setProperty('--p', (s.sure / HZ_SURE[s.basamak] * 100) + '%');
  },
  ciz: function () {
    const s = this.st, q = s.sorular[s.basamak];
    Masa.skor('<b>💎 Bilgi Hazinesi</b><span>' + (s.basamak + 1) + '. soru · ' + HZ_MERDIVEN[s.basamak].toLocaleString('tr-TR') + ' puan</span>');
    const merdiven = HZ_MERDIVEN.map(function (p, i) {
      const d = i === s.basamak ? ' simdi' : i < s.basamak ? ' gecti' : '';
      return '<li class="' + (HZ_BARAJ.indexOf(i) >= 0 ? 'baraj' : '') + d + '"><b>' + (i + 1) + '</b><span>' + p.toLocaleString('tr-TR') + '</span></li>';
    }).reverse().join('');
    const siklar = q.sik.map(function (x, i) {
      const yok = s.kalan.indexOf(i) < 0, secili = s.secili === i, dogru = s.acik && i === q.dogruIx, yanlis = s.acik && secili && i !== q.dogruIx;
      const oy = s.seyirci && s.seyirci[i] !== undefined ? '<i class="hz-oy" style="height:' + s.seyirci[i] + '%"><u>' + s.seyirci[i] + '</u></i>' : '';
      return '<button class="hz-sik' + (yok ? ' yok' : '') + (secili ? ' secili' : '') + (dogru ? ' dogru' : '') + (yanlis ? ' yanlis' : '') + '" data-hz-sik="' + i + '"' + (yok || s.kilit ? ' disabled' : '') + '>' +
        '<b>' + HZ_HARF[i] + '</b><span>' + (yok ? '' : esc(x.t)) + '</span>' + oy + '</button>';
    }).join('');
    const jk = function (t, ad, simge) { return '<button class="hz-joker' + (s.joker[t] ? '' : ' bitti') + '" data-hz-joker="' + t + '"' + (s.joker[t] && !s.kilit ? '' : ' disabled') + '><span>' + simge + '</span><u>' + ad + '</u></button>'; };
    $('#ms-alan').innerHTML = '<div class="hz-sahne">' +
      '<div class="hz-isik"></div><div class="hz-isik sag"></div>' +
      '<div class="hz-ust">' + this.logo() +
      '<div class="hz-sure-kutu' + (s.sure <= 10 ? ' az' : '') + '"><div class="hz-sure-yay" id="hz-sure-yay" style="--p:' + (s.sure / HZ_SURE[s.basamak] * 100) + '%"><b id="hz-sure">' + s.sure + '</b></div><small>saniye</small></div></div>' +
      '<div class="hz-govde"><div class="hz-orta">' +
      '<div class="hz-jokerler">' + jk('yari', 'Yarı yarıya', '½') + jk('seyirci', 'Seyirci', '👥') + jk('telefon', 'Telefon', '📞') + '</div>' +
      '<div class="hz-soru"><span class="hz-konu">' + esc(q.k) + '</span><p>' + esc(q.s) + '</p></div>' +
      (s.ipucuYazi ? '<p class="hz-ipucu">' + s.ipucuYazi + '</p>' : '') +
      '<div class="hz-siklar">' + siklar + '</div></div>' +
      '<ol class="hz-merdiven">' + merdiven + '</ol></div></div>';
    Masa.ipucu(s.kilit ? '' : 'Doğru şıkka dokun. Emin değilsen jokerlerini kullan.');
  },
  bitir: function (tur) {
    const s = this.st; s.bitti = true; if (this.sayac) { clearInterval(this.sayac); this.sayac = null; }
    HzMuzik.dur();
    const q = s.sorular[Math.min(s.basamak, HZ_MERDIVEN.length - 1)];
    const kazanilan = tur === 'kazandi' ? HZ_MERDIVEN[HZ_MERDIVEN.length - 1] : tur === 'cek' ? (s.basamak ? HZ_MERDIVEN[s.basamak - 1] : 0) : hzBaraj(s.basamak);
    const k = Kayit.al(); k.hazine = Math.max(k.hazine || 0, kazanilan); Kayit.yaz(k);
    const baslik = tur === 'kazandi' ? '🏆 Hazineyi buldun!' : tur === 'cek' ? '🤝 Çekildin' : tur === 'sure' ? '⏰ Süre bitti' : '❌ Yanlış cevap';
    if (tur === 'kazandi') OyunSes.kisa('hz-final', [[523, .12], [659, .12], [784, .12], [1047, .16], [1319, .3]]);
    Masa.pano('<h2>' + baslik + '</h2>' +
      (tur === 'yanlis' || tur === 'sure' ? '<p>Doğru cevap: <b>' + HZ_HARF[q.dogruIx] + ') ' + esc(q.sik[q.dogruIx].t) + '</b></p>' : '') +
      '<p class="hz-kazanc">' + kazanilan.toLocaleString('tr-TR') + ' puan</p>' +
      '<p class="small">En yüksek puanın: ' + (Kayit.al().hazine || 0).toLocaleString('tr-TR') + '</p>' +
      '<div class="orta"><button class="btn go" data-ms="basla">Yeniden yarış</button><button class="btn" data-ms="cik">Geri dön</button></div>');
  },
  yerlestir: function () { if (this.st && !this.st.bitti) this.ciz(); },
  tikla: function (e) {
    const s = e.target.closest('[data-hz-sik]'); if (s && !s.disabled) { this.sec(parseInt(s.dataset.hzSik, 10)); return; }
    const j = e.target.closest('[data-hz-joker]'); if (j && !j.disabled) this.joker(j.dataset.hzJoker);
  }
};
/* yarışmanın özgün ezgileri: jenerik, düşünme döngüsü, doğru/yanlış vuruşları */
const HzMuzik = {
  zaman: null, adim: 0,
  dur: function () { if (this.zaman) { clearInterval(this.zaman); this.zaman = null; } },
  jenerik: function () {
    const c = OyunSes.hazir('hz-jenerik'); if (!c) return; let t = c.currentTime + 0.02;
    [[330, .14], [392, .14], [494, .14], [659, .2], [587, .14], [494, .3]].forEach(function (n) { OyunSes.nota(t, n[0], n[1] * 1.4, 0.2, 'triangle'); OyunSes.nota(t, n[0] / 2, n[1] * 1.4, 0.12, 'sine'); t += n[1]; });
  },
  dusun: function () {
    this.dur(); const self = this; this.adim = 0;
    this.zaman = setInterval(function () {
      const c = OyunSes.hazir('hz-dusun'); if (!c) return;
      const t = c.currentTime + 0.01, d = [110, 110, 147, 110][self.adim % 4];
      OyunSes.nota(t, d, 0.3, 0.07, 'sine'); if (self.adim % 4 === 3) OyunSes.nota(t, 440, 0.12, 0.03, 'triangle');
      self.adim++;
    }, 620);
  },
  dogru: function () { this.dur(); },
  yanlis: function () { this.dur(); }
};
