"""Bilgisayara kurulan tarayıcı sürümü: giriş, onay, yapay zekâ sırası, sıradakine geçiş, gizlilik ve ağ güvenliği."""

import copy
import io
import json
import time
import types
import urllib.error
import urllib.request

import pytest

from akil_hocasi.answer import web_arastirma as wa
from akil_hocasi.answer.llm import BosModel
from akil_hocasi.web.motor import hat_kur
from akil_hocasi.yerel import gemini as gm
from akil_hocasi.yerel import zincir as zn
from akil_hocasi.yerel.depo import Depo
from akil_hocasi.yerel.sunucu import Uygulama, YerelSunucu

SORU = "Memura aylıksız izin en fazla kaç ay verilebilir?"
TC = "10000000146"                                       # sağlaması tutan örnek numara


class Arama:
    """Sahte internet araması; gelen sorguları saklar."""
    SAYFA = {"title": "Aylıksız izin nasıl alınır?", "url": "https://www.blog.example/izin",
             "raw_content": "Aylıksız izin başvurusu için önce EBYS üzerinden “Yeni Evrak” düğmesine basılır ve dilekçe yazılır.\n"
                            "Aylıksız izin dilekçesi en az 15 gün önce verilmelidir."}

    def __init__(self, sonuc=None, hata=None):
        self.sonuc, self.hata, self.gelen = [self.SAYFA] if sonuc is None else sonuc, hata, []

    def ara(self, sorgu, n=6):
        self.gelen.append(sorgu)
        if self.hata:
            raise self.hata
        return self.sonuc


class Model:
    """Kaynaktan cevap yazan ya da istenirse hata veren / hüküm bulamayan model."""
    hazir, dusunme_destegi = True, False

    def __init__(self, ad="m", hata=None, hukum=True):
        self.ad, self.hata, self.hukum, self.gelen = ad, hata, hukum, []

    def sohbet(self, mesajlar, max_tokens=900, sicaklik=0.2, json_mod=False, json_sema=None, dusunme=False, akis=None):
        self.gelen.append(json.dumps(mesajlar, ensure_ascii=False))
        if self.hata:
            raise self.hata
        alanlar = (json_sema or {}).get("properties", {})
        if "bulgular" in alanlar:
            return json.dumps({"bulgular": [{"metin": "Dilekçe en az 15 gün önce verilir.", "kaynaklar": ["W1"]},
                                            {"metin": "Dilekçe en az 45 gün önce verilir.", "kaynaklar": ["W1"]},
                                            {"metin": "Kaynağı olmayan bilgi.", "kaynaklar": []}],
                               "adimlar": [{"metin": "“Yeni Evrak” düğmesine basılır.", "kaynaklar": ["W1"]},
                                           {"metin": "“Hızlı Onay” düğmesine basılır.", "kaynaklar": ["W1"]}], "dikkat": []}, ensure_ascii=False)
        if "kisa_cevap" in alanlar and self.hukum:
            c = [{"metin": "Memura isteği üzerine en fazla 6 ay aylıksız izin verilebilir.", "kaynaklar": ["K1"]}]
            return json.dumps({"dogrudan_cevap": True, "kisa_cevap": c, "uygulama": c, "adimlar": [], "dikkat": [],
                               "degerlendirme": [], "guven": "kesin", "acik_nokta": ""}, ensure_ascii=False)
        bos = {"string": "", "array": [], "boolean": False, "integer": 0, "number": 0, "object": {}}
        return json.dumps({a: bos.get(o.get("type"), "") for a, o in alanlar.items()})

    def sina(self):
        if self.hata:
            raise self.hata


