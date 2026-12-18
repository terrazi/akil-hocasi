/* ============================================================================================================
   ÖDÜL OYUNLARI — ortak hak sistemi, ana ekrandaki "Teneffüs Arası" (oyun bölümü) ve kart oyunlarının ortak masası.
   Dört oyun vardır: pen (Penaltı), es (Aynısını Bul), su (Resimli Sudoku), bl (Blok Patlatma).
   • Öğrenci bir testte / sınavda bir oyunun başarı yüzdesine ulaşınca o oyundan hak kazanır (yönetici her oyun için
     ayrı ayrı belirler: açık/kapalı, başarı yüzdesi, kazanılan hak sayısı).
   • Hak, oyun başlarken düşer (yarıda bırakıp baştan oynamak yeni hak kazandırmaz).
   Kart resimleri: KART_RESIM (4 x 4 döşeme), KARTLAR [{id, ad}] — tools_kart.py üretir.
   ============================================================================================================ */
const OYUN_SIRA = ['pen', 'es', 'su', 'bl', 'as', 'pi', 'yi'];
const OYUN_BILGI = {
  pen: { ad: 'Penaltı', birim: 'el', soz: 'Aslan şut çeker, kartal kaleyi korur.' },
  es: { ad: 'Aynısını Bul', birim: 'oyun', soz: 'Kartları çevir, aynı iki resmi bul.' },
  su: { ad: 'Resimli Sudoku', birim: 'oyun', soz: 'Her satırda, sütunda ve kutuda her resim bir kez.' },
  bl: { ad: 'Blok Patlatma', birim: 'bölüm', soz: 'Yan yana duran aynı resimleri patlat.' },
  as: { ad: 'Adam Asmaca', birim: 'oyun', soz: 'Harfleri bul, gizli kelimeyi çöz.' },
  pi: { ad: 'Piyano Karoları', birim: 'oyun', soz: 'Yalnız siyah karolara dokun, ezgiyi çal.' },
  yi: { ad: 'Sayı Yutan Yılan', birim: 'oyun', soz: 'Rakamları yut, hedef sayıya tam ulaş.' }
};
const OYUN_VARSAYILAN = {
  gunluk: 3, ses: true,
  pen: { acik: true, yuzde: 100, hak: 5 },
  es: { acik: true, yuzde: 100, hak: 5, kart: 32, sure: 240, tik: 100 },
  su: { acik: true, yuzde: 100, hak: 5, s4: true, s6: true, s9: true, s16: true },
  bl: { acik: true, yuzde: 100, hak: 5, boyut: 8, enaz: 2 },
  as: { acik: true, yuzde: 100, hak: 5, kelime: 5, hata: 8, ipucu: true },
  pi: { acik: true, yuzde: 100, hak: 5, karo: 50, hiz: 2 },
  yi: { acik: true, yuzde: 100, hak: 5, sure: 30, tur: 5 }
};
/* Ayarlar: eski kayıtlarda (yalnız penaltı varken) acik ve yuzde en üst düzeydeydi; penaltıya taşınır */
Ayar.oyun = function () {
  const o = this.al().oyun || {}, c = { gunluk: 'gunluk' in o ? o.gunluk : OYUN_VARSAYILAN.gunluk, ses: 'ses' in o ? o.ses : OYUN_VARSAYILAN.ses };
  OYUN_SIRA.forEach(function (k) {
    const v = OYUN_VARSAYILAN[k], s = o[k] || (k === 'pen' ? { acik: o.acik, yuzde: o.yuzde } : {}); c[k] = {};
    Object.keys(v).forEach(function (a) { c[k][a] = s[a] !== undefined ? s[a] : v[a]; });
  });
  return c;
};
/* yol: 'gunluk' | 'ses' | 'pen.yuzde' | 'es.kart' ... */
Ayar.oyunYaz = function (yol, v) {
  const o = this.al(), p = yol.split('.'); o.oyun = o.oyun || {};
  if (p.length === 1) o.oyun[yol] = v;
  else {
    if (!o.oyun.pen && ('acik' in o.oyun || 'yuzde' in o.oyun)) { o.oyun.pen = {}; ['acik', 'yuzde'].forEach(function (a) { if (a in o.oyun) { o.oyun.pen[a] = o.oyun[a]; delete o.oyun[a]; } }); }
    o.oyun[p[0]] = o.oyun[p[0]] || {}; o.oyun[p[0]][p[1]] = v;
  }
  this.yaz(o);
};

