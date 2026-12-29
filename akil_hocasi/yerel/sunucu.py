"""Tarayıcı arayüzünün yerel sunucusu: yalnız 127.0.0.1 dinlenir, ağdaki başka bilgisayar bağlanamaz.

Arayüz dosyaları web sürümüyle aynıdır (web/kapi/public); /api uçları da aynı biçimdedir. Başka bir sitenin tarayıcı
üzerinden istek atması Host ve Origin denetimiyle engellenir.
"""

from __future__ import annotations

import json
import logging
import mimetypes
import re
import secrets
import sys
import threading
import time
from collections.abc import Callable
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from ..answer.web_arastirma import AramaHatasi, WebArama
from ..web.istek import GirdiHatasi, soru_dogrula, turlari_dogrula
from .depo import EN_UZUN, SIRA, TUR_SAYISI, Depo, ms, sifrele
from .gemini import GeminiHatasi, GeminiModeli
from .kopru import KOKENLER, Kopru
from .zincir import ADRES_KALIBI, Zincir, maskele

log = logging.getLogger("akilhocasi")
PORT = 47240
GUVENLIK = {
    "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src blob:; "
                               "connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
    "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()", "Cache-Control": "no-cache"}
_ONALTI = re.compile(r"[0-9a-f]{64}")


class Hata(Exception):
    def __init__(self, kod: int, ileti: str):
        super().__init__(ileti)
        self.kod = kod


def arayuz_klasoru() -> Path:
    paket = getattr(sys, "_MEIPASS", None)
    return Path(paket) / "web_arayuzu" if paket else Path(__file__).resolve().parents[2] / "web" / "kapi" / "public"


def _eposta(v: object) -> str:
    s = v.strip().lower() if isinstance(v, str) else ""
    if len(s) > 120 or not re.fullmatch(r"[^\s@<>\"]+@[^\s@<>\"]+\.[^\s@<>\"]+", s):
        raise Hata(400, "Geçerli bir e-posta yazın")
    return s


def _sayi(v: object, varsayilan: float, a: float, b: float) -> float:
    try:
        n = varsayilan if v in (None, "") else float(v)
    except (TypeError, ValueError):
        n = float("nan")
    if not a <= n <= b:
        raise Hata(400, "Sayısal ayar sınır dışında")
    return n