class Ortam:
    def __init__(self, kutuphane):
        self.yerel, self.gemini = BosModel(), Model("gemini-deneme")
        yz = types.SimpleNamespace(anlam=None, model=self.yerel, egitilmis_surum=lambda: "akilhocasi-4b-20261128", yeni_surum=lambda: "akilhocasi-4b-20270102", kurulum_plani=lambda: [{"kimlik": "egitilmis", "tur": "sohbet", "ad": "Akıl Hocası 4B", "gb": 2.7}], durum=lambda: {
            "hazir": yz.model.hazir, "model_adi": yz.model.ad, "sohbet": None, "son_hata": "", "sunucu_var": True})
        self.s = types.SimpleNamespace(hat=hat_kur(kutuphane), yz=yz, kutuphane=kutuphane)
        self.d, self.arama = Depo(":memory:"), Arama()
        self.uyg = Uygulama(self.s, self.d, gemini_kur=lambda _a: self.gemini, arama_kur=lambda _a: self.arama)
        self.uyg.zincir.arama_bekle = 0
        self.sunucu = YerelSunucu(self.uyg, port=0).baslat()
        self.cerez = ""

    def istek(self, yol, govde=None, **ek):
        b = {"Origin": self.sunucu.adres[:-1], "Content-Type": "application/json", "Cookie": self.cerez, **ek}
        r = urllib.request.Request(self.sunucu.adres + yol, None if govde is None else json.dumps(govde).encode(), b)
        try:
            with urllib.request.urlopen(r, timeout=20) as y:
                c = y.headers.get("Set-Cookie")
                if c:
                    self.cerez = c.split(";")[0]
                return y.status, json.loads(y.read()) if "json" in y.headers["Content-Type"] else y.read()
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read())

    def gir(self, eposta="a@x.tr", harf="a", kayit=True):
        if kayit:
            assert self.istek("api/kayit", {"eposta": eposta, "ad": "Deneme Kişi", "anahtar": harf * 64})[0] == 200
        return self.istek("api/giris", {"eposta": eposta, "anahtar": harf * 64})

    def sor(self, soru=SORU, yol="api/soru", **ek):
        kod, y = self.istek(yol, {"soru": soru, **ek} if yol == "api/soru" else ek)
        assert kod == 200, y
        for _ in range(60):
            s = self.istek(f"api/soru/{y['id']}?bekle=2")[1]
            if s["durum"] != "suruyor":
                assert s["durum"] == "bitti", s
                return s["cevap"]
        raise AssertionError("süre doldu")

    def sira(self, *sira, **ek):
        kod, y = self.istek("api/zeka", {"sira": list(sira), "kapali": [], **ek})
        assert kod == 200, y
        return y


@pytest.fixture
def o(kutuphane):
    x = Ortam(kutuphane)
    yield x
    x.sunucu.durdur()
    x.d.kapat()


def test_ilk_hesap_yonetici_sonrakiler_onay_bekler(o):
    assert o.istek("api/durum")[1] == {"yerel": True, "ilk": True}
    assert o.istek("api/ben")[0] == 401
    assert o.gir()[1]["rol"] == "yonetici"
    yonetici = o.cerez
    assert o.istek("api/ben")[1]["yerel"] is True
    kod, y = o.gir("b@x.tr", "b")
    assert kod == 403 and "onay" in y["hata"]
    o.cerez = yonetici
    b = next(k for k in o.istek("api/yonetim/kullanicilar")[1] if k["eposta"] == "b@x.tr")
    assert "parola" not in b
    assert o.istek(f"api/yonetim/kullanicilar/{b['id']}/onayla", {})[0] == 200
    assert o.gir("b@x.tr", "b", kayit=False)[0] == 200
    assert o.istek("api/yonetim/kullanicilar")[0] == 403              # personel yönetim sayfasını göremez
    b_cerez, o.cerez = o.cerez, yonetici
    o.istek(f"api/yonetim/kullanicilar/{b['id']}/dondur", {})
    o.cerez = b_cerez
    assert o.istek("api/ben")[0] == 401                               # dondurulanın oturumu düşer


