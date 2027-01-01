package kopek.komut;

import java.io.Closeable;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Timer;
import java.util.TimerTask;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import kopek.ag.Govde;
import kopek.ag.Goz;
import kopek.ag.Json;
import kopek.davranis.Tercihler;

/**
 * Anlaşılan komutları robotun ve telefonun işlerine çevirir ve sırayla yürütür.
 * "Dur" her zaman önceliklidir: sıradaki her şeyi siler, tekerlekleri ve sesi anında keser.
 */
public final class Eylemci implements Closeable {
  /** Telefonun yaptığı işler; uygulama gerçeğini, sınamalar sahtesini verir. */
  public interface Telefon {
    void soyle(String metin);

    void sus();

    void fotoKaydet(byte[] jpeg);

    void kamera(boolean ac);

    /** true: cevaplar robotun hoparlöründen de duyulur; false: yalnız kulaklık. */
    void sesliMod(boolean hoparlor);

    void nobet(boolean ac);

    void baglantiyiKes();

    /** Hazır komutlarla anlaşılamayan cümle (yapay zekâ modeline gider). */
    void modeleSor(String cumle);
  }

  public static final class Karar {
    /** Otomatik, Sorar, Hazır yanıt, Model ya da öğretme sonucu (Öğrenildi, Reddedildi…). */
    public final String tur;
    public final List<Cozucu.Komut> komutlar;

    Karar(String tur, List<Cozucu.Komut> komutlar) {
      this.tur = tur;
      this.komutlar = komutlar;
    }
  }

  private static final class Iptal extends Exception {
    private static final long serialVersionUID = 1L;
  }

  private final Govde govde;
  private final Telefon tel;
  private final Ogrenme ogrenme;
  private final Tercihler t;
  private final LinkedBlockingQueue<Cozucu.Komut> kuyruk = new LinkedBlockingQueue<>();
  private final Thread is;
  private final Timer saat = new Timer("kopek-zamanlayici", true);
  private volatile boolean calis = true, duraklat = false, surekli = false, mesgul = false;
  private volatile int nesil = 0;  // dur ya da iptal gelince artar; süren iş bunu görüp bırakır
  private volatile long soruBitis = 0;
  private volatile String sonSoz = "";
  private volatile int hiz;
  private List<Cozucu.Komut> sonKomutlar = new ArrayList<>();
  private List<Cozucu.Komut> kayit = null;  // görev kaydı sürüyorsa adımlar burada birikir
  private volatile Goz goz;

  public Eylemci(Govde govde, Telefon tel, Ogrenme ogrenme, Tercihler tercihler) {
    this.govde = govde;
    this.tel = tel;
    this.ogrenme = ogrenme;
    this.t = tercihler;
    this.hiz = tercihler.al("hareket.hiz");
    is = new Thread(this::dongu, "kopek-eylem");
    is.setDaemon(true);
    is.start();
  }

  public boolean mesgul() {
    return mesgul || !kuyruk.isEmpty();
  }

  private void soyle(String m) {
    sonSoz = m;
    tel.soyle(m);
  }

  // ------------------------------------------------------------------ cümleden işe

  /** Söylenen cümleyi işler: öğretme kalıpları, hazır komutlar, soru, ya da yapay zekâya aktarma. */
  public Karar isle(String cumle) {
    boolean soruBekliyor = System.currentTimeMillis() < soruBitis;
    soruBitis = 0;
    Ogrenme.Yanit y = ogrenme.dinle(cumle, soruBekliyor);
    if (!y.tur.equals("Komut")) {
      if (y.ad != null) kartaAdYaz(y.ad);
      soyle(y.mesaj);
      return new Karar(y.tur, Collections.<Cozucu.Komut>emptyList());
    }
    Cozucu.Sonuc r = y.sonuc;
    switch (r.karar) {
      case "Otomatik":
        calistir(r.komutlar);
        break;
      case "Sorar":
        soyle(r.not.replace("Telefon sorar: ", ""));
        soruBitis = System.currentTimeMillis() + 15000;
        break;
      case "Hazır yanıt":
        soyle("Efendim?");
        break;
      default:  // Model
        if (!r.komutlar.isEmpty()) calistir(r.komutlar);  // aktarılan sözde yalnızca "dur" uygulanır
        tel.modeleSor(cumle);
        break;
    }
    return new Karar(r.karar, r.komutlar);
  }

