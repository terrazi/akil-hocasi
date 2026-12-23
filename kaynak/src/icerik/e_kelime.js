/* ===== Teneffüs Arası · ORTAK KELİME HAVUZU =====
   Adam Asmaca ve Bulmacalar bu havuzu kullanır. k(konu, [[KELİME, tanım], ...])
   Kelimeler Türkçedir, boşluksuzdur ve 3-4. sınıf düzeyindedir; tanımlar bulmaca tanımı gibi kısadır. */
const KELIME = [], KELIME_KONU = [];
function k(konu, liste) { if (KELIME_KONU.indexOf(konu) < 0) KELIME_KONU.push(konu); liste.forEach(function (x) { KELIME.push({ s: x[0], t: x[1], k: konu }); }); }

k('Hayvanlar', [
  ['ARI', 'Bal yapan, kovanda yaşayan böcek'], ['KEDİ', 'Miyavlayarak seslenen evcil hayvan'], ['KÖPEK', 'İnsanın en sadık dostu sayılan evcil hayvan'], ['TAVUK', 'Yumurta veren kümes hayvanı'],
  ['HOROZ', 'Sabahları öten, başı taçlı kümes hayvanı'], ['ÖRDEK', 'Ayakları perdeli, suda yüzen kuş'], ['KUZU', 'Koyunun yavrusu'], ['BUZAĞI', 'İneğin yavrusu'], ['TAY', 'Atın yavrusu'],
  ['İNEK', 'Süt veren büyükbaş hayvan'], ['KOYUN', 'Yününden kazak yapılan hayvan'], ['KEÇİ', 'Dağda gezen, boynuzlu küçükbaş hayvan'], ['AT', 'Üzerine binilen, kişneyen hayvan'],
  ['EŞEK', 'Uzun kulaklı, yük taşıyan hayvan'], ['DEVE', 'Hörgücünde yağ biriktiren çöl hayvanı'], ['FİL', 'Hortumlu, karadaki en büyük hayvan'], ['ZÜRAFA', 'Boynu çok uzun olan hayvan'],
  ['ASLAN', 'Yeleli, ormanların kralı sayılan hayvan'], ['KAPLAN', 'Sarı postunda siyah çizgiler olan iri kedi'], ['ZEBRA', 'Siyah beyaz çizgili, ata benzeyen hayvan'], ['AYI', 'Kış uykusuna yatan, balı seven hayvan'],
  ['TİLKİ', 'Kurnazlığıyla bilinen, kızıl kuyruklu hayvan'], ['KURT', 'Sürü hâlinde yaşayan, uluyan hayvan'], ['TAVŞAN', 'Uzun kulaklı, zıplayarak giden hayvan'], ['SİNCAP', 'Fındık saklayan, kuyruğu gür hayvan'],
  ['KİRPİ', 'Sırtı dikenli, korkunca top olan hayvan'], ['FARE', 'Peyniri seven küçük kemirgen'], ['MAYMUN', 'Daldan dala atlayan, muz seven hayvan'], ['BALIK', 'Suda yaşayan, solungaçla nefes alan canlı'],
  ['YUNUS', 'Zıplayarak yüzen, zeki deniz memelisi'], ['BALİNA', 'Denizlerin en büyük memelisi'], ['KURBAĞA', 'Vırak diye öten, hem suda hem karada yaşayan hayvan'], ['YILAN', 'Ayaksız, sürünerek giden hayvan'],
  ['AHTAPOT', 'Sekiz kollu deniz hayvanı'], ['YENGEÇ', 'Kıskaçlı, yan yan yürüyen deniz hayvanı'], ['BAYKUŞ', 'Gece gören, "hu" diye öten kuş'], ['KARTAL', 'Keskin gözlü, yüksekten uçan yırtıcı kuş'],
  ['SERÇE', 'Küçük, cik cik öten kuş'], ['KARGA', 'Siyah tüylü, zeki kuş'], ['LEYLEK', 'Bacaya yuva yapan, uzun bacaklı kuş'], ['GÜVERCİN', 'Barışın simgesi sayılan kuş'],
  ['PENGUEN', 'Kutupta yaşayan, uçamayan kuş'], ['DEVEKUŞU', 'Uçamayan, çok hızlı koşan dev kuş'], ['PAPAĞAN', 'Konuşmayı taklit eden renkli kuş'], ['KELEBEK', 'Tırtıldan dönüşen, renkli kanatlı böcek'],
  ['KARINCA', 'Kendinden ağır yük taşıyan küçük böcek'], ['ÖRÜMCEK', 'Ağ ören, sekiz ayaklı canlı'], ['SİNEK', 'Vızıldayarak uçan küçük böcek'], ['ÇEKİRGE', 'Zıplayan, yeşil renkli böcek'],
  ['SALYANGOZ', 'Evini sırtında taşıyan yavaş canlı'], ['SOLUCAN', 'Toprağı havalandıran uzun canlı'], ['KAPLUMBAĞA', 'Sert kabuklu, çok yavaş yürüyen hayvan'], ['TİMSAH', 'Suda yaşayan, güçlü çeneli sürüngen'],
  ['PANDA', 'Bambu yiyen, siyah beyaz ayı'], ['KOALA', 'Günün çoğunu uyuyarak geçiren Avustralya hayvanı'], ['KANGURU', 'Yavrusunu kesesinde taşıyan, zıplayan hayvan'], ['LAMA', 'Yün veren, boynu uzun dağ hayvanı'],
  ['MANDA', 'Suyu seven, sütünden kaymak yapılan iri boynuzlu hayvan'], ['HİNDİ', 'İri gövdeli kümes hayvanı'], ['KAZ', 'Suda yüzen, boynu uzun kümes hayvanı'], ['MARTI', 'Deniz kıyısında uçan beyaz kuş'],
  ['CİVCİV', 'Tavuğun sarı tüylü yavrusu'], ['KOVAN', 'Arıların yaşadığı yer'], ['YUVA', 'Kuşun yumurtasını bıraktığı yer'], ['PETEK', 'Arıların bal biriktirdiği altıgen gözlü yapı']
]);

