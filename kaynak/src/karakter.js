/* ===== Karakter ailesi: 10 hayvan (görseller kullanıcının sağladığı çizimlerden) ===== */
const KARAKTERLER = [
  /* cins: karakterin kullanacağı ses türü. 'k' narin karakterler için kadın sesi, 'e' erkek sesi (cihazda o türden ses varsa).
     perde ve hiz: her karakterin kendi ses kimliği var; değerler geniş aralığa yayıldı, böylece cihazda tek Türkçe ses olsa bile
     karakterler birbirinden açıkça ayrılır (kalın-yavaş ayı Tonton ile ince-hızlı kuş Maviş uçları). Yönetici ileride değiştirebilecek. */
  { id: 'zipir', ad: 'Zıpır', tur: 'Sincap', cins: 'e', perde: 1.45, hiz: 1.18, oz: 'Karadeniz ormanlarında fındık toplayan, yerinde duramayan neşeli sincap.' },
  { id: 'pati', ad: 'Pati', tur: 'Sarman kedi', cins: 'k', perde: 0.78, hiz: 0.95, oz: 'İstanbul sokaklarında gezen, simit seven, bilge ama oyuncu sarman.' },
  { id: 'karabas', ad: 'Karabaş', tur: 'Kangal yavrusu', cins: 'e', perde: 0.8, hiz: 0.92, oz: 'Sivas yaylalarında sürüye göz kulak olan, yüreği kocaman yavru Kangal.' },
  { id: 'mavis', ad: 'Maviş', tur: 'Muhabbet kuşu', cins: 'k', perde: 1.66, hiz: 1.14, oz: 'Duyduğu her kelimeyi tekrarlayan geveze ve neşeli muhabbet kuşu.' },
  { id: 'hoplak', ad: 'Hoplak', tur: 'Tavşan', cins: 'k', perde: 1.1, hiz: 1.1, oz: 'Kapadokya peribacaları arasında gezen, kulağı keskin, meraklı tavşan.' },
  { id: 'tonton', ad: 'Tonton', tur: 'Boz ayı', cins: 'e', perde: 0.62, hiz: 0.82, oz: 'Uludağ eteklerinde yaşayan, bala bayılan, pamuk kalpli uykucu ayı.' },
  { id: 'kipir', ad: 'Kıpır', tur: 'Bal arısı', cins: 'k', perde: 1.5, hiz: 1.24, oz: 'Anadolu yaylalarında polen toplayan, çalışkan ama yolunu şaşıran arı.' },
  { id: 'citir', ad: 'Çıtır', tur: 'Kirpi', cins: 'k', perde: 0.92, hiz: 0.86, oz: 'Bağ bahçe dolaşıp meyve toplayan, utanınca top olan tatlı dilli kirpi.' },
  { id: 'taklaci', ad: 'Taklacı', tur: 'Güvercin', cins: 'e', perde: 0.98, hiz: 1.06, oz: 'Mahallenin damlarında takla atarak uçan, oyunbaz ve sadık güvercin.' },
  { id: 'fistik', ad: 'Fıstık', tur: 'Deniz kaplumbağası', cins: 'k', perde: 1.32, hiz: 0.9, oz: 'Akdeniz kıyısında yumurtadan yeni çıkmış, azimli minik caretta.' },
  /* Kur'an Okuma dersinin anlatıcıları (görseller kullanıcının sağladığı çizimlerden). Yalnız bu derste seçilebilir; öteki derslerde hayvanlar anlatır. */
  { id: 'emin', ad: 'Emin', tur: 'Erkek çocuk', cins: 'e', cocuk: true, perde: 1.56, hiz: 1.0, oz: 'Elif Ba kitabını yanından ayırmayan, öğrenmeye hevesli, güler yüzlü çocuk.' },
  { id: 'emine', ad: 'Emine', tur: 'Kız çocuk', cins: 'k', cocuk: true, perde: 1.4, hiz: 1.02, oz: 'Harfleri tek tek öğrenmeyi seven, sabırlı ve neşeli çocuk.' },
  /* Teneffüs Arası sunucuları: derslerde seçilemez, yalnız eğlence bölümlerinde görünür */
  { id: 'sunucu', ad: 'Sunucu Bey', tur: 'Sunucu', cins: 'e', sunucu: true, perde: 1.06, hiz: 0.96, oz: 'Bilmece, tekerleme ve fıkra bölümlerinin güler yüzlü sunucusu.' },
  { id: 'teyzeb', ad: 'Adile Teyze', tur: 'Sunucu', cins: 'k', sunucu: true, perde: 0.86, hiz: 0.88, oz: '"Bunu Biliyor muydunuz?" bölümünü sunan, elinde çay tepsisi ve zille gelen teyze.' }
];
/* KURAL (kullanıcı isteği): çocuk figürleri yalnız dinî derslerde kullanılır; dinî derslerde hayvan karakter kullanılmaz. */
const DINI_DERS = ['kur', 'din'];
function krSecenek(ders) { const dini = DINI_DERS.indexOf(ders) >= 0; return KARAKTERLER.filter(function (k) { return !k.sunucu && !!k.cocuk === dini; }); }
function krBul(id) { for (let i = 0; i < KARAKTERLER.length; i++) if (KARAKTERLER[i].id === id) return KARAKTERLER[i]; return KARAKTERLER[0]; }

