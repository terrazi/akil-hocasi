ALTER TABLE konusma ADD COLUMN cesit TEXT NOT NULL DEFAULT 'soru';
ALTER TABLE soru ADD COLUMN istek TEXT;
ALTER TABLE kullanici ADD COLUMN yazi_profil TEXT NOT NULL DEFAULT '{}';
CREATE TABLE geri_bildirim (
  soru_id INTEGER PRIMARY KEY REFERENCES soru(id) ON DELETE CASCADE,
  tur TEXT NOT NULL CHECK (tur IN ('faydali','yanlis')),
  aciklama TEXT NOT NULL DEFAULT '',
  zaman INTEGER NOT NULL
);
