/* ===== Teneffüs Arası · EĞLENCE KÖŞESİ =====
   Dört bölüm aynı ekranı kullanır: Bilmeceler, Tekerlemeler, Fıkralar, Bunu Biliyor muydunuz?
   Her bölümün sunucusu, rengi ve kart biçimi farklıdır. Kartlar rengârenktir; metinler sesli okunabilir. */
const EG_RENK = [['#D9E8FF', '#1A4CB0'], ['#FFE4C7', '#B85A00'], ['#D3F4E4', '#0A7A4F'], ['#EEE8FF', '#5B3FD1'], ['#FFF3C4', '#8A6400'], ['#FFE1EC', '#B3245F'], ['#D7F3FA', '#0E6E86'], ['#E6F6D5', '#4A7A12']];
const EGLENCE = {
  bilmece: { ad: 'Bilmeceler', simge: '🧩', kar: 'teyzeb', soz: 'Bil bakalım bu nedir?', veri: function () { return BILMECE; }, konu: function () { return BILMECE_KONU; } },
  tekerleme: { ad: 'Tekerlemeler', simge: '🎵', kar: 'teyzeb', soz: 'Hadi birlikte söyleyelim!', veri: function () { return TEKERLEME; }, konu: function () { return TEKERLEME_KONU; } },
  fikra: { ad: 'Fıkralar', simge: '😄', kar: 'teyzeb', soz: 'Gülmeye hazır mısın?', veri: function () { return FIKRA; }, konu: function () { return FIKRA_KONU; } },
  bilgi: { ad: 'Bunu Biliyor muydunuz?', simge: '💡', kar: 'sunucu', soz: 'Şaşıracaksın!', veri: function () { return BILGI; }, konu: function () { return BILGI_KONU; } }
};
/* eğlence köşesindeki bütün bölümler: kart biçiminde olanlar (EGLENCE) ve kendi ekranı olanlar */
const EG_BOLUM = [
  { k: 'bilmece', simge: '🧩', ad: 'Bilmeceler', say: function () { return BILMECE.length; }, ac: function () { Eg.ac('bilmece'); } },
  { k: 'tekerleme', simge: '🎵', ad: 'Tekerlemeler', say: function () { return TEKERLEME.length; }, ac: function () { Eg.ac('tekerleme'); } },
  { k: 'fikra', simge: '😄', ad: 'Fıkralar', say: function () { return FIKRA.length; }, ac: function () { Eg.ac('fikra'); } },
  { k: 'bilgi', simge: '💡', ad: 'Bunu Biliyor muydunuz?', say: function () { return BILGI.length; }, ac: function () { Eg.ac('bilgi'); } },
  { k: 'bulmaca', simge: '🧠', ad: 'Bulmacalar', say: function () { return BULMACA.length; }, ac: function () { BuOyun.ac(); } },
  { k: 'hazine', simge: '💎', ad: 'Bilgi Hazinesi', say: function () { return MILYONER.length; }, ac: function () { Hazine.ac(); } },
  { k: 'boyama', simge: '🎨', ad: 'Boyama', say: function () { return 1000 + boOzelListe().length; }, ac: function () { Boyama.ac(); } },
  { k: 'egitim', simge: '🎓', ad: 'Eğitim Oyunları', say: function () { return EO_OYUN.length; }, ac: function () { EgOyun.ac(); } }
];
/* yönetici ayarı: hangi eğlence bölümleri açık (varsayılan hepsi açık) */
Ayar.eglence = function () { return this.al().eglence || {}; };
Ayar.eglenceYaz = function (k, v) { const o = this.al(); o.eglence = o.eglence || {}; o.eglence[k] = v; this.yaz(o); };

