# -*- coding: utf-8 -*-
"""Köpek robota özgü ek komutlar (her biri 10 söyleyiş) ve ek eylem kökleri."""
EK_KOMUTLAR = [
 ("Köpek", "Havla", "DH",
  ["hav de", "hav hav de", "hav hav yap", "hav yap", "havlamaya başla", "sesini duyur", "bağır", "seslen", "köpek gibi havla", "kendini duyur"]),
 ("Köpek", "Ulu", "DU",
  ["uluma yap", "kurt gibi ulu", "uzun uzun ulu", "ulumaya başla", "aya karşı ulu", "kurt ol", "uluyarak seslen", "bir uluma at", "kurt taklidi yap", "uluma sesi çıkar"]),
 ("Köpek", "Sevin", "DS",
  ["sevinç göster", "mutlu ol", "keyiflen", "neşelen", "kuyruk salla", "sevincini göster", "aferin sana", "aferin", "aferin oğluma", "bravo"]),
 ("Köpek", "Üzül", "DZ",
  ["üzgün ol", "boynunu bük", "mahzun ol", "suratını as", "üzüntü göster", "küs", "darıl", "ayıp ettin", "çok ayıp", "yaramazlık yaptın"]),
 ("Köpek", "Silkelen", "DK",
  ["silkin", "hafifçe silkelen", "titre", "kendini silkele", "üstünü silkele", "tüylerini silk", "kurulan", "şöyle bir silkin", "bir güzel silkelen", "üstünü başını silk"]),
 ("Kamera ve ışık", "Etrafa bak", "DE",
  ["etrafına bak", "çevrene bak", "etrafı kolaçan et", "etrafı gözle", "sağına soluna bak", "etrafı tara", "çevreyi tara", "ortalığa bak", "etrafına bakın", "çevreye göz at"]),
 ("Kamera ve ışık", "Sağa bak", "PR",
  ["sağına bak", "sağ tarafa bak", "başını sağa çevir", "kafanı sağa çevir", "sağa doğru bak", "kamerayı sağa çevir", "kamera sağa", "sağı göster", "sağ yana bak", "yüzünü sağa çevir"]),
 ("Kamera ve ışık", "Sola bak", "PL",
  ["soluna bak", "sol tarafa bak", "başını sola çevir", "kafanı sola çevir", "sola doğru bak", "kamerayı sola çevir", "kamera sola", "solu göster", "sol yana bak", "yüzünü sola çevir"]),
 ("Kamera ve ışık", "Karşıya bak", "PC",
  ["öne bak", "tam karşıya bak", "ileriye bak", "düz bak", "başını düzelt", "kafanı düzelt", "kamerayı ortala", "kamera ortaya", "karşına bak", "başını ortala"]),
 ("Güvenlik ve akış", "Nöbet tut", "NB",
  ["nöbete geç", "bekçilik yap", "evi kolla", "etrafı kolla", "gözcülük yap", "nöbetçi ol", "evi bekle", "gözün açık olsun", "nöbet modu", "bekçi modu"]),
 ("Güvenlik ve akış", "Nöbeti bırak", "NX",
  ["nöbetten çık", "bekçiliği bırak", "nöbet bitti", "nöbeti bitir", "gözcülüğü bırak", "nöbet modundan çık", "bekçi modunu kapat", "nöbet tamam", "kollamayı bırak", "nöbeti kes"]),
 ("Kamera ve ışık", "Lambaları kapat", "LK",
  ["lambaları söndür", "lambalarını kapat", "lambalarını söndür", "durum lambalarını kapat", "renkli lambaları kapat", "lambalar sönsün", "lambaları karart", "lambalar kapansın", "lambaları yakma", "lambaların yanmasın"]),
 ("Kamera ve ışık", "Lambaları aç", "LA",
  ["lambaları yak", "lambalarını aç", "lambalarını yak", "durum lambalarını aç", "renkli lambaları aç", "lambalar yansın", "lambaları geri aç", "lambalar açılsın", "lambaları yeniden yak", "lambaların yansın"]),
 ("Hareket", "Beni takip et", "TK",
  ["beni izle", "peşimden gel", "arkamdan gel", "takip et beni", "beni takibe al", "peşime takıl", "ardımdan gel", "yanımdan ayrılma", "benimle yürü", "peşimi bırakma"]),
 ("Hareket", "Takibi bırak", "TX",
  ["takip etme", "beni izleme", "peşimi bırak", "takibi kes", "takibi durdur", "artık takip etme", "takip etmeyi bırak", "takibi sonlandır", "takip bitti", "izlemeyi bırak"]),
 ("Kamera ve ışık", "Bana bak", "BB",
  ["yüzüme bak", "bana doğru bak", "gözüme bak", "beni bul", "yüzünü bana çevir", "başını bana çevir", "bana bak bakalım", "gözlerime bak", "bana doğru baksana", "bak bana"]),
 ("Durum soruları", "Adın ne", "QN",
  ["ismin ne", "adın neydi", "ismin neydi", "sana ne diyorlar", "senin adın ne", "senin ismin ne", "adını söyle", "ismini söyle", "kendini tanıt", "kimsin sen"]),
]
EK_EYLEMLER = "havla ulu sevin üzül silkelen silkin bağır seslen keyiflen neşelen küs darıl sallan titre kurulan"

# Eski tablodaki söyleyişlerden değişenler: (komut, eski söyleyiş) -> yenisi.
# "Sağa bak" artık gövdeyi değil başı çevirir; ayrı komut oldu.
DEGISEN = {("Sağa dön", "sağa bak"): "sağa doğru dön", ("Sola dön", "sola bak"): "sola doğru dön"}
