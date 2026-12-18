/* ===== 4. sınıf Türkçe · ek konular (dil bilgisi ve anlam) ===== */

const T4_ESANLAM = [
  ['ak', 'beyaz'], ['kara', 'siyah'], ['yöre', 'bölge'], ['konuk', 'misafir'], ['armağan', 'hediye'],
  ['okul', 'mektep'], ['kent', 'şehir'], ['öykü', 'hikâye'], ['sınav', 'imtihan'], ['anı', 'hatıra'],
  ['yanıt', 'cevap'], ['soru', 'sual'], ['ulus', 'millet'], ['yapıt', 'eser'], ['özgür', 'hür'],
  ['güç', 'kuvvet'], ['tutsak', 'esir'], ['yaşam', 'hayat'], ['kıvanç', 'gurur'], ['vatan', 'yurt'],
  ['siyah', 'kara'], ['beyaz', 'ak'], ['cevap', 'yanıt'], ['hediye', 'armağan'], ['misafir', 'konuk'],
  ['bölge', 'yöre'], ['doktor', 'hekim'], ['hastane', 'şifahane'], ['öğretmen', 'muallim'], ['öğrenci', 'talebe'],
  ['kelime', 'sözcük'], ['cümle', 'tümce'], ['sınıf', 'dershane'], ['armut', 'ahlat'], ['kuvvetli', 'güçlü'],
  ['akıllı', 'zeki'], ['neden', 'sebep'], ['sonuç', 'netice'], ['anlam', 'mana'], ['görev', 'vazife']
];
const T4_ZITANLAM = [
  ['uzun', 'kısa'], ['açık', 'kapalı'], ['sıcak', 'soğuk'], ['güzel', 'çirkin'], ['hızlı', 'yavaş'],
  ['kalın', 'ince'], ['zengin', 'yoksul'], ['dolu', 'boş'], ['ileri', 'geri'], ['aydınlık', 'karanlık'],
  ['sevinç', 'üzüntü'], ['doğru', 'yanlış'], ['erken', 'geç'], ['kolay', 'zor'], ['temiz', 'kirli'],
  ['yukarı', 'aşağı'], ['savaş', 'barış'], ['gülmek', 'ağlamak'], ['almak', 'vermek'], ['gitmek', 'gelmek'],
  ['büyük', 'küçük'], ['ağır', 'hafif'], ['genç', 'yaşlı'], ['yeni', 'eski'], ['içeri', 'dışarı'],
  ['ileri', 'geri'], ['sert', 'yumuşak'], ['tatlı', 'acı'], ['hasta', 'sağlıklı'], ['çalışkan', 'tembel'],
  ['cesur', 'korkak'], ['cömert', 'cimri'], ['dost', 'düşman'], ['başlamak', 'bitirmek'], ['açmak', 'kapatmak'],
  ['inmek', 'çıkmak'], ['uyumak', 'uyanmak'], ['oturmak', 'kalkmak'], ['sevmek', 'nefret etmek'], ['bulmak', 'kaybetmek']
];
const T4_ESSESLI = [
  ['yüz', 'sayı olan yüz', 'surat olan yüz', 'suda yüzmek'], ['gül', 'çiçek olan gül', 'gülmek eylemi', ''],
  ['kaz', 'kuş olan kaz', 'toprağı kazmak', ''], ['dolu', 'içi dolu olan', 'yağan dolu tanesi', ''],
  ['yaz', 'mevsim olan yaz', 'yazı yazmak', ''], ['el', 'organ olan el', 'yabancı anlamında el', ''],
  ['bin', 'sayı olan bin', 'ata binmek', ''], ['çay', 'içecek olan çay', 'küçük akarsu', ''],
  ['ben', 'kişi olan ben', 'tendeki ben', ''], ['kır', 'kırmak eylemi', 'kırsal alan', 'kır saç rengi']
];
const T4_DEYIM = [
  ['göz atmak', 'kısaca bakmak'], ['kulak kesilmek', 'dikkatle dinlemek'], ['el atmak', 'bir işe başlamak'],
  ['ağzı kulaklarına varmak', 'çok sevinmek'], ['burnu havada olmak', 'kibirli davranmak'], ['eli boş dönmek', 'bir şey elde edemeden dönmek'],
  ['dört gözle beklemek', 'büyük istekle beklemek'], ['pabucu dama atılmak', 'değerini yitirmek'], ['ağzından kaçırmak', 'istemeden söylemek'],
  ['gözden düşmek', 'değerini kaybetmek'], ['kafa yormak', 'uzun uzun düşünmek'], ['etekleri zil çalmak', 'çok sevinmek'],
  ['iki ayağını bir pabuca sokmak', 'acele ettirmek'], ['can kulağıyla dinlemek', 'çok dikkatli dinlemek'], ['kolları sıvamak', 'işe girişmek'],
  ['göz kulak olmak', 'korumak ve gözetmek'], ['eli ayağına dolaşmak', 'şaşırıp beceremez olmak'], ['burnundan kıl aldırmamak', 'çok aksi davranmak'],
  ['ağız birliği etmek', 'sözleşip aynı şeyi söylemek'], ['başını ağrıtmak', 'rahatsız etmek'], ['dilinin ucunda olmak', 'hatırlamak üzere olmak'],
  ['göze girmek', 'beğeni kazanmak'], ['kulak misafiri olmak', 'istemeden duymak'], ['yüreği ağzına gelmek', 'çok korkmak'],
  ['el üstünde tutmak', 'çok değer vermek'], ['ağzı açık kalmak', 'çok şaşırmak'], ['ateş püskürmek', 'çok öfkelenmek'],
  ['göz yummak', 'görmezden gelmek'], ['baş başa vermek', 'birlikte düşünmek'], ['dört dörtlük olmak', 'kusursuz olmak']
];
const T4_ATASOZU = [
  ['Damlaya damlaya göl olur', 'Küçük birikimler zamanla büyür.'],
  ['Sakla samanı gelir zamanı', 'Bir şey işe yaramaz görünse de saklanmalıdır.'],
  ['Ağaç yaşken eğilir', 'Eğitim küçük yaşta verilir.'],
  ['Bir elin nesi var, iki elin sesi var', 'Birlikte çalışmak daha verimlidir.'],
  ['Söz gümüşse sükût altındır', 'Kimi zaman susmak konuşmaktan iyidir.'],
  ['İşleyen demir ışıldar', 'Çalışan kişi gelişir.'],
  ['Ayağını yorganına göre uzat', 'Gücüne göre harcama yap.'],
  ['Gülme komşuna gelir başına', 'Başkasının hâline gülünmez.'],
  ['Acele işe şeytan karışır', 'Acele edilince hata yapılır.'],
  ['Dost kara günde belli olur', 'Gerçek dost zor zamanda yardıma gelir.'],
  ['Ne ekersen onu biçersin', 'Yaptığının karşılığını alırsın.'],
  ['Bugünün işini yarına bırakma', 'İşler zamanında yapılmalıdır.'],
  ['Akıl akıldan üstündür', 'Başkasının görüşü de değerlidir.'],
  ['Sütten ağzı yanan yoğurdu üfleyerek yer', 'Kötü deneyim dikkatli yapar.'],
  ['Komşu komşunun külüne muhtaçtır', 'İnsanlar birbirine muhtaçtır.'],
  ['Damlaya damlaya göl olur, aka aka sel olur', 'Küçük birikimler büyür.'],
  ['Besle kargayı oysun gözünü', 'İyilik her zaman karşılık bulmaz.'],
  ['Çalma elin kapısını, çalarlar kapını', 'Kötülük yapan kötülük görür.'],
  ['Doğru söyleyeni dokuz köyden kovarlar', 'Doğruyu söylemek zor olabilir.'],
  ['Gözden ırak olan gönülden de ırak olur', 'Uzaklık sevgiyi azaltabilir.'],
  ['İyilik eden iyilik bulur', 'İyilik karşılıksız kalmaz.'],
  ['Kervan yolda düzülür', 'Eksikler yol alırken tamamlanır.'],
  ['Minareyi çalan kılıfını hazırlar', 'Yanlış işe girişen bahane hazırlar.'],
  ['Su testisi su yolunda kırılır', 'Her iş kendi tehlikesini taşır.'],
  ['Tatlı dil yılanı deliğinden çıkarır', 'Güzel söz her kapıyı açar.']
];
const T4_NOKTALAMA = [
  ['nokta (.)', 'tamamlanmış cümlenin sonuna konur', 'Okula gittim.'],
  ['virgül (,)', 'eş görevli sözcükleri ayırır', 'Elma, armut ve kiraz aldım.'],
  ['soru işareti (?)', 'soru cümlesinin sonuna konur', 'Nereye gidiyorsun?'],
  ['ünlem (!)', 'sevinç, korku ve seslenme bildirir', 'Ne güzel bir gün!'],
  ['iki nokta (:)', 'açıklama ya da örnek öncesinde kullanılır', 'Şunları aldım: defter, kalem.'],
  ['tırnak işareti (" ")', 'başkasının sözünü gösterir', 'Öğretmen "Sessiz olun." dedi.'],
  ['kesme işareti (\u2019)', 'özel adlara gelen ekleri ayırır', 'Ankara\u2019ya gittik.'],
  ['noktalı virgül (;)', 'birbirine bağlı cümleleri ayırır', 'Çok çalıştı; başardı.']
];
const T4_YAZIM = [
  ['herkes', 'herkez'], ['yalnız', 'yanlız'], ['şoför', 'şöför'], ['yanlış', 'yalnış'],
  ['kibrit', 'kirbit'], ['sürpriz', 'süpriz'], ['kılavuz', 'klavuz'], ['eşofman', 'eşortman'],
  ['makine', 'makina'], ['dinozor', 'dinazor'], ['orijinal', 'orjinal'],
  ['tabii', 'tabi'], ['hiçbir', 'hiç bir'], ['birçok', 'bir çok'], ['her şey', 'herşey'],
  ['yalnızca', 'yanlızca'], ['kirpik', 'kiprik'], ['eğer', 'eyer'], ['ayrıca', 'ayrica'],
  ['kaybolmak', 'kaybolmak'], ['pantolon', 'pantalon'], ['laboratuvar', 'laboratuar'], ['direksiyon', 'direksyon'],
  ['parantez', 'parantes'], ['poşet', 'poset'], ['kardeş', 'kardes'], ['sandviç', 'sandiviç'],
  ['egzoz', 'egzos'], ['ambulans', 'anbulans'], ['metot', 'metod'], ['güzelce', 'güzel ce']
];

