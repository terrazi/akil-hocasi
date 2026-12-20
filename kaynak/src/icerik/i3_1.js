/* ===== 3. sınıf İngilizce · 1-5. Üniteler =====
   Kelime tabloları [İngilizce, Türkçe, okunuşu] biçimindedir; okunuş, seslendirmenin doğru olması için yazılır. */
BIRIM['3|ing'] = ['1. Ünite: Greeting (Selamlaşma)', '2. Ünite: My Family (Ailem)', '3. Ünite: People I Love (Sevdiğim İnsanlar)',
  '4. Ünite: Feelings (Duygular)', '5. Ünite: Toys and Games (Oyuncaklar ve Oyunlar)', '6. Ünite: My House (Evim)',
  '7. Ünite: In My City (Şehrimde)', '8. Ünite: Transportation (Ulaşım)', '9. Ünite: Weather (Hava Durumu)', '10. Ünite: Nature (Doğa)',
  '11. Ek Ünite: Classroom Life (Sınıf Hayatı)'];

const ING_SELAM = [
  ['hello', 'merhaba', 'helo'], ['hi', 'selam', 'hay'], ['good morning', 'günaydın', 'gud morning'],
  ['good afternoon', 'tünaydın', 'gud afternun'], ['good evening', 'iyi akşamlar', 'gud ivning'],
  ['good night', 'iyi geceler', 'gud nayt'], ['goodbye', 'hoşça kal', 'gudbay'], ['bye', 'güle güle', 'bay'],
  ['see you', 'görüşürüz', 'si yu'], ['welcome', 'hoş geldin', 'velkım'], ['please', 'lütfen', 'pliz'],
  ['thank you', 'teşekkür ederim', 'tenk yu'], ['sorry', 'özür dilerim', 'sori'], ['yes', 'evet', 'yes'],
  ['no', 'hayır', 'nou'], ['my name is', 'benim adım', 'may neym iz'], ['how are you', 'nasılsın', 'hav ar yu'],
  ['I am fine', 'iyiyim', 'ay em fayn'], ['nice to meet you', 'tanıştığıma memnun oldum', 'nays tu mit yu'],
  ['what is your name', 'adın ne', 'vat iz yor neym']
];
const ING_AILE = [
  ['mother', 'anne', 'madır'], ['father', 'baba', 'fadır'], ['sister', 'kız kardeş', 'sistır'],
  ['brother', 'erkek kardeş', 'bradır'], ['grandmother', 'büyükanne', 'grendmadır'], ['grandfather', 'büyükbaba', 'grendfadır'],
  ['baby', 'bebek', 'beybi'], ['family', 'aile', 'femili'], ['aunt', 'teyze/hala', 'ant'],
  ['uncle', 'amca/dayı', 'ankıl'], ['cousin', 'kuzen', 'kazın'], ['son', 'oğul', 'san'],
  ['daughter', 'kız evlat', 'dotır'], ['parents', 'anne baba', 'perınts'], ['child', 'çocuk', 'çayld'],
  ['home', 'yuva, ev', 'hom'], ['love', 'sevgi, sevmek', 'lav'], ['together', 'birlikte', 'tugedır']
];
const ING_INSAN = [
  ['friend', 'arkadaş', 'frend'], ['teacher', 'öğretmen', 'tiçır'], ['student', 'öğrenci', 'studınt'],
  ['doctor', 'doktor', 'doktır'], ['nurse', 'hemşire', 'nörs'], ['driver', 'şoför', 'drayvır'],
  ['farmer', 'çiftçi', 'farmır'], ['police officer', 'polis', 'polis ofisır'], ['neighbour', 'komşu', 'neybır'],
  ['classmate', 'sınıf arkadaşı', 'klasmeyt'], ['boy', 'erkek çocuk', 'boy'], ['girl', 'kız çocuk', 'görl'],
  ['man', 'adam', 'men'], ['woman', 'kadın', 'vumın'], ['people', 'insanlar', 'pipıl'],
  ['kind', 'nazik', 'kaynd'], ['helpful', 'yardımsever', 'helpfıl'], ['funny', 'komik', 'fani']
];
const ING_DUYGU = [
  ['happy', 'mutlu', 'hepi'], ['sad', 'üzgün', 'sed'], ['angry', 'kızgın', 'engri'],
  ['tired', 'yorgun', 'tayırd'], ['hungry', 'aç', 'hangri'], ['thirsty', 'susamış', 'törsti'],
  ['sleepy', 'uykulu', 'slipi'], ['afraid', 'korkmuş', 'ıfreyd'], ['excited', 'heyecanlı', 'eksaytıd'],
  ['bored', 'sıkılmış', 'bord'], ['sick', 'hasta', 'sik'], ['cold', 'üşümüş', 'kold'],
  ['hot', 'sıcak', 'hat'], ['fine', 'iyi', 'fayn'], ['great', 'harika', 'greyt'],
  ['surprised', 'şaşırmış', 'sırprayzd'], ['calm', 'sakin', 'kam'], ['proud', 'gururlu', 'praud']
];
const ING_OYUNCAK = [
  ['toy', 'oyuncak', 'toy'], ['ball', 'top', 'bol'], ['doll', 'oyuncak bebek', 'dol'],
  ['car', 'araba', 'kar'], ['kite', 'uçurtma', 'kayt'], ['puzzle', 'yapboz', 'pazıl'],
  ['teddy bear', 'oyuncak ayı', 'tedi ber'], ['bicycle', 'bisiklet', 'baysikıl'], ['robot', 'robot', 'robıt'],
  ['train', 'tren', 'treyn'], ['balloon', 'balon', 'bılun'], ['marble', 'misket', 'marbıl'],
  ['skateboard', 'kaykay', 'skeytbord'], ['swing', 'salıncak', 'sving'], ['slide', 'kaydırak', 'slayd'],
  ['hide and seek', 'saklambaç', 'hayd end sik'], ['jump rope', 'ip atlama', 'camp rop'], ['play', 'oynamak', 'pley']
];
const ING_RENK = [
  ['red', 'kırmızı', 'red'], ['blue', 'mavi', 'blu'], ['yellow', 'sarı', 'yelo'], ['green', 'yeşil', 'grin'],
  ['black', 'siyah', 'blek'], ['white', 'beyaz', 'vayt'], ['orange', 'turuncu', 'orinc'], ['purple', 'mor', 'pörpıl'],
  ['pink', 'pembe', 'pink'], ['brown', 'kahverengi', 'braun'], ['grey', 'gri', 'grey']
];
const ING_SAYI = [
  ['one', '1', 'van'], ['two', '2', 'tu'], ['three', '3', 'thri'], ['four', '4', 'for'], ['five', '5', 'fayv'],
  ['six', '6', 'siks'], ['seven', '7', 'sevın'], ['eight', '8', 'eyt'], ['nine', '9', 'nayn'], ['ten', '10', 'ten'],
  ['eleven', '11', 'ilevın'], ['twelve', '12', 'tvelv'], ['thirteen', '13', 'törtin'], ['fourteen', '14', 'fortin'],
  ['fifteen', '15', 'fiftin'], ['sixteen', '16', 'sikstin'], ['seventeen', '17', 'sevıntin'], ['eighteen', '18', 'eytin'],
  ['nineteen', '19', 'nayntin'], ['twenty', '20', 'tventi']
];
/* bütün 1-5. ünite kelimeleri */
const ING3_HEPSI = [].concat(ING_SELAM, ING_AILE, ING_INSAN, ING_DUYGU, ING_OYUNCAK, ING_RENK);

