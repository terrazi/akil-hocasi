"""Web motoru: girdi doğrulama, iş bırakma ve yoklama, cevabın ağ biçimi, sürüm damgası, hazırlık ve kurulum.

Gerçek GPU ve Modal hesabı gerektirmez: dil modeli yerine sahte llama-server, Modal çağrıları yerine sahte
nesneler kullanılır. Gerçek ortam, kurulum iş akışındaki duman testiyle sınanır."""

import hashlib
import importlib.util
import json
import stat
import sys
from pathlib import Path

import pytest
from conftest import ORNEK_KANUN, ORNEK_YONERGE

from akil_hocasi.web import istek
from akil_hocasi.web.hazirlik import hazirla, icerik_ozeti
from akil_hocasi.web.motor import (
    MotorCekirdegi,
    MotorHatasi,
    MotorYollari,
    cevap_sozlugu,
    hat_kur,
    kur,
    surum_oku,
)
from akil_hocasi.web.surum import kod_ozeti, surum_damgasi

KOK = Path(__file__).resolve().parents[1]
SAHTE = Path(__file__).with_name("sahte_llama_server.py")
SORU = "Memura aylıksız izin en fazla kaç ay verilebilir?"


# ------------------------------------------------------------------ girdi doğrulama
def test_soru_dogrulama():
    assert istek.soru_dogrula("  Yıllık izin kaç gündür?\x00 ", "hizli") == ("Yıllık izin kaç gündür?", "hizli")
    for bozuk in (None, 5, "", "  a ", "x" * (istek.EN_UZUN_SORU + 1)):
        with pytest.raises(istek.GirdiHatasi):
            istek.soru_dogrula(bozuk)
    with pytest.raises(istek.GirdiHatasi):
        istek.soru_dogrula("Geçerli bir soru", "uydurma")


def test_konusma_baglami_sinirlanir():
    assert istek.turlari_dogrula(None) == []
    turlar = [{"soru": f"soru {i}", "ozet": "ö" * 900, "olgular": list(range(40)), "ek": "atılır"} for i in range(7)]
    temiz = istek.turlari_dogrula(turlar)
    assert [t["soru"] for t in temiz] == ["soru 3", "soru 4", "soru 5", "soru 6"]       # yalnız son dört tur
    assert len(temiz[0]["ozet"]) == 600 and len(temiz[0]["olgular"]) == 12 and "ek" not in temiz[0]
    assert temiz[0]["personel_turu"] == "belirsiz"
    for bozuk in ("metin", [{"ozet": "soru yok"}], ["dizgi"]):
        with pytest.raises(istek.GirdiHatasi):
            istek.turlari_dogrula(bozuk)


def test_is_birak_dogrular_ve_kimlik_dondurur():
    gelen = []

    def baslat(soru, mod, turlar):
        gelen.append((soru, mod, turlar))
        return "fc-01ABCDEF"

    assert istek.is_birak({"soru": " Yıllık izin kaç gündür? ", "turlar": [{"soru": "önceki"}]}, baslat) == {"is": "fc-01ABCDEF"}
    assert gelen[0][0] == "Yıllık izin kaç gündür?" and gelen[0][1] == "derin" and gelen[0][2][0]["soru"] == "önceki"
    for bozuk in ([], "metin", {"soru": "x"}, {"soru": "Geçerli soru", "mod": "sinirsiz"}):
        with pytest.raises(istek.GirdiHatasi):
            istek.is_birak(bozuk, baslat)
    assert len(gelen) == 1                                   # geçersiz istek motoru hiç uyandırmaz
    with pytest.raises(istek.GirdiHatasi):
        istek.is_birak({"soru": "Geçerli soru"}, lambda *a: "../etc/passwd")


