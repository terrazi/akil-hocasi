"""Kaggle eğitim hattı: veri aşamasının bağlantıları (öğretmen sahte sunucuyla) ve rapor."""

import importlib.util
import json
import sys
from argparse import Namespace
from pathlib import Path

import pytest

KOK = Path(__file__).resolve().parents[1]


@pytest.fixture
def hat_modulu(tmp_path, monkeypatch):
    spec = importlib.util.spec_from_file_location("akilhocasi_kaggle", KOK / "kaggle" / "akilhocasi_kaggle.py")
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    monkeypatch.setattr(m, "CALISMA", tmp_path / "working")
    monkeypatch.setattr(m, "GECICI", tmp_path / "gecici")
    return m


def test_veri_asamasi_uctan_uca(hat_modulu, kutuphane, tmp_path, monkeypatch):
    import threading
    from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

    sys.path.insert(0, str(Path(__file__).parent))
    import test_damitma
    from test_damitma import IYI

    class Isleyici(BaseHTTPRequestHandler):
        def log_message(self, *a):
            return

        def do_POST(self):
            govde = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            b = json.dumps({"choices": [{"message": {"content": test_damitma._ogretmen_cevabi(govde)}}]}).encode()
            self.send_response(200)
            self.send_header("Content-Length", str(len(b)))
            self.end_headers()
            self.wfile.write(b)

    sunucu = ThreadingHTTPServer(("127.0.0.1", 0), Isleyici)
    threading.Thread(target=sunucu.serve_forever, daemon=True).start()
    monkeypatch.setattr(hat_modulu, "kutuphane_hazirla",
                        lambda veri, dk: (kutuphane, [{"id": "k1", "soru": IYI, "dayanak": ["9999/2"]}]))
    (tmp_path / "gecici").mkdir()
    arg = Namespace(sure_saat=0.3, soru=10, paralel=2, yuva_baglami=4096, ogretmen="Q4_K_M",
                    ogretmen_adres=f"http://127.0.0.1:{sunucu.server_address[1]}", anlamsiz=True, tarama_dk=0, dusunme=False, gorus_dk=0,
                    yazi_orani=0.2)
    hat_modulu.veri(arg)
    sunucu.shutdown()
    cikti = tmp_path / "working" / "akilhocasi_veri"
    manifest = json.loads((cikti / "manifest.json").read_text("utf-8"))
    assert manifest["ornek_toplam"] > 0 and (cikti / "ornekler.jsonl").is_file()
    assert manifest["bu_oturum"]["soru"] >= 1


def test_egitim_raporu(hat_modulu, tmp_path):
    karne = {"notlar": {"dogruluk": 0.8, "muhakeme": 0.5}, "ornek": {"dogruluk": 10}, "basari": 0.6, "kritik": 1,
             "toplam": 10, "ortalama": 0.65}
    yeni = dict(karne, notlar={"dogruluk": 0.9, "muhakeme": 0.7}, basari=0.7, kritik=0)
    bilgi = {"ad": "Akıl Hocası 4B", "temel": "qwen3.5-4b", "egitim": {
        "ornek": 100, "adim": 20, "kayip": [1.2, 0.6], "kapi": True, "gerekce": "iyileşme", "karne_temel": karne,
        "karne_yeni": yeni}}
    hat_modulu.rapor_yaz(tmp_path / "r.md", bilgi, [{"gorev": "sentez"}, {"gorev": "cozumleme"}])
    metin = (tmp_path / "r.md").read_text("utf-8")
    assert "geçti" in metin and "| Doğruluk | 0.8 | 0.9 |" in metin and "%60 → %70" in metin


