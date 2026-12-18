/* ===== 4. sınıf Sosyal Bilgiler · 3-4. Ünite ek konular ===== */
konu({ id: 's4-3-5', sinif: 4, ders: 'sos', birim: 2, ad: 'Yer şekillerimiz', cikti: 'SOS.4.3.1',
  bolumler: ['Yüksek yerler', 'Alçak yerler', 'Sular ve kıyılar'],
  turler: ['s4YerSekli', 's4Dy4'], bolumTur: [['s4YerSekli'], ['s4YerSekli'], ['s4YerSekli', 's4Dy4']],
  sahneler: [
    sResim(0, 'Yüksek yerler', [
      ['Merhaba! Yeryüzünün girinti ve çıkıntılarına yer şekli denir.', '🗺️', 'Yer şekli', 'Girinti · çıkıntı'],
      ['Dağ: Çevresine göre çok yüksek yer şeklidir. Ağrı Dağı ülkemizin en yüksek dağıdır.', '⛰️', 'Dağ', 'Ağrı Dağı'],
      ['Tepe: Dağdan daha alçak, yuvarlak tepeli yükseltidir.', '🏔️', 'Tepe', 'Alçak yükselti'],
      ['Plato: Akarsularla yarılmış yüksek düzlüktür; hayvancılığa elverişlidir.', '🌾', 'Plato', 'Yüksek düzlük'],
      ['Yükseklere çıktıkça hava soğur ve seyrekleşir.', '🌡️', 'Yükseklik', 'Hava soğur']
    ], ['Dağ, tepe ve plato yüksek yer şekilleridir.', 'Yüksek yerler']),
    sSira(1, 'Alçak yerler', [
      ['Ova: Düz ve alçak alandır; toprağı verimli olduğu için tarıma elverişlidir.', '🌽', 'Ova', 'Verimli toprak'],
      ['Çukurova, Konya Ovası ve Bafra Ovası ünlü ovalarımızdandır.', '🚜', 'Ovalarımız', 'Çukurova'],
      ['Vadi: Akarsuyun açtığı uzun çukurluktur.', '🏞️', 'Vadi', 'Akarsu açar'],
      ['Ovalarda yerleşim yoğundur; çünkü ulaşım ve tarım kolaydır.', '🏘️', 'Yerleşim', 'Yoğun'],
      ['Vadi içleri rüzgârdan korunaklı olduğu için eski yerleşmelerde tercih edilmiştir.', '🏕️', 'Korunaklı', 'Eski yerleşme']
    ], ['Ova ve vadi alçak yer şekilleridir.', 'Alçak yerler']),
    sKart(2, 'Sular ve kıyılar', [
      ['Göl: Karayla çevrili su birikintisidir. Van Gölü en büyük gölümüzdür.', 'Göl'],
      ['Akarsu: Yatağında sürekli akan sudur. Kızılırmak en uzun akarsuyumuzdur.', 'Akarsu'],
      ['Yarımada: Üç yanı suyla çevrili karadır.', 'Yarımada'],
      ['Delta: Akarsuyun denize taşıdığı toprakla oluşan ovadır.', 'Delta'],
      ['Körfez: Denizin karaya doğru girinti yaptığı yerdir.', 'Körfez']
    ], ['Sular ve kıyılar yer şekillerini çeşitlendirir.', 'Sular'])
  ]
});

