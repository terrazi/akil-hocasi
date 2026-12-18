/* ===== 4. sınıf Fen Bilimleri · Bilime Yolculuk (Maarif Modeli 1. ünitesi) ===== */

const F4_SUREC = [
  ['gözlem', 'duyularla ve araçlarla inceleme', 'Gözlem, verinin ilk kaynağıdır.'],
  ['ölçme', 'bir büyüklüğü araçla belirleme', 'Ölçüm sonucu sayı ve birimle yazılır.'],
  ['sınıflandırma', 'ortak özelliklere göre gruplama', 'Benzerler aynı grupta toplanır.'],
  ['tahmin', 'verilere dayanarak öngörme', 'Tahmin, denemeden önce yapılır.'],
  ['hipotez', 'sınanabilir bir açıklama önerme', 'Hipotez deneyle sınanır.'],
  ['değişken', 'deneyde değişebilen özellik', 'Adil deneyde yalnız bir değişken değiştirilir.'],
  ['veri', 'gözlem ve ölçümlerden elde edilen bilgi', 'Veri tabloya yazılır.'],
  ['çıkarım', 'verilere dayanarak sonuca varma', 'Çıkarım, veriyle desteklenmelidir.']
];
const F4_BILIMCI = [
  ['Aziz Sancar', 'DNA onarımı çalışmalarıyla Nobel Ödülü aldı', 'Hücrelerin kendini nasıl onardığını açıkladı.'],
  ['Cahit Arf', 'matematikte Arf değişmezini buldu', 'Adı matematik literatürüne geçti.'],
  ['Ali Kuşçu', 'astronomi ve matematik üzerine çalıştı', 'Gök cisimlerinin hareketlerini inceledi.'],
  ['İbn-i Sina', 'tıp alanında El-Kanun adlı eseri yazdı', 'Eseri yüzyıllarca ders kitabı oldu.'],
  ['Piri Reis', 'denizcilik haritaları çizdi', 'Dünya haritası ile tanınır.'],
  ['Marie Curie', 'radyoaktivite üzerine çalıştı', 'İki dalda Nobel Ödülü kazandı.'],
  ['Thomas Edison', 'ampulü kullanılabilir hâle getirdi', 'Binlerce deneme yaptı.'],
  ['Isaac Newton', 'kütle çekimi üzerine çalıştı', 'Hareket yasalarını açıkladı.']
];
soruDogruYanlis('f4Dy6', 'F.4.1.1', 'Bilimsel süreç becerileri ve bilim insanları',
  ['Gözlem, verinin ilk kaynağıdır.', 'Ölçüm sonucu sayı ve birimle yazılır.',
   'Adil deneyde yalnız bir değişken değiştirilir.', 'Veriler tabloya yazılarak düzenlenir.',
   'Aziz Sancar Nobel Ödülü almıştır.', 'Piri Reis haritalarıyla tanınır.',
   'Hipotez deneyle sınanır.', 'Çıkarım verilere dayanmalıdır.'],
  [['Tahmin, deney bittikten sonra yapılır.', 'Tahmin deneyden önce yapılır.'],
   ['Deneyde bütün değişkenler aynı anda değiştirilmelidir.', 'Adil deneyde yalnız bir değişken değiştirilir.'],
   ['Bir kez yapılan ölçüm her zaman kesindir.', 'Ölçümler tekrarlanarak güvenilirlik artırılır.'],
   ['Bilimsel bilgi hiç değişmez.', 'Yeni kanıtlar bulununca bilimsel bilgi değişebilir.'],
   ['Veri olmadan da bilimsel sonuç yazılabilir.', 'Bilimsel sonuç verilere dayanır.']]);
