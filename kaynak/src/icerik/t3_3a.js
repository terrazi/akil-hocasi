/* ===== 3. sınıf Türkçe · 3. Tema: Doğayı Tanıyoruz (1): eş sesli (sesteş) sözcükler; deyimler =====
   Program: T.O.3.3 (söz varlığı), T.D.3.2, T.Y.3.4 */

/* ---------- t3-3-1 Eş sesli sözcükler ---------- */
/* [sözcük, [[anlam, örnek cümle], …]] — yazılışı ve okunuşu aynı, anlamı farklı sözcükler */
const ES_SESLI = [
  ['yüz', [['sayı: 100', 'Kumbaramda yüz lira birikmiş.'], ['surat', 'Kardeşimin yüzü gülüyordu.'], ['suda ilerlemek', 'Havuzda yüz, biraz serinle.']]],
  ['yaz', [['mevsim', 'Yaz gelince deniz ısınır.'], ['yazmak', 'Defterine adını yaz.']]],
  ['gül', [['çiçek', 'Bahçedeki gül kokuyor.'], ['gülmek', 'Fıkrayı dinleyince gül bakalım.']]],
  ['kaz', [['kuş', 'Gölde beyaz bir kaz yüzüyordu.'], ['kazmak', 'Fidan için çukur kaz.']]],
  ['bin', [['sayı: 1000', 'Kitapta bin sayfa varmış.'], ['binmek', 'Bisiklete bin de gezelim.']]],
  ['ek', [['sözcüğe gelen parça', 'Bu sözcüğün sonuna bir ek gelmiş.'], ['ekmek fiili', 'Saksıya çiçek tohumu ek.']]],
  ['dolu', [['içi boş olmayan', 'Bardak su dolu.'], ['yağış türü', 'Dün dolu yağdı, ağaçlar zarar gördü.']]],
  ['ocak', [['ayın adı', 'Ocak ayında kar yağdı.'], ['yemek pişirilen yer', 'Çaydanlığı ocağa koydum.']]],
  ['kır', [['şehir dışı, kırsal yer', 'Hafta sonu kıra piknik yapmaya gittik.'], ['kırmak', 'Cevizi taşla kır.']]],
  ['yat', [['yatmak', 'Erken yat ki dinlenesin.'], ['deniz taşıtı', 'Limanda beyaz bir yat duruyordu.']]],
  ['ay', [['gökyüzündeki uydu', 'Gece ay çok parlaktı.'], ['30 günlük süre', 'Bir ay sonra tatil başlıyor.']]],
  ['yol', [['gidilen güzergâh', 'Okula giden yol ağaçlıydı.'], ['yöntem', 'Bu işin kolay bir yolu var.']]],
  ['çay', [['içecek', 'Dedem çayını şekersiz içer.'], ['küçük akarsu', 'Köyün yanından çay akıyordu.']]],
  ['yaş', [['kuru olmayan', 'Çamaşırlar hâlâ yaş.'], ['kaç yaşında olmak', 'Kardeşim yedi yaşına girdi.']]],
  ['kurt', [['hayvan', 'Ormanda bir kurt uluyordu.'], ['küçük böcek', 'Elmanın içinden kurt çıktı.']]],
  ['saz', [['çalgı', 'Dedem saz çalmayı bilir.'], ['su kenarında biten bitki', 'Göl kıyısı sazlarla kaplıydı.']]],
  ['dil', [['konuşma aracı', 'Türkçe bizim ana dilimizdir.'], ['ağızdaki organ', 'Sıcak çorba dilimi yaktı.']]],
  ['kalem', [['yazı aracı', 'Kalemimin ucu kırıldı.'], ['tür, çeşit', 'Birkaç kalem eşya aldık.']]],
  ['yüzük', [['parmağa takılan takı', 'Annemin yüzüğü parlıyordu.'], ['yüzmek fiilinden', 'Denizde doya doya yüzdük.']]],
  ['bağ', [['üzüm bahçesi', 'Dedemin bağında üzüm topladık.'], ['bağlayan ip', 'Paketin bağını çözdü.']]],
  ['taban', [['ayağın alt kısmı', 'Kumda yürürken tabanım yandı.'], ['bir şeyin alt yüzü', 'Ayakkabının tabanı delinmiş.']]],
  ['top', [['oyun topu', 'Çocuklar bahçede top oynuyor.'], ['rulo, deste', 'Markette bir top kumaş vardı.']]],
  ['el', [['organ', 'Yemekten önce ellerini yıka.'], ['yabancı, başkası', 'El âleme ne diyeceğiz?']]],
  ['göz', [['organ', 'Gözlerim yoruldu, kitabı kapattım.'], ['dolap bölmesi', 'Çekmecenin üst gözüne koydum.'], ['su kaynağı', 'Pınarın gözünden soğuk su akıyordu.']]],
  ['yaprak', [['bitki yaprağı', 'Sonbaharda yapraklar sararır.'], ['kâğıt sayfası', 'Defterin bir yaprağını yırttı.']]],
  ['batı', [['yön', 'Güneş batıdan batar.'], ['batmak fiilinden', 'Güneş batı, hava karardı.']]],
  ['sağ', [['yön', 'Sağ elimle yazarım.'], ['yaşayan, diri', 'Kazadan sonra herkes sağ kurtuldu.']]],
  ['kara', [['siyah', 'Gökyüzünü kara bulutlar kapladı.'], ['toprak parçası', 'Gemi karaya yanaştı.']]],
  ['bez', [['kumaş parçası', 'Masayı nemli bezle sildi.'], ['organ', 'Boynundaki bez şişmiş.']]],
  ['koy', [['küçük körfez', 'Teknemiz sakin bir koyda demirledi.'], ['koymak', 'Kitapları rafa koy.']]],
  ['tane', [['adet', 'Sepette beş tane elma var.'], ['tohum', 'Kuşlar yere düşen taneleri yedi.']]],
  ['kat', [['binadaki bölüm', 'Üçüncü katta oturuyoruz.'], ['kere', 'Bu kitabı iki kat hızlı okudu.']]],
  ['sıra', [['oturulan mobilya', 'Sınıftaki sıram pencere kenarında.'], ['art arda geliş', 'Şimdi söz sırası sende.']]],
  ['ara', [['boşluk, aralık', 'İki ağacın arası dardı.'], ['aramak', 'Kaybolan kalemini ara.']]],
  ['bakan', [['devlet görevlisi', 'Millî Eğitim Bakanı okulu ziyaret etti.'], ['bakmak fiilinden', 'Pencereden dışarı bakan çocuk gülümsedi.']]],
  ['düş', [['rüya, hayal', 'Gece güzel bir düş gördüm.'], ['düşmek', 'Koşarken düşme, dikkat et.']]],
  ['var', [['bulunmak', 'Sepette üç armut var.'], ['varmak', 'Akşama kadar köye var.']]],
  ['saf', [['katışıksız, temiz', 'Bu bal saf çiçek balıdır.'], ['sıra, dizi', 'Öğrenciler saf olup bekledi.']]],
  ['çivi', [['metal parça', 'Tahtaya bir çivi çaktı.'], ['buz sarkıtı gibi sivri uç', 'Saçakta buz çivileri oluşmuş.']]],
].filter(function (x) { return x[1].length >= 2; });
const ES_SESLI_TEMIZ = ES_SESLI.filter(function (x) { return x[0] !== 'kir'; });