def test_egitim_paketi_kisisel_veriyi_disarida_tutar(kutuphane, tmp_path):
    import sqlite3
    import zipfile

    from akil_hocasi.ogrenme.motor import OgrenmeMotoru
    from akil_hocasi.yz.kaggle_paketi import paket_olustur
    OgrenmeMotoru(kutuphane, "test")
    with kutuphane.db:
        kutuphane.db.execute("INSERT INTO ogr_olaylar(zaman, soru, durum) VALUES('2026', "
                             "'TC 12345678901 olan personelin izni ne kadar?', 'Doğrulandı')")
        kutuphane.db.execute("INSERT INTO ogr_altin(soru, beklenen_dayanak) VALUES('Aylıksız izin süresi?', '[\"9999/2\"]')")
    m = paket_olustur(kutuphane, tmp_path / "p.zip")
    with zipfile.ZipFile(tmp_path / "p.zip") as z:
        z.extract("kutuphane.db", tmp_path)
        sorular = [json.loads(x) for x in z.read("sorular.jsonl").decode().splitlines()]
    assert m["soru"] == 1 and sorular[0]["kaynak"] == "altin"
    db = sqlite3.connect(tmp_path / "kutuphane.db")
    assert db.execute("SELECT COUNT(*) FROM ogr_olaylar").fetchone()[0] == 0
    assert db.execute("SELECT COUNT(*) FROM maddeler").fetchone()[0] > 0
    m2 = paket_olustur(kutuphane, tmp_path / "p2.zip", gercek_sorular=True)
    with zipfile.ZipFile(tmp_path / "p2.zip") as z:
        metin = z.read("sorular.jsonl").decode()
    assert m2["soru"] == 2 and "12345678901" not in metin                 # izinle bile maskelenmiş


def test_ozel_model_ekleme_ve_secim(tmp_path, monkeypatch):
    from akil_hocasi.config import Ayarlar, Yollar
    from akil_hocasi.library.db import Kutuphane
    from akil_hocasi.yz.yonetici import YZYoneticisi
    yollar = Yollar(tmp_path / "veri").olustur()
    yz = YZYoneticisi(yollar, Ayarlar(yollar.ayarlar), Kutuphane(yollar.veritabani))
    monkeypatch.setattr("akil_hocasi.yz.yonetici.bellek_gb", lambda: (8.0, 4.0))
    klasor = yz.model_klasoru()
    (klasor / "qwen3.5-4b.gguf").write_bytes(b"GGUF" + b"0" * 10)
    (klasor / "qwen3.5-4b.json").write_text(json.dumps({"kimlik": "qwen3.5-4b", "tur": "sohbet", "ad": "Qwen3.5 4B"}))
    disari = tmp_path / "indirilen"
    disari.mkdir()
    (disari / "akilhocasi-4b-20261110.gguf").write_bytes(b"GGUF" + b"1" * 10)
    (disari / "akilhocasi-4b-20261110.json").write_text(json.dumps({
        "kimlik": "akilhocasi-4b-20261110", "ad": "Akıl Hocası 4B", "tur": "sohbet", "temel": "qwen3.5-4b",
        "en_az_bellek_gb": 7.5, "oncelik": 80, "egitim": {"kapi": True}}))
    b = yz.ozel_model_ekle(disari / "akilhocasi-4b-20261110.gguf")
    assert b["kimlik"] == "akilhocasi-4b-20261110" and Path(b["yol"]).is_file()
    assert yz.secili("sohbet")["kimlik"] == "akilhocasi-4b-20261110"          # kapıyı geçen eğitilmiş model öncelikli
    yz.ust_bilgi_guncelle(b["kimlik"], yerel_sinav={"sonuc": "reddedildi"})
    assert yz.secili("sohbet")["kimlik"] == "qwen3.5-4b"                       # yerel sınavda kötü çıkarsa temel
    (disari / "kapisiz.gguf").write_bytes(b"GGUF" + b"2" * 10)
    (disari / "kapisiz.json").write_text(json.dumps({"kimlik": "kapisiz", "tur": "sohbet", "egitim": {"kapi": False}}))
    yz.ozel_model_ekle(disari / "kapisiz.gguf")
    assert yz.secili("sohbet")["kimlik"] == "qwen3.5-4b"                       # kapıyı geçmeyen kendiliğinden seçilmez
    assert yz.sil("kapisiz")
    yz.ust_bilgi_guncelle(b["kimlik"], yerel_sinav={})
    for ad, tarih in (("akilhocasi-4b-20261117", "2026-11-17T02:00:00"), ("akilhocasi-4b-20261103", "2026-11-03")):
        (disari / f"{ad}.gguf").write_bytes(b"GGUF" + b"3" * 10)
        (disari / f"{ad}.json").write_text(json.dumps({"kimlik": ad, "tur": "sohbet", "oncelik": 80,
                                                       "egitim": {"kapi": True, "tarih": tarih}}))
        yz.ozel_model_ekle(disari / f"{ad}.gguf")
    assert yz.secili("sohbet")["kimlik"] == "akilhocasi-4b-20261117"           # eşit öncelikte en yeni eğitim
    sahte = disari / "sahte.gguf"
    sahte.write_bytes(b"XXXX")
    with pytest.raises(Exception, match="GGUF"):
        yz.ozel_model_ekle(sahte)


