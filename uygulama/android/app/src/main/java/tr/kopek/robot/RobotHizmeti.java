package tr.kopek.robot;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.IBinder;
import android.provider.MediaStore;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import kopek.ag.Govde;
import kopek.ag.Goz;
import kopek.ag.HoparlorGonderici;
import kopek.ag.Json;
import kopek.ag.Kesif;
import kopek.ag.MikAlici;
import kopek.ag.MjpegOkuyucu;
import kopek.bellek.Bellek;
import kopek.bellek.IzDeposu;
import kopek.davranis.Davranis;
import kopek.davranis.SesYonetici;
import kopek.davranis.Tercihler;
import kopek.komut.Cozucu;
import kopek.komut.Eylemci;
import kopek.komut.Ogrenme;
import kopek.sohbet.Model;
import kopek.sohbet.Sohbet;
import kopek.sohbet.YerelModel;

/**
 * Uygulamanın arka planda çalışan kalbi: robotu bulur, bağlantıyı ayakta tutar, dinler, komutları
 * yürütür ve konuşur. Ekran kapalıyken de çalışsın diye ön plan hizmetidir.
 */
public final class RobotHizmeti extends Service implements Eylemci.Telefon {
  interface Izleyici {
    void guncelle();

    void kare(Bitmap b);

    void ileti(String m);
  }

  static volatile RobotHizmeti ornek;
  volatile Izleyici izleyici;

  Tercihler tercih;
  SesYonetici ses;
  WifiBaglayici ag;
  Konusma konusma;
  Tanima tanima;
  KisiTanima kisiTanima;
  KopekSesi kopekSesi;
  IzDeposu sesIzleri;
  /** Sesi öğretilmekte olan kişi ve kalan örnek sayısı ("benim adım Ahmet" dedikten sonraki üç cümle). */
  private volatile String tanitilan;
  private int tanitmaKalan, tanitmaDeneme, tanitmaAlinan;
  private float[] tanitmaIlk;
  SharedPreferences kayit;
  ExecutorService isler;
  /** Sohbet ve yapay zekâ modeli bu iş parçacığında çalışır; komutlar (isler) model düşünürken de beklemez. */
  private ExecutorService dusunme;
  final YerelModel yerelModel = new YerelModel();
  /** Ekranda gösterilen model durumu (yüklü model, yükleniyor, kopyalanıyor, hata). */
  volatile String modelDurumu = "";
  /** Modelin görsel bölümünün (görme dosyası) durumu; ekranda model durumunun altında gösterilir. */
  volatile String gorselDurumu = "";
  private int yukluGorselParca;
  private final java.util.concurrent.atomic.AtomicInteger sohbetSira = new java.util.concurrent.atomic.AtomicInteger();
  private volatile int gecerliSira;
  private volatile boolean modelKopyalaniyor;
  private int yukluBaglam, yukluIsParcacigi;
  private ScheduledExecutorService saat;
  private WifiManager.MulticastLock yayinKilidi;

  volatile Govde govde;
  volatile Goz goz;
  private final YuzBulucuAndroid yuzBulucu = new YuzBulucuAndroid();
  volatile Eylemci eylemci;
  volatile Davranis davranis;
  volatile Ogrenme ogrenme;
  private Cozucu cozucu;
  volatile Bellek bellek;
  private volatile Sohbet sohbet;
  /** Şu an konuşan kişi. Sesten tanıma eklenene kadar kişinin kendi söylediği ada güvenilir; 3 dakika sessizlikte sıfırlanır. */
  private volatile String konusanKisi;
  private volatile long sonSohbetMs = 0;
  private volatile MikAlici mik;
  private volatile HoparlorGonderici hoparlor;
  private volatile MjpegOkuyucu yayin;

  volatile Map<String, Object> sonDurum;
  volatile boolean bagli = false, dinliyor = false, kameraAcik = true, nobet = false, konusuyor = false;
  /** Ayarlar ekranındaki "adını söyleyerek öğret": sıradaki duyulan söz komut değil, adın söylenişi sayılır. */
  volatile boolean adDinleniyor = false;
  volatile String durumYazisi = "Robot aranıyor…", sonCumle = "", sonKarar = "", tanimaDurumu = "Konuşma tanıma yükleniyor…";
  private int hataSayisi = 0, nobetSayac = 0;
  private long sonKareMs = 0, sonNobetMs = 0, sonNobetBakis = 0;
  private int[] oncekiIz;
  private boolean kesifleBulundu = false;

  @Override
  public IBinder onBind(Intent i) {
    return null;
  }

