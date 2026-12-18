/* ===== 4. sınıf İngilizce · her üniteye ikinci konu (ek kelimeler ve kalıplar) ===== */

const ING4_KURAL2 = [
  ['stand up', 'ayağa kalk', 'stend ap'], ['sit down', 'otur', 'sit davn'], ['be quiet', 'sessiz ol', 'bi kvayıt'],
  ['open the door', 'kapıyı aç', 'oupın dı dor'], ['close the window', 'pencereyi kapat', 'klouz dı vindou'],
  ['raise your hand', 'elini kaldır', 'reyz yor hend'], ['come in', 'içeri gel', 'kam in'],
  ['look at the board', 'tahtaya bak', 'luk et dı bord'], ['read the text', 'metni oku', 'rid dı tekst'],
  ['write your name', 'adını yaz', 'rayt yor neym']
];
const ING4_ULKE2 = [
  ['Turkey', 'Türkiye', 'törki'], ['England', 'İngiltere', 'inglınd'], ['Germany', 'Almanya', 'cörmıni'],
  ['France', 'Fransa', 'frans'], ['Italy', 'İtalya', 'itıli'], ['Spain', 'İspanya', 'speyn'],
  ['Japan', 'Japonya', 'cıpen'], ['China', 'Çin', 'çaynı'], ['Egypt', 'Mısır', 'icipt'], ['Greece', 'Yunanistan', 'gris']
];
const ING4_KARAKTER2 = [
  ['tall', 'uzun boylu', 'tol'], ['short', 'kısa boylu', 'şort'], ['thin', 'ince', 'thin'],
  ['strong', 'güçlü', 'strong'], ['young', 'genç', 'yang'], ['old', 'yaşlı', 'old'],
  ['clever', 'zeki', 'klevır'], ['brave', 'cesur', 'breyv'], ['curly hair', 'kıvırcık saç', 'körli her'],
  ['blue eyes', 'mavi gözler', 'blu ayz']
];
const ING4_BOSZAMAN2 = [
  ['play chess', 'satranç oynamak', 'pley çes'], ['go cycling', 'bisiklete binmek', 'gou saykling'],
  ['read comics', 'çizgi roman okumak', 'rid komiks'], ['paint a picture', 'resim yapmak', 'peynt ı pikçır'],
  ['play the guitar', 'gitar çalmak', 'pley dı gitar'], ['go swimming', 'yüzmeye gitmek', 'gou sviming'],
  ['watch cartoons', 'çizgi film izlemek', 'voç kartunz'], ['take photos', 'fotoğraf çekmek', 'teyk fotouz'],
  ['collect stamps', 'pul biriktirmek', 'kılekt stemps'], ['fly a kite', 'uçurtma uçurmak', 'flay ı kayt']
];
const ING4_GUN2 = [
  ['wake up', 'uyanmak', 'veyk ap'], ['have breakfast', 'kahvaltı yapmak', 'hev brekfıst'],
  ['brush teeth', 'diş fırçalamak', 'braş tith'], ['get dressed', 'giyinmek', 'get drest'],
  ['go to school', 'okula gitmek', 'gou tu skul'], ['do homework', 'ödev yapmak', 'du houmvörk'],
  ['have dinner', 'akşam yemeği yemek', 'hev dinır'], ['go to bed', 'yatmak', 'gou tu bed'],
  ['in the morning', 'sabahleyin', 'in dı morning'], ['at night', 'geceleyin', 'et nayt']
];
const ING4_BILIM2 = [
  ['magnet', 'mıknatıs', 'megnıt'], ['battery', 'pil', 'betıri'], ['bulb', 'ampul', 'balb'],
  ['wire', 'tel', 'vayır'], ['experiment', 'deney', 'eksperimınt'], ['microscope', 'mikroskop', 'maykroskop'],
  ['telescope', 'teleskop', 'teliskop'], ['thermometer', 'termometre', 'thırmomıtır'],
  ['float', 'yüzmek (suda)', 'flout'], ['sink', 'batmak', 'sink']
];
const ING4_MESLEK2 = [
  ['engineer', 'mühendis', 'encinir'], ['dentist', 'diş hekimi', 'dentist'], ['waiter', 'garson', 'veytır'],
  ['painter', 'ressam', 'peyntır'], ['tailor', 'terzi', 'teylır'], ['postman', 'postacı', 'poustmın'],
  ['pilot', 'pilot', 'paylıt'], ['singer', 'şarkıcı', 'singır'], ['writer', 'yazar', 'raytır'],
  ['scientist', 'bilim insanı', 'sayıntist']
];
const ING4_KIYAFET2 = [
  ['trousers', 'pantolon', 'trauzırz'], ['skirt', 'etek', 'skört'], ['jacket', 'ceket', 'cekıt'],
  ['boots', 'bot', 'buts'], ['sweater', 'kazak', 'svetır'], ['scarf', 'atkı', 'skarf'],
  ['gloves', 'eldiven', 'glavz'], ['socks', 'çorap', 'soks'], ['pyjamas', 'pijama', 'pıcamaz'],
  ['raincoat', 'yağmurluk', 'reynkout']
];
const ING4_ARKADAS2 = [
  ['honest', 'dürüst', 'onıst'], ['polite', 'kibar', 'pılayt'], ['friendly', 'arkadaş canlısı', 'frendli'],
  ['helpful', 'yardımsever', 'helpfıl'], ['share', 'paylaşmak', 'şer'], ['help', 'yardım etmek', 'help'],
  ['apologize', 'özür dilemek', 'ıpolıcayz'], ['listen', 'dinlemek', 'lisın'],
  ['play together', 'birlikte oynamak', 'pley tugedır'], ['best friend', 'en iyi arkadaş', 'best frend']
];
const ING4_YEMEK2 = [
  ['soup', 'çorba', 'sup'], ['rice', 'pilav', 'rays'], ['pasta', 'makarna', 'pasta'],
  ['salad', 'salata', 'salıd'], ['yoghurt', 'yoğurt', 'yogırt'], ['olives', 'zeytin', 'olivz'],
  ['honey', 'bal', 'hani'], ['juice', 'meyve suyu', 'cus'], ['water', 'su', 'votır'], ['tea', 'çay', 'ti']
];