class Uygulama:
    """/api uçları. Her uç (yöntem, yol parçaları, gövde, kullanıcı) alır; JSON'a çevrilecek değer döndürür."""

    def __init__(self, servisler, depo: Depo, model_kur: Callable[[], None] | None = None,
                 kurulum_durumu: Callable[[], tuple[str, str]] = lambda: ("", ""), gemini_kur=GeminiModeli, arama_kur=WebArama):
        self.s, self.d = servisler, depo
        self.zincir = Zincir(servisler, depo, gemini_kur, arama_kur)
        self._arama_kur = arama_kur
        self.model_kur, self.kurulum_durumu, self._gemini_kur = model_kur, kurulum_durumu, gemini_kur
        self._asama: dict[int, str] = {}
        self._degisti = threading.Condition()
        self.kopru = Kopru(self)

    # ---- giriş gerektirmeyen uçlar
    def acik(self, uc: str, g: dict) -> tuple[object, str | None] | None:
        """Dönüş: (veri, oturum jetonu). None: bu uç giriş ister."""
        d = self.d
        if uc == "GET durum":
            return {"yerel": True, "ilk": d.tek("SELECT 1 FROM kullanici") is None}, None
        if uc == "POST tuz":
            return {"tuz": d.ozet("tuz", _eposta(g.get("eposta"))), "tur": TUR_SAYISI}, None
        if uc == "POST kayit":
            if d.denendi("kayit", 40):
                raise Hata(429, "Çok fazla kayıt denemesi; bir süre sonra deneyin")
            eposta, ad = _eposta(g.get("eposta")), str(g.get("ad") or "").strip()[:80]
            if len(ad) < 3:
                raise Hata(400, "Adınızı ve soyadınızı yazın")
            parola = self._parola(g.get("anahtar"))
            with d._kilit:
                ilk = d.tek("SELECT 1 FROM kullanici") is None      # bu bilgisayardaki ilk hesap yöneticidir
                c = d.calistir("INSERT OR IGNORE INTO kullanici(eposta,ad,birim,parola,rol,durum,olusturma) VALUES(?,?,?,?,?,?,?)",
                               eposta, ad, str(g.get("birim") or "").strip()[:120], parola,
                               "yonetici" if ilk else "kullanici", "aktif" if ilk else "bekliyor", ms())
            if c.rowcount:
                d.kaydet(c.lastrowid, "ilk_yonetici" if ilk else "kayit")
            return {"ileti": "Hesabınız açıldı. Şimdi giriş yapabilirsiniz." if ilk else
                    "Kaydınız alındı. Yönetici onayladığında giriş yapabilirsiniz."}, None
        if uc == "POST giris":
            eposta = _eposta(g.get("eposta"))
            if d.denendi("giris:" + eposta, 5) or d.denendi("giris", 60):
                raise Hata(429, "Çok fazla hatalı deneme; 15 dakika sonra yeniden deneyin")
            parola = self._parola(g.get("anahtar"))
            k = d.tek("SELECT * FROM kullanici WHERE eposta=?", eposta)
            if not secrets.compare_digest(parola, k["parola"] if k else "0" * 64) or not k:
                d.kaydet(k["id"] if k else None, "hatali_giris")
                raise Hata(401, "E-posta ya da parola hatalı")
            d.calistir("DELETE FROM deneme WHERE anahtar IN (?,'giris')", "giris:" + eposta)
            if k["durum"] != "aktif":
                raise Hata(403, "Hesabınız yönetici onayı bekliyor" if k["durum"] == "bekliyor" else
                           "Hesabınız dondurulmuş; yöneticiye başvurun")
            self.zincir.modal.ilerlet()                             # her girişte sıradaki Modal hesabı
            d.kaydet(k["id"], "giris")
            return {"ad": k["ad"], "rol": k["rol"], "parola_degistir": bool(k["parola_degistir"])}, d.oturum_ac(k["id"])
        return None

    def _parola(self, anahtar: object) -> str:
        if not isinstance(anahtar, str) or not _ONALTI.fullmatch(anahtar):
            raise Hata(400, "Parola bilgisi geçersiz")
        return self.d.ozet("parola", anahtar)

    # ---- giriş yapmış kullanıcının uçları
    def kapali(self, yontem: str, yol: list[str], g: dict, k: dict, sorgu: dict) -> object:
        d, uc = self.d, f"{yontem} {yol[0]}"
        no = int(yol[1]) if len(yol) > 1 and yol[1].isdigit() and len(yol[1]) < 16 else 0
        if uc == "GET ben":
            return {"ad": k["ad"], "eposta": k["eposta"], "birim": k["birim"], "rol": k["rol"], "yerel": True,
                    "parola_degistir": bool(k["parola_degistir"]),
                    **({"bekleyen": d.tek("SELECT COUNT(*) n FROM kullanici WHERE durum='bekliyor'")["n"]} if k["rol"] == "yonetici" else {})}
        if uc == "POST cikis":
            d.calistir("DELETE FROM oturum WHERE ozet=?", k["oturum"])
            return {"tamam": True}
        if uc == "POST parola":
            yeni = self._parola(g.get("yeni"))
            if not secrets.compare_digest(self._parola(g.get("eski")), k["parola"]):
                raise Hata(403, "Eski parola hatalı")
            if yeni == k["parola"]:
                raise Hata(400, "Yeni parola eskisinden farklı olmalı")
            d.calistir("UPDATE kullanici SET parola=?,parola_degistir=0 WHERE id=?", yeni, k["id"])
            d.calistir("DELETE FROM oturum WHERE kullanici_id=? AND ozet<>?", k["id"], k["oturum"])
            d.kaydet(k["id"], "parola_degisti")
            return {"tamam": True}
        if k["parola_degistir"]:
            raise Hata(403, "Önce geçici parolanızı değiştirin")
        if uc == "POST soru":
            soru, mod = soru_dogrula(g.get("soru"), g.get("mod") if g.get("mod") == "hizli" else "derin")
            return self._is_ac(k, soru, mod, g.get("konusma"), None)
        if uc == "GET soru":
            return self._yokla(k, no, min(20.0, max(0.0, _sayi(sorgu.get("bekle", ["0"])[0], 0, 0, 60))))
        if uc == "POST yazi":
            from ..web import yazi as web_yazi
            if yol[2:] == ["denetle"]:
                r = d.tek("SELECT * FROM soru WHERE id=? AND kullanici_id=? AND mod='yazi' AND durum='bitti'", no, k["id"])
                if not r:
                    raise Hata(404, "Taslak bulunamadı")
                eski = json.loads(r["cevap"])
                cevap = {**web_yazi.yeniden_denetle({"cevap": eski, "konu": g.get("konu"), "metin": g.get("metin")}), "yz": eski.get("yz")}
                d.calistir("UPDATE soru SET cevap=? WHERE id=?", json.dumps(cevap, ensure_ascii=False), no)
                return self._gorunum({**r, "cevap": json.dumps(cevap)})
            istek = web_yazi.yazi_dogrula({**g, "profil": json.loads(k["yazi_profil"])})
            return self._is_ac(k, "Yazı: " + " ".join((istek["talimat"] or istek["gelen"]).split())[:72], "yazi", None, istek)
        if uc == "GET rehber":
            from ..web.hazirlik import rehber_ozeti
            return rehber_ozeti(self.s.kutuphane)
        if uc == "GET profil":
            return json.loads(k["yazi_profil"])
        if uc == "POST profil":
            p = {a: b.strip()[:200] if isinstance(b, str) else b for a, b in list(g.items())[:20]
                 if re.fullmatch(r"[a-z_]{2,20}", a) and isinstance(b, (str, bool))}
            d.calistir("UPDATE kullanici SET yazi_profil=? WHERE id=?", json.dumps(p, ensure_ascii=False), k["id"])
            return {"tamam": True}
        if uc == "GET konusmalar":
            return d.liste("SELECT id,baslik,guncelleme,cesit FROM konusma WHERE kullanici_id=? ORDER BY guncelleme DESC LIMIT 100", k["id"])
        if uc == "GET konusma":
            c = d.tek("SELECT id,baslik,cesit FROM konusma WHERE id=? AND kullanici_id=?", no, k["id"])
            if not c:
                raise Hata(404, "Konuşma bulunamadı")
            return {**c, "sorular": [self._gorunum(r) for r in d.liste(
                "SELECT s.*, g.tur AS geri FROM soru s LEFT JOIN geri_bildirim g ON g.soru_id=s.id WHERE s.konusma_id=? ORDER BY s.id LIMIT 200", no)]}
        if uc == "POST konusma" and yol[2:] == ["sil"]:
            d.calistir("DELETE FROM konusma WHERE id=? AND kullanici_id=?", no, k["id"])
            return {"tamam": True}
        if uc == "POST geri":
            tur = g.get("tur")
            if tur not in ("faydali", "yanlis"):
                raise Hata(400, "Geri bildirim geçersiz")
            sid = int(_sayi(g.get("id"), 0, 0, 1e15))
            if not d.tek("SELECT 1 FROM soru WHERE id=? AND kullanici_id=? AND durum='bitti'", sid, k["id"]):
                raise Hata(404, "Cevap bulunamadı")
            d.calistir("INSERT OR REPLACE INTO geri_bildirim VALUES(?,?,?,?)", sid, tur, maskele(str(g.get("aciklama") or "").strip())[:1000], ms())
            return {"tamam": True}
        if yol[0] == "zeka":
            return self._zeka(yontem, yol[1:], g, k)
        if yol[0] == "yonetim":
            if k["rol"] != "yonetici":
                raise Hata(403, "Bu sayfa yalnız yöneticiler içindir")
            return self._yonetim(yontem, yol[1:], g, k)
        raise Hata(404, "Bulunamadı")

    def dosya_metni(self, icerik: bytes) -> dict:
        from ..web.yazi import dosyadan_metin
        return {"metin": dosyadan_metin(icerik)}

    # ---- sorular
    @staticmethod
    def _gorunum(r: dict) -> dict:
        v = {"id": r["id"], "soru": r["metin"], "durum": r["durum"], "zaman": r["bas"], "bitis": r["bit"], "mod": r["mod"]}
        if r.get("geri"):
            v["geri"] = r["geri"]
        if r["durum"] == "bitti":
            v["cevap"] = json.loads(r["cevap"])
        elif r["durum"] == "hata":
            v["ileti"] = r["ileti"]
        return v

    def _is_ac(self, k: dict, metin: str, mod: str, konusma: object, istek: dict | None) -> dict:
        d, s = self.d, ms()
        if d.tek("SELECT COUNT(*) n FROM soru WHERE kullanici_id=? AND bas>?", k["id"], s - 86_400_000)["n"] >= int(d.ayar("gunluk_soru")):
            raise Hata(429, "Günlük soru sınırına ulaştınız")
        turlar: list[dict] = []
        with d._kilit:
            if d.tek("SELECT 1 FROM soru WHERE kullanici_id=? AND durum='suruyor'", k["id"]):
                raise Hata(409, "Önceki sorunuz hâlâ işleniyor")
            if konusma:
                c = d.tek("SELECT id FROM konusma WHERE id=? AND kullanici_id=? AND cesit='soru'", int(_sayi(konusma, 0, 0, 1e15)), k["id"])
                if not c:
                    raise Hata(404, "Konuşma bulunamadı")
                kno = c["id"]
                d.calistir("UPDATE konusma SET guncelleme=? WHERE id=?", s, kno)
                turlar = [json.loads(r["tur"]) for r in reversed(d.liste(
                    "SELECT tur FROM soru WHERE konusma_id=? AND durum='bitti' AND tur IS NOT NULL ORDER BY id DESC LIMIT 4", kno))]
            else:
                kno = d.calistir("INSERT INTO konusma(kullanici_id,baslik,guncelleme,cesit) VALUES(?,?,?,?)",
                                 k["id"], metin[:80], s, "yazi" if istek else "soru").lastrowid
            no = d.calistir("INSERT INTO soru(konusma_id,kullanici_id,metin,mod,bas) VALUES(?,?,?,?,?)", kno, k["id"], metin, mod, s).lastrowid
        gorev = {"istek": istek} if istek else {"soru": metin, "mod": mod, "turlar": turlari_dogrula([t for t in turlar if t])}
        threading.Thread(target=self._isle, args=(no, k["id"], gorev), name=f"soru-{no}", daemon=True).start()
        return {"id": no, "konusma": kno, "soru": metin}

    def _isle(self, no: int, kim: int, gorev: dict) -> None:
        def bildir(m: str) -> None:
            self._asama[no] = m[:200]

        try:
            y = self.zincir.calistir(kim, gorev, bildir)
            self.d.calistir("UPDATE soru SET durum='bitti',bit=?,cevap=?,tur=? WHERE id=?", ms(), json.dumps(y["cevap"], ensure_ascii=False),
                            json.dumps(y["tur"], ensure_ascii=False) if y.get("tur") else None, no)
        except Exception:  # noqa: BLE001 - iş parçacığı: hata kullanıcıya sade iletiyle gösterilir
            log.error("Soru işlenemedi", exc_info=True)
            self.d.calistir("UPDATE soru SET durum='hata',bit=?,ileti='Cevap üretilemedi; lütfen yeniden sorun' WHERE id=?", ms(), no)
        finally:
            self._asama.pop(no, None)
            with self._degisti:
                self._degisti.notify_all()

    def _yokla(self, k: dict, no: int, bekle: float) -> dict:
        bitis = time.monotonic() + min(bekle, 3.0)            # kısa yoklama: aşama bilgisi ekranda güncel kalsın
        while True:
            r = self.d.tek("SELECT s.*, g.tur AS geri FROM soru s LEFT JOIN geri_bildirim g ON g.soru_id=s.id WHERE s.id=? AND s.kullanici_id=?", no, k["id"])
            if not r:
                raise Hata(404, "Soru bulunamadı")
            kalan = bitis - time.monotonic()
            if r["durum"] != "suruyor" or kalan <= 0:
                return {**self._gorunum(r), **({"asama": self._asama.get(no, "Sırada bekliyor")} if r["durum"] == "suruyor" else {})}
            with self._degisti:
                self._degisti.wait(min(kalan, 1.0))

    # ---- yapay zekâ sırası
    def _zeka(self, yontem: str, yol: list[str], g: dict, k: dict) -> object:
        z = self.d.zeka(k["id"])
        if yontem == "POST" and yol == ["model"]:
            if not self.model_kur:
                raise Hata(503, "Model kurulumu bu ortamda kullanılamıyor")
            self.model_kur()
            return {"tamam": True}
        if yontem == "POST" and yol == ["gemini"]:
            anahtar = str(g.get("anahtar") or "").strip()
            if anahtar:
                if not re.fullmatch(r"[\w.\-]{20,200}", anahtar):
                    raise Hata(400, "Anahtar biçimi geçersiz")
                try:
                    self._gemini_kur(anahtar).sina()
                except GeminiHatasi as e:
                    if "sınırı doldu" not in str(e):
                        raise Hata(400, f"Gemini {e}") from e
            self.d.zeka_yaz(k["id"], {**z, "gemini": sifrele(anahtar)})
            return {"tamam": True}
        if yontem == "POST" and yol == ["arama"]:
            anahtar = str(g.get("anahtar") or "").strip()
            if anahtar:
                if not re.fullmatch(r"[\w.\-]{20,200}", anahtar):
                    raise Hata(400, "Anahtar biçimi geçersiz")
                try:
                    self._arama_kur(anahtar).ara("EBYS evrak kayıt", 1)
                except AramaHatasi as e:
                    raise Hata(400, str(e)[:1].upper() + str(e)[1:]) from e
            self.d.zeka_yaz(k["id"], {**z, "arama": sifrele(anahtar)})
            return {"tamam": True}
        if yontem == "POST" and not yol:
            sira, kapali = g.get("sira"), g.get("kapali")
            if not isinstance(sira, list) or sorted(map(str, sira)) != sorted(SIRA) or not isinstance(kapali, list):
                raise Hata(400, "Sıra geçersiz")
            self.d.zeka_yaz(k["id"], {**z, "sira": sira, "kapali": [x for x in SIRA if x in kapali],
                                      "gemini_yazi": g.get("gemini_yazi") is True, "yerel_yine": g.get("yerel_yine") is True, "web": g.get("web") is not False})
        elif yontem != "GET" or yol:
            raise Hata(404, "Bulunamadı")
        y, (kurulum, hata) = self.s.yz.durum(), self.kurulum_durumu()
        z = self.d.zeka(k["id"])
        return {"sira": self.zincir.durum(k["id"]), "gemini_var": bool(z["gemini"]), "gemini_yazi": z["gemini_yazi"], "yerel_yine": z["yerel_yine"],
                "web": z["web"], "arama_var": bool(z["arama"]),
                "model": {"kurulu": bool(y["sohbet"]), "kurulum": kurulum, "hata": hata, "kullanilan": y["model_adi"] if y["hazir"] else "",
                          "surum": self.s.yz.egitilmis_surum(), "yeni": self.s.yz.yeni_surum(),
                          "eksik": [{"ad": p["ad"], "gb": p["gb"]} for p in self.s.yz.kurulum_plani()] if y["sunucu_var"] else []}}

    # ---- yönetim
    def _yonetim(self, yontem: str, yol: list[str], g: dict, k: dict) -> object:
        d, bolum = self.d, yol[0] if yol else ""
        no = int(yol[1]) if len(yol) > 1 and yol[1].isdigit() else 0
        eylem = yol[2] if len(yol) > 2 else ""
        uc = f"{yontem} {bolum}" + (f"/{eylem}" if eylem else "")
        if uc == "GET kullanicilar":
            return d.liste("SELECT id,eposta,ad,birim,rol,durum,olusturma,son_giris FROM kullanici ORDER BY durum='bekliyor' DESC, ad")
        if yontem == "POST" and bolum == "kullanicilar" and eylem:
            if no == k["id"]:
                raise Hata(400, "Bu işlemi kendi hesabınızda yapamazsınız")
            sql = {"onayla": "UPDATE kullanici SET durum='aktif' WHERE id=?", "dondur": "UPDATE kullanici SET durum='donduruldu' WHERE id=?",
                   "yonetici": "UPDATE kullanici SET rol='yonetici' WHERE id=? AND durum='aktif'",
                   "personel": "UPDATE kullanici SET rol='kullanici' WHERE id=?", "sil": "DELETE FROM kullanici WHERE id=?"}.get(eylem)
            if eylem == "parola":
                c = d.calistir("UPDATE kullanici SET parola=?,parola_degistir=1 WHERE id=?", self._parola(g.get("anahtar")), no)
            elif sql:
                c = d.calistir(sql, no)
            else:
                raise Hata(404, "Bulunamadı")
            if not c.rowcount:
                raise Hata(404, "Kullanıcı bulunamadı ya da aktif değil")
            if eylem in ("dondur", "parola"):
                d.calistir("DELETE FROM oturum WHERE kullanici_id=?", no)
            d.kaydet(k["id"], "kullanici_" + eylem, str(no))
            return {"tamam": True}
        if uc == "GET motorlar":
            return {"dagitim": "sira", "gunluk_soru": int(d.ayar("gunluk_soru")),
                    "motorlar": [{a: b for a, b in m.items() if a != "anahtar"} for m in self.zincir.modal.liste()]}
        if uc == "POST motorlar":
            return self._motor_kaydet(no, g, k)
        if uc in ("POST motorlar/yokla", "POST motorlar/sil"):
            if not d.tek("SELECT 1 FROM motor WHERE id=?", no):
                raise Hata(404, "Motor bulunamadı")
            if eylem == "yokla":
                return {"saglik": self.zincir.modal.yokla(no)}
            d.calistir("DELETE FROM motor WHERE id=?", no)
            d.kaydet(k["id"], "motor_sil", str(no))
            return {"tamam": True}
        if uc == "POST ayarlar":
            n = int(_sayi(g.get("gunluk_soru"), 200, 1, 1000))
            d.ayar_yaz("gunluk_soru", str(n))
            d.kaydet(k["id"], "ayar", str(n))
            return {"tamam": True}
        if uc == "GET geri":
            return d.liste("SELECT g.tur,g.aciklama,g.zaman,s.metin,k.ad FROM geri_bildirim g JOIN soru s ON s.id=g.soru_id JOIN kullanici k ON k.id=s.kullanici_id WHERE g.tur='yanlis' ORDER BY g.zaman DESC LIMIT 200")
        if uc == "GET kayitlar":
            return d.liste("SELECT y.zaman,y.olay,y.ayrinti,k.ad FROM kayit y LEFT JOIN kullanici k ON k.id=y.kullanici_id ORDER BY y.id DESC LIMIT 200")
        raise Hata(404, "Bulunamadı")

    def _motor_kaydet(self, no: int, g: dict, k: dict) -> dict:
        d, adres = self.d, str(g.get("adres") or "").strip().rstrip("/").lower()
        if not ADRES_KALIBI.fullmatch(adres):
            raise Hata(400, "Motor adresi https://….modal.run biçiminde olmalı")
        kimlik, gizli = (str(g.get(a) or "").strip() for a in ("anahtar_kimlik", "anahtar_gizli"))
        if (not no or kimlik or gizli) and not all(re.fullmatch(r"[\w-]{6,200}", x) for x in (kimlik, gizli)):
            raise Hata(400, "Vekil anahtarının kimliği ve gizli değeri gerekli")
        deger = (str(g.get("ad") or "").strip()[:60] or adres[8:].split("--")[0], adres, int(g.get("etkin") is not False),
                 _sayi(g.get("aylik_sinir"), 30, 0, 10000), int(_sayi(g.get("donem_gunu"), 1, 1, 28)))
        if no:
            eski = d.tek("SELECT adres FROM motor WHERE id=?", no)
            if not eski:
                raise Hata(404, "Motor bulunamadı")
            if eski["adres"] != adres and not kimlik:
                raise Hata(400, "Adres değişince anahtar yeniden girilmeli")
            d.calistir("UPDATE motor SET ad=?,adres=?,etkin=?,aylik_sinir=?,donem_gunu=? WHERE id=?", *deger, no)
            if kimlik:
                d.calistir("UPDATE motor SET anahtar=? WHERE id=?", sifrele(f"{kimlik}\n{gizli}"), no)
        else:
            no = d.calistir("INSERT INTO motor(ad,adres,etkin,aylik_sinir,donem_gunu,anahtar) VALUES(?,?,?,?,?,?)", *deger,
                            sifrele(f"{kimlik}\n{gizli}")).lastrowid
        d.kaydet(k["id"], "motor_kaydet", str(no))
        return {"id": no, "saglik": self.zincir.modal.yokla(no)}


