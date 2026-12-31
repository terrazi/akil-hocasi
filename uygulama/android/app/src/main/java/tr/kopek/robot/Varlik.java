package tr.kopek.robot;

import android.content.Context;
import android.content.res.AssetManager;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Uygulamanın içindeki model dosyalarını (konuşma tanıma, köpek sesi, kişi tanıma) ilk açılışta telefonun dosyalarına çıkarır. */
final class Varlik {
  private Varlik() {}

  /** assetYol bir dosya ya da klasör olabilir. Daha önce çıkarıldıysa yeniden kopyalamaz. */
  static synchronized File cikar(Context c, String assetYol, String surum) throws IOException {
    File hedef = new File(c.getFilesDir(), assetYol);
    File isaret = new File(c.getFilesDir(), assetYol.replace('/', '_') + ".kuruldu-" + surum);
    if (isaret.exists() && hedef.exists()) return hedef;
    sil(hedef);
    kopyala(c.getAssets(), assetYol, hedef);
    if (!hedef.exists() || !isaret.createNewFile()) throw new IOException(assetYol + " kurulamadı");
    return hedef;
  }

  private static void sil(File f) {
    File[] ic = f.listFiles();
    if (ic != null) for (File x : ic) sil(x);
    f.delete();
  }

  private static void kopyala(AssetManager am, String yol, File hedef) throws IOException {
    String[] ic = am.list(yol);
    if (ic == null || ic.length == 0) {  // dosya
      File ust = hedef.getParentFile();
      if (ust != null && !ust.isDirectory() && !ust.mkdirs()) throw new IOException("klasör açılamadı");
      try (InputStream in = am.open(yol); OutputStream out = new FileOutputStream(hedef)) {
        byte[] b = new byte[65536];
        for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
      }
      return;
    }
    if (!hedef.isDirectory() && !hedef.mkdirs()) throw new IOException("klasör açılamadı");
    for (String ad : ic) kopyala(am, yol + "/" + ad, new File(hedef, ad));
  }
}
