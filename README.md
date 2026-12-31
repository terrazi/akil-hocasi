# Köpek robot

Telefonla sesli komut verilen, kameralı, tekerlekli köpek robotun yazılımı. Bu dal, depodaki öbür projelerden bağımsızdır.

| Klasör | İçerik |
|---|---|
| `robot/` | İki kartın yazılımı (PlatformIO): `govde` (ESP-32D: tekerlekler, baş ve kollar, lambalar, hoparlör, iki mikrofon) ve `goz` (ESP32-CAM: canlı görüntü). `test_pc/` bilgisayarda çalışan sınamalar ve robot benzetimi. |
| `uygulama/cekirdek/` | Telefon uygulamasının Android'e bağımlı olmayan çekirdeği (Java): komut anlama, sözle öğretme, robotla haberleşme, davranış. `sina.sh` ile benzetime karşı sınanır. |
| `uygulama/android/` | Android uygulaması (ekranlar, konuşma tanıma, konuşma sesi). |
| `uygulama/veri/` | Komut tablosu (73 komut, her biri 10 söyleyiş) ve tabloyu denetleyen betik. |

## Durum

Kod bilgisayarda derleniyor ve robot benzetimine karşı sınanıyor. **Gerçek kartlarda ve telefonda henüz denenmedi.**

## Derleme

Her gönderimde GitHub Actions telefon uygulamasını (`kopek-robot-apk`) ve kart yazılımlarını (`kopek-robot-kartlar`) derler; çıktılar ilgili çalıştırmanın "Artifacts" bölümünden indirilir.

Elle: kartlar için `cd robot && pio run`; çekirdek sınamaları için `uygulama/cekirdek/sina.sh komut ag EylemSinama`.
