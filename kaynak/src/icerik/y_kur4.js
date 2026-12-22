/* ===== 4. sınıf Kur'an Okuma · eksik tecvid konuları =====
   Kaynak çerçeve: MEB'in 5. sınıf Kur'an-ı Kerim programındaki "okunuşla ilgili özel durumlar" (elif-lâm takısı, med çeşitleri, dik üstün,
   sûre başındaki harfler). MEB'de 3-4. sınıf için ayrı bir Kur'an programı yoktur; bu konular uygulamanın 4. sınıf düzeyine uyarlanmıştır.
   Örnek kelimeler ve okunuşlar uygulamadaki sûre verisinden (src/icerik/k4_namaz.js ve kuran/ayet) alınmıştır; yeni Arapça metin uydurulmamıştır.
   Soru metinlerinde Arap harfi yoktur: soru sesli okunduğunda cevabın sızmaması için. */

/* ---------- k4-14-1 Elif-lâm takısı: güneş ve ay harfleri ---------- */
soruListe('k4Elam', 'Tecvid', [
  ['Şems kelimesine elif-lâm takısı gelince nasıl okunur?', 'Eş-şems', ['El-şems', 'Es-şems', 'Ez-şems'], 'Şın bir güneş harfidir; lâm okunmaz, şın şeddeli okunur: “Eş-şems”.'],
  ['Kamer kelimesine elif-lâm takısı gelince nasıl okunur?', 'El-kamer', ['Ek-kamer', 'Er-kamer', 'Eş-kamer'], 'Kaf bir ay harfidir; lâm okunur: “El-kamer”.'],
  ['Ay harflerinin sayısı kaçtır?', '14', ['10', '12', '28'], 'Ay harfi 14 tanedir; güneş harfi de 14 tanedir.'],
  ['Güneş harfinden önce elif-lâm takısı nasıl okunur?', 'Lâm okunmaz; harf şeddeli okunur', ['Lâm her zaman okunur', 'Güneş harfi hiç okunmaz', 'Elif ve lâm iki kez okunur'], 'Güneş harfinden önce lâm okunmaz; güneş harfi şeddeli okunur.'],
  ['Hangisi güneş harfidir?', 'Sin', ['Be', 'Cim', 'Mim'], 'Sin güneş harfidir; be, cim ve mim ay harfleridir.'],
  ['Hangisi ay harfidir?', 'Kaf', ['Ra', 'Şın', 'Nun'], 'Kaf ay harfidir; ra, şın ve nun güneş harfleridir.'],
  ['“Er-rahmân” kelimesinde lâm neden okunmaz?', 'Ra bir güneş harfidir', ['Ra bir ay harfidir', 'Kelime çok kısadır', 'Kelimede cezm vardır'], 'Ra güneş harfi olduğu için lâm okunmaz; ra şeddeli okunur.'],
  ['“El-hamd” kelimesinde lâm neden okunur?', 'Ha bir ay harfidir', ['Ha bir güneş harfidir', 'Kelime cümlenin başındadır', 'Kelimede şedde vardır'], 'Ha ay harfi olduğu için lâm okunur: “el-hamd”.'],
  ['“En-nâs” kelimesinde hangi harf şeddeli okunur?', 'Nun', ['Elif', 'Lâm', 'Sin'], 'Nun güneş harfidir; lâm okunmaz, nun şeddeli okunur: “en-nâs”.'],
]);

kKonu('k4-14-1', 4, 'kur', 1, 'Elif-lâm takısı: güneş ve ay harfleri', 'Tecvid', ['k4Elam'], [
  ['Elif-lâm takısı', [
    ['Arapçada bazı kelimelerin başında “ال” takısı bulunur.', 'Takı'],
    ['Bu takıya elif-lâm takısı denir.', 'Elif-lâm'],
    ['Takı “el” sesiyle başlar.', 'El'],
    ['Takıdan sonra gelen harfe bakarız.', 'Sonraki harf'],
    ['Harfler ay ve güneş harfleri diye ikiye ayrılır.', 'İki grup'],
  ], ['Takıdan sonraki harfe göre okuruz.', 'Takı']],
  ['Ay harfleri', [
    ['Ay harfi 14 tanedir.', '14 harf'],
    ['Elif, be, cim, ha, hı, ayın, gayın.', 'İlk yedi'],
    ['Fe, kaf, kef, mim, vav, he, ye.', 'Son yedi'],
    ['Ay harfinden önce lâm okunur.', 'Lâm okunur'],
    ['“الْقَمَرُ” kelimesi “el-kamer” diye okunur.', 'El-kamer'],
  ], ['Ay harfinden önce lâm okunur.', 'Ay harfi']],
  ['Güneş harfleri', [
    ['Güneş harfi de 14 tanedir.', '14 harf'],
    ['Te, se, dal, zel, ra, ze, sin.', 'İlk yedi'],
    ['Şın, sad, dad, tı, zı, lâm, nun.', 'Son yedi'],
    ['Güneş harfinden önce lâm okunmaz.', 'Lâm okunmaz'],
    ['Güneş harfi şeddeli okunur: “الشَّمْسُ” kelimesi “eş-şems”tir.', 'Eş-şems'],
  ], ['Güneş harfi şeddeli okunur.', 'Güneş harfi']],
]);

