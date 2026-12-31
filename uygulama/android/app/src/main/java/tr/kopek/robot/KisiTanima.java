package tr.kopek.robot;

import android.content.Context;
import com.k2fsa.sherpa.onnx.OnlineStream;
import com.k2fsa.sherpa.onnx.SpeakerEmbeddingExtractor;
import com.k2fsa.sherpa.onnx.SpeakerEmbeddingExtractorConfig;
import java.io.File;

/** Bir konuşmanın "ses izini" çıkarır (telefonun içinde, internetsiz). İzler IzDeposu'nda kişilerle eşleştirilir. */
final class KisiTanima {
  static final int EN_AZ_ORNEK = 16000 * 3 / 2;  // 1,5 saniyeden kısa konuşmadan kişi çıkarılmaz
  private volatile SpeakerEmbeddingExtractor cikarici;
  volatile String durum = "yükleniyor";

  KisiTanima(final Context c) {
    Thread t = new Thread(() -> {
      try {
        File m = Varlik.cikar(c.getApplicationContext(), "kisi-tanima.onnx", "1");
        cikarici = new SpeakerEmbeddingExtractor(null, new SpeakerEmbeddingExtractorConfig(m.getAbsolutePath(), 2, false, "cpu"));
        durum = "";
      } catch (Throwable e) {  // model ya da yerel kitaplık yoksa uygulama kişi tanımadan çalışır
        durum = "Kişi tanıma başlatılamadı: " + e.getMessage();
      }
    }, "kopek-kisi-yukle");
    t.setDaemon(true);
    t.start();
  }

  boolean hazir() {
    return cikarici != null;
  }

  /** 16 kHz tek kanal konuşmadan iz çıkarır; hazır değilse ya da konuşma çok kısaysa null. */
  synchronized float[] iz(short[] ses, int adet) {
    SpeakerEmbeddingExtractor e = cikarici;
    if (e == null || ses == null || adet < EN_AZ_ORNEK) return null;
    OnlineStream akis = null;
    try {
      float[] f = new float[adet];
      for (int i = 0; i < adet; i++) f[i] = ses[i] / 32768f;
      akis = e.createStream();
      akis.acceptWaveform(f, 16000);
      akis.inputFinished();
      return e.isReady(akis) ? e.compute(akis) : null;
    } catch (Throwable x) {
      return null;
    } finally {
      if (akis != null) akis.release();
    }
  }
}