turEkle('t4EsAnlam', 'T.4.3.5', function (r) {
  const x = r.pick(T4_ESANLAM), ters = r() < 0.5;
  const sor = ters ? x[1] : x[0], dogru = ters ? x[0] : x[1];
  const yan = tekilAl(r.shuffle(T4_ESANLAM.filter(function (e) { return e[0] !== x[0]; })).map(function (e) { return ters ? e[0] : e[1]; }), 3);
  const s = secenekKur(r, dogru, yan);
  return { q: '"' + sor + '" sözcüğünün eş anlamlısı hangisidir?', gk: 't4ea|' + x[0] + '|' + (ters ? 1 : 0), opts: s.opts, ans: s.ans,
    why: '"' + x[0] + '" ile "' + x[1] + '" aynı anlama gelir; bunlara eş anlamlı sözcükler denir.' };
});
turEkle('t4ZitAnlam', 'T.4.3.5', function (r) {
  const x = r.pick(T4_ZITANLAM), ters = r() < 0.5;
  const sor = ters ? x[1] : x[0], dogru = ters ? x[0] : x[1];
  const yan = tekilAl(r.shuffle(T4_ZITANLAM.filter(function (e) { return e[0] !== x[0]; })).map(function (e) { return ters ? e[0] : e[1]; }), 3);
  const s = secenekKur(r, dogru, yan);
  return { q: '"' + sor + '" sözcüğünün zıt anlamlısı hangisidir?', gk: 't4za|' + x[0] + '|' + (ters ? 1 : 0), opts: s.opts, ans: s.ans,
    why: '"' + x[0] + '" ile "' + x[1] + '" birbirinin karşıtıdır; bunlara zıt anlamlı sözcükler denir.' };
});
turEkle('t4Deyim2', 'T.4.3.9', function (r) {
  const x = r.pick(T4_DEYIM), ters = r() < 0.5;
  if (ters) {
    const yan = tekilAl(r.shuffle(T4_DEYIM.filter(function (d) { return d[0] !== x[0]; })).map(function (d) { return d[1]; }), 3);
    const s = secenekKur(r, x[1], yan);
    return { q: '"' + x[0] + '" deyimi ne anlama gelir?', gk: 't4dy|' + x[0], opts: s.opts, ans: s.ans, uzun: true,
      why: '"' + x[0] + '" deyimi "' + x[1] + '" anlamındadır.' };
  }
  const yan = tekilAl(r.shuffle(T4_DEYIM.filter(function (d) { return d[0] !== x[0]; })).map(function (d) { return d[0]; }), 3);
  const s = secenekKur(r, x[0], yan);
  return { q: '"' + x[1] + '" anlamına gelen deyim hangisidir?', gk: 't4dy2|' + x[0], opts: s.opts, ans: s.ans, uzun: true,
    why: '"' + x[1] + '" anlamındaki deyim "' + x[0] + '" deyimidir.' };
});
turEkle('t4Atasozu2', 'T.4.3.9', function (r) {
  const x = r.pick(T4_ATASOZU), ters = r() < 0.5;
  if (ters) {
    const yan = tekilAl(r.shuffle(T4_ATASOZU.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[1]; }), 3);
    const s = secenekKur(r, x[1], yan);
    return { q: '"' + x[0] + '" atasözü ne anlatır?', gk: 't4as|' + x[0], opts: s.opts, ans: s.ans, uzun: true, why: x[0] + ': ' + x[1] };
  }
  const yan = tekilAl(r.shuffle(T4_ATASOZU.filter(function (a) { return a[0] !== x[0]; })).map(function (a) { return a[0]; }), 3);
  const s = secenekKur(r, x[0], yan);
  return { q: '"' + x[1] + '" anlamına gelen atasözü hangisidir?', gk: 't4as2|' + x[0], opts: s.opts, ans: s.ans, uzun: true, why: x[0] + ': ' + x[1] };
});
turEkle('t4Noktalama', 'T.4.4.9', function (r) {
  const x = r.pick(T4_NOKTALAMA), ters = r() < 0.5;
  if (ters) {
    const yan = tekilAl(r.shuffle(T4_NOKTALAMA.filter(function (n) { return n[0] !== x[0]; })).map(function (n) { return n[0]; }), 3);
    const s = secenekKur(r, x[0], yan);
    return { q: 'Hangi noktalama işareti ' + x[1] + '?', gk: 't4nk|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' ' + x[1] + '. Örnek: ' + x[2] };
  }
  const yan = tekilAl(r.shuffle(T4_NOKTALAMA.filter(function (n) { return n[0] !== x[0]; })).map(function (n) { return n[2]; }), 3);
  const s = secenekKur(r, x[2], yan);
  return { q: x[0].charAt(0).toLocaleUpperCase('tr') + x[0].slice(1) + ' hangi cümlede doğru kullanılmıştır?', gk: 't4nk2|' + x[0], opts: s.opts, ans: s.ans, uzun: true,
    why: x[0] + ' ' + x[1] + '. Örnek: ' + x[2] };
});
turEkle('t4Yazim', 'T.4.4.8', function (r) {
  const x = r.pick(T4_YAZIM);
  const yan = tekilAl(r.shuffle(T4_YAZIM.filter(function (y) { return y[0] !== x[0]; })).map(function (y) { return y[1]; }), 3);
  const s = secenekKur(r, x[0], yan);
  return { q: 'Hangisi doğru yazılmıştır?', gk: 't4yz|' + x[0], opts: s.opts, ans: s.ans,
    why: '"' + x[0] + '" doğru yazılıştır; "' + x[1] + '" yanlıştır.' };
});
turEkle('t4EsSesli', 'T.4.3.5', function (r) {
  const x = r.pick(T4_ESSESLI), anlamlar = [x[1], x[2]].concat(x[3] ? [x[3]] : []);
  const dogru = r.pick(anlamlar);
  const baska = []; T4_ESSESLI.forEach(function (e) { if (e[0] !== x[0]) { baska.push(e[1]); baska.push(e[2]); } });
  const s = secenekKur(r, dogru, tekilAl(r.shuffle(baska), 3));
  return { q: '"' + x[0] + '" sözcüğünün anlamlarından biri hangisidir?', gk: 't4es|' + x[0] + '|' + dogru, opts: s.opts, ans: s.ans,
    why: '"' + x[0] + '" sözcüğü yazılışı aynı, anlamı farklı bir sözcüktür: ' + anlamlar.join(', ') + '. Bunlara sesteş (eş sesli) sözcük denir.' };
});
soruDogruYanlis('t4Dy2', 'T.4.3.5', 'Sözcükte anlam ve yazım',
  ['Eş anlamlı sözcükler aynı anlama gelir.', 'Zıt anlamlı sözcükler birbirinin karşıtıdır.',
   'Sesteş sözcüklerin yazılışı aynı, anlamı farklıdır.', 'Deyimler kalıplaşmış söz öbekleridir.',
   'Atasözleri öğüt verir.', 'Soru cümlesinin sonuna soru işareti konur.',
   'Özel adlara gelen ekler kesme işaretiyle ayrılır.', '"Herkes" sözcüğü böyle yazılır.'],
  [['"Yanlız" doğru yazılıştır.', 'Doğrusu "yalnız"dır.'],
   ['"Herşey" bitişik yazılır.', '"Her şey" ayrı yazılır.'],
   ['Deyimler her zaman öğüt verir.', 'Öğüt veren atasözleridir; deyimler durum anlatır.'],
   ['Virgül cümlenin sonuna konur.', 'Cümlenin sonuna nokta konur; virgül cümle içinde ayırır.'],
   ['Eş anlamlı sözcükler birbirinin karşıtıdır.', 'Karşıt olanlar zıt anlamlı sözcüklerdir.']]);

konu({ id: 't4-3-1', sinif: 4, ders: 'tur', birim: 2, ad: 'Eş ve zıt anlamlı sözcükler', cikti: 'T.4.3.5',
  bolumler: ['Eş anlamlı', 'Zıt anlamlı', 'Ayırt edelim'],
  turler: ['t4EsAnlam', 't4ZitAnlam', 't4Dy2'], bolumTur: [['t4EsAnlam'], ['t4ZitAnlam'], ['t4EsAnlam', 't4ZitAnlam', 't4Dy2']],
  sahneler: [
    sResim(0, 'Eş anlamlı', [
      ['Merhaba! Aynı anlama gelen sözcüklere eş anlamlı denir.', '🤝', 'Eş anlamlı', 'Aynı anlam'],
      ['"Ak" ile "beyaz" aynı şeydir.', '⬜', 'ak = beyaz', 'Renk'],
      ['"Konuk" ile "misafir" aynıdır.', '🏠', 'konuk = misafir', 'Gelen kişi'],
      ['"Okul" ile "mektep" aynıdır.', '🏫', 'okul = mektep', 'Eğitim yeri']
    ], ['Eş anlamlı sözcükler aynı anlama gelir.', 'Eş anlamlı']),
    sResim(1, 'Zıt anlamlı', [
      ['Birbirinin karşıtı olan sözcüklere zıt anlamlı denir.', '↔️', 'Zıt anlamlı', 'Karşıt'],
      ['"Uzun" ile "kısa" karşıttır.', '📏', 'uzun ↔ kısa', 'Boy'],
      ['"Sıcak" ile "soğuk" karşıttır.', '🌡️', 'sıcak ↔ soğuk', 'Isı'],
      ['"Gitmek" ile "gelmek" karşıttır.', '🚶', 'gitmek ↔ gelmek', 'Yön']
    ], ['Zıt anlamlı sözcükler birbirinin karşıtıdır.', 'Zıt anlamlı']),
    sIki(2, 'Eş mi, zıt mı?', 'Eş anlamlı', 'Zıt anlamlı', [
      ['Sözcük çiftlerini ayıralım.', null, null, 'Eş / zıt'],
      ['yanıt \u2013 cevap.', 0, 'yanıt-cevap'],
      ['açık \u2013 kapalı.', 1, 'açık-kapalı'],
      ['kent \u2013 şehir.', 0, 'kent-şehir'],
      ['dolu \u2013 boş.', 1, 'dolu-boş'],
      ['yaşam \u2013 hayat.', 0, 'yaşam-hayat'],
      ['erken \u2013 geç.', 1, 'erken-geç']
    ], ['Eş anlamlılar aynı, zıt anlamlılar karşıt anlamı taşır.', 'Eş · zıt'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(T4_ESANLAM).slice(0, 3).forEach(function (x) { l.push({ ad: x[0] + ' \u2013 ' + x[1], grup: 0, neden: '"' + x[0] + '" ile "' + x[1] + '" aynı anlama gelir.' }); });
      r.shuffle(T4_ZITANLAM).slice(0, 3).forEach(function (x) { l.push({ ad: x[0] + ' \u2013 ' + x[1], grup: 1, neden: '"' + x[0] + '" ile "' + x[1] + '" birbirinin karşıtıdır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Sözcük çiftlerini türüne göre ayır.', gruplar: ['Eş anlamlı', 'Zıt anlamlı'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Eş anlamlı', 'Zıt anlamlı'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Eş anlamlı', 'Zıt anlamlı'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 't4-3-2', sinif: 4, ders: 'tur', birim: 2, ad: 'Deyimler ve atasözleri', cikti: 'T.4.3.9',
  bolumler: ['Deyimler', 'Atasözleri', 'Farkı nedir?'],
  turler: ['t4Deyim2', 't4Atasozu2', 't4Dy2'], bolumTur: [['t4Deyim2'], ['t4Atasozu2'], ['t4Deyim2', 't4Atasozu2', 't4Dy2']],
  sahneler: [
    sResim(0, 'Deyimler', [
      ['Deyimler kalıplaşmış söz öbekleridir.', '💬', 'Deyim', 'Kalıp söz'],
      ['"Göz atmak" kısaca bakmak demektir.', '👀', 'göz atmak', 'Kısaca bakmak'],
      ['"Kulak kesilmek" dikkatle dinlemektir.', '👂', 'kulak kesilmek', 'Dikkatle dinlemek'],
      ['Deyimler gerçek anlamından uzaklaşır.', '🎭', 'Mecaz', 'Gerçek değil']
    ], ['Deyimler kalıplaşmış, mecazlı söz öbekleridir.', 'Deyimler']),
    sResim(1, 'Atasözleri', [
      ['Atasözleri atalarımızdan kalan öğütlerdir.', '📜', 'Atasözü', 'Öğüt'],
      ['"Damlaya damlaya göl olur."', '💧', 'Birikim', 'Küçükten büyüğe'],
      ['"Ağaç yaşken eğilir."', '🌱', 'Eğitim', 'Küçük yaşta'],
      ['"Bir elin nesi var, iki elin sesi var."', '🤝', 'Birlik', 'Dayanışma']
    ], ['Atasözleri öğüt verir ve toplumun deneyimini taşır.', 'Atasözleri']),
    sIki(2, 'Deyim mi, atasözü mü?', 'Deyim', 'Atasözü', [
      ['Sözleri ayıralım.', null, null, 'Deyim / atasözü'],
      ['Göz atmak.', 0, 'Göz atmak'],
      ['Damlaya damlaya göl olur.', 1, 'Damlaya damlaya'],
      ['Kolları sıvamak.', 0, 'Kolları sıvamak'],
      ['Ağaç yaşken eğilir.', 1, 'Ağaç yaşken'],
      ['Dört gözle beklemek.', 0, 'Dört gözle'],
      ['Acele işe şeytan karışır.', 1, 'Acele işe']
    ], ['Deyim durum anlatır, atasözü öğüt verir.', 'Deyim · atasözü'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(T4_DEYIM).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: '"' + x[0] + '" bir deyimdir: ' + x[1] + '.' }); });
      r.shuffle(T4_ATASOZU).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: '"' + x[0] + '" bir atasözüdür: ' + x[1] }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Sözleri deyim ve atasözü olarak ayır.', gruplar: ['Deyim', 'Atasözü'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Deyim', 'Atasözü'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Deyim', 'Atasözü'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 't4-4-5', sinif: 4, ders: 'tur', birim: 3, ad: 'Noktalama işaretleri', cikti: 'T.4.4.9',
  bolumler: ['Cümle sonu işaretleri', 'Cümle içi işaretler', 'Kesme işareti'],
  turler: ['t4Noktalama', 't4Dy2'], bolumTur: [['t4Noktalama'], ['t4Noktalama'], ['t4Noktalama', 't4Dy2']],
  sahneler: [
    sResim(0, 'Cümle sonu işaretleri', [
      ['Tamamlanmış cümlenin sonuna nokta konur.', '.', 'Nokta', 'Okula gittim.'],
      ['Soru cümlesinin sonuna soru işareti konur.', '?', 'Soru işareti', 'Nereye gidiyorsun?'],
      ['Sevinç ve seslenme ünlem ister.', '!', 'Ünlem', 'Ne güzel bir gün!'],
      ['Her cümle bir işaretle biter.', '✅', 'Kural', 'Cümle sonu']
    ], ['Cümleler nokta, soru işareti ya da ünlemle biter.', 'Cümle sonu']),
    sResim(1, 'Cümle içi işaretler', [
      ['Virgül eş görevli sözcükleri ayırır.', ',', 'Virgül', 'Elma, armut, kiraz'],
      ['İki nokta açıklama öncesinde kullanılır.', ':', 'İki nokta', 'Şunları aldım:'],
      ['Tırnak işareti başkasının sözünü gösterir.', '"', 'Tırnak', '"Sessiz olun." dedi'],
      ['Noktalı virgül bağlı cümleleri ayırır.', ';', 'Noktalı virgül', 'Çok çalıştı; başardı.']
    ], ['Cümle içindeki duraklamalar işaretlerle gösterilir.', 'Cümle içi']),
    sSira(2, 'Kesme işareti', [
      ['Özel adı yaz: Ankara.', '1️⃣', 'Özel ad', 'Ankara'],
      ['Gelen eki bul: -ya.', '2️⃣', 'Ek', '-ya'],
      ['Araya kesme işareti koy.', '3️⃣', 'Kesme', '\u2019'],
      ['Sonuç: Ankara\u2019ya.', '4️⃣', 'Yazılış', 'Ankara\u2019ya']
    ], ['Özel adlara gelen çekim ekleri kesme işaretiyle ayrılır.', 'Kesme işareti'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle([['nokta (.)', 'cümle sonu'], ['soru işareti (?)', 'cümle sonu'], ['ünlem (!)', 'cümle sonu']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: x[0] + ' cümlenin sonunda kullanılır.' }); });
      r.shuffle([['virgül (,)', 'cümle içi'], ['iki nokta (:)', 'cümle içi'], ['noktalı virgül (;)', 'cümle içi'], ['tırnak işareti (" ")', 'cümle içi']]).slice(0, 3)
        .forEach(function (x) { l.push({ ad: x[0], grup: 1, neden: x[0] + ' cümlenin içinde kullanılır.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Noktalama işaretlerini kullanıldıkları yere göre ayır.', gruplar: ['Cümle sonunda', 'Cümle içinde'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Cümle sonunda', 'Cümle içinde'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Cümle sonunda', 'Cümle içinde'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 't4-4-6', sinif: 4, ders: 'tur', birim: 3, ad: 'Yazım kuralları ve sesteş sözcükler', cikti: 'T.4.4.8',
  bolumler: ['Sık yapılan yazım yanlışları', 'Ayrı mı, bitişik mi?', 'Sesteş sözcükler'],
  turler: ['t4Yazim', 't4EsSesli', 't4Dy2'], bolumTur: [['t4Yazim'], ['t4Yazim'], ['t4EsSesli', 't4Dy2']],
  sahneler: [
    sResim(0, 'Sık yapılan yazım yanlışları', [
      ['"Herkes" böyle yazılır, "herkez" yanlıştır.', '✍️', 'herkes', 'Doğru'],
      ['"Yalnız" böyle yazılır, "yanlız" yanlıştır.', '✍️', 'yalnız', 'Doğru'],
      ['"Şoför" böyle yazılır, "şöför" yanlıştır.', '🚗', 'şoför', 'Doğru'],
      ['"Sürpriz" böyle yazılır, "süpriz" yanlıştır.', '🎁', 'sürpriz', 'Doğru']
    ], ['Bazı sözcükler sıkça yanlış yazılır; doğrusunu öğrenmeliyiz.', 'Yazım yanlışları']),
    sIki(1, 'Ayrı mı, bitişik mi?', 'Bitişik', 'Ayrı', [
      ['Sözcükleri ayıralım.', null, null, 'Bitişik / ayrı'],
      ['hiçbir.', 0, 'hiçbir'],
      ['her şey.', 1, 'her şey'],
      ['birçok.', 0, 'birçok'],
      ['bir gün.', 1, 'bir gün'],
      ['herhangi.', 0, 'herhangi'],
      ['çok şey.', 1, 'çok şey']
    ], ['Bazı sözcükler bitişik, bazıları ayrı yazılır.', 'Bitişik · ayrı']),
    sResim(2, 'Sesteş sözcükler', [
      ['Yazılışı aynı, anlamı farklı sözcüklere sesteş denir.', '🔁', 'Sesteş', 'Aynı yazılış'],
      ['"Yüz" hem sayı hem surattır.', '💯', 'yüz', 'Sayı · surat'],
      ['"Gül" hem çiçek hem gülmektir.', '🌹', 'gül', 'Çiçek · eylem'],
      ['Anlamını cümleden anlarız.', '🔍', 'Bağlam', 'Cümleden']
    ], ['Sesteş sözcüklerin anlamı cümleden anlaşılır.', 'Sesteş sözcükler'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      r.shuffle(T4_YAZIM).slice(0, 3).forEach(function (x) { l.push({ ad: x[0], grup: 0, neden: '"' + x[0] + '" doğru yazılıştır.' }); });
      r.shuffle(T4_YAZIM).slice(0, 3).forEach(function (x) { l.push({ ad: x[1], grup: 1, neden: '"' + x[1] + '" yanlıştır; doğrusu "' + x[0] + '".' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Yazılışları doğru ve yanlış olarak ayır.', gruplar: ['Doğru', 'Yanlış'], genis: true, ogeler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', gruplar: ['Doğru', 'Yanlış'], genis: true, ogeler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', gruplar: ['Doğru', 'Yanlış'], genis: true, ogeler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});
