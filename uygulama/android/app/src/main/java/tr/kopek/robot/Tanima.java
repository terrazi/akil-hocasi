package tr.kopek.robot;

import android.content.Context;
import android.media.AudioDeviceInfo;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.os.Build;
import java.io.File;
import java.io.IOException;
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
    /** ses: cümlenin 16 kHz tek kanal kaydı (konuşanı tanımak için). */
    void cumle(int kaynak, String metin, short[] ses, int adet);

    void ara(int kaynak, String metin);

    void hazir(boolean tamam, String ileti);
  }

  private static final String MODEL = "model-tr";
  private static final int BIRIKIM = 16000 * 12;  // bir cümlenin sesi en çok 12 sn tutulur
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
  private final short[][] biriken = {new short[BIRIKIM], new short[BIRIKIM]};  // 0 telefon, 1 robot
  private final int[] birikenAdet = {0, 0};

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
      File hedef = Varlik.cikar(c, MODEL, "1");  // ilk açılışta modeli uygulamanın içinden dosyalara çıkarır
      model = new Model(hedef.getAbsolutePath());
      dinleyici.hazir(true, "");
    } catch (Throwable e) {  // yerel kitaplık yüklenemezse de uygulama açık kalsın
      dinleyici.hazir(false, "Konuşma tanıma başlatılamadı: " + e.getMessage());
    }
  }

  /** Telefon konuşurken mikrofon kendi sesini duymasın diye verilen süre boyunca dinlemeyi yok sayar. */
  void sustur(long ms) {
    susKadar = System.currentTimeMillis() + ms;
  }

  private void besle(Recognizer r, int kaynak, short[] b, int n) {
    int no = kaynak == Tercihler.ROBOT ? 1 : 0;
    short[] kayit = biriken[no];
    int yer = Math.min(n, kayit.length - birikenAdet[no]);
    if (yer > 0) {
      System.arraycopy(b, 0, kayit, birikenAdet[no], yer);
      birikenAdet[no] += yer;
    }
    if (r.acceptWaveForm(b, n)) {
      String metin = sonuc(r.getResult(), "text");
      sonAra = "";
      int adet = birikenAdet[no];
      birikenAdet[no] = 0;
      if (!metin.isEmpty()) dinleyici.cumle(kaynak, metin, java.util.Arrays.copyOf(kayit, adet), adet);
    } else {
      String ara = sonuc(r.getPartialResult(), "partial");
      if (ara.isEmpty() && birikenAdet[no] > 8000) {  // henüz konuşma yok: yalnız son yarım saniyeyi tut
        System.arraycopy(kayit, birikenAdet[no] - 8000, kayit, 0, 8000);
        birikenAdet[no] = 8000;
      }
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
          birikenAdet[0] = 0;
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
        birikenAdet[1] = 0;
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
