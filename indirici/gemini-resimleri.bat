@echo off
chcp 65001 >nul
title Gemini resimleri
set "DOSYA=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$m=[IO.File]::ReadAllText($env:DOSYA,[Text.Encoding]::UTF8); iex $m.Substring($m.IndexOf('#PS'+'BASLA'))"
echo.
pause
exit /b
#PSBASLA
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch {}
$adres = 'https://generativelanguage.googleapis.com/v1beta/models/'
$masa = [Environment]::GetFolderPath('Desktop')
$sinama = $false
if ($env:SINAMA_ADRES) { $adres = $env:SINAMA_ADRES; $masa = $env:SINAMA_KLASOR; $sinama = $true }

# Ucuzdan pahalıya; ücret 1K resim başına, dolar (Google fiyat listesi, 26.12.2026)
$modeller = @(
  @{ ad = 'gemini-nano-banana-2.1';       ucret = 0.0336; boy = $true  },
  @{ ad = 'gemini-3.1-flash-lite-image';  ucret = 0.0336; boy = $true  },
  @{ ad = 'gemini-2.5-flash-image';       ucret = 0.039;  boy = $false },
  @{ ad = 'gemini-3.1-flash-image';       ucret = 0.067;  boy = $true  }
)
$liste = @'
001_esnemek|esnemek|İki kolunu yukarı uzatıp gövdesini geren genç, spor giysili
002_fisildamak|fısıldamak|Arkadaşının kulağına eğilip eliyle ağzını kapatarak fısıldayan kız
003_buyuk|büyük|Masada kocaman kırmızı elma, yanında ondan küçük kalan bir kahve fincanı
004_kucuk|küçük|Masada minicik kırmızı elma, yanında ondan daha büyük bir kahve fincanı
005_utangac|utangaç|Yüzünü elleriyle yarı kapatıp gülümseyen kız
006_gulmek|gülmek|Kahkahayla gülen iki arkadaş
007_icinde|içinde|Kedi açık karton kutunun içinde oturuyor, başı ve ön ayakları görünüyor
008_kral|kral|Altın taçlı, kırmızı pelerinli, tahtta oturan yaşlı kral
009_yogurmak|yoğurmak|Unlu tezgâhta hamur yoğuran eller
010_dis_agrisi|diş ağrısı|Yanağını eliyle tutan, dişi ağrıyan oğlan
011_uzun|uzun|Düz zeminde çok uzun sarı kurşun kalem
012_kisa|kısa|Düz zeminde açıla açıla kısacık kalmış, küçücük sarı kurşun kalem
013_kalin|kalın|Masada yatan çok kalın mavi kitap, yandan
014_ince|ince|Masada yatan incecik mavi kitap, yandan
015_dolu|dolu|Ağzına kadar su dolu cam bardak
016_bos|boş|Bomboş, kuru cam bardak
017_sicak|sıcak|Buharı tüten kırmızı kupa
018_soguk|soğuk|İçi buz küplü su dolu, dışı buğulu cam bardak
019_temiz|temiz|Tertemiz beyaz spor ayakkabı
020_kirli|kirli|Çamur içinde kalmış beyaz spor ayakkabı
021_yeni|yeni|Parlak, yepyeni kahverengi deri ayakkabı
022_eski|eski|Yıpranmış, burnu açılmış eski kahverengi deri ayakkabı
023_acik|açık|Ardına kadar açık kırmızı kapı
024_kapali|kapalı|Kapalı duran kırmızı ev kapısı
025_islak|ıslak|İpte asılı, suyu damlayan yeşil havlu
026_kuru|kuru|İpte asılı kupkuru yeşil havlu, güneşli hava
027_yuksek|yüksek|Çocuğun boyunun üç katı yüksek taş duvar, önünde çocuk
028_alcak|alçak|Çocuğun ancak dizine gelen alçak taş duvar, yanında çocuk
029_genis|geniş|İki yanı ağaçlı, çok geniş boş cadde
030_dar|dar|İki duvar arasında tek kişinin geçebileceği dar sokak
031_hizli|hızlı|Bütün hızıyla koşan at, yandan
032_yavas|yavaş|Ağır ağır yürüyen kaplumbağa, yandan
033_agir|ağır|Büyük bir taşı iki eliyle güçlükle kaldıran adam
034_hafif|hafif|Gülümseyen adam, açık avucunda tek bir kuş tüyü
035_sert|sert|Masada çekiç ve kırılmamış ceviz
036_yumusak|yumuşak|Parmakların içine gömüldüğü yumuşak beyaz yastık
037_saglam|sağlam|Çatlaksız beyaz tabak
038_kirik|kırık|Üç parçaya ayrılmış kırık beyaz tabak
039_gurultulu|gürültülü|Davula hızla vuran çocuk, yanında kulaklarını kapatan kız
040_sessiz|sessiz|Kütüphanede parmağını dudağına götürmüş kız
041_mutlu|mutlu|Elinde kırmızı balon, gülen çocuk
042_mutsuz|mutsuz|Üzgün çocuk, gökyüzüne kaçan kırmızı balonunun ardından bakıyor
043_ayni|aynı|Yan yana birbirinin aynısı iki mavi çorap
044_farkli|farklı|Yan yana biri mavi, biri kırmızı çizgili iki çorap
045_karanlik|karanlık|Gece, ışığı kapalı oda, pencerede ay
046_aydinlik|aydınlık|Gündüz, güneş ışığıyla dolu aydınlık oda
047_yakin|yakın|Kareyi dolduran, hemen önümüzde duran ağaç
048_uzak|uzak|Geniş ovanın ucunda küçücük görünen tek ağaç
049_ucuz|ucuz|Pazar tezgâhında sade plastik kol saati
050_pahali|pahalı|Kadife kutuda taşlı altın kol saati
051_iceride|içeride|Turuncu kedi evin içinde, camdan dışarı bakıyor
052_disarida|dışarıda|Turuncu kedi evin dışında, camdan içeri bakıyor
053_derin|derin|Suyun altında çok derine dalan dalgıç, yüzey uzakta
054_sig|sığ|Suyu ancak ayak bileğine gelen kıyıda duran çocuk
055_duzenli|düzenli|Açık çekmecede sıra sıra dizilmiş renkli çoraplar
056_daginik|dağınık|Açık çekmecede karmakarışık, üst üste atılmış renkli çoraplar
057_uyanmak|uyanmak|Sabah yatakta doğrulmuş, gözlerini açan çocuk, yanında çalar saat
058_kalkmak|kalkmak|Yataktan kalkıp ayaklarını yere basan çocuk
059_yikamak|yıkamak|Lavaboda ellerini sabunla yıkayan kız
060_giyinmek|giyinmek|Aynanın önünde gömleğinin düğmesini ilikleyen oğlan
061_icmek|içmek|Bardaktan su içen kadın
062_dinlenmek|dinlenmek|Koltukta ayaklarını uzatmış, gözleri kapalı adam
063_dus_almak|duş almak|Duş başlığından akan su, perde kapalı, içeride kimse görünmüyor
064_fircalamak|fırçalamak|Aynanın önünde dişini fırçalayan çocuk
065_dinlemek|dinlemek + müzik dinlemek|Kulaklık takmış, gözleri kapalı müzik dinleyen genç
066_konusmak|konuşmak|Karşılıklı oturup konuşan iki kadın
067_ogretmek|öğretmek|Sınıfta çocuğa renkli sayma çubuklarını gösteren öğretmen
068_ogrenmek|öğrenmek|Öğretmeninin yanında abaküsle saymayı öğrenen çocuk
069_sarki_soylemek|şarkı söylemek|Yan yana ağızları açık şarkı söyleyen üç çocuk
070_odev_yapmak|ödev yapmak|Evde masada defterine yazan oğlan, yanında kitapları
071_tiklamak|tıklamak|Bilgisayar faresine basan el, yakın çekim
072_aglamak|ağlamak|Gözyaşlarını eliyle silen küçük çocuk
073_bagirmak|bağırmak|Ellerini ağzının iki yanına koyup uzağa seslenen oğlan
074_opmek|öpmek|Torununun alnını öpen büyükanne
075_tesekkur_etmek|teşekkür etmek|Armağan almış, elini göğsüne koyup gülümseyen adam
076_ozur_dilemek|özür dilemek|Başı eğik, arkadaşına çiçek uzatan çocuk
077_goz_kirpmak|göz kırpmak|Bir gözü kapalı, öteki açık, gülümseyen kız
078_oturmak|oturmak|Sandalyede dik oturan oğlan, yandan
079_ayakta_durmak|ayakta durmak|Ayakta duran, kolları yanda oğlan, bütün boy
080_atlamak|atlamak|Alçak engelin üstünden atlayan kız, havada
081_ziplamak|zıplamak|Trambolinde iki ayağı havada zıplayan çocuk
082_dusmek|düşmek|Buz pistinde kayıp oturmuş kalmış çocuk, canı yanmamış
083_sekmek|sekmek|Yerdeki tebeşir çizgilerinde tek ayak üstünde seken çocuk
084_sallanmak|sallanmak|Salıncakta sallanan kız
085_paten_kaymak|paten kaymak|Buz pistinde paten kayan kız
086_cekmek|çekmek|Kalın halatı bütün gücüyle çeken iki çocuk
087_tasimak|taşımak|İki eliyle büyük karton kutu taşıyan kadın
088_vermek|vermek|Arkadaşına elma uzatan kız
089_almak|almak|Raftan kitap alan el, yakın çekim
090_acmak|açmak|Pencerenin kanadını açan kadın
091_kapatmak|kapatmak|Kapıyı kolundan tutup kapatan oğlan
092_yakalamak|yakalamak|Havadaki topu iki eliyle yakalayan oğlan
093_havaya_atmak|havaya atmak|Topu yukarı fırlatan oğlan, top başının üstünde
094_tutmak|tutmak|Balonun ipini sıkıca tutan el, yakın çekim
095_pisirmek|pişirmek|Ocakta tenceredeki yemeği karıştıran önlüklü adam
096_kesmek|kesmek|Kâğıdı makasla kesen eller
097_soymak|soymak|Portakalın kabuğunu soyan eller
098_karistirmak|karıştırmak|Kâsede hamuru tahta kaşıkla karıştıran çocuk
099_doldurmak|doldurmak|Sürahiden bardağa su dolduran el
100_kirmak|kırmak|Kâsenin kenarında yumurta kıran eller
101_dogramak|doğramak|Tahtada bıçakla havuç doğrayan eller
102_haslamak|haşlamak|Kaynayan su dolu tencerede haşlanan yumurtalar
103_rendelemek|rendelemek|Rendede peynir rendeleyen eller
104_kizartmak|kızartmak|Tavada yağda kızaran patatesler, maşayla çeviren el
105_sikmak|sıkmak|Limonu bardağın üstünde sıkan el, suyu damlıyor
106_bulasik_yikamak|bulaşık yıkamak|Lavaboda köpüklü suda tabak yıkayan adam
107_kurulamak|kurulamak|Islak tabağı bezle kurulayan kadın
108_kahvalti_etmek|kahvaltı etmek|Sabah masada peynir, zeytin ve yumurtayla kahvaltı eden aile
109_yemek_yemek|yemek yemek|Masada çatalla makarna yiyen iki kişi
110_suslemek|süslemek|Pastanın üstüne çilek dizen kız
111_uflemek|üflemek|Kaşıktaki sıcak çorbayı üfleyen çocuk
112_temizlemek|temizlemek|Pencere camını bezle silen kadın
113_supurmek|süpürmek|Yeri uzun saplı süpürgeyle süpüren adam
114_asmak|asmak|İpe mandalla çamaşır asan kadın
115_dikmek|dikmek|İğne iplikle gömleğe düğme diken eller
116_onarmak|onarmak|Birlikte bisiklet onaran baba ve kız
117_paketlemek|paketlemek|Kutuyu renkli kâğıtla paketleyen eller
118_utu_yapmak|ütü yapmak|Ütü masasında gömlek ütüleyen adam
119_yatagi_toplamak|yatağı toplamak|Yatağın örtüsünü düzelten kadın
120_satin_almak|satın almak|Pazarda elma torbasını alıp para uzatan kadın
121_satmak|satmak|Pazar tezgâhının arkasında müşteriye domates uzatan satıcı
122_gondermek|göndermek|Kırmızı posta kutusuna zarf atan kız
123_aramak|aramak|Büyüteçle çimende bir şey arayan çocuk
124_beklemek|beklemek|Otobüs durağında bekleyen iki kişi, biri kol saatine bakıyor
125_gostermek|göstermek|Uzaktaki kaleyi parmağıyla arkadaşına gösteren adam
126_bulmak|bulmak|Koltuk minderinin altından anahtarını çıkaran sevinçli çocuk
127_kaybetmek|kaybetmek|Boş ceplerini dışarı çıkarmış, şaşkın bakan adam
128_yardim_etmek|yardım etmek|Yaşlı kadının alışveriş torbalarını taşıyan genç
129_bakmak|bakmak|Akvaryumdaki balıklara bakan kız
130_dokunmak|dokunmak|Koyunun yününe dokunan çocuk eli, yakın çekim
131_saklanmak|saklanmak|Perdenin arkasına saklanan çocuk, yalnız ayakları görünüyor
132_saklamak|saklamak|Armağan kutusunu arkasında saklayan oğlan
133_oksurmek|öksürmek|Dirseğinin içine öksüren kadın
134_vurmak|vurmak|Tahtadaki çiviye çekiçle vuran eller
135_oynamak|oynamak|Yerde tahta bloklarla oynayan iki çocuk
136_calmak|çalmak|Keman çalan kız
137_koklamak|koklamak|Çiçeği burnuna yaklaştırıp koklayan kız
138_calismak|çalışmak|Bürosunda bilgisayar başında çalışan kadın
139_kazanmak|kazanmak|Kupayı havaya kaldıran çocuk takımı, formaları düz renk
140_kutlamak|kutlamak|Konfetiler altında pasta başında kutlama yapan aile
141_ucmak|uçmak|Mavi gökte kanatlarını açmış uçan leylek
142_gormek|görmek|Dürbünle daldaki kuşa bakan çocuk
143_giymek|giymek|Paltosunun kolunu geçiren kız
144_bulusmak|buluşmak|Kafe önünde birbirine kollarını açan iki arkadaş
145_dogmak|doğmak|Battaniyeye sarılı uyuyan yeni doğmuş bebek
146_anlatmak|anlatmak|Ellerini açarak öykü anlatan kız, karşısında dinleyen iki çocuk
147_sormak|sormak|Sınıfta parmak kaldıran öğrenci
148_tartismak|tartışmak|Masada karşılıklı, ellerini kaldırarak hararetle konuşan iki kişi
149_kavga_etmek|kavga etmek|Aynı oyuncağı iki yanından çekiştiren kızgın iki çocuk
150_barismak|barışmak|Serçe parmaklarını birbirine geçirip gülümseyen iki çocuk
151_davet_etmek|davet etmek|Kapıyı açıp konuğa içeriyi gösteren kadın
152_paylasmak|paylaşmak|Çöreğini ikiye bölüp yarısını arkadaşına veren kız
153_odunc_vermek|ödünç vermek|Kitaplığının önünde arkadaşına kitap uzatan kız
154_hatirlamak|hatırlamak|Parmağını kaldırmış, yüzü birden aydınlanmış kadın
155_unutmak|unutmak|Otobüs koltuğunda unutulmuş şemsiye, arkada inen yolcu
156_secmek|seçmek|Kırmızı ve yeşil elma arasında kırmızıyı gösteren çocuk
157_dilek_tutmak|dilek tutmak|Mumlu pastanın önünde gözleri kapalı, ellerini birleştirmiş çocuk
158_hayal_etmek|hayal etmek|Çimende yatıp bulutlara bakan kız
159_giyip_denemek|giyip denemek|Mağaza aynasında üstüne ceket deneyen adam
160_siparis_vermek|sipariş vermek|Lokantada garsona siparişini söyleyen kadın, garson not alıyor
161_karar_vermek|karar vermek|İkiye ayrılan orman yolunun başında durup düşünen gezgin
162_incelemek|incelemek|Yaprağa büyüteçle bakan kız
163_ozlemek|özlemek|Elindeki fotoğraf çerçevesine özlemle bakan nine
164_buyumek|büyümek|Küçükten büyüğe yan yana dizilmiş aynı bitkinin dört fidesi
165_evlenmek|evlenmek|Birbirinin parmağına yüzük takan gelin ve damadın elleri
166_tasinmak|taşınmak|Evin önünde kolilerle dolu açık kamyon, koli taşıyan aile
167_emekli_olmak|emekli olmak|Bahçede sallanan sandalyede keyifle oturan yaşlı adam
168_eglenmek|eğlenmek|Bahçede su sıçratıp gülen çocuklar
169_korkutmak|korkutmak|Köşeden birden çıkıp arkadaşını şakayla ürküten çocuk
170_gidiklamak|gıdıklamak|Gülen küçük çocuğunu gıdıklayan baba
171_yalvarmak|yalvarmak|Ellerini birleştirip annesinden bir şey isteyen çocuk
172_ciglik_atmak|çığlık atmak|Lunapark treninde ağızları açık bağıran iki kişi
173_ufleyip_sondurmek|üfleyip söndürmek|Pastadaki mumları üfleyen çocuk
174_tekme_atmak|tekme atmak|Futbol topuna vuran ayak, yakın çekim
175_fren_yapmak|fren yapmak|Bisiklet gidonunda frene basan el, yakın çekim
176_sarj_etmek|şarj etmek|Kabloya takılı telefon, ekranında yalnız dolan pil çizimi
177_cicek_koparmak|çiçek koparmak|Çayırda papatya koparan el
178_ortmek|örtmek|Uyuyan çocuğun üstüne battaniye örten baba
179_eklemek|eklemek|Tahta blok kuleye bir blok daha koyan çocuk eli
180_usumek|üşümek|Karda omuzlarını kısmış, ellerini ovuşturan çocuk
181_giydirmek|giydirmek|Küçük çocuğa mont giydiren baba
182_trene_yetismek|trene yetişmek|Kapısı açık trene koşan kadın
183_treni_kacirmak|treni kaçırmak|Peronda, uzaklaşan trenin arkasından bakan bavullu adam
184_yola_cikmak|yola çıkmak|Arabaya bavul yükleyen aile
185_gezdirmek|gezdirmek|Köpeğini tasmayla parkta gezdiren kız
186_kaybolmak|kaybolmak|Ormanda elinde haritayla şaşkın bakan çocuk
187_otobuse_binmek|otobüse binmek|Otobüsün ön kapısından basamağa çıkan yolcu
188_inmek|inmek|Otobüsün kapısından kaldırıma inen yolcu
189_karsiya_gecmek|karşıya geçmek|Yaya geçidinde karşıya geçen anne ve çocuk
190_kuyruga_girmek|kuyruğa girmek|Gişe önünde art arda sıraya girmiş insanlar
191_sulamak|sulamak|Çiçekleri sulama kabıyla sulayan çocuk
192_toplamak|toplamak|Ağaçtan elma toplayıp sepete koyan kız
193_bicmek|biçmek|Tarlada tırpanla ot biçen çiftçi
194_kazmak|kazmak|Bahçede kürekle toprağı kazan kadın
195_binmek|binmek|Ata binmiş, kasklı kız
196_surmek|sürmek|Direksiyonda araba süren kadın, yandan
197_kurtarmak|kurtarmak|Merdivenle ağaçtaki kediyi indiren itfaiyeci
198_beslemek|beslemek|Tavuklara yem serpen kız
199_kapiyi_calmak|kapıyı çalmak|Tahta kapıya parmak eklemleriyle vuran el
200_yapistirmak|yapıştırmak|Kâğıda renkli yıldız yapıştıran çocuk
201_saymak|saymak|Masadaki bozuk paraları tek tek sayan çocuk
202_isirmak|ısırmak|Kırmızı elmayı ısıran çocuk
203_islik_calmak|ıslık çalmak|Dudaklarını büzüp ıslık çalan adam
204_dusurmek|düşürmek|Elinden tabak kayıp düşen çocuk, tabak havada
205_yakmak|yakmak|Kibritle mumu yakan yetişkin eli
206_formda_kalmak|formda kalmak|Parkta sabah koşusu yapan kadın
207_yoga|yoga + yoga yapmak|Minderde tek ayak üstünde denge duruşu yapan kadın
208_havlamak|havlamak|Bahçede ağzı açık havlayan köpek
209_ulumak|ulumak|Ay ışığında başını kaldırıp uluyan kurt
210_kukremek|kükremek|Ağzı kocaman açık kükreyen aslan
211_mirlamak|mırlamak|Kucakta gözleri kapalı, keyifle kıvrılmış kedi
212_otmek|ötmek|Çitin üstünde gagası açık öten horoz
213_yumurtlamak|yumurtlamak|Samanlı folluğunda, yanında yumurtalarıyla oturan tavuk
214_oksamak|okşamak|Kedinin başını okşayan el
215_yalamak|yalamak|Patisini yalayan kedi
216_sagmak|sağmak|Ahırda ineği elle kovaya sağan kadın
217_erimek|erimek|Güneşte eriyip küçülmüş kardan adam, çevresinde su
218_kaynamak|kaynamak|Tencerede fokur fokur kaynayan su, yakın çekim
219_tasmak|taşmak|Ocakta küçük tencereden taşan süt
220_yuvarlanmak|yuvarlanmak|Yeşil yokuştan aşağı yuvarlanan top
221_donmak|donmak|Üstü buz tutmuş göl ve buz kaplı dal
222_esmek|esmek|Rüzgârda eğilen ağaç ve uçuşan yapraklar
223_konmak|konmak|Çiçeğe konan kelebek
224_havalanmak|havalanmak|Pistten kalkan uçak
225_catlamak|çatlamak|Kabuğu çatlayan yumurta, içinden civciv gagası görünüyor
226_kovalamak|kovalamak|Kelebeği kovalayan kedi yavrusu
227_kacmak|kaçmak|Dalgadan koşarak kaçan iki çocuk, kumsalda
228_patlamak|patlamak|Tam patladığı anda kırmızı balon, parçaları havada
229_solmak|solmak|Vazoda boynu bükülmüş, solmuş gül
230_sarmak|sarmak|Bileğe beyaz sargı bezi saran eller
231_cozmek|çözmek|İpteki düğümü çözen eller
232_bolmek|bölmek|Ekmeği ikiye bölen eller
233_bukmek|bükmek|Metal teli pensesiz, elle büken eller
234_yigmak|yığmak|Odunları duvar dibine üst üste dizen adam
235_gommek|gömmek|Toprağa açılan çukura tohum koyan el
236_dizmek|dizmek|İpe renkli boncuk dizen eller
237_gizlice_gozetlemek|gizlice gözetlemek|Çalının arkasından başını uzatıp bakan oğlan
238_gozluk_takmak|gözlük takmak|Gözlüğünü iki eliyle yüzüne takan adam
239_disari_bakmak|dışarı bakmak|Tren penceresinden dışarı bakan yolcu
240_yukari_bakmak|yukarı bakmak|Başını kaldırıp gökyüzüne bakan çocuk
241_fise_takmak|fişe takmak|Duvardaki prize fiş takan yetişkin eli
242_yavaslamak|yavaşlamak|Yokuş aşağı bisikletinde fren yapıp ayağını yere uzatan çocuk
243_elektrik|elektrik|Karanlık odada yanan tek ampul
244_ustunde|üstünde|Kedi kapalı karton kutunun üstünde oturuyor
245_altinda|altında|Kedi küçük tahta sehpanın altında oturuyor
246_yaninda|yanında|Kedi kutunun hemen sağ yanında oturuyor
247_arkasinda|arkasında|Kedi kutunun arkasında, yalnız kulakları ve gözleri görünüyor
248_onunde|önünde|Kedi kutunun önünde oturuyor, kutunun bir bölümünü kapatıyor
249_arasinda|arasında|Kedi iki kutunun tam arasında oturuyor
250_karsisinda|karşısında|Kedi solda, kutu sağda; kedi kutuya bakıyor, aralarında geniş boşluk var
251_yukari|yukarı|Kedi merdivenden yukarı çıkıyor, başı yukarı dönük
252_asagi|aşağı|Kedi merdivenden aşağı iniyor, başı aşağı dönük
253_disari|dışarı|Kedi açık kapıdan bahçeye çıkıyor
254_boyunca|boyunca|Kedi uzun duvarın dibinden, duvar boyunca yürüyor
255_kosede|köşede|Kedi odanın iki duvarının birleştiği köşede oturuyor
256_ortasinda|ortasında|Kedi yuvarlak halının tam ortasında oturuyor, yukarıdan
257_sag|sağ|Kedi boş odada, karenin en sağ kenarında oturuyor; sol yanı bomboş
258_sol|sol|Kedi boş odada, karenin en sol kenarında oturuyor; sağ yanı bomboş
259_yuz|yüz|Gülümseyen yetişkin kadının yüzü, önden, kareyi dolduruyor
260_sac|saç|Uzun, kıvırcık kahverengi saç, arkadan
261_kas|kaş|Tek göz ve üstündeki kaş, çok yakın çekim
262_dudak|dudak|Kapalı duran dudaklar, çok yakın çekim, makyajsız
263_alin|alın|İşaret parmağıyla alnına dokunan kadın
264_boyun|boyun|Eliyle boynunun yanına dokunan genç kadın
265_omuz|omuz|Bir elini öteki omzuna koymuş tişörtlü oğlan
266_sirt|sırt|Arkası dönük duran tişörtlü çocuk
267_karin|karın|İki elini tişörtünün üstünden karnına koymuş çocuk
268_gogus|göğüs|Elini gömleğinin üstünden göğsünün ortasına koymuş adam
269_kol|kol|Yana uzatılmış tek kol, omuzdan ele kadar, kısa kollu tişört
270_parmak|parmak|Yukarı kaldırılmış tek işaret parmağı, yakın çekim
271_diz|diz|Şortlu çocuğun bükülmüş dizi, yakın çekim
272_ayak_parmagi|ayak parmağı|Çıplak ayağın beş parmağı, yakın çekim
273_bogaz|boğaz|Ağzını açmış çocuğun boğazına ışıkla bakan doktor
274_avuc|avuç|Yukarı açık duran boş avuç içi, yakın çekim
275_karin_agrisi|karın ağrısı|İki eliyle karnını tutan, yüzü ekşimiş çocuk
276_kulak_agrisi|kulak ağrısı|Kulağını eliyle kapatmış, canı yanan kız
277_sirt_agrisi|sırt ağrısı|İki eliyle belini tutan, öne eğilmiş adam
278_bas_agrisi|baş ağrısı|Gözleri kapalı, iki eliyle şakaklarını tutan kadın
279_bogaz_agrisi|boğaz ağrısı|Boynunda atkı olan, boğazını tutan genç adam
280_bas_donmesi|baş dönmesi|Bir eliyle duvara tutunan, öteki eli başında, dengesi bozulmuş adam
281_akan_burun|akan burun|Kırmızı burnunu kâğıt mendille silen çocuk
282_grip|grip|Battaniyeye sarılmış, elinde sıcak fincan, yorgun bakışlı kadın
283_alerjik|alerjik|Çiçeklerin yanında gözleri sulanmış, hapşırmak üzere olan genç
284_yara|yara|Dizinde yara bandı olan çocuk, yakın çekim, kan yok
285_hasta|hasta|Yatakta yatan, alnında ıslak bez olan adam
286_sargi_bezi|sargı bezi|Yarı açılmış rulo beyaz sargı bezi, insan yok
287_mide|mide|İnsan midesinin renkli okul maketi, tek başına, insan yok
288_iskelet|iskelet|Ayaklı askıda duran okul iskelet maketi, bütün boy
289_gozyasi|gözyaşı|Yanaktan süzülen tek gözyaşı damlası, çok yakın çekim
290_ameliyat|ameliyat|Parlak ışık altında çalışan maskeli, mavi önlüklü ameliyat ekibi; hasta örtülü, kan yok
291_iyilesmek|iyileşmek|Hastane yatağında oturup gülümseyen çocuk, yanında ona gülümseyen hemşire
292_asker|asker|Yeşil üniformalı, miğferli, selam duran asker; silah yok, bayrak yok
293_palyaco|palyaço|Kırmızı burunlu, renkli peruklu, gülen palyaço
294_sair|şair|Pencere önünde elinde kalem, açık defterine bakıp düşünen adam
295_sarkici|şarkıcı|Sahnede mikrofona şarkı söyleyen kadın
296_yolcu|yolcu|Tren istasyonunda bavulunun yanında bekleyen adam
297_musteri|müşteri|Giysi dükkânında askıdaki kazağa bakan kadın
298_seyirci|seyirci|Tiyatro koltuklarında oturup alkışlayan insanlar, önden
299_hakem|hakem|Futbol sahasında düdük çalan siyah formalı hakem
300_mucit|mucit|Atölyede kendi yaptığı garip dişli makinenin yanında duran gözlüklü kadın
301_viking|viking|Uzun sakallı, düz demir miğferli eski kuzeyli denizci, miğferinde boynuz yok
302_casus|casus|Pardösülü, şapkalı, duvar köşesinden gizlice bakan adam
303_cam_silici|cam silici|Büyük camı uzun saplı silecekle silen adam
304_kurekci|kürekçi|Dar yarış kayığında iki kürek çeken sporcu
305_gonullu|gönüllü|Parkta eldivenle çöp toplayan yelekli genç
306_gelin|gelin|Beyaz gelinlikli gelin, elinde çiçek buketi, tek başına
307_ikizler|ikizler|Birbirinin tıpatıp aynısı, aynı giyinmiş iki küçük kız
308_komsu|komşu|Alçak bahçe çitinin iki yanından konuşan iki kişi
309_arkadas|arkadaş|Kollarını birbirinin omzuna atmış gülen iki genç
310_torun|torun|Dedesinin elini tutmuş yürüyen küçük çocuk
311_teyze|teyze|Küçük oğlanla kitap okuyan, ona sarılmış genç kadın
312_kiz_kardes|kız kardeş|Yan yana oturan biri büyük, biri küçük iki kız
313_erkek_kardes|erkek kardeş|Yan yana duran biri büyük, biri küçük iki oğlan
314_amca|amca|Küçük kızla uçurtma uçuran genç adam
315_kuzen|kuzen|Aynı yaşta, birbirine benzeyen üç çocuk, yan yana gülüyor
316_anne_baba|anne baba|Koltukta yan yana oturan anne ve baba, önlerinde küçük çocukları
317_nine_ve_dede|nine ve dede|Bankta el ele oturan yaşlı kadın ve yaşlı adam
318_kiz_torun|kız torun|Ninesine sarılan küçük kız
319_kiz_arkadas|kız arkadaş|Kafede oturup gülüşen iki genç kadın
320_sinif_arkadasi|sınıf arkadaşı|Sınıfta aynı sırada yan yana oturan iki öğrenci
321_is_arkadasi|iş arkadaşı|İş yerinde aynı masada çalışan kadın ve adam
322_kadin_postaci|kadın postacı|Omzunda mektup çantası, elinde zarflar, bisikletinin yanında duran kadın postacı
323_isitme_engelli|işitme engelli|Kulağında işitme cihazı olan, işaret diliyle konuşan genç kadın
324_kralice|kraliçe|Taçlı, uzun mavi kadife giysili kraliçe
325_prens|prens|İşlemeli ceketli, ince taçlı genç prens
326_prenses|prenses|İnce taçlı, uzun pembe giysili genç prenses, özgün tasarım
327_sovalye|şövalye|Parlak zırhlı, miğferini kolunun altında tutan şövalye
328_cadi|cadı|Sivri siyah şapkalı, elinde süpürge olan yaşlı masal cadısı, özgün tasarım
329_dev|dev|Köy evlerinden daha uzun, iyi yürekli bakışlı dev adam
330_canavar|canavar|Mor tüylü, küçük boynuzlu, sevimli uydurma yaratık, özgün tasarım
331_hayalet|hayalet|Eski evin koridorunda, beyaz çarşaf biçiminde, iki siyah gözlü hayalet
332_tek_boynuzlu_at|tek boynuzlu at|Ormanda alnında tek uzun boynuzu olan beyaz at
333_melek|melek|Uzun beyaz giysili, sırtında büyük beyaz kanatları olan genç kadın
334_super_kahraman|süper kahraman|Düz mavi pelerinli, elleri belinde duran kız; giysisinde simge yok, özgün tasarım
335_hirsiz|hırsız|Gözleri maskeli, sırtında çuvalla parmak ucunda yürüyen adam, tiyatro oyunu havasında
336_nedime|nedime|Gelinin arkasında, eteğini düzelten açık yeşil giysili genç kadın
337_kucak|kucak|Koltukta büyükannesinin kucağında oturan küçük çocuk
338_yan_yana|yan yana|Duvarın önünde yan yana dizilmiş üç çocuk, önden
339_yuz_yuze|yüz yüze|Karşı karşıya duran, birbirine bakan iki kişi, yandan
340_semsiyenin_altinda|şemsiyenin altında|Yağmurda tek şemsiyenin altında duran iki çocuk
341_yorgun|yorgun|Akşam masada başı eline dayanmış, gözleri yarı kapalı adam
342_korkmus|korkmuş|Yorganı burnuna kadar çekmiş, gözleri kocaman açılmış çocuk
343_neseli|neşeli|Kollarını iki yana açmış, kahkahayla gülen kadın
344_sakin|sakin|Deniz kıyısında gözleri kapalı, huzurlu oturan kadın
345_heyecanli|heyecanlı|İki yumruğunu sıkmış, ağzı açık sevinen çocuk
346_gururlu|gururlu|Boynundaki madalyayı gösteren, dik duran kız
347_merakli|meraklı|Kapalı bir kutunun aralığından içeri bakan çocuk
348_ac|aç|Boş tabağın önünde, elinde çatalla karnını tutan çocuk
349_sabirli|sabırlı|Durakta bankta sakin sakin bekleyen, gülümseyen yaşlı adam
350_uykulu|uykulu|Pijamalı, gözünü ovuşturan çocuk, elinde oyuncak ayı
351_endiseli|endişeli|Pencere önünde kaşları çatık, elini çenesine koymuş kadın
352_yalniz|yalnız|Geniş ve boş parkta bankta tek başına oturan kişi, uzaktan
353_gergin|gergin|Bekleme odasında bacaklarını birleştirmiş, tırnağını ısıran genç
354_ciddi|ciddi|Takım elbiseli, dik duran, hiç gülmeyen adam
355_komik|komik|Burnunun ucunda kaşık dengeleyen, arkadaşlarını güldüren çocuk
356_sansli|şanslı|Elinde dört yapraklı yonca tutan sevinçli çocuk
357_mesgul|meşgul|Aynı anda telefonla konuşup bilgisayarda yazan, masası dosya dolu kadın
358_comert|cömert|Ekmeğinin büyük yarısını arkadaşına uzatan kadın
359_cimri|cimri|Para dolu keseyi göğsüne sıkıca bastıran, kuşkuyla bakan yaşlı adam
360_tembel|tembel|Dağınık odada gündüz vakti koltuğa serilmiş yatan genç
361_caliskan|çalışkan|Akşam lambanın altında kitap yığını arasında çalışan kız
362_nazik|nazik|Yaşlı kadına kapıyı tutan genç oğlan
363_kaba|kaba|Sırada bekleyenleri omzuyla iterek öne geçen adam
364_cesur|cesur|Emniyet kemerli, kasklı, yüksek kayaya tırmanan kız
365_korkak|korkak|Yerdeki küçücük fareden kaçıp sandalyeye çıkmış adam
366_inatci|inatçı|Kollarını bağlamış, başını çevirmiş, yerde oturup kalkmayan çocuk
367_yaramaz|yaramaz|Duvarı rengârenk boyamış, elinde fırçayla sırıtan çocuk
368_uslu|uslu|Ellerini dizine koymuş, sandalyede sessizce oturan çocuk
369_uzun_boylu|uzun boylu|Yanındaki iki kişiden çok daha uzun boylu adam, üçü yan yana
370_kisa_boylu|kısa boylu|Yanındaki uzun iki kişinin arasında kısa boylu kadın, üçü yan yana
371_iri_yapili|iri yapılı|Geniş omuzlu, güçlü kollu, tişörtlü iri adam
372_zarif|zarif|Uzun, sade giysisiyle merdivenden dik inen kadın
373_yasli|yaşlı|Yetmiş beş yaşlarında, beyaz saçlı, gülümseyen kadın
374_dikkatli|dikkatli|Yola çıkmadan önce iki yanına bakan çocuk, yaya geçidinin başında
375_duz_sac|düz saç|Dümdüz, uzun kahverengi saç, arkadan
376_dalgali_sac|dalgalı saç|Aynı boyda, dalgalı kahverengi saç, arkadan
377_uzanmak|uzanmak|Çimende sırtüstü uzanmış genç, elleri başının altında
378_egilmek|eğilmek|Yerdeki kalemi almak için belinden eğilen adam
379_horlamak|horlamak|Yatakta sırtüstü, ağzı açık uyuyan adam; yanında yastıkla kulağını kapatan eşi
'@
$isler = @($liste -split "`r?`n" | Where-Object { $_ -match '\|' } | ForEach-Object { $p = $_ -split '\|', 3; @{ ad = $p[0]; soz = $p[1]; tarif = $p[2] } })

