/* ============================================================================================================
   BİLSEM DENEME SINAVI — bu programın bir bölümü. Sorular BilsemMotor'dan gelir (üç seviyede 1000'er soru).
   Yönetici panelinden soru sayısı, süre, seviye ve bölümün anlatıcısı (Ayar.kar('bls')) ayarlanır.
   Sınav gerçek BİLSEM gibi süreli ilerler; bitince doğru/yanlış/boş sayısı, alan dağılımı ve puan gösterilir,
   sonuç öğrencinin kaydına yazılır. Sorular ve şıklar istenirse sesli okunur.
   ============================================================================================================ */
/* MANTIK-BAS */
const BLS_SEVIYE = [{ k: 'kolay', ad: 'Kolay', L: 0 }, { k: 'orta', ad: 'Orta', L: 1 }, { k: 'zor', ad: 'Zor', L: 2 }, { k: 'karisik', ad: 'Karışık', L: -1 }];
const BLS_VAR = { soru: 20, dk: 25, seviye: 'karisik', sesli: true, acik: true };
Ayar.bilsem = function () { const o = this.al().bilsem || {}; const v = {}; Object.keys(BLS_VAR).forEach(function (k) { v[k] = o[k] === undefined ? BLS_VAR[k] : o[k]; }); return v; };
Ayar.bilsemYaz = function (k, v) { const o = this.al(); o.bilsem = o.bilsem || {}; o.bilsem[k] = v; this.yaz(o); };
/* sınav soruları: seçilen seviyeden rastgele, tekrarsız */
function blsSorular(n, seviye) {
  const B = BilsemMotor, out = [], gorulen = {};
  const sev = seviye === 'karisik' ? [0, 1, 2] : [BLS_SEVIYE.filter(function (s) { return s.k === seviye; })[0].L];
  let guven = 0;
  while (out.length < n && guven < n * 40) {
    guven++;
    const L = sev[Math.floor(Math.random() * sev.length)], i = Math.floor(Math.random() * B.BANK_SIZE), a = L + '-' + i;
    if (gorulen[a]) continue;
    const q = B.getQ(L, i); if (!q || !q.opts) continue;
    gorulen[a] = 1; out.push(q);
  }
  return out;
}
/* şık içeriği: kimi sorular SVG, kimi sayı/metin şıkkı döndürür */
function blsSikIcerik(o) {
  if (!o) return '';
  if (o.svg) return o.svg;
  const t = o.t !== undefined && o.t !== null ? String(o.t) : (o.alt !== undefined && o.alt !== null ? String(o.alt) : (o.key !== undefined ? String(o.key) : ''));
  return '<span class="bls-yazi">' + esc(t) + '</span>';
}
function blsPuan(d, y, b) { const t = d + y + b; return t ? Math.round(d / t * 100) : 0; }
/* MANTIK-SON */
/* 1 -> "Birinci", 2 -> "İkinci" ... sesli okumada doğru Türkçe için */
function blsSiraAd(n) {
  const bir = ['', 'Birinci', 'İkinci', 'Üçüncü', 'Dördüncü', 'Beşinci', 'Altıncı', 'Yedinci', 'Sekizinci', 'Dokuzuncu'];
  const on = ['', 'Onuncu', 'Yirminci', 'Otuzuncu', 'Kırkıncı', 'Ellinci', 'Altmışıncı', 'Yetmişinci', 'Sekseninci', 'Doksanıncı'];
  const onlar = ['', 'On', 'Yirmi', 'Otuz', 'Kırk', 'Elli', 'Altmış', 'Yetmiş', 'Seksen', 'Doksan'];
  n = Math.max(1, Math.floor(n));
  if (n < 10) return bir[n];
  if (n < 100) {
    const o = Math.floor(n / 10), b = n % 10;
    return b === 0 ? on[o] : onlar[o] + ' ' + bir[b].toLocaleLowerCase('tr');
  }
  if (n === 100) return 'Yüzüncü';
  const y = Math.floor(n / 100), k = n % 100;
  const bas = (y > 1 ? onlar[0] : '') + (y > 1 ? String(y) + ' yüz ' : 'Yüz ');
  return (bas + (k ? blsSiraAd(k).toLocaleLowerCase('tr') : 'üncü')).trim();
}

