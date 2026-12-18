/* ===== 3. sınıf İngilizce · her üniteye ikinci konu (ek kelimeler ve kalıplar) ===== */

const ING_SELAM2 = [
  ['good afternoon', 'tünaydın', 'gud afternun'], ['good evening', 'iyi akşamlar', 'gud ivning'],
  ['welcome', 'hoş geldin', 'velkım'], ['excuse me', 'affedersiniz', 'ekskyuz mi'],
  ['you are welcome', 'rica ederim', 'yu ar velkım'], ['have a nice day', 'iyi günler', 'hev ı nays dey'],
  ['see you later', 'sonra görüşürüz', 'si yu leytır'], ['take care', 'kendine iyi bak', 'teyk ker'],
  ['how old are you', 'kaç yaşındasın', 'hav old ar yu'], ['I am eight', 'sekiz yaşındayım', 'ay em eyt']
];
const ING_AILE2 = [
  ['grandmother', 'büyükanne', 'grendmadır'], ['grandfather', 'büyükbaba', 'grendfadır'],
  ['aunt', 'teyze, hala', 'ant'], ['uncle', 'dayı, amca', 'ankıl'], ['cousin', 'kuzen', 'kazın'],
  ['baby', 'bebek', 'beybi'], ['parents', 'anne baba', 'perınts'], ['family', 'aile', 'femili'],
  ['son', 'oğul', 'san'], ['daughter', 'kız evlat', 'dotır']
];
const ING_SEVGI2 = [
  ['friend', 'arkadaş', 'frend'], ['teacher', 'öğretmen', 'tiçır'], ['neighbour', 'komşu', 'neybır'],
  ['classmate', 'sınıf arkadaşı', 'klasmeyt'], ['doctor', 'doktor', 'doktır'], ['nurse', 'hemşire', 'nörs'],
  ['driver', 'şoför', 'drayvır'], ['farmer', 'çiftçi', 'farmır'], ['baker', 'fırıncı', 'beykır'],
  ['police officer', 'polis', 'polis ofisır']
];
const ING_DUYGU2 = [
  ['tired', 'yorgun', 'tayırd'], ['sleepy', 'uykulu', 'slipi'], ['hungry', 'aç', 'hangri'],
  ['thirsty', 'susuz', 'törsti'], ['angry', 'kızgın', 'engri'], ['scared', 'korkmuş', 'skerd'],
  ['surprised', 'şaşkın', 'sörprayzd'], ['excited', 'heyecanlı', 'eksaytıd'], ['bored', 'sıkılmış', 'bord'],
  ['proud', 'gururlu', 'praud']
];
const ING_OYUNCAK2 = [
  ['puzzle', 'yapboz', 'pazıl'], ['kite', 'uçurtma', 'kayt'], ['marble', 'misket', 'marbıl'],
  ['robot', 'robot', 'robot'], ['balloon', 'balon', 'bılun'], ['drum', 'davul', 'dram'],
  ['skateboard', 'kaykay', 'skeytbord'], ['swing', 'salıncak', 'sving'], ['slide', 'kaydırak', 'slayd'],
  ['rope', 'ip', 'roup']
];
const ING_EV2 = [
  ['kitchen', 'mutfak', 'kiçın'], ['bedroom', 'yatak odası', 'bedrum'], ['bathroom', 'banyo', 'bathrum'],
  ['living room', 'oturma odası', 'living rum'], ['garden', 'bahçe', 'gardın'], ['balcony', 'balkon', 'balkoni'],
  ['stairs', 'merdiven', 'sterz'], ['roof', 'çatı', 'ruf'], ['wall', 'duvar', 'vol'], ['floor', 'yer, kat', 'flor']
];
const ING_SEHIR2 = [
  ['hospital', 'hastane', 'hospitıl'], ['library', 'kütüphane', 'laybreri'], ['market', 'market', 'market'],
  ['bakery', 'fırın', 'beykıri'], ['pharmacy', 'eczane', 'farmısi'], ['museum', 'müze', 'myuziım'],
  ['park', 'park', 'park'], ['street', 'sokak', 'strit'], ['bridge', 'köprü', 'bric'], ['mosque', 'cami', 'mosk']
];
const ING_ULASIM2 = [
  ['bicycle', 'bisiklet', 'baysikıl'], ['motorcycle', 'motosiklet', 'motırsaykıl'], ['truck', 'kamyon', 'trak'],
  ['tractor', 'traktör', 'traktır'], ['boat', 'kayık', 'bot'], ['ship', 'gemi', 'şip'],
  ['helicopter', 'helikopter', 'helikoptır'], ['ambulance', 'ambulans', 'ambulıns'],
  ['fire truck', 'itfaiye aracı', 'fayır trak'], ['taxi', 'taksi', 'teksi']
];
const ING_HAVA2 = [
  ['foggy', 'sisli', 'fogi'], ['stormy', 'fırtınalı', 'stormi'], ['hot', 'sıcak', 'hat'],
  ['cold', 'soğuk', 'kold'], ['warm', 'ılık', 'vorm'], ['wet', 'ıslak', 'vet'],
  ['dry', 'kuru', 'dray'], ['rainbow', 'gökkuşağı', 'reynbou'], ['thunder', 'gök gürültüsü', 'thandır'],
  ['umbrella', 'şemsiye', 'ambrelı']
];
const ING_DOGA2 = [
  ['mountain', 'dağ', 'mauntın'], ['river', 'nehir', 'rivır'], ['lake', 'göl', 'leyk'],
  ['sea', 'deniz', 'si'], ['forest', 'orman', 'forıst'], ['beach', 'plaj', 'biç'],
  ['grass', 'çimen', 'gras'], ['leaf', 'yaprak', 'lif'], ['stone', 'taş', 'stoun'], ['soil', 'toprak', 'soyl']
];

