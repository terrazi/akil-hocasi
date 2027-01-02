package tr.kopek.robot;

import android.app.Activity;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.InputType;
import android.widget.Button;
import android.widget.CompoundButton;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.Switch;
import android.widget.TextView;
import android.widget.Toast;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import kopek.ag.Govde;
import kopek.ag.Json;
import kopek.ag.Kart;
import kopek.ag.Kesif;
import kopek.davranis.Tercihler;

/** Ayarlar: robotun adresi ve Wi-Fi'si, telefondaki tercihler, gövde ve göz kartlarının bütün ayarları. */
public final class AyarEkrani extends Activity {
  private interface Yazici {
    void yaz(int deger) throws IOException;
  }

  private final Handler ana = new Handler(Looper.getMainLooper());
  private LinearLayout kok;

  private int dp(int v) {
    return Math.round(v * getResources().getDisplayMetrics().density);
  }

  private void uyar(final String m) {
    ana.post(() -> Toast.makeText(this, m, Toast.LENGTH_LONG).show());
  }

  private TextView yazi(String m, boolean kalin) {
    TextView t = new TextView(this);
    t.setText(m);
    if (kalin) {
      t.setTextSize(17);
      t.setTypeface(null, android.graphics.Typeface.BOLD);
      t.setPadding(0, dp(18), 0, dp(6));
    }
    return t;
  }

  private Button dugme(String m, android.view.View.OnClickListener t) {
    Button b = new Button(this);
    b.setText(m);
    b.setAllCaps(false);
    b.setOnClickListener(t);
    return b;
  }

  private EditText kutu(String ipucu, String deger) {
    EditText e = new EditText(this);
    e.setHint(ipucu);
    e.setText(deger);
    e.setSingleLine(true);
    return e;
  }

  /** Değeri arka planda yazar; kart kabul etmezse nedenini gösterir. */
  private void yazdir(final Yazici y, final int deger) {
    RobotHizmeti h = RobotHizmeti.ornek;
    if (h == null) return;
    h.isler.execute(() -> {
      try {
        y.yaz(deger);
      } catch (IOException e) {
        uyar("Kaydedilemedi: " + e.getMessage());
      }
    });
  }

  /** Tek bir ayar satırı: aç-kapa düğmesi, sürgü ya da (geniş aralıkta) sayı kutusu. */
  private LinearLayout kisiKutusu;

