/* ===== 3. sınıf Türkçe · 3. Tema (3): metin türleri; görsel okuma; "de/da" yazımı =====
   Program: T.O.3.4 (metin türü), T.O.3.6 (görsel okuma), T.Y.3.3 (yazım kuralları) */

/* ---------- t3-3-5 Metin türleri: şiir, hikâye, bilgilendirici metin ---------- */
/* Şiirler bu program için özgün yazılmıştır. [başlık, dizeler] */
const SIIR = [
  ['Yağmur', ['Damla damla iner yağmur,', 'Pencereme vurur durur.', 'Toprak içer, çiçek güler,', 'Bahçem yeni bir ad bulur.']],
  ['Bahçemdeki Kiraz', ['Bahçemde bir kiraz ağacı,', 'Dallarında kırmızı boncuk.', 'Kuşlar konar sabah sabah,', 'Her birinde ayrı soluk.']],
  ['Kardan Adam', ['Bir kazma, bir kova, bir havuç,', 'Avluda bekler kardan adam.', 'Güneş çıkınca üzülmez,', 'Bilir ki döner her akşam.']],
  ['Kitabım', ['Sayfaları birer kapı,', 'Açtım mı başka diyar.', 'Ne tren ne de bilet,', 'Yalnız okumak yeter var.']],
  ['Deniz', ['Mavi bir örtü serilmiş,', 'Ucu görünmez uzakta.', 'Dalgalar sayar durur,', 'Kıyıdaki her taşı tek tek.']],
  ['Dedemin Eli', ['Dedemin eli nasırlı,', 'Toprak kokar avucu.', 'Tuttuğunda elimden,', 'Isınır bütün kışım.']],
  ['Baharın Müjdesi', ['Önce bir leylek geldi,', 'Sonra ılık bir rüzgâr.', 'Dalda bir tomurcuk güldü,', 'Haber verdi: bahar var.']],
  ['Sınıfım', ['Yirmi sıra, yirmi dost,', 'Bir tahta, bir de tebeşir.', 'Her sabah yeni bir soru,', 'Her soru bize yeni şehir.']],
  ['Karınca', ['Küçücük ama yılmaz,', 'Taşır kendinden ağır.', 'Yorulur ama durmaz,', 'Yazdan kışa hazır.']],
  ['Gece', ['Lambalar birer birer söner,', 'Ay nöbete durur damda.', 'Yıldızlar fısıldaşır,', 'Uyu der, yarın var da.']]
];
/* [başlık, metin, tür] — hikâye ve bilgilendirici metin örnekleri (özgün) */
const TUR_METIN = [
  ['Kayıp Kalem', 'Zeynep sabah çantasını açtığında kırmızı kalemini bulamadı. Bütün sırayı aradı, çantasını boşalttı. Sonra Can\'ın sırasında gördü onu. Can utanarak "Dün yanlışlıkla benim çantama girmiş." dedi. Zeynep gülümsedi ve kalemi aldı.', 'hikâye'],
  ['Arıların Dansı', 'Arılar çiçek bulduklarında kovana döner ve bir dans yapar. Bu dansın yönü çiçeğin güneşe göre yerini, süresi ise uzaklığını anlatır. Böylece diğer arılar çiçeği kolayca bulur.', 'bilgilendirici'],
  ['Komşunun Kedisi', 'Mert her sabah kapının önünde bir kedi buluyordu. Önce su koydu, sonra biraz mama. Bir hafta sonra kedi Mert\'i görünce koşarak geliyordu. Mert ona Pamuk adını verdi.', 'hikâye'],
  ['Su Döngüsü', 'Güneş denizlerdeki suyu ısıtır, su buharlaşıp yükselir. Yükseldikçe soğur ve bulutları oluşturur. Bulutlar ağırlaşınca yağmur yağar. Yağan su yeniden denizlere döner. Buna su döngüsü denir.', 'bilgilendirici'],
  ['İlk Bisiklet', 'Ali doğum gününde bisiklet istemişti. Sabah balkona çıktığında mavi bisikleti gördü. İlk denemede düştü, ikinci denemede yine. Üçüncüsünde babası elini bıraktı ve Ali tek başına pedal çevirdi.', 'hikâye'],
  ['Kemiklerimiz', 'Vücudumuzda iki yüzden fazla kemik vardır. Kemikler bize şekil verir, organlarımızı korur ve hareket etmemizi sağlar. Süt ve süt ürünleri kemiklerimizin güçlenmesine yardımcı olur.', 'bilgilendirici'],
  ['Mahalle Bahçesi', 'Sokağın köşesindeki boş arsayı çocuklar temizledi. Büyükler fide getirdi. Herkes bir sıra ekti. Yaz gelince domatesler kızardı. Mahallede ilk salatayı birlikte yediler.', 'hikâye'],
  ['Göçmen Kuşlar', 'Bazı kuşlar kış gelmeden sıcak ülkelere göç eder. Yollarını güneşe, yıldızlara ve yeryüzü şekillerine bakarak bulurlar. Leylekler ve kırlangıçlar göçmen kuşlardandır.', 'bilgilendirici'],
  ['Unutulan Şemsiye', 'Yağmur başlayınca Defne şemsiyesini açtı. Durakta bekleyen yaşlı amcanın şemsiyesi yoktu. Defne şemsiyeyi ona uzattı ve koşarak eve gitti. O gün ıslandı ama yolda hep gülümsedi.', 'hikâye'],
  ['Ormanların Önemi', 'Ormanlar havayı temizler, toprağı tutar ve pek çok canlıya yuva olur. Bir ağaç yılda kilolarca tozu süzer. Ormanları korumak hepimizin görevidir.', 'bilgilendirici']
];
const TUR_OZELLIK = {
  'şiir': ['dizelerden oluşur', 'kıtalara ayrılır', 'genellikle ölçü ve uyak vardır', 'duyguları yoğun anlatır'],
  'hikâye': ['olay, kişi, yer ve zaman vardır', 'bir olay anlatılır', 'giriş, gelişme ve sonuç bölümü vardır', 'kişilerin başından geçenler anlatılır'],
  'bilgilendirici': ['bilgi vermek için yazılır', 'gerçek bilgiler içerir', 'duygu değil bilgi öne çıkar', 'açıklamalar ve örnekler yer alır']
};
turEkle('tnTur', 'T.O.3.4', function (r) {
  const siirMi = r() < 0.34;
  if (siirMi) {
    const x = r.pick(SIIR), s = secenekKur(r, 'şiir', ['hikâye', 'bilgilendirici metin', 'mektup']);
    return okumaEkle({ q: 'Bu metin hangi türdedir?', gk: 'tn|s|' + x[0], opts: s.opts, ans: s.ans, why: 'Dizelerden oluşuyor ve bir duyguyu yoğun anlatıyor; bu bir şiirdir.' }, x[1].join('\n'), x[0]);
  }
  const x = r.pick(TUR_METIN), dogru = x[2] === 'hikâye' ? 'hikâye' : 'bilgilendirici metin';
  const s = secenekKur(r, dogru, ['şiir', dogru === 'hikâye' ? 'bilgilendirici metin' : 'hikâye', 'tebrik kartı']);
  return okumaEkle({ q: 'Bu metin hangi türdedir?', gk: 'tn|m|' + x[0], opts: s.opts, ans: s.ans,
    why: dogru === 'hikâye' ? 'Metinde kişiler, bir yer, bir zaman ve başlarından geçen bir olay var; bu bir hikâyedir.' : 'Metin bir konuda bilgi veriyor, gerçek bilgiler içeriyor; bu bilgilendirici bir metindir.' }, x[1], x[0]);
});
turEkle('tnOzellik', 'T.O.3.4', function (r) {
  const t = r.pick(['şiir', 'hikâye', 'bilgilendirici']), ad = t === 'bilgilendirici' ? 'Bilgilendirici metin' : (t === 'şiir' ? 'Şiir' : 'Hikâye');
  const d = r.pick(TUR_OZELLIK[t]), baska = r.shuffle(Object.keys(TUR_OZELLIK).filter(function (k) { return k !== t; })).map(function (k) { return r.pick(TUR_OZELLIK[k]); });
  const s = secenekKur(r, d, baska.concat([r.pick(TUR_OZELLIK[baska.length ? Object.keys(TUR_OZELLIK).filter(function (k) { return k !== t; })[0] : t])]));
  return { q: ad + ' için aşağıdakilerden hangisi doğrudur?', gk: 'tno|' + t + '|' + d, opts: s.opts, ans: s.ans, why: ad + ' türünde ' + d + '.' };
});
turEkle('tnDize', 'T.O.3.4', function (r) {                          /* şiirde dize ve kıta sayısı */
  const x = r.pick(SIIR), dize = x[1].length;
  const s = secenekKur(r, String(dize), [String(dize + 1), String(dize - 1), String(dize + 2)]);
  return okumaEkle({ q: 'Bu şiir kaç dizeden oluşmaktadır?', gk: 'tnd|' + x[0], opts: s.opts, ans: s.ans, why: 'Şiirin her satırına dize denir. Bu şiirde ' + dize + ' dize vardır.' }, x[1].join('\n'), x[0]);
});

