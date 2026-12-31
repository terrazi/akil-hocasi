package kopek;

/** Kalıcı küçük metin kaydı (öğrenilen sözler, tercihler). Telefonda dosya, sınamalarda bellek. */
public interface Depo {
  /** Kayıt yoksa boş metin. */
  String oku();

  void yaz(String metin);
}