/* ---------- k4-14-2 Med çeşitleri: muttasıl ve munfasıl ---------- */
soruListe('k4MedCesit', 'Tecvid', [
  ['Med harfi ile hemze aynı kelimede ise bu med hangisidir?', 'Muttasıl', ['Munfasıl', 'Tabii', 'Kısa'], 'Med harfi ile hemze aynı kelimede ise bu med muttasıldır.'],
  ['Med harfi bir kelimenin sonunda, hemze sonraki kelimenin başında ise bu med hangisidir?', 'Munfasıl', ['Muttasıl', 'Tabii', 'Kısa'], 'Med harfi ile hemze ayrı kelimelerdeyse bu med munfasıldır.'],
  ['“Câe” kelimesindeki med hangisidir?', 'Muttasıl', ['Munfasıl', 'Tabii', 'Kısa'], '“Câe” kelimesinde med harfi ve hemze aynı kelimededir; bu yüzden muttasıldır.'],
  ['“İnnâ a’taynâke” ifadesindeki med hangisidir?', 'Munfasıl', ['Muttasıl', 'Tabii', 'Kısa'], '“İnnâ” kelimesinin sonundaki med harfinden sonra hemze sonraki kelimede gelir; bu yüzden munfasıldır.'],
  ['Muttasıl ne demektir?', 'Bitişik', ['Ayrık', 'Kısa', 'Kalın'], 'Muttasıl, bitişik demektir.'],
  ['Munfasıl ne demektir?', 'Ayrık', ['Bitişik', 'Uzun', 'İnce'], 'Munfasıl, ayrık demektir.'],
  ['Muttasıl ve munfasıl med, tabii medden nasıl okunur?', 'Daha uzun', ['Daha kısa', 'Aynı uzunlukta', 'Hiç uzatılmadan'], 'Muttasıl ve munfasıl med, tabii medden daha uzun okunur.'],
  ['Muttasıl ve munfasıl medlerin ortak sebebi nedir?', 'Med harfinden sonra hemze gelmesi', ['Med harfinden sonra şedde gelmesi', 'Med harfinden önce üstün gelmesi', 'Kelimenin sonunda cezm olması'], 'Her iki medde de med harfinden sonra hemze gelir.'],
]);

kKonu('k4-14-2', 4, 'kur', 1, 'Med çeşitleri: muttasıl ve munfasıl', 'Tecvid', ['k4MedCesit'], [
  ['Med ve hemze', [
    ['Med, sesi uzatarak okumaktır.', 'Med'],
    ['Med harfleri elif, vav ve ye’dir.', 'Med harfleri'],
    ['Sadece uzatma yapana tabii med denir.', 'Tabii med'],
    ['Med harfinden sonra hemze gelebilir.', 'Hemze'],
    ['O zaman uzatma tabii medden daha uzun olur.', 'Daha uzun'],
  ], ['Hemze med harfini uzatır.', 'Med ve hemze']],
  ['Muttasıl med', [
    ['Muttasıl, bitişik demektir.', 'Muttasıl'],
    ['Med harfi ve hemze aynı kelimededir.', 'Aynı kelime'],
    ['“جَاءَ” kelimesi böyledir; “câe” diye okunur.', 'Câe'],
    ['“السَّمَاءِ” kelimesi de böyledir; “es-semâi” diye okunur.', 'Es-semâi'],
    ['Tabii medden daha uzun okunur.', 'Uzun'],
  ], ['Muttasıl medde med harfi ve hemze bitişiktir.', 'Muttasıl']],
  ['Munfasıl med', [
    ['Munfasıl, ayrık demektir.', 'Munfasıl'],
    ['Med harfi bir kelimenin sonundadır.', 'Kelime sonu'],
    ['Hemze sonraki kelimenin başındadır.', 'Hemze sonra'],
    ['“إِنَّا أَعْطَيْنَاكَ” ifadesi “innâ a’taynâke” diye okunur.', 'İnnâ a’taynâke'],
    ['Bu med de tabii medden daha uzun okunur.', 'Uzun'],
  ], ['Munfasıl medde med harfi ve hemze ayrı kelimelerdedir.', 'Munfasıl']],
]);

