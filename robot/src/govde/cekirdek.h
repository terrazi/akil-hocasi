// Köpek robot — gövde kartının donanımdan bağımsız çekirdeği.
// Aynı kod hem ESP-32D üzerinde hem de bilgisayardaki benzetimde derlenir;
// telefon uygulaması benzetime karşı sınandığında kartla da aynı davranışı görür.
#pragma once

#include "../ortak/yardimci.h"

namespace kopek {

extern const char* const SURUM;

enum { PAN = 0, TILT = 1, SOL_KOL = 2, SAG_KOL = 3, SERVO_SAYISI = 4 };
enum { ISIK_SAYISI = 3 };  // 0 kırmızı (robot açık), 1 sarı (konuşma/dinleme), 2 yeşil (telefon bağlı)

// Ağ kapıları (telefon uygulamasıyla ortak)
enum {
  KAPI_HTTP = 80,
  KAPI_DUYURU = 5000,    // robot -> yayın: "KOPEK1 govde <ip> <ad> <sürüm>"
  KAPI_KOMUT = 5001,     // telefon -> robot: hızlı komut ("/api/sur?sol=50&sag=50")
  KAPI_MIKROFON = 5005,  // robot -> telefon: mikrofon sesi (varsayılan hedef kapı)
  KAPI_HOPARLOR = 5006,  // telefon -> robot: hoparlör sesi
};
enum { ORNEK_HIZI = 16000, PAKET_ORNEK = 320 };  // 20 ms'lik ses paketleri

// Hazır sesler
enum { SES_YOK = 0, SES_HAV, SES_MUTLU, SES_ULUMA, SES_INILTI, SES_HIRLA, SES_BIP, SES_SAYISI };

// Işık kipleri
enum { ISIK_KAPALI = 0, ISIK_SABIT, ISIK_YANSON, ISIK_NEFES, ISIK_KOS, ISIK_KONUS, ISIK_ACILIS, ISIK_KAPANIS, ISIK_DINLE, ISIK_KIP_SAYISI };

// Ayarlar (sıra, kayıt biçimini etkilemez; kayıtta anahtar adları kullanılır)
enum AyarNo {
  A_M_SOLTERS, A_M_SAGTERS, A_M_MIN, A_M_IVME, A_M_KALKIS, A_M_SOLCARPAN, A_M_SAGCARPAN,
  A_M_FREKANS, A_M_AZAMI, A_SUR_VARS, A_SUR_AZAMI, A_DON_TUR, A_DON_HIZ, A_HRK_GOVDE,
  A_S0,  // her servo için 6 ayar: merkez, olcek, ters, alt, ust, hiz
  A_S_SON = A_S0 + 6 * SERVO_SAYISI - 1,
  A_KOLBIRAK, A_BIRAKMS,
  A_SES_DUZEY, A_SES_KOPEK, A_SES_ACILIS, A_MIK_KAZANC,
  A_ISIK_ACIK, A_ISIK_PARLAK, A_ISIK_KONUS, A_ISIK_BOSTA,
  A_AP_HEP,
  A_ENGEL_ON, A_ENGEL_ONCM, A_ENGEL_KOSE, A_ENGEL_KOSETERS,
  A_PIL_E, A_PIL_M, A_PIL_ORAN, A_PIL_HUCRE, A_PIL_KORUMA,
  A_SAYI
};
extern const AyarTanim AYAR_TANIM[A_SAYI];

// Kartın ya da benzetimin sağladığı donanım işlevleri
class Donanim {
 public:
  virtual ~Donanim() {}
  virtual uint32_t simdiMs() = 0;
  virtual void motorYaz(int sol, int sag) = 0;      // -255..255; artı = ileri
  virtual void motorFrekans(int hz) = 0;
  virtual void servoYaz(int kanal, int us) = 0;     // darbe genişliği; 0 = servoyu serbest bırak
  virtual void isikYaz(int no, int parlaklik) = 0;  // 0..255
  virtual bool ayarOku(std::string& metin) = 0;
  virtual void ayarYaz(const std::string& metin) = 0;
  virtual int hoparlorBosYer() = 0;                 // örnek sayısı
  virtual void hoparlorYaz(const int16_t* ornek, int adet) = 0;
  virtual void hoparlorTemizle() = 0;
  virtual int hoparlorBekleyenMs() = 0;
  virtual int hoparlorSeviye() = 0;                 // 0..255: o an çalan sesin yüksekliği
  virtual void hoparlorSes(int yuzde) = 0;
  virtual bool mikAkisi(bool ac, const std::string& ip, int kapi, int kazanc) = 0;
  virtual void mikSeviye(int& sol, int& sag) = 0;   // 0..255
  virtual bool agBagli() = 0;                       // telefonun ulaşabileceği bir ağ var mı
  virtual std::string ekDurum() = 0;                // durum cevabına eklenecek JSON parçası
  virtual void yenidenBaslat() = 0;
  // Ölçerler (isteğe bağlı parçalar). Takılı olmayan ölçer için varsayılan değerler "yok" demektir; robot eskisi gibi çalışır.
  virtual int onMesafeMm() { return -1; }             // ön lazer mesafe ölçer: milimetre; -1 = ölçer yok ya da okunamıyor
  virtual bool koseHam(int /*taraf*/) { return true; }  // ön köşe engel ölçerinin pini (0 sol, 1 sağ): true = yüksek seviye
  virtual int pilOlcerMv(int /*hat*/) { return -1; }  // gerilim ölçerin çıkışı (0 elektronik pili, 1 motor pili): milivolt; -1 = okunamıyor
};

class Robot {
 public:
  explicit Robot(Donanim& d);

