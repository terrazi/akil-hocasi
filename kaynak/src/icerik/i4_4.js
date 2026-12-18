/* ===== 4. sınıf İngilizce · Homes & Houses & Neighbourhoods (Maarif Modeli 5. teması) ===== */

const ING4_ODA = [
  ['living room', 'oturma odası', 'living rum'], ['bedroom', 'yatak odası', 'bedrum'],
  ['kitchen', 'mutfak', 'kiçın'], ['bathroom', 'banyo', 'bathrum'],
  ['dining room', 'yemek odası', 'dayning rum'], ['hall', 'hol', 'hol'],
  ['balcony', 'balkon', 'belkıni'], ['garden', 'bahçe', 'gardın'],
  ['garage', 'garaj', 'garaj'], ['stairs', 'merdiven', 'steırs'],
  ['roof', 'çatı', 'ruf'], ['door', 'kapı', 'dor']
];
const ING4_ESYA = [
  ['soufa', 'koltuk', 'soufa'], ['armchair', 'tekli koltuk', 'armçeir'],
  ['table', 'masa', 'teybıl'], ['chair', 'sandalye', 'çeir'],
  ['bed', 'yatak', 'bed'], ['wardrobe', 'gardırop', 'vordrob'],
  ['fridge', 'buzdolabı', 'fric'], ['oven', 'fırın', 'avın'],
  ['mirror', 'ayna', 'mirır'], ['carpet', 'halı', 'karpit'],
  ['lamp', 'lamba', 'lemp'], ['curtain', 'perde', 'körtın'],
  ['shelf', 'raf', 'şelf'], ['television', 'televizyon', 'telivijın']
];
const ING4_MAHALLE = [
  ['school', 'okul', 'skul'], ['park', 'park', 'park'],
  ['hospital', 'hastane', 'hospitıl'], ['pharmacy', 'eczane', 'farmısi'],
  ['bakery', 'fırın', 'beykıri'], ['market', 'market', 'market'],
  ['library', 'kütüphane', 'laybreri'], ['post office', 'postane', 'post ofis'],
  ['bank', 'banka', 'benk'], ['bus stop', 'otobüs durağı', 'bas stop'],
  ['playground', 'oyun alanı', 'pleygraund'], ['restaurant', 'lokanta', 'restorant']
];
ingTurkcesi('i4OdaTr', 'İNG.4.5.1', ING4_ODA); ingIngilizcesi('i4OdaIng', 'İNG.4.5.1', ING4_ODA); ingOkunus('i4OdaOk', 'İNG.4.5.1', ING4_ODA);
ingTurkcesi('i4EsyaTr', 'İNG.4.5.2', ING4_ESYA); ingIngilizcesi('i4EsyaIng', 'İNG.4.5.2', ING4_ESYA); ingOkunus('i4EsyaOk', 'İNG.4.5.2', ING4_ESYA);
ingTurkcesi('i4MahalleTr', 'İNG.4.5.3', ING4_MAHALLE); ingIngilizcesi('i4MahalleIng', 'İNG.4.5.3', ING4_MAHALLE); ingOkunus('i4MahalleOk', 'İNG.4.5.3', ING4_MAHALLE);
ingKonu({ id: 'i4-11-1', sinif: 4, birim: 10, ad: 'Rooms in the House: Evimizdeki odalar', cikti: 'İNG.4.5.1',
  tablo: ING4_ODA,
  tanit: [['living room', '🛋️'], ['bedroom', '🛏️'], ['kitchen', '🍳'], ['bathroom', '🛁']],
  giris: 'Merhaba! Evimizdeki odaların İngilizcesini öğrenelim.', seritYazi: 'Odalar',
  ikili: ['Ev içinde', 'Ev dışında'],
  ikiliAdim: [
    ['Bazı bölümler evin içinde, bazıları dışındadır.', null, null, 'İç / dış'],
    ['"kitchen" (kiçın) mutfak demektir.', 0, 'kitchen'],
    ['"garden" (gardın) bahçe demektir.', 1, 'garden'],
    ['"bedroom" (bedrum) yatak odası demektir.', 0, 'bedroom'],
    ['"balcony" (belkıni) balkon demektir.', 1, 'balcony'],
    ['"bathroom" (bathrum) banyo demektir.', 0, 'bathroom'],
    ['"roof" (ruf) çatı demektir.', 1, 'roof']
  ],
  ikiliSes: 'Bölümleri evin içi ve dışı olarak ayırabiliriz.', ikiliSerit: 'İç · dış',
  kalip: [
    ['"Where are you?" → Neredesin?', 'Where are you?'],
    ['"I am in the kitchen." → Mutfaktayım.', 'I am in the ...'],
    ['"This is my bedroom." → Burası benim yatak odam.', 'This is my ...'],
    ['"How many rooms are there?" → Kaç oda var?', 'How many rooms ...?'],
    ['"There are four rooms." → Dört oda var.', 'There are ...']
  ],
  kalipSes: 'Bu kalıplarla evimizi tanıtırız.', kalipSerit: 'Evi tanıtma',
  turler: ['i4OdaTr', 'i4OdaIng', 'i4OdaOk'] });
