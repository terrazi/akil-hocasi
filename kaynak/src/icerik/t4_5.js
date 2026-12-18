/* ===== 4. sınıf Türkçe · Millî Mücadele ve Atatürk · Doğa ve İnsan ===== */

const T4_OLAY = [
  ['Mustafa Kemal 1881 yılında Selanik\u2019te doğdu.', 1, 'Doğum'],
  ['Askerî okullarda okudu ve subay oldu.', 2, 'Öğrenim'],
  ['Çanakkale Savaşı\u2019nda büyük başarı gösterdi.', 3, 'Çanakkale'],
  ['19 Mayıs 1919\u2019da Samsun\u2019a çıktı.', 4, 'Samsun'],
  ['Kongrelerle millî mücadele kararları alındı.', 5, 'Kongreler'],
  ['23 Nisan 1920\u2019de TBMM açıldı.', 6, 'TBMM'],
  ['30 Ağustos 1922\u2019de Başkomutanlık Meydan Muharebesi kazanıldı.', 7, 'Zafer'],
  ['29 Ekim 1923\u2019te Cumhuriyet ilan edildi.', 8, 'Cumhuriyet']
];
const T4_ATA_SOZ = [
  ['Egemenlik kayıtsız şartsız milletindir.', 'millî egemenlik', 'Yönetme yetkisi millete aittir.'],
  ['Yurtta sulh, cihanda sulh.', 'barış', 'Hem ülkede hem dünyada barış istenir.'],
  ['Hayatta en hakiki mürşit ilimdir.', 'bilim', 'En doğru yol gösterici bilimdir.'],
  ['Ne mutlu Türk\u2019üm diyene.', 'millî birlik', 'Birlikte yaşama bilincini anlatır.'],
  ['Öğretmenler! Yeni nesil sizin eseriniz olacaktır.', 'eğitim', 'Eğitimin önemini vurgular.'],
  ['Türk milletinin istidadı ve kesin kararı medeniyet yolunda durmadan yürümektir.', 'çağdaşlaşma', 'İlerlemeyi hedef gösterir.'],
  ['Bir millet, sanattan ve sanatkârdan mahrumsa tam bir hayata sahip olamaz.', 'sanat', 'Sanatın değerini anlatır.'],
  ['Vatan sevgisi, ruhları kurtaran en kuvvetli rüzgârdır.', 'vatan sevgisi', 'Vatan sevgisinin gücünü anlatır.']
];
const T4_DUYU = [
  ['cıvıl cıvıl', 'işitme', 'Kuşların sesini anlatır.'],
  ['mis gibi', 'koklama', 'Güzel kokuyu anlatır.'],
  ['bembeyaz', 'görme', 'Rengi anlatır.'],
  ['buz gibi', 'dokunma', 'Soğukluğu anlatır.'],
  ['tatlı', 'tatma', 'Tadı anlatır.'],
  ['pürüzsüz', 'dokunma', 'Yüzeyin düzlüğünü anlatır.'],
  ['uğultulu', 'işitme', 'Rüzgârın sesini anlatır.'],
  ['parlak', 'görme', 'Işığı yansıtmayı anlatır.']
];
const T4_NEDEN = [
  ['Ormanlar azaldı', 'çünkü ağaçlar bilinçsizce kesildi', 'Ağaç kesimi orman azalmasının nedenidir.'],
  ['Hava kirlendi', 'çünkü fabrika dumanları artmış', 'Duman hava kirliliğinin nedenidir.'],
  ['Dere kurudu', 'çünkü yağışlar azaldı', 'Yağış azlığı kurumanın nedenidir.'],
  ['Toprak kaydı', 'çünkü bitki örtüsü yok edildi', 'Bitki örtüsünün yokluğu erozyona yol açar.'],
  ['Balıklar azaldı', 'çünkü deniz kirlendi', 'Kirlilik balık azalmasının nedenidir.'],
  ['Kuşlar göç etti', 'çünkü hava soğudu', 'Soğuk hava göçün nedenidir.'],
  ['Çiçekler soldu', 'çünkü uzun süre sulanmadı', 'Susuzluk solmanın nedenidir.'],
  ['Hava temizlendi', 'çünkü çok sayıda ağaç dikildi', 'Ağaçlandırma havayı temizler.']
];
soruDogruYanlis('t4Dy5', 'T.4.3.5', 'Millî Mücadele, Atatürk ve doğa metinleri',
  ['Mustafa Kemal 1881 yılında Selanik\u2019te doğdu.', '19 Mayıs 1919\u2019da Samsun\u2019a çıkıldı.',
   'TBMM 23 Nisan 1920\u2019de açıldı.', 'Cumhuriyet 29 Ekim 1923\u2019te ilan edildi.',
   '"Yurtta sulh, cihanda sulh" sözü barışı anlatır.', '"Buz gibi" dokunma duyusuyla ilgilidir.',
   '"Cıvıl cıvıl" işitme duyusuyla ilgilidir.', 'Neden-sonuç cümlelerinde "çünkü" bağlacı kullanılabilir.'],
  [['Çanakkale Savaşı Cumhuriyet\u2019ten sonra olmuştur.', 'Çanakkale Savaşı Millî Mücadele\u2019den de Cumhuriyet\u2019ten de öncedir.'],
   ['"Mis gibi" görme duyusuyla ilgilidir.', '"Mis gibi" koklama duyusuyla ilgilidir.'],
   ['Betimlemede duyu sözcükleri kullanılmaz.', 'Betimlemede duyu sözcükleri sıkça kullanılır.'],
   ['Olay yazılarında olaylar karışık sırada anlatılmalıdır.', 'Olaylar genellikle oluş sırasına göre anlatılır.'],
   ['"Çünkü" sonucu bildirir.', '"Çünkü" nedeni bildirir; "bu yüzden" sonucu bildirir.']]);
