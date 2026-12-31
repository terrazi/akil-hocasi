package tr.kopek.robot;

import android.content.Context;
import android.content.res.AssetManager;
import android.media.AudioDeviceInfo;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.os.Build;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import kopek.ag.Json;
import kopek.davranis.Tercihler;
import kopek.ses.Ses;
import org.vosk.Model;
import org.vosk.Recognizer;

/**
 * Konuşma tanıma (Vosk, Türkçe, telefonun içinde; internete çıkmaz). İki kaynaktan dinleyebilir:
 * telefonun ya da Bluetooth kulaklığın mikrofonu ve robotun iki mikrofonu.
 */
final class Tanima {
  interface Dinleyici {
    void cumle(int kaynak, String metin);

    void ara(int kaynak, String metin);

    void hazir(boolean tamam, String ileti);
  }

  private static final String MODEL = "model-tr", SURUM = "kuruldu-1";
  private final Context c;
  private final Dinleyici dinleyici;
  private volatile Model model;
  private volatile boolean telefonAcik = false, kapandi = false;
  private volatile long susKadar = 0;
  private Thread telefonIsi;
  private Recognizer robotTaniyici;
  private boolean robotAkiyor = false;
  private final short[] karisik = new short[320];
  private String sonAra = "";

  Tanima(Context c, Dinleyici dinleyici) {
    this.c = c.getApplicationContext();
    this.dinleyici = dinleyici;
    Thread t = new Thread(this::yukle, "kopek-tanima-yukle");
    t.setDaemon(true);
    t.start();
  }

  boolean hazir() {
    return model != null;
  }

  private void yukle() {
    try {
      File hedef = new File(c.getFilesDir(), MODEL);
      if (!new File(hedef, SURUM).exists()) {  // ilk açılış: modeli uygulamanın içinden dosyalara çıkar
        sil(hedef);
        kopyala(c.getAssets(), MODEL, hedef);
        if (!new File(hedef, SURUM).createNewFile()) throw new IOException("model kurulamadı");
      }
      model = new Model(hedef.getAbsolutePath());
      dinleyici.hazir(true, "");
    } catch (Throwable e) {  // yerel kitaplık yüklenemezse de uygulama açık kalsın
      dinleyici.hazir(false, "Konuşma tanıma başlatılamadı: " + e.getMessage());
    }
  }

  private static void sil(File f) {
    File[] ic = f.listFiles();
    if (ic != null) for (File x : ic) sil(x);
    f.delete();
  }

  private static void kopyala(AssetManager am, String yol, File hedef) throws IOException {
    String[] ic = am.list(yol);
    if (ic == null || ic.length == 0) {  // dosya
      try (InputStream in = am.open(yol); OutputStream out = new FileOutputStream(hedef)) {
        byte[] b = new byte[65536];
        for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
      }
      return;
    }
    if (!hedef.isDirectory() && !hedef.mkdirs()) throw new IOException("klasör açılamadı");
    for (String ad : ic) kopyala(am, yol + "/" + ad, new File(hedef, ad));
  }

  /** Telefon konuşurken mikrofon kendi sesini duymasın diye verilen süre boyunca dinlemeyi yok sayar. */
  void sustur(long ms) {
    susKadar = System.currentTimeMillis() + ms;
  }

  private void besle(Recognizer r, int kaynak, short[] b, int n) {
    if (r.acceptWaveForm(b, n)) {
      String metin = sonuc(r.getResult(), "text");
      sonAra = "";
      if (!metin.isEmpty()) dinleyici.cumle(kaynak, metin);
    } else {
      String ara = sonuc(r.getPartialResult(), "partial");
      if (!ara.isEmpty() && !ara.equals(sonAra)) {
        sonAra = ara;
        dinleyici.ara(kaynak, ara);
      }
    }
  }

  private static String sonuc(String json, String alan) {
    try {
      return Json.metin(Json.nesne(json), alan, "").trim();
    } catch (RuntimeException e) {
      return "";
    }
  }

  // ------------------------------------------------------------------ telefon ya da kulaklık mikrofonu

  synchronized void telefonMikrofonu(boolean ac) {
    if (ac == telefonAcik || (ac && model == null)) return;
    telefonAcik = ac;
    if (ac) {
      telefonIsi = new Thread(this::telefonDongusu, "kopek-mikrofon-telefon");
      telefonIsi.setDaemon(true);
      telefonIsi.start();
    } else if (telefonIsi != null) {
      telefonIsi.interrupt();
      telefonIsi = null;
    }
  }