k('Meyve ve Sebze', [
  ['ELMA', 'Kırmızı ya da yeşil olan, çıtır meyve'], ['ARMUT', 'Damla biçiminde, sarımsı meyve'], ['MUZ', 'Sarı kabuklu, uzun meyve'], ['KARPUZ', 'İçi kırmızı, kabuğu yeşil yaz meyvesi'],
  ['KAVUN', 'Sarı içli, kokulu yaz meyvesi'], ['ÜZÜM', 'Salkım hâlinde yetişen meyve'], ['ÇİLEK', 'Kırmızı, üstü benekli bahar meyvesi'], ['KİRAZ', 'Saplı, kırmızı, tanecik meyve'],
  ['ŞEFTALİ', 'Tüylü kabuklu, sulu meyve'], ['KAYISI', 'Turuncu, kurusu da yenen meyve'], ['ERİK', 'Ekşimsi, yeşil ya da mor meyve'], ['PORTAKAL', 'Turuncu, dilimli narenciye'],
  ['LİMON', 'Sarı, ekşi narenciye'], ['MANDALİNA', 'Kabuğu kolay soyulan küçük narenciye'], ['NAR', 'Taneleri kırmızı, kabuğu sert meyve'], ['İNCİR', 'Kurusu da yenen, tanecikli meyve'],
  ['AYVA', 'Sarı, tüylü, reçeli yapılan meyve'], ['DUT', 'Ağaçtan toplanan, mor ya da beyaz meyve'], ['KİVİ', 'Kabuğu tüylü, içi yeşil meyve'], ['CEVİZ', 'Sert kabuklu, içi beyinsi kuruyemiş'],
  ['FINDIK', 'Karadeniz\'de yetişen küçük kuruyemiş'], ['FISTIK', 'Yeşil içli, tuzlanan kuruyemiş'], ['BADEM', 'Çiçeği baharda açan, içi yenen kuruyemiş'], ['ZEYTİN', 'Yağı çıkarılan, siyah ya da yeşil meyve'],
  ['DOMATES', 'Kırmızı, salçası yapılan sebze'], ['SALATALIK', 'Yeşil, uzun, turşusu yapılan sebze'], ['HAVUÇ', 'Turuncu, gözlere iyi gelen kök sebze'], ['SOĞAN', 'Soyarken gözleri yaşartan sebze'],
  ['SARIMSAK', 'Dişleri olan, kokusu keskin bitki'], ['PATATES', 'Toprak altında yetişen, kızartması sevilen sebze'], ['PATLICAN', 'Mor kabuklu, közlenen sebze'], ['BİBER', 'Acısı da tatlısı da olan sebze'],
  ['MARUL', 'Salatanın yeşil yapraklı sebzesi'], ['LAHANA', 'Yaprakları sarmalanan, iri sebze'], ['ISPANAK', 'Demir deposu yeşil yapraklı sebze'], ['BROKOLİ', 'Küçük ağaççıklara benzeyen yeşil sebze'],
  ['KABAK', 'Yeşil ya da sarı, dolması yapılan sebze'], ['MISIR', 'Koçanda sıra sıra sarı taneli bitki'], ['BEZELYE', 'Yeşil kabuğunda yuvarlak taneleri olan sebze'], ['MERCİMEK', 'Çorbası çok sevilen baklagil'],
  ['NOHUT', 'Leblebisi yapılan baklagil'], ['FASULYE', 'Kurusu da tazesi de pişirilen baklagil'], ['TURP', 'Kırmızı kabuklu, acımsı kök sebze'], ['PANCAR', 'Kırmızı renkli kök sebze'],
  ['MAYDANOZ', 'Yemeklere doğranan yeşil kokulu ot'], ['NANE', 'Ferah kokulu, çayı yapılan ot'], ['SEMİZOTU', 'Salatası ve yemeği yapılan yeşillik'], ['KEREVİZ', 'Kokulu, beyazımsı kök sebze']
]);

