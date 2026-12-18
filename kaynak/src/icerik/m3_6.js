/* ===== 3. sınıf Matematik · 6. Tema: Veriye Dayalı Araştırma =====
   MAT.3.4.1 — araştırma sorusu, veri toplama, çetele, sıklık tablosu, nokta grafiği, şekil grafiği, yorumlama ve karar verme.
   Programa göre her şekil / nokta BİR veriyi gösterir; sütun grafiği bu sınıfta yoktur. */
const VR_TEMA = [
  { soru: 'Sınıfımızdaki öğrencilerin en sevdiği meyve hangisidir?', ad: 'Meyve', kat: ['Elma', 'Muz', 'Çilek', 'Portakal', 'Üzüm'], emoji: '🍎', neyi: 'meyveyi seven', karar: 'Sınıf pikniği için en çok hangi meyveden alınmalıdır?' },
  { soru: 'Sınıfımızdaki öğrencilerin en sevdiği renk hangisidir?', ad: 'Renk', kat: ['Mavi', 'Kırmızı', 'Yeşil', 'Sarı', 'Mor'], emoji: '🎨', neyi: 'rengi seven', karar: 'Sınıf panosunun fonu hangi renk kartonla kaplanmalıdır?' },
  { soru: 'Sınıfımızdaki öğrenciler okula nasıl geliyor?', ad: 'Geliş yolu', kat: ['Yürüyerek', 'Servisle', 'Arabayla', 'Bisikletle'], emoji: '🧒', neyi: 'gelen', karar: 'Okula geliş için en çok hangi yol kullanılmaktadır?' },
  { soru: 'Sınıfımızdaki öğrencilerin en sevdiği mevsim hangisidir?', ad: 'Mevsim', kat: ['İlkbahar', 'Yaz', 'Sonbahar', 'Kış'], emoji: '🌤️', neyi: 'mevsimi seven', karar: 'Sınıf gezisi, en çok sevilen mevsimde yapılacaktır. Gezi hangi mevsimde yapılmalıdır?' },
  { soru: 'Sınıfımızdaki öğrencilerin en sevdiği spor hangisidir?', ad: 'Spor', kat: ['Futbol', 'Basketbol', 'Voleybol', 'Yüzme', 'Jimnastik'], emoji: '🏅', neyi: 'sporu seven', karar: 'Okulda açılacak ilk spor kursu hangisi olmalıdır?' },
  { soru: 'Sınıfımızdaki öğrencilerin en sevdiği kitap türü hangisidir?', ad: 'Kitap türü', kat: ['Masal', 'Hikâye', 'Şiir', 'Bilim', 'Macera'], emoji: '📚', neyi: 'türü seven', karar: 'Sınıf kitaplığına en çok hangi türde kitap alınmalıdır?' },
  { soru: 'Sınıfımızdaki öğrencilerin kaç kardeşi vardır?', ad: 'Kardeş sayısı', kat: ['0', '1', '2', '3'], emoji: '🙂', nicel: 'kardeşi olan' },
  { soru: 'Sınıfımızdaki öğrenciler bu hafta kaç kitap okudu?', ad: 'Kitap sayısı', kat: ['1', '2', '3', '4'], emoji: '📖', nicel: 'kitap okuyan' }
];
/* veri üret: o.tekEnCok / o.tekEnAz: en büyük / en küçük değer tek olsun; o.esit: iki kategori eşit olsun */
function veriUret(r, o) {
  o = o || {}; const t = o.tema || r.pick(o.kategorik ? VR_TEMA.slice(0, 6) : VR_TEMA), n = Math.min(t.kat.length, o.n || r.int(3, t.kat.length)), kat = t.nicel ? t.kat.slice(0, n) : r.shuffle(t.kat).slice(0, n), ust = o.ust || 9;
  for (let g = 0; g < 300; g++) {
    const v = kat.map(function (k) { return [k, r.int(1, ust)]; }), s = v.map(function (x) { return x[1]; }), mx = Math.max.apply(null, s), mn = Math.min.apply(null, s), cMx = s.filter(function (x) { return x === mx; }).length, cMn = s.filter(function (x) { return x === mn; }).length, tek = {}; let cift = 0; s.forEach(function (x) { if (tek[x]) cift++; tek[x] = 1; });
    if (o.tekEnCok && cMx !== 1) continue; if (o.tekEnAz && cMn !== 1) continue; if (o.esit && cift !== 1) continue; if (o.esitsiz && cift !== 0) continue;
    return { t: t, v: v, top: s.reduce(function (a, b) { return a + b; }, 0), enCok: v[s.indexOf(mx)], enAz: v[s.indexOf(mn)] };
  }
  const v = kat.map(function (k, i) { return [k, [5, 3, 8, 2, 6][i]]; }); return { t: t, v: v, top: v.reduce(function (a, b) { return a + b[1]; }, 0), enCok: v[2] || v[0], enAz: v[3] || v[1] };
}
function vrGoster(r, d, tur) { tur = tur || r.pick(['siklik', 'cetele', 'nokta', 'sekil']); return tur === 'nokta' ? noktaGrafikSvg(d.v, d.t.ad) : tur === 'sekil' ? sekilGrafikSvg(d.v, d.t.emoji, 'öğrenci') : tabloSvg([d.t.ad, 'Öğrenci sayısı'], d.v, tur); }
function vrKimlik(d) { return d.t.ad + d.v.map(function (x) { return x[0] + x[1]; }).join(''); }
function vrKisi(d, k) { return d.t.nicel ? k + ' ' + d.t.nicel : '"' + k + '" cevabını veren'; }