def test_defterler_gecerli_ve_betigi_cagirir():
    for ad, komut in (("1_veri_uretimi.ipynb", "akilhocasi_kaggle.py veri"),
                      ("2_egitim_ve_sinama.ipynb", "akilhocasi_kaggle.py {KOMUT}")):
        d = json.loads((KOK / "kaggle" / ad).read_text("utf-8"))
        kod = "".join("".join(h["source"]) for h in d["cells"] if h["cell_type"] == "code")
        assert komut in kod and "git clone --depth 1 https://github.com/terrazi/akil-hocasi" in kod
        assert d["metadata"]["kaggle"]["isInternetEnabled"] is True
        if "KOMUT" in komut:
            assert 'KOMUT = "egit"' in kod
    assert "Eğitilmiş modeli ekle" in (KOK / "kaggle" / "BENIOKU.md").read_text("utf-8")


def test_veri_turlari_birlestirilir(hat_modulu, tmp_path):
    t1, t2, hedef = tmp_path / "t1", tmp_path / "t2", tmp_path / "h"
    for d, satir in ((t1, ["a", "b"]), (t2, ["b", "c"])):
        d.mkdir()
        (d / "ornekler.jsonl").write_text("\n".join(satir) + "\n", "utf-8")
        (d / "kutuphane.db").write_text(d.name, "utf-8")
    hat_modulu.birlestir([t1, t2], hedef)
    assert (hedef / "ornekler.jsonl").read_text("utf-8").split() == ["a", "b", "c"]
    assert (hedef / "kutuphane.db").read_text("utf-8") == "t2"                 # en yeni turun kütüphanesi


def test_kaggle_api_defter_ayarlarini_yazar():
    spec = importlib.util.spec_from_file_location("kaggle_api", KOK / "kaggle" / "kaggle_api.py")
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    d = m.defter_hazirla("egit", {"OGRENCI": "2B", "SURE_SAAT": 9.5, "EPOCH": 1})
    kod = "".join("".join(h["source"]) for h in d["cells"] if h["cell_type"] == "code")
    assert "OGRENCI = '2B'" in kod and "SURE_SAAT = 9.5" in kod and "EPOCH = 1" in kod
    assert "# 8 GB bilgisayarlar" in kod                                      # açıklamalar korunur


