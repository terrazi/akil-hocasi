package kopek.ag;

import java.io.IOException;

/** Robotun "tamam":false ile döndürdüğü hata (ör. aralık dışı ayar). Bağlantı sorunları düz IOException'dır. */
public final class RobotHatasi extends IOException {
  private static final long serialVersionUID = 1L;
  public final int kod;

  public RobotHatasi(int kod, String mesaj) {
    super(mesaj);
    this.kod = kod;
  }
}