def test_hatali_parola_kilidi(o):
    o.gir()
    kodlar = [o.istek("api/giris", {"eposta": "a@x.tr", "anahtar": "c" * 64})[0] for _ in range(6)]
    assert kodlar == [401] * 5 + [429]
    assert o.istek("api/giris", {"eposta": "a@x.tr", "anahtar": "a" * 64})[0] == 429


def test_baska_site_ve_baska_adres_engellenir(o):
    o.gir()
    assert o.istek("api/cikis", {}, Origin="https://kotu.example")[0] == 403
    assert o.istek("api/ben", Host="kotu.example")[0] == 403
    assert o.istek("../../akil_hocasi/config.py")[0] == 404
    assert o.istek("_headers")[0] == 404
    kod, sayfa = o.istek("")
    assert kod == 200 and b"uygulama.js" in sayfa
    assert o.sunucu.httpd.server_address[0] == "127.0.0.1"


def test_varsayilan_sira_ve_kullanici_degistirir(o):
    o.gir()
    assert [x["tur"] for x in o.istek("api/zeka")[1]["sira"]] == ["modal", "gemini", "yerel"]
    assert [x["tur"] for x in o.sira("yerel", "gemini", "modal")["sira"]] == ["yerel", "gemini", "modal"]
    assert o.istek("api/zeka", {"sira": ["modal"], "kapali": []})[0] == 400
    assert o.istek("api/zeka", {"sira": ["modal", "modal", "yerel"], "kapali": []})[0] == 400


def test_hicbiri_yoksa_kutuphaneden_alinti(o):
    o.gir()
    c = o.sor()
    assert c["yz"]["ad"].startswith("Yapay zekâsız") and c["kaynaklar"] and not c["model_kullanildi"]
    assert [(x["ad"], x["neden"]) for x in c["yz"]["denenen"]] == [
        ("Modal", "hesap eklenmemiş"), ("Gemini", "anahtar girilmemiş"), ("Bu bilgisayar", "model kurulu değil")]


def test_calismayan_atlanir_siradaki_cevaplar(o):
    o.gir()
    assert o.istek("api/zeka/gemini", {"anahtar": "x" * 30})[0] == 200
    c = o.sor()
    assert c["yz"]["ad"] == "Gemini (gemini-deneme)" and c["durum"] == "Doğrulandı"
    o.gemini.hata = gm.GeminiHatasi("ücretsiz kullanım sınırı doldu")
    o.s.yz.model = Model("yerel-model")
    c = o.sor()
    assert c["yz"]["ad"] == "Bu bilgisayardaki yapay zekâ"
    assert {"ad": "Gemini", "neden": "ücretsiz kullanım sınırı doldu"} in c["yz"]["denenen"]
    n = len(o.gemini.gelen)
    o.sira("yerel", "gemini", "modal")
    assert o.sor()["yz"]["ad"] == "Bu bilgisayardaki yapay zekâ" and len(o.gemini.gelen) == n


def test_hukum_bulamayinca_siradakine_gecer(o, monkeypatch):
    o.gir()
    o.istek("api/zeka/gemini", {"anahtar": "x" * 30})
    bulamayan = {"cevap": {"durum": "Doğrudan hüküm yok", "kaynaklar": []}, "tur": None}
    monkeypatch.setattr(o.uyg.zincir.modal, "calistir", lambda *a: copy.deepcopy(bulamayan))
    o.s.yz.model = yerel = Model("yerel-model")
    c = o.sor()
    assert c["yz"] == {"ad": "Gemini (gemini-deneme)", "denenen": [{"ad": "Modal", "neden": "doğrudan hüküm bulamadı"}]}
    # Hepsi bulamazsa ilk cevap gösterilir; uzun süren yerel tekrar yalnız istenirse yapılır
    monkeypatch.setattr(zn.Zincir, "_hatla", lambda s, m, *a: (yerel.gelen.append("x") if m is yerel else None, copy.deepcopy(bulamayan))[1])
    c = o.sor()
    assert c["yz"]["ad"] == "Modal" and not yerel.gelen
    o.sira("modal", "gemini", "yerel", yerel_yine=True)
    o.sor()
    assert yerel.gelen


