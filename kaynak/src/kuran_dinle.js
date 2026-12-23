/* ============================================================================================================
   KUR'AN DİNLE — 114 sûrenin tamamı, tek kâri kaydı (Al-Qari'a Yassen; ses kaynağı mp3quran.net).
   • Kayıtlar uygulamanın içindedir (kuran/001.mp3 … kuran/114.mp3; boyut için tek kanallı, 32 kb/sn); internet gerekmez.
   • Liste, oynat/duraklat, 10 sn ileri-geri, sûre atlama, sarma çubuğu, hız ve "sıradaki sûreye geç" vardır.
   • Âyet sayıları standart Hafs sayımıdır (toplam 6236).
   ============================================================================================================ */
const KD_SURE = [["Fâtiha",7],["Bakara",286],["Âl-i İmrân",200],["Nisâ",176],["Mâide",120],["En'âm",165],["A'râf",206],["Enfâl",75],["Tevbe",129],["Yûnus",109],["Hûd",123],["Yûsuf",111],["Ra'd",43],["İbrâhîm",52],["Hicr",99],["Nahl",128],["İsrâ",111],["Kehf",110],["Meryem",98],["Tâhâ",135],["Enbiyâ",112],["Hac",78],["Mü'minûn",118],["Nûr",64],["Furkân",77],["Şuarâ",227],["Neml",93],["Kasas",88],["Ankebût",69],["Rûm",60],["Lokmân",34],["Secde",30],["Ahzâb",73],["Sebe'",54],["Fâtır",45],["Yâsîn",83],["Sâffât",182],["Sâd",88],["Zümer",75],["Mü'min",85],["Fussilet",54],["Şûrâ",53],["Zuhruf",89],["Duhân",59],["Câsiye",37],["Ahkâf",35],["Muhammed",38],["Fetih",29],["Hucurât",18],["Kâf",45],["Zâriyât",60],["Tûr",49],["Necm",62],["Kamer",55],["Rahmân",78],["Vâkıa",96],["Hadîd",29],["Mücâdele",22],["Haşr",24],["Mümtehine",13],["Saf",14],["Cuma",11],["Münâfikûn",11],["Teğâbün",18],["Talâk",12],["Tahrîm",12],["Mülk",30],["Kalem",52],["Hâkka",52],["Meâric",44],["Nûh",28],["Cin",28],["Müzzemmil",20],["Müddessir",56],["Kıyâme",40],["İnsân",31],["Mürselât",50],["Nebe'",40],["Nâziât",46],["Abese",42],["Tekvîr",29],["İnfitâr",19],["Mutaffifîn",36],["İnşikâk",25],["Bürûc",22],["Târık",17],["A'lâ",19],["Gâşiye",26],["Fecr",30],["Beled",20],["Şems",15],["Leyl",21],["Duhâ",11],["İnşirâh",8],["Tîn",8],["Alak",19],["Kadir",5],["Beyyine",8],["Zilzâl",8],["Âdiyât",11],["Kâria",11],["Tekâsür",8],["Asr",3],["Hümeze",9],["Fîl",5],["Kureyş",4],["Mâûn",7],["Kevser",3],["Kâfirûn",6],["Nasr",3],["Tebbet",5],["İhlâs",4],["Felak",5],["Nâs",6]];

const KD_HIZLAR = [0.8, 1, 1.25, 1.5];
/* Âyet metni: Arapça (Uthmani), Türkçe okunuş ve üç meâl; sûre başına tembel yüklenen dosyalar (kuran/ayet/NNN.js → KD_AYET[n]).
   bl/bh: her âyetin başlangıcının en erken, bitişinin en geç olası anı (saniye×10). Hizalama ses zarfından hesaplanır;
   sınır belirsizse süre aralığı genişler ve o aralıkta ilgili iki (ya da daha çok) âyet birlikte vurgulanır. */