ingTurkcesi('i4Kural2Tr', 'İNG.4.1.1', ING4_KURAL2); ingIngilizcesi('i4Kural2Ing', 'İNG.4.1.1', ING4_KURAL2); ingOkunus('i4Kural2Ok', 'İNG.4.1.1', ING4_KURAL2);
ingTurkcesi('i4Ulke2Tr', 'İNG.4.2.1', ING4_ULKE2); ingIngilizcesi('i4Ulke2Ing', 'İNG.4.2.1', ING4_ULKE2); ingOkunus('i4Ulke2Ok', 'İNG.4.2.1', ING4_ULKE2);
ingTurkcesi('i4Kar2Tr', 'İNG.4.3.1', ING4_KARAKTER2); ingIngilizcesi('i4Kar2Ing', 'İNG.4.3.1', ING4_KARAKTER2); ingOkunus('i4Kar2Ok', 'İNG.4.3.1', ING4_KARAKTER2);
ingTurkcesi('i4Bos2Tr', 'İNG.4.4.1', ING4_BOSZAMAN2); ingIngilizcesi('i4Bos2Ing', 'İNG.4.4.1', ING4_BOSZAMAN2); ingOkunus('i4Bos2Ok', 'İNG.4.4.1', ING4_BOSZAMAN2);
ingTurkcesi('i4Gun2Tr', 'İNG.4.5.1', ING4_GUN2); ingIngilizcesi('i4Gun2Ing', 'İNG.4.5.1', ING4_GUN2); ingOkunus('i4Gun2Ok', 'İNG.4.5.1', ING4_GUN2);
ingTurkcesi('i4Bil2Tr', 'İNG.4.6.1', ING4_BILIM2); ingIngilizcesi('i4Bil2Ing', 'İNG.4.6.1', ING4_BILIM2); ingOkunus('i4Bil2Ok', 'İNG.4.6.1', ING4_BILIM2);
ingTurkcesi('i4Mes2Tr', 'İNG.4.7.1', ING4_MESLEK2); ingIngilizcesi('i4Mes2Ing', 'İNG.4.7.1', ING4_MESLEK2); ingOkunus('i4Mes2Ok', 'İNG.4.7.1', ING4_MESLEK2);
ingTurkcesi('i4Kiy2Tr', 'İNG.4.8.1', ING4_KIYAFET2); ingIngilizcesi('i4Kiy2Ing', 'İNG.4.8.1', ING4_KIYAFET2); ingOkunus('i4Kiy2Ok', 'İNG.4.8.1', ING4_KIYAFET2);
ingTurkcesi('i4Ark2Tr', 'İNG.4.9.1', ING4_ARKADAS2); ingIngilizcesi('i4Ark2Ing', 'İNG.4.9.1', ING4_ARKADAS2); ingOkunus('i4Ark2Ok', 'İNG.4.9.1', ING4_ARKADAS2);
ingTurkcesi('i4Yem2Tr', 'İNG.4.10.1', ING4_YEMEK2); ingIngilizcesi('i4Yem2Ing', 'İNG.4.10.1', ING4_YEMEK2); ingOkunus('i4Yem2Ok', 'İNG.4.10.1', ING4_YEMEK2);

