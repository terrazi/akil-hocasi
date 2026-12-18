/* ============================================================================================================
   BULMACALAR — Teneffüs Arası eğlence köşesinin kare bulmaca bölümü. 100 tematik bulmaca vardır (bulmaca.js
   üretir). Kutucuklar rengârenktir; soldan sağa ve yukarıdan aşağı tanımlar listelenir. Çocuk bir kutuya dokunur,
   harf tuşlarına basarak doldurur. "Kontrol et" yanlışları gösterir, "Harf ver" bir harf açar.
   ============================================================================================================ */
const BU_RENK = ['#D9E8FF', '#FFE4C7', '#D3F4E4', '#EEE8FF', '#FFF3C4', '#FFE1EC', '#D7F3FA', '#E6F6D5'];
const BuOyun = {
  kod: 'bu', st: null, liste: true,
  ac: function () { this.st = null; this.liste = true; Masa.ac(this, null); this.listeCiz(); },
  dur: function () { },
  listeCiz: function () {
    this.liste = true; this.st = null; Masa.pano(''); Masa.ipucu('Bir bulmaca seç.');
    Masa.skor('<b>🧠 Bulmacalar</b><span>' + BULMACA.length + ' bulmaca</span>');
    const bit = (Kayit.al().bulmaca || {});
    $('#ms-alan').innerHTML = '<div class="bu-liste">' + BULMACA.map(function (b, i) {
      return '<button class="bu-karo' + (bit[i] ? ' bitti' : '') + '" data-bu-ac="' + i + '" style="--kz:' + BU_RENK[i % BU_RENK.length] + '"><b>' + (i + 1) + '</b><span>' + esc(b.ad) + '</span>' + (bit[i] ? '<i>✓</i>' : '') + '</button>';
    }).join('') + '</div>';
  },
  bulmacaAc: function (i) {
    const b = bmBulmaca(i); if (!b) return;
    const dolu = []; for (let y = 0; y < b.boy; y++) { dolu.push([]); for (let x = 0; x < b.en; x++) dolu[y].push(''); }
    this.st = { no: i, b: b, dolu: dolu, sec: null, yon: 0, kontrol: false, ipucu: 0, bitti: false };
    this.liste = false;
    const ilk = b.soldan[0] || b.yukaridan[0]; if (ilk) { this.st.sec = { r: ilk.r, c: ilk.c }; this.st.yon = b.soldan[0] ? 0 : 1; }
    Masa.pano(''); this.ciz(); Masa.ipucu('Bir kutuya dokun, sonra harf tuşlarına bas.');
  },
  skor: function () {
    const s = this.st, t = s.b.kelimeler.length, d = s.b.kelimeler.filter(function (k) { return BuOyun.kelimeDogru(k); }).length;
    Masa.skor('<b>' + esc(s.b.ad) + '</b><span>' + d + ' / ' + t + ' kelime · ' + s.b.en + '×' + s.b.boy + '</span>');
  },
  kelimeDogru: function (k) {
    const s = BuOyun.st;
    for (let i = 0; i < k.s.length; i++) { const r = k.r + (k.yon ? i : 0), c = k.c + (k.yon ? 0 : i); if (s.dolu[r][c] !== k.s[i]) return false; }
    return true;
  },
  kelimeKutu: function () {                                           /* seçili kutudan geçen, o yöndeki kelime */
    const s = this.st; if (!s.sec) return null;
    return s.b.kelimeler.filter(function (k) {
      if (k.yon !== s.yon) return false;
      return k.yon ? (k.c === s.sec.c && s.sec.r >= k.r && s.sec.r < k.r + k.s.length) : (k.r === s.sec.r && s.sec.c >= k.c && s.sec.c < k.c + k.s.length);
    })[0] || null;
  },
  sec: function (r, c) {
    const s = this.st; if (!s.b.g[r][c]) return;
    if (s.sec && s.sec.r === r && s.sec.c === c) s.yon = s.yon ? 0 : 1;
    s.sec = { r: r, c: c };
    if (!this.kelimeKutu()) s.yon = s.yon ? 0 : 1;
    this.ciz();
  },
  harf: function (h) {
    const s = this.st; if (!s || !s.sec || s.bitti) return;
    s.dolu[s.sec.r][s.sec.c] = h; s.kontrol = false;
    OyunSes.kisa('bu-h', [[520, 0.05, 0.14]]);
    this.ilerle(1); this.ciz(); this.bitirKontrol();
  },
  sil: function () {
    const s = this.st; if (!s || !s.sec || s.bitti) return;
    if (s.dolu[s.sec.r][s.sec.c]) s.dolu[s.sec.r][s.sec.c] = ''; else { this.ilerle(-1); s.dolu[s.sec.r][s.sec.c] = ''; }
    s.kontrol = false; this.ciz();
  },
  ilerle: function (d) {
    const s = this.st, r = s.sec.r + (s.yon ? d : 0), c = s.sec.c + (s.yon ? 0 : d);
    if (r >= 0 && c >= 0 && r < s.b.boy && c < s.b.en && s.b.g[r][c]) s.sec = { r: r, c: c };
  },
  ipucuVer: function () {
    const s = this.st, bos = [];
    for (let y = 0; y < s.b.boy; y++) for (let x = 0; x < s.b.en; x++) if (s.b.g[y][x] && s.dolu[y][x] !== s.b.g[y][x]) bos.push([y, x]);
    if (!bos.length) return;
    const p = s.sec && s.b.g[s.sec.r][s.sec.c] && s.dolu[s.sec.r][s.sec.c] !== s.b.g[s.sec.r][s.sec.c] ? [s.sec.r, s.sec.c] : bos[Math.floor(Math.random() * bos.length)];
    s.dolu[p[0]][p[1]] = s.b.g[p[0]][p[1]]; s.ipucu++; OyunSes.kisa('bu-ip', [[660, 0.07, 0.2], [880, 0.09, 0.18]]);
    this.ciz(); this.bitirKontrol();
  },
  bitirKontrol: function () {
    const s = this.st;
    for (let y = 0; y < s.b.boy; y++) for (let x = 0; x < s.b.en; x++) if (s.b.g[y][x] && s.dolu[y][x] !== s.b.g[y][x]) return;
    s.bitti = true; OyunSes.kisa('bu-ok', [[523, .1], [659, .1], [784, .1], [1047, .22]]);
    const k = Kayit.al(); k.bulmaca = k.bulmaca || {}; k.bulmaca[s.no] = 1; Kayit.yaz(k);
    this.ciz();
    Masa.pano('<h2>🎉 Bulmacayı bitirdin!</h2><p><b>' + esc(s.b.ad) + '</b> · ' + s.b.kelimeler.length + ' kelime' + (s.ipucu ? ' · ' + s.ipucu + ' harf ipucu aldın' : '') + '</p>' +
      '<div class="orta"><button class="btn go" data-ms="sonraki">Sonraki bulmaca</button><button class="btn" data-ms="liste">Bulmaca listesi</button></div>');
  },
  dugme: function (is) {
    if (is === 'liste') this.listeCiz();
    else if (is === 'sonraki') { Masa.pano(''); this.bulmacaAc((this.st.no + 1) % BULMACA.length); }
    else if (is === 'ipucu') this.ipucuVer();
    else if (is === 'kontrol') { this.st.kontrol = true; this.ciz(); }
    else if (is === 'temizle') { const s = this.st; s.dolu = s.dolu.map(function (r) { return r.map(function () { return ''; }); }); s.kontrol = false; this.ciz(); }
  },
  ciz: function () {
    const s = this.st; if (!s) return;
    const b = s.b, al = Masa.alan(), h = Math.max(22, Math.min(Math.floor((Math.min(al.w, 620) - 10) / b.en), Math.floor((al.h - 230) / b.boy), 46));
    let g = '<div class="bu-izgara" style="width:' + (h * b.en) + 'px;height:' + (h * b.boy) + 'px">';
    const se = this.kelimeKutu();
    for (let y = 0; y < b.boy; y++) for (let x = 0; x < b.en; x++) {
      if (!b.g[y][x]) { g += '<span class="bu-kara" style="left:' + (x * h) + 'px;top:' + (y * h) + 'px;width:' + h + 'px;height:' + h + 'px"></span>'; continue; }
      const secili = s.sec && s.sec.r === y && s.sec.c === x;
      const kelimede = se && (se.yon ? (se.c === x && y >= se.r && y < se.r + se.s.length) : (se.r === y && x >= se.c && x < se.c + se.s.length));
      const v = s.dolu[y][x], yanlis = s.kontrol && v && v !== b.g[y][x];
      g += '<span class="bu-kutu' + (secili ? ' secili' : '') + (kelimede ? ' yolda' : '') + (yanlis ? ' yanlis' : '') + (s.bitti ? ' bitti' : '') + '" data-bu-r="' + y + '" data-bu-c="' + x + '"' +
        ' style="left:' + (x * h) + 'px;top:' + (y * h) + 'px;width:' + h + 'px;height:' + h + 'px;--kz:' + BU_RENK[(y * 3 + x * 5) % BU_RENK.length] + ';font-size:' + Math.round(h * 0.56) + 'px">' +
        (b.numara[y][x] ? '<i style="font-size:' + Math.round(h * 0.3) + 'px">' + b.numara[y][x] + '</i>' : '') + (v || '') + '</span>';
    }
    g += '</div>';
    const tanim = function (baslik, liste) {
      return '<div class="bu-tanim"><h4>' + baslik + '</h4><ol>' + liste.map(function (k) {
        const d = BuOyun.kelimeDogru(k), sec = se === k;
        return '<li class="' + (d ? 'tamam' : '') + (sec ? ' secili' : '') + '" data-bu-git="' + k.r + ',' + k.c + ',' + k.yon + '"><b>' + k.no + '.</b> ' + esc(k.t) + ' <span>(' + k.s.length + ')</span></li>';
      }).join('') + '</ol></div>';
    };
    const tuslar = AS_ALFABE.map(function (x) { return '<button class="bu-tus" data-bu-harf="' + x + '">' + x + '</button>'; }).join('') + '<button class="bu-tus genis" data-bu-harf="sil">⌫ Sil</button>';
    $('#ms-alan').innerHTML = '<div class="bu-kap"><div class="bu-sol">' + g +
      '<div class="bu-dugmeler"><button class="btn kucuk" data-ms-ic="kontrol">Kontrol et</button><button class="btn kucuk sun" data-ms-ic="ipucu">Harf ver</button><button class="btn kucuk" data-ms-ic="temizle">Temizle</button><button class="btn kucuk" data-ms-ic="liste">Liste</button></div>' +
      '<div class="bu-tuslar">' + tuslar + '</div></div>' +
      '<div class="bu-sag">' + tanim('Soldan sağa', b.soldan) + tanim('Yukarıdan aşağı', b.yukaridan) + '</div></div>';
    this.skor();
  },
  yerlestir: function () { if (!this.liste && this.st) this.ciz(); },
  tikla: function (e) {
    const a = e.target.closest('[data-bu-ac]'); if (a) { this.bulmacaAc(parseInt(a.dataset.buAc, 10)); return; }
    const d = e.target.closest('[data-ms-ic]'); if (d) { this.dugme(d.dataset.msIc); return; }
    const h = e.target.closest('[data-bu-harf]'); if (h) { if (h.dataset.buHarf === 'sil') this.sil(); else this.harf(h.dataset.buHarf); return; }
    const k = e.target.closest('[data-bu-r]'); if (k) { this.sec(parseInt(k.dataset.buR, 10), parseInt(k.dataset.buC, 10)); return; }
    const t = e.target.closest('[data-bu-git]'); if (t) { const p = t.dataset.buGit.split(','); this.st.sec = { r: +p[0], c: +p[1] }; this.st.yon = +p[2]; this.ciz(); }
  }
};
