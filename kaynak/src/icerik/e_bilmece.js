/* ===== Teneffüs Arası · BİLMECELER =====
   b(konu, [[soru, CEVAP, resim], ...]).
   Bilmeceler Türk halk edebiyatının anonim ürünleridir; klasik (geleneksel) biçimleriyle verilmiştir.
   Kaynak türü: anonim halk bilmeceleri (Kültür Portalı, halk bilimi derlemeleri). 12 yaş altı için seçilmiştir. */
const BILMECE = [], BILMECE_KONU = [];
function b(konu, liste) { if (BILMECE_KONU.indexOf(konu) < 0) BILMECE_KONU.push(konu); liste.forEach(function (x) { BILMECE.push({ s: x[0], c: x[1], e: x[2] || '❓', k: konu, g: x[3] || null, ip: x[4] || '', a: x[5] || null, ad: x[6] || null }); }); }

b('Hayvanlar', [
  ['Küçücük kutucuk, içi dolu tatlıcık.', 'ARI KOVANI', '🍯'],
  ['Mini mini kuşlar, camiyi taşlar.', 'ARILAR', '🐝'],
  ['Dağdan gelir taştan gelir, bir kükremiş aslan gelir.', 'SEL', '🌊'],
  ['Boynuzu var, sakalı var; / kayada otlar, dağda kalır.', 'KEÇİ', '🐐'],
  ['Evi var, kapısı yok; / yürür ama ayağı yok.', 'SALYANGOZ', '🐌'],
  ['Ağaçta kilitli sandık.', 'CEVİZ', '🌰'],
  ['Burnu iğne, sesi vız; / yazın bizi uyutmaz.', 'SİVRİSİNEK', '🦟'],
  ['Kara tavuk kanat açmış, yavruları etrafa kaçmış.', 'TAVA VE MISIR', '🌽'],
  ['Sarı yumurta, ak yumurta; biri gider biri doğar.', 'GÜNEŞ VE AY', '🌞'],
  ['İğnesi var terzi değil, teli var kuyumcu değil, bal yapar bakkal değil.', 'ARI', '🐝'],
  ['Dört ayağı yürür, / iki boynuzu süser; / sütünü herkes içer.', 'İNEK', '🐄'],
  ['Yuvası damda kurulu, / yaz gelince gelir, / kış gelince gider.', 'LEYLEK', '🪿'],
  ['Ağaca çıkar, süt içer; / fareyi görünce seğirtir.', 'KEDİ', '🐈'],
  ['Küçücük kuş, dalda durur; / sesi gönül alır.', 'BÜLBÜL', '🐦'],
  ['Evin bekçisi odur, / hırsıza korku salar; / sesi uzaktan duyulur.', 'KÖPEK', '🐕'],
  ['Suda yüzer vak vak, / karada yürür paytak.', 'ÖRDEK', '🦆'],
  ['Sabah olur öter, / bütün köyü uyandırır.', 'HOROZ', '🐓'],
  ['Küçücük bir işçi, hiç durmaz koşar; / kendinden ağırını sırtında taşır.', 'KARINCA', '🐜'],
  ['Köşede ağını kurar, / sekiz ayakla dolaşır; / sineği bekler durur.', 'ÖRÜMCEK', '🕷️'],
  ['Ne eti yenir, ne sütü sağılır; / ipeği için bakılır.', 'İPEK BÖCEĞİ', '🐛'],
  ['Sırtı yün, sesi me; / çoban güder sürüyle.', 'KOYUN', '🐑'],
  ['Suda gezer, pulu var; / kanadı yok, yüzgeci var.', 'BALIK', '🐟'],
  ['Hortumu var, borazan; / kulağı var, yelpaze.', 'FİL', '🐘'],
  ['Evi sırtında durur, / ağır ağır yol alır; / acelesi hiç yoktur.', 'KAPLUMBAĞA', '🐢'],
  ['Gece uçar, gündüz uyur; / baş aşağı asılı durur.', 'YARASA', '🦇'],
  ['Kanadı renk renk boya, / konar çiçekten çiçeğe.', 'KELEBEK', '🦋'],
  ['Boynu uzun, beni var; / yaprağı tepeden alır.', 'ZÜRAFA', '🦒'],
  ['Yelesi var, tacı yok; / kükrer de korkan çok.', 'ASLAN', '🦁'],
  ['Çölde yürür yorulmaz, / hörgücü var, susamaz.', 'DEVE', '🐫'],
  ['Kuyruk sallar, hav der; / dostluğu candan beller.', 'KÖPEK', '🐶'],
  ['Dalda durur, elde durmaz.', 'KUŞ', '🐦'],
  ['Bir hayvandır bu; diken üstünde uyumaktır huyu.', 'KİRPİ', '🦔'],
  ['Evi sırtında, ayakları karnında.', 'KAPLUMBAĞA', '🐢'],
  ['Zıplamayı beceremem, burnum olmadan yemek yiyemem.', 'FİL', '🐘']
]);

