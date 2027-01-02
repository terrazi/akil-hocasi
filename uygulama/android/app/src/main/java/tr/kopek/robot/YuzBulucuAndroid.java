package tr.kopek.robot;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.PointF;
import android.media.FaceDetector;
import java.io.IOException;
import kopek.komut.YuzBulucu;

/**
 * Telefonun kendi yüz bulucusu (Android'in içindedir; ek kitaplık, internet ya da başka bir hizmet gerekmez).
 * Robot bununla "gel" denince kişiyi arar, yaklaşırken ve takip ederken yönünü düzeltir. Yüzün kime ait olduğuna
 * bakmaz. Karşıdan görünen, iki gözü seçilebilen yüzleri bulur; yandan, çok uzaktan ya da karanlıkta bulamayabilir.
 */
final class YuzBulucuAndroid implements YuzBulucu {
  private static final int EN_COK_YUZ = 4;

  @Override
  public Yuz bul(byte[] jpeg) throws IOException {
    if (jpeg == null || jpeg.length == 0) throw new IOException("kare yok");
    BitmapFactory.Options secenek = new BitmapFactory.Options();
    secenek.inPreferredConfig = Bitmap.Config.RGB_565;  // yüz bulucu yalnız bu biçimi kabul eder
    Bitmap resim;
    try {
      resim = BitmapFactory.decodeByteArray(jpeg, 0, jpeg.length, secenek);
    } catch (OutOfMemoryError e) {
      throw new IOException("kare belleğe sığmadı");
    }
    if (resim == null) throw new IOException("kare çözülemedi");
    try {
      int en = resim.getWidth() & ~1, boy = resim.getHeight();  // en çift sayı olmalı
      if (en < 32 || boy < 32) return null;
      if (en != resim.getWidth() || resim.getConfig() != Bitmap.Config.RGB_565) {
        Bitmap uygun = Bitmap.createBitmap(en, boy, Bitmap.Config.RGB_565);
        new android.graphics.Canvas(uygun).drawBitmap(resim, 0, 0, null);
        resim.recycle();
        resim = uygun;
      }
      FaceDetector.Face[] yuzler = new FaceDetector.Face[EN_COK_YUZ];
      int adet = new FaceDetector(en, boy, EN_COK_YUZ).findFaces(resim, yuzler);
      Yuz enBuyuk = null;
      PointF orta = new PointF();
      for (int i = 0; i < adet; i++) {
        FaceDetector.Face f = yuzler[i];
        if (f == null || f.confidence() < 0.4f) continue;
        f.getMidPoint(orta);  // iki gözün ortası
        double genislik = f.eyesDistance() * 2.4 / en;  // yüzün eni, göz arası uzaklığın yaklaşık 2,4 katıdır
        if (enBuyuk == null || genislik > enBuyuk.genislik) enBuyuk = new Yuz(orta.x / en, orta.y / boy, genislik);
      }
      return enBuyuk;
    } catch (RuntimeException e) {
      throw new IOException("yüz aranırken hata: " + e);
    } finally {
      resim.recycle();
    }
  }
}
