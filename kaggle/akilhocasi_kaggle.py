"""Akıl Hocası — Kaggle eğitim hattı (yoğun eğitim, çekirdeğe uyum).

İki aşama, iki Kaggle defteri (her biri en çok ~11 saat; "GPU T4 x2" ve İnternet açık):

  1) veri  — Öğretmen model (Qwen3.5-35B-A3B, iki T4'e bölünmüş) programın KENDİ çekirdek iş akışını çalıştırır:
             durum çözümleme, gerekçeli sentez, öz eleştiri, düzeltme, hatadan ders çıkarma, çalışma sorusu
             üretme ve resmî yazı. Yalnızca programın sınamasından geçen çağrılar eğitim örneği olur.
             Defter tekrar çalıştırılırsa önceki çıktısından KALDIĞI YERDEN sürer (veri birikir).
  2) egit  — Öğrenci model (Qwen3.5-4B; 8 GB bilgisayarlar için) 16 bit LoRA ile, programın çalışırken
             gönderdiği istemlerin aynısıyla eğitilir; GGUF Q4_K_M'e dönüştürülür; eğitimde görülmemiş sınav
             sorularında temel modelle yarıştırılır ve programın ilke karnesi + gelişim kapısıyla değerlendirilir.

Kullanım (defterler bunu çağırır):
  python kaggle/akilhocasi_kaggle.py veri --sure-saat 10.5
  python kaggle/akilhocasi_kaggle.py egit --ogrenci 4B --sure-saat 6
Yerelde denemek için: veri --ogretmen-adres http://127.0.0.1:8080 --anlamsiz --tarama-dk 0 --sure-saat 0.05
"""

from __future__ import annotations

import argparse
import glob
import json
import re
import os
import shutil
import subprocess
import sys
import tarfile
import threading
import time
from datetime import datetime, timezone
from pathlib import Path
from types import SimpleNamespace

KOK = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(KOK))

KAGGLE = Path("/kaggle").is_dir()
CALISMA = Path("/kaggle/working") if KAGGLE else KOK / "derleme" / "kaggle" / "working"
GECICI = Path("/kaggle/tmp" if Path("/kaggle/tmp").is_dir() else "/tmp") / "akilhocasi"
VERI_ADI, MODEL_ADI = "akilhocasi_veri", "akilhocasi_model"

OGRETMENLER = {   # Kaggle T4 x2 (2 x 15 GB) için: ağırlıklar iki karta bölünür
    "Q4_K_M": ("Qwen3.5 35B-A3B (öğretmen)", "unsloth/Qwen3.5-35B-A3B-GGUF", r"Qwen3\.5-35B-A3B-Q4_K_M\.gguf$", 22.0),
    "Q4_K_S": ("Qwen3.5 35B-A3B (öğretmen)", "unsloth/Qwen3.5-35B-A3B-GGUF", r"Qwen3\.5-35B-A3B-Q4_K_S\.gguf$", 20.7),
    "Q3_K_M": ("Qwen3.5 35B-A3B (öğretmen)", "unsloth/Qwen3.5-35B-A3B-GGUF", r"Qwen3\.5-35B-A3B-Q3_K_M\.gguf$", 16.4),
}
OGRENCILER = {"4B": ("unsloth/Qwen3.5-4B", "qwen3.5-4b", 7.5), "2B": ("unsloth/Qwen3.5-2B", "qwen3.5-2b", 5.5)}


def bildir(m: str) -> None:
    print(f"[{datetime.now():%H:%M:%S}] {m}", flush=True)


def sh(komut: str, **kw) -> None:
    bildir("$ " + komut)
    subprocess.run(komut, shell=True, check=True, **kw)


def girdide_bul(desen: str) -> list[Path]:
    """Kaggle girdilerinde (önceki defter çıktısı ya da yüklenen veri seti) dosya arar."""
    return [Path(p) for p in glob.glob(f"/kaggle/input/**/{desen}", recursive=True)] if KAGGLE else []


# ---------------------------------------------------------------------------- llama.cpp (CUDA)
def llama_hazirla(gpu: bool = True, yeniden: bool = False) -> Path:
    """llama-server ve llama-quantize: önceki defter çıktısındaki derleme varsa o, yoksa CUDA ile derlenir.
    yeniden=True: arşiv kullanılmaz, en yeni kaynak derlenir (eski derleme yeni GGUF'u açamadığında)."""
    hedef = GECICI / ("llama_bin" if gpu else "llama_bin_cpu")
    if yeniden:
        shutil.rmtree(hedef, ignore_errors=True)
        shutil.rmtree(GECICI / "llama.cpp", ignore_errors=True)
    if (hedef / "llama-server").is_file():
        return hedef
    # Önce paylaşılan derleme veri seti (en son doğrulanan derleme). Kaggle veri setindeki .tar.gz'yi açarak
    # bağlıyor: arşiv değil klasör görünür (bu yüzden 12 Aralık'ta da eski defter derlemesi seçildi, modeller
    # açılamadı, 38 dk yeniden derlendi ve sınava 35 soruluk süre kaldı)
    if not yeniden and gpu:
        for sunucu_dosyasi in sorted(girdide_bul("llama-server")):
            if "llama-bin" not in str(sunucu_dosyasi):
                continue
            shutil.rmtree(hedef, ignore_errors=True)
            shutil.copytree(sunucu_dosyasi.parent, hedef, symlinks=False)
            for f in hedef.iterdir():
                f.chmod(0o755)
            if llama_calisiyor(hedef):
                bildir(f"llama.cpp paylaşılan derleme veri setinden alındı ({sunucu_dosyasi.parent})")
                return hedef
            bildir(f"Paylaşılan derleme bu ortamda çalışmıyor ({sunucu_dosyasi.parent})")
            shutil.rmtree(hedef, ignore_errors=True)
    adaylar = sorted(girdide_bul("llama_bin.tar.gz"), key=lambda a: "llama-bin" not in str(a))
    for arsiv in ([] if yeniden else adaylar + [CALISMA / VERI_ADI / "llama_bin.tar.gz"]):
        if arsiv.is_file():
            hedef.mkdir(parents=True, exist_ok=True)
            with tarfile.open(arsiv) as t:
                t.extractall(hedef, filter="data")
            if (hedef / "llama-server").is_file() and llama_calisiyor(hedef):
                bildir(f"llama.cpp önceki derlemeden alındı ({arsiv})")
                return hedef
            bildir(f"Önceki derleme bu ortamda çalışmıyor ({arsiv}); yeniden derlenecek")
            shutil.rmtree(hedef, ignore_errors=True)
    kaynak = GECICI / "llama.cpp"
    if not kaynak.is_dir():
        sh(f"git clone --depth 1 https://github.com/ggml-org/llama.cpp {kaynak}")
    secenek = f'-DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES="{cuda_mimarileri()}"' if gpu else "-DGGML_CUDA=OFF"
    if gpu and Path("/usr/local/cuda/bin/nvcc").is_file():
        secenek += " -DCMAKE_CUDA_COMPILER=/usr/local/cuda/bin/nvcc"
    if gpu:
        surucu = cuda_surucu_kutuphanesi()
        # Kaggle görüntüsünde araç takımı libcuda.so'yu kendisi bulamıyor (CUDA::cuda_driver yok): yolu veriyoruz;
        # hiç bulunamazsa sürücüye doğrudan bağlanmayan (VMM'siz) derlemeye geçilir.
        secenek += f" -DCUDA_cuda_driver_LIBRARY={surucu}" if surucu else " -DGGML_CUDA_NO_VMM=ON"
    genel = "-DLLAMA_CURL=OFF -DLLAMA_BUILD_TESTS=OFF -DLLAMA_BUILD_EXAMPLES=OFF -DCMAKE_BUILD_TYPE=Release"
    try:
        sh(f"cmake -S {kaynak} -B {kaynak}/build {secenek} {genel}")
    except subprocess.CalledProcessError:
        if not gpu:
            raise
        bildir("CUDA yapılandırması başarısız; sürücüye doğrudan bağlanmayan derleme deneniyor")
        shutil.rmtree(kaynak / "build", ignore_errors=True)
        secenek = re.sub(r" -DCUDA_cuda_driver_LIBRARY=\S+", "", secenek)
        sh(f"cmake -S {kaynak} -B {kaynak}/build {secenek} -DGGML_CUDA_NO_VMM=ON {genel}")
    sh(f"cmake --build {kaynak}/build --config Release -j {os.cpu_count() or 4} --target llama-server llama-quantize")
    hedef.mkdir(parents=True, exist_ok=True)
    for f in Path(kaynak, "build", "bin").iterdir():
        if f.is_file():
            shutil.copy2(f, hedef / f.name)
    return hedef


def model_acilabiliyor(bin_k: Path, model: Path) -> tuple[bool, str]:
    """Bu llama.cpp derlemesi modeli açabiliyor mu (yeni dönüştürücünün yazdığı GGUF'u eski derleme açamayabilir)?"""
    from akil_hocasi.yz.sunucu import ModelHatasi
    try:
        s = sunucu(model, "sohbet", bin_k, 2048, 1, ["--jinja"])
        s.durdur()
        return True, ""
    except ModelHatasi as e:
        return False, str(e)[-300:]


def llama_dogrula(bin_k: Path, modeller: list[Path]) -> Path:
    """Sınavdaki bütün modelleri açabilen derleme: açamazsa en yeni kaynak derlenir (arşivi çıktıya konur)."""
    sorun = [(m.name, h) for m in modeller for ok, h in [model_acilabiliyor(bin_k, m)] if not ok]
    if not sorun:
        return bin_k
    for ad, h in sorun:
        bildir(f"Derleme {ad} modelini açamadı: {h}")
    bildir("llama.cpp en yeni kaynaktan yeniden derleniyor")
    yeni = llama_hazirla(gpu=not ISLEMCI["aktif"], yeniden=True)
    # GPU derlemesi çıktının köküne: iş akışı onu derleme veri setine yükler (işlemci derlemesi ayrı adla)
    llama_arsivle(yeni, CALISMA / ("llama_bin_cpu.tar.gz" if ISLEMCI["aktif"] else "llama_bin.tar.gz"))
    kalan = [m.name for m in modeller if not model_acilabiliyor(yeni, m)[0]]
    if kalan:
        raise SystemExit(f"Yeni derleme de açamadı: {', '.join(kalan)}")
    return yeni


def llama_surumu(bin_k: Path) -> str:
    """Derlemenin kaynak işlemesi (llama-server --version: 'version: N (abcdef0)')."""
    try:
        c = subprocess.run([str(bin_k / "llama-server"), "--version"], capture_output=True, text=True, timeout=60,
                           env=llama_ortami(bin_k))
        m = re.search(r"version:\s*\d+\s*\(([0-9a-f]{7,40})\)", c.stdout + c.stderr)
        return m.group(1) if m else ""
    except (OSError, subprocess.SubprocessError):
        return ""


def donusturucu_hazirla(bin_k: Path) -> Path:
    """convert_hf_to_gguf.py, kullanılan derlemeyle aynı işlemeden alınır (sürüm uyuşmazlığı GGUF'u açılmaz yapar)."""
    kaynak = GECICI / "llama.cpp"
    if not kaynak.is_dir():
        islem = llama_surumu(bin_k)
        if islem:
            sh(f"git init -q {kaynak} && cd {kaynak} && git remote add origin https://github.com/ggml-org/llama.cpp "
               f"&& (git fetch -q --depth 1 origin {islem} && git checkout -q FETCH_HEAD || "
               f"(git fetch -q --filter=blob:none origin master && git checkout -q {islem}))")
            bildir(f"Dönüştürücü derlemeyle aynı işlemeden: {islem}")
        else:
            sh(f"git clone --depth 1 https://github.com/ggml-org/llama.cpp {kaynak}")
    return kaynak


def llama_calisiyor(klasor: Path) -> bool:
    """Arşivden açılan derleme bu görüntüde çalışıyor mu (CUDA sürümü değişmiş olabilir)?"""
    ortam = {**os.environ, "LD_LIBRARY_PATH": f"{klasor}:{os.environ.get('LD_LIBRARY_PATH', '')}"}
    try:
        c = subprocess.run([str(klasor / "llama-server"), "--version"], capture_output=True, text=True, timeout=60,
                           env=ortam)
        return c.returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


def cuda_surucu_kutuphanesi() -> str:
    """libcuda.so: önce araç takımındaki bağlama taslağı (stub), yoksa gerçek sürücü (gerekirse .so bağlantısıyla)."""
    adaylar = (glob.glob("/usr/local/cuda*/**/stubs/libcuda.so", recursive=True)
               + glob.glob("/usr/lib/x86_64-linux-gnu/libcuda.so*") + glob.glob("/usr/local/nvidia/lib64/libcuda.so*")
               + glob.glob("/usr/lib64/libcuda.so*"))
    for a in adaylar:
        if not Path(a).exists():
            continue
        if a.endswith("libcuda.so"):
            return a
        baglanti = GECICI / "cuda_surucu" / "libcuda.so"      # libcuda.so.1 → libcuda.so (bağlayıcı bu adı arar)
        baglanti.parent.mkdir(parents=True, exist_ok=True)
        baglanti.unlink(missing_ok=True)
        baglanti.symlink_to(Path(a).resolve())
        return str(baglanti)
    return ""


def cuda_mimarileri() -> str:
    """Takılı kartların hesaplama yetenekleri (T4: 75, P100: 60); yalnız onlar için derlemek süreyi kısaltır."""
    try:
        c = subprocess.run(["nvidia-smi", "--query-gpu=compute_cap", "--format=csv,noheader"], capture_output=True,
                           text=True, timeout=30)
        bulunan = {x.strip().replace(".", "") for x in c.stdout.splitlines() if x.strip()}
    except (OSError, subprocess.SubprocessError):
        bulunan = set()
    return ";".join(sorted(bulunan or {"60", "75"}))


def llama_arsivle(klasor: Path, hedef: Path) -> None:
    with tarfile.open(hedef, "w:gz") as t:
        for f in klasor.iterdir():
            t.add(f, arcname=f.name)


ISLEMCI = {"aktif": False}          # sınav yalnız işlemcide (GPU kotası yokken; Kaggle CPU oturumu kotasızdır)