/* Kayit.oyun = { gun, bugun (o gün kazanılan ödül sayısı), hak: {pen, es, su}, ist: {oyun: {oynanan, ...}} } */
function odulKayit(k) { const o = k.oyun || (k.oyun = {}); if (!o.hak) { o.hak = { pen: o.el || 0 }; delete o.el; } OYUN_SIRA.forEach(function (x) { o.hak[x] = o.hak[x] || 0; }); o.ist = o.ist || {}; return o; }
const Odul = {
  durum: function () { const o = Kayit.al().oyun || {}, h = o.hak || { pen: o.el || 0 }, hak = {}; OYUN_SIRA.forEach(function (x) { hak[x] = h[x] || 0; }); return { hak: hak, bugun: o.gun === gunAdi() ? o.bugun || 0 : 0, ist: o.ist || {} }; },
  acik: function () { const a = Ayar.oyun(); return OYUN_SIRA.filter(function (k) { return a[k].acik; }); },
  /* Test bitti (d doğru, n soru). Dönüş: null (bütün oyunlar kapalı) | {yok, esik} | {sinir} | {kazanilan: [{oyun, hak, toplam}], kalan: [{oyun, yuzde}]} */
  kontrol: function (d, n) {
    const a = Ayar.oyun(), acik = this.acik(); if (!acik.length || !n) return null;
    const yuzde = d / n * 100, kazanan = acik.filter(function (k) { return yuzde + 1e-9 >= a[k].yuzde; });
    if (!kazanan.length) return { yok: true, esik: Math.min.apply(null, acik.map(function (k) { return a[k].yuzde; })) };
    const k = Kayit.al(), o = odulKayit(k), g = gunAdi();
    if (o.gun !== g) { o.gun = g; o.bugun = 0; }
    if (a.gunluk && o.bugun >= a.gunluk) { Kayit.yaz(k); return { sinir: true }; }
    o.bugun++; const out = kazanan.map(function (x) { o.hak[x] += a[x].hak; return { oyun: x, hak: a[x].hak, toplam: o.hak[x] }; });
    Kayit.yaz(k);
    return { kazanilan: out, kalan: acik.filter(function (x) { return kazanan.indexOf(x) < 0; }).map(function (x) { return { oyun: x, yuzde: a[x].yuzde }; }) };
  },
  harca: function (oyun) { const k = Kayit.al(), o = odulKayit(k); if (!o.hak[oyun]) return false; o.hak[oyun]--; const s = o.ist[oyun] || (o.ist[oyun] = {}); s.oynanan = (s.oynanan || 0) + 1; Kayit.yaz(k); return true; },
  /* en: yalnız büyürse yazılan değerler (ör. ulaşılan bölüm) */
  istEn: function (oyun, ad, v) { const k = Kayit.al(), o = odulKayit(k), s = o.ist[oyun] || (o.ist[oyun] = {}); if (!(s[ad] >= v)) { s[ad] = v; Kayit.yaz(k); } },
  ist: function (oyun, ekle) { const k = Kayit.al(), o = odulKayit(k), s = o.ist[oyun] || (o.ist[oyun] = {}); Object.keys(ekle).forEach(function (a) { s[a] = (s[a] || 0) + ekle[a]; }); Kayit.yaz(k); },
  esikYazi: function (oyun) { return esikSoz(Ayar.oyun()[oyun].yuzde); },
  hakYazi: function (oyun, n) { return n + ' ' + OYUN_BILGI[oyun].birim; }
};
function esikSoz(y) { return y >= 100 ? 'bütün soruları doğru cevapla' : 'en az %' + y + ' başarı göster'; }