konu({ id: 't3-3-5', sinif: 3, ders: 'tur', birim: 2, ad: 'Metin türleri: şiir, hikâye, bilgilendirici metin', cikti: 'T.O.3.4',
  bolumler: ['Şiir', 'Hikâye', 'Bilgilendirici metin'],
  sahneler: [
    sMetin(0, 'Şiir: dizelerden oluşur', [
      ['Damla damla iner yağmur,', 'Şiirin her satırına dize deriz.'],
      ['Pencereme vurur durur.', 'Dizelerin sonundaki benzer sesler uyaktır: yağmur - durur.'],
      ['Toprak içer, çiçek güler,', 'Şiir duyguları yoğun anlatır.'],
      ['Bahçem yeni bir ad bulur.', 'Dört dize bir araya gelince kıta olur.']
    ], ['Şiir dizelerden oluşur, kıtalara ayrılır.', 'Şiir = dize + kıta + uyak']),
    sOrnek(1, 'Hikâyede dört unsur', [
      ['Hikâyede her zaman bir olay anlatılır.', 'Zeynep kalemini kaybetti, sonra buldu.', 'Olay'],
      ['Olayı yaşayan kişiler vardır.', '*Zeynep*, *Can*', 'Kişiler'],
      ['Olayın geçtiği bir yer vardır.', '*sınıf*', 'Yer'],
      ['Olayın geçtiği bir zaman vardır.', '*sabah*', 'Zaman']
    ], ['Hikâyede olay, kişi, yer ve zaman bulunur.', 'Olay · Kişi · Yer · Zaman']),
    sKart(2, 'Bilgilendirici metin', [
      ['Amacı', 'Bir konuda bilgi vermektir.'],
      ['İçeriği', 'Gerçek bilgiler, açıklamalar ve örnekler yer alır.'],
      ['Nasıl anlarız?', 'Duygu ya da hayal değil, bilgi öne çıkıyorsa bilgilendirici metindir.']
    ], ['Bilgi veriyorsa bilgilendirici metindir.', 'Bilgi verir → bilgilendirici'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [], s2 = r.shuffle(SIIR).slice(0, 2), m = r.shuffle(TUR_METIN);
      s2.forEach(function (x) { l.push({ ad: x[0] + ': "' + x[1][0] + '"', grup: 0, neden: 'Dizelerden oluşuyor; bu bir şiirdir.' }); });
      const h = m.filter(function (x) { return x[2] === 'hikâye'; }).slice(0, 2);
      const b = m.filter(function (x) { return x[2] === 'bilgilendirici'; }).slice(0, 2);
      h.forEach(function (x) { l.push({ ad: x[0] + ': "' + x[1].slice(0, 46) + '…"', grup: 1, neden: 'Kişiler, yer, zaman ve bir olay var; bu bir hikâyedir.' }); });
      b.forEach(function (x) { l.push({ ad: x[0] + ': "' + x[1].slice(0, 46) + '…"', grup: 2, neden: 'Bir konuda gerçek bilgi veriyor; bilgilendirici metindir.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Metinleri türlerine göre ayır. Dizelerden mi oluşuyor, bir olay mı anlatıyor, bilgi mi veriyor?', gruplar: ['Şiir', 'Hikâye', 'Bilgilendirici'], genis: true, ogeler: tur(), tebrik: 'Harika! Metin türlerini ayırt ediyorsun.' },
      { yonerge: 'Bir tur daha. Önce metnin biçimine, sonra amacına bak.', gruplar: ['Şiir', 'Hikâye', 'Bilgilendirici'], genis: true, ogeler: tur(), tebrik: 'Doğru! Biçim ve amaç türü belli eder.' },
      { yonerge: 'Son tur. Duygu mu, olay mı, bilgi mi öne çıkıyor?', gruplar: ['Şiir', 'Hikâye', 'Bilgilendirici'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Üç türü de tanıdın.' }
    ];
  }),
  turler: ['tnTur', 'tnOzellik', 'tnDize'], bolumTur: [['tnDize', 'tnOzellik'], ['tnTur'], ['tnTur', 'tnOzellik']] });

/* ---------- t3-3-6 Görsel okuma: tablo ve grafik ---------- */
const GO_KONU = [
  { ad: 'En sevdiği meyve', ogeler: ['Elma', 'Çilek', 'Muz', 'Karpuz', 'Kiraz'], birim: 'öğrenci', emoji: '🍎' },
  { ad: 'Okula geliş biçimi', ogeler: ['Yürüyerek', 'Servisle', 'Arabayla', 'Bisikletle'], birim: 'öğrenci', emoji: '🚌' },
  { ad: 'En sevdiği ders', ogeler: ['Türkçe', 'Matematik', 'Fen', 'Beden Eğitimi', 'Müzik'], birim: 'öğrenci', emoji: '📚' },
  { ad: 'Evdeki kitap sayısı', ogeler: ['0-10', '11-30', '31-60', '60+'], birim: 'öğrenci', emoji: '📖' },
  { ad: 'En sevdiği mevsim', ogeler: ['İlkbahar', 'Yaz', 'Sonbahar', 'Kış'], birim: 'öğrenci', emoji: '🌤️' },
  { ad: 'Beslediği hayvan', ogeler: ['Kedi', 'Köpek', 'Kuş', 'Balık'], birim: 'öğrenci', emoji: '🐾' },
  { ad: 'Haftalık okunan kitap', ogeler: ['1. hafta', '2. hafta', '3. hafta', '4. hafta'], birim: 'kitap', emoji: '📕' },
  { ad: 'Sınıf kitaplığına bağış', ogeler: ['3-A', '3-B', '3-C', '3-D'], birim: 'kitap', emoji: '🎁' }
];
function goVeri(r) {
  const k = r.pick(GO_KONU), v = k.ogeler.map(function (o) { return [o, r.int(2, 14)]; });
  while (v.filter(function (x) { return x[1] === Math.max.apply(null, v.map(function (y) { return y[1]; })); }).length > 1) v[r.int(0, v.length - 1)][1] = r.int(2, 14);
  while (v.filter(function (x) { return x[1] === Math.min.apply(null, v.map(function (y) { return y[1]; })); }).length > 1) v[r.int(0, v.length - 1)][1] = r.int(2, 14);
  return { k: k, v: v, top: v.reduce(function (a, b) { return a + b[1]; }, 0) };
}
function goSvg(r, d) { return r() < 0.5 ? noktaGrafikSvg(d.v, d.k.ad) : sekilGrafikSvg(d.v, d.k.emoji, d.k.birim); }
function goKimlik(d) { return d.k.ad + d.v.map(function (x) { return x[0] + x[1]; }).join(''); }
turEkle('goEnCok', 'T.O.3.6', function (r) {
  const d = goVeri(r), mx = Math.max.apply(null, d.v.map(function (x) { return x[1]; })), en = d.v.filter(function (x) { return x[1] === mx; })[0];
  const s = secenekKur(r, en[0], d.v.filter(function (x) { return x !== en; }).map(function (x) { return x[0]; }));
  return { q: 'Grafiğe göre en çok hangisi seçilmiştir?', svg: goSvg(r, d), gk: 'goe|' + goKimlik(d), opts: s.opts, ans: s.ans, why: en[0] + ' ' + mx + ' ile en yüksek değere sahiptir.' };
});
turEkle('goEnAz', 'T.O.3.6', function (r) {
  const d = goVeri(r), mn = Math.min.apply(null, d.v.map(function (x) { return x[1]; })), en = d.v.filter(function (x) { return x[1] === mn; })[0];
  const s = secenekKur(r, en[0], d.v.filter(function (x) { return x !== en; }).map(function (x) { return x[0]; }));
  return { q: 'Grafiğe göre en az hangisi seçilmiştir?', svg: goSvg(r, d), gk: 'goa|' + goKimlik(d), opts: s.opts, ans: s.ans, why: en[0] + ' ' + mn + ' ile en düşük değere sahiptir.' };
});
turEkle('goKac', 'T.O.3.6', function (r) {
  const d = goVeri(r), x = r.pick(d.v);
  const s = secenekKur(r, String(x[1]), [String(x[1] + 1), String(x[1] - 1), String(x[1] + 2), String(Math.max(1, x[1] - 2))]);
  return { q: '"' + x[0] + '" için grafikte kaç ' + d.k.birim + ' gösterilmiştir?', svg: goSvg(r, d), gk: 'gok|' + goKimlik(d) + '|' + x[0], opts: s.opts, ans: s.ans, why: 'Grafikte "' + x[0] + '" karşısında ' + x[1] + ' ' + d.k.birim + ' görülüyor.' };
});
turEkle('goFark', 'T.O.3.6', function (r) {
  const d = goVeri(r), i = r.int(0, d.v.length - 1); let j = r.int(0, d.v.length - 1); if (j === i) j = (i + 1) % d.v.length;
  const a = d.v[i], b = d.v[j], f = Math.abs(a[1] - b[1]);
  const s = secenekKur(r, String(f), [String(f + 1), String(f + 2), String(Math.max(0, f - 1)), String(a[1] + b[1])]);
  return { q: '"' + a[0] + '" ile "' + b[0] + '" arasındaki fark kaçtır?', svg: goSvg(r, d), gk: 'gof|' + goKimlik(d) + '|' + i + j, opts: s.opts, ans: s.ans, why: a[0] + ': ' + a[1] + ', ' + b[0] + ': ' + b[1] + '. Fark: ' + Math.max(a[1], b[1]) + ' − ' + Math.min(a[1], b[1]) + ' = ' + f };
});
turEkle('goToplam', 'T.O.3.6', function (r) {
  const d = goVeri(r);
  const s = secenekKur(r, String(d.top), [String(d.top + 2), String(d.top - 2), String(d.top + 5), String(d.top - 4)]);
  return { q: 'Grafikteki değerlerin toplamı kaçtır?', svg: goSvg(r, d), gk: 'got|' + goKimlik(d), opts: s.opts, ans: s.ans, why: d.v.map(function (x) { return x[1]; }).join(' + ') + ' = ' + d.top };
});

konu({ id: 't3-3-6', sinif: 3, ders: 'tur', birim: 2, ad: 'Görsel okuma: tablo ve grafik', cikti: 'T.O.3.6',
  bolumler: ['Görseller de okunur', 'Grafikte ne arıyoruz?', 'Karşılaştırma yapalım'],
  sahneler: [
    sSira(0, 'Bir grafiği nasıl okuruz?', [
      ['Merhaba! Bir grafiği okurken önce başlığına bakarız. Başlık, grafiğin neyi anlattığını söyler.', '📝', 'Başlığı oku', 'Önce başlığa bak.'],
      ['Sonra eksenleri inceleriz. Altta neler sıralanmış, yanda hangi sayılar var?', '👀', 'Eksenleri incele', 'Altta neler var, yanda hangi sayılar var?'],
      ['Şimdi değerleri okuruz. Her öğenin karşısındaki sayıyı buluruz.', '🔢', 'Değerleri bul', 'Her öğenin sayısını oku.'],
      ['En sonunda soruyu cevaplarız. En çok, en az, fark ya da toplam soruluyor olabilir.', '💬', 'Soruyu cevapla', 'Soru ne istiyor?']
    ], ['Başlık, eksenler, değerler ve en sonunda cevap.', 'Başlık · eksen · değer · cevap']),
    sOrnek(1, 'Grafikte sık sorulanlar', [
      ['En çok soruluyorsa en yüksek değeri ararız.', 'En uzun sütun ya da en çok simge', 'En çok = en yüksek'],
      ['En az soruluyorsa en düşük değeri ararız.', 'En kısa sütun ya da en az simge', 'En az = en düşük'],
      ['Fark soruluyorsa büyükten küçüğü çıkarırız.', '9 − 5 = 4', 'Fark = büyük − küçük'],
      ['Toplam soruluyorsa bütün değerleri toplarız.', '5 + 9 + 3 + 7 = 24', 'Toplam = hepsini topla']
    ], ['Soruyu okuyup hangi işlemi yapacağına karar ver.', 'Soruyu oku → işlemi seç']),
    sKart(2, 'Aklında kalsın', [
      ['Görsel okuma', 'Tablo, grafik, şema ve işaretleri anlamaktır.'],
      ['İlk adım', 'Başlığı okumak; grafiğin neyi anlattığını anlamak.'],
      ['Dikkat', 'Değeri okurken doğru satıra ya da sütuna baktığından emin ol.']
    ], ['Grafik okumak, metin okumak kadar önemlidir.', 'Görseli de okuruz.'])
  ],
  dene: DeneSecim(function (r) {
    const l = [];
    for (let t = 0; t < 4; t++) {
      const d = goVeri(r), mx = Math.max.apply(null, d.v.map(function (x) { return x[1]; })), mn = Math.min.apply(null, d.v.map(function (x) { return x[1]; }));
      const en = d.v.filter(function (x) { return x[1] === mx; })[0], az = d.v.filter(function (x) { return x[1] === mn; })[0];
      const hedef = t % 2 ? az : en, s = secenekKur(r, hedef[0], d.v.filter(function (x) { return x !== hedef; }).map(function (x) { return x[0]; }));
      l.push({ yonerge: t % 2 ? 'Grafikte en az hangisi seçilmiş?' : 'Grafikte en çok hangisi seçilmiş?', gorsel: goSvg(r, d), soru: d.k.ad, secenekler: s.opts, dogru: s.ans,
        ipucu: t % 2 ? 'En kısa sütunu ya da en az simgeyi ara.' : 'En uzun sütunu ya da en çok simgeyi ara.' });
    }
    return l;
  }),
  turler: ['goEnCok', 'goEnAz', 'goKac', 'goFark', 'goToplam'], bolumTur: [['goKac', 'goEnCok'], ['goEnCok', 'goEnAz'], ['goFark', 'goToplam']] });

/* ---------- t3-3-7 "de/da" yazımı ---------- */
const DE_FIIL = ['geldi', 'gitti', 'güldü', 'koştu', 'şarkı söyledi', 'yardım etti', 'kitap okudu', 'resim yaptı', 'erken kalktı', 'bizi bekledi'];
/* yer adları ve o yerde yapılabilecek işler (anlamlı cümleler için) */
const DE_YER = ['bahçe', 'okul', 'sınıf', 'park', 'orman', 'sokak', 'mutfak', 'salon', 'kütüphane', 'köy', 'pazar', 'durak', 'bakkal', 'balkon', 'avlu', 'kamp', 'müze', 'tren', 'otobüs', 'deniz'];
const DE_YER_FIIL = ['oyun oynadı', 'bekledi', 'oturdu', 'çalıştı', 'kitap okudu', 'resim yaptı', 'arkadaşlarıyla buluştu', 'dinlendi', 'şarkı söyledi', 'bizi bekledi'];
function deEk(s) { const u = trSonUnlu(s), kalin = 'aıou'.indexOf(u) >= 0; return (trSertMi(s) ? 't' : 'd') + (kalin ? 'a' : 'e'); }
turEkle('tdeAyri', 'T.Y.3.3', function (r) {                         /* bağlaç mı ek mi */
  const ad = r.pick(TR_ADLAR), f = r.pick(DE_FIIL), yer = r.pick(DE_YER), yf = r.pick(DE_YER_FIIL);
  const baglac = r() < 0.5;
  if (baglac) {
    const c = ad + ' de ' + f + '.';
    const s = secenekKur(r, 'Ayrı yazılır; "da/de" bağlacıdır.', ['Bitişik yazılır; bulunma ekidir.', 'Kesme işaretiyle ayrılır.', 'Büyük harfle başlar.']);
    return { q: '"' + c + '" cümlesindeki "de" nasıl yazılır? Neden?', gk: 'tde|b|' + ad + f, opts: s.opts, ans: s.ans, why: 'Buradaki "de" cümleden çıkarıldığında anlam bozulmaz ("' + ad + ' ' + f + '."). Demek ki bağlaçtır; ayrı yazılır.' };
  }
  const ek = deEk(yer), c = ad + ' ' + yer + ek + ' ' + yf + '.';
  const s = secenekKur(r, 'Bitişik yazılır; bulunma ekidir.', ['Ayrı yazılır; "da/de" bağlacıdır.', 'Kesme işaretiyle ayrılır.', 'Hiç yazılmaz.']);
  return { q: '"' + c + '" cümlesindeki "' + ek + '" nasıl yazılır? Neden?', gk: 'tde|e|' + yer + f, opts: s.opts, ans: s.ans, why: '"' + yer + ek + '" sözcüğünden "' + ek + '" çıkarılırsa cümlenin anlamı bozulur. Nerede sorusunun cevabıdır; bulunma ekidir, bitişik yazılır.' };
});
turEkle('tdeDogru', 'T.Y.3.3', function (r) {                        /* doğru yazılmış cümleyi seç */
  const ad = r.pick(TR_ADLAR), f = r.pick(DE_FIIL), yer = r.pick(DE_YER), yf = r.pick(DE_YER_FIIL), ek = deEk(yer);
  const baglac = r() < 0.5;
  const dogru = baglac ? ad + ' de ' + f + '.' : ad + ' ' + yer + ek + ' ' + yf + '.';
  const yanlis = baglac ? [ad + 'de ' + f + '.', ad + '\'de ' + f + '.', ad + ' da ' + f + '.'] : [ad + ' ' + yer + ' ' + ek + ' ' + yf + '.', ad + ' ' + yer + '\'' + ek + ' ' + yf + '.', ad + ' ' + yer + ' de ' + yf + '.'];
  const s = secenekKur(r, dogru, yanlis);
  return { q: 'Hangi cümle doğru yazılmıştır?', gk: 'tdd|' + (baglac ? 'b' : 'e') + '|' + ad + yer + f, opts: s.opts, ans: s.ans,
    why: baglac ? '"de" burada bağlaçtır; ayrı yazılır ve kesme işaretiyle ayrılmaz.' : '"' + ek + '" burada bulunma ekidir; bitişik yazılır. Cins isimlerde kesme işareti kullanılmaz.' };
});
turEkle('tdeCikar', 'T.Y.3.3', function (r) {                        /* çıkarma yöntemi */
  const ad = r.pick(TR_ADLAR), f = r.pick(DE_FIIL), yer = r.pick(DE_YER), yf = r.pick(DE_YER_FIIL), ek = deEk(yer);
  const baglac = r() < 0.5, c = baglac ? ad + ' de ' + f + '.' : ad + ' ' + yer + ek + ' ' + yf + '.';
  const s = secenekKur(r, baglac ? 'Anlam bozulmaz; ayrı yazılır.' : 'Anlam bozulur; bitişik yazılır.', baglac ? ['Anlam bozulur; bitişik yazılır.', 'Cümle soru cümlesi olur.', 'Hiçbir şey değişmez; bitişik yazılır.'] : ['Anlam bozulmaz; ayrı yazılır.', 'Cümle olumsuz olur.', 'Hiçbir şey değişmez; ayrı yazılır.']);
  return { q: '"' + c + '" cümlesinden "' + (baglac ? 'de' : ek) + '" çıkarılırsa ne olur?', gk: 'tdc|' + (baglac ? 'b' : 'e') + '|' + ad + yer + f, opts: s.opts, ans: s.ans,
    why: baglac ? 'Çıkarınca "' + ad + ' ' + f + '." olur, anlam bozulmaz. Bu yüzden bağlaçtır ve ayrı yazılır.' : 'Çıkarınca "' + ad + ' ' + yer + ' ' + yf + '." olur, anlam bozulur. Bu yüzden ektir ve bitişik yazılır.' };
});

konu({ id: 't3-3-7', sinif: 3, ders: 'tur', birim: 2, ad: '"de/da" ayrı mı, bitişik mi?', cikti: 'T.Y.3.3',
  bolumler: ['İki ayrı "de"', 'Çıkarma yöntemi', 'Küçük kurallar'],
  sahneler: [
    sIki(0, 'Yazılışı aynı, görevi başka', 'Bağlaç: ayrı', 'Ek: bitişik', [
      ['Merhaba! Türkçede iki ayrı "de" vardır. Biri bağlaçtır, ayrı yazılır; diğeri ektir, bitişik yazılır.', null, null, 'Merhaba! İki ayrı "de" var: biri bağlaç, biri ek.'],
      ['Elif de geldi. Buradaki "de" bağlaçtır, ayrı yazılır.', 0, 'Elif de geldi.'],
      ['Elif bahçede oynadı. Buradaki "de" ektir, bitişik yazılır.', 1, 'Elif bahçede oynadı.'],
      ['Can da kitabı okudu. Kalın ünlülerden sonra "da" olur.', 0, 'Can da okudu.'],
      ['Kitap çantada duruyor. Burada da ek bitişik yazılır.', 1, 'Kitap çantada.']
    ], ['Bağlaç ayrı, ek bitişik yazılır.', 'Bağlaç ayrı · ek bitişik']),
    sOrnek(1, 'Nasıl ayırt ederiz? Çıkarma yöntemi', [
      ['Cümleden "de"yi çıkar. Anlam bozulmuyorsa bağlaçtır, ayrı yazılır.', 'Elif *de* geldi. → Elif geldi. ✓', 'Bozulmuyor → ayrı'],
      ['Anlam bozuluyorsa ektir, bitişik yazılır.', 'Elif bahçe*de* oynadı. → Elif bahçe oynadı. ✗', 'Bozuluyor → bitişik'],
      ['Ek olan "de" nerede sorusunun cevabıdır.', 'Nerede oynadı? *Bahçede.*', 'Nerede? → ek'],
      ['Bağlaç olan "de" dahi, bile anlamı katar.', 'Elif *de* geldi. = Elif *bile* geldi.', 'dahi/bile → bağlaç']
    ], ['Çıkar bak: bozulmazsa ayrı, bozulursa bitişik.', 'Çıkar → bozulmazsa ayrı']),
    sKart(2, 'Küçük ama önemli kurallar', [
      ['Sertleşme', 'Ek olan "de", sert ünsüzden sonra "te/ta" olur: kitapta, ağaçta, sokakta.'],
      ['Bağlaç sertleşmez', 'Bağlaç olan "de/da" asla "te/ta" olmaz: Kitap da güzel.'],
      ['Kesme işareti', 'Bağlaç olan "de" hiçbir zaman kesme işaretiyle ayrılmaz: Elif de geldi.']
    ], ['Ek sertleşir, bağlaç sertleşmez.', 'kitapta (ek) · Kitap da (bağlaç)'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      for (let i = 0; i < 6; i++) {
        const ad = r.pick(TR_ADLAR), f = r.pick(DE_FIIL), yer = r.pick(DE_YER), yf = r.pick(DE_YER_FIIL), ek = deEk(yer);
        const baglac = i % 2 === 0;
        l.push({ ad: baglac ? ad + ' __ ' + f + '.' : ad + ' ' + yer + '__ ' + yf + '.', grup: baglac ? 0 : 1,
          neden: baglac ? 'Çıkarınca "' + ad + ' ' + f + '." olur, anlam bozulmaz: bağlaçtır, ayrı yazılır.' : 'Çıkarınca "' + ad + ' ' + yer + ' ' + yf + '." olur, anlam bozulur: ektir, bitişik yazılır ("' + yer + ek + '").' });
      }
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Boşluğa gelecek "de/da" ayrı mı yazılır, bitişik mi? Çıkarma yöntemini kullan.', gruplar: ['Ayrı yazılır', 'Bitişik yazılır'], genis: true, ogeler: tur(), tebrik: 'Harika! Çıkarma yöntemini iyi kullanıyorsun.' },
      { yonerge: 'Bir tur daha. "de"yi çıkar, anlam bozuluyor mu?', gruplar: ['Ayrı yazılır', 'Bitişik yazılır'], genis: true, ogeler: tur(), tebrik: 'Doğru! Bağlaç ayrı, ek bitişik.' },
      { yonerge: 'Son tur. Nerede sorusunun cevabıysa ektir.', gruplar: ['Ayrı yazılır', 'Bitişik yazılır'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! "de/da" yazımını öğrendin.' }
    ];
  }),
  turler: ['tdeAyri', 'tdeDogru', 'tdeCikar'], bolumTur: [['tdeAyri'], ['tdeCikar'], ['tdeDogru', 'tdeAyri']] });
