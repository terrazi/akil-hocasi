# -*- coding: utf-8 -*-
"""Robot komut tablosu: her komut için 10 söyleniş, yardımcı sözcükler."""

# (grup, komut, kısa kod, [10 söyleniş])
KOMUTLAR = [
 ("Güvenlik ve akış", "Dur", "S",
  ["stop", "kal", "yeter", "kıpırdama", "hareket etme", "olduğun yerde kal", "yerinde kal", "dur orada", "kes", "fren yap"]),
 ("Güvenlik ve akış", "Duraklat", "P",
  ["bekle", "biraz bekle", "bir dakika", "bir saniye", "ara ver", "mola ver", "molaya geç", "duraksa", "soluklan", "görevi beklet"]),
 ("Güvenlik ve akış", "Devam et", "C",
  ["devam", "sürdür", "devam edelim", "devam ettir", "kaldığın yerden devam", "kaldığın yerden sürdür", "yoluna devam", "işine devam", "işini sürdür", "durma"]),
 ("Güvenlik ve akış", "İptal", "X",
  ["iptal et", "vazgeç", "vazgeçtim", "boş ver", "gerek yok", "unut", "unut gitsin", "bırak", "kalsın", "yapma"]),
 ("Güvenlik ve akış", "Tekrarla", "telefon",
  ["tekrar et", "tekrar yap", "tekrar", "bir daha yap", "bir daha", "yine yap", "yeniden yap", "aynısını yap", "baştan yap", "yinele"]),
 ("Güvenlik ve akış", "Evet", "telefon",
  ["tamam", "tamamdır", "olur", "olsun", "peki", "tabii", "aynen", "doğru", "onayla", "onaylıyorum"]),
 ("Güvenlik ve akış", "Hayır", "telefon",
  ["olmaz", "yok", "istemem", "istemiyorum", "asla", "yanlış", "reddet", "onaylama", "onaylamıyorum", "kabul etmiyorum"]),
 ("Güvenlik ve akış", "… sonra …", "telefon",
  ["daha sonra", "ondan sonra", "bundan sonra", "ardından", "peşinden", "arkasından", "sonrasında", "akabinde", "bitince", "ve"]),

 ("Hareket", "İleri git", "F",
  ["ileri", "git", "ileriye git", "ilerle", "düz git", "düz ilerle", "öne git", "öne ilerle", "ileri yürü", "yürü"]),
 ("Hareket", "Geri git", "B",
  ["geri", "geriye git", "geriye", "geri çekil", "gerile", "arkaya git", "geri yürü", "geri bas", "geri kaç", "arkaya çekil"]),
 ("Hareket", "Gel", "G",
  ["buraya gel", "gel buraya", "yanıma gel", "bana gel", "bu tarafa gel", "beri gel", "geri gel", "yakına gel", "yaklaş", "yanıma yaklaş"]),
 ("Hareket", "Sağa dön", "R",
  ["sağ", "sağa", "sağa çevir", "sağa kır", "sağa sap", "sağa yönel", "sağ yap", "sağına dön", "sağ tarafa dön", "sağa bak"]),
 ("Hareket", "Sola dön", "L",
  ["sol", "sola", "sola çevir", "sola kır", "sola sap", "sola yönel", "sol yap", "soluna dön", "sol tarafa dön", "sola bak"]),
 ("Hareket", "Arkanı dön", "L180",
  ["arkana dön", "arkaya dön", "ters dön", "tersine dön", "ters yöne dön", "u dönüşü yap", "yüz seksen derece dön", "arkana bak", "öbür tarafa dön", "diğer tarafa dön"]),
 ("Hareket", "Tam tur dön", "L360",
  ["tam tur", "tam tur at", "tur at", "bir tur at", "bir tur dön", "kendi etrafında dön", "etrafında dön", "olduğun yerde dön", "üç yüz altmış derece dön", "fır dön"]),
 ("Hareket", "Biraz ileri", "F20",
  ["biraz ileri git", "biraz ilerle", "biraz öne", "biraz daha ileri", "azıcık ileri", "az ileri", "birazcık ileri", "hafif ileri", "bir tık ileri", "bir adım ileri"]),
 ("Hareket", "Biraz geri", "B20",
  ["biraz geri git", "biraz gerile", "biraz arkaya", "biraz daha geri", "azıcık geri", "az geri", "birazcık geri", "hafif geri", "bir tık geri", "bir adım geri"]),
 ("Hareket", "Biraz sağa", "R15",
  ["biraz sağa dön", "biraz sağ", "biraz daha sağa", "azıcık sağa", "azıcık sağ", "az sağa", "birazcık sağa", "hafif sağa", "hafifçe sağa", "bir tık sağa"]),
 ("Hareket", "Biraz sola", "L15",
  ["biraz sola dön", "biraz sol", "biraz daha sola", "azıcık sola", "azıcık sol", "az sola", "birazcık sola", "hafif sola", "hafifçe sola", "bir tık sola"]),
 ("Hareket", "Hızlan", "V+",
  ["daha hızlı", "hızlı git", "hızlı ol", "hızını artır", "hızı artır", "çabuk ol", "daha çabuk", "acele et", "gaza bas", "tempoyu artır"]),
 ("Hareket", "Yavaşla", "V-",
  ["daha yavaş", "yavaş git", "yavaş ol", "hızını azalt", "hızı azalt", "hızını düşür", "hızı düşür", "ağır ol", "ağırdan al", "tempoyu düşür"]),
 ("Hareket", "Hızı ayarla", "V50",
  ["hızını ayarla", "hız yüzde elli", "hızı yüzde elli yap", "yüzde elli hız", "yarım hız", "tam hız", "çeyrek hız", "normal hız", "en yüksek hız", "en düşük hız"]),

 ("Duruş ve gösteri", "Ayağa kalk", "A1",
  ["kalk", "ayağa", "kalk ayağa", "ayaklan", "doğrul", "dikil", "ayağa dikil", "dik dur", "ayakta dur", "yerden kalk"]),
 ("Duruş ve gösteri", "Otur", "A2",
  ["çök", "yere çök", "çömel", "yere otur", "otur aşağı", "aşağı otur", "yerine otur", "otur yerine", "oturuşa geç", "oturma pozisyonu"]),
 ("Duruş ve gösteri", "Yat", "A3",
  ["uzan", "yere yat", "yat yere", "yere uzan", "uzan yere", "yat aşağı", "dinlen", "dinlenmeye geç", "istirahat et", "yatış pozisyonu"]),
 ("Duruş ve gösteri", "Selam ver", "A4",
  ["selamla", "selam söyle", "selam çak", "selam gönder", "selamını ver", "merhaba de", "merhaba söyle", "el salla", "elini salla", "hoş geldin de"]),
 ("Duruş ve gösteri", "Tokalaş", "A5",
  ["tokalaşalım", "el ver", "elini ver", "ver elini", "pati ver", "patini ver", "el sıkış", "elini uzat", "beşlik çak", "çak bir beşlik"]),
 ("Duruş ve gösteri", "Dans et", "A6",
  ["dans", "dans yap", "dans göster", "dansını göster", "oyna", "kıvır", "göbek at", "halay çek", "sallan", "havaya gir"]),
 ("Duruş ve gösteri", "Eğil", "A7",
  ["reverans", "reverans yap", "öne eğil", "yere eğil", "aşağı eğil", "baş eğ", "başını eğ", "saygıyla eğil", "eğilerek selam ver", "önümde eğil"]),
 ("Duruş ve gösteri", "Gerin", "A8",
  ["esne", "esneme yap", "esneme hareketi yap", "gerinme yap", "gerinme hareketi yap", "kaslarını aç", "kaslarını esnet", "vücudunu esnet", "bacaklarını esnet", "esnemeye başla"]),
 ("Duruş ve gösteri", "Şınav çek", "A9",
  ["şınav", "şınav yap", "şınav bas", "şınav göster", "şınav hareketi yap", "şınava başla", "şınav çekmeye başla", "şınav çalış", "push up yap", "kol çalış"]),

 ("Kamera ve ışık", "Fotoğraf çek", "KF",
  ["foto çek", "fotoğraf al", "fotoğrafını çek", "fotoğrafla", "resim çek", "resim al", "resmini çek", "görüntü al", "kare al", "çekim yap"]),
 ("Kamera ve ışık", "Kamerayı aç", "K1",
  ["kamera aç", "kamera açık", "kamerayı çalıştır", "kamerayı başlat", "kamerayı etkinleştir", "kamerayı devreye al", "görüntüyü aç", "gözünü aç", "gözlerini aç", "görmeye başla"]),
 ("Kamera ve ışık", "Kamerayı kapat", "K0",
  ["kamera kapat", "kamera kapa", "kamerayı kapa", "kamera kapalı", "kamerayı durdur", "kamerayı devreden çıkar", "görüntüyü kapat", "gözünü kapat", "gözlerini kapat", "görmeyi bırak"]),
 ("Kamera ve ışık", "Işığı aç", "I1",
  ["ışık aç", "ışık yak", "ışığı yak", "ışıkları aç", "ışıkları yak", "farı aç", "farları yak", "lambayı yak", "aydınlat", "önünü aydınlat"]),
 ("Kamera ve ışık", "Işığı kapat", "I0",
  ["ışık kapat", "ışık söndür", "ışığı söndür", "ışıkları kapat", "ışıkları söndür", "farı kapat", "farları söndür", "lambayı söndür", "lambayı kapat", "karart"]),
 ("Kamera ve ışık", "Yukarı bak", "T+",
  ["yukarıya bak", "kamerayı kaldır", "kamera yukarı", "kamerayı yukarı çevir", "yukarı çevir", "başını kaldır", "kafanı kaldır", "gözünü kaldır", "tavana bak", "havaya bak"]),
 ("Kamera ve ışık", "Aşağı bak", "T-",
  ["aşağıya bak", "kamerayı indir", "kamera aşağı", "kamerayı aşağı çevir", "aşağı çevir", "başını indir", "kafanı indir", "gözünü indir", "yere bak", "önüne bak"]),

 ("Durum soruları", "Pil kaç", "QB",
  ["pil durumu", "şarj durumu", "pilin ne kadar", "şarjın ne kadar", "şarjın kaç", "pil yüzde kaç", "şarj yüzde kaç", "pil ne kadar kaldı", "ne kadar şarjın kaldı", "bataryan ne durumda"]),
 ("Durum soruları", "Durum nedir", "Q",
  ["durum ne", "durumun ne", "durum raporu", "rapor ver", "ne durumdasın", "ne yapıyorsun", "nasıl gidiyor", "iş bitti mi", "görev bitti mi", "bitti mi"]),
 ("Durum soruları", "Mesafe kaç", "QD",
  ["mesafe ne kadar", "ne kadar mesafe var", "engel var mı", "önünde engel var mı", "engele ne kadar var", "önün açık mı", "önün boş mu", "önün kapalı mı", "yol açık mı", "yol boş mu"]),
 ("Durum soruları", "Neredesin", "N",
  ["nerdesin", "nereye gittin", "nerede kaldın", "ses ver", "sinyal ver", "bip yap", "kendini göster", "yerini belli et", "seni bulamıyorum", "seni göremiyorum"]),
 ("Durum soruları", "Orada mısın", "telefon",
  ["orda mısın", "burada mısın", "beni duyuyor musun", "duyuyor musun", "beni duyabiliyor musun", "sesim geliyor mu", "beni dinliyor musun", "dinliyor musun", "hazır mısın", "alo"]),
 ("Durum soruları", "Bağlantı nasıl", "telefon",
  ["bağlı mısın", "bağlandın mı", "bağlantı var mı", "bağlantı durumu", "bağlantın nasıl", "bağlantı iyi mi", "bağlantı sağlam mı", "bağlantı koptu mu", "sinyal nasıl", "sinyal var mı"]),

 ("Ses ve yanıt", "Sessiz mod", "telefon",
  ["sessiz moda geç", "sessize al", "sessize geç", "kulaklık modu", "kulaklıktan konuş", "kulaklığa konuş", "kulaklıktan söyle", "sadece kulaklık", "yalnızca kulaklık", "kulağıma söyle"]),
 ("Ses ve yanıt", "Sesli mod", "telefon",
  ["sesli moda geç", "hoparlör modu", "hoparlörü aç", "hoparlörden konuş", "hoparlörden söyle", "robottan konuş", "robot konuşsun", "yüksek sesle söyle", "yüksek sesle konuş", "herkes duysun"]),
 ("Ses ve yanıt", "Sus", "telefon",
  ["konuşma", "konuşmayı kes", "konuşmayı bırak", "sessiz ol", "sessizlik", "sesini kes", "kes sesini", "sesi kes", "lafı kes", "çeneni kapa"]),
 ("Ses ve yanıt", "Sesi aç", "H+",
  ["sesini aç", "ses aç", "sesi yükselt", "sesini yükselt", "ses yükselt", "sesi artır", "sesini artır", "daha yüksek", "daha sesli", "duyamıyorum"]),
 ("Ses ve yanıt", "Sesi kıs", "H-",
  ["sesini kıs", "ses kıs", "sesi azalt", "sesini azalt", "sesi düşür", "sesini düşür", "sesi alçalt", "sesini alçalt", "daha alçak", "daha kısık"]),
 ("Ses ve yanıt", "Tekrar söyle", "telefon",
  ["ne dedin", "ne demiştin", "bir daha söyle", "yeniden söyle", "tekrar de", "bir daha de", "söylediğini tekrarla", "anlamadım", "duymadım", "duyamadım"]),

 ("Görev kaydı", "Kaydı başlat", "telefon",
  ["kayıt başlat", "kayda başla", "kaydetmeye başla", "kaydı aç", "görev kaydet", "yeni görev", "yeni görev kaydet", "öğren", "bunu öğren", "ezberle"]),
 ("Görev kaydı", "Kaydı bitir", "telefon",
  ["kayıt bitir", "kaydı durdur", "kaydı kapat", "kaydı sonlandır", "kaydı tamamla", "kayıt tamam", "kayıt bitti", "görev tamam", "öğrenme bitti", "bu kadar"]),
 ("Görev kaydı", "Görevi çalıştır", "telefon",
  ["görev çalıştır", "görevi başlat", "görev başlat", "görevi yap", "görevini yap", "görevi uygula", "görevi oynat", "göreve başla", "devriye at", "devriyeye çık"]),
 ("Görev kaydı", "Görevleri say", "telefon",
  ["görevleri listele", "görevleri söyle", "görevleri oku", "görevleri göster", "görev listesi", "kayıtlı görevler", "hangi görevler var", "hangi görevleri biliyorsun", "kaç görev var", "neler öğrendin"]),
 ("Görev kaydı", "Görevi sil", "telefon",
  ["görev sil", "görevi kaldır", "görevi unut", "görevi çıkar", "görevi at", "görevi listeden sil", "görevi listeden çıkar", "görevi listeden kaldır", "kayıtlı görevi sil", "kaydı sil"]),

 ("Sistem", "Uyu", "Z1",
  ["uyku modu", "uyku moduna geç", "uykuya geç", "uykuya dal", "uyuyabilirsin", "bekleme modu", "bekleme moduna geç", "iyi geceler", "kestir", "şekerleme yap"]),
 ("Sistem", "Uyan", "Z0",
  ["günaydın", "uyanma vakti", "uyku bitti", "uykudan kalk", "uykudan uyan", "uyanık ol", "hazır ol", "canlan", "kendine gel", "göreve hazır ol"]),
 ("Sistem", "Yardım", "telefon",
  ["yardım et", "ne yapabilirsin", "neler yapabilirsin", "neler biliyorsun", "komutları say", "komutları söyle", "komutları listele", "komut listesi", "hangi komutlar var", "sana ne diyebilirim"]),
 ("Sistem", "Bağlantıyı kes", "telefon",
  ["bağlantı kes", "bağlantıyı kopar", "bağlantıyı kapat", "bağlantıyı sonlandır", "bağlantıyı bitir", "ayrıl", "robottan ayrıl", "çıkış yap", "oturumu kapat", "hoşça kal"]),

 ("Zaman", "Saat kaç", "telefon",
  ["saat kaç oldu", "saat kaçtır", "saat ne", "saat ne oldu", "saati söyle", "saati oku", "saat kaça geliyor", "vakit ne", "vakit kaç", "zaman ne"]),
 ("Zaman", "Zamanlayıcı kur", "telefon",
  ["zamanlayıcıyı kur", "zamanlayıcı başlat", "zamanlayıcı ayarla", "sayaç kur", "sayaç başlat", "süre tut", "zaman tut", "geri say", "geri sayım başlat", "alarm kur"]),
 ("Zaman", "Hatırlat", "telefon",
  ["bana hatırlat", "hatırlatma kur", "hatırlatma ekle", "hatırlatıcı kur", "hatırlatıcı ekle", "unutturma", "aklıma getir", "beni uyar", "haber ver", "not al"]),
]