ingTurkcesi('iSelam2Tr', 'İNG.3.1.1', ING_SELAM2); ingIngilizcesi('iSelam2Ing', 'İNG.3.1.1', ING_SELAM2); ingOkunus('iSelam2Ok', 'İNG.3.1.1', ING_SELAM2);
ingTurkcesi('iAile2Tr', 'İNG.3.2.1', ING_AILE2); ingIngilizcesi('iAile2Ing', 'İNG.3.2.1', ING_AILE2); ingOkunus('iAile2Ok', 'İNG.3.2.1', ING_AILE2);
ingTurkcesi('iSevgi2Tr', 'İNG.3.3.1', ING_SEVGI2); ingIngilizcesi('iSevgi2Ing', 'İNG.3.3.1', ING_SEVGI2); ingOkunus('iSevgi2Ok', 'İNG.3.3.1', ING_SEVGI2);
ingTurkcesi('iDuygu2Tr', 'İNG.3.4.1', ING_DUYGU2); ingIngilizcesi('iDuygu2Ing', 'İNG.3.4.1', ING_DUYGU2); ingOkunus('iDuygu2Ok', 'İNG.3.4.1', ING_DUYGU2);
ingTurkcesi('iOyun2Tr', 'İNG.3.5.1', ING_OYUNCAK2); ingIngilizcesi('iOyun2Ing', 'İNG.3.5.1', ING_OYUNCAK2); ingOkunus('iOyun2Ok', 'İNG.3.5.1', ING_OYUNCAK2);
ingTurkcesi('iEv2Tr', 'İNG.3.6.1', ING_EV2); ingIngilizcesi('iEv2Ing', 'İNG.3.6.1', ING_EV2); ingOkunus('iEv2Ok', 'İNG.3.6.1', ING_EV2);
ingTurkcesi('iSehir2Tr', 'İNG.3.7.1', ING_SEHIR2); ingIngilizcesi('iSehir2Ing', 'İNG.3.7.1', ING_SEHIR2); ingOkunus('iSehir2Ok', 'İNG.3.7.1', ING_SEHIR2);
ingTurkcesi('iUlas2Tr', 'İNG.3.8.1', ING_ULASIM2); ingIngilizcesi('iUlas2Ing', 'İNG.3.8.1', ING_ULASIM2); ingOkunus('iUlas2Ok', 'İNG.3.8.1', ING_ULASIM2);
ingTurkcesi('iHava2Tr', 'İNG.3.9.1', ING_HAVA2); ingIngilizcesi('iHava2Ing', 'İNG.3.9.1', ING_HAVA2); ingOkunus('iHava2Ok', 'İNG.3.9.1', ING_HAVA2);
ingTurkcesi('iDoga2Tr', 'İNG.3.10.1', ING_DOGA2); ingIngilizcesi('iDoga2Ing', 'İNG.3.10.1', ING_DOGA2); ingOkunus('iDoga2Ok', 'İNG.3.10.1', ING_DOGA2);