def sunucu(model: Path, tur: str, bin_klasoru: Path, baglam: int, paralel: int = 1, ek: list[str] | None = None,
           havuzlama: str = "last", is_parcacigi: int | None = None):
    from akil_hocasi.yz.sunucu import LlamaSunucusu
    gunluk = GECICI / "gunluk"
    gunluk.mkdir(parents=True, exist_ok=True)
    argumanlar = ["-ngl", "0" if ISLEMCI["aktif"] else "999", "-np", str(paralel)] + (ek or [])
    s = LlamaSunucusu(str(model), tur, baglam, is_parcacigi or os.cpu_count() or 4,
                      str(bin_klasoru / "llama-server"), gunluk, argumanlar, havuzlama)
    os.environ["LD_LIBRARY_PATH"] = f"{bin_klasoru}:{os.environ.get('LD_LIBRARY_PATH', '')}"
    s.baslat(zaman_asimi=2400, ilerleme=lambda m: None)
    return s


def model_indir(kimlik: str, ad: str, depo: str, desen: str, gb: float, tur: str = "sohbet", ek=None) -> Path:
    from akil_hocasi.yz.indirici import ModelIndirici
    from akil_hocasi.yz.katalog import ModelTanimi
    son = [0.0]

    def ilerleme(alinan, toplam, metin):
        if time.monotonic() - son[0] > 60:
            son[0] = time.monotonic()
            bildir(f"  {metin}: {alinan / 1e9:.1f}/{toplam / 1e9:.1f} GB")

    m = ModelTanimi(kimlik, ad, tur, depo, desen, gb, 0, ek=ek or {})
    return ModelIndirici(GECICI / "modeller").indir(m, ilerleme)


# GitHub API'si yanıt vermezse (paylaşılan Kaggle adresinde saatlik sınır dolabiliyor) kıyas için doğrudan indirilen
# yayımlı en iyi model. Yeni bir model kapıyı geçince burası da güncellenir.
YAYIMLI = {"4B": "akilhocasi-4b-20261128"}


def onceki_egitilmis(ogrenci: str, haric: str = "") -> tuple[Path | None, str]:
    """Programın sürüm sayfasında yayımlanmış, Kaggle kapısını geçmiş en yeni eğitilmiş model (aynı boy).
    haric: sınanan modelin kendisi (yalnız sınavda yayımlı modeli yeniden sınarken) kıyas olamaz."""
    try:
        from akil_hocasi.yz import surum_modeli
        b = None
        for bekle in (0, 20, 60):
            time.sleep(bekle)
            if b := surum_modeli.son_egitilmis(haric=haric):
                break
        if not b and YAYIMLI.get(ogrenci) and YAYIMLI[ogrenci] != haric:
            bildir(f"Sürüm listesi alınamadı; kıyas modeli doğrudan indiriliyor: {YAYIMLI[ogrenci]}")
            b = surum_modeli.belirli(YAYIMLI[ogrenci])
        if not b or not (b["bilgi"].get("egitim") or {}).get("kapi"):
            return None, ""
        if not b["bilgi"]["kimlik"].startswith(f"akilhocasi-{ogrenci.lower()}-"):
            return None, ""
        return surum_modeli.indir(b, GECICI / "onceki"), b["bilgi"]["kimlik"]
    except Exception as e:  # noqa: BLE001
        bildir(f"Önceki eğitilmiş model alınamadı ({e}); temel modelle kıyaslanacak")
        return None, ""


def katalog_modeli(kimlik: str) -> Path:
    from akil_hocasi.yz.indirici import ModelIndirici
    from akil_hocasi.yz.katalog import Katalog
    return ModelIndirici(GECICI / "modeller").indir(Katalog().getir(kimlik), None)


def siralama_kur(bin_klasoru: Path):
    """Yeniden sıralama modeli (programdakiyle aynı): (SiralamaModeli, sunucu); açılamazsa (None, None)."""
    try:
        from akil_hocasi.yz.siralama import SUNUCU_EKI, SiralamaModeli
        s = sunucu(katalog_modeli("bge-reranker-v2-m3"), "anlam", bin_klasoru, 8192, ek=list(SUNUCU_EKI), havuzlama="rank")
        bildir("Yeniden sıralama modeli açık")
        return SiralamaModeli(s), s
    except Exception as e:  # noqa: BLE001 - yokluğu sınavı durdurmaz, ama günlükte açıkça görünür
        bildir(f"YENİDEN SIRALAMA OLMADAN sınanıyor ({e})")
        return None, None


# ---------------------------------------------------------------------------- kütüphane ve servisler
def servisler(k, anlam=None):
    from akil_hocasi.answer.dogrulama import DogrulamaMotoru
    from akil_hocasi.answer.hat import CevapHatti
    from akil_hocasi.cekirdek.dersler import DersHafizasi
    from akil_hocasi.cekirdek.strateji import StratejiDeposu
    from akil_hocasi.crawler.beyaz_liste import BIRINCIL
    from akil_hocasi.rehber import SistemRehberi
    strateji, dersler = StratejiDeposu(k), DersHafizasi(k)
    hat = CevapHatti(k, DogrulamaMotoru(k, BIRINCIL), strateji=strateji, dersler=dersler, anlam=anlam,
                     rehber=SistemRehberi(k))
    return SimpleNamespace(hat=hat, kutuphane=k, dersler=dersler, strateji=strateji, yz=None, ayarlar=None)


def kutuphane_hazirla(veri: Path, tarama_dk: float) -> tuple[object, list[dict]]:
    """Kütüphane: önceki çıktı > kullanıcı paketi (programdan dışa aktarılan) > boş; ardından çekirdek mevzuat
    resmî kaynaktan ve (süre verilirse) TOGÜ sayfaları taranır. Kullanıcı paketindeki sorular da döner."""
    from akil_hocasi.crawler.depo import BelgeDeposu
    from akil_hocasi.crawler.indirici import Indirici
    from akil_hocasi.crawler.tarayici import Tarayici
    from akil_hocasi.library.bilgi_paketi import paketi_yukle
    from akil_hocasi.library.db import Kutuphane
    ek_sorular: list[dict] = []
    db = veri / "kutuphane.db"
    for paket in girdide_bul("akilhocasi_egitim_paketi*.zip"):
        import zipfile
        with zipfile.ZipFile(paket) as z:
            if not db.is_file() and "kutuphane.db" in z.namelist():
                z.extract("kutuphane.db", veri)
                bildir(f"Kullanıcı paketindeki kütüphane alındı ({paket.name})")
            if "sorular.jsonl" in z.namelist():
                for satir in z.read("sorular.jsonl").decode("utf-8").splitlines():
                    try:
                        ek_sorular.append(json.loads(satir))
                    except ValueError:
                        pass
        bildir(f"Kullanıcı paketinden {len(ek_sorular)} soru (altın set ve gerçek sorular)")
    k = Kutuphane(db)
    t = Tarayici(k, BelgeDeposu(GECICI / "depo"), Indirici())
    paket = GECICI / "bilgi_paketi"
    try:
        sh(f"{sys.executable} {KOK / 'paketleme' / 'bilgi_paketi.py'} {paket}")
        bildir(f"Çekirdek mevzuat: {paketi_yukle(t, paket)}")
    except subprocess.CalledProcessError as e:
        bildir(f"UYARI: çekirdek mevzuat indirilemedi: {e}")
    kilavuz_dosyalari = girdide_bul("kilavuzlar.jsonl")      # GitHub'da toplanmış sistem kullanım kılavuzları
    if kilavuz_dosyalari:
        from akil_hocasi.rehber import kilavuz_kaydi_yukle
        sayac: dict[str, int] = {}
        for satir in kilavuz_dosyalari[0].read_text("utf-8").splitlines():
            if satir.strip():
                sonuc = kilavuz_kaydi_yukle(k, json.loads(satir))
                sayac[sonuc] = sayac.get(sonuc, 0) + 1
        bildir(f"Sistem kılavuzları: {sayac}")
    togu_dosyalari = girdide_bul("togu.jsonl")               # GitHub'da toplanmış TOGÜ belgeleri
    if togu_dosyalari:
        n_togu = 0
        for satir in togu_dosyalari[0].read_text("utf-8").splitlines():
            if satir.strip():
                b = json.loads(satir)
                # genelge paketten (denetlenmiş metin) gelir; 2809 ve 5237 çok uzun ve sorularla ilgisiz
                if b.get("metin", "").strip() and b["kimlik"] not in ("MEV:20.5.20247", "2809", "5237"):
                    n_togu += k.belge_kaydet(**b) in ("yeni", "guncellendi")
        bildir(f"TOGÜ belgeleri (hazır): {n_togu} belge")
        if n_togu > 500:
            tarama_dk = 0                                    # GPU süresinde yeniden taranmaz
    if tarama_dk > 0:
        bildir(f"TOGÜ sayfaları taranıyor (en çok {tarama_dk:g} dk)")
        is_ = threading.Thread(target=t.calistir, args=("derin", lambda m: None), daemon=True)
        is_.start()
        is_.join(tarama_dk * 60)
        t.durdur.set()
        is_.join(120)
    n = k.db.execute("SELECT COUNT(*) FROM maddeler WHERE yururluk_bitis IS NULL").fetchone()[0]
    b = k.db.execute("SELECT COUNT(*) FROM belgeler").fetchone()[0]
    bildir(f"Kütüphane: {b} belge, {n} yürürlükte madde")
    return k, ek_sorular


def anlam_kur(k, bin_klasoru: Path):
    from akil_hocasi.yz.anlam import AnlamDizini
    from akil_hocasi.yz.katalog import Katalog
    t = Katalog().getir("qwen3-embedding-0.6b")
    yol = katalog_modeli(t.kimlik)
    s = sunucu(yol, "anlam", bin_klasoru, 8192, havuzlama=t.ek.get("havuzlama", "last"))
    a = AnlamDizini(k, s, t.kimlik, t.ek.get("sorgu_talimati", ""))
    toplam = 0
    while True:
        n = a.eksikleri_isle(2048)
        toplam += n
        if n == 0:
            break
    try:
        yapilan, hepsi = a.ilerleme()
        bildir(f"Anlam dizini: {toplam} madde vektörlendi; hazır={a.hazir}; dizinde {yapilan}/{hepsi} madde")
    except Exception as e:  # noqa: BLE001
        bildir(f"Anlam dizini: {toplam} madde vektörlendi; hazır={a.hazir} ({e})")
    return a, s


# ---------------------------------------------------------------------------- 1) veri
def veri(arg) -> None:
    bas = time.monotonic()
    bitis_saat = bas + arg.sure_saat * 3600
    veri_k = CALISMA / VERI_ADI
    veri_k.mkdir(parents=True, exist_ok=True)
    # Önceki veri turları (bir ya da birkaç defter çıktısı): birleştirilir, kaldığı yerden sürer
    onceki_turlar = onceki_veriler()
    if onceki_turlar:
        birlestir(onceki_turlar, veri_k)
        bildir(f"Önceki {len(onceki_turlar)} veri turu birleştirildi; kaldığı yerden sürüyor")
    k, ek_sorular = kutuphane_hazirla(veri_k, arg.tarama_dk)
    from akil_hocasi.rehber import kilavuz_sorulari
    ks = kilavuz_sorulari(k)
    if ks:                                # sistem kullanımı: kılavuz başlığı/iletisinden; üçte biri sınava ayrılır
        ek_sorular = ks + ek_sorular
        bildir(f"Kılavuz soruları: {len(ks)} ({sum(1 for x in ks if x['tur'] == 'kilavuz_islem')} işlem, "
               f"{sum(1 for x in ks if x['tur'] == 'kilavuz_hata')} hata iletisi)")
    gorus_ogeleri = gorusleri_topla(k, veri_k, arg.gorus_dk)
    from akil_hocasi.yz.damitma import Damitici, OgretmenModeli
    sunucular, bin_k = [], None
    try:
        anlam = None
        if not arg.ogretmen_adres:
            bin_k = llama_hazirla(gpu=True)
        if not arg.anlamsiz and bin_k:
            anlam, sa = anlam_kur(k, bin_k)
            sunucular.append(sa)
        s = servisler(k, anlam)
        adres = arg.ogretmen_adres
        if not adres:
            ad, depo, desen, gb = OGRETMENLER[arg.ogretmen]
            yol = model_indir("ogretmen", ad, depo, desen, gb)
            so = sunucu(yol, "sohbet", bin_k, arg.paralel * arg.yuva_baglami, arg.paralel,
                        ["--split-mode", "layer", "--jinja"])
            sunucular.append(so)
            adres = so.adres
        ogretmen = OgretmenModeli(adres, OGRETMENLER.get(arg.ogretmen, ("öğretmen",))[0],
                                  OgretmenModeli.DUSUNEN_GOREVLER if arg.dusunme else ())
        if gorus_ogeleri:                    # gerçek sınav: görüşlerden doğal soru + zorlaştırılmış varyasyonlar
            from akil_hocasi.ogrenme.gorus import sinav_sorulari_kur
            gs = sinav_sorulari_kur(k, ogretmen, gorus_ogeleri, time.monotonic() + arg.gorus_dk * 60)
            with (veri_k / "gercek_sinav.jsonl").open("a", encoding="utf-8") as f:
                for x in gs:
                    f.write(json.dumps(x, ensure_ascii=False) + "\n")
            bildir(f"Gerçek sınav: {len(gs)} soru ({sum(1 for x in gs if x['tur'] == 'gercek')} gerçek, "
                   f"{sum(1 for x in gs if x['tur'] != 'gercek')} zorlaştırılmış varyasyon) — eğitime girmez")
        kalan_dk = max(1.0, (bitis_saat - time.monotonic()) / 60 - 15)   # paketleme payı
        d = Damitici(s, ogretmen, veri_k, bildir)
        rapor = d.calistir(kalan_dk, arg.soru, arg.yazi_orani, arg.paralel, ek_sorular)
    finally:
        for sv in sunucular:
            sv.durdur()
        gunluk_kopyala(veri_k)
    if bin_k:
        llama_arsivle(bin_k, veri_k / "llama_bin.tar.gz")
    k.db.execute("PRAGMA wal_checkpoint(TRUNCATE)")
    ornek_sayisi = sum(1 for _ in (veri_k / "ornekler.jsonl").open("r", encoding="utf-8")) \
        if (veri_k / "ornekler.jsonl").is_file() else 0
    (veri_k / "manifest.json").write_text(json.dumps({
        "olusturma": datetime.now().isoformat(timespec="seconds"), "ogretmen": arg.ogretmen,
        "ornek_toplam": ornek_sayisi, "bu_oturum": rapor.__dict__, "program": _surum()}, ensure_ascii=False, indent=1),
        "utf-8")
    bildir(f"Veri hazır: {ornek_sayisi} örnek ({veri_k}). Defteri yeniden çalıştırırsanız veri birikir.")


