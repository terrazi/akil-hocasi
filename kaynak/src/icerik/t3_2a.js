/* ===== 3. sınıf Türkçe · 2. Tema (1): eş anlamlı sözcükler; zıt anlamlı sözcükler ===== */

/* ---------- ortak: birbirine yakın anlamlı sözcük kümeleri (çeldirici seçilirken dışlanır) ---------- */
const ES_SIFAT = ['kırmızı', 'siyah', 'beyaz', 'yaşlı', 'fakir', 'zengin', 'güçlü', 'hızlı', 'uzak', 'mutlu', 'üzgün', 'kirli', 'küçük', 'büyük', 'güzel', 'hasta', 'cesur', 'akıllı', 'çalışkan', 'ulusal', 'eşit'];
const ES_GRUP = [
  ['cesur', 'yürekli', 'kahraman', 'yiğit', 'güçlü', 'kuvvetli', 'güç', 'kuvvet'], ['hızlı', 'süratli', 'hız', 'sürat'], ['küçük', 'ufak', 'büyük', 'iri'], ['öykü', 'hikâye', 'olay', 'hadise', 'anı', 'hatıra'],
  ['savaş', 'harp', 'barış', 'sulh', 'zafer', 'utku'], ['vatan', 'yurt', 'millet', 'ulus', 'ulusal', 'millî', 'kent', 'şehir'], ['istek', 'dilek'], ['mutlu', 'sevinçli', 'üzgün', 'kederli', 'güzel', 'hoş'],
  ['düşünce', 'fikir', 'duygu', 'his', 'öğüt', 'nasihat'], ['neden', 'sebep', 'sonuç', 'netice'], ['akıllı', 'zeki', 'bilgin', 'âlim', 'çalışkan', 'gayretli'], ['okul', 'mektep', 'öğrenci', 'talebe', 'öğretmen', 'muallim', 'sınav', 'imtihan'],
  ['doktor', 'hekim', 'hasta', 'rahatsız', 'sağlık', 'sıhhat'], ['yıl', 'sene', 'zaman', 'vakit'], ['konut', 'ev'], ['arkadaş', 'dost', 'misafir', 'konuk'], ['araç', 'taşıt', 'uçak', 'tayyare'],
  ['görev', 'vazife', 'sorumluluk', 'mesuliyet'], ['hediye', 'armağan', 'ödül', 'mükâfat'], ['bayrak', 'sancak'], ['önder', 'lider'], ['kural', 'kaide', 'örnek', 'misal'], ['saygı', 'hürmet'], ['yardım', 'destek'],
  ['eşit', 'denk'], ['kirli', 'pis'], ['fakir', 'yoksul', 'zengin', 'varlıklı'], ['siyah', 'kara', 'beyaz', 'ak', 'kırmızı', 'al'], ['ad', 'isim', 'sözcük', 'kelime'], ['yaşam', 'hayat', 'sağlık', 'sıhhat'],
  ['doğa', 'tabiat', 'deprem', 'zelzele', 'rüzgâr', 'yel'], ['cevap', 'yanıt'], ['kalp', 'yürek', 'yürekli'], ['buluş', 'icat', 'deneyim', 'tecrübe', 'yetenek', 'kabiliyet'], ['tören', 'merasim'], ['uzak', 'ırak'], ['yaşlı', 'ihtiyar'], ['kıyı', 'sahil'], ['giysi', 'elbise'], ['yemek', 'aş']
];
function trYakin(gruplar, sozler) { const d = {}; sozler.forEach(function (w) { d[w] = 1; gruplar.forEach(function (g) { if (g.indexOf(w) >= 0) g.forEach(function (x) { d[x] = 1; }); }); }); return d; }
function esSifatMi(x) { return ES_SIFAT.indexOf(x[0]) >= 0; }
/* x çiftiyle karışmayacak, aynı türden (ad / sıfat) sözcükler */
function esHavuz(x) {
  const d = trYakin(ES_GRUP, [x[0], x[1]]), sifat = esSifatMi(x), out = [];
  ES_ANLAM.forEach(function (y) { if (y !== x && esSifatMi(y) === sifat) [y[0], y[1]].forEach(function (w) { if (!d[w] && w.length > 2) out.push(w); }); });
  return out;
}
/* cümledeki *vurgulu* sözcüğün yerine başka sözcük koyar (cümle başındaysa büyük harfle) */
function trYerineKoy(cumle, yeni) { return cumle.replace(/\*([^*]+)\*/, function (m, w) { return w.charAt(0) !== w.charAt(0).toLocaleLowerCase('tr') ? trBuyuk(yeni) : yeni; }); }

