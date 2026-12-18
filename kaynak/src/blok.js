/* ============================================================================================================
   BLOK PATLATMA — ödül oyunu. Tahtada (8 x 8 ya da 10 x 10) programdaki figürlerin kare resimleri durur.
   Yatay ya da dikey olarak yan yana duran aynı resimlerden en az 2 (yönetici isterse 3) tanesine dokununca grup
   patlar, üstteki bloklar aşağı düşer, yukarıdan yenileri gelir. Grup büyüdükçe puan artar (5 x adet x adet).
   Bölümler: 1. bölümde 4 resim vardır; bölüm ilerledikçe resim sayısı artar, son bölümde 16 resmin hepsi tahtadadır.
   Her bölümde BL_HAMLE hamlede hedef puana ulaşan bölümü geçer. Hedefler tools_blok_sim.js ile ölçülerek belirlenir.
   ============================================================================================================ */
/* MANTIK-BAS (tools_blok_sim.js bu bölümü ayrıca çalıştırır; DOM kullanmaz) */
const BL_HAMLE = 20;
const BL_TUR = [4, 5, 6, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];                    // bölümlere göre resim sayısı
/* yeni gelen bloğun komşusuyla aynı resim olma olasılığı (resim sayısı arttıkça tahtada patlatılacak grup kalsın diye) */
function blYakinlik(tur, enaz) {
  /* hedef: tahtadaki "yan yana aynı resim" sıklığı, m farklı resimli rastgele bir tahtadaki kadar olsun (m bölüm ilerledikçe yavaşça büyür).
     Komşudan kopyalama olasılığı q buna göre hesaplanır; q büyük tutulursa tahta tek renkli dev öbeklere döner, o yüzden üst sınırı vardır. */
  const m = 4 + (tur - 4) * (enaz >= 3 ? 0.1 : 0.28), p = 1 / m;
  return Math.max(0, Math.min(0.4, (p - 1 / tur) / (0.4 - 1 / tur)));
}
function blPuan(adet) { return 5 * adet * adet; }
function blYeniTur(g, n, c, r, tur, q, zar) {
  const km = []; if (c > 0 && g[c - 1][r]) km.push(g[c - 1][r].t); if (r > 0 && g[c][r - 1]) km.push(g[c][r - 1].t); if (c < n - 1 && g[c + 1] && g[c + 1][r]) km.push(g[c + 1][r].t);
  return km.length && zar() < q ? km[Math.floor(zar() * km.length)] : Math.floor(zar() * tur);
}
/* g[sütun][satır]; satır 0 en alttadır */
function blTahta(n, tur, q, zar) { const g = []; for (let c = 0; c < n; c++) { g.push([]); for (let r = 0; r < n; r++) g[c].push({ t: blYeniTur(g, n, c, r, tur, q, zar) }); } return g; }
function blGrup(g, n, c, r) {
  const t = g[c][r].t, gor = {}, out = [], yigin = [[c, r]]; gor[c * n + r] = 1;
  while (yigin.length) { const p = yigin.pop(); out.push(p); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { const x = p[0] + d[0], y = p[1] + d[1]; if (x >= 0 && y >= 0 && x < n && y < n && !gor[x * n + y] && g[x][y].t === t) { gor[x * n + y] = 1; yigin.push([x, y]); } }); }
  return out;
}
function blGruplar(g, n, enaz) { const gor = {}, out = []; for (let c = 0; c < n; c++) for (let r = 0; r < n; r++) { if (gor[c * n + r]) continue; const gr = blGrup(g, n, c, r); gr.forEach(function (p) { gor[p[0] * n + p[1]] = 1; }); if (gr.length >= enaz) out.push(gr); } return out; }
/* grubu siler, üsttekileri indirir, boşalan yerlere yeni blok koyar. Dönüş: yeni blokların listesi [{c, r, h}] (h: yukarıdan kaç kutu düştüğü) */
function blPatlat(g, n, grup, tur, q, zar) {
  const sil = {}; grup.forEach(function (p) { sil[p[0] * n + p[1]] = 1; }); const yeni = [];
  for (let c = 0; c < n; c++) { const kalan = []; for (let r = 0; r < n; r++) if (!sil[c * n + r]) kalan.push(g[c][r]); g[c] = kalan; }
  for (let c = 0; c < n; c++) { const eksik = n - g[c].length; for (let r = g[c].length; r < n; r++) { const b = { t: blYeniTur(g, n, c, r, tur, q, zar) }; g[c].push(b); yeni.push({ c: c, r: r, h: eksik, b: b }); } }
  return yeni;
}
/* patlatılacak grup kalmadıysa blokların resimleri karıştırılır (en az bir grup oluşana kadar) */
function blKaristir(g, n, enaz, tur, q, zar) {
  for (let d = 0; d < 60; d++) {
    const l = []; g.forEach(function (s) { s.forEach(function (b) { l.push(b.t); }); });
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(zar() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; }
    let k = 0; g.forEach(function (s) { s.forEach(function (b) { b.t = l[k++]; }); });
    if (blGruplar(g, n, enaz).length) return true;
  }
  const y = blTahta(n, tur, Math.max(q, 0.6), zar); for (let c = 0; c < n; c++) for (let r = 0; r < n; r++) g[c][r].t = y[c][r].t; return blGruplar(g, n, enaz).length > 0;
}
/* MANTIK-SON */
/* hedef puanlar: BL_HEDEF[boyut][enaz][bölüm] — tools_blok_sim.js çıktısı (rastgele oynayan ile hep en büyük grubu seçen oyuncunun arası) */
const BL_HEDEF = /*HEDEF-BAS*/{"8":{"2":[2450,2100,1700,1750,1500,1400,1200,1100,1000,900,850,800,750,750],"3":[2950,2700,2450,2400,2150,2050,1950,1800,1750,1600,1550,1550,1450,1450]},"10":{"2":[2600,2200,1900,1900,1700,1500,1350,1250,1150,1050,1000,900,850,800],"3":[3300,3350,3150,3050,2900,2650,2500,2150,2050,2000,2000,1800,1750,1750]}}/*HEDEF-SON*/;
function blHedef(boyut, enaz, bolum) { const l = (BL_HEDEF[boyut] || {})[enaz]; return l ? l[Math.min(bolum, l.length - 1)] : 600; }

