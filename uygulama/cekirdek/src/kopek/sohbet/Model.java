package kopek.sohbet;

import java.io.IOException;

/** Telefondaki yerel yapay zekâ modeli. Uygulama gerçeğini (telefonun içinde çalışan model), sınamalar sahtesini verir. */
public interface Model {
  /** sistem: robotun kişiliği ve belleği; kullanici: konuşma. Modelin yazdığı metni döndürür. */
  String uret(String sistem, String kullanici, int enCokSozcuk) throws IOException;

  /**
   * Geçmişiyle birlikte: gecmis sırayla kişinin sözü, robotun cevabı, kişinin sözü, … (çift sayıda); kullanici yeni söz.
   * Gerçek model her sözü kendi sırasında görür; bu varsayılan, geçmişi tek metne dizer (sınamalardaki sahte modeller için).
   */
  default String uret(String sistem, java.util.List<String> gecmis, String kullanici, int enCokSozcuk) throws IOException {
    StringBuilder b = new StringBuilder();
    for (int i = 0; i < gecmis.size(); i++) b.append(i % 2 == 0 ? "Kişi: " : "Sen: ").append(gecmis.get(i)).append('\n');
    return uret(sistem, b + "Kişi: " + kullanici, enCokSozcuk);
  }

  /** Model şu an kullanılabilir mi (dosyası seçilmiş ve yüklenmiş mi). Değilse sohbet, model yokmuş gibi davranır. */
  default boolean hazir() {
    return true;
  }
}
