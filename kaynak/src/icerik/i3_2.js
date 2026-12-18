/* ===== 3. sınıf İngilizce · 6-10. Üniteler ===== */
const ING_EV = [
  ['house', 'ev', 'haus'], ['room', 'oda', 'rum'], ['kitchen', 'mutfak', 'kiçın'], ['bathroom', 'banyo', 'bathrum'],
  ['bedroom', 'yatak odası', 'bedrum'], ['living room', 'oturma odası', 'living rum'], ['garden', 'bahçe', 'gardın'],
  ['door', 'kapı', 'dor'], ['window', 'pencere', 'vindo'], ['table', 'masa', 'teybıl'], ['chair', 'sandalye', 'çer'],
  ['bed', 'yatak', 'bed'], ['soufa', 'kanepe', 'soufa'], ['lamp', 'lamba', 'lemp'], ['television', 'televizyon', 'telivijın'],
  ['fridge', 'buzdolabı', 'fric'], ['mirror', 'ayna', 'mirır'], ['carpet', 'halı', 'karpit'], ['stairs', 'merdiven', 'sterz'],
  ['balcony', 'balkon', 'belkıni']
];
const ING_SEHIR = [
  ['city', 'şehir', 'siti'], ['school', 'okul', 'skul'], ['hospital', 'hastane', 'hospitıl'], ['park', 'park', 'park'],
  ['library', 'kütüphane', 'laybreri'], ['market', 'market', 'markıt'], ['bakery', 'fırın', 'beykıri'],
  ['pharmacy', 'eczane', 'farmısi'], ['museum', 'müze', 'myuziım'], ['mosque', 'cami', 'mosk'],
  ['bank', 'banka', 'benk'], ['street', 'sokak', 'strit'], ['bridge', 'köprü', 'bric'], ['restaurant', 'lokanta', 'restorant'],
  ['cinema', 'sinema', 'sinıma'], ['zoo', 'hayvanat bahçesi', 'zu'], ['playground', 'oyun parkı', 'pleygraund'],
  ['post office', 'postane', 'post ofis']
];
const ING_ULASIM = [
  ['car', 'araba', 'kar'], ['bus', 'otobüs', 'bas'], ['train', 'tren', 'treyn'], ['plane', 'uçak', 'pleyn'],
  ['ship', 'gemi', 'şip'], ['boat', 'kayık', 'bot'], ['bicycle', 'bisiklet', 'baysikıl'], ['motorcycle', 'motosiklet', 'motosaykıl'],
  ['taxi', 'taksi', 'teksi'], ['truck', 'kamyon', 'trak'], ['subway', 'metro', 'sabvey'], ['tram', 'tramvay', 'trem'],
  ['helicopter', 'helikopter', 'helikoptır'], ['ambulance', 'ambulans', 'embulıns'], ['fire truck', 'itfaiye aracı', 'fayır trak'],
  ['on foot', 'yürüyerek', 'on fut'], ['ticket', 'bilet', 'tikıt'], ['station', 'istasyon', 'steyşın']
];
const ING_HAVA = [
  ['weather', 'hava durumu', 'vedır'], ['sunny', 'güneşli', 'sani'], ['rainy', 'yağmurlu', 'reyni'],
  ['cloudy', 'bulutlu', 'klaudi'], ['snowy', 'karlı', 'snoui'], ['windy', 'rüzgârlı', 'vindi'],
  ['hot', 'sıcak', 'hat'], ['cold', 'soğuk', 'kold'], ['warm', 'ılık', 'vorm'], ['cool', 'serin', 'kul'],
  ['foggy', 'sisli', 'fogi'], ['storm', 'fırtına', 'storm'], ['rainbow', 'gökkuşağı', 'reynbou'],
  ['umbrella', 'şemsiye', 'ambrela'], ['coat', 'palto', 'kot'], ['spring', 'ilkbahar', 'spring'],
  ['summer', 'yaz', 'samır'], ['autumn', 'sonbahar', 'otım'], ['winter', 'kış', 'vintır']
];
const ING_DOGA = [
  ['nature', 'doğa', 'neyçır'], ['tree', 'ağaç', 'tri'], ['flower', 'çiçek', 'flavır'], ['grass', 'çimen', 'gras'],
  ['forest', 'orman', 'forıst'], ['mountain', 'dağ', 'mauntın'], ['river', 'nehir', 'rivır'], ['sea', 'deniz', 'si'],
  ['lake', 'göl', 'leyk'], ['sky', 'gökyüzü', 'skay'], ['sun', 'güneş', 'san'], ['moon', 'ay', 'mun'],
  ['star', 'yıldız', 'star'], ['bird', 'kuş', 'börd'], ['fish', 'balık', 'fiş'], ['butterfly', 'kelebek', 'batırflay'],
  ['animal', 'hayvan', 'enimıl'], ['leaf', 'yaprak', 'lif'], ['stone', 'taş', 'ston'], ['water', 'su', 'votır']
];

