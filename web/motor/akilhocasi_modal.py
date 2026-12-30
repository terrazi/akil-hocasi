"""Akıl Hocası web motoru — Modal uygulaması.

Bir Modal hesabında bir motor çalışır; program birden çok hesaptaki motoru sırayla kullanabilir (hesap sayısı
burada geçmez: her hesaba aynı dosya kurulur). Motor yalnız cevap üretir, kayıt tutmaz; giriş, yönetici onayı ve
soru geçmişi ön kapıdadır. Motor ekran kartı (GPU) olan kapta çalışır ve boşta kalınca kapanır: ücret yalnız
çalıştığı saniyeler için doğar.

Kurulum (depo kökünden; anahtarlar ortam değişkeninde: MODAL_TOKEN_ID, MODAL_TOKEN_SECRET):
    modal deploy web/motor/akilhocasi_modal.py
    modal volume put akilhocasi-veri kutuphane.db /kutuphane/kutuphane.db --force
    modal run web/motor/akilhocasi_modal.py::hazirla
    modal run web/motor/akilhocasi_modal.py::duman

Uçlar (hepsi Modal vekil anahtarı ister: Modal-Key ve Modal-Secret başlıkları):
    GET  /saglik              sürüm damgası ve motor ayarları (GPU'yu uyandırmaz)
    POST /soru                {"soru", "mod", "turlar", "web"} → {"is": kimlik}
    GET  /sonuc?is=..&bekle=  {"durum": "suruyor" | "bitti" | "hata", ...}
    POST /yazi                resmî yazı isteği → {"is": kimlik} (sonuç /sonuc ile yoklanır)
    POST /yazi/denetle        elle düzenlenen taslağı yeniden denetler (GPU'suz)
    POST /metin               Word/PDF dosyasının metni (GPU'suz; dosya saklanmaz)
    GET  /rehber              sistemlerin sık işlemleri
    POST /isit                motoru önceden uyandırır → {"is": kimlik}

Ayarlar kurulum anında ortam değişkeninden okunur (iş akışı verir), kabın içinde de aynı değerler geçerlidir.
"""

import contextlib
import json
import os
import sys
from pathlib import Path

import modal

KOK = Path(__file__).resolve().parents[2] if modal.is_local() else Path("/root")
if modal.is_local() and str(KOK) not in sys.path:
    sys.path.insert(0, str(KOK))                 # akil_hocasi paketi depo kökünden bulunur


def _ayar(ad: str, varsayilan: str) -> str:
    return (os.environ.get(ad) or "").strip() or varsayilan


def _kod() -> str:
    if modal.is_local():
        from akil_hocasi.web.surum import kod_ozeti
        return kod_ozeti(KOK / "akil_hocasi")
    return os.environ.get("AKILHOCASI_KOD", "")


UYGULAMA = _ayar("AKILHOCASI_UYGULAMA", "akilhocasi-motor")
BIRIM = _ayar("AKILHOCASI_BIRIM", "akilhocasi-veri")
GPU = _ayar("AKILHOCASI_GPU", "T4")
BEKLEME_SN = int(_ayar("AKILHOCASI_BEKLEME_SN", "90"))       # son sorudan sonra motorun açık kalacağı süre
EN_COK_MOTOR = int(_ayar("AKILHOCASI_EN_COK_MOTOR", "1"))    # aynı anda en çok kaç GPU kabı (fazlası sıraya girer)
BELLEK_MB = int(_ayar("AKILHOCASI_BELLEK_MB", "8192"))
CEKIRDEK = float(_ayar("AKILHOCASI_CEKIRDEK", "2"))
LLAMA = _ayar("AKILHOCASI_LLAMA", "b13760")                  # llama.cpp etiketi (sabit: bütün hesaplarda aynı)
CUDA = _ayar("AKILHOCASI_CUDA", "12.8.1-devel-ubuntu24.04")
KOD = _kod()
ORTAM = {"AKILHOCASI_UYGULAMA": UYGULAMA, "AKILHOCASI_BIRIM": BIRIM, "AKILHOCASI_GPU": GPU,
         "AKILHOCASI_BEKLEME_SN": str(BEKLEME_SN), "AKILHOCASI_EN_COK_MOTOR": str(EN_COK_MOTOR),
         "AKILHOCASI_BELLEK_MB": str(BELLEK_MB), "AKILHOCASI_CEKIRDEK": str(CEKIRDEK), "AKILHOCASI_LLAMA": LLAMA,
         "AKILHOCASI_CUDA": CUDA, "AKILHOCASI_KOD": KOD}
VERI = Path("/veri")
LLAMA_EXE = "/opt/llama/llama-server"

app = modal.App(UYGULAMA)
birim = modal.Volume.from_name(BIRIM, create_if_missing=True)