b('Meyveler ve Sebzeler', [
  ['Dışı kırmızı, içi beyaz; ısırınca çıtır çıtır.', 'ELMA', '🍎'],
  ['Pazardan aldım bir tane, eve geldim bin tane.', 'NAR', '🫒'],
  ['Dışı yeşil, içi kırmızı; içinde kara boncuklar.', 'KARPUZ', '🍉'],
  ['Sarı sarı sarkar, maymun çok sever.', 'MUZ', '🍌'],
  ['Altı kat, üstü kat; içinde bir sarı tat.', 'PORTAKAL', '🍊'],
  ['Ekşidir ama vazgeçemeyiz, çayın yanında bir dilim.', 'LİMON', '🍋'],
  ['Ev ikiye yarılmış, etrafa boncuklar saçılmış.', 'BEZELYE', '🫛'],
  ['Soyarsın ağlarsın, yemeğe koyarsın tat verir.', 'SOĞAN', '🧅'],
  ['Toprak altında büyür, turuncudur; tavşanın en sevdiği.', 'HAVUÇ', '🥕', ['dog', 'airplane']],
  ['Kırmızı yanaklı, suludur; salataların başı.', 'DOMATES', '🍅'],
  ['Dalda salkım salkım durur, kurusu üzümdür.', 'ÜZÜM', '🍇'],
  ['Tüylü yanağı var, içinde tek çekirdek.', 'ŞEFTALİ', '🍑'],
  ['Küçücük tanecikler, kırmızı kırmızı; tatlısı reçel olur.', 'ÇİLEK', '🍓'],
  ['Sarı sarı sararmış, başağında tane var; patlayınca beyaz olur.', 'MISIR', '🌽'],
  ['Dışı dikenli, içi tatlı; tropik meyvedir.', 'ANANAS', '🍍'],
  ['Toprak altında saklanır, kızartması çok sevilir.', 'PATATES', '🥔'],
  ['Yeşil yeşil uzundur, turşusu meşhurdur.', 'SALATALIK', '🥒'],
  ['Mor renkli, uzun boylu; közlenince tadı başka.', 'PATLICAN', '🍆'],
  ['Kabuğu sert, içi yağlı; kışın kavrulup yenir.', 'FINDIK', '🌰'],
  ['Dalında olgunlaşır, yeşili siyahı var; yağı da olur.', 'ZEYTİN', '🫒'],
  ['Yeşil mantolu, kırmızı elbiseli, kahverengi düğmeli.', 'KARPUZ', '🍉'],
  ['Alçacık adamcık, başında şapkacık.', 'MANTAR', '🍄']
]);

b('Doğa ve Gökyüzü', [
  ['Ak koyun kara koyun, geçide yayılır.', 'GECE VE GÜNDÜZ', '🌗'],
  ['Bir ağacım var, on iki dalı var; her dalda otuz yaprak, yarısı ak yarısı kara.', 'YIL', '📅'],
  ['Havada uçar, kanadı yok; damda oturur, evi yok.', 'KAR', '❄️'],
  ['Ayağı yok kaçar, kanadı yok uçar.', 'BULUT', '☁️'],
  ['Akşam sayamazsın, sabah bulamazsın.', 'YILDIZLAR', '⭐'],
  ['Her gün doğar, hiç büyümez.', 'GÜNEŞ', '☀️'],
  ['Alçacık damdan kar yağar.', 'UN ELEĞİ', '🌾'],
  ['Gökten yağar, yeri ıslatır; ekinleri sevindirir.', 'YAĞMUR', '🌧️'],
  ['Görünmez ama vardır; ağaçları eğer, yelkeni şişirir.', 'RÜZGÂR', '💨'],
  ['Yağmurdan sonra gökyüzünde yedi renk.', 'GÖKKUŞAĞI', '🌈', ['sky', 'bird']],
  ['Gündüz görünmez, gece parlar; şekli her gün değişir.', 'AY', '🌙'],
  ['Yüksektir, karlı başı; eteğinde köyler var.', 'DAĞ', '⛰️'],
  ['Çağlaya çağlaya akar, denize ulaşır.', 'IRMAK', '🏞️'],
  ['Tuzludur suyu, dalgası var; gemiler üstünde yüzer.', 'DENİZ', '🌊'],
  ['Toprağa düşer, filizlenir; sonra ağaç olur.', 'TOHUM', '🌱'],
  ['Kökü aşağıda, dalı yukarıda; gölgesinde dinleniriz.', 'AĞAÇ', '🌳'],
  ['Göğü yarar, gürler; ardından ses gelir.', 'ŞİMŞEK', '⚡'],
  ['Yazın gelir sıcağıyla, kışın gider soğuğuyla; dört tanedir.', 'MEVSİMLER', '🍂'],
  ['Ne eli var ne ayağı, yeri kazar yuva yapar.', 'SU', '💧'],
  ['Kokar ama çiçek değil, yanar ama lamba değil; ısıtır ama güneş değil.', 'ATEŞ', '🔥'],
  ['Geceleri fener, gündüzleri söner.', 'YILDIZ', '⭐'],
  ['Yazın giyinir, kışın soyunur.', 'AĞAÇ', '🌳']
]);