/* ---------- t3-2-1 Eş anlamlı sözcükler ---------- */
turEkle('esBul', 'T.O.3.5', function (r) {
  const x = r.pick(ES_ANLAM), yon = r.int(0, 1), soz = x[yon], d = x[1 - yon], s = secenekKur(r, d, esHavuz(x));
  return { q: '"' + trBuyuk(soz) + '" sözcüğünün eş anlamlısı hangisidir?', opts: s.opts, ans: s.ans, kanit: { es: [soz, d] }, why: '"' + soz + '" ile "' + d + '" aynı anlama gelir. Yazılışları farklı, anlamları aynı olan sözcüklere eş anlamlı sözcükler denir.' };
});
turEkle('esCumle', 'T.O.3.5', function (r) {
  const x = r.pick(ES_ANLAM.filter(function (y) { return y[2]; })), s = secenekKur(r, x[1], esHavuz(x));
  return okumaEkle({ q: 'Vurgulu sözcüğün yerine hangisi yazılırsa cümlenin anlamı değişmez?', gk: x[0], opts: s.opts, ans: s.ans, kanit: { es: [x[0], x[1]] }, why: '"' + x[0] + '" ile "' + x[1] + '" eş anlamlıdır. Cümle şöyle de söylenebilir: ' + trYerineKoy(x[2], x[1]) }, x[2]);
});
function esCiftYaz(a, b) { return a + ' – ' + b; }
function esKarisik(r, n) {   /* eş anlamlı OLMAYAN, rastgele eşlenmiş çiftler */
  const out = []; let k = 0;
  while (out.length < n && k++ < 60) { const a = r.pick(ES_ANLAM), b = r.pick(ES_ANLAM); if (a === b || esSifatMi(a) !== esSifatMi(b)) continue; if (trYakin(ES_GRUP, [a[0], a[1]])[b[1]]) continue; out.push(esCiftYaz(a[0], b[1])); }
  return out;
}
turEkle('esCift', 'T.O.3.5', function (r) {
  const x = r.pick(ES_ANLAM), z = r.pick(ZIT_ANLAM), d = esCiftYaz(x[0], x[1]), s = secenekKur(r, d, [esCiftYaz(z[0], z[1])].concat(esKarisik(r, 2)));
  return { q: 'Aşağıdaki sözcük çiftlerinden hangisi eş anlamlıdır?', gk: d, opts: s.opts, ans: s.ans, kanit: { es: [x[0], x[1]] }, why: '"' + x[0] + '" ile "' + x[1] + '" aynı anlama gelir. Öteki çiftlerdeki sözcüklerin anlamları aynı değildir.' };
});
turEkle('esDegil', 'T.O.3.5', function (r) {
  const es = r.shuffle(ES_ANLAM).slice(0, 3), zit = r() < 0.6, z = r.pick(ZIT_ANLAM), d = zit ? esCiftYaz(z[0], z[1]) : esKarisik(r, 1)[0], s = secenekKur(r, d, es.map(function (x) { return esCiftYaz(x[0], x[1]); }));
  return { q: 'Aşağıdaki sözcük çiftlerinden hangisi eş anlamlı değildir?', gk: d, opts: s.opts, ans: s.ans, why: '"' + d + '" çiftindeki sözcükler aynı anlama gelmez' + (zit ? '; bu sözcükler zıt anlamlıdır' : '') + '. Öteki çiftler eş anlamlıdır: ' + es.map(function (x) { return x[0] + ' = ' + x[1]; }).join(', ') + '.' };
});
/* cümlede iki eş anlamlı sözcük */
soruCumle('esIki', 'T.O.3.5', [
  ['Okulumuzun adı yeni değişti; eski ismi daha kısaydı.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'ad – isim', ['yeni – eski', 'okul – kısa', 'değişti – daha'], '"Ad" ile "isim" aynı anlama gelir. "Yeni" ile "eski" ise zıt anlamlıdır.'],
  ['Doktor çok yoğundu ama hekim olarak bütün hastalarına baktı.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'doktor – hekim', ['çok – bütün', 'hasta – yoğun', 'ama – olarak'], '"Doktor" ile "hekim" aynı anlama gelir.'],
  ['Geçen yıl köye gitmiştik, bu sene de gideceğiz.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'yıl – sene', ['geçen – bu', 'köy – gitmek', 'de – bu'], '"Yıl" ile "sene" aynı anlama gelir.'],
  ['Evimize konuk geldi; annem misafire çay ikram etti.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'konuk – misafir', ['ev – çay', 'annem – ikram', 'geldi – etti'], '"Konuk" ile "misafir" aynı anlama gelir.'],
  ['Sorduğum soruya cevap bekliyordum, yanıt hemen geldi.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'cevap – yanıt', ['soru – cevap', 'hemen – geldi', 'soru – yanıt'], '"Cevap" ile "yanıt" aynı anlama gelir. "Soru" ile "cevap" ise zıt anlamlıdır.'],
  ['Ninem bana bir öykü anlattı; bu hikâyeyi çok sevdim.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'öykü – hikâye', ['ninem – bana', 'anlattı – sevdim', 'bir – çok'], '"Öykü" ile "hikâye" aynı anlama gelir.'],
  ['Kahraman askerler vatan için savaştı; yurdumuzu korudular.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'vatan – yurt', ['asker – kahraman', 'savaş – koru', 'için – yurt'], '"Vatan" ile "yurt" aynı anlama gelir.'],
  ['Doğum günümde bir hediye aldım; bu armağanı hiç unutmayacağım.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'hediye – armağan', ['doğum – gün', 'aldım – unutmak', 'bir – hiç'], '"Hediye" ile "armağan" aynı anlama gelir.'],
  ['Bu sözcüğü ilk kez duydum; kelimenin anlamına sözlükten baktım.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'sözcük – kelime', ['ilk – kez', 'anlam – sözlük', 'duydum – baktım'], '"Sözcük" ile "kelime" aynı anlama gelir.'],
  ['Dedem yaşlı ama dinç bir adamdır; bu ihtiyar çınar gibi dimdik durur.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'yaşlı – ihtiyar', ['dinç – dimdik', 'dedem – adam', 'çınar – durur'], '"Yaşlı" ile "ihtiyar" aynı anlama gelir.'],
  ['Rüzgâr sabah hafifti; öğleden sonra yel iyice sertleşti.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'rüzgâr – yel', ['sabah – öğle', 'hafif – sert', 'sonra – iyice'], '"Rüzgâr" ile "yel" aynı anlama gelir. "Hafif" ile "sert" zıt anlamlıdır.'],
  ['Arkadaşım Ali en yakın dostumdur.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'arkadaş – dost', ['en – yakın', 'Ali – dost', 'yakın – arkadaş'], '"Arkadaş" ile "dost" aynı anlama gelir.'],
  ['Atatürk büyük bir önderdi; bütün dünya onu lider olarak tanıdı.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'önder – lider', ['büyük – bütün', 'dünya – lider', 'tanıdı – olarak'], '"Önder" ile "lider" aynı anlama gelir.'],
  ['Millî bayramlarımızda bayrağımızı asarız; al sancağımız göklerde dalgalanır.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'bayrak – sancak', ['bayram – bayrak', 'al – gök', 'asarız – dalgalanır'], '"Bayrak" ile "sancak" aynı anlama gelir.'],
  ['Sınavdan önce biraz heyecanlandım ama imtihan kolay geçti.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'sınav – imtihan', ['önce – biraz', 'heyecan – kolay', 'ama – geçti'], '"Sınav" ile "imtihan" aynı anlama gelir.'],
  ['Küçük kardeşimin ufak bir oyuncak arabası var.', 'Bu cümlede eş anlamlı iki sözcük hangileridir?', 'küçük – ufak', ['kardeş – oyuncak', 'bir – var', 'araba – oyuncak'], '"Küçük" ile "ufak" aynı anlama gelir.']
]);
soruDogruYanlis('esBilgi', 'T.O.3.5', 'Eş anlamlı sözcükler', [
  'Eş anlamlı sözcüklerin yazılışları farklı, anlamları aynıdır.', 'Eş anlamlı sözcükler cümlede birbirinin yerine kullanılabilir.', '"Okul" ile "mektep" eş anlamlı sözcüklerdir.', '"Kırmızı" ile "al" eş anlamlı sözcüklerdir.', 'Eş anlamlı sözcükleri bilmek, yazımızı zenginleştirir.', '"Yıl" yerine "sene" dediğimizde cümlenin anlamı değişmez.', '"Siyah" ile "kara" eş anlamlı sözcüklerdir.'
], [
  ['Eş anlamlı sözcüklerin anlamları birbirinin tersidir.', 'Anlamları birbirinin tersi olanlar zıt anlamlı sözcüklerdir; eş anlamlıların anlamı aynıdır.'], ['Eş anlamlı sözcüklerin yazılışları da aynıdır.', 'Eş anlamlı sözcüklerin yazılışları farklı, anlamları aynıdır.'], ['"Büyük" ile "küçük" eş anlamlı sözcüklerdir.', '"Büyük" ile "küçük" zıt anlamlıdır.'],
  ['"Doktor" yerine "hekim" yazarsak cümlenin anlamı değişir.', '"Doktor" ile "hekim" eş anlamlıdır; anlam değişmez.'], ['"Gece" ile "gündüz" eş anlamlı sözcüklerdir.', '"Gece" ile "gündüz" zıt anlamlıdır.'], ['Her sözcüğün mutlaka bir eş anlamlısı vardır.', 'Bazı sözcüklerin eş anlamlısı yoktur.']
]);
konu({ id: 't3-2-1', sinif: 3, ders: 'tur', birim: 1, ad: 'Eş anlamlı sözcükler', cikti: 'T.O.3.5 · T.Y.3.2',
  bolumler: ['Eş anlam nedir?', 'Cümlede eş anlamlılar', 'Eş mi, değil mi?'],
  sahneler: [
    sIki(0, 'Yazılışı farklı, anlamı aynı', 'Sözcük', 'Eş anlamlısı', [
      ['Merhaba! Bazı sözcüklerin yazılışları farklıdır ama anlamları aynıdır. Bunlara eş anlamlı sözcükler deriz. Örneğin okul.', 0, 'okul', 'Merhaba! Yazılışı farklı, anlamı aynı sözcükler: eş anlamlı sözcükler.'],
      ['Okul sözcüğünün eş anlamlısı mekteptir.', 1, 'mektep'],
      ['Doktor.', 0, 'doktor'], ['Doktorun eş anlamlısı hekimdir.', 1, 'hekim'],
      ['Yıl.', 0, 'yıl'], ['Yılın eş anlamlısı senedir.', 1, 'sene'],
      ['Kırmızı.', 0, 'kırmızı'], ['Kırmızının eş anlamlısı aldır. Al bayrağımız derken kırmızı bayrağımız demiş oluruz.', 1, 'al']
    ], ['Eş anlamlı sözcükler aynı şeyi anlatır.', 'okul = mektep · doktor = hekim · yıl = sene']),
    sOrnek(1, 'Birbirinin yerine kullanılır', [
      ['Eş anlamlı sözcükleri cümlede birbirinin yerine kullanabiliriz. Evimize misafir geldi.', 'Evimize *misafir* geldi.', 'misafir = konuk'],
      ['Evimize konuk geldi. Cümlenin anlamı hiç değişmedi.', 'Evimize *konuk* geldi.', 'Anlam değişmedi.'],
      ['Bir örnek daha: Mektubuma cevap geldi.', 'Mektubuma *cevap* geldi.', 'cevap = yanıt'],
      ['Mektubuma yanıt geldi. Yine aynı anlam.', 'Mektubuma *yanıt* geldi.', 'Anlam değişmedi.']
    ], ['Sözcüğü eş anlamlısıyla değiştirince anlam değişmez.', 'Yerine koy: anlam aynı kalır']),
    sIki(2, 'Kahramanlarımızı anlatan sözcükler', 'Sözcük', 'Eş anlamlısı', [
      ['Bu temada Atatürk\'ü ve kahramanlarımızı anlatan sözcüklerle çok karşılaşacağız. Vatan.', 0, 'vatan'], ['Vatanın eş anlamlısı yurttur.', 1, 'yurt'],
      ['Millet.', 0, 'millet'], ['Milletin eş anlamlısı ulustur.', 1, 'ulus'],
      ['Savaş.', 0, 'savaş'], ['Savaşın eş anlamlısı harptir.', 1, 'harp'],
      ['Önder.', 0, 'önder'], ['Önderin eş anlamlısı liderdir.', 1, 'lider']
    ], ['Eş anlamlıları bilen, okuduğunu daha iyi anlar.', 'vatan = yurt · millet = ulus · önder = lider']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Eş anlamlı sözcüklerin yazılışları farklı, anlamları aynıdır.', 'Yazılış farklı, anlam aynı', 'Eş anlamlı sözcüklerin yazılışları farklı, anlamları aynıdır.'],
      ['Cümlede birbirinin yerine kullanılabilirler; anlam değişmez.', 'Birbirinin yerine kullanılır.'],
      ['Eş anlamlıları kullanmak yazımızı ve konuşmamızı zenginleştirir.', 'Anlatımı zenginleştirir.'],
      ['Emin olamadığımızda sözlüğe bakarız.', 'Emin değilsen sözlüğe bak.']
    ])
  ],
  dene: DeneEsle(function (r) {
    const l = [], h = r.shuffle(ES_ANLAM.filter(function (x) { return x[0].length > 2 && x[1].length > 2; }));
    for (let t = 0; t < 4; t++) l.push({ yonerge: t === 0 ? 'Her sözcüğü eş anlamlısıyla eşleştir.' : 'Bu sözcüklerin de eş anlamlılarını bul.', ciftler: h.slice(t * 4, t * 4 + 4).map(function (x) { return [x[0], x[1]]; }), tebrik: 'Harika! Eş anlamlıları buldun.' });
    return l;
  }),
  turler: ['esBul', 'esCumle', 'esCift', 'esDegil', 'esIki', 'esBilgi'],
  bolumTur: [['esBul', 'esBilgi'], ['esCumle', 'esIki'], ['esCift', 'esDegil']]
});

/* ---------- t3-2-2 Zıt anlamlı sözcükler ---------- */
const ZIT_GRUP = [
  ['uzun', 'kısa', 'yüksek', 'alçak', 'derin', 'sığ', 'aşağı', 'yukarı', 'alt', 'üst', 'yükselmek', 'alçalmak'], ['büyük', 'küçük', 'geniş', 'dar', 'kalın', 'ince', 'az', 'çok', 'ağır', 'hafif', 'artmak', 'azalmak'],
  ['iyi', 'kötü', 'güzel', 'çirkin', 'doğru', 'yanlış', 'olumlu', 'olumsuz'], ['sıcak', 'soğuk', 'ısınmak', 'soğumak', 'yaz', 'kış'], ['hızlı', 'yavaş', 'erken', 'geç', 'önce', 'sonra', 'ilk', 'son'],
  ['gece', 'gündüz', 'sabah', 'akşam', 'karanlık', 'aydınlık', 'siyah', 'beyaz'], ['yaşlı', 'genç', 'yeni', 'eski', 'taze', 'bayat'], ['zengin', 'fakir', 'pahalı', 'ucuz', 'cömert', 'cimri'], ['tok', 'aç', 'dolu', 'boş', 'var', 'yok'],
  ['temiz', 'kirli', 'ıslak', 'kuru'], ['uzak', 'yakın', 'ileri', 'geri', 'ön', 'arka', 'yaklaşmak', 'uzaklaşmak', 'gelmek', 'gitmek'], ['zor', 'kolay', 'sert', 'yumuşak', 'acı', 'tatlı'],
  ['iç', 'dış', 'girmek', 'çıkmak', 'inmek', 'binmek', 'açık', 'kapalı', 'açmak', 'kapamak'], ['sağ', 'sol'], ['güçlü', 'zayıf', 'cesur', 'korkak', 'çalışkan', 'tembel', 'kalın', 'ince'],
  ['mutlu', 'üzgün', 'sevinmek', 'üzülmek', 'gülmek', 'ağlamak'], ['sessiz', 'gürültülü', 'kalabalık', 'tenha'], ['barış', 'savaş', 'dost', 'düşman', 'özgür', 'tutsak'], ['soru', 'cevap'],
  ['almak', 'vermek', 'toplamak', 'dağıtmak', 'kazanmak', 'kaybetmek', 'bulmak'], ['başlamak', 'bitirmek', 'açmak', 'kapamak'], ['yatmak', 'kalkmak', 'uyumak', 'uyanmak', 'inmek', 'binmek', 'yükselmek', 'alçalmak'], ['hatırlamak', 'unutmak'], ['verimli', 'verimsiz']
];
function zitEylemMi(x) { return /m[ae]k$/.test(x[0]); }
function zitHavuz(x) {
  const d = trYakin(ZIT_GRUP, [x[0], x[1]]), e = zitEylemMi(x), out = [];
  ZIT_ANLAM.forEach(function (y) { if (y !== x && zitEylemMi(y) === e) [y[0], y[1]].forEach(function (w) { if (!d[w] && w.length > 2) out.push(w); }); });
  return out;
}
turEkle('ztBul', 'T.O.3.5', function (r) {
  let x, yon; do { x = r.pick(ZIT_ANLAM); yon = r.int(0, 1); } while (x[yon] === 'kaybetmek');   /* "kaybetmek" iki sözcüğün zıttı: soru olarak sorulmaz */
  const soz = x[yon], d = x[1 - yon], s = secenekKur(r, d, zitHavuz(x));
  return { q: '"' + trBuyuk(soz) + '" sözcüğünün zıt (karşıt) anlamlısı hangisidir?', opts: s.opts, ans: s.ans, kanit: { zit: [soz, d] }, why: '"' + soz + '" ile "' + d + '" birbirinin tersini anlatır. Anlamları birbirinin karşıtı olan sözcüklere zıt anlamlı sözcükler denir.' };
});
turEkle('ztCumle', 'T.O.3.5', function (r) {
  const x = r.pick(ZIT_ANLAM.filter(function (y) { return y[2]; })), s = secenekKur(r, x[1], zitHavuz(x));
  return okumaEkle({ q: 'Vurgulu sözcüğün zıt anlamlısı hangisidir?', gk: x[0], opts: s.opts, ans: s.ans, kanit: { zit: [x[0], x[1]] }, why: '"' + x[0] + '" sözcüğünün zıt anlamlısı "' + x[1] + '" sözcüğüdür.' }, x[2]);
});
turEkle('ztCift', 'T.O.3.5', function (r) {
  const x = r.pick(ZIT_ANLAM), e = r.pick(ES_ANLAM), d = esCiftYaz(x[0], x[1]), kar = [];
  let k = 0; while (kar.length < 2 && k++ < 60) { const a = r.pick(ZIT_ANLAM), b = r.pick(ZIT_ANLAM); if (a === b || zitEylemMi(a) !== zitEylemMi(b) || trYakin(ZIT_GRUP, [a[0], a[1]])[b[1]]) continue; kar.push(esCiftYaz(a[0], b[1])); }
  const s = secenekKur(r, d, [esCiftYaz(e[0], e[1])].concat(kar));
  return { q: 'Aşağıdaki sözcük çiftlerinden hangisi zıt anlamlıdır?', gk: d, opts: s.opts, ans: s.ans, kanit: { zit: [x[0], x[1]] }, why: '"' + x[0] + '" ile "' + x[1] + '" birbirinin karşıtıdır. Öteki çiftlerde böyle bir karşıtlık yoktur.' };
});
turEkle('ztFarkli', 'T.O.3.5', function (r) {
  const zitCok = r() < 0.5, cok = r.shuffle(zitCok ? ZIT_ANLAM : ES_ANLAM).slice(0, 3), tek = r.pick(zitCok ? ES_ANLAM : ZIT_ANLAM), d = esCiftYaz(tek[0], tek[1]), s = secenekKur(r, d, cok.map(function (x) { return esCiftYaz(x[0], x[1]); }));
  return { q: 'Aşağıdaki sözcük çiftlerinden hangisi anlam ilişkisi bakımından ötekilerden farklıdır?', gk: d + zitCok, opts: s.opts, ans: s.ans, why: '"' + d + '" çifti ' + (zitCok ? 'eş anlamlıdır; öteki çiftler zıt anlamlıdır.' : 'zıt anlamlıdır; öteki çiftler eş anlamlıdır.') };
});
soruCumle('ztIki', 'T.O.3.5', [
  ['Gece erken yatan, sabah erken kalkar.', 'Bu cümlede zıt anlamlı sözcükler hangileridir?', 'yatmak – kalkmak', ['gece – erken', 'erken – sabah', 'yatan – erken'], '"Yatmak" ile "kalkmak" zıt anlamlıdır. "Gece" ile "sabah" da karşıt zamanları anlatır.'],
  ['Küçük kardeşim, büyük ayakkabılarımı giymiş.', 'Bu cümlede zıt anlamlı sözcükler hangileridir?', 'küçük – büyük', ['kardeş – ayakkabı', 'giymiş – büyük', 'küçük – kardeş'], '"Küçük" ile "büyük" zıt anlamlıdır.'],
  ['Sıcak çorbayı içince soğuk havayı unuttuk.', 'Bu cümlede zıt anlamlı sözcükler hangileridir?', 'sıcak – soğuk', ['çorba – hava', 'içmek – unutmak', 'sıcak – hava'], '"Sıcak" ile "soğuk" zıt anlamlıdır.'],
  ['Kapıdan içeri girdi, az sonra dışarı çıktı.', 'Bu cümlede zıt anlamlı sözcük çiftlerinden biri hangisidir?', 'girmek – çıkmak', ['kapı – içeri', 'az – sonra', 'kapı – dışarı'], '"Girmek" ile "çıkmak" zıt anlamlıdır. "İçeri" ile "dışarı" da zıt anlamlıdır.'],
  ['Zor soruları bırakıp önce kolay olanları çözdüm.', 'Bu cümlede zıt anlamlı sözcükler hangileridir?', 'zor – kolay', ['soru – çözmek', 'önce – bırakmak', 'kolay – önce'], '"Zor" ile "kolay" zıt anlamlıdır.'],
  ['Dolu bardağı masaya koydu, boş olanı aldı.', 'Bu cümlede zıt anlamlı sözcük çiftlerinden biri hangisidir?', 'dolu – boş', ['bardak – masa', 'dolu – masa', 'boş – bardak'], '"Dolu" ile "boş" zıt anlamlıdır. "Koymak" ile "almak" da karşıt anlam taşır.'],
  ['Yeni defterimi çantama koydum, eski olanı rafa kaldırdım.', 'Bu cümlede zıt anlamlı sözcükler hangileridir?', 'yeni – eski', ['defter – çanta', 'raf – çanta', 'koymak – defter'], '"Yeni" ile "eski" zıt anlamlıdır.'],
  ['Tavşan hızlı koştu ama yavaş yürüyen kaplumbağa yarışı kazandı.', 'Bu cümlede zıt anlamlı sözcükler hangileridir?', 'hızlı – yavaş', ['tavşan – yarış', 'koşmak – kazanmak', 'ama – yarış'], '"Hızlı" ile "yavaş" zıt anlamlıdır.'],
  ['Askerlerimiz savaşı kazandı ve yurdumuza barış geldi.', 'Bu cümlede zıt anlamlı sözcükler hangileridir?', 'savaş – barış', ['asker – yurt', 'kazanmak – gelmek', 'yurt – barış'], '"Savaş" ile "barış" zıt anlamlıdır.'],
  ['Islak montunu çıkarıp kuru bir kazak giydi.', 'Bu cümlede zıt anlamlı sözcük çiftlerinden biri hangisidir?', 'ıslak – kuru', ['mont – kazak', 'ıslak – mont', 'kuru – kazak'], '"Islak" ile "kuru" zıt anlamlıdır. "Çıkarmak" ile "giymek" de karşıt anlam taşır.'],
  ['Soruyu ben sordum, cevabı Elif verdi.', 'Bu cümlede zıt anlamlı sözcükler hangileridir?', 'soru – cevap', ['ben – Elif', 'sormak – ben', 'cevap – Elif'], '"Soru" ile "cevap" zıt anlamlıdır.'],
  ['Uzak köylerden gelenler yakın akrabalarımızdı.', 'Bu cümlede zıt anlamlı sözcükler hangileridir?', 'uzak – yakın', ['köy – akraba', 'gelmek – köy', 'yakın – akraba'], '"Uzak" ile "yakın" zıt anlamlıdır.'],
  ['Kalabalık caddeden çıkıp tenha bir sokağa girdik.', 'Bu cümlede zıt anlamlı sözcük çiftlerinden biri hangisidir?', 'kalabalık – tenha', ['cadde – sokak', 'kalabalık – cadde', 'tenha – sokak'], '"Kalabalık" ile "tenha" zıt anlamlıdır. "Çıkmak" ile "girmek" de zıt anlamlıdır.'],
  ['Dost acı söyler, düşman tatlı konuşur.', 'Bu cümlede zıt anlamlı sözcük çiftlerinden biri hangisidir?', 'dost – düşman', ['dost – acı', 'tatlı – konuşmak', 'söylemek – konuşmak'], '"Dost" ile "düşman" zıt anlamlıdır. "Acı" ile "tatlı" da zıt anlamlıdır.'],
  ['Az konuş, çok dinle.', 'Bu cümlede zıt anlamlı sözcükler hangileridir?', 'az – çok', ['konuş – çok', 'az – dinle', 'çok – dinle'], '"Az" ile "çok" zıt anlamlıdır.'],
  ['Yazın topladığımız meyveleri kışın yedik.', 'Bu cümlede zıt anlamlı sözcükler hangileridir?', 'yaz – kış', ['meyve – yemek', 'toplamak – meyve', 'kış – meyve'], '"Yaz" ile "kış" zıt anlamlıdır.']
]);
soruDogruYanlis('ztBilgi', 'T.O.3.5', 'Zıt anlamlı sözcükler', [
  'Zıt anlamlı sözcüklerin anlamları birbirinin karşıtıdır.', '"Uzun" sözcüğünün zıt anlamlısı "kısa" sözcüğüdür.', '"Gelmek" sözcüğünün zıt anlamlısı "gitmek" sözcüğüdür.', '"Açık" ile "kapalı" zıt anlamlı sözcüklerdir.', '"Gelmedi" sözcüğü, "geldi" sözcüğünün olumsuzudur; zıt anlamlısı değildir.', '"Savaş" ile "barış" zıt anlamlı sözcüklerdir.', '"Çalışkan" sözcüğünün zıt anlamlısı "tembel" sözcüğüdür.'
], [
  ['Zıt anlamlı sözcüklerin anlamları aynıdır.', 'Anlamları aynı olanlar eş anlamlı sözcüklerdir; zıt anlamlılar birbirinin karşıtıdır.'], ['"Gelmek" sözcüğünün zıt anlamlısı "gelmemek" sözcüğüdür.', '"Gelmemek" olumsuz biçimdir; zıt anlamlısı "gitmek" sözcüğüdür.'], ['"Siyah" ile "kara" zıt anlamlı sözcüklerdir.', '"Siyah" ile "kara" eş anlamlıdır; "siyah" sözcüğünün zıt anlamlısı "beyaz" sözcüğüdür.'],
  ['"Güzel" sözcüğünün zıt anlamlısı "hoş" sözcüğüdür.', '"Güzel" ile "hoş" eş anlamlıdır; zıt anlamlısı "çirkin" sözcüğüdür.'], ['Her sözcüğün mutlaka bir zıt anlamlısı vardır.', 'Masa, kalem, ağaç gibi pek çok sözcüğün zıt anlamlısı yoktur.'], ['"Tuzlu" sözcüğünün zıt anlamlısı "tuzsuz" sözcüğüdür.', '"Tuzsuz" olumsuz biçimdir; karşıtlık bildiren ayrı bir sözcük değildir.']
]);
konu({ id: 't3-2-2', sinif: 3, ders: 'tur', birim: 1, ad: 'Zıt anlamlı sözcükler', cikti: 'T.O.3.5 · T.Y.3.2',
  bolumler: ['Zıt anlam nedir?', 'Cümlede zıt anlamlılar', 'Eş mi, zıt mı?'],
  sahneler: [
    sIki(0, 'Anlamları birbirinin karşıtı', 'Sözcük', 'Zıt anlamlısı', [
      ['Merhaba! Bazı sözcüklerin anlamları birbirinin tam tersidir. Bunlara zıt anlamlı ya da karşıt anlamlı sözcükler deriz. Örneğin büyük.', 0, 'büyük', 'Merhaba! Anlamları birbirinin tersi olan sözcükler: zıt anlamlı sözcükler.'],
      ['Büyüğün zıt anlamlısı küçüktür.', 1, 'küçük'],
      ['Sıcak.', 0, 'sıcak'], ['Sıcağın zıt anlamlısı soğuktur.', 1, 'soğuk'],
      ['Gece.', 0, 'gece'], ['Gecenin zıt anlamlısı gündüzdür.', 1, 'gündüz'],
      ['Gelmek.', 0, 'gelmek'], ['Gelmenin zıt anlamlısı gitmektir.', 1, 'gitmek']
    ], ['Zıt anlamlı sözcükler birbirinin karşıtını anlatır.', 'büyük × küçük · sıcak × soğuk · gece × gündüz']),
    sOrnek(1, 'Cümlenin anlamı tersine döner', [
      ['Bir sözcüğü zıt anlamlısıyla değiştirirsek cümlenin anlamı da tersine döner. Kapı açık kalmış.', 'Kapı *açık* kalmış.', 'açık × kapalı'],
      ['Kapı kapalı kalmış. Anlam tam tersi oldu.', 'Kapı *kapalı* kalmış.', 'Anlam tersine döndü.'],
      ['Tavşan hızlı koştu.', 'Tavşan *hızlı* koştu.', 'hızlı × yavaş'],
      ['Tavşan yavaş koştu. Yine anlam tersine döndü.', 'Tavşan *yavaş* koştu.', 'Anlam tersine döndü.']
    ], ['Eş anlamlıda anlam aynı kalır, zıt anlamlıda tersine döner.', 'Eş: anlam aynı · Zıt: anlam ters']),
    sOrnek(1, 'Dikkat: olumsuz, zıt demek değildir', [
      ['Şuna dikkat edelim. Geldi sözcüğünün olumsuzu gelmedi sözcüğüdür. Ama bu zıt anlam değildir.', 'geldi → *gelmedi*', 'Bu, sözcüğün olumsuzudur.'],
      ['Gelmek sözcüğünün zıt anlamlısı gitmek sözcüğüdür. Çünkü zıt anlamlı sözcük, başka bir sözcüktür.', 'gelmek × *gitmek*', 'Zıt anlamlısı başka bir sözcüktür.'],
      ['Aynı biçimde tuzlu ile tuzsuz zıt anlamlı sayılmaz.', 'tuzlu → *tuzsuz*', 'Bu da olumsuz biçimdir.'],
      ['Ama acı ile tatlı zıt anlamlıdır.', 'acı × *tatlı*', 'Bunlar zıt anlamlıdır.']
    ], ['Zıt anlamlı sözcük, ayrı bir sözcüktür.', 'gelmek × gitmek (gelmemek değil)']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Zıt anlamlı sözcüklerin anlamları birbirinin karşıtıdır.', 'Anlamları birbirinin karşıtı', 'Zıt anlamlı sözcüklerin anlamları birbirinin karşıtıdır.'],
      ['Sözcüğü zıt anlamlısıyla değiştirince cümlenin anlamı tersine döner.', 'Değiştirince anlam tersine döner.'],
      ['Bir sözcüğün olumsuzu, onun zıt anlamlısı değildir.', 'Olumsuz ≠ zıt anlamlı'],
      ['Eş anlamlılar aynı şeyi, zıt anlamlılar karşıt şeyleri anlatır.', 'Eş: aynı · Zıt: karşıt']
    ])
  ],
  dene: DeneEsle(function (r) {
    const l = [], h = r.shuffle(ZIT_ANLAM.filter(function (x) { return x[1] !== 'kaybetmek' && x[0].length > 2 && x[1].length > 2; })), gor = {}, sec = [];
    h.forEach(function (x) { if (!gor[x[0]] && !gor[x[1]]) { gor[x[0]] = gor[x[1]] = 1; sec.push(x); } });
    for (let t = 0; t < 4; t++) l.push({ yonerge: t === 0 ? 'Her sözcüğü zıt anlamlısıyla eşleştir.' : 'Bu sözcüklerin de zıt anlamlılarını bul.', ciftler: sec.slice(t * 4, t * 4 + 4).map(function (x) { return [x[0], x[1]]; }), tebrik: 'Harika! Zıt anlamlıları buldun.' });
    return l;
  }),
  turler: ['ztBul', 'ztCumle', 'ztCift', 'ztFarkli', 'ztIki', 'ztBilgi'],
  bolumTur: [['ztBul', 'ztBilgi'], ['ztCumle', 'ztIki'], ['ztCift', 'ztFarkli']]
});