  void basla();     // ayarları yükler, açılış gösterisini başlatır
  void guncelle();  // ana döngüde sık sık çağrılır

  // İstek: yol "/api/..." biçimindedir. Dönen değer HTTP durum kodudur.
  int istek(const std::string& yol, const Param& p, const std::string& istemciIp, std::string& cevap);
  // "/api/sur?sol=50&sag=50" biçimindeki tek satırlık istek (UDP komut kapısı)
  int istekUrl(const std::string& url, const std::string& istemciIp, std::string& cevap);

  // Durum (donanım katmanı, sınama ve benzetim için)
  float motorSol() const { return motorAkim_[0]; }
  float motorSag() const { return motorAkim_[1]; }
  float servoKonum(int i) const { return servoKonum_[i]; }
  float servoHedef(int i) const { return servoHedef_[i]; }
  int ayar(int no) const { return ayar_[no]; }
  const std::string& ad() const { return ad_; }
  const std::string& apSifre() const { return apSifre_; }
  bool hareketSuruyor() const { return hareket_ >= 0; }
  bool sesUretiliyor() const { return ses_.tur != SES_YOK; }
  bool uykuda() const { return uyku_; }
  // Ölçerler
  int onMesafe() const { return onMm_; }                 // mm; -1 = yok ya da kapalı
  bool koseEngel(int taraf) const { return koseEngel_[taraf]; }
  const char* engelNedeni() const { return engelNeden_; }  // "", "on", "sol", "sag", "pil": şu an ileri gitmeyi ya da dönmeyi engelleyen şey
  int engelDurma() const { return engelDurma_; }         // açılıştan beri kaç kez kendiliğinden durdu
  int pilMv(int hat) const { return pilMv_[hat]; }       // pilin gerilimi (mV); -1 = ölçer yok
  int pilYuzde(int hat) const;                           // 0..100; -1 = ölçer yok
  bool pilKritik() const { return pilKritik_; }
  static int hucreYuzde(int hucreMv);                    // tek lityum pilin geriliminden kalan yüzde
  int aciUs(int kanal, float derece) const;
  // Donanım yeniden bağlandığında (servo kartı, motor koruması) son değerleri baştan yazdırır
  void yenidenYaz() {
    for (int k = 0; k < SERVO_SAYISI; k++) sonUs_[k] = -1;
    for (int i = 0; i < ISIK_SAYISI; i++) sonIsik_[i] = -1;
    sonDuty_[0] = sonDuty_[1] = 99999;
  }