const KD_AYET = {}; window.KD_AYET = KD_AYET;   /* veri dosyaları (kuran/ayet/NNN.js) bu nesneyi doldurur */
const KD_VERS = { 7: 1, 26: 1 };   /* bu iki sûrenin kaydı Verş okuyuşudur (diğerleri Hafs) */
const KD_MEAL = [['dv', 'Diyanet Vakfı'], ['di', 'Diyanet İşleri'], ['eh', 'Elmalılı Hamdi Yazır']];
const KD_BESMELE = ['بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ', 'Bismillâhir-rahmânir-rahîm', 'Rahman ve Rahim olan Allah\u2019ın adıyla'];
function kdNo(n) { return ('00' + n).slice(-3); }
function kdSure(n) { return KD_SURE[n - 1] || ['', 0]; }
function kdSaat(sn) {
  if (!isFinite(sn) || sn < 0) sn = 0;
  sn = Math.floor(sn); const s = sn % 60, d = Math.floor(sn / 60) % 60, h = Math.floor(sn / 3600);
  return (h ? h + ':' + ('0' + d).slice(-2) : d) + ':' + ('0' + s).slice(-2);
}
const KuranDinle = {
  a: null, no: 0, hizNo: 1, sonraki: true, hata: false, gor: 'ayet', mealNo: 0, yuk: {}, imza: '',
  liste: function () {
    Kuran.mod = 'dinle'; Kuran.st = null; Kuran.gos = null; this.mealYukle();
    $('#ko-ust').innerHTML = '<div class="card"><h2 style="font-size:22px">' + e3d('\u{1F3A7}', 30) + ' Kur\u2019an Dinle</h2>' +
      '<p class="small">Bir sûreye dokun, kâriden dinle. Kayıtlar uygulamanın içindedir; internet gerekmez. Okuyan: Al-Qari\u2019a Yassen (kaynak: mp3quran.net).</p>' +
      '<p class="small ko-not">Uzun sûreler uzun sürer; istediğin yere sarma çubuğundan gidebilirsin.</p></div>';
    $('#ko-alan').innerHTML = '<div class="kd-liste">' + KD_SURE.map(function (s, i) {
      return '<button class="kd-sure' + (i + 1 === KuranDinle.no ? ' kd-calan' : '') + '" data-kd="cal" data-kd-no="' + (i + 1) + '" aria-label="' + (i + 1) + '. ' + esc(s[0]) + ' Sûresi">' +
        '<i>' + (i + 1) + '</i><b>' + esc(s[0]) + '</b><span>' + s[1] + ' âyet</span></button>';
    }).join('') + '</div>';
    this.cubuk();
  },
  cubuk: function () {
    const self = this;
    const alt = $('#ko-alt'); if (alt) alt.classList.add('kd-sabit');
    $('#ko-alt').innerHTML = '<div class="kd-cubuk" id="kd-cubuk">' +
      '<div class="kd-ayetkutu" id="kd-ayetkutu" hidden></div>' +
      '<div class="kd-dugmeler kd-metin" id="kd-metin" hidden>' +
        '<button class="btn" data-kd="gor" id="kd-gor"></button>' +
        '<button class="btn" data-kd="meal" id="kd-meal"></button></div>' +
      '<div class="kd-baslik" id="kd-baslik">Bir sûre seç</div>' +
      '<div class="kd-sarma"><span id="kd-gecen">0:00</span><input id="kd-sar" type="range" min="0" max="1000" step="1" value="0" aria-label="Sarma çubuğu"><span id="kd-toplam">0:00</span></div>' +
      '<div class="kd-dugmeler">' +
        '<button class="btn" data-kd="onceki" aria-label="Önceki sûre">⏮</button>' +
        '<button class="btn" data-kd="geri" aria-label="10 saniye geri">−10 sn</button>' +
        '<button class="btn go" data-kd="oynat" id="kd-oynat" aria-label="Oynat">▶</button>' +
        '<button class="btn" data-kd="ileri" aria-label="10 saniye ileri">+10 sn</button>' +
        '<button class="btn" data-kd="sonrakiSure" aria-label="Sonraki sûre">⏭</button></div>' +
      '<div class="kd-dugmeler kd-alt">' +
        '<button class="btn" data-kd="hiz" id="kd-hiz">Hız ' + KD_HIZLAR[this.hizNo] + '×</button>' +
        '<button class="btn" data-kd="otomatik" id="kd-oto" aria-pressed="' + this.sonraki + '">' + (this.sonraki ? 'Sıradaki sûreye geç: açık' : 'Sıradaki sûreye geç: kapalı') + '</button>' +
        '<button class="btn" data-ko-geri="1">← Bölümler</button></div></div>';
    const kut = $('#kd-ayetkutu');
    if (kut) {
      const elle = function () { kut.dataset.elle = '1'; clearTimeout(self.elT); self.elT = setTimeout(function () { delete kut.dataset.elle; }, 6000); };
      kut.addEventListener('wheel', elle, { passive: true }); kut.addEventListener('touchstart', elle, { passive: true });
    }
    const sar = $('#kd-sar');
    if (sar) {
      sar.addEventListener('input', function () {
        const a = self.a; if (a && isFinite(a.duration) && a.duration > 0) a.currentTime = a.duration * (+sar.value / 1000);
        self.guncelle(true);
      });
    }
    this.guncelle();
  },
  guncelle: function (surukleniyor) {
    const a = this.a, kb = $('#ko-kari');
    if (kb) { const cal = !!a && this.tek && !a.paused && !a.ended; kb.textContent = cal ? '⏸ Kâriyi duraklat' : '🎧 Kâriden dinle'; kb.setAttribute('aria-pressed', cal); }
    const b = $('#kd-baslik'); if (!b) return;
    const ok = $('#kd-oynat'), gec = $('#kd-gecen'), top = $('#kd-toplam'), sar = $('#kd-sar');
    if (!this.no) { b.textContent = 'Bir sûre seç'; return; }
    const s = kdSure(this.no);
    b.textContent = this.no + '. ' + s[0] + ' Sûresi · ' + s[1] + ' âyet' + (KD_VERS[this.no] ? ' · Verş okuyuşu' : '') + (this.hata ? ' · ses dosyası açılamadı' : '');
    const dur = a && isFinite(a.duration) ? a.duration : 0, cur = a ? a.currentTime : 0;
    if (gec) gec.textContent = kdSaat(cur);
    if (top) top.textContent = kdSaat(dur);
    if (sar && !surukleniyor && dur > 0) sar.value = Math.round(cur / dur * 1000);
    if (ok) { const cal = !!a && !a.paused && !a.ended; ok.textContent = cal ? '⏸' : '▶'; ok.setAttribute('aria-label', cal ? 'Duraklat' : 'Oynat'); }
    Array.prototype.forEach.call(document.querySelectorAll('.kd-sure'), function (e) { e.classList.toggle('kd-calan', +e.dataset.kdNo === KuranDinle.no); });
    this.metin();
  },
  cal: function (no, tek) {
    if (no < 1 || no > 114) return;
    const self = this;
    this.dur(true);
    try { Ses.sus(); } catch (e) { }
    this.no = no; this.hata = false; this.tek = !!tek; this.imza = '';
    this.ayetYukle(no);
    const a = this.a = new Audio('kuran/' + kdNo(no) + '.mp3');
    a.preload = 'auto'; a.playbackRate = KD_HIZLAR[this.hizNo];
    a.addEventListener('timeupdate', function () { if (self.a === a) self.guncelle(); });
    a.addEventListener('seeked', function () { if (self.a === a) self.guncelle(); });
    /* "timeupdate" saniyede ~4 kez gelir: âyet vurgusu sesin gerisinde kalırdı. Çalarken vurgu 100 ms'de bir yoklanır (kayıt ondalık saniye hassasiyetinde). */
    const tik = setInterval(function () { if (self.a !== a) { clearInterval(tik); return; } if (!a.paused && !a.ended) self.metin(); }, 100);
    a.addEventListener('loadedmetadata', function () { if (self.a === a) self.guncelle(); });
    a.addEventListener('play', function () { if (self.a === a) self.guncelle(); });
    a.addEventListener('pause', function () { if (self.a === a) self.guncelle(); });
    a.addEventListener('error', function () { if (self.a === a) { self.hata = true; self.guncelle(); } });
    a.addEventListener('ended', function () {
      if (self.a !== a) return;
      if (!self.tek && self.sonraki && self.no < 114) self.cal(self.no + 1); else self.guncelle();
    });
    this.guncelle();
    const p = a.play(); if (p && p.catch) p.catch(function () { if (self.a === a) { self.hata = true; self.guncelle(); } });
    const el = document.querySelector('.kd-sure[data-kd-no="' + no + '"]');
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  },
  kari: function (no) {                                             /* okuma ekranından: bu sûrenin kâri kaydı, tek sefer */
    if (this.a && this.tek && this.no === no && !this.a.ended) { if (this.a.paused) { const p = this.a.play(); if (p && p.catch) p.catch(function () { }); } else this.a.pause(); return this.guncelle(); }
    if (typeof Kuran !== 'undefined') { Kuran.dur(); if (Kuran.st) Kuran.kumanda(); }
    this.cal(no, true);
  },
  oynat: function () {
    const a = this.a; if (!a) { return this.cal(this.no || 1); }
    if (a.paused || a.ended) { if (a.ended) a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(function () { }); } else a.pause();
    this.guncelle();
  },
  atla: function (sn) { const a = this.a; if (!a || !isFinite(a.duration)) return; a.currentTime = Math.max(0, Math.min(a.duration, a.currentTime + sn)); this.guncelle(); },
  onceki: function () { if (this.a && this.a.currentTime > 3) { this.a.currentTime = 0; this.guncelle(); } else if (this.no > 1) this.cal(this.no - 1); },
  sonrakiSure: function () { if (this.no < 114) this.cal((this.no || 0) + 1); },
  hiz: function () {
    this.hizNo = (this.hizNo + 1) % KD_HIZLAR.length;
    if (this.a) this.a.playbackRate = KD_HIZLAR[this.hizNo];
    const b = $('#kd-hiz'); if (b) b.textContent = 'Hız ' + KD_HIZLAR[this.hizNo] + '×';
  },
  otomatik: function () {
    this.sonraki = !this.sonraki;
    const b = $('#kd-oto'); if (b) { b.textContent = this.sonraki ? 'Sıradaki sûreye geç: açık' : 'Sıradaki sûreye geç: kapalı'; b.setAttribute('aria-pressed', this.sonraki); }
  },
  dur: function (yeniBaslayacak) {
    const a = this.a; this.a = null; this.tek = false;
    if (a) { try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) { } }
    if (!yeniBaslayacak) { this.no = 0; this.hata = false; const alt = $('#ko-alt'); if (alt) alt.classList.remove('kd-sabit'); }
  },
  /* ---------- âyet metni paneli ---------- */
  ayetYukle: function (no) {
    const self = this;
    if (KD_AYET[no] || this.yuk[no]) return;
    this.yuk[no] = 1;
    const s = document.createElement('script');
    s.src = 'kuran/ayet/' + kdNo(no) + '.js';
    s.onload = function () { self.imza = ''; if (self.no === no) self.metin(); };
    s.onerror = function () { self.yuk[no] = 0; if (self.no === no) { self.imza = ''; self.metin(); } };
    document.head.appendChild(s);
  },
  mealKodu: function () { return KD_MEAL[this.mealNo][0]; },
  mealYukle: function () {
    let k = 'dv';
    try { k = Depo.al('kd_meal', 'dv'); } catch (e) { }
    for (let i = 0; i < KD_MEAL.length; i++) if (KD_MEAL[i][0] === k) this.mealNo = i;
  },
  etkin: function (d, t) {
    /* t anında okunuyor olabilecek âyet sıraları (0 tabanlı); [] = besmele/öncesi; null = zaman bilgisi yok */
    if (!d || !d.bl || !d.bh) return null;
    const n = d.a.length, t10 = t * 10, r = [];
    for (let i = 0; i < n; i++) if (t10 > d.bl[i] && t10 < d.bh[i]) r.push(i);
    if (!r.length) { if (t10 >= d.bh[n - 1]) r.push(n - 1); else if (t10 > d.bl[0] && !r.length) { for (let i = n - 1; i >= 0; i--) if (t10 > d.bl[i]) { r.push(i); break; } } }
    return r;
  },
  kart: function (d, i, vurgu) {
    const m = d.m[this.mealKodu()] || d.m.dv;
    return '<div class="kd-ay' + (vurgu ? ' kd-simdi' : '') + '" data-ay="' + i + '"><span class="kd-an">' + (i + 1) + '</span>' +
      '<div class="ko-ar kd-ar" lang="ar" dir="rtl">' + esc(d.a[i]) + '</div>' +
      '<div class="kd-ok">' + esc(d.o[i]) + '</div><div class="kd-ml">' + esc(m[i]) + '</div></div>';
  },
  metin: function () {
    const kutu = $('#kd-ayetkutu'), dg = $('#kd-metin'); if (!kutu || !dg) return;
    if (!this.no) { kutu.hidden = true; dg.hidden = true; return; }
    const d = KD_AYET[this.no], a = this.a, t = a ? a.currentTime : 0;
    kutu.hidden = false; dg.hidden = false;
    const gb = $('#kd-gor'), mb = $('#kd-meal');
    if (gb) gb.textContent = this.gor === 'ayet' ? 'Tüm sûreyi göster' : 'Okunan âyeti göster';
    if (mb) mb.textContent = 'Meâl: ' + KD_MEAL[this.mealNo][1];
    if (!d) { const im = 'y' + this.no + (this.yuk[this.no] ? '1' : '0'); if (this.imza !== im) { this.imza = im; kutu.innerHTML = '<div class="kd-not">' + (this.yuk[this.no] ? 'Âyet metni yükleniyor…' : 'Bu sûrenin âyet metni açılamadı.') + '</div>'; } return; }
    const et = this.etkin(d, t), n = d.a.length;
    if (this.gor === 'sure') {
      const ims = 's' + this.no + this.mealNo;
      if (this.imza.indexOf(ims + '|') !== 0) {
        let h = ''; for (let i = 0; i < n; i++) h += this.kart(d, i, false);
        kutu.innerHTML = h; this.imza = ims + '|';
      }
      const ak = (et || []).join(',');
      if (this.imza !== ims + '|' + ak) {
        this.imza = ims + '|' + ak;
        Array.prototype.forEach.call(kutu.children, function (e) { e.classList.remove('kd-simdi'); });
        let ilk = null;
        (et || []).forEach(function (i) { const e = kutu.children[i]; if (e) { e.classList.add('kd-simdi'); if (!ilk) ilk = e; } });
        if (ilk && !kutu.dataset.elle) { kutu.scrollTop = Math.max(0, ilk.offsetTop - kutu.offsetTop - 6); }
      }
      return;
    }
    const ak = et === null ? 'x' : et.join(',');
    const im = 'a' + this.no + this.mealNo + '|' + ak;
    if (this.imza === im) return;
    this.imza = im;
    if (et === null) { kutu.innerHTML = '<div class="kd-not">Bu sûrede âyet takibi yok; “Tüm sûreyi göster” ile metni okuyabilirsin.</div>'; return; }
    if (!et.length) {
      const m = KD_MEAL[this.mealNo][0] === 'dv' ? KD_BESMELE[2] : KD_BESMELE[2];
      kutu.innerHTML = '<div class="kd-ay kd-simdi"><span class="kd-an">✦</span><div class="ko-ar kd-ar" lang="ar" dir="rtl">' + esc(KD_BESMELE[0]) + '</div><div class="kd-ok">' + esc(KD_BESMELE[1]) + '</div><div class="kd-ml">' + esc(m) + '</div></div>';
      return;
    }
    let h = KD_VERS[this.no] ? '<div class="kd-not">Bu sûrenin kaydı Verş okuyuşudur; bazı kelimeler ekrandaki Hafs metninden farklı okunabilir.</div>' : '';
    if (et.length > 1) h += '<div class="kd-not">Âyet sınırı yaklaşık: şu an ' + (et[0] + 1) + '–' + (et[et.length - 1] + 1) + '. âyetlerden biri okunuyor.</div>';
    et.forEach(function (i) { h += KuranDinle.kart(d, i, true); });
    kutu.innerHTML = h; kutu.scrollTop = 0;
  },
  gorTikla: function () { this.gor = this.gor === 'ayet' ? 'sure' : 'ayet'; this.imza = ''; const k = $('#kd-ayetkutu'); if (k) { delete k.dataset.elle; k.scrollTop = 0; } this.metin(); },
  mealTikla: function () { this.mealNo = (this.mealNo + 1) % KD_MEAL.length; try { Depo.yaz('kd_meal', KD_MEAL[this.mealNo][0]); } catch (e) { } this.imza = ''; this.metin(); },
  tikla: function (b) {
    const is = b.dataset.kd;
    if (is === 'cal') return this.cal(+b.dataset.kdNo);
    if (is === 'kari') return this.kari(+b.dataset.kdNo);
    if (is === 'oynat') return this.oynat();
    if (is === 'ileri') return this.atla(10);
    if (is === 'geri') return this.atla(-10);
    if (is === 'onceki') return this.onceki();
    if (is === 'sonrakiSure') return this.sonrakiSure();
    if (is === 'hiz') return this.hiz();
    if (is === 'otomatik') return this.otomatik();
    if (is === 'gor') return this.gorTikla();
    if (is === 'meal') return this.mealTikla();
  }
};
