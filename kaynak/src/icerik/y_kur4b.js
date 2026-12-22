/* ===== 4. sınıf Kur'an Okuma · namaz ve Kur'an duaları (konular) =====
   Kaynak çerçeve: MEB'in 5. sınıf Kur'an-ı Kerim programında yer alan Sübhâneke, Rabbenâ âtinâ, Rabbic'alnî, Rabbenâğfir lî ve Ettehiyyâtü duaları
   (+ aynı veri dosyasında bulunan salavatlar). Arapça metin, okunuş ve anlamlar uygulamadaki doğrulanmış veriden alınmıştır
   (src/icerik/k4_namaz.js: NAMAZ_DUA; İbrahim 40. âyet: kuran/ayet verisi, Diyanet meali). Yeni Arapça metin ya da kaynak uydurulmamıştır.
   Soru metinlerinde Arap harfi yoktur: soru sesli okunduğunda cevabın sızmaması için. */

/* ---------- k4-14-5 Sübhâneke ---------- */
soruListe('k4Subhaneke', 'Dua', [
  ['Sübhâneke duası ne zaman okunur?', 'Namaza başlarken, tekbirden sonra', ['Namazın sonunda, selamdan sonra', 'Secdede, başı kaldırmadan önce', 'Son oturuşta, ettehiyyâtüden sonra'], 'Sübhâneke duası namaza başlarken, tekbirden sonra okunur.'],
  ['“Senden başka ilah yoktur.” anlamı hangi sözdedir?', 'Ve lâ ilâhe gayrük', ['Ve tebârekesmük', 'Ve teâlâ ceddük', 'Sübhânekellâhümme'], '“Ve lâ ilâhe gayrük” sözü “Senden başka ilah yoktur.” demektir.'],
  ['“Ve tebârekesmük ve teâlâ ceddük” sözünün anlamı nedir?', 'Senin adın mübarektir, şanın yücedir.', ['Seni her eksiklikten uzak tutarım.', 'Senden başka ilah yoktur.', 'Bizi ateş azabından koru.'], 'Bu söz “Senin adın mübarektir, şanın yücedir.” demektir.'],
  ['“Sübhânekellâhümme ve bihamdik” sözünün anlamı nedir?', 'Allah’ım! Seni her eksiklikten uzak tutarım, sana hamdederim.', ['Allah’ım! Bizi ateş azabından koru, bize iyilik ver.', 'Allah’ım! Beni, annemi ve babamı bağışla, bizi koru.', 'Allah’ım! Yalnız sana kulluk eder, senden yardım isteriz.'], 'Bu söz “Allah’ım! Seni her eksiklikten uzak tutarım, sana hamdederim.” demektir.'],
  ['İlah ne demektir?', 'Kendisine ibadet edilen', ['Çok bağışlayan', 'Her şeyi bilen', 'İyilik veren'], 'İlah, kendisine ibadet edilen demektir.'],
  ['Mübarek ne demektir?', 'Bereketli ve kutlu', ['Çok uzak', 'Çok küçük', 'Çok sessiz'], 'Mübarek, bereketli ve kutlu demektir.'],
  ['“Gayrük” sözü ne demektir?', 'Senden başka', ['Seninle birlikte', 'Senin gibi', 'Sana doğru'], '“Gayrük”, senden başka demektir.'],
]);

kKonu('k4-14-5', 4, 'kur', 4, 'Namaz duası: Sübhâneke', 'Dua', ['k4Subhaneke'], [
  ['Sübhâneke duası', [
    ['Sübhâneke, namazda okunan bir duadır.', 'Dua'],
    ['Namaza başlarken, tekbirden sonra okunur.', 'Ne zaman'],
    ['Üç kısa bölümden oluşur.', 'Üç bölüm'],
    ['“سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ” (Sübhânekellâhümme ve bihamdik)', 'Birinci bölüm'],
    ['Anlamı: Allah’ım! Seni her eksiklikten uzak tutarım, sana hamdederim.', 'Anlamı'],
  ], ['Sübhâneke namaza başlarken okunur.', 'Sübhâneke']],
  ['İkinci bölüm', [
    ['“وَتَبَارَكَ اسْمُكَ وَتَعَالَى جَدُّكَ” (Ve tebârekesmük ve teâlâ ceddük)', 'İkinci bölüm'],
    ['Anlamı: Senin adın mübarektir, şanın yücedir.', 'Anlamı'],
    ['Mübarek, bereketli ve kutlu demektir.', 'Mübarek'],
    ['“Tebâreke” sözü mübarek olmayı anlatır.', 'Tebâreke'],
    ['Bu bölümde Allah’ın adını ve şanını överiz.', 'Övgü'],
  ], ['İkinci bölümde Allah’ın adı ve şanı anılır.', 'Övgü']],
  ['Üçüncü bölüm', [
    ['“وَلَا إِلَٰهَ غَيْرُكَ” (Ve lâ ilâhe gayrük)', 'Üçüncü bölüm'],
    ['Anlamı: Senden başka ilah yoktur.', 'Anlamı'],
    ['İlah, kendisine ibadet edilen demektir.', 'İlah'],
    ['“Gayrük”, senden başka demektir.', 'Gayrük'],
    ['Dua, Allah’ın birliğini söylemekle biter.', 'Birlik'],
  ], ['Allah’tan başka ilah yoktur.', 'Son bölüm']],
]);