konu({ id: 's4-3-6', sinif: 4, ders: 'sos', birim: 2, ad: 'İklim ve hava olayları', cikti: 'SOS.4.3.2',
  bolumler: ['Hava ve iklim farkı', 'İklim tipleri', 'Hava olaylarını ölçmek'],
  turler: ['s4Iklim', 's4HavaOlcu', 's4Dy4'], bolumTur: [['s4Iklim'], ['s4Iklim'], ['s4HavaOlcu', 's4Dy4']],
  sahneler: [
    sIki(0, 'Hava mı, iklim mi?', 'Hava durumu', 'İklim', [
      ['Hava durumu, bir yerin kısa süreli (günlük) hava özelliğidir.', 0, 'Kısa süreli', 'Bugün'],
      ['"Yarın yağmur yağacak" demek hava durumudur.', 0, 'Yarın', 'Tahmin'],
      ['İklim, bir yerde uzun yıllar tekrarlanan ortalama hava özelliğidir.', 1, 'Uzun yıllar', 'Ortalama'],
      ['"Antalya\u2019da yazlar sıcak ve kurak geçer" demek iklimdir.', 1, 'Antalya', 'Her yıl'],
      ['Hava durumu değişkendir; iklim ise yavaş değişir.', 0, 'Değişken', 'Fark']
    ], ['Hava kısa, iklim uzun süreyi anlatır.', 'Hava · iklim']),
    sSira(1, 'İklim tipleri', [
      ['Karadeniz iklimi: Her mevsim yağışlıdır, yazlar serin geçer; çay ve fındık yetişir.', '🌧️', 'Karadeniz', 'Her mevsim yağış'],
      ['Akdeniz iklimi: Yazlar sıcak ve kurak, kışlar ılık ve yağışlıdır; zeytin ve narenciye yetişir.', '🌞', 'Akdeniz', 'Kurak yaz'],
      ['Karasal iklim: Yazlar sıcak, kışlar çok soğuktur; bozkır görülür, tahıl yetişir.', '❄️', 'Karasal', 'Soğuk kış'],
      ['Marmara iklimi: İki iklimin arasında geçiş özelliği gösterir.', '🌤️', 'Marmara', 'Geçiş'],
      ['İklim; bitki örtüsünü, tarımı, giyimi ve ev tipini etkiler.', '🏠', 'Etkisi', 'Hayatımız']
    ], ['Ülkemizde dört ana iklim tipi görülür.', 'İklim tipleri']),
    sKart(2, 'Hava olaylarını ölçmek', [
      ['Sıcaklık termometre ile ölçülür.', 'Termometre'],
      ['Yağış miktarı plüviyometre ile ölçülür.', 'Plüviyometre'],
      ['Rüzgâr hızı anemometre ile ölçülür.', 'Anemometre'],
      ['Nem higrometre, basınç barometre ile ölçülür.', 'Higrometre'],
      ['Meteoroloji bu ölçümlerle hava tahmini yapar.', 'Meteoroloji']
    ], ['Her hava olayının bir ölçüm aracı vardır.', 'Ölçüm'])
  ]
});

konu({ id: 's4-3-7', sinif: 4, ders: 'sos', birim: 2, ad: 'Çevre sorunları ve çözümleri', cikti: 'SOS.4.3.3',
  bolumler: ['Çevre sorunları', 'Erozyon ve ısınma', 'Çözüm bizde'],
  turler: ['s4Cevre', 's4Dy4'], bolumTur: [['s4Cevre'], ['s4Cevre'], ['s4Cevre', 's4Dy4']],
  sahneler: [
    sResim(0, 'Çevre sorunları', [
      ['Merhaba! Çevremizi kirletince zararını yine biz görürüz.', '🌍', 'Çevre', 'Ortak evimiz'],
      ['Hava kirliliği fabrika ve araç dumanıyla oluşur; solunum hastalıklarını artırır.', '🏭', 'Hava kirliliği', 'Duman'],
      ['Su kirliliği atıkların sulara karışmasıyla oluşur; balıklar ölür.', '🌊', 'Su kirliliği', 'Atık'],
      ['Toprak kirliliği çöp ve kimyasallarla oluşur; ürünler zarar görür.', '🧪', 'Toprak kirliliği', 'Kimyasal'],
      ['Gürültü kirliliği insanı yorar, dikkatini dağıtır.', '🔊', 'Gürültü', 'Yorgunluk']
    ], ['Kirlilik havayı, suyu, toprağı ve sağlığı bozar.', 'Kirlilik']),
    sSira(1, 'Erozyon ve küresel ısınma', [
      ['Erozyon, toprağın su ve rüzgârla taşınmasıdır.', '🏜️', 'Erozyon', 'Toprak kaybı'],
      ['Bitki örtüsü yok olunca toprak tutunamaz ve kayıp hızlanır.', '🌳', 'Bitki örtüsü', 'Tutunma'],
      ['Erozyonu önlemenin en etkili yolu ağaç dikmektir.', '🌱', 'Çözüm', 'Ağaç dikmek'],
      ['Küresel ısınma, dünyanın ortalama sıcaklığının artmasıdır.', '🌡️', 'Küresel ısınma', 'Sıcaklık artışı'],
      ['Buzullar erir, kuraklık ve seller artar; bu yüzden enerjiyi tasarruflu kullanmalıyız.', '🧊', 'Sonuç', 'Tasarruf']
    ], ['Erozyon ve ısınma en büyük çevre tehditleridir.', 'Tehdit']),
    sKart(2, 'Çözüm bizde', [
      ['Çöpleri ayrıştırıp geri dönüşüme veririz.', 'Geri dönüşüm'],
      ['Kısa mesafeye yürür, toplu taşıma kullanırız.', 'Toplu taşıma'],
      ['Suyu ve elektriği boşa harcamayız.', 'Tasarruf'],
      ['Ağaç diker, dikileni koruruz.', 'Ağaç'],
      ['Çevremizi temiz tutar, başkalarını da uyarırız.', 'Duyarlılık']
    ], ['Küçük davranışlar büyük fark yaratır.', 'Çözüm'])
  ]
});

