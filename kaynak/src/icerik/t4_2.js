/* ===== 4. sınıf Türkçe · kalan temalar (3. sınıfta kurulan üreteçler 4. sınıf düzeyinde yeniden kullanılır) ===== */

konu({ id: 't4-1-2', sinif: 4, ders: 'tur', birim: 0, ad: 'Eş ve zıt anlamlı sözcükler', cikti: 'T.4.1.1',
  bolumler: ['Eş anlam', 'Zıt anlam', 'Cümlede kullanım'],
  turler: ['esBul', 'esCift', 'ztBul', 'ztCift'], bolumTur: [['esBul', 'esCift'], ['ztBul', 'ztCift'], ['esCumle', 'ztCumle']],
  sahneler: [
    sResim(0, 'Eş anlamlı sözcükler', [
      ['Merhaba! Yazılışı farklı, anlamı aynı olan sözcüklere eş anlamlı denir.', '🟰', 'Eş anlam', 'Aynı anlam'],
      ['"Okul" ile "mektep" eş anlamlıdır.', '🏫', 'Örnek', 'okul = mektep'],
      ['Eş anlamlı sözcükler birbirinin yerine kullanılabilir.', '🔄', 'Değiştirilebilir', 'Yerine geçer'],
      ['Eş anlamlılar anlatımı zenginleştirir.', '✨', 'Zenginlik', 'Çeşitlilik']
    ], ['Eş anlamlı sözcükler aynı anlamı taşır.', 'Eş anlam']),
    sIki(1, 'Eş mi, zıt mı?', 'Eş anlamlı', 'Zıt anlamlı', [
      ['Sözcükler anlamca aynı ya da karşıt olabilir.', null, null, 'Eş / zıt'],
      ['"siyah" ve "kara".', 0, 'siyah = kara'],
      ['"siyah" ve "beyaz".', 1, 'siyah ≠ beyaz'],
      ['"misafir" ve "konuk".', 0, 'misafir = konuk'],
      ['"uzun" ve "kısa".', 1, 'uzun ≠ kısa'],
      ['"hediye" ve "armağan".', 0, 'hediye = armağan'],
      ['"zengin" ve "fakir".', 1, 'zengin ≠ fakir']
    ], ['Eş anlamlı aynı, zıt anlamlı karşıt anlam taşır.', 'Eş · zıt']),
    sKart(2, 'Cümlede kullanalım', [
      ['"Konuğumuzu kapıda karşıladık." → misafir', 'Eş anlam'],
      ['"Yolun uzun, sabrın kısa." → karşıt anlam', 'Zıt anlam'],
      ['Eş anlamlıları kullanmak tekrarı önler.', 'Tekrarı önle'],
      ['Zıt anlamlılar karşılaştırma yapmayı sağlar.', 'Karşılaştırma']
    ], ['Sözcükleri yerinde kullanmalıyız.', 'Kullanım'])
  ],
  dene: DeneEsle(function (r) {
    const ciftler = [['okul', 'mektep'], ['misafir', 'konuk'], ['hediye', 'armağan'], ['siyah', 'kara'],
      ['cevap', 'yanıt'], ['yıl', 'sene'], ['beyaz', 'ak'], ['sözcük', 'kelime'], ['öğrenci', 'talebe'], ['anı', 'hatıra']];
    const tur = function () { return r.shuffle(ciftler).slice(0, 5); };
    return [
      { yonerge: 'Eş anlamlı sözcükleri eşleştir.', ciftler: tur(), tebrik: 'Harika!' },
      { yonerge: 'Bir tur daha.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 't4-2-1', sinif: 4, ders: 'tur', birim: 1, ad: 'Atasözleri ve deyimlerimiz', cikti: 'T.4.2.1',
  bolumler: ['Atasözü', 'Deyim', 'Farkları'],
  turler: ['taAnlam', 'taSec', 'tdAnlam', 'tdSec'], bolumTur: [['taAnlam', 'taSec'], ['tdAnlam', 'tdSec'], ['taAnlam', 'tdAnlam']],
  sahneler: [
    sResim(0, 'Atasözleri', [
      ['Merhaba! Atalarımızdan kalan, öğüt veren kalıplaşmış sözlere atasözü denir.', '🌿', 'Atasözü', 'Öğüt verir'],
      ['"Damlaya damlaya göl olur." tutumlu olmayı öğütler.', '💧', 'Örnek', 'Tutumluluk'],
      ['Atasözleri bir cümle biçiminde, yargı bildirir.', '📜', 'Yargı', 'Cümle hâlinde'],
      ['Sözleri değiştirilemez; kalıplaşmıştır.', '🔒', 'Kalıp', 'Değişmez']
    ], ['Atasözleri öğüt veren kalıp sözlerdir.', 'Atasözü']),
    sSira(1, 'Deyimler', [
      ['Deyimler en az iki sözcükten oluşur.', '💬', 'İki sözcük', 'En az iki'],
      ['Çoğu kez mecaz anlam taşır.', '🎭', 'Mecaz', 'Gerçek değil'],
      ['"Göz atmak" kısaca bakmak demektir.', '👀', 'Örnek', 'Kısaca bakmak'],
      ['Deyimler öğüt vermez, bir durumu anlatır.', 'ℹ️', 'Anlatır', 'Öğüt yok']
    ], ['Deyimler mecaz anlamlı kalıp sözlerdir.', 'Deyim']),
    sKart(2, 'Atasözü mü, deyim mi?', [
      ['Atasözü öğüt verir: "Ağaç yaşken eğilir."', 'Atasözü 🌿'],
      ['Deyim durumu anlatır: "Burnu havada olmak."', 'Deyim 💬'],
      ['Atasözü yargı bildirir, deyim bildirmez.', 'Fark'],
      ['İkisi de kalıplaşmıştır; sözcükleri değiştirilemez.', 'Ortak yön']
    ], ['Atasözü öğüt verir, deyim durum anlatır.', 'Fark'])
  ],
  dene: DeneSecim(function (r) {
    const ata = ATASOZU.slice(0, 40), dey = typeof DEYIM !== 'undefined' ? DEYIM.slice(0, 40) : [];
    return [1, 2, 3, 4, 5].map(function () {
      const atasoz = r() < 0.5 || !dey.length;
      const x = atasoz ? r.pick(ata) : r.pick(dey);
      const sec = ['Atasözü', 'Deyim'];
      return { yonerge: 'Bu söz atasözü mü, deyim mi?', soru: String(x[0]), secenekler: sec, dogru: atasoz ? 0 : 1,
        uzun: true, ipucu: 'Öğüt veriyorsa atasözü, durum anlatıyorsa deyimdir.',
        tebrik: (atasoz ? 'Atasözü: ' : 'Deyim: ') + x[1] };
    });
  })
});

konu({ id: 't4-5-1', sinif: 4, ders: 'tur', birim: 4, ad: 'Noktalama işaretlerini doğru kullanalım', cikti: 'T.4.5.2',
  bolumler: ['Cümle sonu işaretleri', 'Virgül ve iki nokta', 'Tırnak ve çizgi'],
  turler: ['nkSon', 'nkHangi', 'tVirgul', 'tIkiNokta'], bolumTur: [['nkSon', 'nkHangi'], ['tVirgul'], ['tIkiNokta', 'nkHangi']],
  sahneler: [
    sResim(0, 'Cümle sonu işaretleri', [
      ['Merhaba! Her cümlenin sonunda bir noktalama işareti bulunur.', '✒️', 'Cümle sonu', 'İşaret gerekir'],
      ['Tamamlanmış cümlenin sonuna nokta konur.', '.', 'Nokta', 'Bitti'],
      ['Soru cümlesinin sonuna soru işareti konur.', '?', 'Soru işareti', 'Soru'],
      ['Sevinç, korku ve şaşkınlık bildiren cümleye ünlem konur.', '!', 'Ünlem', 'Duygu']
    ], ['Cümle sonu işaretleri anlamı belirler.', 'Nokta · soru · ünlem']),
    sSira(1, 'Virgül ve iki nokta', [
      ['Virgül sıralanan öğeleri ayırır.', ',', 'Virgül', 'Ayırır'],
      ['Seslenmelerden sonra virgül konur.', '🗣️', 'Seslenme', 'Ali, gel'],
      ['İki nokta örnek ve açıklamadan önce konur.', ':', 'İki nokta', 'Açıklama'],
      ['İki nokta aktarılan sözden önce de konur.', '💬', 'Söz', 'Dedi ki:']
    ], ['Virgül ayırır, iki nokta tanıtır.', 'Virgül · iki nokta']),
    sKart(2, 'Tırnak ve kısa çizgi', [
      ['Başkasının sözü tırnak içine alınır: "Kitaplarınızı açın."', 'Tırnak " "'],
      ['Satır sonunda kelime kısa çizgiyle bölünür.', 'Kısa çizgi -'],
      ['Ekleri göstermek için de kısa çizgi kullanılır: -lar, -ler', 'Ekler'],
      ['Üç nokta tamamlanmamış sözü gösterir: Bir varmış...', 'Üç nokta ...']
    ], ['Her işaretin ayrı bir görevi vardır.', 'İşaretler'])
  ],
  dene: DeneSecim(function (r) {
    const l = [['Bugün hava çok güzel', '.'], ['Nereye gidiyorsun', '?'], ['Ne güzel bir sürpriz', '!'],
      ['Kim geldi', '?'], ['Kitabımı masaya koydum', '.'], ['Aman dikkat et', '!'],
      ['Saat kaçta buluşacağız', '?'], ['Yarın tatile gidiyoruz', '.']];
    return r.shuffle(l).slice(0, 5).map(function (x) {
      const sec = ['.', '?', '!'];
      return { yonerge: 'Cümlenin sonuna hangi işaret gelmelidir?', soru: x[0] + ' ___', secenekler: sec, dogru: sec.indexOf(x[1]),
        ipucu: 'Soru soruyorsa ?, duygu bildiriyorsa ! konur.', tebrik: x[0] + x[1] };
    });
  })
});

konu({ id: 't4-6-1', sinif: 4, ders: 'tur', birim: 5, ad: 'Görsel okuma: tablo ve grafikler', cikti: 'T.4.6.1',
  bolumler: ['Tablolar', 'Grafikler', 'Yorumlama'],
  turler: ['goEnCok', 'goEnAz', 'goFark', 'goToplam'], bolumTur: [['goEnCok', 'goEnAz'], ['goFark'], ['goToplam', 'goKac']],
  sahneler: [
    sResim(0, 'Tablo okumak', [
      ['Merhaba! Tablolar bilgileri düzenli biçimde gösterir.', '📋', 'Tablo', 'Düzenli bilgi'],
      ['Satır ve sütunları dikkatle okumalıyız.', '➡️', 'Satır · sütun', 'Dikkatli oku'],
      ['Başlık, tablonun neyi anlattığını söyler.', '🏷️', 'Başlık', 'Ne anlatıyor?'],
      ['Tablodan bilgi çıkarmak önemli bir beceridir.', '🔎', 'Çıkarım', 'Bilgi bul']
    ], ['Tablolar bilgileri düzenli sunar.', 'Tablo']),
    sSira(1, 'Grafik çeşitleri', [
      ['Şekil grafiğinde bilgiler resimlerle gösterilir.', '🖼️', 'Şekil grafiği', 'Resimli'],
      ['Sütun grafiğinde yükseklik sayıyı gösterir.', '📊', 'Sütun grafiği', 'Yükseklik'],
      ['Nokta grafiğinde her nokta bir veriyi gösterir.', '🔵', 'Nokta grafiği', 'Noktalar'],
      ['Grafikler karşılaştırmayı kolaylaştırır.', '⚖️', 'Karşılaştır', 'Kolay görme']
    ], ['Grafikler veriyi görselleştirir.', 'Grafikler']),
    sKart(2, 'Nasıl yorumlarız?', [
      ['En büyük ve en küçük değerlere bakarız.', 'En çok · en az'],
      ['Değerler arasındaki farkı buluruz.', 'Fark'],
      ['Toplamı hesaplarız.', 'Toplam'],
      ['Sonuçtan çıkarım yapar, yorumlarız.', 'Yorum']
    ], ['Grafikten bilgi çıkarmayı öğreniriz.', 'Yorumlama'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const ad = ['Kitap', 'Dergi', 'Gazete', 'Hikâye'], v = ad.map(function () { return r.int(4, 30); });
      const toplam = v.reduce(function (a, b) { return a + b; }, 0);
      return { yonerge: 'Tabloyu oku ve hesapla.', soru: ad.map(function (a, i) { return a + ': ' + v[i]; }).join(' · ') + ' — Toplam kaç tanedir?',
        cevap: toplam, ipucu: 'Bütün değerleri topla.', tebrik: v.join(' + ') + ' = ' + toplam };
    });
  })
});

konu({ id: 't4-8-1', sinif: 4, ders: 'tur', birim: 7, ad: 'Metni özetleyelim, hak ve özgürlüklerimiz', cikti: 'T.4.8.1',
  bolumler: ['Özet çıkarma', 'Hak ve özgürlük', 'Metin türleri'],
  turler: ['tOzet', 'tHak', 'tBilgiTur'], bolumTur: [['tOzet'], ['tHak'], ['tBilgiTur', 'tOzet']],
  sahneler: [
    sResim(0, 'Özet çıkarma', [
      ['Merhaba! Özet, metnin en önemli bilgilerini kısaca anlatmaktır.', '📝', 'Özet', 'Kısaca'],
      ['Ana düşünceyi bulup kendi cümlelerimizle yazarız.', '💡', 'Ana düşünce', 'Kendi cümlen'],
      ['Ayrıntıları ve tekrarları çıkarırız.', '✂️', 'Çıkar', 'Ayrıntı yok'],
      ['Özet, metni okumayanın konuyu anlamasını sağlar.', '🙋', 'Anlaşılır', 'Net']
    ], ['Özet kısadır ama anlamı korur.', 'Özet']),
    sSira(1, 'Hak ve özgürlüklerimiz', [
      ['Her çocuğun eğitim hakkı vardır.', '🏫', 'Eğitim', 'Hak'],
      ['Düşüncemizi özgürce söyleyebiliriz.', '💭', 'Düşünce', 'Özgürlük'],
      ['Haklarımızı kullanırken başkalarına saygı göstermeliyiz.', '🤝', 'Saygı', 'Sınır'],
      ['Haklarımız kadar sorumluluklarımız da vardır.', '⚖️', 'Denge', 'Sorumluluk']
    ], ['Hak ve sorumluluk birlikte yürür.', 'Hak · sorumluluk']),
    sKart(2, 'Bilgilendirici metinler', [
      ['Duyuru bir haberi herkese bildirir.', 'Duyuru 📢'],
      ['Afiş görselle dikkat çeker.', 'Afiş 🖼️'],
      ['Davetiye bir etkinliğe çağırır.', 'Davetiye 💌'],
      ['Yönerge bir işin kurallarını anlatır.', 'Yönerge 📋']
    ], ['Bilgilendirici metinler bizi haberdar eder.', 'Metin türleri'])
  ],
  dene: DeneSecim(function (r) {
    return r.shuffle(OZET_METIN).slice(0, 5).map(function (x) {
      const sec = r.shuffle([x[1], x[2]]);
      return { yonerge: 'Bu metnin özeti hangisidir?', soru: x[0], secenekler: sec, dogru: sec.indexOf(x[1]), uzun: true,
        ipucu: 'Ana düşünceyi bul.', tebrik: 'Özet: ' + x[1] };
    });
  })
});