def test_kontrol_noktasindan_uyarlayici(tmp_path, hat_modulu):
    kg = hat_modulu
    k = tmp_path / "egitim"
    for adim in (20, 40):
        n = k / f"checkpoint-{adim}"
        n.mkdir(parents=True)
        (n / "adapter_config.json").write_text("{}")
        (n / "adapter_model.safetensors").write_bytes(b"x" * adim)
        (n / "optimizer.pt").write_bytes(b"o")
        (n / "trainer_state.json").write_text(json.dumps({"global_step": adim, "epoch": adim / 100, "log_history": [
            {"loss": 0.9}, {"loss": 0.6}, {"train_runtime": 1}]}))
    (k / "checkpoint-60").mkdir()                                  # yarım yazılmış nokta (uyarlayıcı yok) sayılmaz
    son = kg.son_kontrol_noktasi(k)
    assert son.name == "checkpoint-40"
    u, ist = tmp_path / "lora", tmp_path / "ist.json"
    kg.kontrol_noktasini_al(son, u, ist, 100)
    assert (u / "adapter_model.safetensors").stat().st_size == 40 and not (u / "optimizer.pt").exists()
    d = json.loads(ist.read_text())
    assert d["adim"] == 40 and d["kayip"] == [0.9, 0.6] and d["kontrol_noktasi"] == "checkpoint-40"


def test_sinav_ayrintisi_kritigin_kaynagini_ayirir(hat_modulu, tmp_path):
    """Kritik hata: doğru madde taramada hiç yok (tarama), havuzda var ama sunulmadı (seçme), sunuldu ama
    kullanılmadı (model). Ayrıntı dosyası günlüğe okunur satır olarak basılır."""
    from types import SimpleNamespace as N

    def cevap(kaynak, havuz, sunulan):
        return N(kaynaklar=[N(pasaj=N(belge_kimlik=a.split("/")[0], madde_no=a.split("/")[1])) for a in kaynak],
                 tarama={"havuz": havuz, "sunulan": sunulan}, durum=N(value="Doğrulandı"), denetim={},
                 kisa_cevap=[N(metin="Kısa cevap.")])

    sorular = [{"id": "g-1", "tur": "gercek", "soru": "Soru 1", "beklenen_dayanak": ["657/36"]},
               {"id": "g-2", "tur": "gercek", "soru": "Soru 2", "beklenen_dayanak": ["657/36"]},
               {"id": "klv-1", "tur": "kilavuz", "soru": "Soru 3", "beklenen_dayanak": ["657/36"]},
               {"id": "s-1", "tur": "sentetik", "soru": "Soru 4", "beklenen_dayanak": ["657"]}]
    yanlis = cevap(["657/37"], ["657/37"], ["657/37"])                       # tarama
    secme = cevap(["657/37"], ["657/37", "657/36"], ["657/37"])               # seçme
    model = cevap(["657/37"], ["657/36", "657/37"], ["657/36", "657/37"])     # model
    dogru = cevap(["657/36"], ["657/36"], ["657/36"])
    sonuclar = {"temel": [(yanlis, {}, False, True), (secme, {}, False, True), (model, {}, False, True),
                          (dogru, {}, True, False)],
                "yeni": [(dogru, {}, True, False)] * 4}
    dosya = tmp_path / "sinav_ayrinti.jsonl"
    t = hat_modulu.ayrinti_yaz(sorular, sonuclar, [0, 1, 2, 3], dosya)
    assert t["temel"]["tarama"] == 1 and t["temel"]["secme"] == 1 and t["temel"]["model"] == 1
    assert t["temel"]["kilavuz:model"] == 1 and "yeni" not in t
    satirlar = [json.loads(s) for s in dosya.read_text("utf-8").splitlines()]
    assert satirlar[1]["temel"]["havuz_sira"] == 2 and satirlar[1]["temel"]["sunulan_sira"] == 0
    assert satirlar[3]["yeni"]["sunulan_sira"] == 1                       # yalnız belge beklenen: 657/... eşleşir
    spec = importlib.util.spec_from_file_location("kaggle_api", KOK / "kaggle" / "kaggle_api.py")
    api = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(api)
    ozet = api.ayrinti_satiri(dosya.read_text("utf-8").splitlines()[0])
    assert "KRİTİK" in ozet and "h0 s0" in ozet and "beklenen=657/36" in ozet


