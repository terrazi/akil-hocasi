package kopek.ag;

import java.io.BufferedInputStream;
import java.io.Closeable;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.charset.StandardCharsets;

/** Göz kartının canlı yayınını okur ve her kareyi (JPEG) dinleyiciye verir. Bağlantı koparsa kendisi yeniden bağlanır. */
public final class MjpegOkuyucu implements Closeable {
  public interface Dinleyici {
    void kare(byte[] jpeg);

    /** bagli false: yayın koptu, yeniden deneniyor. */
    void durum(boolean bagli);
  }

  private final String sunucu;
  private final int kapi;
  private final AgBaglayici ag;
  private final Dinleyici dinleyici;
  private final Thread is;
  private volatile boolean calis = true;
  private volatile Socket soket;
  private volatile long kareSayisi;

  /** adres: Goz.yayinAdresi() ("sunucu:kapı"). */
  public MjpegOkuyucu(String adres, AgBaglayici ag, Dinleyici dinleyici) {
    int k = adres.lastIndexOf(':');
    sunucu = k > 0 ? adres.substring(0, k) : adres;
    kapi = k > 0 ? Integer.parseInt(adres.substring(k + 1)) : 81;
    this.ag = ag != null ? ag : new AgBaglayici();
    this.dinleyici = dinleyici;
    is = new Thread(this::dongu, "kopek-kamera");
    is.setDaemon(true);
    is.start();
  }

  public long kareSayisi() {
    return kareSayisi;
  }

  private static String satir(InputStream in) throws IOException {
    StringBuilder b = new StringBuilder();
    for (int c; (c = in.read()) >= 0; ) {
      if (c == '\n') return b.toString();
      if (c != '\r') b.append((char) c);
      if (b.length() > 512) throw new IOException("başlık satırı çok uzun");
    }
    throw new IOException("yayın kapandı");
  }

  private void oku() throws IOException {
    Socket s = new Socket();
    soket = s;
    try {
      ag.bagla(s);
      s.connect(new InetSocketAddress(sunucu, kapi), 2500);
      s.setSoTimeout(5000);  // 5 sn kare gelmezse kopmuş say
      s.getOutputStream().write(("GET /stream HTTP/1.1\r\nHost: " + sunucu + "\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
      InputStream in = new BufferedInputStream(s.getInputStream(), 65536);
      if (!satir(in).contains(" 200")) throw new IOException("yayın açılamadı");
      while (!satir(in).isEmpty()) {
        // cevap başlıklarını geç
      }
      dinleyici.durum(true);
      while (calis) {
        int uzunluk = -1;
        boolean basladi = false;
        for (;;) {  // parça başlıkları: sınır satırı, Content-Length, boş satır
          String l = satir(in);
          if (l.isEmpty()) {
            if (basladi) break;
            continue;
          }
          basladi = true;
          if (l.regionMatches(true, 0, "Content-Length:", 0, 15)) uzunluk = Integer.parseInt(l.substring(15).trim());
        }
        if (uzunluk <= 0 || uzunluk > 4 * 1024 * 1024) throw new IOException("kare boyu geçersiz");
        byte[] kare = new byte[uzunluk];
        int n = 0;
        while (n < uzunluk) {
          int r = in.read(kare, n, uzunluk - n);
          if (r < 0) throw new IOException("yayın kapandı");
          n += r;
        }
        kareSayisi++;
        dinleyici.kare(kare);
      }
    } finally {
      try {
        s.close();
      } catch (IOException ignore) {
        // kapanırken hata önemsiz
      }
    }
  }

  private void dongu() {
    int bekleme = 500;
    while (calis) {
      long bas = System.currentTimeMillis();
      try {
        oku();
      } catch (IOException | RuntimeException e) {
        // aşağıda yeniden denenir
      }
      if (!calis) break;
      dinleyici.durum(false);
      bekleme = System.currentTimeMillis() - bas > 5000 ? 500 : Math.min(bekleme * 2, 4000);  // uzun süre çalıştıysa hemen dene
      try {
        Thread.sleep(bekleme);
      } catch (InterruptedException e) {
        return;
      }
    }
  }

  @Override
  public void close() {
    calis = false;
    Socket s = soket;
    if (s != null) {
      try {
        s.close();
      } catch (IOException ignore) {
        // kapanırken hata önemsiz
      }
    }
    is.interrupt();
  }
}
