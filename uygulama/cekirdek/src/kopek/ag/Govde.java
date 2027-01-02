package kopek.ag;

import java.io.Closeable;
import java.io.IOException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.nio.charset.StandardCharsets;
import java.util.Map;

/**
 * Gövde kartı: sürüş, baş ve kollar, hazır hareketler, sesler, lambalar.
 * Sık yinelenen komutlar (sürüş, servo) hızlı kapıdan (UDP 5001) gider; cevap beklenmez, bağlantı kurulmaz.
 */
public final class Govde extends Kart implements Closeable {
  public static final int KAPI_DUYURU = 5000, KAPI_KOMUT = 5001, KAPI_MIKROFON = 5005, KAPI_HOPARLOR = 5006;

  private DatagramSocket soket;
  private InetAddress hedef;
  private volatile long sonHizliDur = 0;

  public Govde(String adres, AgBaglayici ag) {
    super(adres, ag);
  }

  private synchronized void hizli(String url) throws IOException {
    if (soket == null || soket.isClosed()) {
      soket = new DatagramSocket();
      ag.bagla(soket);
      hedef = InetAddress.getByName(sunucu);
    }
    byte[] b = url.getBytes(StandardCharsets.UTF_8);
    soket.send(new DatagramPacket(b, b.length, hedef, KAPI_KOMUT));
  }

  /** sol/sag: -100..100 (artı ileri). ms dolunca robot kendiliğinden durur; kesintisiz sürüş için 250 ms'de bir yinelenir. */
  public void sur(int sol, int sag, int ms) throws IOException {
    hizli("/api/sur?sol=" + sol + "&sag=" + sag + "&ms=" + ms);
  }

  /** Tekerlekleri anında durdurur; hepsi true ise hareketi ve sesi de keser. Paket kaybına karşı iki kez gönderilir. */
  public void dur(boolean hepsi) throws IOException {
    String u = hepsi ? "/api/dur?hepsi=1" : "/api/dur";
    hizli(u);
    hizli(u);
    sonHizliDur = System.nanoTime();
  }

  /**
   * Hızlı kapıdan giden "dur" ile hemen ardından HTTP'den giden komut ayrı yollardan gider; robota ters sırayla
   * varırlarsa "dur" yeni komutu da keser. Bu yüzden "dur"dan sonraki ilk HTTP isteği 40 ms bekletilir.
   */
  @Override
  public byte[] alHam(String yol) throws IOException {
    long gecenMs = (System.nanoTime() - sonHizliDur) / 1_000_000L;
    if (sonHizliDur != 0 && gecenMs >= 0 && gecenMs < 40) {
      try {
        Thread.sleep(40 - gecenMs);
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
      }
    }
    return super.alHam(yol);
  }

  /** Artı derece sağa. Dönüşün süreceği süreyi (ms) döndürür. */
  public int don(int derece) throws IOException {
    return Json.tam(donCevap(derece), "ms", 0);
  }

  /** Dönüş isteğinin cevabı: "ms" dönüş süresi; dönülecek taraf doluysa "ms" 0 olur ve "engel" alanı nedeni verir. */
  public Map<String, Object> donCevap(int derece) throws IOException {
    return al("/api/don?derece=" + derece);
  }

  /** Açı vermek istemediğiniz eklem için Double.NaN verin. hiz 0 ise ayardaki hız kullanılır. */
  public void servo(double pan, double tilt, double solKol, double sagKol, int hiz) throws IOException {
    StringBuilder u = new StringBuilder("/api/servo?");
    String[] ad = {"pan", "tilt", "solkol", "sagkol"};
    double[] v = {pan, tilt, solKol, sagKol};
    for (int i = 0; i < 4; i++)
      if (!Double.isNaN(v[i])) u.append(ad[i]).append('=').append(Math.round(v[i] * 10) / 10.0).append('&');
    if (hiz > 0) u.append("hiz=").append(hiz).append('&');
    hizli(u.substring(0, u.length() - 1));
  }

  public void hareket(String ad) throws IOException {
    al("/api/hareket?ad=" + kodla(ad));
  }

  /** tur: hav, mutlu, uluma, inilti, hirla, bip. */
  public void ses(String tur, int adet) throws IOException {
    al("/api/ses?tur=" + kodla(tur) + "&adet=" + adet);
  }

  public void sesiKes() throws IOException {
    hizli("/api/ses?dur=1");
  }

  /** kip: konus (sarı yanıp söner), dinle (sarı sürekli), otomatik, kos, yanson, sabit, acilis, kapanis. */
  public void isik(String kip, int ms) throws IOException {
    hizli("/api/isik?kip=" + kip + "&ms=" + ms);
  }

  /** Lambaları tek tek yakmak için: maske 1 kırmızı, 2 sarı, 4 yeşil (toplanabilir). Cevabı bekler. */
  public void isik(String kip, int maske, int ms) throws IOException {
    al("/api/isik?kip=" + kip + "&maske=" + maske + "&ms=" + ms);
  }

  /** Robotun mikrofonlarını bu telefonun verilen kapısına yollamaya başlatır ya da durdurur. */
  public void mikrofon(boolean ac, int kapi) throws IOException {
    al(ac ? "/api/mik?ac=1&kapi=" + kapi : "/api/mik?ac=0");
  }

  public void uyut() throws IOException {
    al("/api/kapan");
  }

  /** Göz kartının adresi ("sunucu[:kapı]"); gövde henüz görmediyse boş metin. */
  public String gozAdresi() throws IOException {
    return Json.metin(durum(), "goz.ip", "");
  }

  public Map<String, Object> wifi() throws IOException {
    return al("/api/wifi");
  }

  public void wifiKaydet(int sira, String agAdi, String sifre) throws IOException {
    al("/api/wifi?sira=" + sira + "&ssid=" + kodla(agAdi) + "&sifre=" + kodla(sifre));
  }

  @Override
  public synchronized void close() {
    if (soket != null) soket.close();
  }
}
