"""Yerel sürümün kayıtları: hesaplar, oturumlar, soru geçmişi ve yapay zekâ ayarları (veri klasöründe yerel.db).

Parola tarayıcıda PBKDF2 ile türetilir; burada türetilmiş anahtarın da yalnız HMAC özeti durur. Gemini ve Modal
anahtarları Windows'ta kullanıcı hesabına bağlı olarak şifrelenir (DPAPI): dosya başka bilgisayara kopyalansa
okunamaz.
"""

from __future__ import annotations

import base64
import contextlib
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import sys
import threading
import time
from pathlib import Path

TUR_SAYISI = 600_000
DK = 60.0
BOSTA, EN_UZUN, KILIT = 60 * DK, 12 * 60 * DK, 15 * DK
SIRA = ("modal", "gemini", "yerel")

_SEMA = """
CREATE TABLE IF NOT EXISTS kullanici(id INTEGER PRIMARY KEY AUTOINCREMENT, eposta TEXT NOT NULL UNIQUE, ad TEXT NOT NULL,
  birim TEXT NOT NULL DEFAULT '', parola TEXT NOT NULL, rol TEXT NOT NULL, durum TEXT NOT NULL,
  parola_degistir INTEGER NOT NULL DEFAULT 0, olusturma INTEGER NOT NULL, son_giris INTEGER,
  yazi_profil TEXT NOT NULL DEFAULT '{}', zeka TEXT NOT NULL DEFAULT '{}');
CREATE TABLE IF NOT EXISTS oturum(ozet TEXT PRIMARY KEY, kullanici_id INTEGER NOT NULL REFERENCES kullanici(id)
  ON DELETE CASCADE, olusturma REAL NOT NULL, son_kullanim REAL NOT NULL);
CREATE TABLE IF NOT EXISTS deneme(anahtar TEXT PRIMARY KEY, sayi INTEGER NOT NULL, bitis REAL NOT NULL);
CREATE TABLE IF NOT EXISTS konusma(id INTEGER PRIMARY KEY AUTOINCREMENT, kullanici_id INTEGER NOT NULL
  REFERENCES kullanici(id) ON DELETE CASCADE, baslik TEXT NOT NULL, guncelleme INTEGER NOT NULL, cesit TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS soru(id INTEGER PRIMARY KEY AUTOINCREMENT, konusma_id INTEGER NOT NULL REFERENCES konusma(id)
  ON DELETE CASCADE, kullanici_id INTEGER NOT NULL REFERENCES kullanici(id) ON DELETE CASCADE, metin TEXT NOT NULL,
  mod TEXT NOT NULL, durum TEXT NOT NULL DEFAULT 'suruyor', bas INTEGER NOT NULL, bit INTEGER, cevap TEXT, tur TEXT,
  ileti TEXT);
CREATE UNIQUE INDEX IF NOT EXISTS soru_tek ON soru(kullanici_id) WHERE durum='suruyor';
CREATE INDEX IF NOT EXISTS soru_konusma ON soru(konusma_id, id);
CREATE TABLE IF NOT EXISTS geri_bildirim(soru_id INTEGER PRIMARY KEY REFERENCES soru(id) ON DELETE CASCADE,
  tur TEXT NOT NULL, aciklama TEXT NOT NULL DEFAULT '', zaman INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS motor(id INTEGER PRIMARY KEY AUTOINCREMENT, ad TEXT NOT NULL, adres TEXT NOT NULL,
  anahtar TEXT NOT NULL, etkin INTEGER NOT NULL DEFAULT 1, aylik_sinir REAL NOT NULL DEFAULT 30,
  donem_gunu INTEGER NOT NULL DEFAULT 1, birim_fiyat REAL NOT NULL DEFAULT 0.000194, saglik TEXT NOT NULL
  DEFAULT 'bilinmiyor', dinlenme REAL NOT NULL DEFAULT 0, acik_bitis REAL NOT NULL DEFAULT 0,
  donem TEXT NOT NULL DEFAULT '', dolar REAL NOT NULL DEFAULT 0, soru INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS ayar(ad TEXT PRIMARY KEY, deger TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS kayit(id INTEGER PRIMARY KEY AUTOINCREMENT, zaman INTEGER NOT NULL, kullanici_id INTEGER,
  olay TEXT NOT NULL, ayrinti TEXT NOT NULL DEFAULT '');
"""


def ms() -> int:
    return int(time.time() * 1000)


# ---------------------------------------------------------------------------- anahtar saklama
def _dpapi(veri: bytes, ac: bool) -> bytes:
    import ctypes
    from ctypes import wintypes

    class Blok(ctypes.Structure):
        _fields_ = [("n", wintypes.DWORD), ("p", ctypes.POINTER(ctypes.c_char))]

    crypt, cekirdek = ctypes.windll.crypt32, ctypes.windll.kernel32
    tampon = ctypes.create_string_buffer(veri, len(veri))
    giris, cikis = Blok(len(veri), ctypes.cast(tampon, ctypes.POINTER(ctypes.c_char))), Blok()
    fn = crypt.CryptUnprotectData if ac else crypt.CryptProtectData
    if not fn(ctypes.byref(giris), None, None, None, None, 1, ctypes.byref(cikis)):   # 1: pencere açma
        raise OSError("Windows anahtar koruması kullanılamadı")
    try:
        return ctypes.string_at(cikis.p, cikis.n)
    finally:
        cekirdek.LocalFree(ctypes.cast(cikis.p, ctypes.c_void_p))


def sifrele(metin: str) -> str:
    if not metin:
        return ""
    if sys.platform == "win32":
        return "w:" + base64.b64encode(_dpapi(metin.encode("utf-8"), False)).decode("ascii")
    return "d:" + base64.b64encode(metin.encode("utf-8")).decode("ascii")      # geliştirme ortamı