  /** Bluetooth kulaklık varsa mikrofonunu seçer; seçildiyse true döner. */
  private boolean kulaklikSec(AudioManager am, boolean ac) {
    try {
      if (Build.VERSION.SDK_INT >= 31) {
        if (!ac) {
          am.clearCommunicationDevice();
          return false;
        }
        for (AudioDeviceInfo d : am.getAvailableCommunicationDevices())
          if (d.getType() == AudioDeviceInfo.TYPE_BLUETOOTH_SCO || d.getType() == AudioDeviceInfo.TYPE_BLE_HEADSET) return am.setCommunicationDevice(d);
        return false;
      }
      if (ac && am.isBluetoothScoAvailableOffCall()) {
        boolean var = false;
        for (AudioDeviceInfo d : am.getDevices(AudioManager.GET_DEVICES_INPUTS)) if (d.getType() == AudioDeviceInfo.TYPE_BLUETOOTH_SCO) var = true;
        if (!var) return false;
        am.startBluetoothSco();
        am.setBluetoothScoOn(true);
        return true;
      }
      am.setBluetoothScoOn(false);
      am.stopBluetoothSco();
    } catch (RuntimeException e) {
      // izin yoksa ya da kulaklık o an ayrıldıysa telefonun kendi mikrofonu kullanılır
    }
    return false;
  }

  private void telefonDongusu() {
    AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
    boolean kulaklik = kulaklikSec(am, true);
    Konusma.aramaKanali = kulaklik;
    AudioRecord kayit = null;
    Recognizer r = null;
    try {
      int enAz = AudioRecord.getMinBufferSize(16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
      kayit = new AudioRecord(kulaklik ? MediaRecorder.AudioSource.VOICE_COMMUNICATION : MediaRecorder.AudioSource.VOICE_RECOGNITION, 16000,
          AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(enAz, 12800));
      if (kayit.getState() != AudioRecord.STATE_INITIALIZED) throw new IOException("mikrofon açılamadı");
      r = new Recognizer(model, 16000f);
      kayit.startRecording();
      short[] b = new short[1600];
      boolean susuyordu = false;
      while (telefonAcik && !kapandi) {
        int n = kayit.read(b, 0, b.length);
        if (n <= 0) {
          if (n < 0) throw new IOException("mikrofon okunamadı");
          continue;
        }
        if (System.currentTimeMillis() < susKadar) {
          susuyordu = true;
          continue;
        }
        if (susuyordu) {  // konuşma bitti: yarım kalan tanımayı at
          susuyordu = false;
          r.reset();
        }
        besle(r, Tercihler.KULAKLIK, b, n);
      }
    } catch (Throwable e) {
      if (telefonAcik) dinleyici.hazir(false, "Mikrofon dinlenemiyor: " + e.getMessage());
      telefonAcik = false;
    } finally {
      if (kayit != null) {
        try {
          kayit.stop();
        } catch (RuntimeException e) {
          // başlamamış olabilir
        }
        kayit.release();
      }
      if (r != null) r.close();
      kulaklikSec(am, false);
      Konusma.aramaKanali = false;
    }
  }

  // ------------------------------------------------------------------ robotun mikrofonları

  /** MikAlici'dan gelen 20 ms'lik ses. kabul false ise (robot konuşuyor) ses atılır. */
  synchronized void robotSesi(short[] sol, short[] sag, boolean kabul) {
    Model m = model;
    if (m == null || kapandi) return;
    try {
      if (robotTaniyici == null) robotTaniyici = new Recognizer(m, 16000f);
      if (!kabul) {
        if (robotAkiyor) robotTaniyici.reset();
        robotAkiyor = false;
        return;
      }
      robotAkiyor = true;
      Ses.karistir(sol, sag, karisik);
      besle(robotTaniyici, Tercihler.ROBOT, karisik, karisik.length);
    } catch (Throwable e) {
      // tek paketteki hata akışı durdurmasın
    }
  }

  synchronized void kapat() {
    kapandi = true;
    telefonAcik = false;
    if (telefonIsi != null) telefonIsi.interrupt();
    if (robotTaniyici != null) robotTaniyici.close();
    robotTaniyici = null;
  }
}