def gorusleri_topla(k, veri_k: Path, dakika: float) -> list[dict]:
    """Resmî görüş yazılarını toplar (işlemci; ağ), kütüphaneye eşler, eskimişleri eler. Daha önceki turlarda
    çevrilmiş görüşler atlanır."""
    if dakika <= 0:
        return []
    from akil_hocasi.ogrenme.gorus import GorusToplayici, gorusten_sinav_ogesi
    onceki = set()
    if (veri_k / "gercek_sinav.jsonl").is_file():
        onceki = {json.loads(s).get("gorus_id") for s in (veri_k / "gercek_sinav.jsonl").read_text("utf-8").splitlines()
                  if s.strip()}
    hazir = girdide_bul("gorusler.jsonl")                 # GitHub'da önceden toplanmış (GPU süresi harcanmaz)
    hazir = [h for h in hazir if VERI_ADI not in str(h)]
    if hazir:
        gorusler = [json.loads(s) for h in hazir for s in h.read_text("utf-8").splitlines() if s.strip()]
        bildir(f"Görüş yazıları önceden toplanmış: {len(gorusler)} ({hazir[0].parent.name})")
    else:
        try:
            gorusler = GorusToplayici().topla(sure_sn=dakika * 60)
        except Exception as e:  # noqa: BLE001
            bildir(f"Görüş yazıları toplanamadı: {e}")
            return []
    with (veri_k / "gorusler.jsonl").open("a", encoding="utf-8") as f:
        for g in gorusler:
            f.write(json.dumps(g, ensure_ascii=False) + "\n")
    ogeler = [o for g in gorusler if g["id"] not in onceki and (o := gorusten_sinav_ogesi(k, g))]
    bildir(f"Görüş yazısı: {len(gorusler)} ayrıştırıldı, {len(ogeler)} tanesi kütüphaneye bağlandı (güncel)")
    return ogeler


def gunluk_kopyala(hedef: Path, satir: int = 400) -> None:
    """Model sunucularının günlüklerinin sonu çıktıya (tanılama)."""
    for g in sorted((GECICI / "gunluk").glob("*.log")):
        try:
            satirlar = g.read_text("utf-8", errors="replace").splitlines()
            (hedef / f"sunucu_{g.stem}.txt").write_text("\n".join(satirlar[-satir:]) + "\n", "utf-8")
        except OSError:
            pass


def onceki_veriler(deneme: bool = False) -> list[Path]:
    """Girdilerdeki önceki veri turlarının klasörleri (eskiden yeniye). Deneme turunun (tur 0) verisi asıl
    turlarla birleştirilmez; yalnız eğitim hattının denemesinde (başka veri yokken) kullanılır."""
    def olusturma(d: Path) -> str:
        # Girdi bağlama noktalarında dosya zamanı güvenilmez (sıra oturumdan oturuma değişti ve eski turun
        # kütüphanesi seçildi: kılavuzlar yoktu); turun kendi yazdığı oluşturma zamanı esas alınır
        try:
            return str(json.loads((d / "manifest.json").read_text("utf-8")).get("olusturma", ""))
        except (OSError, ValueError):
            return ""
    klasorler = sorted({p.parent for p in girdide_bul(f"{VERI_ADI}/manifest.json")
                        if deneme or "akilhocasi-veri-0" not in str(p)},
                       key=lambda d: (olusturma(d), (d / "manifest.json").stat().st_mtime))
    if klasorler:
        bildir("Veri turları (eskiden yeniye; kütüphane sonuncudan): "
               + ", ".join(f"{d.parent.name} ({olusturma(d)[:16]})" for d in klasorler))
    return klasorler


def birlestir(kaynaklar: list[Path], hedef: Path) -> None:
    """Veri turlarını tek klasörde toplar: örnek/sınav/işlenen satırları yinelemesiz eklenir, kütüphane en yeniden."""
    hedef.mkdir(parents=True, exist_ok=True)
    for ad in ("ornekler.jsonl", "sinav.jsonl", "islenen.txt", "gercek_sinav.jsonl", "gorusler.jsonl"):
        gorulen, satirlar = set(), []
        for d in [hedef] + list(kaynaklar):
            if (d / ad).is_file():
                for s in (d / ad).read_text("utf-8").splitlines():
                    if s.strip() and s not in gorulen:
                        gorulen.add(s)
                        satirlar.append(s)
        if satirlar:
            (hedef / ad).write_text("\n".join(satirlar) + "\n", "utf-8")
    for d in reversed(kaynaklar):
        if (d / "kutuphane.db").is_file():
            if not (hedef / "kutuphane.db").is_file() or d != hedef:
                shutil.copy2(d / "kutuphane.db", hedef / "kutuphane.db")
            break


def _surum() -> str:
    try:
        return subprocess.run(["git", "-C", str(KOK), "rev-parse", "--short", "HEAD"], capture_output=True,
                              text=True, timeout=10).stdout.strip()
    except (OSError, subprocess.SubprocessError):
        return ""


# ---------------------------------------------------------------------------- 2) eğitim
def _veri_klasorleri() -> list[Path]:
    yerel = CALISMA / VERI_ADI
    turlar = (onceki_veriler() or onceki_veriler(deneme=True)) + ([yerel] if (yerel / "ornekler.jsonl").is_file() else [])
    if not turlar:
        raise SystemExit("Eğitim verisi bulunamadı: 1. defterin çıktısını 'Add Input' ile bu deftere ekleyin.")
    return turlar


def egit(arg) -> None:
    """Veriyi hazırlar; eğitimi iki kartta (DDP, torchrun) ayrı süreçte yürütür; LoRA'yı asıl tabana birleştirip
    GGUF'a çevirir; temel ve eğitilmiş modeli görülmemiş sorularda sınar."""
    bas = time.monotonic()
    bitis_duvar = time.time() + arg.sure_saat * 3600
    from akil_hocasi.yz.damitma import dengele, egitim_metinleri, hukum_yok_siniri, ornekleri_oku
    veri_k = GECICI / "veri"
    if veri_k.exists():
        shutil.rmtree(veri_k)
    turlar = _veri_klasorleri()
    birlestir(turlar, veri_k)
    bildir(f"{len(turlar)} veri turu birleştirildi")
    hf_kimlik, katalog_kimlik, bellek = OGRENCILER[arg.ogrenci]
    atilan: dict = {}
    ornekler = ornekleri_oku([veri_k / "ornekler.jsonl"], atilan)
    if atilan:
        bildir("Gerekçesiz (uygulama bölümü boş) doğrudan hüküm örnekleri atıldı: "
               + ", ".join(f"{a.split(':')[1]} {n}" for a, n in sorted(atilan.items())))
    ornekler, yok = hukum_yok_siniri(ornekler, arg.hukum_yok_payi)
    bildir("'Hüküm yok' örnekleri: " + ", ".join(f"{g} {a} → {b} (toplam {n})" for g, (a, b, n) in yok.items()))
    secilen = dengele(ornekler)
    bildir(f"{len(ornekler)} geçerli örnek, dengelenmiş {len(secilen)}: "
           + ", ".join(f"{g} {sum(1 for o in secilen if o['gorev'] == g)}" for g in sorted({o['gorev'] for o in secilen})))

    tok = belirtecleyici(hf_kimlik)

    def sablon(mesajlar):
        return tok.apply_chat_template(mesajlar, tokenize=False, add_generation_prompt=True, enable_thinking=False)

    def uzunluk(metin):
        return len(tok(metin, add_special_tokens=False)["input_ids"])

    bildir("İstem sonu (çalışırken llama-server'ın üreteceğiyle aynı olmalı): " + repr(sablon(secilen[0]["messages"])[-80:]))
    ciftler, atilan = egitim_metinleri(secilen, sablon, uzunluk, arg.en_cok_belirtec)
    bildir(f"{len(ciftler)} örnek eğitime giriyor, {atilan} örnek uzunluk sınırını aştı")
    veri_dosyasi = GECICI / "egitim_ciftleri.jsonl"
    veri_dosyasi.write_text("".join(json.dumps(c, ensure_ascii=False) + "\n" for c in ciftler), "utf-8")

    # Eğitim: iki kart varsa DDP; olmazsa tek kart. Dönüştürme ve sınav payı ayrılır.
    pay = min(arg.sinav_payi_saat * 3600, 0.4 * arg.sure_saat * 3600)
    egitim_bitis = bitis_duvar - pay
    uyarlayici, istatistik = GECICI / "lora", GECICI / "egitim_istatistik.json"
    kontrol_k = GECICI / "egitim"                      # kontrol noktaları (çökmede kaldığı yerden sürdürülür)
    shutil.rmtree(kontrol_k, ignore_errors=True)
    kart = gpu_sayisi()
    isinma = isinma_klasoru(arg.isinma, hf_kimlik, arg.lora_r) if arg.isinma else None
    if arg.isinma:
        bildir(f"Isınma: {arg.isinma} uyarlayıcısından sürülecek" if isinma
               else f"Isınma: {arg.isinma} uyarlayıcısı girdilerde yok; eğitim sıfırdan")
    # Deneme 1: bütün kartlar. Çökerse (ör. çok uzun bir örnekte bellek) son kontrol noktasından aynı kart sayısıyla
    # sürdürülür; kontrol noktası yoksa tek kartla baştan. Süre yetmezse son kontrol noktası kullanılır.
    n, surdur = kart, None
    for _deneme in range(3):
        shutil.rmtree(uyarlayici, ignore_errors=True)
        istatistik.unlink(missing_ok=True)
        if time.time() > egitim_bitis - 600:
            break
        # UNSLOTH_GC_KEEP_LAYERS=0: Unsloth'un Aralık 2026 sürümü gradyan kontrol noktalamasında bazı katmanların
        # etkinleşmelerini boş bellekte tutuyor (2.7 GB); 26 Aralık'ta T4'lerde iki kartta da tek kartta da bellek
        # taşmasıyla düştü. Eskisi gibi her katman yeniden hesaplanır.
        ortam = {**os.environ, "PYTORCH_CUDA_ALLOC_CONF": "expandable_segments:True",
                 "UNSLOTH_GC_KEEP_LAYERS": os.environ.get("UNSLOTH_GC_KEEP_LAYERS", "0")}
        ortam.pop("CUDA_VISIBLE_DEVICES", None)
        betik = [str(Path(__file__).resolve()), "ogren", "--model", hf_kimlik, "--veri", str(veri_dosyasi),
                 "--cikti", str(uyarlayici), "--istatistik", str(istatistik), "--bitis", str(egitim_bitis),
                 "--epoch", str(arg.epoch), "--ogrenme-hizi", str(arg.ogrenme_hizi), "--lora-r", str(arg.lora_r),
                 "--en-cok-belirtec", str(arg.en_cok_belirtec), "--dort-bit", arg.dort_bit,
                 "--ornek-sn", str(arg.ornek_sn), "--kontrol", str(kontrol_k)] + (["--surdur", str(surdur)] if surdur else []) \
            + (["--baslangic", str(isinma)] if isinma else [])
        if n > 1:
            komut = [sys.executable, "-m", "torch.distributed.run", "--standalone", f"--nproc_per_node={n}"] + betik
        else:
            ortam["CUDA_VISIBLE_DEVICES"] = "0"
            komut = [sys.executable] + betik
        bildir(f"Eğitim {n} kartta " + (f"{surdur.name} noktasından sürüyor" if surdur else "başlıyor"))
        r = subprocess.run(komut, env=ortam)
        if r.returncode == 0 and (uyarlayici / "adapter_config.json").is_file():
            break
        son = son_kontrol_noktasi(kontrol_k)
        bildir(f"Eğitim yarıda kaldı (çıkış {r.returncode}); son kontrol noktası: {son.name if son else 'yok'}")
        if son is not None:
            surdur = son
        else:
            n = 1
    if not (uyarlayici / "adapter_config.json").is_file():
        son = son_kontrol_noktasi(kontrol_k)
        if son is not None:                             # süre bitti: en son kontrol noktası model olur
            kontrol_noktasini_al(son, uyarlayici, istatistik, len(ciftler))
            bildir(f"Son kontrol noktası kullanılıyor: {son.name}")
    if not (uyarlayici / "adapter_config.json").is_file():
        raise SystemExit("Eğitim tamamlanamadı (uyarlayıcı yok)")
    ist = json.loads(istatistik.read_text("utf-8")) if istatistik.is_file() else {}
    kayiplar = ist.get("kayip", [])
    bildir(f"Eğitim bitti: {ist.get('adim', '?')} adım, {ist.get('kart', '?')} kart, "
           f"{ist.get('epoch', '?')} dönem, örnek başına {ist.get('ornek_sn', '?')} sn"
           + (f", kayıp {kayiplar[0]:.3f} → {kayiplar[-1]:.3f}" if kayiplar else ""))

    # GGUF'a dönüştürme
    # Saat-dakika eki: aynı gün iki eğitim biterse sonraki öncekinin sürümünü ve dosyasını ezmesin (26 Aralık'ta
    # ısınma eğitimi aynı günkü 20261226 sürümünün üstüne yazıldı). Ad sıralaması tarih sırasını korur.
    surum = arg.surum or datetime.now(timezone.utc).strftime("%Y%m%d-%H%M")
    kimlik = f"akilhocasi-{arg.ogrenci.lower()}-{surum}"
    model_k = CALISMA / MODEL_ADI
    model_k.mkdir(parents=True, exist_ok=True)
    hedef = model_k / f"{kimlik}.gguf"
    bin_k = llama_hazirla(gpu=True)
    birlesik = GECICI / "birlesik"
    temiz_birlestir(uyarlayici, hf_kimlik, birlesik)
    kaynak_llama = donusturucu_hazirla(bin_k)
    sh(f"{sys.executable} -m pip install -q {kaynak_llama / 'gguf-py'} sentencepiece protobuf")
    f16 = GECICI / f"{kimlik}-f16.gguf"
    sh(f"{sys.executable} {kaynak_llama / 'convert_hf_to_gguf.py'} {birlesik} --outtype f16 --outfile {f16}")
    sh(f"{bin_k / 'llama-quantize'} {f16} {hedef} Q4_K_M", env=llama_ortami(bin_k))
    f16.unlink(missing_ok=True)
    shutil.rmtree(birlesik, ignore_errors=True)
    shutil.copytree(uyarlayici, model_k / "lora", dirs_exist_ok=True)   # sonraki turlar isterse buradan sürdürebilir
    (model_k / "egitim_ozeti.json").write_text(json.dumps(          # sınav ayrı defterde yinelenirse diye
        {**ist, "ornek": len(ciftler), "kimlik": kimlik, "surum": surum, "sure_dk": round((time.monotonic() - bas) / 60),
         "isinma": arg.isinma if isinma else ""},
        ensure_ascii=False), "utf-8")
    bildir(f"GGUF: {hedef.name} ({hedef.stat().st_size / 1e9:.2f} GB)")

    # Sınav: temel model ile eğitilen model, eğitimde hiç görülmemiş sorularda, programın karnesiyle
    sinav_bitis = time.monotonic() + max(600.0, bitis_duvar - time.time() - 15 * 60)
    # Kıyas modeli: yayımlanmış ve kapıyı geçmiş önceki eğitilmiş model varsa o (yeni model ondan iyi olmalı),
    # yoksa katalogdaki temel model. Her yeni tur tabandan, birikmiş bütün veriyle yeniden eğitilir.
    kiyas_yolu, kiyas_adi = onceki_egitilmis(arg.ogrenci, haric=kimlik)
    if kiyas_yolu is None:
        kiyas_yolu, kiyas_adi = katalog_modeli(katalog_kimlik), katalog_kimlik
    bildir(f"Kıyas modeli: {kiyas_adi}")
    sinav_ve_bilgi(veri_k, bin_k, kiyas_yolu, kiyas_adi, hedef, arg, katalog_kimlik, bellek,
                   {**ist, "ornek": len(ciftler), "sure_dk": round((time.monotonic() - bas) / 60)}, secilen, sinav_bitis)