# Ekran kartlı kap: llama.cpp CUDA ile imajın içinde derlenir (bir kez; imaj önbelleğe alınır). GGML_NATIVE kapalı:
# derleyen makinenin işlemcisine özel kod, başka makinede açılan kapta çökebilir. Mimariler: T4, A10, L4.
gpu_imaji = (
    modal.Image.from_registry(f"nvidia/cuda:{CUDA}", add_python="3.12")
    .entrypoint([])
    .apt_install("git", "cmake", "build-essential")
    .run_commands(
        f"git clone --depth 1 --branch {LLAMA} https://github.com/ggml-org/llama.cpp /opt/llama.cpp",
        "cmake -S /opt/llama.cpp -B /opt/llama.cpp/build -DGGML_CUDA=ON -DGGML_NATIVE=OFF"
        " -DCMAKE_CUDA_ARCHITECTURES='75;86;89' -DBUILD_SHARED_LIBS=OFF"
        " -DLLAMA_USE_PREBUILT_UI=OFF -DLLAMA_BUILD_TESTS=OFF -DLLAMA_BUILD_EXAMPLES=OFF -DCMAKE_BUILD_TYPE=Release",
        "cmake --build /opt/llama.cpp/build --config Release -j 16 --target llama-server",
        "mkdir -p /opt/llama && cp /opt/llama.cpp/build/bin/llama-server /opt/llama/ && rm -rf /opt/llama.cpp",
    )
    .pip_install("numpy>=1.26", "requests>=2.31", "beautifulsoup4>=4.12", "lxml>=5.0", "python-docx>=1.1",
                 "openpyxl>=3.1", "PyMuPDF>=1.24")
    .env(ORTAM)
    .add_local_python_source("akil_hocasi", ignore=["**/__pycache__/**"])      # kararlar/*.gz de gider
)

# Küçük web kabı: yalnız isteği doğrular, işi kuyruğa bırakır ve sonucu yoklar (GPU kullanmaz)
web_imaji = (
    modal.Image.debian_slim(python_version="3.12")
    .pip_install("fastapi[standard]>=0.115", "python-docx>=1.1", "PyMuPDF>=1.24", "beautifulsoup4>=4.12",
                 "lxml>=5.0", "openpyxl>=3.1", "numpy>=1.26", "requests>=2.31")
    .env(ORTAM)
    .add_local_python_source("akil_hocasi", ignore=["**/__pycache__/**"])      # kararlar/*.gz de gider
)


@app.cls(image=gpu_imaji, gpu=GPU, volumes={str(VERI): birim.read_only()}, cpu=CEKIRDEK, memory=BELLEK_MB,
         scaledown_window=BEKLEME_SN, max_containers=EN_COK_MOTOR, timeout=900, startup_timeout=900)
class Motor:
    """Cevap motoru: açılışta modeli yükler, her çağrıda bir soruyu cevaplar."""

    @modal.enter()
    def ac(self) -> None:
        from akil_hocasi.web.motor import MotorYollari, kur
        self.cekirdek = kur(MotorYollari(VERI, Path("/tmp/akilhocasi"), LLAMA_EXE), is_parcacigi=max(1, int(CEKIRDEK)))

    @modal.method()
    def cevapla(self, soru: str, mod: str = "derin", turlar: list | None = None, web: bool = True) -> dict:
        return self.cekirdek.cevapla(soru, mod, turlar, web)

    @modal.method()
    def yaz(self, istek: dict) -> dict:
        return self.cekirdek.yaz(istek)

    @modal.method()
    def isit(self) -> dict:
        return self.cekirdek.saglik()

    @modal.exit()
    def kapat(self) -> None:
        self.cekirdek.kapat()


@app.function(image=web_imaji, volumes={str(VERI): birim.read_only()}, cpu=0.25, memory=768, max_containers=2,
              scaledown_window=60, timeout=120)