ingKonu({ id: 'i4-1-2', sinif: 4, birim: 0, ad: 'Classroom Language: Sınıf dili', cikti: 'İNG.4.1.1',
  tablo: ING4_KURAL2,
  tanit: [['stand up', '🧍'], ['sit down', '🪑'], ['be quiet', '🤫'], ['raise your hand', '✋']],
  giris: 'Sınıfta kullandığımız İngilizce yönergeleri öğrenelim.', seritYazi: 'Sınıf dili',
  ikili: ['Hareket', 'Nesneyle'],
  ikiliAdim: [
    ['"stand up" (stend ap) ayağa kalk demektir.', 0, 'stand up'],
    ['"open the door" (oupın dı dor) kapıyı aç demektir.', 1, 'open the door'],
    ['"sit down" (sit davn) otur demektir.', 0, 'sit down'],
    ['"close the window" (klouz dı vindov) pencereyi kapat demektir.', 1, 'close the window'],
    ['"raise your hand" (reyz yor hend) elini kaldır demektir.', 0, 'raise your hand'],
    ['"read the text" (rid dı tekst) metni oku demektir.', 1, 'read the text']
  ],
  ikiliSes: 'Yönergeleri hareket ve nesneyle ilgili olanlar diye ayırabiliriz.', ikiliSerit: 'Hareket · nesne',
  kalip: [
    ['"May I come in?" → İçeri girebilir miyim?', 'May I come in?'],
    ['"Can you repeat, please?" → Tekrar eder misiniz?', 'Can you repeat?'],
    ['"I don\u2019t understand." → Anlamıyorum.', 'I don\u2019t understand.'],
    ['"Listen carefully." → Dikkatle dinle.', 'Listen carefully.'],
    ['"Work in pairs." → İkişerli çalışın.', 'Work in pairs.']
  ],
  kalipSes: 'Sınıfta bu kalıpları kullanırız.', kalipSerit: 'Sınıf kalıpları',
  turler: ['i4Kural2Tr', 'i4Kural2Ing', 'i4Kural2Ok'] });

