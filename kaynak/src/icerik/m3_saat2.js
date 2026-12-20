/* ===== 3. sınıf Matematik · saati ayrıntılı okuma (MAT.3.1.12 · MAT.3.1.13) ===== */

const SA5 = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
const SA_AD = ['on iki', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on', 'on bir', 'on iki'];
/* beşer beşer okuma: 0-30 arası "geçiyor", 35-55 arası bir sonraki saate "var" */
function sa5Oku(h, m) {
  h = ((h - 1) % 12 + 12) % 12 + 1;
  if (m === 0) return 'Saat ' + SA_AD[h % 12 === 0 ? 12 : h % 12];
  if (m === 30) return SAAT_AD[h].charAt(0).toLocaleUpperCase('tr') + SAAT_AD[h].slice(1) + ' buçuk';
  if (m === 15) return SAAT_I[h].charAt(0).toLocaleUpperCase('tr') + SAAT_I[h].slice(1) + ' çeyrek geçiyor';
  if (m === 45) { const s = h % 12 + 1; return SAAT_E[s].charAt(0).toLocaleUpperCase('tr') + SAAT_E[s].slice(1) + ' çeyrek var'; }
  if (m < 30) return SAAT_I[h].charAt(0).toLocaleUpperCase('tr') + SAAT_I[h].slice(1) + ' ' + m + ' geçiyor';
  const s = h % 12 + 1;
  return SAAT_E[s].charAt(0).toLocaleUpperCase('tr') + SAAT_E[s].slice(1) + ' ' + (60 - m) + ' var';
}
function sa5Dak(r) { return [r.int(1, 12), r.pick(SA5)]; }
function saDk(h, m) { return iki(h) + ':' + iki(m); }
function saEkle5(h, m, dk) { const t = ((h % 12) * 60 + m + dk + 7200) % 720; return [Math.floor(t / 60) || 12, t % 60]; }
/* 24 saatlik gösterim */
function sa24Yaz(h, ogleden) { const s = ogleden ? (h === 12 ? 12 : h + 12) : (h === 12 ? 0 : h); return iki(s); }

turEkle('saBes', 'MAT.3.1.12', function (r) {
  const v = sa5Dak(r); if (v[1] === 0) v[1] = 5;
  const d = sa5Oku(v[0], v[1]);
  const yan = [sa5Oku(v[0], SA5[(SA5.indexOf(v[1]) + 1) % 12]), sa5Oku(v[0], SA5[(SA5.indexOf(v[1]) + 11) % 12]),
    sa5Oku(v[0] % 12 + 1, v[1]), sa5Oku(v[0] === 1 ? 12 : v[0] - 1, v[1]), sa5Oku(v[0], SA5[(SA5.indexOf(v[1]) + 6) % 12])].filter(function (x) { return x !== d; });
  const s = secenekKur(r, d, tekilAl(yan, 3));
  return { q: 'Saat kaçı gösteriyor?', svg: saatSvg(v[0], v[1]), gk: 'b5|' + v.join('.'), opts: s.opts, ans: s.ans, uzun: false, kanit: { h: v[0], m: v[1] },
    why: v[1] <= 30 ? 'Yelkovan 12\u2019den sonra ' + (v[1] / 5) + ' rakam ilerlemiş: ' + v[1] + ' dakika geçmiş. ' + d + '.'
      : 'Yelkovan 12\u2019ye ' + ((60 - v[1]) / 5) + ' rakam kalmış: bir sonraki saate ' + (60 - v[1]) + ' dakika var. ' + d + '.' };
});
turEkle('saBesDij', 'MAT.3.1.12', function (r) {
  const v = sa5Dak(r); if (v[1] === 0) v[1] = 10;
  const d = sa5Oku(v[0], v[1]);
  const yan = [sa5Oku(v[0], SA5[(SA5.indexOf(v[1]) + 2) % 12]), sa5Oku(v[0], SA5[(SA5.indexOf(v[1]) + 10) % 12]),
    sa5Oku(v[0] % 12 + 1, v[1]), sa5Oku(v[0], 60 - v[1] === v[1] ? 5 : 60 - v[1])].filter(function (x) { return x !== d; });
  const s = secenekKur(r, d, tekilAl(yan, 3));
  return { q: 'Dijital saat ' + saDk(v[0], v[1]) + ' gösteriyor. Nasıl okunur?', svg: dijitalSvg(v[0], v[1]), gk: 'b5d|' + v.join('.'), opts: s.opts, ans: s.ans, kanit: { h: v[0], m: v[1] },
    why: 'İki noktanın solu saati, sağı dakikayı gösterir. ' + (v[1] < 30 ? v[1] + ' dakika geçmiştir' : 'bir sonraki saate ' + (60 - v[1]) + ' dakika vardır') + ': ' + d + '.' };
});
turEkle('saYelkovan', 'MAT.3.1.12', function (r) {
  const v = sa5Dak(r); if (v[1] === 0) v[1] = 20;
  const rakam = v[1] / 5 === 0 ? 12 : v[1] / 5, secenek = tekilAl(r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(function (x) { return x !== rakam; })), 3);
  const s = secenekKur(r, String(rakam), secenek.map(String));
  return { q: 'Saat ' + saDk(v[0], v[1]) + ' iken yelkovan hangi rakamın üzerindedir?', gk: 'byk|' + v[1], opts: s.opts, ans: s.ans, kanit: { h: v[0], m: v[1] },
    why: 'Kadrandaki her rakam 5 dakikadır. ' + v[1] + ' dakika = ' + (v[1] / 5) + ' rakam, yani yelkovan ' + rakam + ' sayısının üzerindedir.' };
});
turEkle('sa24', 'MAT.3.1.13', function (r) {
  const h = r.int(1, 12), m = r.pick([0, 15, 30, 45]), ogleden = r() < 0.5;
  const d = sa24Yaz(h, ogleden) + ':' + iki(m);
  const yan = [sa24Yaz(h, !ogleden) + ':' + iki(m), iki(h) + ':' + iki(m), sa24Yaz(h % 12 + 1, ogleden) + ':' + iki(m)].filter(function (x) { return x !== d; });
  const s = secenekKur(r, d, tekilAl(yan, 3));
  return { q: 'Öğleden ' + (ogleden ? 'SONRA' : 'ÖNCE') + ' saat ' + ekli(h, ekBelirtme) + ' ' + (m === 0 ? 'tam' : m + ' geçe') + '. 24 saatlik gösterimde nasıl yazılır?',
    gk: 's24|' + h + '.' + m + '.' + (ogleden ? 1 : 0), opts: s.opts, ans: s.ans,
    why: 'Bir günde 24 saat vardır. Öğleden önce saatler 00\u2019dan 11\u2019e, öğleden sonra 12\u2019den 23\u2019e kadar yazılır: ' + d + '.' };
});
turEkle('saSure2', 'MAT.3.1.13', function (r) {
  const b = sa5Dak(r), dk = r.pick([10, 20, 25, 35, 40, 50, 55, 65, 70, 80, 90]);
  const son = saEkle5(b[0], b[1], dk);
  const d = saDk(son[0], son[1]);
  const yan = [saDk(saEkle5(b[0], b[1], dk + 10)[0], saEkle5(b[0], b[1], dk + 10)[1]),
    saDk(saEkle5(b[0], b[1], dk - 10)[0], saEkle5(b[0], b[1], dk - 10)[1]),
    saDk(saEkle5(b[0], b[1], dk + 60)[0], saEkle5(b[0], b[1], dk + 60)[1])].filter(function (x) { return x !== d; });
  const s = secenekKur(r, d, tekilAl(yan, 3));
  const sa = Math.floor(dk / 60), kalan = dk % 60;
  return { q: 'Film saat ' + saDk(b[0], b[1]) + '\u2019' + saatEk(b[0], b[1]) + ' başladı ve ' + (sa ? sa + ' saat ' : '') + (kalan ? kalan + ' dakika' : '') + ' sürdü. Saat kaçta bitti?',
    gk: 'ssr|' + b.join('.') + '|' + dk, opts: s.opts, ans: s.ans, kanit: { h: b[0], m: b[1], ek: dk },
    why: saDk(b[0], b[1]) + ' üzerine ' + (sa ? sa + ' saat ' : '') + (kalan ? kalan + ' dakika' : '') + ' eklenir: ' + d + '.' };
});
turEkle('saFark', 'MAT.3.1.13', function (r) {
  const b = sa5Dak(r), dk = r.pick([15, 20, 30, 40, 45, 50, 60, 75, 90]);
  const son = saEkle5(b[0], b[1], dk);
  const sa = Math.floor(dk / 60), kalan = dk % 60;
  const d = (sa ? sa + ' saat ' : '') + (kalan ? kalan + ' dakika' : '').trim() || dk + ' dakika';
  const yapi = function (x) { const s2 = Math.floor(x / 60), k2 = x % 60; return ((s2 ? s2 + ' saat ' : '') + (k2 ? k2 + ' dakika' : '')).trim(); };
  const yan = [yapi(dk + 15), yapi(dk - 15), yapi(dk + 30), yapi(dk + 60)].filter(function (x) { return x && x !== d; });
  const s = secenekKur(r, d, tekilAl(yan, 3));
  return { q: 'Ders saat ' + saDk(b[0], b[1]) + '\u2019' + saatEk(b[0], b[1]) + ' başladı, ' + saDk(son[0], son[1]) + '\u2019' + saatEk(son[0], son[1]) + ' bitti. Ne kadar sürdü?',
    gk: 'sfk|' + b.join('.') + '|' + dk, opts: s.opts, ans: s.ans,
    why: 'Bitiş saatinden başlangıç saati çıkarılır: ' + saDk(son[0], son[1]) + ' \u2212 ' + saDk(b[0], b[1]) + ' = ' + d + '.' };
});
soruDogruYanlis('saDy', 'MAT.3.1.12', 'Saat okuma ve süre',
  ['Kadrandaki her rakam 5 dakikadır.', 'Bir saat 60 dakikadır.', 'Bir günde 24 saat vardır.',
   'Yarım saat 30 dakikadır.', 'Çeyrek saat 15 dakikadır.', 'Akrep saati, yelkovan dakikayı gösterir.',
   'Öğleden sonra saat 3, 24 saatlik gösterimde 15:00 olur.', 'Akrep bir günde iki tur atar.'],
  [['Bir saat 100 dakikadır.', 'Bir saat 60 dakikadır.'],
   ['Yelkovan saati gösterir.', 'Yelkovan dakikayı, akrep saati gösterir.'],
   ['Çeyrek saat 25 dakikadır.', 'Çeyrek saat 15 dakikadır.'],
   ['Bir günde 12 saat vardır.', 'Bir günde 24 saat vardır; akrep kadranda iki tur atar.']]);

