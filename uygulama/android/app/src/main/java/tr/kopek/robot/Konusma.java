package tr.kopek.robot;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.io.File;
import java.io.FileInputStream;
import java.util.Locale;
import kopek.ag.HoparlorGonderici;
import kopek.davranis.SesYonetici;
import kopek.davranis.Tercihler;
import kopek.ses.Ses;

/**
 * Robotun konuşma sesi: telefonun Türkçe konuşma motoru, perdesi yükseltilerek (ince yavru köpek sesi).
 * Her söz önce ses dosyasına üretilir; sonra tercihe göre kulaklıkta çalınır ve/veya robotun hoparlörüne yollanır.
 */
final class Konusma {
  interface Dinleyici {
    void basladi(boolean robottan, int sureMs);

    void bitti();
  }

  private final Tercihler t;
  private final SesYonetici ses;
  private final Dinleyici dinleyici;
  private final File klasor;
  private final Handler ana = new Handler(Looper.getMainLooper());
  private final TextToSpeech tts;
  private volatile boolean hazir = false;
  private volatile HoparlorGonderici hoparlor;
  private final KopekSesi kopekSesi;
  private final Object siraKilidi = new Object();
  private final java.util.concurrent.ExecutorService uretici = java.util.concurrent.Executors.newSingleThreadExecutor();
  private AudioTrack calan;
  private int sayac = 0;
  private volatile String gecerli = "";  // en son istenen söz; öncekiler üretilse de çalınmaz
  private final Runnable bitis = this::bitir;
  /** Bluetooth kulaklık arama kanalındaysa (mikrofonu kullanılıyorsa) ses de o kanaldan verilir. */
  static volatile boolean aramaKanali = false;

  Konusma(Context c, Tercihler t, SesYonetici ses, KopekSesi kopekSesi, Dinleyici dinleyici) {
    this.kopekSesi = kopekSesi;
    this.t = t;
    this.ses = ses;
    this.dinleyici = dinleyici;
    klasor = c.getCacheDir();
    tts = new TextToSpeech(c.getApplicationContext(), durum -> {
      if (durum != TextToSpeech.SUCCESS) return;
      kur();
    });
  }