/* ---------- k4-14-6 Ettehiyyâtü ---------- */
soruListe('k4Ettehiyyat', 'Dua', [
  ['Ettehiyyâtü duası namazda ne zaman okunur?', 'Her oturuşta', ['Yalnızca secdede', 'Yalnızca rükûda', 'Yalnızca ayakta'], 'Ettehiyyâtü duası namazda her oturuşta okunur.'],
  ['“Şahitlik ederim” anlamına gelen kelime hangisidir?', 'Eşhedü', ['Ettehiyyâtü', 'Berekâtüh', 'Abdühû'], '“Eşhedü” şahitlik ederim demektir.'],
  ['“Eşhedü en lâ ilâhe illallâh” sözünün anlamı nedir?', 'Şahitlik ederim ki Allah’tan başka ilah yoktur.', ['Şahitlik ederim ki Muhammed O’nun kulu ve elçisidir.', 'Selâm bizim üzerimize ve iyi kulların üzerine olsun.', 'Dil, beden ve mal ile yapılan ibadetler Allah’a mahsustur.'], 'Bu söz “Şahitlik ederim ki Allah’tan başka ilah yoktur.” demektir.'],
  ['“Es-selâmü aleynâ ve alâ ibâdillâhis-sâlihîn” sözünün anlamı nedir?', 'Selâm bizim üzerimize ve Allah’ın bütün iyi kullarının üzerine olsun.', ['Şahitlik ederim ki Allah’tan başka ilah yoktur.', 'Dil, beden ve mal ile yapılan bütün ibadetler Allah’a mahsustur.', 'Yine şahitlik ederim ki Muhammed O’nun kulu ve elçisidir.'], 'Bu söz selâmın bizim üzerimize ve Allah’ın iyi kullarının üzerine olmasını diler.'],
  ['“Ve eşhedü enne Muhammeden abdühû ve resûlüh” sözünün anlamı nedir?', 'Yine şahitlik ederim ki Muhammed O’nun kulu ve elçisidir.', ['Şahitlik ederim ki Allah’tan başka ilah yoktur.', 'Selâm bizim üzerimize ve iyi kulların üzerine olsun.', 'Ey Peygamber! Selâm sana ve Allah’ın rahmetine.'], 'Bu söz “Yine şahitlik ederim ki Muhammed O’nun kulu ve elçisidir.” demektir.'],
  ['“Ettehiyyâtü lillâhi ves-salevâtü vet-tayyibât” sözünün anlamı nedir?', 'Dil, beden ve mal ile yapılan bütün ibadetler Allah’a mahsustur.', ['Şahitlik ederim ki Allah’tan başka ilah yoktur.', 'Selâm bizim üzerimize ve iyi kulların üzerine olsun.', 'Yine şahitlik ederim ki Muhammed O’nun elçisidir.'], 'Bu söz “Dil, beden ve mal ile yapılan bütün ibadetler Allah’a mahsustur.” demektir.'],
  ['Ettehiyyâtü duası kaç bölümden oluşur?', '5', ['3', '7', '9'], 'Ettehiyyâtü duası beş kısa bölümden oluşur.'],
]);

kKonu('k4-14-6', 4, 'kur', 4, 'Namaz duası: Ettehiyyâtü', 'Dua', ['k4Ettehiyyat'], [
  ['Ettehiyyâtü duası', [
    ['Ettehiyyâtü, namazda okunan bir duadır.', 'Dua'],
    ['Namazda her oturuşta okunur.', 'Ne zaman'],
    ['Beş kısa bölümden oluşur.', 'Beş bölüm'],
    ['“التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ” (Ettehiyyâtü lillâhi ves-salevâtü vet-tayyibât)', 'Birinci bölüm'],
    ['Anlamı: Dil, beden ve mal ile yapılan bütün ibadetler Allah’a mahsustur.', 'Anlamı'],
  ], ['Ettehiyyâtü her oturuşta okunur.', 'Ettehiyyâtü']],
  ['Selâm bölümleri', [
    ['“السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ” (Es-selâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berekâtüh)', 'İkinci bölüm'],
    ['Anlamı: Ey Peygamber! Selâm, Allah’ın rahmeti ve bereketi senin üzerine olsun.', 'Anlamı'],
    ['“السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ” (Es-selâmü aleynâ ve alâ ibâdillâhis-sâlihîn)', 'Üçüncü bölüm'],
    ['Anlamı: Selâm bizim üzerimize ve Allah’ın bütün iyi kullarının üzerine olsun.', 'Anlamı'],
    ['Bu bölümlerde selâm ve iyi dilekler vardır.', 'Selâm'],
  ], ['Selâm bölümleri iyi dilek içerir.', 'Selâm']],
  ['Şahitlik', [
    ['“أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ” (Eşhedü en lâ ilâhe illallâh)', 'Dördüncü bölüm'],
    ['Anlamı: Şahitlik ederim ki Allah’tan başka ilah yoktur.', 'Anlamı'],
    ['“وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ” (Ve eşhedü enne Muhammeden abdühû ve resûlüh)', 'Beşinci bölüm'],
    ['Anlamı: Yine şahitlik ederim ki Muhammed O’nun kulu ve elçisidir.', 'Anlamı'],
    ['“Eşhedü” sözü şahitlik ederim demektir.', 'Eşhedü'],
  ], ['Son iki bölüm şahitliktir.', 'Şahitlik']],
]);