konu({ id: 's4-3-8', sinif: 4, ders: 'sos', birim: 2, ad: 'Yerleşme ve göç', cikti: 'SOS.4.3.1',
  bolumler: ['Nerede yaşarız?', 'Yerleşmeyi etkileyen şartlar', 'Göç'],
  turler: ['s4YerSekli', 's4Dy4'], bolumTur: [['s4YerSekli'], ['s4YerSekli'], ['s4YerSekli', 's4Dy4']],
  sahneler: [
    sResim(0, 'Nerede yaşarız?', [
      ['Merhaba! İnsanların yaşamak için seçtiği yerlere yerleşme denir.', '🏘️', 'Yerleşme', 'Yaşanan yer'],
      ['Köy, kasaba, ilçe ve şehir farklı büyüklükteki yerleşmelerdir.', '🏙️', 'Türleri', 'Köy · şehir'],
      ['Köylerde genellikle tarım ve hayvancılık yapılır.', '🚜', 'Köy', 'Tarım'],
      ['Şehirlerde sanayi, ticaret ve hizmet işleri öne çıkar.', '🏢', 'Şehir', 'Sanayi · ticaret'],
      ['Yaşadığımız yer, geçim kaynağımızı da belirler.', '💼', 'Geçim', 'Yer ile bağ']
    ], ['Yerleşme türleri büyüklük ve işlerine göre ayrılır.', 'Yerleşme']),
    sSira(1, 'Yerleşmeyi etkileyen şartlar', [
      ['Su kaynağına yakınlık en önemli şarttır; ilk şehirler nehir kıyılarında kurulmuştur.', '💧', 'Su', 'Nehir kıyısı'],
      ['Düz ve verimli topraklar yerleşmeyi çeker.', '🌾', 'Verimli toprak', 'Ova'],
      ['Ilıman iklim yerleşmeyi kolaylaştırır.', '🌤️', 'İklim', 'Ilıman'],
      ['Ulaşım yollarına yakınlık ticareti geliştirir.', '🛣️', 'Ulaşım', 'Yol'],
      ['Çok dik, çok soğuk ve susuz yerlerde yerleşme seyrektir.', '🏔️', 'Seyrek', 'Zor şartlar']
    ], ['Su, toprak, iklim ve ulaşım yerleşmeyi belirler.', 'Şartlar']),
    sKart(2, 'Göç', [
      ['İnsanların yaşadıkları yeri değiştirmesine göç denir.', 'Göç nedir'],
      ['İş bulma, eğitim ve sağlık hizmeti göçün başlıca nedenleridir.', 'Nedenleri'],
      ['Afet ve savaş da zorunlu göçe yol açar.', 'Zorunlu göç'],
      ['Göç alan şehirlerde konut ve trafik sorunu artar.', 'Sonuç'],
      ['Göç eden ailelere yardımcı olmak, uyum sürecini kolaylaştırır.', 'Uyum']
    ], ['Göç, yaşanan yerin değiştirilmesidir.', 'Göç'])
  ]
});