  private void kur() {
    try {
      int r = tts.setLanguage(new Locale("tr", "TR"));
      hazir = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
      tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
        @Override
        public void onStart(String kimlik) {}

        @Override
        public void onDone(String kimlik) {
          uretildi(kimlik);
        }

        @Override
        public void onError(String kimlik) {
          new File(klasor, kimlik + ".wav").delete();
        }
      });
    } catch (RuntimeException e) {
      hazir = false;
    }
  }

  boolean hazir() {
    return hazir;
  }

  void hoparlorAta(HoparlorGonderici h) {
    hoparlor = h;
  }

  /**
   * Süren bir söz. Cümleleri sırayla üretilip çalınır; yapay zekâ cevabını yazarken cümleler buna tek tek eklenir,
   * böylece robot cevabın bitmesini beklemeden konuşmaya başlar. Yeni bir söz başlayınca kalanı söylenmez.
   */
  final class Soz {
    final String kimlik;
    /** Köpeğin kendi sesiyle mi; değilse telefonun sesi kullanılır: cümleler biriktirilir, söz bitince hepsi birden söylenir. */
    final boolean kopek;
    final float hiz, perde;
    long bitis = 0;  // çalınan son cümlenin biteceği an (yalnız üretici iş parçacığı kullanır)
    final StringBuilder yedek = new StringBuilder();

    Soz(String kimlik, boolean kopek, float hiz, float perde) {
      this.kimlik = kimlik;
      this.kopek = kopek;
      this.hiz = hiz;
      this.perde = perde;
    }
  }

  /** Yeni söz başlatır (önceki söz cümle arasında kesilir). Ardından {@link #ekle} ile cümle verilir, {@link #bitir} ile kapatılır. */
  synchronized Soz basla() {
    final String kimlik = "soz" + (++sayac);
    gecerli = kimlik;
    synchronized (siraKilidi) {
      siraKilidi.notifyAll();  // önceki söz cümle arasında bekliyorsa bıraksın
    }
    return new Soz(kimlik, kopekSesi != null && kopekSesi.hazir() && t.acik("ses.motor"), t.al("ses.hiz") / 100f, t.al("ses.perde") / 100f);
  }

  /** Söze cümle (ya da birkaç cümle) ekler. Öncekiler çalınırken bu üretilir; sırası gelince çalınır. */
  void ekle(final Soz s, final String metin) {
    if (s == null || metin == null || metin.trim().isEmpty()) return;
    if (!s.kopek) {
      synchronized (s.yedek) {
        s.yedek.append(metin.trim()).append(' ');
      }
      return;
    }
    try {
      uretici.execute(() -> {
        // Cümle cümle: ilki hazır olunca çalmaya başlar, o çalarken sonraki üretilir. Yeni söz gelirse kalanlar söylenmez.
        for (String cumle : kopek.ses.Cumleler.bol(metin)) {
          if (!s.kimlik.equals(gecerli)) return;
          Ses.Kayit k = kopekSesi.uret(cumle, s.hiz, s.perde);
          if (k == null) continue;
          synchronized (siraKilidi) {
            long kalan;
            while (s.kimlik.equals(gecerli) && (kalan = s.bitis - android.os.SystemClock.uptimeMillis()) > 0) {
              try {
                siraKilidi.wait(kalan);
              } catch (InterruptedException e) {
                return;
              }
            }
          }
          if (!s.kimlik.equals(gecerli)) return;
          cal(k);
          s.bitis = android.os.SystemClock.uptimeMillis() + k.sureMs() + 80;  // cümleler arasında kısa soluk
        }
      });
    } catch (java.util.concurrent.RejectedExecutionException e) {
      // uygulama kapanıyor: söz atlanır
    }
  }

  /** Sözün sonu: eklenecek cümle kalmadı. (Telefonun kendi sesi kullanılıyorsa biriken söz şimdi söylenir.) */
  void bitir(Soz s) {
    if (s == null || s.kopek) return;
    String metin;
    synchronized (s.yedek) {
      metin = s.yedek.toString().trim();
      s.yedek.setLength(0);
    }
    if (metin.isEmpty() || !hazir || !s.kimlik.equals(gecerli)) return;
    try {  // yedek: telefonun kendi Türkçe sesi, perdesi yükseltilerek
      tts.setPitch(s.perde);
      tts.setSpeechRate(s.hiz);
      tts.synthesizeToFile(metin, new Bundle(), new File(klasor, s.kimlik + ".wav"), s.kimlik);
    } catch (RuntimeException e) {
      // konuşma motoru yanıt vermiyorsa söz atlanır
    }
  }

  /** Tek seferde söylenen söz. */
  void soyle(final String metin) {
    if (metin == null || metin.trim().isEmpty()) return;
    Soz s = basla();
    ekle(s, metin);
    bitir(s);
  }

  private void uretildi(String kimlik) {
    File f = new File(klasor, kimlik + ".wav");
    try {
      if (!kimlik.equals(gecerli)) return;  // bu arada yeni söz istendi ya da susturuldu
      byte[] b = new byte[(int) Math.min(f.length(), 8 << 20)];
      try (FileInputStream in = new FileInputStream(f)) {
        int n = 0;
        while (n < b.length) {
          int r = in.read(b, n, b.length - n);
          if (r < 0) break;
          n += r;
        }
      }
      cal(Ses.wavCoz(b));
    } catch (Exception e) {
      // bozuk ya da okunamayan dosya: söz atlanır
    } finally {
      f.delete();
    }
  }

  private synchronized void cal(Ses.Kayit k) {
    if (k.ornek.length == 0) return;
    durdur();
    HoparlorGonderici h = hoparlor;
    boolean robottan = ses.cikisRobot() && h != null;
    if (robottan) h.soyle(Ses.ornekle(k.ornek, k.hiz, 16000), true);
    if (ses.cikisKulaklik() || !robottan) {
      try {
        AudioTrack at = new AudioTrack.Builder()
            .setAudioAttributes(new AudioAttributes.Builder().setUsage(aramaKanali ? AudioAttributes.USAGE_VOICE_COMMUNICATION : AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
            .setAudioFormat(new AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(k.hiz).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
            .setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(k.ornek.length * 2).build();
        at.write(k.ornek, 0, k.ornek.length);
        at.setVolume(t.al("ses.kulaklik") / 100f);
        at.play();
        calan = at;
      } catch (RuntimeException e) {
        calan = null;
      }
    }
    dinleyici.basladi(robottan, k.sureMs());
    ana.removeCallbacks(bitis);
    ana.postDelayed(bitis, k.sureMs() + 250L);
  }

  private synchronized void durdur() {
    AudioTrack at = calan;
    calan = null;
    if (at != null) {
      try {
        at.stop();
      } catch (RuntimeException e) {
        // zaten durmuş olabilir
      }
      at.release();
    }
  }

  private void bitir() {
    durdur();
    dinleyici.bitti();
  }

  /** Konuşmayı hemen keser. */
  void sus() {
    gecerli = "";
    synchronized (siraKilidi) {
      siraKilidi.notifyAll();
    }
    try {
      tts.stop();
    } catch (RuntimeException e) {
      // motor kapalıysa önemsiz
    }
    HoparlorGonderici h = hoparlor;
    if (h != null) h.sus();
    ana.removeCallbacks(bitis);
    bitir();
  }

  void kapat() {
    ana.removeCallbacks(bitis);
    durdur();
    uretici.shutdownNow();
    try {
      tts.shutdown();
    } catch (RuntimeException e) {
      // kapanırken hata önemsiz
    }
  }
}
