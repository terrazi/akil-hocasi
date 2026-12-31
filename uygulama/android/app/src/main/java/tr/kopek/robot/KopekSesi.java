package tr.kopek.robot;

import android.content.Context;
import com.k2fsa.sherpa.onnx.GeneratedAudio;
import com.k2fsa.sherpa.onnx.OfflineTts;
import com.k2fsa.sherpa.onnx.OfflineTtsConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsModelConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsVitsModelConfig;
import java.io.File;
import kopek.ses.Ses;

/**
 * Köpeğin kendi konuşma sesi: telefonun içinde çalışan Türkçe ses (Piper), perdesi yükseltilerek
 * ince yavru köpek sesine çevrilir. Yüklenemezse uygulama telefonun kendi Türkçe sesini kullanır.
 */
final class KopekSesi {
  private volatile OfflineTts tts;
  volatile String durum = "yükleniyor";

  KopekSesi(final Context c) {
    Thread t = new Thread(() -> {
      try {
        File d = Varlik.cikar(c.getApplicationContext(), "kopek-sesi", "1");
        File model = null;
        File[] ic = d.listFiles();
        if (ic != null) for (File f : ic) if (f.getName().endsWith(".onnx")) model = f;
        if (model == null) throw new java.io.IOException("ses modeli bulunamadı");
        OfflineTtsVitsModelConfig v = new OfflineTtsVitsModelConfig();
        v.setModel(model.getAbsolutePath());
        v.setTokens(new File(d, "tokens.txt").getAbsolutePath());
        v.setDataDir(new File(d, "espeak-ng-data").getAbsolutePath());
        OfflineTtsModelConfig m = new OfflineTtsModelConfig();
        m.setVits(v);
        m.setNumThreads(2);
        OfflineTtsConfig k = new OfflineTtsConfig();
        k.setModel(m);
        tts = new OfflineTts(null, k);
        durum = "";
      } catch (Throwable e) {
        durum = "Köpek sesi başlatılamadı (telefonun sesi kullanılacak): " + e.getMessage();
      }
    }, "kopek-ses-yukle");
    t.setDaemon(true);
    t.start();
  }

  boolean hazir() {
    return tts != null;
  }

  /**
   * hiz: 1,0 olağan; perde: 1,0 olağan, 1,6 ince yavru köpek. Perde, sesi önce yavaş üretip sonra
   * hızlandırarak yükseltilir; böylece konuşma süresi değişmez, ses incelir.
   */
  synchronized Ses.Kayit uret(String metin, float hiz, float perde) {
    OfflineTts t = tts;
    if (t == null) return null;
    try {
      float p = Math.max(0.6f, Math.min(2.0f, perde));
      GeneratedAudio a = t.generate(metin, 0, Math.max(0.4f, Math.min(2.5f, hiz / p)));
      float[] f = a.getSamples();
      if (f == null || f.length == 0) return null;
      short[] s = new short[f.length];
      for (int i = 0; i < f.length; i++) s[i] = (short) Math.max(-32768, Math.min(32767, Math.round(f[i] * 32767f)));
      int hz = a.getSampleRate();
      return new Ses.Kayit(Ses.ornekle(s, Math.round(hz * p), hz), hz);
    } catch (Throwable e) {
      return null;
    }
  }
}
