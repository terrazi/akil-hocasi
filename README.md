# Zeka Atölyesi — BİLSEM 3. sınıf deneme sınavı (Android tablet)

İnternetsiz çalışan Android sürümü. `android/` klasöründeki proje bir WebView açar, paketin
içindeki `assets/index.html` dosyasını yükler ve sesli okumayı cihazın kendi seslendirme
motoruna bağlar. Uygulamanın internet izni yoktur.

Bu depo herkese açık olduğu için iki dosya **şifreli** durur (AES-256):

- `ci/app.enc`: asıl uygulama dosyası (`assets/index.html`)
- `ci/keystore.enc`: paket imza anahtarı

İkisi de depo ayarlarındaki `ZA_KEY` gizli değişkeniyle (Settings → Secrets and variables →
Actions) yalnızca derleme sırasında açılır.

`.github/workflows/bilsem-tablet.yml`:

1. Kabuğu (asıl uygulama dosyası olmadan, `selftest.html` deneme sayfasıyla) derler.
2. `ZA_KEY` tanımlıysa asıl paketi derler, kalıcı anahtarla imzalar, `apksigner` ile doğrular
   ve şifreli olarak yükler (`ZekaAtolyesi-apk-sifreli`).
3. Android 9 ve 14 emülatörlerinde kurup açar (`ci/smoke.sh`); ekran görüntüleri ve günlükler
   `smoke-api28` / `smoke-api34` çıktılarındadır.
