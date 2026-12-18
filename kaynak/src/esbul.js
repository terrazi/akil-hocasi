/* ============================================================================================================
   EŞİNİ BUL — ödül oyunu. Programdaki 16 figürün resmi ikişer tane; kartlar karışık ve kapalı dizilir, arkalarında
   "Aynısını Bul" yazar (17.12 kullanıcı isteği: oyunun adı da "Aynısını Bul" oldu). Öğrenci kartları dokunarak açar; aynı iki resim açılırsa kartlar açık kalır.
   Süre ve tıklama hakkı (çevrilen kart sayısı) bitmeden bütün eşleri bulan kazanır. Kart sayısı, süre ve tıklama
   hakkını yönetici belirler (Ayar.oyun().es: kart 16/24/32, sure saniye (0 = sınırsız), tik (0 = sınırsız)).
   ============================================================================================================ */
OyunSes.kisa = function (ad, notalar, dalga) { const c = this.hazir(ad); if (!c) return; let t = c.currentTime + 0.01; const self = this; notalar.forEach(function (n) { self.nota(t, n[0], n[1] * 1.5, n[2] || 0.2, dalga || 'triangle', n[3]); t += n[1]; }); };
OyunSes.cevir = function () { this.kisa('cevir', [[620, 0.05, 0.12, 880]], 'sine'); };
OyunSes.eslesti = function () { this.kisa('eslesti', [[659, 0.1], [988, 0.22]]); };
OyunSes.olmadi = function () { this.kisa('olmadi', [[262, 0.09, 0.14], [208, 0.16, 0.14]], 'sine'); };
OyunSes.koydu = function () { this.kisa('koydu', [[523, 0.07, 0.16], [784, 0.12, 0.16]]); };
OyunSes.zafer = function (yz) { const c = this.hazir('zafer'); if (!c) return; this.muzik(yz >= 3 ? 'iyi' : 'orta'); this.alkis(c.currentTime + 0.25, yz >= 3 ? 2.4 : 1.4, 0.3); };