$klasor = Join-Path $masa 'Gemini Resimleri'
[void][IO.Directory]::CreateDirectory($klasor)
function Var($ad) { (Test-Path (Join-Path $klasor "$ad.jpg")) -or (Test-Path (Join-Path $klasor "$ad.png")) }
$kalan = @($isler | Where-Object { -not (Var $_.ad) })

Write-Host ''
Write-Host "Toplam $($isler.Count) resim, kalan $($kalan.Count). Resimler masaüstünde 'Gemini Resimleri' klasörüne iner."
Write-Host 'Pencereyi kapatırsan sorun olmaz; yeniden çalıştırınca kaldığı yerden sürer.'
Write-Host ''
Write-Host 'Anahtar yalnız bu pencerede kullanılır, hiçbir yere yazılmaz. Yazarken ekranda yıldız görünür.'
Write-Host 'Yapıştırmak için pencereye sağ tıkla.'
Write-Host ''

function Gizli($soru) {
  $s = Read-Host $soru -AsSecureString
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)
  try { ([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)).Trim() } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
}
if ($sinama) { $a1 = $env:SINAMA_ANAHTAR1; $a2 = $env:SINAMA_ANAHTAR2; $sinirYazi = $env:SINAMA_SINIR }
elseif ($kalan.Count -gt 0) {
  $a1 = Gizli '1) ÜCRETSİZ anahtar (faturalandırması kapalı proje; yoksa boş bırak, Enter)'
  $a2 = Gizli '2) ÜCRETLİ anahtar (faturalandırması açık proje; yoksa boş bırak, Enter)'
  $sinirYazi = Read-Host '3) Bu çalıştırmada en çok kaç dolar harcansın? (Enter = 15)'
}
$sinir = 15.0
if ($sinirYazi) { $d = 0.0; if ([double]::TryParse(($sinirYazi -replace ',', '.'), [Globalization.NumberStyles]::Float, [Globalization.CultureInfo]::InvariantCulture, [ref]$d)) { $sinir = $d } else { Write-Host 'Sayı anlaşılmadı; sınır 0 dolar sayıldı.'; $sinir = 0.0 } }