def test_teshis_sinavi_surumu_yeniden_yayimlamaz(tmp_path, monkeypatch, capsys):
    spec = importlib.util.spec_from_file_location("surum_yayinla", KOK / "kaggle" / "surum_yayinla.py")
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    cikti = tmp_path / "kaggle_cikti" / "akilhocasi_model"
    cikti.mkdir(parents=True)
    (cikti / "akilhocasi-4b-20261128.gguf").write_bytes(b"GGUF" * 10)
    (cikti / "akilhocasi-4b-20261128.json").write_text(json.dumps(
        {"kimlik": "akilhocasi-4b-20261128", "teshis": True, "egitim": {"kapi": False}}), "utf-8")
    cagrilar = []
    monkeypatch.setattr(m.subprocess, "run", lambda *a, **k: cagrilar.append(a))
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(sys, "argv", ["surum_yayinla.py", str(tmp_path / "kaggle_cikti")])
    m.main()
    assert not cagrilar and "yeniden yayımlanmadı" in capsys.readouterr().out


def test_hat_tarama_izini_kaydeder(kutuphane):
    """Cevap, aday havuzunu ve modele sunulan kaynakları anahtar olarak taşır (sınav teşhisi için)."""
    from akil_hocasi.answer.dogrulama import DogrulamaMotoru
    from akil_hocasi.answer.hat import CevapHatti
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, ()))
    c = hat.cevapla("Memurun yıllık izni kaç gündür?", "derin", kayit=False)
    assert {"havuz", "sunulan", "sabit"} <= set(c.tarama)
    assert all("/" in a for a in c.tarama["havuz"] + c.tarama["sunulan"])
    assert c.tarama["sunulan"] and set(c.tarama["sunulan"]) <= set(c.tarama["havuz"]) | set(c.tarama["sunulan"])


def test_personel_sorulari_sinava_girer_egitime_girmez(hat_modulu, tmp_path):
    from akil_hocasi.crawler.kaynaklar import CEKIRDEK_KANUNLAR, CEKIRDEK_YONETMELIKLER
    sorular = hat_modulu.kullanici_sorulari()
    assert len({x["id"] for x in sorular}) == len(sorular) > 100
    belgeler = {no for no, _ in CEKIRDEK_KANUNLAR} | {f"MEV:{t}.{te}.{no}" for no, _, t, te in CEKIRDEK_YONETMELIKLER}
    assert all(d.split("/")[0] in belgeler or d.startswith("TOGÜ.YÖN.") or d == "MEV:8.5.15455"
               for x in sorular for d in x["beklenen_dayanak"])
    (tmp_path / "sinav.jsonl").write_text("", "utf-8")
    sinav = hat_modulu.sinav_sorulari(tmp_path, 500)
    assert {x["id"] for x in sinav} <= {x["id"] for x in sorular if x["beklenen_dayanak"]} and len(sinav) > 50


def test_sinav_sorulari_sirasi_ve_yarilar(hat_modulu, tmp_path, monkeypatch):
    monkeypatch.setattr(hat_modulu, "kullanici_sorulari", list)
    satir = lambda **x: json.dumps(x, ensure_ascii=False) + "\n"  # noqa: E731
    (tmp_path / "gercek_sinav.jsonl").write_text(
        satir(id="g-1", soru="G1", beklenen_dayanak=["657/36"], tur="gercek")
        + satir(id="g-2", soru="G2", beklenen_dayanak=["657/37"], tur="gercek")
        + satir(id="g-3", soru="G3", beklenen_dayanak=["657/38"], tur="gercek")
        + satir(id="klv-1", soru="K1", beklenen_dayanak=["KLV:EBYS:x/3"]), "utf-8")
    (tmp_path / "sinav.jsonl").write_text(satir(id="s1", soru="S1", beklenen_dayanak=["657"]), "utf-8")
    s = hat_modulu.sinav_sorulari(tmp_path, 100)
    assert [x["id"] for x in s] == ["g-1", "g-2", "klv-1", "s1", "g-3"]
    assert [x["tur"] for x in s] == ["gercek", "gercek", "kilavuz", "sentetik", "gercek"]
    assert len(hat_modulu.sinav_sorulari(tmp_path, 3)) == 3
    yarilar = {hat_modulu._yari(f"g-{i}") for i in range(40)}
    assert yarilar == {"ayar", "kontrol"} and hat_modulu._yari("g-7") == hat_modulu._yari("g-7")