/* ---------- k4-14-3 Dik üstün ---------- */
soruListe('k4DikUstun', 'Tecvid', [
  ['Dik üstün ne işe yarar?', 'Elif yazılmadan sesi uzatır', ['Harfi şeddeli okutur', 'Sesi keser', 'Harfin okunmamasını sağlar'], 'Dik üstün, elif yazılmadan sesi uzatır.'],
  ['Dik üstünün uzatması hangi harfin uzatmasına benzer?', 'Elif', ['Be', 'Kaf', 'Lâm'], 'Dik üstün, elifin yaptığı uzatmayı yapar.'],
  ['Dik üstün harfin neresine konur?', 'Üstüne', ['Altına', 'Önüne', 'İçine'], 'Dik üstün, harfin üstüne konan küçük dik bir çizgidir.'],
  ['“Hâzâ” kelimesinde ilk hecenin sesi nasıl okunur?', 'Uzun', ['Kısa', 'Kesik', 'Okunmaz'], '“Hâzâ” kelimesinde dik üstün olduğu için ilk hece uzun okunur.'],
  ['“Zâlike” kelimesinde dik üstün hangi sesi uzatır?', 'Zel harfinin sesini', ['Lâm harfinin sesini', 'Kef harfinin sesini', 'Kelimenin sonunu'], '“Zâlike” kelimesinde dik üstün zel harfinin sesini uzatır.'],
  ['Dik üstünlü kelimelerde ses nasıl okunur?', 'Elifli gibi uzun', ['Hiç okunmaz', 'Şeddeli', 'Cezmli'], 'Dik üstünlü kelimeler elifli gibi uzatılarak okunur.'],
]);

kKonu('k4-14-3', 4, 'kur', 1, 'Dik üstün: elifsiz uzatma', 'Tecvid', ['k4DikUstun'], [
  ['Dik üstün nedir?', [
    ['Bazı harflerin üstünde küçük dik bir çizgi görürüz.', 'Dik çizgi'],
    ['Bu işarete dik üstün denir.', 'Dik üstün'],
    ['Dik üstün, elif gibi uzatma yapar.', 'Uzatma'],
    ['Ama kelimede elif yazılmamıştır.', 'Elifsiz'],
    ['Elif görmesek de sesi uzatırız.', 'Uzat'],
  ], ['Dik üstün elif yazılmadan sesi uzatır.', 'Dik üstün']],
  ['Örnekler', [
    ['“هَٰذَا” kelimesi “hâzâ” diye okunur.', 'Hâzâ'],
    ['“ذَٰلِكَ” kelimesi “zâlike” diye okunur.', 'Zâlike'],
    ['“إِلَٰهَ” kelimesi “ilâhe” diye okunur.', 'İlâhe'],
    ['“الرَّحْمَٰنِ” kelimesi “er-rahmâni” diye okunur.', 'Er-rahmâni'],
    ['Dik üstünlü harfin sesi uzun okunur.', 'Uzun ses'],
  ], ['Dik üstünlü harf uzun okunur.', 'Örnekler']],
  ['Vav ve ye üstünde', [
    ['Dik üstün bazen vav ya da ye harfinin üstünde bulunur.', 'Vav, ye'],
    ['Bu durumda da elif sesi çıkar.', 'Elif sesi'],
    ['“الصَّلَوٰةَ” kelimesi “es-salâte” diye okunur.', 'Es-salâte'],
    ['Dik üstünü görünce uzatmayı unutmayız.', 'Hatırlama'],
    ['Okurken harflerin üstüne dikkat ederiz.', 'Dikkat'],
  ], ['Dik üstünü görünce uzatırız.', 'Dik üstün']],
]);

