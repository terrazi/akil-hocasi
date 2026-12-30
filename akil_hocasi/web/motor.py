"""Web motorunun çekirdeği: masaüstü programdaki cevap hattını çalıştırır, cevabı ağda taşınabilir biçime çevirir.

Motor kayıt tutmaz: soru, cevap ve kullanıcı bilgisi ön kapıda kalır. Kütüphane sürümlüdür ve canlı arama
kapalıdır; aynı sürüm damgasını taşıyan bütün motorlar aynı soruya aynı kaynaklardan cevap verir. Cevap hattı
masaüstü programla ve Kaggle sınavıyla aynı biçimde kurulur (sınavda ölçülen davranış burada da geçerlidir).
Hiçbir kurum sistemine bağlanılmaz.
"""

from __future__ import annotations

import json
import logging
import os
import shutil
import threading
import time
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path

from ..answer.modeller import Cevap, Cumle
from .istek import soru_dogrula, turlari_dogrula

log = logging.getLogger("akilhocasi")
SURUM_DOSYASI = "surum.json"
KUTUPHANE_YOLU = "kutuphane/kutuphane.db"


class MotorHatasi(RuntimeError):
    """Motor kurulamadı ya da hazırlık eksik."""


# ---------------------------------------------------------------------------- cevabın ağ biçimi
def _cumleler(liste: list[Cumle]) -> list[dict]:
    return [{"metin": c.metin, "kaynaklar": list(c.kaynaklar), "tur": c.tur} for c in liste]


def cevap_sozlugu(c: Cevap) -> dict:
    """Kullanıcıya gösterilecek cevap. İç teşhis alanları (aday havuzu, sınama sayaçları, olay kimliği) ve
    yerel dosya yolları dışarı verilmez. Soru, cevap hattının maskelediği biçimiyle döner (TC, IBAN)."""
    return {
        "soru": c.soru,
        "durum": c.durum.value,
        "guven": c.guven,
        "mod": c.mod,
        "model_kullanildi": bool(c.model_kullanildi),
        "netlestirme": list(c.netlestirme),
        "kisa_cevap": _cumleler(c.kisa_cevap),
        "acik_nokta": c.acik_nokta,
        "uygulama": _cumleler(c.uygulama),
        "adimlar": _cumleler(c.adimlar),
        "dikkat": _cumleler(c.dikkat),
        "degerlendirme": _cumleler(c.degerlendirme),
        "somut_yol": _cumleler(c.somut_yol),
        "kaynaklar": [{
            "kid": k.kid, "etiket": k.etiket, "metin": k.pasaj.metin, "url": k.pasaj.kaynak_url,
            "belge": k.pasaj.belge_baslik, "madde_no": k.pasaj.madde_no, "baslik": k.pasaj.baslik,
            "kaynak_turu": k.pasaj.kaynak_turu, "belge_turu": k.pasaj.belge_turu,
            "yururlukte": bool(k.pasaj.yururlukte), "mulga": bool(k.pasaj.mulga),
            "yayin_tarihi": k.pasaj.yayin_tarihi, "son_kontrol": k.pasaj.son_kontrol,
        } for k in c.kaynaklar],
        "belgeler": [{"kod": b.kod, "ad": b.ad, "url": b.url} for b in c.belgeler],
        "uyarilar": [{"test": u.test, "mesaj": u.mesaj, "seviye": u.seviye} for u in c.uyarilar],
        "dusunce": list(c.dusunce),
        "son_kontrol": c.son_kontrol,
        "cevrimdisi": bool(c.cevrimdisi),
        "duz_metin": c.duz_metin(),
    }


def kararli(sozluk: dict, c: Cevap) -> dict:
    """Aynı konudaki Sayıştay kararlarını ayrı bölüm olarak ekler (dayanak değildir)."""
    from ..answer.kararlar import karar_ekle
    return karar_ekle(sozluk, c.soru, [f"{k.pasaj.belge_kimlik}/{k.pasaj.madde_no}" for k in c.kaynaklar])


def tur_ozeti(c: Cevap) -> dict:
    """Konuşmanın sonraki sorusuna bağlam olacak özet (ön kapı saklar ve sonraki soruyla geri gönderir)."""
    ozet = " ".join(x.metin for x in (c.kisa_cevap or c.dikkat)[:3]) or c.durum.value
    coz = c.cozumleme or {}
    return {"soru": c.soru, "ozet": ozet[:600], "olgular": [str(o)[:300] for o in (coz.get("olgular") or [])[:12]],
            "personel_turu": str(coz.get("personel_turu") or "belirsiz")[:40]}