def coz(s: str) -> str:
    if not s:
        return ""
    ham = base64.b64decode(s[2:])
    try:
        return (_dpapi(ham, True) if s.startswith("w:") else ham).decode("utf-8")
    except OSError:
        return ""                                  # başka hesaptan kopyalanmış: anahtar yeniden girilir


# ---------------------------------------------------------------------------- veritabanı
class Depo:
    def __init__(self, yol: Path | str):
        self._kilit = threading.RLock()
        self.db = sqlite3.connect(str(yol), check_same_thread=False, isolation_level=None)
        if str(yol) != ":memory:" and sys.platform != "win32":
            os.chmod(yol, 0o600)
        self.db.row_factory = sqlite3.Row
        self.db.execute("PRAGMA foreign_keys=ON")
        self.db.execute("PRAGMA journal_mode=WAL")
        self.db.executescript(_SEMA)
        self.calistir("INSERT OR IGNORE INTO ayar VALUES('biber',?),('gunluk_soru','200'),('son_motor','0')",
                      secrets.token_hex(32))
        # Program kapanırken yarım kalan iş yeniden başlamaz
        self.calistir("UPDATE soru SET durum='hata',bit=?,ileti='Program kapandığı için cevap yarım kaldı; yeniden sorun' "
                      "WHERE durum='suruyor'", ms())
        self._biber = self.ayar("biber").encode()

    def calistir(self, sql: str, *p) -> sqlite3.Cursor:
        with self._kilit:
            return self.db.execute(sql, p)

    def tek(self, sql: str, *p) -> dict | None:
        with self._kilit:
            r = self.db.execute(sql, p).fetchone()
        return dict(r) if r else None

    def liste(self, sql: str, *p) -> list[dict]:
        with self._kilit:
            return [dict(r) for r in self.db.execute(sql, p).fetchall()]

    def kapat(self) -> None:
        with self._kilit, contextlib.suppress(sqlite3.Error):
            self.db.close()

    def ayar(self, ad: str) -> str:
        r = self.tek("SELECT deger FROM ayar WHERE ad=?", ad)
        return r["deger"] if r else ""

    def ayar_yaz(self, ad: str, deger: str) -> None:
        self.calistir("INSERT INTO ayar VALUES(?1,?2) ON CONFLICT(ad) DO UPDATE SET deger=?2", ad, deger)

    def kaydet(self, kim: int | None, olay: str, ayrinti: str = "") -> None:
        self.calistir("INSERT INTO kayit(zaman,kullanici_id,olay,ayrinti) VALUES(?,?,?,?)", ms(), kim, olay, ayrinti[:200])

    # ---- parola ve oturum
    def ozet(self, tur: str, veri: str) -> str:
        return hmac.new(self._biber, f"{tur}:{veri}".encode(), hashlib.sha256).hexdigest()

    def denendi(self, anahtar: str, sinir: int, sure: float = KILIT) -> bool:
        """Önce sayar, sonra denetler. True: sınır aşıldı."""
        s = time.time()
        with self._kilit:
            r = self.tek("SELECT sayi,bitis FROM deneme WHERE anahtar=?", anahtar)
            n, b = (r["sayi"] + 1, r["bitis"]) if r and r["bitis"] > s else (1, s + sure)
            self.calistir("INSERT OR REPLACE INTO deneme VALUES(?,?,?)", anahtar, n, b)
        return n > sinir

    def oturum_ac(self, kim: int) -> str:
        jeton, s = secrets.token_hex(32), time.time()
        self.calistir("INSERT INTO oturum VALUES(?,?,?,?)", hashlib.sha256(jeton.encode()).hexdigest(), kim, s, s)
        self.calistir("UPDATE kullanici SET son_giris=? WHERE id=?", ms(), kim)
        self.calistir("DELETE FROM oturum WHERE son_kullanim<? OR olusturma<?", s - BOSTA, s - EN_UZUN)
        return jeton

    def oturum_bul(self, jeton: str) -> dict | None:
        s, ozet = time.time(), hashlib.sha256(jeton.encode()).hexdigest()
        k = self.tek("SELECT k.*, o.ozet AS oturum FROM oturum o JOIN kullanici k ON k.id=o.kullanici_id WHERE o.ozet=?"
                     " AND o.son_kullanim>? AND o.olusturma>? AND k.durum='aktif'", ozet, s - BOSTA, s - EN_UZUN)
        if k:
            self.calistir("UPDATE oturum SET son_kullanim=? WHERE ozet=?", s, ozet)
        return k

    # ---- yapay zekâ ayarı (kişiye özel)
    def zeka(self, kim: int) -> dict:
        if kim:
            r = self.tek("SELECT zeka FROM kullanici WHERE id=?", kim)
            z = json.loads(r["zeka"]) if r else {}
        else:                                       # 0: site köprüsü (bu bilgisayarın ayarı)
            z = json.loads(self.ayar("kopru_zeka") or "{}")
        sira = [x for x in z.get("sira", []) if x in SIRA]
        return {"sira": sira + [x for x in SIRA if x not in sira], "kapali": [x for x in z.get("kapali", []) if x in SIRA],
                "gemini": z.get("gemini", ""), "gemini_yazi": bool(z.get("gemini_yazi")), "web": z.get("web") is not False, "arama": z.get("arama", ""),
                "yerel_yine": bool(z.get("yerel_yine"))}

    def zeka_yaz(self, kim: int, z: dict) -> None:
        if kim:
            self.calistir("UPDATE kullanici SET zeka=? WHERE id=?", json.dumps(z), kim)
        else:
            self.ayar_yaz("kopru_zeka", json.dumps(z))
