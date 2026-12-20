/* ===== Teneffüs Arası · TEKERLEMELER =====
   t(konu, [[başlık, 'satır / satır / satır', emoji], ...])
   Tekerlemeler anonim halk edebiyatı ürünleridir; geleneksel (klasik) biçimleriyle verilmiştir.
   Kaynak türü: anonim halk tekerlemeleri (Kültür Portalı ve halk bilimi derlemeleri). */
const TEKERLEME = [], TEKERLEME_KONU = [];
function t(konu, liste) { if (TEKERLEME_KONU.indexOf(konu) < 0) TEKERLEME_KONU.push(konu); liste.forEach(function (x) { TEKERLEME.push({ b: x[0], s: x[1].split(' / '), k: konu, e: x[2] || '🎵' }); }); }

t('Dil Alıştırması', [
  ['Şu Köşe Yaz Köşesi', 'Şu köşe yaz köşesi, / şu köşe kış köşesi, / ortada su şişesi.', '🏠'],
  ['Değirmene Girdi Köpek', 'Değirmene girdi köpek, / değirmenci vurdu kötek; / hem kepek yedi köpek, / hem kötek yedi köpek.', '🐕'],
  ['Bir Berber', 'Bir berber bir berbere / "Gel beraber bir berber / dükkânı açalım" demiş.', '💈'],
  ['Al Şu Takatukaları', 'Al şu takatukaları, / takatukacıya takatukalatmaya götür. / Takatukacı takatukalamam derse, / takatukacıdan takatukaları al da gel.', '🪵'],
  ['Dal Sarkar Kartal Kalkar', 'Dal sarkar kartal kalkar, / kartal kalkar dal sarkar.', '🦅'],
  ['Kapkara Karga', 'Kapkara kara karga, / kar gibi kar yağarken / karı kazar, / karın altındaki karpuzu arar.', '🐦‍⬛'],
  ['Bu Ekşi Eski Ekşi', 'Bu ekşi eski ekşi, / bu eski ekşi ekşi.', '🍋'],
  ['İki Kel Kör Kirpi', 'İki kel kör kirpinin / yırtık kürkünü, / dişi kel kör kirpinin / yırtık kürküne eklemişler.', '🦔'],
  ['Benekli Tekir Kedi', 'Gece penceredeki / benekli tekir kedi / tenceresindeki eti yedi.', '🐈'],
  ['Tatar Tepsici', 'Tatar tepsici, / tıknaz titiz Tosun, / tömbekici tulumbacıyla / tütün tüttürdü.', '💨'],
  ['Paşa Tası', 'Paşa tası ile / beş has tas / kayısı hoşafı.', '🥣'],
  ['Kara Kuru Kavak', 'Şu karşıdaki kara kuru kavak, / karardın mı ey kara kuru kavak, / sarardın mı ey kara kuru kavak?', '🌳'],
  ['Topkapılı Topal Topçu', 'Topkapılı topal topçu, / tophanede top atarken / topal topçunun topuğu toparlandı.', '🎯'],
  ['Pireli Peynir', 'Pireli peyniri / perhizli pireler yer; / perhizli peyniri / pireli pireler yer.', '🧀'],
  ['Su Şadısı', 'Sudan çıktı iki su şadısı: / biri erkek su şadısı, / biri dişi su şadısı.', '💧'],
  ['Iğdır Irmağı', 'Ilım ılınan, / ılıcalı ılıcalı akan / ılık ılık Iğdır Irmağı\u2019nın kıyıları / ıkır tıkır ığrıp ağaçlarıyla kaplıdır.', '🏞️'],
  ['Falcı', 'Falcı, falcının falına / "fasa fiso" dedi.', '🔮'],
  ['Gül Dibi', 'Gül dibi, / bülbül dili gibi.', '🌹'],
  ['Şemsi Paşa Pasajı', 'Şemsipaşa Pasajı\u2019nda / sesi büzüşesiceler.', '🏛️'],
  ['Çatalca\u2019da Topal Çoban', 'Çatalca\u2019da topal çoban / çatal yapıp çatal satar; / çatalcıya çatal sattırmak / çatal yapmaktan zordur.', '🍴']
]);