ingKonu({ id: 'i4-2-2', sinif: 4, birim: 1, ad: 'Countries: Ülkeler', cikti: 'İNG.4.2.1',
  tablo: ING4_ULKE2,
  tanit: [['Turkey', '🇹🇷'], ['Japan', '🗾'], ['Egypt', '🏜️'], ['Greece', '🏛️']],
  giris: 'Ülke adlarını İngilizce söyleyelim.', seritYazi: 'Ülkeler',
  ikili: ['Avrupa', 'Avrupa dışı'],
  ikiliAdim: [
    ['"Germany" (cörmıni) Almanya demektir.', 0, 'Germany'],
    ['"Japan" (cıpen) Japonya demektir.', 1, 'Japan'],
    ['"France" (frans) Fransa demektir.', 0, 'France'],
    ['"China" (çaynı) Çin demektir.', 1, 'China'],
    ['"Italy" (itıli) İtalya demektir.', 0, 'Italy'],
    ['"Egypt" (icipt) Mısır demektir.', 1, 'Egypt']
  ],
  ikiliSes: 'Ülkeleri kıtalarına göre ayırabiliriz.', ikiliSerit: 'Kıtalar',
  kalip: [
    ['"Where are you from?" → Nerelisin?', 'Where are you from?'],
    ['"I am from Turkey." → Türkiyeliyim.', 'I am from ...'],
    ['"She is Turkish." → O Türk.', 'She is ...'],
    ['"What is the capital?" → Başkenti nedir?', 'What is the capital?'],
    ['"Ankara is the capital of Turkey." → Ankara Türkiye\u2019nin başkentidir.', '... is the capital of ...']
  ],
  kalipSes: 'Ülke ve milliyet kalıplarını kullanırız.', kalipSerit: 'Ülke kalıpları',
  turler: ['i4Ulke2Tr', 'i4Ulke2Ing', 'i4Ulke2Ok'] });

ingKonu({ id: 'i4-3-2', sinif: 4, birim: 2, ad: 'Describing People: İnsanları tanıtma', cikti: 'İNG.4.3.1',
  tablo: ING4_KARAKTER2,
  tanit: [['tall', '📏'], ['strong', '💪'], ['clever', '🧠'], ['brave', '🦁']],
  giris: 'İnsanları İngilizce tanıtalım.', seritYazi: 'Tanıtma',
  ikili: ['Dış görünüş', 'Kişilik'],
  ikiliAdim: [
    ['"tall" (tol) uzun boylu demektir.', 0, 'tall'],
    ['"clever" (klevır) zeki demektir.', 1, 'clever'],
    ['"curly hair" (körli her) kıvırcık saç demektir.', 0, 'curly hair'],
    ['"brave" (breyv) cesur demektir.', 1, 'brave'],
    ['"blue eyes" (blu ayz) mavi gözler demektir.', 0, 'blue eyes'],
    ['"strong" (strong) güçlü demektir.', 1, 'strong']
  ],
  ikiliSes: 'Dış görünüş ve kişilik sözcüklerini ayırabiliriz.', ikiliSerit: 'Görünüş · kişilik',
  kalip: [
    ['"What does he look like?" → Nasıl görünüyor?', 'What does he look like?'],
    ['"She is tall and clever." → O uzun boylu ve zeki.', 'She is ... and ...'],
    ['"He has curly hair." → Onun kıvırcık saçı var.', 'He has ...'],
    ['"They are friendly." → Onlar arkadaş canlısı.', 'They are ...'],
    ['"I am brave." → Ben cesurum.', 'I am ...']
  ],
  kalipSes: 'İnsanları bu kalıplarla tanıtırız.', kalipSerit: 'Tanıtma kalıpları',
  turler: ['i4Kar2Tr', 'i4Kar2Ing', 'i4Kar2Ok'] });

ingKonu({ id: 'i4-4-2', sinif: 4, birim: 3, ad: 'Hobbies: Hobiler', cikti: 'İNG.4.4.1',
  tablo: ING4_BOSZAMAN2,
  tanit: [['play chess', '♟️'], ['go cycling', '🚲'], ['paint a picture', '🎨'], ['take photos', '📷']],
  giris: 'Hobilerimizi İngilizce anlatalım.', seritYazi: 'Hobiler',
  ikili: ['İçeride', 'Dışarıda'],
  ikiliAdim: [
    ['"play chess" (pley çes) satranç oynamak demektir.', 0, 'play chess'],
    ['"go cycling" (gou saykling) bisiklete binmek demektir.', 1, 'go cycling'],
    ['"read comics" (rid komiks) çizgi roman okumak demektir.', 0, 'read comics'],
    ['"fly a kite" (flay ı kayt) uçurtma uçurmak demektir.', 1, 'fly a kite'],
    ['"play the guitar" (pley dı gitar) gitar çalmak demektir.', 0, 'play the guitar'],
    ['"go swimming" (gou sviming) yüzmeye gitmek demektir.', 1, 'go swimming']
  ],
  ikiliSes: 'Hobileri içeride ve dışarıda yapılanlar diye ayırabiliriz.', ikiliSerit: 'İçeri · dışarı',
  kalip: [
    ['"What is your hobby?" → Hobin nedir?', 'What is your hobby?'],
    ['"I like playing chess." → Satranç oynamayı severim.', 'I like ...ing'],
    ['"Do you like swimming?" → Yüzmeyi sever misin?', 'Do you like ...?'],
    ['"My hobby is painting." → Hobim resim yapmaktır.', 'My hobby is ...'],
    ['"Let\u2019s go cycling." → Bisiklete binelim.', 'Let\u2019s go ...']
  ],
  kalipSes: 'Hobilerimizi bu kalıplarla anlatırız.', kalipSerit: 'Hobi kalıpları',
  turler: ['i4Bos2Tr', 'i4Bos2Ing', 'i4Bos2Ok'] });