def test_sonuc_yoklama_durumlari():
    def bekleyen(kimlik, sure):
        raise TimeoutError

    def bozuk(kimlik, sure):
        raise RuntimeError("gizli iç ayrıntı: /veri/model.gguf")

    class OutputExpiredError(Exception):
        pass

    def suresi_dolmus(kimlik, sure):
        raise OutputExpiredError("eski")

    sureler = []

    def biten(kimlik, sure):
        sureler.append(sure)
        return {"cevap": {"durum": "Doğrulandı"}, "surum": "abc"}

    assert istek.sonuc_al("fc-01ABCDEF", 5, bekleyen) == {"durum": "suruyor"}
    hata = istek.sonuc_al("fc-01ABCDEF", 5, bozuk)
    assert hata["durum"] == "hata" and "gizli" not in json.dumps(hata) and hata["tur"] == "RuntimeError"
    assert istek.sonuc_al("fc-01ABCDEF", 5, suresi_dolmus)["tur"] == "yok"
    assert istek.sonuc_al("fc-01ABCDEF", 999, biten) == {"durum": "bitti", "cevap": {"durum": "Doğrulandı"}, "surum": "abc"}
    assert istek.sonuc_al("fc-01ABCDEF", -3, biten)["durum"] == "bitti"
    assert sureler == [istek.EN_UZUN_BEKLEME, 0.0]            # bekleme süresi sınırlanır
    assert istek.sonuc_al("fc-01ABCDEF", 1, lambda k, s: "dizgi")["tur"] == "bicim"
    for kimlik in ("", "a b", "../x", None, "x" * 200):
        with pytest.raises(istek.GirdiHatasi):
            istek.sonuc_al(kimlik, 1, biten)
    with pytest.raises(istek.GirdiHatasi):
        istek.sonuc_al("fc-01ABCDEF", "çok", biten)


# ------------------------------------------------------------------ çekirdek
def _satir_sayilari(kutuphane) -> dict:
    tablolar = [r[0] for r in kutuphane.db.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '%_fts%'")]
    return {t: kutuphane.db.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0] for t in tablolar}


def test_cevap_agda_tasinabilir_ve_ic_alanlari_tasimaz(kutuphane):
    motor = MotorCekirdegi(hat_kur(kutuphane), {"damga": "d1"}, acilis_sn=12.34)
    cikti = motor.cevapla(SORU + " TC 12345678901", "derin")
    metin = json.dumps(cikti, ensure_ascii=False)                       # JSON'a çevrilebilir
    c = cikti["cevap"]
    assert c["kaynaklar"] and c["kaynaklar"][0]["url"].startswith("https://") and c["kaynaklar"][0]["metin"]
    assert c["kisa_cevap"] and c["kisa_cevap"][0]["kaynaklar"]           # her cümle kaynağına bağlı
    assert c["duz_metin"].startswith("Soru:") and c["durum"]
    assert "12345678901" not in metin                                    # kişisel veri maskelenmiş döner
    for ic_alan in ("tarama", "denetim", "dosya_yolu", "olay_id", "takip_id", "cozumleme"):
        assert ic_alan not in c
    assert cikti["surum"] == "d1" and set(cikti["tur"]) == {"soru", "ozet", "olgular", "personel_turu"}
    assert cikti["olcum"]["soguk"] is True and cikti["olcum"]["acilis_sn"] == 12.34
    ikinci = motor.cevapla(SORU, "hizli", [cikti["tur"]])                # konuşma bağlamıyla devam sorusu
    assert ikinci["olcum"]["soguk"] is False and ikinci["olcum"]["acilis_sn"] == 0.0
    assert motor.saglik()["cevaplanan"] == 2 and motor.saglik()["model_hazir"] is False
    with pytest.raises(istek.GirdiHatasi):
        motor.cevapla("", "derin")
    assert cevap_sozlugu(hat_kur(kutuphane).cevapla(SORU, kayit=False))["kaynaklar"]


def test_motor_kayit_tutmaz(kutuphane):
    motor = MotorCekirdegi(hat_kur(kutuphane), {"damga": "d1"})
    once = _satir_sayilari(kutuphane)
    motor.cevapla(SORU, "derin")
    motor.cevapla("Uzay istasyonunda mesai ücreti nasıl hesaplanır?", "derin")      # hüküm yok: takip de açılmaz
    assert _satir_sayilari(kutuphane) == once
    kapandi = []
    m2 = MotorCekirdegi(hat_kur(kutuphane), {"damga": "d1"}, kapatici=lambda: kapandi.append(1))
    m2.kapat()
    m2.kapat()
    assert kapandi == [1]                                               # kapanış bir kez çalışır