  @Override
  public void onCreate() {
    super.onCreate();
    kayit = getSharedPreferences("kopek", MODE_PRIVATE);
    tercih = new Tercihler(new DosyaDepo(new File(getFilesDir(), "tercihler.txt")));
    ses = new SesYonetici(tercih);
    ag = new WifiBaglayici(this);
    isler = Executors.newSingleThreadExecutor();
    dusunme = Executors.newSingleThreadExecutor();
    saat = Executors.newScheduledThreadPool(2);
    kisiTanima = new KisiTanima(this);
    kopekSesi = new KopekSesi(this);
    sesIzleri = new IzDeposu(new DosyaDepo(new File(getFilesDir(), "ses-izleri.txt")), 0.65, 0.35, 0.10, 15);
    dusunme.execute(this::modelYukle);
    konusma = new Konusma(this, tercih, ses, kopekSesi, new Konusma.Dinleyici() {
      @Override
      public void basladi(boolean robottan, int sureMs) {
        long simdi = System.currentTimeMillis();
        konusuyor = true;
        ses.robotKonusuyor(robottan, simdi);
        tanima.sustur(sureMs + 350L);
        Davranis d = davranis;
        if (d != null) d.konusmaBasladi(robottan, simdi);
      }

      @Override
      public void bitti() {
        long simdi = System.currentTimeMillis();
        konusuyor = false;
        ses.robotKonusuyor(false, simdi);
        Davranis d = davranis;
        if (d == null) return;
        if (dinliyor) d.dinlemeBasladi(simdi);
        else d.bosta(simdi);
      }
    });
    tanima = new Tanima(this, new Tanima.Dinleyici() {
      @Override
      public void cumle(final int kaynak, final String metin, final short[] kayit, final int adet) {
        isler.execute(() -> {
          kisiBul(kayit, adet);
          cumleIsle(kaynak, metin);
        });
      }

      @Override
      public void ara(int kaynak, String metin) {
        sonCumle = "… " + metin;
        bildir();
      }

      @Override
      public void hazir(boolean tamam, String m) {
        tanimaDurumu = tamam ? "" : m;
        if (tamam) isler.execute(RobotHizmeti.this::girisAyarla);
        bildir();
      }
    });
    try {  // ekran kapalıyken de robotun duyurusu alınabilsin
      WifiManager wm = (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE);
      yayinKilidi = wm.createMulticastLock("kopek");
      yayinKilidi.setReferenceCounted(false);
      yayinKilidi.acquire();
    } catch (RuntimeException e) {
      yayinKilidi = null;
    }
    ornek = this;
    saat.scheduleWithFixedDelay(this::baglantiDongusu, 0, 1000, TimeUnit.MILLISECONDS);
    saat.scheduleWithFixedDelay(this::tik, 250, 250, TimeUnit.MILLISECONDS);
  }

  @Override
  public int onStartCommand(Intent i, int bayrak, int kimlik) {
    onPlan();
    return START_STICKY;
  }

  /** Bildirim gösterip ön plana geçer; mikrofon izni verildiyse mikrofon türüyle. */
  void onPlan() {
    try {
      NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
      nm.createNotificationChannel(new NotificationChannel("kopek", "Köpek robot", NotificationManager.IMPORTANCE_LOW));
      PendingIntent ac = PendingIntent.getActivity(this, 0, new Intent(this, AnaEkran.class), PendingIntent.FLAG_IMMUTABLE);
      Notification n = new Notification.Builder(this, "kopek").setContentTitle("Köpek robot").setContentText("Robotla bağlantı açık")
          .setSmallIcon(android.R.drawable.ic_btn_speak_now).setContentIntent(ac).setOngoing(true).build();
      boolean mikIzni = checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
      if (Build.VERSION.SDK_INT >= 30 && mikIzni) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
      else startForeground(1, n);
    } catch (RuntimeException e) {
      // ön plana geçilemezse uygulama ekrandayken yine çalışır
    }
  }

  void bildir() {
    Izleyici z = izleyici;
    if (z != null) z.guncelle();
  }

  void ileti(String m) {
    Izleyici z = izleyici;
    if (z != null) z.ileti(m);
  }

  // ------------------------------------------------------------------ bağlantı

  private void baglantiDongusu() {
    try {
      Govde g = govde;
      if (g == null) {
        String adres = kayit.getString("adres", "");
        kesifleBulundu = adres.isEmpty();
        if (adres.isEmpty()) {
          Kesif.Bulunan b = Kesif.ara(3000, ag).get("govde");
          if (b == null) {
            durumYazisi = "Robot aranıyor… Telefon ve robot aynı Wi-Fi ağında olmalı.";
            bildir();
            return;
          }
          adres = b.adres;
        }
        g = new Govde(adres, ag);
        try {
          g.durum();
        } catch (IOException e) {
          g.close();
          durumYazisi = "Robota ulaşılamıyor (" + adres + ").";
          bildir();
          return;
        }
        kur(g);
      }
      Map<String, Object> d = g.durum();
      sonDurum = d;
      hataSayisi = 0;
      Eylemci pilBakan = eylemci;
      if (pilBakan != null) {  // pil azaldıysa ya da bitmek üzereyse arada bir söyler (pil ölçer takılı değilse hiçbir şey demez)
        String uyari = pilBakan.pilUyarisi(d, System.currentTimeMillis());
        if (uyari != null) konusma.soyle(uyari);
      }
      if (!bagli) {
        bagli = true;
        Davranis dv = davranis;
        if (dv != null) dv.baglandi(System.currentTimeMillis());
      }
      String gozAdresi = Json.metin(d, "goz.ip", "");
      Goz z = goz;
      if (!gozAdresi.isEmpty() && (z == null || !z.adres().equals(gozAdresi))) {
        goz = new Goz(gozAdresi, ag);
        yayinKapat();
      }
      yayinAyarla();
      girisAyarla();
      durumYazisi = Json.metin(d, "ad", "Robot") + " bağlı (" + g.adres() + ")" + (goz == null ? " · kamera kartı bulunamadı" : "");
      bildir();
    } catch (IOException e) {
      if (++hataSayisi >= 3) {
        bagli = false;
        durumYazisi = "Robota ulaşılamıyor; yeniden deneniyor…";
        bildir();
      }
      if (hataSayisi >= 12 && kesifleBulundu) baglantiyiKapat();  // adresi değişmiş olabilir: yeniden ara
    } catch (Throwable e) {
      // zamanlayıcı hiçbir hatada durmamalı
    }
  }

