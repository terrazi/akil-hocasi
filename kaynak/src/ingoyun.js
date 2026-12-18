/* ============================================================================================================
   İNGİLİZCE OYUNLARI — üç oyun aynı kelime havuzunu kullanır:
   1) Resimli Kelime Eşleştirme: resim ile İngilizce kelimeyi eşleştir (Türkçe araya girmez; yanlışta gösterilir)
   2) Dinle ve Bul: kelime sesli okunur, doğru resme dokunulur
   3) Cümle Kur: karışık kelimeleri doğru sıraya diz
   Kelime havuzu, çizim kütüphanesinde (IM_CIZ) karşılığı olan kelimelerden kurulur; her oyun puan tutar ve
   yanlış bilinen kelimeleri turun sonunda tekrar sorar. Bölümün anlatıcısını yönetici seçer (Ayar.kar('ing-oyun')).
   ============================================================================================================ */
/* MANTIK-BAS */
/* [çizim anahtarı, İngilizce, Türkçe, okunuş] — çizimi olan kelimeler */
const IO_KELIME = [
  ['desk', 'desk', 'sıra', 'desk'], ['chair', 'chair', 'sandalye', 'çeir'], ['board', 'board', 'tahta', 'bord'],
  ['book', 'book', 'kitap', 'buk'], ['pencil', 'pencil', 'kalem', 'pensıl'], ['bag', 'bag', 'çanta', 'beg'],
  ['clock', 'clock', 'saat', 'klok'], ['globe', 'globe', 'küre', 'gloub'], ['window', 'window', 'pencere', 'vindo'],
  ['door', 'door', 'kapı', 'dor'], ['table', 'table', 'masa', 'teybıl'], ['lamp', 'lamp', 'lamba', 'lemp'],
  ['fridge', 'fridge', 'buzdolabı', 'fric'], ['pot', 'pot', 'tencere', 'pot'], ['cup', 'cup', 'fincan', 'kap'],
  ['plate', 'plate', 'tabak', 'pleyt'], ['spoon', 'spoon', 'kaşık', 'spun'], ['bread', 'bread', 'ekmek', 'bred'],
  ['soufa', 'soufa', 'koltuk', 'soufa'], ['television', 'television', 'televizyon', 'telivijın'], ['bed', 'bed', 'yatak', 'bed'],
  ['wardrobe', 'wardrobe', 'gardırop', 'vordrob'], ['carpet', 'carpet', 'halı', 'karpit'], ['mirror', 'mirror', 'ayna', 'mirır'],
  ['bathtub', 'bathtub', 'küvet', 'bathtab'], ['sink', 'sink', 'lavabo', 'sink'], ['towel', 'towel', 'havlu', 'tauıl'],
  ['toothbrush', 'toothbrush', 'diş fırçası', 'tuthbraş'], ['plant', 'plant', 'saksı bitkisi', 'plent'],
  ['tree', 'tree', 'ağaç', 'tri'], ['flower', 'flower', 'çiçek', 'flauır'], ['slide', 'slide', 'kaydırak', 'slayd'],
  ['swing', 'swing', 'salıncak', 'sving'], ['bench', 'bench', 'bank', 'benç'], ['ball', 'ball', 'top', 'bol'],
  ['sun', 'sun', 'güneş', 'san'], ['cloud', 'cloud', 'bulut', 'klaud'], ['bird', 'bird', 'kuş', 'börd'],
  ['mother', 'mother', 'anne', 'madır'], ['father', 'father', 'baba', 'fadır'], ['sister', 'sister', 'kız kardeş', 'sistır'],
  ['brother', 'brother', 'erkek kardeş', 'bradır'], ['grandmother', 'grandmother', 'büyükanne', 'grendmadır'],
  ['grandfather', 'grandfather', 'büyükbaba', 'grendfadır'], ['baby', 'baby', 'bebek', 'beybi'],
  ['teacher', 'teacher', 'öğretmen', 'tiçır'], ['doctor', 'doctor', 'doktor', 'doktır'], ['nurse', 'nurse', 'hemşire', 'nörs'],
  ['baker', 'baker', 'fırıncı', 'beykır'], ['firefighter', 'firefighter', 'itfaiyeci', 'fayırfaytır'],
  ['driver', 'driver', 'şoför', 'drayvır'], ['farmer', 'farmer', 'çiftçi', 'farmır'], ['vet', 'vet', 'veteriner', 'vet']
];
/* Cümle Kur: [kelimeler dizisi, Türkçesi] — sıralı doğru cümle */
const IO_CUMLE = [
  [['This', 'is', 'a', 'book'], 'Bu bir kitaptır.'], [['This', 'is', 'my', 'bag'], 'Bu benim çantamdır.'],
  [['I', 'have', 'a', 'pencil'], 'Bir kalemim var.'], [['She', 'is', 'my', 'sister'], 'O benim kız kardeşimdir.'],
  [['He', 'is', 'my', 'father'], 'O benim babamdır.'], [['The', 'cat', 'is', 'black'], 'Kedi siyahtır.'],
  [['I', 'like', 'apples'], 'Elmaları severim.'], [['The', 'sun', 'is', 'yellow'], 'Güneş sarıdır.'],
  [['My', 'mother', 'is', 'a', 'teacher'], 'Annem öğretmendir.'], [['There', 'is', 'a', 'lamp'], 'Bir lamba var.'],
  [['The', 'bird', 'can', 'fly'], 'Kuş uçabilir.'], [['I', 'go', 'to', 'school'], 'Okula giderim.'],
  [['We', 'play', 'in', 'the', 'park'], 'Parkta oynarız.'], [['The', 'doctor', 'is', 'here'], 'Doktor burada.'],
  [['I', 'am', 'a', 'student'], 'Ben bir öğrenciyim.'], [['The', 'book', 'is', 'on', 'the', 'table'], 'Kitap masanın üstünde.'],
  [['My', 'brother', 'has', 'a', 'ball'], 'Erkek kardeşimin topu var.'], [['The', 'flower', 'is', 'red'], 'Çiçek kırmızıdır.'],
  [['I', 'drink', 'milk'], 'Süt içerim.'], [['The', 'baby', 'is', 'sleeping'], 'Bebek uyuyor.'],
  [['This', 'is', 'my', 'room'], 'Bu benim odamdır.'], [['The', 'teacher', 'is', 'in', 'the', 'class'], 'Öğretmen sınıftadır.'],
  [['I', 'can', 'see', 'a', 'tree'], 'Bir ağaç görebiliyorum.'], [['We', 'have', 'a', 'cat'], 'Bir kedimiz var.']
];
const IO_OYUN = [
  { k: 'eslestir', ad: 'Resimli Kelime Eşleştirme', simge: '🖼️', aciklama: 'Resme bak, İngilizce kelimeyi seç.' },
  { k: 'dinle', ad: 'Dinle ve Bul', simge: '🔊', aciklama: 'Kelimeyi dinle, doğru resme dokun.' },
  { k: 'cumle', ad: 'Cümle Kur', simge: '🧩', aciklama: 'Karışık kelimeleri doğru sıraya diz.' }
];
Ayar.ingOyun = function () { return this.al().ingOyun || {}; };
Ayar.ingOyunYaz = function (k, v) { const o = this.al(); o.ingOyun = o.ingOyun || {}; o.ingOyun[k] = v; this.yaz(o); };
function ioKutu(k, boy, yazi) {                                       /* kelimenin kartı: önce hazır kart, yoksa kendi çizimim */
  let g = '';
  if (typeof kk4Var === 'function' && kk4Var(k)) g = kk4Ciz(k, boy);
  else if (typeof kk3Var === 'function' && kk3Var(k)) g = kk3Ciz(k, boy);
  else if (typeof kkSahneVar === 'function' && kkSahneVar(k)) g = kkSahne(k, boy);
  else if (typeof kkVar === 'function' && kkVar(k)) g = kkCiz(k, boy);
  else if (IM_CIZ[k]) g = '<svg viewBox="0 0 100 100" width="' + boy + '" height="' + boy + '" role="img" aria-hidden="true">' + IM_CIZ[k]('io' + k) + '</svg>';
  if (!g) return '';
  return yazi ? '<span class="io-kartlik">' + g + '<b>' + yazi + '</b></span>' : g;
}
/* oyun kelime havuzu: kart kütüphanesindeki resimli kelimelerden, sınıfa uygun seviyede (3. sınıf A1, 4. sınıf A1-A2) */
function ioHavuz() {
  if (typeof KK_LISTE === 'undefined') return IO_KELIME.slice();
  const sinif = (nav && nav.sinif) || 3, izin = sinif >= 4 ? ['A1', 'A2'] : ['A1'];
  const out = [];
  /* somut kelimeler: sahne ikonu olanlar (nesne, hayvan, yiyecek...). Soyut Oxford kelimeleri resimle sorulmaz. */
  const liste = typeof KKS !== 'undefined' ? Object.keys(KKS) : KK_LISTE;
  for (let i = 0; i < liste.length; i++) {
    const w = liste[i], b = typeof kkBilgi === 'function' ? kkBilgi(w) : null;
    if (b) {
      if (izin.indexOf(b[0]) < 0) continue;
      if (b[1] && b[1] !== 'noun' && b[1] !== 'verb' && b[1] !== 'adjective') continue;
    }
    const tr = kkTr(w); if (!tr) continue;
    out.push([w, w, tr, w]);                                     /* [kart anahtarı, İngilizce, Türkçe, okunuş yerine kelime] */
  }
  return out.length >= 20 ? out : IO_KELIME.slice();
}
function ioSec(r, n) {
  const h = ioHavuz().slice();
  for (let i = h.length - 1; i > 0; i--) { const j = Math.floor((r ? r() : Math.random()) * (i + 1)); const t = h[i]; h[i] = h[j]; h[j] = t; }
  return h.slice(0, n);
}
/* MANTIK-SON */
const IngOyun = {
  st: null,
  kar: function () { return Ayar.kar('ing-oyun'); },
  ac: function (k) {
    Ses.sus(); this.st = null; goster('ingoyun'); Sure.ders = 'ingoyun';
    if (!k) return this.liste();
    this.basla(k);
  },
  liste: function () {
    const kay = Kayit.al().io || {};
    $('#io-ust').innerHTML = '<div class="card"><h2 style="font-size:22px">' + (ikonCiz('bas_ingoyun', 30) || (ikonCiz('bas_ingoyun', 30) || e3d('\u{1F3B2}', 30))) + ' İngilizce Oyunları</h2>' +
      '<p class="small">Üç oyun da aynı kelimelerle çalışır; yanlış bildiklerini tur sonunda yeniden sorar.</p></div>';
    $('#io-alan').innerHTML = '<div class="io-izgara">' + IO_OYUN.map(function (o) {
      const e = kay[o.k];
      return '<button class="io-karo" data-io-oyun="' + o.k + '"><span class="io-simge">' + o.simge + '</span><b>' + o.ad + '</b>' +
        '<span>' + o.aciklama + '</span><em>' + (e && e.en ? 'En iyi: ' + e.en + ' puan' : 'Henüz oynamadın') + '</em></button>';
    }).join('') + '</div>';
    $('#io-alt').innerHTML = '';
  },
  basla: function (k) {
    const n = 10, kelimeler = ioSec(null, n);
    this.st = { oyun: k, i: 0, puan: 0, dogru: 0, yanlis: [], liste: k === 'cumle' ? IO_CUMLE.slice().sort(function () { return Math.random() - 0.5; }).slice(0, n) : kelimeler, tekrar: false };
    this.soru();
  },
  soru: function () {
    const s = this.st; if (!s) return;
    if (s.i >= s.liste.length) {
      if (!s.tekrar && s.yanlis.length) { s.tekrar = true; s.liste = s.yanlis.slice(); s.yanlis = []; s.i = 0; this.pano('<h3>Şimdi yanlış bildiklerini tekrar edelim</h3><p>' + s.liste.length + ' kelime/cümle.</p>'); return; }
      return this.bitir();
    }
    const o = IO_OYUN.filter(function (x) { return x.k === s.oyun; })[0];
    $('#io-ust').innerHTML = '<div class="io-serit"><span>' + o.simge + ' <b>' + o.ad + '</b></span>' +
      '<span>' + (s.i + 1) + ' / ' + s.liste.length + (s.tekrar ? ' · tekrar' : '') + '</span><span>⭐ <b>' + s.puan + '</b></span></div>';
    if (s.oyun === 'eslestir') this.sEslestir(); else if (s.oyun === 'dinle') this.sDinle(); else this.sCumle();
  },
  secenek: function (dogru, hepsi, n) {
    const l = hepsi.filter(function (x) { return x[1] !== dogru[1]; }).sort(function () { return Math.random() - 0.5; }).slice(0, n - 1).concat([dogru]);
    return l.sort(function () { return Math.random() - 0.5; });
  },
  sEslestir: function () {
    const s = this.st, k = s.liste[s.i], sec = this.secenek(k, s.havuzK || (s.havuzK = ioHavuz()), 4);
    $('#io-alan').innerHTML = '<div class="io-soru"><div class="io-resim">' + ioKutu(k[0], 170) + '</div>' +
      '<div class="io-siklar">' + sec.map(function (x) { return '<button class="io-sik" data-io-sec="' + x[1] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
    $('#io-alt').innerHTML = '<p class="io-ipucu">Resimdeki şeyin İngilizcesini seç.</p>';
  },
  sDinle: function () {
    const s = this.st, k = s.liste[s.i], sec = this.secenek(k, s.havuzK || (s.havuzK = ioHavuz()), 4);
    $('#io-alan').innerHTML = '<div class="io-soru"><button class="btn go io-dinle" data-io-oku="1">🔊 Dinle</button>' +
      '<div class="io-resimler">' + sec.map(function (x) { return '<button class="io-kart" data-io-sec="' + x[1] + '">' + ioKutu(x[1], 130) + '</button>'; }).join('') + '</div></div>';
    $('#io-alt').innerHTML = '<p class="io-ipucu">Kelimeyi dinle, doğru resme dokun.</p>';
    this.oku(k);
  },
  sCumle: function () {
    const s = this.st, c = s.liste[s.i];
    s.dizi = []; s.havuz = c[0].slice().sort(function () { return Math.random() - 0.5; });
    this.cumleCiz();
  },
  cumleCiz: function () {
    const s = this.st, c = s.liste[s.i];
    $('#io-alan').innerHTML = '<div class="io-soru"><div class="io-cumle">' +
      (s.dizi.length ? s.dizi.map(function (w, i) { return '<button class="io-kelime secili" data-io-cikar="' + i + '">' + w + '</button>'; }).join('') : '<span class="io-bos">Kelimelere dokunarak cümleyi kur</span>') +
      '</div><div class="io-havuz">' + s.havuz.map(function (w, i) { return '<button class="io-kelime" data-io-ekle="' + i + '">' + w + '</button>'; }).join('') + '</div>' +
      (s.dizi.length === c[0].length ? '<div class="orta"><button class="btn go" data-io-bak="1">Kontrol et</button></div>' : '') + '</div>';
    $('#io-alt').innerHTML = '<p class="io-ipucu">Türkçesi: <b>' + c[1] + '</b></p>';
  },
  oku: function (k) {
    const kelime = k[1], tr = k[2];
    if (Ses.dilVar && Ses.dilVar('en')) {                            /* çocuklar için yavaş ve net: kelime iki kez okunur */
      Ses.soyleDil(kelime, 'en', function () { setTimeout(function () { Ses.soyleDil(kelime, 'en', null, 0.55); }, 420); }, 0.6);
      return;
    }
    Ses.soyle(k[3] && k[3] !== kelime ? kelime + '. Okunuşu: ' + k[3] + '.' : kelime, null, this.kar());
    return tr;
  },
  cevap: function (secilen) {
    const s = this.st; if (!s || s.kilit) return;
    const k = s.liste[s.i], dogru = secilen === k[1];
    s.kilit = true;
    const butonlar = document.querySelectorAll('[data-io-sec]');
    Array.prototype.forEach.call(butonlar, function (b) {
      if (b.dataset.ioSec === k[1]) b.classList.add('dogru');
      else if (b.dataset.ioSec === secilen) b.classList.add('yanlis');
      b.disabled = true;
    });
    if (dogru) { s.puan += 10; s.dogru++; OyunSes.kisa('io-ok', [[523, .1], [659, .1], [784, .14]]); }
    else { s.yanlis.push(k); OyunSes.kisa('io-no', [[300, .14, .26], [200, .2, .24]], 'sawtooth'); }
    const resimKart = document.querySelector('.io-resim');
    if (resimKart) resimKart.insertAdjacentHTML('beforeend', '<p class="io-kartyazi"><b>' + k[1] + '</b><span>' + k[2] + '</span><em>' + k[3] + '</em></p>');
    $('#io-alt').innerHTML = '<p class="io-ipucu ' + (dogru ? 'ok' : 'no') + '"><b>' + (dogru ? '✓ Doğru!' : '✕ Doğrusu: ' + k[1]) + '</b> ' +
      k[1] + ' = <b>' + k[2] + '</b>' + (k[3] && k[3] !== k[1] ? ' (okunuşu: ' + k[3] + ')' : '') + '</p>';
    const self = this;
    setTimeout(function () { s.kilit = false; s.i++; self.soru(); }, dogru ? 1100 : 2200);
  },
  cumleBak: function () {
    const s = this.st, c = s.liste[s.i], verilen = s.dizi.join(' '), dogruC = c[0].join(' '), dogru = verilen === dogruC;
    if (dogru) { s.puan += 10; s.dogru++; OyunSes.kisa('io-ok', [[523, .1], [659, .1], [784, .14]]); }
    else { s.yanlis.push(c); OyunSes.kisa('io-no', [[300, .14, .26], [200, .2, .24]], 'sawtooth'); }
    $('#io-alt').innerHTML = '<p class="io-ipucu ' + (dogru ? 'ok' : 'no') + '"><b>' + (dogru ? '✓ Doğru!' : '✕ Doğrusu:') + '</b> ' + dogruC + ' — ' + c[1] + '</p>';
    if (Ses.dilVar && Ses.dilVar('en')) Ses.soyleDil(dogruC, 'en', null, 0.62); else Ses.soyle(c[1], null, this.kar());
    const self = this;
    setTimeout(function () { s.i++; self.soru(); }, dogru ? 1400 : 2600);
  },
  pano: function (h) {
    $('#io-alan').innerHTML = '<div class="card orta">' + h + '<div class="orta"><button class="btn go" data-io-devam="1">Devam</button></div></div>';
    $('#io-alt').innerHTML = '';
  },
  bitir: function () {
    const s = this.st, k = Kayit.al();
    k.io = k.io || {}; k.io[s.oyun] = k.io[s.oyun] || { kez: 0, en: 0 };
    k.io[s.oyun].kez++; if (s.puan > k.io[s.oyun].en) k.io[s.oyun].en = s.puan;
    Kayit.yaz(k);
    const o = IO_OYUN.filter(function (x) { return x.k === s.oyun; })[0];
    $('#io-ust').innerHTML = '<div class="card orta"><h2 style="font-size:22px">' + o.simge + ' ' + o.ad + ' bitti</h2>' +
      '<div class="io-puan"><b>' + s.puan + '</b><span>puan</span></div><p>' + s.dogru + ' doğru.</p></div>';
    $('#io-alan').innerHTML = '<div class="orta"><button class="btn go" data-io-oyun="' + s.oyun + '">Yeniden oyna</button>' +
      '<button class="btn" data-io-liste="1">Oyun listesi</button></div>';
    $('#io-alt').innerHTML = '';
    Ses.soyle((s.puan >= 80 ? 'Harika! ' : s.puan >= 50 ? 'Güzel iş! ' : 'İyi bir deneme oldu. ') + s.puan + ' puan aldın.', null, this.kar());
  },
  kur: function () {
    const self = this;
    $('#io-geri').addEventListener('click', function () { Ses.sus(); anaCiz(); goster('ana'); });
    document.getElementById('v-ingoyun').addEventListener('click', function (e) {
      let b = e.target.closest('[data-io-oyun]'); if (b) return self.basla(b.dataset.ioOyun);
      b = e.target.closest('[data-io-liste]'); if (b) return self.liste();
      b = e.target.closest('[data-io-sec]'); if (b) return self.cevap(b.dataset.ioSec);
      b = e.target.closest('[data-io-oku]'); if (b) return self.oku(self.st.liste[self.st.i]);
      b = e.target.closest('[data-io-devam]'); if (b) return self.soru();
      b = e.target.closest('[data-io-bak]'); if (b) return self.cumleBak();
      b = e.target.closest('[data-io-ekle]'); if (b) { const i = +b.dataset.ioEkle; self.st.dizi.push(self.st.havuz[i]); self.st.havuz.splice(i, 1); return self.cumleCiz(); }
      b = e.target.closest('[data-io-cikar]'); if (b) { const i = +b.dataset.ioCikar; self.st.havuz.push(self.st.dizi[i]); self.st.dizi.splice(i, 1); return self.cumleCiz(); }
    });
  }
};
function ingOyunKartCiz() {
  const el = $('#a-ingoyun'); if (!el) return;
  if (Ayar.ingOyun().acik === false) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  const kay = Kayit.al().io || {};
  el.innerHTML = '<div class="card"><h2 style="font-size:22px">' + (ikonCiz('bas_ingoyun', 30) || e3d('\u{1F3B2}', 30)) + ' İngilizce Oyunları</h2>' +
    '<p class="small">Resimli kelime eşleştirme, dinle ve bul, cümle kurma, kategori sepeti.</p><div class="io-mini">' +
    IO_OYUN.map(function (o) {
      const e = kay[o.k];
      return '<button class="io-mini-karo" data-io-oyun="' + o.k + '">' + (ikonCiz('io_' + o.k, 46) || e3d(o.simge, 46)) + '<b>' + o.ad + '</b>' + (e && e.en ? '<span>' + e.en + ' puan</span>' : '') + '</button>';
    }).join('') +
    /* Kategori Sepeti oyunu Eğitim Oyunları motorunda; kart buradan açar (ayrı bir bölüm olarak tekrarlanmaz) */
    (function () { const o = (typeof EO_OYUN !== 'undefined' ? EO_OYUN : []).filter(function (x) { return x.k === 'sepet'; })[0]; if (!o) return '';
      const e = (Kayit.al().eo || {}).sepet;
      return '<button class="io-mini-karo" data-eo-oyun="sepet">' + (ikonCiz('io_sepet', 46) || e3d(o.simge, 46)) + '<b>' + o.ad + '</b>' + (e && e.en ? '<span>' + e.en + ' puan</span>' : '') + '</button>'; })() +
    '</div></div>';
}
