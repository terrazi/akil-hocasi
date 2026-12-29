"""Web'de Resmî Yazı Hazırlama: masaüstündeki hazırlayıcıyı (akil_hocasi.yazi) ağda taşınabilir biçimde çalıştırır.

Taslak dil modeliyle motorda hazırlanır; elle düzenlenen metnin yeniden denetimi ve Word çıktısı dil modeli
istemez, küçük web kabında çalışır. Sayı, tarih ve e-imza üretilmez: onları EBYS verir.
"""

from __future__ import annotations

import base64
import tempfile
from pathlib import Path

from ..yazi.cikti import (TARIH_YER_TUTUCU, baslik_satirlari, docx_kaydet, ebys_metni, ek_satirlari, iletisim_satirlari,
                          imza_satirlari, muhatap_satirlari, sayi_metni)
from ..yazi.dil import konu_bicimi
from ..yazi.kontrol import KontrolSonucu, duzelt, kontrol_et
from ..yazi.kurallar import ilgi_satirlari
from ..yazi.model import MAKAM_ILISKILERI, YAZI_TURLERI, Imza, Paragraf, Yazi
from .istek import GirdiHatasi

EN_UZUN_METIN = 20_000
PROFIL = ("idare", "birim", "imza_on_unvan", "imza_ad", "imza_soyad", "imza_unvan", "yetki", "dosya_kodu", "adres",
          "telefon", "eposta", "kep", "internet", "bilgi_ad", "bilgi_unvan", "bilgi_telefon")


def _metin(v: object, sinir: int) -> str:
    if v is None:
        return ""
    if not isinstance(v, str):
        raise GirdiHatasi("Yazı alanları metin olmalıdır")
    v = v.replace("\x00", "").strip()
    if len(v) > sinir:
        raise GirdiHatasi(f"Metin çok uzun (en çok {sinir} karakter)")
    return v


def _liste(v: object) -> list[str]:
    if v in (None, ""):
        return []
    if not isinstance(v, list) or len(v) > 40:
        raise GirdiHatasi("Liste alanı geçersiz")
    return [x for x in (_metin(o, 300) for o in v) if x]


def yazi_dogrula(g: object) -> dict:
    """İsteği beklenen alanlara indirger; tanınmayan alan atılır."""
    if not isinstance(g, dict):
        raise GirdiHatasi("İstek gövdesi nesne olmalıdır")
    tur = g.get("tur", "cevap")
    if tur not in YAZI_TURLERI:
        raise GirdiHatasi("Yazı türü geçersiz")
    makam = g.get("makam") or ""
    if makam and makam not in MAKAM_ILISKILERI:
        raise GirdiHatasi("Makam ilişkisi geçersiz")
    ivedilik = g.get("ivedilik") or ""
    if ivedilik not in ("", "ACELE", "GÜNLÜDÜR"):
        raise GirdiHatasi("İvedilik geçersiz")
    p = g.get("profil") if isinstance(g.get("profil"), dict) else {}
    profil = {k: _metin(p.get(k), 200) for k in PROFIL}
    profil["idare"] = profil["idare"] or "TOKAT GAZİOSMANPAŞA ÜNİVERSİTESİ"
    profil["yazi_tipi"] = "Arial" if p.get("yazi_tipi") == "Arial" else "Times New Roman"
    profil["logo"] = p.get("logo") is True
    d = {"tur": tur, "makam": makam, "ivedilik": ivedilik, "profil": profil,
         "gelen": _metin(g.get("gelen"), EN_UZUN_METIN), "talimat": _metin(g.get("talimat"), 4000),
         "dagitimli": g.get("dagitimli") is True, "arastir": g.get("arastir") is not False,
         "geregi": _liste(g.get("geregi")), "bilgi": _liste(g.get("bilgi")), "ekler": _liste(g.get("ekler"))}
    for ad in ("muhatap", "muhatap_birim", "cevap_suresi", "olur_ad", "olur_unvan"):
        d[ad] = _metin(g.get(ad), 300)
    if not d["gelen"] and not d["talimat"]:
        raise GirdiHatasi("Gelen yazıyı ya da ne yazılacağını girin")
    return d


def _olur(ad: str, unvan: str) -> Imza | None:
    parca = ad.split()
    if not parca:
        return None
    return Imza(" ".join(parca[:-1]), parca[-1], unvan) if len(parca) > 1 else Imza(parca[0], "", unvan)


def istege_cevir(d: dict):
    from ..yazi.gelen import cozumle
    from ..yazi.hazirlayici import YaziIstegi
    return YaziIstegi(
        tur=d["tur"], talimat=d["talimat"], gelen=cozumle(d["gelen"]) if d["gelen"] else None, muhatap=d["muhatap"],
        muhatap_birim=d["muhatap_birim"], makam=d["makam"], kisiye=d["muhatap"].lower().startswith("sayın"),
        dagitimli=d["dagitimli"], bilgi=d["bilgi"] if d["dagitimli"] else [], ekler=d["ekler"], ivedilik=d["ivedilik"],
        cevap_suresi=d["cevap_suresi"], olur=_olur(d["olur_ad"], d["olur_unvan"]) if d["tur"] == "olur" else None,
        profil=d["profil"], arastir=d["arastir"], **{"gereği": d["geregi"] if d["dagitimli"] else []})