b('Okul ve Kırtasiye', [
  ['İnce uzun boyu var, yazı yazmak huyu var.', 'KALEM', '✏️'],
  ['Yazdığını siler, kendisi küçülür.', 'SİLGİ', '🧽'],
  ['Yaprakları var ama ağaç değil, konuşur ama dili yok.', 'KİTAP', '📖'],
  ['Beyazı görünce açılır, yazılar ona yayılır.', 'DEFTER', '📓'],
  ['Düz bir tahta, sayılar üstünde; ölçmeye yarar.', 'CETVEL', '📏'],
  ['Sırtımızda taşırız, içinde kitaplar var.', 'ÇANTA', '🎒'],
  ['İki kolu var, insan değil; daire çizer, ressam değil.', 'PERGEL', '🧭'],
  ['Çalınca koşarız, susunca otururuz.', 'ZİL', '🔔'],
  ['Kara yüzlü, beyaz yazılı; sınıfın başköşesinde.', 'KARA TAHTA', '🧑‍🏫'],
  ['Renk renk olur, resme can verir.', 'BOYA KALEMİ', '🖍️'],
  ['Kesmek için kullanılır, iki ağzı vardır.', 'MAKAS', '✂️'],
  ['Kâğıtları birbirine yapıştırır, eli yapışkan.', 'TUTKAL', '🧴'],
  ['Dünyayı avucumuzda gösterir, yuvarlaktır.', 'KÜRE', '🌍'],
  ['Ülkeleri, dağları, denizleri kâğıt üstünde gösterir.', 'HARİTA', '🗺️'],
  ['Hem toplar hem çıkarır, düğmelerine basılır.', 'HESAP MAKİNESİ', '🧮'],
  ['Kalemi sivriltir, talaşı dökülür.', 'KALEMTIRAŞ', '✏️']
]);

b('Evimiz ve Eşyalar', [
  ['Kapısını açınca ışığı yanar, içi hep soğuktur.', 'BUZDOLABI', '🧊', ['ice', 'door']],
  ['Dört ayağı var, yürüyemez; üstüne yemek konur.', 'MASA', '🍽️'],
  ['Altı tahta üstü tahta, içinde bir Allah\u2019ın kulu.', 'BEŞİK', '🛏️'],
  ['Çat orada, çat burada, çat kapı arkasında.', 'SÜPÜRGE', '🧹'],
  ['İki camlı pencere, bakıp durur her yere.', 'GÖZLÜK', '👓'],
  ['Kendi döner, içindekini temizler.', 'ÇAMAŞIR MAKİNESİ', '🧺'],
  ['Düğmesine basınca gece gündüz olur.', 'LAMBA', '💡'],
  ['Tak tak vurursun açılır, kapanınca içeride kalırsın.', 'KAPI', '🚪'],
  ['İçine bakarsın kendini görürsün.', 'AYNA', '🪞'],
  ['Gece başımızı koyarız, yumuşacıktır.', 'YASTIK', '🛌'],
  ['Konuşur ama canı yok, uzaktakini yakın eder.', 'TELEFON', '📱'],
  ['Kolunu çevirince su akar.', 'MUSLUK', '🚰'],
  ['Zamanı gösterir, üç kolu var; biri hızlı, biri yavaş.', 'SAAT', '🕐'],
  ['Üstüne oturulur, dört ayağı vardır, arkalığı da var.', 'SANDALYE', '🪑'],
  ['Kışın bizi ısıtır, içinden sıcak su geçer.', 'KALORİFER', '♨️'],
  ['Yemekleri pişirir, ateşi altında.', 'OCAK', '🍳'],
  ['Kirli olanı temizler, köpürür.', 'SABUN', '🧼'],
  ['Takılır boyna değil, asılır duvara; haber verir zamanı.', 'DUVAR SAATİ', '🕰️'],
  ['Bakınca görünürsün, kaçınca silinirsin.', 'AYNA', '🪞'],
  ['Zilim var ama kapım yok.', 'TELEFON', '📱'],
  ['Kulağını büktükçe ağzı sulanır.', 'MUSLUK', '🚰'],
  ['Ağzı var, odun yutar; bacası var, duman tüter.', 'SOBA', '🔥'],
  ['Kurulandıkça ıslanırım.', 'HAVLU', '🧻'],
  ['Karnı yer, sırtı atar.', 'RENDE', '🧀'],
  ['Elleri var oynatamaz, dili var konuşamaz.', 'HEYKEL', '🗿'],
  ['Dört ayağı vardır ama yürüyemez.', 'MASA', '🪑']
]);

