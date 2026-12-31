// Köpek robot — göz kartının (ESP32-CAM) donanımdan bağımsız çekirdeği.
// Kartta ve bilgisayardaki benzetimde aynı kod çalışır.
#pragma once

#include <atomic>
#include <utility>
#include <vector>

#include "../ortak/yardimci.h"

namespace kopek {

extern const char* const GOZ_SURUM;

enum { KAPI_GOZ_HTTP = 80, KAPI_GOZ_AKIS = 81, KAPI_GOZ_DUYURU = 5000 };

enum GozAyarNo {
  G_BOYUT, G_KALITE, G_FPS, G_AYNA, G_CEVIR,
  G_PARLAK, G_KONTRAST, G_DOYGUN, G_EFEKT,
  G_BD, G_BDKIP, G_OTOPOZ, G_POZ, G_POZDUZEY, G_GECE, G_OTOKAZANC, G_KAZANC, G_KAZANCTAVAN,
  G_MERCEK, G_PIKSEL,
  G_FLAS_AZAMI, G_FLAS_SURE, G_DURUMLED,
  G_SAYI
};
extern const AyarTanim GOZ_AYAR_TANIM[G_SAYI];

struct KareBoyutu {
  int en, boy;
};
enum { KARE_BOYUT_SAYISI = 7 };
extern const KareBoyutu KARE_BOYUT[KARE_BOYUT_SAYISI];  // kamera.boyut ayarının karşılıkları

class GozDonanim {
 public:
  virtual ~GozDonanim() {}
  virtual uint32_t simdiMs() = 0;
  virtual bool kameraUygula(int ayarNo, int deger) = 0;  // tek bir ayarı kameraya yazar
  virtual void flasYaz(int duzey) = 0;                   // 0..255
  virtual bool ayarOku(std::string& metin) = 0;
  virtual void ayarYaz(const std::string& metin) = 0;
  virtual std::string ekDurum() = 0;                     // durum cevabına eklenecek JSON parçası
  virtual void yenidenBaslat() = 0;
};

class Goz {
 public:
  explicit Goz(GozDonanim& d);

  void basla();     // ayarları yükler ve kameraya uygular
  void guncelle();  // flaş süresi, kare hızı ölçümü
  int istek(const std::string& yol, const Param& p, const std::string& istemciIp, std::string& cevap);
  int istekUrl(const std::string& url, const std::string& istemciIp, std::string& cevap);

  int ayar(int no) const { return ayar_[no]; }
  const std::string& apSifre() const { return apSifre_; }
  void apSifreAta(const std::string& s);  // gövdeden öğrenilen şifre
  int kareAraligiMs() const { return 1000 / ayar_[G_FPS]; }
  int flas() const { return flasYuzde_; }
  void akisKapisiAta(int kapi) { akisKapisi_ = kapi; }  // benzetim farklı kapı kullanır

  // Yayın görevi bildirir (başka görevden çağrılabilir)
  void kareGonderildi(int bayt) {
    kareSayac_.fetch_add(1);
    sonKareBayt_.store(bayt);
  }
  void izleyiciDegisti(int fark) { izleyici_.fetch_add(fark); }
  int izleyici() const { return izleyici_.load(); }

 private:
  void ayarVarsayilan();
  void ayarYukle();
  void ayarKaydet();
  void hepsiniUygula();
  bool ayarDegistir(const std::string& anahtar, const std::string& deger, std::string& hata, bool uygula);
  std::string ayarJson(bool liste) const;
  void flasAyarla(int yuzde, int ms);

  GozDonanim& d_;
  int ayar_[G_SAYI];
  std::string apSifre_;
  uint32_t basZaman_ = 0, flasBitis_ = 0, olcumZaman_ = 0;
  int flasYuzde_ = 0, akisKapisi_ = KAPI_GOZ_AKIS;
  bool basladi_ = false;
  std::atomic<uint32_t> kareSayac_{0};
  std::atomic<int> sonKareBayt_{0}, izleyici_{0};
  uint32_t olcumSayac_ = 0;
  float fps_ = 0;
};

// Gövdenin /api/agbilgi cevabını çözer: {"aglar":[{"ssid":"..","sifre":".."}],"apSifre":".."}
bool agBilgisiCoz(const std::string& json, std::vector<std::pair<std::string, std::string>>& aglar, std::string& apSifre);

}  // namespace kopek
