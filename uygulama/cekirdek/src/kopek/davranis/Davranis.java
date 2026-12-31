package kopek.davranis;

import java.io.IOException;
import java.util.Random;
import kopek.ag.Govde;

/**
 * Robotun hâli: dinliyor, düşünüyor, konuşuyor, boşta, uykuda. Lambaları buna göre yakar
 * (dinlerken sarı sürekli, kulaklıktan konuşurken sarı yanıp söner), boştayken arada bakınır ya da
 * havlar, uzun süre ilgilenilmezse uyur. tik() çeyrek saniyede bir çağrılır.
 */
public final class Davranis {
  public enum Durum { BOSTA, DINLIYOR, DUSUNUYOR, KONUSUYOR, UYKUDA }

  private final Govde govde;
  private final Tercihler t;
  private final Random rastgele;
  private Durum durum = Durum.BOSTA;
  private boolean robotHoparlorunden = false, lambaAcik = false;
  private long sonIsik = 0, sonEtkinlik, sonrakiCanlilik = 0;
  private int hata = 0;
  private String sonCanlilik = "";

  public Davranis(Govde govde, Tercihler t, Random rastgele, long simdiMs) {
    this.govde = govde;
    this.t = t;
    this.rastgele = rastgele;
    sonEtkinlik = simdiMs;
  }

  public synchronized Durum durum() {
    return durum;
  }

  public synchronized String sonCanlilik() {
    return sonCanlilik;
  }

  /** Robota ulaşılamayan çağrı sayısı (ekranda bağlantı uyarısı için). */
  public synchronized int hataSayisi() {
    return hata;
  }

  private interface Is {
    void yap() throws IOException;
  }

  private void dene(Is is) {
    try {
      is.yap();
    } catch (IOException e) {
      hata++;  // robot o an yok; davranış döngüsü durmaz
    }
  }

  /** Telefon robota bağlandı. */
  public synchronized void baglandi(long simdiMs) {
    sonEtkinlik = simdiMs;
    sonrakiCanlilik = 0;
    durum = Durum.BOSTA;
    if (t.acik("davranis.selamlama")) dene(() -> govde.hareket("sevin"));
  }

  /** Kullanıcı bir şey söyledi ya da ekrandan komut verdi: uyku sayacı sıfırlanır, uyuyorsa uyanır. */
  public synchronized void etkinlik(long simdiMs) {
    sonEtkinlik = simdiMs;
    sonrakiCanlilik = 0;
    if (durum == Durum.UYKUDA) {
      durum = Durum.BOSTA;
      dene(() -> govde.hareket("uyan"));
    }
  }

  private void gec(Durum yeni, long simdiMs) {
    if (durum == Durum.UYKUDA && yeni != Durum.BOSTA) etkinlik(simdiMs);
    if (lambaAcik) {  // önceki hâlin lambası kalmasın
      lambaAcik = false;
      dene(() -> govde.isik("otomatik", 100));
    }
    durum = yeni;
    sonIsik = 0;  // lamba hemen güncellensin
    tik(simdiMs, true);
  }

  public synchronized void dinlemeBasladi(long simdiMs) {
    gec(Durum.DINLIYOR, simdiMs);
  }

  public synchronized void dusunmeBasladi(long simdiMs) {
    gec(Durum.DUSUNUYOR, simdiMs);
  }

  /** robotHoparlorunden true ise sarı lamba kendiliğinden yanıp söner; değilse telefon bildirir. */
  public synchronized void konusmaBasladi(boolean robotHoparlorunden, long simdiMs) {
    this.robotHoparlorunden = robotHoparlorunden;
    sonEtkinlik = simdiMs;
    gec(Durum.KONUSUYOR, simdiMs);
  }

  /** Dinleme, düşünme ya da konuşma bitti. */
  public synchronized void bosta(long simdiMs) {
    if (durum != Durum.UYKUDA) gec(Durum.BOSTA, simdiMs);
  }

  /** robotMesgul: robot o an yürüyor ya da bir hareket yapıyor (boşta canlılık araya girmesin). */
  public synchronized void tik(long simdiMs, boolean robotMesgul) {
    // lambalar: robot bildirimi 2,5 sn geçerli sayar; saniyede bir yinelenir
    if (durum == Durum.DINLIYOR || (durum == Durum.KONUSUYOR && !robotHoparlorunden)) {
      if (simdiMs - sonIsik >= 1000) {
        sonIsik = simdiMs;
        lambaAcik = true;
        final String kip = durum == Durum.DINLIYOR ? "dinle" : "konus";
        dene(() -> govde.isik(kip, 2500));
      }
    } else if (lambaAcik) {
      lambaAcik = false;
      dene(() -> govde.isik("otomatik", 100));
    }
    if (durum != Durum.BOSTA) return;
    int uykuDk = t.al("davranis.uykuDk");
    if (uykuDk > 0 && simdiMs - sonEtkinlik > uykuDk * 60000L && !robotMesgul) {
      durum = Durum.UYKUDA;
      sonCanlilik = "uyu";
      dene(govde::uyut);
      return;
    }
    int canlilik = t.al("davranis.canlilik");
    if (canlilik == 0) return;
    if (sonrakiCanlilik == 0) {
      int enAz = canlilik == 1 ? 60 : 20, enCok = canlilik == 1 ? 180 : 60;
      sonrakiCanlilik = simdiMs + 1000L * (enAz + rastgele.nextInt(enCok - enAz + 1));
      return;
    }
    if (simdiMs < sonrakiCanlilik || robotMesgul) return;
    sonrakiCanlilik = 0;
    int zar = rastgele.nextInt(100);
    final String hareket;
    if (zar < 30 && t.acik("kopek.aradaHav")) hareket = "havla";
    else if (zar >= 30 && zar < 45 && t.acik("kopek.aradaUluma")) hareket = "ulu";
    else hareket = zar % 2 == 0 ? "merak" : "etraf";
    sonCanlilik = hareket;
    dene(() -> govde.hareket(hareket));
  }
}