# ------------------------------------------------------------------ sürüm damgası
def test_kod_ozeti_icerige_baglidir(tmp_path):
    p = tmp_path / "paket"
    (p / "answer").mkdir(parents=True)
    (p / "ui").mkdir()
    (p / "__init__.py").write_text("x = 1\n")
    (p / "answer" / "hat.py").write_bytes(b"a = 1\nb = 2\n")
    ilk = kod_ozeti(p)
    (p / "ui" / "pencere.py").write_text("arayuz = True\n")              # arayüz cevabı etkilemez
    (p / "answer" / "hat.py").write_bytes(b"a = 1\r\nb = 2\r\n")         # Windows satır sonu
    assert kod_ozeti(p) == ilk and len(ilk) == 12
    (p / "answer" / "hat.py").write_bytes(b"a = 1\nb = 3\n")
    assert kod_ozeti(p) != ilk
    assert len(kod_ozeti()) == 12                                       # gerçek paket


def test_surum_damgasi_her_bileseni_kapsar():
    taban = surum_damgasi("kod", "model", "kutuphane", "anlam", "b1")
    assert taban == surum_damgasi("kod", "model", "kutuphane", "anlam", "b1") and len(taban) == 12
    for degisen in (("kod2", "model", "kutuphane", "anlam", "b1"), ("kod", "model2", "kutuphane", "anlam", "b1"),
                    ("kod", "model", "kutuphane2", "anlam", "b1"), ("kod", "model", "kutuphane", "anlam2", "b1"),
                    ("kod", "model", "kutuphane", "anlam", "b2")):
        assert surum_damgasi(*degisen) != taban


def test_belirli_model_bildirimi(monkeypatch):
    from akil_hocasi.yz import surum_modeli
    from akil_hocasi.yz.indirici import IndirmeHatasi
    bildirim = {"bilgi": {"kimlik": "akilhocasi-4b-20261128"}, "dosya": "akilhocasi-4b-20261128.gguf", "sha256": "ab",
                "parcalar": [{"ad": "akilhocasi-4b-20261128.gguf.001", "sha256": "c1", "boyut": 10}]}
    istenen = []

    class Yanit:
        def __init__(self, veri):
            self.veri = veri

        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

        def read(self):
            return json.dumps(self.veri).encode("utf-8")

    def sahte_istek(url, basliklar=None, zaman_asimi=30):
        istenen.append(url)
        return Yanit(bildirim)

    monkeypatch.setattr(surum_modeli, "_istek", sahte_istek)
    b = surum_modeli.belirli("akilhocasi-4b-20261128")
    kok = "https://github.com/terrazi/akil-hocasi/releases/download/model-akilhocasi-4b-20261128"
    assert istenen == [f"{kok}/model.json"]                              # API değil, doğrudan indirme adresi
    assert b["varliklar"]["akilhocasi-4b-20261128.gguf.001"] == f"{kok}/akilhocasi-4b-20261128.gguf.001"
    assert b["etiket"] == "model-akilhocasi-4b-20261128"
    for bozuk in ("", "a/b", "../x", "x" * 100):
        with pytest.raises(IndirmeHatasi):
            surum_modeli.belirli(bozuk)
    with pytest.raises(IndirmeHatasi):
        surum_modeli.belirli("akilhocasi-4b-20261226")                   # bildirim başka modele ait
    assert len(istenen) == 2


# ------------------------------------------------------------------ hazırlık ve kurulum (sahte llama-server)
@pytest.fixture(scope="module")
def sahte_exe(tmp_path_factory):
    if sys.platform == "win32":
        pytest.skip("sahte sunucu betiği Windows'ta exe olarak çalıştırılamaz (gerçek sunucu öz testte sınanır)")
    d = tmp_path_factory.mktemp("llama")
    exe = d / "llama-server"
    exe.write_text(f"#!/bin/sh\nexec {sys.executable} {SAHTE} \"$@\"\n")
    exe.chmod(exe.stat().st_mode | stat.S_IEXEC)
    return str(exe)


