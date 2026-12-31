package tr.kopek.robot;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.widget.Button;
import android.widget.EditText;
import android.widget.GridLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.TextView;
import android.widget.Toast;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import kopek.ag.Govde;
import kopek.davranis.Tercihler;

/** Ana ekran: bağlantı durumu, kamera görüntüsü, dinleme düğmesi, elle kumanda, hazır hareketler ve sesler. */
public final class AnaEkran extends Activity implements RobotHizmeti.Izleyici {
  private interface AgIsi {
    void yap(Govde g) throws IOException;
  }

  private final Handler ana = new Handler(Looper.getMainLooper());
  private final ScheduledExecutorService surucu = Executors.newSingleThreadScheduledExecutor();
  private ScheduledFuture<?> surme;
  private TextView durum, duyulan;
  private ImageView goruntu;
  private Button dinle;
  private SeekBar hiz;
  private volatile boolean kareBekliyor = false;
  private Bitmap sonKare;

  private int dp(int v) {
    return Math.round(v * getResources().getDisplayMetrics().density);
  }

  private Button dugme(String yazi, View.OnClickListener t) {
    Button b = new Button(this);
    b.setText(yazi);
    b.setAllCaps(false);
    b.setOnClickListener(t);
    return b;
  }

  private TextView baslik(String yazi) {
    TextView t = new TextView(this);
    t.setText(yazi);
    t.setTextSize(16);
    t.setTypeface(null, android.graphics.Typeface.BOLD);
    t.setPadding(0, dp(14), 0, dp(4));
    return t;
  }

  /** Ağ işini arka planda yapar; robot yoksa kısa bir uyarı gösterir. */
  private void robot(final AgIsi is) {
    final RobotHizmeti h = RobotHizmeti.ornek;
    if (h == null) return;
    h.isler.execute(() -> {
      Govde g = h.govde;
      if (g == null) {
        ileti("Robot bağlı değil.");
        return;
      }
      try {
        is.yap(g);
      } catch (IOException e) {
        ileti("Robot yanıt vermedi: " + e.getMessage());
      }
    });
  }

  @Override
  protected void onCreate(Bundle b) {
    super.onCreate(b);
    setTitle("Köpek Robot");
    LinearLayout kok = new LinearLayout(this);
    kok.setOrientation(LinearLayout.VERTICAL);
    int p = dp(12);
    kok.setPadding(p, p, p, p);

    durum = new TextView(this);
    durum.setText("Başlatılıyor…");
    kok.addView(durum);

    goruntu = new ImageView(this);
    goruntu.setBackgroundColor(Color.BLACK);
    goruntu.setScaleType(ImageView.ScaleType.FIT_CENTER);
    LinearLayout.LayoutParams gp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(230));
    gp.topMargin = dp(8);
    kok.addView(goruntu, gp);