ingKonu({ id: 'i3-1-2', birim: 0, ad: 'More Greetings: Günün selamları', cikti: 'İNG.3.1.1',
  tablo: ING_SELAM2,
  tanit: [['good afternoon', '☀️'], ['good evening', '🌆'], ['welcome', '🤗'], ['take care', '👋']],
  giris: 'Günün farklı saatlerindeki selamları öğrenelim.', seritYazi: 'Günün selamları',
  ikili: ['Selam', 'Nezaket'],
  ikiliAdim: [
    ['"good afternoon" (gud afternun) tünaydın demektir.', 0, 'good afternoon'],
    ['"excuse me" (ekskyuz mi) affedersiniz demektir.', 1, 'excuse me'],
    ['"good evening" (gud ivning) iyi akşamlar demektir.', 0, 'good evening'],
    ['"you are welcome" (yu ar velkım) rica ederim demektir.', 1, 'you are welcome'],
    ['"welcome" (velkım) hoş geldin demektir.', 0, 'welcome'],
    ['"take care" (teyk ker) kendine iyi bak demektir.', 1, 'take care']
  ],
  ikiliSes: 'Selam sözleriyle nezaket sözlerini ayırabiliriz.', ikiliSerit: 'Selam · nezaket',
  kalip: [
    ['"How old are you?" → Kaç yaşındasın?', 'How old are you?'],
    ['"I am eight years old." → Sekiz yaşındayım.', 'I am eight.'],
    ['"Have a nice day!" → İyi günler!', 'Have a nice day!'],
    ['"See you later!" → Sonra görüşürüz!', 'See you later!'],
    ['"Excuse me, please." → Affedersiniz, lütfen.', 'Excuse me.']
  ],
  kalipSes: 'Bu kalıplarla kibarca konuşabiliriz.', kalipSerit: 'Nezaket kalıpları',
  turler: ['iSelam2Tr', 'iSelam2Ing', 'iSelam2Ok'] });

ingKonu({ id: 'i3-2-2', birim: 1, ad: 'My Relatives: Akrabalarım', cikti: 'İNG.3.2.1',
  tablo: ING_AILE2,
  tanit: [['grandmother', '👵'], ['grandfather', '👴'], ['aunt', '👩'], ['cousin', '🧒']],
  giris: 'Akrabalarımızı İngilizce söyleyelim.', seritYazi: 'Akrabalarım',
  ikili: ['Büyükler', 'Çocuklar'],
  ikiliAdim: [
    ['"grandmother" (grendmadır) büyükanne demektir.', 0, 'grandmother'],
    ['"baby" (beybi) bebek demektir.', 1, 'baby'],
    ['"grandfather" (grendfadır) büyükbaba demektir.', 0, 'grandfather'],
    ['"cousin" (kazın) kuzen demektir.', 1, 'cousin'],
    ['"aunt" (ant) teyze ya da hala demektir.', 0, 'aunt'],
    ['"son" (san) oğul demektir.', 1, 'son']
  ],
  ikiliSes: 'Akrabaları büyükler ve çocuklar olarak ayırabiliriz.', ikiliSerit: 'Büyükler · çocuklar',
  kalip: [
    ['"This is my grandmother." → Bu benim büyükannem.', 'This is my ...'],
    ['"I have a cousin." → Bir kuzenim var.', 'I have a ...'],
    ['"My family is big." → Ailem kalabalık.', 'My family is ...'],
    ['"Who is this?" → Bu kim?', 'Who is this?'],
    ['"She is my aunt." → O benim teyzem.', 'She is my ...']
  ],
  kalipSes: 'Akrabalarımızı bu kalıplarla tanıtabiliriz.', kalipSerit: 'Tanıtma kalıpları',
  turler: ['iAile2Tr', 'iAile2Ing', 'iAile2Ok'] });

