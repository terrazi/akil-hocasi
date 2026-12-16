# Bilgi Atölyesi — ilkokul 3. ve 4. sınıf dersleri (Android tablet)

İnternetsiz çalışan Android uygulaması. `android/` klasöründeki proje bir WebView açar, paketin
içindeki `assets/index.html` dosyasını (uygulamanın tamamı) yükler ve sesli anlatımı cihazın
kendi seslendirme motoruna bağlar (her karakter için ses, ton ve hız). Uygulamanın internet izni yoktur.

- Öğrenci hesapları, ilerleme, çalışma süreleri ve sınav sonuçları yalnızca cihazda durur.
- Yönetici şifresi pakete gömülü değildir: uygulamayı ilk açan kişi belirler, cihazda yalnızca
  tuzlanmış özeti saklanır. Yönetici paneline `Admin` kullanıcı adıyla girilir.

`.github/workflows/bilgi-atolyesi.yml` her gönderimde:

1. APK'yı derler, imzalar ve `apksigner` ile doğrular.
2. Android 9 ve Android 14 emülatörlerinde kurup açar (`ci/smoke-ba.sh`).
3. İki deneme de geçerse paketi depoda sürüm (release) olarak yayımlar.

## İmza

Depo ayarlarında `ZA_KEY` gizli değişkeni (Settings → Secrets and variables → Actions) varsa
`ci/keystore.enc` içindeki kalıcı anahtar kullanılır; sonraki sürümler eskisinin üzerine
kurulabilir. Yoksa her derleme kendi anahtarını üretir: paket kurulur, ama yeni sürümü kurmak
için önce eskisini kaldırmak gerekir (cihazdaki kayıtlar silinir).