# ---------------------------------------------------------------------------- çekirdek
class MotorCekirdegi:
    """Kurulmuş cevap hattı + sürüm bilgisi. Aynı anda tek soru işler (model sunucusu tek yuvalıdır)."""

    def __init__(self, hat, surum: dict, acilis_sn: float = 0.0, kapatici: Callable[[], None] | None = None):
        self.hat = hat
        self.surum = dict(surum)
        self.acilis_sn = float(acilis_sn)
        self._kapatici = kapatici
        self._kilit = threading.Lock()
        self._ilk = True
        self.cevaplanan = 0

    @property
    def damga(self) -> str:
        return str(self.surum.get("damga", ""))

    def saglik(self) -> dict:
        anlam = getattr(self.hat, "anlam", None)
        return {"durum": "hazir", "surum": self.damga, "model_hazir": bool(getattr(self.hat.model, "hazir", False)),
                "anlam_hazir": bool(anlam is not None and anlam.hazir), "acilis_sn": round(self.acilis_sn, 2),
                "cevaplanan": self.cevaplanan}

    def cevapla(self, soru: str, mod: str = "derin", turlar: list[dict] | None = None,
                web: bool = False) -> dict:
        """Dönüş: {"cevap", "tur", "olcum", "surum"}. olcum, ön kapının harcama sayacı içindir: işlem süresi,
        bu sorunun uykudan uyanan motora gelip gelmediği ve o durumda açılışın kaç saniye sürdüğü."""
        soru, mod = soru_dogrula(soru, mod)
        baglam = None
        temiz = turlari_dogrula(turlar)
        if temiz:
            from ..cekirdek.muhakeme import SohbetBaglami
            baglam = SohbetBaglami(temiz)
        from ..answer.web_arastirma import TekArama, WebArama, cevaba_ekle, cevap_icin

        def is_():
            c = self.hat.cevapla(soru, mod, kayit=False, baglam=baglam)
            # İnternet de taranır (anahtar isteğe bağlı: TAVILY_API_KEY)
            w = cevap_icin(self.hat, c, mod, TekArama(WebArama(os.environ.get("TAVILY_API_KEY", "")))) if web else None
            return c, w

        (c, w), olcum = self._calistir(is_)
        return {"cevap": kararli(cevaba_ekle(cevap_sozlugu(c), w), c), "tur": tur_ozeti(c), "olcum": olcum, "surum": self.damga}

    def yaz(self, istek: dict) -> dict:
        """Resmî yazı taslağı (bkz. web/yazi.py)."""
        from ..yazi.hazirlayici import YaziHazirlayici
        from .yazi import istege_cevir, yazi_dogrula, yazi_sozlugu
        ist = istege_cevir(yazi_dogrula(istek))
        s, olcum = self._calistir(lambda: YaziHazirlayici(self.hat, getattr(self.hat, "dersler", None)).hazirla(ist))
        cevap = yazi_sozlugu(s.yazi, s.kontrol, s.duzeltmeler, s.cikarilanlar, s.kaynak_metinler, s.dusunce,
                             s.model_kullanildi)
        return {"cevap": cevap, "tur": None, "olcum": olcum, "surum": self.damga}

    def _calistir(self, is_: Callable[[], object]) -> tuple:
        with self._kilit:
            soguk, self._ilk = self._ilk, False
            bas = time.monotonic()
            sonuc = is_()
            sure = time.monotonic() - bas
            self.cevaplanan += 1
        return sonuc, {"sure_sn": round(sure, 2), "soguk": soguk,
                       "acilis_sn": round(self.acilis_sn, 2) if soguk else 0.0}

    def kapat(self) -> None:
        if self._kapatici is not None:
            try:
                self._kapatici()
            finally:
                self._kapatici = None


# ---------------------------------------------------------------------------- gerçek ortamda kurulum
@dataclass
class MotorYollari:
    veri: Path                      # kalıcı birim: surum.json, model, anlam modeli, kütüphane (salt okunur bağlanır)
    gecici: Path                    # kabın yerel diski
    llama: str = ""                 # llama-server yolu (boş: PATH ya da programla gelen)


def surum_oku(veri: Path) -> dict:
    yol = Path(veri) / SURUM_DOSYASI
    try:
        surum = json.loads(yol.read_text("utf-8"))
    except FileNotFoundError as e:
        raise MotorHatasi("Motor hazırlanmamış: önce hazırlık çalıştırılmalı (surum.json yok)") from e
    except (OSError, ValueError) as e:
        raise MotorHatasi(f"surum.json okunamadı: {e}") from e
    if not isinstance(surum, dict) or not surum.get("damga") or not (surum.get("model") or {}).get("dosya"):
        raise MotorHatasi("surum.json eksik (damga ya da model yok); hazırlık yeniden çalıştırılmalı")
    return surum