$asamalar = New-Object 'System.Collections.Generic.List[object]'
if ($a1) { foreach ($m in $modeller) { $asamalar.Add(@{ tur = 'ücretsiz'; anahtar = $a1; model = $m }) } }
if ($a2 -and $a2 -ne $a1) { foreach ($m in $modeller) { $asamalar.Add(@{ tur = 'ücretli'; anahtar = $a2; model = $m }) } }
if ($kalan.Count -gt 0 -and $asamalar.Count -eq 0) { Write-Host 'Anahtar girilmedi. Yeniden çalıştırıp en az birini gir.'; return }

function Kac([string]$s) { $s.Replace('\', '\\').Replace('"', '\"') }
function Istek($asama, $tarif) {
  $yazi = 'Gerçek bir fotoğraf makinesiyle çekilmiş gibi görünen, kare, tek bir fotoğraf üret. Konu: ' + $tarif + '. Doğal ışık, net, konu ortada ve büyük, hiçbir yeri kenardan kesilmemiş, arka plan sade. Fotoğraf karelere ya da parçalara bölünmesin. Görselde hiçbir yazı, harf, sayı, logo, filigran, imza ya da çerçeve olmasın. Çizim, karikatür ya da üç boyutlu canlandırma değil, gerçek fotoğraf. İnsanlar doğal ve orantılı, eller beş parmaklı; kimse tanınmış bir kişiye benzemesin.'
  $boy = ''; if ($asama.model.boy) { $boy = ',"imageSize":"1K"' }
  $govde = '{"contents":[{"role":"user","parts":[{"text":"' + (Kac $yazi) + '"}]}],"generationConfig":{"responseModalities":["IMAGE"],"imageConfig":{"aspectRatio":"1:1"' + $boy + '}}}'
  $v = [Text.Encoding]::UTF8.GetBytes($govde)
  $r = [Net.HttpWebRequest]::Create($adres + $asama.model.ad + ':generateContent')
  $r.Method = 'POST'; $r.ContentType = 'application/json; charset=utf-8'; $r.Timeout = 240000; $r.ReadWriteTimeout = 240000
  $r.Headers.Add('x-goog-api-key', $asama.anahtar)
  try {
    $y = $r.GetRequestStream(); $y.Write($v, 0, $v.Length); $y.Close()
    $c = $r.GetResponse(); $kod = [int]$c.StatusCode
  } catch {
    $h = $_.Exception; while ($h -and -not ($h -is [Net.WebException])) { $h = $h.InnerException }
    if ($h -and $h.Response) { $c = $h.Response; $kod = [int]$c.StatusCode } else { return @{ kod = 0; metin = "$($_.Exception.Message)" } }
  }
  $o = New-Object IO.StreamReader($c.GetResponseStream(), [Text.Encoding]::UTF8); $t = $o.ReadToEnd(); $o.Close(); $c.Close()
  @{ kod = $kod; metin = $t }
}
$cizim = $false
try { Add-Type -AssemblyName System.Drawing; $deneme = New-Object Drawing.Bitmap 4, 4; $deneme.Dispose(); $cizim = $true } catch {}
# Yalnız Windows'ta çağrılır: ortadan kare keser, en çok 800 piksel jpg yazar
function Kucult([byte[]]$b, [string]$yol) {
    $ms = New-Object IO.MemoryStream(, $b); $im = [Drawing.Image]::FromStream($ms)
    $n = [Math]::Min(800, [Math]::Min($im.Width, $im.Height)); $k = [Math]::Min($im.Width, $im.Height)
    $yeni = New-Object Drawing.Bitmap $n, $n; $g = [Drawing.Graphics]::FromImage($yeni)
    $g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic; $g.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($im, (New-Object Drawing.Rectangle 0, 0, $n, $n), (New-Object Drawing.Rectangle ([int](($im.Width - $k) / 2)), ([int](($im.Height - $k) / 2)), $k, $k), [Drawing.GraphicsUnit]::Pixel)
    $kd = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
    $ep = New-Object Drawing.Imaging.EncoderParameters 1; $ep.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]90)
    $yeni.Save($yol, $kd, $ep); $g.Dispose(); $yeni.Dispose(); $im.Dispose(); $ms.Dispose()
}
function Kaydet([byte[]]$b, [string]$ad) {
  if ($cizim) {
    try { Kucult $b (Join-Path $klasor "$ad.jpg"); return }
    catch { $script:cizim = $false; Remove-Item (Join-Path $klasor "$ad.jpg") -ErrorAction SilentlyContinue }
  }
  $uz = 'png'; if ($b[0] -eq 0xFF) { $uz = 'jpg' }
  [IO.File]::WriteAllBytes((Join-Path $klasor "$ad.$uz"), $b)
}
function Bekle([int]$sn) { if ($sinama) { $sn = 0 }; Start-Sleep -Seconds $sn }

