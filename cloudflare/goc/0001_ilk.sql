-- Sınav Değerlendirme web sürümü: hesaplar, oturumlar ve ortak ayarlar.
-- Sınavlar, öğrenci listeleri ve kâğıt görüntüleri burada DEĞİL, kullanıcının cihazında durur. IP adresi tutulmaz.
CREATE TABLE kullanici (
  id INTEGER PRIMARY KEY,
  eposta TEXT NOT NULL UNIQUE,
  ad TEXT NOT NULL,
  unvan TEXT NOT NULL DEFAULT '',
  birim TEXT NOT NULL DEFAULT '',
  parola TEXT NOT NULL,                       -- tarayıcıda türetilmiş anahtarın biberli HMAC özeti
  rol TEXT NOT NULL DEFAULT 'kullanici',      -- kullanici | yonetici
  durum TEXT NOT NULL DEFAULT 'bekliyor',     -- bekliyor | aktif | kapali | reddedildi
  olusturma INTEGER NOT NULL,
  son_giris INTEGER,
  sifirlama TEXT,                             -- yöneticinin verdiği parola sıfırlama kodunun özeti
  sifirlama_bitis INTEGER
);
-- Her kullanıcının iki alt hesabı: telefon ve bilgisayar. Son girilen cihazın rastgele kodunun özeti tutulur
-- (başka cihazdan girilince "eski verilerinizi göremeyeceksiniz" uyarısı için); cihaz bağlama yoktur.
CREATE TABLE alt_hesap (
  kullanici_id INTEGER NOT NULL,
  tur TEXT NOT NULL,
  son_cihaz TEXT,
  son_kullanim INTEGER,
  PRIMARY KEY (kullanici_id, tur)
);
CREATE TABLE oturum (
  ozet TEXT PRIMARY KEY,                      -- çerezdeki jetonun SHA-256 özeti
  kullanici_id INTEGER NOT NULL,
  tur TEXT NOT NULL,
  olusturma INTEGER NOT NULL,
  son_kullanim INTEGER NOT NULL
);
CREATE INDEX oturum_kullanici ON oturum(kullanici_id);
-- İki alt hesapta ortak ayarlar (şablon, not kuralları, tanımlama bilgileri); devamsız öğrenci numaraları alınmaz.
CREATE TABLE ayar (
  kullanici_id INTEGER PRIMARY KEY,
  veri TEXT NOT NULL,
  surum INTEGER NOT NULL,
  guncelleme INTEGER NOT NULL
);
CREATE TABLE logo (
  kullanici_id INTEGER NOT NULL,
  taraf TEXT NOT NULL,                        -- sol | sag
  veri TEXT NOT NULL,                         -- JPG, base64
  surum INTEGER NOT NULL,
  PRIMARY KEY (kullanici_id, taraf)
);
CREATE TABLE deneme (anahtar TEXT PRIMARY KEY, sayi INTEGER NOT NULL, bitis INTEGER NOT NULL);
CREATE TABLE kayit (
  id INTEGER PRIMARY KEY,
  zaman INTEGER NOT NULL,
  kullanici_id INTEGER,
  yapan_id INTEGER,
  islem TEXT NOT NULL
);
