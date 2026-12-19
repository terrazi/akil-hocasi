/* ===== Namaz sûreleri (Âyetel-Kürsî) ve namaz duaları =====
   Biçim, SURE/SURE4 ile aynıdır: [arapça, okunuş, anlam]. "parca: true" olan kayıtlarda satırlar âyet değil, anlam bütünlüğü olan bölümlerdir.
   Arapça metinler Kur'an metniyle (Âyetel-Kürsî: Bakara 255; Rabbenâ âtinâ: Bakara 201; Rabbenâğfirlî: İbrahim 41) ve hadis kaynaklarındaki
   lafızlarla (Sübhâneke, Ettehiyyâtü, salavatlar, Kunut) karşılaştırılmıştır. Okunuş ve anlam, uygulamadaki öteki sûrelerle aynı sadelikte yazılmıştır. */
const NAMAZ_EK = [
  { ad: 'Âyetel-Kürsî', n: 2, parca: true, ayet: [
      ['اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ', 'Allâhü lâ ilâhe illâ hüvel-hayyül-kayyûm', 'Allah\u2019tan başka ilah yoktur. O, diridir; her şeyi ayakta tutandır.'],
      ['لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ', 'Lâ te\u2019huzühû sinetün ve lâ nevm', 'O\u2019nu ne uyuklama tutar ne de uyku.'],
      ['لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ', 'Lehû mâ fîs-semâvâti ve mâ fîl-ard', 'Göklerde ve yerde ne varsa hepsi O\u2019nundur.'],
      ['مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ', 'Men zellezî yeşfeu ındehû illâ bi-iznih', 'O\u2019nun izni olmadan katında kim şefaat edebilir?'],
      ['يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ', 'Ya\u2019lemü mâ beyne eydîhim ve mâ halfehüm', 'O, kulların önlerindekini ve arkalarındakini bilir.'],
      ['وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ', 'Ve lâ yühîtûne bi-şey\u2019in min ilmihî illâ bi-mâ şâe', 'Onlar, O\u2019nun dilediğinden başka ilminden hiçbir şeyi kavrayamazlar.'],
      ['وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ', 'Vesia kürsiyyühüs-semâvâti vel-ard', 'O\u2019nun kürsüsü gökleri ve yeri kaplayacak kadar geniştir.'],
      ['وَلَا يَئُودُهُ حِفْظُهُمَا', 'Ve lâ yeûdühû hıfzuhümâ', 'Gökleri ve yeri korumak O\u2019na ağır gelmez.'],
      ['وَهُوَ الْعَلِيُّ الْعَظِيمُ', 'Ve hüvel-aliyyül-azîm', 'O çok yücedir, çok büyüktür.']
    ], bilgi: 'Bakara Sûresi\u2019nin 255. âyetidir. Allah\u2019ın büyüklüğünü ve her şeyi bildiğini anlatır.' }
];

