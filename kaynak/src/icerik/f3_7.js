/* ===== 3. sınıf Fen Bilimleri · ek konular 2 ===== */

const F3_HAVA = [
  ['güneşli', 'gökyüzü açıktır', 'Güneş ışığı yeryüzünü ısıtır.'],
  ['bulutlu', 'gökyüzünü bulutlar kaplar', 'Güneş bulutların arkasında kalır.'],
  ['yağmurlu', 'buluttan su damlaları düşer', 'Şemsiye ve çizme kullanırız.'],
  ['karlı', 'yağış kar tanesi hâlinde düşer', 'Hava soğuktur, kalın giyiniriz.'],
  ['rüzgârlı', 'hava hızla hareket eder', 'Ağaçların dalları sallanır.'],
  ['sisli', 'havada küçük su damlacıkları asılı kalır', 'Uzağı görmek zorlaşır.'],
  ['dolulu', 'buz taneleri düşer', 'Ekinlere zarar verebilir.'],
  ['fırtınalı', 'rüzgâr çok kuvvetlidir', 'Dışarı çıkarken dikkatli olunur.']
];
const F3_GEZEGEN = [
  ['Dünya', 'üzerinde yaşadığımız gezegendir', 'Su ve hava bulunduğu için canlılar yaşar.'],
  ['Güneş', 'bir yıldızdır', 'Işık ve ısı kaynağımızdır.'],
  ['Ay', "Dünya'nın uydusudur", "Dünya'nın etrafında döner."],
  ['yıldız', 'kendi ışığını üretir', 'Geceleri gökyüzünde parlar.'],
  ['gezegen', 'bir yıldızın etrafında döner', 'Kendi ışığı yoktur.'],
  ['uydu', 'gezegenin etrafında döner', "Ay, Dünya'nın uydusudur."],
  ['gökyüzü', 'başımızın üstündeki boşluktur', 'Gündüz mavi, gece karanlık görünür.'],
  ['uzay', 'gök cisimlerinin bulunduğu yerdir', 'Çok geniş ve boşluktur.']
];
const F3_BESLENME = [
  ['süt', 'kemikleri güçlendirir', 'Kalsiyum bakımından zengindir.'],
  ['meyve', 'vitamin verir', 'Her gün taze meyve yemeliyiz.'],
  ['sebze', 'lif ve vitamin verir', 'Sofrada mutlaka bulunmalıdır.'],
  ['ekmek', 'enerji verir', 'Günlük enerjimizin bir bölümünü sağlar.'],
  ['et', 'büyümemizi destekler', 'Protein bakımından zengindir.'],
  ['balık', 'beyin gelişimine katkı sağlar', 'Haftada en az bir kez yenmelidir.'],
  ['yumurta', 'protein deposudur', 'Kahvaltının güçlü besinidir.'],
  ['su', 'vücudumuzun temel ihtiyacıdır', 'Günde yeterince su içmeliyiz.']
];
const F3_HAREKET = [
  ['hızlanma', 'cismin hızının artmasıdır', 'İtme kuvveti hızı artırabilir.'],
  ['yavaşlama', 'cismin hızının azalmasıdır', 'Sürtünme hızı azaltır.'],
  ['durma', 'hareketin sona ermesidir', 'Fren kuvveti aracı durdurur.'],
  ['yön değiştirme', 'hareket yönünün değişmesidir', 'Topa yandan vurunca yönü değişir.'],
  ['dönme', 'cismin kendi etrafında hareketidir', 'Topaç döner.'],
  ['sallanma', 'ileri geri hareket etmektir', 'Salıncak sallanır.'],
  ['titreşim', 'çok küçük ve hızlı hareketlerdir', 'Ses titreşimle oluşur.'],
  ['kayma', 'yüzey üzerinde ilerlemektir', 'Buzda kaymak kolaydır.']
];
soruDogruYanlis('f3Dy7', 'F.3.1.1', 'Hava olayları, gök cisimleri, beslenme ve hareket',
  ['Güneş bir yıldızdır.', "Ay, Dünya'nın uydusudur.", 'Yağmur buluttan düşen su damlalarıdır.',
   'Rüzgâr havanın hareketidir.', 'Süt kemikleri güçlendirir.', 'Günde yeterince su içmeliyiz.',
   'Sürtünme cismi yavaşlatır.', 'Ses titreşimle oluşur.'],
  [['Ay kendi ışığını üretir.', "Ay ışık üretmez; Güneş'ten aldığı ışığı yansıtır."],
   ['Gezegenler kendi ışıklarını üretir.', 'Gezegenlerin kendi ışığı yoktur; yıldızlar ışık üretir.'],
   ['Kar, yağmurun sıcak havada donmuş hâlidir.', 'Kar, havanın soğuk olduğu zamanlarda oluşur.'],
   ['Sadece tatlı yiyerek sağlıklı kalırız.', 'Sağlık için her besin grubundan dengeli yemeliyiz.'],
   ['Hareketsiz bir cisim kendiliğinden hızlanır.', 'Cismin hızlanması için kuvvet gerekir.']]);
