"""Motor hazırlığı: kalıcı birime modeli, anlam modelini ve kütüphaneyi yerleştirir, sürüm damgasını yazar.

Her kurulumda ve her güncellemede bir kez çalışır (GPU'lu kapta). Yaptıkları:
  1. Eğitilmiş dil modelini programın GitHub sürümünden indirir ve sha256 ile doğrular.
  2. Anlam (gömme) modelini indirir ve doğrular.
  3. Birime yüklenmiş kütüphanede eksik anlam vektörlerini üretir.
  4. surum.json dosyasını yazar: motorun çalıştıracağı dosyalar ve sürüm damgası.
Kütüphane bütün hesaplara aynı dosyadan yüklenir; damga dosyanın baytlarına değil içeriğine bağlıdır, bu yüzden
vektörlerin ayrı ayrı üretilmesi damgayı değiştirmez. Motorun kendisi birime hiçbir şey yazmaz.
"""

from __future__ import annotations

import hashlib
import json
import shutil
import time
from collections.abc import Callable
from pathlib import Path

from .motor import KUTUPHANE_YOLU, SURUM_DOSYASI, MotorHatasi
from .surum import kod_ozeti, surum_damgasi

ANLAM_KIMLIK = "qwen3-embedding-0.6b"
SIRA_KIMLIK = "bge-reranker-v2-m3"
REHBER_DOSYASI = "rehber.json"


def icerik_ozeti(kutuphane) -> tuple[str, int, int]:
    """Kütüphanenin yürürlükteki içeriğinin özeti: (sha256, belge sayısı, madde sayısı).
    Belge kimliği, madde numarası ve metin sırayla özetlenir; satır kimlikleri ve vektörler dahil edilmez."""
    h = hashlib.sha256()
    madde = 0
    belgeler: set[str] = set()
    for satir in kutuphane.db.execute(
            "SELECT b.kimlik, m.madde_no, m.metin FROM maddeler m JOIN belgeler b ON b.id=m.belge_id"
            " WHERE m.yururluk_bitis IS NULL ORDER BY b.kimlik, m.madde_no, m.metin"):
        kimlik, no, metin = str(satir[0]), str(satir[1] or ""), str(satir[2] or "")
        h.update(f"{kimlik}\0{no}\0".encode())
        h.update(hashlib.sha256(metin.encode("utf-8")).digest())
        belgeler.add(kimlik)
        madde += 1
    return h.hexdigest(), len(belgeler), madde


def rehber_ozeti(kutuphane) -> list[dict]:
    """Sistemler sayfası: her sistemin kılavuz sayısı ve kılavuz başlıklarından gelen sık işlemler."""
    from ..rehber import SistemRehberi
    r = SistemRehberi(kutuphane)
    return [{"kimlik": s["kimlik"], "kilavuz": s["kilavuz"], "son_guncelleme": s["son_guncelleme"],
             "islemler": [i["baslik"][:120] for i in r.sik_islemler(s["kimlik"])]} for s in r.sistemler()]


def _model_getir(kimlik: str, klasor: Path, bildir: Callable[[str], None]) -> tuple[Path, dict]:
    from ..yz import surum_modeli
    from ..yz.indirici import sha256_dosya
    bildirim = surum_modeli.belirli(kimlik) if kimlik else surum_modeli.son_egitilmis()
    if not bildirim:
        raise MotorHatasi("Yayımlanmış eğitilmiş model bulunamadı")
    hedef = Path(klasor) / bildirim["dosya"]
    if hedef.is_file() and sha256_dosya(hedef) == bildirim["sha256"]:
        bildir(f"Model birimde hazır: {hedef.name}")
    else:
        bildir(f"Model indiriliyor: {bildirim['bilgi']['kimlik']}")
        hedef = surum_modeli.indir(bildirim, Path(klasor))
    return hedef, {"kimlik": bildirim["bilgi"]["kimlik"], "sha256": bildirim["sha256"]}


def _anlam_getir(klasor: Path, bildir: Callable[[str], None]) -> tuple[Path, dict]:
    from ..yz.indirici import ModelIndirici
    from ..yz.katalog import Katalog
    tanim = Katalog().getir(ANLAM_KIMLIK)
    bildir(f"Anlam modeli: {tanim.ad}")
    yol = ModelIndirici(Path(klasor)).indir(tanim, None)
    return yol, {"kimlik": tanim.kimlik, "havuzlama": tanim.ek.get("havuzlama", "last"),
                 "talimat": tanim.ek.get("sorgu_talimati", "")}


def _sira_getir(klasor: Path, bildir: Callable[[str], None]) -> tuple[Path, dict] | None:
    """Yeniden sıralama modeli; indirilemezse motor onsuz kurulur."""
    from ..yz.indirici import ModelIndirici
    from ..yz.katalog import Katalog
    tanim = Katalog().getir(SIRA_KIMLIK)
    try:
        bildir(f"Sıralama modeli: {tanim.ad}")
        return ModelIndirici(Path(klasor)).indir(tanim, None), {"kimlik": tanim.kimlik}
    except Exception as e:  # noqa: BLE001 - isteğe bağlı parça
        bildir(f"Sıralama modeli indirilemedi, onsuz devam ediliyor: {e}")
        return None