  private void kartaAdYaz(String ad) {
    try {
      govde.ayarYaz("ad", ad, true);
    } catch (IOException e) {
      // robot o an yoksa ad telefonda kalır; bağlanınca adEsitle() karta yazar
    }
  }

  /** Ayarlar ekranından verilen ad: hem telefon öğrenir (seslenince tanır) hem robotun kartına yazılır. */
  public Ogrenme.Yanit adAta(String ad) {
    Ogrenme.Yanit y = ogrenme.adAta(ad);
    if (y.ad != null) kartaAdYaz(y.ad);
    return y;
  }

  /**
   * Bağlanınca çağrılır: telefon ile kartın bildiği adı eşitler. Telefonda ad varsa karta yazılır;
   * yoksa karttaki ad (tarayıcıdan verilmiş olabilir) telefona öğretilir.
   */
  public void adEsitle() throws IOException {
    String kart = Json.metin(govde.durum(), "ad", "");
    String telefon = ogrenme.robotAdi();
    if (!telefon.isEmpty()) {
      if (!telefon.equals(kart)) kartaAdYaz(telefon);
    } else if (!kart.isEmpty()) {
      ogrenme.adAta(kart);
      if (kart.equals("Kopek")) ogrenme.adSoylenisiEkle("köpek");  // ilk ad: konuşma tanıma "köpek" duyar
    }
  }

  /** Komutları sıraya koyar. Dur, Duraklat, Devam et ve İptal sıraya girmez, hemen uygulanır. */
  public synchronized void calistir(List<Cozucu.Komut> komutlar) {
    List<Cozucu.Komut> yeni = new ArrayList<>();
    for (Cozucu.Komut k : komutlar) {
      switch (k.ad) {
        case "Dur":
          dur();
          yeni.clear();
          break;
        case "Duraklat":
          duraklat = true;
          try {
            govde.dur(false);
          } catch (IOException e) {
            // robot yoksa zaten duruyordur
          }
          break;
        case "Devam et":
          duraklat = false;
          break;
        case "İptal":
          kuyruk.clear();
          nesil++;
          duraklat = false;
          yeni.clear();
          break;
        default:
          yeni.add(k);
      }
    }
    if (yeni.isEmpty()) return;
    boolean tekrar = yeni.size() == 1 && yeni.get(0).ad.equals("Tekrarla");
    if (tekrar) yeni = new ArrayList<>(sonKomutlar);
    else sonKomutlar = new ArrayList<>(yeni);
    if (kayit != null)
      for (Cozucu.Komut k : yeni)
        if (!k.ad.startsWith("Kaydı")) kayit.add(k);
    surekli = false;  // süresiz yürüyüş yeni komutla biter
    kuyruk.addAll(yeni);
  }

  /** Her şeyi anında durdurur. */
  public void dur() {
    kuyruk.clear();
    nesil++;
    duraklat = false;
    surekli = false;
    tel.sus();
    try {
      govde.dur(true);
    } catch (IOException e) {
      // ulaşılamıyorsa robot kendi güvenlik süresiyle durur
    }
  }

  // ------------------------------------------------------------------ yürütme

  private void dongu() {
    while (calis) {
      Cozucu.Komut k;
      try {
        k = kuyruk.poll(200, TimeUnit.MILLISECONDS);
      } catch (InterruptedException e) {
        return;
      }
      if (k == null) continue;
      mesgul = true;
      int n = nesil;
      try {
        uygula(k, n);
      } catch (Iptal e) {
        // dur ya da iptal geldi
      } catch (IOException e) {
        kuyruk.clear();
        soyle("Robota ulaşamıyorum.");
      } catch (RuntimeException e) {
        kuyruk.clear();  // beklenmeyen hata uygulamayı düşürmesin
      }
      mesgul = false;
    }
  }

