/* ===== 3. sınıf Türkçe · 3. Tema (2): atasözleri; gerçek, mecaz ve terim anlam =====
   Program: T.O.3.3 (söz varlığı), T.D.3.2, T.Y.3.4 */

/* ---------- t3-3-3 Atasözleri ---------- */
/* [atasözü, anlamı, konu] */
const ATASOZU = [
  ['Damlaya damlaya göl olur.', 'Küçük birikimler zamanla büyür.', 'tutumluluk'],
  ['Ağaç yaşken eğilir.', 'İyi alışkanlıklar küçük yaşta kazandırılır.', 'eğitim'],
  ['Sakla samanı, gelir zamanı.', 'Gereksiz görünen şeyler günün birinde işe yarayabilir.', 'tutumluluk'],
  ['Ayağını yorganına göre uzat.', 'Gelirine göre harcama yap.', 'tutumluluk'],
  ['Bugünün işini yarına bırakma.', 'İşler zamanında yapılmalıdır.', 'çalışkanlık'],
  ['İşleyen demir ışıldar.', 'Çalışan insan daha yetenekli ve güçlü olur.', 'çalışkanlık'],
  ['Emek olmadan yemek olmaz.', 'Çalışmadan kazanç elde edilmez.', 'çalışkanlık'],
  ['Birlikten kuvvet doğar.', 'Birlikte hareket edenler daha güçlü olur.', 'dayanışma'],
  ['Bir elin nesi var, iki elin sesi var.', 'Yardımlaşarak yapılan iş daha iyi olur.', 'dayanışma'],
  ['Komşu komşunun külüne muhtaçtır.', 'İnsanlar birbirine ihtiyaç duyar.', 'dayanışma'],
  ['Dost kara günde belli olur.', 'Gerçek dost zor zamanda yanında olandır.', 'dostluk'],
  ['Gülme komşuna, gelir başına.', 'Başkasının derdiyle alay etme; aynısı senin de başına gelebilir.', 'dostluk'],
  ['İyilik eden iyilik bulur.', 'İyi davranan iyilikle karşılaşır.', 'iyilik'],
  ['Söz gümüşse sükût altındır.', 'Bazen susmak konuşmaktan değerlidir.', 'konuşma'],
  ['Tatlı dil yılanı deliğinden çıkarır.', 'Güzel söz en katı insanı bile yumuşatır.', 'konuşma'],
  ['Bir musibet bin nasihatten iyidir.', 'Yaşayarak öğrenmek öğütten etkilidir.', 'deneyim'],
  ['Akıl akıldan üstündür.', 'Başkasının görüşü bizimkinden iyi olabilir.', 'deneyim'],
  ['Sora sora Bağdat bulunur.', 'Sorarak her yere ulaşılır.', 'deneyim'],
  ['Acele işe şeytan karışır.', 'Aceleyle yapılan iş yanlış olur.', 'sabır'],
  ['Sabreden derviş muradına ermiş.', 'Sabreden istediğine kavuşur.', 'sabır'],
  ['Zaman nakittir.', 'Zaman çok değerlidir, boşa harcanmamalıdır.', 'zaman'],
  ['Vakit nakittir.', 'Zaman para kadar değerlidir.', 'zaman'],
  ['Her işin başı sağlık.', 'Sağlık her şeyden önemlidir.', 'sağlık'],
  ['Temizlik imandan gelir.', 'Temizlik çok önemli bir değerdir.', 'sağlık'],
  ['Besle kargayı oysun gözünü.', 'İyilik ettiğin kişi sana kötülük edebilir.', 'iyilik'],
  ['Ağustosta beyni kaynayanın zemheride kazanı kaynar.', 'Yazın çalışan kışın rahat eder.', 'çalışkanlık'],
  ['Bir fincan kahvenin kırk yıl hatırı vardır.', 'Küçük bir iyilik uzun süre unutulmaz.', 'iyilik'],
  ['Ne ekersen onu biçersin.', 'Yaptığının karşılığını görürsün.', 'sorumluluk'],
  ['Minareyi çalan kılıfını hazırlar.', 'Kötü iş yapan önce bahanesini hazırlar.', 'dürüstlük'],
  ['Doğru söyleyeni dokuz köyden kovarlar.', 'Doğruyu söylemek bazen zordur.', 'dürüstlük'],
  ['Yalancının mumu yatsıya kadar yanar.', 'Yalan er geç ortaya çıkar.', 'dürüstlük'],
  ['Alet işler el övünür.', 'İyi araç işi kolaylaştırır.', 'çalışkanlık'],
  ['Balık baştan kokar.', 'Bozukluk önce yöneticide başlar.', 'sorumluluk'],
  ['Su uyur düşman uyumaz.', 'Her zaman dikkatli olmak gerekir.', 'dikkat'],
  ['Görünen köy kılavuz istemez.', 'Apaçık olan şey anlatılmaya gerek duymaz.', 'dikkat'],
  ['İki karpuz bir koltuğa sığmaz.', 'Aynı anda iki zor iş yapılmaz.', 'dikkat'],
  ['Küçük suyla değirmen dönmez yok: yanlış', 'kullanılmaz', 'yok'],
  ['Taşıma suyla değirmen dönmez.', 'Geçici çözümlerle kalıcı iş yürümez.', 'çalışkanlık'],
  ['Üzüm üzüme baka baka kararır.', 'İnsan arkadaşından etkilenir.', 'dostluk'],
  ['Bakarsan bağ, bakmazsan dağ olur.', 'İlgilenirsen güzelleşir, ilgilenmezsen bozulur.', 'sorumluluk'],
  ['Ağaca dayanma kurur, insana dayanma ölür.', 'Kendi gücüne güven.', 'sorumluluk'],
  ['Çok yaşayan bilmez, çok gezen bilir.', 'Görüp gezmek insana çok şey öğretir.', 'deneyim'],
  ['Kork Nisan\'ın beşinden, öküzü ayırır eşinden.', 'Nisan ayı soğukları çok etkili olabilir.', 'doğa'],
  ['Mart kapıdan baktırır, kazma kürek yaktırır.', 'Mart ayında hava birden soğuyabilir.', 'doğa'],
  ['Kaz gelecek yerden tavuk esirgenmez.', 'Büyük kazanç için küçük şeyden vazgeçilir.', 'tutumluluk'],
  ['Mum dibine ışık vermez.', 'İnsan kendi yakınına yardım etmekte zorlanabilir.', 'iyilik'],
  ['Keskin sirke küpüne zarar.', 'Aşırı öfke önce sahibine zarar verir.', 'sabır'],
  ['Her yiğidin bir yoğurt yiyişi vardır.', 'Herkesin kendine göre bir yöntemi vardır.', 'deneyim'],
  ['Ne yavuz ol asıl, ne yavaş ol basıl.', 'Aşırıya kaçmadan dengeli olmalı.', 'sabır'],
  ['Rüzgâr eken fırtına biçer.', 'Kötülük yapan daha büyük kötülükle karşılaşır.', 'sorumluluk'],
  ['Bir çiçekle bahar olmaz.', 'Tek bir örnekle sonuç çıkarılmaz.', 'dikkat'],
  ['Çivi çiviyi söker.', 'Bir zorluk başka bir zorlukla giderilebilir.', 'deneyim'],
  ['Son pişmanlık fayda etmez.', 'İş işten geçtikten sonra pişman olmak işe yaramaz.', 'sorumluluk'],
  ['Düşene dost olmayan, kalkana el uzatmaz yok: yanlış', 'kullanılmaz', 'yok'],
  ['Kendi düşen ağlamaz.', 'Kendi hatasından zarar gören başkasını suçlayamaz.', 'sorumluluk'],
  ['Keçiyi yardan uçuran bir tutam ottur.', 'Küçük bir çıkar büyük zarara yol açabilir.', 'dikkat'],
  ['Sütten ağzı yanan yoğurdu üfleyerek yer.', 'Bir kez zarar gören çok dikkatli olur.', 'deneyim'],
  ['El elden üstündür.', 'Her zaman daha iyisi bulunur.', 'deneyim'],
  ['İyi dost kara günde belli olur yok: yanlış', 'kullanılmaz', 'yok']
].filter(function (x) { return x[2] !== 'yok'; });
turEkle('taAnlam', 'T.O.3.3', function (r) {
  const x = r.pick(ATASOZU), s = secenekKur(r, x[1], r.shuffle(ATASOZU.filter(function (y) { return y !== x && y[2] !== x[2]; })).slice(0, 3).map(function (y) { return y[1]; }));
  return { q: '"' + x[0] + '" atasözü ne anlatır?', gk: 'ta|' + x[0], opts: s.opts, ans: s.ans, why: 'Bu atasözü "' + x[1] + '" anlamına gelir.' };
});
turEkle('taSec', 'T.O.3.3', function (r) {
  const x = r.pick(ATASOZU), s = secenekKur(r, x[0], r.shuffle(ATASOZU.filter(function (y) { return y !== x && y[2] !== x[2]; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: '"' + x[1] + '" anlamına gelen atasözü hangisidir?', gk: 'tas|' + x[1], opts: s.opts, ans: s.ans, why: 'Bu anlamı veren atasözü: "' + x[0] + '"' };
});
turEkle('taKonu', 'T.O.3.3', function (r) {
  const x = r.pick(ATASOZU), baskaKonu = r.shuffle(ATASOZU.map(function (y) { return y[2]; }).filter(function (k, i, a) { return a.indexOf(k) === i && k !== x[2]; })).slice(0, 3);
  const s = secenekKur(r, x[2], baskaKonu);
  return { q: '"' + x[0] + '" atasözü hangi konuyla ilgilidir?', gk: 'tak|' + x[0], opts: s.opts, ans: s.ans, why: 'Bu atasözü ' + x[2] + ' konusunu anlatır: ' + x[1] };
});
soruDogruYanlis('taBilgi', 'T.O.3.3', 'Atasözleri',
  ['Atasözleri uzun yılların deneyiminden doğmuş, kalıplaşmış sözlerdir.', 'Atasözleri çoğunlukla öğüt verir ya da bir yargı bildirir.', 'Atasözlerinin sözcükleri değiştirilmez.', 'Atasözlerini söyleyen belli bir kişi yoktur; topluma aittir.', 'Atasözleri genellikle kısa ve akılda kalıcıdır.'],
  [['Atasözlerini kim söylediği bellidir.', 'Atasözleri topluma aittir, söyleyeni belli değildir.'],
   ['Atasözlerinin sözcükleri istenildiği gibi değiştirilebilir.', 'Atasözleri kalıplaşmıştır; sözcükleri değiştirilmez.'],
   ['Atasözleri yalnızca bir durumu anlatır, öğüt vermez.', 'Atasözleri çoğunlukla öğüt verir ya da bir yargı bildirir; öğüt vermeyen deyimdir.'],
   ['Her atasözü bir hikâyedir, en az bir sayfa uzunluğundadır.', 'Atasözleri kısa ve özlü sözlerdir.']]);

konu({ id: 't3-3-3', sinif: 3, ders: 'tur', birim: 2, ad: 'Atasözleri', cikti: 'T.O.3.3',
  bolumler: ['Atasözü nedir?', 'Atasözü mü, deyim mi?', 'Anlamını bulalım'],
  sahneler: [
    sIki(0, 'Atalarımızın özlü sözleri', 'Atasözü', 'Ne anlatır?', [
      ['Merhaba! Atalarımız uzun yılların deneyimini kısa sözlerle anlatmış. Bunlara atasözü diyoruz.', null, null, 'Merhaba! Bugün atasözlerini öğreneceğiz.'],
      ['Damlaya damlaya göl olur.', 0, 'Damlaya damlaya göl olur.'],
      ['Küçük birikimler zamanla büyür. Yani biriktirmeyi öğütler.', 1, 'Küçük birikimler büyür.'],
      ['Birlikten kuvvet doğar.', 0, 'Birlikten kuvvet doğar.'],
      ['Birlikte hareket edenler daha güçlü olur.', 1, 'Birlik güç getirir.'],
      ['Bugünün işini yarına bırakma.', 0, 'Bugünün işini yarına bırakma.'],
      ['İşler zamanında yapılmalıdır.', 1, 'İşini zamanında yap.']
    ], ['Atasözü, toplumun ortak deneyimini anlatan kalıplaşmış sözdür.', 'Atasözü = ortak deneyim, kalıp söz']),
    sOrnek(1, 'Atasözü ile deyim ayrımı', [
      ['Atasözü çoğunlukla öğüt verir ya da bir yargı bildirir. Bir cümle gibidir.', '*Ağaç yaşken eğilir.* → öğüt verir', 'Atasözü: öğüt / yargı'],
      ['Deyim öğüt vermez; yalnızca bir durumu anlatır. Cümlenin içine yerleşir.', '*göz atmak* → yalnız durumu anlatır', 'Deyim: durumu anlatır'],
      ['Atasözünün sonunda çoğu zaman nokta vardır; tek başına cümledir.', '*Dost kara günde belli olur.*', 'Atasözü tek başına cümledir.'],
      ['Deyimi cümlede kullanırız; tek başına yargı bildirmez.', 'Ödevine bir *göz attı*.', 'Deyim cümleye yerleşir.']
    ], ['Öğüt veriyorsa atasözü, yalnız durumu anlatıyorsa deyimdir.', 'Öğüt → atasözü · durum → deyim']),
    sKart(2, 'Aklında kalsın', [
      ['Atasözü', 'Uzun yılların deneyiminden doğmuş, kalıplaşmış, özlü sözdür.'],
      ['Kime aittir?', 'Söyleyeni belli değildir; topluma aittir.'],
      ['Değişir mi?', 'Sözcükleri değiştirilmez; olduğu gibi kullanılır.']
    ], ['Atasözleri topluma aittir ve değiştirilmeden kullanılır.', 'Topluma ait · değişmez'])
  ],
  dene: DeneEsle(function (r) {
    const l = [], h = r.shuffle(ATASOZU);
    for (let t = 0; t < 4; t++) l.push({ yonerge: t === 0 ? 'Her atasözünü anlamıyla eşleştir.' : 'Bu atasözlerinin de anlamlarını bul.', ciftler: h.slice(t * 4, t * 4 + 4).map(function (x) { return [x[0], x[1]]; }) });
    return l;
  }),
  turler: ['taAnlam', 'taSec', 'taKonu', 'taBilgi'], bolumTur: [['taAnlam', 'taBilgi'], ['taBilgi', 'taKonu'], ['taSec', 'taAnlam']] });

/* ---------- t3-3-4 Gerçek, mecaz ve terim anlam ---------- */
/* [sözcük, gerçek anlam cümlesi, mecaz anlam cümlesi, mecazın açıklaması] */
const MECAZ = [
  ['acı', 'Biberin acısı dilimi yaktı.', 'Ayrılık haberi hepimize acı geldi.', 'üzücü'],
  ['soğuk', 'Dışarıda hava çok soğuktu.', 'Bize soğuk davrandı, selam bile vermedi.', 'ilgisiz, sevimsiz'],
  ['sıcak', 'Çorba henüz sıcaktı.', 'Bizi sıcak bir gülümsemeyle karşıladı.', 'içten, dostça'],
  ['düşmek', 'Kalemi masadan yere düştü.', 'Fiyatlar bu ay düştü.', 'azalmak'],
  ['yükselmek', 'Uçak gökyüzüne yükseldi.', 'Sesi yükseldi, herkes ona baktı.', 'artmak'],
  ['ağır', 'Çanta çok ağırdı.', 'Ağır sözler söyleyip kalbini kırdı.', 'kırıcı'],
  ['hafif', 'Tüy çok hafiftir.', 'Hafif bir baş ağrısı var.', 'az, şiddetsiz'],
  ['sert', 'Taş çok serttir.', 'Sert bir sesle uyardı.', 'öfkeli, haşin'],
  ['yumuşak', 'Yastık çok yumuşaktı.', 'Yumuşak bir dille anlattı.', 'tatlı, kırıcı olmayan'],
  ['keskin', 'Bıçağın ağzı keskindi.', 'Keskin bir zekâsı var.', 'çok güçlü'],
  ['tatlı', 'Tatlı çok şekerliydi.', 'Tatlı bir sesle şarkı söyledi.', 'hoş, sevimli'],
  ['ekşi', 'Limon çok ekşiydi.', 'Ekşi bir suratla baktı.', 'asık, somurtkan'],
  ['karanlık', 'Oda karanlıktı, lambayı yaktım.', 'Olayın karanlık yönleri var.', 'bilinmeyen, anlaşılmayan'],
  ['aydınlık', 'Sınıf çok aydınlıktı.', 'Aydınlık bir geleceğimiz olsun.', 'umut veren'],
  ['pişmek', 'Ekmek fırında pişti.', 'Bu işte iyice pişti artık.', 'deneyim kazanmak'],
  ['büyümek', 'Fidan büyüdü, ağaç oldu.', 'Mesele büyüdü, herkes duydu.', 'önemi artmak'],
  ['kırmak', 'Bardağı kırdı.', 'Sözleriyle arkadaşını kırdı.', 'üzmek'],
  ['uyanmak', 'Sabah erken uyandım.', 'Doğa baharda uyanır.', 'canlanmak'],
  ['kapanmak', 'Kapı rüzgârdan kapandı.', 'Odaya kapanıp ders çalıştı.', 'kendini bir yere çekmek'],
  ['açılmak', 'Pencere açıldı.', 'Yeni arkadaşlarına çabuk açıldı.', 'içini dökmek, alışmak'],
  ['derin', 'Göl çok derindi.', 'Derin bir sessizlik vardı.', 'yoğun, güçlü'],
  ['geniş', 'Oda çok genişti.', 'Geniş bir yürekle affetti.', 'hoşgörülü'],
  ['dar', 'Sokak çok dardı.', 'Zamanımız dar, acele etmeliyiz.', 'kısıtlı'],
  ['parlak', 'Ayakkabıları parlaktı.', 'Parlak bir fikir buldu.', 'çok iyi'],
  ['boş', 'Bardak boştu.', 'Boş sözlerle vakit kaybetme.', 'anlamsız, yararsız'],
  ['yıkılmak', 'Eski duvar yıkıldı.', 'Haberi duyunca yıkıldı.', 'çok üzülmek'],
  ['donmak', 'Su soğukta dondu.', 'Korkudan olduğu yerde dondu.', 'hareketsiz kalmak'],
  ['erimek', 'Kar güneşte eridi.', 'Birikmiş paramız eridi.', 'tükenmek'],
  ['kaynamak', 'Su kaynadı, çay demleyelim.', 'Meydan insan kaynıyordu.', 'çok kalabalık olmak'],
  ['yanmak', 'Odun sobada yandı.', 'Sınavda yandım, hiç çalışmamıştım.', 'başarısız olmak']
];
/* [terim, hangi derste, anlamı] */
const TERIM = [
  ['kesir', 'matematik', 'bütünün eşit parçalarını gösteren sayı'], ['üçgen', 'matematik', 'üç kenarı olan şekil'], ['çevre', 'matematik', 'bir şeklin kenar uzunlukları toplamı'],
  ['özne', 'Türkçe', 'cümlede işi yapan'], ['yüklem', 'Türkçe', 'cümlede işi bildiren söz'], ['hece', 'Türkçe', 'bir solukta söylenen ses parçası'],
  ['kuvvet', 'fen', 'bir cismi iten ya da çeken etki'], ['madde', 'fen', 'kütlesi ve hacmi olan her şey'], ['gezegen', 'fen', 'yıldızın çevresinde dönen gök cismi'],
  ['nota', 'müzik', 'sesleri gösteren işaret'], ['ritim', 'müzik', 'seslerin düzenli tekrarı'],
  ['perde', 'tiyatro', 'oyunun bölümlerinden her biri'], ['pas', 'spor', 'topu takım arkadaşına gönderme'], ['faul', 'spor', 'kurallara aykırı hareket'],
  ['ova', 'coğrafya', 'çevresine göre alçak, düz yer'], ['yarımada', 'coğrafya', 'üç yanı suyla çevrili kara parçası']
];
turEkle('tmAyirt', 'T.O.3.3', function (r) {                         /* cümledeki sözcük gerçek mi mecaz mı */
  const x = r.pick(MECAZ), mecaz = r() < 0.5;
  const s = secenekKur(r, mecaz ? 'mecaz anlam' : 'gerçek anlam', mecaz ? ['gerçek anlam', 'terim anlam', 'eş anlam'] : ['mecaz anlam', 'terim anlam', 'zıt anlam']);
  return { q: '"' + (mecaz ? x[2] : x[1]) + '" cümlesinde "' + x[0] + '" sözcüğü hangi anlamda kullanılmıştır?', gk: 'tm|' + x[0] + '|' + (mecaz ? 1 : 0), opts: s.opts, ans: s.ans,
    why: mecaz ? 'Burada "' + x[0] + '" sözcüğü "' + x[3] + '" anlamındadır; ilk akla gelen anlamı değildir. Buna mecaz anlam denir.' : 'Burada "' + x[0] + '" sözcüğü ilk akla gelen, sözlükteki anlamıyla kullanılmıştır. Buna gerçek anlam denir.' };
});
turEkle('tmHangi', 'T.O.3.3', function (r) {                         /* mecaz kullanılan cümleyi bulma */
  const x = r.pick(MECAZ), baska = r.shuffle(MECAZ.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; });
  const s = secenekKur(r, x[2], baska);
  return { q: 'Hangi cümlede altı çizili gibi düşünebileceğimiz sözcük mecaz anlamda kullanılmıştır?', gk: 'tmh|' + x[0], opts: s.opts, ans: s.ans, why: '"' + x[2] + '" cümlesinde "' + x[0] + '" sözcüğü "' + x[3] + '" anlamındadır; bu mecaz anlamdır.' };
});
turEkle('tmMecazAnlam', 'T.O.3.3', function (r) {                    /* mecazın anlamı */
  const x = r.pick(MECAZ), s = secenekKur(r, x[3], r.shuffle(MECAZ.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[3]; }));
  return { q: '"' + x[2] + '" cümlesinde "' + x[0] + '" sözcüğü hangi anlamda kullanılmıştır?', gk: 'tma|' + x[0], opts: s.opts, ans: s.ans, why: 'Bu cümlede "' + x[0] + '" sözcüğü "' + x[3] + '" demektir.' };
});
turEkle('tmTerim', 'T.O.3.3', function (r) {
  const x = r.pick(TERIM), s = secenekKur(r, x[2], r.shuffle(TERIM.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[2]; }));
  return { q: '"' + x[0] + '" sözcüğü ' + x[1] + ' dersinde hangi anlamda kullanılır?', gk: 'tmt|' + x[0], opts: s.opts, ans: s.ans, why: '"' + x[0] + '" bir terimdir; ' + x[1] + ' dersinde "' + x[2] + '" demektir.' };
});