    LinearLayout satir = new LinearLayout(this);
    dinle = dugme("Dinlemeyi başlat", v -> {
      RobotHizmeti h = RobotHizmeti.ornek;
      if (h == null) return;
      if (!h.dinliyor && checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
        izinIste();
        return;
      }
      h.dinle(!h.dinliyor);
    });
    satir.addView(dinle, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
    satir.addView(dugme("Kamera", v -> {
      RobotHizmeti h = RobotHizmeti.ornek;
      if (h != null) h.kamera(!h.kameraAcik);
    }));
    satir.addView(dugme("Ayarlar", v -> startActivity(new Intent(this, AyarEkrani.class))));
    kok.addView(satir);

    duyulan = new TextView(this);
    duyulan.setPadding(0, dp(4), 0, dp(4));
    kok.addView(duyulan);

    LinearLayout yaz = new LinearLayout(this);
    final EditText cumle = new EditText(this);
    cumle.setHint("Komutu yazarak da verebilirsiniz");
    cumle.setSingleLine(true);
    cumle.setImeOptions(EditorInfo.IME_ACTION_SEND);
    final Runnable gonder = () -> {
      final String m = cumle.getText().toString().trim();
      final RobotHizmeti h = RobotHizmeti.ornek;
      if (m.isEmpty() || h == null) return;
      cumle.setText("");
      h.isler.execute(() -> h.cumleIsle(Tercihler.KULAKLIK, m));
    };
    cumle.setOnEditorActionListener((v, kod, olay) -> {
      gonder.run();
      return true;
    });
    yaz.addView(cumle, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
    yaz.addView(dugme("Gönder", v -> gonder.run()));
    kok.addView(yaz);

    kok.addView(baslik("Elle kumanda"));
    hiz = new SeekBar(this);
    hiz.setMax(75);
    hiz.setProgress(35);
    kok.addView(hiz);
    GridLayout yon = new GridLayout(this);
    yon.setColumnCount(3);
    String[] ad = {"", "▲", "", "◀", "■", "▶", "", "▼", ""};
    int[][] s = {null, {1, 1}, null, {-1, 1}, {0, 0}, {1, -1}, null, {-1, -1}, null};
    for (int i = 0; i < 9; i++) {
      if (s[i] == null) {
        yon.addView(new View(this), new GridLayout.LayoutParams());
        continue;
      }
      Button d = new Button(this);
      d.setText(ad[i]);
      d.setTextSize(22);
      final int sol = s[i][0], sag = s[i][1];
      if (sol == 0 && sag == 0) {
        d.setTextColor(Color.RED);
        d.setOnClickListener(v -> {
          RobotHizmeti h = RobotHizmeti.ornek;
          if (h == null) return;
          h.isler.execute(() -> {
            if (h.eylemci != null) h.eylemci.dur();
          });
        });
      } else {
        d.setOnTouchListener((v, olay) -> {
          if (olay.getAction() == MotionEvent.ACTION_DOWN) surmeyeBasla(sol, sag);
          else if (olay.getAction() == MotionEvent.ACTION_UP || olay.getAction() == MotionEvent.ACTION_CANCEL) surmeyiBirak();
          return false;
        });
      }
      GridLayout.LayoutParams lp = new GridLayout.LayoutParams();
      lp.width = dp(84);
      lp.height = dp(64);
      yon.addView(d, lp);
    }
    LinearLayout orta = new LinearLayout(this);
    orta.setGravity(Gravity.CENTER_HORIZONTAL);
    orta.addView(yon);
    kok.addView(orta);

    kok.addView(baslik("Hareketler"));
    String[][] hareket = {{"Selam", "selam"}, {"Pati", "pati"}, {"Sevin", "sevin"}, {"Dans", "dans"}, {"Etrafa bak", "etraf"}, {"Silkelen", "silkelen"},
        {"Evet", "evet"}, {"Hayır", "hayir"}, {"Üzül", "uzgun"}, {"Uyu", "uyu"}, {"Uyan", "uyan"}, {"Hazır dur", "hazir"}};
    kok.addView(izgara(hareket, true));
    kok.addView(baslik("Sesler"));
    String[][] sesler = {{"Hav hav", "hav"}, {"Uluma", "uluma"}, {"Sevinç", "mutlu"}, {"İnilti", "inilti"}, {"Hırlama", "hirla"}, {"Bip", "bip"}};
    kok.addView(izgara(sesler, false));

    ScrollView kaydir = new ScrollView(this);
    kaydir.addView(kok);
    setContentView(kaydir);

    izinIste();
    try {
      startService(new Intent(this, RobotHizmeti.class));
    } catch (RuntimeException e) {
      Toast.makeText(this, "Arka plan hizmeti başlatılamadı.", Toast.LENGTH_LONG).show();
    }
  }

  private GridLayout izgara(String[][] ogeler, final boolean hareketMi) {
    GridLayout g = new GridLayout(this);
    g.setColumnCount(3);
    for (final String[] o : ogeler) {
      GridLayout.LayoutParams lp = new GridLayout.LayoutParams(GridLayout.spec(GridLayout.UNDEFINED, 1f), GridLayout.spec(GridLayout.UNDEFINED, 1f));
      lp.width = 0;
      g.addView(dugme(o[0], v -> robot(gv -> {
        if (hareketMi) gv.hareket(o[1]);
        else gv.ses(o[1], o[1].equals("hav") ? 2 : 1);
      })), lp);
    }
    return g;
  }

  private void izinIste() {
    List<String> gerek = new ArrayList<>();
    gerek.add(android.Manifest.permission.RECORD_AUDIO);
    if (Build.VERSION.SDK_INT >= 33) gerek.add(android.Manifest.permission.POST_NOTIFICATIONS);
    if (Build.VERSION.SDK_INT >= 31) gerek.add(android.Manifest.permission.BLUETOOTH_CONNECT);
    List<String> eksik = new ArrayList<>();
    for (String g : gerek) if (checkSelfPermission(g) != PackageManager.PERMISSION_GRANTED) eksik.add(g);
    if (!eksik.isEmpty()) requestPermissions(eksik.toArray(new String[0]), 1);
  }

  @Override
  public void onRequestPermissionsResult(int kod, String[] izinler, int[] sonuc) {
    super.onRequestPermissionsResult(kod, izinler, sonuc);
    RobotHizmeti h = RobotHizmeti.ornek;
    if (h != null) h.onPlan();  // mikrofon izni geldiyse hizmet mikrofon türüyle ön plana geçsin
  }

  private synchronized void surmeyeBasla(final int sol, final int sag) {
    surmeyiBirak();
    final int h = 25 + hiz.getProgress();
    surme = surucu.scheduleAtFixedRate(() -> {
      RobotHizmeti s = RobotHizmeti.ornek;
      Govde g = s == null ? null : s.govde;
      if (g == null) return;
      try {
        g.sur(sol * h, sag * h, 500);  // parmak kalkınca ya da bağlantı koparsa robot yarım saniyede durur
      } catch (IOException e) {
        // bir sonraki turda yeniden denenir
      }
    }, 0, 250, TimeUnit.MILLISECONDS);
  }

  private synchronized void surmeyiBirak() {
    if (surme == null) return;
    surme.cancel(false);
    surme = null;
    surucu.execute(() -> {
      RobotHizmeti s = RobotHizmeti.ornek;
      Govde g = s == null ? null : s.govde;
      try {
        if (g != null) g.dur(false);
      } catch (IOException e) {
        // robot kendi süresiyle durur
      }
    });
  }

  @Override
  protected void onResume() {
    super.onResume();
    baglan();
  }

  private void baglan() {
    RobotHizmeti h = RobotHizmeti.ornek;
    if (h == null) {
      ana.postDelayed(this::baglan, 300);  // hizmet açılana kadar bekle
      return;
    }
    h.izleyici = this;
    guncelle();
  }

  @Override
  protected void onPause() {
    surmeyiBirak();
    RobotHizmeti h = RobotHizmeti.ornek;
    if (h != null && h.izleyici == this) h.izleyici = null;
    ana.removeCallbacksAndMessages(null);
    super.onPause();
  }

  @Override
  protected void onDestroy() {
    surucu.shutdownNow();
    super.onDestroy();
  }

  // ------------------------------------------------------------------ hizmetten gelenler (arka plandan çağrılır)

  @Override
  public void guncelle() {
    ana.post(() -> {
      RobotHizmeti h = RobotHizmeti.ornek;
      if (h == null) return;
      durum.setText(h.durumYazisi + (h.tanimaDurumu.isEmpty() ? "" : "\n" + h.tanimaDurumu) + (h.nobet ? "\nNöbet açık" : ""));
      dinle.setText(h.dinliyor ? "Dinliyor (durdur)" : "Dinlemeyi başlat");
      duyulan.setText(h.sonCumle.isEmpty() ? "" : "Duyulan: " + h.sonCumle + (h.sonKarar.isEmpty() ? "" : "\n→ " + h.sonKarar));
      if (!h.kameraAcik) goruntu.setImageBitmap(null);
    });
  }

  @Override
  public void kare(final Bitmap b) {
    if (kareBekliyor) return;  // ekran yetişemiyorsa kare atla: gecikme birikmesin
    kareBekliyor = true;
    ana.post(() -> {
      kareBekliyor = false;
      goruntu.setImageBitmap(b);
      Bitmap eski = sonKare;
      sonKare = b;
      if (eski != null && eski != b) eski.recycle();
    });
  }

  @Override
  public void ileti(final String m) {
    ana.post(() -> Toast.makeText(this, m, Toast.LENGTH_SHORT).show());
  }
}