$i = 0; $tamam = 0; $harcama = 0.0; $olmadi = @(); $ust = 0; $dur = ''; $soruldu = $false; $uyarildi = $false
if ($kalan.Count -gt 0) { Write-Host ''; Write-Host "Önce: $($asamalar[0].tur) anahtar, $($asamalar[0].model.ad)" }
foreach ($is in $kalan) {
  if ($dur) { break }
  $bitti = $false; $deneme = 0; $bos = 0
  while (-not $bitti) {
    if ($i -ge $asamalar.Count) { $dur = 'Denenecek anahtar ya da model kalmadı. Kota yenilenince (çoğunlukla ertesi gün) yeniden çalıştır.'; break }
    $as = $asamalar[$i]
    if ($harcama + $as.model.ucret -gt $sinir + 0.00001) { $dur = "Harcama sınırına ($sinir dolar) gelindi."; break }
    $c = Istek $as $is.tarif; $t = $c.metin
    if ($c.kod -eq 200) {
      $e = [regex]::Matches($t, '"data"\s*:\s*"([^"]{1000,})"')
      if ($e.Count) {
        Kaydet ([Convert]::FromBase64String($e[$e.Count - 1].Groups[1].Value.Replace('\u003d', '=').Replace('\/', '/').Replace('\n', ''))) $is.ad
        $tamam++; $harcama += $as.model.ucret; $ust = 0; $bitti = $true
        Write-Host ("{0,4}/{1}  {2}" -f $tamam, $kalan.Count, $is.soz)
        if ($as.tur -eq 'ücretsiz' -and -not $uyarildi) { $uyarildi = $true; Write-Host '      Not: Ücretsiz anahtar resim üretti. Bu anahtarın projesinde faturalandırma açıksa bu resimler ücretli sayılır; o yüzden sınıra ekliyorum.' }
      } else {
        $bos++
        if ($bos -ge 2) { $n = [regex]::Match($t, '"(?:finishReason|blockReason)"\s*:\s*"([^"]+)"').Groups[1].Value; $olmadi += "$($is.soz) ($n)"; Write-Host "      olmadı: $($is.soz) $n"; $bitti = $true }
      }
      continue
    }
    $sonraki = $false
    if ($c.kod -eq 429) {
      $bek = [regex]::Match($t, '"retryDelay"\s*:\s*"(\d+)'); $deneme++
      if ($t -match 'limit:\s*0\b' -or $t -match 'PerDay' -or $deneme -ge 5) { $sonraki = $true; $neden = 'kota yok ya da dolu' }
      else { $sn = 20; if ($bek.Success) { $sn = [int]$bek.Groups[1].Value + 1 }; if ($sn -gt 75) { $sonraki = $true; $neden = 'kota dolu' } else { Write-Host "      dakika sınırı, $sn saniye bekleniyor"; Bekle $sn } }
    } elseif ($c.kod -eq 401 -or $t -match 'API_KEY_INVALID|API key not valid|API key expired') {
      Write-Host "      $($as.tur) anahtar geçersiz görünüyor."; $kotu = $as.anahtar
      while ($i -lt $asamalar.Count -and $asamalar[$i].anahtar -eq $kotu) { $i++ }
      if ($i -lt $asamalar.Count) { Write-Host "Geçildi: $($asamalar[$i].tur) anahtar, $($asamalar[$i].model.ad)" }
      $deneme = 0; continue
    } elseif ($c.kod -eq 403 -or $c.kod -eq 404 -or ($c.kod -eq 400 -and $t -match 'FAILED_PRECONDITION|billing')) { $sonraki = $true; $neden = 'bu anahtarla kullanılamıyor' }
    elseif ($c.kod -eq 400) { $olmadi += "$($is.soz) (400)"; $ust++; $bitti = $true; if ($ust -ge 3) { $dur = 'Google isteği üst üste reddetti: ' + ([regex]::Match($t, '"message"\s*:\s*"([^"]+)"').Groups[1].Value) } }
    else { $deneme++; if ($deneme -ge 5) { $olmadi += "$($is.soz) ($($c.kod))"; $ust++; $bitti = $true; if ($ust -ge 3) { $dur = 'Google yanıt vermiyor ya da internet bağlantısı kesik. Biraz sonra yeniden çalıştır.' } } else { Bekle (8 * $deneme) } }
    if ($sonraki) {
      Write-Host "      $($as.tur) $($as.model.ad): $neden"; $i++; $deneme = 0
      if ($i -lt $asamalar.Count) { Write-Host "Geçildi: $($asamalar[$i].tur) anahtar, $($asamalar[$i].model.ad)" }
    }
  }
  if ($tamam -eq 10 -and -not $soruldu -and $isler.Count - $kalan.Count -lt 10) {
    $soruldu = $true; Write-Host ''; Write-Host 'İlk 10 resim hazır. Klasörü açıyorum, resimlere bak.'
    if ($sinama) { $yan = $env:SINAMA_YANIT } else { try { Invoke-Item $klasor } catch {}; $yan = Read-Host 'Devam edeyim mi? (E = evet, H = hayır)' }
    if ($yan -notmatch '^[eEyY]') { $dur = 'İlk 10 resimden sonra durduruldu.' }
  }
}