/* ---------- kart resimleri ---------- */
(function () { const s = document.createElement('style'); s.textContent = '.kart-r{background-image:url(' + KART_RESIM + ');background-size:400% 400%;background-repeat:no-repeat}'; document.head.appendChild(s); })();
function kartYer(i) { return 'background-position:' + ((i % 4) / 3 * 100).toFixed(3) + '% ' + (Math.floor(i / 4) / 3 * 100).toFixed(3) + '%'; }
function kartHtml(i, sinif) { return '<i class="kart-r' + (sinif ? ' ' + sinif : '') + '" style="' + kartYer(i) + '"></i>'; }
function oyKaristir(l, zar) { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((zar || Math.random)() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
/* k farklı kart seçer: önce zemin rengi birbirinden farklı olanlar (az resimli tahtalarda kartlar kolay ayırt edilsin), sonra kalanlar.
   Renk aileleri kart sırasına göre: mavi, mor, yeşil, sarı, pembe, şeftali */
const KART_AILE = [[0, 12, 6], [1, 13], [2, 5, 11], [3, 9], [4, 15, 8], [7, 10, 14]];
function kartSec(k, zar) {
  const aile = oyKaristir(KART_AILE.map(function (a) { return oyKaristir(a, zar); }), zar), out = [];
  for (let tur = 0; out.length < k && tur < 3; tur++) aile.forEach(function (a) { if (a[tur] !== undefined && out.length < k) out.push(a[tur]); });
  return out;
}
function oySure(sn) { sn = Math.max(0, Math.round(sn)); return Math.floor(sn / 60) + ':' + (sn % 60 < 10 ? '0' : '') + sn % 60; }

/* ---------- ana ekrandaki "Teneffüs Arası" (oyun bölümü) ---------- */
function oyunSimge(k) {
  if (k === 'pen') return '<span class="os os-pen"><img alt="" src="' + OYUN_VERI.aslan.sevin4.u + '"><img alt="" src="' + OYUN_VERI.kartal.hazir.u + '"></span>';
  if (k === 'es') return '<span class="os os-es"><i class="es-arka-k"><b>Aynısını</b><b>Bul</b></i>' + kartHtml(1) + kartHtml(1) + '</span>';
  if (k === 'bl') return '<span class="os os-su os-bl">' + kartHtml(12) + kartHtml(12) + kartHtml(9) + kartHtml(12) + '</span>';
  if (k === 'as') return '<span class="os os-as"><i>A</i><i>S</i><i>?</i></span>';
  if (k === 'pi') return '<span class="os os-pi"><i></i><i class="siyah"></i><i></i><i class="siyah"></i></span>';
  if (k === 'yi') return '<span class="os os-yi"><i>🐍</i><b>7</b></span>';
  return '<span class="os os-su">' + kartHtml(0) + kartHtml(5) + kartHtml(6) + kartHtml(3) + '</span>';
}
function oyunKartCiz() {
  const el = $('#a-oyun'), acik = Odul.acik(); if (!acik.length) { el.hidden = true; el.innerHTML = ''; return; }
  const d = Odul.durum(); el.hidden = false;
  el.innerHTML = '<div class="card oyun-kose"><h2 style="font-size:22px">Teneffüs Arası · Oyunlar</h2><p class="small">Testlerde başarılı oldukça oyun hakkı kazanırsın.' + (ONIZLEME ? ' <b>Önizleme:</b> oyunları "Dene" ile hak harcamadan açabilirsin.' : '') + '</p><div class="oyun-izgara">' + acik.map(function (k) {
    const h = d.hak[k], b = OYUN_BILGI[k];
    return '<div class="oyun-karo' + (h ? ' acik' : '') + '" data-karo="' + k + '">' + oyunSimge(k) + '<b>' + b.ad + '</b>' +
      (h ? '<span><b>' + Odul.hakYazi(k, h) + '</b> hakkın var.</span><button class="btn go" data-oyna="' + k + '">Oyna</button>' : '<span>Bir testte ' + Odul.esikYazi(k) + '.</span>' + (ONIZLEME ? '<button class="btn sun" data-oyna-dene="' + k + '">Dene</button>' : '<span class="chip">Kilitli</span>')) + '</div>';
  }).join('') + '</div></div>';
}
function oyunAc(k, o) { Ses.sus(); if (k === 'pen') Oyun.ac(o); else if (k === 'es') EsBul.ac(o); else if (k === 'su') Sudoku.ac(o); else if (k === 'bl') BlokOyun.ac(o); else if (k === 'as') Asmaca.ac(o); else if (k === 'pi') Piyano.ac(o); else Yilan.ac(o); }

/* ---------- kart oyunlarının ortak masası (Aynısını Bul, Resimli Sudoku) ---------- */
const Masa = {
  oyun: null, geri: null,
  ac: function (oyun, geri) {
    if (this.oyun && this.oyun !== oyun && this.oyun.dur) this.oyun.dur();
    this.oyun = oyun; this.geri = geri || null; $('#v-masa').setAttribute('data-oyun', oyun.kod); $('#ms-alan').innerHTML = ''; this.ipucu(''); this.pano(''); goster('masa'); this.sesDugme();
  },
  kapat: function () { const o = this.oyun; this.oyun = null; if (o && o.dur) o.dur(); this.pano(''); if (this.geri) this.geri(); else { anaCiz(); goster('ana'); } },
  pano: function (h) { const p = $('#ms-pano'); p.hidden = !h; p.innerHTML = h ? '<div class="pencere-kutu ms-kutu">' + h + '</div>' : ''; },
  skor: function (h) { $('#ms-skor').innerHTML = h; },
  ipucu: function (h) { $('#ms-alt').innerHTML = h ? '<p>' + h + '</p>' : ''; },
  /* oyun alanına ayrılabilecek genişlik ve yükseklik */
  alan: function () { const kap = $('#v-masa .oyun-kap'); return { w: kap.clientWidth - 20, h: window.innerHeight - $('#v-masa .oyun-ust').offsetHeight - Math.max(44, $('#ms-alt').offsetHeight) - 40 }; },
  sesDugme: function () { const b = $('#ms-ses'), acik = OyunSes.acikMi(); b.setAttribute('aria-pressed', String(acik)); b.textContent = acik ? 'Ses açık' : 'Ses kapalı'; b.disabled = !Ayar.oyun().ses; },
  kur: function () {
    const self = this;
    $('#ms-geri').addEventListener('click', function () { self.kapat(); });
    $('#ms-ses').addEventListener('click', function () { OyunSes.sessiz = !OyunSes.sessiz; self.sesDugme(); });
    $('#ms-alan').addEventListener('click', function (e) { if (self.oyun && self.oyun.tikla) self.oyun.tikla(e); });
    $('#ms-pano').addEventListener('click', function (e) { const b = e.target.closest('[data-ms]'); if (!b || !self.oyun) return; if (b.dataset.ms === 'cik') self.kapat(); else self.oyun.dugme(b.dataset.ms, b); });
    window.addEventListener('resize', function () { if (st.gorunum === 'masa' && self.oyun && self.oyun.yerlestir) self.oyun.yerlestir(); });
  }
};