t('Sayışmacalar', [
  ['Portakalı Soydum', 'Portakalı soydum, / baş ucuma koydum. / Ben bir yalan uydurdum, / duma duma dum, / kırmızı mum.', '🍊'],
  ['O Piti Piti', 'O piti piti, / karamela sepeti; / terazi lastik jimnastik, / biz size geldik bitlendik; / hamam böceği kazandı, / sen bu oyundan çıktın.', '🧺'],
  ['Elim Elim Epelek', 'Elim elim epelek, / elden çıkan topalak; / topalağın yarısı, / Bitlican\u2019ın garısı.', '✋'],
  ['Bir İki Üç', 'Bir iki üç, / ebelik üç; / sora dört beş, / altıya geç, / yediye gel, / sekizi bul, / dokuzla on, / oyuna gir.', '🔢'],
  ['Alçık Balçık', 'Alçık balçık, / sana dedim, / sen çık.', '🫳'],
  ['Çan Çan Çikolata', 'Çan çan çikolata, / hani bana limonata? / Limonata bitti, / hanım kızı gitti.', '🍫'],
  ['Bir İkidir Bir İki', 'Bir ikidir bir iki, / beş altıdır beş altı; / inanmazsan say da bak, / on altıdır on altı.', '🔟'],
  ['Leylek Leylek Havada', 'Leylek leylek havada, / yumurtası tavada; / haydi verin et yesin, / et yemezse ot yesin.', '🪿'],
  ['Ayşe Ayşe', 'Ayşe Ayşe fili fili, / nerden buldun karanfili? / Karanfili alladım, / pulladım, kuzu köye yolladım.', '🌸'],
  ['Bekir Bekir', 'Bekir Bekir ben varım, / şu derede nen varım? / Uzun uzun çamlar, / kısa kısa mumlar.', '🕯️']
]);

t('Hayvanlar', [
  ['Karga ile Tilki', 'Karga kalkar dal sarkar, / dal sarkar karga kalkar; / tilki bakar ağzı sular, / kargaya türkü çağırtır.', '🦊'],
  ['Kuzu Kuzu Me', 'Kuzu kuzu me dedi, / çimenleri ye dedi; / otlayınca doyarım, / annemi de severim dedi.', '🐑'],
  ['Minik Serçe', 'Minik serçe dalda, / kanat çırpar yolda; / cik cik cik diye öter, / baharı müjdeler.', '🐦'],
  ['Horoz Amca', 'Horoz amca sabahçı, / sesi keskin borazan; / "Kalkın artık" der durur, / uykucuya düşmandır.', '🐓'],
  ['Arı Vızz', 'Arı vızz, çiçek açtı, / kanadını hızlı çırptı; / bal yapmaya gitti, / kovanına döndü.', '🐝'],
  ['Kuyruklu Kedi', 'Kedi kedi miyav der, / süt görünce yavaş gider; / fare görse hop der, / sonra yine uyur yer.', '🐈'],
  ['Kaplumbağa', 'Kaplumbağa ağır ağır, / evi sırtında yürür; / "Acelem yok" der durur, / yine de hedefe varır.', '🐢'],
  ['Balıklar', 'Balık balık yüzüyor, / sularda süzülüyor; / kuyruğunu sallayıp / derinlere dalıyor.', '🐟']
]);