const Bilsem = {
  st: null, sayac: null,
  kar: function () { return Ayar.kar('bls'); },
  ac: function () {
    const a = Ayar.bilsem();
    this.dur(); this.st = null; goster('bilsem'); Sure.ders = 'bilsem';
    const k = Kayit.al().bls || {}, sv = BLS_SEVIYE.filter(function (s) { return s.k === a.seviye; })[0] || BLS_SEVIYE[3];
    $('#bls-ust').innerHTML = '<div class="card"><h2 style="font-size:22px">' + (ikonCiz('bas_bilsem', 30) || e3d('\u{1F9E0}', 30)) + ' BİLSEM Deneme Sınavı</h2>' +
      '<p>Gerçek sınav gibi süreli bir deneme. Şekil örüntüleri, sayı dizileri, uzamsal düşünme, dikkat ve mantık soruları gelir.</p>' +
      '<p class="small"><b>' + a.soru + ' soru</b> · <b>' + a.dk + ' dakika</b> · Seviye: <b>' + sv.ad + '</b></p>' +
      (k.kez ? '<p class="small">Şimdiye kadar <b>' + k.kez + '</b> deneme çözdün. En iyi puanın: <b>' + k.en + '</b></p>' : '') +
      '<div class="orta"><button class="btn go" data-bls="basla">Sınava başla</button>' +
      (k.kez ? '<button class="btn" data-bls="gecmis">Önceki sonuçlarım</button>' : '') + '</div></div>';
    $('#bls-alan').innerHTML = ''; $('#bls-alt').innerHTML = '';
  },
  dur: function () { if (this.sayac) { clearInterval(this.sayac); this.sayac = null; } Ses.sus(); },
  basla: function () {
    const a = Ayar.bilsem(), sorular = blsSorular(a.soru, a.seviye);
    this.st = { q: sorular, cur: 0, cevap: sorular.map(function () { return -1; }), isaret: {}, kalan: a.dk * 60, bitti: false };
    const self = this;
    this.sayac = setInterval(function () { self.saniye(); }, 1000);
    this.ciz();
  },
  saniye: function () {
    const s = this.st; if (!s || s.bitti) return;
    s.kalan--; const el = $('#bls-sure');
    if (el) { el.textContent = Math.floor(s.kalan / 60) + ':' + (s.kalan % 60 < 10 ? '0' : '') + (s.kalan % 60); el.classList.toggle('az', s.kalan <= 60); }
    if (s.kalan <= 0) this.bitir(true);
  },
  ciz: function () {
    const s = this.st; if (!s) return;
    const q = s.q[s.cur], a = Ayar.bilsem();
    $('#bls-ust').innerHTML = '<div class="bls-serit"><span class="bls-no">Soru <b>' + (s.cur + 1) + '</b> / ' + s.q.length + '</span>' +
      '<span class="bls-tur">' + (BilsemMotor.TYPES[q.type] ? BilsemMotor.TYPES[q.type].n : '') + '</span>' +
      '<span class="bls-saat">⏱ <b id="bls-sure">' + Math.floor(s.kalan / 60) + ':' + (s.kalan % 60 < 10 ? '0' : '') + (s.kalan % 60) + '</b></span></div>' +
      '<div class="bls-ilerle"><i style="width:' + Math.round((s.cur + 1) / s.q.length * 100) + '%"></i></div>';
    $('#bls-alan').innerHTML = '<div class="bls-soru">' + (q.q ? '<p class="bls-metin">' + esc(q.q) + '</p>' : '') +
      (q.stem ? '<div class="bls-stem">' + q.stem + '</div>' : '') +
      '<div class="bls-siklar">' + q.opts.map(function (o, i) {
        return '<button class="bls-sik' + (s.cevap[s.cur] === i ? ' secili' : '') + '" data-bls-sik="' + i + '"><span class="bls-harf">' + 'ABCD'.charAt(i) + '</span>' + blsSikIcerik(o) + '</button>';
      }).join('') + '</div></div>';
    $('#bls-alt').innerHTML = '<div class="bls-dugmeler">' +
      '<button class="btn kucuk" data-bls="onceki"' + (s.cur === 0 ? ' disabled' : '') + '>← Önceki</button>' +
      '<button class="btn kucuk' + (s.isaret[s.cur] ? ' sun' : '') + '" data-bls="isaret">' + (s.isaret[s.cur] ? '★ İşaretli' : '☆ İşaretle') + '</button>' +
      (a.sesli ? '<button class="btn kucuk" data-bls="oku">🔊 Oku</button>' : '') +
      (s.cur === s.q.length - 1 ? '<button class="btn go" data-bls="bitir">Sınavı bitir</button>'
        : '<button class="btn go" data-bls="sonraki">Sonraki →</button>') + '</div>' +
      '<div class="bls-harita">' + s.q.map(function (x, i) {
        return '<button class="bls-kutucuk' + (i === s.cur ? ' simdi' : '') + (s.cevap[i] >= 0 ? ' dolu' : '') + (s.isaret[i] ? ' im' : '') + '" data-bls-git="' + i + '">' + (i + 1) + '</button>';
      }).join('') + '</div>';
    if (a.sesli) this.oku();
  },
  oku: function () {
    const s = this.st; if (!s) return; const q = s.q[s.cur];
    const p = [blsSiraAd(s.cur + 1) + ' soru.'];
    if (q.q) p.push(String(q.q));
    if (q.stem) p.push(String(q.stem).replace(/<[^>]*>/g, ' '));
    const altli = q.opts.filter(function (o) { return o.alt; }).length;
    if (altli === q.opts.length) q.opts.forEach(function (o, i) { p.push('ABCD'.charAt(i) + ' seçeneği: ' + o.alt + '.'); });
    else p.push('Şıklara bak ve doğru olanı seç.');
    Ses.soyle(p.join(' '), null, this.kar());
  },
  sik: function (i) { const s = this.st; if (!s || s.bitti) return; s.cevap[s.cur] = s.cevap[s.cur] === i ? -1 : i; this.ciz(); },
  git: function (i) { const s = this.st; if (!s || s.bitti) return; s.cur = Math.max(0, Math.min(s.q.length - 1, i)); this.ciz(); },
  dugme: function (is) {
    const s = this.st;
    if (is === 'basla') return this.basla();
    if (is === 'gecmis') return this.gecmis();
    if (!s) return;
    if (is === 'onceki') this.git(s.cur - 1);
    else if (is === 'sonraki') this.git(s.cur + 1);
    else if (is === 'isaret') { s.isaret[s.cur] = !s.isaret[s.cur]; this.ciz(); }
    else if (is === 'oku') { Ses.sus(); this.oku(); }
    else if (is === 'bitir') this.bitir(false);
  },
  bitir: function (sureBitti) {
    const s = this.st; if (!s || s.bitti) return;
    const bos = s.cevap.filter(function (c) { return c < 0; }).length;
    if (!sureBitti && bos) {
      const self = this;
      if (!s.onay) { s.onay = true; $('#bls-alt').insertAdjacentHTML('afterbegin', '<p class="not bls-uyari"><b>' + bos + ' soru boş.</b> Bitirmek için "Sınavı bitir"e bir daha dokun.</p>'); setTimeout(function () { if (self.st) self.st.onay = false; }, 8000); return; }
    }
    s.bitti = true; this.dur();
    let d = 0, y = 0;
    const alan = BilsemMotor.AREAS.map(function () { return { d: 0, t: 0 }; });
    s.q.forEach(function (q, i) {
      alan[q.area].t++;
      if (s.cevap[i] < 0) return;
      if (s.cevap[i] === q.ans) { d++; alan[q.area].d++; } else y++;
    });
    const puan = blsPuan(d, y, bos), k = Kayit.al();
    k.bls = k.bls || { kez: 0, en: 0, liste: [] };
    k.bls.kez++; if (puan > k.bls.en) k.bls.en = puan;
    k.bls.liste = (k.bls.liste || []).concat([{ z: Date.now(), d: d, y: y, b: bos, p: puan, s: Ayar.bilsem().seviye }]).slice(-30);
    Kayit.yaz(k);
    this.sonuc(d, y, bos, puan, alan, sureBitti);
  },
  sonuc: function (d, y, bos, puan, alan, sureBitti) {
    const s = this.st;
    $('#bls-ust').innerHTML = '<div class="card"><h2 style="font-size:22px">' + (sureBitti ? '⏱ Süre doldu' : '🏁 Sınav bitti') + '</h2>' +
      '<div class="bls-puan"><b>' + puan + '</b><span>puan</span></div>' +
      '<div class="bls-ozet"><span class="ok">✓ ' + d + ' doğru</span><span class="no">✕ ' + y + ' yanlış</span><span>– ' + bos + ' boş</span></div></div>';
    $('#bls-alan').innerHTML = '<div class="card"><h3>Alanlara göre</h3>' + alan.map(function (a, i) {
      const p = a.t ? Math.round(a.d / a.t * 100) : 0;
      return '<div class="bls-cubuk"><span>' + BilsemMotor.AREAS[i] + '</span><i><b style="width:' + p + '%"></b></i><em>' + a.d + '/' + a.t + '</em></div>';
    }).join('') + '</div>';
    $('#bls-alt').innerHTML = '<div class="bls-dugmeler"><button class="btn go" data-bls="basla">Yeni deneme</button>' +
      '<button class="btn" data-bls="incele">Soruları incele</button><button class="btn" data-bls="cik">Ana sayfa</button></div>';
    const kar = krBul(this.kar());
    Ses.soyle((puan >= 80 ? 'Tebrikler! Çok iyi bir sonuç. ' : puan >= 50 ? 'Güzel iş! ' : 'Güzel bir deneme oldu. ') +
      d + ' doğru, ' + y + ' yanlış, ' + bos + ' boş. Puanın ' + puan + '.', null, kar.id);
  },
  incele: function (i) {
    const s = this.st; if (!s) return; s.incele = Math.max(0, Math.min(s.q.length - 1, i === undefined ? 0 : i));
    const q = s.q[s.incele], benim = s.cevap[s.incele];
    $('#bls-ust').innerHTML = '<div class="bls-serit"><span class="bls-no">İnceleme <b>' + (s.incele + 1) + '</b> / ' + s.q.length + '</span>' +
      '<span class="bls-tur">' + (BilsemMotor.TYPES[q.type] ? BilsemMotor.TYPES[q.type].n : '') + '</span></div>';
    $('#bls-alan').innerHTML = '<div class="bls-soru">' + (q.q ? '<p class="bls-metin">' + esc(q.q) + '</p>' : '') +
      (q.stem ? '<div class="bls-stem">' + q.stem + '</div>' : '') +
      '<div class="bls-siklar">' + q.opts.map(function (o, i2) {
        const cls = i2 === q.ans ? ' dogru' : (i2 === benim ? ' yanlis' : '');
        return '<div class="bls-sik' + cls + '"><span class="bls-harf">' + 'ABCD'.charAt(i2) + '</span>' + blsSikIcerik(o) + '</div>';
      }).join('') + '</div>' +
      '<p class="bls-neden"><b>' + (benim === q.ans ? '✓ Doğru' : benim < 0 ? '– Boş bıraktın' : '✕ Yanlış') + '.</b> Doğru cevap ' + 'ABCD'.charAt(q.ans) + '. ' + q.why + '</p></div>';
    $('#bls-alt').innerHTML = '<div class="bls-dugmeler">' +
      '<button class="btn kucuk" data-bls-inc="' + (s.incele - 1) + '"' + (s.incele === 0 ? ' disabled' : '') + '>← Önceki</button>' +
      '<button class="btn kucuk" data-bls-inc="' + (s.incele + 1) + '"' + (s.incele === s.q.length - 1 ? ' disabled' : '') + '>Sonraki →</button>' +
      '<button class="btn" data-bls="cik">Bitir</button></div>';
  },
  gecmis: function () {
    const l = ((Kayit.al().bls || {}).liste || []).slice().reverse();
    $('#bls-alan').innerHTML = '<div class="card"><h3>Önceki denemelerin</h3>' + (l.length ? '<table class="cizelge"><tr><th>Tarih</th><th>Puan</th><th>D</th><th>Y</th><th>B</th></tr>' +
      l.map(function (x) {
        const t = new Date(x.z);
        return '<tr><td>' + t.toLocaleDateString('tr-TR') + '</td><td><b>' + x.p + '</b></td><td>' + x.d + '</td><td>' + x.y + '</td><td>' + x.b + '</td></tr>';
      }).join('') + '</table>' : '<p class="not">Henüz deneme çözmedin.</p>') + '</div>';
    $('#bls-alt').innerHTML = '<div class="bls-dugmeler"><button class="btn go" data-bls="basla">Sınava başla</button></div>';
  },
  kur: function () {
    const self = this;
    $('#bls-geri').addEventListener('click', function () { self.dur(); anaCiz(); goster('ana'); });
    document.getElementById('v-bilsem').addEventListener('click', function (e) {
      const b = e.target.closest('[data-bls]'); if (b) { if (b.dataset.bls === 'cik') { self.dur(); self.ac(); } else if (b.dataset.bls === 'incele') self.incele(0); else self.dugme(b.dataset.bls); return; }
      const s = e.target.closest('[data-bls-sik]'); if (s) { self.sik(+s.dataset.blsSik); return; }
      const g = e.target.closest('[data-bls-git]'); if (g) { self.git(+g.dataset.blsGit); return; }
      const i = e.target.closest('[data-bls-inc]'); if (i) self.incele(+i.dataset.blsInc);
    });
  }
};
function bilsemKartCiz() {
  const el = $('#a-bilsem'); if (!el) return;
  if (!Ayar.bilsem().acik) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  const k = Kayit.al().bls || {}, a = Ayar.bilsem();
  el.innerHTML = '<div class="card bilsem-kose"><h2 style="font-size:22px">' + e3d('\u{1F9E0}', 30) + ' BİLSEM Deneme Sınavı</h2>' +
    '<p class="small">Gerçek sınav gibi süreli deneme: şekil örüntüleri, sayı dizileri, uzamsal düşünme, dikkat ve mantık.</p>' +
    '<div class="bls-karo"><button class="btn go" data-bls="basla">' + a.soru + ' soruluk denemeye başla</button>' +
    '<span class="small">' + a.dk + ' dakika' + (k.kez ? ' · en iyi puanın: ' + k.en : '') + '</span></div></div>';
}