def test_yalniz_tarama_cevap_yazmadan_kaynaklari_dondurur(kutuphane):
    from akil_hocasi.answer.dogrulama import DogrulamaMotoru
    from akil_hocasi.answer.hat import CevapHatti
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, ()))
    c = hat.cevapla("Memurun yıllık izni kaç gündür?", "derin", kayit=False, yalniz_tarama=True)
    assert c.tarama["sunulan"] and c.kaynaklar and not c.kisa_cevap


def test_veri_turlari_olusturma_zamanina_gore_siralanir(hat_modulu, tmp_path, monkeypatch):
    """Girdi bağlama noktasında dosya zamanları güvenilmez: tur sırası manifestteki oluşturma zamanından."""
    import os
    yollar = []
    for ad, zaman, mtime in (("akilhocasi-veri-2", "2026-11-21T10:00:00", 1000), ("akilhocasi-veri-1",
                                                                                  "2026-11-08T10:00:00", 2000)):
        d = tmp_path / ad / "akilhocasi_veri"
        d.mkdir(parents=True)
        (d / "manifest.json").write_text(json.dumps({"olusturma": zaman}), "utf-8")
        os.utime(d / "manifest.json", (mtime, mtime))
        yollar.append(d / "manifest.json")
    monkeypatch.setattr(hat_modulu, "girdide_bul", lambda desen: yollar)
    assert [d.parent.name for d in hat_modulu.onceki_veriler()] == ["akilhocasi-veri-1", "akilhocasi-veri-2"]


def test_isinma_uyarlayicisi_model_veri_setinden_alinir(hat_modulu, tmp_path, monkeypatch):
    """Önceki modelin uyarlayıcısı (veri setinde düz adlarla lora__*) yerel klasöre kurulur; taban ya da LoRA boyu
    uymazsa ısınma yapılmaz."""
    d = tmp_path / "input" / "akilhocasi-model"
    d.mkdir(parents=True)
    (d / "akilhocasi-4b-20261212.gguf").write_bytes(b"GGUF")
    (d / "lora__adapter_config.json").write_text(json.dumps(
        {"r": 32, "base_model_name_or_path": "unsloth/qwen3.5-4b-unsloth-bnb-4bit"}), "utf-8")
    (d / "lora__adapter_model.safetensors").write_bytes(b"agirlik")
    monkeypatch.setattr(hat_modulu, "girdide_bul", lambda desen: sorted(d.glob(desen)))
    monkeypatch.setattr(hat_modulu, "GECICI", tmp_path / "gecici")
    k = hat_modulu.isinma_klasoru("akilhocasi-4b-20261212", "unsloth/Qwen3.5-4B", 32)
    assert k is not None and (k / "adapter_config.json").is_file() and (k / "adapter_model.safetensors").is_file()
    assert hat_modulu.isinma_klasoru("akilhocasi-4b-20990101", "unsloth/Qwen3.5-4B", 32) is None   # başka model
    assert hat_modulu.isinma_klasoru("akilhocasi-4b-20261212", "unsloth/Qwen3.5-4B", 16) is None   # LoRA boyu
    assert hat_modulu.isinma_klasoru("akilhocasi-4b-20261212", "unsloth/Qwen3.5-2B", 32) is None   # taban


