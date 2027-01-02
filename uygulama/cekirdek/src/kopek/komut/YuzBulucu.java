package kopek.komut;

import java.io.IOException;

/**
 * Kamera karesinde yüz bulan parça. Uygulama telefonun kendi yüz bulucusunu bağlar; sınamalar sahtesini verir.
 * Robot bunu "gel" denince kişiyi aramak, yaklaşırken ve takip ederken yönünü düzeltmek için kullanır.
 * Yüzün kime ait olduğuna bakılmaz: kişiler sesinden tanınır.
 */
public interface YuzBulucu {
  /** Karedeki bir yüz. Değerler görüntünün enine ve boyuna oranlıdır. */
  final class Yuz {
    /** Yüzün ortası: x 0 sol kenar, 1 sağ kenar; y 0 üst kenar, 1 alt kenar. */
    public final double x, y;
    /** Yüzün eni, görüntünün enine oranla (yakındaki yüz büyük görünür). */
    public final double genislik;

    public Yuz(double x, double y, double genislik) {
      this.x = x;
      this.y = y;
      this.genislik = genislik;
    }
  }

  /** Karedeki (JPEG baytları) en büyük yüz; yüz yoksa null. */
  Yuz bul(byte[] jpeg) throws IOException;
}