b('Yiyecek ve İçecekler', [
  ['Hastaların aşı, yemeklerin başı.', 'ÇORBA', '🍲'],
  ['Altı kül, üstü kül, içinde bir sarı gül.', 'YUMURTA', '🥚'],
  ['Bir kuyum var, iki renkli su akar.', 'YUMURTA', '🥚'],
  ['Beyazdır, inekten gelir; kemikleri güçlendirir.', 'SÜT', '🥛'],
  ['Arının emeği, tatlıların şahı.', 'BAL', '🍯'],
  ['Sofranın bereketi, fırından yeni çıkar.', 'EKMEK', '🍞'],
  ['Beyaz tanedir, pişince şişer; pilav olur.', 'PİRİNÇ', '🍚'],
  ['Yuvarlak yapılır, üstüne malzeme dizilir, fırında pişer.', 'PİDE', '🫓'],
  ['Sütten yapılır, ekşidir; çorbaya da katılır.', 'YOĞURT', '🥣'],
  ['Kahvaltının sevilen beyazı, sütten yapılır.', 'PEYNİR', '🧀'],
  ['Tatlıdır, kırk kat yufkası var, şerbeti bol.', 'BAKLAVA', '🍮'],
  ['Demlikte demlenir, ince belli bardakta içilir.', 'ÇAY', '🍵'],
  ['Suda kaynar, haşlanır; makarnası sevilir.', 'MAKARNA', '🍝'],
  ['Kabuğu kırılır, içi yenir; kuruyemişlerin kralı.', 'CEVİZ', '🌰'],
  ['Tuzludur, denizden gelir; yemeğe tat verir.', 'TUZ', '🧂']
]);

b('Vücudumuz', [
  ['Altı mermer, üstü mermer; ortada bir gelin oynar.', 'DİL', '👅'],
  ['İki kardeş birbirini görür ama hiç kavuşamaz.', 'GÖZLER', '👀'],
  ['Durmadan çalışır, hiç yorulmaz; durursa yaşayamayız.', 'KALP', '❤️'],
  ['Beş kardeştir, hepsi bir elde; boyları farklıdır.', 'PARMAKLAR', '🖐️'],
  ['İki tane olur, duyar ama konuşmaz.', 'KULAKLAR', '👂'],
  ['Koklar ama yemez, nefes alır ama konuşmaz.', 'BURUN', '👃'],
  ['Otuz iki kardeş, beyaz beyaz; bir sarayda dizilmiş dururlar.', 'DİŞLER', '🦷'],
  ['Vücudu taşır, üstünde durur; iki tanedir.', 'AYAKLAR', '🦶'],
  ['Düşünür, hatırlar, öğrenir; kafatasının içindedir.', 'BEYİN', '🧠'],
  ['Hava alır, hava verir; göğsümüzün içinde iki tane.', 'AKCİĞERLER', '🫁'],
  ['Başımızın üstünde biter, taranır, kesilir.', 'SAÇ', '💇'],
  ['Konuşur, güler, yemek yer; dişleri içindedir.', 'AĞIZ', '👄']
]);