turEkle('f3Hava', 'F.3.1.2', function (r) {
  const x = r.pick(F3_HAVA), y = tekilAl(r.shuffle(F3_HAVA.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi hava olayında ' + x[1] + '?', gk: 'f3hv|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f3Gezegen', 'F.3.1.1', function (r) {
  const x = r.pick(F3_GEZEGEN), y = tekilAl(r.shuffle(F3_GEZEGEN.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi için "' + x[1] + '" denir?', gk: 'f3gz|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f3Beslenme', 'F.3.2.2', function (r) {
  const x = r.pick(F3_BESLENME), y = tekilAl(r.shuffle(F3_BESLENME.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangi besin ' + x[1] + '?', gk: 'f3bs|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('f3Hareket', 'F.3.3.1', function (r) {
  const x = r.pick(F3_HAREKET), y = tekilAl(r.shuffle(F3_HAREKET.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Hangisi ' + x[1] + '?', gk: 'f3hr|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
konu({ id: 'f3-1-3', sinif: 3, ders: 'fen', birim: 0, ad: 'Hava olayları', cikti: 'F.3.1.2',
  bolumler: ['Hava olayları', 'Hava durumunu izlemek', 'Giyinirken'],
  turler: ['f3Hava', 'f3Dy7'], bolumTur: [['f3Hava'], ['f3Hava'], ['f3Hava', 'f3Dy7']],
  sahneler: [
    sResim(0, 'Hava olayları', [
      ['Merhaba! Güneşli havada gökyüzü açıktır.', '☀️', 'Güneşli', 'Açık gökyüzü'],
      ['Yağmurlu havada buluttan su damlaları düşer.', '🌧️', 'Yağmurlu', 'Şemsiye'],
      ['Karlı havada yağış kar tanesi olarak düşer.', '❄️', 'Karlı', 'Soğuk'],
      ['Rüzgârlı havada hava hızla hareket eder.', '💨', 'Rüzgârlı', 'Dallar sallanır']
    ], ['Hava olayları gün içinde değişebilir.', 'Hava olayları']),
    sSira(1, 'Hava durumunu izlemek', [
      ['Gökyüzüne bakarız.', '1️⃣', 'Gözlem', 'Bulut'],
      ['Termometre ile sıcaklığı ölçeriz.', '2️⃣', 'Termometre', 'Sıcaklık'],
      ['Rüzgârın yönünü izleriz.', '3️⃣', 'Rüzgâr', 'Yön'],
      ['Hava durumu haberlerini dinleriz.', '4️⃣', 'Haber', 'Tahmin']
    ], ['Hava durumunu gözlem ve ölçümle izleriz.', 'Hava durumu']),
    sIki(2, 'Hangi havada?', 'Yazın', 'Kışın', [
      ['Hava olaylarını mevsime göre ayıralım.', null, null, 'Yaz / kış'],
      ['Sıcak ve güneşli günler.', 0, 'Sıcak'],
      ['Kar yağışı.', 1, 'Kar'],
      ['Denize girmek.', 0, 'Deniz'],
      ['Kalın mont giymek.', 1, 'Mont'],
      ['Şapka ve gözlük takmak.', 0, 'Şapka'],
      ['Eldiven ve atkı takmak.', 1, 'Eldiven']
    ], ['Mevsimlere göre hava olayları ve giysilerimiz değişir.', 'Giyinirken'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['güneş gözlüğü', 'parlak ışıktan korur'], ['şapka', 'güneşten korur'], ['tişört', 'serin tutar'], ['şort', 'sıcakta rahattır'], ['sandalet', 'yazlık ayakkabıdır']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      r.shuffle([['mont', 'soğuktan korur'], ['eldiven', 'elleri ısıtır'], ['atkı', 'boynu korur'], ['bere', 'başı ısıtır'], ['bot', 'kar ve çamurda kullanılır']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + '.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Giysileri mevsime göre ayır.', gruplar: ['Yazlık', 'Kışlık'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Yazlık', 'Kışlık'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Yazlık', 'Kışlık'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
konu({ id: 'f3-1-4', sinif: 3, ders: 'fen', birim: 0, ad: 'Gök cisimleri', cikti: 'F.3.1.1',
  bolumler: ['Gökyüzünde neler var', 'Yıldız ve gezegen', 'Gece ve gündüz'],
  turler: ['f3Gezegen', 'f3Dy7'], bolumTur: [['f3Gezegen'], ['f3Gezegen'], ['f3Gezegen', 'f3Dy7']],
  sahneler: [
    sResim(0, 'Gökyüzünde neler var', [
      ['Güneş bize ışık ve ısı veren bir yıldızdır.', '☀️', 'Güneş', 'Yıldız'],
      ["Ay, Dünya'nın uydusudur.", '🌙', 'Ay', 'Uydu'],
      ['Yıldızlar kendi ışıklarını üretir.', '⭐', 'Yıldız', 'Işık üretir'],
      ['Gezegenlerin kendi ışığı yoktur.', '🪐', 'Gezegen', 'Işık yansıtır']
    ], ['Gökyüzünde Güneş, Ay, yıldızlar ve gezegenler vardır.', 'Gök cisimleri']),
    sKart(1, 'Yıldız ve gezegen', [
      ['Yıldız', 'Kendi ışığını üretir; Güneş bir yıldızdır.'],
      ['Gezegen', 'Bir yıldızın etrafında döner; ışığı yansıtır.'],
      ['Uydu', 'Bir gezegenin etrafında döner; Ay bir uydudur.'],
      ['Dünya', 'Üzerinde canlıların yaşadığı gezegendir.']
    ], ['Yıldız ışık üretir; gezegen ve uydu yansıtır.', 'Yıldız ve gezegen']),
    sIki(2, 'Gece mi, gündüz mü?', 'Gündüz', 'Gece', [
      ['Gök cisimlerini ayıralım.', null, null, 'Gece / gündüz'],
      ['Güneş gökyüzündedir.', 0, 'Güneş'],
      ['Yıldızlar parlar.', 1, 'Yıldız'],
      ['Gökyüzü mavi görünür.', 0, 'Mavi gök'],
      ['Ay daha belirgin görünür.', 1, 'Ay'],
      ['Gölgelerimiz oluşur.', 0, 'Gölge'],
      ['Hava genellikle serinler.', 1, 'Serinlik']
    ], ["Dünya kendi etrafında döndüğü için gece ve gündüz oluşur.", 'Gece ve gündüz'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(F3_GEZEGEN).slice(0, 5);
    return [{ yonerge: 'Gök cismini özelliğiyle eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
konu({ id: 'f3-2-3', sinif: 3, ders: 'fen', birim: 1, ad: 'Sağlıklı beslenme', cikti: 'F.3.2.2',
  bolumler: ['Besinler', 'Dengeli tabak', 'Sağlıklı seçim'],
  turler: ['f3Beslenme', 'f3Dy7'], bolumTur: [['f3Beslenme'], ['f3Beslenme'], ['f3Beslenme', 'f3Dy7']],
  sahneler: [
    sResim(0, 'Besinler', [
      ['Süt ve yoğurt kemikleri güçlendirir.', '🥛', 'Süt', 'Kalsiyum'],
      ['Meyve ve sebze vitamin verir.', '🍎', 'Meyve', 'Vitamin'],
      ['Et, balık ve yumurta büyümemizi destekler.', '🥚', 'Protein', 'Büyüme'],
      ['Ekmek ve tahıllar enerji verir.', '🍞', 'Tahıl', 'Enerji']
    ], ['Her besin grubundan yemeliyiz.', 'Besinler']),
    sSira(1, 'Dengeli tabak', [
      ['Tabağın yarısı sebze ve meyve olsun.', '1️⃣', 'Sebze-meyve', 'Yarısı'],
      ['Dörtte biri protein olsun.', '2️⃣', 'Protein', 'Dörtte bir'],
      ['Dörtte biri tahıl olsun.', '3️⃣', 'Tahıl', 'Dörtte bir'],
      ['Yanında su için.', '4️⃣', 'Su', 'İçecek']
    ], ['Dengeli tabak sağlıklı büyümeyi destekler.', 'Dengeli tabak']),
    sIki(2, 'Sağlıklı mı?', 'Sağlıklı', 'Sağlıksız', [
      ['Seçimleri ayıralım.', null, null, 'Sağlıklı / sağlıksız'],
      ['Kahvaltıda yumurta yemek.', 0, 'Yumurta'],
      ['Sabah aç okula gitmek.', 1, 'Aç gitmek'],
      ['Ara öğünde meyve yemek.', 0, 'Meyve'],
      ['Her gün şekerli içecek içmek.', 1, 'Şekerli içecek'],
      ['Günde yeterince su içmek.', 0, 'Su'],
      ['Yemek yerine cips yemek.', 1, 'Cips']
    ], ['Sağlıklı seçimler bizi güçlü tutar.', 'Sağlıklı seçim'])
  ],
  dene: DeneSecim(function (r) {
    const l = r.shuffle(F3_BESLENME).slice(0, 4);
    return l.map(function (x) {
      return { yonerge: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ne işe yarar?', secenekler: r.shuffle([x[1], 'uykumuzu getirir', 'boyumuzu kısaltır']), dogru: x[1], neden: x[2] };
    });
  })
});
konu({ id: 'f3-2-4', sinif: 3, ders: 'fen', birim: 2, ad: 'Hareket çeşitleri', cikti: 'F.3.3.1',
  bolumler: ['Hareket nedir', 'Hareket çeşitleri', 'Günlük hayatta'],
  turler: ['f3Hareket', 'f3Dy7'], bolumTur: [['f3Hareket'], ['f3Hareket'], ['f3Hareket', 'f3Dy7']],
  sahneler: [
    sResim(0, 'Hareket nedir', [
      ['Bir cismin yer değiştirmesine hareket denir.', '🏃', 'Hareket', 'Yer değiştirme'],
      ['Hareket için kuvvet gerekir.', '💪', 'Kuvvet', 'İtme-çekme'],
      ['Cisim hızlanabilir ya da yavaşlayabilir.', '⚡', 'Hız', 'Değişim'],
      ['Yönü de değişebilir.', '↩️', 'Yön', 'Değişim']
    ], ['Hareket, kuvvetin etkisiyle oluşur ve değişir.', 'Hareket nedir']),
    sKart(1, 'Hareket çeşitleri', [
      ['Dönme', 'Topaç kendi etrafında döner.'],
      ['Sallanma', 'Salıncak ileri geri gider.'],
      ['Titreşim', 'Gitar teli titreşir, ses çıkar.'],
      ['Kayma', 'Kızak karda kayar.']
    ], ['Hareket; dönme, sallanma, titreşim ve kayma gibi çeşitlere ayrılır.', 'Hareket çeşitleri']),
    sIki(2, 'Hızlanır mı, yavaşlar mı?', 'Hızlanır', 'Yavaşlar', [
      ['Durumları ayıralım.', null, null, 'Hızlanma / yavaşlama'],
      ['Topa arkadan vurulur.', 0, 'İtme'],
      ['Bisiklete fren yapılır.', 1, 'Fren'],
      ['Araba gaza basar.', 0, 'Gaz'],
      ['Kızak düz zemine çıkar.', 1, 'Sürtünme'],
      ['Yokuş aşağı kayılır.', 0, 'Yokuş aşağı'],
      ['Kum üzerinde koşulur.', 1, 'Kum']
    ], ['Kuvvet ve sürtünme hızı değiştirir.', 'Günlük hayatta'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(F3_HAREKET).slice(0, 5);
    return [{ yonerge: 'Hareketi tanımıyla eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
