#include "gozcekirdek.h"

#include <cmath>
#include <cstdio>

namespace kopek {

const char* const GOZ_SURUM = "1.0.0";

const KareBoyutu KARE_BOYUT[KARE_BOYUT_SAYISI] = {{160, 120}, {320, 240}, {400, 296}, {640, 480}, {800, 600}, {1024, 768}, {1600, 1200}};

const AyarTanim GOZ_AYAR_TANIM[G_SAYI] = {
    {"kamera.boyut", "goruntu", "Görüntü boyutu (0: 160x120, 1: 320x240, 2: 400x296, 3: 640x480, 4: 800x600, 5: 1024x768, 6: 1600x1200)", 0, 6, 3},
    {"kamera.kalite", "goruntu", "Sıkıştırma (10 en net, 40 en hafif)", 10, 40, 12},
    {"kamera.fps", "goruntu", "Saniyede en çok kare", 1, 25, 10},
    {"kamera.ayna", "goruntu", "Görüntüyü sağ-sol çevir", 0, 1, 0},
    {"kamera.cevir", "goruntu", "Görüntüyü baş aşağı çevir", 0, 1, 0},
    {"kamera.parlaklik", "renk", "Parlaklık", -2, 2, 0},
    {"kamera.kontrast", "renk", "Kontrast", -2, 2, 0},
    {"kamera.doygunluk", "renk", "Renk doygunluğu", -2, 2, 0},
    {"kamera.efekt", "renk", "Efekt (0 yok, 1 negatif, 2 siyah-beyaz, 3 kırmızımsı, 4 yeşilimsi, 5 mavimsi, 6 sepya)", 0, 6, 0},
    {"kamera.beyazDenge", "isik", "Otomatik beyaz dengesi", 0, 1, 1},
    {"kamera.bdKip", "isik", "Beyaz dengesi kipi (0 otomatik, 1 güneşli, 2 bulutlu, 3 ofis, 4 ev)", 0, 4, 0},
    {"kamera.otoPozlama", "isik", "Otomatik pozlama", 0, 1, 1},
    {"kamera.pozlama", "isik", "Elle pozlama (otomatik kapalıyken)", 0, 1200, 300},
    {"kamera.pozDuzey", "isik", "Otomatik pozlama düzeyi", -2, 2, 0},
    {"kamera.gece", "isik", "Loş ışıkta iyileştirme", 0, 1, 1},
    {"kamera.otoKazanc", "isik", "Otomatik kazanç", 0, 1, 1},
    {"kamera.kazanc", "isik", "Elle kazanç (otomatik kapalıyken)", 0, 30, 5},
    {"kamera.kazancTavan", "isik", "Otomatik kazanç tavanı (0: 2 kat … 6: 128 kat)", 0, 6, 2},
    {"kamera.mercek", "duzeltme", "Mercek kenar kararmasını düzelt", 0, 1, 1},
    {"kamera.piksel", "duzeltme", "Bozuk nokta düzeltmesi", 0, 1, 1},
    {"flas.azami", "flas", "Flaşın en yüksek parlaklığı (%)", 5, 100, 60},
    {"flas.sure", "flas", "Flaş açık kalma süresi sınırı (saniye)", 1, 600, 30},
    {"isik.durum", "flas", "Kart üzerindeki durum lambası", 0, 1, 1},
};

Goz::Goz(GozDonanim& d) : d_(d) { ayarVarsayilan(); }

void Goz::ayarVarsayilan() {
  for (int i = 0; i < G_SAYI; i++) ayar_[i] = GOZ_AYAR_TANIM[i].vars;
  apSifre_ = "kopek1234";
}

void Goz::apSifreAta(const std::string& s) {
  if (s.size() < 8 || s.size() > 31 || s == apSifre_) return;
  apSifre_ = s;
  ayarKaydet();
}

void Goz::ayarYukle() {
  std::string m, hata;
  if (!d_.ayarOku(m)) return;
  size_t i = 0;
  while (i < m.size()) {
    size_t e = m.find('\n', i);
    if (e == std::string::npos) e = m.size();
    std::string satir = m.substr(i, e - i);
    size_t es = satir.find('=');
    if (es != std::string::npos) ayarDegistir(satir.substr(0, es), satir.substr(es + 1), hata, false);
    i = e + 1;
  }
}

void Goz::ayarKaydet() {
  std::string m;
  char b[48];
  for (int i = 0; i < G_SAYI; i++) {
    if (ayar_[i] == GOZ_AYAR_TANIM[i].vars) continue;
    snprintf(b, sizeof b, "%s=%d\n", GOZ_AYAR_TANIM[i].anahtar, ayar_[i]);
    m += b;
  }
  m += "ap.sifre=" + apSifre_ + "\n";
  d_.ayarYaz(m);
}

void Goz::hepsiniUygula() {
  for (int i = 0; i <= G_PIKSEL; i++)
    if (i != G_FPS) d_.kameraUygula(i, ayar_[i]);
}

bool Goz::ayarDegistir(const std::string& anahtar, const std::string& deger, std::string& hata, bool uygula) {
  if (anahtar == "ap.sifre") {
    std::string t;
    for (unsigned char c : deger)
      if (c >= 0x20 && c != '=' && c != '"' && c != '\\' && t.size() < 31) t += (char)c;
    if (t.size() < 8) { hata = "şifre en az 8 karakter olmalı"; return false; }
    apSifre_ = t;
    return true;
  }
  for (int i = 0; i < G_SAYI; i++) {
    if (anahtar != GOZ_AYAR_TANIM[i].anahtar) continue;
    double v;
    if (!sayiCoz(deger, v)) { hata = anahtar + ": sayı değil"; return false; }
    int n = (int)lround(v);
    if (n < GOZ_AYAR_TANIM[i].mn || n > GOZ_AYAR_TANIM[i].mx) { hata = anahtar + ": izin verilen aralığın dışında"; return false; }
    if (uygula && n != ayar_[i] && i <= G_PIKSEL && i != G_FPS && !d_.kameraUygula(i, n)) {
      hata = anahtar + ": kamera bu ayarı kabul etmedi";
      return false;
    }
    ayar_[i] = n;
    return true;
  }
  hata = anahtar + ": böyle bir ayar yok";
  return false;
}

std::string Goz::ayarJson(bool liste) const {
  std::string c = "{\"tamam\":true,\"ap.sifre\":\"" + jsonKacis(apSifre_) + "\",";
  char b[64];
  if (liste) {
    c += "\"ayarlar\":[";
    for (int i = 0; i < G_SAYI; i++) {
      const AyarTanim& t = GOZ_AYAR_TANIM[i];
      if (i) c += ',';
      c += std::string("{\"a\":\"") + t.anahtar + "\",\"g\":\"" + t.grup + "\",\"b\":\"" + jsonKacis(t.baslik) + "\",";
      snprintf(b, sizeof b, "\"mn\":%d,\"mx\":%d,\"v\":%d,\"d\":%d}", t.mn, t.mx, t.vars, ayar_[i]);
      c += b;
    }
    c += "]}";
  } else {
    c += "\"ayar\":{";
    for (int i = 0; i < G_SAYI; i++) {
      snprintf(b, sizeof b, "%s\"%s\":%d", i ? "," : "", GOZ_AYAR_TANIM[i].anahtar, ayar_[i]);
      c += b;
    }
    c += "}}";
  }
  return c;
}

void Goz::basla() {
  ayarYukle();
  basZaman_ = olcumZaman_ = d_.simdiMs();
  basladi_ = true;
  d_.flasYaz(0);
  hepsiniUygula();
}

void Goz::flasAyarla(int yuzde, int ms) {
  if (yuzde < 0) yuzde = 0;
  if (yuzde > 100) yuzde = 100;
  int azamiMs = ayar_[G_FLAS_SURE] * 1000;
  if (ms <= 0 || ms > azamiMs) ms = azamiMs;
  flasYuzde_ = yuzde;
  flasBitis_ = d_.simdiMs() + (uint32_t)ms;
  d_.flasYaz(yuzde * ayar_[G_FLAS_AZAMI] * 255 / 10000);
}

void Goz::guncelle() {
  if (!basladi_) return;
  uint32_t simdi = d_.simdiMs();
  if (flasYuzde_ > 0 && (int32_t)(simdi - flasBitis_) >= 0) {  // flaş açık unutulmasın: ısınır, pil yer
    flasYuzde_ = 0;
    d_.flasYaz(0);
  }
  if (simdi - olcumZaman_ >= 2000) {
    uint32_t s = kareSayac_.load();
    fps_ = (float)(s - olcumSayac_) * 1000.0f / (float)(simdi - olcumZaman_);
    olcumSayac_ = s;
    olcumZaman_ = simdi;
  }
}

int Goz::istekUrl(const std::string& url, const std::string& ip, std::string& cevap) {
  std::string yol;
  Param p;
  if (!urlAyir(url, yol, p)) {
    cevap = hataJson("istek anlaşılamadı");
    return 400;
  }
  return istek(yol, p, ip, cevap);
}

int Goz::istek(const std::string& yol, const Param& p, const std::string&, std::string& c) {
  auto var = [&](const char* k) { return p.find(k) != p.end(); };
  auto sayi = [&](const char* k, double& v) -> int {
    auto it = p.find(k);
    if (it == p.end()) return 0;
    return sayiCoz(it->second, v) ? 1 : -1;
  };
  if (yol == "/api/durum") {
    char b[420];
    const KareBoyutu& kb = KARE_BOYUT[ayar_[G_BOYUT]];
    snprintf(b, sizeof b,
             "{\"tamam\":true,\"tur\":\"goz\",\"surum\":\"%s\",\"calisma\":%lu,"
             "\"kamera\":{\"en\":%d,\"boy\":%d,\"fps\":%.1f,\"azamiFps\":%d,\"izleyici\":%d,\"kareBayt\":%d,\"akisKapisi\":%d},"
             "\"flas\":%d",
             GOZ_SURUM, (unsigned long)(d_.simdiMs() - basZaman_), kb.en, kb.boy, fps_, ayar_[G_FPS], izleyici_.load(),
             sonKareBayt_.load(), akisKapisi_, flasYuzde_);
    c = b;
    std::string ek = d_.ekDurum();
    if (!ek.empty()) c += "," + ek;
    c += "}";
    return 200;
  }
  if (yol == "/api/flas") {
    double duzey = 0, ms = 0;
    if (sayi("duzey", duzey) <= 0 || sayi("ms", ms) < 0) { c = hataJson("duzey (0-100) gerekli"); return 400; }
    flasAyarla((int)duzey, (int)ms);
    c = "{\"tamam\":true}";
    return 200;
  }
  if (yol == "/api/ayar") {
    if (var("sifirla")) {
      std::string sifre = apSifre_;
      ayarVarsayilan();
      apSifre_ = sifre;  // gövdeyle ortak şifre sıfırlanmaz: bağlantı kopmasın
      hepsiniUygula();
      ayarKaydet();
      c = ayarJson(false);
      return 200;
    }
    std::string hata;
    int adet = 0;
    for (const auto& kv : p) {
      if (kv.first == "liste" || kv.first == "kaydet" || kv.first == "y") continue;
      if (!ayarDegistir(kv.first, kv.second, hata, true)) {
        c = "{\"tamam\":false,\"hata\":\"" + jsonKacis(hata) + "\"}";
        return 400;
      }
      adet++;
    }
    if (adet) {
      auto k = p.find("kaydet");
      if (k == p.end() || k->second != "0") ayarKaydet();
    }
    c = ayarJson(var("liste"));
    return 200;
  }
  if (yol == "/api/yeniden") {
    d_.flasYaz(0);
    c = "{\"tamam\":true}";
    d_.yenidenBaslat();
    return 200;
  }
  c = hataJson("bilinmeyen istek");
  return 404;
}

// ---------------------------------------------------------------- gövdenin ağ bilgisi

static bool metinOku(const std::string& j, size_t& i, std::string& c) {  // i açılış tırnağında
  c.clear();
  if (i >= j.size() || j[i] != '"') return false;
  for (i++; i < j.size(); i++) {
    if (j[i] == '\\' && i + 1 < j.size()) c += j[++i];
    else if (j[i] == '"') { i++; return true; }
    else c += j[i];
  }
  return false;
}

static bool alanOku(const std::string& j, size_t bas, size_t son, const char* ad, std::string& c) {
  std::string a = std::string("\"") + ad + "\":";
  size_t i = j.find(a, bas);
  if (i == std::string::npos || i >= son) return false;
  i += a.size();
  return metinOku(j, i, c);
}

bool agBilgisiCoz(const std::string& j, std::vector<std::pair<std::string, std::string>>& aglar, std::string& apSifre) {
  aglar.clear();
  apSifre.clear();
  if (j.find("\"tamam\":true") == std::string::npos) return false;
  size_t i = j.find("\"aglar\":[");
  if (i == std::string::npos) return false;
  size_t son = i;
  // Dizinin sonunu bul (metinlerin içindeki köşeli ayraçları atlayarak)
  bool metin = false;
  for (son = i + 9; son < j.size(); son++) {
    if (j[son] == '\\' && metin) son++;
    else if (j[son] == '"') metin = !metin;
    else if (j[son] == ']' && !metin) break;
  }
  if (son >= j.size()) return false;
  size_t k = i + 9;
  while (aglar.size() < 3) {
    size_t n = j.find("{", k);
    if (n == std::string::npos || n >= son) break;
    std::string ssid, sifre;
    size_t s = j.find("\"ssid\":", n);
    if (s == std::string::npos || s >= son) break;
    s += 7;
    if (!metinOku(j, s, ssid)) return false;
    size_t f = j.find("\"sifre\":", s);
    if (f == std::string::npos || f >= son) return false;
    f += 8;
    if (!metinOku(j, f, sifre)) return false;
    if (!ssid.empty() && ssid.size() <= 32 && sifre.size() <= 63) aglar.push_back({ssid, sifre});
    k = f;
  }
  alanOku(j, son, j.size(), "apSifre", apSifre);
  return true;
}

}  // namespace kopek