t('Oyun ve El Tekerlemeleri', [
  ['Yağ Satarım Bal Satarım', 'Yağ satarım bal satarım, / ustam ölmüş ben satarım; / ustamın kürkü sarıdır, / satsam on beş liradır.', '🍯'],
  ['Elim Sende', 'Elim sende, / ben ebeyim; / kaçan kaçsın, / ben koşarım.', '🏃'],
  ['Mendil Kapmaca', 'Mendil düştü ortaya, / kapan kazanır sonunda; / koş da kaçma geriye, / dikkat et arkandakine.', '🧣'],
  ['Saklambaç', 'Saymaya başladım bir, / saklanmayan ebedir; / dokuz on, geliyorum, / önüm arkam sağım solum sobe!', '🙈'],
  ['Seksek', 'Bir kutu iki kutu, / tek ayakla zıpla da git; / taşı attım üç kutuya, / düşmeden geri dön git.', '🦶'],
  ['Birdirbir', 'Birdir bir, / ikidir iki; / üçtür üç, / atla geç.', '🤸'],
  ['Körebe', 'Gözüm bağlı göremem, / sesi duyar bulurum; / nerede saklanırsanız / elim size değer.', '🙉']
]);

t('Doğa ve Mevsimler', [
  ['Yağmur Yağıyor', 'Yağmur yağıyor, / seller akıyor; / çiçekler açıyor, / toprak gülüyor.', '🌧️'],
  ['Kar Yağdı', 'Kar yağdı, dam beyaz, / bahçe beyaz, yol beyaz; / eldiveni giyelim, / kardan adam yapalım.', '⛄'],
  ['Dört Mevsim', 'İlkbaharda çiçek açar, / yazın güneş ısıtır; / sonbaharda yaprak düşer, / kışın karlar yağdırır.', '🍂'],
  ['Rüzgâr Eser', 'Rüzgâr eser uğul uğul, / dalları eğer yavaş yavaş; / yaprakları savurur, / uçurtmayı uçurur.', '🪁'],
  ['Güneş Doğdu', 'Güneş doğdu sabahtan, / ışık girdi camdan; / kalk uykudan haydi, / gün başladı şimdi.', '🌅'],
  ['Gökkuşağı', 'Yağmur durdu, güneş çıktı, / gökyüzüne köprü kuruldu; / yedi renkten yapıldı, / adı gökkuşağı oldu.', '🌈']
]);

t('Okul ve Harfler', [
  ['Zil Çaldı', 'Zil çaldı, sıraya, / çanta omza, defter masaya; / öğretmenim geldi, / ders başladı haydi.', '🔔'],
  ['A Harfi', 'A harfi ağzı açar, / B harfi bebeği kucaklar; / C harfi cam gibi parlar, / Ç harfi çan gibi çalar.', '🔤'],
  ['Kalemim', 'Kalemim yazar yazar, / defterime satır dizer; / yanlış olursa silgim, / gelir onu düzeltir.', '✏️'],
  ['Sayalım', 'Bir elma, iki armut, / üç erik, dört kayısı; / beş tane de kiraz, / sayalım hepsini biraz.', '🔢'],
  ['Okula Gidiyorum', 'Sabah erken kalkarım, / yüzümü yıkarım; / çantamı alır koşarım, / okuluma varırım.', '🎒']
]);

t('Değerlerimiz ve Bayramlar', [
  ['23 Nisan', 'Yirmi üç Nisan geldi, / bayrak bayrak süslendi; / çocuklar meydanda, / şarkılar havada.', '🎈'],
  ['Cumhuriyet', 'Yirmi dokuz Ekim\u2019de / bayraklar göndere; / cumhuriyet bizimdir, / sevinç her bir yerde.', '🇹🇷'],
  ['Bayram Sabahı', 'Bayram sabahı erken, / yeni giysi giyerken; / büyüklerin elini öper, / şeker alır gülerken.', '🍬'],
  ['Teşekkür Ederim', 'Alırken teşekkür, / verirken gülümse; / kırarsan özür dile, / barışmak güzel işte.', '🤝'],
  ['Paylaşmak Güzel', 'Bir elma iki olsun, / yarısı sana olsun; / paylaşınca azalmaz, / sevgi daha çok olur.', '🍎']
]);