/* ================= veri toplama: araştırma sorusu, çetele, sıklık tablosu ================= */
const VR_ARASTIRMA = ['Sınıfımızdaki öğrencilerin en sevdiği meyve hangisidir?', 'Okulumuzdaki üçüncü sınıf öğrencileri okula nasıl geliyor?', 'Sınıfımızdaki öğrencilerin kaç kardeşi vardır?', 'Mahallemizdeki çocuklar en çok hangi oyunu oynuyor?', 'Sınıfımızdaki öğrenciler bir haftada kaç kitap okuyor?', 'Sınıfımızdaki öğrencilerin en sevdiği mevsim hangisidir?'];
const VR_DEGIL = ['Benim en sevdiğim meyve hangisidir?', 'Bir haftada kaç gün vardır?', 'Türkiye\'nin başkenti neresidir?', '5 ile 3 toplanınca kaç eder?', 'Öğretmenimizin adı nedir?', 'Bir karenin kaç kenarı vardır?', 'Bugün günlerden ne?'];
turEkle('vrSoru', 'MAT.3.4.1', function (r) {
  if (r() < 0.6) { const d = r.pick(VR_ARASTIRMA), s = secenekKur(r, d, VR_DEGIL); return { q: 'Aşağıdakilerden hangisi veri toplayarak cevaplanabilecek bir araştırma sorusudur?', opts: s.opts, ans: s.ans, uzun: true, kanit: {}, why: '"' + d + '" sorusunun cevabı kişiden kişiye değişir; cevaplamak için bir gruptan veri toplamak gerekir. Öteki soruların tek bir cevabı vardır.' }; }
  const d = r.pick(VR_DEGIL), s = secenekKur(r, d, VR_ARASTIRMA);
  return { q: 'Aşağıdakilerden hangisi veri toplamayı gerektiren bir araştırma sorusu değildir?', opts: s.opts, ans: s.ans, uzun: true, kanit: {}, why: '"' + d + '" sorusunun tek bir cevabı vardır; veri toplamaya gerek yoktur. Öteki soruların cevabı kişiden kişiye değişir.' };
});
turEkle('vrCetele', 'MAT.3.4.1', function (r) {
  const d = veriUret(r, { ust: 14 }), k = r.pick(d.v), s = sayiSecenek(r, k[1], r.shuffle([k[1] + 1, k[1] - 1, k[1] + 5, k[1] - 5, Math.floor(k[1] / 5) + k[1] % 5, k[1] + 2].filter(function (x) { return x !== k[1] && x > 0; })), 1, 40);
  return { q: 'Araştırma sorusu: "' + d.t.soru + '" Çetele tablosuna göre ' + vrKisi(d, k[0]) + ' kaç öğrenci vardır?', svg: tabloSvg([d.t.ad, ''], d.v, 'cetele'), gk: vrKimlik(d) + k[0], opts: s.opts, ans: s.ans, uzun: false, kanit: { v: d.v, k: k[0] }, why: 'Çapraz çizgili her demet 5 çizgidir. "' + k[0] + '" satırında ' + Math.floor(k[1] / 5) + ' demet ve ' + (k[1] % 5) + ' tek çizgi var: ' + (Math.floor(k[1] / 5) * 5) + ' + ' + (k[1] % 5) + ' = ' + k[1] + '.' };
});
turEkle('vrCeteleYaz', 'MAT.3.4.1', function (r) {
  const n = r.int(6, 24), t = r.int(0, 2), c = t === 0 ? Math.floor(n / 5) : t === 1 ? n % 5 : n, a = r.int(1, 4), b = r.int(0, 4);
  if (t === 2) { const m = a * 5 + b, s = sayiSecenek(r, m, r.shuffle([a + b, a * 5, m + 5, m - 1, m + 1, a * 4 + b].filter(function (x) { return x !== m && x > 0; })), 1, 60); return { q: 'Bir çetele tablosunun bir satırında ' + a + ' tane beşli demet ve ' + b + ' tane tek çizgi vardır. Bu satır hangi sayıyı gösterir?', opts: s.opts, ans: s.ans, kanit: { a: a, b: b, t: t }, why: 'Her demet 5 çizgidir: ' + a + ' demet ' + (a * 5) + ' eder. Tek çizgileri ekleriz: ' + (a * 5) + ' + ' + b + ' = ' + m + '.' }; }
  const s = sayiSecenek(r, c, r.shuffle([Math.floor(n / 5), n % 5, c + 1, c - 1, c + 2, 5].filter(function (x) { return x !== c && x >= 0; })), 0, 30);
  return { q: n + ' sayısı çeteleyle gösterilirken ' + (t === 0 ? 'kaç tane beşli demet (çapraz çizgili grup) oluşur?' : 'beşli demetlerin dışında kaç tek çizgi kalır?'), opts: s.opts, ans: s.ans, kanit: { n: n, t: t }, why: n + ' sayısında ' + Math.floor(n / 5) + ' tane 5 vardır ve ' + (n % 5) + ' artar. Yani ' + Math.floor(n / 5) + ' demet ve ' + (n % 5) + ' tek çizgi çizilir.' };
});
turEkle('vrSiklik', 'MAT.3.4.1', function (r) {
  const d = veriUret(r, { ust: 14 }), i = r.int(0, d.v.length - 1), k = d.v[i], s = sayiSecenek(r, k[1], r.shuffle([k[1] + 1, k[1] - 1, k[1] + 5, k[1] - 5, k[1] + 2, Math.floor(k[1] / 5) + k[1] % 5].filter(function (x) { return x !== k[1] && x > 0; })), 1, 40);
  return { q: 'Çetele ve sıklık tablosunda "' + k[0] + '" satırındaki ? yerine hangi sayı yazılmalıdır?', svg: tabloSvg([d.t.ad, 'Sayı'], d.v, 'ikisi', i), gk: vrKimlik(d) + i, opts: s.opts, ans: s.ans, uzun: false, kanit: { v: d.v, i: i }, why: 'Sıklık, çeteledeki çizgilerin sayısıdır. "' + k[0] + '" satırında ' + Math.floor(k[1] / 5) + ' demet (her biri 5) ve ' + (k[1] % 5) + ' tek çizgi var: ' + k[1] + '.' };
});
turEkle('vrToplam', 'MAT.3.4.1', function (r) {
  const d = veriUret(r, {}), s = sayiSecenek(r, d.top, r.shuffle([d.top + 1, d.top - 1, d.top + 2, d.enCok[1], d.v.length, d.top - d.enAz[1], d.top + 5].filter(function (x) { return x !== d.top && x > 0; })), 1, 80);
  return { q: 'Araştırma sorusu: "' + d.t.soru + '" Her öğrenci bir cevap vermiştir. Sıklık tablosuna göre araştırmaya kaç öğrenci katılmıştır?', svg: tabloSvg([d.t.ad, 'Öğrenci sayısı'], d.v, 'siklik'), gk: vrKimlik(d), opts: s.opts, ans: s.ans, uzun: false, kanit: { v: d.v }, why: 'Bütün satırlardaki sayıları toplarız: ' + d.v.map(function (x) { return x[1]; }).join(' + ') + ' = ' + d.top + '.' };
});
const VR_SAYI = ['Kaç kardeşin var?', 'Bu hafta kaç kitap okudun?', 'Evinizde kaç kişi yaşıyor?', 'Kaç yaşındasın?', 'Günde kaç bardak su içiyorsun?', 'Çantanda kaç kalem var?'], VR_KAT = ['En sevdiğin renk hangisi?', 'Okula nasıl geliyorsun?', 'En sevdiğin meyve hangisi?', 'Hangi mevsimi seversin?', 'En sevdiğin oyun hangisi?', 'Göz rengin ne?'];
turEkle('vrTur', 'MAT.3.4.1', function (r) {
  const sayi = r() < 0.5, d = r.pick(sayi ? VR_SAYI : VR_KAT), s = secenekKur(r, d, sayi ? VR_KAT : VR_SAYI);
  return { q: 'Arkadaşlarımıza sorduğumuz aşağıdaki sorulardan hangisinin cevabı ' + (sayi ? 'bir sayıdır (sayarak bulunur)?' : 'bir sayı değil, bir seçenektir (renk, tür, ad gibi)?'), opts: s.opts, ans: s.ans, uzun: false, kanit: { sayi: sayi }, why: sayi ? '"' + d + '" sorusunun cevabı sayılarak bulunan bir sayıdır. Öteki soruların cevabı renk, tür ya da ad gibi bir seçenektir.' : '"' + d + '" sorusunun cevabı bir seçenektir. Öteki soruların cevabı bir sayıdır.' };
});
soruListe('vrPlan', 'MAT.3.4.1', [
  ['Bir araştırmada ilk olarak ne yapılır?', 'Araştırma sorusu belirlenir', ['Grafik çizilir', 'Sonuç yorumlanır', 'Çeteleler sayılır'], 'Önce neyi merak ettiğimizi, yani araştırma sorusunu belirleriz.'],
  ['"Sınıfımızdaki öğrencilerin en sevdiği renk hangisidir?" sorusu için kimlerden veri toplanmalıdır?', 'Sınıfımızdaki bütün öğrencilerden', ['Yalnızca en yakın arkadaşımızdan', 'Yalnızca öğretmenimizden', 'Başka bir okulun öğrencilerinden'], 'Soru sınıfımızdaki öğrencilerle ilgilidir; bu yüzden veri sınıftaki bütün öğrencilerden toplanır.'],
  ['Veri toplarken cevapları anında kaydetmenin en kolay yolu hangisidir?', 'Çetele tutmak', ['Aklımızda tutmak', 'Her cevabı uzun cümlelerle yazmak', 'Resim yapmak'], 'Her cevap için bir çizgi çekerek çetele tutmak hızlı ve güvenilirdir.'],
  ['Çeteledeki çizgilerin sayılarla yazıldığı tabloya ne denir?', 'Sıklık tablosu', ['Çarpım tablosu', 'Takvim', 'Sayı doğrusu'], 'Her seçeneğin kaç kez söylendiğini sayıyla gösteren tablo sıklık tablosudur.'],
  ['Çetele tutarken beşinci çizgi nasıl çizilir?', 'İlk dört çizginin üzerine çapraz', ['Öteki çizgilerden uzun', 'Kırmızı kalemle, ayrı bir satıra', 'Hiç çizilmez'], 'Beşinci çizgi dört çizginin üzerine çapraz çekilir; böylece beşer beşer saymak kolaylaşır.'],
  ['Araştırma için topladığımız bilgilere ne denir?', 'Veri', ['Tahmin', 'Yönerge', 'Simetri'], 'Bir soruyu cevaplamak için toplanan bilgilere veri denir.'],
  ['Bir öğrenci veri toplarken aynı arkadaşına iki kez sorup iki kez işaretlerse ne olur?', 'Sonuç yanlış çıkar', ['Sonuç daha doğru olur', 'Hiçbir şey değişmez', 'Araştırma sorusu değişir'], 'Her kişiden bir kez veri alınmalıdır; aynı kişi iki kez sayılırsa sonuç yanlış olur.'],
  ['İyi bir araştırma sorusunun özelliği hangisidir?', 'Cevabı kişiden kişiye değişebilir ve hangi grupla ilgili olduğu bellidir', ['Tek bir doğru cevabı vardır', 'Yalnızca bir kişiye sorulur', 'Cevabı herkes için aynıdır'], 'Araştırma sorusu veri toplamayı gerektirir: grup belli olmalı ve cevaplar değişebilmelidir.']
]);
konu({ id: 'm3-6-1', sinif: 3, ders: 'mat', birim: 5, ad: 'Araştırma sorusu, çetele ve sıklık tablosu', cikti: 'MAT.3.4.1',
  bolumler: ['Veri ve araştırma sorusu', 'Çetele tutalım', 'Sıklık tablosu'],
  sahneler: [
    sKart(0, 'Veri nedir?', [
      ['Merhaba! Bugün veri toplamayı öğreniyoruz. Bir şeyi merak ettiğimizde cevabını bulmak için bilgi toplarız. Topladığımız bu bilgilere veri denir.', 'Veri: bir soruyu cevaplamak için toplanan bilgiler', 'Merhaba! Bir soruyu cevaplamak için topladığımız bilgilere veri denir.'],
      ['Bazı verilerin cevabı bir seçenektir: en sevilen meyve, göz rengi, okula geliş yolu gibi.', 'Seçenek veriler: en sevilen meyve, renk, geliş yolu'],
      ['Bazı verilerin cevabı ise sayarak bulunan bir sayıdır: kardeş sayısı, okunan kitap sayısı gibi.', 'Sayarak bulunan veriler: kardeş sayısı, kitap sayısı']
    ], ['Veriler bize merak ettiğimiz sorunun cevabını gösterir.', 'Veri topla, cevabı bul']),
    sKart(0, 'İyi bir araştırma sorusu', [
      ['Her soru araştırma sorusu değildir. "Benim en sevdiğim meyve hangisi?" sorusunun tek bir cevabı vardır; veri toplamaya gerek yoktur.', '"Benim en sevdiğim meyve hangisi?" → tek cevap', 'Tek cevabı olan sorular araştırma sorusu değildir.'],
      ['"Sınıfımızdaki öğrencilerin en sevdiği meyve hangisidir?" sorusunun cevabı ise kişiden kişiye değişir. Cevaplamak için veri toplamalıyız.', '"Sınıfımızın en sevdiği meyve hangisi?" → veri gerekir', 'Cevabı kişiden kişiye değişen sorular için veri toplarız.'],
      ['İyi bir araştırma sorusunda kimlere sorulacağı bellidir ve cevaplar değişebilir.', 'Grup belli + cevaplar değişebilir = araştırma sorusu']
    ]),
    sSira(0, 'Veri toplama planı', [
      ['Veri toplamadan önce plan yaparız. Önce araştırma sorumuzu belirleriz.', '❓', 'Soruyu belirle'],
      ['Sonra kimlere soracağımıza karar veririz.', '👧', 'Kime soracağını seç'],
      ['Herkese bir kez sorar, cevapları kaydederiz.', '📝', 'Sor ve kaydet'],
      ['En sonunda verileri tabloya ve grafiğe dökeriz.', '📊', 'Tablo ve grafik yap']
    ], ['Herkese yalnızca bir kez sormaya dikkat ederiz.', 'Herkese bir kez sor']),
    { b: 1, kur: function (S) {
      const bs = sBaslik(S, 'Çetele tutalım'), AD = ['Elma', 'Muz', 'Çilek'], N = [4, 2, 6], RK = ['#E0392B', '#B88A00', '#B3245F'], Y = [112, 164, 216], cer = S.e(0, 0, function (n) { svgEl('rect', { x: 50, y: 84, width: 330, height: 160, rx: 12, fill: '#FFFFFF', stroke: '#22305A', 'stroke-width': 3 }, n); svgEl('path', { d: 'M50 136h330M50 190h330M150 84v160', stroke: '#22305A', 'stroke-width': 2 }, n); AD.forEach(function (a, i) { yazi(n, 100, Y[i] + 7, a, 20, RK[i]); }); });
      const cz = [], sira = [0, 2, 1, 2, 0, 2, 2, 0, 1, 2, 0, 2], say = [0, 0, 0];
      sira.forEach(function (k) { const j = say[k]++, capraz = j === 4, x = 170 + (j > 4 ? 46 + (j - 5) * 9 : j * 9); cz.push(S.e(0, 0, function (n) { svgEl('path', { d: capraz ? 'M164 ' + (Y[k] + 12) + 'L204 ' + (Y[k] - 12) : 'M' + x + ' ' + (Y[k] - 15) + 'v30', stroke: '#22305A', 'stroke-width': 3.4, 'stroke-linecap': 'round' }, n); })); });
      const e1 = sKutu(S, 506, 120, 220, 56, 'mavi', 'Her cevap için bir çizgi', 18, 2), e2 = sKutu(S, 506, 190, 220, 56, 'pembe', '5. çizgi çapraz: beşli demet', 17, 2), e3 = sKutu(S, 320, 284, 420, 36, 'yesil', 'Elma 4 · Muz 2 · Çilek 6', 19, 1);
      S.adim('On iki arkadaşımıza en sevdikleri meyveyi soralım. Her cevap için o meyvenin karşısına bir çizgi çekeriz. Elma, çilek, muz, çilek.', 'Her cevap için o meyvenin karşısına bir çizgi çekeriz.', function () { gir(bs); gir(cer); gir(e1, 500, 3600); cz.slice(0, 4).forEach(function (e, i) { gir(e, 300, 8200 + i * 800); }); });
      S.adim('Cevaplar gelmeye devam ediyor: elma, çilek, çilek, elma, muz.', 'Cevaplar gelmeye devam ediyor.', function () { cz.slice(4, 9).forEach(function (e, i) { gir(e, 300, 2400 + i * 750); }); });
      S.adim('Çilek için beşinci çizgiyi öteki dördün üzerine çapraz çekeriz. Böylece beşli bir demet oluşur ve beşer beşer saymak kolaylaşır.', 'Beşinci çizgi çapraz çekilir: beşli demet.', function () { gir(cz[9], 500, 2200); gir(e2, 500, 3400); });
      S.adim('Son iki cevap: elma ve çilek. Bütün cevapları işledik. Elma dört, muz iki, çilek altı kişi tarafından söylendi. Bu tabloya çetele tablosu denir.', 'Çetele tablosu: Elma 4, Muz 2, Çilek 6', function () { gir(cz[10], 300, 900); gir(cz[11], 300, 1800); gir(e3, 500, 6400); });
    } },
    { b: 2, kur: function (S) {
      const bs = sBaslik(S, 'Sıklık tablosu'), V = [['Elma', 4], ['Muz', 2], ['Çilek', 6]], t1 = sSvg(S, 180, 160, tabloSvg(['Meyve', ''], V, 'cetele'), 330), ok = sOk(S, 342, 160, 388, 160, '#5B6C93'), t2 = sSvg(S, 496, 160, tabloSvg(['Meyve', 'Sayı'], V, 'siklik'), 270);
      const e1 = sKutu(S, 320, 262, 520, 40, 'sari', 'Sıklık: bir cevabın kaç kez söylendiği', 19, 1);
      S.adim('Çetele tablomuz hazır. Şimdi her satırdaki çizgileri sayalım ve sayıyla yazalım.', 'Çeteledeki çizgileri sayıp sayıyla yazarız.', function () { gir(bs); gir(t1); });
      S.adim('Elma dört, muz iki, çilek altı. Çizgilerin yerine sayıları yazdığımız bu tabloya sıklık tablosu denir.', 'Sıklık tablosu: Elma 4, Muz 2, Çilek 6', function () { gir(ok, 400, 300); gir(t2, 600, 900); });
      S.adim('Sıklık, bir cevabın kaç kez söylendiğini gösterir. Sıklıkları toplarsak kaç kişiye sorduğumuzu buluruz: dört artı iki artı altı, on iki.', 'Sıklıkların toplamı: 4 + 2 + 6 = 12 kişi', function () { gir(e1); });
      seritAdimi(S, ['Çetele veri toplarken, sıklık tablosu sonucu gösterirken işimize yarar.', 'Çetele → sıklık tablosu']);
    } },
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Bir soruyu cevaplamak için topladığımız bilgilere veri denir.', 'Veri: toplanan bilgiler', 'Bir soruyu cevaplamak için topladığımız bilgilere veri denir.'],
      ['Araştırma sorusunun cevabı kişiden kişiye değişir; kime sorulacağı bellidir.', 'Araştırma sorusu: grup belli, cevaplar değişir'],
      ['Veri toplarken çetele tutarız; beşinci çizgi çapraz çekilir.', 'Çetele: her cevap bir çizgi, beşincisi çapraz'],
      ['Çizgileri sayıyla yazınca sıklık tablosu oluşur.', 'Sıklık tablosu: çizgilerin sayısı']
    ])
  ],
  dene: DeneSayi(function (r) {
    const d1 = veriUret(r, { ust: 9, kategorik: true, n: 3 }), d2 = veriUret(r, { ust: 14, kategorik: true, n: 3 }), k1 = r.pick(d1.v), k2 = r.pick(d2.v), d3 = veriUret(r, { ust: 8, n: 4 }), a = r.int(2, 4), b = r.int(1, 4);
    return [
      { yonerge: 'Çetele tablosuna bak. "' + k1[0] + '" satırındaki çizgileri say.', gorsel: tabloSvg([d1.t.ad, ''], d1.v, 'cetele'), soru: '"' + k1[0] + '" kaç kez söylenmiş?', cevap: k1[1], ipucu: 'Çapraz çizgili demet 5 çizgidir. Demetleri beşer say, sonra tek çizgileri ekle.', tebrik: 'Doğru! "' + k1[0] + '" ' + k1[1] + ' kez söylenmiş.' },
      { yonerge: 'Bu tabloda sayılar daha büyük. Beşli demetleri kullan.', gorsel: tabloSvg([d2.t.ad, ''], d2.v, 'cetele'), soru: '"' + k2[0] + '" kaç kez söylenmiş?', cevap: k2[1], ipucu: Math.floor(k2[1] / 5) + ' demet var: ' + (Math.floor(k2[1] / 5) * 5) + '. Üzerine tek çizgileri ekle.', tebrik: 'Harika! ' + (Math.floor(k2[1] / 5) * 5) + ' + ' + (k2[1] % 5) + ' = ' + k2[1] + '.' },
      { yonerge: 'Çeteleyi sayıya çevir.', soru: a + ' beşli demet ve ' + b + ' tek çizgi hangi sayıyı gösterir?', cevap: a * 5 + b, ipucu: a + ' demet ' + (a * 5) + ' eder. Üzerine ' + b + ' ekle.', tebrik: 'Doğru! ' + (a * 5) + ' + ' + b + ' = ' + (a * 5 + b) + '.' },
      { yonerge: 'Sıklık tablosundaki sayıları topla: araştırmaya kaç öğrenci katılmış?', gorsel: tabloSvg([d3.t.ad, 'Öğrenci sayısı'], d3.v, 'siklik'), soru: 'Toplam kaç öğrenci?', cevap: d3.top, ipucu: 'Bütün satırları topla: ' + d3.v.map(function (x) { return x[1]; }).join(' + ') + '.', tebrik: 'Harika! Toplam ' + d3.top + ' öğrenci.' }
    ];
  }),
  turler: ['vrSoru', 'vrTur', 'vrPlan', 'vrCetele', 'vrCeteleYaz', 'vrSiklik', 'vrToplam'],
  bolumTur: [['vrSoru', 'vrTur', 'vrPlan'], ['vrCetele', 'vrCeteleYaz'], ['vrSiklik', 'vrToplam']]
});