/* Karakter görseli. KR_SERIT (10 karelik şerit) varsa canlı karakter çizilir: iki katman, kareler arasında yumuşak geçiş.
   Şerit yoksa KR_IMG'deki durağan resim kullanılır. Her ikisi de derleme sırasında gömülür. */
function krCiz(id) {
  const k = krBul(id);
  if (KR_SERIT[k.id]) return '<span class="kr canli" data-kr="' + k.id + '" role="img" aria-label="' + k.ad + '"><i></i><i></i></span>';
  return '<span class="kr"><img src="' + KR_IMG[k.id] + '" alt="' + k.ad + '" draggable="false"></span>';
}
/* şeritleri bir kez stil kuralı olarak tanımla (her karakter resmi tarayıcıda tek kez çözülür) */
(function () {
  let css = '';
  Object.keys(KR_SERIT).forEach(function (id) {
    const m = KR_SERIT[id];
    css += '.kr[data-kr="' + id + '"]{padding-bottom:' + (m.h / m.w * 100).toFixed(2) + '%}.kr[data-kr="' + id + '"] i{background-image:url(' + m.src + ');background-size:' + (m.n * 100) + '% 100%}';
  });
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
})();

/* ===== Canlı karakter =====
   Kareler: 0 normal, 1 göz kapalı, 2 konuşma (el hareketiyle), 3 gülme, 4 zıplama, 5 üzgün, 6 düşünme, 7 yiyecek ağızda, 8 ısırma, 9 esneme,
   10 (varsa) duruş 0. kareyle aynı, yalnız ağız açık.
   Boşta: göz kırpar, ara sıra yiyeceğinden yer, esner, güler. Anlatırken yerinde durur: yalnız ağzı (10. kare) ve gözü oynar,
   el hareketi (2. kare) seyrek ve düzensiz aralıklarla gelir. Doğru cevapta sevinir, yanlışta üzülür.
   Adım biçimi: [kare, süre ms, geçiş ms] */