k('Okul', [
  ['KALEM', 'Yazı yazmaya yarayan araç'], ['SİLGİ', 'Yanlışı silen kırtasiye malzemesi'], ['DEFTER', 'İçine yazı yazılan, çizgili yaprakları olan'], ['KİTAP', 'Okuduğumuz, sayfaları olan'],
  ['ÇANTA', 'Kitapları taşıdığımız sırt torbası'], ['CETVEL', 'Düz çizgi çizmeye ve ölçmeye yarayan'], ['MAKAS', 'Kâğıt kesmeye yarayan iki ağızlı araç'], ['KALEMTIRAŞ', 'Kalemi sivriltmeye yarayan araç'],
  ['TAHTA', 'Öğretmenin yazı yazdığı sınıf eşyası'], ['TEBEŞİR', 'Tahtaya yazmaya yarayan beyaz çubuk'], ['SINIF', 'Derslerin işlendiği oda'], ['OKUL', 'Öğrencilerin ders gördüğü yer'],
  ['ZİL', 'Dersin başladığını ve bittiğini haber veren'], ['SIRA', 'Öğrencinin oturduğu okul eşyası'], ['ÖĞRETMEN', 'Ders anlatan, bilgi veren kişi'], ['ÖĞRENCİ', 'Okula gidip ders gören kişi'],
  ['MÜDÜR', 'Okulun en büyük yöneticisi'], ['TENEFFÜS', 'Dersler arasındaki dinlenme zamanı'], ['ÖDEV', 'Eve verilen görev'], ['SINAV', 'Öğrenilenlerin ölçüldüğü değerlendirme'],
  ['KARNE', 'Dönem sonunda verilen başarı belgesi'], ['HARİTA', 'Yeryüzünün küçültülmüş çizimi'], ['KÜRE', 'Dünya\'nın yuvarlak modeli'], ['PERGEL', 'Çember çizmeye yarayan araç'],
  ['GÖNYE', 'Açı çizmeye yarayan üçgen araç'], ['KÜTÜPHANE', 'Kitapların bulunduğu sessiz yer'], ['SÖZLÜK', 'Kelimelerin anlamını bulduğumuz kitap'], ['ALFABE', 'Harflerin sıralı dizilişi'],
  ['HECE', 'Bir solukta söylenen ses öbeği'], ['CÜMLE', 'Bir düşünceyi tam anlatan söz dizisi'], ['NOKTA', 'Cümlenin sonuna konan işaret'], ['VİRGÜL', 'Cümle içinde kısa duraklama işareti'],
  ['ÜNLEM', 'Sevinç ve şaşkınlık bildiren işaret'], ['ŞİİR', 'Dizeler hâlinde yazılan edebî tür'], ['MASAL', 'Olağanüstü olayların anlatıldığı tür'], ['HİKÂYE', 'Kısa, gerçekçi olay anlatımı'],
  ['TOPLAMA', 'İki sayıyı bir araya getiren işlem'], ['ÇIKARMA', 'Bir sayıdan azaltma işlemi'], ['ÇARPMA', 'Tekrarlı toplamayı kısaltan işlem'], ['BÖLME', 'Eşit paylara ayırma işlemi'],
  ['KESİR', 'Bütünün parçasını gösteren sayı'], ['ÜÇGEN', 'Üç kenarlı geometrik şekil'], ['KARE', 'Dört kenarı eşit şekil'], ['DAİRE', 'Yuvarlak geometrik şekil'],
  ['DİKDÖRTGEN', 'Karşılıklı kenarları eşit dörtgen'], ['ÇEVRE', 'Bir şeklin kenarları toplamı'], ['SİMETRİ', 'Katlanınca üst üste gelme özelliği'], ['GRAFİK', 'Verilerin çizimle gösterimi'], ['BİLİM', 'Deney ve gözlemle elde edilen bilgi']
]);

