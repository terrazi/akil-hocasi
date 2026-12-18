/* ===== 4. sınıf İngilizce · 6-10. Üniteler ===== */
const ING4_BILIM = [
  ['science', 'bilim', 'sayıns'], ['experiment', 'deney', 'eksperimınt'], ['magnet', 'mıknatıs', 'megnıt'],
  ['float', 'yüzmek (suda)', 'flot'], ['sink', 'batmak', 'sink'], ['heavy', 'ağır', 'hevi'], ['light', 'hafif', 'layt'],
  ['hard', 'sert', 'hard'], ['soft', 'yumuşak', 'soft'], ['hot', 'sıcak', 'hat'], ['cold', 'soğuk', 'kold'],
  ['water', 'su', 'votır'], ['air', 'hava', 'er'], ['soil', 'toprak', 'soyl'], ['plant', 'bitki', 'plent'],
  ['grow', 'büyümek', 'grov'], ['mix', 'karıştırmak', 'miks'], ['melt', 'erimek', 'melt']
];
const ING4_MESLEK = [
  ['doctor', 'doktor', 'doktır'], ['teacher', 'öğretmen', 'tiçır'], ['nurse', 'hemşire', 'nörs'],
  ['engineer', 'mühendis', 'encinir'], ['pilot', 'pilot', 'paylıt'], ['farmer', 'çiftçi', 'farmır'],
  ['cook', 'aşçı', 'kuk'], ['dentist', 'diş hekimi', 'dentist'], ['vet', 'veteriner', 'vet'],
  ['police officer', 'polis', 'polis ofisır'], ['firefighter', 'itfaiyeci', 'fayırfaytır'], ['waiter', 'garson', 'veytır'],
  ['singer', 'şarkıcı', 'singır'], ['painter', 'ressam', 'peyntır'], ['driver', 'şoför', 'drayvır'],
  ['baker', 'fırıncı', 'beykır'], ['tailor', 'terzi', 'teylır'], ['postman', 'postacı', 'postmın']
];
const ING4_KIYAFET = [
  ['shirt', 'gömlek', 'şört'], ['T-shirt', 'tişört', 'ti şört'], ['trousers', 'pantolon', 'trauzırs'],
  ['skirt', 'etek', 'skört'], ['dress', 'elbise', 'dres'], ['jacket', 'ceket', 'cekıt'],
  ['coat', 'palto', 'kot'], ['shoes', 'ayakkabı', 'şuz'], ['socks', 'çorap', 'soks'],
  ['hat', 'şapka', 'het'], ['cap', 'kasket', 'kep'], ['scarf', 'atkı', 'skarf'],
  ['gloves', 'eldiven', 'glavz'], ['boots', 'bot', 'buts'], ['sweater', 'kazak', 'svetır'],
  ['shorts', 'şort', 'şorts'], ['pyjamas', 'pijama', 'pıcamız'], ['raincoat', 'yağmurluk', 'reynkot']
];
const ING4_ARKADAS = [
  ['friend', 'arkadaş', 'frend'], ['best friend', 'en iyi arkadaş', 'best frend'], ['help', 'yardım etmek', 'help'],
  ['share', 'paylaşmak', 'şer'], ['play together', 'birlikte oynamak', 'pley tugedır'], ['honest', 'dürüst', 'anıst'],
  ['polite', 'kibar', 'polayt'], ['friendly', 'arkadaş canlısı', 'frendli'], ['happy', 'mutlu', 'hepi'],
  ['sorry', 'özür dilerim', 'sori'], ['thank you', 'teşekkür ederim', 'tenk yu'], ['welcome', 'rica ederim', 'velkım'],
  ['together', 'birlikte', 'tugedır'], ['classmate', 'sınıf arkadaşı', 'klasmeyt'], ['team', 'takım', 'tim']
];
const ING4_YEMEK = [
  ['bread', 'ekmek', 'bred'], ['cheese', 'peynir', 'çiz'], ['egg', 'yumurta', 'eg'], ['milk', 'süt', 'milk'],
  ['water', 'su', 'votır'], ['tea', 'çay', 'ti'], ['juice', 'meyve suyu', 'cus'], ['soup', 'çorba', 'sup'],
  ['rice', 'pilav', 'rays'], ['chicken', 'tavuk', 'çikın'], ['fish', 'balık', 'fiş'], ['meat', 'et', 'mit'],
  ['salad', 'salata', 'selıd'], ['apple', 'elma', 'epıl'], ['banana', 'muz', 'bınana'], ['orange', 'portakal', 'orinc'],
  ['grapes', 'üzüm', 'greyps'], ['tomato', 'domates', 'tımeyto'], ['potato', 'patates', 'pıteyto'],
  ['yoghurt', 'yoğurt', 'yogırt'], ['honey', 'bal', 'hani'], ['cake', 'kek', 'keyk']
];

