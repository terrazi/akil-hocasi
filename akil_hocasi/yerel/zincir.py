"""Yapay zekâ sırası: soruyu kullanıcının belirlediği sırayla Modal'a, Gemini'ye ve bu bilgisayardaki modele götürür.

Bir yapay zekâ çalışmazsa (kredi/kota doldu, internet yok, kurulu değil) sıradakine geçilir. Çalıştığı hâlde doğrudan
hüküm bulamazsa da sıradakine geçilir; hiçbiri bulamazsa ilk cevap gösterilir. Hepsi kapalıysa ya da çalışmıyorsa
kütüphaneden alıntıya dayalı cevap verilir. Kaynak denetimi her yolda aynıdır.
"""

from __future__ import annotations

import copy
import json
import logging
import re
import threading
import time
import urllib.error
import urllib.request
from collections.abc import Callable
from datetime import UTC, datetime, timedelta

from ..answer.llm import BosModel
from ..answer.modeller import Durum
from ..answer.web_arastirma import TekArama, WebArama, cevaba_ekle, cevap_icin, on_bulgular
from ..core.maskeleme import metni_maskele, tc_kimlik_gecerli
from ..web.motor import cevap_sozlugu, kararli, tur_ozeti
from .depo import Depo, coz
from .gemini import GeminiModeli

log = logging.getLogger("akilhocasi")
AD = {"modal": "Modal", "gemini": "Gemini", "yerel": "Bu bilgisayar"}
EN_UZUN_IS = 15 * 60
DINLENME = 5 * 60
PAY = 0.9


# Boşluklu / tireli yazılmış TC numarası (sağlaması tutuyorsa); evrak sayısının parçası olan rakamlara dokunulmaz
_TC_BOLUK = re.compile(r"(?<![^\W_])(?<!_)(?<!\d[.-])[1-9](?:[ .-]?\d){10}(?!\w|[.-]\d)")


def maskele(v):
    """Bilgisayardan çıkacak her metinde TC kimlik no ve IBAN gizlenir (iç içe alanlar dahil)."""
    if isinstance(v, str):
        v = _TC_BOLUK.sub(lambda m: "***********" if tc_kimlik_gecerli(re.sub(r"\D", "", m.group())) else m.group(), v)
        return metni_maskele(v)
    if isinstance(v, dict):
        return {k: maskele(x) for k, x in v.items()}
    return [maskele(x) for x in v] if isinstance(v, list) else v


class Atla(RuntimeError):
    """Bu yapay zekâ kullanılamadı; ileti kullanıcıya nedenini söyler."""


class _Gozcu:
    """Cevap hattı model hatasında sessizce kural tabanlı yola düşer; burada hata yakalanır ki sıradakine geçilsin."""
    hazir = True

    def __init__(self, model):
        self._m, self.hata = model, None

    def __getattr__(self, ad):
        return getattr(self._m, ad)

    def sohbet(self, *a, **k):
        if self.hata is not None:
            raise self.hata                              # ilk hatadan sonra boşuna beklenmez
        try:
            return self._m.sohbet(*a, **k)
        except TypeError:
            raise                                        # sade arayüz: hat parametreleri azaltıp yeniden dener
        except Exception as e:
            self.hata = e
            raise


# ---------------------------------------------------------------------------- Modal
def donem(gun: int, zaman: datetime | None = None) -> str:
    t = zaman or datetime.now(UTC)
    if t.day < gun:
        t = t.replace(day=1) - timedelta(days=1)
    return t.strftime("%Y-%m")


ADRES_KALIBI = re.compile(r"https://[a-z0-9-]+(?:\.[a-z0-9-]+)*\.modal\.run")