ingTurkcesi('iEvTr', 'İNG.3.6.1', ING_EV); ingIngilizcesi('iEvIng', 'İNG.3.6.1', ING_EV); ingOkunus('iEvOk', 'İNG.3.6.1', ING_EV);
ingTurkcesi('iSehirTr', 'İNG.3.7.1', ING_SEHIR); ingIngilizcesi('iSehirIng', 'İNG.3.7.1', ING_SEHIR); ingOkunus('iSehirOk', 'İNG.3.7.1', ING_SEHIR);
ingTurkcesi('iUlasimTr', 'İNG.3.8.1', ING_ULASIM); ingIngilizcesi('iUlasimIng', 'İNG.3.8.1', ING_ULASIM); ingOkunus('iUlasimOk', 'İNG.3.8.1', ING_ULASIM);
ingTurkcesi('iHavaTr', 'İNG.3.9.1', ING_HAVA); ingIngilizcesi('iHavaIng', 'İNG.3.9.1', ING_HAVA); ingOkunus('iHavaOk', 'İNG.3.9.1', ING_HAVA);
ingTurkcesi('iDogaTr', 'İNG.3.10.1', ING_DOGA); ingIngilizcesi('iDogaIng', 'İNG.3.10.1', ING_DOGA); ingOkunus('iDogaOk', 'İNG.3.10.1', ING_DOGA);

/* bütün kelimeleri karıştıran genel tür: ünite sınavlarında kullanılır */
const ING3_TUM = [].concat(ING3_HEPSI, ING_EV, ING_SEHIR, ING_ULASIM, ING_HAVA, ING_DOGA, ING_SAYI);
ingTurkcesi('iTumTr', 'İNG.3.10.2', ING3_TUM); ingIngilizcesi('iTumIng', 'İNG.3.10.2', ING3_TUM);
turEkle('iGrup', 'İNG.3.10.2', function (r) {
  const gruplar = [['ev eşyası', ING_EV], ['şehirdeki yer', ING_SEHIR], ['ulaşım aracı', ING_ULASIM],
    ['hava durumu sözü', ING_HAVA], ['doğayla ilgili', ING_DOGA], ['duygu', ING_DUYGU], ['aile bireyi', ING_AILE]];
  const g = r.pick(gruplar), d = r.pick(g[1]);
  const otekiler = [];
  gruplar.forEach(function (x) { if (x[0] !== g[0]) x[1].forEach(function (y) { otekiler.push(y[0]); }); });
  const s = secenekKur(r, d[0], tekilAl(r.shuffle(otekiler), 3));
  return { q: 'Hangisi bir ' + g[0] + ' adıdır?', gk: 'ig|' + d[0], opts: s.opts, ans: s.ans,
    why: d[0] + ' (' + d[2] + ') = ' + d[1] + '. Bu bir ' + g[0] + ' adıdır.' };
});

ingOkunusTers('iEvOkT', 'İNG.3.6.1', ING_EV); ingOkunusTers('iSehirOkT', 'İNG.3.7.1', ING_SEHIR);
ingOkunusTers('iUlasimOkT', 'İNG.3.8.1', ING_ULASIM); ingOkunusTers('iHavaOkT', 'İNG.3.9.1', ING_HAVA);
ingOkunusTers('iDogaOkT', 'İNG.3.10.1', ING_DOGA); ingOkunusTers('iSelamOkT', 'İNG.3.1.1', ING_SELAM);
ingOkunusTers('iAileOkT', 'İNG.3.2.1', ING_AILE); ingOkunusTers('iDuyguOkT', 'İNG.3.4.1', ING_DUYGU);
ingDisarda('iEvDis', 'İNG.3.6.1', ING_EV, 'ev', [].concat(ING_ULASIM, ING_HAVA, ING_DOGA));
ingDisarda('iSehirDis', 'İNG.3.7.1', ING_SEHIR, 'şehirdeki yerler', [].concat(ING_DUYGU, ING_HAVA, ING_OYUNCAK));
ingDisarda('iUlasimDis', 'İNG.3.8.1', ING_ULASIM, 'ulaşım', [].concat(ING_EV, ING_DOGA, ING_AILE));
ingDisarda('iHavaDis', 'İNG.3.9.1', ING_HAVA, 'hava durumu', [].concat(ING_EV, ING_SEHIR, ING_AILE));
ingDisarda('iDogaDis', 'İNG.3.10.1', ING_DOGA, 'doğa', [].concat(ING_EV, ING_SEHIR, ING_ULASIM));

