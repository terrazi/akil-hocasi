package kopek.sohbet;

import java.io.IOException;

/** Telefondaki yerel yapay zekâ modeli. Uygulama gerçeğini (telefonun içinde çalışan model), sınamalar sahtesini verir. */
public interface Model {
  /** sistem: robotun kişiliği ve belleği; kullanici: konuşma. Modelin yazdığı metni döndürür. */
  String uret(String sistem, String kullanici, int enCokSozcuk) throws IOException;
}