konu({ id: 's4-4-3', sinif: 4, ders: 'sos', birim: 3, ad: 'Teknolojinin yararları ve zararları', cikti: 'SOS.4.4.2',
  bolumler: ['Yararları', 'Zararları', 'Dengeli kullanım'],
  turler: ['s4EskiYeni', 's4Bulus', 's4Dy4'], bolumTur: [['s4Bulus'], ['s4EskiYeni'], ['s4Bulus', 's4Dy4']],
  sahneler: [
    sResim(0, 'Yararları', [
      ['Merhaba! Teknoloji, hayatımızı kolaylaştıran araç ve yöntemlerdir.', '⚙️', 'Teknoloji', 'Kolaylık'],
      ['Haberleşme hızlandı: Mektup günlerce giderdi, mesaj saniyede ulaşıyor.', '📱', 'Haberleşme', 'Saniyede'],
      ['Sağlıkta teşhis ve tedavi kolaylaştı; birçok hastalık yenildi.', '🏥', 'Sağlık', 'Tedavi'],
      ['Eğitimde bilgiye ulaşmak çok kolaylaştı.', '💻', 'Eğitim', 'Bilgiye erişim'],
      ['Ulaşım hızlandı; uzak şehirler yakın oldu.', '✈️', 'Ulaşım', 'Hız']
    ], ['Teknoloji işi kolaylaştırır ve hızlandırır.', 'Yarar']),
    sSira(1, 'Zararları', [
      ['Uzun süre ekrana bakmak gözü yorar, uykuyu bozar.', '👀', 'Göz', 'Uyku'],
      ['Hareketsizlik sağlığı bozar; obezite riskini artırır.', '🛋️', 'Hareketsizlik', 'Sağlık'],
      ['Yüz yüze iletişim azalır, arkadaşlık zayıflar.', '🧑‍🤝‍🧑', 'İletişim', 'Azalma'],
      ['İnternette yanlış bilgi ve kötü niyetli kişiler olabilir.', '⚠️', 'Yanlış bilgi', 'Dikkat'],
      ['Fabrikaların atıkları çevreyi kirletebilir.', '🏭', 'Çevre', 'Atık']
    ], ['Teknoloji bilinçsiz kullanılırsa zarar verir.', 'Zarar']),
    sKart(2, 'Dengeli kullanım', [
      ['Ekran süremizi sınırlar, ara verip gözümüzü dinlendiririz.', 'Süre sınırı'],
      ['Her gün hareket eder, açık havada oynarız.', 'Hareket'],
      ['Bilgiyi güvenilir kaynaktan doğrularız.', 'Doğrulama'],
      ['Teknolojiyi üretmek için de kullanırız: kodlama, tasarım, araştırma.', 'Üretmek'],
      ['Elektronik atıkları doğru kutulara atarız.', 'E-atık']
    ], ['Teknolojiyi bilinçli kullanmak gerekir.', 'Denge'])
  ]
});