  /** Tanınan kişiler: her biri için ne tutulduğu ve silme düğmesi (onay sorularak). */
  private void kisileriCiz(final RobotHizmeti h) {
    kisiKutusu.removeAllViews();
    List<String[]> kisiler = h.kisiListesi();
    if (kisiler.isEmpty()) {
      kisiKutusu.addView(yazi("Henüz tanıdığı kimse yok. Tanışmak için robota \"benim adım …\" deyin.", false));
      return;
    }
    for (final String[] k : kisiler) {
      LinearLayout satir = new LinearLayout(this);
      satir.setOrientation(LinearLayout.HORIZONTAL);
      satir.setGravity(android.view.Gravity.CENTER_VERTICAL);
      TextView t = yazi(k[0] + " — " + k[1], false);
      t.setOnClickListener(v -> new android.app.AlertDialog.Builder(this).setTitle(k[0]).setMessage(h.kisiAyrinti(k[0])).setPositiveButton("Tamam", null).show());
      satir.addView(t, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
      satir.addView(dugme("Sil", v -> new android.app.AlertDialog.Builder(this)
          .setTitle(k[0] + " silinsin mi?")
          .setMessage("Robotun " + k[0] + " hakkında bildikleri, sohbet özetleri ve ses kaydı silinir. Geri alınamaz.")
          .setPositiveButton("Sil", (d, w) -> {
            h.kisiSil(k[0]);
            kisileriCiz(h);
            uyar(k[0] + " silindi.");
          })
          .setNegativeButton("Vazgeç", null)
          .show()));
      kisiKutusu.addView(satir);
    }
  }

  private static final int MODEL_SEC = 71, GORSEL_SEC = 72;
  private TextView modelYazisi, gorselYazisi;
  private final Runnable modelYenile = new Runnable() {
    @Override
    public void run() {
      RobotHizmeti h = RobotHizmeti.ornek;
      if (modelYazisi != null && h != null) modelYazisi.setText(h.modelDurumu.isEmpty() ? "Model durumu bekleniyor…" : h.modelDurumu);
      if (gorselYazisi != null && h != null) gorselYazisi.setText(h.gorselDurumu.isEmpty() ? "Görme: önce model dosyası yüklenmeli." : h.gorselDurumu);
      ana.postDelayed(this, 1000);
    }
  };

  /** Model dosyası seçme, kaldırma ve durum satırı. Dosya uygulamanın içine girmez; kullanıcı bir kez seçer. */
  private void modelBolumu(final RobotHizmeti h) {
    kok.addView(yazi("Serbest sohbet için bir model dosyası (.gguf) gerekir; önerilen: Qwen3.5-4B, Q4_K_M (yaklaşık 2,8 GB). Dosyayı telefona indirin, "
        + "sonra aşağıdan seçin: uygulama kendi klasörüne kopyalar (indirdiğiniz dosyayı sonra silebilirsiniz). Komutlar model olmadan da çalışır.", false));
    modelYazisi = yazi(h.modelDurumu, false);
    modelYazisi.setPadding(0, dp(6), 0, dp(6));
    kok.addView(modelYazisi);
    kok.addView(dugme("Model dosyası seç", v -> {
      try {
        startActivityForResult(new android.content.Intent(android.content.Intent.ACTION_OPEN_DOCUMENT).addCategory(android.content.Intent.CATEGORY_OPENABLE).setType("*/*"), MODEL_SEC);
      } catch (RuntimeException x) {
        uyar("Dosya seçici açılamadı.");
      }
    }));
    kok.addView(dugme("Modeli telefondan kaldır", v -> h.modelKaldir()));
    kok.addView(yazi("Görme: robotun kamerada gördüğünü anlaması (\"önünde ne var\", \"bu ne\", \"şunu oku\", \"burası neresi\") için modelin görsel bölümü ayrı bir dosyadır: "
        + "mmproj-Qwen_Qwen3.5-4B-f16.gguf (yaklaşık 670 MB; model dosyasıyla aynı yerden indirilir). Seçilmezse robot yine konuşur ama gördüğünü anlayamaz.", false));
    gorselYazisi = yazi(h.gorselDurumu, false);
    gorselYazisi.setPadding(0, dp(6), 0, dp(6));
    kok.addView(gorselYazisi);
    kok.addView(dugme("Görme dosyası seç", v -> {
      try {
        startActivityForResult(new android.content.Intent(android.content.Intent.ACTION_OPEN_DOCUMENT).addCategory(android.content.Intent.CATEGORY_OPENABLE).setType("*/*"), GORSEL_SEC);
      } catch (RuntimeException x) {
        uyar("Dosya seçici açılamadı.");
      }
    }));
    kok.addView(dugme("Görme dosyasını telefondan kaldır", v -> h.gorselKaldir()));
  }

  @Override
  protected void onActivityResult(int istek, int sonuc, android.content.Intent veri) {
    super.onActivityResult(istek, sonuc, veri);
    RobotHizmeti h = RobotHizmeti.ornek;
    if ((istek != MODEL_SEC && istek != GORSEL_SEC) || sonuc != RESULT_OK || veri == null || veri.getData() == null || h == null) return;
    try {  // kopyalama ekran kapansa da sürsün
      getContentResolver().takePersistableUriPermission(veri.getData(), android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
    } catch (RuntimeException x) {
      // kalıcı izin verilmeyen kaynaklarda ekran açıkken kopyalanır
    }
    if (istek == GORSEL_SEC) h.gorselKopyala(veri.getData());
    else h.modelKopyala(veri.getData());
  }

  @Override
  protected void onResume() {
    super.onResume();
    ana.removeCallbacks(modelYenile);
    ana.post(modelYenile);
  }

  @Override
  protected void onPause() {
    super.onPause();
    ana.removeCallbacks(modelYenile);
    RobotHizmeti h = RobotHizmeti.ornek;
    if (h != null) h.modelAyariDegistiyse();
  }

  private void satir(LinearLayout hedef, final String baslik, final int enAz, final int enCok, int deger, final Yazici y) {
    if (enAz == 0 && enCok == 1) {
      Switch s = new Switch(this);
      s.setText(baslik);
      s.setChecked(deger != 0);
      s.setPadding(0, dp(6), 0, dp(6));
      s.setOnCheckedChangeListener((CompoundButton b, boolean acik) -> yazdir(y, acik ? 1 : 0));
      hedef.addView(s);
      return;
    }
    final TextView t = yazi(baslik + ": " + deger, false);
    t.setPadding(0, dp(8), 0, 0);
    hedef.addView(t);
    if (enCok - enAz <= 400) {
      SeekBar s = new SeekBar(this);
      s.setMax(enCok - enAz);
      s.setProgress(deger - enAz);
      s.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
        @Override
        public void onProgressChanged(SeekBar sb, int p, boolean kullanici) {
          t.setText(baslik + ": " + (p + enAz));
        }

        @Override
        public void onStartTrackingTouch(SeekBar sb) {}

        @Override
        public void onStopTrackingTouch(SeekBar sb) {
          yazdir(y, sb.getProgress() + enAz);
        }
      });
      hedef.addView(s);
    } else {
      LinearLayout l = new LinearLayout(this);
      final EditText e = kutu(enAz + " – " + enCok, String.valueOf(deger));
      e.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_SIGNED);
      l.addView(e, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
      l.addView(dugme("Uygula", v -> {
        try {
          int d = Integer.parseInt(e.getText().toString().trim());
          if (d < enAz || d > enCok) throw new NumberFormatException();
          t.setText(baslik + ": " + d);
          yazdir(y, d);
        } catch (NumberFormatException x) {
          uyar(enAz + " ile " + enCok + " arasında bir sayı yazın.");
        }
      }));
      hedef.addView(l);
    }
  }