  private void bekle(long ms, int n) throws Iptal {
    long bitis = System.currentTimeMillis() + ms;
    while (calis) {
      if (nesil != n) throw new Iptal();
      long kalan = bitis - System.currentTimeMillis();
      if (duraklat) {
        bitis += 50;  // duraklamada süre işlemez
      } else if (kalan <= 0) {
        return;
      }
      try {
        Thread.sleep(Math.max(1, Math.min(50, kalan)));
      } catch (InterruptedException e) {
        throw new Iptal();
      }
    }
    throw new Iptal();
  }

  private static final class Olcu {
    double sure = -1, cm = -1, derece = -1, yuzde = -1, sayi = -1;
    int kez = -1;
    long gecikme = 0;
  }

  private Olcu olc(List<String> ps) {
    Olcu o = new Olcu();
    for (String p : ps) {
      String[] a = p.split(" ");
      try {
        if (a[0].equals("yüzde") && a.length > 1) {
          o.yuzde = Double.parseDouble(a[1]);
          continue;
        }
        double v = Double.parseDouble(a[0]);
        String birim = a.length > 1 ? a[1] : "";
        boolean sonra = a.length > 2 && a[2].equals("sonra");
        double ms = birim.equals("saniye") ? v * 1000 : birim.equals("dakika") ? v * 60000 : birim.equals("saat") ? v * 3600000 : -1;
        if (sonra && ms >= 0) o.gecikme += (long) ms;
        else if (ms >= 0) o.sure = ms;
        else if (birim.equals("metre")) o.cm = v * 100;
        else if (birim.startsWith("santim")) o.cm = v;
        else if (birim.equals("adım")) o.cm = v * t.al("hareket.adimCm");
        else if (birim.equals("derece")) o.derece = v;
        else if (birim.equals("tur")) o.derece = v * 360;
        else if (birim.equals("kez") || birim.equals("kere") || birim.equals("defa")) o.kez = (int) v;
        else o.sayi = v;
      } catch (NumberFormatException e) {
        // anlaşılmayan parametre yok sayılır
      }
    }
    return o;
  }

  private long cmSure(double cm) {
    double cmSn = t.al("hareket.hizCmSn") * hiz / (double) t.al("hareket.hiz");
    return (long) (cm / Math.max(1, cmSn) * 1000);
  }

  /** ms < 0: "dur" denene ya da başka komut gelene kadar (en çok tercihteki süre). */
  private void yuru(int yon, long ms, int n) throws IOException, Iptal {
    boolean suresiz = ms < 0;
    if (suresiz) {
      ms = t.al("hareket.surekliSn") * 1000L;
      surekli = true;
    }
    long bitis = System.currentTimeMillis() + ms;
    try {
      while (true) {
        long kalan = bitis - System.currentTimeMillis();
        if (kalan <= 0 || (suresiz && !surekli)) break;
        if (!duraklat) govde.sur(yon * hiz, yon * hiz, (int) Math.min(kalan, 600));
        else bitis += 50;
        bekle(Math.min(kalan, 250), n);
      }
    } finally {
      surekli = false;
      if (nesil == n) govde.dur(false);
    }
  }

  private void don(int derece, int n) throws IOException, Iptal {
    bekle(govde.don(derece) + 150, n);
  }

  private void hareket(String ad, int n) throws IOException, Iptal {
    govde.hareket(ad);
    bekle(300, n);
    for (int i = 0; i < 100 && !Json.metin(govde.durum(), "hareket", "").isEmpty(); i++) bekle(150, n);
  }