def test_gizli_bilgi_buluta_gitmez_ve_anahtar_sizmaz(o):
    o.gir()
    o.istek("api/zeka/gemini", {"anahtar": "gizli-anahtar-1234567890"})
    o.sor(f"Şu kişi:\n{TC} ve 100 000 001 46, TR33 0006 1005 1978 6457 8413 26 — aylıksız izin kaç ay?")
    giden = "".join(o.gemini.gelen)
    assert "0000000146"[:9] not in giden.replace(" ", "") and "519786457" not in giden.replace(" ", "")
    assert "gizli-anahtar" not in json.dumps(o.istek("api/zeka")[1])
    n = len(o.gemini.gelen)
    c = o.sor(yol="api/yazi", tur="cevap", talimat="Aylıksız izin talebinin uygun görüldüğünü bildir.")
    assert len(o.gemini.gelen) == n and {"ad": "Gemini", "neden": "resmî yazılar için kapalı"} in c["yz"]["denenen"]
    assert c["word"] and c["sayfa"]["sayi"]


def test_gecmis_baskasina_gorunmez_ve_geri_bildirim(o):
    o.gir()
    o.sor()
    k = o.istek("api/konusmalar")[1][0]
    s = o.istek(f"api/konusma/{k['id']}")[1]["sorular"][0]
    assert o.istek("api/geri", {"id": s["id"], "tur": "yanlis", "aciklama": "eksik"})[0] == 200
    assert o.istek("api/yonetim/geri")[1][0]["aciklama"] == "eksik"
    o.d.calistir("INSERT INTO kullanici(eposta,ad,parola,rol,durum,olusturma) VALUES('b@x.tr','B',?,'kullanici','aktif',0)", o.d.ozet("parola", "b" * 64))
    o.gir("b@x.tr", "b", kayit=False)
    assert o.istek(f"api/konusma/{k['id']}")[0] == 404 and o.istek(f"api/soru/{s['id']}")[0] == 404
    assert o.istek("api/konusmalar")[1] == []


# ------------------------------------------------------------------ internet araştırması
def test_internet_bolumu_ayri_ve_sinanmis(o):
    o.gir()
    o.istek("api/zeka/gemini", {"anahtar": "x" * 30})
    c = o.sor(SORU + " TC " + TC)
    assert c["durum"] == "Doğrulandı" and all(k["kaynak_turu"] != "Web sitesi" for k in c["kaynaklar"])
    w = c["web"]
    assert [x["metin"] for x in w["bulgular"]] == ["Dilekçe en az 15 gün önce verilir."]       # 45: sayfada yok, silindi
    assert [x["metin"] for x in w["adimlar"]] == ["“Yeni Evrak” düğmesine basılır."]           # uydurma düğme silindi
    assert w["kaynaklar"] == [{"kid": "W1", "etiket": "Aylıksız izin nasıl alınır?", "url": Arama.SAYFA["url"], "alan": "blog.example", "resmi": False}]
    assert "blog.example" in c["duz_metin"] and TC not in "".join(o.arama.gelen)
    n = len(o.arama.gelen)
    h = o.sor(mod="hizli")["web"]                                        # hızlı cevapta kısa alıntı, modelsiz
    assert len(o.arama.gelen) == n + 1 and h["bulgular"][0]["tur"] == "alinti"
    o.sira("modal", "gemini", "yerel", web=False)
    n = len(o.arama.gelen)
    assert "web" not in o.sor() and len(o.arama.gelen) == n


def test_internet_modelsiz_alintiyla_ve_hatada_resmi_cevap_kalir(o):
    o.gir()
    w = o.sor()["web"]                                                   # yapay zekâ yokken: kısa alıntı + bağlantı
    assert w["bulgular"][0]["tur"] == "alinti" and w["kaynaklar"][0]["kid"] == "W1"
    o.arama.hata = wa.AramaHatasi("internet araması sınırı doldu")
    c = o.sor()
    assert c["web"] == {"hata": "internet araması sınırı doldu"} and c["kaynaklar"]
    o.arama.hata, o.arama.sonuc = None, [{"title": "x", "url": "https://a.example", "content": "ilgisiz sayfa " * 20}]
    assert o.sor()["web"]["kaynaklar"] == []