konu({ id: 'm3-2-10', sinif: 3, ders: 'mat', birim: 1, ad: 'Beşer beşer dakikalar: geçiyor ve var', cikti: 'MAT.3.1.12',
  bolumler: ['Kadrandaki rakamlar dakika', 'Geçiyor', 'Var (kala)'],
  turler: ['saBes', 'saYelkovan', 'saDy'], bolumTur: [['saYelkovan'], ['saBes'], ['saBes', 'saDy']],
  sahneler: [
    sSaat(0, 'Kadrandaki rakamlar dakika', [12, 0], [
      { say: 'Merhaba! Kadranda 12 rakam var ama bunlar dakikada beşer beşer sayılır.', oku: '12 rakam · beşer beşer' },
      { say: 'Yelkovan 1 rakamına gelince 5 dakika geçmiştir.', h: 12, m: 5, oku: '1 rakamı = 5 dakika', dij: [12, 5] },
      { say: '2 rakamına gelince 10 dakika olur.', h: 12, m: 10, oku: '2 rakamı = 10 dakika', dij: [12, 10] },
      { say: '6 rakamına gelince 30 dakika, yani buçuk olur.', h: 12, m: 30, oku: '6 rakamı = 30 dakika', dij: [12, 30] },
      { say: '12\u2019ye dönünce bir saat tamamlanır.', h: 1, m: 0, oku: 'Tur tamam: 60 dakika', dij: [1, 0] }
    ], ['Kadrandaki her rakam 5 dakikadır.', 'Rakamlar beşer dakika']),
    sSaat(1, 'Geçiyor', [3, 5], [
      { say: 'Yelkovan 12\u2019yi geçtiyse "geçiyor" deriz.', h: 3, m: 5, oku: 'Üçü 5 geçiyor', dij: [3, 5] },
      { say: 'Üçü 10 geçiyor.', h: 3, m: 10, oku: 'Üçü 10 geçiyor', dij: [3, 10] },
      { say: 'Üçü çeyrek geçiyor.', h: 3, m: 15, oku: 'Üçü çeyrek geçiyor', dij: [3, 15] },
      { say: 'Üç buçuk.', h: 3, m: 30, oku: 'Üç buçuk', dij: [3, 30] }
    ], ['Yelkovan sağ taraftayken "geçiyor" deriz.', 'Geçiyor']),
    sSaat(2, 'Var (kala)', [3, 40], [
      { say: 'Yelkovan 12\u2019ye yaklaşıyorsa "var" deriz.', h: 3, m: 40, oku: 'Dörde 20 var', dij: [3, 40] },
      { say: 'Dörde çeyrek var.', h: 3, m: 45, oku: 'Dörde çeyrek var', dij: [3, 45] },
      { say: 'Dörde 10 var.', h: 3, m: 50, oku: 'Dörde 10 var', dij: [3, 50] },
      { say: 'Dörde 5 var.', h: 3, m: 55, oku: 'Dörde 5 var', dij: [3, 55] }
    ], ['Yelkovan sol taraftayken bir sonraki saate "var" deriz.', 'Var · kala'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([5, 10, 15, 20, 25]).slice(0, 3).forEach(function (m) {
        const h = r.int(1, 12); l.push({ ad: saDk(h, m), grup: 0, neden: saDk(h, m) + ': yelkovan 12\u2019yi geçmiş, "geçiyor" denir.' });
      });
      r.shuffle([35, 40, 45, 50, 55]).slice(0, 3).forEach(function (m) {
        const h = r.int(1, 12); l.push({ ad: saDk(h, m), grup: 1, neden: saDk(h, m) + ': bir sonraki saate ' + (60 - m) + ' dakika var, "var" denir.' });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Saatleri okunuşuna göre ayır.', gruplar: ['… geçiyor', '… var'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['… geçiyor', '… var'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['… geçiyor', '… var'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'm3-2-11', sinif: 3, ders: 'mat', birim: 1, ad: 'Öğleden önce, öğleden sonra ve 24 saat', cikti: 'MAT.3.1.13',
  bolumler: ['Günün bölümleri', '24 saatlik gösterim', 'Hangi saat?'],
  turler: ['sa24', 'saBesDij', 'saDy'], bolumTur: [['sa24'], ['sa24'], ['saBesDij', 'saDy']],
  sahneler: [
    sResim(0, 'Günün bölümleri', [
      ['Gün gece yarısında başlar: 00:00.', '🌙', 'Gece yarısı', '00:00'],
      ['Sabah güneş doğar, okul başlar.', '🌅', 'Sabah', '07:00'],
      ['Öğlen güneş tam tepededir: 12:00.', '☀️', 'Öğle', '12:00'],
      ['Akşam güneş batar, gün biter.', '🌇', 'Akşam', '19:00']
    ], ['Bir gün 24 saattir: gece yarısından gece yarısına.', 'Günün bölümleri']),
    sSaat(1, '24 saatlik gösterim', [9, 0], [
      { say: 'Akrepli saat günde iki tur atar, bu yüzden 9 iki kez görünür.', h: 9, m: 0, oku: 'Sabah 9 → 09:00', dij: [9, 0] },
      { say: 'Sabahki 9, 24 saatlik gösterimde 09:00 olur.', oku: 'Öğleden önce: 09:00' },
      { say: 'Akşamki 9 ise 21:00 olur.', oku: 'Öğleden sonra: 21:00' },
      { say: 'Öğleden sonraki saate 12 eklenir.', oku: '9 + 12 = 21' }
    ], ['Öğleden sonraki saatlere 12 eklenerek 24 saatlik gösterim bulunur.', '24 saat']),
    sIki(2, 'Öğleden önce mi, sonra mı?', 'Öğleden önce', 'Öğleden sonra', [
      ['Saatleri ayıralım.', null, null, 'Önce / sonra'],
      ['07:30 kahvaltı.', 0, '07:30'],
      ['14:00 ders.', 1, '14:00'],
      ['09:15 okul.', 0, '09:15'],
      ['18:45 akşam yemeği.', 1, '18:45'],
      ['11:00 teneffüs.', 0, '11:00'],
      ['21:30 uyku.', 1, '21:30']
    ], ['12:00\u2019den önce öğleden önce, sonra öğleden sonradır.', 'Öğleden önce · sonra'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(['06:30', '07:45', '08:00', '09:15', '10:20', '11:50']).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x, grup: 0, neden: x + ' saati 12:00\u2019den önce: öğleden öncedir.' }); });
      r.shuffle(['13:10', '15:30', '17:00', '19:45', '20:15', '22:00']).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x, grup: 1, neden: x + ' saati 12:00\u2019den sonra: öğleden sonradır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Saatleri günün bölümüne göre ayır.', gruplar: ['Öğleden önce', 'Öğleden sonra'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Öğleden önce', 'Öğleden sonra'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Öğleden önce', 'Öğleden sonra'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'm3-2-12', sinif: 3, ders: 'mat', birim: 1, ad: 'Ne kadar sürdü? Süre hesabı', cikti: 'MAT.3.1.13',
  bolumler: ['Başlangıç ve bitiş', 'Süreyi bulalım', 'Bitişi bulalım'],
  turler: ['saFark', 'saSure2', 'saDy'], bolumTur: [['saFark'], ['saFark'], ['saSure2', 'saDy']],
  sahneler: [
    sSaat(0, 'Başlangıç ve bitiş', [9, 0], [
      { say: 'Ders saat 9\u2019da başladı.', h: 9, m: 0, oku: 'Başlangıç: 09:00', dij: [9, 0] },
      { say: 'Yelkovan ilerliyor…', h: 9, m: 20, oku: '20 dakika geçti', dij: [9, 20] },
      { say: 'Ders 09:40\u2019ta bitti.', h: 9, m: 40, oku: 'Bitiş: 09:40', dij: [9, 40] },
      { say: 'Ders 40 dakika sürdü.', oku: 'Süre: 40 dakika' }
    ], ['Süre, bitiş saati ile başlangıç saati arasındaki farktır.', 'Süre nedir']),
    sSira(1, 'Süreyi bulalım', [
      ['Başlangıç saatini yaz: 10:15.', '1️⃣', 'Başlangıç', '10:15'],
      ['Bitiş saatini yaz: 11:00.', '2️⃣', 'Bitiş', '11:00'],
      ['Önce saatleri çıkar: 11 \u2212 10 = 1 saat.', '3️⃣', 'Saat farkı', '1 saat'],
      ['Sonra dakikaları düzelt: 1 saat \u2212 15 dakika = 45 dakika.', '4️⃣', 'Sonuç', '45 dakika']
    ], ['Süre bulurken önce saatler, sonra dakikalar karşılaştırılır.', 'Süre hesabı']),
    sSira(2, 'Bitişi bulalım', [
      ['Başlangıç: 14:30.', '1️⃣', 'Başlangıç', '14:30'],
      ['Süre: 1 saat 20 dakika.', '2️⃣', 'Süre', '1 sa 20 dk'],
      ['Önce saati ekle: 14:30 + 1 saat = 15:30.', '3️⃣', 'Saat ekle', '15:30'],
      ['Sonra dakikayı ekle: 15:30 + 20 = 15:50.', '4️⃣', 'Bitiş', '15:50']
    ], ['Bitiş saati için önce saat, sonra dakika eklenir.', 'Bitişi bulma'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([[ '09:00 → 09:30', '30 dakika'], ['10:00 → 10:45', '45 dakika'], ['13:00 → 13:15', '15 dakika'], ['16:00 → 16:20', '20 dakika']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0] + ' arası ' + x[1] + ', bir saatten kısadır.' }); });
      r.shuffle([['09:00 → 11:00', '2 saat'], ['14:00 → 16:30', '2,5 saat'], ['08:00 → 10:15', '2 saat 15 dakika'], ['12:00 → 13:30', '1,5 saat']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0] + ' arası ' + x[1] + ', bir saatten uzundur.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Süreleri uzunluğuna göre ayır.', gruplar: ['Bir saatten kısa', 'Bir saatten uzun'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Bir saatten kısa', 'Bir saatten uzun'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Bir saatten kısa', 'Bir saatten uzun'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