def _birim(tmp_path) -> Path:
    """Kalıcı birim taklidi: kütüphane yüklenmiş, model henüz yok."""
    from akil_hocasi.library.db import Kutuphane
    veri = tmp_path / "veri"
    (veri / "kutuphane").mkdir(parents=True)
    k = Kutuphane(veri / "kutuphane" / "kutuphane.db")
    k.belge_kaydet(tur="kanun", kimlik="9999", baslik="9999 sayılı Örnek Personel Kanunu", metin=ORNEK_KANUN,
                   sha256="a1", kaynak_url="https://www.mevzuat.gov.tr/ornek/9999", kaynak_turu="Mevzuat")
    k.belge_kaydet(tur="togu", kimlik="TOGÜ.USE.999", baslik="TOGÜ Örnek İzin Usul ve Esasları", metin=ORNEK_YONERGE,
                   sha256="b1", kaynak_url="https://kalite.gop.edu.tr/depo/ornek.pdf", kaynak_turu="TOGÜ belgesi")
    k.db.execute("PRAGMA wal_checkpoint(TRUNCATE)")
    k.kapat()
    return veri


def _sahte_getiriciler():
    def model_getir(kimlik, klasor, bildir):
        klasor.mkdir(parents=True, exist_ok=True)
        yol = klasor / "akilhocasi-4b-sinama.gguf"
        yol.write_bytes(b"GGUF sahte dil modeli")
        return yol, {"kimlik": kimlik or "akilhocasi-4b-sinama", "sha256": hashlib.sha256(yol.read_bytes()).hexdigest()}

    def anlam_getir(klasor, bildir):
        klasor.mkdir(parents=True, exist_ok=True)
        yol = klasor / "anlam-sinama.gguf"
        yol.write_bytes(b"GGUF sahte anlam modeli")
        return yol, {"kimlik": "anlam-sinama", "havuzlama": "last", "talimat": ""}

    def sira_getir(klasor, bildir):
        yol = klasor / "sira-sinama.gguf"
        yol.write_bytes(b"GGUF sahte siralama modeli")
        return yol, {"kimlik": "sira-sinama"}

    return {"model_getir": model_getir, "anlam_getir": anlam_getir, "sira_getir": sira_getir}


def _sha(yol: Path) -> str:
    return hashlib.sha256(yol.read_bytes()).hexdigest()


def test_hazirlik_ve_motor_kurulumu(tmp_path, sahte_exe):
    veri = _birim(tmp_path)
    with pytest.raises(MotorHatasi):
        surum_oku(veri)                                                  # hazırlık çalışmadan motor açılmaz
    iletiler = []
    surum = hazirla(veri, tmp_path / "gecici", llama="b1", llama_exe=sahte_exe, bildir=iletiler.append,
                    kod="kod1", **_sahte_getiriciler())
    assert surum == json.loads((veri / "surum.json").read_text("utf-8")) == surum_oku(veri)
    assert surum["kutuphane"]["belge"] == 2 and surum["kutuphane"]["vektor"] > 0
    assert surum["model"]["dosya"] == "model/akilhocasi-4b-sinama.gguf" and surum["anlam"]["dosya"].startswith("modeller/")
    assert surum["sira"]["dosya"] == "modeller/sira-sinama.gguf"
    assert any("vektörlendi" in i for i in iletiler)
    rehber = json.loads((veri / "rehber.json").read_text("utf-8"))
    assert {"EBYS", "MYS", "KBS"} <= {r["kimlik"] for r in rehber}
    # İkinci hazırlık: vektörler hazır, kütüphane dosyasına dokunulmaz, damga değişmez
    db = veri / "kutuphane" / "kutuphane.db"
    onceki = _sha(db)
    tekrar = hazirla(veri, tmp_path / "gecici", llama="b1", llama_exe=sahte_exe, bildir=lambda m: None,
                     kod="kod1", **_sahte_getiriciler())
    assert tekrar["damga"] == surum["damga"] and _sha(db) == onceki
    # Kod değişirse damga da değişir (ön kapı eski motoru ayırt eder)
    assert hazirla(veri, tmp_path / "gecici", llama="b1", llama_exe=sahte_exe, bildir=lambda m: None,
                   kod="kod2", **_sahte_getiriciler())["damga"] != surum["damga"]

    motor = kur(MotorYollari(veri, tmp_path / "kap", sahte_exe))
    try:
        saglik = motor.saglik()
        assert saglik["model_hazir"] and saglik["anlam_hazir"] and saglik["surum"] == surum_oku(veri)["damga"]
        cikti = motor.cevapla(SORU, "derin")
        assert cikti["cevap"]["model_kullanildi"] is True and cikti["cevap"]["kaynaklar"]
        assert cikti["olcum"]["soguk"] is True and cikti["olcum"]["acilis_sn"] > 0
        json.dumps(cikti)
        assert _sha(db) == onceki                                       # motor birime yazmaz (yerel kopyayla çalışır)
    finally:
        motor.kapat()
    assert all(s.surec is None for s in (motor.hat.model.sunucu, motor.hat.anlam.sunucu))


