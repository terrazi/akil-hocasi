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
import kopek.sohbet.Sohbet;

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
  private ScheduledExecutorService saat;
  private WifiManager.MulticastLock yayinKilidi;

  volatile Govde govde;
  volatile Goz goz;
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
    saat = Executors.newScheduledThreadPool(2);
    kisiTanima = new KisiTanima(this);
    kopekSesi = new KopekSesi(this);
    sesIzleri = new IzDeposu(new DosyaDepo(new File(getFilesDir(), "ses-izleri.txt")), 0.65, 0.35, 0.10, 15);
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

  private synchronized void kur(Govde g) throws IOException {
    if (cozucu == null) {
      cozucu = new Cozucu(new InputStreamReader(getAssets().open("komutlar.tsv"), StandardCharsets.UTF_8));
      ogrenme = new Ogrenme(cozucu, new DosyaDepo(new File(getFilesDir(), "ogrenilenler.txt")));
      bellek = new Bellek(new DosyaDepo(new File(getFilesDir(), "bellek.txt")), 15);
      sohbet = new Sohbet(null, bellek, cozucu, () -> ogrenme.robotAdi());  // yapay zekâ modeli sonraki sürümde bağlanacak
    }
    hoparlor = new HoparlorGonderici(g, ag, null);
    konusma.hoparlorAta(hoparlor);
    eylemci = new Eylemci(g, this, ogrenme, tercih);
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

  private void sohbetiKapat() {
    Sohbet s = sohbet;
    if (s != null && konusanKisi != null) s.kapat(konusanKisi, sonSohbetMs);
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

  /** Ekranda gösterilecek ek durum satırları (model yükleme sorunları, konuşan kişi). */
  String ekDurum() {
    StringBuilder b = new StringBuilder();
    if (!tanimaDurumu.isEmpty()) b.append('\n').append(tanimaDurumu);
    if (kopekSesi.durum.startsWith("Köpek")) b.append('\n').append(kopekSesi.durum);
    if (kisiTanima.durum.startsWith("Kişi")) b.append('\n').append(kisiTanima.durum);
    if (konusanKisi != null) b.append("\nKonuşan: ").append(konusanKisi);
    if (tanitilan != null) b.append("\n").append(tanitilan).append(" için ses öğreniliyor…");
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
    isler.execute(() -> {
      try {
        Sohbet s = sohbet;
        if (s == null) return;
        long simdi = System.currentTimeMillis();
        if (konusanKisi != null && simdi - sonSohbetMs > 180000) {  // uzun sessizlik: sohbet bitti say
          s.kapat(konusanKisi, sonSohbetMs);
          konusanKisi = null;
        }
        sonSohbetMs = simdi;
        Sohbet.Cevap c = s.sor(cumle, konusanKisi, null, simdi);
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
        if (c.unutulan != null) {
          sesIzleri.unut(c.unutulan);
          konusanKisi = null;
          tanitilan = null;
        }
        konusma.soyle(c.soz);
        Eylemci e = eylemci;
        if (e != null && !c.komutlar.isEmpty()) e.calistir(c.komutlar);
        sonKarar = "Sohbet" + (konusanKisi != null ? " · " + konusanKisi : "") + " → " + c.soz;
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