turEkle('tsAnlam', 'T.O.3.3', function (r) {                         /* cümledeki eş sesli sözcüğün anlamı */
  const x = r.pick(ES_SESLI_TEMIZ), i = r.int(0, x[1].length - 1), d = x[1][i];
  const celdirici = x[1].filter(function (y, j) { return j !== i; }).map(function (y) { return y[0]; });
  const baska = r.shuffle(ES_SESLI_TEMIZ.filter(function (y) { return y[0] !== x[0]; })).slice(0, 3).map(function (y) { return r.pick(y[1])[0]; });
  const s = secenekKur(r, d[0], celdirici.concat(baska));
  return { q: '"' + d[1] + '" cümlesinde "' + x[0] + '" sözcüğü hangi anlamda kullanılmıştır?', gk: 'ts|' + x[0] + '|' + i, opts: s.opts, ans: s.ans, why: 'Bu cümlede "' + x[0] + '" sözcüğü "' + d[0] + '" anlamındadır.' };
});
turEkle('tsEs', 'T.O.3.3', function (r) {                            /* iki cümlede aynı sözcük farklı anlamda mı? */
  const ayni = r() < 0.5;
  if (ayni) {
    const x = r.pick(ES_SESLI_TEMIZ.filter(function (y) { return y[1].length >= 2; }));
    const i = r.int(0, x[1].length - 1), j = (i + 1) % x[1].length;
    const s = secenekKur(r, 'Yazılışları aynı, anlamları farklıdır.', ['Yazılışları da anlamları da aynıdır.', 'Yazılışları farklı, anlamları aynıdır.', 'İkisi de aynı anlama gelir.']);
    return { q: '"' + x[1][i][1] + '" ve "' + x[1][j][1] + '" cümlelerindeki "' + x[0] + '" sözcükleri için ne söylenebilir?', gk: 'tse|' + x[0] + '|' + i + j, opts: s.opts, ans: s.ans, why: '"' + x[0] + '" burada hem "' + x[1][i][0] + '" hem "' + x[1][j][0] + '" anlamındadır. Bunlar eş sesli sözcüklerdir.' };
  }
  const x = r.pick(ES_SESLI_TEMIZ), d = r.pick(x[1]);
  const s = secenekKur(r, x[0], r.shuffle(ES_SESLI_TEMIZ.filter(function (y) { return y[0] !== x[0]; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Hangi sözcük "' + d[0] + '" anlamına da gelir, başka bir anlama da gelir?', gk: 'tsb|' + x[0] + '|' + d[0], opts: s.opts, ans: s.ans, why: '"' + x[0] + '" sözcüğü "' + d[0] + '" anlamının yanında başka anlamlara da gelir: ' + x[1].filter(function (y) { return y !== d; }).map(function (y) { return y[0]; }).join(', ') + '.' };
});

konu({ id: 't3-3-1', sinif: 3, ders: 'tur', birim: 2, ad: 'Eş sesli (sesteş) sözcükler', cikti: 'T.O.3.3',
  bolumler: ['Aynı yazılır, başka anlatır', 'Anlamı cümleden anlarız', 'Birlikte deneyelim'],
  sahneler: [
    sIki(0, 'Aynı sözcük, başka anlam', 'Cümle', 'Anlamı', [
      ['Merhaba! Bugün çok ilginç sözcükler tanıyacağız. Yazılışları aynı ama anlamları bambaşka.', 0, 'yüz', 'Merhaba! Yazılışı aynı, anlamı farklı sözcükler var.'],
      ['Kumbaramda yüz lira birikmiş. Buradaki yüz bir sayıdır.', 1, 'sayı: 100'],
      ['Kardeşimin yüzü gülüyordu. Buradaki yüz surat demektir.', 1, 'surat'],
      ['Havuzda yüz, biraz serinle. Burada yüz bir iştir, yüzmek demektir.', 1, 'yüzmek'],
      ['Üçü de aynı yazılıyor ama üç ayrı anlam. İşte bunlara eş sesli sözcükler diyoruz.', null, null, 'Aynı yazılış, üç ayrı anlam: eş sesli sözcükler.']
    ], ['Eş sesli sözcükler aynı yazılır, farklı anlamlara gelir.', 'Aynı yazılış, farklı anlam']),
    sOrnek(1, 'Anlamı cümleden buluruz', [
      ['Bir sözcüğün hangi anlamda kullanıldığını cümleye bakarak anlarız.', 'Gölde beyaz bir *kaz* yüzüyordu. → kuş', 'Cümle, anlamı gösterir.'],
      ['Aynı sözcük başka bir cümlede bambaşka olur.', 'Fidan için çukur *kaz*. → kazmak', 'Aynı sözcük, başka iş'],
      ['Çay sözcüğünü düşünelim: biri içilir, biri akar.', 'Dedem *çayını* içer. · Köyün yanından *çay* akıyor.', 'içecek ↔ küçük akarsu'],
      ['Yaş sözcüğü de iki anlamlıdır.', 'Çamaşırlar hâlâ *yaş*. · Kardeşim yedi *yaşına* girdi.', 'kuru değil ↔ kaç yaşında']
    ], ['Önce cümleyi oku, sonra anlamı seç.', 'Cümleyi oku → anlamı seç']),
    sKart(2, 'Aklında kalsın', [
      ['Eş sesli sözcükler', 'Yazılışı ve okunuşu aynı, anlamı farklı sözcüklerdir.'],
      ['Nasıl anlarız?', 'Sözcüğün hangi anlamda kullanıldığını cümleden anlarız.'],
      ['Örnekler', 'yüz · gül · kaz · bin · dolu · ocak · çay · yaş']
    ], ['Eş sesli sözcüklerde anlamı cümle belirler.', 'Anlamı cümle belirler.'])
  ],
  dene: DeneSecim(function (r) {
    const l = [];
    for (let t = 0; t < 4; t++) {
      const x = r.pick(ES_SESLI_TEMIZ), i = r.int(0, x[1].length - 1), d = x[1][i];
      const yanlis = x[1].filter(function (y, j) { return j !== i; }).map(function (y) { return y[0]; })
        .concat(r.shuffle(ES_SESLI_TEMIZ.filter(function (y) { return y[0] !== x[0]; })).slice(0, 2).map(function (y) { return r.pick(y[1])[0]; }));
      const sec = secenekKur(r, d[0], yanlis);
      l.push({ yonerge: '"' + x[0] + '" sözcüğü bu cümlede hangi anlamda kullanılmış?', soru: d[1], secenekler: sec.opts, dogru: sec.ans, ipucu: 'Cümlenin tamamını oku. "' + x[0] + '" sözcüğünün yerine hangi anlamı koyarsan cümle anlamlı olur?' });
    }
    return l;
  }),
  turler: ['tsAnlam', 'tsEs'], bolumTur: [['tsEs'], ['tsAnlam'], ['tsAnlam', 'tsEs']] });

/* ---------- t3-3-2 Deyimler ---------- */
/* [deyim, anlamı, örnek cümle (deyim yerine ___)] */
const DEYIM = [
  ['ağzı kulaklarına varmak', 'çok sevinmek', 'Hediyesini görünce ___.'],
  ['burnu havada olmak', 'kendini beğenmiş olmak', 'Kazandığı ödülden sonra hep ___.'],
  ['göz atmak', 'kısaca bakmak', 'Ödevine bir ___ yeter.'],
  ['kulak kesilmek', 'dikkatle dinlemek', 'Masal başlayınca çocuklar ___.'],
  ['eli boş dönmek', 'istediğini alamadan dönmek', 'Pazar kapalıymış, ___.'],
  ['etekleri zil çalmak', 'çok sevinmek', 'Tatil haberini duyunca ___.'],
  ['dört gözle beklemek', 'sabırsızlıkla beklemek', 'Bayramı ___.'],
  ['pabucu dama atılmak', 'değerini yitirmek', 'Yeni oyuncak gelince eskisinin ___.'],
  ['ağzından kaçırmak', 'istemeden söyleyivermek', 'Sürprizi ___.'],
  ['burun kıvırmak', 'beğenmemek', 'Yemeğe ___ olmaz.'],
  ['gözden kaçmak', 'fark edilmemek', 'Bir yazım hatası ___.'],
  ['can kulağıyla dinlemek', 'çok dikkatli dinlemek', 'Öğretmeni ___.'],
  ['eli ayağına dolaşmak', 'telaşlanıp şaşırmak', 'Heyecandan ___.'],
  ['baş göz üstüne', 'seve seve kabul etmek', 'Yardım istedi, ___ dedim.'],
  ['dilinin ucunda olmak', 'bir türlü hatırlayamamak', 'Adı ___ ama söyleyemiyorum.'],
  ['kafa yormak', 'uzun uzun düşünmek', 'Soruya epey ___.'],
  ['göze girmek', 'beğenilmek', 'Çalışkanlığıyla öğretmeninin ___.'],
  ['elinden gelmek', 'yapabilmek', '___ her şeyi denedi.'],
  ['ağır başlı olmak', 'olgun ve ciddi davranmak', 'Küçük olmasına rağmen çok ___.'],
  ['yüzü gülmek', 'sevinçli görünmek', 'Müjdeyi alınca ___.'],
  ['gözü kalmak', 'çok istediği hâlde alamamak', 'Vitrindeki oyuncakta ___.'],
  ['kulak misafiri olmak', 'istemeden duymak', 'Konuşmalarına ___.'],
  ['kaş göz etmek', 'işaretle anlatmak', 'Sessiz olması için ___.'],
  ['ayağına çabuk olmak', 'hızlı hareket etmek', 'Haberi yetiştirmek için ___ gerekir.'],
  ['başını ağrıtmak', 'rahatsız etmek', 'Gürültüyle herkesin ___.'],
  ['eli açık olmak', 'cömert olmak', 'Komşumuz çok ___.'],
  ['dilinden düşürmemek', 'sürekli söylemek', 'O şarkıyı ___.'],
  ['gözüne uyku girmemek', 'uyuyamamak', 'Heyecandan ___.'],
  ['burnundan kıl aldırmamak', 'kimseyi dinlememek', 'O kadar kızgındı ki ___.'],
  ['iki eli kanda olsa', 'ne kadar meşgul olursa olsun', '___ yardıma gelir.'],
  ['kulağına küpe olmak', 'ders olmak, unutulmaması', 'Bu olay sana ___.'],
  ['ağzını bıçak açmamak', 'üzüntüden konuşamamak', 'Haberi duyunca ___.'],
  ['gözden düşmek', 'değerini yitirmek', 'Yalan söyleyince ___.'],
  ['el atmak', 'bir işe başlamak, yardım etmek', 'Temizliğe hep birlikte ___.'],
  ['saçını süpürge etmek', 'özveriyle çalışmak', 'Annesi çocukları için ___.'],
  ['gözü açık olmak', 'uyanık ve dikkatli olmak', 'Alışverişte ___ gerekir.'],
  ['ağzı var dili yok', 'çok sessiz ve uysal', 'Kardeşim ___ bir çocuktur.'],
  ['dört dörtlük olmak', 'kusursuz olmak', 'Sunumu ___.'],
  ['başı dara düşmek', 'zor duruma düşmek', '___ herkes ona koşar.'],
  ['eli kulağında olmak', 'olması çok yakın', 'Tatilin ___.'],
  ['burnu sürtülmek', 'ders alacak duruma düşmek', 'Bir kez ___ da öğrendi.'],
  ['gözünü korkutmak', 'yıldırmak, cesaretini kırmak', 'Zor soru onun ___.'],
  ['içi içine sığmamak', 'sevinçten duramamak', 'Haberi duyunca ___.'],
  ['kaz gelecek yerden tavuk esirgememek', 'büyük kazanç için küçük şeyden vazgeçmek', 'Dedem ___ derdi.'],
  ['ağzında bakla ıslanmamak', 'sır tutamamak', 'Ona söyleme, ___.'],
  ['eli yüzü düzgün olmak', 'düzgün ve temiz görünmek', 'Yazısı ___.'],
  ['gönlü olmak', 'razı olmak', 'Annesinin de ___ gitti.'],
  ['kaşla göz arasında', 'çok kısa sürede', 'İş ___ bitti.'],
  ['göz göre göre', 'bile bile, açıkça', '___ hata yaptı.'],
  ['ayağı yerden kesilmek', 'çok sevinmek', 'Sevinçten ___.'],
  ['çantada keklik', 'kolayca elde edilecek', 'Bu maç ___ sanma.'],
  ['dilini tutmak', 'konuşmamaya özen göstermek', 'Kızsa da ___ bildi.'],
  ['gözü gibi bakmak', 'çok iyi bakmak', 'Çiçeklerine ___.'],
  ['kafası karışmak', 'ne yapacağını bilememek', 'Çok seçenek olunca ___.'],
  ['kolları sıvamak', 'işe girişmek', 'Bahçe için ___.'],
  ['söz vermek', 'yapacağına dair güvence vermek', 'Erken geleceğine ___.'],
  ['yüreği ağzına gelmek', 'çok korkmak', 'Gök gürleyince ___.'],
  ['bir dediğini iki etmemek', 'her istediğini yapmak', 'Dedesi torununun ___.'],
  ['burnunun dikine gitmek', 'kimseyi dinlemeden kendi bildiğini yapmak', 'Uyarıya rağmen ___.'],
  ['canı sıkılmak', 'üzülmek ya da sıkılmak', 'Yağmur yağınca ___.']
];
turEkle('tdAnlam', 'T.O.3.3', function (r) {                         /* deyimin anlamı */
  const x = r.pick(DEYIM), s = secenekKur(r, x[1], r.shuffle(DEYIM.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: '"' + x[0] + '" deyimi ne anlama gelir?', gk: 'td|' + x[0], opts: s.opts, ans: s.ans, why: '"' + x[0] + '" deyimi "' + x[1] + '" anlamındadır.' };
});
turEkle('tdSec', 'T.O.3.3', function (r) {                           /* anlamdan deyim bulma */
  const x = r.pick(DEYIM), s = secenekKur(r, x[0], r.shuffle(DEYIM.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: '"' + x[1] + '" anlamına gelen deyim hangisidir?', gk: 'tds|' + x[1], opts: s.opts, ans: s.ans, why: '"' + x[1] + '" demek için "' + x[0] + '" deyimini kullanırız.' };
});
turEkle('tdCumle', 'T.Y.3.4', function (r) {                         /* cümledeki boşluğa uygun deyim */
  const x = r.pick(DEYIM), s = secenekKur(r, x[0], r.shuffle(DEYIM.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: 'Boşluğa hangi deyim gelmelidir?\n' + x[2], gk: 'tdc|' + x[0], opts: s.opts, ans: s.ans, why: 'Cümle "' + x[1] + '" anlamını istiyor; bu da "' + x[0] + '" deyimidir.' };
});

konu({ id: 't3-3-2', sinif: 3, ders: 'tur', birim: 2, ad: 'Deyimler', cikti: 'T.O.3.3 · T.Y.3.4',
  bolumler: ['Deyim nedir?', 'Deyimin özellikleri', 'Cümlede deyim'],
  sahneler: [
    sIki(0, 'Sözcükler bir araya gelince', 'Deyim', 'Anlamı', [
      ['Merhaba! Bazen sözcükler bir araya gelir ve bambaşka bir anlam kazanır. Bunlara deyim denir.', 0, 'deyim', 'Merhaba! Bugün deyimleri öğreneceğiz.'],
      ['Ağzı kulaklarına varmak. Gerçekten ağız kulağa varmaz; bu "çok sevinmek" demektir.', 0, 'ağzı kulaklarına varmak'],
      ['Çok sevinmek.', 1, 'çok sevinmek'],
      ['Kulak kesilmek. Kulak kesilmez elbette; bu "dikkatle dinlemek" demektir.', 0, 'kulak kesilmek'],
      ['Dikkatle dinlemek.', 1, 'dikkatle dinlemek'],
      ['Dört gözle beklemek. Kimsenin dört gözü yoktur; bu "sabırsızlıkla beklemek" demektir.', 0, 'dört gözle beklemek'],
      ['Sabırsızlıkla beklemek.', 1, 'sabırsızlıkla beklemek'],
      ['Gördüğün gibi deyimlerde sözcükler gerçek anlamlarının dışına çıkar.', null, null, 'Deyimlerde sözcükler gerçek anlamının dışına çıkar.']
    ], ['Deyim, sözcüklerin birlikte kazandığı yeni anlamdır.', 'Deyim = sözcüklerin yeni anlamı']),
    sOrnek(1, 'Deyimlerin özellikleri', [
      ['Deyimler en az iki sözcükten oluşur ve kalıplaşmıştır; sözcükleri değiştiremeyiz.', '*göz atmak* ✓ · "bakış atmak" ✗', 'Kalıp bozulmaz.'],
      ['Deyimler çoğunlukla gerçek anlamlarının dışında kullanılır.', '*eli açık* = cömert', 'Gerçek anlam değil'],
      ['Deyimler anlatımı güzelleştirir, kısa yoldan çok şey anlatır.', '*kaşla göz arasında* = çok kısa sürede', 'Az sözle çok anlam'],
      ['Deyim bir yargı bildirmez, öğüt vermez; yalnızca bir durumu anlatır.', '*kafa yormak* = uzun uzun düşünmek', 'Öğüt vermez, durumu anlatır.']
    ], ['Deyim: kalıplaşmış, çoğu zaman mecazlı söz.', 'Kalıplaşmış · mecazlı · kısa yoldan anlatır']),
    sKart(2, 'Aklında kalsın', [
      ['Deyim', 'En az iki sözcükten oluşan, kalıplaşmış, çoğu zaman gerçek anlamının dışında kullanılan sözdür.'],
      ['Ne işe yarar?', 'Anlatımı güzelleştirir, az sözle çok şey anlatır.'],
      ['Örnekler', 'göz atmak · kulak kesilmek · eli açık · dört gözle beklemek']
    ], ['Deyimler kalıptır; sözcükleri değiştirilmez.', 'Deyim bir kalıptır.'])
  ],
  dene: DeneEsle(function (r) {
    const l = [], h = r.shuffle(DEYIM);
    for (let t = 0; t < 4; t++) l.push({ yonerge: t === 0 ? 'Her deyimi anlamıyla eşleştir.' : 'Bu deyimlerin de anlamlarını bul.', ciftler: h.slice(t * 4, t * 4 + 4).map(function (x) { return [x[0], x[1]]; }) });
    return l;
  }),
  turler: ['tdAnlam', 'tdSec', 'tdCumle'], bolumTur: [['tdAnlam'], ['tdSec'], ['tdCumle', 'tdAnlam']] });
