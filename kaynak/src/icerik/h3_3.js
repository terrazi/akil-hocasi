/* ===== 3. sınıf Hayat Bilgisi · 3. Ünite: Sağlıklı Hayat ===== */

/* ---------- h3-3-1 Kişisel temizlik ve sağlığımız ---------- */
const TEMIZLIK = [
  ['Elleri su ve sabunla yıkamak', 'mikroplar ellerimizle vücudumuza girer', 'Yemekten önce ve sonra, tuvaletten sonra, dışarıdan gelince'],
  ['Dişleri fırçalamak', 'diş çürükleri ve diş eti sorunları önlenir', 'Sabah ve akşam, günde iki kez'],
  ['Banyo yapmak', 'ter ve kir vücuttan temizlenir', 'Düzenli olarak, haftada birkaç kez'],
  ['Tırnakları kısa ve temiz tutmak', 'tırnak altında mikrop birikmez', 'Düzenli aralıklarla kesilir'],
  ['Saçları taramak ve yıkamak', 'saç derisi sağlıklı kalır', 'Düzenli olarak'],
  ['Hapşırırken ağzı kapatmak', 'mikroplar havaya yayılmaz', 'Dirseğin iç kısmıyla kapatırız'],
  ['Mendil kullanmak', 'mikrop bulaşması önlenir', 'Kullanılan mendil çöpe atılır'],
  ['Kıyafetleri temiz tutmak', 'cilt sağlığımız korunur', 'Kirlenen giysiler değiştirilir'],
  ['Kendi havlusunu kullanmak', 'başkalarının mikropları bulaşmaz', 'Havlu kişiye özeldir']
];
const SAGLIK_ALISKANLIK = [
  ['Düzenli uyumak', 'vücudumuz dinlenir, ertesi gün zinde oluruz'],
  ['Her gün kahvaltı yapmak', 'güne enerjili başlarız'],
  ['Bol su içmek', 'vücudumuzun çalışması için suya ihtiyaç vardır'],
  ['Her öğünde sebze ve meyve yemek', 'vitamin ve mineral alırız'],
  ['Her gün hareket etmek', 'kaslarımız ve kemiklerimiz güçlenir'],
  ['Ekranlardan uzun süre uzak durmak', 'gözlerimiz yorulmaz, uykumuz düzenli olur'],
  ['Doktor kontrolüne gitmek', 'sorunlar erken fark edilir'],
  ['Temiz havada vakit geçirmek', 'solunumumuz rahatlar, kendimizi iyi hissederiz']
];
turEkle('hteNeden', 'HB.3.3.1', function (r) {
  const x = r.pick(TEMIZLIK), s = secenekKur(r, x[1], r.shuffle(TEMIZLIK.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: '"' + x[0] + '" neden önemlidir?', gk: 'hte|' + x[0], opts: s.opts, ans: s.ans, why: 'Çünkü ' + x[1] + '. ' + x[2] + '.' };
});
turEkle('hteNeZaman', 'HB.3.3.1', function (r) {
  const x = r.pick(TEMIZLIK), s = secenekKur(r, x[2], r.shuffle(TEMIZLIK.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[2]; }));
  return { q: '"' + x[0] + '" ne zaman yapılır?', gk: 'htez|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[2] + '.' };
});
turEkle('hsaAlis', 'HB.3.3.2', function (r) {
  const x = r.pick(SAGLIK_ALISKANLIK), s = secenekKur(r, x[1], r.shuffle(SAGLIK_ALISKANLIK.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: '"' + x[0] + '" bize ne kazandırır?', gk: 'hsa|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' sayesinde ' + x[1] + '.' };
});
turEkle('hsaSec', 'HB.3.3.2', function (r) {
  const kotu = ['Dişleri fırçalamadan yatmak', 'Ellerini yıkamadan yemek yemek', 'Gece geç saate kadar uyumamak', 'Kahvaltı yapmadan okula gitmek', 'Gün boyu hiç hareket etmemek', 'Başkasının havlusunu kullanmak'];
  const iyi = r() < 0.5;
  if (iyi) { const x = r.pick(SAGLIK_ALISKANLIK.concat(TEMIZLIK.map(function (y) { return [y[0], y[1]]; }))), s = secenekKur(r, x[0], r.shuffle(kotu).slice(0, 3)); return { q: 'Hangisi sağlığımız için doğru bir alışkanlıktır?', gk: 'hsai|' + x[0], opts: s.opts, ans: s.ans, why: '"' + x[0] + '" doğru bir alışkanlıktır; ' + x[1] + '.' }; }
  const x = r.pick(kotu), s = secenekKur(r, x, r.shuffle(SAGLIK_ALISKANLIK).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Hangisi sağlığımız için uygun değildir?', gk: 'hsak|' + x, opts: s.opts, ans: s.ans, why: '"' + x + '" sağlığımız için uygun değildir.' };
});

konu({ id: 'h3-3-1', sinif: 3, ders: 'hay', birim: 2, ad: 'Kişisel temizlik ve sağlıklı alışkanlıklar', cikti: 'HB.3.3.1 · HB.3.3.2',
  bolumler: ['Temizlik neden önemli?', 'Günlük temizlik', 'Sağlıklı alışkanlıklar'],
  sahneler: [
    sResim(0, 'Temizlik sağlığın başıdır', [
      ['Merhaba! Mikroplar gözle görülmez ama hasta edebilir. Temizlik bizi korur.', '🦠', 'Mikroplar', 'Gözle görülmez.'],
      ['Elleri su ve sabunla yıkamak en etkili korumadır.', '🧼', 'Elleri yıka', 'Sabunla, iyice'],
      ['Dişlerimizi sabah ve akşam fırçalarız.', '🪥', 'Dişleri fırçala', 'Günde iki kez'],
      ['Hapşırırken ağzımızı dirseğimizle kapatırız.', '🤧', 'Ağzını kapat', 'Dirseğinle kapat.']
    ], ['Temizlik hem bizi hem çevremizdekileri korur.', 'Temizlik bizi korur.']),
    sSira(1, 'Günlük temizlik sıramız', [
      ['Sabah kalkınca yüzümüzü yıkar, dişlerimizi fırçalarız.', '🌅', 'Sabah', 'Yüz + diş'],
      ['Yemekten önce ellerimizi yıkarız.', '🍽️', 'Yemekten önce', 'Elleri yıka'],
      ['Tuvaletten sonra ellerimizi mutlaka yıkarız.', '🚻', 'Tuvaletten sonra', 'Mutlaka yıka'],
      ['Akşam yatmadan önce yine dişlerimizi fırçalarız.', '🌙', 'Akşam', 'Diş fırçala']
    ], ['Temizlik günlük bir alışkanlıktır.', 'Sabah · yemek · tuvalet · akşam']),
    sKart(2, 'Sağlıklı alışkanlıklar', [
      ['Beslenme', 'Kahvaltı yapar, her öğünde sebze ve meyve yeriz, bol su içeriz.'],
      ['Hareket', 'Her gün oyun oynar, hareket ederiz; kaslarımız güçlenir.'],
      ['Uyku', 'Düzenli uyuruz; vücudumuz dinlenir, ertesi gün zinde oluruz.']
    ], ['Beslenme, hareket ve uyku sağlığın üç ayağıdır.', 'Beslenme · hareket · uyku'])
  ],
  dene: DeneSecim(function (r) {
    const l = [];
    for (let t = 0; t < 4; t++) {
      const x = r.pick(TEMIZLIK), s = secenekKur(r, x[2], r.shuffle(TEMIZLIK.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[2]; }));
      l.push({ yonerge: t === 0 ? 'Bu temizlik işi ne zaman yapılır?' : 'Peki bu ne zaman yapılır?', soru: x[0], secenekler: s.opts, dogru: s.ans, ipucu: 'Günün hangi anında buna ihtiyaç duyarız?' });
    }
    return l;
  }),
  turler: ['hteNeden', 'hteNeZaman', 'hsaAlis', 'hsaSec'], bolumTur: [['hteNeden'], ['hteNeZaman'], ['hsaAlis', 'hsaSec']] });

/* ---------- h3-3-2 Besinler ve dengeli beslenme ---------- */
/* [besin, grup, yararı] */
const BESIN = [
  ['süt', 'süt grubu', 'kemiklerimizi ve dişlerimizi güçlendirir'], ['yoğurt', 'süt grubu', 'kemik gelişimine yardımcı olur'], ['peynir', 'süt grubu', 'kalsiyum verir'], ['ayran', 'süt grubu', 'hem sıvı hem kalsiyum sağlar'],
  ['et', 'et grubu', 'büyümemiz için protein verir'], ['tavuk', 'et grubu', 'protein kaynağıdır'], ['balık', 'et grubu', 'beyin ve göz sağlığına katkı sağlar'], ['yumurta', 'et grubu', 'bol protein içerir'], ['kuru fasulye', 'et grubu', 'bitkisel protein kaynağıdır'], ['mercimek', 'et grubu', 'protein ve demir sağlar'],
  ['elma', 'sebze ve meyve grubu', 'vitamin ve lif sağlar'], ['portakal', 'sebze ve meyve grubu', 'C vitamini verir'], ['havuç', 'sebze ve meyve grubu', 'göz sağlığına iyi gelir'], ['ıspanak', 'sebze ve meyve grubu', 'demir ve vitamin sağlar'], ['domates', 'sebze ve meyve grubu', 'vitamin deposudur'], ['brokoli', 'sebze ve meyve grubu', 'vitamin ve mineral sağlar'],
  ['ekmek', 'tahıl grubu', 'gün boyu enerji verir'], ['bulgur', 'tahıl grubu', 'enerji ve lif sağlar'], ['pirinç', 'tahıl grubu', 'enerji verir'], ['makarna', 'tahıl grubu', 'enerji kaynağıdır'], ['yulaf', 'tahıl grubu', 'uzun süre tok tutar']
];
const BESIN_GRUP = ['süt grubu', 'et grubu', 'sebze ve meyve grubu', 'tahıl grubu'];
turEkle('hbGrup', 'HB.3.3.3', function (r) {
  const x = r.pick(BESIN), s = secenekKur(r, x[1], BESIN_GRUP.filter(function (g) { return g !== x[1]; }));
  return { q: '"' + x[0] + '" hangi besin grubundadır?', gk: 'hbg|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[1] + 'ndadır; ' + x[2] + '.' };
});
turEkle('hbYarar', 'HB.3.3.3', function (r) {
  const x = r.pick(BESIN), s = secenekKur(r, x[2], tekilAl(r.shuffle(BESIN.filter(function (y) { return y[2] !== x[2]; })).map(function (y) { return y[2]; }), 3));
  return { q: '"' + x[0] + '" bize ne sağlar?', gk: 'hby|' + x[0], opts: s.opts, ans: s.ans, why: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + x[2] + '.' };
});
turEkle('hbOrnek', 'HB.3.3.3', function (r) {
  const g = r.pick(BESIN_GRUP), dogru = r.pick(BESIN.filter(function (x) { return x[1] === g; }))[0];
  const s = secenekKur(r, dogru, r.shuffle(BESIN.filter(function (x) { return x[1] !== g; })).slice(0, 3).map(function (x) { return x[0]; }));
  return { q: 'Hangisi ' + g + 'nda yer alır?', gk: 'hbo|' + g + dogru, opts: s.opts, ans: s.ans, why: dogru.charAt(0).toLocaleUpperCase('tr') + dogru.slice(1) + ' ' + g + 'nda yer alır.' };
});
soruDogruYanlis('hbBilgi', 'HB.3.3.3', 'Dengeli beslenme',
  ['Dengeli beslenmek için dört besin grubundan da yemeliyiz.', 'Her gün kahvaltı yapmak önemlidir.', 'Günde bol su içmeliyiz.', 'Sebze ve meyveleri yıkadıktan sonra yemeliyiz.', 'Yemekleri yavaş yavaş ve iyice çiğneyerek yemeliyiz.'],
  [['Yalnız sevdiğimiz besini yemek yeterlidir.', 'Dengeli beslenme için dört gruptan da yemeliyiz.'],
   ['Kahvaltı yapmadan güne başlamak sağlıklıdır.', 'Kahvaltı güne enerjili başlamamızı sağlar.'],
   ['Sebze ve meyveleri yıkamadan yiyebiliriz.', 'Sebze ve meyveler mutlaka yıkanmalıdır.'],
   ['Su içmek yerine sürekli şekerli içecek içebiliriz.', 'Vücudumuzun suya ihtiyacı vardır; su en sağlıklı içecektir.']]);

konu({ id: 'h3-3-2', sinif: 3, ders: 'hay', birim: 2, ad: 'Besinler ve dengeli beslenme', cikti: 'HB.3.3.3',
  bolumler: ['Dört besin grubu', 'Besinlerin yararları', 'Dengeli tabak'],
  sahneler: [
    sResim(0, 'Dört besin grubu', [
      ['Merhaba! Besinler dört ana gruba ayrılır. Birincisi süt grubu.', '🥛', 'Süt grubu', 'Süt, yoğurt, peynir, ayran'],
      ['İkincisi et grubu: et, tavuk, balık, yumurta ve kuru baklagiller.', '🍳', 'Et grubu', 'Et, yumurta, mercimek'],
      ['Üçüncüsü sebze ve meyve grubu.', '🥦', 'Sebze ve meyve', 'Elma, havuç, ıspanak'],
      ['Dördüncüsü tahıl grubu: ekmek, bulgur, pirinç, makarna.', '🍞', 'Tahıl grubu', 'Ekmek, bulgur, makarna']
    ], ['Dengeli beslenmek için dört gruptan da yemeliyiz.', 'Dört gruptan da ye.']),
    sIki(1, 'Besinler bize ne sağlar?', 'Besin', 'Yararı', [
      ['Her besin vücudumuza farklı bir katkı sağlar.', null, null, 'Her besinin ayrı bir yararı var.'],
      ['Süt ve yoğurt.', 0, 'süt, yoğurt'],
      ['Kemiklerimizi ve dişlerimizi güçlendirir.', 1, 'kemik ve diş'],
      ['Et, yumurta, mercimek.', 0, 'et, yumurta'],
      ['Büyümemiz için protein verir.', 1, 'büyüme (protein)'],
      ['Sebze ve meyveler.', 0, 'sebze, meyve'],
      ['Vitamin ve mineral sağlar.', 1, 'vitamin, mineral'],
      ['Ekmek, bulgur, makarna.', 0, 'ekmek, bulgur'],
      ['Gün boyu enerji verir.', 1, 'enerji']
    ], ['Her gruptan yemek, vücudumuzun bütün ihtiyacını karşılar.', 'Her gruptan biraz']),
    sKart(2, 'Dengeli tabak', [
      ['Çeşitlilik', 'Tabağımızda dört besin grubundan da yiyecek bulunmalıdır.'],
      ['Sebze ve meyve', 'Her öğünde sebze ya da meyve yemeye özen gösteririz.'],
      ['Su', 'Gün boyu bol su içeriz; su en sağlıklı içecektir.']
    ], ['Dengeli beslenen çocuk sağlıklı büyür.', 'Çeşitli ye, su iç.'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      BESIN_GRUP.forEach(function (g) {
        r.shuffle(BESIN.filter(function (x) { return x[1] === g; })).slice(0, 2).forEach(function (x) { l.push({ ad: x[0], grup: BESIN_GRUP.indexOf(g), neden: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' ' + g + 'ndadır; ' + x[2] + '.' }); });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Besinleri gruplarına göre ayır.', gruplar: ['Süt', 'Et', 'Sebze-meyve', 'Tahıl'], genis: true, ogeler: tur(), tebrik: 'Harika! Besin gruplarını biliyorsun.' },
      { yonerge: 'Bir tur daha. Bu besin hangi gruptandır?', gruplar: ['Süt', 'Et', 'Sebze-meyve', 'Tahıl'], genis: true, ogeler: tur(), tebrik: 'Doğru! Dengeli beslenmeyi öğreniyorsun.' },
      { yonerge: 'Son tur.', gruplar: ['Süt', 'Et', 'Sebze-meyve', 'Tahıl'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Dört grubu da öğrendin.' }
    ];
  }),
  turler: ['hbGrup', 'hbYarar', 'hbOrnek', 'hbBilgi'], bolumTur: [['hbGrup', 'hbOrnek'], ['hbYarar'], ['hbBilgi', 'hbGrup']] });