ingKonu({ id: 'i4-5-2', sinif: 4, birim: 4, ad: 'Daily Routines: Günlük işler', cikti: 'İNG.4.5.1',
  tablo: ING4_GUN2,
  tanit: [['wake up', '⏰'], ['have breakfast', '🍳'], ['do homework', '📝'], ['go to bed', '🛏️']],
  giris: 'Günlük işlerimizi İngilizce sıralayalım.', seritYazi: 'Günlük işler',
  ikili: ['Sabah', 'Akşam'],
  ikiliAdim: [
    ['"wake up" (veyk ap) uyanmak demektir.', 0, 'wake up'],
    ['"have dinner" (hev dinır) akşam yemeği yemek demektir.', 1, 'have dinner'],
    ['"have breakfast" (hev brekfıst) kahvaltı yapmak demektir.', 0, 'have breakfast'],
    ['"go to bed" (gou tu bed) yatmak demektir.', 1, 'go to bed'],
    ['"get dressed" (get drest) giyinmek demektir.', 0, 'get dressed'],
    ['"do homework" (du houmvörk) ödev yapmak demektir.', 1, 'do homework']
  ],
  ikiliSes: 'Günlük işleri sabah ve akşam yapılanlar diye ayırabiliriz.', ikiliSerit: 'Sabah · akşam',
  kalip: [
    ['"What time do you wake up?" → Saat kaçta uyanırsın?', 'What time do you ...?'],
    ['"I wake up at seven." → Yedide uyanırım.', 'I ... at ...'],
    ['"I go to school in the morning." → Sabahleyin okula giderim.', 'I ... in the morning.'],
    ['"I do my homework at night." → Geceleyin ödevimi yaparım.', 'I ... at night.'],
    ['"Every day I brush my teeth." → Her gün dişlerimi fırçalarım.', 'Every day I ...']
  ],
  kalipSes: 'Günlük işlerimizi bu kalıplarla anlatırız.', kalipSerit: 'Günlük iş kalıpları',
  turler: ['i4Gun2Tr', 'i4Gun2Ing', 'i4Gun2Ok'] });

ingKonu({ id: 'i4-6-2', sinif: 4, birim: 5, ad: 'Science Tools: Bilim araçları', cikti: 'İNG.4.6.1',
  tablo: ING4_BILIM2,
  tanit: [['magnet', '🧲'], ['microscope', '🔬'], ['telescope', '🔭'], ['thermometer', '🌡️']],
  giris: 'Bilim araçlarını İngilizce söyleyelim.', seritYazi: 'Bilim araçları',
  ikili: ['Araç', 'Olay'],
  ikiliAdim: [
    ['"magnet" (megnıt) mıknatıs demektir.', 0, 'magnet'],
    ['"float" (flout) suda yüzmek demektir.', 1, 'float'],
    ['"microscope" (maykroskop) mikroskop demektir.', 0, 'microscope'],
    ['"sink" (sink) batmak demektir.', 1, 'sink'],
    ['"battery" (betıri) pil demektir.', 0, 'battery'],
    ['"experiment" (eksperimınt) deney demektir.', 1, 'experiment']
  ],
  ikiliSes: 'Bilim araçlarıyla olayları ayırabiliriz.', ikiliSerit: 'Araç · olay',
  kalip: [
    ['"Let\u2019s do an experiment." → Bir deney yapalım.', 'Let\u2019s do ...'],
    ['"Does it float or sink?" → Yüzer mi batar mı?', 'Does it ... or ...?'],
    ['"The magnet attracts iron." → Mıknatıs demiri çeker.', 'The ... attracts ...'],
    ['"Look through the microscope." → Mikroskoptan bak.', 'Look through ...'],
    ['"It is very interesting!" → Çok ilginç!', 'It is very ...!']
  ],
  kalipSes: 'Deney yaparken bu kalıpları kullanırız.', kalipSerit: 'Bilim kalıpları',
  turler: ['i4Bil2Tr', 'i4Bil2Ing', 'i4Bil2Ok'] });

