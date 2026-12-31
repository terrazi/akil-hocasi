package kopek.ag;

import java.io.IOException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetSocketAddress;
import java.net.SocketTimeoutException;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

/** Ağdaki robotu bulur: kartlar 2 saniyede bir "KOPEK1 govde|goz <adres> <sürüm> [ad]" duyurusu yayınlar. */
public final class Kesif {
  public static final class Bulunan {
    public final String tur, adres, surum, ad;

    Bulunan(String tur, String adres, String surum, String ad) {
      this.tur = tur;
      this.adres = adres;
      this.surum = surum;
      this.ad = ad;
    }
  }

  /** Duyuru metnini çözer; tanımıyorsa null. */
  public static Bulunan coz(String duyuru) {
    String[] p = duyuru.trim().split(" ", 5);
    if (p.length < 4 || !p[0].equals("KOPEK1") || !(p[1].equals("govde") || p[1].equals("goz"))) return null;
    return new Bulunan(p[1], p[2], p[3], p.length > 4 ? p[4] : "");
  }

  /** sureMs boyunca dinler; tür → bulunan kart. Gövde bulununca erken döner (göz için kısa bir süre daha bekler). */
  public static Map<String, Bulunan> ara(int sureMs, AgBaglayici ag) throws IOException {
    Map<String, Bulunan> c = new LinkedHashMap<>();
    DatagramSocket s = new DatagramSocket(null);
    try {
      s.setReuseAddress(true);
      s.setBroadcast(true);
      s.bind(new InetSocketAddress(Govde.KAPI_DUYURU));
      if (ag != null) ag.bagla(s);
      long bitis = System.currentTimeMillis() + sureMs;
      byte[] b = new byte[256];
      while (System.currentTimeMillis() < bitis) {
        s.setSoTimeout((int) Math.max(1, bitis - System.currentTimeMillis()));
        DatagramPacket p = new DatagramPacket(b, b.length);
        try {
          s.receive(p);
        } catch (SocketTimeoutException e) {
          break;
        }
        Bulunan x = coz(new String(p.getData(), 0, p.getLength(), StandardCharsets.UTF_8));
        if (x == null) continue;
        if (!c.containsKey(x.tur) && x.tur.equals("govde")) bitis = Math.min(bitis, System.currentTimeMillis() + 2500);
        c.put(x.tur, x);
        if (c.size() == 2) break;
      }
    } finally {
      s.close();
    }
    return c;
  }
}
