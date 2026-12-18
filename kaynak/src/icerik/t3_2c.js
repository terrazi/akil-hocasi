/* ===== 3. sınıf Türkçe · 2. Tema (3): kısaltmalar ve kısaltmalara gelen ekler; mektup ve tebrik kartı ===== */

/* ---------- t3-2-6 Kısaltmalar ---------- */
/* [kısaltma, açılım, küme] — yazım Türk Dil Kurumu kısaltmalar dizinine göre */
const KISALTMA = [
  ['TBMM', 'Türkiye Büyük Millet Meclisi', 'k'], ['TDK', 'Türk Dil Kurumu', 'k'], ['TRT', 'Türkiye Radyo Televizyon Kurumu', 'k'], ['THY', 'Türk Hava Yolları', 'k'], ['MEB', 'Millî Eğitim Bakanlığı', 'k'],
  ['AFAD', 'Afet ve Acil Durum Yönetimi Başkanlığı', 'k'], ['TÜBİTAK', 'Türkiye Bilimsel ve Teknolojik Araştırma Kurumu', 'k'], ['TCDD', 'Türkiye Cumhuriyeti Devlet Demiryolları', 'k'], ['TSE', 'Türk Standartları Enstitüsü', 'k'],
  ['THK', 'Türk Hava Kurumu', 'k'], ['TÜİK', 'Türkiye İstatistik Kurumu', 'k'], ['T.C.', 'Türkiye Cumhuriyeti', 'k'], ['KKTC', 'Kuzey Kıbrıs Türk Cumhuriyeti', 'k'], ['ABD', 'Amerika Birleşik Devletleri', 'k'], ['BM', 'Birleşmiş Milletler', 'k'], ['AB', 'Avrupa Birliği', 'k'],
  ['cm', 'santimetre', 'o'], ['m', 'metre', 'o'], ['km', 'kilometre', 'o'], ['mm', 'milimetre', 'o'], ['g', 'gram', 'o'], ['kg', 'kilogram', 'o'], ['dk.', 'dakika', 'o'], ['sn.', 'saniye', 'o'], ['sa.', 'saat', 'o'], ['TL', 'Türk lirası', 'o'],
  ['Dr.', 'Doktor', 'u'], ['Prof.', 'Profesör', 'u'], ['Av.', 'Avukat', 'u'], ['Sn.', 'Sayın', 'u'], ['Cad.', 'Cadde', 'u'], ['Sok.', 'Sokak', 'u'], ['Mah.', 'Mahalle', 'u'], ['Apt.', 'Apartman', 'u'], ['No.', 'Numara', 'u'],
  ['vb.', 've benzeri', 'u'], ['vs.', 'vesaire', 'u'], ['bk.', 'bakınız', 'u'], ['s.', 'sayfa', 'u'], ['örn.', 'örnek', 'u']
];
turEkle('ksAcilim', 'T.Y.3.3', function (r) {
  const x = r.pick(KISALTMA), ayni = KISALTMA.filter(function (y) { return y !== x && y[2] === x[2]; }), ters = r() < 0.45;
  if (!ters) { const s = secenekKur(r, x[1], ayni.map(function (y) { return y[1]; })); return { q: '"' + x[0] + '" kısaltmasının açılımı hangisidir?', opts: s.opts, ans: s.ans, kanit: { ks: x[0], ac: x[1] }, why: '"' + x[0] + '", "' + x[1] + '" sözünün kısaltmasıdır.' }; }
  const s = secenekKur(r, x[0], ayni.map(function (y) { return y[0]; })); return { q: '"' + trBuyuk(x[1]) + '" sözünün kısaltması hangisidir?', opts: s.opts, ans: s.ans, kanit: { ks: x[0], ac: x[1] }, why: '"' + x[1] + '" sözü "' + x[0] + '" biçiminde kısaltılır.' };
});
soruTr('ksYazim', 'T.Y.3.3', [
  ['"Türkiye Büyük Millet Meclisi" sözünün kısaltması hangisinde doğru yazılmıştır?', 'TBMM', ['T.B.M.M.', 'Tbmm', 'tbmm'], 'Kurum adlarının kısaltmaları büyük harflerle ve noktasız yazılır: TBMM.'],
  ['"Türk Dil Kurumu" sözünün kısaltması hangisinde doğru yazılmıştır?', 'TDK', ['T.D.K.', 'Tdk', 'tdk'], 'Kurum adlarının kısaltmaları büyük harflerle ve noktasız yazılır: TDK.'],
  ['"Türkiye Radyo Televizyon Kurumu" sözünün kısaltması hangisinde doğru yazılmıştır?', 'TRT', ['T.R.T.', 'Trt', 'trt'], 'Kurum adlarının kısaltmaları büyük harflerle ve noktasız yazılır: TRT.'],
  ['"Türk Hava Yolları" sözünün kısaltması hangisinde doğru yazılmıştır?', 'THY', ['T.H.Y.', 'Thy', 'thy'], 'Kurum adlarının kısaltmaları büyük harflerle ve noktasız yazılır: THY.'],
  ['"Türkiye Cumhuriyeti" sözünün kısaltması hangisinde doğru yazılmıştır?', 'T.C.', ['TC.', 'Tc', 't.c.'], 'Türkiye Cumhuriyeti\'nin kısaltması özel bir durumdur; noktalı yazılır: T.C.'],
  ['"kilogram" sözcüğünün kısaltması hangisinde doğru yazılmıştır?', 'kg', ['kg.', 'Kg', 'KG'], 'Ölçü birimlerinin kısaltmaları küçük harfle ve noktasız yazılır: kg.'],
  ['"santimetre" sözcüğünün kısaltması hangisinde doğru yazılmıştır?', 'cm', ['cm.', 'Cm', 'CM'], 'Ölçü birimlerinin kısaltmaları küçük harfle ve noktasız yazılır: cm.'],
  ['"kilometre" sözcüğünün kısaltması hangisinde doğru yazılmıştır?', 'km', ['km.', 'Km', 'KM'], 'Ölçü birimlerinin kısaltmaları küçük harfle ve noktasız yazılır: km.'],
  ['"metre" sözcüğünün kısaltması hangisinde doğru yazılmıştır?', 'm', ['m.', 'M', 'mt'], 'Ölçü birimlerinin kısaltmaları küçük harfle ve noktasız yazılır: m.'],
  ['"gram" sözcüğünün kısaltması hangisinde doğru yazılmıştır?', 'g', ['g.', 'G', 'gr'], 'Ölçü birimlerinin kısaltmaları küçük harfle ve noktasız yazılır: g.'],
  ['"Doktor" sözcüğünün kısaltması hangisinde doğru yazılmıştır?', 'Dr.', ['dr', 'DR', 'Dr'], 'Unvan kısaltmaları büyük harfle başlar ve sonuna nokta konur: Dr.'],
  ['"Profesör" sözcüğünün kısaltması hangisinde doğru yazılmıştır?', 'Prof.', ['prof', 'PROF', 'Prof'], 'Unvan kısaltmaları büyük harfle başlar ve sonuna nokta konur: Prof.'],
  ['"Avukat" sözcüğünün kısaltması hangisinde doğru yazılmıştır?', 'Av.', ['av', 'AV', 'Av'], 'Unvan kısaltmaları büyük harfle başlar ve sonuna nokta konur: Av.'],
  ['"ve benzeri" sözünün kısaltması hangisinde doğru yazılmıştır?', 'vb.', ['VB', 'Vb', 'vb'], '"ve benzeri" sözü küçük harflerle ve noktalı kısaltılır: vb.'],
  ['"dakika" sözcüğünün kısaltması hangisinde doğru yazılmıştır?', 'dk.', ['DK', 'Dk', 'dak'], '"dakika" sözcüğü "dk." biçiminde, küçük harfle ve noktalı kısaltılır.'],
  ['Adreste "Atatürk Caddesi" hangisindeki gibi kısaltılır?', 'Atatürk Cad.', ['Atatürk cad', 'Atatürk CAD', 'Atatürk Cd'], 'Özel adla birlikte kullanılan "Cadde" sözcüğü "Cad." biçiminde kısaltılır.'],
  ['Adreste "Lale Sokağı" hangisindeki gibi kısaltılır?', 'Lale Sok.', ['Lale sok', 'Lale SOK', 'Lale Sokk.'], 'Özel adla birlikte kullanılan "Sokak" sözcüğü "Sok." biçiminde kısaltılır.'],
  ['Adreste "Cumhuriyet Mahallesi" hangisindeki gibi kısaltılır?', 'Cumhuriyet Mah.', ['Cumhuriyet mah', 'Cumhuriyet MAH', 'Cumhuriyet Mhl'], 'Özel adla birlikte kullanılan "Mahalle" sözcüğü "Mah." biçiminde kısaltılır.']
]);
soruTr('ksEk', 'T.Y.3.3', [
  ['Aşağıdakilerin hangisinde kısaltmaya getirilen ek doğru yazılmıştır?', 'TBMM\'ye', ['TBMM\'ya', 'TBMM\'e', 'TBMMye'], 'Büyük harfli kısaltmalarda ek, son harfin okunuşuna göre gelir ve kesme işaretiyle ayrılır. M harfi "me" okunur: TBMM\'ye.'],
  ['Aşağıdakilerin hangisinde kısaltmaya getirilen ek doğru yazılmıştır?', 'TDK\'nin', ['TDK\'nın', 'TDK\'in', 'TDKnin'], 'K harfi "ke" okunur; ek buna göre gelir: TDK\'nin.'],
  ['Aşağıdakilerin hangisinde kısaltmaya getirilen ek doğru yazılmıştır?', 'TRT\'de', ['TRT\'da', 'TRT\'te', 'TRTde'], 'T harfi "te" okunur; ek buna göre gelir: TRT\'de.'],
  ['Aşağıdakilerin hangisinde kısaltmaya getirilen ek doğru yazılmıştır?', 'THY\'de', ['THY\'da', 'THY\'te', 'THYde'], 'Y harfi "ye" okunur; ek buna göre gelir: THY\'de.'],
  ['Aşağıdakilerin hangisinde kısaltmaya getirilen ek doğru yazılmıştır?', 'ABD\'ye', ['ABD\'ya', 'ABD\'e', 'ABDye'], 'D harfi "de" okunur; ek buna göre gelir: ABD\'ye.'],
  ['Aşağıdakilerin hangisinde kısaltmaya getirilen ek doğru yazılmıştır?', 'TL\'nin', ['TL\'nın', 'TL\'in', 'TLnin'], 'L harfi "le" okunur; ek buna göre gelir: TL\'nin.'],
  ['Aşağıdakilerin hangisinde kısaltmaya getirilen ek doğru yazılmıştır?', 'TRT\'den', ['TRT\'dan', 'TRT\'ten', 'TRT den'], 'T harfi "te" okunur; ek buna göre gelir: TRT\'den.'],
  ['Aşağıdakilerin hangisinde kısaltmaya getirilen ek doğru yazılmıştır?', 'AFAD\'ın', ['AFAD\'nin', 'AFAD\'in', 'AFADın'], 'AFAD bir sözcük gibi okunur; ek sözcüğün okunuşuna göre gelir: AFAD\'ın.'],
  ['Aşağıdakilerin hangisinde kısaltmaya getirilen ek doğru yazılmıştır?', 'TÜBİTAK\'ın', ['TÜBİTAĞ\'ın', 'TÜBİTAK\'nin', 'TÜBİTAKın'], 'TÜBİTAK bir sözcük gibi okunur; ek buna göre gelir ve sondaki K değişmez: TÜBİTAK\'ın.'],
  ['Aşağıdakilerin hangisinde kısaltmaya getirilen ek doğru yazılmıştır?', '5 kg\'dan', ['5 kg\'den', '5 kg\'tan', '5 kgdan'], 'Küçük harfli kısaltmalarda ek, sözcüğün okunuşuna göre gelir: kilogramdan → kg\'dan.'],
  ['Aşağıdakilerin hangisinde kısaltmaya getirilen ek doğru yazılmıştır?', '10 cm\'yi', ['10 cm\'i', '10 cm\'yı', '10 cmyi'], 'Küçük harfli kısaltmalarda ek, sözcüğün okunuşuna göre gelir: santimetreyi → cm\'yi.'],
  ['Aşağıdakilerin hangisinde kısaltmaya getirilen ek doğru yazılmıştır?', '3 km\'ye', ['3 km\'ya', '3 km\'e', '3 kmye'], 'Küçük harfli kısaltmalarda ek, sözcüğün okunuşuna göre gelir: kilometreye → km\'ye.'],
  ['Aşağıdakilerin hangisinde kısaltmaya getirilen ek doğru yazılmıştır?', '2 m\'den', ['2 m\'dan', '2 m\'ten', '2 mden'], 'Küçük harfli kısaltmalarda ek, sözcüğün okunuşuna göre gelir: metreden → m\'den.'],
  ['"TBMM\'nin" yazısı nasıl okunur?', 'Te-Be-Me-Me\'nin', ['Te-Be-Me-Me\'nın', 'Tebemem\'in', 'Tibimim\'in'], 'Harfler tek tek okunur; ek son harfin okunuşuna (me) uyar.'],
  ['"TDK\'ye" yazısı nasıl okunur?', 'Te-De-Ke\'ye', ['Te-De-Ka\'ya', 'Tedek\'e', 'Ti-Di-Key\'e'], 'K harfi Türkçede "ke" diye okunur: Te-De-Ke\'ye.'],
  ['"8 kg\'dan" yazısı nasıl okunur?', 'Sekiz kilogramdan', ['Sekiz ke-ge\'den', 'Sekiz kiloda', 'Sekiz gramdan'], 'Ölçü birimi kısaltmaları, kısaltılan sözcük gibi okunur.']
]);
const KS_DOGRU = ['Dr. Ayşe Hanım hastalarını muayene etti.', 'Kardeşimin boyu 95 cm oldu.', 'Marketten 2 kg elma aldık.', 'TBMM 23 Nisan 1920\'de açıldı.', 'Okulumuz evimize 3 km uzaklıkta.', 'Çantamda kalem, silgi, defter vb. var.', 'Evimiz Atatürk Cad. üzerindedir.', 'Sözcüğün yazımına TDK sözlüğünden baktım.', 'Dersimiz 40 dk. sürdü.', 'Prof. Aziz Sancar Nobel Ödülü kazandı.', 'Haberleri TRT\'den izledik.', 'Dedem THY ile Ankara\'ya uçtu.'];
const KS_YANLIS = [
  ['Kardeşimin boyu 95 cm. oldu.', '"cm" kısaltmasının sonuna nokta konmaz.'], ['Marketten 2 Kg elma aldık.', '"kg" küçük harflerle yazılır.'], ['dr Ayşe Hanım hastalarını muayene etti.', '"Dr." büyük harfle başlar ve sonuna nokta konur.'],
  ['T.B.M.M. 23 Nisan 1920\'de açıldı.', '"TBMM" noktasız yazılır.'], ['Okulumuz evimize 3 KM uzaklıkta.', '"km" küçük harflerle yazılır.'], ['Çantamda kalem, silgi, defter VB var.', '"vb." küçük harflerle ve noktalı yazılır.'],
  ['Sözcüğün yazımına Tdk sözlüğünden baktım.', '"TDK" harflerinin hepsi büyük yazılır.'], ['Haberleri TRT\'dan izledik.', 'T harfi "te" okunur; doğrusu TRT\'den.'], ['Prof Aziz Sancar Nobel Ödülü kazandı.', '"Prof." kısaltmasının sonuna nokta konur.'],
  ['Dersimiz 40 DK sürdü.', '"dk." küçük harflerle ve noktalı yazılır.'], ['Dedem Thy ile Ankara\'ya uçtu.', '"THY" harflerinin hepsi büyük yazılır.'], ['Evimiz Atatürk cad üzerindedir.', '"Cad." büyük harfle başlar ve sonuna nokta konur.']
];
turEkle('ksCumle', 'T.Y.3.3', function (r) {
  if (r() < 0.6) { const y = r.pick(KS_YANLIS), s = secenekKur(r, y[0], KS_DOGRU); return { q: 'Aşağıdaki cümlelerin hangisinde kısaltmanın yazımında yanlışlık yapılmıştır?', gk: y[0], opts: s.opts, ans: s.ans, uzun: true, why: 'Yanlış yazılan: "' + y[0] + '" ' + y[1] }; }
  const d = r.pick(KS_DOGRU), s = secenekKur(r, d, KS_YANLIS.map(function (y) { return y[0]; })); return { q: 'Aşağıdaki cümlelerin hangisinde kısaltma doğru yazılmıştır?', gk: d, opts: s.opts, ans: s.ans, uzun: true, why: 'Doğru yazılan: "' + d + '" Kurum adları büyük harfle ve noktasız, ölçü birimleri küçük harfle ve noktasız, "Dr., Prof., vb., dk., Cad." gibi kısaltmalar noktalı yazılır.' };
});
soruDogruYanlis('ksBilgi', 'T.Y.3.3', 'Kısaltmalar', [
  'Kısaltma, bir sözün birkaç harfle daha kısa yazılmasıdır.', 'Kurum adlarının kısaltmaları büyük harflerle yazılır.', '"TBMM, TDK, TRT" gibi kısaltmaların harfleri arasına nokta konmaz.', 'Ölçü birimlerinin kısaltmaları (cm, kg, km) küçük harfle ve noktasız yazılır.', '"Dr., Prof., vb." kısaltmalarının sonuna nokta konur.', 'Büyük harfli kısaltmalara gelen ekler kesme işaretiyle ayrılır.', 'Büyük harfli kısaltmalarda ek, son harfin okunuşuna göre gelir.'
], [
  ['"TDK" kısaltması "T.D.K." biçiminde yazılır.', 'Kurum adlarının kısaltmalarında harflerin arasına nokta konmaz: TDK.'], ['Ölçü birimlerinin kısaltmalarının sonuna nokta konur.', 'cm, kg, km gibi kısaltmalar noktasız yazılır.'], ['"TDK\'nın" yazımı doğrudur.', 'K harfi "ke" okunur; doğrusu TDK\'nin.'],
  ['Kısaltmalara gelen ekler ayrılmadan bitişik yazılır: "TBMMnin".', 'Büyük harfli kısaltmalara gelen ekler kesme işaretiyle ayrılır: TBMM\'nin.'], ['"kg" kısaltması büyük harflerle "KG" biçiminde yazılır.', 'Ölçü birimi kısaltmaları küçük harflerle yazılır: kg.'], ['"Doktor" sözcüğü "dr" biçiminde, küçük harfle ve noktasız kısaltılır.', 'Doğrusu büyük harfle başlar ve noktalıdır: Dr.']
]);
konu({ id: 't3-2-6', sinif: 3, ders: 'tur', birim: 1, ad: 'Kısaltmalar ve kısaltmalara gelen ekler', cikti: 'T.Y.3.3',
  bolumler: ['Kısaltma nedir?', 'Nasıl yazılır?', 'Kısaltmalara ek gelince'],
  sahneler: [
    sIki(0, 'Uzun sözleri kısaltırız', 'Kısaltma', 'Açılımı', [
      ['Merhaba! Bazı sözleri her seferinde uzun uzun yazmak yerine birkaç harfle kısaltırız. Örneğin TBMM.', 0, 'TBMM', 'Merhaba! Uzun sözleri birkaç harfle kısaltabiliriz.'],
      ['Açılımı: Türkiye Büyük Millet Meclisi. Sözcüklerin ilk harfleri alınmış.', 1, 'Türkiye Büyük Millet Meclisi'],
      ['TDK.', 0, 'TDK'], ['Türk Dil Kurumu.', 1, 'Türk Dil Kurumu'],
      ['Ölçü birimleri de kısaltılır. Santimetrenin kısaltması cm.', 0, 'cm'], ['Santimetre.', 1, 'santimetre'],
      ['Doktor sözcüğünün kısaltması Dr.', 0, 'Dr.'], ['Doktor.', 1, 'Doktor']
    ], ['Kısaltma, sözün kısa yazılmış biçimidir.', 'Kısaltma = sözün kısa yazılışı']),
    sOrnek(1, 'Kısaltmalar nasıl yazılır?', [
      ['Kısaltmaların yazımında üç kuralımız var. Kurum adlarının kısaltmaları büyük harflerle yazılır ve araya nokta konmaz.', '*TBMM*, *TDK*, *TRT*, *THY*', 'Kurum adları: büyük harf, noktasız'],
      ['Ölçü birimlerinin kısaltmaları küçük harfle yazılır; sonlarına nokta konmaz.', '95 *cm*, 2 *kg*, 3 *km*', 'Ölçü birimleri: küçük harf, noktasız'],
      ['Doktor, profesör, cadde, ve benzeri gibi sözlerin kısaltmalarının sonuna nokta konur.', '*Dr.* Ayşe, *Prof.* Aziz, Atatürk *Cad.*, *vb.*', 'Bu kısaltmaların sonunda nokta vardır.'],
      ['Bir özel durum: Türkiye Cumhuriyeti\'nin kısaltması noktalı yazılır.', '*T.C.*', 'Türkiye Cumhuriyeti: T.C.']
    ], ['Kurum: TBMM · Ölçü: kg · Unvan: Dr.', 'TBMM · kg · Dr.']),
    sOrnek(2, 'Kısaltmalara ek gelince', [
      ['Büyük harfli kısaltmalara ek getirirken kesme işareti kullanırız. Ek, son harfin okunuşuna uyar. M harfini me diye okuruz.', 'TBMM*\'ye* gittik.', 'Te-Be-Me-Me\'ye'],
      ['K harfini ke diye okuruz. Bu yüzden TDK\'nin deriz.', 'TDK*\'nin* sözlüğü', 'Te-De-Ke\'nin'],
      ['Ölçü birimlerinde ise sözcüğün kendisini okuruz: kilogramdan.', '5 kg*\'dan* fazla', 'beş kilogramdan'],
      ['AFAD gibi sözcük gibi okunan kısaltmalarda ek, bu okunuşa uyar.', 'AFAD*\'ın* çadırları', 'afad\'ın']
    ], ['Önce kısaltmayı oku, sonra eki ona uydur.', 'Oku → eki uydur → kesmeyle ayır']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Kısaltma, bir sözün birkaç harfle kısa yazılmasıdır.', 'Kısaltma: sözün kısa yazılışı', 'Kısaltma, bir sözün birkaç harfle kısa yazılmasıdır.'],
      ['Kurum adlarının kısaltmaları büyük harfle ve noktasız yazılır.', 'TBMM, TDK: büyük harf, noktasız'],
      ['Ölçü birimleri küçük harfle ve noktasız; Dr., Prof., vb. gibi kısaltmalar noktalı yazılır.', 'cm, kg: noktasız · Dr., vb.: noktalı'],
      ['Büyük harfli kısaltmalara gelen ekler kesme işaretiyle ayrılır ve son harfin okunuşuna uyar.', 'TBMM\'ye · TDK\'nin · TRT\'de']
    ])
  ],
  dene: DeneEsle(function (r) {
    const l = [], h = r.shuffle(KISALTMA);
    for (let t = 0; t < 4; t++) l.push({ yonerge: t === 0 ? 'Her kısaltmayı açılımıyla eşleştir.' : 'Bu kısaltmaların da açılımlarını bul.', ciftler: h.slice(t * 4, t * 4 + 4).map(function (x) { return [x[0], x[1]]; }), tebrik: 'Harika! Kısaltmaları açılımlarıyla eşleştirdin.' });
    return l;
  }),
  turler: ['ksAcilim', 'ksYazim', 'ksEk', 'ksCumle', 'ksBilgi'],
  bolumTur: [['ksAcilim'], ['ksYazim', 'ksCumle', 'ksBilgi'], ['ksEk']]
});