ingKonu({ id: 'i4-7-2', sinif: 4, birim: 6, ad: 'More Jobs: Başka meslekler', cikti: 'İNG.4.7.1',
  tablo: ING4_MESLEK2,
  tanit: [['engineer', '👷'], ['dentist', '🦷'], ['pilot', '✈️'], ['scientist', '🔬']],
  giris: 'Daha çok mesleği İngilizce öğrenelim.', seritYazi: 'Meslekler',
  ikili: ['Sağlık ve bilim', 'Sanat ve hizmet'],
  ikiliAdim: [
    ['"dentist" (dentist) diş hekimi demektir.', 0, 'dentist'],
    ['"painter" (peyntır) ressam demektir.', 1, 'painter'],
    ['"scientist" (sayıntist) bilim insanı demektir.', 0, 'scientist'],
    ['"waiter" (veytır) garson demektir.', 1, 'waiter'],
    ['"engineer" (encinir) mühendis demektir.', 0, 'engineer'],
    ['"singer" (singır) şarkıcı demektir.', 1, 'singer']
  ],
  ikiliSes: 'Meslekleri alanlarına göre ayırabiliriz.', ikiliSerit: 'Alanlar',
  kalip: [
    ['"What does she do?" → O ne iş yapar?', 'What does she do?'],
    ['"He is an engineer." → O bir mühendis.', 'He is a/an ...'],
    ['"I want to be a pilot." → Pilot olmak istiyorum.', 'I want to be a ...'],
    ['"Where does he work?" → Nerede çalışır?', 'Where does he work?'],
    ['"She works in a hospital." → O hastanede çalışır.', 'She works in ...']
  ],
  kalipSes: 'Meslekleri bu kalıplarla anlatırız.', kalipSerit: 'Meslek kalıpları',
  turler: ['i4Mes2Tr', 'i4Mes2Ing', 'i4Mes2Ok'] });

ingKonu({ id: 'i4-8-2', sinif: 4, birim: 7, ad: 'Clothes for Seasons: Mevsim kıyafetleri', cikti: 'İNG.4.8.1',
  tablo: ING4_KIYAFET2,
  tanit: [['sweater', '🧥'], ['boots', '👢'], ['scarf', '🧣'], ['raincoat', '🌧️']],
  giris: 'Mevsimlere göre kıyafetleri İngilizce söyleyelim.', seritYazi: 'Mevsim kıyafetleri',
  ikili: ['Kış', 'Yaz'],
  ikiliAdim: [
    ['"sweater" (svetır) kazak demektir.', 0, 'sweater'],
    ['"skirt" (skört) etek demektir.', 1, 'skirt'],
    ['"gloves" (glavz) eldiven demektir.', 0, 'gloves'],
    ['"socks" (soks) çorap demektir.', 1, 'socks'],
    ['"scarf" (skarf) atkı demektir.', 0, 'scarf'],
    ['"trousers" (trauzırz) pantolon demektir.', 1, 'trousers']
  ],
  ikiliSes: 'Kıyafetleri kış ve yaz kıyafetleri diye ayırabiliriz.', ikiliSerit: 'Kış · yaz',
  kalip: [
    ['"What are you wearing?" → Ne giyiyorsun?', 'What are you wearing?'],
    ['"I am wearing a sweater." → Kazak giyiyorum.', 'I am wearing ...'],
    ['"Put on your coat." → Montunu giy.', 'Put on ...'],
    ['"It is cold, wear your scarf." → Hava soğuk, atkını tak.', 'It is ..., wear ...'],
    ['"These boots are mine." → Bu botlar benim.', 'These ... are mine.']
  ],
  kalipSes: 'Kıyafetleri bu kalıplarla anlatırız.', kalipSerit: 'Kıyafet kalıpları',
  turler: ['i4Kiy2Tr', 'i4Kiy2Ing', 'i4Kiy2Ok'] });