/* ---------- k4-14-7 Rabbenâ âtinâ ---------- */
soruListe('k4RabbenaAtina', 'Dua', [
  ['Rabbenâ âtinâ duası hangi sûrenin âyetidir?', 'Bakara Sûresi', ['İbrahim Sûresi', 'Fâtiha Sûresi', 'Nâs Sûresi'], 'Rabbenâ âtinâ duası Bakara Sûresi’nin 201. âyetidir.'],
  ['“Rabbenâ” ne demektir?', 'Rabbimiz', ['Allah’ım', 'Peygamberimiz', 'Kulumuz'], '“Rabbenâ” Rabbimiz demektir.'],
  ['“Haseneten” kelimesi hangi anlama gelir?', 'İyilik', ['Azap', 'Mal', 'Uyku'], '“Haseneten” iyilik demektir; dünyada da âhirette de iyilik isteriz.'],
  ['“Ve kınâ azâben-nâr” sözünün anlamı nedir?', 'Bizi ateş azabından koru.', ['Bize dünyada iyilik ver.', 'Âhirette de iyilik ver.', 'Duamızı kabul et.'], 'Bu söz “Bizi ateş azabından koru.” demektir.'],
  ['Rabbenâ âtinâ duası namazda ne zaman okunur?', 'Son oturuşta', ['Rükûda', 'Secdede', 'Ayakta, namaza başlarken'], 'Rabbenâ âtinâ duası son oturuşta okunur.'],
  ['“Âtinâ” ne demektir?', 'Bize ver', ['Bizi koru', 'Bizi bağışla', 'Bize yol göster'], '“Âtinâ”, bize ver demektir.'],
]);

kKonu('k4-14-7', 4, 'kur', 4, 'Rabbenâ âtinâ duası', 'Dua', ['k4RabbenaAtina'], [
  ['Rabbenâ âtinâ duası', [
    ['Rabbenâ âtinâ, Kur’an’dan bir duadır.', 'Dua'],
    ['Bakara Sûresi’nin 201. âyetidir.', 'Bakara 201'],
    ['Namazda son oturuşta okunur.', 'Ne zaman'],
    ['“رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً” (Rabbenâ âtinâ fid-dünyâ haseneten)', 'Birinci bölüm'],
    ['Anlamı: Rabbimiz! Bize dünyada iyilik ver.', 'Anlamı'],
  ], ['Rabbenâ âtinâ son oturuşta okunur.', 'Rabbenâ âtinâ']],
  ['İkinci ve üçüncü bölüm', [
    ['“وَفِي الْآخِرَةِ حَسَنَةً” (Ve fîl-âhirati haseneten)', 'İkinci bölüm'],
    ['Anlamı: Âhirette de iyilik ver.', 'Anlamı'],
    ['“وَقِنَا عَذَابَ النَّارِ” (Ve kınâ azâben-nâr)', 'Üçüncü bölüm'],
    ['Anlamı: Bizi ateş azabından koru.', 'Anlamı'],
    ['Bu duada dünya ve âhiret için dilekte bulunuruz.', 'Dilek'],
  ], ['Dünyada ve âhirette iyilik isteriz.', 'İyilik']],
  ['Kelimeler', [
    ['“Rabbenâ”, Rabbimiz demektir.', 'Rabbenâ'],
    ['“Âtinâ”, bize ver demektir.', 'Âtinâ'],
    ['“Haseneten”, iyilik demektir.', 'Haseneten'],
    ['“Kınâ”, bizi koru demektir.', 'Kınâ'],
    ['Dua ederken Allah’a yönelir, O’ndan isteriz.', 'Yönelme'],
  ], ['Dua Allah’a yönelmektir.', 'Kelimeler']],
]);