def _word(y: Yazi) -> str:
    with tempfile.TemporaryDirectory() as k:
        return base64.b64encode(docx_kaydet(y, Path(k) / "taslak.docx").read_bytes()).decode("ascii")


def yazi_sozlugu(y: Yazi, kontrol: list[KontrolSonucu], duzeltmeler: list[str], cikarilanlar: list[dict],
                 kaynak_metinler: list[str], dusunce: list[str], model_kullanildi: bool) -> dict:
    sol, sag = iletisim_satirlari(y)
    return {
        "tur_ad": YAZI_TURLERI[y.tur]["ad"], "durum": "TASLAK",
        "sayfa": {"baslik": baslik_satirlari(y), "sayi": sayi_metni(y), "tarih": TARIH_YER_TUTUCU,
                  "konu": konu_bicimi(y.konu), "ivedilik": y.ivedilik, "muhatap": muhatap_satirlari(y),
                  "ilgi": ilgi_satirlari(y), "paragraflar": [p.metin for p in y.paragraflar if p.metin.strip()],
                  "imza": imza_satirlari(y.imza), "olur": imza_satirlari(y.olur) if y.olur else [],
                  "ekler": ek_satirlari(y), "geregi": getattr(y, "gereği"), "bilgi": y.bilgi, "alt_sol": sol,  # noqa: B009
                  "alt_sag": sag},
        "eksikler": list(y.eksikler), "ebys": ebys_metni(y), "kontrol": [k.sozluk() for k in kontrol],
        "duzeltmeler": list(duzeltmeler), "cikarilanlar": list(cikarilanlar), "dusunce": list(dusunce),
        "dayanaklar": list(y.dayanaklar), "model_kullanildi": bool(model_kullanildi), "word": _word(y),
        "yazi": y.sozluk(), "kaynak_metinler": [str(m)[:EN_UZUN_METIN] for m in kaynak_metinler][:40],
    }


def yeniden_denetle(g: object) -> dict:
    """Elle düzenlenen konu ve metni yeniden biçimler ve sınar (masaüstündeki "Yeniden denetle" ile aynı kural).
    g: {"cevap": önceki sonuç, "konu", "metin"}. Elle yazılan paragrafın kaynağı kullanıcıdır; programın yazdığı
    ve değişmeden kalan paragraflar sınanmaya devam eder."""
    if not isinstance(g, dict) or not isinstance(g.get("cevap"), dict):
        raise GirdiHatasi("Taslak bulunamadı")
    eski_sonuc = g["cevap"]
    try:
        y = Yazi.sozlukten(eski_sonuc["yazi"])
    except (KeyError, TypeError, AttributeError) as e:
        raise GirdiHatasi("Taslak okunamadı") from e
    metin = _metin(g.get("metin"), EN_UZUN_METIN)
    if not metin:
        raise GirdiHatasi("Yazı metni boş olamaz")
    y.konu = _metin(g.get("konu"), 300)
    eski = {p.metin: p for p in y.paragraflar}
    yeni = []
    for parca in metin.replace("\r\n", "\n").split("\n\n"):
        parca = " ".join(parca.split())
        if parca:
            yeni.append(eski.get(parca) or Paragraf(parca))
    if "ederim" in yeni[-1].metin:
        yeni[-1].tur = "bitis"
    y.paragraflar = yeni
    elle = [p.metin for p in yeni if p.metin not in eski]
    kaynaklar = [str(m) for m in eski_sonuc.get("kaynak_metinler") or []] + elle
    duzeltmeler = duzelt(y)
    kontrol = kontrol_et(y, kaynaklar)
    if elle:
        kontrol.append(KontrolSonucu("İlke: Doğruluk", "Elle düzenleme", "bilgi",
                                     f"Elle yazılan/değiştirilen {len(elle)} paragraf kullanıcı beyanı olarak kabul "
                                     "edildi; içindeki bilgiler sizin sorumluluğunuzdadır"))
    return yazi_sozlugu(y, kontrol, duzeltmeler, eski_sonuc.get("cikarilanlar") or [], kaynaklar,
                        eski_sonuc.get("dusunce") or [], bool(eski_sonuc.get("model_kullanildi")))


def dosyadan_metin(icerik: bytes) -> str:
    """Word ya da PDF dosyasının metni. Dosya saklanmaz."""
    from ..crawler.depo import dosya_turu, metin_cikar
    if len(icerik) > 5_000_000:
        raise GirdiHatasi("Dosya en çok 5 MB olabilir")
    if dosya_turu(icerik) not in ("pdf", "docx", "docm"):
        raise GirdiHatasi("Yalnız Word (.docx) ve PDF dosyaları okunabilir")
    metin = metin_cikar(icerik).replace("\x00", "").strip()
    if not metin:
        raise GirdiHatasi("Dosyada okunabilir metin yok (taranmış belge olabilir); metni yapıştırın")
    return metin[:EN_UZUN_METIN]