class _Yonlenme(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None                                      # anahtar başka adrese taşınmaz


class ModalHavuzu:
    """Ayarı girilmiş Modal hesapları: her girişte sıradaki hesap, dolu ya da arızalı hesabı atlama, harcama tahmini."""

    def __init__(self, depo: Depo):
        self.d = depo
        self._ac = urllib.request.build_opener(_Yonlenme)

    def liste(self) -> list[dict]:
        r = self.d.liste("SELECT * FROM motor ORDER BY id")
        for m in r:
            if m["donem"] != donem(m["donem_gunu"]):
                m["dolar"], m["soru"] = 0.0, 0
            m["neden"] = self.neden(m)
        return r

    @staticmethod
    def neden(m: dict) -> str:
        if not m["etkin"]:
            return "kapali"
        if m["saglik"] != "hazir":
            return m["saglik"]
        if m["dolar"] >= m["aylik_sinir"] * PAY:
            return "kota_dolu"
        return "dinleniyor" if m["dinlenme"] > time.time() else ""

    def ilerlet(self) -> None:
        """Her girişte sıradaki uygun hesaba geçer."""
        u = [m["id"] for m in self.liste() if not m["neden"]]
        if u:
            son = int(self.d.ayar("son_motor") or 0)
            self.d.ayar_yaz("son_motor", str(next((x for x in u if x > son), u[0])))

    def sirali(self) -> list[dict]:
        u = [m for m in self.liste() if not m["neden"]]
        son = int(self.d.ayar("son_motor") or 0)
        return [m for m in u if m["id"] >= son] + [m for m in u if m["id"] < son]

    def cagir(self, m: dict, yol: str, govde: dict | None = None, sure: float = 45) -> dict:
        kimlik, gizli = (coz(m["anahtar"]).split("\n") + [""])[:2]
        r = urllib.request.Request(m["adres"] + yol, None if govde is None else json.dumps(govde).encode("utf-8"),
                                   {"Content-Type": "application/json", "Modal-Key": kimlik, "Modal-Secret": gizli})
        with self._ac.open(r, timeout=sure) as y:
            return json.loads(y.read().decode("utf-8"))

    def yokla(self, no: int) -> str:
        m = self.d.tek("SELECT * FROM motor WHERE id=?", no)
        saglik = "ulasilamiyor"
        try:
            d = self.cagir(m, "/saglik").get("durum")
            saglik = d if d in ("hazir", "hazirlanmamis", "surum_uyumsuz") else saglik
        except urllib.error.HTTPError as e:
            saglik = "anahtar_hatali" if e.code in (401, 403) else saglik
        except (OSError, ValueError):
            pass
        self.d.calistir("UPDATE motor SET saglik=?,dinlenme=0 WHERE id=?", saglik, no)
        return saglik

    def _harca(self, no: int, bas: float, olcum: dict | None, tamam: bool) -> None:
        """Tahmin: kabın açık kaldığı süre (açılış + işlem + boşta bekleme); üst üste binen süre bir kez sayılır."""
        m = self.d.tek("SELECT * FROM motor WHERE id=?", no)
        if m is None:
            return
        s, bitis = time.time(), time.time() + 90
        acilis = s - sum(min(1800.0, float((olcum or {}).get(k) or 0)) for k in ("sure_sn", "acilis_sn")) if olcum else bas
        tutar = max(0.0, bitis - max(acilis, m["acik_bitis"])) * m["birim_fiyat"]
        d = donem(m["donem_gunu"])
        yeni = m["donem"] != d
        self.d.calistir("UPDATE motor SET donem=?,dolar=?,soru=?,acik_bitis=?,dinlenme=? WHERE id=?", d,
                        (0 if yeni else m["dolar"]) + tutar, (0 if yeni else m["soru"]) + int(tamam), bitis,
                        0 if tamam else s + DINLENME, no)

    def calistir(self, yol: str, govde: dict, bildir: Callable[[str], None]) -> dict:
        hesaplar = self.sirali()
        if not hesaplar:
            tum = self.liste()
            raise Atla("hesap eklenmemiş" if not tum else "aylık kredi doldu" if any(m["neden"] == "kota_dolu" for m in tum)
                       else "hesaplar hazır değil")
        for m in hesaplar:
            bas, y = time.time(), None
            bildir(f"Modal ({m['ad']}) motoru hazırlanıyor; ilk soruda 1–2 dakika sürebilir")
            try:
                kimlik = self.cagir(m, yol, govde)["is"]
                while time.time() - bas < EN_UZUN_IS:
                    t = time.time()
                    y = self.cagir(m, f"/sonuc?is={kimlik}&bekle=20", sure=40)
                    if y.get("durum") != "suruyor":
                        break
                    if time.time() - t < 1:
                        time.sleep(1)
                if y and y.get("durum") == "bitti" and isinstance(y.get("cevap"), dict):
                    self._harca(m["id"], bas, y.get("olcum") or {}, True)
                    return y
            except (OSError, ValueError, KeyError) as e:
                log.info("Modal hesabı %s: %s", m["ad"], type(e).__name__)
            self._harca(m["id"], bas, None, False)
        raise Atla("ulaşılamadı")


# ---------------------------------------------------------------------------- zincir
class Zincir:
    arama_bekle = 4.0

    def __init__(self, servisler, depo: Depo, gemini_kur=GeminiModeli, arama_kur=WebArama):
        self._arama_kur = arama_kur
        self.s, self.d, self.modal = servisler, depo, ModalHavuzu(depo)
        self._gemini_kur = gemini_kur
        self._kilit = threading.Lock()                  # yerel model tek yuvalıdır; işler sırayla

    def yerel_durum(self) -> tuple[bool, str]:
        d = self.s.yz.durum()
        if d["hazir"]:
            return True, d["model_adi"]
        return False, "model yükleniyor" if d["sohbet"] and not d["son_hata"] else "model başlatılamadı" if d["sohbet"] else "model kurulu değil"

    def durum(self, kim: int) -> list[dict]:
        z, m, (hazir, yad) = self.d.zeka(kim), self.modal.liste(), self.yerel_durum()
        acik = sum(not x["neden"] for x in m)
        bilgi = {"modal": (bool(acik), f"{acik}/{len(m)} hesap hazır" if m else "hesap eklenmemiş"),
                 "gemini": (bool(z["gemini"]), "anahtar kayıtlı" if z["gemini"] else "anahtar girilmemiş"),
                 "yerel": (hazir, yad)}
        return [{"tur": t, "ad": AD[t], "acik": t not in z["kapali"], "hazir": bilgi[t][0], "durum": bilgi[t][1]} for t in z["sira"]]

    # ---- tek yapay zekâ ile çalıştırma
    def _hatla(self, model, is_: Callable, tur: str, gorev: dict, bildir) -> dict:
        hat = copy.copy(self.s.hat)
        hat.anlam = self.s.yz.anlam
        hat.yeniden = getattr(self.s.yz, "siralama", None)
        g = hat.model = _Gozcu(model) if model.hazir else model
        sonuc = is_(hat, gorev, lambda _a, _t, m: bildir(f"{AD.get(tur, 'Kütüphane')}: {m}"), tur == "yerel")
        if model.hazir and g.hata is not None:
            raise Atla(str(g.hata)[:120])
        return sonuc

    @staticmethod
    def _soru(hat, g: dict, ilerleme, kayit: bool) -> dict:
        from ..cekirdek.muhakeme import SohbetBaglami
        c = hat.cevapla(g["soru"], g["mod"], ilerleme=ilerleme, kayit=kayit, baglam=SohbetBaglami(g["turlar"]) if g["turlar"] else None)
        w = None
        gozcu = isinstance(hat.model, _Gozcu)
        if g.get("web") is not None and not (gozcu and hat.model.hata):
            w = cevap_icin(hat, c, g["mod"], g["web"], lambda m: ilerleme(0, 0, m), yavas=kayit)
            if gozcu:
                hat.model.hata = None                    # internet bölümü yazılamadıysa hazır resmî cevap atılmaz
        return {"cevap": kararli(cevaba_ekle(cevap_sozlugu(c), w), c), "tur": tur_ozeti(c)}

    @staticmethod
    def _yazi(hat, g: dict, ilerleme, kayit: bool) -> dict:
        from ..web.yazi import istege_cevir, yazi_sozlugu
        from ..yazi.hazirlayici import YaziHazirlayici
        s = YaziHazirlayici(hat, getattr(hat, "dersler", None)).hazirla(istege_cevir(g["istek"]), ilerleme=ilerleme)
        return {"cevap": yazi_sozlugu(s.yazi, s.kontrol, s.duzeltmeler, s.cikarilanlar, s.kaynak_metinler, s.dusunce,
                                      s.model_kullanildi), "tur": None}

    def _dene(self, tur: str, gorev: dict, z: dict, bildir) -> tuple[dict, str]:
        yazi = "istek" in gorev
        is_ = self._yazi if yazi else self._soru
        if tur != "yerel":
            gorev = maskele(gorev)
        if tur == "modal":
            y = self.modal.calistir("/yazi" if yazi else "/soru", gorev["istek"] if yazi else {**gorev, "web": gorev["web"] is not None}, bildir)
            return {"cevap": y["cevap"], "tur": y.get("tur")}, "Modal"
        if tur == "gemini":
            anahtar = coz(z["gemini"])
            if not anahtar:
                raise Atla("anahtar girilmemiş")
            if yazi and not z["gemini_yazi"]:
                raise Atla("resmî yazılar için kapalı")
            m = self._gemini_kur(anahtar)
            return self._hatla(m, is_, tur, gorev, bildir), f"Gemini ({m.ad})"
        hazir, neden = self.yerel_durum()
        if not hazir:
            raise Atla(neden)
        return self._hatla(self.s.yz.model, is_, tur, gorev, bildir), "Bu bilgisayardaki yapay zekâ"

    def calistir(self, kim: int, gorev: dict, bildir: Callable[[str], None], ayar: dict | None = None,
                 alinti: bool = True, on: Callable[[dict], None] | None = None) -> dict | None:
        """gorev: {"soru","mod","turlar"} ya da {"istek": doğrulanmış yazı isteği}. Dönüş: {"cevap","tur"}.
        ayar: kayıtlı ayarın üstüne geçer. alinti=False: hiçbir yapay zekâ çalışmadıysa None döner.
        on: internette bulunan ilk alıntılar, model çalışmaya başlamadan buraya verilir."""
        z = {**self.d.zeka(kim), **(ayar or {})}
        if "istek" not in gorev:
            gorev = {**gorev, "web": TekArama(self._arama_kur(coz(z["arama"])), self.arama_bekle) if z["web"] else None}
            if on and gorev["web"] is not None:
                bildir("İnternette araştırılıyor")
                on(on_bulgular(maskele(gorev["soru"]), gorev["web"]))
        denenen: list[dict] = []
        yedek = None
        with self._kilit:
            for tur in [t for t in z["sira"] if t not in z["kapali"]]:
                if yedek and tur == "yerel" and not z["yerel_yine"]:
                    continue                             # bulut baktı, hüküm yok: 15–30 dakikalık yerel tekrar istenmedikçe yapılmaz
                try:
                    y, ad = self._dene(tur, gorev, z, bildir)
                except Atla as e:
                    denenen.append({"ad": AD[tur], "neden": str(e)})
                    bildir(f"{AD[tur]}: {e}. Sıradakine geçiliyor")
                    continue
                except Exception:                        # noqa: BLE001 - biri çökerse sıradaki dener
                    log.warning("%s ile cevap üretilemedi", AD[tur], exc_info=True)
                    denenen.append({"ad": AD[tur], "neden": "hata verdi"})
                    continue
                y["cevap"]["yz"] = {"ad": ad, "denenen": denenen}
                w = y["cevap"].get("web") or {}
                if y["cevap"].get("durum") != Durum.HUKUM_YOK.value or w.get("bulgular") or w.get("adimlar"):
                    return y
                yedek = yedek or y
                denenen.append({"ad": ad, "neden": "doğrudan hüküm bulamadı"})
            if yedek:
                yedek["cevap"]["yz"]["denenen"] = [x for x in denenen if x["ad"] != yedek["cevap"]["yz"]["ad"]]
                return yedek
            if not alinti:
                return None
            y = self._hatla(BosModel(), self._yazi if "istek" in gorev else self._soru, "", gorev, bildir)
            y["cevap"]["yz"] = {"ad": "Yapay zekâsız (kütüphaneden alıntı)", "denenen": denenen}
            return y