ingTurkcesi('i4BilimTr', 'İNG.4.6.1', ING4_BILIM); ingIngilizcesi('i4BilimIng', 'İNG.4.6.1', ING4_BILIM); ingOkunus('i4BilimOk', 'İNG.4.6.1', ING4_BILIM);
ingTurkcesi('i4MeslekTr', 'İNG.4.7.1', ING4_MESLEK); ingIngilizcesi('i4MeslekIng', 'İNG.4.7.1', ING4_MESLEK); ingOkunus('i4MeslekOk', 'İNG.4.7.1', ING4_MESLEK);
ingTurkcesi('i4KiyafetTr', 'İNG.4.8.1', ING4_KIYAFET); ingIngilizcesi('i4KiyafetIng', 'İNG.4.8.1', ING4_KIYAFET); ingOkunus('i4KiyafetOk', 'İNG.4.8.1', ING4_KIYAFET);
ingTurkcesi('i4ArkadasTr', 'İNG.4.9.1', ING4_ARKADAS); ingIngilizcesi('i4ArkadasIng', 'İNG.4.9.1', ING4_ARKADAS);
ingTurkcesi('i4YemekTr', 'İNG.4.10.1', ING4_YEMEK); ingIngilizcesi('i4YemekIng', 'İNG.4.10.1', ING4_YEMEK); ingOkunus('i4YemekOk', 'İNG.4.10.1', ING4_YEMEK);
ingOkunusTers('i4MeslekOkT', 'İNG.4.7.1', ING4_MESLEK); ingOkunusTers('i4KiyafetOkT', 'İNG.4.8.1', ING4_KIYAFET);
ingOkunusTers('i4YemekOkT', 'İNG.4.10.1', ING4_YEMEK); ingOkunusTers('i4BilimOkT', 'İNG.4.6.1', ING4_BILIM);
ingDisarda('i4MeslekDis', 'İNG.4.7.1', ING4_MESLEK, 'meslekler', [].concat(ING4_KIYAFET, ING4_YEMEK));
ingDisarda('i4KiyafetDis', 'İNG.4.8.1', ING4_KIYAFET, 'kıyafetler', [].concat(ING4_MESLEK, ING4_YEMEK));
ingDisarda('i4YemekDis', 'İNG.4.10.1', ING4_YEMEK, 'yiyecek ve içecekler', [].concat(ING4_MESLEK, ING4_KIYAFET));

ingKonu({ id: 'i4-6-1', sinif: 4, birim: 5, ad: 'Fun with Science: Bilimle eğlence', cikti: 'İNG.4.6.1',
  tablo: ING4_BILIM,
  tanit: [['science', '🔬'], ['magnet', '🧲'], ['float', '🛟'], ['sink', '⬇️']],
  giris: 'Bilim sözcüklerini İngilizce öğrenelim.', seritYazi: 'Bilim',
  ikili: ['Yüzer', 'Batar'],
  ikiliAdim: [
    ['Deneylerde cisimlerin yüzüp batmasını gözlemleriz.', null, null, 'float / sink'],
    ['"float" (flot) suda yüzmek demektir.', 0, 'float'],
    ['"sink" (sink) batmak demektir.', 1, 'sink'],
    ['"light" (layt) hafif demektir; hafif cisimler yüzer.', 0, 'light'],
    ['"heavy" (hevi) ağır demektir; ağır cisimler batar.', 1, 'heavy'],
    ['Tahta parçası yüzer.', 0, 'wood'],
    ['Taş batar.', 1, 'stone']
  ],
  ikiliSes: 'Yüzme ve batmayı İngilizce anlatalım.', ikiliSerit: 'float · sink',
  kalip: [
    ['"Let\u2019s do an experiment." → Hadi bir deney yapalım.', 'experiment'],
    ['"The stone sinks." → Taş batar.', 'sinks'],
    ['"The wood floats." → Tahta yüzer.', 'floats'],
    ['"The magnet attracts iron." → Mıknatıs demiri çeker.', 'magnet'],
    ['"Ice melts in the sun." → Buz güneşte erir.', 'melts']
  ],
  kalipSes: 'Deneyleri bu kalıplarla anlatırız.', kalipSerit: 'Bilim kalıpları',
  turler: ['i4BilimTr', 'i4BilimIng', 'i4BilimOk', 'i4BilimOkT'] });