const Canli = (function () {
  const SIRA = {
    sevinc: [[3, 430, 130], [4, 400, 130], [3, 380, 130], [4, 400, 130], [3, 800, 130], [0, 220, 180]],
    uzgun: [[5, 2300, 240], [0, 260, 240]],
    ye: [[7, 560, 220], [8, 640, 170], [7, 400, 170], [8, 640, 170], [7, 360, 170], [0, 240, 220]],
    esne: [[9, 1600, 280], [0, 260, 280]],
    gul: [[3, 1100, 200], [0, 240, 200]],
    dusun: [[6, 1700, 260], [0, 260, 260]]
  };
  const BOS = ['ye', 'ye', 'ye', 'ye', 'esne', 'gul', 'dusun'];
  /* Çocuk figürü şeridi (benzer duruşlar yan yana): 0 normal, 1 göz kapalı, 2 ağız açık, 3 konuşma (el hareketi), 4 el sallama, 5 kitabı gösterme,
     6 okuma, 7 düşünme, 8 gülerek okuma, 9 kitaba sarılma, 10 rahlede okuma, 11 dua, 12 yürüme, 13 zıplama.
     Duruşlar arasında beden de değiştiği için geçişler daha yumuşak ve seyrektir; anlatırken yalnız ağız (2) ve göz (1) oynar. */
  const SIRA_C = {
    sevinc: [[13, 900, 170], [8, 1100, 220], [0, 260, 240]],
    uzgun: [[7, 2300, 280], [0, 260, 280]],
    oku: [[6, 3200, 320], [0, 260, 320]],
    goster: [[5, 2400, 300], [0, 260, 300]],
    saril: [[9, 2600, 340], [0, 260, 340]],
    rahle: [[10, 4200, 380], [0, 260, 380]],
    dua: [[11, 3800, 380], [0, 260, 380]],
    gul: [[8, 1500, 260], [0, 240, 260]],
    selam: [[4, 1700, 240], [0, 240, 240]],
    dusun: [[7, 1700, 280], [0, 260, 280]]
  };
  const BOS_C = ['oku', 'oku', 'goster', 'saril', 'rahle', 'gul', 'dua'];
  /* Sunucu şeridi (14 kare): 0 normal, 1 yan bakış, 2 ağız açık, 3 konuşma, 4 el sallama, 5 tablet gösterme, 6 düşünme,
     7 telefonla konuşma, 8 gülme, 9 başparmak yukarı, 10 yürüme, 11 sunum, 12 kravat düzeltme, 13 telefona dokunma.
     Adile Teyze şeridi (10 kare): 0 sakin, 1 zil yukarıda, 2 yürüyüş, 3 gülme, 4 zil sallama, 5 zil yukarı gülme, 6-9 yürüyüş. */
  const SIRA_S = {
    sunucu: { sevinc: [[8, 1000, 200], [9, 900, 220], [0, 260, 240]], uzgun: [[6, 2000, 280], [0, 260, 280]], selam: [[4, 1600, 240], [0, 240, 240]],
      goster: [[5, 2200, 300], [0, 260, 300]], dusun: [[6, 1800, 280], [0, 260, 280]], gul: [[8, 1400, 240], [0, 240, 240]], basparmak: [[9, 1500, 240], [0, 240, 240]],
      sunum: [[11, 2000, 300], [0, 260, 300]], telefon: [[7, 2200, 300], [0, 260, 300]], kravat: [[12, 1500, 320], [0, 260, 320]], yurume: [[10, 1400, 300], [0, 260, 300]] },
    teyzeb: { sevinc: [[5, 900, 200], [3, 900, 220], [0, 260, 240]], uzgun: [[0, 1200, 280]], selam: [[1, 1500, 240], [0, 240, 240]],
      zil: [[4, 1200, 200], [1, 700, 200], [4, 900, 200], [0, 260, 240]], gul: [[3, 1500, 240], [0, 240, 240]], yurume: [[2, 1200, 280], [6, 900, 280], [0, 260, 280]],
      goster: [[5, 1800, 260], [0, 260, 260]], dusun: [[7, 1500, 280], [0, 260, 280]] }
  };
  const BOS_S = { sunucu: ['gul', 'basparmak', 'sunum', 'telefon', 'kravat', 'dusun', 'goster'], teyzeb: ['zil', 'gul', 'goster', 'yurume', 'dusun'] };
  const ROL_S = { sunucu: { goz: 1, konus: 3, dusun: 6, agiz: 2 }, teyzeb: { goz: 0, konus: 1, dusun: 7, agiz: 3 } };
  const ROL = { goz: 1, konus: 2, dusun: 6 }, ROL_C = { goz: 1, konus: 3, dusun: 6, agiz: 2 };
  const rnd = function (a, b) { return a + Math.random() * (b - a); };
  let liste = [], sonTarama = 0, konusSon = 0;

  function Kr(el) {
    const n = performance.now();
    this.el = el; this.kat = [el.children[0], el.children[1]]; this.ust = 0; this.kare = 0;
    const meta = KR_SERIT[el.getAttribute('data-kr')] || {};
    const kid = el.getAttribute('data-kr');
    this.n = meta.n || 10; this.cocuk = !!meta.cocuk; this.sunucu = !!meta.sunucu;
    this.r = this.sunucu ? ROL_S[kid] : this.cocuk ? ROL_C : ROL;
    this.sira = this.sunucu ? SIRA_S[kid] : this.cocuk ? SIRA_C : SIRA;
    this.bos = this.sunucu ? BOS_S[kid] : this.cocuk ? BOS_C : BOS;
    this.agiz = this.sunucu ? this.r.agiz : this.cocuk ? ROL_C.agiz : this.n > 10 ? 10 : -1; this.el_ = 0; this.sus = 0;
    this.kuyruk = []; this.kesilir = false; this.bitis = 0; this.z = 0;
    this.sakin = !el.closest('.anlatici, .hero');                    // seçim ızgarasındaki küçük karakterler daha seyrek hareket eder
    this.goz = n + rnd(900, 4200); this.eylem = n + rnd(this.sakin ? 5000 : 3500, this.sakin ? 30000 : 9000);
    this.kat[0].style.opacity = '1'; this.kat[0].style.zIndex = '2';
  }
  Kr.prototype.goster = function (kare, ms) {
    if (kare === this.kare) return;
    const yeni = this.kat[1 - this.ust], eski = this.kat[this.ust];
    clearTimeout(this.z);
    yeni.style.transition = 'none'; yeni.style.opacity = '0';
    yeni.style.backgroundPosition = (kare / (this.n - 1) * 100) + '% 0';
    yeni.style.zIndex = '2'; eski.style.zIndex = '1'; eski.style.transition = 'none'; eski.style.opacity = '1';
    void yeni.offsetWidth;
    yeni.style.transition = 'opacity ' + ms + 'ms linear'; yeni.style.opacity = '1';
    this.z = setTimeout(function () { eski.style.transition = 'none'; eski.style.opacity = '0'; }, ms + 40);
    this.ust = 1 - this.ust; this.kare = kare; this.el.setAttribute('data-kare', kare);
  };
  Kr.prototype.kur = function (ad, kesilir) { if (!this.sira[ad]) return; this.kuyruk = this.sira[ad].slice(); this.kesilir = !!kesilir; this.bitis = 0; };
  Kr.prototype.mod = function (n) {
    const a = this.el.closest('.anlatici');
    if (!a) return 'bos';
    if (n < konusSon) return 'konus';
    if (a.classList.contains('soruyor')) return 'soruyor';
    return 'bos';
  };
  Kr.prototype.tik = function (n) {
    const mod = this.mod(n);
    if (this.kuyruk.length && this.kesilir && mod === 'konus') { this.kuyruk = []; this.bitis = 0; }   // konuşma başlayınca atıştırmayı bırak
    if (n < this.bitis) return;
    this.el.classList.toggle('konus', mod === 'konus' && !this.kuyruk.length);
    if (this.kuyruk.length) { const s = this.kuyruk.shift(); this.goster(s[0], s[2]); this.bitis = n + s[1]; return; }
    if (mod === 'konus') {
      /* anlatım: karakter yerinde durur. Ağız karesi varsa yalnız ağız açılıp kapanır (hece ritminde, araya kısa duraklar girer);
         el hareketi seyrek ve düzensiz gelir. Ağız karesi yoksa ağız oynamaz; seyrek el hareketi ve göz kırpma kalır. */
      if (!this.el_ || n - this.el_ > 25000) this.el_ = n + rnd(3500, 8000);   // el hareketinin zamanı cümle aralarında sıfırlanmaz
      this.sonKonus = n; if (this.eylem < n + 4000) this.eylem = n + rnd(4000, 9000);                     // anlatım sürerken ve hemen ardından atıştırma, esneme yok
      if (this.kare !== 0 && this.kare !== this.agiz) { this.goster(0, this.kare === 1 ? 70 : this.cocuk ? 300 : 200); this.bitis = n + (this.cocuk ? 340 : 240); return; }
      if (this.kare === 0 && n > this.goz) { this.goster(1, 60); this.bitis = n + 130; this.goz = n + rnd(2600, 5600); return; }
      if (this.kare === 0 && n > this.el_) { this.kuyruk = this.cocuk ? [[this.r.konus, rnd(2200, 3200), 320], [0, 280, 320]] : [[2, rnd(1100, 1700), 240], [0, 260, 240]]; this.kesilir = false; this.el_ = n + (this.cocuk ? rnd(11000, 20000) : rnd(7000, 15000)); this.bitis = 0; return; }
      if (this.agiz < 0) { this.bitis = n + 120; return; }
      if (this.kare === this.agiz) { this.goster(0, 70); this.bitis = n + (Math.random() < 0.18 ? rnd(260, 480) : rnd(80, 170)); }
      else { this.goster(this.agiz, 70); this.bitis = n + rnd(110, 230); }
      return;
    }
    if (mod === 'soruyor') {
      if (this.kare === 6) { this.goster(0, 260); this.bitis = n + rnd(1100, 1900); }
      else if (this.kare === 0 && n > this.goz) { this.goster(1, 60); this.bitis = n + 130; this.goz = n + rnd(2400, 5200); }
      else if (this.kare !== 0) { this.goster(0, 120); this.bitis = n + 200; }
      else { this.goster(6, this.cocuk ? 340 : 260); this.bitis = n + rnd(2600, 4200); }
      return;
    }
    if (this.kare !== 0) { this.goster(0, this.kare === 1 ? 70 : 170); this.bitis = n + 220; return; }
    if (n > this.goz) {                                            // göz kırpma (bazen çift)
      this.kuyruk = Math.random() < 0.22 ? [[1, 120, 60], [0, 150, 70], [1, 120, 60]] : [[1, 130, 60]]; this.kesilir = true;
      this.goz = n + rnd(2400, 6200); this.bitis = 0; return;
    }
    if (n > this.eylem && n - (this.sonKonus || 0) > 2500) { const eylem = this.bos[Math.floor(Math.random() * this.bos.length)]; this.kur(eylem, true); if (typeof Efekt !== 'undefined') Efekt.olay(this.el.dataset.kr, eylem, this.el); this.eylem = n + rnd(this.sakin ? 14000 : 8000, this.sakin ? 36000 : 15000); return; }
    this.bitis = n + 90;
  };
  function tara() { liste = Array.prototype.map.call(document.querySelectorAll('.kr.canli'), function (el) { return el._kr || (el._kr = new Kr(el)); }); }
  function dongu() {
    const n = performance.now();
    if (n - sonTarama > 350) { tara(); sonTarama = n; }
    for (let i = 0; i < liste.length; i++) { const k = liste[i]; if (k.el.offsetParent !== null) k.tik(n); }
  }
  setInterval(dongu, 45);
  return {
    /* ses konuşmaya başladı / bitti: görünen anlatıcı karakterin ağzı oynar */
    konus: function (ms) { konusSon = ms ? performance.now() + ms : 0; },
    konusuyorMu: function () { return performance.now() < konusSon; },
    /* doğru ya da yanlış cevap tepkisi: kap içindeki karakter sevinir ya da üzülür */
    tepki: function (kap, tur) {
      tara();
      Array.prototype.forEach.call(kap.querySelectorAll('.kr.canli'), function (el) { if (el._kr) el._kr.kur(tur, false); });
    },
    /* selamlama: anlatım "Merhaba" ile başlarken çocuk figürü el sallar (hayvanlarda karşılığı yoktur) */
    selam: function () { tara(); liste.forEach(function (k) { if (k.cocuk && k.el.closest('.anlatici') && k.el.offsetParent !== null) k.kur('selam', false); }); },
    SIRA: SIRA, tara: tara
  };
})();