# Sayı yerine başka sayı da söylenebilen kalıplar (tablodaki örnek -> iç kalıp)
YUVALI = {
    "bir tur at": "<n> tur at",
    "bir tur dön": "<n> tur dön",
    "hız yüzde elli": "hız yüzde <n>",
    "hızı yüzde elli yap": "hızı yüzde <n> yap",
    "yüzde elli hız": "yüzde <n> hız",
}

# Kalan sözcükleri not ya da ad olarak alan komutlar
SERBEST_METIN = {"Hatırlat", "Kaydı bitir", "Görevi çalıştır", "Görevi sil"}

# Yalnızca telefon bir soru sormuşken komut sayılanlar
ONAY = {"Evet", "Hayır"}

YARDIMCI = [  # (tür, sözcük, ne yapılır)
 # hitap
 *[("Hitap", s, "Yok sayılır") for s in
   ["hey", "hop", "hişt", "robot", "robotum", "delikanlı", "oğlum", "evlat", "kızım", "dostum",
    "arkadaş", "arkadaşım", "kardeş", "kardeşim", "koçum", "aslanım", "canım", "yavrum", "usta", "sen"]],
 # kibarlık
 *[("Kibarlık", s, "Yok sayılır") for s in
   ["lütfen", "rica etsem", "rica ediyorum", "rica ederim", "zahmet olmazsa", "bir zahmet",
    "mümkünse", "müsaitsen", "sağ ol", "teşekkürler", "teşekkür ederim"]],
 # dolgu
 *[("Dolgu", s, "Yok sayılır") for s in
   ["hadi", "haydi", "bakalım", "bakayım", "hele", "artık", "şimdi", "hemen", "derhal", "sakın",
    "ya", "yahu", "be", "şey", "işte", "yani", "e", "ee", "bir", "bi", "şu", "bu", "şöyle", "böyle",
    "doğru", "daha", "biraz", "azıcık", "birazcık", "çok", "bana", "benim için", "da", "de",
    "acaba", "merhaba", "selam", "bak", "tamam", "peki", "evet", "hayır"]],
 # belirsiz
 ("Belirsiz", "dön", "Sorulur: Sağa mı, sola mı?"),
 ("Belirsiz", "geri dön", "Sorulur: Arkamı mı döneyim, yanınıza mı geleyim?"),
 ("Belirsiz", "aç", "Sorulur: Neyi açayım; kamerayı mı, ışığı mı, sesi mi?"),
 ("Belirsiz", "kapat", "Sorulur: Neyi kapatayım; kamerayı mı, ışığı mı?"),
 ("Belirsiz", "kapa", "Sorulur: Neyi kapatayım; kamerayı mı, ışığı mı?"),
 ("Belirsiz", "başlat", "Sorulur: Neyi başlatayım; kaydı mı, görevi mi?"),
 # olumsuz
 *[("Olumsuz", s, "Komut yapılmaz; robot hareket ediyorsa durur") for s in
   ["gitme", "gelme", "dönme", "ilerleme", "yaklaşma", "yürüme", "gerileme"]],
 # aktarma
 *[("Aktarma", s, "Komut yapılmaz; cümle modele gider") for s in
   ["dedim", "dedi", "demiştim", "demişti", "diyor", "diyorum", "diye", "dediler", "söyledim", "söyledi", "dün"]],
]

# Çekimi otomatik türetilen eylemler (gel -> gelsene, gelir misin, gelebilir misin)
EYLEMLER = """
dur kal kes yap bekle ver geç duraksa soluklan beklet sürdür et ettir başla git yürü ilerle gel çekil gerile
bas kaç dön çevir kır sap yönel bak at artır ol azalt düşür al ayarla kalk ayaklan doğrul dikil otur çök çömel
yat uzan dinlen selamla söyle çak gönder de salla tokalaş sıkış uzat oyna kıvır çek sallan gir eğil eğ gerin
esne aç esnet çalış fotoğrafla çalıştır başlat etkinleştir kapat kapa durdur çıkar bırak yak aydınlat söndür
karart kaldır indir göster konuş kıs yükselt alçalt tekrarla yinele kaydet öğren ezberle bitir sonlandır
tamamla uygula oynat çık say listele oku sil unut uyu dal kestir uyan canlan kopar ayrıl kur tut hatırlat
ekle getir uyar vazgeç onayla reddet yaklaş hızlan yavaşla sus
""".split()