ingKonu({ id: 'i4-7-1', sinif: 4, birim: 6, ad: 'Jobs: Meslekler', cikti: 'İNG.4.7.1',
  tablo: ING4_MESLEK,
  tanit: [['doctor', '👩\u200d⚕️'], ['teacher', '👨\u200d🏫'], ['pilot', '✈️'], ['farmer', '👨\u200d🌾']],
  giris: 'Meslekleri İngilizce öğrenelim.', seritYazi: 'Meslekler',
  ikili: ['Sağlık', 'Diğer'],
  ikiliAdim: [
    ['Meslekler farklı alanlarda hizmet verir.', null, null, 'Alanlar'],
    ['"doctor" (doktır) doktor demektir.', 0, 'doctor'],
    ['"pilot" (paylıt) pilot demektir.', 1, 'pilot'],
    ['"nurse" (nörs) hemşire demektir.', 0, 'nurse'],
    ['"farmer" (farmır) çiftçi demektir.', 1, 'farmer'],
    ['"dentist" (dentist) diş hekimi demektir.', 0, 'dentist'],
    ['"baker" (beykır) fırıncı demektir.', 1, 'baker']
  ],
  ikiliSes: 'Meslekleri tanıyalım.', ikiliSerit: 'Meslekler',
  kalip: [
    ['"What does your father do?" → Baban ne iş yapar?', 'What does ... do?'],
    ['"He is a teacher." → O bir öğretmendir.', 'He is a ...'],
    ['"I want to be a doctor." → Doktor olmak istiyorum.', 'I want to be ...'],
    ['"She works in a hospital." → O bir hastanede çalışır.', 'works in ...'],
    ['"A vet helps animals." → Veteriner hayvanlara yardım eder.', 'helps']
  ],
  kalipSes: 'Meslekleri bu kalıplarla anlatırız.', kalipSerit: 'Meslek kalıpları',
  turler: ['i4MeslekTr', 'i4MeslekIng', 'i4MeslekOk', 'i4MeslekOkT', 'i4MeslekDis'] });

ingKonu({ id: 'i4-8-1', sinif: 4, birim: 7, ad: 'My Clothes: Kıyafetlerim', cikti: 'İNG.4.8.1',
  tablo: ING4_KIYAFET,
  tanit: [['shirt', '👔'], ['shoes', '👟'], ['hat', '🎩'], ['coat', '🧥']],
  giris: 'Kıyafetleri İngilizce söyleyelim.', seritYazi: 'Kıyafetler',
  ikili: ['Kışlık', 'Yazlık'],
  ikiliAdim: [
    ['Hava durumuna göre farklı kıyafetler giyeriz.', null, null, 'Kış / yaz'],
    ['"coat" (kot) palto demektir.', 0, 'coat'],
    ['"shorts" (şorts) şort demektir.', 1, 'shorts'],
    ['"gloves" (glavz) eldiven demektir.', 0, 'gloves'],
    ['"T-shirt" (ti şört) tişört demektir.', 1, 'T-shirt'],
    ['"scarf" (skarf) atkı demektir.', 0, 'scarf'],
    ['"dress" (dres) elbise demektir.', 1, 'dress']
  ],
  ikiliSes: 'Kıyafetleri mevsime göre ayıralım.', ikiliSerit: 'Kıyafetler',
  kalip: [
    ['"What are you wearing?" → Ne giyiyorsun?', 'wearing'],
    ['"I am wearing a blue T-shirt." → Mavi bir tişört giyiyorum.', 'I am wearing ...'],
    ['"Put on your coat." → Paltonu giy.', 'Put on ...'],
    ['"It is cold. Take your scarf." → Hava soğuk. Atkını al.', 'Take your ...'],
    ['"These shoes are nice." → Bu ayakkabılar güzel.', 'These ... are nice.']
  ],
  kalipSes: 'Kıyafetlerimizi bu kalıplarla anlatırız.', kalipSerit: 'Kıyafet kalıpları',
  turler: ['i4KiyafetTr', 'i4KiyafetIng', 'i4KiyafetOk', 'i4KiyafetOkT', 'i4KiyafetDis'] });