def test_internet_modelden_once_gosterilir_ve_bir_kez_aranir(o):
    o.s.yz.model = Model("yerel-model")
    sira = []
    asil = o.s.yz.model.sohbet
    o.s.yz.model.sohbet = lambda *a, **k: (sira.append("model"), asil(*a, **k))[1]
    n = len(o.arama.gelen)
    y = o.uyg.zincir.calistir(0, {"soru": SORU, "mod": "derin", "turlar": []}, lambda _m: None, {"sira": ["yerel"], "kapali": [], "web": True},
                              alinti=False, on=lambda w: sira.append(w["bulgular"][0]["tur"]))
    assert sira[0] == "alinti" and "model" in sira and y["cevap"]["web"]["bulgular"] and len(o.arama.gelen) == n + 1


def test_arama_siniri_anlik_ise_yeniden_denenir():
    class A:
        n = 0

        def ara(self, sorgu, n=6):
            self.n += 1
            if self.n == 1:
                raise wa.AramaHatasi("internet araması sınırı doldu (429)")
            return [{"url": "https://a.example"}]
    a = A()
    t = wa.TekArama(a, 0)
    assert t.ara("s") == t.ara("s") == [{"url": "https://a.example"}] and a.n == 2


def test_resmi_hukum_yoksa_internette_bulunan_yeter(o):
    o.gir()
    o.istek("api/zeka/gemini", {"anahtar": "x" * 30})
    o.s.yz.model = Model("yerel-model")
    c = o.sor("Bilgisayarıma Netflix nasıl kurulur, aylıksız dilekçe düğmesi nerede?")
    assert c["yz"]["ad"].startswith("Gemini") and c["web"]["bulgular"]


def test_arama_istemcisi_memurlar_net_almaz_ve_anahtarsiz_calisir(monkeypatch):
    giden = []

    class Y(io.BytesIO):
        def __enter__(self): return self
        def __exit__(self, *a): return False

    def ac(r, timeout):
        giden.append(r)
        return Y(json.dumps({"results": [{"url": "https://www.memurlar.net/x"}, {"url": "http://duz.example"}, {"url": "https://iyi.example"}]}).encode())
    monkeypatch.setattr(wa.urllib.request, "urlopen", ac)
    assert [r["url"] for r in wa.WebArama().ara("s")] == ["https://iyi.example"]
    assert giden[0].get_header("X-tavily-access-mode") == "keyless" and not giden[0].has_header("Authorization")
    wa.WebArama("tvly-abc").ara("s")
    assert giden[1].get_header("Authorization") == "Bearer tvly-abc" and "memurlar.net" in json.loads(giden[1].data)["exclude_domains"]


# ------------------------------------------------------------------ Modal havuzu
class SahteModal:
    def __init__(self, havuz, bozuk=()):
        self.h, self.bozuk, self.gelen = havuz, set(bozuk), []

    def __call__(self, m, yol, govde=None, sure=45):
        if yol == "/saglik":
            return {"durum": "hazir"}
        if m["ad"] in self.bozuk:
            raise OSError("kapalı")
        if yol.startswith("/sonuc"):
            return {"durum": "bitti", "cevap": {"durum": "Doğrulandı", "hesap": m["ad"]}, "olcum": {"sure_sn": 50, "acilis_sn": 30}}
        self.gelen.append((m["ad"], yol))
        return {"is": "fc-1234567"}


