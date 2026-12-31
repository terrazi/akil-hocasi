package kopek.ag;

import java.io.Closeable;
import java.io.IOException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.SocketTimeoutException;

/**
 * Robotun iki mikrofonundan gelen sesi alır (16 kHz, 16 bit, sol ve sağ kulak ayrı).
 * Kaybolan paketlerin yerine sessizlik koyar; akış kesilirse robota yeniden "aç" der.
 */
public final class MikAlici implements Closeable {
  public interface Dinleyici {
    /** 20 ms'lik ses (320 örnek). hoparlorCaliyor: robot o an ses çıkarıyor (yankı); motorCalisiyor: tekerlek gürültüsü var. */
    void ses(short[] sol, short[] sag, boolean hoparlorCaliyor, boolean motorCalisiyor);
  }

  private final Govde govde;
  private final Dinleyici dinleyici;
  private final DatagramSocket soket;
  private final Thread is;
  private volatile boolean calis = true;
  private volatile long alinan, kayip;

  public MikAlici(Govde govde, AgBaglayici ag, Dinleyici dinleyici) throws IOException {
    this.govde = govde;
    this.dinleyici = dinleyici;
    soket = new DatagramSocket();  // boş bir kapı; robota bu kapı bildirilir
    if (ag != null) ag.bagla(soket);
    soket.setSoTimeout(1000);
    is = new Thread(this::dongu, "kopek-mikrofon");
    is.setDaemon(true);
    is.start();
  }

  public long alinanPaket() {
    return alinan;
  }

  public long kayipPaket() {
    return kayip;
  }

  private void dongu() {
    byte[] b = new byte[2048];
    short[] sol = new short[320], sag = new short[320];
    int sonSira = -1;
    long sonIstek = 0;
    while (calis) {
      long simdi = System.currentTimeMillis();
      if (simdi - sonIstek > 4000) {  // robot 15 sn istek görmezse akışı keser: düzenli yinele
        sonIstek = simdi;
        try {
          govde.mikrofon(true, soket.getLocalPort());
        } catch (IOException e) {
          // robot şu an yok: bir sonraki turda yeniden denenir
        }
      }
      DatagramPacket p = new DatagramPacket(b, b.length);
      try {
        soket.receive(p);
      } catch (SocketTimeoutException e) {
        sonIstek = 0;  // ses gelmiyor: hemen yeniden iste
        sonSira = -1;
        continue;
      } catch (IOException e) {
        if (calis) bekle(200);
        continue;
      }
      int n = p.getLength();
      if (n < 8 || b[0] != 'K' || b[1] != 'M' || b[3] != 2) continue;
      int adet = (b[6] & 0xFF) | ((b[7] & 0xFF) << 8);
      if (adet != 320 || n < 8 + adet * 4) continue;
      int sira = (b[4] & 0xFF) | ((b[5] & 0xFF) << 8);
      boolean hop = (b[2] & 1) != 0, motor = (b[2] & 2) != 0;
      if (sonSira >= 0) {
        int fark = (sira - sonSira) & 0xFFFF;
        if (fark == 0 || fark > 0x8000) continue;  // yinelenen ya da geç kalan paket
        if (fark > 1 && fark <= 10) {  // kısa kayıp: sessizlikle doldur, zaman kaymasın
          java.util.Arrays.fill(sol, (short) 0);
          java.util.Arrays.fill(sag, (short) 0);
          for (int k = 1; k < fark; k++) {
            kayip++;
            dinleyici.ses(sol, sag, hop, motor);
          }
        }
      }
      sonSira = sira;
      for (int k = 0; k < 320; k++) {
        int o = 8 + k * 4;
        sol[k] = (short) ((b[o] & 0xFF) | (b[o + 1] << 8));
        sag[k] = (short) ((b[o + 2] & 0xFF) | (b[o + 3] << 8));
      }
      alinan++;
      dinleyici.ses(sol, sag, hop, motor);
    }
  }

  private static void bekle(int ms) {
    try {
      Thread.sleep(ms);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    }
  }

  @Override
  public void close() {
    calis = false;
    soket.close();
    try {
      is.join(1500);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    }
    try {
      govde.mikrofon(false, 0);
    } catch (IOException e) {
      // robot zaten gitmiş olabilir; akış 15 sn'de kendiliğinden kesilir
    }
  }
}
