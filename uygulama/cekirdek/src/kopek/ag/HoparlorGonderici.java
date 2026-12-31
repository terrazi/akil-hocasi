package kopek.ag;

import java.io.Closeable;
import java.io.IOException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

/**
 * Telefonda üretilen konuşmayı robotun hoparlörüne yollar (16 kHz, 16 bit, tek kanal).
 * Ses gerçek hızında, 20 ms'lik paketlerle gider; robotun 2 saniyelik tamponu taşmaz.
 */
public final class HoparlorGonderici implements Closeable {
  public interface Dinleyici {
    void sozBitti(long kimlik);
  }

  private static final class Soz {
    final long kimlik;
    final short[] ses;

    Soz(long kimlik, short[] ses) {
      this.kimlik = kimlik;
      this.ses = ses;
    }
  }

  private static final int ORNEK = 320, ON_MS = 140;  // robotta hep ~140 ms ses beklesin: ağ gecikmesi duyulmaz
  private final Govde govde;
  private final DatagramSocket soket;
  private final InetAddress hedef;
  private final LinkedBlockingQueue<Soz> kuyruk = new LinkedBlockingQueue<>();
  private final Thread is;
  private final Dinleyici dinleyici;
  private volatile boolean calis = true, kes = false, konusuyor = false;
  private long sonKimlik;

  public HoparlorGonderici(Govde govde, AgBaglayici ag, Dinleyici dinleyici) throws IOException {
    this.govde = govde;
    this.dinleyici = dinleyici;
    soket = new DatagramSocket();
    if (ag != null) ag.bagla(soket);
    hedef = InetAddress.getByName(govde.sunucu);
    is = new Thread(this::dongu, "kopek-hoparlor");
    is.setDaemon(true);
    is.start();
  }

  /** Konuşmayı sıraya koyar; oncekiniKes true ise çalan ve bekleyen sözler atılır. Söze verilen kimliği döndürür. */
  public synchronized long soyle(short[] ses, boolean oncekiniKes) {
    if (oncekiniKes) {
      kuyruk.clear();
      kes = true;
    }
    long k = ++sonKimlik;
    kuyruk.add(new Soz(k, ses));
    return k;
  }

  /** Robotu hemen susturur. */
  public synchronized void sus() {
    kuyruk.clear();
    kes = true;
    try {
      govde.sesiKes();
    } catch (IOException e) {
      // ulaşılamıyorsa zaten ses de gitmiyordur
    }
  }

  public boolean konusuyor() {
    return konusuyor || !kuyruk.isEmpty();
  }

  private void dongu() {
    byte[] b = new byte[8 + ORNEK * 2];
    int sira = 0;
    while (calis) {
      Soz s;
      try {
        s = kuyruk.poll(200, TimeUnit.MILLISECONDS);
      } catch (InterruptedException e) {
        return;
      }
      if (s == null) continue;
      kes = false;
      konusuyor = true;
      long bas = System.nanoTime();
      int paket = (s.ses.length + ORNEK - 1) / ORNEK;
      for (int p = 0; p < paket && calis && !kes; p++) {
        int ilk = p * ORNEK, adet = Math.min(ORNEK, s.ses.length - ilk);
        b[0] = 'K';
        b[1] = 'H';
        b[2] = (byte) (p == 0 ? 1 : 0);  // ilk pakette robot bekleyen eski sesi atar
        b[3] = 0;
        b[4] = (byte) sira;
        b[5] = (byte) (sira >> 8);
        b[6] = (byte) adet;
        b[7] = (byte) (adet >> 8);
        sira = (sira + 1) & 0xFFFF;
        for (int k = 0; k < adet; k++) {
          short v = s.ses[ilk + k];
          b[8 + 2 * k] = (byte) v;
          b[9 + 2 * k] = (byte) (v >> 8);
        }
        try {
          soket.send(new DatagramPacket(b, 8 + adet * 2, hedef, Govde.KAPI_HOPARLOR));
        } catch (IOException e) {
          break;  // ağ gitti: bu sözü bırak
        }
        // (p+1) paket gitti; gerçek zamanın ON_MS ilerisinde kal
        long hedefNs = bas + (long) (p + 1) * 20_000_000L - ON_MS * 1_000_000L;
        long bekleNs = hedefNs - System.nanoTime();
        if (bekleNs > 0) {
          try {
            TimeUnit.NANOSECONDS.sleep(bekleNs);
          } catch (InterruptedException e) {
            return;
          }
        }
      }
      if (!kes && calis) {  // son paketlerin çalınmasını bekle
        long kalanNs = bas + (long) paket * 20_000_000L + 100_000_000L - System.nanoTime();
        while (kalanNs > 0 && !kes && calis) {
          try {
            TimeUnit.NANOSECONDS.sleep(Math.min(kalanNs, 20_000_000L));
          } catch (InterruptedException e) {
            return;
          }
          kalanNs = bas + (long) paket * 20_000_000L + 100_000_000L - System.nanoTime();
        }
      }
      konusuyor = false;
      if (dinleyici != null && !kes) dinleyici.sozBitti(s.kimlik);
    }
  }

  @Override
  public void close() {
    calis = false;
    kes = true;
    is.interrupt();
    soket.close();
  }
}