ingKonu({ id: 'i4-11-2', sinif: 4, birim: 10, ad: 'Furniture: Ev eşyaları', cikti: 'İNG.4.5.2',
  tablo: ING4_ESYA,
  tanit: [['soufa', '🛋️'], ['bed', '🛏️'], ['fridge', '🧊'], ['table', '🪑']],
  giris: 'Evimizdeki eşyaların İngilizcesini öğrenelim.', seritYazi: 'Ev eşyaları',
  ikili: ['Oturma odasında', 'Mutfakta'],
  ikiliAdim: [
    ['Eşyaları bulundukları odaya göre ayıralım.', null, null, 'Oturma odası / mutfak'],
    ['"sofa" (sofa) koltuk demektir.', 0, 'soufa'],
    ['"fridge" (fric) buzdolabı demektir.', 1, 'fridge'],
    ['"television" (telivijın) televizyon demektir.', 0, 'television'],
    ['"oven" (avın) fırın demektir.', 1, 'oven'],
    ['"carpet" (karpit) halı demektir.', 0, 'carpet'],
    ['"table" (teybıl) masa demektir.', 1, 'table']
  ],
  ikiliSes: 'Eşyaları odalarına göre ayırabiliriz.', ikiliSerit: 'Oda · eşya',
  kalip: [
    ['"There is a sofa." → Bir koltuk var.', 'There is ...'],
    ['"There are two chairs." → İki sandalye var.', 'There are ...'],
    ['"The lamp is on the table." → Lamba masanın üstünde.', 'on the table'],
    ['"The bag is under the bed." → Çanta yatağın altında.', 'under the bed'],
    ['"Is there a mirror?" → Ayna var mı?', 'Is there ...?']
  ],
  kalipSes: 'Bu kalıplarla eşyaların yerini anlatırız.', kalipSerit: 'Yer bildirme',
  turler: ['i4EsyaTr', 'i4EsyaIng', 'i4EsyaOk'] });
ingKonu({ id: 'i4-11-3', sinif: 4, birim: 10, ad: 'In My Neighbourhood: Mahallemde', cikti: 'İNG.4.5.3',
  tablo: ING4_MAHALLE,
  tanit: [['school', '🏫'], ['park', '🌳'], ['hospital', '🏥'], ['market', '🛒']],
  giris: 'Mahallemizdeki yerlerin İngilizcesini öğrenelim.', seritYazi: 'Mahallem',
  ikili: ['Alışveriş', 'Hizmet'],
  ikiliAdim: [
    ['Yerleri işlerine göre ayıralım.', null, null, 'Alışveriş / hizmet'],
    ['"market" (market) market demektir.', 0, 'market'],
    ['"hospital" (hospitıl) hastane demektir.', 1, 'hospital'],
    ['"bakery" (beykıri) fırın demektir.', 0, 'bakery'],
    ['"library" (laybreri) kütüphane demektir.', 1, 'library'],
    ['"pharmacy" (farmısi) eczane demektir.', 0, 'pharmacy'],
    ['"post office" (post ofis) postane demektir.', 1, 'post office']
  ],
  ikiliSes: 'Mahalledeki yerleri alışveriş ve hizmet olarak ayırabiliriz.', ikiliSerit: 'Alışveriş · hizmet',
  kalip: [
    ['"Where is the park?" → Park nerede?', 'Where is ...?'],
    ['"It is next to the school." → Okulun yanında.', 'next to'],
    ['"Go straight." → Düz git.', 'Go straight.'],
    ['"Turn left." / "Turn right." → Sola dön. / Sağa dön.', 'Turn left / right'],
    ['"It is between the bank and the bakery." → Banka ile fırının arasında.', 'between ... and ...']
  ],
  kalipSes: 'Bu kalıplarla yer sorar ve yol tarif ederiz.', kalipSerit: 'Yol tarifi',
  turler: ['i4MahalleTr', 'i4MahalleIng', 'i4MahalleOk'] });