def test_paylasilan_derleme_acilmis_klasorden_alinir(hat_modulu, tmp_path, monkeypatch):
    """Kaggle veri setindeki llama_bin.tar.gz'yi açarak bağlar: arşiv yerine klasördeki llama-server kullanılır."""
    d = tmp_path / "input" / "akilhocasi-llama-bin" / "llama_bin"
    d.mkdir(parents=True)
    for ad in ("llama-server", "llama-quantize", "libllama.so"):
        (d / ad).write_bytes(b"x")
    monkeypatch.setattr(hat_modulu, "girdide_bul", lambda desen: sorted((tmp_path / "input").rglob(desen)))
    monkeypatch.setattr(hat_modulu, "GECICI", tmp_path / "gecici")
    monkeypatch.setattr(hat_modulu, "llama_calisiyor", lambda k: True)
    k = hat_modulu.llama_hazirla(gpu=True)
    assert (k / "llama-server").is_file() and (k / "libllama.so").is_file()


def test_iptal_listesindeki_defter_surumu_calismaz(hat_modulu, tmp_path, monkeypatch):
    from types import SimpleNamespace as N
    (tmp_path / "kaggle").mkdir()
    (tmp_path / "kaggle" / "iptal.json").write_text(json.dumps([
        {"komut": "egit", "sure_saat": 7.8, "isinma": "akilhocasi-4b-20261226", "son": "2099-01-01", "not": "eski"},
        {"komut": "egit", "sure_saat": 5.0, "son": "2000-01-01"}]), "utf-8")
    monkeypatch.setattr(hat_modulu, "KOK", tmp_path)
    assert hat_modulu.iptal_kaydi(N(komut="egit", sure_saat=7.8, isinma="akilhocasi-4b-20261226"))["not"] == "eski"
    assert hat_modulu.iptal_kaydi(N(komut="egit", sure_saat=7.6, isinma="akilhocasi-4b-20261226")) is None
    assert hat_modulu.iptal_kaydi(N(komut="egit", sure_saat=5.0, isinma="")) is None          # süresi dolmuş
    assert hat_modulu.iptal_kaydi(N(komut="veri", sure_saat=7.8, isinma="akilhocasi-4b-20261226")) is None


def test_muhakeme_kirilimi_gerekcesiz_hukumleri_nedenine_gore_sayar(hat_modulu):
    from types import SimpleNamespace as N
    d = N(value="Doğrulandı")
    cevaplar = [N(durum=N(value="Doğrudan hüküm yok"), uygulama=[], tarama={}),
                N(durum=d, uygulama=["g"], tarama={"muhakeme": {"taslak": 2, "sinama": 1}}),
                N(durum=d, uygulama=[], tarama={"muhakeme": {"red": True, "alinti": True}}),
                N(durum=d, uygulama=[], tarama={"muhakeme": {"taslak": 0, "sinama": 0}}),
                N(durum=d, uygulama=[], tarama={"muhakeme": {"taslak": 2, "sinama": 0,
                                                              "sinama_testleri": {"Kaynak": 2}}}),
                N(durum=d, uygulama=[], tarama={"muhakeme": {"taslak": 2, "sinama": 1, "duzeltme": 0}}),
                N(durum=d, uygulama=[], tarama={"muhakeme": {"bos_cikti": "ModelHatasi: Model isteği başarısız: "
                                                                          "timed out", "taslak": 0}})]
    assert hat_modulu.muhakeme_kirilimi(cevaplar) == {
        "hukum_yok": 1, "gerekceli": 1, "alintiya_donus": 1, "model_yazmadi": 1, "sinama_sildi": 1,
        "test:Kaynak": 2, "duzeltmede_kayboldu": 1, "bos_cikti": 1, "test:zaman_asimi": 1}