  private void kartBolumu(final String baslik, final Kart kart) {
    final LinearLayout bolum = new LinearLayout(this);
    bolum.setOrientation(LinearLayout.VERTICAL);
    bolum.addView(yazi(baslik, true));
    final TextView bekle = yazi(kart == null ? "Bu kart şu an bağlı değil." : "Ayarlar okunuyor…", false);
    bolum.addView(bekle);
    kok.addView(bolum);
    final RobotHizmeti h = RobotHizmeti.ornek;
    if (kart == null || h == null) return;
    h.isler.execute(() -> {
      try {
        final List<Kart.Ayar> liste = kart.ayarlar();
        ana.post(() -> {
          bolum.removeView(bekle);
          for (final Kart.Ayar a : liste) satir(bolum, a.baslik, a.enAz, a.enCok, a.deger, d -> kart.ayarYaz(a.anahtar, d, true));
          bolum.addView(dugme("Bu kartın ayarlarını ilk haline döndür", v -> h.isler.execute(() -> {
            try {
              kart.ayarlariSifirla();
              uyar("İlk ayarlara dönüldü. Görmek için bu ekranı kapatıp açın.");
            } catch (IOException e) {
              uyar("Yapılamadı: " + e.getMessage());
            }
          })));
        });
      } catch (IOException e) {
        ana.post(() -> bekle.setText("Ayarlar okunamadı: " + e.getMessage()));
      }
    });
  }