ingKonu({ id: 'i3-3-2', birim: 2, ad: 'People Around Me: Çevremdeki insanlar', cikti: 'İNG.3.3.1',
  tablo: ING_SEVGI2,
  tanit: [['teacher', '👩‍🏫'], ['doctor', '👨‍⚕️'], ['farmer', '👨‍🌾'], ['friend', '🧑‍🤝‍🧑']],
  giris: 'Çevremizdeki insanları İngilizce tanıyalım.', seritYazi: 'Çevremdeki insanlar',
  ikili: ['Okulda', 'Şehirde'],
  ikiliAdim: [
    ['"teacher" (tiçır) öğretmen demektir.', 0, 'teacher'],
    ['"doctor" (doktır) doktor demektir.', 1, 'doctor'],
    ['"classmate" (klasmeyt) sınıf arkadaşı demektir.', 0, 'classmate'],
    ['"driver" (drayvır) şoför demektir.', 1, 'driver'],
    ['"friend" (frend) arkadaş demektir.', 0, 'friend'],
    ['"baker" (beykır) fırıncı demektir.', 1, 'baker']
  ],
  ikiliSes: 'İnsanları okulda ve şehirde görmemize göre ayırabiliriz.', ikiliSerit: 'Okul · şehir',
  kalip: [
    ['"She is my teacher." → O benim öğretmenim.', 'She is my ...'],
    ['"He is a doctor." → O bir doktor.', 'He is a ...'],
    ['"I love my family." → Ailemi seviyorum.', 'I love ...'],
    ['"They are my friends." → Onlar benim arkadaşlarım.', 'They are ...'],
    ['"Thank you, teacher." → Teşekkürler öğretmenim.', 'Thank you!']
  ],
  kalipSes: 'Sevdiğimiz insanları bu kalıplarla anlatırız.', kalipSerit: 'Sevgi kalıpları',
  turler: ['iSevgi2Tr', 'iSevgi2Ing', 'iSevgi2Ok'] });

ingKonu({ id: 'i3-4-2', birim: 3, ad: 'How Do You Feel?: Nasıl hissediyorsun?', cikti: 'İNG.3.4.1',
  tablo: ING_DUYGU2,
  tanit: [['hungry', '🍽️'], ['tired', '😴'], ['angry', '😠'], ['excited', '🤩']],
  giris: 'Duygularımızı İngilizce söyleyelim.', seritYazi: 'Duygular',
  ikili: ['Vücut duygusu', 'İç duygu'],
  ikiliAdim: [
    ['"hungry" (hangri) aç demektir.', 0, 'hungry'],
    ['"angry" (engri) kızgın demektir.', 1, 'angry'],
    ['"thirsty" (törsti) susuz demektir.', 0, 'thirsty'],
    ['"proud" (praud) gururlu demektir.', 1, 'proud'],
    ['"sleepy" (slipi) uykulu demektir.', 0, 'sleepy'],
    ['"bored" (bord) sıkılmış demektir.', 1, 'bored']
  ],
  ikiliSes: 'Bazı duygular bedenimizle, bazıları içimizle ilgilidir.', ikiliSerit: 'Beden · iç dünya',
  kalip: [
    ['"How do you feel?" → Nasıl hissediyorsun?', 'How do you feel?'],
    ['"I am hungry." → Açım.', 'I am ...'],
    ['"Are you tired?" → Yorgun musun?', 'Are you ...?'],
    ['"I am not angry." → Kızgın değilim.', 'I am not ...'],
    ['"Don\u2019t be scared." → Korkma.', 'Don\u2019t be ...']
  ],
  kalipSes: 'Duygularımızı bu kalıplarla anlatırız.', kalipSerit: 'Duygu kalıpları',
  turler: ['iDuygu2Tr', 'iDuygu2Ing', 'iDuygu2Ok'] });