def test_icerik_ozeti_vektorden_ve_satir_sirasindan_bagimsiz(tmp_path, kutuphane):
    from akil_hocasi.library.db import Kutuphane
    ilk = icerik_ozeti(kutuphane)
    assert ilk[1] == 2 and ilk[2] > 0
    diger = Kutuphane(tmp_path / "diger.db")                             # aynı belgeler ters sırayla yüklenir
    try:
        diger.belge_kaydet(tur="togu", kimlik="TOGÜ.USE.999", baslik="TOGÜ Örnek İzin Usul ve Esasları",
                           metin=ORNEK_YONERGE, sha256="b1", kaynak_url="https://kalite.gop.edu.tr/depo/ornek.pdf",
                           kaynak_turu="TOGÜ belgesi", yayin_tarihi="2024-01-01")
        diger.belge_kaydet(tur="kanun", kimlik="9999", baslik="9999 sayılı Örnek Personel Kanunu", metin=ORNEK_KANUN,
                           sha256="a1", kaynak_url="https://www.mevzuat.gov.tr/ornek/9999", kaynak_turu="Mevzuat")
        assert icerik_ozeti(diger) == ilk
        diger.belge_kaydet(tur="kanun", kimlik="8888", baslik="8888 sayılı Başka Kanun",
                           metin=ORNEK_KANUN.replace("6 ay", "9 ay"), sha256="c1",
                           kaynak_url="https://www.mevzuat.gov.tr/ornek/8888", kaynak_turu="Mevzuat")
        assert icerik_ozeti(diger)[0] != ilk[0]
    finally:
        diger.kapat()


def test_hazirlik_kutuphanesiz_calismaz(tmp_path):
    with pytest.raises(MotorHatasi):
        hazirla(tmp_path / "bos", tmp_path / "gecici", bildir=lambda m: None, **_sahte_getiriciler())


# ------------------------------------------------------------------ Modal uygulaması (ağ katmanı)
@pytest.fixture
def modal_uygulamasi(tmp_path, monkeypatch):
    pytest.importorskip("modal")
    pytest.importorskip("fastapi")
    pytest.importorskip("httpx")
    spec = importlib.util.spec_from_file_location("akilhocasi_modal_sinama", KOK / "web" / "motor" / "akilhocasi_modal.py")
    m = importlib.util.module_from_spec(spec)
    monkeypatch.setitem(sys.modules, "akilhocasi_modal_sinama", m)
    spec.loader.exec_module(m)
    monkeypatch.setattr(m, "VERI", tmp_path)
    return m


def test_modal_uygulamasi_tanimi(modal_uygulamasi):
    m = modal_uygulamasi
    assert m.KOD == kod_ozeti() and m.GPU and m.BEKLEME_SN > 0 and m.EN_COK_MOTOR >= 1
    assert m.ORTAM["AKILHOCASI_KOD"] == m.KOD and all(isinstance(v, str) for v in m.ORTAM.values())
    kaynak = (KOK / "web" / "motor" / "akilhocasi_modal.py").read_text("utf-8")
    assert kaynak.count("requires_proxy_auth=True") == 1 and "asgi_app()" not in kaynak     # tek uç, anahtarsız değil
    assert "read_only()" in kaynak                                       # motor birimi salt okunur bağlar