const NAMAZ_DUA = [
  { ad: 'Sübhâneke Duası', parca: true, ayet: [
      ['سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ', 'Sübhânekellâhümme ve bihamdik', 'Allah\u2019ım! Seni her eksiklikten uzak tutarım, sana hamdederim.'],
      ['وَتَبَارَكَ اسْمُكَ وَتَعَالَى جَدُّكَ', 'Ve tebârekesmük ve teâlâ ceddük', 'Senin adın mübarektir, şanın yücedir.'],
      ['وَلَا إِلَٰهَ غَيْرُكَ', 'Ve lâ ilâhe gayrük', 'Senden başka ilah yoktur.']
    ], bilgi: 'Namaza başlarken, tekbirden sonra okunur.' },
  { ad: 'Ettehiyyâtü Duası', parca: true, ayet: [
      ['التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ', 'Ettehiyyâtü lillâhi ves-salevâtü vet-tayyibât', 'Dil, beden ve mal ile yapılan bütün ibadetler Allah\u2019a mahsustur.'],
      ['السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ', 'Es-selâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berekâtüh', 'Ey Peygamber! Selâm, Allah\u2019ın rahmeti ve bereketi senin üzerine olsun.'],
      ['السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ', 'Es-selâmü aleynâ ve alâ ibâdillâhis-sâlihîn', 'Selâm bizim üzerimize ve Allah\u2019ın bütün iyi kullarının üzerine olsun.'],
      ['أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ', 'Eşhedü en lâ ilâhe illallâh', 'Şahitlik ederim ki Allah\u2019tan başka ilah yoktur.'],
      ['وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ', 'Ve eşhedü enne Muhammeden abdühû ve resûlüh', 'Yine şahitlik ederim ki Muhammed O\u2019nun kulu ve elçisidir.']
    ], bilgi: 'Namazda her oturuşta okunur.' },
  { ad: 'Allâhümme salli Duası', parca: true, ayet: [
      ['اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ', 'Allâhümme salli alâ Muhammedin ve alâ âli Muhammed', 'Allah\u2019ım! Muhammed\u2019e ve Muhammed\u2019in âline rahmet eyle.'],
      ['كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ', 'Kemâ salleyte alâ İbrâhîme ve alâ âli İbrâhîm', 'İbrahim\u2019e ve İbrahim\u2019in âline rahmet ettiğin gibi.'],
      ['إِنَّكَ حَمِيدٌ مَجِيدٌ', 'İnneke hamîdün mecîd', 'Şüphesiz sen övülmeye layıksın, şanı yücesin.']
    ], bilgi: 'Son oturuşta, Ettehiyyâtü\u2019den sonra okunur.' },
  { ad: 'Allâhümme bârik Duası', parca: true, ayet: [
      ['اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ', 'Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed', 'Allah\u2019ım! Muhammed\u2019e ve Muhammed\u2019in âline bereket ver.'],
      ['كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ', 'Kemâ bârekte alâ İbrâhîme ve alâ âli İbrâhîm', 'İbrahim\u2019e ve İbrahim\u2019in âline bereket verdiğin gibi.'],
      ['إِنَّكَ حَمِيدٌ مَجِيدٌ', 'İnneke hamîdün mecîd', 'Şüphesiz sen övülmeye layıksın, şanı yücesin.']
    ], bilgi: 'Son oturuşta, Allâhümme salli\u2019den sonra okunur.' },
  { ad: 'Rabbenâ âtinâ Duası', parca: true, ayet: [
      ['رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً', 'Rabbenâ âtinâ fid-dünyâ haseneten', 'Rabbimiz! Bize dünyada iyilik ver.'],
      ['وَفِي الْآخِرَةِ حَسَنَةً', 'Ve fîl-âhirati haseneten', 'Âhirette de iyilik ver.'],
      ['وَقِنَا عَذَابَ النَّارِ', 'Ve kınâ azâben-nâr', 'Bizi ateş azabından koru.']
    ], bilgi: 'Bakara Sûresi\u2019nin 201. âyetidir. Son oturuşta okunur.' },
  { ad: 'Rabbenâğfirlî Duası', parca: true, ayet: [
      ['رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ', 'Rabbenâğfir lî ve li-vâlideyye', 'Rabbimiz! Beni, annemi ve babamı bağışla.'],
      ['وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ', 'Ve lil-mü\u2019minîne yevme yekûmül-hisâb', 'Hesabın görüleceği gün bütün müminleri de bağışla.']
    ], bilgi: 'İbrahim Sûresi\u2019nin 41. âyetidir. Son oturuşta okunur.' },
  { ad: 'Kunut Duası 1', parca: true, ayet: [
      ['اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنَسْتَهْدِيكَ', 'Allâhümme innâ nesteînüke ve nestağfirüke ve nestehdîke', 'Allah\u2019ım! Senden yardım ister, bağışlanma diler ve doğru yolu göstermeni isteriz.'],
      ['وَنُؤْمِنُ بِكَ وَنَتُوبُ إِلَيْكَ وَنَتَوَكَّلُ عَلَيْكَ', 'Ve nü\u2019minü bike ve netûbü ileyke ve netevekkelü aleyke', 'Sana inanır, sana tövbe eder, sana güveniriz.'],
      ['وَنُثْنِي عَلَيْكَ الْخَيْرَ كُلَّهُ نَشْكُرُكَ وَلَا نَكْفُرُكَ', 'Ve nüsnî aleykel-hayra küllehû neşkürüke ve lâ nekfürük', 'Bütün iyilikleri sana yakıştırıp seni överiz. Sana şükreder, nimetlerini inkâr etmeyiz.'],
      ['وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ', 'Ve nahleu ve netrükü men yefcürük', 'Sana isyan edenlerden uzaklaşır, onları bırakırız.']
    ], bilgi: 'Vitir namazının üçüncü rekâtında okunur.' },
  { ad: 'Kunut Duası 2', parca: true, ayet: [
      ['اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ', 'Allâhümme iyyâke na\u2019büdü ve leke nusallî ve nescüd', 'Allah\u2019ım! Yalnız sana kulluk ederiz; sana namaz kılar ve sana secde ederiz.'],
      ['وَإِلَيْكَ نَسْعَى وَنَحْفِدُ', 'Ve ileyke nes\u2019â ve nahfid', 'Sana koşar, hizmetinde bulunuruz.'],
      ['نَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ', 'Nercû rahmeteke ve nahşâ azâbek', 'Rahmetini umar, azabından korkarız.'],
      ['إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ', 'İnne azâbeke bil-küffâri mülhık', 'Şüphesiz senin azabın, inkâr edenlere mutlaka ulaşır.']
    ], bilgi: 'Vitir namazının üçüncü rekâtında, Kunut Duası 1\u2019den sonra okunur.' }
];