/* ================= nokta grafiği ve şekil grafiği ================= */
turEkle('grOku', 'MAT.3.4.1', function (r) {
  const d = veriUret(r, {}), nokta = r() < 0.5, k = r.pick(d.v), s = sayiSecenek(r, k[1], r.shuffle(d.v.map(function (x) { return x[1]; }).concat([k[1] + 1, k[1] - 1, k[1] + 2]).filter(function (x) { return x !== k[1] && x > 0; })), 1, 30);
  return { q: 'Araştırma sorusu: "' + d.t.soru + '" ' + (nokta ? 'Nokta' : 'Şekil') + ' grafiğine göre ' + vrKisi(d, k[0]) + ' kaç öğrenci vardır?', svg: vrGoster(r, d, nokta ? 'nokta' : 'sekil'), gk: vrKimlik(d) + k[0] + nokta, opts: s.opts, ans: s.ans, uzun: false, kanit: { v: d.v, k: k[0] }, why: 'Grafikte her ' + (nokta ? 'nokta' : 'şekil') + ' bir öğrenciyi gösterir. "' + k[0] + '" için ' + k[1] + ' ' + (nokta ? 'nokta' : 'şekil') + ' var.' };
});
turEkle('grEn', 'MAT.3.4.1', function (r) {
  const cok = r() < 0.5, d = veriUret(r, cok ? { tekEnCok: true } : { tekEnAz: true }), nokta = r() < 0.5, c = cok ? d.enCok : d.enAz, s = secenekKur(r, c[0], d.v.filter(function (x) { return x[0] !== c[0]; }).map(function (x) { return x[0]; }));
  return { q: 'Araştırma sorusu: "' + d.t.soru + '" ' + (nokta ? 'Nokta' : 'Şekil') + ' grafiğine göre en ' + (cok ? 'çok' : 'az') + ' öğrencinin verdiği cevap hangisidir?', svg: vrGoster(r, d, nokta ? 'nokta' : 'sekil'), gk: vrKimlik(d) + cok + nokta, opts: s.opts, ans: s.ans, uzun: false, kanit: { v: d.v, cok: cok }, why: 'En ' + (cok ? 'çok' : 'az') + ' ' + (nokta ? 'nokta' : 'şekil') + ' "' + c[0] + '" için çizilmiş: ' + c[1] + ' tane. ' + d.v.filter(function (x) { return x[0] !== c[0]; }).map(function (x) { return x[0] + ' ' + x[1]; }).join(', ') + '.' };
});
turEkle('grKarsilastir', 'MAT.3.4.1', function (r) {
  const d = veriUret(r, { esitsiz: true }), ik = r.shuffle(d.v).slice(0, 2), a = ik[0][1] > ik[1][1] ? ik[0] : ik[1], b = ik[0][1] > ik[1][1] ? ik[1] : ik[0], f = a[1] - b[1], nokta = r() < 0.5, s = sayiSecenek(r, f, r.shuffle([a[1] + b[1], a[1], b[1], f + 1, f - 1, f + 2].filter(function (x) { return x !== f && x > 0; })), 1, 30);
  return { q: (nokta ? 'Nokta' : 'Şekil') + ' grafiğine göre "' + a[0] + '" cevabını verenler, "' + b[0] + '" cevabını verenlerden kaç kişi fazladır?', svg: vrGoster(r, d, nokta ? 'nokta' : 'sekil'), gk: vrKimlik(d) + a[0] + b[0] + nokta, opts: s.opts, ans: s.ans, uzun: false, kanit: { v: d.v, a: a[0], b: b[0] }, why: '"' + a[0] + '" için ' + a[1] + ', "' + b[0] + '" için ' + b[1] + ' ' + (nokta ? 'nokta' : 'şekil') + ' var. Fark: ' + a[1] + ' − ' + b[1] + ' = ' + f + '.' };
});
turEkle('grTablodan', 'MAT.3.4.1', function (r) {
  const d = veriUret(r, {}), t = r.int(0, 1), k = r.pick(d.v), nokta = r() < 0.5, c = t === 0 ? k[1] : d.top, s = sayiSecenek(r, c, r.shuffle([d.top, k[1], c + 1, c - 1, d.v.length, c + 2, d.enCok[1]].filter(function (x) { return x !== c && x > 0; })), 1, 80);
  return { q: 'Sıklık tablosundaki veriler ' + (nokta ? 'nokta' : 'şekil') + ' grafiğiyle gösterilecektir. ' + (t === 0 ? '"' + k[0] + '" için kaç ' + (nokta ? 'nokta' : 'şekil') + ' çizilmelidir?' : 'Grafikte toplam kaç ' + (nokta ? 'nokta' : 'şekil') + ' bulunur?'), svg: tabloSvg([d.t.ad, 'Öğrenci sayısı'], d.v, 'siklik'), gk: vrKimlik(d) + t + k[0] + nokta, opts: s.opts, ans: s.ans, uzun: false, kanit: { v: d.v, t: t, k: k[0] }, why: 'Grafikte her ' + (nokta ? 'nokta' : 'şekil') + ' bir veriyi gösterir. ' + (t === 0 ? '"' + k[0] + '" satırındaki sayı ' + k[1] + ' olduğu için ' + k[1] + ' tane çizilir.' : 'Bütün veriler için toplam ' + d.v.map(function (x) { return x[1]; }).join(' + ') + ' = ' + d.top + ' tane çizilir.') };
});
turEkle('grEsit', 'MAT.3.4.1', function (r) {
  const d = veriUret(r, { esit: true, n: 4 }), say = {}; d.v.forEach(function (x) { (say[x[1]] = say[x[1]] || []).push(x[0]); });
  const cift = Object.keys(say).filter(function (k) { return say[k].length === 2; })[0], dg = say[cift][0] + ' ve ' + say[cift][1], ad = d.v.map(function (x) { return x[0]; }), yan = [];
  for (let i = 0; i < ad.length; i++) for (let j = i + 1; j < ad.length; j++) { const m = ad[i] + ' ve ' + ad[j]; if (m !== dg && d.v[i][1] !== d.v[j][1]) yan.push(m); }
  const nokta = r() < 0.5, s = secenekKur(r, dg, yan);
  return { q: (nokta ? 'Nokta' : 'Şekil') + ' grafiğine göre hangi iki cevap eşit sayıda öğrenci tarafından verilmiştir?', svg: vrGoster(r, d, nokta ? 'nokta' : 'sekil'), gk: vrKimlik(d) + nokta, opts: s.opts, ans: s.ans, uzun: false, kanit: { v: d.v }, why: '"' + say[cift][0] + '" ve "' + say[cift][1] + '" için ' + cift + '\'er ' + (nokta ? 'nokta' : 'şekil') + ' çizilmiş; ikisi eşittir.' };
});
soruListe('grBilgi', 'MAT.3.4.1', [
  ['Nokta grafiğinde her nokta neyi gösterir?', 'Bir veriyi (bir kişinin cevabını)', ['Beş veriyi', 'Bir kategorinin adını', 'Grafiğin başlığını'], 'Nokta grafiğinde her nokta bir veriye karşılık gelir.'],
  ['Şekil grafiğinde 6 öğrencinin cevabını göstermek için kaç şekil çizilir?', '6', ['1', '3', '12'], 'Her şekil bir veriyi gösterir: 6 öğrenci için 6 şekil çizilir.'],
  ['Grafikler ne işe yarar?', 'Verileri bir bakışta görmemizi ve karşılaştırmamızı sağlar', ['Verileri gizler', 'Yeni veri üretir', 'Araştırma sorusunu değiştirir'], 'Grafikler verilerin görsel gösterimidir; karşılaştırmayı kolaylaştırır.'],
  ['Nokta grafiğinde noktalar nasıl yerleştirilir?', 'Her cevabın üzerine, eşit aralıklarla üst üste', ['Rastgele', 'Hepsi tek bir cevabın üzerine', 'Yan yana, karışık'], 'Noktalar ilgili cevabın üzerine eşit aralıklarla üst üste dizilir; böylece yükseklikler doğru karşılaştırılır.'],
  ['Bir nokta grafiğinde "Yaz" üzerinde hiç nokta yoksa bu ne anlama gelir?', 'Hiç kimse "Yaz" cevabını vermemiştir', ['Herkes "Yaz" cevabını vermiştir', 'Grafik yanlış çizilmiştir', '"Yaz" en çok söylenen cevaptır'], 'Nokta sayısı cevabı verenlerin sayısıdır; nokta yoksa o cevabı veren yoktur.'],
  ['Aşağıdakilerden hangisi verileri göstermenin bir yolu değildir?', 'Çarpım tablosu', ['Çetele tablosu', 'Sıklık tablosu', 'Nokta grafiği'], 'Veriler çetele, sıklık tablosu, şekil grafiği ve nokta grafiğiyle gösterilir. Çarpım tablosu bir veri gösterimi değildir.'],
  ['Şekil grafiğinde şekillerin aynı büyüklükte ve hizalı çizilmesi neden önemlidir?', 'Satırları doğru karşılaştırabilmek için', ['Grafiği daha renkli yapmak için', 'Daha az şekil çizmek için', 'Önemli değildir'], 'Şekiller farklı büyüklükte ya da dağınık olursa uzun görünen satır yanıltıcı olabilir.']
]);
konu({ id: 'm3-6-2', sinif: 3, ders: 'mat', birim: 5, ad: 'Şekil grafiği ve nokta grafiği', cikti: 'MAT.3.4.1',
  bolumler: ['Şekil grafiği', 'Nokta grafiği', 'Tablodan grafiğe'],
  sahneler: [
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'Şekil grafiği'), V = [['Elma', 4], ['Muz', 2], ['Çilek', 6]], x0 = 150, Y = [112, 162, 212], cer = S.e(0, 0, function (n) { svgEl('path', { d: 'M' + (x0 - 14) + ' 84V240', stroke: '#22305A', 'stroke-width': 3 }, n); V.forEach(function (v, i) { yazi(n, x0 - 26, Y[i] + 7, v[0], 19, '#22305A', 'end'); svgEl('path', { d: 'M40 ' + (Y[i] + 26) + 'H420', stroke: '#C9D5EC', 'stroke-width': 1.4 }, n); }); });
      const sk = V.map(function (v, i) { const l = []; for (let k = 0; k < v[1]; k++) l.push(sEmoji(S, x0 + 12 + k * 40, Y[i], ['🍎', '🍌', '🍓'][i], 28)); return l; }), e1 = sKutu(S, 520, 130, 200, 60, 'mavi', 'Her şekil bir öğrenci', 18, 2), e2 = sKutu(S, 520, 208, 200, 60, 'yesil', 'En uzun satır: çilek', 18, 2);
      S.adim('Merhaba! Bugün verilerimizi grafikle göstermeyi öğreniyoruz. Sıklık tablomuzda elma dört, muz iki, çilek altı kişi tarafından söylenmişti. Her öğrenci için bir meyve şekli çizelim.', 'Merhaba! Her öğrenci için bir şekil çizeriz.', function () { gir(bs); gir(cer); sk[0].forEach(function (e, k) { gir(e, 300, 9800 + k * 350); }); });
      S.adim('Muz için iki, çilek için altı şekil çizeriz. Şekilleri aynı büyüklükte ve alt alta hizalı yerleştiririz.', 'Muz 2, çilek 6 şekil. Şekiller aynı büyüklükte ve hizalı.', function () { sk[1].forEach(function (e, k) { gir(e, 300, 400 + k * 350); }); sk[2].forEach(function (e, k) { gir(e, 300, 1800 + k * 350); }); gir(e1, 500, 4600); });
      S.adim('Bu bir şekil grafiğidir. Grafiğe bakınca en uzun satırın çilek olduğunu hemen görürüz: en sevilen meyve çilek.', 'Şekil grafiği: en uzun satır en çok söylenen cevap.', function () { gir(e2); });
      seritAdimi(S, ['Şekil grafiğinde her şekil bir veriyi gösterir.', 'Her şekil = 1 veri']);
    } },
    { b: 1, kur: function (S) {
      const bs = sBaslik(S, 'Nokta grafiği'), V = [['0', 3], ['1', 6], ['2', 4], ['3', 1]], X = [90, 170, 250, 330], yb = 250, eks = S.e(0, 0, function (n) { svgEl('path', { d: 'M50 ' + yb + 'H372', stroke: '#22305A', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, n); V.forEach(function (v, i) { svgEl('path', { d: 'M' + X[i] + ' ' + yb + 'v8', stroke: '#22305A', 'stroke-width': 3 }, n); yazi(n, X[i], yb + 28, v[0], 20, '#22305A'); }); yazi(n, 211, yb + 50, 'Kardeş sayısı', 15, '#5B6C93'); });
      const nk = V.map(function (v, i) { const l = []; for (let k = 0; k < v[1]; k++) l.push(S.e(X[i], yb - 16 - k * 26, function (n) { svgEl('circle', { cx: 0, cy: 0, r: 10.5, fill: '#257DE0', stroke: '#fff', 'stroke-width': 2 }, n); })); return l; }), e1 = sKutu(S, 506, 120, 220, 60, 'mavi', 'Her nokta bir öğrenci', 18, 2), e2 = sKutu(S, 506, 198, 220, 60, 'yesil', 'En yüksek sütun: 1 kardeş', 17, 2);
      S.adim('Şimdi başka bir araştırma yapalım: sınıfımızdaki öğrencilerin kaç kardeşi var? Cevaplar sıfır, bir, iki ya da üç. Bu sayıları bir çizginin üzerine sırayla yazarız.', 'Soru: kaç kardeşin var? Cevaplar çizgi üzerine sırayla yazılır.', function () { gir(bs); gir(eks, 600, 6200); });
      S.adim('Her öğrenci için, verdiği cevabın üzerine bir nokta koyarız. Kardeşi olmayan üç öğrenci var: sıfırın üzerine üç nokta. Bir kardeşi olan altı öğrenci: birin üzerine altı nokta.', 'Her öğrenci için cevabının üzerine bir nokta konur.', function () { nk[0].forEach(function (e, k) { gir(e, 300, 5200 + k * 450); }); nk[1].forEach(function (e, k) { gir(e, 300, 9400 + k * 400); }); gir(e1, 500, 1200); });
      S.adim('İki kardeşi olan dört, üç kardeşi olan bir öğrenci var. Bu grafiğe nokta grafiği denir. En yüksek nokta sütunu birin üzerinde: en çok öğrencinin bir kardeşi var.', 'Nokta grafiği: en yüksek sütun en çok verilen cevap.', function () { nk[2].forEach(function (e, k) { gir(e, 300, 300 + k * 400); }); nk[3].forEach(function (e, k) { gir(e, 300, 2600 + k * 400); }); gir(e2, 500, 7600); });
      seritAdimi(S, ['Nokta grafiğinde her nokta bir veriyi gösterir.', 'Her nokta = 1 veri']);
    } },
    { b: 2, kur: function (S) {
      const bs = sBaslik(S, 'Tablodan grafiğe'), V = [['Kedi', 5], ['Köpek', 3], ['Kuş', 4]], t1 = sSvg(S, 150, 164, tabloSvg(['Hayvan', 'Sayı'], V, 'siklik'), 260), ok = sOk(S, 286, 164, 326, 164, '#5B6C93'), g1 = sSvg(S, 478, 164, noktaGrafikSvg(V, 'Hayvan'), 300);
      const e1 = sKutu(S, 320, 274, 540, 38, 'sari', 'Tablodaki sayı kadar nokta: Kedi 5 · Köpek 3 · Kuş 4', 17, 1);
      S.adim('Bir sıklık tablosundan grafik çizmek kolaydır. Tabloda kedi beş, köpek üç, kuş dört kişi tarafından söylenmiş.', 'Sıklık tablosu: Kedi 5, Köpek 3, Kuş 4', function () { gir(bs); gir(t1); });
      S.adim('Her satırdaki sayı kadar nokta çizeriz: kedinin üzerine beş, köpeğin üzerine üç, kuşun üzerine dört nokta.', 'Her satırdaki sayı kadar nokta çizilir.', function () { gir(ok, 400, 300); gir(g1, 700, 900); gir(e1, 500, 5200); });
      seritAdimi(S, ['Tablo ile grafik aynı verileri gösterir; grafik daha kolay karşılaştırılır.', 'Tablo ve grafik: aynı veri, farklı gösterim']);
    } },
    sKart(2, 'Grafik çizerken nelere dikkat ederiz?', [
      ['Grafik çizerken dört şeye dikkat ederiz. Bir: grafiğin neyi gösterdiğini yazarız.', '1. Grafiğin neyi gösterdiğini yaz.', 'Bir: grafiğin neyi gösterdiğini yazarız.'],
      ['İki: bütün cevapları sırayla ve eşit aralıklarla yerleştiririz.', '2. Cevapları eşit aralıklarla yerleştir.'],
      ['Üç: her veri için tek bir nokta ya da şekil çizeriz.', '3. Her veri için bir nokta ya da şekil çiz.'],
      ['Dört: noktaları ve şekilleri aynı büyüklükte, hizalı çizeriz.', '4. Aynı büyüklükte ve hizalı çiz.']
    ]),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Grafikler, verilerin resimle gösterilmesidir.', 'Grafik: verilerin görsel gösterimi', 'Grafikler, verilerin resimle gösterilmesidir.'],
      ['Şekil grafiğinde her şekil bir veriyi gösterir.', 'Şekil grafiği: her şekil 1 veri'],
      ['Nokta grafiğinde her nokta bir veriyi gösterir.', 'Nokta grafiği: her nokta 1 veri'],
      ['En uzun satır ya da en yüksek sütun, en çok verilen cevabı gösterir.', 'En uzun / en yüksek: en çok verilen cevap']
    ])
  ],
  dene: DeneSayi(function (r) {
    const d1 = veriUret(r, { kategorik: true, n: 3, ust: 7 }), k1 = r.pick(d1.v), d2 = veriUret(r, { tema: VR_TEMA[6], n: 4, ust: 7 }), k2 = r.pick(d2.v), d3 = veriUret(r, { kategorik: true, n: 4, ust: 7, esitsiz: true }), ik = r.shuffle(d3.v).slice(0, 2), a = ik[0][1] > ik[1][1] ? ik[0] : ik[1], b = ik[0][1] > ik[1][1] ? ik[1] : ik[0], d4 = veriUret(r, { n: 4, ust: 6 });
    return [
      { yonerge: 'Şekil grafiğine bak. Her şekil bir öğrenciyi gösteriyor.', gorsel: sekilGrafikSvg(d1.v, d1.t.emoji, 'öğrenci'), soru: '"' + k1[0] + '" cevabını kaç öğrenci vermiş?', cevap: k1[1], ipucu: '"' + k1[0] + '" satırındaki şekilleri tek tek say.', tebrik: 'Doğru! "' + k1[0] + '" için ' + k1[1] + ' şekil var.' },
      { yonerge: 'Şimdi bir nokta grafiği. Araştırma sorusu: kaç kardeşin var?', gorsel: noktaGrafikSvg(d2.v, d2.t.ad), soru: k2[0] + ' kardeşi olan kaç öğrenci var?', cevap: k2[1], ipucu: k2[0] + ' sayısının üzerindeki noktaları say.', tebrik: 'Harika! ' + k2[0] + ' kardeşi olan ' + k2[1] + ' öğrenci var.' },
      { yonerge: 'İki cevabı karşılaştır.', gorsel: noktaGrafikSvg(d3.v, d3.t.ad), soru: '"' + a[0] + '", "' + b[0] + '" cevabından kaç kişi fazla?', cevap: a[1] - b[1], ipucu: 'Önce iki sütundaki noktaları say: ' + a[1] + ' ve ' + b[1] + '. Sonra çıkar.', tebrik: 'Doğru! ' + a[1] + ' − ' + b[1] + ' = ' + (a[1] - b[1]) + '.' },
      { yonerge: 'Bu tablo grafiğe dönüştürülecek. Toplam kaç nokta çizilir?', gorsel: tabloSvg([d4.t.ad, 'Öğrenci sayısı'], d4.v, 'siklik'), soru: 'Grafikte toplam kaç nokta olur?', cevap: d4.top, ipucu: 'Her veri için bir nokta çizilir: bütün sayıları topla.', tebrik: 'Harika! ' + d4.v.map(function (x) { return x[1]; }).join(' + ') + ' = ' + d4.top + ' nokta.' }
    ];
  }),
  turler: ['grOku', 'grEn', 'grKarsilastir', 'grTablodan', 'grEsit', 'grBilgi'],
  bolumTur: [['grOku', 'grBilgi'], ['grEn', 'grEsit', 'grKarsilastir'], ['grTablodan']]
});

