package kopek.ag;

import java.io.IOException;

/** Göz kartı (ESP32-CAM): fotoğraf, flaş ve canlı yayın adresi. */
public final class Goz extends Kart {
  public Goz(String adres, AgBaglayici ag) {
    super(adres, ag);
  }

  /** Tek kare JPEG. */
  public byte[] foto(boolean flasli) throws IOException {
    return alHam(flasli ? "/foto?flas=1" : "/foto");
  }

  /** yuzde 0-100; ms 0 ise ayardaki süre sınırı kadar açık kalır. */
  public void flas(int yuzde, int ms) throws IOException {
    al("/api/flas?duzey=" + yuzde + (ms > 0 ? "&ms=" + ms : ""));
  }

  /** Canlı yayının adresi ("sunucu:kapı"); kapı kartın durumundan okunur. */
  public String yayinAdresi() throws IOException {
    return sunucu + ":" + Json.tam(durum(), "kamera.akisKapisi", 81);
  }
}
