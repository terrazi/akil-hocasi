package tr.kopek.robot;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkRequest;
import java.io.IOException;
import java.net.DatagramSocket;
import java.net.HttpURLConnection;
import java.net.Socket;
import java.net.URL;
import kopek.ag.AgBaglayici;

/**
 * Bağlantıları Wi-Fi ağına bağlar. Telefon robotun kendi ağına (internetsiz) bağlıyken Android
 * istekleri mobil veriye yollamaya çalışır; bu sınıf onları Wi-Fi'da tutar.
 */
final class WifiBaglayici extends AgBaglayici {
  private volatile Network wifi;

  WifiBaglayici(Context c) {
    try {
      ConnectivityManager cm = (ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
      NetworkRequest istek = new NetworkRequest.Builder().addTransportType(NetworkCapabilities.TRANSPORT_WIFI)
          .removeCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET).build();
      cm.registerNetworkCallback(istek, new ConnectivityManager.NetworkCallback() {
        @Override
        public void onAvailable(Network n) {
          wifi = n;
        }

        @Override
        public void onLost(Network n) {
          if (n.equals(wifi)) wifi = null;
        }
      });
    } catch (RuntimeException e) {
      // izin ya da hizmet yoksa varsayılan ağ kullanılır
    }
  }

  boolean wifiVar() {
    return wifi != null;
  }

  @Override
  public HttpURLConnection ac(URL u) throws IOException {
    Network n = wifi;
    return (HttpURLConnection) (n != null ? n.openConnection(u) : u.openConnection());
  }

  @Override
  public void bagla(DatagramSocket s) throws IOException {
    Network n = wifi;
    if (n != null) n.bindSocket(s);
  }

  @Override
  public void bagla(Socket s) throws IOException {
    Network n = wifi;
    if (n != null) n.bindSocket(s);
  }
}