@modal.concurrent(max_inputs=50)
@modal.asgi_app(requires_proxy_auth=True)
def web():
    from typing import Annotated, Any

    from fastapi import Body, FastAPI, Query, Request
    from fastapi.concurrency import run_in_threadpool
    from fastapi.responses import JSONResponse

    from akil_hocasi.web import istek
    from akil_hocasi.web import yazi as web_yazi

    api = FastAPI(title="Akıl Hocası motoru", docs_url=None, redoc_url=None, openapi_url=None)

    def hata(e: Exception, kod: int = 400) -> JSONResponse:
        return JSONResponse({"durum": "hata", "ileti": str(e), "tur": "girdi"}, status_code=kod)

    @api.get("/saglik")
    def saglik():
        with contextlib.suppress(Exception):       # yenilenemezse eldeki görünüm okunur
            birim.reload()                          # hazırlık yeni sürüm yazdıysa görülsün
        ayarlar = {"gpu": GPU, "bekleme_sn": BEKLEME_SN, "en_cok_motor": EN_COK_MOTOR, "kod": KOD, "llama": LLAMA}
        try:
            surum = json.loads((VERI / "surum.json").read_text("utf-8"))
        except (OSError, ValueError):
            return {"durum": "hazirlanmamis", "surum": "", "motor": ayarlar}
        kutuphane = surum.get("kutuphane") or {}
        return {"durum": "hazir" if surum.get("kod") == KOD else "surum_uyumsuz", "surum": surum.get("damga", ""),
                "model": (surum.get("model") or {}).get("kimlik", ""), "hazirlandi": surum.get("hazirlandi", ""),
                "kutuphane": {"belge": kutuphane.get("belge", 0), "madde": kutuphane.get("madde", 0)},
                "motor": ayarlar}

    # Uçlar eşzamanlı işlevlerdir: FastAPI bunları iş parçacığı havuzunda çalıştırır, uzun yoklama öbür istekleri
    # bekletmez.
    @api.post("/soru")
    def soru(govde: Annotated[Any, Body()] = None):
        def baslat(metin: str, mod: str, turlar: list[dict]) -> str:
            return Motor().cevapla.spawn(metin, mod, turlar, not (isinstance(govde, dict) and govde.get("web") is False)).object_id

        try:
            return istek.is_birak(govde, baslat)
        except istek.GirdiHatasi as e:
            return hata(e)

    @api.post("/yazi")
    def yazi(govde: Annotated[Any, Body()] = None):
        try:
            return {"is": Motor().yaz.spawn(web_yazi.yazi_dogrula(govde)).object_id}
        except istek.GirdiHatasi as e:
            return hata(e)

    # Aşağıdaki üç uç dil modeli kullanmaz: GPU uyanmaz
    @api.post("/yazi/denetle")
    def yazi_denetle(govde: Annotated[Any, Body()] = None):
        try:
            return {"cevap": web_yazi.yeniden_denetle(govde)}
        except istek.GirdiHatasi as e:
            return hata(e)

    @api.post("/metin")
    async def metin(request: Request):
        parca = bytearray()
        async for b in request.stream():
            parca += b
            if len(parca) > 5_000_000:
                return hata(istek.GirdiHatasi("Dosya en çok 5 MB olabilir"))
        try:
            return {"metin": await run_in_threadpool(web_yazi.dosyadan_metin, bytes(parca))}
        except istek.GirdiHatasi as e:
            return hata(e)

    @api.get("/rehber")
    def rehber():
        with contextlib.suppress(Exception):
            birim.reload()
        try:
            return {"sistemler": json.loads((VERI / "rehber.json").read_text("utf-8"))}
        except (OSError, ValueError):
            return {"sistemler": []}

    @api.get("/sonuc")
    def sonuc(kimlik: Annotated[str, Query(alias="is")], bekle: float = 20.0):
        def getir(k: str, sure: float) -> dict:
            return modal.FunctionCall.from_id(k).get(timeout=sure)

        try:
            return istek.sonuc_al(kimlik, bekle, getir)
        except istek.GirdiHatasi as e:
            return hata(e)

    @api.post("/isit")
    def isit():
        return {"is": Motor().isit.spawn().object_id}

    return api


@app.function(image=gpu_imaji, gpu=GPU, volumes={str(VERI): birim}, cpu=CEKIRDEK, memory=BELLEK_MB, timeout=3600)
def hazirla(model: str = "") -> dict:
    """Birimi hazırlar: model, anlam modeli, kütüphanenin anlam dizini ve sürüm damgası."""
    from akil_hocasi.web.hazirlik import hazirla as _hazirla
    surum = _hazirla(VERI, Path("/tmp/akilhocasi_hazirlik"), model_kimlik=model, llama=LLAMA, llama_exe=LLAMA_EXE,
                     is_parcacigi=max(1, int(CEKIRDEK)), kod=KOD)
    birim.commit()
    return surum


@app.local_entrypoint()
def duman(soru: str = "Memura aylıksız izin hangi hallerde ve ne kadar süreyle verilir?"):
    """Duman testi: bir soruyu motordan geçirir ve özetini yazar (soru ve cevap metni günlüğe yazılmaz)."""
    cikti = Motor().cevapla.remote(soru, "derin")
    c = cikti["cevap"]
    ozet = {"durum": c["durum"], "guven": c["guven"], "kisa_cevap": len(c["kisa_cevap"]),
            "gerekce": len(c["uygulama"]), "kaynak": len(c["kaynaklar"]), "model": c["model_kullanildi"],
            "olcum": cikti["olcum"], "surum": cikti["surum"]}
    print("DUMAN " + json.dumps(ozet, ensure_ascii=False))
    if not c["kaynaklar"] or not c["model_kullanildi"]:
        raise SystemExit("Duman testi başarısız: kaynak bulunamadı ya da dil modeli çalışmadı")