const BlokOyun = {
  kod: 'bl', st: null, deneme: false, zamanlar: [], kimlik: 0,
  zar: function () { return Math.random(); },
  bekle: function (ms, fn) { const self = this, id = setTimeout(function () { self.zamanlar = self.zamanlar.filter(function (x) { return x !== id; }); fn(); }, ms / (window.__hiz || 1)); this.zamanlar.push(id); },
  dur: function () { this.zamanlar.forEach(clearTimeout); this.zamanlar = []; if (this.st) this.st.bitti = true; },
  hak: function () { return this.deneme ? 1 : Odul.durum().hak.bl; },
  bolumNo: function () { return this.deneme ? this.denemeBolum || 0 : Math.min(BL_TUR.length - 1, Odul.durum().ist.bl && Odul.durum().ist.bl.bolum || 0); },
  ac: function (o) { o = o || {}; this.dur(); this.deneme = !!o.deneme; this.denemeBolum = 0; this.st = null; Masa.ac(this, o.geri); this.giris(); },
  giris: function () {
    const a = Ayar.oyun().bl, hak = this.hak(), b = this.bolumNo(), tur = BL_TUR[b], hedef = blHedef(a.boyut, a.enaz, b);
    Masa.skor('<b>Blok Patlatma</b><span>' + (this.deneme ? 'Deneme oyunu' : hak ? hak + ' bölüm hakkın var' : 'Kilitli') + '</span>'); Masa.ipucu(''); $('#ms-alan').innerHTML = '';
    if (hak <= 0) { Masa.pano('<h2>Blok Patlatma kilitli</h2><p>Bir testte ' + Odul.esikYazi('bl') + ', ' + Odul.hakYazi('bl', a.hak) + ' kazan!</p><div class="orta"><button class="btn primary" data-ms="cik">Geri dön</button></div>'); return; }
    Masa.pano('<div class="bl-ornek">' + kartHtml(2) + kartHtml(2) + kartHtml(2) + '</div><h2>Blok Patlatma · ' + (b + 1) + '. bölüm</h2><p>Yan yana duran <b>en az ' + a.enaz + ' aynı resme</b> dokun, patlasınlar. Grup ne kadar büyükse puan o kadar çok!</p>' +
      '<p class="small">' + tur + ' farklı resim · Hedef: ' + hedef + ' puan · ' + BL_HAMLE + ' hamle</p><div class="orta"><button class="btn go" data-ms="basla">Başla</button><button class="btn" data-ms="cik">Geri dön</button></div>');
  },
  dugme: function (is) { if (is === 'basla') this.basla(); else if (is === 'giris') this.giris(); },
  basla: function () {
    if (!this.deneme && !Odul.harca('bl')) { Masa.kapat(); return; }
    const a = Ayar.oyun().bl, self = this, b = this.bolumNo(), tur = BL_TUR[b], n = a.boyut, q = blYakinlik(tur, a.enaz);
    const resim = tur >= 16 ? KARTLAR.map(function (x, i) { return i; }) : kartSec(tur, this.zar);
    const g = blTahta(n, tur, q, this.zar); if (!blGruplar(g, n, a.enaz).length) blKaristir(g, n, a.enaz, tur, q, this.zar);
    this.st = { n: n, enaz: a.enaz, bolum: b, tur: tur, q: q, resim: resim, g: g, puan: 0, hedef: blHedef(n, a.enaz, b), hamle: BL_HAMLE, kilit: false, bitti: false, sonuc: '' };
    Masa.pano(''); this.ciz(); this.skor(); Masa.ipucu('Yan yana duran aynı resimlere dokun.');
  },
  skor: function () {
    const s = this.st, oran = Math.min(100, s.puan / s.hedef * 100);
    Masa.skor('<b>' + (s.bolum + 1) + '. bölüm</b><span class="oy-tabela"><em class="ben" id="bl-puan">Puan ' + s.puan + ' / ' + s.hedef + '</em><em id="bl-hamle" class="' + (s.hamle <= 4 ? 'az' : '') + '">Hamle ' + s.hamle + '</em></span><span class="bl-cubuk"><i style="width:' + oran + '%"></i></span>');
  },
  ciz: function () {
    const s = this.st, self = this; $('#ms-alan').innerHTML = '<div class="bl-tahta" id="bl-tahta"></div>'; this.yerlestir();
    const t = $('#bl-tahta'); for (let c = 0; c < s.n; c++) for (let r = 0; r < s.n; r++) t.appendChild(self.blokEl(s.g[c][r], c, r));
  },
  blokEl: function (b, c, r) { const el = document.createElement('button'); b.id = ++this.kimlik; b.el = el; el.className = 'bl-t kart-r'; el.setAttribute('data-b', b.id); this.resimYaz(b); this.yerYaz(b, c, r); return el; },
  resimYaz: function (b) { const i = this.st.resim[b.t]; b.el.style.backgroundPosition = ((i % 4) / 3 * 100).toFixed(3) + '% ' + (Math.floor(i / 4) / 3 * 100).toFixed(3) + '%'; b.el.setAttribute('aria-label', KARTLAR[i].ad); },
  yerYaz: function (b, c, r) { b.el.style.transform = 'translate(' + c * 100 + '%, ' + (this.st.n - 1 - r) * 100 + '%)'; },
  yerlestir: function () { const s = this.st, t = $('#bl-tahta'); if (!s || !t) return; const a = Masa.alan(), S = Math.floor(Math.min(a.w, a.h, 760) / s.n) * s.n; t.style.width = S + 'px'; t.style.height = S + 'px'; t.style.setProperty('--k', S / s.n + 'px'); },
  bul: function (id) { const s = this.st; for (let c = 0; c < s.n; c++) for (let r = 0; r < s.n; r++) if (s.g[c][r].id === id) return [c, r]; return null; },
  tikla: function (e) {
    const s = this.st, el = e.target.closest('[data-b]'), self = this; if (!el || !s || s.bitti || s.kilit) return;
    const p = this.bul(+el.dataset.b); if (!p) return; const grup = blGrup(s.g, s.n, p[0], p[1]);
    if (grup.length < s.enaz) { el.classList.add('salla'); this.bekle(400, function () { el.classList.remove('salla'); }); OyunSes.olmadi(); Masa.ipucu('Bunun yanında aynı resimden ' + (s.enaz === 2 ? 'başka yok' : 'yeterince yok') + '. En az ' + s.enaz + ' aynı resim yan yana olmalı.'); return; }
    s.kilit = true; s.hamle--; const kazanc = blPuan(grup.length); s.puan += kazanc;
    /* patlama: bloklar küçülüp kaybolur, kazanılan puan grubun üzerinde belirir */
    const bloklar = grup.map(function (q) { return s.g[q[0]][q[1]]; }); bloklar.forEach(function (b) { b.el.classList.add('pat'); });
    let ox = 0, oy = 0; grup.forEach(function (q) { ox += q[0] + 0.5; oy += s.n - 1 - q[1] + 0.5; });
    const yazi = document.createElement('div'); yazi.className = 'bl-arti' + (grup.length >= 5 ? ' buyuk' : ''); yazi.textContent = '+' + kazanc; yazi.style.left = ox / grup.length / s.n * 100 + '%'; yazi.style.top = oy / grup.length / s.n * 100 + '%'; $('#bl-tahta').appendChild(yazi);
    this.bekle(800, function () { if (yazi.parentNode) yazi.parentNode.removeChild(yazi); });
    if (grup.length >= 5) OyunSes.kisa('patlat5', [[523, 0.06], [659, 0.06], [784, 0.06], [1047, 0.16]]); else OyunSes.kisa('patlat', [[440 + grup.length * 60, 0.06, 0.2, 880 + grup.length * 60]], 'sine');
    Masa.ipucu(grup.length >= 7 ? 'Muhteşem! ' + grup.length + ' blok birden: +' + kazanc : grup.length >= 5 ? 'Süper! ' + grup.length + ' blok: +' + kazanc : grup.length + ' blok patladı: +' + kazanc); this.skor();
    this.bekle(190, function () {
      bloklar.forEach(function (b) { if (b.el.parentNode) b.el.parentNode.removeChild(b.el); });
      const yeni = blPatlat(s.g, s.n, grup, s.tur, s.q, self.zar), t = $('#bl-tahta');
      /* yeni bloklar tahtanın üstünden düşer; kalanlar yeni yerlerine kayar */
      yeni.forEach(function (y) { const el2 = self.blokEl(y.b, y.c, y.r + y.h); el2.classList.add('yeni'); t.appendChild(el2); });
      void t.offsetWidth;
      for (let c = 0; c < s.n; c++) for (let r = 0; r < s.n; r++) self.yerYaz(s.g[c][r], c, r);
      self.bekle(330, function () {
        hepsi('#bl-tahta .bl-t.yeni').forEach(function (x) { x.classList.remove('yeni'); });
        if (s.puan >= s.hedef) { self.bitir(true); return; }
        if (s.hamle <= 0) { self.bitir(false); return; }
        if (!blGruplar(s.g, s.n, s.enaz).length) { blKaristir(s.g, s.n, s.enaz, s.tur, s.q, self.zar); s.g.forEach(function (sut) { sut.forEach(function (b) { self.resimYaz(b); b.el.classList.add('cevir'); }); }); self.bekle(450, function () { hepsi('#bl-tahta .bl-t.cevir').forEach(function (x) { x.classList.remove('cevir'); }); }); Masa.ipucu('Patlatılacak grup kalmadı; bloklar karıştırıldı.'); }
        s.kilit = false;
      });
    });
  },
  bitir: function (gecti) {
    const s = this.st, self = this; if (s.bitti) return; s.bitti = true; s.sonuc = gecti ? 'gecti' : 'kaldi';
    const yz = !gecti ? 0 : s.hamle >= 8 ? 3 : s.hamle >= 3 ? 2 : 1, son = s.bolum >= BL_TUR.length - 1;
    if (!this.deneme) { Odul.ist('bl', gecti ? { gecilen: 1 } : { kalinan: 1 }); if (gecti) Odul.istEn('bl', 'bolum', Math.min(BL_TUR.length - 1, s.bolum + 1)); } else if (gecti) this.denemeBolum = Math.min(BL_TUR.length - 1, s.bolum + 1);
    const hak = this.deneme ? 0 : Odul.durum().hak.bl;
    if (gecti) { $('#bl-tahta').classList.add('kutlama'); this.bekle(300, function () { OyunSes.zafer(yz); }); } else this.bekle(200, function () { OyunSes.muzik('az'); });
    Masa.ipucu(gecti ? 'Hedefe ulaştın!' : 'Hamlelerin bitti.');
    this.bekle(1200, function () {
      Masa.pano('<h2>' + (gecti ? (s.bolum + 1) + '. bölümü geçtin!' : 'Hamlelerin bitti') + '</h2>' + (gecti ? '<div class="yildiz ms-yildiz">' + yildizHtml(yz) + '</div>' : '') +
        '<p>' + (gecti ? s.puan + ' puan topladın, ' + s.hamle + ' hamlen arttı.' + (son ? ' Bütün bölümleri bitirdin; son bölümü yeniden oynayabilirsin.' : ' Sıradaki bölümde ' + BL_TUR[s.bolum + 1] + ' farklı resim var.') : s.hedef + ' puanlık hedefin ' + s.puan + ' puanına ulaştın. Büyük grupları kolla; bir dahaki sefere olacak!') + '</p>' +
        '<div class="orta">' + (self.deneme || hak > 0 ? '<button class="btn go" data-ms="giris">' + (gecti && !son ? 'Sonraki bölüm' : 'Yeniden oyna') + (self.deneme ? '' : ' (' + hak + ' hak kaldı)') + '</button>' : '') + '<button class="btn' + (self.deneme || hak > 0 ? '' : ' primary') + '" data-ms="cik">' + (self.deneme ? 'Ayarlara dön' : 'Oyun köşesine dön') + '</button></div>' +
        (self.deneme || hak > 0 ? '' : '<p class="small">Yeni bölüm için bir testte ' + Odul.esikYazi('bl') + '.</p>'));
    });
  }
};
