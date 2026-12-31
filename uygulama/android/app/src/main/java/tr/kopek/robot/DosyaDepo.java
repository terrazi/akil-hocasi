package tr.kopek.robot;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import kopek.Depo;

/** Öğrenilen sözleri ve tercihleri uygulamanın kendi klasöründe saklar. */
final class DosyaDepo implements Depo {
  private final File dosya;

  DosyaDepo(File dosya) {
    this.dosya = dosya;
  }

  @Override
  public synchronized String oku() {
    if (!dosya.exists()) return "";
    try (FileInputStream in = new FileInputStream(dosya)) {
      byte[] b = new byte[(int) Math.min(dosya.length(), 1 << 20)];
      int n = 0;
      while (n < b.length) {
        int r = in.read(b, n, b.length - n);
        if (r < 0) break;
        n += r;
      }
      return new String(b, 0, n, StandardCharsets.UTF_8);
    } catch (IOException e) {
      return "";
    }
  }

  @Override
  public synchronized void yaz(String metin) {
    File gecici = new File(dosya.getPath() + ".yeni");
    try (FileOutputStream out = new FileOutputStream(gecici)) {  // önce yanına yaz, sonra değiştir: yarım dosya kalmasın
      out.write(metin.getBytes(StandardCharsets.UTF_8));
      out.getFD().sync();
    } catch (IOException e) {
      return;
    }
    if (!gecici.renameTo(dosya)) gecici.delete();
  }
}