k('Doğa', [
  ['GÜNEŞ', 'Dünyayı ısıtan, ışık veren yıldız'], ['AY', 'Dünyamızın tek uydusu'], ['YILDIZ', 'Gece parıldayan gök cismi'], ['BULUT', 'Gökyüzünde su damlacıklarından oluşan kütle'],
  ['YAĞMUR', 'Buluttan düşen su damlaları'], ['KAR', 'Beyaz beyaz yağan, donmuş yağış'], ['DOLU', 'Buz taneleri hâlinde yağan yağış'], ['RÜZGÂR', 'Havanın hareket etmesi'],
  ['FIRTINA', 'Çok şiddetli rüzgâr ve yağış'], ['ŞİMŞEK', 'Bulutlar arasında çakan ışık'], ['GÖKKUŞAĞI', 'Yağmurdan sonra beliren yedi renkli yay'], ['SİS', 'Yere yakın oluşmuş bulut'],
  ['DAĞ', 'Çevresine göre çok yüksek yer şekli'], ['OVA', 'Geniş ve düz alan'], ['VADİ', 'İki dağ arasındaki çukur alan'], ['PLATO', 'Akarsularla yarılmış yüksek düzlük'],
  ['DENİZ', 'Tuzlu suyla kaplı geniş alan'], ['GÖL', 'Karayla çevrili durgun su birikintisi'], ['IRMAK', 'Denize akan büyük akarsu'], ['DERE', 'Küçük akarsu'],
  ['ŞELALE', 'Yüksekten dökülen su'], ['ADA', 'Dört yanı suyla çevrili kara parçası'], ['ORMAN', 'Ağaçlarla kaplı geniş alan'], ['ÇÖL', 'Çok az yağış alan, kurak ve geniş alan'],
  ['TOPRAK', 'Bitkilerin yetiştiği yer örtüsü'], ['TAŞ', 'Sert ve ağır doğal madde'], ['KUM', 'Kumsaldaki ince taneler'], ['BUZ', 'Suyun donmuş hâli'],
  ['AĞAÇ', 'Gövdesi odun olan uzun bitki'], ['YAPRAK', 'Ağacın dalındaki yeşil bölüm'], ['KÖK', 'Bitkinin topraktaki bölümü'], ['TOHUM', 'Yeni bitkinin çıktığı tane'],
  ['ÇİÇEK', 'Bitkinin renkli, kokulu bölümü'], ['GÜL', 'Dikeni olan, kokulu çiçek'], ['PAPATYA', 'Beyaz yapraklı, ortası sarı çiçek'], ['LALE', 'Baharda açan, çan biçimli çiçek'],
  ['KARDELEN', 'Karlar arasından çıkan ilk bahar çiçeği'], ['AYÇİÇEĞİ', 'Güneşe dönen, çekirdeği yenen çiçek'], ['ÇİMEN', 'Yeri kaplayan kısa yeşil bitki'], ['MANTAR', 'Şapkalı, bitki olmayan canlı'],
  ['MEVSİM', 'Yılın dörde ayrılan bölümlerinden biri'], ['İLKBAHAR', 'Çiçeklerin açtığı mevsim'], ['YAZ', 'En sıcak mevsim'], ['SONBAHAR', 'Yaprakların döküldüğü mevsim'],
  ['KIŞ', 'En soğuk mevsim'], ['DEPREM', 'Yer kabuğunun sarsılması'], ['VOLKAN', 'Lav püskürten dağ'], ['ÇEVRE', 'İçinde yaşadığımız doğal ortam']
]);