turEkle('t4Olay', 'T.4.3.5', function (r) {
  const x = r.pick(T4_OLAY), y = tekilAl(r.shuffle(T4_OLAY.filter(function (a) { return a[1] !== x[1]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: 'Olayların sırasında ' + x[1] + '. sırada hangisi gelir?', gk: 't4ol|' + x[1], opts: s.opts, ans: s.ans, why: x[2] + ' basamağı ' + x[1] + '. sıradadır.' };
});
turEkle('t4AtaSoz', 'T.4.3.6', function (r) {
  const x = r.pick(T4_ATA_SOZ), y = tekilAl(r.shuffle(T4_ATA_SOZ.filter(function (a) { return a[1] !== x[1]; })).map(function (a) { return a[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" sözü hangi konuyu anlatır?', gk: 't4as|' + x[1], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('t4Duyu', 'T.4.3.7', function (r) {
  const x = r.pick(T4_DUYU), y = tekilAl(r.shuffle(['görme', 'işitme', 'koklama', 'tatma', 'dokunma'].filter(function (a) { return a !== x[1]; })), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" sözü hangi duyuyla ilgilidir?', gk: 't4du|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
turEkle('t4Neden', 'T.4.3.8', function (r) {
  const x = r.pick(T4_NEDEN), y = tekilAl(r.shuffle(T4_NEDEN.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" cümlesinin nedeni hangisidir?', gk: 't4nd|' + x[0], opts: s.opts, ans: s.ans, why: x[2] };
});
konu({ id: 't4-2-2', sinif: 4, ders: 'tur', birim: 1, ad: 'Olayların sırası: Millî Mücadele metinleri', cikti: 'T.4.3.5',
  bolumler: ['Olay sırası', 'Zaman sözcükleri', 'Özetleyelim'],
  turler: ['t4Olay', 't4Dy5'], bolumTur: [['t4Olay'], ['t4Olay'], ['t4Olay', 't4Dy5']],
  sahneler: [
    sSira(0, 'Olay sırası', [
      ['Mustafa Kemal 1881\u2019de Selanik\u2019te doğdu.', '👶', 'Doğum', '1881'],
      ['19 Mayıs 1919\u2019da Samsun\u2019a çıktı.', '🚢', 'Samsun', '1919'],
      ['23 Nisan 1920\u2019de TBMM açıldı.', '🏛️', 'TBMM', '1920'],
      ['29 Ekim 1923\u2019te Cumhuriyet ilan edildi.', '🇹🇷', 'Cumhuriyet', '1923']
    ], ['Olay yazılarında olaylar oluş sırasına göre anlatılır.', 'Olay sırası']),
    sKart(1, 'Zaman sözcükleri', [
      ['Önce', 'Daha erken olan olayı gösterir.'],
      ['Sonra', 'Daha geç olan olayı gösterir.'],
      ['Daha sonra', 'Araya zaman girdiğini gösterir.'],
      ['En sonunda', 'Olayların bittiğini gösterir.']
    ], ['Zaman sözcükleri olayların sırasını anlamamızı sağlar.', 'Zaman sözcükleri']),
    sIki(2, 'Önce mi, sonra mı?', 'Önce oldu', 'Sonra oldu', [
      ['Olayları sıralayalım.', null, null, 'Önce / sonra'],
      ['Çanakkale Savaşı.', 0, 'Çanakkale'],
      ['Cumhuriyet\u2019in ilanı.', 1, 'Cumhuriyet'],
      ['Samsun\u2019a çıkış.', 0, 'Samsun'],
      ['Başkomutanlık Meydan Muharebesi.', 1, 'Zafer'],
      ['Mustafa Kemal\u2019in doğumu.', 0, 'Doğum'],
      ['TBMM\u2019nin açılışı.', 1, 'TBMM']
    ], ['Metinde olayların sırasını zaman ifadelerinden anlarız.', 'Özetleyelim'])
  ],
  dene: DeneSecim(function (r) {
    const l = r.shuffle(T4_OLAY).slice(0, 4);
    return l.map(function (x) {
      const yanlis = r.shuffle(T4_OLAY.filter(function (a) { return a[1] !== x[1]; })).slice(0, 2).map(function (a) { return String(a[1]) + '. sıra'; });
      return { yonerge: '"' + x[2] + '" olayı kaçıncı sıradadır?', secenekler: r.shuffle([String(x[1]) + '. sıra'].concat(yanlis)), dogru: String(x[1]) + '. sıra', neden: x[0] };
    });
  })
});
konu({ id: 't4-2-3', sinif: 4, ders: 'tur', birim: 1, ad: "Atatürk'ün sözlerinde ana fikir", cikti: 'T.4.3.6',
  bolumler: ['Sözler ve konuları', 'Ana fikir', 'Kendi cümlemizle'],
  turler: ['t4AtaSoz', 't4Dy5'], bolumTur: [['t4AtaSoz'], ['t4AtaSoz'], ['t4AtaSoz', 't4Dy5']],
  sahneler: [
    sResim(0, 'Sözler ve konuları', [
      ['"Yurtta sulh, cihanda sulh." barışı anlatır.', '🕊️', 'Barış', 'Yurtta sulh'],
      ['"Hayatta en hakiki mürşit ilimdir." bilimi anlatır.', '🔬', 'Bilim', 'En hakiki mürşit'],
      ['"Egemenlik kayıtsız şartsız milletindir." millî egemenliği anlatır.', '🗳️', 'Egemenlik', 'Millet'],
      ['"Öğretmenler! Yeni nesil sizin eseriniz olacaktır." eğitimi anlatır.', '📚', 'Eğitim', 'Öğretmen']
    ], ['Her sözün anlatmak istediği bir ana konu vardır.', 'Sözler ve konuları']),
    sKart(1, 'Ana fikir', [
      ['Ana fikir', 'Metnin vermek istediği temel düşüncedir.'],
      ['Yardımcı fikir', 'Ana fikri destekleyen düşüncelerdir.'],
      ['Başlık', 'Genellikle ana fikirle ilgilidir.'],
      ['Örnekler', 'Ana fikri somutlaştırır.']
    ], ['Ana fikir, metnin tamamından çıkarılır.', 'Ana fikir']),
    sIki(2, 'Hangi konu?', 'Bilim ve eğitim', 'Barış ve birlik', [
      ['Sözleri konularına göre ayıralım.', null, null, 'Bilim / barış'],
      ['"Hayatta en hakiki mürşit ilimdir."', 0, 'Bilim'],
      ['"Yurtta sulh, cihanda sulh."', 1, 'Barış'],
      ['"Öğretmenler! Yeni nesil sizin eseriniz olacaktır."', 0, 'Eğitim'],
      ['"Ne mutlu Türk\u2019üm diyene."', 1, 'Birlik'],
      ['"Bir millet, sanattan mahrumsa tam bir hayata sahip olamaz."', 0, 'Sanat ve kültür'],
      ['"Vatan sevgisi, ruhları kurtaran en kuvvetli rüzgârdır."', 1, 'Vatan sevgisi']
    ], ['Sözleri konularına göre gruplayabiliriz.', 'Kendi cümlemizle'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(T4_ATA_SOZ).slice(0, 5);
    return [{ yonerge: 'Sözü konusuyla eşle.', ciftler: sec.map(function (x) { return [x[0], x[1]]; }), tebrik: 'Tebrikler!' }];
  })
});
konu({ id: 't4-3-3', sinif: 4, ders: 'tur', birim: 2, ad: 'Betimleme ve duyu sözcükleri', cikti: 'T.4.3.7',
  bolumler: ['Betimleme', 'Duyu sözcükleri', 'Doğayı anlatalım'],
  turler: ['t4Duyu', 't4Dy5'], bolumTur: [['t4Duyu'], ['t4Duyu'], ['t4Duyu', 't4Dy5']],
  sahneler: [
    sResim(0, 'Betimleme', [
      ['Betimleme, bir varlığı gözümüzde canlandıracak biçimde anlatmaktır.', '🖼️', 'Betimleme', 'Canlandırma'],
      ['Renk, ses, koku, tat ve dokunma sözcükleri kullanılır.', '🌈', 'Duyular', 'Beş duyu'],
      ['"Bembeyaz karlar" görme duyusuna seslenir.', '❄️', 'Görme', 'Renk'],
      ['"Cıvıl cıvıl kuşlar" işitme duyusuna seslenir.', '🐦', 'İşitme', 'Ses']
    ], ['Betimlemede duyulara seslenen sözcükler kullanılır.', 'Betimleme']),
    sKart(1, 'Duyu sözcükleri', [
      ['Görme', 'Bembeyaz, parlak, yemyeşil.'],
      ['İşitme', 'Cıvıl cıvıl, uğultulu, çatırtılı.'],
      ['Koklama', 'Mis gibi, keskin, baygın.'],
      ['Dokunma', 'Buz gibi, pürüzsüz, kadife gibi.']
    ], ['Her duyu için ayrı sözcükler vardır.', 'Duyu sözcükleri']),
    sIki(2, 'Hangi duyu?', 'Görme', 'İşitme', [
      ['Sözcükleri ayıralım.', null, null, 'Görme / işitme'],
      ['Yemyeşil çayır.', 0, 'Renk'],
      ['Uğultulu rüzgâr.', 1, 'Ses'],
      ['Parlak güneş.', 0, 'Işık'],
      ['Çatırtılı dallar.', 1, 'Ses'],
      ['Bembeyaz kar.', 0, 'Renk'],
      ['Cıvıl cıvıl kuşlar.', 1, 'Ses']
    ], ['Duyu sözcükleri anlatımı canlı kılar.', 'Doğayı anlatalım'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(T4_DUYU.filter(function (x) { return x[1] === 'görme'; })).slice(0, 2).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[2] }); });
      r.shuffle(T4_DUYU.filter(function (x) { return x[1] === 'işitme'; })).slice(0, 2).forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[2] }); });
      r.shuffle(T4_DUYU.filter(function (x) { return x[1] === 'dokunma'; })).slice(0, 2).forEach(function (x) { l.push({ ad: x[0], grup: 2, neden: x[2] }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Sözcükleri duyulara göre ayır.', gruplar: ['Görme', 'İşitme', 'Dokunma'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Görme', 'İşitme', 'Dokunma'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Görme', 'İşitme', 'Dokunma'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
konu({ id: 't4-3-4', sinif: 4, ders: 'tur', birim: 2, ad: 'Neden-sonuç cümleleri', cikti: 'T.4.3.8',
  bolumler: ['Neden ve sonuç', 'Bağlaçlar', 'Doğadan örnekler'],
  turler: ['t4Neden', 't4Dy5'], bolumTur: [['t4Neden'], ['t4Neden'], ['t4Neden', 't4Dy5']],
  sahneler: [
    sResim(0, 'Neden ve sonuç', [
      ['Bir olayın ortaya çıkma sebebine neden denir.', '❓', 'Neden', 'Sebep'],
      ['Nedenin ortaya çıkardığı duruma sonuç denir.', '➡️', 'Sonuç', 'Ortaya çıkan'],
      ['"Ağaçlar kesildi, bu yüzden orman azaldı."', '🌳', 'Örnek', 'Neden-sonuç'],
      ['"Orman azaldı çünkü ağaçlar kesildi."', '🪓', 'Örnek', 'Aynı ilişki']
    ], ['Aynı ilişki iki farklı sırayla anlatılabilir.', 'Neden ve sonuç']),
    sKart(1, 'Bağlaçlar', [
      ['Çünkü', 'Nedeni bildirir: "Üşüdüm çünkü hava soğuktu."'],
      ['Bu yüzden', 'Sonucu bildirir: "Hava soğuktu, bu yüzden üşüdüm."'],
      ['Bu nedenle', 'Sonucu bildirir.'],
      ['-dığı için', 'Nedeni bildirir: "Hava soğuk olduğu için üşüdüm."']
    ], ['Bağlaçlar neden ile sonucu birbirine bağlar.', 'Bağlaçlar']),
    sIki(2, 'Neden mi, sonuç mu?', 'Neden', 'Sonuç', [
      ['İfadeleri ayıralım.', null, null, 'Neden / sonuç'],
      ['Ağaçlar bilinçsizce kesildi.', 0, 'Kesim'],
      ['Ormanlar azaldı.', 1, 'Azalma'],
      ['Yağışlar azaldı.', 0, 'Kuraklık'],
      ['Dere kurudu.', 1, 'Kuruma'],
      ['Deniz kirlendi.', 0, 'Kirlilik'],
      ['Balıklar azaldı.', 1, 'Azalma']
    ], ['Önce neden, sonra sonuç gelir.', 'Doğadan örnekler'])
  ],
  dene: DeneEsle(function (r) {
    const sec = r.shuffle(T4_NEDEN).slice(0, 5);
    return [{ yonerge: 'Sonucu nedeniyle eşle.', ciftler: sec.map(function (x) { return [x[0], x[1].replace('çünkü ', '')]; }), tebrik: 'Tebrikler!' }];
  })
});