b('Giysiler', [
  ['Herkese başka numara, deri mi süet mi bilmem; giyersem kışın üşümem.', 'AYAKKABI', '👞', ['foot', 'bowl']],
  ['İki bacağı var, canı yok; giyilir, yürümez.', 'PANTOLON', '👖'],
  ['Başa giyilir, güneşten korur.', 'ŞAPKA', '🧢'],
  ['Boyna dolanır, kışın ısıtır.', 'ATKI', '🧣'],
  ['Beş parmağı var ama eli yok; kışın elleri ısıtır.', 'ELDİVEN', '🧤'],
  ['Ayağa giyilir, ayakkabıdan önce gelir.', 'ÇORAP', '🧦'],
  ['Yağmurda açılır, güneşte kapanır.', 'ŞEMSİYE', '☂️'],
  ['Kolları var, kendi yürümez; üşüyünce giyilir.', 'KAZAK', '🧥'],
  ['Düğmeleri var, cebi var; gömleğin üstüne giyilir.', 'CEKET', '🧥'],
  ['Uykudan önce giyilir, rahat olur.', 'PİJAMA', '🛌']
]);

b('Taşıtlar', [
  ['Altında dört teker, üstünde yük çeker.', 'KAMYON', '🚚'],
  ['Zili var kapısı yok, rehberi var konuşan bol.', 'OTOBÜS', '🚌'],
  ['Demir yolda gider, vagonları peşinde.', 'TREN', '🚂'],
  ['Kanadı var kuş değil, gökyüzünde uçar.', 'UÇAK', '✈️'],
  ['Suda yüzer, yelkeni var ya da motoru.', 'GEMİ', '🚢'],
  ['İki tekerleği var, pedal çevrilir.', 'BİSİKLET', '🚲'],
  ['Dört tekerleği var, direksiyonu var; ailece bineriz.', 'OTOMOBİL', '🚗'],
  ['Sarı renklidir, taksimetresi vardır.', 'TAKSİ', '🚕'],
  ['Siren çalar, hastaya koşar.', 'AMBULANS', '🚑'],
  ['Yangına koşar, hortumu vardır.', 'İTFAİYE ARACI', '🚒'],
  ['Pervanesi üstünde döner, havada durabilir.', 'HELİKOPTER', '🚁'],
  ['Yer altında gider, şehirde çok kullanılır.', 'METRO', '🚇'],
  ['Kuyruğu var at değil, kanadı var kuş değil.', 'UÇAK', '✈️']
]);

b('Meslekler', [
  ['Hastaları iyileştirir, beyaz önlüğü vardır.', 'DOKTOR', '🩺'],
  ['Ekmek yapar, fırını vardır.', 'FIRINCI', '🥖'],
  ['Saç keser, tarar; dükkânında ayna çok.', 'BERBER', '💈'],
  ['Kumaşı keser diker, elbise yapar.', 'TERZİ', '🧵'],
  ['Tarlayı eker biçer, bizi doyurur.', 'ÇİFTÇİ', '👨‍🌾'],
  ['Yangını söndürür, merdiveni uzundur.', 'İTFAİYECİ', '🧑‍🚒'],
  ['Ders anlatır, öğretir; en büyük emek onun.', 'ÖĞRETMEN', '👩‍🏫'],
  ['Mektup ve paket taşır, kapı kapı dolaşır.', 'POSTACI', '📮'],
  ['Balık tutar, ağını denize atar.', 'BALIKÇI', '🎣', ['fish', 'fisherman']],
  ['Binaları çizer, planını yapar.', 'MİMAR', '📐'],
  ['Uçağı uçurur, gökyüzünde çalışır.', 'PİLOT', '👨‍✈️'],
  ['Hayvanları tedavi eder.', 'VETERİNER', '🐾'],
  ['Güneş girmeyen eve, o girer seve seve.', 'DOKTOR', '🩺']
]);

b('Zaman ve Sayılar', [
  ['Bir ağacım var, on iki dalı; her dalda dört yuva.', 'YIL, AYLAR, HAFTALAR', '📆'],
  ['Yedi kardeştir, sırayla gelir, hiç şaşmaz.', 'HAFTANIN GÜNLERİ', '🗓️'],
  ['Tik tak eder, durmadan yürür ama yerinden kıpırdamaz.', 'SAAT', '⏰'],
  ['Dün geçti, bugün var, bir de o var: henüz gelmedi.', 'YARIN', '➡️'],
  ['Dört mevsimin ilki, çiçekler açar.', 'İLKBAHAR', '🌸'],
  ['En sıcak mevsim, tatil zamanı.', 'YAZ', '🏖️'],
  ['Yapraklar sararır, ağaçtan düşer.', 'SONBAHAR', '🍂'],
  ['Kar yağar, soğuk olur; en uzun gece bu mevsimde.', 'KIŞ', '⛄'],
  ['Ne ileri gider ne geri; hep bugün kalır.', 'ŞİMDİ', '⏳'],
  ['Altmış kardeşi var, her biri bir dakikada biter.', 'SANİYELER', '⏱️'],
  ['Şehirler, köyler gezer ama bir adım bile hareket etmez.', 'YOL', '🛣️'],
  ['Ağzım yok konuşurum, kulağım yok sesini duyarım.', 'YANKI', '📢']
]);

