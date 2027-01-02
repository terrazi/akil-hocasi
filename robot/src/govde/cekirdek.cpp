#include "cekirdek.h"

#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>

namespace kopek {

const char* const SURUM = "1.0.0";

static const char* const SERVO_AD[SERVO_SAYISI] = {"pan", "tilt", "solKol", "sagKol"};
static const char* const SES_AD[SES_SAYISI] = {"", "hav", "mutlu", "uluma", "inilti", "hirla", "bip"};
static const char* const ISIK_AD[ISIK_KIP_SAYISI] = {"kapali", "sabit", "yanson", "nefes", "kos", "konus", "acilis", "kapanis", "dinle"};

#define SERVO_TANIM(n, ad, merkez, ters, alt, ust, hiz)                       \
  {"s" #n ".merkez", "servo", ad ": orta nokta (mikrosaniye)", 500, 2500, merkez}, \
  {"s" #n ".olcek", "servo", ad ": derece başına süre x10", 50, 150, 103},     \
  {"s" #n ".ters", "servo", ad ": yönü ters çevir", 0, 1, ters},               \
  {"s" #n ".alt", "servo", ad ": alt sınır (derece)", -120, 0, alt},           \
  {"s" #n ".ust", "servo", ad ": üst sınır (derece)", 0, 180, ust},            \
  {"s" #n ".hiz", "servo", ad ": hız (derece/saniye)", 10, 600, hiz},

const AyarTanim AYAR_TANIM[A_SAYI] = {
    {"motor.solTers", "hareket", "Sol tekerlekler ters dönüyorsa aç", 0, 1, 0},
    {"motor.sagTers", "hareket", "Sağ tekerlekler ters dönüyorsa aç", 0, 1, 0},
    {"motor.min", "hareket", "Tekerleği döndüren en düşük güç (0-255)", 0, 220, 90},
    {"motor.ivme", "hareket", "Hızlanma (yüzde/saniye)", 50, 2000, 400},
    {"motor.kalkis", "hareket", "Kalkış itmesi (ms, 0 = kapalı)", 0, 200, 60},
    {"motor.solCarpan", "hareket", "Sol taraf güç oranı (%)", 50, 100, 100},
    {"motor.sagCarpan", "hareket", "Sağ taraf güç oranı (%)", 50, 100, 100},
    {"motor.frekans", "hareket", "Motor sürme frekansı (Hz)", 100, 20000, 1000},
    {"motor.azami", "hareket", "En yüksek hız (%)", 20, 100, 100},
    {"sur.varsMs", "hareket", "Süre verilmeyen sürüş komutunun süresi (ms)", 100, 3000, 600},
    {"sur.azamiMs", "hareket", "Tek komutla en uzun sürüş (ms)", 500, 20000, 5000},
    {"don.tur", "hareket", "Yerinde tam tur dönme süresi (ms)", 300, 10000, 1800},
    {"don.hiz", "hareket", "Dönüş hızı (%)", 30, 100, 70},
    {"hareket.govde", "hareket", "Hazır hareketlerde gövde de kıpırdasın", 0, 1, 1},
    SERVO_TANIM(0, "Baş sağ-sol", 1500, 0, -80, 80, 120)
    SERVO_TANIM(1, "Baş yukarı-aşağı", 1500, 0, -30, 45, 90)
    SERVO_TANIM(2, "Sol kol", 1500, 0, -60, 110, 200)
    SERVO_TANIM(3, "Sağ kol", 1500, 1, -60, 110, 200)
    {"servo.kolBirak", "servo", "Kollar durunca servoyu dinlendir", 0, 1, 1},
    {"servo.birakMs", "servo", "Dinlendirmeden önce bekleme (ms)", 300, 10000, 1500},
    {"ses.duzey", "ses", "Hoparlör ses yüksekliği (%)", 0, 100, 80},
    {"ses.kopek", "ses", "Köpek sesleri (havlama, uluma) açık", 0, 1, 1},
    {"ses.acilis", "ses", "Açılışta havlasın", 0, 1, 1},
    {"mik.kazanc", "ses", "Mikrofon kazancı (0-8)", 0, 8, 4},
    {"isik.acik", "isik", "Lambalar açık", 0, 1, 1},
    {"isik.parlaklik", "isik", "Lamba parlaklığı (%)", 5, 100, 100},
    {"isik.konus", "isik", "Hoparlörden ses çıkarken sarı lamba yanıp sönsün", 0, 1, 1},
    {"isik.bosta", "isik", "Durum lambaları (kırmızı açık, yeşil telefon bağlı, sarı konuşma ve dinleme)", 0, 1, 1},
    {"ap.hep", "ag", "Robotun kendi Wi-Fi ağı hep açık kalsın", 0, 1, 0},
    {"engel.on", "olcer", "Ön mesafe ölçer takılıysa kullan (duvara gelmeden dur)", 0, 1, 1},
    {"engel.onCm", "olcer", "Önde bu kadar santim kalınca dur", 5, 80, 18},
    {"engel.kose", "olcer", "Sağ ve sol ön köşe engel ölçerleri takılı", 0, 1, 0},
    {"engel.koseTers", "olcer", "Köşe ölçerleri engel görünce 1 veriyorsa aç (çoğu modül 0 verir)", 0, 1, 0},
    {"pil.e", "olcer", "Elektronik pilinde (E) gerilim ölçer takılı", 0, 1, 0},
    {"pil.m", "olcer", "Motor pilinde (M) gerilim ölçer takılı", 0, 1, 0},
    {"pil.oran", "olcer", "Gerilim ölçerin bölme oranı x10 (0-25 V modülde 50)", 10, 200, 50},
    {"pil.hucre", "olcer", "Bir pil yuvasındaki pil sayısı", 1, 4, 2},
    {"pil.koruma", "olcer", "Pil bitmek üzereyken yürümeyi durdur", 0, 1, 1},
};

// ---------------------------------------------------------------- hazır hareketler

#define Y 999  // "değiştirme"
struct Adim {
  short pan, tilt, sol, sag;  // hedef açılar
  short hiz;                  // derece/saniye; 0 = ayardaki hız
  short mSol, mSag, mMs;      // gövde hareketi (yüzde, ms)
  unsigned char ses, sesAdet;
  short bekle;                // sonraki adımdan önce bekleme (ms)
};
struct Hareket {
  const char* ad;
  const char* baslik;
  const Adim* adim;
  int n;
  bool uyut;
};

static const Adim H_HAZIR[] = {{0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 600}};
static const Adim H_SELAM[] = {
    {Y, 12, Y, 105, 300, 0, 0, 0, SES_MUTLU, 1, 420}, {Y, Y, Y, 70, 260, 0, 0, 0, 0, 0, 230},
    {Y, Y, Y, 105, 260, 0, 0, 0, 0, 0, 230},          {Y, Y, Y, 70, 260, 0, 0, 0, 0, 0, 230},
    {Y, Y, Y, 105, 260, 0, 0, 0, 0, 0, 230},          {Y, 0, Y, 0, 220, 0, 0, 0, 0, 0, 600}};
static const Adim H_PATI[] = {{Y, -8, Y, 90, 180, 0, 0, 0, 0, 0, 2800}, {Y, 0, Y, 0, 180, 0, 0, 0, 0, 0, 600}};
static const Adim H_EVET[] = {
    {Y, 20, Y, Y, 260, 0, 0, 0, 0, 0, 230}, {Y, -15, Y, Y, 260, 0, 0, 0, 0, 0, 230},
    {Y, 20, Y, Y, 260, 0, 0, 0, 0, 0, 230}, {Y, -15, Y, Y, 260, 0, 0, 0, 0, 0, 230},
    {Y, 0, Y, Y, 200, 0, 0, 0, 0, 0, 300}};
static const Adim H_HAYIR[] = {
    {-30, Y, Y, Y, 300, 0, 0, 0, 0, 0, 260}, {30, Y, Y, Y, 300, 0, 0, 0, 0, 0, 320},
    {-30, Y, Y, Y, 300, 0, 0, 0, 0, 0, 320}, {30, Y, Y, Y, 300, 0, 0, 0, 0, 0, 320},
    {0, Y, Y, Y, 250, 0, 0, 0, 0, 0, 300}};
static const Adim H_SEVIN[] = {
    {-20, 15, 80, 0, 350, 45, -45, 150, SES_MUTLU, 2, 260}, {20, 15, 0, 80, 350, -45, 45, 150, 0, 0, 260},
    {-20, 15, 80, 0, 350, 45, -45, 150, 0, 0, 260},         {20, 15, 0, 80, 350, -45, 45, 150, 0, 0, 260},
    {-20, 15, 80, 0, 350, 45, -45, 150, 0, 0, 260},         {20, 15, 0, 80, 350, -45, 45, 150, 0, 0, 260},
    {0, 10, 0, 0, 250, 0, 0, 0, SES_HAV, 2, 700},           {0, 0, 0, 0, 150, 0, 0, 0, 0, 0, 300}};
static const Adim H_UZGUN[] = {
    {0, -28, 0, 0, 40, 0, 0, 0, SES_INILTI, 1, 1800}, {-12, -28, Y, Y, 40, 0, 0, 0, 0, 0, 900},
    {0, 0, Y, Y, 50, 0, 0, 0, 0, 0, 900}};
static const Adim H_MERAK[] = {
    {25, 18, Y, Y, 140, 0, 0, 0, 0, 0, 1100}, {-20, 18, Y, Y, 140, 0, 0, 0, 0, 0, 900},
    {0, 0, Y, Y, 140, 0, 0, 0, 0, 0, 500}};
static const Adim H_SILKELEN[] = {
    {-25, Y, Y, Y, 400, 60, -60, 120, 0, 0, 140}, {25, Y, Y, Y, 400, -60, 60, 120, 0, 0, 140},
    {-25, Y, Y, Y, 400, 60, -60, 120, 0, 0, 140}, {25, Y, Y, Y, 400, -60, 60, 120, 0, 0, 140},
    {-25, Y, Y, Y, 400, 60, -60, 120, 0, 0, 140}, {25, Y, Y, Y, 400, -60, 60, 120, 0, 0, 140},
    {0, Y, Y, Y, 250, 0, 0, 0, 0, 0, 400}};
static const Adim H_ETRAF[] = {
    {-70, 5, Y, Y, 70, 0, 0, 0, 0, 0, 1500}, {70, 5, Y, Y, 70, 0, 0, 0, 0, 0, 2600},
    {0, 0, Y, Y, 90, 0, 0, 0, 0, 0, 1100}};
static const Adim H_HAVLA[] = {
    {Y, 18, Y, Y, 300, 0, 0, 0, SES_HAV, 2, 260}, {Y, 5, Y, Y, 300, 0, 0, 0, 0, 0, 240},
    {Y, 18, Y, Y, 300, 0, 0, 0, 0, 0, 260},       {Y, 0, Y, Y, 200, 0, 0, 0, 0, 0, 300}};
static const Adim H_ULU[] = {
    {0, 42, Y, Y, 90, 0, 0, 0, 0, 0, 600}, {Y, Y, Y, Y, 0, 0, 0, 0, SES_ULUMA, 1, 1900},
    {0, 0, Y, Y, 80, 0, 0, 0, 0, 0, 700}};
static const Adim H_DANS[] = {
    {-30, 10, 90, -30, 300, 50, -50, 200, SES_MUTLU, 1, 420}, {30, 10, -30, 90, 300, -50, 50, 200, 0, 0, 420},
    {-30, -5, 90, 90, 300, 40, 40, 180, 0, 0, 420},           {30, 15, 0, 0, 300, -40, -40, 180, 0, 0, 420},
    {-30, 10, 90, -30, 300, 50, -50, 200, 0, 0, 420},         {30, 10, -30, 90, 300, -50, 50, 200, 0, 0, 420},
    {0, 20, 100, 100, 300, 0, 0, 0, SES_HAV, 1, 600},         {0, 0, 0, 0, 200, 0, 0, 0, 0, 0, 500}};
static const Adim H_UYU[] = {
    {0, -10, 0, 0, 60, 0, 0, 0, SES_INILTI, 1, 900}, {0, -28, 0, 0, 30, 0, 0, 0, 0, 0, 1600}};
static const Adim H_UYAN[] = {
    {0, 15, Y, Y, 60, 0, 0, 0, 0, 0, 700},  {-25, 15, Y, Y, 120, 0, 0, 0, 0, 0, 600},
    {25, 15, Y, Y, 120, 0, 0, 0, 0, 0, 700}, {0, 0, Y, Y, 120, 0, 0, 0, SES_HAV, 1, 500}};

#define HAREKET(ad, baslik, dizi, uyut) {ad, baslik, dizi, (int)(sizeof(dizi) / sizeof(dizi[0])), uyut}
static const Hareket HAREKETLER[] = {
    HAREKET("hazir", "Hazır dur", H_HAZIR, false),      HAREKET("selam", "Selam ver", H_SELAM, false),
    HAREKET("pati", "Pati ver", H_PATI, false),         HAREKET("evet", "Evet (baş salla)", H_EVET, false),
    HAREKET("hayir", "Hayır (baş çevir)", H_HAYIR, false), HAREKET("sevin", "Sevin", H_SEVIN, false),
    HAREKET("uzgun", "Üzül", H_UZGUN, false),           HAREKET("merak", "Merak et", H_MERAK, false),
    HAREKET("silkelen", "Silkelen", H_SILKELEN, false), HAREKET("etraf", "Etrafa bak", H_ETRAF, false),
    HAREKET("havla", "Havla", H_HAVLA, false),          HAREKET("ulu", "Ulu", H_ULU, false),
    HAREKET("dans", "Dans et", H_DANS, false),          HAREKET("uyu", "Uyu", H_UYU, true),
    HAREKET("uyan", "Uyan", H_UYAN, false),
};
static const int HAREKET_SAYISI = (int)(sizeof(HAREKETLER) / sizeof(HAREKETLER[0]));

// ---------------------------------------------------------------- kurulum ve ayarlar

Robot::Robot(Donanim& d) : d_(d) { ayarVarsayilan(); }

void Robot::ayarVarsayilan() {
  for (int i = 0; i < A_SAYI; i++) ayar_[i] = AYAR_TANIM[i].vars;
  ad_ = "Kopek";
  apSifre_ = "kopek1234";
}

void Robot::ayarYukle() {
  std::string m;
  if (!d_.ayarOku(m)) return;
  size_t i = 0;
  std::string hata;
  while (i < m.size()) {
    size_t e = m.find('\n', i);
    if (e == std::string::npos) e = m.size();
    std::string satir = m.substr(i, e - i);
    size_t es = satir.find('=');
    if (es != std::string::npos) ayarDegistir(satir.substr(0, es), satir.substr(es + 1), hata);
    i = e + 1;
  }
}

void Robot::ayarKaydet() {
  std::string m;
  char b[48];
  for (int i = 0; i < A_SAYI; i++) {
    if (ayar_[i] == AYAR_TANIM[i].vars) continue;  // yalnızca değişenler saklanır
    snprintf(b, sizeof b, "%s=%d\n", AYAR_TANIM[i].anahtar, ayar_[i]);
    m += b;
  }
  m += "ad=" + ad_ + "\n";
  m += "ap.sifre=" + apSifre_ + "\n";
  d_.ayarYaz(m);
}

void Robot::ayarUygula() {
  d_.motorFrekans(ayar_[A_M_FREKANS]);
  d_.hoparlorSes(ayar_[A_SES_DUZEY]);
  for (int k = 0; k < SERVO_SAYISI; k++) {
    int b = A_S0 + 6 * k;
    servoHedef_[k] = sinirla(servoHedef_[k], (float)ayar_[b + 3], (float)ayar_[b + 4]);
    sonUs_[k] = -1;  // orta nokta değişmiş olabilir: yeniden yaz
  }
  for (int i = 0; i < ISIK_SAYISI; i++) sonIsik_[i] = -1;
}

bool Robot::ayarDegistir(const std::string& anahtar, const std::string& deger, std::string& hata) {
  if (anahtar == "ad" || anahtar == "ap.sifre") {
    std::string t;
    for (unsigned char c : deger)
      if (c >= 0x20 && c != '=' && c != '"' && c != '\\' && t.size() < 31) t += (char)c;
    if (anahtar == "ad") {
      if (t.empty()) { hata = "ad boş olamaz"; return false; }
      ad_ = t;
    } else {
      if (t.size() < 8) { hata = "şifre en az 8 karakter olmalı"; return false; }
      apSifre_ = t;
    }
    return true;
  }
  for (int i = 0; i < A_SAYI; i++) {
    if (anahtar != AYAR_TANIM[i].anahtar) continue;
    double v;
    if (!sayiCoz(deger, v)) { hata = anahtar + ": sayı değil"; return false; }
    int n = (int)lround(v);
    if (n < AYAR_TANIM[i].mn || n > AYAR_TANIM[i].mx) { hata = anahtar + ": izin verilen aralığın dışında"; return false; }
    ayar_[i] = n;
    return true;
  }
  hata = anahtar + ": böyle bir ayar yok";
  return false;
}

std::string Robot::ayarJson(bool liste) const {
  std::string c = "{\"tamam\":true,\"ad\":\"" + jsonKacis(ad_) + "\",\"ap.sifre\":\"" + jsonKacis(apSifre_) + "\",";
  char b[64];
  if (liste) {
    c += "\"ayarlar\":[";
    for (int i = 0; i < A_SAYI; i++) {
      const AyarTanim& t = AYAR_TANIM[i];
      if (i) c += ',';
      c += std::string("{\"a\":\"") + t.anahtar + "\",\"g\":\"" + t.grup + "\",\"b\":\"" + jsonKacis(t.baslik) + "\",";
      snprintf(b, sizeof b, "\"mn\":%d,\"mx\":%d,\"v\":%d,\"d\":%d}", t.mn, t.mx, t.vars, ayar_[i]);
      c += b;
    }
    c += "]}";
  } else {
    c += "\"ayar\":{";
    for (int i = 0; i < A_SAYI; i++) {
      snprintf(b, sizeof b, "%s\"%s\":%d", i ? "," : "", AYAR_TANIM[i].anahtar, ayar_[i]);
      c += b;
    }
    c += "}}";
  }
  return c;
}

void Robot::basla() {
  ayarYukle();
  uint32_t s = d_.simdiMs();
  basZaman_ = sonAdim_ = s;
  basladi_ = true;
  d_.motorYaz(0, 0);
  ayarUygula();
  for (int k = 0; k < SERVO_SAYISI; k++) {
    servoKonum_[k] = servoHedef_[k] = 0;
    servoHiz_[k] = (float)ayar_[A_S0 + 6 * k + 5];
    servoDurdu_[k] = s;
  }
  isikGecici(ISIK_ACILIS, 7, 2200);
  if (ayar_[A_SES_ACILIS] && ayar_[A_SES_KOPEK]) sesBaslat(SES_HAV, 2);
}

// ---------------------------------------------------------------- motorlar

// ---------------------------------------------------------------- ölçerler: çarpmadan durma ve pil

// Tek lityum pilin (18650) geriliminden kalan yüzde; yük altında biraz düşük görünür.
int Robot::hucreYuzde(int mv) {
  static const int nokta[][2] = {{3300, 0}, {3500, 10}, {3650, 20}, {3750, 40}, {3850, 60}, {4000, 80}, {4150, 100}};
  const int n = (int)(sizeof nokta / sizeof nokta[0]);
  if (mv <= nokta[0][0]) return 0;
  for (int i = 1; i < n; i++)
    if (mv <= nokta[i][0]) return nokta[i - 1][1] + (mv - nokta[i - 1][0]) * (nokta[i][1] - nokta[i - 1][1]) / (nokta[i][0] - nokta[i - 1][0]);
  return 100;
}

int Robot::pilYuzde(int hat) const {
  if (pilMv_[hat] < 0) return -1;
  return hucreYuzde(pilMv_[hat] / ayar_[A_PIL_HUCRE]);
}

void Robot::olcerGuncelle(uint32_t simdi) {
  // Ön mesafe: en az 60 ms boyunca (ölçer 50 ms'de bir ölçer: iki ölçüm) eşiğin altında kalmalı
  int mm = ayar_[A_ENGEL_ON] ? d_.onMesafeMm() : -1;
  onMm_ = mm;
  if (mm >= 0 && mm < ayar_[A_ENGEL_ONCM] * 10) {
    if (onYakinBas_ == 0) onYakinBas_ = simdi ? simdi : 1;
    onYakin_ = simdi - onYakinBas_ >= 60;
  } else {
    onYakinBas_ = 0;
    onYakin_ = false;
  }
  // Ön köşeler: üç ardışık okuma
  for (int i = 0; i < 2; i++) {
    bool engel = ayar_[A_ENGEL_KOSE] && (d_.koseHam(i) == (ayar_[A_ENGEL_KOSETERS] != 0));
    if (engel) {
      if (koseSay_[i] < 100) koseSay_[i]++;
    } else {
      koseSay_[i] = 0;
    }
    koseEngel_[i] = koseSay_[i] >= 3;
  }
  // Pil: yarım saniyede bir, yumuşatılarak (motor kalkışındaki anlık düşüşler yüzdeyi oynatmasın)
  if (simdi - sonPil_ >= 500 || sonPil_ == 0) {
    sonPil_ = simdi ? simdi : 1;
    bool dusuk = false;
    for (int h = 0; h < 2; h++) {
      int cikis = ayar_[h == 0 ? A_PIL_E : A_PIL_M] ? d_.pilOlcerMv(h) : -1;
      if (cikis < 0) {
        pilMv_[h] = -1;
        continue;
      }
      int pil = cikis * ayar_[A_PIL_ORAN] / 10;
      pilMv_[h] = pilMv_[h] < 0 ? pil : (pilMv_[h] * 4 + pil) / 5;
      int hucre = pilMv_[h] / ayar_[A_PIL_HUCRE];
      if (hucre > 1500 && hucre < 3100) dusuk = true;  // 1,5 V altı: ölçer bağlı değil ya da pil takılı değil; bitmiş pil sayılmaz
    }
    if (!dusuk) pilDusuk_ = 0;
    else if (pilDusuk_ == 0) pilDusuk_ = simdi ? simdi : 1;
    pilKritik_ = ayar_[A_PIL_KORUMA] && pilDusuk_ != 0 && simdi - pilDusuk_ >= 3000;  // üç saniye boyunca düşükse
  }
}

// İleri gidiş: önde ya da ön köşelerde engel varsa; yerinde dönüş: dönülen taraftaki köşe doluysa. Geri gidiş engellenmez.
const char* Robot::engelBul(float sol, float sag) const {
  float ileri = (sol + sag) / 2, donus = (sol - sag) / 2;  // dönüş artıysa sağa
  if (ileri == 0 && donus == 0) return "";
  if (pilKritik_) return "pil";
  if (ileri > 0) {
    if (onYakin_) return "on";
    if (koseEngel_[0]) return "sol";
    if (koseEngel_[1]) return "sag";
  } else if (ileri == 0) {
    if (donus > 0 && koseEngel_[1]) return "sag";
    if (donus < 0 && koseEngel_[0]) return "sol";
  }
  return "";
}

void Robot::sur(float sol, float sag, int ms) {
  float az = (float)ayar_[A_M_AZAMI];
  const char* engel = engelBul(sol, sag);
  if (engel[0]) {  // çarpacaksa hiç başlamaz
    engelNeden_ = engel;
    engelZaman_ = d_.simdiMs();
    sol = sag = 0;
  }
  motorHedef_[0] = sinirla(sol, -az, az);
  motorHedef_[1] = sinirla(sag, -az, az);
  if (ms <= 0) ms = ayar_[A_SUR_VARS];
  if (ms > ayar_[A_SUR_AZAMI]) ms = ayar_[A_SUR_AZAMI];
  motorBitis_ = d_.simdiMs() + (uint32_t)ms;
  motorSureli_ = motorHedef_[0] != 0 || motorHedef_[1] != 0;
  if (motorSureli_) uyku_ = false;
}

void Robot::dur(bool hepsi) {
  motorHedef_[0] = motorHedef_[1] = 0;
  motorAkim_[0] = motorAkim_[1] = 0;
  motorSureli_ = false;
  kalkisVar_[0] = kalkisVar_[1] = false;
  if (sonDuty_[0] != 0 || sonDuty_[1] != 0) {
    d_.motorYaz(0, 0);
    sonDuty_[0] = sonDuty_[1] = 0;
  }
  if (hepsi) {
    hareket_ = -1;
    ses_.tur = SES_YOK;
    d_.hoparlorTemizle();
    for (int k = 0; k < SERVO_SAYISI; k++) servoHedef_[k] = servoKonum_[k];
  }
}

void Robot::motorGuncelle(float dt, uint32_t simdi) {
  if (motorSureli_ && (int32_t)(simdi - motorBitis_) >= 0) {
    motorHedef_[0] = motorHedef_[1] = 0;
    motorSureli_ = false;
  }
  const char* engel = engelBul(motorHedef_[0], motorHedef_[1]);
  if (engel[0]) {  // giderken önüne engel çıktı: telefonu beklemeden hemen durur
    motorHedef_[0] = motorHedef_[1] = 0;
    motorAkim_[0] = motorAkim_[1] = 0;
    motorSureli_ = false;
    hareket_ = -1;
    engelNeden_ = engel;
    engelZaman_ = simdi;
    engelDurma_++;
    isikGecici(ISIK_YANSON, 1, 800);  // kırmızı lamba kısa süre yanıp söner
  } else if (engelNeden_[0] && simdi - engelZaman_ > 1500 && !engelBul(1, 1)[0]) {
    engelNeden_ = "";  // önü açıldı
  }
  int duty[2];
  for (int i = 0; i < 2; i++) {
    float h = motorHedef_[i], a = motorAkim_[i];
    bool yavasla = fabsf(h) < fabsf(a) || h * a < 0;
    float adim = (float)ayar_[A_M_IVME] * dt * (yavasla ? 2.5f : 1.0f);
    if (a == 0 && h != 0) {
      kalkisVar_[i] = ayar_[A_M_KALKIS] > 0;
      kalkisBitis_[i] = simdi + (uint32_t)ayar_[A_M_KALKIS];
    }
    if (fabsf(h - a) <= adim) a = h;
    else a += (h > a) ? adim : -adim;
    motorAkim_[i] = a;
    float m = fabsf(a);
    int d = 0;
    if (m >= 1.0f) {
      int mn = ayar_[A_M_MIN];
      d = mn + (int)lroundf((255 - mn) * m / 100.0f);
      if (kalkisVar_[i]) {
        if ((int32_t)(simdi - kalkisBitis_[i]) < 0) d = 255;
        else kalkisVar_[i] = false;
      }
      d = d * ayar_[i == 0 ? A_M_SOLCARPAN : A_M_SAGCARPAN] / 100;
      if (d > 255) d = 255;
      if (a < 0) d = -d;
      if (ayar_[i == 0 ? A_M_SOLTERS : A_M_SAGTERS]) d = -d;
    } else {
      kalkisVar_[i] = false;
    }
    duty[i] = d;
  }
  if (duty[0] != sonDuty_[0] || duty[1] != sonDuty_[1]) {
    d_.motorYaz(duty[0], duty[1]);
    sonDuty_[0] = duty[0];
    sonDuty_[1] = duty[1];
  }
}

// ---------------------------------------------------------------- servolar

int Robot::aciUs(int k, float derece) const {
  int b = A_S0 + 6 * k;
  float us = (float)ayar_[b] + (ayar_[b + 2] ? -1.0f : 1.0f) * derece * (float)ayar_[b + 1] / 10.0f;
  return (int)lroundf(sinirla(us, 500, 2500));
}

void Robot::servoHedefle(int k, float derece, float hiz) {
  if (k < 0 || k >= SERVO_SAYISI) return;
  int b = A_S0 + 6 * k;
  servoHedef_[k] = sinirla(derece, (float)ayar_[b + 3], (float)ayar_[b + 4]);
  servoHiz_[k] = hiz > 0 ? sinirla(hiz, 5, 600) : (float)ayar_[b + 5];
}

void Robot::servoGuncelle(float dt, uint32_t simdi) {
  for (int k = 0; k < SERVO_SAYISI; k++) {
    // Açılışta servolar 200 ms arayla devreye girer: hepsi birden akım çekmesin
    if (simdi - basZaman_ < (uint32_t)(200 * k)) continue;
    float fark = servoHedef_[k] - servoKonum_[k];
    float mf = fabsf(fark);
    if (mf > 0.05f) {
      float adim = servoHiz_[k] * dt;
      if (mf < 10.0f) adim *= (mf / 10.0f > 0.35f ? mf / 10.0f : 0.35f);  // hedefe yaklaşırken yavaşla
      if (adim >= mf) servoKonum_[k] = servoHedef_[k];
      else servoKonum_[k] += fark > 0 ? adim : -adim;
      servoDurdu_[k] = simdi;
    }
    bool kol = k == SOL_KOL || k == SAG_KOL;
    bool dinlen = (uyku_ || (kol && ayar_[A_KOLBIRAK])) && simdi - servoDurdu_[k] > (uint32_t)ayar_[A_BIRAKMS];
    int us = dinlen ? 0 : aciUs(k, servoKonum_[k]);
    if (us != sonUs_[k]) {
      d_.servoYaz(k, us);
      sonUs_[k] = us;
    }
  }
}

// ---------------------------------------------------------------- hazır hareketler

bool Robot::hareketBaslat(const std::string& ad) {
  for (int i = 0; i < HAREKET_SAYISI; i++) {
    if (ad != HAREKETLER[i].ad) continue;
    hareket_ = i;
    hareketAdim_ = 0;
    hareketSonraki_ = d_.simdiMs();
    uyku_ = false;
    for (int k = 0; k < SERVO_SAYISI; k++) servoDurdu_[k] = hareketSonraki_;
    return true;
  }
  return false;
}

void Robot::hareketGuncelle(uint32_t simdi) {
  if (hareket_ < 0 || (int32_t)(simdi - hareketSonraki_) < 0) return;
  const Hareket& h = HAREKETLER[hareket_];
  if (hareketAdim_ >= h.n) {
    if (h.uyut) {
      uyku_ = true;
      if (mikAcik_) {
        d_.mikAkisi(false, "", 0, 0);
        mikAcik_ = false;
      }
    }
    hareket_ = -1;
    return;
  }
  const Adim& a = h.adim[hareketAdim_++];
  const short aci[SERVO_SAYISI] = {a.pan, a.tilt, a.sol, a.sag};
  for (int k = 0; k < SERVO_SAYISI; k++)
    if (aci[k] != Y) servoHedefle(k, (float)aci[k], (float)a.hiz);
  if (a.mMs > 0 && ayar_[A_HRK_GOVDE]) sur((float)a.mSol, (float)a.mSag, a.mMs);
  if (a.ses != SES_YOK && ayar_[A_SES_KOPEK]) sesBaslat(a.ses, a.sesAdet);
  hareketSonraki_ = simdi + (uint32_t)a.bekle;
}

// ---------------------------------------------------------------- hazır sesler
// Sesler kayıt değil, hesapla üretilir: ince, yavru köpek tınısında.

static const float FS = 16000.0f;  // ORNEK_HIZI
static const float SES_SURE[SES_SAYISI] = {0, 0.17f, 0.13f, 1.7f, 0.75f, 0.9f, 0.12f};

void Robot::sesBaslat(int tur, int adet) {
  if (tur <= SES_YOK || tur >= SES_SAYISI) return;
  ses_.tur = tur;
  ses_.n = 0;
  ses_.toplam = (int)(SES_SURE[tur] * FS);
  ses_.kalan = adet < 1 ? 1 : (adet > 6 ? 6 : adet);
  ses_.ara = 0;
  ses_.faz = 0;
}

float Robot::sesOrnek() {
  SesDurum& s = ses_;
  const float PI2 = 6.2831853f;
  float t = (float)s.n / FS;
  float u = (float)s.n / (float)s.toplam;  // 0..1
  s.rast ^= s.rast << 13;
  s.rast ^= s.rast >> 17;
  s.rast ^= s.rast << 5;
  float gurultu = (float)(s.rast & 0xFFFF) / 32768.0f - 1.0f;
  float f = 440, v = 0, zarf = 1;
  switch (s.tur) {
    case SES_HAV: {
      f = 780.0f - 340.0f * u;
      s.faz += PI2 * f / FS;
      float p = s.faz;
      v = sinf(p) + 0.6f * sinf(2 * p) + 0.35f * sinf(3 * p) + 0.3f * (1 - u) * gurultu;
      v *= 1.0f + 0.3f * sinf(PI2 * 70.0f * t);
      zarf = (t < 0.008f ? t / 0.008f : expf(-3.2f * u)) * (u > 0.92f ? (1 - u) / 0.08f : 1.0f);
      v *= 0.42f;
      break;
    }
    case SES_MUTLU: {
      f = 950.0f + 520.0f * sinf(3.14159f * u);
      s.faz += PI2 * f / FS;
      v = sinf(s.faz) + 0.3f * sinf(2 * s.faz);
      zarf = sqrtf(sinf(3.14159f * u));
      v *= 0.6f;
      break;
    }
    case SES_ULUMA: {
      if (u < 0.2f) f = 390.0f + 260.0f * (u / 0.2f) * (2 - u / 0.2f);
      else if (u < 0.75f) f = 650.0f * (1.0f + 0.02f * sinf(PI2 * 5.5f * t));
      else f = 650.0f - 210.0f * ((u - 0.75f) / 0.25f);
      s.faz += PI2 * f / FS;
      v = sinf(s.faz) + 0.45f * sinf(2 * s.faz) + 0.2f * sinf(3 * s.faz);
      zarf = (t < 0.12f ? t / 0.12f : 1.0f) * (u > 0.82f ? (1 - u) / 0.18f : 1.0f);
      v *= 0.5f;
      break;
    }
    case SES_INILTI: {
      f = 1050.0f + 240.0f * sinf(PI2 * 1.7f * t) - 320.0f * u;
      s.faz += PI2 * f / FS;
      v = sinf(s.faz) + 0.15f * sinf(2 * s.faz);
      zarf = sinf(3.14159f * u);
      v *= 0.55f;
      break;
    }
    case SES_HIRLA: {
      f = 110.0f + 12.0f * sinf(PI2 * 3.0f * t);
      s.faz += PI2 * f / FS;
      for (int k = 1; k <= 6; k++) v += sinf(k * s.faz) / (float)k;
      v = v * (0.6f + 0.4f * sinf(PI2 * 28.0f * t)) + 0.15f * gurultu;
      zarf = (t < 0.08f ? t / 0.08f : 1.0f) * (u > 0.85f ? (1 - u) / 0.15f : 1.0f);
      v *= 0.45f;
      break;
    }
    default: {  // SES_BIP
      s.faz += PI2 * 1200.0f / FS;
      v = sinf(s.faz) * 0.6f;
      zarf = u < 0.1f ? u / 0.1f : (u > 0.9f ? (1 - u) / 0.1f : 1.0f);
      break;
    }
  }
  if (s.faz > PI2 * 64) s.faz = fmodf(s.faz, PI2);
  return sinirla(v * zarf, -1.0f, 1.0f);
}

void Robot::sesGuncelle() {
  if (ses_.tur == SES_YOK) return;
  int16_t tampon[PAKET_ORNEK];
  for (int tur = 0; tur < 4; tur++) {  // her çağrıda en çok 80 ms üret: döngüyü oyalamasın
    if (ses_.tur == SES_YOK || d_.hoparlorBekleyenMs() > 200 || d_.hoparlorBosYer() < PAKET_ORNEK) return;
    for (int i = 0; i < PAKET_ORNEK; i++) {
      if (ses_.ara > 0) {
        ses_.ara--;
        tampon[i] = 0;
      } else if (ses_.tur == SES_YOK) {
        tampon[i] = 0;
      } else {
        tampon[i] = (int16_t)(sesOrnek() * 30000.0f);
        if (++ses_.n >= ses_.toplam) {
          if (--ses_.kalan > 0) {
            ses_.n = 0;
            ses_.faz = 0;
            ses_.ara = ORNEK_HIZI * 9 / 100;  // tekrarlar arasında 90 ms
          } else {
            ses_.tur = SES_YOK;
          }
        }
      }
    }
    d_.hoparlorYaz(tampon, PAKET_ORNEK);
  }
}

// ---------------------------------------------------------------- ışıklar

void Robot::isikGecici(int kip, int maske, int ms) {
  isikKip_ = kip;
  isikMaske_ = maske & 7;
  isikBas_ = d_.simdiMs();
  isikBitis_ = isikBas_ + (uint32_t)ms;
  isikGecici_ = true;
}

static int ucgen(uint32_t t, uint32_t donem) {  // 0..255..0
  uint32_t x = t % donem;
  uint32_t y = x * 510 / donem;
  return (int)(y <= 255 ? y : 510 - y);
}

void Robot::isikGuncelle(uint32_t simdi) {
  if (simdi - isikSon_ < 40) return;
  isikSon_ = simdi;
  int p[ISIK_SAYISI] = {0, 0, 0};  // kırmızı, sarı, yeşil
  int maske = 7;
  if (isikGecici_ && (int32_t)(simdi - isikBitis_) >= 0) isikGecici_ = false;
  if (konusVar_ && (int32_t)(simdi - konusBitis_) >= 0) konusVar_ = false;
  if (dinleVar_ && (int32_t)(simdi - dinleBitis_) >= 0) dinleVar_ = false;
  if (!ayar_[A_ISIK_ACIK]) {
    // hepsi kapalı
  } else if (isikGecici_) {  // gösteri: açılış, kapanış ve deneme kipleri durum göstergesinin önüne geçer
    uint32_t t = simdi - isikBas_;
    maske = isikMaske_;
    switch (isikKip_) {
      case ISIK_SABIT:
        for (int i = 0; i < ISIK_SAYISI; i++) p[i] = 255;
        break;
      case ISIK_YANSON:
        for (int i = 0; i < ISIK_SAYISI; i++) p[i] = (t % 800 < 400) ? 255 : 0;
        break;
      case ISIK_NEFES:
        for (int i = 0; i < ISIK_SAYISI; i++) p[i] = 10 + ucgen(t, 2400) * 200 / 255;
        break;
      case ISIK_KOS:
        p[(t / 150) % ISIK_SAYISI] = 255;
        break;
      case ISIK_ACILIS:
        if (t < 1350) p[(t / 150) % ISIK_SAYISI] = 255;
        else for (int i = 0; i < ISIK_SAYISI; i++) p[i] = 255;
        break;
      case ISIK_KAPANIS: {
        uint32_t sure = isikBitis_ - isikBas_;
        int kalan = sure ? (int)(255 - (uint64_t)t * 255 / sure) : 0;
        for (int i = 0; i < ISIK_SAYISI; i++) p[i] = kalan < 0 ? 0 : kalan;
        break;
      }
      default:
        break;
    }
  } else if (ayar_[A_ISIK_BOSTA]) {  // durum göstergesi
    bool konusuyor = konusVar_ || (ayar_[A_ISIK_KONUS] && d_.hoparlorBekleyenMs() > 0);
    bool dinliyor = dinleVar_ || mikAcik_;
    p[0] = uyku_ ? 50 : 255;                                   // kırmızı: robot açık
    p[2] = (temasVar_ && simdi - sonTemas_ < 5000) ? 255 : 0;  // yeşil: telefondaki uygulama bağlı
    if (konusuyor) p[1] = (simdi % 500 < 250) ? 255 : 0;       // sarı: konuşurken yanıp söner
    else if (dinliyor && !uyku_) p[1] = 255;                   // sarı: dinlerken sürekli yanar
  }
  for (int i = 0; i < ISIK_SAYISI; i++) {
    int v = (maske >> i) & 1 ? p[i] * ayar_[A_ISIK_PARLAK] / 100 : 0;
    if (v != sonIsik_[i]) {
      d_.isikYaz(i, v);
      sonIsik_[i] = v;
    }
  }
}

// ---------------------------------------------------------------- ana döngü

void Robot::guncelle() {
  if (!basladi_) return;
  uint32_t simdi = d_.simdiMs();
  uint32_t gecen = simdi - sonAdim_;
  if (gecen >= 10) {
    sonAdim_ = simdi;
    float dt = (gecen > 100 ? 100 : gecen) / 1000.0f;  // uzun bir takılma servoları sıçratmasın
    olcerGuncelle(simdi);
    hareketGuncelle(simdi);
    motorGuncelle(dt, simdi);
    servoGuncelle(dt, simdi);
    isikGuncelle(simdi);
    if (mikAcik_ && simdi - mikTemas_ > 15000) {  // telefon kaybolduysa ses akışını kes
      d_.mikAkisi(false, "", 0, 0);
      mikAcik_ = false;
    }
    if (gozVar_ && simdi - gozTemas_ > 90000) gozVar_ = false;
  }
  sesGuncelle();
}

// ---------------------------------------------------------------- istekler

std::string Robot::durumJson() {
  uint32_t simdi = d_.simdiMs();
  int ms = 0, mg = 0;
  d_.mikSeviye(ms, mg);
  int kalan = motorSureli_ ? (int)(motorBitis_ - simdi) : 0;
  char b[1300];
  snprintf(b, sizeof b,
           "{\"tamam\":true,\"surum\":\"%s\",\"ad\":\"%s\",\"calisma\":%lu,"
           "\"motor\":{\"sol\":%d,\"sag\":%d,\"hedefSol\":%d,\"hedefSag\":%d,\"kalanMs\":%d},"
           "\"servo\":{\"pan\":%.1f,\"tilt\":%.1f,\"solKol\":%.1f,\"sagKol\":%.1f},"
           "\"hareket\":\"%s\",\"uyku\":%s,"
           "\"ses\":{\"bekleyenMs\":%d,\"duzey\":%d,\"kopek\":%d},"
           "\"mik\":{\"acik\":%s,\"sol\":%d,\"sag\":%d,\"hedef\":\"%s\"},"
           "\"isik\":[%d,%d,%d],\"don\":{\"tur\":%d,\"hiz\":%d},"
           "\"goz\":{\"ip\":\"%s\"},"
           "\"olcer\":{\"mesafe\":%d,\"sol\":%s,\"sag\":%s,\"engel\":\"%s\",\"durma\":%d,\"esikCm\":%d,"
           "\"pilE\":%d,\"pilEYuzde\":%d,\"pilM\":%d,\"pilMYuzde\":%d,\"pilKritik\":%s,\"ileriEngel\":\"%s\"}",
           SURUM, jsonKacis(ad_).c_str(), (unsigned long)(simdi - basZaman_),
           (int)lroundf(motorAkim_[0]), (int)lroundf(motorAkim_[1]), (int)lroundf(motorHedef_[0]),
           (int)lroundf(motorHedef_[1]), kalan < 0 ? 0 : kalan,
           servoKonum_[0], servoKonum_[1], servoKonum_[2], servoKonum_[3],
           hareket_ >= 0 ? HAREKETLER[hareket_].ad : "", uyku_ ? "true" : "false",
           d_.hoparlorBekleyenMs(), ayar_[A_SES_DUZEY], ayar_[A_SES_KOPEK],
           mikAcik_ ? "true" : "false", ms, mg, jsonKacis(mikIp_).c_str(),
           sonIsik_[0] < 0 ? 0 : sonIsik_[0], sonIsik_[1] < 0 ? 0 : sonIsik_[1], sonIsik_[2] < 0 ? 0 : sonIsik_[2],
           ayar_[A_DON_TUR], ayar_[A_DON_HIZ], gozVar_ ? jsonKacis(gozIp_).c_str() : "",
           onMm_, koseEngel_[0] ? "true" : "false", koseEngel_[1] ? "true" : "false", engelNeden_, engelDurma_, ayar_[A_ENGEL_ONCM],
           pilMv_[0], pilYuzde(0), pilMv_[1], pilYuzde(1), pilKritik_ ? "true" : "false", engelBul(1, 1));
  std::string c = b;
  std::string ek = d_.ekDurum();
  if (!ek.empty()) c += "," + ek;
  c += "}";
  return c;
}

int Robot::istekUrl(const std::string& url, const std::string& ip, std::string& cevap) {
  std::string yol;
  Param p;
  if (!urlAyir(url, yol, p)) {
    cevap = hataJson("istek anlaşılamadı");
    return 400;
  }
  return istek(yol, p, ip, cevap);
}

int Robot::istek(const std::string& yol, const Param& p, const std::string& ip, std::string& c) {
  uint32_t simdi = d_.simdiMs();
  if (yol != "/api/goz") {  // göz kartının bildirimi telefon teması sayılmaz
    sonTemas_ = simdi;
    temasVar_ = true;
  }
  if (mikAcik_ && ip == mikIp_) mikTemas_ = simdi;
  auto var = [&](const char* k) { return p.find(k) != p.end(); };
  // Sayı okur; yoksa 0, bozuksa -1 döner
  auto sayi = [&](const char* k, double& v) -> int {
    auto it = p.find(k);
    if (it == p.end()) return 0;
    return sayiCoz(it->second, v) ? 1 : -1;
  };
  const char* TAMAM = "{\"tamam\":true}";

  if (yol == "/api/durum") {
    c = durumJson();
    return 200;
  }
  if (yol == "/api/sur") {
    double sol = 0, sag = 0, ms = 0;
    if (sayi("sol", sol) < 0 || sayi("sag", sag) < 0 || sayi("ms", ms) < 0) { c = hataJson("sol, sag ve ms sayı olmalı"); return 400; }
    hareket_ = -1;
    sur((float)sol, (float)sag, (int)ms);
    const char* engel = engelBul((float)sol, (float)sag);
    if (engel[0]) c = std::string("{\"tamam\":true,\"engel\":\"") + engel + "\"}";  // gidilmedi: önde ya da köşede engel (ya da pil bitik)
    else c = TAMAM;
    return 200;
  }
  if (yol == "/api/don") {  // artı derece = sağa; süre "don.tur" ayarından hesaplanır
    double derece = 0, hiz = ayar_[A_DON_HIZ];
    if (sayi("derece", derece) <= 0 || sayi("hiz", hiz) < 0 || derece == 0) { c = hataJson("derece gerekli"); return 400; }
    float h = sinirla((float)hiz, 30, 100);
    double ms = fabs(derece) / 360.0 * ayar_[A_DON_TUR] * ayar_[A_DON_HIZ] / h;
    if (ms > 20000) ms = 20000;
    const char* engel = engelBul(derece > 0 ? h : -h, derece > 0 ? -h : h);
    if (engel[0]) {  // dönülecek taraftaki köşe dolu
      engelNeden_ = engel;
      engelZaman_ = simdi;
      c = std::string("{\"tamam\":true,\"ms\":0,\"engel\":\"") + engel + "\"}";
      return 200;
    }
    hareket_ = -1;
    motorHedef_[0] = derece > 0 ? h : -h;
    motorHedef_[1] = -motorHedef_[0];
    motorBitis_ = simdi + (uint32_t)ms;
    motorSureli_ = true;
    uyku_ = false;
    char b[64];
    snprintf(b, sizeof b, "{\"tamam\":true,\"ms\":%d}", (int)ms);
    c = b;
    return 200;
  }
  if (yol == "/api/dur") {
    dur(var("hepsi"));
    c = TAMAM;
    return 200;
  }
  if (yol == "/api/servo") {
    double hiz = 0, v;
    if (sayi("hiz", hiz) < 0) { c = hataJson("hiz sayı olmalı"); return 400; }
    const char* ad[SERVO_SAYISI] = {"pan", "tilt", "solkol", "sagkol"};
    int adet = 0;
    for (int k = 0; k < SERVO_SAYISI; k++) {
      int r = sayi(ad[k], v);
      if (r < 0) { c = hataJson("açı sayı olmalı"); return 400; }
      if (r > 0) {
        servoHedefle(k, (float)v, (float)hiz);
        servoDurdu_[k] = simdi;
        adet++;
      }
    }
    if (!adet) { c = hataJson("pan, tilt, solkol ya da sagkol gerekli"); return 400; }
    hareket_ = -1;
    uyku_ = false;
    c = TAMAM;
    return 200;
  }
  if (yol == "/api/hareket") {
    if (var("liste")) {
      c = "{\"tamam\":true,\"hareketler\":[";
      for (int i = 0; i < HAREKET_SAYISI; i++)
        c += std::string(i ? "," : "") + "{\"ad\":\"" + HAREKETLER[i].ad + "\",\"baslik\":\"" + HAREKETLER[i].baslik + "\"}";
      c += "]}";
      return 200;
    }
    auto it = p.find("ad");
    if (it == p.end() || !hareketBaslat(it->second)) { c = hataJson("böyle bir hareket yok"); return 404; }
    c = TAMAM;
    return 200;
  }
  if (yol == "/api/ses") {
    if (var("dur")) {
      ses_.tur = SES_YOK;
      d_.hoparlorTemizle();
      c = TAMAM;
      return 200;
    }
    auto it = p.find("tur");
    double adet = 1;
    if (sayi("adet", adet) < 0) adet = 1;
    int tur = SES_YOK;
    if (it != p.end())
      for (int i = 1; i < SES_SAYISI; i++)
        if (it->second == SES_AD[i]) tur = i;
    if (tur == SES_YOK) { c = hataJson("tur: hav, mutlu, uluma, inilti, hirla, bip"); return 400; }
    if (tur != SES_BIP && !ayar_[A_SES_KOPEK]) { c = "{\"tamam\":true,\"kapali\":true}"; return 200; }
    sesBaslat(tur, (int)adet);
    c = TAMAM;
    return 200;
  }
  if (yol == "/api/isik") {
    auto it = p.find("kip");
    double maske = 7, ms = 3000;
    if (sayi("maske", maske) < 0 || sayi("ms", ms) < 0) { c = hataJson("maske ve ms sayı olmalı"); return 400; }
    int kip = -1;
    if (it != p.end())
      for (int i = 0; i < ISIK_KIP_SAYISI; i++)
        if (it->second == ISIK_AD[i]) kip = i;
    if (it != p.end() && it->second == "otomatik") {
      isikGecici_ = konusVar_ = dinleVar_ = false;
      c = TAMAM;
      return 200;
    }
    if (kip < 0) { c = hataJson("kip: kapali, sabit, yanson, nefes, kos, konus, dinle, acilis, kapanis, otomatik"); return 400; }
    uint32_t sure = (uint32_t)sinirla((float)ms, 100, 600000);
    if (kip == ISIK_KONUS) {  // telefon kulaklıktan konuşuyor: sarı yanıp söner
      konusVar_ = true;
      konusBitis_ = simdi + sure;
    } else if (kip == ISIK_DINLE) {  // telefon dinliyor: sarı sürekli yanar
      dinleVar_ = true;
      dinleBitis_ = simdi + sure;
    } else {
      isikGecici(kip, (int)maske, (int)sure);
    }
    c = TAMAM;
    return 200;
  }
  if (yol == "/api/mik") {
    double ac = 1, kapi = KAPI_MIKROFON;
    if (sayi("ac", ac) < 0 || sayi("kapi", kapi) < 0 || kapi < 1024 || kapi > 65535) { c = hataJson("ac ve kapi sayı olmalı"); return 400; }
    if (ac != 0) {
      if (!d_.mikAkisi(true, ip, (int)kapi, ayar_[A_MIK_KAZANC])) { c = hataJson("mikrofon başlatılamadı"); return 500; }
      mikAcik_ = true;
      mikIp_ = ip;
      mikTemas_ = simdi;
      uyku_ = false;
    } else {
      d_.mikAkisi(false, "", 0, 0);
      mikAcik_ = false;
    }
    c = TAMAM;
    return 200;
  }
  if (yol == "/api/ayar") {
    if (var("sifirla")) {
      ayarVarsayilan();
      ayarUygula();
      ayarKaydet();
      c = ayarJson(false);
      return 200;
    }
    std::string hata;
    int adet = 0;
    for (const auto& kv : p) {
      if (kv.first == "liste" || kv.first == "kaydet" || kv.first == "y") continue;
      if (!ayarDegistir(kv.first, kv.second, hata)) {
        if (adet) ayarUygula();
        c = "{\"tamam\":false,\"hata\":\"" + jsonKacis(hata) + "\"}";
        return 400;
      }
      adet++;
    }
    if (adet) {
      ayarUygula();
      auto k = p.find("kaydet");
      if (k == p.end() || k->second != "0") ayarKaydet();
      if (mikAcik_) d_.mikAkisi(true, mikIp_, 0, ayar_[A_MIK_KAZANC]);  // kapı 0: hedefi değiştirme
    }
    c = ayarJson(var("liste"));
    return 200;
  }
  if (yol == "/api/goz") {  // göz kartı kendini tanıtır
    auto it = p.find("ip");
    gozIp_ = (it != p.end() && !it->second.empty() && it->second.size() < 40) ? it->second : ip;
    gozTemas_ = simdi;
    gozVar_ = true;
    c = TAMAM;
    return 200;
  }
  if (yol == "/api/kapan") {  // uykuya geç: düğmeler kapatılmadan önce
    dur(true);
    hareketBaslat("uyu");
    isikGecici(ISIK_KAPANIS, 7, 2500);
    c = TAMAM;
    return 200;
  }
  if (yol == "/api/yeniden") {
    dur(true);
    c = TAMAM;
    d_.yenidenBaslat();
    return 200;
  }
  c = hataJson("bilinmeyen istek");
  return 404;
}

}  // namespace kopek
