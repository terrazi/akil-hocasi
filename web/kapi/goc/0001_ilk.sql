CREATE TABLE kullanici (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  eposta TEXT NOT NULL UNIQUE,
  ad TEXT NOT NULL,
  birim TEXT NOT NULL DEFAULT '',
  parola TEXT NOT NULL,
  rol TEXT NOT NULL DEFAULT 'kullanici' CHECK (rol IN ('kullanici','yonetici')),
  durum TEXT NOT NULL DEFAULT 'bekliyor' CHECK (durum IN ('bekliyor','aktif','donduruldu')),
  parola_degistir INTEGER NOT NULL DEFAULT 0,
  olusturma INTEGER NOT NULL,
  son_giris INTEGER
);
CREATE TABLE oturum (
  ozet TEXT PRIMARY KEY,
  kullanici_id INTEGER NOT NULL REFERENCES kullanici(id) ON DELETE CASCADE,
  motor_id INTEGER,
  olusturma INTEGER NOT NULL,
  son_kullanim INTEGER NOT NULL
);
CREATE INDEX oturum_kullanici ON oturum(kullanici_id);
CREATE TABLE deneme (anahtar TEXT PRIMARY KEY, sayi INTEGER NOT NULL, bitis INTEGER NOT NULL);
CREATE TABLE konusma (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kullanici_id INTEGER NOT NULL REFERENCES kullanici(id) ON DELETE CASCADE,
  baslik TEXT NOT NULL,
  guncelleme INTEGER NOT NULL
);
CREATE INDEX konusma_kullanici ON konusma(kullanici_id, guncelleme DESC);
CREATE TABLE soru (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  konusma_id INTEGER NOT NULL REFERENCES konusma(id) ON DELETE CASCADE,
  kullanici_id INTEGER NOT NULL REFERENCES kullanici(id) ON DELETE CASCADE,
  metin TEXT NOT NULL,
  mod TEXT NOT NULL,
  durum TEXT NOT NULL DEFAULT 'suruyor' CHECK (durum IN ('suruyor','bitti','hata')),
  motor_id INTEGER,
  motor_is TEXT,
  deneme INTEGER NOT NULL DEFAULT 1,
  bas INTEGER NOT NULL,
  deneme_bas INTEGER NOT NULL,
  bit INTEGER,
  cevap TEXT,
  tur TEXT,
  ileti TEXT
);
CREATE INDEX soru_konusma ON soru(konusma_id, id);
CREATE INDEX soru_kullanici ON soru(kullanici_id, bas);
-- Aynı kişinin aynı anda tek sorusu işlenir
CREATE UNIQUE INDEX soru_tek ON soru(kullanici_id) WHERE durum = 'suruyor';
CREATE TABLE motor (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tur TEXT NOT NULL DEFAULT 'modal' CHECK (tur IN ('modal','gemini')),
  ad TEXT NOT NULL,
  adres TEXT NOT NULL,
  anahtar TEXT NOT NULL,
  etkin INTEGER NOT NULL DEFAULT 1,
  aylik_sinir REAL NOT NULL DEFAULT 30,
  donem_gunu INTEGER NOT NULL DEFAULT 1 CHECK (donem_gunu BETWEEN 1 AND 28),
  birim_fiyat REAL NOT NULL DEFAULT 0.000194,
  bekleme_sn INTEGER NOT NULL DEFAULT 90,
  saglik TEXT NOT NULL DEFAULT 'bilinmiyor',
  surum TEXT NOT NULL DEFAULT '',
  hazirlandi TEXT NOT NULL DEFAULT '',
  son_kontrol INTEGER NOT NULL DEFAULT 0,
  dinlenme INTEGER NOT NULL DEFAULT 0,
  acik_bitis INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE harcama (
  motor_id INTEGER NOT NULL REFERENCES motor(id) ON DELETE CASCADE,
  donem TEXT NOT NULL,
  saniye REAL NOT NULL DEFAULT 0,
  dolar REAL NOT NULL DEFAULT 0,
  soru INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (motor_id, donem)
);
CREATE TABLE ayar (ad TEXT PRIMARY KEY, deger TEXT NOT NULL);
INSERT INTO ayar VALUES ('dagitim','sira'),('son_motor','0'),('gunluk_soru','40');
CREATE TABLE kayit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  zaman INTEGER NOT NULL,
  kullanici_id INTEGER,
  olay TEXT NOT NULL,
  ayrinti TEXT NOT NULL DEFAULT ''
);