  /** Komut çözücü, öğrenilenler, kişi belleği ve sohbet: robot bağlı olmasa da kurulur (ayarlardaki kişi listesi için de gerekir). */
  private synchronized void cekirdekKur() throws IOException {
    if (cozucu != null) return;
    Cozucu c = new Cozucu(new InputStreamReader(getAssets().open("komutlar.tsv"), StandardCharsets.UTF_8));
    ogrenme = new Ogrenme(c, new DosyaDepo(new File(getFilesDir(), "ogrenilenler.txt")));
    bellek = new Bellek(new DosyaDepo(new File(getFilesDir(), "bellek.txt")), 15);
    Sohbet s = new Sohbet(modelKoprusu, bellek, c, () -> ogrenme.robotAdi());
    s.kamera = () -> {  // görme soruları için robotun gözünden o anki kare
      Goz z = goz;
      if (z == null) throw new IOException("kamera bağlı değil");
      return z.foto(false);
    };
    s.dusunmeBasladi = () -> {
      sonKarar = "Düşünüyor…";
      bildir();
      Govde gv = govde;
      if (gv != null) {
        try {
          gv.hareket("merak");  // başını yana eğer: duydum, düşünüyorum
        } catch (IOException | RuntimeException x) {
          // robot o an ulaşılamıyorsa düşünme sürer
        }
      }
    };
    sohbet = s;
    cozucu = c;
  }

  /** Ayarlar ekranı için: tanınan kişiler ve haklarında tutulanların kısa dökümü (ad, açıklama). */
  List<String[]> kisiListesi() {
    List<String[]> l = new ArrayList<>();
    try {
      cekirdekKur();
    } catch (IOException | RuntimeException x) {
      return l;
    }
    java.util.Set<String> gorulen = new java.util.HashSet<>();
    for (Bellek.Kisi k : bellek.kisiler()) {
      gorulen.add(k.ad);
      int ses = sesIzleri.ornekSayisi(k.ad);
      l.add(new String[] {k.ad, k.bilgiler.size() + " bilgi, " + k.sohbetler.size() + " sohbet özeti, " + (ses > 0 ? "sesi kayıtlı (" + ses + " örnek)" : "sesi kayıtlı değil")});
    }
    for (String ad : sesIzleri.etiketler()) if (!gorulen.contains(ad)) l.add(new String[] {ad, "yalnız ses kaydı (" + sesIzleri.ornekSayisi(ad) + " örnek)"});
    return l;
  }

  /** Ayarlar ekranından yeni kişi tanıtma: kişi "benim adım …" demiş gibi işlenir; robot sesini öğrenmek için konuşmasını ister. */
  boolean kisiTanit(String ad) {
    String a = ad == null ? "" : ad.trim().replaceAll("\\s+", " ");
    if (a.isEmpty() || a.split(" ").length > 2) return false;
    try {
      cekirdekKur();
    } catch (IOException | RuntimeException x) {
      return false;
    }
    modeleSor("benim adım " + a);
    return true;
  }

  /** Bir kişi hakkında tutulanların tamamı (ayarlar ekranında gösterilir). */
  String kisiAyrinti(String ad) {
    Bellek b = bellek;
    Bellek.Kisi k = b == null ? null : b.kisi(ad);
    if (k == null) return "Bu kişi için yalnız ses kaydı var.";
    StringBuilder m = new StringBuilder();
    m.append(k.bilgiler.isEmpty() ? "Hakkında bilgi yok.\n" : "Hakkında bildikleri:\n");
    for (String x : k.bilgiler) m.append("• ").append(x).append('\n');
    m.append(k.sohbetler.isEmpty() ? "\nSohbet özeti yok." : "\nSohbet özetleri:\n");
    for (String x : k.sohbetler) m.append("• ").append(x).append('\n');
    int ses = sesIzleri.ornekSayisi(ad);
    m.append("\nSes kaydı: ").append(ses > 0 ? ses + " örnek" : "yok (robota \"ben " + ad + "\" deyip biraz konuşursa öğrenir)");
    return m.toString();
  }

  /** Kişiyi bütünüyle siler: hakkındaki bilgiler, sohbet özetleri ve ses izi. Yalnız ayarlar ekranından çağrılır. */
  void kisiSil(String ad) {
    try {
      cekirdekKur();
    } catch (IOException | RuntimeException x) {
      return;
    }
    bellek.kisiUnut(ad);
    sesIzleri.unut(ad);
    if (ad.equals(konusanKisi)) konusanKisi = null;
    if (ad.equals(tanitilan)) tanitilan = null;
    Sohbet s = sohbet;
    if (s != null) dusunme.execute(() -> s.kapat(null, System.currentTimeMillis()));  // süren sohbetin geçmişi de kalmasın
  }

  private synchronized void kur(Govde g) throws IOException {
    cekirdekKur();
    hoparlor = new HoparlorGonderici(g, ag, null);
    konusma.hoparlorAta(hoparlor);
    eylemci = new Eylemci(g, this, ogrenme, tercih);
    eylemci.yuzBulucu = yuzBulucu;  // "gel", "bana bak" ve takip: kişiyi kamerada bulmak için
    davranis = new Davranis(g, tercih, new Random(), System.currentTimeMillis());
    try {
      eylemci.adEsitle();  // robotun adı telefonda ve kartta aynı olsun; adıyla seslenince tanısın
    } catch (IOException e) {
      // bir sonraki bağlantıda yeniden denenir
    }
    govde = g;
  }

  synchronized void baglantiyiKapat() {
    bagli = false;
    yayinKapat();
    MikAlici m = mik;
    mik = null;
    if (m != null) m.close();
    konusma.hoparlorAta(null);
    HoparlorGonderici h = hoparlor;
    hoparlor = null;
    if (h != null) h.close();
    Eylemci e = eylemci;
    eylemci = null;
    if (e != null) e.close();
    davranis = null;
    goz = null;
    Govde g = govde;
    govde = null;
    if (g != null) g.close();
    sonDurum = null;
    hataSayisi = 0;
  }

  /** Ayarlar ekranından adres değişince: boş metin "kendin bul" demektir. */
  void adresDegisti(String adres) {
    kayit.edit().putString("adres", adres.trim()).apply();
    isler.execute(this::baglantiyiKapat);
  }