def sinav_ve_bilgi(veri_k: Path, bin_k: Path, kiyas_yolu: Path, kiyas_adi: str, hedef: Path, arg, katalog_kimlik: str,
                   bellek: float, ist: dict, secilen: list[dict], sinav_bitis: float) -> None:
    """Sınav (açamayan derleme yenilenir), yan bilgi dosyası ve rapor. Sınav yapılamazsa model yine yazılır
    (kapı kapalı, gerekçesiyle) — emek kaybolmaz."""
    try:
        bin_k = llama_dogrula(bin_k, [kiyas_yolu, hedef])
        karne_temel, karne_yeni, kapi_sonucu = sina(veri_k, bin_k, kiyas_yolu, hedef, arg.sinav, sinav_bitis)
    except (Exception, SystemExit) as e:  # noqa: BLE001
        bildir(f"Sınav yapılamadı: {type(e).__name__}: {str(e)[:300]}")
        karne_temel, karne_yeni, kapi_sonucu = {}, {}, (False, f"Sınav yapılamadı: {str(e)[:200]}")
    if kapi_sonucu[0] and kiyas_adi == katalog_kimlik and YAYIMLI.get(arg.ogrenci) not in (None, hedef.stem):
        # 19 Aralık: kıyas modeli bulunamayınca eğitilmemiş temel modelle ölçüldü ve daha iyi olmayan model yayımlandı
        kapi_sonucu = (False, "Yayımlı modelle kıyaslanamadı (yalnız eğitilmemiş temel modelle ölçüldü); sınav yinelenmeli")
    kimlik, model_k = hedef.stem, hedef.parent
    surum = kimlik.split(f"akilhocasi-{arg.ogrenci.lower()}-", 1)[-1]        # "20270102-1130" bütünüyle
    kayiplar = ist.get("kayip", [])
    bilgi = {
        "kimlik": kimlik, "ad": f"Akıl Hocası {arg.ogrenci} (Kaggle eğitimli, {surum})", "tur": "sohbet",
        "baglam": 8192, "dusunme": False, "temel": katalog_kimlik, "en_az_bellek_gb": bellek,
        "oncelik": 80 if kapi_sonucu[0] else 0, "dosya": hedef.name, "kiyas": kiyas_adi,
        "egitim": {"tarih": datetime.now().isoformat(timespec="seconds"), "ornek": ist.get("ornek", 0),
                   "adim": ist.get("adim", 0), "dongu": ist.get("epoch"), "kart": ist.get("kart"),
                   "kayip": [round(kayiplar[0], 3), round(kayiplar[-1], 3)] if kayiplar else [],
                   "karne_temel": karne_temel, "karne_yeni": karne_yeni, "kapi": kapi_sonucu[0],
                   "gerekce": kapi_sonucu[1], "program": _surum(), "sure_dk": ist.get("sure_dk")}}
    if getattr(arg, "teshis", False):
        bilgi["teshis"] = True                          # iş akışı bu sonuçla sürümü yeniden yayımlamaz
    (model_k / f"{kimlik}.json").write_text(json.dumps(bilgi, ensure_ascii=False, indent=1), "utf-8")
    rapor_yaz(model_k / "EGITIM_RAPORU.md", bilgi, secilen)
    bildir(("Gelişim kapısı GEÇİLDİ" if kapi_sonucu[0] else "Gelişim kapısı geçilemedi") + f": {kapi_sonucu[1]}")
    bildir(f"Çıktı: {model_k} (Output sekmesinden indirip Zekâ › Eğitilmiş modeli ekle ile yükleyin)")


def sinav(arg) -> None:
    """Yalnız sınav: eğitim defterinin çıktısındaki modeli (GGUF) veri turunun görülmemiş sorularında sınar,
    yan bilgi dosyasını ve raporu yazar. Eğitim bitip sınav yarıda kaldığında kullanılır (eğitim yinelenmez)."""
    from akil_hocasi.yz.damitma import dengele, ornekleri_oku
    if arg.yalniz_tarama:
        return tarama_testi(arg)
    bas = time.monotonic()
    bitis = bas + arg.sure_saat * 3600 - 10 * 60
    veri_k = GECICI / "veri"
    shutil.rmtree(veri_k, ignore_errors=True)
    birlestir(_veri_klasorleri(), veri_k)
    ISLEMCI["aktif"] = bool(arg.islemci)
    adaylar = [p for p in girdide_bul("akilhocasi-*.gguf") if "mmproj" not in p.name
               and (not arg.model_adi or p.stem == arg.model_adi)]
    if not adaylar:
        raise SystemExit(f"Girdilerde eğitilmiş model yok ({arg.model_adi or 'akilhocasi-*.gguf'})")
    kaynak = max(adaylar, key=lambda p: p.stem)                     # ad tarih taşır: en yeni
    model_k = CALISMA / MODEL_ADI
    model_k.mkdir(parents=True, exist_ok=True)
    hedef = model_k / kaynak.name
    shutil.copy2(kaynak, hedef)
    if (kaynak.parent / "lora").is_dir():
        shutil.copytree(kaynak.parent / "lora", model_k / "lora", dirs_exist_ok=True)
    ozet = next((o for o in (kaynak.parent / "egitim_ozeti.json", kaynak.with_name(kaynak.stem + ".ozet.json"),
                             KOK / "kaggle" / "egitim_ozetleri" / f"{kaynak.stem}.json") if o.is_file()), None)
    ist = json.loads(ozet.read_text("utf-8")) if ozet else json.loads(arg.egitim_ozeti or "{}")
    bildir(f"Sınanacak model: {kaynak.name} ({hedef.stat().st_size / 1e9:.2f} GB); eğitim: {ist}")
    hf_kimlik, katalog_kimlik, bellek = OGRENCILER[arg.ogrenci]
    secilen = dengele(ornekleri_oku([veri_k / "ornekler.jsonl"]))
    bin_k = llama_hazirla(gpu=not ISLEMCI["aktif"])
    if ISLEMCI["aktif"]:
        bildir(f"Sınav işlemcide: {os.cpu_count()} çekirdek, model başına {max(1, (os.cpu_count() or 4) // 2)}")
    kiyas_yolu, kiyas_adi = onceki_egitilmis(arg.ogrenci, haric=hedef.stem)
    if kiyas_yolu is None:
        kiyas_yolu, kiyas_adi = katalog_modeli(katalog_kimlik), katalog_kimlik
    bildir(f"Kıyas modeli: {kiyas_adi}" + (" (teşhis sınavı: sürüm yeniden yayımlanmaz)" if arg.teshis else ""))
    sinav_ve_bilgi(veri_k, bin_k, kiyas_yolu, kiyas_adi, hedef, arg, katalog_kimlik, bellek, ist, secilen, bitis)


def isinma_yukle(model, klasor: Path, sira: int, ana: bool) -> int:
    """Önceki modelin LoRA ağırlıklarını yeni uyarlayıcıya yükler (ısınma). Anahtarlar uymazsa hiçbir şey
    yüklenmez ve eğitim sıfırdan sürer (bildirilir). Yüklenen ağırlık sayısını döndürür."""
    try:
        from peft import set_peft_model_state_dict
        from safetensors.torch import load_file
        agirlik = load_file(str(klasor / "adapter_model.safetensors"), device=f"cuda:{sira}")
        sonuc = set_peft_model_state_dict(model, agirlik)
        beklenmeyen = list(getattr(sonuc, "unexpected_keys", []) or [])
        yuklenen = len(agirlik) - len(beklenmeyen)
        if ana:
            bildir(f"Isınma: {klasor.name} uyarlayıcısından {yuklenen}/{len(agirlik)} ağırlık yüklendi")
        if yuklenen < len(agirlik) // 2:
            raise RuntimeError(f"anahtarlar uymuyor ({len(beklenmeyen)} beklenmeyen)")
        return yuklenen
    except Exception as e:  # noqa: BLE001 - ısınma yoksa eğitim sıfırdan sürer
        if ana:
            bildir(f"Isınma yapılamadı, eğitim sıfırdan: {e}")
        return 0


def isinma_klasoru(model_adi: str, ogrenci_hf: str, lora_r: int) -> Path | None:
    """Paylaşılmış model veri setindeki önceki modelin uyarlayıcısı (lora__* dosyaları) → yerel klasör.
    Model adı, taban model ve LoRA boyu uymalı; yoksa None (eğitim sıfırdan)."""
    for yapilandirma in girdide_bul("lora__adapter_config.json"):
        d = yapilandirma.parent
        if model_adi and not (d / f"{model_adi}.gguf").is_file():
            continue
        try:
            ayar = json.loads(yapilandirma.read_text("utf-8"))
        except (OSError, ValueError):
            continue
        taban = str(ayar.get("base_model_name_or_path", ""))
        if int(ayar.get("r", 0)) != lora_r or (taban and ogrenci_hf.split("/")[-1].lower() not in taban.lower()):
            bildir(f"Isınma uyarlayıcısı uymuyor (r={ayar.get('r')}, taban={taban}); eğitim sıfırdan")
            return None
        hedef = GECICI / "isinma" / (model_adi or "onceki")
        shutil.rmtree(hedef, ignore_errors=True)
        hedef.mkdir(parents=True)
        for f in d.glob("lora__*"):
            shutil.copy2(f, hedef / f.name[len("lora__"):])
        return hedef
    return None


def son_kontrol_noktasi(klasor: Path) -> Path | None:
    noktalar = [p for p in klasor.glob("checkpoint-*") if (p / "adapter_config.json").is_file()]
    return max(noktalar, key=lambda p: int(p.name.split("-")[-1]), default=None)


def kontrol_noktasini_al(nokta: Path, uyarlayici: Path, istatistik: Path, ornek: int) -> None:
    """Kontrol noktasındaki uyarlayıcıyı ve eğitim durumunu (adım, kayıplar) eğitim sonucu olarak yazar."""
    shutil.rmtree(uyarlayici, ignore_errors=True)
    uyarlayici.mkdir(parents=True)
    for f in nokta.iterdir():
        if f.name.startswith("adapter_") or f.name in ("tokenizer.json", "tokenizer_config.json", "chat_template.jinja",
                                                         "special_tokens_map.json", "vocab.json", "merges.txt"):
            shutil.copy2(f, uyarlayici / f.name)
    durum = json.loads((nokta / "trainer_state.json").read_text("utf-8")) if (nokta / "trainer_state.json").is_file() else {}
    kayiplar = [x["loss"] for x in durum.get("log_history", []) if "loss" in x]
    istatistik.write_text(json.dumps({"adim": durum.get("global_step", 0), "kayip": kayiplar,
                                      "epoch": round(float(durum.get("epoch", 0) or 0), 2), "kart": "?",
                                      "ornek_sn": "?", "kontrol_noktasi": nokta.name}, ensure_ascii=False), "utf-8")


def belirtecleyici(hf_kimlik: str):
    """Yalnız metin belirteçleyicisi (model yüklenmez; ana süreç kartı boş bırakır)."""
    from transformers import AutoProcessor, AutoTokenizer
    try:
        return AutoTokenizer.from_pretrained(hf_kimlik)
    except Exception:  # noqa: BLE001
        p = AutoProcessor.from_pretrained(hf_kimlik)
        return getattr(p, "tokenizer", p)


def llama_ortami(bin_k: Path) -> dict:
    """llama.cpp araçları için ortam: derleme kütüphaneleri öne eklenir, mevcut yol (CUDA sürücüsü) korunur."""
    return {**os.environ, "LD_LIBRARY_PATH": f"{bin_k}:{os.environ.get('LD_LIBRARY_PATH', '')}"}