/* ---------- k4-14-4 Sûre başındaki harfler ---------- */
soruListe('k4Mukattaa', 'Tecvid', [
  ['Sûre başlarındaki ayrı ayrı okunan harflere ne denir?', 'Hurûf-ı mukattaa', ['Esmâ-i Hüsnâ', 'Vakıf işareti', 'Tenvin'], 'Sûre başlarındaki ayrı harflere hurûf-ı mukattaa denir.'],
  ['Bakara Sûresi’nin ilk âyeti nasıl okunur?', 'Elif-lâm-mîm', ['Elif-lâm-râ', 'Elif-mîm-lâm', 'Kâf-hâ-yâ'], 'Bakara Sûresi’nin başında “Elif-lâm-mîm” harfleri vardır.'],
  ['Bu harfler nasıl okunur?', 'Harf adlarıyla tek tek', ['Birleştirilerek bir kelime gibi', 'Hiç okunmaz', 'Türkçe karşılıklarıyla'], 'Bu harfler birleştirilmeden, harf adlarıyla tek tek okunur.'],
  ['Kaç sûrenin başında hurûf-ı mukattaa vardır?', '29', ['10', '50', '114'], 'Hurûf-ı mukattaa 29 sûrenin başında bulunur.'],
  ['Yâsîn Sûresi’nin başındaki harfler nasıl okunur?', 'Yâ-sîn', ['Tâ-hâ', 'Hâ-mîm', 'Kâf-hâ'], 'Yâsîn Sûresi’nin başında “Yâ-sîn” harfleri vardır.'],
  ['Kâf Sûresi’nin başındaki harf nasıl okunur?', 'Kâf', ['Nûn', 'Sâd', 'Elif'], 'Kâf Sûresi “Kâf” harfiyle başlar.'],
  ['Nûn harfiyle başlayan sûre hangisidir?', 'Kalem Sûresi', ['Fâtiha Sûresi', 'Nâs Sûresi', 'Kevser Sûresi'], 'Kalem Sûresi “Nûn” harfiyle başlar.'],
]);

kKonu('k4-14-4', 4, 'kur', 1, 'Sûre başındaki harfler', 'Tecvid', ['k4Mukattaa'], [
  ['Ayrı harfler', [
    ['Bazı sûrelerin başında tek tek okunan harfler vardır.', 'Ayrı harf'],
    ['Bunlara hurûf-ı mukattaa denir.', 'Hurûf-ı mukattaa'],
    ['Mukattaa, ayrı ayrı demektir.', 'Mukattaa'],
    ['29 sûrenin başında bulunur.', '29 sûre'],
    ['Harfler birleştirilmeden okunur.', 'Tek tek'],
  ], ['Sûre başındaki harfler tek tek okunur.', 'Hurûf-ı mukattaa']],
  ['Nasıl okuruz?', [
    ['Harfleri adlarıyla okuruz.', 'Harf adı'],
    ['“الم” harfleri “elif-lâm-mîm” diye okunur.', 'Elif-lâm-mîm'],
    ['“يس” harfleri “yâ-sîn” diye okunur.', 'Yâ-sîn'],
    ['“حم” harfleri “hâ-mîm” diye okunur.', 'Hâ-mîm'],
    ['Okurken harflerin adlarını doğru söyleriz.', 'Doğru ad'],
  ], ['Harfler adlarıyla okunur.', 'Okuma']],
  ['Hangi sûrelerde?', [
    ['Bakara Sûresi “elif-lâm-mîm” ile başlar.', 'Bakara'],
    ['Yâsîn Sûresi “yâ-sîn” ile başlar.', 'Yâsîn'],
    ['Kâf Sûresi “kâf” ile başlar.', 'Kâf'],
    ['Kalem Sûresi “nûn” ile başlar.', 'Kalem'],
    ['Âlimler bu harfler hakkında farklı yorumlar yapmıştır.', 'Yorumlar'],
  ], ['Bu harfleri adlarıyla okuruz.', 'Harf adları']],
]);