/* ===== Resimli bilmeceler (rebus) =====
   [soru, CEVAP, cevap emojisi, [parça emojileri], çözüm, [3D kart anahtarları], [parça adları]]
   Her parçanın altına adı yazılır; böylece resim yanlış okunmaz, cevabı bulmak yine çocuğa kalır. */
b('Resimli Bilmeceler', [
  ['Resimleri birleştir: hangi kelime olur?', 'RÜZGÂRGÜLÜ', '🧭', ['💨', '🌹'], 'rüzgâr + gül', [null, 'flower'], ['Rüzgâr', 'Gül']],
  ['Resimleri birleştir: hangi kelime olur?', 'GÜNEŞGÖZLÜĞÜ', '🕶️', ['☀️', '👓'], 'güneş + gözlük', ['sun', 'glasses'], ['Güneş', 'Gözlük']],
  ['Resimleri birleştir: hangi kelime olur?', 'DEVEKUŞU', '🦤', ['🐫', '🐦'], 'deve + kuş', ['camel', 'bird'], ['Deve', 'Kuş']],
  ['Resimleri birleştir: hangi kelime olur?', 'KÂĞIT UÇAK', '📄', ['📄', '✈️'], 'kâğıt + uçak', [null, 'airplane'], ['Kâğıt', 'Uçak']],
  ['Resimleri birleştir: hangi kelime olur?', 'KÖPEKBALIĞI', '🦈', ['🐕', '🐟'], 'köpek + balık', ['dog', 'fish'], ['Köpek', 'Balık']],
  ['Resimleri birleştir: hangi kelime olur?', 'DENİZATI', '🐴', ['🌊', '🐎'], 'deniz + at', ['sea', 'horse'], ['Deniz', 'At']],
  ['Resimleri birleştir: hangi kelime olur?', 'KUMSAATİ', '⏳', ['🏖️', '⏰'], 'kum + saat', [null, 'clock'], ['Kum', 'Saat']],
  ['Resimleri birleştir: hangi kelime olur?', 'TEKERLEKLİ SANDALYE', '♿', ['🛞', '🪑'], 'tekerlek + sandalye', [null, 'chair'], ['Tekerlek', 'Sandalye']],
  ['Resimleri birleştir: hangi kelime olur?', 'PARATONER', '🗼', ['💵', '🏋️', '💂'], 'para + ton + er', [null, null, null], ['Para', 'Ton', 'Er']],
  ['Resimleri birleştir: hangi kelime olur?', 'PARAŞÜT', '🪂', ['💵', '⚽'], 'para + şüt', [null, 'ball'], ['Para', 'Şut']],
  ['Resimleri birleştir: hangi kelime olur?', 'HAVUÇ', '🥕', ['🐕', '✈️'], 'hav + uç', ['dog', 'airplane'], ['Hav', 'Uç']],
  ['Resimleri birleştir: hangi kelime olur?', 'BAYKUŞ', '🦉', ['🤵', '🐦'], 'bay + kuş', [null, 'bird'], ['Bay', 'Kuş']],
  ['Resimleri birleştir: hangi kelime olur?', 'AYAKKABI', '👟', ['🦶', '🥣'], 'ayak + kap', ['foot', 'bowl'], ['Ayak', 'Kap']],
  ['Resimleri birleştir: hangi kelime olur?', 'KUŞBURNU', '🌹', ['🐦', '👃'], 'kuş + burun', ['bird', 'nose'], ['Kuş', 'Burun']],
  ['Resimleri birleştir: hangi kelime olur?', 'DENİZALTI', '🚢', ['🌊', '6️⃣'], 'deniz + altı', ['sea', 'six'], ['Deniz', 'Altı']],
  ['Resimleri birleştir: hangi kelime olur?', 'YÜZYIL', '📜', ['💯', '📅'], 'yüz + yıl', [null, null], ['Yüz', 'Yıl']],
  ['Resimleri birleştir: hangi kelime olur?', 'BALKABAĞI', '🎃', ['🍯', '🎃'], 'bal + kabak', ['honey', 'pumpkin'], ['Bal', 'Kabak']],
  ['Resimleri birleştir: hangi kelime olur?', 'BALARISI', '🐝', ['🍯', '🐝'], 'bal + arı', ['honey', 'bee'], ['Bal', 'Arı']],
  ['Resimleri birleştir: hangi kelime olur?', 'KILIÇBALIĞI', '🐟', ['⚔️', '🐟'], 'kılıç + balık', ['sword', 'fish'], ['Kılıç', 'Balık']],
  ['Resimleri birleştir: hangi kelime olur?', 'DENİZYILDIZI', '⭐', ['🌊', '⭐'], 'deniz + yıldız', ['sea', 'star'], ['Deniz', 'Yıldız']],
  ['Resimleri birleştir: hangi kelime olur?', 'AYÇİÇEĞİ', '🌻', ['🌙', '🌸'], 'ay + çiçek', ['moon', 'flower'], ['Ay', 'Çiçek']],
  ['Resimleri birleştir: hangi kelime olur?', 'BABAANNE', '👵', ['👨', '👩'], 'baba + anne', [null, null], ['Baba', 'Anne']],
  ['Resimleri birleştir: hangi kelime olur?', 'ANNEANNE', '👵', ['👩', '👩'], 'anne + anne', [null, null], ['Anne', 'Anne']],
  ['Resimleri birleştir: hangi kelime olur?', 'BALIKADAM', '🤿', ['🐟', '👨'], 'balık + adam', ['fish', null], ['Balık', 'Adam']],
  ['Resimleri birleştir: hangi kelime olur?', 'ASLANAĞZI', '🌺', ['🦁', '👄'], 'aslan + ağız (bir çiçek adı)', ['lion', 'mouth'], ['Aslan', 'Ağız']],
  ['Resimleri birleştir: hangi kelime olur?', 'KARGABURNU', '🔧', ['🐦‍⬛', '👃'], 'karga + burun (bir alet adı)', [null, 'nose'], ['Karga', 'Burun']],
  ['Resimleri birleştir: hangi kelime olur?', 'KUŞKONMAZ', '🥦', ['🐦', '🚫'], 'kuş + konmaz', ['bird', null], ['Kuş', 'Konmaz']],
  ['Resimleri birleştir: hangi kelime olur?', 'KARTOPU', '⛄', ['❄️', '⚽'], 'kar + top', ['snow', 'ball'], ['Kar', 'Top']],
  ['Resimleri birleştir: hangi kelime olur?', 'GÖZYAŞI', '😢', ['👁️', '💧'], 'göz + yaş', ['eye', 'water'], ['Göz', 'Yaş']],
  ['Resimleri birleştir: hangi kelime olur?', 'ELKİTABI', '📘', ['✋', '📖'], 'el + kitap', ['hand', 'book'], ['El', 'Kitap']],
  ['Resimleri birleştir: hangi kelime olur?', 'AYBALIĞI', '🐟', ['🌙', '🐟'], 'ay + balık', ['moon', 'fish'], ['Ay', 'Balık']],
  ['Resimleri birleştir: hangi kelime olur?', 'BUZDOLABI', '🧊', ['🧊', '🗄️'], 'buz + dolap', ['ice', null], ['Buz', 'Dolap']],
  ['Resimleri birleştir: hangi kelime olur?', 'ATEŞBÖCEĞİ', '✨', ['🔥', '🐞'], 'ateş + böcek', [null, null], ['Ateş', 'Böcek']],
  ['Resimleri birleştir: hangi kelime olur?', 'DENİZKIZI', '🧜', ['🌊', '👧'], 'deniz + kız', ['sea', null], ['Deniz', 'Kız']],
  ['Resimleri birleştir: hangi kelime olur?', 'KUŞYUVASI', '🪹', ['🐦', '🏠'], 'kuş + yuva', ['bird', null], ['Kuş', 'Yuva']],
  ['Resimleri birleştir: hangi kelime olur?', 'SUAYGIRI', '🦛', ['💧', '🐴'], 'su + aygır', ['water', 'horse'], ['Su', 'Aygır']],
  ['Resimleri birleştir: hangi kelime olur?', 'DENİZFENERİ', '🗼', ['🌊', '🔦'], 'deniz + fener', ['sea', null], ['Deniz', 'Fener']],
  ['Resimleri birleştir: hangi kelime olur?', 'ANAHTARLIK', '🔑', ['🔑', '🧵'], 'anahtar + lık', ['key', null], ['Anahtar', 'Lık']],
  ['Resimleri birleştir: hangi kelime olur?', 'DİŞMACUNU', '🪥', ['🦷', '🧴'], 'diş + macun', ['tooth', null], ['Diş', 'Macun']],
  ['Resimleri birleştir: hangi kelime olur?', 'KARABİBER', '🌶️', ['⚫', '🫑'], 'kara + biber', [null, 'pepper'], ['Kara', 'Biber']],
  ['Resimleri birleştir: hangi kelime olur?', 'GÜNEBAKAN', '🌻', ['☀️', '👀'], 'güne + bakan (ayçiçeğinin diğer adı)', ['sun', null], ['Gün', 'Bakan']],
  ['Resimleri birleştir: hangi kelime olur?', 'KAPKACAK', '🍽️', ['🥣', '🍳'], 'kap + kacak', ['bowl', null], ['Kap', 'Kacak']]
]);