/* ---- ortak soru üreticileri ---- */
function ingTurkcesi(ad, cikti, tablo, baslik) {
  ingKayit(tablo);                                                       /* İngilizce sözcük kaydı: seslendirmede İngilizce parçalar ayrılır */
  turEkle(ad, cikti, function (r) {
    const x = r.pick(tablo), yanlis = tekilAl(r.shuffle(tablo.filter(function (y) { return y[1] !== x[1]; })).map(function (y) { return y[1]; }), 3);
    const s = secenekKur(r, x[1], yanlis);
    return { q: '"' + x[0] + '" kelimesinin Türkçesi nedir?', gk: ad + '|' + x[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
      why: x[0] + ' (' + x[2] + ') = ' + x[1] + '.' };
  });
}
function ingIngilizcesi(ad, cikti, tablo, baslik) {
  ingKayit(tablo);                                                       /* İngilizce sözcük kaydı: seslendirmede İngilizce parçalar ayrılır */
  turEkle(ad, cikti, function (r) {
    const x = r.pick(tablo), yanlis = tekilAl(r.shuffle(tablo.filter(function (y) { return y[0] !== x[0]; })).map(function (y) { return y[0]; }), 3);
    const s = secenekKur(r, x[0], yanlis);
    return { q: '"' + x[1] + '" kelimesinin İngilizcesi hangisidir?', gk: ad + 'i|' + x[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
      why: x[1] + ' = ' + x[0] + ' (' + x[2] + ').' };
  });
}
function ingOkunus(ad, cikti, tablo) {
  ingKayit(tablo);                                                       /* İngilizce sözcük kaydı: seslendirmede İngilizce parçalar ayrılır */
  turEkle(ad, cikti, function (r) {
    const x = r.pick(tablo), yanlis = tekilAl(r.shuffle(tablo.filter(function (y) { return y[2] !== x[2]; })).map(function (y) { return y[2]; }), 3);
    const s = secenekKur(r, x[2], yanlis);
    return { q: '"' + x[0] + '" kelimesi nasıl okunur?', gk: ad + 'o|' + x[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
      why: x[0] + kelimeOkunusAc(x) };
  });
}
function kelimeOkunusAc(x) { return ' kelimesi "' + x[2] + '" biçiminde okunur ve "' + x[1] + '" demektir.'; }

ingTurkcesi('iSelamTr', 'İNG.3.1.1', ING_SELAM); ingIngilizcesi('iSelamIng', 'İNG.3.1.1', ING_SELAM); ingOkunus('iSelamOk', 'İNG.3.1.1', ING_SELAM);
ingTurkcesi('iAileTr', 'İNG.3.2.1', ING_AILE); ingIngilizcesi('iAileIng', 'İNG.3.2.1', ING_AILE); ingOkunus('iAileOk', 'İNG.3.2.1', ING_AILE);
ingTurkcesi('iInsanTr', 'İNG.3.3.1', ING_INSAN); ingIngilizcesi('iInsanIng', 'İNG.3.3.1', ING_INSAN);
ingTurkcesi('iDuyguTr', 'İNG.3.4.1', ING_DUYGU); ingIngilizcesi('iDuyguIng', 'İNG.3.4.1', ING_DUYGU); ingOkunus('iDuyguOk', 'İNG.3.4.1', ING_DUYGU);
ingTurkcesi('iOyuncakTr', 'İNG.3.5.1', ING_OYUNCAK); ingIngilizcesi('iOyuncakIng', 'İNG.3.5.1', ING_OYUNCAK);
ingTurkcesi('iRenkTr', 'İNG.3.5.2', ING_RENK); ingIngilizcesi('iRenkIng', 'İNG.3.5.2', ING_RENK);
ingTurkcesi('iSayiTr', 'İNG.3.2.2', ING_SAYI); ingIngilizcesi('iSayiIng', 'İNG.3.2.2', ING_SAYI);

/* ---- İngilizce konu şablonu: kelime tanıtımı, okunuş, konuşma kalıpları ---- */
function ingKonu(o) {
  const t = o.tablo;
  ingKayit(t);
  (o.kalip || []).forEach(function (x) { String(x[0]).split('\u2192')[0].replace(/"([^"]+)"/g, function (a, c) { ingCumleKayit(c); return a; }); });   /* konuşma kalıbı cümleleri de İngilizce sesle okunur */
  konu({ id: o.id, sinif: o.sinif || 3, ders: 'ing', birim: o.birim, ad: o.ad, cikti: o.cikti,
    bolumler: ['Kelimeler', 'Nasıl okunur?', 'Konuşalım'],
    sahneler: [
      sResim(0, o.ad, o.tanit.map(function (x, i) {
        const k = t.filter(function (y) { return y[0] === x[0]; })[0] || x;
        return ['"' + k[0] + '" okunuşu ' + k[2] + ', anlamı ' + k[1] + '.', x[1], k[0], k[1]];
      }), [o.giris, o.seritYazi]),
      sIki(1, 'Okunuşuna dikkat!', o.ikili[0], o.ikili[1], o.ikiliAdim, [o.ikiliSes, o.ikiliSerit]),
      sKart(2, 'Konuşalım', o.kalip, [o.kalipSes, o.kalipSerit])
    ],
    turler: o.turler, bolumTur: o.bolumTur || [o.turler, o.turler, o.turler],
    dene: DeneEsle(function (r) {
      const tur = function () {
        return r.shuffle(t).slice(0, 5).map(function (x) { return [x[0], x[1]]; });
      };
      return [
        { yonerge: 'İngilizce kelimeleri Türkçe karşılıklarıyla eşleştir.', ciftler: tur(), tebrik: 'Harika! Kelimeleri öğrendin.' },
        { yonerge: 'Bir tur daha eşleştirelim.', ciftler: tur(), tebrik: 'Çok iyi gidiyorsun!' },
        { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler! Bu ünitenin kelimelerini biliyorsun.' }
      ];
    })
  });
}

ingKonu({ id: 'i3-1-1', birim: 0, ad: 'Greeting: Selamlaşma', cikti: 'İNG.3.1.1 · İNG.3.1.2',
  tablo: ING_SELAM,
  tanit: [['hello', '👋'], ['good morning', '🌅'], ['thank you', '🙏'], ['goodbye', '👋']],
  giris: 'Merhaba! İngilizcede selamlaşmayı öğrenelim.', seritYazi: 'Selamlaşma',
  ikili: ['Karşılaşınca', 'Ayrılırken'],
  ikiliAdim: [
    ['Bazı sözler karşılaşınca, bazıları ayrılırken söylenir.', null, null, 'Karşılaşma / ayrılış'],
    ['"hello" (helo) merhaba demektir.', 0, 'hello'],
    ['"goodbye" (gudbay) hoşça kal demektir.', 1, 'goodbye'],
    ['"good morning" (gud morning) günaydın demektir.', 0, 'good morning'],
    ['"see you" (si yu) görüşürüz demektir.', 1, 'see you'],
    ['"hi" (hay) selam demektir.', 0, 'hi'],
    ['"good night" (gud nayt) iyi geceler demektir.', 1, 'good night']
  ],
  ikiliSes: 'Selamlaşma sözlerini karşılaşma ve ayrılış olarak ayırabiliriz.', ikiliSerit: 'Karşılaşma · ayrılış',
  kalip: [
    ['"Hello! What is your name?" → Merhaba! Adın ne?', 'What is your name?'],
    ['"My name is Ali." → Benim adım Ali.', 'My name is ...'],
    ['"How are you?" → Nasılsın?', 'How are you?'],
    ['"I am fine, thank you." → İyiyim, teşekkür ederim.', 'I am fine.'],
    ['"Nice to meet you!" → Tanıştığıma memnun oldum!', 'Nice to meet you!']
  ],
  kalipSes: 'Bu kalıplarla tanışabiliriz.', kalipSerit: 'Tanışma kalıpları',
  turler: ['iSelamTr', 'iSelamIng', 'iSelamOk', 'iSelamOkT'] });

ingKonu({ id: 'i3-2-1', birim: 1, ad: 'My Family: Ailem', cikti: 'İNG.3.2.1 · İNG.3.2.2',
  tablo: ING_AILE,
  tanit: [['mother', '👩'], ['father', '👨'], ['sister', '👧'], ['brother', '👦']],
  giris: 'Şimdi aile bireylerini İngilizce söyleyelim.', seritYazi: 'Ailem',
  ikili: ['Kadın', 'Erkek'],
  ikiliAdim: [
    ['Aile bireylerini kadın ve erkek olarak ayırabiliriz.', null, null, 'Kadın / erkek'],
    ['"mother" (madır) anne demektir.', 0, 'mother'],
    ['"father" (fadır) baba demektir.', 1, 'father'],
    ['"sister" (sistır) kız kardeş demektir.', 0, 'sister'],
    ['"brother" (bradır) erkek kardeş demektir.', 1, 'brother'],
    ['"grandmother" (grendmadır) büyükanne demektir.', 0, 'grandmother'],
    ['"grandfather" (grendfadır) büyükbaba demektir.', 1, 'grandfather']
  ],
  ikiliSes: 'Aile bireylerini tanıyalım.', ikiliSerit: 'Aile bireyleri',
  kalip: [
    ['"This is my mother." → Bu benim annem.', 'This is my ...'],
    ['"I have a brother." → Bir erkek kardeşim var.', 'I have a ...'],
    ['"I love my family." → Ailemi seviyorum.', 'I love my family.'],
    ['"How many brothers do you have?" → Kaç erkek kardeşin var?', 'How many ...?'],
    ['"We are five." → Biz beş kişiyiz.', 'We are five.']
  ],
  kalipSes: 'Ailemizi bu kalıplarla tanıtabiliriz.', kalipSerit: 'Aile kalıpları',
  turler: ['iAileTr', 'iAileIng', 'iAileOk', 'iSayiTr', 'iAileOkT'] });

ingKonu({ id: 'i3-3-1', birim: 2, ad: 'People I Love: Sevdiğim insanlar', cikti: 'İNG.3.3.1',
  tablo: ING_INSAN,
  tanit: [['friend', '🧑\u200d🤝\u200d🧑'], ['teacher', '👩\u200d🏫'], ['doctor', '👩\u200d⚕️'], ['neighbour', '🏘️']],
  giris: 'Çevremizdeki insanları İngilizce tanıyalım.', seritYazi: 'İnsanlar',
  ikili: ['Okulda', 'Toplumda'],
  ikiliAdim: [
    ['Bazı kişileri okulda, bazılarını toplum içinde görürüz.', null, null, 'Okul / toplum'],
    ['"teacher" (tiçır) öğretmen demektir.', 0, 'teacher'],
    ['"doctor" (doktır) doktor demektir.', 1, 'doctor'],
    ['"student" (studınt) öğrenci demektir.', 0, 'student'],
    ['"driver" (drayvır) şoför demektir.', 1, 'driver'],
    ['"classmate" (klasmeyt) sınıf arkadaşı demektir.', 0, 'classmate'],
    ['"farmer" (farmır) çiftçi demektir.', 1, 'farmer']
  ],
  ikiliSes: 'İnsanları okulda ve toplumda görürüz.', ikiliSerit: 'Kim kimdir?',
  kalip: [
    ['"She is my teacher." → O benim öğretmenim.', 'She is my ...'],
    ['"He is my friend." → O benim arkadaşım.', 'He is my ...'],
    ['"My friend is kind." → Arkadaşım naziktir.', 'My friend is ...'],
    ['"I love my teacher." → Öğretmenimi seviyorum.', 'I love ...'],
    ['"Who is she?" → O kim?', 'Who is she?']
  ],
  kalipSes: 'Sevdiğimiz insanları böyle tanıtırız.', kalipSerit: 'Tanıtma kalıpları',
  turler: ['iInsanTr', 'iInsanIng'] });

ingKonu({ id: 'i3-4-1', birim: 3, ad: 'Feelings: Duygular', cikti: 'İNG.3.4.1 · İNG.3.4.2',
  tablo: ING_DUYGU,
  tanit: [['happy', '😀'], ['sad', '😢'], ['hungry', '🍽️'], ['tired', '😴']],
  giris: 'Duygularımızı İngilizce anlatalım.', seritYazi: 'Duygular',
  ikili: ['Olumlu', 'Olumsuz'],
  ikiliAdim: [
    ['Bazı duygular bizi iyi, bazıları zor hissettirir.', null, null, 'Olumlu / olumsuz'],
    ['"happy" (hepi) mutlu demektir.', 0, 'happy'],
    ['"sad" (sed) üzgün demektir.', 1, 'sad'],
    ['"great" (greyt) harika demektir.', 0, 'great'],
    ['"angry" (engri) kızgın demektir.', 1, 'angry'],
    ['"excited" (eksaytıd) heyecanlı demektir.', 0, 'excited'],
    ['"bored" (bord) sıkılmış demektir.', 1, 'bored']
  ],
  ikiliSes: 'Duyguları olumlu ve olumsuz olarak ayırabiliriz.', ikiliSerit: 'Duygular',
  kalip: [
    ['"How are you?" → Nasılsın?', 'How are you?'],
    ['"I am happy." → Mutluyum.', 'I am happy.'],
    ['"I am hungry." → Açım.', 'I am hungry.'],
    ['"Are you tired?" → Yorgun musun?', 'Are you ...?'],
    ['"Don\u2019t be sad." → Üzülme.', 'Don\u2019t be sad.']
  ],
  kalipSes: 'Duygularımızı bu kalıplarla söyleriz.', kalipSerit: 'Duygu kalıpları',
  turler: ['iDuyguTr', 'iDuyguIng', 'iDuyguOk', 'iDuyguOkT'] });

ingKonu({ id: 'i3-5-1', birim: 4, ad: 'Toys and Games: Oyuncaklar', cikti: 'İNG.3.5.1 · İNG.3.5.2',
  tablo: ING_OYUNCAK,
  tanit: [['ball', '⚽'], ['doll', '🪆'], ['kite', '🪁'], ['puzzle', '🧩']],
  giris: 'Oyuncakları ve renkleri İngilizce söyleyelim.', seritYazi: 'Oyuncaklar',
  ikili: ['Oyuncak', 'Oyun'],
  ikiliAdim: [
    ['Bazıları oyuncak, bazıları oynadığımız oyundur.', null, null, 'Oyuncak / oyun'],
    ['"ball" (bol) top demektir.', 0, 'ball'],
    ['"hide and seek" (hayd end sik) saklambaç demektir.', 1, 'hide and seek'],
    ['"doll" (dol) oyuncak bebek demektir.', 0, 'doll'],
    ['"jump rope" (camp rop) ip atlama demektir.', 1, 'jump rope'],
    ['"robot" (robıt) robot demektir.', 0, 'robot'],
    ['"play" (pley) oynamak demektir.', 1, 'play']
  ],
  ikiliSes: 'Oyuncaklarımızı ve oyunlarımızı tanıyalım.', ikiliSerit: 'Oyuncak · oyun',
  kalip: [
    ['"This is my ball." → Bu benim topum.', 'This is my ...'],
    ['"My ball is red." → Topum kırmızı.', 'My ... is red.'],
    ['"Let\u2019s play!" → Hadi oynayalım!', 'Let\u2019s play!'],
    ['"I like my teddy bear." → Oyuncak ayımı seviyorum.', 'I like ...'],
    ['"What colour is it?" → Rengi ne?', 'What colour is it?']
  ],
  kalipSes: 'Oyuncaklarımızı böyle anlatırız.', kalipSerit: 'Oyuncak kalıpları',
  turler: ['iOyuncakTr', 'iOyuncakIng', 'iRenkTr', 'iRenkIng'] });


/* okunuşundan kelimeyi bulma ve gruba ait olmayanı seçme (soru havuzunu genişletir) */
function ingOkunusTers(ad, cikti, tablo) {
  ingKayit(tablo);                                                       /* İngilizce sözcük kaydı: seslendirmede İngilizce parçalar ayrılır */
  turEkle(ad, cikti, function (r) {
    const x = r.pick(tablo), yanlis = tekilAl(r.shuffle(tablo.filter(function (y) { return y[0] !== x[0]; })).map(function (y) { return y[0]; }), 3);
    const s = secenekKur(r, x[0], yanlis);
    return { q: '"' + x[2] + '" biçiminde okunan kelime hangisidir?', gk: ad + 't|' + x[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
      why: x[0] + ' kelimesi "' + x[2] + '" okunur ve "' + x[1] + '" demektir.' };
  });
}
function ingDisarda(ad, cikti, tablo, grupAdi, oteki) {
  ingKayit(tablo); ingKayit(oteki);
  turEkle(ad, cikti, function (r) {
    const d = r.pick(oteki), ucu = r.shuffle(tablo).slice(0, 3).map(function (y) { return y[0]; });
    const s = secenekKur(r, d[0], ucu);
    return { q: 'Hangisi ' + grupAdi + ' ile ilgili DEĞİLDİR?', gk: ad + 'd|' + d[0] + '|' + ucu[0], opts: s.opts, ans: s.ans,
      why: d[0] + ' (' + d[2] + ') = ' + d[1] + '. Bu kelime ' + grupAdi + ' ile ilgili değildir.' };
  });
}