class YerelSunucu:
    def __init__(self, uygulama: Uygulama, port: int = PORT, klasor: Path | None = None):
        self.uyg, self.klasor = uygulama, (klasor or arayuz_klasoru()).resolve()
        if not (self.klasor / "index.html").is_file():
            raise FileNotFoundError(f"Arayüz dosyaları yok: {self.klasor}")
        dis = self

        class Isleyici(BaseHTTPRequestHandler):
            protocol_version = "HTTP/1.1"
            timeout = 90

            def log_message(self, *a):                       # soru adresleri günlüğe yazılmaz
                pass

            def _yaz(self, kod: int, govde: bytes, tur: str, ek: dict | None = None) -> None:
                self.send_response(kod)
                for a, b in {**GUVENLIK, "Content-Type": tur, "Content-Length": str(len(govde)), **(ek or {})}.items():
                    self.send_header(a, b)
                self.end_headers()
                if self.command != "HEAD":
                    self.wfile.write(govde)

            def _json(self, v: object, kod: int = 200, ek: dict | None = None) -> None:
                self._yaz(kod, json.dumps(v, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8", {"Cache-Control": "no-store", **(ek or {})})

            def _isle(self) -> None:
                try:
                    if self.headers.get("Host", "") not in dis.adlar:       # DNS yeniden bağlama saldırısına karşı
                        raise Hata(403, "Adres geçersiz")
                    u = urlsplit(self.path)
                    if u.path.startswith("/kopru/"):
                        return self._kopru(u.path[7:])
                    if u.path.startswith("/api/"):
                        return self._api(u)
                    if self.command not in ("GET", "HEAD"):
                        raise Hata(405, "Yöntem desteklenmiyor")
                    yol = (dis.klasor / (u.path.lstrip("/") or "index.html")).resolve()
                    if not yol.is_relative_to(dis.klasor) or not yol.is_file() or yol.name.startswith("_"):
                        raise Hata(404, "Bulunamadı")
                    tur = {".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".webp": "image/webp", ".json": "application/json",
                           ".mp4": "video/mp4", ".webm": "video/webm", ".png": "image/png"}.get(yol.suffix) or mimetypes.guess_type(yol.name)[0] or "application/octet-stream"
                    self._yaz(200, yol.read_bytes(), tur + ("; charset=utf-8" if tur.startswith("text/") else ""))
                except Hata as e:
                    self.close_connection = True                       # okunmamış gövde sonraki isteğe karışmasın
                    self._json({"hata": str(e)}, e.kod, {"Connection": "close", **self._izin()})
                except GirdiHatasi as e:
                    self._json({"hata": str(e)}, 400, self._izin())
                except (BrokenPipeError, ConnectionError, TimeoutError):
                    self.close_connection = True
                except Exception:  # noqa: BLE001
                    log.error("Yerel sunucu hatası", exc_info=True)
                    self.close_connection = True
                    self._json({"hata": "Beklenmeyen hata"}, 500, {"Connection": "close"})

            do_GET = do_POST = do_HEAD = do_OPTIONS = _isle

            def _izin(self) -> dict:
                """Yalnız Akıl Hocası sitesinin sayfaları cevabı okuyabilir."""
                k = self.headers.get("Origin", "")
                return {"Access-Control-Allow-Origin": k, "Vary": "Origin", "Access-Control-Allow-Headers": "content-type",
                        "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Private-Network": "true",
                        "Access-Control-Max-Age": "600", "Cross-Origin-Resource-Policy": "cross-origin"
                        } if k in KOKENLER and self.path.startswith("/kopru/") else {}

            def _kopru(self, uc: str) -> None:
                if self.headers.get("Origin", "") not in KOKENLER:
                    raise Hata(403, "İstek kaynağı geçersiz")
                if self.command == "OPTIONS":
                    return self._yaz(204, b"", "text/plain", self._izin())
                g, ham = ({}, b"") if self.command == "GET" else self._govde(uc == "metin")
                self._json(dis.uyg.kopru.isle(self.command, uc, g, ham), 200, self._izin())

            def _govde(self, dosya: bool) -> tuple[dict, bytes]:
                if not self.headers.get("Content-Type", "").startswith("application/octet-stream" if dosya else "application/json"):
                    raise Hata(415, "JSON gerekli")
                boy = self.headers.get("Content-Length", "")
                if not boy.isdigit() or int(boy) > (5_000_000 if dosya else 1_000_000):
                    raise Hata(413, "Dosya en çok 5 MB olabilir" if dosya else "İstek çok büyük")
                ham = self.rfile.read(int(boy))
                if dosya:
                    return {}, ham
                try:
                    g = json.loads(ham or b"{}")
                except ValueError:
                    raise Hata(400, "JSON geçersiz") from None
                if not isinstance(g, dict):
                    raise Hata(400, "JSON geçersiz")
                return g, ham

            def _api(self, u) -> None:
                yol = [p for p in u.path[5:].split("/") if p]
                uc, g, ham = f"{self.command} {yol[0] if yol else ''}", {}, b""
                if self.command not in ("GET", "POST"):
                    raise Hata(405, "Yöntem desteklenmiyor")
                dosya = uc == "POST metin"
                if self.command == "POST":
                    if self.headers.get("Origin", "") not in dis.kokenler:   # başka siteden gönderilen istek
                        raise Hata(403, "İstek kaynağı geçersiz")
                    g, ham = self._govde(dosya)
                acik = dis.uyg.acik(uc, g)
                if acik is not None:
                    v, jeton = acik
                    return self._json(v, 200, {"Set-Cookie": f"oturum={jeton}; Path=/; HttpOnly; SameSite=Strict; Max-Age={int(EN_UZUN)}"} if jeton else None)
                m = re.search(r"(?:^|;\s*)oturum=([0-9a-f]{64})(?:;|$)", self.headers.get("Cookie", ""))
                k = dis.uyg.d.oturum_bul(m.group(1)) if m else None
                if not k:
                    raise Hata(401, "Oturum açmanız gerekiyor")
                if dosya:
                    if k["parola_degistir"]:
                        raise Hata(403, "Önce geçici parolanızı değiştirin")
                    return self._json(dis.uyg.dosya_metni(ham))
                self._json(dis.uyg.kapali(self.command, yol, g, k, parse_qs(u.query)))

        class Sunucu(ThreadingHTTPServer):
            daemon_threads = True
            allow_reuse_address = sys.platform != "win32"     # Windows'ta aynı bağlantı noktasını iki program paylaşmasın

        for p in [*range(port, port + 20), 0]:
            try:
                self.httpd = Sunucu(("127.0.0.1", p), Isleyici)
                break
            except OSError:
                continue
        self.port = self.httpd.server_address[1]
        self.adres = f"http://127.0.0.1:{self.port}/"
        self.adlar = {f"127.0.0.1:{self.port}", f"localhost:{self.port}"}
        self.kokenler = {"http://" + a for a in self.adlar}

    def baslat(self) -> YerelSunucu:
        threading.Thread(target=self.httpd.serve_forever, name="yerel_sunucu", daemon=True).start()
        log.info("Tarayıcı arayüzü: %s", self.adres)
        return self

    def durdur(self) -> None:
        self.httpd.shutdown()
        self.httpd.server_close()