Object.assign(ANLATIM_EK, {
  'k4-14-1': [
    ["Arapçada bazı kelimelerin başında “el” diye okunan bir takı bulunur. Bu takıya elif-lâm takısı denir. Kur’an’da çok sık karşımıza çıkar. Takıdan sonra gelen harfe göre lâm bazen okunur, bazen okunmaz. Bu bölümde bunu öğreneceğiz.", "Elif-lâm takısı “el” diye başlar."],
    ["Takıdan sonra gelen harfe bakarız. Arap harfleri iki gruba ayrılır: ay harfleri ve güneş harfleri. Ay harfi 14 tanedir, güneş harfi de 14 tanedir. İkisi birlikte 28 harfi oluşturur. Hangi gruptan olduğuna göre takıyı okuruz.", "Ay harfi 14, güneş harfi 14 tanedir.", "Ay harflerinin sayısı kaçtır?", "14", ["10", "12", "28"]],
    ["Ay harfleri şunlardır: elif, be, cim, ha, hı, ayın, gayın, fe, kaf, kef, mim, vav, he ve ye. Ay harfinden önce lâm okunur. Takı “el” diye okunur ve ay harfi normal seslendirilir.", "Ay harfinden önce lâm okunur."],
    ["Örnek: Kamer kelimesine elif-lâm takısı gelince “el-kamer” diye okunur. Kaf bir ay harfidir; bu yüzden lâm okunur. “El-hamd” de böyledir. Ha bir ay harfidir ve lâm okunur. Fâtiha’daki “el-hamdü” kelimesini hatırlayalım.", "Kamer: el-kamer. Hamd: el-hamd.", "Kamer kelimesine elif-lâm takısı gelince nasıl okunur?", "El-kamer", ["Ek-kamer", "Er-kamer", "Eş-kamer"]],
    ["Güneş harfleri de şunlardır: te, se, dal, zel, ra, ze, sin, şın, sad, dad, tı, zı, lâm ve nun. Güneş harfinden önce lâm okunmaz. Lâm okunmayınca güneş harfi şeddeli okunur. Yani harf iki kez okunuyor gibi güçlenir.", "Güneş harfinden önce lâm okunmaz; harf şeddeli okunur."],
    ["Örnek: Şems kelimesine elif-lâm takısı gelince “eş-şems” diye okunur. Şın bir güneş harfidir; lâm okunmaz, şın şeddeli okunur. “Er-rahmân” kelimesinde lâm okunmaz; çünkü ra bir güneş harfidir ve şeddeli okunur. “En-nâs” kelimesinde nun güneş harfi olduğu için şeddeli okunur.", "Şems: eş-şems. Rahmân: er-rahmân. Nâs: en-nâs.", "Şems kelimesine elif-lâm takısı gelince nasıl okunur?", "Eş-şems", ["El-şems", "Es-şems", "Ez-şems"]],
    ["Kur’an’da takıyı doğru okumak çok önemlidir. Besmele’de “er-rahmân” ve “er-rahîm” kelimelerinde ra güneş harfidir; bu yüzden lâm okunmaz. “Yevmid-dîn” ifadesinde de dal güneş harfidir ve şeddeli okunur. Böylece bir kelimeye bakarak takının nasıl okunacağını anlarız.", "Önce takıdan sonraki harfe bakarız."],
    ["Özetleyelim: Elif-lâm takısı “el” diye başlar. Takıdan sonra ay harfi gelirse lâm okunur. Güneş harfi gelirse lâm okunmaz ve güneş harfi şeddeli okunur. Ay harfi 14, güneş harfi 14 tanedir.", "Ay harfinde lâm okunur; güneş harfinde okunmaz."]
  ],
  'k4-14-2': [
    ["Med, sesi uzatarak okumaktır. Med harfleri elif, vav ve ye’dir. Daha önce yalnızca uzatma yapan tabii medi öğrendik. Bu bölümde med harfinden sonra hemze gelirse nasıl bir uzatma yapıldığını öğreneceğiz.", "Hemze med harfini uzatır."],
    ["Med harfinden sonra hemze geldiğinde uzatma tabii medden daha uzun olur. Hemzenin yeri iki türlü olabilir: ya aynı kelimede ya da sonraki kelimede. Buna göre iki medd öğreneceğiz: muttasıl ve munfasıl.", "Hemzenin yerine göre iki med vardır."],
    ["Muttasıl, bitişik demektir. Med harfi ve hemze aynı kelimededir. Bu med tabii medden daha uzun okunur. Örneğin Nasr Sûresi’ndeki “câe” kelimesinde elif ve hemze aynı kelimededir.", "Muttasıl bitişik demektir.", "Muttasıl ne demektir?", "Bitişik", ["Ayrık", "Kısa", "Kalın"]],
    ["Başka bir örnek “es-semâi” kelimesidir. Burada da med harfi elif ve hemze aynı kelimededir. Bu yüzden bu med de muttasıldır. Muttasıl medde uzatmayı kelimeyi okurken hissederiz.", "Câe ve es-semâi muttasıl medlidir.", "“Câe” kelimesindeki med hangisidir?", "Muttasıl", ["Munfasıl", "Tabii", "Kısa"]],
    ["Munfasıl, ayrık demektir. Med harfi bir kelimenin sonundadır, hemze ise sonraki kelimenin başındadır. Bu med de tabii medden daha uzun okunur. Örneğin Kevser Sûresi’ndeki “innâ a’taynâke” ifadesinde “innâ” kelimesinin sonunda med harfi vardır; hemze sonraki kelimede gelir.", "Munfasıl ayrık demektir.", "Munfasıl ne demektir?", "Ayrık", ["Bitişik", "Uzun", "İnce"]],
    ["İkisini ayırt etmek için hemzenin yerine bakarız. Hemze med harfiyle aynı kelimede ise muttasıl; hemze sonraki kelimede ise munfasıldır. Aynı kelimede hemze varsa kelimeyi bitişik, ayrı kelimede varsa ayrık düşünebiliriz.", "Aynı kelimede muttasıl, ayrı kelimede munfasıl."],
    ["Her iki medde de ortak sebep, med harfinden sonra hemze gelmesidir. Muttasıl ve munfasıl med, tabii medden daha uzun okunur. Uzatma miktarını öğretmenimizden ve Kur’an Dinle bölümündeki kâriden dinleyerek öğreniriz.", "Muttasıl ve munfasıl med, tabii medden daha uzundur.", "Muttasıl ve munfasıl med, tabii medden nasıl okunur?", "Daha uzun", ["Daha kısa", "Aynı uzunlukta", "Hiç uzatılmadan"]],
    ["Özetleyelim: Med harfinden sonra hemze gelirse uzatma artar. Med harfi ve hemze aynı kelimedeyse muttasıl, ayrı kelimelerdeyse munfasıl denir. Muttasıl bitişik, munfasıl ayrık demektir.", "Muttasıl bitişik, munfasıl ayrıktır."]
  ],
  'k4-14-3': [
    ["Bazı kelimelerde harfin üstünde küçük dik bir çizgi görürüz. Bu işarete dik üstün denir. Dik üstün, elif yazılmadan sesi uzatır. Bu bölümde dik üstünün ne işe yaradığını öğreneceğiz.", "Dik üstün sesi uzatır."],
    ["Dik üstün, elifin yaptığı uzatmayı yapar. Ama kelimede ayrıca elif yazılmamıştır. Yani elif görmesek de dik üstünü görünce sesi uzatırız. Bu özellik Kur’an’da çok kullanılır.", "Dik üstün, elif yazılmadan sesi uzatır.", "Dik üstün ne işe yarar?", "Elif yazılmadan sesi uzatır", ["Harfi şeddeli okutur", "Sesi keser", "Harfin okunmamasını sağlar"]],
    ["Dik üstün harfin üstüne konan küçük dik bir çizgidir. Normal üstün yatık küçük bir çizgidir, dik üstün ise dik durur. İkisini karıştırmamak için çizginin yönüne dikkat ederiz.", "Dik üstün harfin üstündedir.", "Dik üstün harfin neresine konur?", "Üstüne", ["Altına", "Önüne", "İçine"]],
    ["“Hâzâ” kelimesinde ha harfinin üstünde dik üstün vardır; bu yüzden ilk hece uzun okunur. Sondaki “zâ” ise elifle yazıldığı için uzatılır. “Zâlike” kelimesinde de zel harfinin üstündeki dik üstün sesi uzatır. “İlâhe” kelimesinde lâm harfinin üstündeki dik üstün “lâ” diye uzun okutur.", "Hâzâ, zâlike ve ilâhe dik üstünlüdür.", "“Zâlike” kelimesinde dik üstün hangi sesi uzatır?", "Zel harfinin sesini", ["Lâm harfinin sesini", "Kef harfinin sesini", "Kelimenin sonunu"]],
    ["“Er-rahmâni” kelimesinde mim harfinin üstündeki dik üstün de “mâ” diye uzatmayı sağlar. Bu uzatma Besmele’de ve Fâtiha’da karşımıza çıkar. Dik üstünü görürsek “er-rahmân” kelimesini doğru okuruz.", "Er-rahmâni kelimesinde de dik üstün vardır."],
    ["Dik üstün bazen vav ya da ye harfinin üstünde bulunur. Bu durumda da elif sesi çıkar, yani sesi uzatırız. Örneğin “es-salâte” kelimesinde vav harfinin üstündeki dik üstün uzatma yapar.", "Vav ve ye üstündeki dik üstün de uzatır."],
    ["Okurken harflerin üstüne dikkat ederiz. Dik üstünü gördüğümüz yerde sesi uzatmayı unutmayız. Uzatma, kelimenin anlamını ve doğru okunuşunu etkiler. Öğretmenimizi dinleyerek kendimizi geliştirebiliriz.", "Dik üstünlü kelimelerde ses uzun okunur.", "Dik üstünlü kelimelerde ses nasıl okunur?", "Elifli gibi uzun", ["Hiç okunmaz", "Şeddeli", "Cezmli"]],
    ["Özetleyelim: Dik üstün, harfin üstündeki küçük dik çizgidir. Elif yazılmadan sesi uzatır. “Hâzâ”, “zâlike”, “ilâhe” ve “er-rahmâni” kelimelerinde bulunur. Vav ve ye harfinin üstünde de karşımıza çıkabilir.", "Dik üstünü görünce uzatırız."]
  ],
  'k4-14-4': [
    ["Bazı sûrelerin başında tek tek okunan harfler bulunur. Bunlara hurûf-ı mukattaa denir. Mukattaa, ayrı ayrı demektir. Bu bölümde bu harfleri nasıl okuyacağımızı öğreneceğiz.", "Hurûf-ı mukattaa ayrı ayrı harfler demektir.", "Sûre başlarındaki ayrı ayrı okunan harflere ne denir?", "Hurûf-ı mukattaa", ["Esmâ-i Hüsnâ", "Vakıf işareti", "Tenvin"]],
    ["Bu harfler 29 sûrenin başında bulunur. Her sûredeki harfler farklı olabilir. Bazı sûrelerde tek bir harf, bazılarında birkaç harf yer alır.", "29 sûrenin başında bulunur.", "Kaç sûrenin başında hurûf-ı mukattaa vardır?", "29", ["10", "50", "114"]],
    ["Bu harfler birleştirilmeden okunur. Harfleri adlarıyla tek tek söyleriz. Yani bir kelime gibi birleştirmeyiz. Harf adlarını daha önce elif-ba bölümünde öğrenmiştik.", "Harfler adlarıyla tek tek okunur.", "Bu harfler nasıl okunur?", "Harf adlarıyla tek tek", ["Birleştirilerek bir kelime gibi", "Hiç okunmaz", "Türkçe karşılıklarıyla"]],
    ["Bakara Sûresi’nin başındaki harfler elif, lâm ve mim harfleridir. Bunlar “elif-lâm-mîm” diye okunur. Mim harfinin adı uzun söylenir: “mîm”.", "Bakara: elif-lâm-mîm."],
    ["Yâsîn Sûresi’nin başındaki harfler ye ve sin’dir. Bunlar “yâ-sîn” diye okunur. Kâf Sûresi “kâf” harfiyle, Kalem Sûresi “nûn” harfiyle başlar. Her harf kendi adıyla okunur.", "Yâsîn: yâ-sîn. Kâf: kâf. Kalem: nûn."],
    ["Başka sûrelerde de bu harfler vardır. Örneğin “hâ-mîm” bazı sûrelerin başındadır, “tâ-hâ” da Tâhâ Sûresi’nin başındadır. Okurken harflerin adlarını doğru söylemeye dikkat ederiz.", "Hâ-mîm ve tâ-hâ da sûre başlarında bulunur."],
    ["Âlimler bu harfler hakkında farklı yorumlar yapmıştır. Biz onları harf adlarıyla okuruz. Okurken öğretmenimizi ve Kur’an Dinle bölümündeki kâriyi dinleyerek doğru telaffuz etmeyi öğreniriz.", "Âlimler bu harfler hakkında farklı yorumlar yapmıştır."],
    ["Özetleyelim: Bazı sûre başlarındaki harflere hurûf-ı mukattaa denir. 29 sûrede bulunur. Harfler birleştirilmeden, adlarıyla tek tek okunur. Bakara “elif-lâm-mîm”, Yâsîn “yâ-sîn” ile başlar.", "Hurûf-ı mukattaa harf adlarıyla tek tek okunur."]
  ]
});