def test_sema_yoklamasi_zorlamayi_ayirt_eder(hat_modulu):
    class Sv:
        def __init__(self, cikti):
            self.cikti = cikti

        def sohbet(self, mesajlar, **k):
            assert k["json_sema"]["properties"]["liste"]["minItems"] == 2
            return self.cikti
    assert hat_modulu.sema_yoklamasi(Sv('{"liste": ["abc", "def"]}'), "t") is True
    assert hat_modulu.sema_yoklamasi(Sv('{"liste": []}'), "t") is False
    assert hat_modulu.sema_yoklamasi(Sv("bozuk"), "t") is False


def test_tarama_denemeleri_her_ayari_olcer(hat_modulu, kutuphane, tmp_path, monkeypatch, capsys):
    monkeypatch.setattr(hat_modulu, "CALISMA", tmp_path)
    s = hat_modulu.servisler(kutuphane)
    hat_modulu.tarama_denemeleri(s.hat, None, [{"soru": "yıllık izin kaç gün", "beklenen_dayanak": ["657/102"],
                                                "tur": "sentetik", "id": "s1"}])
    cikti = capsys.readouterr().out
    assert cikti.count("DENEME [") == 2 * len(hat_modulu.TARAMA_DENEMELERI) and "ilk8=" in cikti


def test_yayimli_modelle_kiyaslanamazsa_kapi_kapanir(hat_modulu, tmp_path, monkeypatch):
    from types import SimpleNamespace
    m = tmp_path / "akilhocasi-4b-20270102-0320.gguf"
    m.write_bytes(b"x")
    karne = {"notlar": {}, "basari": 0.5, "kritik": 0, "toplam": 1, "dogrulanan": 1}
    monkeypatch.setattr(hat_modulu, "llama_dogrula", lambda b, m: b)
    monkeypatch.setattr(hat_modulu, "sina", lambda *a: (karne, karne, (True, "iyi")))
    hat_modulu.sinav_ve_bilgi(tmp_path, tmp_path, m, "qwen3.5-4b", m, SimpleNamespace(ogrenci="4B", sinav=1),
                              "qwen3.5-4b", 8, {}, [], 0)
    b = json.loads(m.with_suffix(".json").read_text("utf-8"))
    assert b["egitim"]["kapi"] is False and "20270102-0320" in b["ad"]


def test_siralama_denemesi_iki_modeli_olcer(hat_modulu, kutuphane, tmp_path, monkeypatch, capsys):
    monkeypatch.setattr(hat_modulu, "CALISMA", tmp_path)
    monkeypatch.setattr(hat_modulu, "model_indir", lambda *a, **k: tmp_path / "m.gguf")

    class S:
        def durdur(self):
            pass
    monkeypatch.setattr(hat_modulu, "sunucu", lambda *a, **k: S())
    monkeypatch.setattr(hat_modulu, "siralama_puanlari", lambda s, soru, b: [float("izin" in x.lower()) for x in b])
    s = hat_modulu.servisler(kutuphane)
    asil = s.hat._sec
    hat_modulu.siralama_denemesi(s.hat, [
        {"soru": "yıllık izin kaç gün", "beklenen_dayanak": ["657/102"], "tur": "gercek", "id": "g1"},
        {"soru": "memurun yıllık izni ne kadardır", "beklenen_dayanak": ["657/102"], "tur": "sentetik", "id": "s1"}],
        tmp_path, float("inf"))
    cikti = capsys.readouterr().out
    assert "SIRALAMA [qwen yalnız]" in cikti and "SIRALAMA [bge karışım 1.0]" in cikti and "2 soru, 0 hata" in cikti
    assert s.hat._sec == asil


def test_siralama_ozeti_dogruyu_one_alir(hat_modulu):
    k = [{"dogru": [False] * 7 + [True], "yari": "ayar", "grup": "gercek", "m": [0.1] * 7 + [0.9]}]
    o = hat_modulu.siralama_ozeti(k, ["m"])
    assert "ilk6=%0.0" in o[0] and any("[m yalnız]" in x and "ilk1=%100.0" in x for x in o)