konu({ id: 't3-3-4', sinif: 3, ders: 'tur', birim: 2, ad: 'Gerçek, mecaz ve terim anlam', cikti: 'T.O.3.3',
  bolumler: ['Gerçek anlam', 'Mecaz anlam', 'Terim anlam'],
  sahneler: [
    sIki(0, 'İlk akla gelen anlam', 'Cümle', 'Anlamı', [
      ['Merhaba! Bir sözcüğün ilk akla gelen, sözlükteki anlamına gerçek anlam deriz.', null, null, 'Merhaba! Sözcüğün ilk akla gelen anlamı gerçek anlamdır.'],
      ['Biberin acısı dilimi yaktı.', 0, 'Biberin acısı dilimi yaktı.'],
      ['Burada acı, tat demektir. Bu gerçek anlamdır.', 1, 'tat → gerçek anlam'],
      ['Dışarıda hava çok soğuktu.', 0, 'Dışarıda hava çok soğuktu.'],
      ['Burada soğuk, sıcaklığın azlığıdır. Bu da gerçek anlamdır.', 1, 'sıcaklık → gerçek anlam']
    ], ['Gerçek anlam, sözcüğün ilk akla gelen anlamıdır.', 'Gerçek anlam = ilk akla gelen']),
    sOrnek(1, 'Anlamın değiştiği yer: mecaz', [
      ['Bir sözcük bazen gerçek anlamının dışında kullanılır. Buna mecaz anlam denir.', 'Ayrılık haberi hepimize *acı* geldi.', 'acı = üzücü'],
      ['Soğuk sözcüğü de mecaz olabilir.', 'Bize *soğuk* davrandı.', 'soğuk = ilgisiz'],
      ['Kırmak her zaman bir eşyayı kırmak değildir.', 'Sözleriyle arkadaşını *kırdı*.', 'kırmak = üzmek'],
      ['Mecaz anlam, anlatıma güzellik ve güç katar.', '*Keskin* bir zekâsı var.', 'keskin = çok güçlü']
    ], ['Mecaz anlam, gerçek anlamın dışındaki kullanımdır.', 'Mecaz = gerçek anlamın dışında']),
    sOrnek(2, 'Derslere özel: terim anlam', [
      ['Bir bilim ya da sanat dalına özel anlam taşıyan sözcüklere terim denir.', '*kesir* → matematik terimi', 'Terim: bir alana özel'],
      ['Türkçe dersinin de kendi terimleri vardır.', '*özne*, *yüklem*, *hece*', 'Türkçe terimleri'],
      ['Fen bilimlerinde de terimler kullanırız.', '*kuvvet*, *madde*, *gezegen*', 'Fen terimleri'],
      ['Sporun, müziğin, coğrafyanın da terimleri vardır.', '*pas*, *nota*, *ova*', 'Her alanın terimi var.']
    ], ['Terim, bir alana özel anlamı olan sözcüktür.', 'Terim = alana özel anlam'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const se = r.shuffle(MECAZ).slice(0, 6), l = [];
      se.forEach(function (x, i) {
        const mecaz = i % 2 === 1;
        l.push({ ad: mecaz ? x[2] : x[1], grup: mecaz ? 1 : 0,
          neden: '"' + x[0] + '" burada ' + (mecaz ? '"' + x[3] + '" anlamındadır; ilk akla gelen anlamı değildir, mecazdır.' : 'ilk akla gelen, sözlükteki anlamıyla kullanılmıştır; gerçek anlamdır.') });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Cümleleri oku. Koyu düşündüğün sözcük ilk akla gelen anlamında mı, yoksa başka bir anlamda mı kullanılmış?', gruplar: ['Gerçek anlam', 'Mecaz anlam'], ogeler: tur(), tebrik: 'Harika! Sözcüğün cümledeki anlamını iyi yakaladın.' },
      { yonerge: 'Bir tur daha. Sözcüğün yerine sözlükteki anlamını koyunca cümle anlamlı oluyor mu?', gruplar: ['Gerçek anlam', 'Mecaz anlam'], ogeler: tur(), tebrik: 'Doğru! Mecazı gerçek anlamdan ayırmayı öğrendin.' },
      { yonerge: 'Son tur. Anlatıma güzellik katan kullanımlar mecazdır.', gruplar: ['Gerçek anlam', 'Mecaz anlam'], ogeler: tur(), tebrik: 'Tebrikler! Gerçek ve mecaz anlamı ayırt ediyorsun.' }
    ];
  }),
  turler: ['tmAyirt', 'tmHangi', 'tmMecazAnlam', 'tmTerim'], bolumTur: [['tmAyirt'], ['tmHangi', 'tmMecazAnlam'], ['tmTerim', 'tmAyirt']] });