/* ================= yorumlama ve karar verme ================= */
function yrIfadeler(r, d) {
  const dg = [], yn = [], v = d.v, s = v.map(function (x) { return x[1]; }), mx = Math.max.apply(null, s), mn = Math.min.apply(null, s);
  v.forEach(function (x) { (x[1] === mx && s.filter(function (q) { return q === mx; }).length === 1 ? dg : yn).push('En çok verilen cevap "' + x[0] + '" olmuştur.'); (x[1] === mn && s.filter(function (q) { return q === mn; }).length === 1 ? dg : yn).push('En az verilen cevap "' + x[0] + '" olmuştur.'); });
  for (let i = 0; i < v.length; i++) for (let j = 0; j < v.length; j++) if (i !== j) { (v[i][1] > v[j][1] ? dg : yn).push('"' + v[i][0] + '" cevabını verenler, "' + v[j][0] + '" cevabını verenlerden fazladır.'); if (i < j) (v[i][1] === v[j][1] ? dg : yn).push('"' + v[i][0] + '" ile "' + v[j][0] + '" cevaplarını verenlerin sayısı eşittir.'); }
  dg.push('Araştırmaya ' + d.top + ' öğrenci katılmıştır.'); yn.push('Araştırmaya ' + (d.top + r.pick([-2, -1, 1, 2, 3])) + ' öğrenci katılmıştır.');
  return { dg: dg, yn: yn };
}
turEkle('yrCevap', 'MAT.3.4.1', function (r) {
  const d = veriUret(r, { tekEnCok: true }), s = secenekKur(r, d.enCok[0], d.v.filter(function (x) { return x[0] !== d.enCok[0]; }).map(function (x) { return x[0]; }));
  return { q: 'Araştırma sorusu: "' + d.t.soru + '" Verilere göre ' + (d.t.nicel ? 'en çok öğrencinin verdiği cevap hangisidir?' : 'bu sorunun cevabı hangisidir?'), svg: vrGoster(r, d), gk: vrKimlik(d), opts: s.opts, ans: s.ans, uzun: false, kanit: { v: d.v }, why: 'En çok öğrenci "' + d.enCok[0] + '" cevabını vermiştir (' + d.enCok[1] + ' öğrenci). Ötekiler: ' + d.v.filter(function (x) { return x[0] !== d.enCok[0]; }).map(function (x) { return x[0] + ' ' + x[1]; }).join(', ') + '.' };
});
turEkle('yrKarar', 'MAT.3.4.1', function (r) {
  const d = veriUret(r, { tekEnCok: true, kategorik: true }), s = secenekKur(r, d.enCok[0], d.v.filter(function (x) { return x[0] !== d.enCok[0]; }).map(function (x) { return x[0]; }));
  return { q: 'Sınıftaki öğrencilere "' + d.t.soru.replace('Sınıfımızdaki öğrencilerin e', 'E').replace('Sınıfımızdaki öğrenciler o', 'O') + '" diye sorulmuş ve veriler aşağıdaki gibi çıkmıştır. ' + d.t.karar, svg: vrGoster(r, d), gk: vrKimlik(d) + 'k', opts: s.opts, ans: s.ans, uzun: false, kanit: { v: d.v }, why: 'Karar verirken verilere bakarız. En çok öğrenci "' + d.enCok[0] + '" demiştir (' + d.enCok[1] + ' öğrenci); bu yüzden karar "' + d.enCok[0] + '" olmalıdır.' };
});
turEkle('yrDogru', 'MAT.3.4.1', function (r) {
  const d = veriUret(r, { n: 3 }), f = yrIfadeler(r, d), dg = r.pick(f.dg), s = secenekKur(r, dg, f.yn);
  return { q: 'Verilere göre aşağıdaki yorumlardan hangisi doğrudur?', svg: vrGoster(r, d), gk: vrKimlik(d) + dg, opts: s.opts, ans: s.ans, uzun: true, kanit: { v: d.v }, why: 'Verilere göre: ' + d.v.map(function (x) { return x[0] + ' ' + x[1]; }).join(', ') + '; toplam ' + d.top + ' öğrenci. Buna göre doğru yorum: ' + dg };
});
turEkle('yrYanlis', 'MAT.3.4.1', function (r) {
  const d = veriUret(r, { n: 3, esitsiz: true }), f = yrIfadeler(r, d), yn = r.pick(f.yn), s = secenekKur(r, yn, f.dg);
  return { q: 'Verilere göre aşağıdaki yorumlardan hangisi yanlıştır?', svg: vrGoster(r, d), gk: vrKimlik(d) + yn, opts: s.opts, ans: s.ans, uzun: true, kanit: { v: d.v }, why: 'Verilere göre: ' + d.v.map(function (x) { return x[0] + ' ' + x[1]; }).join(', ') + '; toplam ' + d.top + ' öğrenci. Buna göre yanlış olan yorum: ' + yn };
});
turEkle('yrFark', 'MAT.3.4.1', function (r) {
  const d = veriUret(r, { tekEnCok: true, tekEnAz: true }), f = d.enCok[1] - d.enAz[1], s = sayiSecenek(r, f, r.shuffle([d.enCok[1], d.enAz[1], d.enCok[1] + d.enAz[1], f + 1, f - 1, f + 2].filter(function (x) { return x !== f && x > 0; })), 1, 40);
  return { q: 'Verilere göre en çok verilen cevap ile en az verilen cevap arasında kaç öğrenci fark vardır?', svg: vrGoster(r, d), gk: vrKimlik(d) + 'f', opts: s.opts, ans: s.ans, uzun: false, kanit: { v: d.v }, why: 'En çok: "' + d.enCok[0] + '" (' + d.enCok[1] + '). En az: "' + d.enAz[0] + '" (' + d.enAz[1] + '). Fark: ' + d.enCok[1] + ' − ' + d.enAz[1] + ' = ' + f + '.' };
});
soruListe('yrDegisir', 'MAT.3.4.1', [
  ['3/A sınıfında yapılan "en sevilen meyve" araştırmasında en çok çilek çıktı. Aynı araştırma 3/B sınıfında yapılırsa sonuç için ne söylenebilir?', 'Farklı çıkabilir; çünkü öğrenciler farklıdır', ['Kesinlikle yine çilek çıkar', 'Kesinlikle elma çıkar', 'Hiç veri toplanamaz'], 'Sonuçlar veri toplanan gruba bağlıdır. Başka bir grupta farklı çıkabilir.'],
  ['Bugün yapılan bir araştırma bir ay sonra aynı sınıfta yeniden yapılırsa sonuç için ne söylenebilir?', 'Değişebilir; çünkü tercihler zamanla değişebilir', ['Hiç değişmez', 'Tam tersi çıkar', 'Sıfır olur'], 'Veriler zamanla değişebilir; bu yüzden sonuçlar toplandığı zaman için geçerlidir.'],
  ['Sınıfımızda yapılan bir araştırmanın sonucu kimler için geçerlidir?', 'Yalnızca sınıfımızdaki öğrenciler için', ['Bütün dünyadaki çocuklar için', 'Bütün öğretmenler için', 'Hiç kimse için'], 'Bir araştırmanın sonucu, verinin toplandığı grup için geçerlidir.'],
  ['Bir araştırmada yalnızca 2 öğrenciye soru soruldu. Bu sonuç bütün sınıf için güvenilir midir?', 'Hayır; bütün sınıfın düşüncesini göstermez', ['Evet; 2 kişi yeterlidir', 'Evet; çünkü hızlıdır', 'Soru sormaya gerek yoktur'], 'Sınıfla ilgili bir soru için sınıftaki bütün öğrencilerden veri toplanmalıdır.'],
  ['Araştırma sonucunu yorumlarken neye dayanırız?', 'Topladığımız verilere', ['Kendi tahminimize', 'En yakın arkadaşımızın isteğine', 'Şansa'], 'Yorum ve kararlar toplanan verilere dayanmalıdır.'],
  ['Bir grafikte "Muz" satırı en kısadır. Hangi yorum doğrudur?', 'En az öğrenci "Muz" cevabını vermiştir', ['Muz en çok sevilen meyvedir', 'Muzu hiç kimse sevmez', 'Muz en pahalı meyvedir'], 'En kısa satır en az verilen cevabı gösterir. Grafikten yalnızca toplanan veriyle ilgili yorum yapılır.'],
  ['Araştırma bittikten sonra son olarak ne yapılır?', 'Sonuçlar araştırma sorusuna göre değerlendirilir', ['Veriler silinir', 'Yeni bir çetele tutulur', 'Grafik yırtılır'], 'Araştırmanın sonunda, başta sorduğumuz soruya verilerle cevap veririz.']
]);
konu({ id: 'm3-6-3', sinif: 3, ders: 'mat', birim: 5, ad: 'Verileri yorumlayalım, karar verelim', cikti: 'MAT.3.4.1',
  bolumler: ['Grafiği yorumlayalım', 'Veriye dayalı karar', 'Sonuçlar değişebilir'],
  sahneler: [
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'Grafiği yorumlayalım'), V = [['Futbol', 7], ['Basketbol', 4], ['Voleybol', 4], ['Yüzme', 2]], g = sSvg(S, 190, 176, noktaGrafikSvg(V, 'Spor'), 350);
      const e = [sKutu(S, 500, 106, 240, 44, 'yesil', 'En çok: futbol (7)', 17, 1), sKutu(S, 500, 158, 240, 44, 'pembe', 'En az: yüzme (2)', 17, 1), sKutu(S, 500, 210, 240, 44, 'mavi', 'Eşit: basketbol ve voleybol', 16, 1), sKutu(S, 500, 262, 240, 44, 'sari', 'Toplam: 17 öğrenci', 17, 1)];
      S.adim('Merhaba! Bugün verileri yorumlamayı öğreniyoruz. Sınıfımıza "En sevdiğin spor hangisi?" diye sorduk ve bu nokta grafiğini çizdik.', 'Merhaba! Soru: en sevdiğin spor hangisi?', function () { gir(bs); gir(g, 700, 3200); });
      S.adim('En yüksek sütun futbolun üzerinde: en çok sevilen spor futbol. En alçak sütun yüzmenin üzerinde: en az söylenen yüzme.', 'En çok: futbol · En az: yüzme', function () { gir(e[0], 500, 600); gir(e[1], 500, 4600); });
      S.adim('Basketbol ile voleybolun sütunları aynı yükseklikte: ikisini seçenlerin sayısı eşit. Bütün noktaları sayarsak on yedi öğrenciye sorduğumuzu buluruz.', 'Basketbol = voleybol · Toplam 17 öğrenci', function () { gir(e[2], 500, 600); gir(e[3], 500, 5600); });
      seritAdimi(S, ['Yorum yaparken yalnızca grafikte gördüklerimizi söyleriz.', 'Yorum: grafikte ne görüyorsak o']);
    } },
    sYazi(1, 'Veriye dayalı karar', [
      ['Topladığımız veriler karar vermemize yardım eder. Araştırma sorumuz şuydu: sınıfımızın en sevdiği spor hangisi?', 'Soru: Sınıfımızın en sevdiği spor hangisi?', { kutu: 'gri' }],
      ['Verilere göre cevap futbol.', 'Cevap: futbol (7 öğrenci)', { kutu: 'yesil' }],
      ['Öyleyse beden eğitimi dersinde bir turnuva yapılacaksa futbol turnuvası yapmak, en çok öğrenciyi mutlu eder.', 'Karar: futbol turnuvası yapalım', { kutu: 'mavi' }],
      ['Kararımızı tahmine göre değil, verilere göre verdik.', 'Karar verilere dayanır, tahmine değil', { kutu: 'sari' }]
    ], ['İyi kararlar verilere dayanır.', 'Veriye bak, öyle karar ver']),
    sKart(2, 'Sonuçlar değişebilir', [
      ['Bu sonuç yalnızca bizim sınıfımız için geçerlidir. Aynı soruyu başka bir sınıfa sorsaydık sonuç farklı çıkabilirdi.', 'Başka sınıfta sonuç farklı çıkabilir.', 'Başka bir sınıfta sonuç farklı çıkabilir.'],
      ['Aynı soruyu bir ay sonra sorsak da sonuç değişebilir; çünkü tercihler zamanla değişir.', 'Başka bir zamanda sonuç değişebilir.'],
      ['Bu yüzden yorum yaparken "bizim sınıfımızda, bugün" demeyi unutmayız.', 'Sonuç: veriyi topladığımız grup ve zaman için geçerli']
    ], ['Bir araştırmanın sonucu, verinin toplandığı grup için geçerlidir.', 'Sonuç, veri toplanan grup için geçerli']),
    sSira(2, 'Bir araştırmanın yolculuğu', [
      ['Bir araştırmanın bütün adımlarını hatırlayalım. Önce merak ettiğimiz soruyu sorarız.', '❓', 'Soru sor'],
      ['Veri toplar, çetele tutarız.', '📝', 'Veri topla'],
      ['Tablo ve grafik yaparız.', '📊', 'Tablo ve grafik yap'],
      ['Sonuçları yorumlar, kararımızı veririz.', '💡', 'Yorumla ve karar ver']
    ], ['Soru sor, veri topla, göster, yorumla.', 'Soru → veri → grafik → yorum'], 'Sonuçlar bazen yeni sorular doğurur; o zaman araştırma yeniden başlar.'),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Grafiğe bakarak en çok, en az ve eşit olan cevapları buluruz.', 'Grafikten: en çok, en az, eşit olanlar', 'Grafiğe bakarak en çok, en az ve eşit olan cevapları buluruz.'],
      ['Araştırma sorumuzu verilere bakarak cevaplarız.', 'Soruya verilerle cevap ver.'],
      ['Kararlarımızı tahmine göre değil, verilere göre veririz.', 'Karar: veriye dayalı'],
      ['Sonuçlar başka grupta ya da başka zamanda değişebilir.', 'Sonuçlar gruba ve zamana göre değişebilir.']
    ])
  ],
  dene: DeneSecim(function (r) {
    const l = [];
    ['yrCevap', 'grEn', 'yrDogru', 'yrKarar'].forEach(function (t, i) { const q = TURLER[t](Rast(r.int(1, 999999))); l.push({ yonerge: i === 0 ? 'Verileri incele ve araştırma sorusunu cevapla.' : i === 2 ? 'Şimdi yorumları tek tek verilerle karşılaştır.' : i === 3 ? 'Son tur: verilere bakarak karar ver.' : 'Grafiği dikkatle oku.', gorsel: q.svg, soru: q.q, secenekler: q.opts, dogru: q.ans, ipucu: 'Her cevabın kaç kez verildiğini say ve karşılaştır.', tebrik: 'Doğru! ' + q.why }); });
    return l;
  }),
  turler: ['yrCevap', 'yrKarar', 'yrDogru', 'yrYanlis', 'yrFark', 'yrDegisir'],
  bolumTur: [['yrCevap', 'yrDogru', 'yrFark'], ['yrKarar', 'yrYanlis'], ['yrDegisir']]
});