/* ===== Kelime oyunlu, komik bilmeceler (sözcüklerin ses ve anlam benzerliğine dayanır) ===== */
b('Kelime Oyunlu Bilmeceler', [
  ['Bir çakal, bir çakala ne demiş?', 'HOŞÇA KAL', '🐺'],
  ['Hangi leğene su konmaz?', 'FESLEĞENE', '🌿'],
  ['Antik kentte rüzgâr nasıl eser?', 'TARİHÎ ESER', '🏛️'],
  ['Kuş konmayan kafese ne denir?', 'GÖĞÜS KAFESİ', '🫁'],
  ['En sessiz meslek hangisidir?', 'TIP', '🩺'],
  ['Giresun neden ülkemizin en güçlü illerinden biridir?', 'ÇÜNKÜ YANINDA ORDU VAR', '💪'],
  ['Çöpe atılan erik ne olur?', 'TELEFERİK', '🚡'],
  ['Meyvelerin şefi hangisidir?', 'ŞEFTALİ', '🍑'],
  ['Hangi kuşak bele bağlanmaz?', 'GÖKKUŞAĞI', '🌈'],
  ['Adamın biri hiç durmadan uluyormuş, neden?', 'İÇİNE BİR KURT DÜŞMÜŞ', '🐺'],
  ['Gözlemeyi en çok kim sever?', 'NÖBETÇİLER', '👀'],
  ['En zararsız akrep nerededir?', 'SAATTE', '🕐'],
  ['Hangi kale fethedilemez?', 'İSKELE', '⚓'],
  ['Hangi dolap kapısı açılmaz?', 'DOLAP BEYGİRİ', '🐴'],
  ['Hangi taş suda yüzer?', 'SÜNGER TAŞI', '🪨'],
  ['Hangi kedi miyavlamaz?', 'KEDİ GÖZÜ (yol işareti)', '🚧'],
  ['Hangi burun koku almaz?', 'KARGABURNU (bir alet)', '🔧'],
  ['Hangi dil konuşulmaz?', 'DİL BALIĞI', '🐟'],
  ['Hangi kapı çalınmaz?', 'KAPI KOLU', '🚪'],
  ['Hangi yıldız gökyüzünde değildir?', 'DENİZYILDIZI', '⭐'],
  ['Hangi masa yemek için kurulmaz?', 'MASAL', '📖'],
  ['Hangi perde pencereye asılmaz?', 'TİYATRO PERDESİ', '🎭'],
  ['Hangi kalem yazmaz?', 'KALEMTIRAŞ', '✏️'],
  ['Hangi para harcanmaz?', 'PARAŞÜT', '🪂'],
  ['Hangi karga uçmaz?', 'KARGABURNU', '🔧'],
  ['Hangi aslan kükremez?', 'ASLANAĞZI (çiçek)', '🌺']
]);

