# -*- coding: utf-8 -*-
"""Sözle öğretme denemesi: yeni söz, yeni görev, ad koyma, geri alma, unutma.
Öğrenilenler ayrı bir dosyada durur; model dosyasına dokunulmaz."""
import json, os, re
import motor
from motor import coz, kalip, kucuk, SOZLUK, KOMUT_KALIPLARI, DOLGU, BILINEN

KORUMALI = {"Dur", "Evet", "Hayır"}          # anlamı öğretmeyle değiştirilemez
MAKRO = {}                                   # görev adı -> [(komut, parametre, not)]
KAYIT = {"hitap": [], "soz": {}, "gorev": {}}  # dosyaya yazılan
GECMIS = []                                  # geri alma için
ADAY = {}                                    # modelin çözdüğü, henüz kural olmayan sözler

OGRET = re.compile(r"^(?P<x>.+?)\s+(dediğimde|dediğim zaman|deyince|dersem|diyince)\s+(?P<y>.+)$")
AD1 = re.compile(r"^(senin\s+)?ad(ın|ınız)\s+(?P<x>\w+)(\s+olsun)?$")
AD2 = re.compile(r"^(sana|size)\s+(?P<x>\w+)\s+(diyeceğim|diyorum|diyelim|diyeyim)$")
UNUT = re.compile(r"^(?P<x>.+?)\s+(komutunu|sözünü|görevini|adını)\s+unut$")
GERI = {"öyle değil", "yanlış anladın", "onu kastetmedim", "yanlış öğrendin"}

def temiz(s):
    return " ".join(re.sub(r"[^\w\s]", " ", kucuk(s)).split())

def _soz_ekle(k, komut):
    SOZLUK[k] = ("KOMUT", komut)
    KOMUT_KALIPLARI.append((k, komut))
    BILINEN.update(k)

def _soz_sil(k):
    SOZLUK.pop(k, None)
    KOMUT_KALIPLARI[:] = [(a, b) for a, b in KOMUT_KALIPLARI if a != k]

def _hitap_ekle(x):
    DOLGU.add(x); SOZLUK[(x,)] = ("YOK", None); BILINEN.add(x)

def _hitap_sil(x):
    DOLGU.discard(x); SOZLUK.pop((x,), None)

def soz_ogren(x, komutlar):
    """x: yeni söyleyiş, komutlar: coz() çıktısındaki liste."""
    k = kalip(x)
    var = coz(x)
    if any(t == "dur" for t in k):
        return "Reddedildi: içinde dur geçen söz öğretilemez"
    if var["karar"] == "Otomatik" and var["komutlar"]:
        eski = var["komutlar"][0][0]
        if eski in KORUMALI:
            return f"Reddedildi: {x} zaten {eski} komutu ve korumalı"
        return f"Sorar: {x} zaten {eski} anlamında; değiştireyim mi?"
    if len(komutlar) == 1 and not komutlar[0][1] and not komutlar[0][2]:
        _soz_ekle(k, komutlar[0][0])
        KAYIT["soz"][x] = komutlar[0][0]
        GECMIS.append(("soz", x))
        return f"Öğrenildi: {x} = {komutlar[0][0]}"
    ad = "▶ " + x
    MAKRO[ad] = komutlar
    _soz_ekle(k, ad)
    KAYIT["gorev"][x] = [list(c) for c in komutlar]
    GECMIS.append(("gorev", x))
    return f"Öğrenildi: {x} = " + motor.yaz({"komutlar": komutlar})

def hitap_ogren(x):
    if (x,) in SOZLUK and SOZLUK[(x,)][0] != "YOK":
        return f"Reddedildi: {x} bir komut sözcüğü, ad olamaz"
    _hitap_ekle(x)
    if x not in KAYIT["hitap"]:
        KAYIT["hitap"].append(x)
    GECMIS.append(("hitap", x))
    return f"Öğrenildi: {x} artık hitap sayılır"

def unut(x):
    if x in KAYIT["soz"]:
        _soz_sil(kalip(x)); del KAYIT["soz"][x]; return f"Unutuldu: {x}"
    if x in KAYIT["gorev"]:
        _soz_sil(kalip(x)); MAKRO.pop("▶ " + x, None); del KAYIT["gorev"][x]; return f"Unutuldu: {x}"
    if x in KAYIT["hitap"]:
        _hitap_sil(x); KAYIT["hitap"].remove(x); return f"Unutuldu: {x}"
    return f"Bulunamadı: {x} öğrenilmiş bir söz değil (hazır komutlar silinmez)"

def geri_al():
    if not GECMIS:
        return "Geri alınacak bir şey yok"
    tur, x = GECMIS.pop()
    return "Geri alındı. " + unut(x)

def model_sonucu(cumle, komut):
    """Listede olmayan cümleyi model bir komuta çevirdi. Aynı sonuç ikinci kez gelince kural olur."""
    x = temiz(cumle)
    ADAY.setdefault(x, []).append(komut)
    if ADAY[x].count(komut) >= 2:
        del ADAY[x]
        return soz_ogren(x, [(komut, [], "")])
    return f"Aday: {x} → {komut} (bir kez daha aynı çıkarsa kural olur)"

def dinle(cumle):
    """Önce öğretme kalıplarına bakar, sonra normal çözümlemeye gider."""
    t = temiz(cumle)
    if t in GERI:
        return geri_al()
    m = UNUT.match(t)
    if m:
        return unut(m.group("x"))
    m = OGRET.match(t)
    if m:
        r = coz(m.group("y"))
        if r["karar"] != "Otomatik" or not r["komutlar"]:
            return "Öğrenilemedi: sağ taraf hazır komutlara çevrilemiyor (" + r["not"] + ")"
        return soz_ogren(m.group("x"), ac(r["komutlar"]))
    m = AD1.match(t) or AD2.match(t)
    if m:
        return hitap_ogren(m.group("x"))
    r = coz(cumle)
    r["komutlar"] = ac(r["komutlar"])
    return r["karar"] + ": " + motor.yaz(r) + (" | " + r["not"] if r["not"] else "")

def ac(komutlar):
    """Görev adlarını adımlarına açar."""
    out = []
    for c in komutlar:
        out += MAKRO[c[0]] if c[0] in MAKRO else [c]
    return out

def kaydet(yol):
    json.dump(KAYIT, open(yol, "w"), ensure_ascii=False, indent=1)

def yukle(yol):
    d = json.load(open(yol))
    for x in d["hitap"]:
        hitap_ogren(x)
    for x, komut in d["soz"].items():
        soz_ogren(x, [(komut, [], "")])
    for x, adimlar in d["gorev"].items():
        soz_ogren(x, [tuple(a) for a in adimlar])