/* ---------- k4-14-8 Rabbic'alnî ve Rabbenâğfir lî ---------- */
soruListe('k4Ibrahim', 'Dua', [
  ['“Rabbenâğfir lî” duası hangi sûrededir?', 'İbrahim Sûresi', ['Bakara Sûresi', 'Fâtiha Sûresi', 'Kevser Sûresi'], 'Rabbenâğfir lî duası İbrahim Sûresi’nin 41. âyetidir.'],
  ['“Vâlideyye” kelimesi ne anlama gelir?', 'Annem ve babam', ['Kardeşlerim', 'Akrabalarım', 'Komşularım'], '“Vâlideyye”, annem ve babam demektir.'],
  ['“Zürriyyet” ne demektir?', 'Soy, nesil', ['Mal', 'Dua', 'Hesap'], '“Zürriyyet”, soy ve nesil demektir.'],
  ['“Rabbenâ vetekabbel dü’â” sözünün anlamı nedir?', 'Rabbimiz! Duamı kabul et.', ['Rabbimiz! Beni bağışla.', 'Rabbimiz! Bizi ateşten koru.', 'Rabbimiz! Bize iyilik ver.'], 'Bu söz “Rabbimiz! Duamı kabul et.” demektir.'],
  ['“Rabbic’alnî” duasında Allah’tan ne isteriz?', 'Namazı devamlı kılanlardan olmayı', ['Çok mal ve mülk sahibi olmayı', 'Bütün hastalıklardan kurtulmayı', 'Hiç hata yapmamayı'], 'Bu duada namazı devamlı kılanlardan olmayı isteriz.'],
  ['“Yevme yekûmül-hisâb” ifadesi neyi anlatır?', 'Hesabın görüleceği günü', ['Bayram gününü', 'Yağmurlu günü', 'Hasat zamanını'], '“Yevme yekûmül-hisâb”, hesabın görüleceği gün demektir.'],
  ['Rabbenâğfir lî duası namazda ne zaman okunur?', 'Son oturuşta', ['Rükûda', 'Secdede', 'Namaza başlarken'], 'Rabbenâğfir lî duası namazın son oturuşunda okunur.'],
]);

kKonu('k4-14-8', 4, 'kur', 4, 'İbrahim Sûresi’nden iki dua', 'Dua', ['k4Ibrahim'], [
  ['Rabbic’alnî duası', [
    ['İbrahim Sûresi’nde Hz. İbrahim’in duaları anlatılır.', 'İbrahim Sûresi'],
    ['İbrahim Sûresi’nin 40. âyeti bir duadır.', '40. âyet'],
    ['“رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِنْ ذُرِّيَّتِي” (Rabbic’alnî mükîmes-salâti ve min zürriyyetî)', 'Birinci bölüm'],
    ['Anlamı: Rabbim! Beni ve soyumdan gelecekleri namazı devamlı kılanlardan eyle.', 'Anlamı'],
    ['“رَبَّنَا وَتَقَبَّلْ دُعَاءِ” (Rabbenâ ve tekabbel dü’â) Rabbimiz! Duamı kabul et.', 'İkinci bölüm'],
  ], ['Rabbic’alnî namaz için dua eder.', 'Rabbic’alnî']],
  ['Rabbenâğfir lî duası', [
    ['İbrahim Sûresi’nin 41. âyeti de bir duadır.', '41. âyet'],
    ['Namazda son oturuşta okunur.', 'Ne zaman'],
    ['“رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ” (Rabbenâğfir lî ve li-vâlideyye)', 'Birinci bölüm'],
    ['Anlamı: Rabbimiz! Beni, annemi ve babamı bağışla.', 'Anlamı'],
    ['“Vâlideyye”, annem ve babam demektir.', 'Vâlideyye'],
  ], ['Rabbenâğfir lî anne babamızı da anar.', 'Rabbenâğfir lî']],
  ['Son bölüm ve kelimeler', [
    ['“وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ” (Ve lil-mü’minîne yevme yekûmül-hisâb)', 'İkinci bölüm'],
    ['Anlamı: Hesabın görüleceği gün bütün müminleri de bağışla.', 'Anlamı'],
    ['“Zürriyyet”, soy ve nesil demektir.', 'Zürriyyet'],
    ['“Yevme yekûmül-hisâb”, hesabın görüleceği gün demektir.', 'Hesap günü'],
    ['Bu duada kendimiz, ailemiz ve müminler için dua ederiz.', 'Dilek'],
  ], ['Kendimiz ve müminler için dua ederiz.', 'Dilek']],
]);

/* ---------- k4-14-9 Salavatlar ---------- */
soruListe('k4Salavat', 'Dua', [
  ['Salavat duaları namazda ne zaman okunur?', 'Son oturuşta, ettehiyyâtüden sonra', ['Namaza başlarken, tekbirden sonra', 'Rükûdan kalkarken', 'Her rekâtın başında'], 'Salavat duaları son oturuşta, ettehiyyâtüden sonra okunur.'],
  ['“Allâhümme salli” duasından sonra hangi dua okunur?', 'Allâhümme bârik', ['Sübhâneke', 'Rabbenâ âtinâ', 'Kunut duası'], '“Allâhümme salli”den sonra “Allâhümme bârik” okunur.'],
  ['“Salli” sözü bu duada ne demektir?', 'Rahmet eyle', ['Bereket ver', 'Bağışla', 'Koru'], '“Salli”, rahmet eyle demektir.'],
  ['“Bârik” sözü ne demektir?', 'Bereket ver', ['Rahmet eyle', 'Bağışla', 'Koru'], '“Bârik”, bereket ver demektir.'],
  ['“İnneke hamîdün mecîd” sözünün anlamı nedir?', 'Şüphesiz sen övülmeye layıksın, şanı yücesin.', ['Şüphesiz sen bağışlayansın, çok esirgeyensin.', 'Şüphesiz sen işitirsin, her şeyi görürsün.', 'Şüphesiz sen yaratırsın, rızık verirsin.'], 'Bu söz “Şüphesiz sen övülmeye layıksın, şanı yücesin.” demektir.'],
  ['“Âl” sözü ne demektir?', 'Aile, yakınlar', ['Arkadaş', 'Komşu', 'Öğrenci'], '“Âl”, aile ve yakınlar demektir.'],
]);