ingKonu({ id: 'i3-5-2', birim: 4, ad: 'Let\u2019s Play: Oyun zamanı', cikti: 'İNG.3.5.1',
  tablo: ING_OYUNCAK2,
  tanit: [['kite', '🪁'], ['puzzle', '🧩'], ['balloon', '🎈'], ['skateboard', '🛹']],
  giris: 'Oyuncakları ve oyunları İngilizce söyleyelim.', seritYazi: 'Oyun zamanı',
  ikili: ['İçeride', 'Dışarıda'],
  ikiliAdim: [
    ['"puzzle" (pazıl) yapboz demektir.', 0, 'puzzle'],
    ['"kite" (kayt) uçurtma demektir.', 1, 'kite'],
    ['"robot" (robot) robot demektir.', 0, 'robot'],
    ['"slide" (slayd) kaydırak demektir.', 1, 'slide'],
    ['"drum" (dram) davul demektir.', 0, 'drum'],
    ['"swing" (sving) salıncak demektir.', 1, 'swing']
  ],
  ikiliSes: 'Oyuncakları içeride ve dışarıda oynananlar diye ayırabiliriz.', ikiliSerit: 'İçeri · dışarı',
  kalip: [
    ['"Let\u2019s play!" → Hadi oynayalım!', 'Let\u2019s play!'],
    ['"I have a kite." → Bir uçurtmam var.', 'I have a ...'],
    ['"Do you have a puzzle?" → Yapbozun var mı?', 'Do you have ...?'],
    ['"It is my turn." → Sıra bende.', 'It is my turn.'],
    ['"Can I play too?" → Ben de oynayabilir miyim?', 'Can I play too?']
  ],
  kalipSes: 'Oyun oynarken bu kalıpları kullanırız.', kalipSerit: 'Oyun kalıpları',
  turler: ['iOyun2Tr', 'iOyun2Ing', 'iOyun2Ok'] });

ingKonu({ id: 'i3-6-2', birim: 5, ad: 'Rooms in My House: Evimdeki odalar', cikti: 'İNG.3.6.1',
  tablo: ING_EV2,
  tanit: [['kitchen', '🍳'], ['bedroom', '🛏️'], ['bathroom', '🛁'], ['garden', '🌳']],
  giris: 'Evimizdeki odaları İngilizce söyleyelim.', seritYazi: 'Odalar',
  ikili: ['Oda', 'Yapı bölümü'],
  ikiliAdim: [
    ['"kitchen" (kiçın) mutfak demektir.', 0, 'kitchen'],
    ['"roof" (ruf) çatı demektir.', 1, 'roof'],
    ['"bedroom" (bedrum) yatak odası demektir.', 0, 'bedroom'],
    ['"wall" (vol) duvar demektir.', 1, 'wall'],
    ['"bathroom" (bathrum) banyo demektir.', 0, 'bathroom'],
    ['"stairs" (sterz) merdiven demektir.', 1, 'stairs']
  ],
  ikiliSes: 'Odalarla yapı bölümlerini ayırabiliriz.', ikiliSerit: 'Oda · yapı',
  kalip: [
    ['"This is my bedroom." → Bu benim yatak odam.', 'This is my ...'],
    ['"The kitchen is big." → Mutfak büyük.', 'The ... is ...'],
    ['"Where is the bathroom?" → Banyo nerede?', 'Where is ...?'],
    ['"I play in the garden." → Bahçede oynarım.', 'I play in ...'],
    ['"My house has two floors." → Evimin iki katı var.', 'My house has ...']
  ],
  kalipSes: 'Evimizi bu kalıplarla anlatırız.', kalipSerit: 'Ev kalıpları',
  turler: ['iEv2Tr', 'iEv2Ing', 'iEv2Ok'] });

