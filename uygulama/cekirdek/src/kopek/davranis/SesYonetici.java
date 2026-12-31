package kopek.davranis;

/**
 * Ses giriş ve çıkış kanallarını seçer ve yankıyı önler: robot kendi hoparlöründen konuşurken
 * robotun mikrofonlarından geleni komut saymaz (yoksa kendi sesini komut sanar).
 */
public final class SesYonetici {
  private static final int KUYRUK_MS = 400;  // konuşma bittikten sonra hoparlörün susmasını bekleme payı
  private final Tercihler t;
  private volatile long robotSustu = 0;
  private volatile boolean robotKonusuyor = false;
  private String sonCumle = "";
  private long sonCumleZamani = 0;
  private int sonKaynak = -1;

  public SesYonetici(Tercihler t) {
    this.t = t;
  }

  public boolean cikisKulaklik() {
    return t.al("ses.cikis") != Tercihler.ROBOT;
  }

  public boolean cikisRobot() {
    return t.al("ses.cikis") != Tercihler.KULAKLIK;
  }

  public boolean girisKulaklik() {
    return t.al("ses.giris") != Tercihler.ROBOT;
  }

  public boolean girisRobot() {
    return t.al("ses.giris") != Tercihler.KULAKLIK;
  }

  /** Uygulama robot hoparlörüne ses yollamaya başlayınca ve bitince bildirir. */
  public void robotKonusuyor(boolean konusuyor, long simdiMs) {
    if (robotKonusuyor && !konusuyor) robotSustu = simdiMs;
    robotKonusuyor = konusuyor;
  }

  /** Robot mikrofonundan gelen 20 ms'lik ses konuşma tanımaya verilsin mi? */
  public boolean robotMikrofonuKabul(boolean hoparlorCaliyor, long simdiMs) {
    if (!girisRobot()) return false;
    if (hoparlorCaliyor) {  // köpek sesi gibi robotun kendi ürettiği sesler de buraya düşer
      robotSustu = simdiMs;
      return false;
    }
    return !robotKonusuyor && simdiMs - robotSustu >= KUYRUK_MS;
  }

  /**
   * İki giriş birden açıkken aynı cümle hem kulaklıktan hem robottan tanınabilir; ikincisi yok sayılır.
   * kaynak: Tercihler.KULAKLIK ya da Tercihler.ROBOT.
   */
  public synchronized boolean cumleKabul(int kaynak, String cumle, long simdiMs) {
    boolean ayni = kaynak != sonKaynak && simdiMs - sonCumleZamani < 2500 && cumle.equals(sonCumle);
    if (!ayni) {
      sonCumle = cumle;
      sonCumleZamani = simdiMs;
      sonKaynak = kaynak;
    }
    return !ayni;
  }
}