  private Goz goz() throws IOException {
    Goz g = goz;
    if (g == null) {
      String adres = govde.gozAdresi();
      if (adres.isEmpty()) throw new IOException("göz kartı bulunamadı");
      goz = g = new Goz(adres, null);
    }
    return g;
  }

  private void sonra(long ms, final Runnable is) {
    saat.schedule(new TimerTask() {
      @Override
      public void run() {
        try {
          is.run();
        } catch (RuntimeException e) {
          // zamanlayıcı işi uygulamayı düşürmesin
        }
      }
    }, ms);
  }

  private void uygula(final Cozucu.Komut k, int n) throws IOException, Iptal {
    final Olcu o = olc(k.parametreler);
    if (o.gecikme > 0 && !k.ad.equals("Zamanlayıcı kur") && !k.ad.equals("Hatırlat")) {  // "beş dakika sonra havla"
      List<String> kalan = new ArrayList<>();
      for (String p : k.parametreler) if (!p.endsWith(" sonra")) kalan.add(p);
      final Cozucu.Komut gec = new Cozucu.Komut(k.ad, kalan, k.metin);
      sonra(o.gecikme, () -> kuyruk.add(gec));
      soyle("Tamam.");
      return;
    }
    int bak = t.al("hareket.bakAci");
    switch (k.ad) {
      // ---- yürüme ve dönme
      case "İleri git":
      case "Geri git": {
        int yon = k.ad.startsWith("İleri") ? 1 : -1;
        yuru(yon, o.sure >= 0 ? (long) o.sure : o.cm >= 0 ? cmSure(o.cm) : o.sayi >= 0 ? cmSure(o.sayi * t.al("hareket.adimCm")) : -1, n);
        break;
      }
      case "Gel":
        yuru(1, cmSure(100), n);
        break;
      case "Biraz ileri":
        yuru(1, cmSure(20), n);
        break;
      case "Biraz geri":
        yuru(-1, cmSure(20), n);
        break;
      case "Sağa dön":
        don((int) (o.derece >= 0 ? o.derece : o.sayi >= 0 ? o.sayi : 90), n);
        break;
      case "Sola dön":
        don(-(int) (o.derece >= 0 ? o.derece : o.sayi >= 0 ? o.sayi : 90), n);
        break;
      case "Arkanı dön":
        don(180, n);
        break;
      case "Tam tur dön":
        don((int) (o.derece >= 0 ? o.derece : 360), n);
        break;
      case "Biraz sağa":
        don(15, n);
        break;
      case "Biraz sola":
        don(-15, n);
        break;
      case "Hızlan":
        hiz = Math.min(100, hiz + 15);
        break;
      case "Yavaşla":
        hiz = Math.max(25, hiz - 15);
        break;
      case "Hızı ayarla": {
        double v = o.yuzde >= 0 ? o.yuzde : o.sayi;
        if (v >= 0) hiz = (int) Math.max(25, Math.min(100, v));
        break;
      }
      // ---- baş ve kamera
      case "Sağa bak":
        govde.servo(o.derece >= 0 ? o.derece : bak, Double.NaN, Double.NaN, Double.NaN, 0);
        bekle(500, n);
        break;
      case "Sola bak":
        govde.servo(-(o.derece >= 0 ? o.derece : bak), Double.NaN, Double.NaN, Double.NaN, 0);
        bekle(500, n);
        break;
      case "Karşıya bak":
        govde.servo(0, 0, Double.NaN, Double.NaN, 0);
        bekle(500, n);
        break;
      case "Yukarı bak":
      case "Aşağı bak": {
        double tilt = Json.sayi(govde.durum(), "servo.tilt", 0) + (k.ad.startsWith("Yukarı") ? 15 : -15);
        govde.servo(Double.NaN, tilt, Double.NaN, Double.NaN, 0);
        bekle(400, n);
        break;
      }
      case "Etrafa bak":
        hareket("etraf", n);
        break;
      case "Fotoğraf çek":
        tel.fotoKaydet(goz().foto(false));
        soyle("Çektim.");
        break;
      case "Kamerayı aç":
        tel.kamera(true);
        break;
      case "Kamerayı kapat":
        tel.kamera(false);
        break;
      case "Işığı aç":
        goz().flas(100, 0);
        break;
      case "Işığı kapat":
        goz().flas(0, 0);
        break;
      case "Lambaları kapat":  // durum lambaları (kırmızı, sarı, yeşil); ayar kartta kalıcıdır
        govde.ayarYaz("isik.acik", 0, true);
        break;
      case "Lambaları aç":
        govde.ayarYaz("isik.acik", 1, true);
        break;
      // ---- gösteriler
      case "Selam ver":
        hareket("selam", n);
        break;
      case "Tokalaş":
        hareket("pati", n);
        break;
      case "Dans et":
        hareket("dans", n);
        break;
      case "Ayağa kalk":
      case "Uyan":
        hareket("uyan", n);
        break;
      case "Otur":
        hareket("hazir", n);
        break;
      case "Yat":
        hareket("uyu", n);
        break;
      case "Eğil":
        govde.servo(Double.NaN, -25, Double.NaN, Double.NaN, 120);
        bekle(1200, n);
        govde.servo(Double.NaN, 0, Double.NaN, Double.NaN, 120);
        break;
      case "Gerin":
        govde.servo(Double.NaN, 30, 100, 100, 150);
        bekle(1500, n);
        hareket("hazir", n);
        break;
      case "Şınav çek":
        for (int i = 0; i < (o.kez > 0 ? Math.min(o.kez, 10) : 3); i++) {
          govde.servo(Double.NaN, Double.NaN, 90, 90, 250);
          bekle(500, n);
          govde.servo(Double.NaN, Double.NaN, 20, 20, 250);
          bekle(500, n);
        }
        hareket("hazir", n);
        break;
      case "Havla":
        if (o.kez > 1 || o.sayi > 1) govde.ses("hav", (int) Math.min(6, Math.max(o.kez, o.sayi)));
        else hareket("havla", n);
        break;
      case "Ulu":
        hareket("ulu", n);
        break;
      case "Sevin":
        hareket("sevin", n);
        break;
      case "Üzül":
        hareket("uzgun", n);
        break;
      case "Silkelen":
        hareket("silkelen", n);
        break;
      case "Evet":
        hareket("evet", n);
        break;
      case "Hayır":
        hareket("hayir", n);
        break;
      // ---- ses
      case "Sesi aç":
      case "Sesi kıs": {
        int d = Json.tam(govde.durum(), "ses.duzey", 80) + (k.ad.endsWith("aç") ? 15 : -15);
        govde.ayarYaz("ses.duzey", Math.max(10, Math.min(100, d)), true);
        govde.ses("bip", 1);
        break;
      }
      case "Sus":
        tel.sus();
        govde.sesiKes();
        break;
      case "Sessiz mod":
        tel.sesliMod(false);
        soyle("Yalnızca kulaklıktan konuşacağım.");
        break;
      case "Sesli mod":
        tel.sesliMod(true);
        soyle("Artık herkes duyabilir.");
        break;
      case "Tekrar söyle":
        if (!sonSoz.isEmpty()) tel.soyle(sonSoz);
        break;
      // ---- durum soruları
      case "Saat kaç": {
        Calendar c = Calendar.getInstance();
        soyle(String.format("Saat %d:%02d.", c.get(Calendar.HOUR_OF_DAY), c.get(Calendar.MINUTE)));
        break;
      }
      case "Adın ne": {
        String ad = ogrenme.robotAdi();
        if (ad.isEmpty()) ad = Json.metin(govde.durum(), "ad", "");
        soyle(ad.isEmpty() ? "Henüz bir adım yok." : "Benim adım " + ad + ".");
        break;
      }
      case "Pil kaç":
        soyle("Pil ölçerim yok, bilemiyorum.");
        break;
      case "Mesafe kaç":
        soyle("Mesafe ölçerim yok.");
        break;
      case "Durum nedir": {
        Map<String, Object> d = govde.durum();
        soyle(Json.dogru(d, "sistem.servoKarti") ? "Her şey yolunda." : "Baş ve kollarımı oynatamıyorum; servo kartıma ulaşamıyorum.");
        break;
      }
      case "Bağlantı nasıl": {
        int rssi = Json.tam(govde.durum(), "ag.rssi", 0);
        soyle(rssi == 0 || rssi > -60 ? "Bağlantı güçlü." : rssi > -75 ? "Bağlantı orta." : "Bağlantı zayıf.");
        break;
      }
      case "Neredesin":
        govde.ses("hav", 3);
        soyle("Buradayım!");
        break;
      case "Orada mısın":
        govde.ses("hav", 1);
        soyle("Buradayım.");
        break;
      case "Yardım":
        soyle("Bana ileri git, sağa dön, selam ver, havla, fotoğraf çek ya da saat kaç diyebilirsin. Durdurmak için dur de.");
        break;
      // ---- zaman
      case "Zamanlayıcı kur": {
        long ms = o.gecikme > 0 ? o.gecikme : (long) o.sure;
        if (ms <= 0) {
          soyle("Kaç dakika?");
          break;
        }
        sonra(ms, () -> {
          tel.soyle("Süre doldu!");
          try {
            govde.ses("hav", 3);
          } catch (IOException e) {
            // robot yoksa sözlü uyarı yeter
          }
        });
        soyle("Kuruldu.");
        break;
      }
      case "Hatırlat": {
        long ms = o.gecikme > 0 ? o.gecikme : (long) o.sure;
        final String metin = k.metin.isEmpty() ? "Hatırlatma zamanı." : "Hatırlatma: " + k.metin + ".";
        if (ms <= 0) {
          soyle("Ne zaman hatırlatayım?");
          break;
        }
        sonra(ms, () -> tel.soyle(metin));
        soyle("Hatırlatırım.");
        break;
      }
      // ---- görev kaydı
      case "Kaydı başlat":
        synchronized (this) {
          kayit = new ArrayList<>();
        }
        soyle("Kaydediyorum. Bitince kaydı bitir de ve bir ad söyle.");
        break;
      case "Kaydı bitir": {
        List<Cozucu.Komut> adimlar;
        synchronized (this) {
          adimlar = kayit;
          kayit = null;
        }
        if (adimlar == null || adimlar.isEmpty()) soyle("Kaydedilecek bir şey yok.");
        else if (k.metin.isEmpty()) soyle("Göreve bir ad vermelisin; kaydı baştan başlat.");
        else soyle(ogrenme.sozOgren(k.metin, adimlar).mesaj);
        break;
      }
      case "Görevi çalıştır": {
        List<Cozucu.Komut> adimlar = ogrenme.gorev(k.metin);
        if (adimlar == null) soyle("Böyle bir görev bilmiyorum.");
        else kuyruk.addAll(adimlar);
        break;
      }
      case "Görevleri say": {
        List<String> adlar = ogrenme.gorevAdlari();
        soyle(adlar.isEmpty() ? "Henüz görev öğrenmedim." : "Bildiğim görevler: " + String.join(", ", adlar) + ".");
        break;
      }
      case "Görevi sil":
        soyle(ogrenme.unut(k.metin).mesaj);
        break;
      // ---- sistem
      case "Uyu":
        govde.uyut();
        break;
      case "Nöbet tut":
        tel.nobet(true);
        soyle("Nöbetteyim.");
        break;
      case "Nöbeti bırak":
        tel.nobet(false);
        soyle("Nöbet bitti.");
        break;
      case "Bağlantıyı kes":
        tel.baglantiyiKes();
        break;
      default:
        break;  // tabloda olup burada karşılığı olmayan komut sessizce geçilir
    }
  }

  @Override
  public void close() {
    calis = false;
    nesil++;
    saat.cancel();
    is.interrupt();
  }
}