/* resimli bilmecelere ek */
b('Resimli Bilmeceler', [
  ['Resimleri birleştir: hangi kelime olur?', 'EL FENERİ', '🔦', ['✋', '🔦'], 'el + fener', ['hand', null], ['El', 'Fener']],
  ['Resimleri birleştir: hangi kelime olur?', 'GÖZLÜKÇÜ', '👓', ['👁️', '👓'], 'göz + lük', ['eye', 'glasses'], ['Göz', 'Gözlük']],
  ['Resimleri birleştir: hangi kelime olur?', 'AYAKKABICI', '👞', ['👟', '🏪'], 'ayakkabı + cı', [null, null], ['Ayakkabı', 'Dükkân']],
  ['Resimleri birleştir: hangi kelime olur?', 'BALIKYAĞI', '🐟', ['🐟', '🫗'], 'balık + yağ', ['fish', null], ['Balık', 'Yağ']],
  ['Resimleri birleştir: hangi kelime olur?', 'SUBORUSU', '🚰', ['💧', '🎺'], 'su + boru', ['water', null], ['Su', 'Boru']],
  ['Resimleri birleştir: hangi kelime olur?', 'FİLDİŞİ', '🦷', ['🐘', '🦷'], 'fil + diş', ['elephant', 'tooth'], ['Fil', 'Diş']]
]);