ingKonu({ id: 'i4-9-2', sinif: 4, birim: 8, ad: 'Being a Good Friend: İyi arkadaş olmak', cikti: 'İNG.4.9.1',
  tablo: ING4_ARKADAS2,
  tanit: [['honest', '🤝'], ['polite', '🙏'], ['share', '🎁'], ['help', '🙌']],
  giris: 'İyi arkadaş olmayı İngilizce anlatalım.', seritYazi: 'İyi arkadaş',
  ikili: ['Özellik', 'Davranış'],
  ikiliAdim: [
    ['"honest" (onıst) dürüst demektir.', 0, 'honest'],
    ['"share" (şer) paylaşmak demektir.', 1, 'share'],
    ['"polite" (pılayt) kibar demektir.', 0, 'polite'],
    ['"apologize" (ıpolıcayz) özür dilemek demektir.', 1, 'apologize'],
    ['"friendly" (frendli) arkadaş canlısı demektir.', 0, 'friendly'],
    ['"listen" (lisın) dinlemek demektir.', 1, 'listen']
  ],
  ikiliSes: 'Arkadaşlıkta özellikleri ve davranışları ayırabiliriz.', ikiliSerit: 'Özellik · davranış',
  kalip: [
    ['"You are my best friend." → Sen benim en iyi arkadaşımsın.', 'You are my ...'],
    ['"Let\u2019s share." → Paylaşalım.', 'Let\u2019s ...'],
    ['"I am sorry." → Özür dilerim.', 'I am sorry.'],
    ['"Can I help you?" → Yardım edebilir miyim?', 'Can I help you?'],
    ['"Thank you for helping." → Yardımın için teşekkürler.', 'Thank you for ...']
  ],
  kalipSes: 'Arkadaşlarımıza bu kalıplarla davranırız.', kalipSerit: 'Arkadaşlık kalıpları',
  turler: ['i4Ark2Tr', 'i4Ark2Ing', 'i4Ark2Ok'] });

ingKonu({ id: 'i4-10-2', sinif: 4, birim: 9, ad: 'At the Table: Sofrada', cikti: 'İNG.4.10.1',
  tablo: ING4_YEMEK2,
  tanit: [['soup', '🍲'], ['salad', '🥗'], ['honey', '🍯'], ['juice', '🧃']],
  giris: 'Sofradaki yiyecek ve içecekleri İngilizce söyleyelim.', seritYazi: 'Sofrada',
  ikili: ['Yiyecek', 'İçecek'],
  ikiliAdim: [
    ['"soup" (sup) çorba demektir.', 0, 'soup'],
    ['"juice" (cus) meyve suyu demektir.', 1, 'juice'],
    ['"rice" (rays) pilav demektir.', 0, 'rice'],
    ['"water" (votır) su demektir.', 1, 'water'],
    ['"salad" (salıd) salata demektir.', 0, 'salad'],
    ['"tea" (ti) çay demektir.', 1, 'tea']
  ],
  ikiliSes: 'Sofradakileri yiyecek ve içecek diye ayırabiliriz.', ikiliSerit: 'Yiyecek · içecek',
  kalip: [
    ['"I am hungry." → Açım.', 'I am hungry.'],
    ['"What would you like?" → Ne istersiniz?', 'What would you like?'],
    ['"I would like soup, please." → Çorba istiyorum, lütfen.', 'I would like ...'],
    ['"Enjoy your meal!" → Afiyet olsun!', 'Enjoy your meal!'],
    ['"It is delicious." → Çok lezzetli.', 'It is delicious.']
  ],
  kalipSes: 'Sofrada bu kalıpları kullanırız.', kalipSerit: 'Sofra kalıpları',
  turler: ['i4Yem2Tr', 'i4Yem2Ing', 'i4Yem2Ok'] });