  @Override
  protected void onCreate(Bundle b) {
    super.onCreate(b);
    setTitle("Ayarlar");
    kok = new LinearLayout(this);
    kok.setOrientation(LinearLayout.VERTICAL);
    int p = dp(12);
    kok.setPadding(p, p, p, p);
    ScrollView kaydir = new ScrollView(this);
    kaydir.addView(kok);
    setContentView(kaydir);
    final RobotHizmeti h = RobotHizmeti.ornek;
    if (h == null) {
      kok.addView(yazi("Uygulama henüz hazır değil; ekranı kapatıp yeniden açın.", false));
      return;
    }

    kok.addView(yazi("Donanım denemesi", true));
    kok.addView(yazi("Tekerlekleri, servoları, lambaları, hoparlörü, mikrofonları, kamerayı ve ölçerleri tek tek dener; kalan adımda bakılacak kabloları söyler. "
        + "Robotu ilk kurduğunuzda ve bir kabloyu değiştirdiğinizde çalıştırın.", false));
    kok.addView(dugme("Donanım denemesini aç", v -> startActivity(new android.content.Intent(this, DenemeEkrani.class))));

    kok.addView(yazi("Robotun adresi", true));
    kok.addView(yazi("Boş bırakırsanız uygulama robotu ağda kendisi arar.", false));
    final EditText adres = kutu("örnek: 192.168.1.50", h.kayit.getString("adres", ""));
    kok.addView(adres);
    LinearLayout l = new LinearLayout(this);
    l.addView(dugme("Kaydet", v -> {
      h.adresDegisti(adres.getText().toString());
      uyar("Kaydedildi; yeniden bağlanılıyor.");
    }));
    l.addView(dugme("Ağda ara", v -> h.isler.execute(() -> {
      try {
        Map<String, Kesif.Bulunan> bulunan = Kesif.ara(4000, h.ag);
        final Kesif.Bulunan g = bulunan.get("govde");
        uyar(g == null ? "Robot bulunamadı. Telefon ve robot aynı Wi-Fi ağında mı?" : "Bulundu: " + g.adres + " (" + g.ad + ")");
        if (g != null) ana.post(() -> adres.setText(g.adres));
      } catch (IOException e) {
        uyar("Aranamadı: " + e.getMessage());
      }
    })));
    kok.addView(l);

    kok.addView(yazi("Robotun adı", true));
    kok.addView(yazi("Verdiğiniz adı öğrenir: adıyla seslenince kendisine dendiğini anlar (\"Pamuk gel\"), adı sorulunca söyler. Sesle de verebilirsiniz: \"adın Pamuk olsun\".", false));
    String simdikiAd = h.ogrenme != null ? h.ogrenme.robotAdi() : "";
    if (simdikiAd.isEmpty() && h.sonDurum != null) simdikiAd = Json.metin(h.sonDurum, "ad", "");
    final EditText adKutusu = kutu("örnek: Pamuk", simdikiAd);
    kok.addView(adKutusu);
    LinearLayout al = new LinearLayout(this);
    al.addView(dugme("Adı kaydet", v -> {
      final String yeni = adKutusu.getText().toString().trim();
      h.isler.execute(() -> {
        if (h.eylemci == null) {
          uyar("Robot bağlı değil.");
          return;
        }
        uyar(h.eylemci.adAta(yeni).mesaj);
      });
    }));
    al.addView(dugme("Adını söyleyerek öğret", v -> {
      if (!h.dinliyor) {
        uyar("Önce ana ekrandan dinlemeyi başlatın.");
        return;
      }
      h.adDinleniyor = true;
      uyar("Şimdi robotun adını bir kez söyleyin. Telefon adı nasıl duyuyorsa onu da ad sayacak.");
    }));
    kok.addView(al);

    kok.addView(yazi("Robotun bağlanacağı Wi-Fi", true));
    kok.addView(yazi("1. sıraya ev ağını, 2. sıraya telefonun erişim noktasını yazabilirsiniz. Kamera kartı bilgiyi gövdeden kendisi alır.", false));
    final EditText agAdi = kutu("Ağ adı", ""), sifre = kutu("Şifre", ""), sira = kutu("Sıra (1-3)", "1");
    sira.setInputType(InputType.TYPE_CLASS_NUMBER);
    kok.addView(agAdi);
    kok.addView(sifre);
    kok.addView(sira);
    kok.addView(dugme("Robota kaydet", v -> {
      final String a = agAdi.getText().toString().trim(), s = sifre.getText().toString();
      int n;
      try {
        n = Integer.parseInt(sira.getText().toString().trim()) - 1;
      } catch (NumberFormatException x) {
        n = 0;
      }
      final int s0 = Math.max(0, Math.min(2, n));
      h.isler.execute(() -> {
        Govde g = h.govde;
        if (g == null) {
          uyar("Robot bağlı değil.");
          return;
        }
        try {
          g.wifiKaydet(s0, a, s);
          uyar("Kaydedildi. Robot birkaç saniye içinde bu ağa geçmeyi deneyecek.");
        } catch (IOException e) {
          uyar("Kaydedilemedi: " + e.getMessage());
        }
      });
    }));

    kok.addView(yazi("Telefon", true));
    String sonGrup = "";
    for (final Tercihler.Tanim t : Tercihler.tanimlar()) {
      if (!t.grup.equals(sonGrup)) {
        sonGrup = t.grup;
        String ad = t.grup.equals("ses") ? "Ses kanalları ve konuşma sesi" : t.grup.equals("kopek") ? "Köpek sesleri" : t.grup.equals("davranis") ? "Davranış" : t.grup.equals("kisi") ? "Kişi tanıma" : t.grup.equals("model") ? "Yapay zekâ modeli (telefonun içinde çalışır)" : "Yürüme";
        TextView g = yazi(ad, false);
        g.setTypeface(null, android.graphics.Typeface.BOLD);
        g.setPadding(0, dp(12), 0, 0);
        kok.addView(g);
        if (t.grup.equals("model")) modelBolumu(h);
        if (t.grup.equals("kisi")) {
          kok.addView(yazi("Robot bir kişiyi sesle \"beni unut\" denince silmez; silme yalnız buradan yapılır.", false));
          kisiKutusu = new LinearLayout(this);
          kisiKutusu.setOrientation(LinearLayout.VERTICAL);
          kok.addView(kisiKutusu);
          kisileriCiz(h);
          kok.addView(dugme("Yeni kişi tanıt", v -> {
            final EditText yeniAd = new EditText(this);
            yeniAd.setHint("Adı (ör. Ayşe)");
            yeniAd.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_WORDS);
            new android.app.AlertDialog.Builder(this).setTitle("Yeni kişi").setView(yeniAd)
                .setMessage("Adı yazın. Sonra o kişi robota üç dört cümle söylesin; robot sesini öğrenince haber verir. Kişinin bilgilerini görmek için listede adına dokunun.")
                .setPositiveButton("Tanıt", (d, w) -> {
                  if (h.kisiTanit(yeniAd.getText().toString())) {
                    uyar("Şimdi " + yeniAd.getText().toString().trim() + " robota birkaç cümle söylesin.");
                    ana.postDelayed(() -> kisileriCiz(h), 1500);
                  } else {
                    uyar("Ad bir ya da iki sözcük olmalı.");
                  }
                })
                .setNegativeButton("Vazgeç", null).show();
          }));
        }
      }
      satir(kok, t.baslik, t.enAz, t.enCok, h.tercih.al(t.anahtar), d -> {
        h.tercih.yaz(t.anahtar, d);
        if (t.anahtar.startsWith("ses.")) h.girisAyarla();  // dinlenen mikrofon hemen değişsin
      });
    }

    kartBolumu("Gövde kartı", h.govde);
    kartBolumu("Kamera kartı", h.goz);
    Map<String, Object> d = h.sonDurum;
    if (d != null) {
      kok.addView(yazi("Robot bilgisi", true));
      kok.addView(yazi("Yazılım sürümü " + Json.metin(d, "surum", "?") + " · son açılış nedeni: " + Json.metin(d, "sistem.sifirlama", "?") + " · beklenmeyen yeniden başlama: "
          + Json.tam(d, "sistem.cokme", 0) + " · servo kartı: " + (Json.dogru(d, "sistem.servoKarti") ? "var" : "bulunamadı") + " · Wi-Fi gücü: " + Json.tam(d, "ag.rssi", 0) + " dBm", false));
    }
  }
}