ingKonu({ id: 'i4-9-1', sinif: 4, birim: 8, ad: 'My Friends: Arkadaşlarım', cikti: 'İNG.4.9.1',
  tablo: ING4_ARKADAS,
  tanit: [['friend', '🧑\u200d🤝\u200d🧑'], ['share', '🤲'], ['help', '🆘'], ['polite', '🙇']],
  giris: 'Arkadaşlığı İngilizce anlatalım.', seritYazi: 'Arkadaşlarım',
  ikili: ['Davranış', 'Özellik'],
  ikiliAdim: [
    ['Arkadaşlıkta davranışlar ve özellikler önemlidir.', null, null, 'Davranış / özellik'],
    ['"share" (şer) paylaşmak demektir.', 0, 'share'],
    ['"honest" (anıst) dürüst demektir.', 1, 'honest'],
    ['"help" (help) yardım etmek demektir.', 0, 'help'],
    ['"friendly" (frendli) arkadaş canlısı demektir.', 1, 'friendly'],
    ['"play together" (pley tugedır) birlikte oynamak demektir.', 0, 'play together'],
    ['"polite" (polayt) kibar demektir.', 1, 'polite']
  ],
  ikiliSes: 'Arkadaşlık sözcüklerini öğrenelim.', ikiliSerit: 'Arkadaşlık',
  kalip: [
    ['"This is my best friend." → Bu benim en iyi arkadaşım.', 'best friend'],
    ['"We play together." → Birlikte oynarız.', 'We play together.'],
    ['"Can you help me?" → Bana yardım edebilir misin?', 'Can you help me?'],
    ['"Thank you!" → Teşekkür ederim!', 'Thank you!'],
    ['"You are welcome." → Rica ederim.', 'You are welcome.']
  ],
  kalipSes: 'Arkadaşlarımızla bu kalıpları kullanırız.', kalipSerit: 'Arkadaşlık kalıpları',
  turler: ['i4ArkadasTr', 'i4ArkadasIng'] });

ingKonu({ id: 'i4-10-1', sinif: 4, birim: 9, ad: 'Food and Drinks: Yiyecek ve içecekler', cikti: 'İNG.4.10.1',
  tablo: ING4_YEMEK,
  tanit: [['bread', '🍞'], ['milk', '🥛'], ['apple', '🍎'], ['soup', '🍲']],
  giris: 'Yiyecek ve içecekleri İngilizce söyleyelim.', seritYazi: 'Yiyecekler',
  ikili: ['Yiyecek', 'İçecek'],
  ikiliAdim: [
    ['Yiyecekler ve içecekler ayrı gruplardır.', null, null, 'Yiyecek / içecek'],
    ['"bread" (bred) ekmek demektir.', 0, 'bread'],
    ['"milk" (milk) süt demektir.', 1, 'milk'],
    ['"cheese" (çiz) peynir demektir.', 0, 'cheese'],
    ['"juice" (cus) meyve suyu demektir.', 1, 'juice'],
    ['"apple" (epıl) elma demektir.', 0, 'apple'],
    ['"tea" (ti) çay demektir.', 1, 'tea']
  ],
  ikiliSes: 'Yiyecek ve içecekleri ayıralım.', ikiliSerit: 'Yiyecek · içecek',
  kalip: [
    ['"I am hungry." → Acıktım.', 'I am hungry.'],
    ['"I would like some soup." → Biraz çorba istiyorum.', 'I would like ...'],
    ['"Do you like fish?" → Balık sever misin?', 'Do you like ...?'],
    ['"Here you are." → Buyurun.', 'Here you are.'],
    ['"It is delicious!" → Çok lezzetli!', 'delicious']
  ],
  kalipSes: 'Yemekle ilgili bu kalıpları kullanırız.', kalipSerit: 'Yemek kalıpları',
  turler: ['i4YemekTr', 'i4YemekIng', 'i4YemekOk', 'i4YemekOkT', 'i4YemekDis'] });