const Eg = {
  kod: '', liste: [], i: 0, konu: '', acik: false, sayac: null,
  ac: function (kod) {
    const b = EGLENCE[kod]; if (!b) return;
    this.kod = kod; this.konu = ''; this.acik = false; this.kur();
    $('#v-eglence').setAttribute('data-eg', kod);
    this.listeKur(); this.i = Math.floor(Math.random() * Math.max(1, this.liste.length));
    goster('eglence'); this.ciz();
  },
  kur: function () {
    if (this.kurulu) return; this.kurulu = true; const self = this;
    $('#eg-geri').addEventListener('click', function () { self.kapat(); });
    $('#v-eglence').addEventListener('click', function (e) {
      const b = e.target.closest('[data-eg-is]'); if (b) { self.is(b.dataset.egIs); return; }
      const k = e.target.closest('[data-eg-konu]'); if (k) { self.konu = k.dataset.egKonu; self.listeKur(); self.i = 0; self.acik = false; self.ciz(); }
    });
  },
  kapat: function () { Ses.sus(); this.dur(); anaCiz(); goster('ana'); },
  dur: function () { if (this.sayac) { clearInterval(this.sayac); this.sayac = null; } },
  listeKur: function () {
    const b = EGLENCE[this.kod], hepsi = b.veri();
    this.liste = this.konu ? hepsi.filter(function (x) { return x.k === Eg.konu; }) : hepsi.slice();
  },
  is: function (a) {
    if (a === 'sonraki') { this.i = (this.i + 1) % this.liste.length; this.acik = false; Ses.sus(); this.ciz(); }
    else if (a === 'onceki') { this.i = (this.i - 1 + this.liste.length) % this.liste.length; this.acik = false; Ses.sus(); this.ciz(); }
    else if (a === 'karistir') { this.i = Math.floor(Math.random() * this.liste.length); this.acik = false; Ses.sus(); this.ciz(); }
    else if (a === 'cevap') { this.acik = true; this.ciz(); OyunSes.kisa('cevap', [[660, 0.08, 0.18], [880, 0.12, 0.18]]); }
    else if (a === 'dinle') this.dinle();
  },
  metin: function () {
    const x = this.liste[this.i], k = this.kod;
    if (!x) return '';
    if (k === 'bilmece') return x.s + (this.acik ? ' Cevap: ' + x.c : '');
    if (k === 'tekerleme') return x.b + '. ' + x.s.join(' ');
    if (k === 'fikra') return x.b + '. ' + x.m.replace(/—/g, '');
    return x.m;
  },
  dinle: function () {
    const d = $('#eg-dinle'), self = this; Ses.sus();
    d.setAttribute('aria-pressed', 'true');
    if (!Ses.soyle(this.metin(), function () { d.setAttribute('aria-pressed', 'false'); }, EGLENCE[this.kod].kar)) d.setAttribute('aria-pressed', 'false');
  },
  ciz: function () {
    const b = EGLENCE[this.kod], x = this.liste[this.i], renk = EG_RENK[this.i % EG_RENK.length];
    $('#eg-baslik').innerHTML = '<b>' + b.simge + ' ' + b.ad + '</b><span>' + (this.i + 1) + ' / ' + this.liste.length + (this.konu ? ' · ' + this.konu : '') + '</span>';
    const konular = [''].concat(b.konu());
    $('#eg-konular').innerHTML = konular.map(function (k) {
      return '<button class="btn kucuk' + (Eg.konu === k ? ' sun' : '') + '" data-eg-konu="' + k + '" aria-pressed="' + (Eg.konu === k) + '">' + (k || 'Hepsi') + '</button>';
    }).join('');
    $('#eg-kar').innerHTML = krCiz(b.kar);
    $('#eg-soz').textContent = this.acik && this.kod === 'bilmece' ? 'Bildin mi?' : b.soz;
    let h = '';
    if (!x) h = '<p>Bu konuda içerik yok.</p>';
    else if (this.kod === 'bilmece') {
      const rbCiz = function (em, ad, et) {
        let g = '';
        if (ad) {
          /* rebusta yalnız sade 3D çizimler kullanılır; fotoğraf kartları yanıltıcı olabiliyor */
          if (typeof kk3Var === 'function' && kk3Var(ad)) g = kk3Ciz(ad, 92);
          else if (typeof kkSahneVar === 'function' && kkSahneVar(ad)) g = kkSahne(ad, 92);
        }
        const ic = g ? '<span class="eg-rb resim">' + g + '</span>' : '<span class="eg-rb">' + em + '</span>';
        return '<span class="eg-parca">' + ic + (et ? '<small>' + esc(et) + '</small>' : '') + '</span>';
      };
      const rebus = x.g && x.g.length
        ? '<div class="eg-rebus">' + x.g.map(function (p, i) {
            return (i ? '<span class="eg-arti">+</span>' : '') + rbCiz(p, x.a && x.a[i], x.ad && x.ad[i]);
          }).join('') + '<span class="eg-arti">=</span><span class="eg-parca"><span class="eg-rb soru">?</span><small>&nbsp;</small></span></div>'
        : '';
      h = '<div class="eg-kart" style="--kz:' + renk[0] + ';--kk:' + renk[1] + '">' + rebus + '<p class="eg-soru">' + esc(x.s) + '</p>' +
        (this.acik ? '<div class="eg-cevap"><span class="eg-emoji">' + x.e + '</span><b>' + esc(x.c) + '</b>' +
            (x.ip ? '<small class="eg-ipucu">' + esc(x.ip) + '</small>' : '') + '</div>'
          : '<div class="orta"><button class="btn go" data-eg-is="cevap">Cevabı göster</button></div>') + '</div>';
    } else if (this.kod === 'tekerleme') {
      h = '<div class="eg-kart" style="--kz:' + renk[0] + ';--kk:' + renk[1] + '"><h3>' + x.e + ' ' + esc(x.b) + '</h3>' +
        '<div class="eg-satirlar">' + x.s.map(function (s, i) { const r = EG_RENK[(i + 2) % EG_RENK.length]; return '<p style="background:' + r[0] + ';color:' + r[1] + '">' + esc(s) + '</p>'; }).join('') + '</div></div>';
    } else if (this.kod === 'fikra') {
      const no = x.r ? ('00' + x.r).slice(-3) : ('00' + x.g).slice(-3), r = (typeof FIKRA_RESIM === 'object' && x.r !== 0) ? FIKRA_RESIM[no] : null;
      const g = r ? '<img class="eg-karikatur" src="' + r + '" alt="">' : '<div class="eg-karikatur yok"><span>' + b.simge + '</span><small>Karikatür hazırlanıyor</small></div>';
      h = '<div class="eg-kart" style="--kz:' + renk[0] + ';--kk:' + renk[1] + '">' + g + '<h3>' + esc(x.b) + '</h3><div class="eg-fikra">' +
        x.m.split('\n').map(function (s) { return '<p>' + esc(s) + '</p>'; }).join('') + '</div></div>';
    } else {
      h = '<div class="eg-kart bilgi" style="--kz:' + renk[0] + ';--kk:' + renk[1] + '"><span class="eg-emoji buyuk">' + x.e + '</span><p class="eg-bilgi">' + esc(x.m) + '</p><span class="chip">' + esc(x.k) + '</span></div>';
    }
    $('#eg-alan').innerHTML = h;
  }
};
/* Teneffüs Arası ana ekranındaki eğlence kartları */
function eglenceKartCiz() {
  const el = $('#a-eglence'), a = Ayar.eglence();
  const acik = EG_BOLUM.filter(function (b) { return a[b.k] !== false; });
  if (!acik.length) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  el.innerHTML = '<div class="card eglence-kose"><h2 style="font-size:22px">Teneffüs Arası · Eğlence köşesi</h2><p class="small">Burası her zaman açık: oku, dinle, gül, öğren.</p><div class="eglence-izgara">' +
    acik.map(function (b, i) {
      const ik = (typeof ikonCiz === 'function') ? ikonCiz(b.k, 52) : '';
      const sg = ik ? ik.replace('class="os-ikon"', 'class="eg-ikon"') : '<span class="eg-simge">' + b.simge + '</span>';
      return '<button class="eglence-karo" data-eglence="' + b.k + '" style="--sr:' + (i % 8) + '">' + sg + '<b>' + b.ad + '</b><span>' + b.say() + ' tane</span></button>';
    }).join('') + '</div></div>';
}
function eglenceAc(k) { const b = EG_BOLUM.filter(function (x) { return x.k === k; })[0]; if (b) b.ac(); }