const EsBul = {
  kod: 'es', st: null, deneme: false, sayac: null, zamanlar: [],
  zar: function () { return Math.random(); },
  bekle: function (ms, fn) { const self = this, id = setTimeout(function () { self.zamanlar = self.zamanlar.filter(function (x) { return x !== id; }); fn(); }, ms / (window.__hiz || 1)); this.zamanlar.push(id); },
  dur: function () { clearInterval(this.sayac); this.sayac = null; this.zamanlar.forEach(clearTimeout); this.zamanlar = []; if (this.st) this.st.bitti = true; },
  hak: function () { return this.deneme ? 1 : Odul.durum().hak.es; },
  ac: function (o) { o = o || {}; this.dur(); this.deneme = !!o.deneme; this.st = null; Masa.ac(this, o.geri); this.giris(); },
  kosul: function (a) { return [a.sure ? 'Süre: ' + oySure(a.sure) : '', a.tik ? 'Tıklama hakkı: ' + a.tik : ''].filter(Boolean).join(' · ') || 'Süre ve tıklama sınırı yok'; },
  giris: function () {
    const a = Ayar.oyun().es, hak = this.hak();
    Masa.skor('<b>Aynısını Bul</b><span>' + (this.deneme ? 'Deneme oyunu' : hak ? hak + ' oyun hakkın var' : 'Kilitli') + '</span>'); Masa.ipucu('');
    this.diz(null, a.kart);
    if (hak <= 0) { Masa.pano('<h2>Aynısını Bul kilitli</h2><p>Bir testte ' + Odul.esikYazi('es') + ', ' + Odul.hakYazi('es', a.hak) + ' kazan!</p><div class="orta"><button class="btn primary" data-ms="cik">Geri dön</button></div>'); return; }
    Masa.pano('<div class="es-ornek"><i class="es-arka-k"><b>Aynısını</b><b>Bul</b></i>' + kartHtml(4) + kartHtml(4) + '</div><h2>Aynısını Bul</h2><p>' + a.kart + ' kartın arkasında ' + a.kart / 2 + ' resim ikişer tane saklı. Kartlara dokunarak çevir, aynı iki resmi bul.</p>' +
      '<p class="small">' + this.kosul(a) + '</p><div class="orta"><button class="btn go" data-ms="basla">Başla</button><button class="btn" data-ms="cik">Geri dön</button></div>');
  },
  dugme: function (is) { if (is === 'basla') this.basla(); else if (is === 'giris') this.giris(); },
  basla: function () {
    if (!this.deneme && !Odul.harca('es')) { Masa.kapat(); return; }
    const a = Ayar.oyun().es, n = a.kart / 2, self = this, resimler = oyKaristir(KARTLAR.map(function (x, i) { return i; }), this.zar).slice(0, n);
    this.st = { kart: oyKaristir(resimler.concat(resimler), this.zar), n: n, acik: [], bulundu: {}, cift: 0, tik: 0, sinir: a.tik, sure: a.sure, bas: Date.now(), kilit: false, bitti: false, sonuc: '' };
    Masa.pano(''); this.diz(this.st.kart, a.kart); this.skor(); Masa.ipucu('Bir karta dokun, sonra aynısını ara.');
    clearInterval(this.sayac); this.sayac = setInterval(function () { self.tik(); }, 250);
  },
  gecen: function () { return (Date.now() - this.st.bas) / 1000; },
  tik: function () {
    const s = this.st; if (!s || s.bitti) return; this.skor();
    if (s.sure && this.gecen() >= s.sure) this.bitir('sure');
  },
  skor: function () {
    const s = this.st, kalan = s.sure ? Math.max(0, s.sure - this.gecen()) : this.gecen();
    Masa.skor('<b>Aynısını Bul</b><span class="oy-tabela"><em class="' + (s.sure && kalan <= 15 ? 'az' : '') + '" id="es-sure">' + (s.sure ? 'Süre ' : 'Geçen ') + oySure(kalan) + '</em><em class="' + (s.sinir && s.sinir - s.tik <= 10 ? 'az' : '') + '" id="es-tik">Tıklama ' + s.tik + (s.sinir ? ' / ' + s.sinir : '') + '</em><em class="ben" id="es-cift">Çift ' + s.cift + ' / ' + s.n + '</em></span>');
  },
  /* kartları dizer; kart: resim sıraları (null: yalnız kapalı kartlar, oyun başlamadan önce) */
  diz: function (kart, adet) {
    const self = this; this.adet = adet;
    $('#ms-alan').innerHTML = '<div class="es-izgara" id="es-izgara">' + Array.apply(null, Array(adet)).map(function (x, i) {
      return '<button class="es-kart" data-k="' + i + '" aria-label="Kapalı kart"' + (kart ? '' : ' disabled') + '><span class="es-ic"><span class="es-arka"><b>Aynısını</b><b>Bul</b></span>' + (kart ? '<span class="es-on kart-r" style="' + kartYer(kart[i]) + '"></span>' : '') + '</span></button>';
    }).join('') + '</div>'; this.yerlestir();
  },
  /* ekrana en büyük kartların sığdığı sütun sayısını seçer */
  yerlestir: function () {
    const iz = $('#es-izgara'); if (!iz) return; const a = Masa.alan(), n = this.adet, ara = n > 24 ? 8 : 10; let en = 0, sut = 4;
    for (let c = 2; c <= n; c++) { if (n % c) continue; const r = n / c, k = Math.min((a.w - ara * (c - 1)) / c, (a.h - ara * (r - 1)) / r); if (k > en) { en = k; sut = c; } }
    en = Math.floor(Math.min(en, 190)); iz.style.setProperty('--k', en + 'px'); iz.style.gridTemplateColumns = 'repeat(' + sut + ', ' + en + 'px)'; iz.style.gap = ara + 'px'; this.sutun = sut;
  },
  kartEl: function (i) { return $('#es-izgara [data-k="' + i + '"]'); },
  tikla: function (e) {
    const b = e.target.closest('[data-k]'), s = this.st; if (!b || !s || s.bitti || s.kilit) return;
    const i = +b.dataset.k, self = this; if (s.bulundu[i] || s.acik.indexOf(i) >= 0) return;
    s.tik++; s.acik.push(i); b.classList.add('acik'); b.setAttribute('aria-label', KARTLAR[s.kart[i]].ad); OyunSes.cevir(); this.skor();
    if (s.acik.length < 2) return;
    const a = s.acik[0], c = s.acik[1];
    if (s.kart[a] === s.kart[c]) {
      s.acik = []; s.bulundu[a] = s.bulundu[c] = 1; s.cift++; this.skor();
      this.bekle(260, function () { [a, c].forEach(function (x) { const el = self.kartEl(x); if (el) { el.classList.add('bulundu'); el.disabled = true; } }); OyunSes.eslesti(); });
      Masa.ipucu('Buldun: ' + KARTLAR[s.kart[a]].ad + '!');
      if (s.cift === s.n) { this.bitir('kazandi'); return; }
      if (s.sinir && s.tik >= s.sinir) this.bitir('tik');
    } else {
      s.kilit = true; this.bekle(330, function () { OyunSes.olmadi(); });
      this.bekle(950, function () { [a, c].forEach(function (x) { const el = self.kartEl(x); if (el) { el.classList.remove('acik'); el.setAttribute('aria-label', 'Kapalı kart'); } }); s.acik = []; s.kilit = false; if (s.sinir && s.tik >= s.sinir && !s.bitti) self.bitir('tik'); });
    }
  },
  bitir: function (sonuc) {
    const s = this.st, self = this; if (s.bitti) return; s.bitti = true; s.sonuc = sonuc; clearInterval(this.sayac); this.sayac = null; s.gecen = Math.round(this.gecen());
    const kazandi = sonuc === 'kazandi', yz = !kazandi ? 0 : s.tik <= s.n * 3.2 ? 3 : s.tik <= s.n * 4.4 ? 2 : 1, hak = this.deneme ? 0 : Odul.durum().hak.es;
    if (!this.deneme) Odul.ist('es', kazandi ? { kazanilan: 1 } : { kaybedilen: 1 });
    if (kazandi) { this.bekle(500, function () { OyunSes.zafer(yz); }); $('#es-izgara').classList.add('kutlama'); }
    else { this.bekle(200, function () { OyunSes.muzik('az'); }); hepsi('#es-izgara .es-kart').forEach(function (el) { el.classList.add('acik'); el.disabled = true; }); }   // kalan kartlar gösterilir
    Masa.ipucu(kazandi ? 'Bütün çiftleri buldun!' : sonuc === 'sure' ? 'Süre doldu.' : 'Tıklama hakkın bitti.');
    this.bekle(kazandi ? 1300 : 2200, function () {
      Masa.pano('<h2>' + (kazandi ? 'Tebrikler, kazandın!' : sonuc === 'sure' ? 'Süre doldu' : 'Tıklama hakkın bitti') + '</h2>' + (kazandi ? '<div class="yildiz ms-yildiz">' + yildizHtml(yz) + '</div>' : '') +
        '<p>' + (kazandi ? s.n + ' çiftin hepsini ' + oySure(s.gecen) + ' sürede, ' + s.tik + ' tıklamayla buldun.' : s.n + ' çiftten ' + s.cift + ' tanesini buldun. Kartların yerini aklında tutmaya çalış; bir dahaki sefere olacak!') + '</p>' +
        '<div class="orta">' + (self.deneme || hak > 0 ? '<button class="btn go" data-ms="giris">' + (self.deneme ? 'Yeniden dene' : 'Yeniden oyna (' + hak + ' hak kaldı)') + '</button>' : '') + '<button class="btn' + (self.deneme || hak > 0 ? '' : ' primary') + '" data-ms="cik">' + (self.deneme ? 'Ayarlara dön' : 'Oyun köşesine dön') + '</button></div>' +
        (self.deneme || hak > 0 ? '' : '<p class="small">Yeni oyun için bir testte ' + Odul.esikYazi('es') + '.</p>'));
    });
  }
};