kKonu('k4-14-9', 4, 'kur', 4, 'Salavatlar: Allâhümme salli ve bârik', 'Dua', ['k4Salavat'], [
  ['Salavat duaları', [
    ['Salavat, Peygamberimiz için yapılan duadır.', 'Salavat'],
    ['Namazda iki salavat duası okunur.', 'İki dua'],
    ['Son oturuşta, ettehiyyâtüden sonra okunurlar.', 'Ne zaman'],
    ['Önce “Allâhümme salli” okunur.', 'Birinci dua'],
    ['Sonra “Allâhümme bârik” okunur.', 'İkinci dua'],
  ], ['Salavatlar son oturuşta okunur.', 'Salavat']],
  ['Allâhümme salli', [
    ['“اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ” (Allâhümme salli alâ Muhammedin ve alâ âli Muhammed)', 'Birinci bölüm'],
    ['Anlamı: Allah’ım! Muhammed’e ve Muhammed’in âline rahmet eyle.', 'Anlamı'],
    ['“Salli”, rahmet eyle demektir.', 'Salli'],
    ['“Âl”, aile ve yakınlar demektir.', 'Âl'],
    ['Peygamberimizi ve ailesini rahmetle anarız.', 'Anış'],
  ], ['Allâhümme salli rahmet diler.', 'Rahmet']],
  ['Allâhümme bârik', [
    ['“اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ” (Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed)', 'Birinci bölüm'],
    ['Anlamı: Allah’ım! Muhammed’e ve Muhammed’in âline bereket ver.', 'Anlamı'],
    ['“Bârik”, bereket ver demektir.', 'Bârik'],
    ['Her iki dua “İnneke hamîdün mecîd” ile biter.', 'Son bölüm'],
    ['Anlamı: Şüphesiz sen övülmeye layıksın, şanı yücesin.', 'Anlamı'],
  ], ['Allâhümme bârik bereket diler.', 'Bereket']],
]);