ingKonu({ id: 'i3-7-2', birim: 6, ad: 'Places in the City: Şehirdeki yerler', cikti: 'İNG.3.7.1',
  tablo: ING_SEHIR2,
  tanit: [['hospital', '🏥'], ['library', '📚'], ['bakery', '🥖'], ['park', '🌳']],
  giris: 'Şehirdeki yerleri İngilizce söyleyelim.', seritYazi: 'Şehirdeki yerler',
  ikili: ['Hizmet yeri', 'Açık alan'],
  ikiliAdim: [
    ['"hospital" (hospitıl) hastane demektir.', 0, 'hospital'],
    ['"park" (park) park demektir.', 1, 'park'],
    ['"library" (laybreri) kütüphane demektir.', 0, 'library'],
    ['"street" (strit) sokak demektir.', 1, 'street'],
    ['"pharmacy" (farmısi) eczane demektir.', 0, 'pharmacy'],
    ['"bridge" (bric) köprü demektir.', 1, 'bridge']
  ],
  ikiliSes: 'Yerleri hizmet yerleri ve açık alanlar diye ayırabiliriz.', ikiliSerit: 'Hizmet · açık alan',
  kalip: [
    ['"Where is the library?" → Kütüphane nerede?', 'Where is ...?'],
    ['"It is near the park." → Parkın yakınında.', 'It is near ...'],
    ['"I go to the market." → Markete giderim.', 'I go to ...'],
    ['"The hospital is big." → Hastane büyük.', 'The ... is ...'],
    ['"Let\u2019s go to the museum." → Müzeye gidelim.', 'Let\u2019s go to ...']
  ],
  kalipSes: 'Şehirde yol sorarken bu kalıpları kullanırız.', kalipSerit: 'Yer kalıpları',
  turler: ['iSehir2Tr', 'iSehir2Ing', 'iSehir2Ok'] });

ingKonu({ id: 'i3-8-2', birim: 7, ad: 'Vehicles: Taşıtlar', cikti: 'İNG.3.8.1',
  tablo: ING_ULASIM2,
  tanit: [['bicycle', '🚲'], ['ship', '🚢'], ['ambulance', '🚑'], ['helicopter', '🚁']],
  giris: 'Taşıtları İngilizce söyleyelim.', seritYazi: 'Taşıtlar',
  ikili: ['Karada', 'Suda ya da havada'],
  ikiliAdim: [
    ['"bicycle" (baysikıl) bisiklet demektir.', 0, 'bicycle'],
    ['"ship" (şip) gemi demektir.', 1, 'ship'],
    ['"truck" (trak) kamyon demektir.', 0, 'truck'],
    ['"boat" (bot) kayık demektir.', 1, 'boat'],
    ['"taxi" (teksi) taksi demektir.', 0, 'taxi'],
    ['"helicopter" (helikoptır) helikopter demektir.', 1, 'helicopter']
  ],
  ikiliSes: 'Taşıtları karada, suda ve havada gidenler diye ayırabiliriz.', ikiliSerit: 'Kara · su · hava',
  kalip: [
    ['"I go by bicycle." → Bisikletle giderim.', 'I go by ...'],
    ['"How do you go to school?" → Okula nasıl gidersin?', 'How do you go ...?'],
    ['"The bus is yellow." → Otobüs sarıdır.', 'The ... is ...'],
    ['"I like trains." → Trenleri severim.', 'I like ...'],
    ['"Fasten your seat belt." → Emniyet kemerini tak.', 'Fasten your seat belt.']
  ],
  kalipSes: 'Ulaşımı bu kalıplarla anlatırız.', kalipSerit: 'Ulaşım kalıpları',
  turler: ['iUlas2Tr', 'iUlas2Ing', 'iUlas2Ok'] });