def hazirla(veri: Path, gecici: Path, model_kimlik: str = "", llama: str = "", llama_exe: str = "",
            gpu_katmani: int = 999, is_parcacigi: int = 2, bildir: Callable[[str], None] = print,
            model_getir: Callable[..., tuple[Path, dict]] | None = None,
            anlam_getir: Callable[..., tuple[Path, dict]] | None = None,
            sira_getir: Callable[..., tuple[Path, dict] | None] | None = None,
            sunucu_ac: Callable[..., object] | None = None, kod: str = "") -> dict:
    """Birimi hazırlar ve surum.json içeriğini döndürür. Çağıran, ardından birimi kalıcılaştırır (commit)."""
    veri, gecici = Path(veri), Path(gecici)
    gecici.mkdir(parents=True, exist_ok=True)
    kaynak_db = veri / KUTUPHANE_YOLU
    if not kaynak_db.is_file():
        raise MotorHatasi(f"Kütüphane birime yüklenmemiş ({KUTUPHANE_YOLU}); önce kütüphane dosyası yüklenmeli")

    model_yolu, model = (model_getir or _model_getir)(model_kimlik, veri / "model", bildir)
    anlam_yolu, anlam = (anlam_getir or _anlam_getir)(veri / "modeller", bildir)
    sira = (sira_getir or _sira_getir)(veri / "modeller", bildir)

    if sunucu_ac is None:
        from ..yz.sunucu import LlamaSunucusu

        def sunucu_ac(model_dosyasi: str, tur: str, havuzlama: str = "last"):
            s = LlamaSunucusu(model_dosyasi, tur, 8192, is_parcacigi, llama_exe, gecici, ["-ngl", str(gpu_katmani)],
                              havuzlama)
            s.baslat(zaman_asimi=900)
            return s

    from ..library.db import Kutuphane
    from ..yz.anlam import VARSAYILAN_TALIMAT, AnlamDizini
    yerel_db = gecici / "hazirlik.db"
    for artik in (yerel_db, yerel_db.with_name(yerel_db.name + "-wal"), yerel_db.with_name(yerel_db.name + "-shm")):
        artik.unlink(missing_ok=True)
    shutil.copyfile(kaynak_db, yerel_db)
    kutuphane = Kutuphane(yerel_db)
    sunucu = None
    try:
        sunucu = sunucu_ac(str(anlam_yolu), "anlam", anlam["havuzlama"])
        dizin = AnlamDizini(kutuphane, sunucu, anlam["kimlik"], anlam["talimat"] or VARSAYILAN_TALIMAT)
        eklenen = 0
        while True:
            n = dizin.eksikleri_isle(2048)
            if n == 0:
                break
            eklenen += n
            bildir(f"Anlam dizini: {eklenen} madde vektörlendi")
        vektor, toplam = dizin.ilerleme()
        ozet, belge, madde = icerik_ozeti(kutuphane)
        rehber = rehber_ozeti(kutuphane)
    finally:
        if sunucu is not None:
            sunucu.durdur()
        try:
            kutuphane.db.execute("PRAGMA wal_checkpoint(TRUNCATE)")     # günlükteki sayfalar ana dosyaya
        finally:
            kutuphane.kapat()
    if madde == 0:
        raise MotorHatasi("Kütüphane boş: yürürlükte madde yok")
    if vektor < toplam:
        raise MotorHatasi(f"Anlam dizini tamamlanamadı ({vektor}/{toplam} madde)")
    if eklenen:
        yeni = kaynak_db.with_name(kaynak_db.name + ".yeni")
        shutil.copyfile(yerel_db, yeni)
        yeni.replace(kaynak_db)
        bildir(f"Kütüphane vektörlerle güncellendi ({eklenen} yeni madde)")
    yerel_db.unlink(missing_ok=True)

    kod = kod or kod_ozeti()
    surum = {
        "damga": surum_damgasi(kod, model["sha256"], ozet, anlam["kimlik"] + ("+" + sira[1]["kimlik"] if sira else ""), llama),
        "kod": kod,
        "llama": llama,
        "model": {**model, "dosya": model_yolu.relative_to(veri).as_posix()},
        "anlam": {**anlam, "dosya": anlam_yolu.relative_to(veri).as_posix()},
        **({"sira": {**sira[1], "dosya": sira[0].relative_to(veri).as_posix()}} if sira else {}),
        "kutuphane": {"ozet": ozet, "belge": belge, "madde": madde, "vektor": vektor},
        "hazirlandi": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }
    (veri / REHBER_DOSYASI).write_text(json.dumps(rehber, ensure_ascii=False), "utf-8")
    (veri / SURUM_DOSYASI).write_text(json.dumps(surum, ensure_ascii=False, indent=1), "utf-8")
    bildir(f"Sürüm damgası {surum['damga']}: model {model['kimlik']}, {belge} belge, {madde} madde")
    return surum