ingKonu({ id: 'i3-6-1', birim: 5, ad: 'My House: Evim', cikti: 'İNG.3.6.1',
  tablo: ING_EV,
  tanit: [['house', '🏠'], ['kitchen', '🍳'], ['bedroom', '🛏️'], ['garden', '🌳']],
  giris: 'Evimizin bölümlerini İngilizce öğrenelim.', seritYazi: 'Evim',
  ikili: ['Oda', 'Eşya'],
  ikiliAdim: [
    ['Evde odalar ve eşyalar vardır.', null, null, 'Oda / eşya'],
    ['"kitchen" (kiçın) mutfak demektir.', 0, 'kitchen'],
    ['"table" (teybıl) masa demektir.', 1, 'table'],
    ['"bathroom" (bathrum) banyo demektir.', 0, 'bathroom'],
    ['"chair" (çer) sandalye demektir.', 1, 'chair'],
    ['"bedroom" (bedrum) yatak odası demektir.', 0, 'bedroom'],
    ['"lamp" (lemp) lamba demektir.', 1, 'lamp']
  ],
  ikiliSes: 'Odaları ve eşyaları ayırt edelim.', ikiliSerit: 'Oda · eşya',
  kalip: [
    ['"This is my room." → Bu benim odam.', 'This is my room.'],
    ['"There is a table." → Bir masa var.', 'There is a ...'],
    ['"The book is on the table." → Kitap masanın üstünde.', 'on the table'],
    ['"I live in a house." → Bir evde yaşıyorum.', 'I live in ...'],
    ['"Where is the cat?" → Kedi nerede?', 'Where is ...?']
  ],
  kalipSes: 'Evimizi bu kalıplarla anlatırız.', kalipSerit: 'Ev kalıpları',
  turler: ['iEvTr', 'iEvIng', 'iEvOk', 'iEvOkT', 'iEvDis'] });

ingKonu({ id: 'i3-7-1', birim: 6, ad: 'In My City: Şehrimde', cikti: 'İNG.3.7.1',
  tablo: ING_SEHIR,
  tanit: [['school', '🏫'], ['hospital', '🏥'], ['park', '🌳'], ['library', '📚']],
  giris: 'Şehrimizdeki yerleri İngilizce söyleyelim.', seritYazi: 'Şehrim',
  ikili: ['Öğrenme yeri', 'Alışveriş / sağlık'],
  ikiliAdim: [
    ['Şehirde farklı amaçlarla gittiğimiz yerler vardır.', null, null, 'Nereye gideriz?'],
    ['"school" (skul) okul demektir.', 0, 'school'],
    ['"market" (markıt) market demektir.', 1, 'market'],
    ['"library" (laybreri) kütüphane demektir.', 0, 'library'],
    ['"pharmacy" (farmısi) eczane demektir.', 1, 'pharmacy'],
    ['"museum" (myuziım) müze demektir.', 0, 'museum'],
    ['"hospital" (hospitıl) hastane demektir.', 1, 'hospital']
  ],
  ikiliSes: 'Şehirdeki yerleri tanıyalım.', ikiliSerit: 'Şehirdeki yerler',
  kalip: [
    ['"I go to school." → Okula giderim.', 'I go to ...'],
    ['"The park is near my house." → Park evimin yakınında.', 'near my house'],
    ['"Where is the library?" → Kütüphane nerede?', 'Where is ...?'],
    ['"It is next to the bank." → Bankanın yanında.', 'next to ...'],
    ['"Let\u2019s go to the park." → Hadi parka gidelim.', 'Let\u2019s go ...']
  ],
  kalipSes: 'Yer sorarken bu kalıpları kullanırız.', kalipSerit: 'Yer kalıpları',
  turler: ['iSehirTr', 'iSehirIng', 'iSehirOk', 'iSehirOkT', 'iSehirDis'] });

ingKonu({ id: 'i3-8-1', birim: 7, ad: 'Transportation: Ulaşım', cikti: 'İNG.3.8.1',
  tablo: ING_ULASIM,
  tanit: [['car', '🚗'], ['bus', '🚌'], ['plane', '✈️'], ['ship', '🚢']],
  giris: 'Ulaşım araçlarını İngilizce öğrenelim.', seritYazi: 'Ulaşım',
  ikili: ['Karada', 'Havada / denizde'],
  ikiliAdim: [
    ['Araçlar karada, havada ya da denizde gider.', null, null, 'Karada / havada / denizde'],
    ['"bus" (bas) otobüs demektir.', 0, 'bus'],
    ['"plane" (pleyn) uçak demektir.', 1, 'plane'],
    ['"train" (treyn) tren demektir.', 0, 'train'],
    ['"ship" (şip) gemi demektir.', 1, 'ship'],
    ['"bicycle" (baysikıl) bisiklet demektir.', 0, 'bicycle'],
    ['"helicopter" (helikoptır) helikopter demektir.', 1, 'helicopter']
  ],
  ikiliSes: 'Araçları nerede gittiklerine göre ayıralım.', ikiliSerit: 'Araçlar',
  kalip: [
    ['"I go to school by bus." → Okula otobüsle giderim.', 'by bus'],
    ['"I go on foot." → Yürüyerek giderim.', 'on foot'],
    ['"How do you go to school?" → Okula nasıl gidersin?', 'How do you go ...?'],
    ['"My father drives a car." → Babam araba kullanır.', 'drives a car'],
    ['"The train is fast." → Tren hızlıdır.', 'is fast']
  ],
  kalipSes: 'Nasıl gittiğimizi bu kalıplarla söyleriz.', kalipSerit: 'Ulaşım kalıpları',
  turler: ['iUlasimTr', 'iUlasimIng', 'iUlasimOk', 'iUlasimOkT', 'iUlasimDis'] });