 private:
  struct SesDurum {
    int tur = SES_YOK;
    int n = 0, toplam = 0, kalan = 0, ara = 0;
    float faz = 0;
    uint32_t rast = 0x1234567u;
  };

  void ayarVarsayilan();
  void ayarYukle();
  void ayarKaydet();
  void ayarUygula();
  bool ayarDegistir(const std::string& anahtar, const std::string& deger, std::string& hata);
  std::string ayarJson(bool liste) const;
  std::string durumJson();

  void sur(float sol, float sag, int ms);
  void dur(bool hepsi);
  void servoHedefle(int kanal, float derece, float hiz);
  bool hareketBaslat(const std::string& ad);
  void hareketGuncelle(uint32_t simdi);
  void motorGuncelle(float dt, uint32_t simdi);
  void servoGuncelle(float dt, uint32_t simdi);
  void sesBaslat(int tur, int adet);
  void sesGuncelle();
  float sesOrnek();
  void isikGuncelle(uint32_t simdi);
  void isikGecici(int kip, int maske, int ms);
  void olcerGuncelle(uint32_t simdi);
  const char* engelBul(float sol, float sag) const;  // bu tekerlek hızlarıyla gidilirse çarpılacak şey; yoksa ""

  Donanim& d_;
  int ayar_[A_SAYI];
  std::string ad_, apSifre_;

  uint32_t sonAdim_ = 0, basZaman_ = 0;
  bool basladi_ = false;

  float motorHedef_[2] = {0, 0}, motorAkim_[2] = {0, 0};
  uint32_t motorBitis_ = 0, kalkisBitis_[2] = {0, 0};
  bool motorSureli_ = false, kalkisVar_[2] = {false, false};
  int sonDuty_[2] = {0, 0};

  float servoKonum_[SERVO_SAYISI] = {0, 0, 0, 0}, servoHedef_[SERVO_SAYISI] = {0, 0, 0, 0};
  float servoHiz_[SERVO_SAYISI] = {0, 0, 0, 0};
  int sonUs_[SERVO_SAYISI] = {-1, -1, -1, -1};
  uint32_t servoDurdu_[SERVO_SAYISI] = {0, 0, 0, 0};

  int hareket_ = -1, hareketAdim_ = 0;
  uint32_t hareketSonraki_ = 0;
  bool uyku_ = false;

  SesDurum ses_;

  int isikKip_ = ISIK_KAPALI, isikMaske_ = 7;
  uint32_t isikBitis_ = 0, isikBas_ = 0, isikSon_ = 0;
  bool isikGecici_ = false;
  bool konusVar_ = false, dinleVar_ = false;  // telefonun bildirdiği konuşma ve dinleme durumu
  uint32_t konusBitis_ = 0, dinleBitis_ = 0;
  int sonIsik_[ISIK_SAYISI] = {-1, -1, -1};

  bool mikAcik_ = false;
  std::string mikIp_;
  uint32_t mikTemas_ = 0;

  std::string gozIp_;
  uint32_t gozTemas_ = 0;
  bool gozVar_ = false;

  uint32_t sonTemas_ = 0;
  bool temasVar_ = false;

  // Ölçerler: ön mesafe, ön köşe engel ölçerleri, pil gerilimleri
  int onMm_ = -1;
  bool onYakin_ = false;     // ön mesafe en az 60 ms'dir eşiğin altında (tek bir hatalı okuma robotu durdurmasın)
  uint32_t onYakinBas_ = 0;
  bool koseEngel_[2] = {false, false};
  int koseSay_[2] = {0, 0};
  const char* engelNeden_ = "";
  int engelDurma_ = 0;
  uint32_t engelZaman_ = 0, sonPil_ = 0, pilDusuk_ = 0;
  int pilMv_[2] = {-1, -1};
  bool pilKritik_ = false;
};

}  // namespace kopek
