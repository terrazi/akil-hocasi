package kopek.sohbet;

import java.io.IOException;
import java.util.Collections;
import java.util.List;

/** Telefondaki yerel yapay zekâ modeli. Uygulama gerçeğini (telefonun içinde çalışan model), sınamalar sahtesini verir. */
public interface Model {
  /** Model yazarken çağrılır: her yeni parçada o ana kadar yazılan metnin tamamı verilir (robot beklemeden konuşmaya başlasın diye). */
  interface Akis {
    void metin(String simdiyeKadar);
  }

  /**
   * Modelin yazdığı metni döndürür. sistem: robotun kişiliği ve belleği. gecmis: sırayla kişinin sözü, robotun cevabı,
   * kişinin sözü, … (çift sayıda; boş ya da null olabilir). kullanici: kişinin yeni sözü. akis: null olabilir.
   * Tek soyut yöntem budur: araya giren her sarmalayıcı geçmişi ve akışı aynen iletmek zorunda kalsın diye.
   */
  String uret(String sistem, List<String> gecmis, String kullanici, int enCokSozcuk, Akis akis) throws IOException;

  /**
   * Model görüntüye bakabiliyor mu (görsel bölümü yüklü mü). Varsayılanı yoktur: araya giren her sarmalayıcı bunu ve
   * {@link #uretGorsel} yöntemini açıkça iletmek zorunda kalsın diye.
   */
  boolean gorur();

  /**
   * Görüntüyle birlikte soru: model görüntüye (JPEG ya da PNG baytları) bakıp cevabı yazar. Görüntülü soru sohbet
   * geçmişini kullanmaz ve ona karışmaz. Göremeyen model IOException verir.
   */
  String uretGorsel(String sistem, String soru, byte[] goruntu, int enCokSozcuk, Akis akis) throws IOException;

  default String uret(String sistem, List<String> gecmis, String kullanici, int enCokSozcuk) throws IOException {
    return uret(sistem, gecmis, kullanici, enCokSozcuk, null);
  }

  default String uret(String sistem, String kullanici, int enCokSozcuk) throws IOException {
    return uret(sistem, Collections.<String>emptyList(), kullanici, enCokSozcuk, null);
  }

  /** Geçmişi ve yeni sözü tek metne dizer ("Kişi: … / Sen: …"); sohbet sırasını kendisi kuramayan sahte modeller için. */
  static String duz(List<String> gecmis, String kullanici) {
    StringBuilder b = new StringBuilder();
    if (gecmis != null) for (int i = 0; i < gecmis.size(); i++) b.append(i % 2 == 0 ? "Kişi: " : "Sen: ").append(gecmis.get(i)).append('\n');
    return b + "Kişi: " + kullanici;
  }

  /** Model şu an kullanılabilir mi (dosyası seçilmiş ve yüklenmiş mi). Değilse sohbet, model yokmuş gibi davranır. */
  default boolean hazir() {
    return true;
  }
}