ingKonu({ id: 'i3-9-1', birim: 8, ad: 'Weather: Hava durumu', cikti: 'İNG.3.9.1',
  tablo: ING_HAVA,
  tanit: [['sunny', '☀️'], ['rainy', '🌧️'], ['snowy', '❄️'], ['windy', '🌬️']],
  giris: 'Hava durumunu İngilizce anlatalım.', seritYazi: 'Hava durumu',
  ikili: ['Sıcak havalar', 'Soğuk havalar'],
  ikiliAdim: [
    ['Hava sıcak ya da soğuk olabilir.', null, null, 'Sıcak / soğuk'],
    ['"sunny" (sani) güneşli demektir.', 0, 'sunny'],
    ['"snowy" (snovi) karlı demektir.', 1, 'snowy'],
    ['"hot" (hat) sıcak demektir.', 0, 'hot'],
    ['"cold" (kold) soğuk demektir.', 1, 'cold'],
    ['"warm" (vorm) ılık demektir.', 0, 'warm'],
    ['"foggy" (fogi) sisli demektir.', 1, 'foggy']
  ],
  ikiliSes: 'Hava durumu sözlerini öğrenelim.', ikiliSerit: 'Hava sözleri',
  kalip: [
    ['"How is the weather?" → Hava nasıl?', 'How is the weather?'],
    ['"It is sunny today." → Bugün hava güneşli.', 'It is sunny.'],
    ['"It is raining." → Yağmur yağıyor.', 'It is raining.'],
    ['"Take your umbrella." → Şemsiyeni al.', 'Take your umbrella.'],
    ['"I like snowy days." → Karlı günleri severim.', 'I like ...']
  ],
  kalipSes: 'Hava durumunu bu kalıplarla söyleriz.', kalipSerit: 'Hava kalıpları',
  turler: ['iHavaTr', 'iHavaIng', 'iHavaOk', 'iHavaOkT', 'iHavaDis'] });

ingKonu({ id: 'i3-10-1', birim: 9, ad: 'Nature: Doğa', cikti: 'İNG.3.10.1 · İNG.3.10.2',
  tablo: ING_DOGA,
  tanit: [['tree', '🌳'], ['flower', '🌸'], ['sea', '🌊'], ['bird', '🐦']],
  giris: 'Doğadaki varlıkları İngilizce öğrenelim.', seritYazi: 'Doğa',
  ikili: ['Bitki / yer', 'Canlı'],
  ikiliAdim: [
    ['Doğada bitkiler, yerler ve hayvanlar vardır.', null, null, 'Bitki · yer · canlı'],
    ['"tree" (tri) ağaç demektir.', 0, 'tree'],
    ['"bird" (börd) kuş demektir.', 1, 'bird'],
    ['"mountain" (mauntın) dağ demektir.', 0, 'mountain'],
    ['"fish" (fiş) balık demektir.', 1, 'fish'],
    ['"river" (rivır) nehir demektir.', 0, 'river'],
    ['"butterfly" (batırflay) kelebek demektir.', 1, 'butterfly']
  ],
  ikiliSes: 'Doğadaki varlıkları tanıyalım.', ikiliSerit: 'Doğa sözleri',
  kalip: [
    ['"I love nature." → Doğayı seviyorum.', 'I love nature.'],
    ['"Look at the bird!" → Kuşa bak!', 'Look at ...!'],
    ['"The sky is blue." → Gökyüzü mavi.', 'The sky is blue.'],
    ['"Don\u2019t pick the flowers." → Çiçekleri koparma.', 'Don\u2019t pick ...'],
    ['"Let\u2019s plant a tree." → Hadi ağaç dikelim.', 'Let\u2019s plant a tree.']
  ],
  kalipSes: 'Doğayı bu kalıplarla anlatırız.', kalipSerit: 'Doğa kalıpları',
  turler: ['iDogaTr', 'iDogaIng', 'iDogaOk', 'iGrup', 'iTumTr', 'iDogaOkT', 'iDogaDis'] });