Write-Host ''
if ($dur) { Write-Host $dur }
if ($olmadi.Count) { Write-Host "Üretilemeyen $($olmadi.Count) sözcük: $($olmadi -join ', ')" }
$dosya = @(Get-ChildItem $klasor | Where-Object { $_.Extension -eq '.jpg' -or $_.Extension -eq '.png' } | Sort-Object Name)
Write-Host ("Bu çalıştırmada {0} resim, tahminî en çok {1:0.00} dolar. Klasörde toplam {2}/{3} resim." -f $tamam, $harcama, $dosya.Count, $isler.Count)
if ($dosya.Count) {
  Add-Type -AssemblyName System.IO.Compression; Add-Type -AssemblyName System.IO.Compression.FileSystem
  Get-ChildItem $masa -Filter 'Gemini Resimleri *.zip' | Remove-Item
  $no = 0; $boy = 0; $z = $null; $adlar = @()
  foreach ($f in $dosya) {
    if (-not $z -or $boy + $f.Length -gt 24MB) { if ($z) { $z.Dispose() }; $no++; $boy = 0; $yol = Join-Path $masa "Gemini Resimleri $no.zip"; $adlar += "Gemini Resimleri $no.zip"; $z = [IO.Compression.ZipFile]::Open($yol, [IO.Compression.ZipArchiveMode]::Create) }
    [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $f.FullName, $f.Name, [IO.Compression.CompressionLevel]::NoCompression); $boy += $f.Length
  }
  $z.Dispose()
  Write-Host "Masaüstünde hazır: $($adlar -join ', '). Bu dosyaları sohbete ekle."
}