k('Ev ve Eşyalar', [
  ['MASA', 'Üstünde yemek yenen, dört ayaklı eşya'], ['SANDALYE', 'Üzerine oturulan, arkalıklı eşya'], ['KOLTUK', 'Yumuşak, geniş oturma eşyası'], ['YATAK', 'Üzerinde uyunan eşya'],
  ['YASTIK', 'Başın altına konan yumuşak eşya'], ['YORGAN', 'Uyurken üstümüze örttüğümüz'], ['DOLAP', 'Eşyaların konulduğu kapaklı mobilya'], ['RAF', 'Duvara tutturulan, üstüne eşya konan tahta'],
  ['PERDE', 'Pencereyi kapatan kumaş'], ['HALI', 'Yere serilen, desenli döşeme'], ['AYNA', 'İçinde kendimizi gördüğümüz cam'], ['LAMBA', 'Işık veren ev eşyası'],
  ['KAPI', 'Odaya girilen açılır kapanır bölüm'], ['PENCERE', 'Camı olan, havalandırmaya yarayan açıklık'], ['MERDİVEN', 'Basamakları olan, yukarı çıkmaya yarayan'], ['ASANSÖR', 'Katlar arasında taşıyan araç'],
  ['BUZDOLABI', 'Yiyecekleri soğuk tutan ev aleti'], ['FIRIN', 'Yemek ve ekmek pişiren alet'], ['TENCERE', 'Yemek pişirilen kulplu kap'], ['TAVA', 'Sığ, yumurta pişirilen kap'],
  ['TABAK', 'Yemek konulan yuvarlak kap'], ['BARDAK', 'Su içilen kap'], ['FİNCAN', 'Çay ve kahve içilen küçük kap'], ['KAŞIK', 'Çorba içmeye yarayan araç'],
  ['ÇATAL', 'Dişleri olan yemek aracı'], ['BIÇAK', 'Kesmeye yarayan keskin araç'], ['ÇAYDANLIK', 'Çay demlemeye yarayan iki katlı kap'], ['SÜPÜRGE', 'Yerdeki toz ve çöpü toplayan araç'],
  ['SABUN', 'Elleri temizleyen, köpüren madde'], ['HAVLU', 'Islak yeri kurulayan bez'], ['TARAK', 'Saçı düzeltmeye yarayan dişli araç'], ['ŞEMSİYE', 'Yağmurdan koruyan açılır araç'],
  ['ANAHTAR', 'Kilidi açan küçük metal'], ['KİLİT', 'Kapıyı kapalı tutan düzenek'], ['SAAT', 'Zamanı gösteren araç'], ['TAKVİM', 'Günleri ve ayları gösteren çizelge'],
  ['TELEFON', 'Uzaktan konuşmayı sağlayan araç'], ['TELEVİZYON', 'Görüntü ve ses veren ev aleti'], ['RADYO', 'Yalnızca ses veren yayın aracı'], ['BİLGİSAYAR', 'Ekranı ve klavyesi olan elektronik araç'],
  ['KUMBARA', 'Para biriktirilen kap'], ['VAZO', 'İçine çiçek konan kap'], ['MUM', 'Yanarak ışık veren, fitilli araç'], ['BALON', 'Hava ile şişirilen oyuncak'],
  ['TOPAÇ', 'Çevrilince dönen oyuncak'], ['UÇURTMA', 'İple gökyüzünde uçurulan oyuncak'], ['SALINCAK', 'Üstünde sallanılan oyun aracı'], ['KAYDIRAK', 'Üstünden kayarak inilen oyun aracı']
]);