ingKonu({ id: 'i3-9-2', birim: 8, ad: 'How Is the Weather?: Hava nasıl?', cikti: 'İNG.3.9.1',
  tablo: ING_HAVA2,
  tanit: [['foggy', '🌫️'], ['stormy', '⛈️'], ['rainbow', '🌈'], ['umbrella', '☂️']],
  giris: 'Hava durumunu İngilizce anlatalım.', seritYazi: 'Hava nasıl?',
  ikili: ['Hava durumu', 'Sıcaklık'],
  ikiliAdim: [
    ['"foggy" (fogi) sisli demektir.', 0, 'foggy'],
    ['"hot" (hat) sıcak demektir.', 1, 'hot'],
    ['"stormy" (stormi) fırtınalı demektir.', 0, 'stormy'],
    ['"cold" (kold) soğuk demektir.', 1, 'cold'],
    ['"rainbow" (reynbov) gökkuşağı demektir.', 0, 'rainbow'],
    ['"warm" (vorm) ılık demektir.', 1, 'warm']
  ],
  ikiliSes: 'Hava olaylarıyla sıcaklık sözcüklerini ayırabiliriz.', ikiliSerit: 'Hava · sıcaklık',
  kalip: [
    ['"How is the weather?" → Hava nasıl?', 'How is the weather?'],
    ['"It is rainy today." → Bugün yağmurlu.', 'It is ... today.'],
    ['"Take your umbrella." → Şemsiyeni al.', 'Take your ...'],
    ['"It is very hot." → Hava çok sıcak.', 'It is very ...'],
    ['"I like snowy days." → Karlı günleri severim.', 'I like ... days.']
  ],
  kalipSes: 'Hava durumunu bu kalıplarla anlatırız.', kalipSerit: 'Hava kalıpları',
  turler: ['iHava2Tr', 'iHava2Ing', 'iHava2Ok'] });

ingKonu({ id: 'i3-10-2', birim: 9, ad: 'In Nature: Doğada', cikti: 'İNG.3.10.1',
  tablo: ING_DOGA2,
  tanit: [['mountain', '⛰️'], ['river', '🏞️'], ['forest', '🌲'], ['beach', '🏖️']],
  giris: 'Doğadaki yerleri İngilizce söyleyelim.', seritYazi: 'Doğada',
  ikili: ['Su', 'Kara'],
  ikiliAdim: [
    ['"river" (rivır) nehir demektir.', 0, 'river'],
    ['"mountain" (mauntın) dağ demektir.', 1, 'mountain'],
    ['"lake" (leyk) göl demektir.', 0, 'lake'],
    ['"forest" (forıst) orman demektir.', 1, 'forest'],
    ['"sea" (si) deniz demektir.', 0, 'sea'],
    ['"stone" (stoun) taş demektir.', 1, 'stone']
  ],
  ikiliSes: 'Doğadaki yerleri su ve kara olarak ayırabiliriz.', ikiliSerit: 'Su · kara',
  kalip: [
    ['"I like nature." → Doğayı severim.', 'I like ...'],
    ['"Look at the mountain!" → Dağa bak!', 'Look at ...!'],
    ['"The sea is blue." → Deniz mavidir.', 'The ... is ...'],
    ['"Let\u2019s protect nature." → Doğayı koruyalım.', 'Let\u2019s protect ...'],
    ['"Don\u2019t drop litter." → Çöp atma.', 'Don\u2019t ...']
  ],
  kalipSes: 'Doğayı bu kalıplarla anlatır ve koruruz.', kalipSerit: 'Doğa kalıpları',
  turler: ['iDoga2Tr', 'iDoga2Ing', 'iDoga2Ok'] });