def test_modal_hesaplari_sirayla_ve_bozuk_olan_atlanir(o, monkeypatch):
    o.gir()
    h = o.uyg.zincir.modal
    sahte = SahteModal(h)
    monkeypatch.setattr(h, "cagir", sahte)
    for bozuk in ("http://a--m.modal.run", "https://a.example", "https://a.modal.run.kotu.tr", "https://a.modal.run/x"):
        assert o.istek("api/yonetim/motorlar", {"adres": bozuk, "anahtar_kimlik": "kimlik", "anahtar_gizli": "gizli1"})[0] == 400
    for i in range(1, 5):
        y = o.istek("api/yonetim/motorlar", {"ad": f"H{i}", "adres": f"https://h{i}--m.modal.run/", "anahtar_kimlik": "kimlik", "anahtar_gizli": "gizli1"})[1]
        assert y["saglik"] == "hazir"
    kullanilan = []
    for _ in range(5):                                       # her girişte sıradaki hesap
        o.gir(kayit=False)
        kullanilan.append(o.sor()["hesap"])
    assert kullanilan == ["H1", "H2", "H3", "H4", "H1"]
    sahte.bozuk = {"H1"}
    c = o.sor()
    assert c["hesap"] == "H2"
    m = {x["ad"]: x for x in o.istek("api/yonetim/motorlar")[1]["motorlar"]}
    assert m["H1"]["neden"] == "dinleniyor" and m["H2"]["dolar"] > 0 and "anahtar" not in m["H1"]
    o.d.calistir("UPDATE motor SET dolar=28")
    o.d.calistir("UPDATE motor SET dinlenme=0")
    assert {"ad": "Modal", "neden": "aylık kredi doldu"} in o.sor()["yz"]["denenen"]


# ------------------------------------------------------------------ Gemini istemcisi
def _hata(kod, govde=""):
    return urllib.error.HTTPError("u", kod, "x", {}, io.BytesIO(govde.encode()))


def _gemini(cevaplar):
    m, giden, uyku = gm.GeminiModeli("k" * 30, uyu=lambda s: uyku.append(s)), [], []

    def gonder(g):
        giden.append(copy.deepcopy(g))
        c = cevaplar.pop(0)
        if isinstance(c, Exception):
            raise c
        return {"choices": [{"message": {"content": c}}]}
    m._gonder = gonder
    return m, giden, uyku


def test_gemini_sinir_dolunca_oteki_modele_sonra_hataya():
    m, giden, uyku = _gemini([_hata(429, '"retryDelay": "7s"'), _hata(429, "GenerateRequestsPerDay"), "tamam"])
    assert m.sohbet([]) == "tamam" and uyku == [8.0]
    assert [g["model"] for g in giden] == [gm.MODELLER[0], gm.MODELLER[0], gm.MODELLER[1]] and m.ad == gm.MODELLER[1]
    m, _, _ = _gemini([_hata(429, "PerDay"), _hata(429, "PerDay")])
    with pytest.raises(gm.GeminiHatasi, match="sınırı doldu"):
        m.sohbet([])


def test_gemini_secenek_reddedilirse_sadelesir_anahtar_hatasi_acik():
    m, giden, _ = _gemini([_hata(400, "schema"), _hata(400, "effort"), "{}"])
    assert m.sohbet([], json_sema={"type": "object"}) == "{}"
    assert giden[1]["response_format"] == {"type": "json_object"} and "reasoning_effort" not in giden[2]
    m, _, _ = _gemini([_hata(400, "API key not valid")])
    with pytest.raises(gm.GeminiHatasi, match="anahtarı"):
        m.sina()


def test_kapanan_programin_yarim_isi_kapatilir(tmp_path):
    d = Depo(tmp_path / "y.db")
    d.calistir("INSERT INTO kullanici(eposta,ad,parola,rol,durum,olusturma) VALUES('a','a','x','yonetici','aktif',0)")
    d.calistir("INSERT INTO konusma(kullanici_id,baslik,guncelleme,cesit) VALUES(1,'k',0,'soru')")
    d.calistir("INSERT INTO soru(konusma_id,kullanici_id,metin,mod,bas) VALUES(1,1,'s','derin',?)", int(time.time()))
    d.kapat()
    d = Depo(tmp_path / "y.db")
    assert d.tek("SELECT durum FROM soru")["durum"] == "hata"
    d.kapat()