/* ---------- t3-2-7 Mektup ve tebrik kartı ---------- */
/* Kâğıt sahnesi: mektubun / kartın bölümleri sırayla belirir, yanında bölümün adı çıkar.
   parcalar: [[say, altyazı, [satırlar], 'sol' | 'sag', etiket], ...] */
function sMektup(b, baslik, parcalar, serit) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), toplam = parcalar.reduce(function (a, p) { return a + p[2].length + 0.55; }, 0), alan = serit ? 216 : 262, ara = Math.min(22, alan / toplam), boy = Math.min(15.5, ara * 0.76);
    const kagit = S.e(0, 0, function (n) { svgEl('rect', { x: 22, y: 62, width: 400, height: alan + 14, rx: 12, fill: '#FFFDF4', stroke: '#E2C98A', 'stroke-width': 2.5 }, n); });
    let y = 62 + 7 + (alan - toplam * ara) / 2 + ara * 0.8; const el = [];
    parcalar.forEach(function (p, i) {
      const y0 = y, renk = RENK[RENK_SIRA[i % RENK_SIRA.length]], yuk = p[2].length * ara;
      const et = S.e(0, 0, function (n) { svgEl('rect', { x: 26, y: y0 - ara * 0.78, width: 392, height: yuk + ara * 0.18, rx: 7, fill: renk[0], opacity: 0.55 }, n); kutuCiz(n, 530, y0 + (yuk - ara) / 2 - boy * 0.3, 176, Math.max(30, Math.min(44, yuk + 8)), renk, p[4], 15.5, 2); svgEl('path', { d: 'M424 ' + (y0 + (yuk - ara) / 2 - boy * 0.3) + 'H440', stroke: renk[1], 'stroke-width': 3, 'stroke-linecap': 'round' }, n); });
      const yazi = S.e(0, 0, function (n) { p[2].forEach(function (t, k) { svgEl('text', { x: p[3] === 'sag' ? 408 : 38, y: y0 + k * ara, 'font-size': boy, fill: '#22305A', 'text-anchor': p[3] === 'sag' ? 'end' : 'start', style: 'font-family:var(--f-body);font-weight:800' }, n, t); }); });
      el.push([et, yazi]); y += yuk + ara * 0.55;
    });
    parcalar.forEach(function (p, i) { S.adim(p[0], p[1] || p[0], function () { if (i === 0) { gir(bs); gir(kagit, 400, 0); } gir(el[i][0], 400, i === 0 ? 400 : 0); gir(el[i][1], 500, i === 0 ? 500 : 100); }); });
    seritAdimi(S, serit);
  } };
}
const MK_KISI = [
  ['Sevgili Dedeciğim,', 'Ellerinden öperim.', 'Torunun'], ['Sevgili Arkadaşım,', 'Seni çok özledim, hoşça kal.', 'Arkadaşın'], ['Sevgili Öğretmenim,', 'Saygılarımı sunarım.', 'Öğrenciniz'],
  ['Canım Teyzeciğim,', 'Ellerinden öperim.', 'Yeğenin'], ['Sevgili Büyükanneciğim,', 'Ellerinden öperim.', 'Torunun'], ['Sevgili Kuzenim,', 'Gözlerinden öperim.', 'Kuzenin']
];
const MK_METIN = [
  'Nasılsın? Ben çok iyiyim. Okulda yeni bir şiir öğrendim. Yaz tatilinde yanına gelmeyi çok istiyorum.',
  'Seni çok özledim. Burada havalar soğudu. Geçen hafta sınıfça müzeye gittik. Sana anlatacak çok şeyim var.',
  'Gönderdiğin kitabı aldım, çok teşekkür ederim. Kitabı iki günde bitirdim. En çok sonunu sevdim.',
  'Bayramda törende şiir okudum. Herkes alkışladı. Keşke sen de orada olsaydın. Fotoğrafları sana göstereceğim.'
];
const MK_BOLUM = ['Yer ve tarih', 'Hitap', 'Mektubun metni', 'İyi dilek ve kapanış', 'Ad ve imza'];
turEkle('mkBolum', 'T.Y.3.1', function (r) {
  const k = r.pick(MK_KISI), ad = r.pick(TR_ADLAR), p = [r.pick(TR_SEHIRLER) + ', ' + r.int(2, 27) + ' ' + trBuyuk(r.pick(TR_AYLAR)) + ' 2026', k[0], r.pick(MK_METIN), k[1], k[2] + ' ' + ad], i = r.int(0, 4);
  const metin = p.map(function (x, n) { return n === i ? '*' + x + '*' : x; }).join('\n'), s = secenekKur(r, MK_BOLUM[i], MK_BOLUM.filter(function (x, n) { return n !== i; }));
  return okumaEkle({ q: 'Mektupta vurgulu yazılan bölüm hangisidir?', gk: i + p[i], opts: s.opts, ans: s.ans, kanit: { bolum: i }, why: 'Mektubun bölümleri sırasıyla şunlardır: yer ve tarih, hitap, mektubun metni, iyi dilek ve kapanış, ad ve imza. Vurgulu bölüm: ' + MK_BOLUM[i].toLocaleLowerCase('tr') + '.' }, metin);
});
soruTr('mkHitap', 'T.Y.3.1', [
  ['Dedene yazdığın mektuba hangi hitapla başlarsın?', 'Sevgili Dedeciğim,', ['Sayın Müdürüm,', 'Hey dede,', 'Merhaba arkadaş,'], 'Yakınlarımıza yazarken sevgi bildiren, saygılı bir hitap kullanırız.'],
  ['Okul müdürüne yazılan bir yazıya hangi hitapla başlanır?', 'Sayın Müdürüm,', ['Canım Müdürcüğüm,', 'Selam müdür,', 'Sevgili Kankam,'], 'Resmî kişilere yazarken "Sayın" hitabı kullanılır.'],
  ['En yakın arkadaşına yazdığın mektuba hangi hitapla başlarsın?', 'Sevgili Arkadaşım,', ['Sayın Bay,', 'Değerli Yetkili,', 'Saygıdeğer Efendim,'], 'Arkadaşımıza yazarken samimi bir hitap kullanırız.'],
  ['Öğretmenine yazdığın mektubu hangi sözle bitirirsin?', 'Saygılarımı sunarım.', ['Hadi görüşürüz.', 'Kendine iyi bak kanka.', 'Gözlerinden öperim.'], 'Büyüklerimize yazdığımız mektubu saygı bildiren bir sözle bitiririz.'],
  ['Küçük kardeşine yazdığın mektubu hangi sözle bitirirsin?', 'Gözlerinden öperim.', ['Saygılarımı arz ederim.', 'Ellerinizden öperim.', 'Gereğini rica ederim.'], 'Bizden küçüklere "Gözlerinden öperim." deriz.'],
  ['Büyükannene yazdığın mektubu hangi sözle bitirirsin?', 'Ellerinden öperim.', ['Gözlerinden öperim.', 'Gereğini arz ederim.', 'Hoşça kal kanka.'], 'Büyüklerimize "Ellerinden öperim." deriz.'],
  ['Mektupta hitaptan sonra hangi noktalama işareti konur?', 'Virgül', ['Nokta', 'Soru işareti', 'Kısa çizgi'], 'Hitaptan sonra virgül konur: Sevgili Dedeciğim,'],
  ['"Sevgili Ayşe Teyzeciğim," hitabında hangi sözcükler büyük harfle başlar?', 'Hepsi', ['Yalnızca "Sevgili"', 'Yalnızca "Ayşe"', 'Hiçbiri'], 'Mektuptaki hitap sözlerinin her biri büyük harfle başlar.'],
  ['Aşağıdakilerden hangisi mektup için uygun bir hitaptır?', 'Canım Anneciğim,', ['İstanbul, 5 Mayıs 2026', 'Ellerinden öperim.', 'Kızın Elif'], 'Hitap, mektubu kime yazdığımızı gösteren seslenme sözüdür.'],
  ['Aşağıdakilerden hangisi mektubun kapanış sözüdür?', 'Hepinizi çok özledim, görüşmek üzere.', ['Sevgili Halacığım,', 'Ankara, 3 Ocak 2026', 'Yeğenin Can'], 'Kapanışta iyi dileklerimizi ve sevgimizi bildiririz.']
]);
soruTr('mkSira', 'T.Y.3.1', [
  ['Mektupta en başta (en üstte) hangisi yer alır?', 'Yer ve tarih', ['Ad ve imza', 'Mektubun metni', 'İyi dilek ve kapanış'], 'Mektubun sağ üst köşesine, yazıldığı yer ve tarih yazılır.'],
  ['Mektupta hitaptan hemen sonra hangisi gelir?', 'Mektubun metni', ['Ad ve imza', 'Yer ve tarih', 'Zarf'], 'Hitaptan sonra anlatmak istediklerimizi yazdığımız metin gelir.'],
  ['Mektubun en sonunda hangisi bulunur?', 'Ad ve imza', ['Hitap', 'Yer ve tarih', 'Mektubun metni'], 'Mektup, yazanın adı ve imzasıyla biter.'],
  ['Mektupta tarih nereye yazılır?', 'Sağ üst köşeye', ['En alta', 'Hitaptan sonra, ortaya', 'Zarfın arkasına'], 'Yer ve tarih, mektubun sağ üst köşesine yazılır.'],
  ['Mektupta imza nereye atılır?', 'Mektubun sonuna, adın yanına ya da altına', ['En üste, tarihin yanına', 'Hitabın önüne', 'Metnin ortasına'], 'İmza, mektubun sonunda adla birlikte bulunur.'],
  ['Zarfın üzerinde alıcının adresi nereye yazılır?', 'Sağ alt bölüme', ['Sol üst köşeye', 'Zarfın içine', 'Pulun üstüne'], 'Alıcının adı ve adresi zarfın ön yüzünde, sağ alt bölüme yazılır.'],
  ['Zarfın üzerinde gönderenin adresi nereye yazılır?', 'Sol üst köşeye', ['Sağ alt bölüme', 'Pulun altına', 'Hiçbir yere yazılmaz'], 'Gönderenin adı ve adresi zarfın sol üst köşesine yazılır.'],
  ['Zarfa pul nereye yapıştırılır?', 'Sağ üst köşeye', ['Sol alt köşeye', 'Zarfın içine', 'Tam ortaya'], 'Pul, zarfın ön yüzünde sağ üst köşeye yapıştırılır.'],
  ['Mektubun bölümleri hangi sırayla yazılır?', 'Tarih – hitap – metin – kapanış – imza', ['Hitap – imza – tarih – metin – kapanış', 'İmza – metin – hitap – tarih – kapanış', 'Metin – tarih – kapanış – hitap – imza'], 'Önce yer ve tarih, sonra hitap, metin, iyi dilek ve kapanış, en sonda ad ve imza yazılır.'],
  ['İmza nedir?', 'Kişinin adını gösteren, kendine özgü biçimde yazdığı işaret', ['Mektubun başındaki seslenme sözü', 'Zarfın üzerindeki pul', 'Mektubun yazıldığı tarih'], 'İmza, bir yazıyı kimin yazdığını gösterir; her kişinin imzası kendine özgüdür.']
]);
soruTr('mkTebrik', 'T.Y.3.1', [
  ['Öğretmenler Günü için yazılan tebrik kartına hangi cümle uygundur?', 'Öğretmenler Günü\'nüz kutlu olsun.', ['Geçmiş olsun.', 'Başınız sağ olsun.', 'Kolay gelsin.'], 'Tebrik kartında özel günü kutlayan bir söz yazılır.'],
  ['29 Ekim için yazılan tebrik kartına hangi cümle uygundur?', 'Cumhuriyet Bayramı\'mız kutlu olsun.', ['Yeni yılınız kutlu olsun.', 'Geçmiş olsun.', 'Hoş geldiniz.'], '29 Ekim Cumhuriyet Bayramı\'dır.'],
  ['23 Nisan için yazılan tebrik kartına hangi cümle uygundur?', 'Ulusal Egemenlik ve Çocuk Bayramı\'mız kutlu olsun.', ['Zafer Bayramı\'mız kutlu olsun.', 'Doğum günün kutlu olsun.', 'Hayırlı yolculuklar.'], '23 Nisan, Ulusal Egemenlik ve Çocuk Bayramı\'dır.'],
  ['Arkadaşının doğum günü için yazdığın karta hangi cümle uygundur?', 'Doğum günün kutlu olsun, nice yıllara!', ['Geçmiş olsun, çabuk iyileş.', 'Başarılar dilerim, sınavın iyi geçsin.', 'Bayramın mübarek olsun.'], 'Doğum günü kartında yeni yaş kutlanır.'],
  ['Yeni yıl için yazılan karta hangi cümle uygundur?', 'Yeni yılın sağlık ve mutluluk getirsin.', ['Geçmiş olsun.', 'Güle güle kullan.', 'Kolay gelsin.'], 'Yeni yıl kartında iyi dilekler yazılır.'],
  ['Annene Anneler Günü için yazdığın karta hangi cümle uygundur?', 'Anneler Günü\'n kutlu olsun canım anneciğim.', ['Sayın Müdürüm, gereğini arz ederim.', 'Geçmiş olsun.', 'İyi yolculuklar.'], 'Anneler Günü kartında annemize sevgimizi bildiririz.'],
  ['Hangi durumda tebrik kartı yazılır?', 'Arkadaşımız yarışmada birinci olduğunda', ['Arkadaşımız hastalandığında', 'Ödevimizi unuttuğumuzda', 'Birine yol tarif ederken'], 'Tebrik kartı, bir başarıyı ya da özel bir günü kutlamak için yazılır.'],
  ['Tebrik kartının sonunda hangisi bulunur?', 'Kartı yazanın adı ve imzası', ['Kartın fiyatı', 'Zarfın adresi', 'Bir soru cümlesi'], 'Tebrik kartı da mektup gibi ad ve imzayla biter.'],
  ['"Tebrik etmek" ne demektir?', 'Kutlamak', ['Özür dilemek', 'Yardım istemek', 'Veda etmek'], '"Tebrik etmek", birini başarısı ya da özel günü için kutlamaktır.'],
  ['Tebrik kartı hangi sözle başlar?', 'Hitap sözüyle', ['İmzayla', 'Adresle', 'Bir soruyla'], 'Tebrik kartı da "Sevgili Öğretmenim," gibi bir hitapla başlar.'],
  ['Hasta olan arkadaşına yazdığın karta hangi cümle uygundur?', 'Geçmiş olsun, bir an önce iyileşmeni dilerim.', ['Tebrik ederim.', 'Güle güle otur.', 'Nice yıllara.'], 'Hasta olan birine "Geçmiş olsun." denir; bu bir tebrik değil, iyi dilek kartıdır.'],
  ['Tebrik kartında aşağıdakilerden hangisi bulunmaz?', 'Alışveriş listesi', ['Hitap', 'Kutlama sözü', 'Ad ve imza'], 'Tebrik kartında hitap, kutlama sözü, iyi dilek ve ad-imza bulunur.']
]);
soruDogruYanlis('mkBilgi', 'T.Y.3.1', 'Mektup ve tebrik kartı', [
  'Mektup, uzaktaki birine duygu ve düşüncelerimizi yazıyla bildirmek için yazılır.', 'Mektubun sağ üst köşesine yer ve tarih yazılır.', 'Mektup bir hitap sözüyle başlar.', 'Hitaptan sonra virgül konur.', 'Mektubun sonuna ad yazılır ve imza atılır.', 'Tebrik kartı, özel günleri ve başarıları kutlamak için yazılır.', 'Büyüklerimize yazdığımız mektupta saygılı bir dil kullanırız.'
], [
  ['Mektubun sonuna yer ve tarih yazılır.', 'Yer ve tarih mektubun başına, sağ üst köşeye yazılır.'], ['Mektup imzayla başlar.', 'Mektup yer-tarih ve hitapla başlar; imza en sonda bulunur.'], ['Tebrik kartına ad ve imza yazılmaz.', 'Tebrik kartının sonunda da ad ve imza bulunur.'],
  ['Hitaptan sonra soru işareti konur.', 'Hitaptan sonra virgül konur.'], ['Herkesin imzası birbirinin aynısıdır.', 'İmza kişiye özeldir; herkesin imzası farklıdır.'], ['Öğretmenimize yazdığımız mektubu "Gözlerinden öperim." diye bitiririz.', 'Büyüklerimize saygı sözleriyle ("Saygılarımı sunarım.") biten mektup yazarız.']
]);
konu({ id: 't3-2-7', sinif: 3, ders: 'tur', birim: 1, ad: 'Mektup ve tebrik kartı yazalım', cikti: 'T.Y.3.1 · T.Y.3.3',
  bolumler: ['Mektubun bölümleri', 'Kime, nasıl yazarız?', 'Tebrik kartı'],
  sahneler: [
    sMektup(0, 'Bir mektubun bölümleri', [
      ['Merhaba! Uzaktaki bir yakınımıza duygu ve düşüncelerimizi yazıyla anlatmak için mektup yazarız. Mektubun sağ üst köşesine, yazdığımız yeri ve tarihi yazarız.', 'Sağ üst köşe: yer ve tarih', ['Tokat, 12 Mart 2026'], 'sag', 'Yer ve tarih'],
      ['Sonra mektubu kime yazıyorsak ona sesleniriz. Buna hitap denir. Hitaptan sonra virgül koyarız.', 'Hitap: kime yazıyoruz?', ['Sevgili Dedeciğim,'], 'sol', 'Hitap'],
      ['Ardından anlatmak istediklerimizi yazarız. Bu bölüm mektubun metnidir.', 'Metin: anlatmak istediklerimiz', ['Nasılsın? Seni çok özledim. Bugün okulda', 'İstiklal Marşı\'mızın kabulünü kutladık.', 'Törende şiir okudum. Yaz tatilinde köye', 'gelmeyi çok istiyorum.'], 'sol', 'Mektubun metni'],
      ['Mektubu iyi dileklerimizle bitiririz.', 'İyi dilek ve kapanış', ['Ellerinden öperim.'], 'sol', 'İyi dilek, kapanış'],
      ['En sona adımızı yazar, imzamızı atarız.', 'En sonda: ad ve imza', ['Torunun Elif'], 'sag', 'Ad ve imza']
    ], ['Tarih, hitap, metin, kapanış, imza: mektubun beş bölümü.', 'Tarih · hitap · metin · kapanış · imza']),
    sIki(1, 'Kime yazıyoruz?', 'Kime?', 'Hitap ve kapanış', [
      ['Hitabımız ve kapanış sözümüz, mektubu kime yazdığımıza göre değişir. Dedemize yazıyorsak.', 0, 'Dedemize'],
      ['Sevgili Dedeciğim diye başlar, ellerinden öperim diye bitiririz.', 1, 'Sevgili Dedeciğim, … Ellerinden öperim.'],
      ['Arkadaşımıza yazıyorsak.', 0, 'Arkadaşımıza'],
      ['Sevgili Arkadaşım diye başlar, görüşmek üzere diye bitiririz.', 1, 'Sevgili Arkadaşım, … Görüşmek üzere.'],
      ['Öğretmenimize yazıyorsak.', 0, 'Öğretmenimize'],
      ['Sevgili Öğretmenim diye başlar, saygılarımı sunarım diye bitiririz.', 1, 'Sevgili Öğretmenim, … Saygılarımı sunarım.'],
      ['Küçük kardeşimize yazıyorsak.', 0, 'Kardeşimize'],
      ['Canım Kardeşim diye başlar, gözlerinden öperim diye bitiririz.', 1, 'Canım Kardeşim, … Gözlerinden öperim.']
    ], ['Büyüklerin elinden, küçüklerin gözünden öperiz.', 'Büyüklere saygı, küçüklere sevgi']),
    sMektup(2, 'Tebrik kartı', [
      ['Özel günleri ve başarıları kutlamak için tebrik kartı yazarız. Tebrik kartı da bir hitapla başlar.', 'Tebrik kartı hitapla başlar.', ['Sevgili Öğretmenim,'], 'sol', 'Hitap'],
      ['Sonra kutlama sözümüzü yazarız.', 'Kutlama sözü', ['Öğretmenler Günü\'nüz kutlu olsun.'], 'sol', 'Kutlama sözü'],
      ['İyi dileklerimizi ve teşekkürümüzü ekleriz.', 'İyi dilek ve teşekkür', ['Bize öğrettikleriniz için teşekkür ederim.', 'Size sağlıklı ve mutlu yıllar dilerim.'], 'sol', 'İyi dilek, teşekkür'],
      ['Saygı sözümüzü yazarız.', 'Saygı sözü', ['Saygılarımla,'], 'sag', 'Saygı sözü'],
      ['Sonuna adımızı yazıp imzamızı atarız.', 'Ad ve imza', ['Öğrenciniz Can'], 'sag', 'Ad ve imza']
    ], ['Tebrik kartı kısa ve içten olur.', 'Hitap · kutlama · iyi dilek · ad ve imza']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Mektubun sağ üst köşesine yer ve tarih yazılır.', 'Sağ üst: yer ve tarih', 'Mektubun sağ üst köşesine yer ve tarih yazılır.'],
      ['Mektup hitapla başlar; hitaptan sonra virgül konur.', 'Hitap + virgül'],
      ['Metinden sonra iyi dileklerle bitirilir; en sona ad yazılıp imza atılır.', 'Kapanış, ad ve imza'],
      ['Tebrik kartı, özel günleri ve başarıları kutlamak için yazılır.', 'Tebrik kartı: kutlama']
    ])
  ],
  dene: DeneSirala(function (r) {
    const l = [];
    r.shuffle(MK_KISI).slice(0, 4).forEach(function (k, t) { const ad = r.pick(TR_ADLAR), p = [r.pick(TR_SEHIRLER) + ', ' + r.int(2, 27) + ' ' + trBuyuk(r.pick(TR_AYLAR)) + ' 2026', k[0], 'Nasılsın? Seni çok özledim…', k[1], k[2] + ' ' + ad]; l.push({ yonerge: t === 0 ? 'Mektubun bölümlerini yazılış sırasına diz: en üstte olana önce dokun.' : 'Bu mektubun bölümlerini de sırala.', ogeler: p, tebrik: 'Harika! Tarih, hitap, metin, kapanış, ad ve imza.', ipucu: 'Mektup yer ve tarihle başlar, ad ve imzayla biter.' }); });
    return l;
  }),
  turler: ['mkBolum', 'mkHitap', 'mkSira', 'mkTebrik', 'mkBilgi'],
  bolumTur: [['mkBolum', 'mkSira'], ['mkHitap', 'mkBilgi'], ['mkTebrik']]
});