@pytest.mark.filterwarnings("ignore::UserWarning")
def test_modal_ag_katmani(modal_uygulamasi, tmp_path, monkeypatch):
    import modal
    from fastapi.testclient import TestClient
    m = modal_uygulamasi
    birakilan = []

    class SahteCagri:
        object_id = "fc-01SINAMA"

    class SahteYontem:
        def __init__(self, ad):
            self.ad = ad

        def spawn(self, *a):
            birakilan.append((self.ad, a))
            return SahteCagri()

    class SahteMotor:
        cevapla = SahteYontem("cevapla")
        yaz = SahteYontem("yaz")
        isit = SahteYontem("isit")

    class SahteSonuc:
        def __init__(self, kimlik):
            self.kimlik = kimlik

        def get(self, timeout=None):
            if self.kimlik == "fc-01BEKLEYEN":
                raise TimeoutError
            return {"cevap": {"durum": "Doğrulandı"}, "surum": "d1", "olcum": {"sure_sn": 1.0}}

    monkeypatch.setattr(m, "Motor", SahteMotor)
    monkeypatch.setattr(modal.FunctionCall, "from_id", staticmethod(lambda kimlik: SahteSonuc(kimlik)))
    monkeypatch.setattr(m.birim, "reload", lambda: None)
    istemci = TestClient(m.web.local())

    assert istemci.get("/saglik").json()["durum"] == "hazirlanmamis"
    (tmp_path / "surum.json").write_text(json.dumps({"damga": "d1", "kod": m.KOD, "model": {"kimlik": "akilhocasi-4b"},
                                                     "kutuphane": {"belge": 2, "madde": 9}}), "utf-8")
    saglik = istemci.get("/saglik").json()
    assert saglik["durum"] == "hazir" and saglik["surum"] == "d1" and saglik["motor"]["bekleme_sn"] == m.BEKLEME_SN
    (tmp_path / "surum.json").write_text(json.dumps({"damga": "d0", "kod": "eski", "model": {}}), "utf-8")
    assert istemci.get("/saglik").json()["durum"] == "surum_uyumsuz"     # kod güncellendi, hazırlık yenilenmedi
    assert birakilan == []                                               # sağlık yoklaması GPU'yu uyandırmaz

    y = istemci.post("/soru", json={"soru": SORU, "mod": "derin", "turlar": [{"soru": "önceki"}]})
    assert y.status_code == 200 and y.json() == {"is": "fc-01SINAMA"}
    assert birakilan[0][0] == "cevapla" and birakilan[0][1][0] == SORU and birakilan[0][1][2][0]["soru"] == "önceki"
    y = istemci.post("/soru", json={"soru": ""})
    assert y.status_code == 400 and y.json()["durum"] == "hata" and len(birakilan) == 1
    assert istemci.post("/soru", json=["liste"]).status_code == 400

    assert istemci.get("/sonuc", params={"is": "fc-01BEKLEYEN", "bekle": 1}).json() == {"durum": "suruyor"}
    bitti = istemci.get("/sonuc", params={"is": "fc-01SINAMA"}).json()
    assert bitti["durum"] == "bitti" and bitti["surum"] == "d1"
    assert istemci.get("/sonuc", params={"is": "../x"}).status_code == 400
    assert istemci.post("/isit").json() == {"is": "fc-01SINAMA"} and birakilan[-1][0] == "isit"
    y = istemci.post("/yazi", json={"tur": "gorus", "talimat": "Birimimizin görüşü olumludur.", "ek": 1})
    assert y.json() == {"is": "fc-01SINAMA"} and birakilan[-1][0] == "yaz" and "ek" not in birakilan[-1][1][0]
    n = len(birakilan)
    assert istemci.post("/yazi", json={"tur": "gorus"}).status_code == 400
    assert istemci.post("/yazi/denetle", json={"cevap": {}}).status_code == 400
    assert istemci.post("/metin", content=b"MZ exe").json()["tur"] == "girdi"
    assert istemci.get("/rehber").json() == {"sistemler": []} and len(birakilan) == n
    assert istemci.get("/docs").status_code == 404                       # belge sayfaları kapalı