konu({ id: 's4-4-4', sinif: 4, ders: 'sos', birim: 3, ad: 'Güvenli internet kullanımı', cikti: 'SOS.4.4.3',
  bolumler: ['İnternette güvenlik', 'Kişisel bilgi', 'Siber zorbalık'],
  turler: ['s4Internet', 's4Dy4'], bolumTur: [['s4Internet'], ['s4Internet'], ['s4Internet', 's4Dy4']],
  sahneler: [
    sResim(0, 'İnternette güvenlik', [
      ['Merhaba! İnternet büyük bir şehir gibidir: faydalıdır ama dikkat ister.', '🌐', 'İnternet', 'Dikkat'],
      ['Şifren evinin anahtarı gibidir; kimseyle paylaşma.', '🔑', 'Şifre', 'Paylaşma'],
      ['Tanımadığın kişilerle sohbet etme; herkes göründüğü gibi olmayabilir.', '🕵️', 'Yabancı', 'Sohbet etme'],
      ['Bilmediğin bağlantılara ve ödül mesajlarına tıklama.', '🔗', 'Bağlantı', 'Tıklama'],
      ['Bir şey seni rahatsız ederse hemen bir büyüğüne söyle.', '🙋', 'Rahatsızlık', 'Büyüğüne söyle']
    ], ['İnternette temel kural: dikkatli ve paylaşımda ölçülü olmak.', 'Güvenlik']),
    sSira(1, 'Kişisel bilgi', [
      ['Ad, soyad, adres, telefon, okul adı kişisel bilgilerdir.', '🪪', 'Kişisel bilgi', 'Adres · telefon'],
      ['Bu bilgileri internette paylaşmak güvenliğini tehlikeye atar.', '🚫', 'Paylaşma', 'Tehlike'],
      ['Fotoğraflarını herkese açık paylaşma; yakınlarınla paylaş.', '📷', 'Fotoğraf', 'Sınırlı'],
      ['Konum bildirimini kapalı tutmak daha güvenlidir.', '📍', 'Konum', 'Kapalı'],
      ['Hesaplarının gizlilik ayarlarını büyüklerinle birlikte yap.', '⚙️', 'Ayar', 'Birlikte']
    ], ['Kişisel bilgiler internette paylaşılmaz.', 'Kişisel bilgi']),
    sKart(2, 'Siber zorbalık', [
      ['İnternette birini kırmak, alay etmek veya tehdit etmek siber zorbalıktır.', 'Tanım'],
      ['Siber zorbalık da yüz yüze zorbalık kadar zarar verir.', 'Zararı'],
      ['Zorbalığa uğrarsan cevap verme, ekran görüntüsü al ve büyüğüne göster.', 'Ne yapmalı'],
      ['Kimseye kötü mesaj yazmayız; yazdığımız yazı kalıcıdır.', 'Kalıcı'],
      ['Arkadaşın zorbalığa uğrarsa yalnız bırakma.', 'Destek']
    ], ['Siber zorbalığa sessiz kalınmaz.', 'Siber zorbalık'])
  ]
});

konu({ id: 's4-4-5', sinif: 4, ders: 'sos', birim: 3, ad: 'Buluştan ürüne: tasarım süreci', cikti: 'SOS.4.4.1',
  bolumler: ['Buluş nasıl doğar?', 'Tasarım adımları', 'Patent ve haklar'],
  turler: ['s4Bulus', 's4BulusDonem', 's4Dy4'], bolumTur: [['s4Bulus'], ['s4Bulus'], ['s4BulusDonem', 's4Dy4']],
  sahneler: [
    sResim(0, 'Buluş nasıl doğar?', [
      ['Merhaba! Her buluş bir ihtiyaçla ya da bir sorunla başlar.', '💡', 'Buluş', 'İhtiyaç'],
      ['Karanlıkta görme ihtiyacı ampulü doğurdu.', '🔦', 'Ampul', 'Karanlık'],
      ['Uzağı görme merakı teleskobu doğurdu.', '🔭', 'Teleskop', 'Merak'],
      ['Hızlı gitme isteği tekerleği ve otomobili doğurdu.', '🚗', 'Otomobil', 'Hız'],
      ['Demek ki iyi bir gözlem, iyi bir buluşun başlangıcıdır.', '👁️', 'Gözlem', 'Başlangıç']
    ], ['Buluşlar ihtiyaçtan doğar.', 'Buluş']),
    sSira(1, 'Tasarım adımları', [
      ['1. Sorunu belirle: Neyi çözmek istiyorsun?', '❓', '1. Sorun', 'Belirle'],
      ['2. Araştır: Daha önce ne yapılmış, öğren.', '🔍', '2. Araştır', 'Öğren'],
      ['3. Fikir üret: Birden çok çözüm düşün.', '💭', '3. Fikir', 'Çoğalt'],
      ['4. Taslak çiz ve modelini yap.', '✏️', '4. Taslak', 'Model'],
      ['5. Dene, hatayı düzelt, tekrar dene.', '🔁', '5. Dene', 'Geliştir']
    ], ['Tasarım; sorun, araştırma, fikir, model ve denemedir.', 'Adımlar']),
    sKart(2, 'Patent ve haklar', [
      ['Bir buluşun sahibine ait olduğunu gösteren belgeye patent denir.', 'Patent'],
      ['Patent, buluşu başkalarının izinsiz kullanmasını engeller.', 'Koruma'],
      ['Başkasının eserini kendi adıyla sunmak doğru değildir.', 'Dürüstlük'],
      ['Yazılım, müzik ve kitapların da telif hakkı vardır.', 'Telif hakkı'],
      ['Bir eseri kullanırken kaynağını belirtiriz.', 'Kaynak göster']
    ], ['Emeğe saygı, patent ve telif hakkıyla korunur.', 'Haklar'])
  ]
});