def hat_kur(kutuphane, model=None, anlam=None, yeniden=None):
    """Cevap hattı: Kaggle sınavındaki kurulumla aynı (canlı arama sağlayıcısı ve öğrenme kaydı yok)."""
    from ..answer.dogrulama import DogrulamaMotoru
    from ..answer.hat import CevapHatti
    from ..cekirdek.dersler import DersHafizasi
    from ..cekirdek.strateji import StratejiDeposu
    from ..crawler.beyaz_liste import BIRINCIL
    from ..rehber import SistemRehberi
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, BIRINCIL), model=model, strateji=StratejiDeposu(kutuphane),
                     dersler=DersHafizasi(kutuphane), anlam=anlam, rehber=SistemRehberi(kutuphane))
    hat.yeniden = yeniden
    return hat


def kur(yollar: MotorYollari, gpu_katmani: int = 999, baglam: int = 8192, is_parcacigi: int = 2,
        sunucu_ac: Callable[..., object] | None = None) -> MotorCekirdegi:
    """Motoru açar: sürümü okur, kütüphaneyi yerel diske alır, anlam ve dil modeli sunucularını başlatır.
    sunucu_ac(model_yolu, tur, havuzlama) -> çalışan sunucu; verilmezse llama-server başlatılır."""
    bas = time.monotonic()
    surum = surum_oku(yollar.veri)
    veri, gecici = Path(yollar.veri), Path(yollar.gecici)
    gecici.mkdir(parents=True, exist_ok=True)
    kaynak_db = veri / KUTUPHANE_YOLU
    if not kaynak_db.is_file():
        raise MotorHatasi("Kütüphane yok: hazırlık yeniden çalıştırılmalı")
    # SQLite ağ biriminde kilit ve günlük dosyası sorunları yaşar; motor zaten kayıt tutmaz: yerel kopya açılır
    yerel_db = gecici / "kutuphane.db"
    for artik in (yerel_db, yerel_db.with_name(yerel_db.name + "-wal"), yerel_db.with_name(yerel_db.name + "-shm")):
        artik.unlink(missing_ok=True)
    shutil.copyfile(kaynak_db, yerel_db)

    if sunucu_ac is None:
        from ..yz.sunucu import LlamaSunucusu

        def sunucu_ac(model_yolu: str, tur: str, havuzlama: str = "last"):
            ek = ["-ngl", str(gpu_katmani)] + (SUNUCU_EKI if havuzlama == "rank" else [])
            s = LlamaSunucusu(model_yolu, tur, baglam, is_parcacigi, yollar.llama, gecici, ek, havuzlama)
            s.baslat(zaman_asimi=900)
            return s

    from ..library.db import Kutuphane
    from ..yz.anlam import VARSAYILAN_TALIMAT, AnlamDizini
    from ..yz.siralama import SUNUCU_EKI, SiralamaModeli
    from ..yz.sunucu import SunucuModeli
    sunucular: list = []
    kutuphane = Kutuphane(yerel_db)

    def kapat() -> None:
        for s in sunucular:
            try:
                s.durdur()
            except Exception as e:  # noqa: BLE001 - kapanışta bir sunucunun hatası ötekini engellemez
                log.info("Sunucu kapatılamadı: %s", e)
        try:
            kutuphane.kapat()
        except Exception as e:  # noqa: BLE001
            log.info("Kütüphane kapatılamadı: %s", e)

    try:
        anlam = None
        a = surum.get("anlam") or {}
        if a.get("dosya"):
            sa = sunucu_ac(str(veri / a["dosya"]), "anlam", a.get("havuzlama") or "last")
            sunucular.append(sa)
            anlam = AnlamDizini(kutuphane, sa, a.get("kimlik", ""), a.get("talimat") or VARSAYILAN_TALIMAT)
        sv = sunucu_ac(str(veri / surum["model"]["dosya"]), "sohbet", "last")
        sunucular.append(sv)
        model = SunucuModeli(sv, surum["model"].get("kimlik", "model"), dusunme_destegi=False)
        yeniden = None
        sira = surum.get("sira") or {}
        if sira.get("dosya"):
            try:
                ss = sunucu_ac(str(veri / sira["dosya"]), "anlam", "rank")
                sunucular.append(ss)
                yeniden = SiralamaModeli(ss)
            except Exception as e:  # noqa: BLE001 - isteğe bağlı parça: yokluğu cevabı engellemez
                log.warning("Sıralama modeli açılamadı: %s", e)
        hat = hat_kur(kutuphane, model, anlam, yeniden)
    except Exception:
        kapat()
        raise
    return MotorCekirdegi(hat, surum, time.monotonic() - bas, kapat)