k('Taşıtlar ve Meslekler', [
  ['OTOBÜS', 'Çok yolcu taşıyan kara taşıtı'], ['TREN', 'Raylar üzerinde giden taşıt'], ['METRO', 'Yer altında giden şehir treni'], ['TRAMVAY', 'Şehir içinde raylarda giden taşıt'],
  ['UÇAK', 'Gökyüzünde uçan taşıt'], ['HELİKOPTER', 'Pervanesi üstünde olan hava taşıtı'], ['GEMİ', 'Denizde yolcu ve yük taşıyan büyük taşıt'], ['VAPUR', 'Boğazda yolcu taşıyan deniz taşıtı'],
  ['KAYIK', 'Kürekle yürütülen küçük deniz taşıtı'], ['YELKENLİ', 'Rüzgârla giden deniz taşıtı'], ['DENİZALTI', 'Suyun altında giden taşıt'], ['BİSİKLET', 'Pedal çevrilerek gidilen iki tekerlekli'],
  ['MOTOSİKLET', 'Motorlu iki tekerlekli taşıt'], ['KAMYON', 'Yük taşıyan büyük taşıt'], ['TRAKTÖR', 'Tarlayı süren tarım aracı'], ['AMBULANS', 'Hasta taşıyan acil taşıt'],
  ['İTFAİYE', 'Yangın söndüren ekip ve aracı'], ['TAKSİ', 'Sarı renkli, ücretle yolcu taşıyan araç'], ['ROKET', 'Uzaya çıkmayı sağlayan araç'], ['BALON', 'Sıcak havayla yükselen hava aracı'],
  ['DOKTOR', 'Hastaları iyileştiren kişi'], ['HEMŞİRE', 'Hastalara bakan sağlık görevlisi'], ['ECZACI', 'İlaçları hazırlayıp veren kişi'], ['VETERİNER', 'Hayvanları tedavi eden kişi'],
  ['POLİS', 'Güvenliği sağlayan görevli'], ['ASKER', 'Vatanı koruyan kişi'], ['POSTACI', 'Mektup ve kargo dağıtan kişi'], ['FIRINCI', 'Ekmek yapan kişi'],
  ['AŞÇI', 'Yemek pişiren kişi'], ['TERZİ', 'Elbise diken kişi'], ['BERBER', 'Saç kesen kişi'], ['MARANGOZ', 'Tahtadan eşya yapan usta'],
  ['ÇİFTÇİ', 'Tarlada ürün yetiştiren kişi'], ['BALIKÇI', 'Olta ya da ağla denizden avlanan kişi'], ['ÇOBAN', 'Sürüyü otlatan kişi'], ['PİLOT', 'Uçağı kullanan kişi'],
  ['KAPTAN', 'Gemiyi yöneten kişi'], ['ŞOFÖR', 'Araç kullanan kişi'], ['MİMAR', 'Binaların planını çizen kişi'], ['MÜHENDİS', 'Yapı ve makineleri tasarlayan kişi'],
  ['GAZETECİ', 'Haber toplayıp yazan kişi'], ['YAZAR', 'Roman, öykü gibi eserleri kaleme alan kişi'], ['RESSAM', 'Resim yapan sanatçı'], ['MÜZİSYEN', 'Müzik yapan sanatçı'],
  ['OYUNCU', 'Filmde ve tiyatroda rol alan sanatçı'], ['AVUKAT', 'Hakları savunan hukukçu'], ['MADENCİ', 'Yer altından kömür, bor gibi kaynakları çıkaran kişi']
]);