turEkle('f4Surec', 'F.4.1.1', function (r) {
  const x = r.pick(F4_SUREC), ters = r() < 0.5, diger = F4_SUREC.filter(function (a) { return a[0] !== x[0]; });
  if (ters) {
    const y = tekilAl(r.shuffle(diger).map(function (a) { return a[0]; }), 3), s = secenekKur(r, x[0], y);
    return { q: 'Hangisi "' + x[1] + '" anlamına gelir?', gk: 'f4sr|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
  }
  const y2 = tekilAl(r.shuffle(diger).map(function (a) { return a[1]; }), 3), s2 = secenekKur(r, x[1], y2);
  return { q: '"' + x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + '" ne demektir?', gk: 'f4sr2|' + x[0], opts: s2.opts, ans: s2.ans, why: x[2] };
});
turEkle('f4Bilimci', 'F.4.1.2', function (r) {
  const x = r.pick(F4_BILIMCI), y = tekilAl(r.shuffle(F4_BILIMCI.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi bilim insanı ' + x[1] + '?', gk: 'f4bc|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
konu({ id: 'f4-8-1', sinif: 4, ders: 'fen', birim: 7, ad: 'Bilimsel süreç becerileri', cikti: 'F.4.1.1',
  bolumler: ['Bilimsel süreç', 'Adil deney', 'Veriyi düzenlemek'],
  turler: ['f4Surec', 'f4Dy6'], bolumTur: [['f4Surec'], ['f4Surec'], ['f4Surec', 'f4Dy6']],
  sahneler: [
    sResim(0, 'Bilimsel süreç', [
      ['Merhaba! Bilimsel çalışma gözlemle başlar.', '🔎', 'Gözlem', 'İnceleme'],
      ['Ölçeriz ve verileri kaydederiz.', '📏', 'Ölçme', 'Veri'],
      ['Benzerlikleri sınıflandırırız.', '🗂️', 'Sınıflandırma', 'Gruplama'],
      ['Verilere dayanarak çıkarım yaparız.', '🧠', 'Çıkarım', 'Sonuç']
    ], ['Bilimsel süreç becerileri gözlem, ölçme, sınıflandırma ve çıkarımı kapsar.', 'Bilimsel süreç']),
    sSira(1, 'Adil deney', [
      ['Sınanacak soruyu belirleriz.', '1️⃣', 'Soru', 'Araştırma'],
      ['Yalnız bir değişkeni değiştiririz.', '2️⃣', 'Değişken', 'Tek değişiklik'],
      ['Diğer koşulları aynı tutarız.', '3️⃣', 'Aynı koşul', 'Adillik'],
      ['Sonuçları ölçer ve kaydederiz.', '4️⃣', 'Ölçüm', 'Kayıt']
    ], ['Adil deneyde yalnız bir değişken değiştirilir, diğerleri sabit tutulur.', 'Adil deney']),
    sIki(2, 'Veri mi, yorum mu?', 'Veri', 'Yorum', [
      ['İfadeleri ayıralım.', null, null, 'Veri / yorum'],
      ['Suyun sıcaklığı 42 °C ölçüldü.', 0, 'Ölçüm'],
      ['Su galiba biraz sıcaktı.', 1, 'Tahmini ifade'],
      ['Bitki 12 cm uzadı.', 0, 'Uzunluk'],
      ['Bitki çok güzel büyümüş.', 1, 'Değerlendirme'],
      ['Üç denemede de aynı sonuç çıktı.', 0, 'Tekrar'],
      ['Bence bu deney yanlıştır.', 1, 'Kişisel görüş']
    ], ['Veri ölçülebilir; yorum kişisel değerlendirmedir.', 'Veriyi düzenlemek'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['sıcaklığı ölçmek', 'sayısal veri verir'], ['uzunluğu ölçmek', 'sayısal veri verir'], ['süreyi tutmak', 'sayısal veri verir'], ['kütleyi tartmak', 'sayısal veri verir'], ['sayıyı saymak', 'sayısal veri verir']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      r.shuffle([['güzel bulmak', 'kişisel görüştür'], ['bence demek', 'kişisel görüştür'], ['galiba demek', 'kişisel görüştür'], ['beğenmek', 'kişisel görüştür'], ['tahmin yürütmek', 'kişisel görüştür']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'İfadeleri ayır.', gruplar: ['Veri', 'Yorum'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Veri', 'Yorum'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Veri', 'Yorum'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
konu({ id: 'f4-8-2', sinif: 4, ders: 'fen', birim: 7, ad: 'Bilim insanlarını tanıyalım', cikti: 'F.4.1.2',
  bolumler: ['Bilim insanları', 'Nasıl çalışırlar', 'Ben de yapabilirim'],
  turler: ['f4Bilimci', 'f4Dy6'], bolumTur: [['f4Bilimci'], ['f4Bilimci'], ['f4Bilimci', 'f4Dy6']],
  sahneler: [
    sResim(0, 'Bilim insanları', [
      ['Aziz Sancar, DNA onarımı çalışmasıyla Nobel Ödülü aldı.', '🧬', 'Aziz Sancar', 'Nobel'],
      ['Cahit Arf, matematikte önemli buluşlar yaptı.', '➗', 'Cahit Arf', 'Matematik'],
      ['Ali Kuşçu, gök cisimlerini inceledi.', '🔭', 'Ali Kuşçu', 'Astronomi'],
      ['Piri Reis, denizcilik haritaları çizdi.', '🗺️', 'Piri Reis', 'Harita']
    ], ['Bilim insanları merak ettiklerini araştırarak yeni bilgiler üretir.', 'Bilim insanları']),
    sKart(1, 'Nasıl çalışırlar', [
      ['Merak ederler', 'Her çalışma bir soruyla başlar.'],
      ['Kanıt ararlar', 'Gözlem ve deneyle veri toplarlar.'],
      ['Yanılmaktan korkmazlar', 'Başarısız deneyler de bilgi verir.'],
      ['Paylaşırlar', 'Sonuçlarını başkalarıyla paylaşırlar.']
    ], ['Bilim; merak, kanıt, sabır ve paylaşım ister.', 'Nasıl çalışırlar']),
    sIki(2, 'Bilimsel mi?', 'Bilimsel yaklaşım', 'Bilimsel değil', [
      ['Davranışları ayıralım.', null, null, 'Bilimsel / değil'],
      ['Sonucu kanıtla desteklemek.', 0, 'Kanıt'],
      ['Duyduğuna sorgusuz inanmak.', 1, 'Sorgulamamak'],
      ['Deneyi tekrar etmek.', 0, 'Tekrar'],
      ['Beğenmediği veriyi silmek.', 1, 'Veri silmek'],
      ['Farklı açıklamaları denemek.', 0, 'Alternatif'],
      ['Tek örnekten genelleme yapmak.', 1, 'Tek örnek']
    ], ['Bilimsel yaklaşım kanıta dayanır ve sorgular.', 'Ben de yapabilirim'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(F4_BILIMCI).slice(0, 5);
    return [{ yonerge: 'Bilim insanını çalışmasıyla eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
