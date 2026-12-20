/* ===== Türkçe dersleri: sözcük ve cümle tabloları (3. ve 4. sınıf ortak) ===== */
/* Eş anlamlı sözcükler: [sözcük, eş anlamlısı, cümle (ilk sözcük *vurgulu*)] */
const ES_ANLAM = [
  ['kırmızı', 'al', 'Bayrağımızın rengi *kırmızı* ve beyazdır.'], ['siyah', 'kara', 'Gökyüzünü *siyah* bulutlar kapladı.'], ['beyaz', 'ak', 'Dedemin *beyaz* saçları var.'],
  ['okul', 'mektep', 'Kardeşim bu yıl *okul* ile tanıştı.'], ['öğrenci', 'talebe', 'Her *öğrenci* sırasına oturdu.'], ['doktor', 'hekim', '*Doktor* hastasını dikkatle dinledi.'],
  ['yıl', 'sene', 'Geçen *yıl* köyümüze gittik.'], ['cevap', 'yanıt', 'Mektubuma hemen *cevap* geldi.'], ['hediye', 'armağan', 'Doğum günümde güzel bir *hediye* aldım.'],
  ['misafir', 'konuk', 'Akşam evimize *misafir* gelecek.'], ['yaşlı', 'ihtiyar', '*Yaşlı* adam parkta dinleniyordu.'], ['fakir', 'yoksul', '*Fakir* aileye hep birlikte yardım ettik.'],
  ['zengin', 'varlıklı', '*Zengin* tüccar köye bir okul yaptırdı.'], ['güçlü', 'kuvvetli', '*Güçlü* rüzgâr dalları salladı.'], ['hızlı', 'süratli', '*Hızlı* tren şehre erken ulaştı.'],
  ['uzak', 'ırak', 'Köyümüz şehre çok *uzak* değil.'], ['savaş', 'harp', '*Savaş* yıllarında halk büyük fedakârlık yaptı.'], ['barış', 'sulh', 'Bütün çocuklar dünyada *barış* ister.'],
  ['vatan', 'yurt', '*Vatan* sevgisi içimizi ısıtır.'], ['millet', 'ulus', 'Her *millet* kendi bayrağını çok sever.'], ['kalp', 'yürek', 'Koşunca *kalp* atışlarım hızlandı.'],
  ['ad', 'isim', 'Kedimize güzel bir *ad* koyduk.'], ['sözcük', 'kelime', 'Bu *sözcük* cümleye çok yakıştı.'], ['öykü', 'hikâye', 'Öğretmenimiz güzel bir *öykü* okudu.'],
  ['kent', 'şehir', 'Yaşadığımız *kent* deniz kıyısındadır.'], ['rüzgâr', 'yel', 'Serin bir *rüzgâr* esiyordu.'], ['istek', 'dilek', 'Doğum günümde bir *istek* tuttum.'],
  ['mutlu', 'sevinçli', 'Karnesini alan Elif çok *mutlu* görünüyordu.'], ['üzgün', 'kederli', 'Oyuncağı kırılan çocuk *üzgün* bakıyordu.'], ['kirli', 'pis', '*Kirli* ellerimizi sabunla yıkarız.'],
  ['küçük', 'ufak', 'Bahçede *küçük* bir kedi bulduk.'], ['büyük', 'iri', 'Sepette *büyük* elmalar vardı.'], ['güzel', 'hoş', 'Bahçeden *güzel* kokular geliyordu.'],
  ['görev', 'vazife', 'Sınıf başkanı *görev* dağılımı yaptı.'], ['hasta', 'rahatsız', '*Hasta* arkadaşımızı ziyaret ettik.'], ['doğa', 'tabiat', '*Doğa* hepimizin ortak evidir.'],
  ['deprem', 'zelzele', '*Deprem* sırasında sakin olmalıyız.'], ['cesur', 'yürekli', '*Cesur* itfaiyeci kediyi kurtardı.'], ['akıllı', 'zeki', '*Akıllı* karga suya taş attı.'],
  ['çalışkan', 'gayretli', '*Çalışkan* arılar bal yapar.'], ['arkadaş', 'dost', 'İyi bir *arkadaş* zor günde belli olur.'], ['yaşam', 'hayat', 'Su, *yaşam* için gereklidir.'],
  ['sınav', 'imtihan', 'Yarınki *sınav* için tekrar yaptım.'], ['öğüt', 'nasihat', 'Dedemin verdiği *öğüt* aklımdan çıkmaz.'], ['anı', 'hatıra', 'Bu fotoğraf güzel bir *anı* olarak kalacak.'],
  ['duygu', 'his', 'Şiirde güzel bir *duygu* anlatılıyor.'], ['düşünce', 'fikir', 'Aklıma parlak bir *düşünce* geldi.'], ['neden', 'sebep', 'Öğretmen, olayın *neden* ve sonucunu sordu.'],
  ['sonuç', 'netice', 'Çalışmamız güzel bir *sonuç* verdi.'], ['örnek', 'misal', 'Öğretmen konuya bir *örnek* verdi.'], ['kural', 'kaide', 'Trafikte en önemli *kural* dikkatli olmaktır.'],
  ['olay', 'hadise', 'Bu *olay* hepimizi şaşırttı.'], ['zaman', 'vakit', 'Ders çalışmak için yeterli *zaman* ayırdım.'], ['saygı', 'hürmet', 'Büyüklerimize *saygı* gösteririz.'],
  ['güç', 'kuvvet', 'Birlikten *güç* doğar.'], ['hız', 'sürat', 'Araba *hız* sınırını aşmadı.'], ['araç', 'taşıt', 'Yolda her *araç* kurallara uymalıdır.'],
  ['uçak', 'tayyare', '*Uçak* bulutların üzerinde süzüldü.'], ['giysi', 'elbise', 'Bayramda yeni *giysi* giydim.'], ['yemek', 'aş', 'Annemin yaptığı *yemek* çok lezzetliydi.'],
  ['kıyı', 'sahil', 'Yazın *kıyı* boyunca yürüdük.'], ['ödül', 'mükâfat', 'Yarışmada birinci olan takım *ödül* aldı.'],
  ['öğretmen', 'muallim', '*Öğretmen* tahtaya bir şiir yazdı.'], ['bayrak', 'sancak', '*Bayrak* göndere çekildi.'], ['sağlık', 'sıhhat', '*Sağlık* her şeyden önemlidir.'],
  ['yardım', 'destek', 'Komşumuza *yardım* ettik.'], ['önder', 'lider', 'Atatürk büyük bir *önder* olarak tanınır.'], ['ulusal', 'millî', '23 Nisan *ulusal* bir bayramdır.'],
  ['özgürlük', 'hürriyet', 'Milletimiz *özgürlük* için mücadele etti.'], ['kahraman', 'yiğit', '*Kahraman* askerler vatanı savundu.'], ['zafer', 'utku', 'Ordumuz büyük bir *zafer* kazandı.'],
  ['bilgin', 'âlim', 'Ünlü *bilgin* yıldızları inceledi.'], ['buluş', 'icat', 'Telefon önemli bir *buluş* olarak kabul edilir.'], ['deneyim', 'tecrübe', 'Bu gezi bana yeni bir *deneyim* kazandırdı.'],
  ['konut', 'ev', 'Mahallemize yeni bir *konut* yapıldı.'], ['tören', 'merasim', 'Bayram günü okulda *tören* yapıldı.'], ['yetenek', 'kabiliyet', 'Güzel resim yapmak özel bir *yetenek* ister.'],
  ['sorumluluk', 'mesuliyet', 'Evcil hayvan bakmak büyük bir *sorumluluk* ister.'], ['hak', 'hukuk', null], ['eşit', 'denk', 'Pastayı *eşit* parçalara böldük.']
].filter(function (x) { return x[0] !== 'hak'; });
/* Zıt (karşıt) anlamlı sözcükler: [sözcük, zıt anlamlısı, cümle (ilk sözcük *vurgulu*)] */
const ZIT_ANLAM = [
  ['büyük', 'küçük', 'Bahçemizde *büyük* bir çınar var.'], ['uzun', 'kısa', 'Zürafanın *uzun* bir boynu vardır.'], ['sıcak', 'soğuk', 'Çorba çok *sıcak* geldi.'],
  ['iyi', 'kötü', 'Bugün hava çok *iyi* görünüyor.'], ['güzel', 'çirkin', 'Masalda *güzel* bir saray anlatılıyor.'], ['açık', 'kapalı', 'Sınıfın penceresi *açık* kalmış.'],
  ['ağır', 'hafif', 'Bu çanta bana *ağır* geldi.'], ['hızlı', 'yavaş', 'Tavşan *hızlı* koştu.'], ['erken', 'geç', 'Sabah *erken* kalktım.'],
  ['gece', 'gündüz', 'Baykuşlar *gece* avlanır.'], ['siyah', 'beyaz', 'Piyanonun *siyah* tuşlarına bastım.'], ['yaşlı', 'genç', '*Yaşlı* çınar yıllardır burada duruyor.'],
  ['zengin', 'fakir', 'Masaldaki *zengin* adam çok cömertti.'], ['tok', 'aç', 'Yemekten sonra karnım *tok* oldu.'], ['temiz', 'kirli', '*Temiz* giysilerimi dolaba astım.'],
  ['dolu', 'boş', 'Sürahi suyla *dolu* duruyor.'], ['ıslak', 'kuru', 'Yağmurdan sonra yollar *ıslak* kaldı.'], ['kalın', 'ince', 'Kışın *kalın* kazak giyerim.'],
  ['geniş', 'dar', 'Okulumuzun *geniş* bir bahçesi var.'], ['uzak', 'yakın', 'Dedemin köyü buraya *uzak* sayılır.'], ['zor', 'kolay', 'Bu bulmaca bana *zor* geldi.'],
  ['acı', 'tatlı', 'Biber çok *acı* çıktı.'], ['sert', 'yumuşak', 'Ceviz kabuğu çok *sert* olur.'], ['yeni', 'eski', 'Babam *yeni* bir kitap aldı.'],
  ['alt', 'üst', 'Kitabı rafın *alt* gözüne koydum.'], ['ön', 'arka', 'Sınıfın *ön* sırasında oturuyorum.'], ['iç', 'dış', 'Kutunun *iç* yüzü kırmızıya boyalı.'],
  ['sağ', 'sol', 'Kalemi *sağ* elimle tutarım.'], ['aşağı', 'yukarı', 'Asansör *aşağı* indi.'], ['ileri', 'geri', 'Asker bir adım *ileri* çıktı.'],
  ['var', 'yok', 'Çantamda kalem *var* diye sevindim.'], ['az', 'çok', 'Bardakta *az* su kalmış.'], ['doğru', 'yanlış', 'Sorunun *doğru* cevabını buldum.'],
  ['güçlü', 'zayıf', 'Fil çok *güçlü* bir hayvandır.'], ['cesur', 'korkak', 'Masaldaki *cesur* çocuk ejderhadan korkmadı.'], ['çalışkan', 'tembel', '*Çalışkan* karınca yazın yiyecek topladı.'],
  ['mutlu', 'üzgün', 'Tatile çıkacağımız için çok *mutlu* oldum.'], ['pahalı', 'ucuz', 'Vitrindeki bisiklet çok *pahalı* görünüyor.'], ['derin', 'sığ', 'Gölün ortası çok *derin* olur.'],
  ['yüksek', 'alçak', 'Kartal *yüksek* kayalara yuva yapar.'], ['taze', 'bayat', 'Fırından *taze* ekmek aldım.'], ['sessiz', 'gürültülü', 'Kütüphane çok *sessiz* bir yerdir.'],
  ['karanlık', 'aydınlık', 'Mağaranın içi *karanlık* görünüyordu.'], ['barış', 'savaş', 'Herkes *barış* içinde yaşamak ister.'], ['dost', 'düşman', 'Kitaplar en iyi *dost* sayılır.'],
  ['sabah', 'akşam', 'Her *sabah* dişlerimi fırçalarım.'], ['önce', 'sonra', 'Yemekten *önce* ellerimi yıkarım.'], ['ilk', 'son', 'Kitabın *ilk* sayfasını okudum.'],
  ['cömert', 'cimri', '*Cömert* komşumuz herkese elma dağıttı.'], ['yaz', 'kış', '*Yaz* gelince denize gideriz.'], ['soru', 'cevap', 'Öğretmen zor bir *soru* sordu.'],
  ['inmek', 'binmek', 'Durakta otobüsten *inmek* için düğmeye bastım.'], ['girmek', 'çıkmak', 'Sınıfa *girmek* için kapıyı çaldım.'], ['almak', 'vermek', 'Kütüphaneden kitap *almak* istiyorum.'],
  ['gelmek', 'gitmek', 'Yarın size *gelmek* istiyoruz.'], ['açmak', 'kapamak', 'Pencereyi *açmak* için izin istedim.'], ['gülmek', 'ağlamak', 'Fıkrayı duyunca *gülmek* zorunda kaldım.'],
  ['başlamak', 'bitirmek', 'Ödeve erken *başlamak* gerekir.'], ['yatmak', 'kalkmak', 'Erken *yatmak* sağlığa yararlıdır.'], ['kazanmak', 'kaybetmek', 'Maçı *kazanmak* için çok çalıştık.'],
  ['hatırlamak', 'unutmak', 'Şiiri *hatırlamak* için tekrar okudum.'], ['artmak', 'azalmak', null], ['yükselmek', 'alçalmak', null],
  ['ısınmak', 'soğumak', 'Sobanın başında *ısınmak* çok güzel.'], ['uyumak', 'uyanmak', 'Bebek *uyumak* için ninni bekliyor.'], ['sevinmek', 'üzülmek', 'Bu habere *sevinmek* için çok nedenimiz var.'],
  ['yaklaşmak', 'uzaklaşmak', 'Gemi kıyıya *yaklaşmak* üzereydi.'], ['bulmak', 'kaybetmek', 'Kayıp kalemimi *bulmak* beni sevindirdi.'], ['toplamak', 'dağıtmak', 'Oyuncakları *toplamak* benim görevim.'],
  ['kalabalık', 'tenha', 'Pazar yeri çok *kalabalık* görünüyordu.'], ['olumlu', 'olumsuz', 'Öğretmenimiz ödevim için *olumlu* düşünüyor.'],
  ['özgür', 'tutsak', 'Kuşlar gökyüzünde *özgür* uçar.'], ['verimli', 'verimsiz', '*Verimli* topraklarda bol ürün yetişir.']
];
/* yalnız sözcük listeleri (çeldirici havuzu) */
const TR_SOZCUKLER = ['masa', 'kalem', 'defter', 'ağaç', 'bulut', 'deniz', 'yol', 'pencere', 'bahçe', 'çiçek', 'kuş', 'balık', 'taş', 'toprak', 'güneş', 'yıldız', 'kapı', 'sokak', 'oyun', 'resim', 'müzik', 'kitap', 'nehir', 'orman', 'dağ', 'köprü', 'çanta', 'şapka', 'yaprak', 'tohum'];
/* Kişi adları ve yer adları (büyük harf, kesme işareti, cümle üreteçleri için) */
const TR_ADLAR = ['Elif', 'Can', 'Zeynep', 'Mert', 'Ayşe', 'Ali', 'Defne', 'Emre', 'Selin', 'Kerem', 'Nil', 'Ömer', 'Ece', 'Yusuf', 'Duru', 'Baran', 'İpek', 'Kaan', 'Melis', 'Tuna'];
const TR_SOYADLAR = ['Yılmaz', 'Kaya', 'Demir', 'Çelik', 'Şahin', 'Aydın', 'Öztürk', 'Arslan', 'Doğan', 'Kılıç'];
const TR_SEHIRLER = ['Ankara', 'İstanbul', 'İzmir', 'Bursa', 'Antalya', 'Konya', 'Trabzon', 'Erzurum', 'Samsun', 'Gaziantep', 'Tokat', 'Çanakkale', 'Edirne', 'Van', 'Mardin', 'Sivas'];
const TR_GUNLER = ['pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi', 'pazar'];
const TR_AYLAR = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'];
/* ünlü uyumuna göre ek: sonEk('Ankara', 'ya') → "Ankara'ya" için ek seçimi */
function trSonUnlu(s) { const m = s.toLocaleLowerCase('tr').match(/[aeıioöuü](?=[^aeıioöuü]*$)/); return m ? m[0] : 'e'; }
function trSertMi(s) { return 'fstkçşhp'.indexOf(s.toLocaleLowerCase('tr').slice(-1)) >= 0; }
function trUnluBiter(s) { return 'aeıioöuü'.indexOf(s.toLocaleLowerCase('tr').slice(-1)) >= 0; }
/* tur: 'e' (yönelme: -a/-e/-ya/-ye), 'de' (bulunma), 'den' (ayrılma), 'in' (tamlayan), 'i' (belirtme) */
/* "-dir" bildirme eki: ünlü uyumu + ünsüz benzeşmesi (sınıftır, bahçedir, okuldur, gözdür) */
const TR_INCE_ISTISNA = ['saat', 'harf', 'hal', 'kalp', 'rol', 'gol', 'alkol', 'dikkat', 'ihtiyat', 'hakikat', 'meşgul'];   /* son ünlüsü kalın ama ek ince gelen sözcükler: saattir, harftir */
function trDir(s) {
  const son = s.toLocaleLowerCase('tr').split(/\s+/).pop();
  const u = TR_INCE_ISTISNA.indexOf(son) >= 0 ? 'e' : trSonUnlu(s), unlu = { a: 'ı', 'ı': 'ı', o: 'u', u: 'u', e: 'i', 'i': 'i', 'ö': 'ü', 'ü': 'ü' }[u] || 'i';
  const sonHarf = s.slice(-1).toLocaleLowerCase('tr'), unluBiter = 'aeıioöuü'.indexOf(sonHarf) >= 0;
  return s + (trSertMi(s) ? 't' : 'd') + (unluBiter ? '' : '') + unlu + 'r';
}
/* saat ekleri: 10.45’te (kırk beşte), 06.10’da (on’da), 09.00’da (dokuz’da) — ek, saatin son okunan sayısına göre gelir */
function saatEk(h, m) { return ekBulunma(m === 0 ? h : m); }
function trEk(s, tur) {
  const u = trSonUnlu(s), kalin = 'aıou'.indexOf(u) >= 0, duz = 'aeıi'.indexOf(u) >= 0, unlu = trUnluBiter(s), sert = trSertMi(s), dar = kalin ? (duz ? 'ı' : 'u') : (duz ? 'i' : 'ü');
  if (tur === 'e') return (unlu ? 'y' : '') + (kalin ? 'a' : 'e');
  if (tur === 'de') return (sert ? 't' : 'd') + (kalin ? 'a' : 'e');
  if (tur === 'den') return (sert ? 't' : 'd') + (kalin ? 'an' : 'en');
  if (tur === 'in') return (unlu ? 'n' : '') + dar + 'n';
  return (unlu ? 'y' : '') + dar;
}