k('Vücudumuz ve Sağlık', [
  ['GÖZ', 'Görmemizi sağlayan organ'], ['KULAK', 'Duymamızı sağlayan organ'], ['BURUN', 'Koku alan organ'], ['AĞIZ', 'Yediğimiz ve konuştuğumuz organ'],
  ['DİL', 'Tat alan, konuşmaya yardım eden organ'], ['DİŞ', 'Yiyecekleri çiğneyen sert yapı'], ['EL', 'Beş parmağı olan tutma organı'], ['AYAK', 'Üstünde yürüdüğümüz organ'],
  ['KALP', 'Kan pompalayan organ'], ['BEYİN', 'Düşünmeyi sağlayan organ'], ['AKCİĞER', 'Nefes almayı sağlayan organ'], ['MİDE', 'Yiyecekleri sindiren organ'],
  ['KEMİK', 'Vücudu ayakta tutan sert yapı'], ['KAS', 'Hareket etmemizi sağlayan doku'], ['DERİ', 'Vücudu saran en büyük organ'], ['SAÇ', 'Başımızda biten teller'],
  ['TIRNAK', 'Parmak ucundaki sert yapı'], ['KAN', 'Damarlarda dolaşan kırmızı sıvı'], ['NABIZ', 'Bilekten sayılan kalp atışı'], ['TER', 'Sıcakta vücudu serinleten sıvı'],
  ['UYKU', 'Vücudun dinlendiği zaman'], ['VİTAMİN', 'Besinlerden alınan, sağlığa gerekli madde'], ['AŞI', 'Hastalıklardan koruyan uygulama'], ['MİKROP', 'Hastalığa yol açan çok küçük canlı'],
  ['HİJYEN', 'Temizlik kurallarına uyma'], ['SPOR', 'Düzenli yapılan beden hareketi'], ['BESLENME', 'Sağlıklı büyümek için yeme düzeni'], ['DOKTOR', 'Hastalığı teşhis eden kişi']
]);

k('Türkiye ve Dünya', [
  ['ANKARA', 'Türkiye\'nin başkenti'], ['İSTANBUL', 'İki kıtada yer alan en kalabalık şehrimiz'], ['İZMİR', 'Ege\'nin büyük liman şehri'], ['BURSA', 'Uludağ\'ın eteğindeki ilk Osmanlı başkenti'],
  ['KONYA', 'Mevlâna\'nın şehri'], ['TRABZON', 'Karadeniz\'in büyük şehri'], ['ANTALYA', 'Akdeniz\'in turizm şehri'], ['ERZURUM', 'Kış sporlarıyla ünlü doğu şehrimiz'],
  ['SAMSUN', 'Atatürk\'ün 19 Mayıs\'ta çıktığı şehir'], ['TOKAT', 'Karadeniz Bölgesi\'nde bir şehrimiz'], ['RİZE', 'Çayıyla ünlü şehrimiz'], ['MALATYA', 'Kayısısıyla ünlü şehrimiz'],
  ['BAYRAK', 'Bir devletin simgesi olan kumaş'], ['VATAN', 'Üzerinde yaşadığımız yurt'], ['MİLLET', 'Aynı topraklarda yaşayan topluluk'], ['CUMHURİYET', '29 Ekim\'de ilan edilen yönetim biçimi'],
  ['ATATÜRK', 'Türkiye Cumhuriyeti\'nin kurucusu'], ['MECLİS', 'Milletin temsilcilerinin toplandığı yer'], ['BAYRAM', 'Sevinçle kutlanan özel gün'], ['ZAFER', 'Savaşta kazanılan başarı'],
  ['KITA', 'Dünyadaki büyük kara parçası'], ['OKYANUS', 'Denizden çok daha büyük su kütlesi'], ['ASYA', 'En büyük kıta'], ['AVRUPA', 'Türkiye\'nin bir bölümünün bulunduğu kıta'],
  ['AFRİKA', 'Çöllerin ve safarilerin kıtası'], ['DÜNYA', 'Üzerinde yaşadığımız gezegen'], ['HARİTA', 'Yeryüzünün kâğıda çizilmiş hâli'], ['PUSULA', 'Yön bulmaya yarayan araç'],
  ['KUZEY', 'Pusulanın iğnesinin gösterdiği yön'], ['GÜNEY', 'Kuzeyin karşıtı olan yön'], ['DOĞU', 'Güneşin doğduğu yön'], ['BATI', 'Güneşin battığı yön'],
  ['BOĞAZ', 'İki denizi birbirine bağlayan dar su yolu'], ['KÖPRÜ', 'İki yakayı birbirine bağlayan yapı'], ['MÜZE', 'Tarihî eserlerin sergilendiği yer'], ['CAMİ', 'İbadet edilen yapı'],
  ['KALE', 'Savunma için yapılmış sağlam yapı'], ['SARAY', 'Padişahların yaşadığı büyük yapı'], ['TÜRKÇE', 'Ana dilimiz'], ['MARŞ', 'Törenlerde söylenen coşkulu ezgi']
]);