Object.assign(ANLATIM_EK, {
  'k4-14-5': [
    ["Sübhâneke, namazda okunan bir duadır. Namaza başlarken, tekbirden sonra okunur. Üç kısa bölümden oluşur. Bu bölümde duanın okunuşunu ve anlamını öğreneceğiz.", "Sübhâneke namaza başlarken okunur.", "Sübhâneke duası ne zaman okunur?", "Namaza başlarken, tekbirden sonra", ["Namazın sonunda, selamdan sonra", "Secdede, başı kaldırmadan önce", "Son oturuşta, ettehiyyâtüden sonra"]],
    ["Birinci bölüm “Sübhânekellâhümme ve bihamdik” diye okunur. Anlamı: Allah’ım! Seni her eksiklikten uzak tutarım, sana hamdederim. Burada Allah’ı övmeye başlarız. Hamd, Allah’a övgü ve şükür demektir.", "Sübhânekellâhümme ve bihamdik: Seni her eksiklikten uzak tutarım."],
    ["İkinci bölüm “Ve tebârekesmük ve teâlâ ceddük” diye okunur. Anlamı: Senin adın mübarektir, şanın yücedir. Mübarek, bereketli ve kutlu demektir. Bu bölümde Allah’ın adını ve şanını överiz.", "Ve tebârekesmük ve teâlâ ceddük: Senin adın mübarektir, şanın yücedir.", "“Ve tebârekesmük ve teâlâ ceddük” sözünün anlamı nedir?", "Senin adın mübarektir, şanın yücedir.", ["Seni her eksiklikten uzak tutarım.", "Senden başka ilah yoktur.", "Bizi ateş azabından koru."]],
    ["Üçüncü bölüm “Ve lâ ilâhe gayrük” diye okunur. Anlamı: Senden başka ilah yoktur. Burada Allah’ın birliğini söyleriz. Dua bu sözle biter.", "Ve lâ ilâhe gayrük: Senden başka ilah yoktur.", "“Senden başka ilah yoktur.” anlamı hangi sözdedir?", "Ve lâ ilâhe gayrük", ["Ve tebârekesmük", "Ve teâlâ ceddük", "Sübhânekellâhümme"]],
    ["İlah, kendisine ibadet edilen demektir. “Gayrük” sözü senden başka anlamına gelir. Yani “lâ ilâhe gayrük” dediğimizde ibadet edilecek başka birinin olmadığını söyleriz.", "İlah: kendisine ibadet edilen."],
    ["“Ve lâ” sözündeki “lâ” uzun okunur. “İlâhe” kelimesinde dik üstün vardır; “lâ” diye uzatılır. “Gayrük” kelimesi gayın harfiyle başlar. Gayın boğaz harfidir ve kalın okunur. Okurken öğretmenimizi dinleyip doğru telaffuz etmeye çalışırız.", "“İlâhe” kelimesinde ses uzatılır."],
    ["Duayı ezberlemek için bölüm bölüm tekrar ederiz. Önce birinci bölümü, sonra ikinciyi, sonra üçüncüyü öğreniriz. Anlamını bilerek okursak dua daha çok yerine oturur. Her gün birkaç kez okumak ezberi güçlendirir.", "Duayı bölüm bölüm ezberleriz."],
    ["Özetleyelim: Sübhâneke namaza başlarken, tekbirden sonra okunur. Üç bölümden oluşur: Allah’ı eksiklikten uzak tutmak, adının mübarek ve şanının yüce olduğunu söylemek, ondan başka ilah olmadığını söylemek.", "Sübhâneke üç bölümlüdür ve Allah’ı över."]
  ],
  'k4-14-6': [
    ["Ettehiyyâtü, namazda okunan bir duadır. Namazda her oturuşta okunur. Beş kısa bölümden oluşur. Bu bölümde duanın bölümlerini ve anlamlarını öğreneceğiz.", "Ettehiyyâtü her oturuşta okunur.", "Ettehiyyâtü duası namazda ne zaman okunur?", "Her oturuşta", ["Yalnızca secdede", "Yalnızca rükûda", "Yalnızca ayakta"]],
    ["Birinci bölüm “Ettehiyyâtü lillâhi ves-salevâtü vet-tayyibât” diye okunur. Anlamı: Dil, beden ve mal ile yapılan bütün ibadetler Allah’a mahsustur. Yani bütün ibadetleri yalnız Allah için yaparız.", "Ettehiyyâtü lillâhi ves-salevâtü vet-tayyibât: Dil, beden ve mal ile yapılan bütün ibadetler Allah’a mahsustur."],
    ["İkinci bölüm “Es-selâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berekâtüh” diye okunur. Anlamı: Ey Peygamber! Selâm, Allah’ın rahmeti ve bereketi senin üzerine olsun.", "İkinci bölüm Peygamberimize selâm ve dua içerir."],
    ["Üçüncü bölüm “Es-selâmü aleynâ ve alâ ibâdillâhis-sâlihîn” diye okunur. Anlamı: Selâm bizim üzerimize ve Allah’ın bütün iyi kullarının üzerine olsun. Burada kendimiz ve iyi kullar için selâm dileriz.", "Es-selâmü aleynâ ve alâ ibâdillâhis-sâlihîn: Selâm bizim üzerimize ve Allah’ın bütün iyi kullarının üzerine olsun.", "“Es-selâmü aleynâ ve alâ ibâdillâhis-sâlihîn” sözünün anlamı nedir?", "Selâm bizim üzerimize ve Allah’ın bütün iyi kullarının üzerine olsun.", ["Şahitlik ederim ki Allah’tan başka ilah yoktur.", "Dil, beden ve mal ile yapılan bütün ibadetler Allah’a mahsustur.", "Yine şahitlik ederim ki Muhammed O’nun kulu ve elçisidir."]],
    ["Dördüncü bölüm “Eşhedü en lâ ilâhe illallâh” diye okunur. Anlamı: Şahitlik ederim ki Allah’tan başka ilah yoktur. “Eşhedü” sözü şahitlik ederim demektir. Bu bölümle Allah’ın birliğine inandığımızı söyleriz.", "Eşhedü en lâ ilâhe illallâh: Şahitlik ederim ki Allah’tan başka ilah yoktur.", "“Şahitlik ederim” anlamına gelen kelime hangisidir?", "Eşhedü", ["Ettehiyyâtü", "Berekâtüh", "Abdühû"]],
    ["Beşinci bölüm “Ve eşhedü enne Muhammeden abdühû ve resûlüh” diye okunur. Anlamı: Yine şahitlik ederim ki Muhammed O’nun kulu ve elçisidir. Bu bölümle Hz. Muhammed’in Allah’ın kulu ve elçisi olduğuna şahitlik ederiz.", "Ve eşhedü enne Muhammeden abdühû ve resûlüh: Yine şahitlik ederim ki Muhammed O’nun kulu ve elçisidir."],
    ["Duada “selâm” ve “şahitlik” sözleri sık geçer. Selâm, esenlik dilemektir. Şahitlik ise bir şeye inandığımızı açıkça söylemektir. Duayı ezberlerken bölümleri bu iki gruba ayırabiliriz.", "Selâm esenlik dilemek, şahitlik inancı söylemektir."],
    ["Özetleyelim: Ettehiyyâtü beş bölümden oluşur ve namazda her oturuşta okunur. İlk bölümde ibadetlerin Allah’a ait olduğunu, sonraki bölümlerde selâm ve dileklerimizi söyleriz. Son iki bölümde şahitlik ederiz.", "Ettehiyyâtü beş bölümlüdür."]
  ],
  'k4-14-7': [
    ["Rabbenâ âtinâ, Kur’an’dan bir duadır. Bakara Sûresi’nin 201. âyetidir. Namazda son oturuşta okunur. Üç kısa bölümden oluşur. Bu bölümde duanın anlamını öğreneceğiz.", "Rabbenâ âtinâ Bakara Sûresi’ndedir.", "Rabbenâ âtinâ duası hangi sûrenin âyetidir?", "Bakara Sûresi", ["İbrahim Sûresi", "Fâtiha Sûresi", "Nâs Sûresi"]],
    ["Birinci bölüm “Rabbenâ âtinâ fid-dünyâ haseneten” diye okunur. Anlamı: Rabbimiz! Bize dünyada iyilik ver. “Rabbenâ”, Rabbimiz demektir. “Âtinâ”, bize ver demektir.", "Rabbenâ âtinâ fid-dünyâ haseneten: Bize dünyada iyilik ver.", "“Rabbenâ” ne demektir?", "Rabbimiz", ["Allah’ım", "Peygamberimiz", "Kulumuz"]],
    ["İkinci bölüm “Ve fîl-âhirati haseneten” diye okunur. Anlamı: Âhirette de iyilik ver. “Haseneten”, iyilik demektir. Bu bölümde âhiret hayatında da iyilik isteriz.", "Ve fîl-âhirati haseneten: Âhirette de iyilik ver.", "“Haseneten” kelimesi hangi anlama gelir?", "İyilik", ["Azap", "Mal", "Uyku"]],
    ["Üçüncü bölüm “Ve kınâ azâben-nâr” diye okunur. Anlamı: Bizi ateş azabından koru. “Kınâ”, bizi koru demektir. Burada Allah’tan korunma dileriz.", "Ve kınâ azâben-nâr: Bizi ateş azabından koru.", "“Ve kınâ azâben-nâr” sözünün anlamı nedir?", "Bizi ateş azabından koru.", ["Bize dünyada iyilik ver.", "Âhirette de iyilik ver.", "Duamızı kabul et."]],
    ["“Azâben-nâr” ifadesinde elif-lâm takısı vardır. Nun güneş harfi olduğu için lâm okunmaz, nun şeddeli okunur: “en-nâr”. Daha önce öğrendiğimiz bu kural duada da karşımıza çıkar.", "“Azâben-nâr” ifadesinde güneş harfi kuralı vardır."],
    ["Bu duada dünya ve âhiret için güzellik isteriz. Allah’tan yalnız maddi şeyler değil, iyilik ve korunma da dileriz. Dua ederken sözleri anlamını düşünerek söylemek önemlidir.", "Dünyada ve âhirette iyilik isteriz."],
    ["Duayı ezberlemek için üç bölümü ayrı ayrı tekrar ederiz. Önce birinci bölümü, sonra ikinciyi öğreniriz. Son oturuşta okumaya alışmak için her namazdan önce bir kez tekrar edebiliriz.", "Duayı bölüm bölüm ezberleriz.", "Rabbenâ âtinâ duası namazda ne zaman okunur?", "Son oturuşta", ["Rükûda", "Secdede", "Ayakta, namaza başlarken"]],
    ["Özetleyelim: Rabbenâ âtinâ, Bakara Sûresi’nin 201. âyetidir. Dünyada ve âhirette iyilik isteriz ve ateş azabından korunmayı dileriz. Namazda son oturuşta okunur.", "Rabbenâ âtinâ iyilik ve korunma duasıdır."]
  ],
  'k4-14-8': [
    ["İbrahim Sûresi’nde Hz. İbrahim’in duaları anlatılır. Bu sûrenin 40. ve 41. âyetleri iki güzel duadır. Bu bölümde “Rabbic’alnî” ve “Rabbenâğfir lî” dualarını öğreneceğiz.", "İbrahim Sûresi’nde iki dua vardır."],
    ["Rabbic’alnî duası, İbrahim Sûresi’nin 40. âyetidir. “Rabbic’alnî mükîmes-salâti ve min zürriyyetî” diye okunur. Anlamı: Rabbim! Beni ve soyumdan gelecekleri namazı devamlı kılanlardan eyle.", "Rabbic’alnî duasında namazı devamlı kılanlardan olmayı isteriz.", "“Rabbic’alnî” duasında Allah’tan ne isteriz?", "Namazı devamlı kılanlardan olmayı", ["Çok mal ve mülk sahibi olmayı", "Bütün hastalıklardan kurtulmayı", "Hiç hata yapmamayı"]],
    ["“Zürriyyet”, soy ve nesil demektir. Bu duada yalnız kendimiz için değil, soyumuz yani çocuklarımız ve torunlarımız için de dua ederiz. İkinci söz “Rabbenâ ve tekabbel dü’â” diye okunur; anlamı Rabbimiz! Duamı kabul et.", "Zürriyyet, soy ve nesil demektir.", "“Zürriyyet” ne demektir?", "Soy, nesil", ["Mal", "Dua", "Hesap"]],
    ["Rabbenâğfir lî duası, İbrahim Sûresi’nin 41. âyetidir. Namazda son oturuşta okunur. Birinci bölüm “Rabbenâğfir lî ve li-vâlideyye” diye okunur. Anlamı: Rabbimiz! Beni, annemi ve babamı bağışla.", "Rabbenâğfir lî duası İbrahim Sûresi’ndedir.", "“Rabbenâğfir lî” duası hangi sûrededir?", "İbrahim Sûresi", ["Bakara Sûresi", "Fâtiha Sûresi", "Kevser Sûresi"]],
    ["“Vâlideyye” kelimesi annem ve babam demektir. Dua ederken anne babamızı da anarız. Onlar için iyilik ve bağışlanma dilemek güzel bir davranıştır.", "Vâlideyye, annem ve babam demektir."],
    ["İkinci bölüm “Ve lil-mü’minîne yevme yekûmül-hisâb” diye okunur. Anlamı: Hesabın görüleceği gün bütün müminleri de bağışla. “Yevme yekûmül-hisâb” ifadesi hesabın görüleceği günü anlatır.", "Ve lil-mü’minîne yevme yekûmül-hisâb: Hesabın görüleceği gün bütün müminleri de bağışla.", "“Yevme yekûmül-hisâb” ifadesi neyi anlatır?", "Hesabın görüleceği günü", ["Bayram gününü", "Yağmurlu günü", "Hasat zamanını"]],
    ["Bu iki dua bize dua etmenin güzel örneklerini gösterir. Önce kendimiz, ailemiz ve soyumuz için dua ederiz. Sonra bütün müminleri de duamıza katarız. Böylece dua, başkalarını düşünmeyi de öğretir.", "İki dua da kendimiz ve müminler içindir."],
    ["Özetleyelim: İbrahim Sûresi’nin 40. âyeti “Rabbic’alnî”, 41. âyeti “Rabbenâğfir lî” duasıdır. Birinde namazı devamlı kılanlardan olmayı, diğerinde annemizin, babamızın ve müminlerin bağışlanmasını isteriz.", "Rabbic’alnî ve Rabbenâğfir lî İbrahim Sûresi’ndedir."]
  ],
  'k4-14-9': [
    ["Salavat, Peygamberimiz için yapılan duadır. Namazda iki salavat duası okunur: “Allâhümme salli” ve “Allâhümme bârik”. Son oturuşta, ettehiyyâtüden sonra okunurlar. Bu bölümde iki duayı öğreneceğiz.", "Salavatlar son oturuşta, ettehiyyâtüden sonra okunur.", "Salavat duaları namazda ne zaman okunur?", "Son oturuşta, ettehiyyâtüden sonra", ["Namaza başlarken, tekbirden sonra", "Rükûdan kalkarken", "Her rekâtın başında"]],
    ["İlk dua “Allâhümme salli alâ Muhammedin ve alâ âli Muhammed” diye başlar. Anlamı: Allah’ım! Muhammed’e ve Muhammed’in âline rahmet eyle. “Salli” sözü rahmet eyle demektir. “Âl” sözü ise aile ve yakınlar demektir.", "Allâhümme salli: Muhammed’e ve âline rahmet eyle.", "“Salli” sözü bu duada ne demektir?", "Rahmet eyle", ["Bereket ver", "Bağışla", "Koru"]],
    ["Sonra “Kemâ salleyte alâ İbrâhîme ve alâ âli İbrâhîm” denir. Anlamı: İbrahim’e ve İbrahim’in âline rahmet ettiğin gibi. Burada Hz. İbrahim ve ailesine edilen rahmet örnek verilir.", "Kemâ salleyte alâ İbrâhîme: İbrahim’e rahmet ettiğin gibi."],
    ["İkinci dua “Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed” diye başlar. Anlamı: Allah’ım! Muhammed’e ve Muhammed’in âline bereket ver. “Bârik” sözü bereket ver demektir.", "Allâhümme bârik: Muhammed’e ve âline bereket ver.", "“Bârik” sözü ne demektir?", "Bereket ver", ["Rahmet eyle", "Bağışla", "Koru"]],
    ["Ondan sonra “Kemâ bârekte alâ İbrâhîme ve alâ âli İbrâhîm” okunur. Anlamı: İbrahim’e ve İbrahim’in âline bereket verdiğin gibi. Her iki dua da aynı yapıdadır; birinde rahmet, diğerinde bereket dilenir.", "Birinde rahmet, diğerinde bereket dilenir."],
    ["Her iki dua da “İnneke hamîdün mecîd” sözüyle biter. Anlamı: Şüphesiz sen övülmeye layıksın, şanı yücesin. “Hamîd” övülmeye layık olan, “mecîd” şanı yüce olan demektir.", "İnneke hamîdün mecîd: Şüphesiz sen övülmeye layıksın, şanı yücesin.", "“İnneke hamîdün mecîd” sözünün anlamı nedir?", "Şüphesiz sen övülmeye layıksın, şanı yücesin.", ["Şüphesiz sen bağışlayansın, çok esirgeyensin.", "Şüphesiz sen işitirsin, her şeyi görürsün.", "Şüphesiz sen yaratırsın, rızık verirsin."]],
    ["Salavatları sırasıyla öğrenmek kolaydır. Önce “Allâhümme salli”yi, sonra “Allâhümme bârik”i ezberleriz. “Allâhümme salli”den sonra “Allâhümme bârik” okunur. Her iki duayı sırasıyla okumaya alışmak, namazda akıcı okumamızı sağlar.", "Sıra: önce salli, sonra bârik."],
    ["Özetleyelim: Salavatlar Peygamberimiz için yapılan dualardır. “Allâhümme salli”de rahmet, “Allâhümme bârik”te bereket dileriz. Namazın son oturuşunda, ettehiyyâtüden sonra okunurlar ve “İnneke hamîdün mecîd” ile biterler.", "Salavatlar rahmet ve bereket duasıdır."]
  ]
});