# ------------------------------------------------------------------ kütüphanenin Kaggle çıktısından alınması
def test_kutuphane_kaggle_ciktisindan_alinir(tmp_path, monkeypatch, capsys):
    from types import SimpleNamespace
    spec = importlib.util.spec_from_file_location("kaggle_api_web", KOK / "kaggle" / "kaggle_api.py")
    api = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(api)
    kaynak = _birim(tmp_path) / "kutuphane" / "kutuphane.db"
    cagrilar = []

    def sahte_kaggle(*arg, yakala=False):
        cagrilar.append(arg)
        hedef = Path(arg[arg.index("-p") + 1]) / "akilhocasi_veri"      # defter çıktısı alt klasörde gelir
        hedef.mkdir(parents=True)
        (hedef / "kutuphane.db").write_bytes(kaynak.read_bytes())
        return ""

    monkeypatch.setattr(api, "kullanici", lambda: "ornek")
    monkeypatch.setattr(api, "kaggle", sahte_kaggle)
    hedef = tmp_path / "inen"
    api.kutuphane_indir(SimpleNamespace(tur=5, hedef=str(hedef)))
    assert cagrilar[0][:3] == ("kernels", "output", "ornek/akilhocasi-veri-5") and "--file-pattern" in cagrilar[0]
    assert api.kutuphane_ozeti(hedef / "kutuphane.db")[0] == 2 and "2 belge" in capsys.readouterr().out
    monkeypatch.setattr(api, "kaggle", lambda *a, **k: "")              # çıktıda kütüphane yok
    with pytest.raises(SystemExit):
        api.kutuphane_indir(SimpleNamespace(tur=5, hedef=str(tmp_path / "bos")))


# ------------------------------------------------------------------ resmî yazı
def test_yazi_hazirlanir_duzenlenir_ve_word_olur(kutuphane, tmp_path):
    import base64
    import io

    import docx

    from akil_hocasi.web import yazi as w
    motor = MotorCekirdegi(hat_kur(kutuphane), {"damga": "d1"}, acilis_sn=3)
    y = motor.yaz({"tur": "bilgi_isteme", "muhatap": "Personel Daire Başkanlığı", "arastir": False,
                   "talimat": "Birimimizde görevli personelin 2026 yılı izin listesinin gönderilmesi gerekmektedir.",
                   "ekler": ["İzin formu (1 sayfa)"], "profil": {"birim": "Tokat Meslek Yüksekokulu Müdürlüğü"}})
    c = y["cevap"]
    json.dumps(y)
    assert y["olcum"]["soguk"] is True and c["durum"] == "TASLAK" and c["sayfa"]["baslik"][0] == "T.C."
    assert "Personel Daire Başkanlığı" in c["sayfa"]["muhatap"][0].title() or c["sayfa"]["muhatap"][0]
    assert c["sayfa"]["sayi"] == "[EBYS verecek]" and c["sayfa"]["tarih"].startswith("[")   # sayı ve tarih uydurulmaz
    assert "MUHATAP:" in c["ebys"] and c["kontrol"]
    belge = docx.Document(io.BytesIO(base64.b64decode(c["word"])))
    assert any("izin listesi" in p.text for p in belge.paragraphs)
    # elle düzenleme: değişen paragraf kullanıcı beyanıdır; biçim denetimi yeniden çalışır
    yeni = w.yeniden_denetle({"cevap": c, "konu": "izin listesi", "metin": "Liste 15.01.2027 tarihine kadar gönderilmelidir."
                              "\n\nGereğini rica ederim."})
    assert yeni["sayfa"]["paragraflar"][0].startswith("Liste 15.01.2027")
    assert any(k["baslik"] == "Elle düzenleme" for k in yeni["kontrol"])
    for bozuk in ({}, {"cevap": {"yazi": 5}, "metin": "a"}, {"cevap": c, "metin": " "}):
        with pytest.raises(istek.GirdiHatasi):
            w.yeniden_denetle(bozuk)
    yol = tmp_path / "gelen.docx"
    belge.save(yol)
    assert "izin listesi" in w.dosyadan_metin(yol.read_bytes())


def test_yazi_girdisi_sinirlanir():
    from akil_hocasi.web.yazi import yazi_dogrula
    for bozuk in (None, {}, {"talimat": "x", "tur": "yok"}, {"talimat": 5}, {"talimat": "x" * 4001},
                  {"talimat": "x", "makam": "kral"}, {"talimat": "x", "ekler": "metin"}, {"gelen": "x" * 20001}):
        with pytest.raises(istek.GirdiHatasi):
            yazi_dogrula(bozuk)


def test_web_sistem_katalogu_guncel():
    spec = importlib.util.spec_from_file_location("sistemler_yaz", KOK / "web" / "sistemler_yaz.py")
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    assert m.HEDEF.read_text("utf-8") == m.icerik(), "python web/sistemler_yaz.py çalıştırın"
