package kopek.sohbet;

import java.io.IOException;

/** Telefondaki yerel yapay zekâ modeli. Uygulama gerçeğini (telefonun içinde çalışan model), sınamalar sahtesini verir. */
public interface Model {
  /** sistem: robotun kişiliği ve belleği; kullanici: konuşma. Modelin yazdığı metni döndürür. */
  String uret(String sistem, String kullanici, int enCokSozcuk) throws IOException;

  /** Model şu an kullanılabilir mi (dosyası seçilmiş ve yüklenmiş mi). Değilse sohbet, model yokmuş gibi davranır. */
  default boolean hazir() {
    return true;
  }
}