  // ------------------------------------------------------------------ kamera

  private void yayinKapat() {
    MjpegOkuyucu y = yayin;
    yayin = null;
    if (y != null) y.close();
  }

  private void yayinAyarla() throws IOException {
    Goz z = goz;
    if ((!kameraAcik && !nobet) || z == null) {
      yayinKapat();
      return;
    }
    if (yayin != null) return;
    yayin = new MjpegOkuyucu(z.yayinAdresi(), ag, new MjpegOkuyucu.Dinleyici() {
      @Override
      public void kare(byte[] jpeg) {
        kareGeldi(jpeg);
      }

      @Override
      public void durum(boolean b) {}
    });
  }

  private void kareGeldi(byte[] jpeg) {
    long simdi = System.currentTimeMillis();
    if (simdi - sonKareMs < 70) return;  // ekran için saniyede en çok ~14 kare çöz
    sonKareMs = simdi;
    try {
      Bitmap b = BitmapFactory.decodeByteArray(jpeg, 0, jpeg.length);
      if (b == null) return;
      Izleyici z = izleyici;
      if (z != null && kameraAcik) z.kare(b);
      if (nobet && simdi - sonNobetBakis >= 700) {
        sonNobetBakis = simdi;
        nobetBak(b, jpeg, simdi);
      }
    } catch (Throwable e) {
      // bozuk kare ya da bellek darlığı: bu kare atlanır
    }
  }

  /** Nöbet: görüntü belirgin biçimde değişirse havlar, fotoğraf kaydeder ve bildirir. */
  private void nobetBak(Bitmap b, byte[] jpeg, long simdi) {
    Map<String, Object> d = sonDurum;
    Eylemci e = eylemci;
    boolean robotOynuyor = d == null || !Json.metin(d, "hareket", "").isEmpty() || Json.tam(d, "motor.sol", 0) != 0 || Json.tam(d, "motor.sag", 0) != 0
        || (e != null && e.mesgul());
    Bitmap kucuk = Bitmap.createScaledBitmap(b, 32, 24, true);
    int[] p = new int[32 * 24];
    kucuk.getPixels(p, 0, 32, 0, 0, 32, 24);
    for (int i = 0; i < p.length; i++) p[i] = (((p[i] >> 16) & 0xFF) * 3 + ((p[i] >> 8) & 0xFF) * 6 + (p[i] & 0xFF)) / 10;
    int[] onceki = oncekiIz;
    oncekiIz = p;
    if (onceki == null || robotOynuyor) {  // robot kendi kıpırdarken görüntü zaten değişir
      nobetSayac = 0;
      if (robotOynuyor) oncekiIz = null;
      return;
    }
    long fark = 0;
    int degisen = 0;
    for (int i = 0; i < p.length; i++) {
      int f = Math.abs(p[i] - onceki[i]);
      fark += f;
      if (f > 30) degisen++;
    }
    if (fark / p.length > 10 || degisen > 60) nobetSayac++;
    else nobetSayac = 0;
    if (nobetSayac >= 2 && simdi - sonNobetMs > 15000) {
      sonNobetMs = simdi;
      nobetSayac = 0;
      final byte[] kopya = jpeg;
      isler.execute(() -> {
        try {
          Govde g = govde;
          if (g != null) g.ses("hav", 3);
        } catch (IOException x) {
          // robot o an yoksa bildirim yine gösterilir
        }
        fotoKaydet(kopya);
        ileti("Nöbet: hareket algılandı, fotoğraf kaydedildi.");
      });
    }
  }

  // ------------------------------------------------------------------ dinleme

  /** Hangi mikrofonların açık olacağını tercihe ve dinleme düğmesine göre ayarlar. */
  synchronized void girisAyarla() {
    boolean hazir = tanima.hazir();
    tanima.telefonMikrofonu(dinliyor && hazir && ses.girisKulaklik());
    Govde g = govde;
    boolean robot = dinliyor && hazir && ses.girisRobot() && g != null && bagli;
    if (robot && mik == null) {
      try {
        mik = new MikAlici(g, ag, (sol, sag, hop, motor) -> tanima.robotSesi(sol, sag, ses.robotMikrofonuKabul(hop, System.currentTimeMillis())));
      } catch (IOException e) {
        mik = null;
      }
    } else if (!robot && mik != null) {
      final MikAlici m = mik;
      mik = null;
      isler.execute(m::close);
    }
  }

  void dinle(boolean ac) {
    dinliyor = ac;
    final long simdi = System.currentTimeMillis();
    isler.execute(() -> {
      girisAyarla();
      Davranis d = davranis;
      if (d != null && !konusuyor) {
        if (ac) d.dinlemeBasladi(simdi);
        else d.bosta(simdi);
      }
      bildir();
    });
  }

  /** Biten sohbetin özetini kişinin belleğine yazar (model varsa özeti o çıkarır; düşünme iş parçacığında). */
  private void sohbetiKapat() {
    final Sohbet s = sohbet;
    final String kisi = konusanKisi;
    final long ms = sonSohbetMs;
    if (s == null || kisi == null) return;
    dusunme.execute(() -> {
      gecerliSira = sohbetSira.get();
      try {
        s.kapat(kisi, ms);
      } catch (Throwable x) {
        // özet çıkarılamadıysa sohbet yine de kapanmış sayılır
      }
    });
  }