def ogren(arg) -> None:
    """Eğitim süreci (torchrun ile her kartta bir tane). 4 bit taban + LoRA; süre dolunca bütün süreçler aynı adımda
    durur; 0. süreç uyarlayıcıyı ve istatistiği kaydeder."""
    os.environ.setdefault("UNSLOTH_GC_KEEP_LAYERS", "0")   # unsloth yüklenmeden önce (bkz. egit)
    import torch
    import torch.distributed as dist
    from unsloth import FastLanguageModel  # noqa: I001 - unsloth, transformers'tan önce yüklenmeli
    from transformers import DataCollatorForSeq2Seq, Trainer, TrainerCallback, TrainingArguments
    from datasets import Dataset
    sira, dunya = int(os.environ.get("LOCAL_RANK", 0)), int(os.environ.get("WORLD_SIZE", 1))
    if dunya > 1:
        torch.cuda.set_device(sira)
    ana = int(os.environ.get("RANK", 0)) == 0
    kart_gb = torch.cuda.get_device_properties(0).total_memory / 2**30
    dort_bit = arg.dort_bit == "evet" or (arg.dort_bit == "oto" and kart_gb < 20)
    if ana:
        bildir(f"Eğitim kipi: {'4 bit taban (QLoRA)' if dort_bit else '16 bit taban (LoRA)'}; {dunya} kart, {kart_gb:.1f} GB")
    ek = {"device_map": {"": f"cuda:{sira}"}} if dunya > 1 else {}
    if arg.hesap == "fp32" and torch.cuda.get_device_capability(sira)[0] < 8:
        ek["dtype"] = torch.float32
    model, tokenizer = FastLanguageModel.from_pretrained(model_name=arg.model, max_seq_length=arg.en_cok_belirtec,
                                                         load_in_4bit=dort_bit, load_in_16bit=not dort_bit,
                                                         full_finetuning=False, **ek)
    tok = getattr(tokenizer, "tokenizer", tokenizer)
    ciftler = [json.loads(s) for s in Path(arg.veri).read_text("utf-8").splitlines() if s.strip()]

    def kodla(c):
        p = tok(c["prompt"], add_special_tokens=False)["input_ids"]
        t = tok(c["completion"] + "<|im_end|>", add_special_tokens=False)["input_ids"]
        return {"input_ids": p + t, "attention_mask": [1] * (len(p) + len(t)), "labels": [-100] * len(p) + t}

    veri_seti = Dataset.from_list([{"prompt": c["prompt"], "completion": c["completion"]} for c in ciftler])
    veri_seti = veri_seti.map(kodla, remove_columns=["prompt", "completion"])
    model = FastLanguageModel.get_peft_model(
        model, r=arg.lora_r, lora_alpha=arg.lora_r, lora_dropout=0, bias="none", random_state=3407,
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        use_gradient_checkpointing="unsloth")
    if arg.baslangic and not arg.surdur:
        isinma_yukle(model, Path(arg.baslangic), sira, ana)

    # Dönem sayısı süreye sığdırılır (kosinüs takvimi tamamlansın): örnek başına süre denemeden ölçüldü.
    # Sürdürmede ilk denemenin takvimi korunur (kontrol noktasına kaydedilmiş).
    # Isınmada (önceki modelin uyarlayıcısından sürme) karıştırma tohumu değişir: bir oturum verinin ~2/3'ünü
    # görebiliyor, aynı tohumla önceki modelin gördüğü örnekler yinelenirdi.
    takvim = Path(arg.kontrol) / "takvim.json"
    if arg.surdur and takvim.is_file():
        kayitli = json.loads(takvim.read_text("utf-8"))
        donem, tohum = kayitli["donem"], kayitli.get("tohum", 3407)
        kalan = max(600.0, arg.bitis - time.time())
    else:
        kalan = max(600.0, arg.bitis - time.time())
        sigan = kalan / max(1.0, len(veri_seti) * arg.ornek_sn / dunya)
        donem = round(min(arg.epoch, max(0.3, 0.9 * sigan)), 2)
        tohum = int(time.strftime("%Y%m%d")) % 100003 if arg.baslangic else 3407
        if ana:
            Path(arg.kontrol).mkdir(parents=True, exist_ok=True)
            takvim.write_text(json.dumps({"donem": donem, "tohum": tohum}), "utf-8")
    birikim = max(1, 8 // dunya)
    toplam_adim = max(1, int(len(veri_seti) * donem / (birikim * dunya)))
    if ana:
        bildir(f"{len(veri_seti)} örnek, {donem} dönem ({toplam_adim} adım, etkin parti {birikim * dunya}); "
               f"kalan süre {kalan / 3600:.1f} saat")

    class SureSiniri(TrainerCallback):
        def on_step_end(self, args, state, control, **kw):
            dur = torch.tensor([1.0 if time.time() > arg.bitis else 0.0], device=f"cuda:{sira}")
            if dunya > 1:
                dist.all_reduce(dur, op=dist.ReduceOp.MAX)          # bütün süreçler aynı adımda dursun
            if dur.item() > 0:
                if ana:
                    bildir("Süre bütçesi doldu; eğitim burada tamamlanıyor")
                control.should_training_stop = True
            return control

    bf16 = torch.cuda.get_device_capability(sira)[0] >= 8      # T4 (7.5): bf16 yok; Unsloth qwen3_5'i fp32 hesaplar
    ayar = TrainingArguments(                         # kontrol noktası: çökmede emek kaybolmasın
        output_dir=arg.kontrol, per_device_train_batch_size=1, gradient_accumulation_steps=birikim,
        num_train_epochs=donem, learning_rate=arg.ogrenme_hizi, warmup_steps=max(1, int(0.03 * toplam_adim)),
        lr_scheduler_type="cosine", logging_steps=5, save_strategy="steps", save_steps=max(10, toplam_adim // 10),
        save_total_limit=2, report_to="none", optim="adamw_8bit",
        weight_decay=0.01, bf16=bf16, fp16=False, seed=tohum, remove_unused_columns=False,
        ddp_find_unused_parameters=False if dunya > 1 else None)
    egitici = Trainer(model=model, args=ayar, train_dataset=veri_seti,
                      data_collator=DataCollatorForSeq2Seq(tok, padding=True, label_pad_token_id=-100),
                      callbacks=[SureSiniri()])
    bas = time.time()
    sonuc = egitici.train(resume_from_checkpoint=arg.surdur or None)
    if ana:
        kayiplar = [x["loss"] for x in egitici.state.log_history if "loss" in x]
        gecen = time.time() - bas
        islenen = sonuc.global_step * birikim * dunya
        model.save_pretrained(arg.cikti)
        tokenizer.save_pretrained(arg.cikti)
        Path(arg.istatistik).write_text(json.dumps({
            "adim": sonuc.global_step, "kayip": kayiplar, "kart": dunya, "epoch": round(islenen / len(veri_seti), 2),
            "ornek_sn": round(gecen * dunya / max(1, islenen), 1)}, ensure_ascii=False), "utf-8")
        bildir(f"Uyarlayıcı kaydedildi: {sonuc.global_step} adım, {gecen / 60:.0f} dk")
    if dunya > 1:
        dist.barrier()
        dist.destroy_process_group()


def temiz_birlestir(uyarlayici: Path, hf_kimlik: str, hedef: Path) -> None:
    """LoRA'yı asıl (16 bit) tabana CPU'da birleştirir: 4 bit eğitimin nicemleme hatası modele işlenmez. Olmazsa
    Unsloth ile uyarlayıcıdan birleştirilir."""
    import torch
    import transformers
    from peft import PeftModel
    taban = None
    for sinif in ("AutoModelForImageTextToText", "AutoModelForCausalLM"):
        try:
            taban = getattr(transformers, sinif).from_pretrained(hf_kimlik, dtype=torch.bfloat16, device_map="cpu",
                                                                 low_cpu_mem_usage=True)
            break
        except Exception as e:  # noqa: BLE001
            bildir(f"Taban {sinif} ile yüklenemedi: {type(e).__name__}: {str(e)[:200]}")
    try:
        if taban is None:
            raise RuntimeError("taban model yüklenemedi")
        birlesik = PeftModel.from_pretrained(taban, str(uyarlayici)).merge_and_unload()
        hedef.mkdir(parents=True, exist_ok=True)
        birlesik.save_pretrained(str(hedef), safe_serialization=True)
        kaydedildi = False
        for kaynak in (str(uyarlayici), hf_kimlik):          # kontrol noktasında belirteçleyici olmayabilir
            for sinif in ("AutoProcessor", "AutoTokenizer"):
                try:
                    getattr(transformers, sinif).from_pretrained(kaynak).save_pretrained(str(hedef))
                    kaydedildi = True
                    break
                except Exception:  # noqa: BLE001
                    continue
            if kaydedildi:
                break
        bildir("LoRA asıl 16 bit tabana CPU'da birleştirildi")
        del birlesik, taban
    except Exception as e:  # noqa: BLE001
        bildir(f"Temiz birleştirme olmadı ({type(e).__name__}: {str(e)[:200]}); Unsloth birleştirmesi kullanılıyor")
        shutil.rmtree(hedef, ignore_errors=True)
        from unsloth import FastLanguageModel
        model, tokenizer = FastLanguageModel.from_pretrained(model_name=str(uyarlayici), load_in_4bit=False,
                                                             load_in_16bit=True)
        model.save_pretrained_merged(str(hedef), tokenizer, save_method="merged_16bit")


def gpu_sayisi() -> int:
    try:
        c = subprocess.run(["nvidia-smi", "-L"], capture_output=True, text=True, timeout=30)
        return max(1, sum(1 for s in c.stdout.splitlines() if s.startswith("GPU")))
    except (OSError, subprocess.SubprocessError):
        return 1


def kullanici_sorulari() -> list[dict]:
    yol = KOK / "kaggle" / "kullanici_sorulari.json"
    return json.loads(yol.read_text("utf-8")) if yol.is_file() else []


def sinav_sorulari(veri_k: Path, sinir: int) -> list[dict]:
    """Görülmemiş sınav soruları: gerçek (kurum görüşleri), kılavuz, sentetik; g,g,k,s dönüşümlü sıra."""
    from akil_hocasi.library.db import Kutuphane
    if not (veri_k / "gercek_sinav.jsonl").is_file() and (veri_k / "gorusler.jsonl").is_file():
        # veri turunda görüşler kütüphaneye bağlanamadıysa (ör. eski sürüm hatası) sınavda yeniden bağlanır;
        # öğretmen olmadığından kurumun kendi sorusu kullanılır, varyasyon üretilmez
        from akil_hocasi.ogrenme.gorus import dogrudan_sinav_sorulari, gorusten_sinav_ogesi
        kg = Kutuphane(veri_k / "kutuphane.db")
        gorusler = {}
        for s in (veri_k / "gorusler.jsonl").read_text("utf-8").splitlines():
            if s.strip():
                g = json.loads(s)
                gorusler[g["id"]] = g
        ogeler = [o for g in gorusler.values() if (o := gorusten_sinav_ogesi(kg, g))]
        gs = dogrudan_sinav_sorulari(ogeler)
        kg.kapat()
        (veri_k / "gercek_sinav.jsonl").write_text("".join(json.dumps(x, ensure_ascii=False) + "\n" for x in gs),
                                                   "utf-8")
        bildir(f"Görüş yazısı: {len(gorusler)} görüşten {len(ogeler)} tanesi kütüphaneye bağlandı → {len(gs)} gerçek "
               "sınav sorusu (kurumun kendi sorusu)")
    sorular = []
    for ad, tur in (("gercek_sinav.jsonl", None), ("sinav.jsonl", "sentetik")):   # önce gerçek sorular
        if (veri_k / ad).is_file():
            for satir in (veri_k / ad).read_text("utf-8").splitlines():
                try:
                    x = json.loads(satir)
                    t = tur or x.get("tur", "gercek")
                    if str(x.get("id", "")).startswith("klv-"):
                        t = "kilavuz"                  # sistem kullanımı (kılavuz başlığı/iletisinden)
                    sorular.append({"soru": x["soru"], "beklenen_dayanak": x.get("beklenen_dayanak", []), "tur": t,
                                    "id": str(x.get("id", ""))})
                except (ValueError, KeyError):
                    continue
    # Personelin gerçek soruları (yalnız sınav; eğitime girmez). Dayanağı belli olanlar ölçülür.
    kul = [x for x in kullanici_sorulari() if x["beklenen_dayanak"]]
    if (veri_k / "kutuphane.db").is_file():               # dayanağı bu turun kütüphanesinde olmayan soru ölçüm değildir
        kk = Kutuphane(veri_k / "kutuphane.db")
        var = {r[0] for r in kk.db.execute("SELECT b.kimlik || '/' || m.madde_no FROM maddeler m JOIN belgeler b"
                                           " ON b.id=m.belge_id WHERE m.yururluk_bitis IS NULL")}
        kk.kapat()
        belgeler = {v.partition("/")[0] for v in var}
        once = len(kul)
        kul = [x for x in kul if any(d in var or ("/" not in d and d in belgeler) for d in x["beklenen_dayanak"])]
        if once > len(kul):
            bildir(f"Dayanağı bu kütüphanede bulunmayan {once - len(kul)} personel sorusu sınava alınmadı")
    sorular = [{"soru": x["soru"], "beklenen_dayanak": x["beklenen_dayanak"], "tur": "personel", "id": x["id"]}
               for x in kul] + sorular
    from akil_hocasi.yz.oz_gelisim import belirsiz_gonderme
    once = len(sorular)
    sorular = [s for s in sorular if s["tur"] != "sentetik" or not belirsiz_gonderme(s["soru"])]
    if once > len(sorular):
        bildir(f"Hangi belgeyi kastettiği belli olmayan {once - len(sorular)} sentetik soru sınavdan çıkarıldı")
    # sıra: gerçek (forum), personel, kılavuz, sentetik dönüşümlü; süre erken bitse de her türden soru sınanmış olur.
    # Personel soruları konu konu geldiğinden kimlik özetiyle karıştırılır (hep aynı sıra).
    import hashlib
    gruplar = {"g": [s for s in sorular if s["tur"] not in ("sentetik", "kilavuz", "personel")],
               "p": sorted((s for s in sorular if s["tur"] == "personel"),
                           key=lambda s: hashlib.sha256(s["id"].encode("utf-8")).hexdigest()),
               "k": [s for s in sorular if s["tur"] == "kilavuz"],
               "s": [s for s in sorular if s["tur"] == "sentetik"]}
    sirali = []
    while len(sirali) < sinir and any(gruplar.values()):
        for g in ("g", "p" if gruplar["p"] else "g", "k", "s"):
            if gruplar[g] and len(sirali) < sinir:
                sirali.append(gruplar[g].pop(0))
    return sirali


def _yari(kimlik: str) -> str:
    """Soru kimliğinin özetiyle sabit ikiye bölme: 'ayar' (ıskalarına bakılır) ya da 'kontrol' (bakılmaz)."""
    import hashlib
    return "ayar" if hashlib.sha256(kimlik.encode("utf-8")).digest()[0] % 2 == 0 else "kontrol"


def tarama_testi(arg) -> None:
    """Hızlı tarama testi (işlemci, dil modeli yok, ~30 dk): bütün sınav sorularında beklenen dayanak aday havuzunda
    ve modele sunulan kaynaklarda mı? Sorular kimliklerinin özetiyle ikiye ayrılır: yalnız 'ayar' yarısının
    ıskaları günlüğe yazılır (düzeltme buna göre yapılır), 'kontrol' yarısı yalnız sayı olarak raporlanır; böylece
    düzeltmenin sınav sorularına göre ayar değil genel iyileşme olduğu görülür. Not: soru çözümlemesi dil modeli
    olmadan (kural tabanlı) yapılır; gerçek sınavdaki alt sorular ve terimler eksik kalır."""
    from akil_hocasi.library.db import Kutuphane
    bas = time.monotonic()
    veri_k = GECICI / "veri"
    shutil.rmtree(veri_k, ignore_errors=True)
    birlestir(_veri_klasorleri(), veri_k)
    ISLEMCI["aktif"] = True
    sorular = [s for s in sinav_sorulari(veri_k, 100000) if s["beklenen_dayanak"]]
    bin_k = llama_hazirla(gpu=False)
    k = Kutuphane(veri_k / "kutuphane.db")
    anlam, sa = None, None
    try:
        anlam, sa = anlam_kur(k, bin_k)
    except Exception as e:  # noqa: BLE001
        bildir(f"Anlam araması olmadan ölçülüyor ({e})")
    hat = servisler(k, anlam).hat
    import traceback
    for x in [s for s in sorular if s["tur"] == "kilavuz"][:1]:          # kılavuz yolu sessizce düşmesin
        try:
            from akil_hocasi.rehber import kullanim_sorusu_mu
            sis, kalip = kullanim_sorusu_mu(x["soru"])
            b = hat.rehber.baslik_eslesenleri(x["soru"], sis.kimlik if sis else None)
            a = hat.rehber.ara(x["soru"], sis.kimlik if sis else None, limit=4)
            bildir(f"Kılavuz yolu sınaması: sistem={sis.kimlik if sis else None} kalıp={kalip} başlık={len(b)} "
                   f"arama={len(a)}")
        except Exception:  # noqa: BLE001
            bildir("Kılavuz yolu HATA: " + traceback.format_exc().replace("\n", " | ")[-1500:])
    n = k.db.execute("SELECT SUM(mulga), SUM(length(metin)>1500), SUM(length(metin)>2400), COUNT(*) FROM maddeler"
                     " WHERE yururluk_bitis IS NULL").fetchone()
    bildir(f"Kütüphane: {n[3]} madde, mülga {n[0]}, 1500 karakterden uzun {n[1]}, 2400'den uzun {n[2]}")
    if getattr(arg, "siralama", False):
        try:
            return siralama_denemesi(hat, sorular, bin_k, bas + arg.sure_saat * 3600)
        finally:
            if sa is not None:
                sa.durdur()
            k.kapat()
    if getattr(arg, "deneme", False):
        try:
            return tarama_denemeleri(hat, anlam, sorular)
        finally:
            if sa is not None:
                sa.durdur()
            k.kapat()
    for d in sorted({d for x in kullanici_sorulari() for d in x["beklenen_dayanak"]}):   # eşleme denetimi
        belge, _, no = d.partition("/")
        m = k.db.execute("SELECT m.metin FROM maddeler m JOIN belgeler b ON b.id=m.belge_id WHERE b.kimlik=? "
                         "AND (?='' OR m.madde_no=?) AND m.yururluk_bitis IS NULL LIMIT 1", (belge, no, no)).fetchone()
        bildir(f"DAYANAK {d}: " + (" ".join(m[0].split())[:140] if m else "KÜTÜPHANEDE YOK"))
    for x in kullanici_sorulari():                 # hangi kaynaklar bulunuyor? (eksik mevzuat böyle görülür)
        c = hat.cevapla(x["soru"], "derin", kayit=False, yalniz_tarama=True)
        if x.get("sistem"):                        # ekran sorusu: doğru sistemin kılavuzu modele sunuldu mu?
            var = any(d.startswith(f"KLV:{x['sistem']}:") for d in c.tarama.get("sunulan", []))
            bildir(f"PERSONEL {x['id']} sistem={x['sistem']} kılavuz={'var' if var else 'YOK'} "
                   f"kaynak={','.join(c.tarama.get('sunulan', []))[:170]} | {x['soru'][:80]}")
            continue
        bildir(f"PERSONEL {x['id']} beklenen={','.join(x['beklenen_dayanak']) or '?'} "
               f"sıra={_sira(c.tarama.get('sunulan', []), x['beklenen_dayanak'])} "
               f"kaynak={','.join(c.tarama.get('sunulan', []))[:170]} | {x['soru'][:80]}")
    kayitlar, toplam = [], {}
    alinti = {"n": 0, "ilk kaynak": 0, "soruyu en çok karşılayan": 0}
    try:
        for x in sorular:
            try:
                c = hat.cevapla(x["soru"], "derin", kayit=False, yalniz_tarama=True)
                h = _sira(c.tarama.get("havuz", []), x["beklenen_dayanak"])
                su = _sira(c.tarama.get("sunulan", []), x["beklenen_dayanak"])
                if c.kaynaklar and hat._dogrudan_mi(x["soru"], {q.pasaj.madde_id: q.pasaj for q in c.kaynaklar}):
                    from akil_hocasi.answer.hat import _kapsama      # model yokken alıntılanacak kaynağın seçimi
                    eniyi = max(c.kaynaklar, key=lambda q: _kapsama(x["soru"], q.pasaj.baslik + " " + q.pasaj.metin))
                    alinti["n"] += 1
                    alinti["ilk kaynak"] += su == 1
                    alinti["soruyu en çok karşılayan"] += bool(
                        _sira([f"{eniyi.pasaj.belge_kimlik}/{eniyi.pasaj.madde_no}"], x["beklenen_dayanak"]))
            except Exception as e:  # noqa: BLE001 - bir soru testi durdurmaz
                bildir(f"Tarama hatası ({x['id']}): {e}")
                h, su, c = 0, 0, None
            yari, grup = _yari(x["id"] or x["soru"][:80]), x["tur"] if x["tur"] in ("kilavuz", "sentetik") else "gercek"
            basliklar = []                              # ıskada beklenen maddenin başlığı ve anlam sırası (teşhis)
            if not su and yari == "ayar":
                anlam_sira = {}
                try:
                    anlam_sira = {mid: i for i, (mid, _) in enumerate(anlam.ara(x["soru"], 100), 1)} if anlam else {}
                except Exception:  # noqa: BLE001
                    pass
                for d in x["beklenen_dayanak"][:2]:
                    belge, _, no = d.rpartition("/")
                    m = k.madde_getir(belge, no) if belge and no else None
                    basliklar.append(f"{d}: {(m.baslik if m else '?')[:40]} (anlam "
                                     f"{anlam_sira.get(m.madde_id, '>100') if m else '?'})")
            kayitlar.append({"id": x["id"], "tur": grup, "yari": yari, "beklenen": x["beklenen_dayanak"],
                             "havuz_sira": h, "sunulan_sira": su, "soru": x["soru"][:400],
                             "sunulan": (c.tarama.get("sunulan", []) if c else [])[:8],
                             "havuz": (c.tarama.get("havuz", []) if c else [])[:12], "basliklar": basliklar})
            for anahtar in (yari, f"{yari}:{grup}"):
                t = toplam.setdefault(anahtar, {"n": 0, "sunulan": 0, "havuz": 0, "ilk": 0})
                t["n"] += 1
                t["sunulan"] += bool(su)
                t["havuz"] += bool(h)
                t["ilk"] += su == 1
    finally:
        if sa is not None:
            sa.durdur()
        k.kapat()
    model_k = CALISMA / MODEL_ADI
    model_k.mkdir(parents=True, exist_ok=True)
    (model_k / "tarama_testi.jsonl").write_text(
        "".join(json.dumps(r, ensure_ascii=False) + "\n" for r in kayitlar), "utf-8")
    (model_k / "tarama_testi.json").write_text(json.dumps(toplam, ensure_ascii=False, indent=1), "utf-8")
    bildir(f"TARAMA TESTİ: {len(kayitlar)} soru, {(time.monotonic() - bas) / 60:.0f} dk "
           "(sunulan = doğru kaynak modele sunulan ilk n'de; havuz = aday havuzunda; ilk = birinci kaynak)")
    bildir(f"Alıntı kaynağı seçimi (doğru olan): {alinti}")
    for anahtar in sorted(toplam):
        t = toplam[anahtar]
        bildir(f"  {anahtar}: {t['n']} soru — sunulan %{round(100 * t['sunulan'] / t['n'])}, "
               f"havuz %{round(100 * t['havuz'] / t['n'])}, ilk %{round(100 * t['ilk'] / t['n'])}")
    (model_k / "EGITIM_RAPORU.md").write_text(
        "# Hızlı tarama testi\n\n" + "\n".join(
            f"- {a}: {t['n']} soru — sunulan %{round(100 * t['sunulan'] / t['n'])}, havuz "
            f"%{round(100 * t['havuz'] / t['n'])}, ilk %{round(100 * t['ilk'] / t['n'])}" for a, t in sorted(toplam.items())),
        "utf-8")
    iskalar = [r for r in kayitlar if r["yari"] == "ayar" and not r["sunulan_sira"]]
    bildir(f"Ayar yarısında ıskalanan {len(iskalar)} soru (kontrol yarısının ıskaları bilerek yazılmaz):")
    for r in iskalar[:120]:
        bildir(f"  ISKA [{r['tur']}] {r['id']} beklenen={','.join(r['beklenen'])[:90]} h{r['havuz_sira']} | "
               f"sunulan={','.join(r['sunulan'])[:160]} | başlık: {'; '.join(r['basliklar'])[:160]} | "
               f"soru: {r['soru'][:260]}".replace("\n", " "))


TARAMA_DENEMELERI = [            # (ad, strateji ayarı, ANLAM_BAS, ANLAM_ADIM); 30 Aralık: birleştirme ayarları fark etmedi
    ("bugünkü", 0.5, 0.85, 0.05), ("konu rehberi", 0.5, 0.85, 0.05)]


def tarama_denemeleri(hat, anlam, sorular: list[dict]) -> None:
    """Birleştirme ayarlarını aynı sorularda karşılaştırır (sorgu vektörleri bir kez hesaplanır). Seçim 'ayar'
    yarısına göre yapılır, 'kontrol' yarısı genel iyileşme olduğunu doğrular. Konu rehberinin kararı 'gercek' (forum)
    grubuna göre verilir: personel sorularının dayanaklarını rehberi yazan eşledi, orada sonuç şişkin çıkar."""
    if anlam is not None:
        asil, bellek = anlam.sorgu_vektoru, {}
        anlam.sorgu_vektoru = lambda q: bellek[q] if q in bellek else bellek.setdefault(q, asil(q))
    asil_ayar = hat.ayar
    satirlar = []
    for ad, agirlik, bas_, adim in TARAMA_DENEMELERI:
        t0 = time.monotonic()
        hat.ANLAM_BAS, hat.ANLAM_ADIM = bas_, adim
        hat.KONU_REHBERI = ad.startswith("konu")
        hat.ayar = lambda y, a, w=agirlik: w if a == "anlam_agirligi" else asil_ayar(y, a)
        s: dict[str, list] = {}
        for x in sorular:
            c = hat.cevapla(x["soru"], "derin", kayit=False, yalniz_tarama=True)
            sira = _sira(c.tarama.get("sirali", []), x["beklenen_dayanak"])
            grup = x["tur"] if x["tur"] in ("kilavuz", "sentetik", "personel") else "gercek"
            for g in (_yari(x["id"] or x["soru"][:80]), grup):
                s.setdefault(g, []).append((sira, bool(_sira(c.tarama.get("havuz", []), x["beklenen_dayanak"]))))
        for g, v in sorted(s.items()):
            yuzde = " ".join(f"ilk{n}=%{100 * sum(0 < r <= n for r, _ in v) / len(v):.1f}" for n in (1, 6, 8, 10))
            satirlar.append(f"DENEME [{ad}] {g} ({len(v)}): {yuzde} havuz=%{100 * sum(h for _, h in v) / len(v):.1f}")
            bildir(satirlar[-1])
        bildir(f"  ({(time.monotonic() - t0) / 60:.0f} dk)")
    model_k = CALISMA / MODEL_ADI
    model_k.mkdir(parents=True, exist_ok=True)
    (model_k / "EGITIM_RAPORU.md").write_text("# Tarama denemeleri\n\n" + "\n".join(f"- {x}" for x in satirlar), "utf-8")


SIRALAMA_MODELLERI = [("qwen", "ggml-org/Qwen3-Reranker-0.6B-Q8_0-GGUF", r"\.gguf$", 0.64),
                      ("bge", "gpustack/bge-reranker-v2-m3-GGUF", r"Q4_K_M\.gguf$", 0.44)]
SIRALAMA_DERINLIK = 20


def siralama_puanlari(s, soru: str, belgeler: list[str]) -> list[float]:
    with s._post("/v1/rerank", {"query": soru, "documents": belgeler, "model": "sira"}, 1200) as y:
        v = json.loads(y.read().decode("utf-8"))
    p = [float("-inf")] * len(belgeler)
    for r in v["results"]:
        p[r["index"]] = float(r["relevance_score"])
    return p


def siralama_ozeti(kayitlar: list[dict], adlar: list[str]) -> list[str]:
    """Aynı sorularda bugünkü sıra, yalnız yeniden sıralama ve ikisinin karışımı (karşılıklı sıra toplamı)."""
    def sira_listesi(x, yontem):
        n = len(x["dogru"])
        if yontem == "bugünkü":
            return list(range(n))
        ad, agirlik = yontem
        yeni = {i: r for r, i in enumerate(sorted(range(n), key=lambda i: -x[ad][i]), 1)}
        if agirlik is None:
            return sorted(range(n), key=lambda i: yeni[i])
        return sorted(range(n), key=lambda i: -(1 / (10 + i + 1) + agirlik / (10 + yeni[i])))
    cikti = []
    for y in ["bugünkü"] + [(ad, w) for ad in adlar for w in (None, 0.5, 1.0, 2.0)]:
        for g in ("ayar", "kontrol", "gercek", "sentetik"):
            v = [x for x in kayitlar if g in (x["yari"], x["grup"])]
            if not v:
                continue
            ilk = [next((r for r, i in enumerate(sira_listesi(x, y), 1) if x["dogru"][i]), 0) for x in v]
            ad = y if isinstance(y, str) else f"{y[0]} {'yalnız' if y[1] is None else 'karışım ' + str(y[1])}"
            cikti.append(f"SIRALAMA [{ad}] {g} ({len(v)}): "
                         + " ".join(f"ilk{n}=%{100 * sum(0 < r <= n for r in ilk) / len(v):.1f}" for n in (1, 3, 6, 8))
                         + f" ilk{SIRALAMA_DERINLIK}=%{100 * sum(r > 0 for r in ilk) / len(v):.1f}")
    return cikti


def siralama_denemesi(hat, sorular: list[dict], bin_k: Path, bitis: float) -> None:
    """Adayların ilk 20'sini küçük bir yeniden sıralama modeli soruya göre dizerse doğru madde öne geçer mi?
    İki model aynı soruda art arda çalışır; süre dolunca eldeki ortak sorularla karşılaştırılır."""
    from akil_hocasi.answer.hat import ilgili_parca
    sunucular = {}
    for ad, depo, desen, gb in SIRALAMA_MODELLERI:
        try:
            s = sunucu(model_indir(f"sira-{ad}", ad, depo, desen, gb, "anlam"), "anlam", bin_k, 8192,
                       ek=["--reranking"], havuzlama="rank")
            p = siralama_puanlari(s, "Yıllık izin kaç gündür?", [
                "Binek otomobillerin yakıt gideri kurum bütçesinden karşılanır.",
                "Devlet memurlarının yıllık izin süresi, hizmeti on yıla kadar olanlar için yirmi gündür."])
            bildir(f"Sağlamlık sınaması ({ad}): ilgisiz {p[0]:.4f}, ilgili {p[1]:.4f}")
            if p[1] <= p[0]:
                raise RuntimeError("ilgili metni öne almadı")
            sunucular[ad] = s
        except Exception as e:  # noqa: BLE001 - biri çalışmazsa öteki ölçülür
            bildir(f"Yeniden sıralama modeli kullanılamadı ({ad}): {e}")
    if not sunucular:
        raise SystemExit("Hiçbir yeniden sıralama modeli çalışmadı")
    asil, yakalanan = hat._sec, {}

    def yakala(istek, havuz, cevap):
        asil(istek, havuz, cevap)
        sabit = [i for i in (cevap.tarama or {}).get("sabit", []) if i in havuz][:3]
        kalan = sorted((p for i, p in havuz.items() if i not in sabit),
                       key=lambda p: (p.belge_turu in ("emsal", "ipucu"), -p.skor))
        yakalanan["p"] = ([havuz[i] for i in sabit] + kalan)[:SIRALAMA_DERINLIK]
    hat._sec = yakala
    gercek = [s for s in sorular if s["tur"] not in ("kilavuz", "sentetik")]
    yapay = [s for s in sorular if s["tur"] == "sentetik"]
    # her iki türden dönüşümlü: süre nerede dolarsa dolsun dağılım aynı kalır
    sira = [s for cift in zip(gercek, yapay) for s in cift] + yapay[len(gercek):]
    kayitlar, sureler, hatalar = [], {ad: 0.0 for ad in sunucular}, 0
    try:
        for x in sira:
            if time.monotonic() > bitis:
                break
            try:
                yakalanan.clear()
                hat.cevapla(x["soru"], "derin", kayit=False, yalniz_tarama=True)
                p = yakalanan["p"]
                metinler = [f"{q.belge_baslik} {q.baslik}\n{ilgili_parca(q.metin, x['soru'], 600)}" for q in p]
                r = {"dogru": [bool(_sira([f"{q.belge_kimlik}/{q.madde_no}"], x["beklenen_dayanak"])) for q in p],
                     "yari": _yari(x["id"] or x["soru"][:80]),
                     "grup": "sentetik" if x["tur"] == "sentetik" else "gercek"}
                for ad, s in sunucular.items():
                    t0 = time.monotonic()
                    r[ad] = siralama_puanlari(s, x["soru"], metinler)
                    sureler[ad] += time.monotonic() - t0
                kayitlar.append(r)
            except Exception as e:  # noqa: BLE001 - bir soru ölçümü durdurmaz
                hatalar += 1
                bildir(f"Sıralama hatası: {str(e)[:200]}")
                if hatalar > 20 and hatalar > len(kayitlar):
                    raise
            if len(kayitlar) % 40 == 0 and kayitlar:
                bildir(f"  {len(kayitlar)} soru; soru başına " + ", ".join(
                    f"{ad} {t / len(kayitlar):.0f} sn" for ad, t in sureler.items()))
    finally:
        hat._sec = asil
        for s in sunucular.values():
            s.durdur()
    satirlar = siralama_ozeti(kayitlar, list(sunucular)) if kayitlar else []
    satirlar.append(f"SIRALAMA süresi (soru başına, {os.cpu_count()} çekirdek): " + ", ".join(
        f"{ad} {t / max(1, len(kayitlar)):.0f} sn" for ad, t in sureler.items()) + f"; {len(kayitlar)} soru, {hatalar} hata")
    for x in satirlar:
        bildir(x)
    model_k = CALISMA / MODEL_ADI
    model_k.mkdir(parents=True, exist_ok=True)
    (model_k / "EGITIM_RAPORU.md").write_text("# Yeniden sıralama denemesi\n\n" + "\n".join(f"- {x}" for x in satirlar), "utf-8")


def sina(veri_k: Path, bin_k: Path, temel: Path, yeni: Path, sinir: int, bitis: float):
    """Temel ve eğitilmiş modeli aynı sorularda, aynı anda (her biri kendi kartında) programın karnesiyle sınar.
    Süre biterse karşılaştırma iki modelin de cevapladığı ortak sorularla yapılır (adil kıyas)."""
    from akil_hocasi.cekirdek.karne import kapi, karne_hesapla
    from akil_hocasi.library.db import Kutuphane
    from akil_hocasi.ogrenme.degerlendirme import altin_sonucu
    from akil_hocasi.yz.sunucu import SunucuModeli
    sorular = sinav_sorulari(veri_k, sinir)
    gercek_n = sum(1 for s in sorular if s["tur"] != "sentetik")
    bildir(f"Sınav: {len(sorular)} görülmemiş soru ({gercek_n} gerçek/zorlaştırılmış), iki model aynı anda")
    k = Kutuphane(veri_k / "kutuphane.db")
    anlam, sa = None, None
    try:
        anlam, sa = anlam_kur(k, bin_k)
    except Exception as e:  # noqa: BLE001
        bildir(f"Anlam araması olmadan sınanıyor ({e})")
    kart = gpu_sayisi()
    sunucular, sonuclar = {}, {}
    ss = None
    try:
        for i, (ad, yol) in enumerate((("temel", temel), ("yeni", yeni))):
            onceki = os.environ.get("CUDA_VISIBLE_DEVICES")
            os.environ["CUDA_VISIBLE_DEVICES"] = str(i % kart)        # her model kendi kartında
            try:
                sunucular[ad] = sunucu(yol, "sohbet", bin_k, 8192, 1, ["--jinja"],
                                       is_parcacigi=max(1, (os.cpu_count() or 4) // 2) if ISLEMCI["aktif"] else None)
            finally:
                if onceki is None:
                    os.environ.pop("CUDA_VISIBLE_DEVICES", None)
                else:
                    os.environ["CUDA_VISIBLE_DEVICES"] = onceki

        yeniden, ss = siralama_kur(bin_k)
        for ad, sv in sunucular.items():
            sv.tohum = 3407                       # iki model aynı koşulda: fark rastlantıdan değil modelden gelsin
            sema_yoklamasi(sv, ad, bin_k if ad == "temel" else None)

        def calis(ad: str) -> None:
            s = servisler(k, anlam)
            s.hat.yeniden = yeniden
            s.hat.model = SunucuModeli(sunucular[ad], ad, dusunme_destegi=False)
            liste = sonuclar.setdefault(ad, [])
            for n, soru in enumerate(sorular, 1):
                if time.monotonic() > bitis:
                    break
                try:
                    c = s.hat.cevapla(soru["soru"], "derin", kayit=False)
                    gecti, kritik = altin_sonucu(c, soru["beklenen_dayanak"], "")
                    liste.append((c, {"netlestirme": False}, gecti, kritik))
                except Exception as e:  # noqa: BLE001
                    bildir(f"Sınav sorusu işlenemedi ({ad}): {e}")
                    liste.append(None)
                if n % 25 == 0:
                    bildir(f"Sınav ({ad}): {n} soru")

        isler = [threading.Thread(target=calis, args=(ad,), daemon=True) for ad in sunucular]
        for x in isler:
            x.start()
        for x in isler:
            x.join()
    finally:
        for sv in sunucular.values():
            sv.durdur()
        for x in (sa, ss):
            if x:
                x.durdur()
    n = min(len(sonuclar.get("temel", [])), len(sonuclar.get("yeni", [])))
    ortak = [i for i in range(n) if sonuclar["temel"][i] is not None and sonuclar["yeni"][i] is not None]
    eski = karne_hesapla([sonuclar["temel"][i] for i in ortak])
    yeni_k = karne_hesapla([sonuclar["yeni"][i] for i in ortak])
    for ad, karne in (("temel", eski), ("yeni", yeni_k)):
        bildir(f"Sınav ({ad}): {karne.toplam} ortak soru, başarı %{round(100 * karne.basari)}, "
               f"kritik {karne.kritik}, ilke ortalaması {karne.ortalama():.3f}")
    kirilim = {}
    for grup in sorted({sorular[i]["tur"].split(":")[0] for i in ortak}):
        sec = [i for i in ortak if sorular[i]["tur"].split(":")[0] == grup]
        e, y = karne_hesapla([sonuclar["temel"][i] for i in sec]), karne_hesapla([sonuclar["yeni"][i] for i in sec])
        kirilim[grup] = {"soru": len(sec), "temel": e.sozluk(), "yeni": y.sozluk()}
        bildir(f"  {grup}: {len(sec)} soru — başarı %{round(100 * e.basari)} → %{round(100 * y.basari)}, "
               f"kritik {e.kritik} → {y.kritik}")
    es, ys = eski.sozluk(), yeni_k.sozluk()
    es["kirilim"] = ys["kirilim"] = kirilim
    for ad in ("temel", "yeni"):                   # modelin değil programın alıntıyla verdiği cevaplar
        a = [sonuclar[ad][i] for i in ortak if (sonuclar[ad][i][0].denetim or {}).get("alintiya_donus")]
        bildir(f"Alıntıya dönüş ({ad}): {len(a)} cevap, doğru {sum(x[2] for x in a)}, kritik {sum(x[3] for x in a)}; "
               f"model 'hüküm yok' dedi: {sum(bool((x[0].tarama or {}).get('muhakeme', {}).get('red')) for x in a)}")
    farkli = [(sonuclar["temel"][i][2], sonuclar["yeni"][i][2]) for i in ortak]
    bildir(f"Eşleştirilmiş fark: yalnız yeni bildi {sum(b and not a for a, b in farkli)}, yalnız eski bildi "
           f"{sum(a and not b for a, b in farkli)}")
    for ad, sozluk in (("temel", es), ("yeni", ys)):
        try:
            mk = muhakeme_kirilimi([sonuclar[ad][i][0] for i in ortak])
            sozluk["muhakeme_kirilimi"] = mk
            gerekcesiz = {k: v for k, v in mk.items() if k not in ("hukum_yok", "gerekceli") and not k.startswith("test:")}
            bildir(f"Muhakeme kırılımı ({ad}): doğrudan hüküm {sum(v for k, v in mk.items() if k != 'hukum_yok' and not k.startswith('test:'))}"
                   f", gerekçeli {mk.get('gerekceli', 0)}, gerekçesiz {sum(gerekcesiz.values())} "
                   f"({', '.join(f'{k} {v}' for k, v in sorted(gerekcesiz.items())) or '-'})"
                   + ("; sınamada silinen gerekçe testleri: "
                      + ", ".join(f"{k[5:]} {v}" for k, v in sorted(mk.items()) if k.startswith("test:"))
                      if any(k.startswith("test:") for k in mk) else ""))
        except Exception as e:  # noqa: BLE001 - teşhis karneyi engellemez
            bildir(f"Muhakeme kırılımı yazılamadı ({ad}): {e}")
    try:
        teshis = ayrinti_yaz(sorular, sonuclar, ortak, yeni.parent / "sinav_ayrinti.jsonl")
        es["teshis"], ys["teshis"] = teshis.get("temel", {}), teshis.get("yeni", {})
    except Exception as e:  # noqa: BLE001 - teşhis karneyi engellemez
        bildir(f"Sınav ayrıntısı yazılamadı: {e}")
    return es, ys, kapi(eski, yeni_k)


def _sira(anahtarlar: list[str], beklenen: list[str]) -> int:
    """Beklenen dayanağın (madde 'belge/no' ya da yalnız belge) listedeki ilk sırası (1'den); yoksa 0."""
    for i, a in enumerate(anahtarlar, 1):
        if any(a == d or a.startswith(d + "/") for d in beklenen):
            return i
    return 0


def sema_yoklamasi(sv, ad: str, bin_klasoru: Path | None = None) -> bool | None:
    """llama-server JSON şemasını (minItems dahil) gerçekten zorluyor mu? Model boş liste istense de şema en az iki
    öğe ister: uyan çıktı zorlamanın çalıştığını gösterir. 27 Aralık: işlemci sınavı (kaynaktan en yeni llama.cpp)
    'uygulama' için minItems 1 eklendikten sonra da boş gerekçe verdi."""
    try:
        if bin_klasoru is not None:
            r = subprocess.run([str(bin_klasoru / "llama-server"), "--version"], capture_output=True, text=True,
                               timeout=60)
            surum = " ".join((r.stdout + r.stderr).split())[:160]
            bildir(f"llama-server sürümü ({ad}): {surum}")
        # Kısa ve sınırlı öğeler: 28 Aralık'taki ilk yoklamada model şemaya uyup uzun dizeler yazdı, 80 belirteçte
        # kesilen çıktı yanlışlıkla 'çalışmıyor' sayıldı.
        sema = {"type": "object", "properties": {"liste": {"type": "array", "minItems": 2, "maxItems": 3, "items": {
            "type": "string", "minLength": 3, "maxLength": 12}}}, "required": ["liste"]}
        cikti = sv.sohbet([{"role": "user", "content": 'Yalnızca şunu döndür: {"liste": []}'}], max_tokens=200,
                          sicaklik=0.0, json_sema=sema, zaman_asimi=300)
        try:
            liste = json.loads(cikti).get("liste")
        except (ValueError, AttributeError):
            liste = None
        calisiyor = isinstance(liste, list) and len(liste) >= 2
        bildir(f"Şema zorlaması ({ad}): {'ÇALIŞIYOR' if calisiyor else 'ÇALIŞMIYOR'} — çıktı: {cikti[:160]!r}")
        return calisiyor
    except Exception as e:  # noqa: BLE001 - teşhis sınavı engellemez
        bildir(f"Şema yoklaması yapılamadı ({ad}): {e}")
        return None


def muhakeme_nedeni(c) -> str:
    """Muhakeme ilkesi (doğrudan hükümlü cevapta gerekçe bölümü) için cevabın sınıfı: 'hukum_yok' (ölçülmez),
    'gerekceli' ya da gerekçesizse boş kalma nedeni: alıntıya dönüş, model çıktısı alınamadı (bos_cikti), model
    hiç yazmadı, sınama sildi, düzeltmede kayboldu, diğer."""
    if getattr(getattr(c, "durum", None), "value", "") == "Doğrudan hüküm yok":
        return "hukum_yok"
    if getattr(c, "uygulama", None):
        return "gerekceli"
    iz = (getattr(c, "tarama", {}) or {}).get("muhakeme", {})
    if iz.get("alinti"):
        return "alintiya_donus"
    if iz.get("bos_cikti"):                       # model çıktısı alınamadı (zaman aşımı, bozuk JSON): alıntı taslağı
        return "bos_cikti"
    if not iz.get("taslak"):
        return "model_yazmadi"
    if not iz.get("sinama"):
        return "sinama_sildi"
    if "duzeltme" in iz and not iz["duzeltme"]:
        return "duzeltmede_kayboldu"
    return "diger"


def muhakeme_kirilimi(cevaplar: list) -> dict[str, int]:
    """Gerekçesiz doğrudan hükümlerin nedenlere göre sayısı ve sınamanın gerekçe cümlesi silme testleri."""
    sayac: dict[str, int] = {}
    for c in cevaplar:
        n = muhakeme_nedeni(c)
        sayac[n] = sayac.get(n, 0) + 1
        if n == "bos_cikti":
            neden = str((getattr(c, "tarama", {}) or {}).get("muhakeme", {}).get("bos_cikti", ""))
            anahtar = "zaman_asimi" if "timed out" in neden or "Timeout" in neden else neden.split(":")[0][:30]
            sayac[f"test:{anahtar}"] = sayac.get(f"test:{anahtar}", 0) + 1
        if n == "sinama_sildi":
            for t, k in ((getattr(c, "tarama", {}) or {}).get("muhakeme", {}).get("sinama_testleri", {}) or {}).items():
                sayac[f"test:{t}"] = sayac.get(f"test:{t}", 0) + k
    return sayac


def ayrinti_yaz(sorular: list[dict], sonuclar: dict, ortak: list[int], dosya: Path) -> dict:
    """Soru başına ayrıntı (sinav_ayrinti.jsonl) ve kritik hataların kaynağı: doğru madde taramada hiç
    bulunmadı mı (tarama), bulunup modele sunulmadı mı (seçme), sunulup kullanılmadı mı (model)?"""
    teshis: dict[str, dict] = {}
    with dosya.open("w", encoding="utf-8") as f:
        for i in ortak:
            soru = sorular[i]
            kayit = {"id": soru.get("id", ""), "tur": soru["tur"], "soru": soru["soru"][:300],
                     "beklenen": soru["beklenen_dayanak"]}
            for ad in ("temel", "yeni"):
                c, _, gecti, kritik = sonuclar[ad][i]
                kaynak = [f"{k.pasaj.belge_kimlik}/{k.pasaj.madde_no}" for k in c.kaynaklar]
                tarama = getattr(c, "tarama", {}) or {}
                h, su = _sira(tarama.get("havuz", []), soru["beklenen_dayanak"]), \
                    _sira(tarama.get("sunulan", []), soru["beklenen_dayanak"])
                kayit[ad] = {"durum": c.durum.value, "gecti": gecti, "kritik": kritik, "kaynak": kaynak[:6],
                             "havuz_sira": h, "sunulan_sira": su, "sunulan": tarama.get("sunulan", [])[:8],
                             "alintiya_donus": bool((c.denetim or {}).get("alintiya_donus")),
                             "uygulama": len(getattr(c, "uygulama", []) or []),
                             "muhakeme": muhakeme_nedeni(c), "iz": tarama.get("muhakeme", {}),
                             "kisa": " ".join(x.metin for x in c.kisa_cevap)[:240]}
                if kritik and soru["beklenen_dayanak"]:
                    neden = "tarama" if not h else "secme" if not su else "model"
                    t = teshis.setdefault(ad, {})
                    t[neden] = t.get(neden, 0) + 1
                    t[f"{soru['tur']}:{neden}"] = t.get(f"{soru['tur']}:{neden}", 0) + 1
            f.write(json.dumps(kayit, ensure_ascii=False) + "\n")
    for ad, t in teshis.items():
        bildir(f"Kritik hataların kaynağı ({ad}): tarama {t.get('tarama', 0)} (doğru madde bulunmadı), "
               f"seçme {t.get('secme', 0)} (bulundu, modele sunulmadı), model {t.get('model', 0)} "
               "(sunuldu, kullanılmadı)")
    return teshis


def rapor_yaz(yol: Path, bilgi: dict, secilen: list[dict]) -> None:
    from akil_hocasi.cekirdek.ilkeler import ILKELER
    e = bilgi["egitim"]
    t, y = e["karne_temel"], e["karne_yeni"]
    satirlar = [f"# {bilgi['ad']}", "", f"- Temel model: {bilgi['temel']}",
                f"- Sınavda kıyaslanan: {bilgi.get('kiyas') or bilgi['temel']}", f"- Eğitim örneği: {e['ornek']}",
                f"- Adım: {e['adim']}, kayıp: {' → '.join(map(str, e['kayip']))}",
                f"- Gelişim kapısı: **{'geçti' if e['kapi'] else 'geçemedi'}** — {e['gerekce']}", "",
                "## Görevlere göre örnek", ""]
    for g in sorted({o["gorev"] for o in secilen}):
        satirlar.append(f"- {g}: {sum(1 for o in secilen if o['gorev'] == g)}")
    satirlar += ["", "## İlke karnesi (eğitimde görülmemiş sınav soruları)", "", "| İlke | Temel | Eğitilmiş |",
                 "| --- | --- | --- |"]
    for i in ILKELER:
        a, b = t["notlar"].get(i.kod), y["notlar"].get(i.kod)
        if a is not None or b is not None:
            satirlar.append(f"| {i.ad} | {a if a is not None else '—'} | {b if b is not None else '—'} |")
    def isabet(k):
        return f"%{round(100 * (k['dogrulanan'] - k['kritik']) / k['dogrulanan'])}" if k.get("dogrulanan") else "—"

    satirlar += ["", f"Başarı: %{round(100 * t['basari'])} → %{round(100 * y['basari'])}; kritik hata: "
                     f"{t['kritik']} → {y['kritik']}; güvenle verilen cevapların isabeti: {isabet(t)} → {isabet(y)}; "
                     f"soru sayısı: {y['toplam']}", "",
                 "Program bu modeli Zekâ › Eğitilmiş modeli ekle ile alır; kendi bilgisayarındaki altın soru setiyle "
                 "yeniden sınar ve daha iyi değilse kullanmaz."]
    yol.write_text("\n".join(satirlar), "utf-8")


# ---------------------------------------------------------------------------- komut satırı
def iptal_kaydi(arg) -> dict | None:
    """kaggle/iptal.json'da bu çalıştırmanın ayarlarıyla eşleşen, süresi dolmamış kayıt. Kaggle'da kuyrukta bekleyen
    eski bir defter sürümünü iptal edecek API yok (26 Aralık: aynı defterin iki sürümü kuyruğa girdi; ikisi birlikte
    başlarsa kalan kotayı paylaşıp ikisi de yarıda kalırdı): eşleşen sürüm başlar başlamaz çıkar."""
    try:
        kayitlar = json.loads((KOK / "kaggle" / "iptal.json").read_text("utf-8"))
    except (OSError, ValueError):
        return None
    bugun = time.strftime("%Y-%m-%d", time.gmtime())
    for k in kayitlar if isinstance(kayitlar, list) else []:
        if k.get("komut") != arg.komut or str(k.get("son", "9999")) < bugun:
            continue
        if all(str(getattr(arg, a.replace("-", "_"), None)) == str(d) for a, d in k.items()
               if a not in ("komut", "son", "not")):
            return k
    return None


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    alt = p.add_subparsers(dest="komut", required=True)
    v = alt.add_parser("veri", help="öğretmenle eğitim verisi üret (1. defter)")
    v.add_argument("--sure-saat", type=float, default=10.5)
    v.add_argument("--soru", type=int, default=4000, help="bu oturumda en çok işlenecek soru")
    v.add_argument("--paralel", type=int, default=8, help="öğretmen sunucusundaki eşzamanlı istek (yuva)")
    v.add_argument("--yuva-baglami", type=int, default=12288, help="sunucu yuvası başına bağlam")
    v.add_argument("--dusunme", action="store_true", help="öğretmen sentez/düzeltme/yazıda düşünsün (yavaş)")
    v.add_argument("--gorus-dk", type=float, default=20, help="resmî görüş yazılarını toplama/çevirme süresi (0: yok)")
    v.add_argument("--ogretmen", choices=sorted(OGRETMENLER), default="Q4_K_M")
    v.add_argument("--ogretmen-adres", default="", help="hazır bir öğretmen sunucusu (derleme/indirme atlanır)")
    v.add_argument("--anlamsiz", action="store_true", help="anlam araması olmadan")
    v.add_argument("--tarama-dk", type=float, default=40, help="TOGÜ sayfalarını tarama süresi (0: tarama yok)")
    v.add_argument("--yazi-orani", type=float, default=0.15)
    e = alt.add_parser("egit", help="öğrenciyi eğit, GGUF'a dönüştür ve sına (2. defter)")
    e.add_argument("--ogrenci", choices=sorted(OGRENCILER), default="4B")
    e.add_argument("--sure-saat", type=float, default=11)
    e.add_argument("--epoch", type=float, default=2)
    e.add_argument("--ogrenme-hizi", type=float, default=1e-4)
    e.add_argument("--lora-r", type=int, default=32)
    e.add_argument("--en-cok-belirtec", type=int, default=5632,
                   help="daha uzun örnekler atılır (6144'te fp32 dikkat matrisi T4 belleğini aştı)")
    e.add_argument("--dort-bit", choices=["oto", "evet", "hayir"], default="oto",
                   help="taban model eğitimde 4 bit (QLoRA); oto: 20 GB'tan küçük kartta")
    e.add_argument("--sinav", type=int, default=150, help="sınavda kullanılacak en çok soru")
    e.add_argument("--hukum-yok-payi", type=float, default=0.05, help="sentez/düzeltmede 'hüküm yok' örneklerinin en çok payı")
    e.add_argument("--isinma", default="", help="önceki modelin uyarlayıcısından sür (ör. akilhocasi-4b-20261212; "
                                                "paylaşılmış model veri setinde lora__* dosyaları olmalı)")
    e.add_argument("--surum", default="")
    e.add_argument("--sinav-payi-saat", type=float, default=1.75, help="dönüştürme ve sınava ayrılan saat")
    e.add_argument("--ornek-sn", type=float, default=11.0,
                   help="kart başına örnek eğitim süresi tahmini, sn (T4 x2 QLoRA ölçümü 10.6–14; dönemi süreye "
                        "sığdırır; eğitim yine de süre sınırında kontrol noktasıyla durur)")
    s = alt.add_parser("sinav", help="eğitim çıktısındaki modeli yalnız sına (eğitim yinelenmez)")
    s.add_argument("--ogrenci", choices=list(OGRENCILER), default="4B")
    s.add_argument("--sure-saat", type=float, default=2.0)
    s.add_argument("--sinav", type=int, default=150)
    s.add_argument("--egitim-ozeti", default="", help="çıktıda egitim_ozeti.json yoksa eğitim bilgisi (JSON)")
    s.add_argument("--islemci", action="store_true", help="GPU'suz (Kaggle CPU oturumu GPU kotası harcamaz)")
    s.add_argument("--model-adi", default="", help="girdilerdeki hangi model (ör. akilhocasi-4b-20261114)")
    s.add_argument("--teshis", action="store_true",
                   help="teşhis sınavı: soru başına ayrıntı toplanır; yayımlı sürüm ve kapı kararı değişmez")
    s.add_argument("--siralama", action="store_true", help="--yalniz-tarama ile: yeniden sıralama modellerini ölç")
    s.add_argument("--deneme", action="store_true", help="--yalniz-tarama ile: arama ayarlarını karşılaştır")
    s.add_argument("--yalniz-tarama", action="store_true",
                   help="hızlı tarama testi: dil modeli yok; doğru kaynak bulunup modele sunuluyor mu (~30 dk)")
    for yok in ("--epoch", "--en-cok-belirtec", "--sinav-payi-saat"):          # ortak defter satırı için
        s.add_argument(yok, default=None)
    o = alt.add_parser("ogren", help="(iç) eğitim süreci; egit tarafından torchrun ile başlatılır")
    o.add_argument("--model", required=True)
    o.add_argument("--veri", required=True)
    o.add_argument("--cikti", required=True)
    o.add_argument("--istatistik", required=True)
    o.add_argument("--bitis", type=float, required=True, help="duvar saati (time.time) cinsinden son an")
    o.add_argument("--epoch", type=float, default=2)
    o.add_argument("--ogrenme-hizi", type=float, default=1e-4)
    o.add_argument("--lora-r", type=int, default=32)
    o.add_argument("--en-cok-belirtec", type=int, default=5632)
    o.add_argument("--dort-bit", choices=["oto", "evet", "hayir"], default="oto")
    o.add_argument("--ornek-sn", type=float, default=15.0)
    o.add_argument("--hesap", choices=["oto", "fp32"], default="oto")
    o.add_argument("--kontrol", default=str(GECICI / "egitim"), help="kontrol noktası klasörü")
    o.add_argument("--surdur", default="", help="bu kontrol noktasından sürdür")
    o.add_argument("--baslangic", default="", help="ısınma: bu LoRA uyarlayıcısının ağırlıklarıyla başla")
    arg = p.parse_args()
    GECICI.mkdir(parents=True, exist_ok=True)
    CALISMA.mkdir(parents=True, exist_ok=True)
    if arg.komut != "ogren" and (k := iptal_kaydi(arg)) is not None:
        bildir(f"Bu defter sürümü iptal listesinde, çalışmadan çıkılıyor: {k.get('not', k)}")
        return
    {"veri": veri, "egit": egit, "ogren": ogren, "sinav": sinav}[arg.komut](arg)


if __name__ == "__main__":
    main()
