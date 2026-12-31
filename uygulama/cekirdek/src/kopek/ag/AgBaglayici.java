package kopek.ag;

import java.io.IOException;
import java.net.DatagramSocket;
import java.net.HttpURLConnection;
import java.net.Socket;
import java.net.URL;

/**
 * Bağlantıların hangi ağ üzerinden kurulacağını belirler. Telefon robotun kendi ağına (internetsiz)
 * bağlıyken Android trafiği mobil veriye kaçırmasın diye uygulama bunu Wi-Fi ağına bağlayan bir
 * sürümle değiştirir; bilgisayardaki sınamalarda varsayılan yeterlidir.
 */
public class AgBaglayici {
  public HttpURLConnection ac(URL u) throws IOException {
    return (HttpURLConnection) u.openConnection();
  }

  public void bagla(DatagramSocket s) throws IOException {}

  public void bagla(Socket s) throws IOException {}
}