  /** Sohbet katmanına verilen model: yeni bir cümle gelmişse eskisi için boşuna düşünmez. */
  private final Model modelKoprusu = new Model() {
    @Override
    public boolean hazir() {
      return yerelModel.hazir() && tercih != null && tercih.acik("model.acik");
    }

    @Override
    public boolean gorur() {
      return hazir() && yerelModel.gorur();
    }

    @Override
    public String uretGorsel(String sistem, String soru, byte[] goruntu, int enCokSozcuk, Akis akis) throws IOException {
      if (gecerliSira != sohbetSira.get()) throw new IOException("yeni cümle geldi");
      yerelModel.sicaklik = tercih.al("model.sicaklik") / 100f;
      return yerelModel.uretGorsel(sistem, soru, goruntu, enCokSozcuk, akis);
    }

    @Override
    public String uret(String sistem, java.util.List<String> gecmis, String kullanici, int enCokSozcuk, Akis akis) throws IOException {
      if (gecerliSira != sohbetSira.get()) throw new IOException("yeni cümle geldi");
      yerelModel.sicaklik = tercih.al("model.sicaklik") / 100f;
      return yerelModel.uret(sistem, gecmis, kullanici, enCokSozcuk, akis);  // geçmiş sırasıyla, akış dinleyicisi aynen iletilir
    }
  };

  File modelDosyasi() {
    File k = getExternalFilesDir(null);
    return new File(k != null ? k : getFilesDir(), "model.gguf");
  }

  /** Model dosyasını (varsa) belleğe alır; ayar kapalıysa ya da dosya yoksa boşaltır. Düşünme iş parçacığında çalışır. */
  private void modelYukle() {
    try {
      if (modelKopyalaniyor) return;
      File f = modelDosyasi();
      if (!tercih.acik("model.acik")) {
        yerelModel.bosalt();
        modelDurumu = "Yapay zekâ modeli kapalı.";
      } else if (!f.isFile()) {
        yerelModel.bosalt();
        modelDurumu = "Yapay zekâ modeli seçilmedi (Ayarlar → Yapay zekâ modeli).";
      } else {
        modelDurumu = "Model yükleniyor…";
        bildir();
        yukluBaglam = tercih.al("model.baglam");
        yukluIsParcacigi = tercih.al("model.isParcacigi");
        String hata = yerelModel.yukle(f.getAbsolutePath(), yukluBaglam, yukluIsParcacigi);
        modelDurumu = hata == null ? "Model: " + yerelModel.bilgi() : hata;
      }
    } catch (Throwable x) {
      modelDurumu = "Model yüklenemedi: " + x;
    }
    gorselYukle();
    bildir();
  }

  File gorselDosyasi() {
    File k = getExternalFilesDir(null);
    return new File(k != null ? k : getFilesDir(), "gorsel.gguf");
  }

  /**
   * Modelin görsel bölümünü (ayrı dosya) belleğe alır: robot bundan sonra kamerada gördüğünü anlayabilir. Metin modeli
   * yüklü değilse, ayar kapalıysa ya da dosya yoksa görsel bölüm boşaltılır. Düşünme iş parçacığında çalışır.
   */
  private void gorselYukle() {
    try {
      File g = gorselDosyasi();
      if (!yerelModel.hazir()) {
        gorselDurumu = "";
      } else if (!tercih.acik("gorme.acik")) {
        yerelModel.gorselBosalt();
        gorselDurumu = "Görme kapalı.";
      } else if (!g.isFile()) {
        yerelModel.gorselBosalt();
        gorselDurumu = "Görme dosyası seçilmedi: robot gördüğünü anlayamaz (Ayarlar → Yapay zekâ modeli).";
      } else {
        gorselDurumu = "Görme dosyası yükleniyor…";
        bildir();
        yukluGorselParca = tercih.al("gorme.parca");
        String hata = yerelModel.gorselYukle(g.getAbsolutePath(), Math.max(1, yukluIsParcacigi), yukluGorselParca);
        gorselDurumu = hata == null ? "Görme: hazır (" + (g.length() >> 20) + " MB, görüntü ayrıntısı " + yukluGorselParca + ")" : hata;
      }
    } catch (Throwable x) {
      gorselDurumu = "Görme dosyası yüklenemedi: " + x;
    }
  }

  /** Ayar ekranından çıkılınca: model ayarı değiştiyse yeniden yükler. */
  void modelAyariDegistiyse() {
    boolean acik = tercih.acik("model.acik");
    if (modelKopyalaniyor) return;
    if (acik != yerelModel.hazir() || (acik && (yukluBaglam != tercih.al("model.baglam") || yukluIsParcacigi != tercih.al("model.isParcacigi")))) {
      if (acik && !modelDosyasi().isFile()) return;
      yerelModel.durdur();
      dusunme.execute(this::modelYukle);
      return;
    }
    // Yalnız görme ayarı değiştiyse metin modeli yerinde kalır, görsel bölüm yeniden yüklenir.
    boolean gormeIstenen = tercih.acik("gorme.acik") && gorselDosyasi().isFile();
    if (yerelModel.hazir() && (gormeIstenen != yerelModel.gorur() || (gormeIstenen && yukluGorselParca != tercih.al("gorme.parca")))) {
      dusunme.execute(() -> {
        gorselYukle();
        bildir();
      });
    }
  }

  void gorselKaldir() {
    dusunme.execute(() -> {
      yerelModel.gorselBosalt();
      if (!gorselDosyasi().delete() && gorselDosyasi().exists()) gorselDurumu = "Görme dosyası silinemedi.";
      else gorselYukle();
      bildir();
    });
  }

  /** Kullanıcının seçtiği görme dosyasını (mmproj, GGUF) uygulamanın klasörüne kopyalar, sonra yükler. */
  void gorselKopyala(final android.net.Uri kaynak) {
    kopyala(kaynak, true);
  }

  void modelKaldir() {
    yerelModel.durdur();
    dusunme.execute(() -> {
      yerelModel.bosalt();
      if (!modelDosyasi().delete() && modelDosyasi().exists()) modelDurumu = "Model dosyası silinemedi.";
      else modelYukle();
      bildir();
    });
  }