konu({ id: 's4-4-6', sinif: 4, ders: 'sos', birim: 3, ad: 'İletişim araçlarının gelişimi', cikti: 'SOS.4.4.2',
  bolumler: ['Dünden bugüne', 'Kitle iletişim araçları', 'Bilinçli kullanım'],
  turler: ['s4EskiYeni', 's4Bulus', 's4Dy4'], bolumTur: [['s4EskiYeni'], ['s4Bulus'], ['s4EskiYeni', 's4Dy4']],
  sahneler: [
    sSira(0, 'Dünden bugüne', [
      ['En eski haberleşme yolu haberciydi; at sırtında günlerce yol gidilirdi.', '🐎', 'Haberci', 'Günlerce'],
      ['Sonra mektup ve posta güvercini kullanıldı.', '✉️', 'Mektup', 'Posta'],
      ['Telgraf ile haber tellerden gitmeye başladı.', '📡', 'Telgraf', 'Tel'],
      ['Telefon sesi, radyo ise haberi evlere taşıdı.', '📻', 'Telefon · radyo', 'Ev'],
      ['Bugün internet ile saniyede dünyanın öbür ucuna ulaşıyoruz.', '🌐', 'İnternet', 'Saniyede']
    ], ['İletişim araçları gittikçe hızlandı.', 'Gelişim']),
    sResim(1, 'Kitle iletişim araçları', [
      ['Çok sayıda insana aynı anda ulaşan araçlara kitle iletişim araçları denir.', '📣', 'Kitle iletişim', 'Çok kişiye'],
      ['Gazete ve dergi yazılı kitle iletişim araçlarıdır.', '📰', 'Gazete', 'Yazılı'],
      ['Radyo işitsel, televizyon hem işitsel hem görseldir.', '📺', 'Televizyon', 'Görsel'],
      ['İnternet, hepsini bir arada sunar.', '💻', 'İnternet', 'Hepsi bir arada'],
      ['Bu araçlar bilgilendirir, eğitir ve eğlendirir.', '🎓', 'Görevleri', 'Bilgi · eğitim']
    ], ['Kitle iletişim araçları çok kişiye ulaşır.', 'Kitle iletişim']),
    sKart(2, 'Bilinçli kullanım', [
      ['Her duyduğumuza hemen inanmayız; kaynağı güvenilir mi diye bakarız.', 'Kaynak'],
      ['Aynı haberi birkaç yerden karşılaştırırız.', 'Karşılaştır'],
      ['Doğruluğu belli olmayan haberi paylaşmayız.', 'Paylaşma'],
      ['Reklam ile haberi birbirinden ayırt ederiz.', 'Reklam · haber'],
      ['Ekran karşısında geçirdiğimiz süreyi sınırlarız.', 'Süre']
    ], ['Bilinçli izleyici, bilgiyi sorgular.', 'Bilinçli kullanım'])
  ]
});