k('Yiyecek ve Günlük Hayat', [
  ['EKMEK', 'Buğday unundan yapılan temel besin'], ['SÜT', 'İnekten sağılan beyaz içecek'], ['PEYNİR', 'Sütten yapılan kahvaltılık'], ['YOĞURT', 'Sütün mayalanmasıyla oluşan besin'],
  ['AYRAN', 'Yoğurt ve sudan yapılan içecek'], ['BAL', 'Arıların yaptığı tatlı besin'], ['YUMURTA', 'Tavuğun verdiği kabuklu besin'], ['ÇORBA', 'Kaşıkla içilen sıcak yemek'],
  ['PİLAV', 'Pirinçten yapılan yemek'], ['MAKARNA', 'Haşlanarak pişen hamur yemeği'], ['BÖREK', 'Yufkadan yapılan hamur işi'], ['SİMİT', 'Susamlı, halka biçimli hamur işi'],
  ['PASTA', 'Doğum günlerinde kesilen tatlı'], ['KEK', 'Fırında kabaran tatlı hamur işi'], ['DONDURMA', 'Soğuk yenen tatlı'], ['ÇİKOLATA', 'Kakaodan yapılan tatlı'],
  ['ŞEKER', 'Tatlandırmak için kullanılan madde'], ['TUZ', 'Yemeğe tat veren beyaz madde'], ['ÇAY', 'Demlenerek içilen sıcak içecek'], ['KAHVE', 'Telvesi dibe çöken içecek'],
  ['SU', 'Rengi ve kokusu olmayan, yaşam için gerekli sıvı'], ['REÇEL', 'Meyvenin şekerle kaynatılmışı'], ['PEKMEZ', 'Üzümden yapılan koyu tatlı'], ['TURŞU', 'Sirkeli suda bekletilmiş sebze'],
  ['SALATA', 'Çiğ sebzelerden yapılan yemek'], ['KEBAP', 'Izgarada pişen et yemeği'], ['KÖFTE', 'Kıymadan yuvarlanan yemek'], ['DOLMA', 'İçi doldurulup pişirilen sebze yemeği'],
  ['SOFRA', 'Yemek yenen düzen'], ['MUTFAK', 'Yemek pişirilen oda'], ['PAZAR', 'Sebze ve meyve satılan yer'], ['MARKET', 'Alışveriş yapılan dükkân'],
  ['PARA', 'Alışverişte kullanılan değer aracı'], ['FİYAT', 'Bir ürünün değeri'], ['HEDİYE', 'Sevdiğimize verdiğimiz armağan'], ['MEKTUP', 'Zarfla gönderilen yazı'],
  ['ZARF', 'Mektubun içine konduğu kâğıt kap'], ['PUL', 'Zarfa yapıştırılan küçük kâğıt'], ['ADRES', 'Bir yerin bulunduğu yerin tarifi'], ['TATİL', 'Okulun ve işin olmadığı dinlenme zamanı'],
  ['OYUN', 'Eğlenmek için yapılan etkinlik'], ['MÜZİK', 'Seslerin uyumlu düzeni'], ['ŞARKI', 'Sözlü müzik parçası'], ['DANS', 'Müzikle yapılan hareketler'],
  ['TİYATRO', 'Oyuncuların sahnede canlandırdığı sanat'], ['SİNEMA', 'Film izlenen yer'], ['RESİM', 'Boya ve çizgiyle yapılan sanat'], ['FOTOĞRAF', 'Makineyle çekilen görüntü'],
  ['DOSTLUK', 'Arkadaşlar arasındaki güzel bağ'], ['SAYGI', 'Değer verme davranışı'], ['SEVGİ', 'İnsanı bağlayan güzel duygu'], ['SABIR', 'Acele etmeden bekleyebilme'],
  ['DÜRÜSTLÜK', 'Doğru sözlü olma'], ['YARDIM', 'Başkasına destek olma'], ['TEMİZLİK', 'Kir ve mikroptan arınma'], ['PAYLAŞMAK', 'Elindekini başkasıyla bölüşmek']
]);