# ------------------------------------------------------------------ site köprüsü
def _kopru(o, uc, govde=None, koken=None):
    from akil_hocasi.yerel.kopru import SITE
    return o.istek("kopru/" + uc, govde, Origin=koken or SITE, Cookie="")


def _kopru_bekle(o, uc, **g):
    kod, y = _kopru(o, uc, g)
    assert kod == 200, y
    for _ in range(40):
        s = _kopru(o, "sonuc", {"is": y["is"]})[1]
        if s["durum"] != "suruyor":
            return s
    raise AssertionError("süre doldu")


def test_kopru_yalniz_siteye_acik(o):
    assert _kopru(o, "durum", koken="https://kotu.example")[0] == 403
    assert _kopru(o, "durum", koken=o.sunucu.adres[:-1])[0] == 403
    assert o.istek("api/durum")[1]["ilk"] is True                          # köprü hesap açmaz
    r = urllib.request.Request(o.sunucu.adres + "kopru/soru", method="OPTIONS", headers={"Origin": "https://www.akilhocasi.workers.dev"})
    with urllib.request.urlopen(r, timeout=5) as y:
        assert y.status == 204 and y.headers["Access-Control-Allow-Origin"] == "https://www.akilhocasi.workers.dev"
        assert y.headers["Access-Control-Allow-Headers"] == "content-type"
    r = urllib.request.Request(o.sunucu.adres + "api/ben", headers={"Origin": "https://www.akilhocasi.workers.dev"})
    with pytest.raises(urllib.error.HTTPError) as e:
        urllib.request.urlopen(r, timeout=5)
    assert e.value.code == 401 and not e.value.headers.get("Access-Control-Allow-Origin")


def test_kopru_soruyu_secilen_yapay_zekayla_cevaplar(o):
    d = _kopru(o, "durum")[1]
    assert d["hazir"] == {"modal": False, "gemini": False, "yerel": False} and d["model"]["eksik"]
    s = _kopru_bekle(o, "soru", soru=SORU, yz="yerel")
    assert s == {"durum": "hata", "asama": s["asama"], "ileti": "Bu bilgisayar: model kurulu değil"}
    assert _kopru(o, "gemini", {"anahtar": "x" * 30})[0] == 200 and _kopru(o, "durum")[1]["hazir"]["gemini"]
    s = _kopru_bekle(o, "soru", soru=SORU, yz="gemini", web=True)
    assert s["cevap"]["durum"] == "Doğrulandı" and s["cevap"]["web"]["bulgular"] and s["tur"]["soru"]
    n = len(o.arama.gelen)
    assert "web" not in _kopru_bekle(o, "soru", soru=SORU, yz="gemini", web=False)["cevap"] and len(o.arama.gelen) == n
    o.s.yz.model = Model("yerel-model")
    assert _kopru_bekle(o, "soru", soru=SORU, yz="yerel")["cevap"]["yz"]["ad"] == "Bu bilgisayardaki yapay zekâ"
    assert _kopru(o, "soru", {"soru": SORU, "yz": "modal"})[0] == 400
    y = _kopru_bekle(o, "yazi", yz="yerel", istek={"tur": "cevap", "talimat": "İznin uygun görüldüğünü bildir."})
    assert y["cevap"]["word"]
    assert _kopru(o, "denetle", {"cevap": y["cevap"], "konu": "İzin", "metin": "Bilgilerinizi rica ederim."})[1]["cevap"]["sayfa"]["paragraflar"]
    assert _kopru(o, "sonuc", {"is": "0" * 24})[1]["durum"] == "hata"
    assert o.d.liste("SELECT * FROM soru") == []                           # site soruları bilgisayarda saklanmaz