  /** Kullanıcının seçtiği GGUF dosyasını uygulamanın klasörüne kopyalar, sonra yükler. Kendi iş parçacığında çalışır. */
  void modelKopyala(final android.net.Uri kaynak) {
    kopyala(kaynak, false);
  }

  private void kopyaDurumu(boolean gorsel, String metin) {
    if (gorsel) gorselDurumu = metin;
    else modelDurumu = metin;
  }

  /** gorsel: true ise görme dosyası (modelin görsel bölümü), false ise asıl model dosyası. Aynı anda tek kopyalama yapılır. */
  private void kopyala(final android.net.Uri kaynak, final boolean gorsel) {
    if (modelKopyalaniyor) return;
    modelKopyalaniyor = true;
    final String ne = gorsel ? "Görme dosyası" : "Model";
    kopyaDurumu(gorsel, ne + " açılıyor…");
    Thread t = new Thread(() -> {
      File hedef = gorsel ? gorselDosyasi() : modelDosyasi(), gecici = new File(hedef.getPath() + ".kismi");
      String sonuc = null;
      try {
        long boyut = -1;
        try (android.database.Cursor c = getContentResolver().query(kaynak, new String[] {android.provider.OpenableColumns.SIZE}, null, null, null)) {
          if (c != null && c.moveToFirst() && !c.isNull(0)) boyut = c.getLong(0);
        }
        try (java.io.InputStream in = getContentResolver().openInputStream(kaynak)) {
          if (in == null) throw new IOException("dosya açılamadı");
          byte[] tampon = new byte[1 << 20];
          int n = in.read(tampon, 0, 4);
          if (n < 4 || tampon[0] != 'G' || tampon[1] != 'G' || tampon[2] != 'U' || tampon[3] != 'F') throw new IOException("bu bir GGUF model dosyası değil");
          File klasor = hedef.getParentFile();
          long gerek = Math.max(boyut, 0) + (200L << 20);
          if (klasor != null && klasor.getUsableSpace() < gerek && hedef.isFile()) {  // yer yoksa önce eski dosya çıkar
            if (gorsel) yerelModel.gorselBosalt();
            else yerelModel.bosalt();
            hedef.delete();
          }
          if (klasor != null && boyut > 0 && klasor.getUsableSpace() < gerek) throw new IOException("telefonda yeterli boş yer yok (" + (gerek >> 20) + " MB gerekli)");
          long yazilan = 4, sonBildirim = 0;
          try (java.io.OutputStream out = new java.io.FileOutputStream(gecici)) {
            out.write(tampon, 0, 4);
            while ((n = in.read(tampon)) > 0) {
              out.write(tampon, 0, n);
              yazilan += n;
              long simdi = System.currentTimeMillis();
              if (simdi - sonBildirim > 700) {
                sonBildirim = simdi;
                kopyaDurumu(gorsel, ne + " kopyalanıyor: " + (yazilan >> 20) + (boyut > 0 ? " / " + (boyut >> 20) : "") + " MB");
                bildir();
              }
            }
          }
          if (boyut > 0 && yazilan != boyut) throw new IOException("dosya eksik kopyalandı");
        }
        yerelModel.durdur();
        if (gorsel) yerelModel.gorselBosalt();
        else yerelModel.bosalt();
        if (hedef.exists() && !hedef.delete()) throw new IOException("eski dosya silinemedi");
        if (!gecici.renameTo(hedef)) throw new IOException("dosya yerine konamadı");
      } catch (Throwable x) {
        gecici.delete();
        sonuc = ne + " alınamadı: " + (x.getMessage() != null ? x.getMessage() : x.toString());
      } finally {
        try {
          getContentResolver().releasePersistableUriPermission(kaynak, android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
        } catch (RuntimeException x) {
          // izin kalıcı alınmamış olabilir
        }
        modelKopyalaniyor = false;
      }
      final String hata = sonuc;
      dusunme.execute(() -> {
        if (gorsel) gorselYukle();
        else modelYukle();
        if (hata != null) kopyaDurumu(gorsel, hata + (gorsel ? (yerelModel.gorur() ? " (önceki dosya kullanılıyor)" : "") : (yerelModel.hazir() ? " (önceki model kullanılıyor)" : "")));
        bildir();
      });
    }, "kopek-model-kopya");
    t.setDaemon(true);
    t.start();
  }

  /**
   * Ayarlardaki titizliğe göre eşikler: {tanıdım, tanımadım, ikinci adayla en az fark}. Arada kalan benzerlikte
   * karar verilmez, konuşan kişi değişmez. Değerler yapay seslerle bilgisayarda ölçüldü
   * (veri/ses_sinama); gerçek aile sesleriyle telefonda gerekirse ayarlardan değiştirilir.
   */
  private static final double[][] TITIZLIK = {{0.55, 0.35, 0.10}, {0.65, 0.35, 0.10}, {0.72, 0.35, 0.15}};

  /** Cümlenin sesinden konuşanı bulur; tanıtma sürüyorsa sesi o kişiye öğretir. */
  private void kisiBul(short[] kayit, int adet) {
    try {
      if (!tercih.acik("kisi.tanima")) return;
      float[] iz = kisiTanima.iz(kayit, adet);
      String t = tanitilan;
      if (t != null) {
        // İlk örnek koşulsuz alınır; sonrakiler ona benzemeliyse alınır (araya başkası girerse sesi karışmasın).
        if (iz != null && (tanitmaIlk == null || IzDeposu.benzerlik(tanitmaIlk, iz) >= 0.45) && sesIzleri.ogret(t, iz)) {
          if (tanitmaIlk == null) tanitmaIlk = iz;
          tanitmaAlinan++;
          tanitmaKalan--;
          konusanKisi = t;
        }
        if (tanitmaKalan <= 0 || --tanitmaDeneme <= 0) {
          tanitilan = null;
          if (tanitmaAlinan > 0) konusma.soyle("Tamam " + t + ", sesini öğrendim.");
        }
        return;
      }
      if (iz == null) return;  // model hazır değil ya da cümle çok kısa
      double[] e3 = TITIZLIK[Math.max(0, Math.min(2, tercih.al("kisi.titizlik")))];
      sesIzleri.esikAta(e3[0], e3[1], e3[2]);
      IzDeposu.Eslesme e = sesIzleri.tani(iz);
      if (e != null && e.emin) {
        if (!e.etiket.equals(konusanKisi)) {
          sohbetiKapat();
          konusanKisi = e.etiket;
        }
      } else if (e == null && !sesIzleri.etiketler().isEmpty() && konusanKisi != null) {  // kimseye benzemeyen bir ses
        sohbetiKapat();
        konusanKisi = null;
      }
    } catch (Throwable x) {
      // kişi tanıma hatası komutları engellemesin
    }
  }

  /** Donanım denemesi sürerken robotun kendi kendine kıpırdanmasını erteler. */
  void denemeEtkinligi() {
    Davranis dv = davranis;
    if (dv != null) dv.etkinlik(System.currentTimeMillis());
  }

  /** Ekranda gösterilecek ek durum satırları (model yükleme sorunları, konuşan kişi). */
  String ekDurum() {
    StringBuilder b = new StringBuilder();
    if (!tanimaDurumu.isEmpty()) b.append('\n').append(tanimaDurumu);
    if (kopekSesi.durum.startsWith("Köpek")) b.append('\n').append(kopekSesi.durum);
    if (kisiTanima.durum.startsWith("Kişi")) b.append('\n').append(kisiTanima.durum);
    if (!modelDurumu.isEmpty()) b.append('\n').append(modelDurumu);
    if (!gorselDurumu.isEmpty()) b.append('\n').append(gorselDurumu);
    if (konusanKisi != null) b.append("\nKonuşan: ").append(konusanKisi);
    if (tanitilan != null) b.append("\n").append(tanitilan).append(" için ses öğreniliyor…");
    Eylemci ey = eylemci;
    if (ey != null && ey.takipte()) b.append("\nTakip ediyor (bitirmek için: takibi bırak ya da dur)");
    Map<String, Object> od = sonDurum;
    if (od != null) {  // takılı ölçerlerin gösterdikleri
      int mm = Json.tam(od, "olcer.mesafe", -1), pe = Json.tam(od, "olcer.pilEYuzde", -1), pm = Json.tam(od, "olcer.pilMYuzde", -1);
      StringBuilder o = new StringBuilder();
      if (mm >= 0) o.append(mm >= 2000 ? "Önü açık" : "Önde " + Math.round(mm / 10f) + " cm");
      if (pe >= 0) o.append(o.length() > 0 ? " · " : "").append("Elektronik pili %").append(pe);
      if (pm >= 0) o.append(o.length() > 0 ? " · " : "").append("Motor pili %").append(pm);
      if (o.length() > 0) b.append('\n').append(o);
      String engel = Json.metin(od, "olcer.ileriEngel", "");
      if (engel.equals("pil")) b.append("\nPil bitmek üzere: robot yürümez, şarj edin");
      else if (!engel.isEmpty()) b.append("\nÖnünde engel var: ileri gitmez");
    }
    if (nobet) b.append("\nNöbet açık");
    return b.toString();
  }

  /** Ekrandan yazılan ya da mikrofondan tanınan cümle. */
  void cumleIsle(int kaynak, String metin) {
    try {
      long simdi = System.currentTimeMillis();
      if (!ses.cumleKabul(kaynak, metin, simdi)) return;
      Ogrenme og = ogrenme;
      if (adDinleniyor && og != null) {
        adDinleniyor = false;
        Ogrenme.Yanit y = og.adSoylenisiEkle(metin);
        sonCumle = metin;
        sonKarar = y.tur;
        ileti("\"" + metin + "\" duyuldu. " + y.mesaj);
        bildir();
        return;
      }
      Eylemci e = eylemci;
      if (e == null) {
        ileti("Robot bağlı değil.");
        return;
      }
      Davranis d = davranis;
      if (d != null) d.etkinlik(simdi);
      Eylemci.Karar k = e.isle(metin);
      StringBuilder b = new StringBuilder(k.tur);
      for (Cozucu.Komut c : k.komutlar) b.append(" · ").append(c.ad);
      sonCumle = metin;
      sonKarar = b.toString();
      if (k.tur.equals("Otomatik") && tercih.acik("kopek.cevapHav")) {
        Govde g = govde;
        if (g != null) g.ses("hav", 1);
      }
    } catch (IOException x) {
      // ulaşılamadıysa eylem katmanı zaten söyler
    } catch (Throwable x) {
      sonKarar = "Hata: " + x;
    }
    bildir();
  }

  private void tik() {
    try {
      Davranis d = davranis;
      Map<String, Object> s = sonDurum;
      Eylemci e = eylemci;
      if (d == null || !bagli || s == null) return;
      boolean mesgul = !Json.metin(s, "hareket", "").isEmpty() || Json.tam(s, "motor.sol", 0) != 0 || Json.tam(s, "motor.sag", 0) != 0
          || (e != null && e.mesgul()) || konusuyor;
      d.tik(System.currentTimeMillis(), mesgul);
    } catch (Throwable x) {
      // zamanlayıcı hiçbir hatada durmamalı
    }
  }

  // ------------------------------------------------------------------ eylem katmanının telefondan istedikleri

  @Override
  public void soyle(String metin) {
    konusma.soyle(metin);
  }

  @Override
  public void sus() {
    konusma.sus();
  }

  @Override
  public void fotoKaydet(byte[] jpeg) {
    String ad = "kopek-" + System.currentTimeMillis() + ".jpg";
    try {
      if (Build.VERSION.SDK_INT >= 29) {  // galeride "Pictures/Kopek" klasörüne
        ContentValues v = new ContentValues();
        v.put(MediaStore.Images.Media.DISPLAY_NAME, ad);
        v.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
        v.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Kopek");
        Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
        if (u == null) throw new IOException("galeriye yazılamadı");
        try (OutputStream o = getContentResolver().openOutputStream(u)) {
          if (o == null) throw new IOException("galeriye yazılamadı");
          o.write(jpeg);
        }
      } else {
        File k = getExternalFilesDir("Fotograflar");
        if (k == null) throw new IOException("klasör yok");
        try (FileOutputStream o = new FileOutputStream(new File(k, ad))) {
          o.write(jpeg);
        }
      }
    } catch (Exception e) {
      ileti("Fotoğraf kaydedilemedi: " + e.getMessage());
    }
  }

  @Override
  public void kamera(boolean ac) {
    kameraAcik = ac;
    bildir();
  }

  @Override
  public void sesliMod(boolean hoparlor) {
    tercih.yaz("ses.cikis", hoparlor ? Tercihler.IKISI : Tercihler.KULAKLIK);
  }

  @Override
  public void nobet(boolean ac) {
    nobet = ac;
    oncekiIz = null;
    nobetSayac = 0;
    bildir();
  }

  @Override
  public void baglantiyiKes() {
    dinliyor = false;
    isler.execute(() -> {
      girisAyarla();
      baglantiyiKapat();
      bildir();
    });
  }

  /** Hazır komutlarla anlaşılamayan cümle: kişi ve mekân belleği istekleri karşılanır, gerisi (ileride) yapay zekâya gider. */
  @Override
  public void modeleSor(final String cumle) {
    final int sira = sohbetSira.incrementAndGet();
    yerelModel.durdur();  // önceki cümle için hâlâ düşünüyorsa bırak: yenisi geldi
    dusunme.execute(() -> {
      try {
        Sohbet s = sohbet;
        if (s == null) return;
        long simdi = System.currentTimeMillis();
        gecerliSira = sira;
        if (konusanKisi != null && simdi - sonSohbetMs > 180000) {  // uzun sessizlik: sohbet bitti say
          s.kapat(konusanKisi, sonSohbetMs);
          konusanKisi = null;
        }
        sonSohbetMs = simdi;
        s.enCokSozcuk = tercih.al("model.sozcuk");
        boolean modelVar = modelKoprusu.hazir();
        // Model cevabını yazarken tamamlanan her cümle hemen konuşma sırasına girer: robot cevabın bitmesini beklemez.
        final Konusma.Soz[] akan = {null};
        final long[] ilkCumleMs = {0};
        Sohbet.Cevap c = s.sor(cumle, konusanKisi, null, simdi, tercih.acik("model.akis") ? onden -> {
          if (sira != sohbetSira.get()) return;  // bu arada yeni cümle geldi: eskisinin kalanı söylenmez
          if (akan[0] == null) {
            akan[0] = konusma.basla();
            ilkCumleMs[0] = System.currentTimeMillis() - simdi;
          }
          konusma.ekle(akan[0], onden);
        } : null);
        long dusunmeMs = System.currentTimeMillis() - simdi;
        boolean bellekIstegi = c.tanitilan != null || c.mekanOgret != null;
        if (modelVar && !bellekIstegi && sira != sohbetSira.get()) return;  // bu cevap beklenirken yeni cümle geldi: eskisini söyleme
        if (c.tanitilan != null) {
          konusanKisi = c.tanitilan;
          if (kisiTanima.hazir()) {  // sonraki üç cümlenin sesi bu kişiye öğretilir
            tanitmaKalan = 3;  // üç örnek yeter; kısa cümleler sayılmaz, en çok altı cümle beklenir
            tanitmaDeneme = 6;
            tanitmaAlinan = 0;
            tanitmaIlk = null;
            tanitilan = c.tanitilan;
          }
        }
        if (akan[0] != null) {  // başı söylendi: yalnız kalan eklenir
          konusma.ekle(akan[0], c.kalan);
          konusma.bitir(akan[0]);
        } else {
          konusma.soyle(c.soz);
        }
        Eylemci e = eylemci;
        if (e != null && !c.komutlar.isEmpty()) e.calistir(c.komutlar);
        // Süre ve işlenen istem parçası ekranda görünür: telefonda hızın nasıl olduğunu görmek ve ayarlamak için.
        sonKarar = (c.modelden ? "Yapay zekâ (" + (dusunmeMs / 100) / 10.0 + " sn" + (akan[0] != null ? ", ilk cümle " + (ilkCumleMs[0] / 100) / 10.0 + " sn" : "") + ", " + yerelModel.sonIslenenParca() + " parça işlendi)" : "Sohbet") + (konusanKisi != null ? " · " + konusanKisi : "") + " → " + c.soz;
      } catch (Throwable x) {
        sonKarar = "Hata: " + x;
      }
      bildir();
    });
  }

  @Override
  public void onDestroy() {
    ornek = null;
    saat.shutdownNow();
    dusunme.shutdownNow();
    new Thread(yerelModel::bosalt, "kopek-model-bosalt").start();
    dinliyor = false;
    tanima.kapat();
    konusma.kapat();
    final ExecutorService i = isler;
    i.execute(this::baglantiyiKapat);
    i.shutdown();
    if (yayinKilidi != null) {
      try {
        yayinKilidi.release();
      } catch (RuntimeException e) {
        // zaten bırakılmış olabilir
      }
    }
    super.onDestroy();
  }
}
