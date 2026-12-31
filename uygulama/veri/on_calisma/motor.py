# -*- coding: utf-8 -*-
"""Kural katmanı denemesi: cümle içinden komut seçme."""
import re
from collections import defaultdict
from veri import KOMUTLAR, YUVALI, SERBEST_METIN, ONAY, YARDIMCI, EYLEMLER

UNLU = "aeıioöuü"
KALIN = "aıou"
D4 = {"a": "ı", "ı": "ı", "e": "i", "i": "i", "o": "u", "u": "u", "ö": "ü", "ü": "ü"}

def son_unlu(w):
    for ch in reversed(w):
        if ch in UNLU:
            return ch
    return "e"

def d2(v):
    return "a" if v in KALIN else "e"

def hece(w):
    return sum(ch in UNLU for ch in w)

GENIS_IR = {"gel", "dur", "kal", "ver", "ol", "al", "bil", "bul", "gör", "öl", "var", "vur", "san"}
GENIS_OZEL = {"git": "gider", "et": "eder", "kaydet": "kaydeder", "reddet": "reddeder",
              "vazgeç": "vazgeçer", "de": "der"}
YUMUSAK = {"git": "gid", "et": "ed", "kaydet": "kayded", "reddet": "redded"}

def genis(v):                       # gel -> gelir, git -> gider
    if v in GENIS_OZEL:
        return GENIS_OZEL[v]
    lv = son_unlu(v)
    if v[-1] in UNLU:
        return v + "r"
    if hece(v) == 1 and v not in GENIS_IR:
        return v + d2(lv) + "r"
    return v + D4[lv] + "r"

def soru_eki(w):                    # gelir -> misin, misiniz
    h = D4[son_unlu(w)]
    return ["m" + h + "s" + h + "n", "m" + h + "s" + h + "n" + h + "z"]

def govde(v):
    st = YUMUSAK.get(v, v)
    return st + ("y" if st[-1] in UNLU else "")

def yeterlik(v):                    # gel -> gelebilir
    if v == "de":
        return "diyebilir"
    return govde(v) + d2(son_unlu(v)) + "bilir"

def sene(v):                        # gel -> gelsene
    return v + ("sana" if son_unlu(v) in KALIN else "sene")

def istek(v):                       # git -> gidelim
    if v == "de":
        return "diyelim"
    return govde(v) + d2(son_unlu(v)) + "l" + ("ı" if son_unlu(v) in KALIN else "i") + "m"

def ulac(v):                        # kalk -> kalkıp
    return govde(v) + D4[son_unlu(v)] + "p"

# ---- sayılar ----
SAYI = {"sıfır": 0, "bir": 1, "iki": 2, "üç": 3, "dört": 4, "beş": 5, "altı": 6, "yedi": 7, "sekiz": 8,
        "dokuz": 9, "on": 10, "yirmi": 20, "otuz": 30, "kırk": 40, "elli": 50, "altmış": 60,
        "yetmiş": 70, "seksen": 80, "doksan": 90, "yüz": 100}
BIRIM = {"metre", "santim", "santimetre", "adım", "saniye", "dakika", "saat", "derece", "tur",
         "kez", "kere", "defa"}
ZAMAN = {"saniye", "dakika", "saat"}

def kucuk(s):
    return s.replace("I", "ı").replace("İ", "i").lower()

def sozcukler(s):
    return re.sub(r"[^\w\s]", " ", kucuk(s)).split()

def sayilari_birlestir(toks):
    """Sayı sözcüklerini #n yapar. Tek başına 'bir', birimden önce değilse dolgu kalır."""
    out, i = [], 0
    while i < len(toks):
        t = toks[i]
        if t.isdigit():
            out.append("#" + t); i += 1; continue
        if t in SAYI:
            j, toplam = i, 0
            while j < len(toks) and toks[j] in SAYI:
                n = SAYI[toks[j]]
                toplam = (toplam if toplam else 1) * 100 if n == 100 else toplam + n
                j += 1
            if j < len(toks) and toks[j] == "buçuk":
                toplam += 0.5; j += 1
            if j - i == 1 and t == "bir" and not (j < len(toks) and toks[j] in BIRIM):
                out.append("bir"); i += 1; continue
            out.append("#" + (str(int(toplam)) if toplam == int(toplam) else str(toplam)))
            i = j; continue
        out.append(t); i += 1
    return out

def kalip(s):
    """Tablodaki bir söyleyişi iç kalıba çevirir (sayı yuvaları dahil)."""
    s = YUVALI.get(s, s)
    return tuple("#" if t == "yuva" else t
                 for t in sayilari_birlestir(sozcukler(s.replace("<n>", " yuva "))))

# ---- sözlük ----
SOZLUK = {}                     # kalıp -> (tür, değer)
KOD = {}
CAKISMA = []

def ekle(k, tur, deger):
    if k in SOZLUK and SOZLUK[k] != (tur, deger):
        CAKISMA.append((" ".join(k), SOZLUK[k], (tur, deger)))
    SOZLUK[k] = (tur, deger)

for grup, komut, kod, soy in KOMUTLAR:
    KOD[komut] = kod
    if komut == "… sonra …":
        for s in ["sonra"] + soy:
            ekle(kalip(s), "BAG", None)
        continue
    for s in [komut] + soy:
        ekle(kalip(s), "KOMUT", komut)

DOLGU = set()                   # tek sözcüklük yok sayılanlar
OLUMSUZ, AKTARMA = set(), set()
for tur, s, ne in YARDIMCI:
    k = kalip(s)
    if tur in ("Hitap", "Kibarlık", "Dolgu"):
        if len(k) == 1:
            DOLGU.add(k[0])
        if k not in SOZLUK:            # komut ya da bağlaç önceliklidir
            ekle(k, "YOK", None)
    elif tur == "Belirsiz":
        ekle(k, "SOR", ne)
    elif tur == "Olumsuz":
        OLUMSUZ.add(k[0])
    elif tur == "Aktarma":
        AKTARMA.add(k[0])
# tek sözcüklük onay sözleri, başka komut varken dolgu sayılır
for k, (tur, deger) in list(SOZLUK.items()):
    if tur == "KOMUT" and deger in ONAY and len(k) == 1:
        DOLGU.add(k[0])

KOMUT_KALIPLARI = [(k, v[1]) for k, v in SOZLUK.items() if v[0] == "KOMUT"]
EN_UZUN = max(len(k) for k in SOZLUK)
BILINEN = {t for k in SOZLUK for t in k} | DOLGU | OLUMSUZ | AKTARMA
KORUNAN = DOLGU | OLUMSUZ | AKTARMA | {k[0] for k, v in SOZLUK.items() if len(k) == 1 and v[0] != 'KOMUT'}

# ---- eylem çekimlerini köke indiren tablo ----
TEK, CIFT, ULAC = {}, {}, {}
for v in EYLEMLER:
    for bicim in (sene(v), istek(v)):
        if bicim not in KORUNAN:
            TEK[bicim] = v
    if ulac(v) not in KORUNAN:
        ULAC[ulac(v)] = v
    for g in (genis(v), yeterlik(v)):
        for ek in soru_eki(g):
            CIFT[(g, ek)] = v

def eylemleri_indir(toks):
    out, i = [], 0
    while i < len(toks):
        if i + 1 < len(toks) and (toks[i], toks[i + 1]) in CIFT:
            out.append(CIFT[(toks[i], toks[i + 1])]); i += 2; continue
        if toks[i] in ULAC:                     # kalkıp gel -> kalk sonra gel
            out += [ULAC[toks[i]], "sonra"]; i += 1; continue
        out.append(TEK.get(toks[i], toks[i])); i += 1
    return out

def hazirla(s):
    return eylemleri_indir(sayilari_birlestir(sozcukler(s)))

def es(k_tok, tok):
    return k_tok == tok or (k_tok == "#" and tok.startswith("#"))

def bol(toks):
    """Bitişik eşleme, en uzun kalıp önce. Dönüş: [(tür, değer, sözcükler)]"""
    out, i = [], 0
    while i < len(toks):
        bulundu = None
        for n in range(min(EN_UZUN, len(toks) - i), 0, -1):
            parca = toks[i:i + n]
            for k, v in SOZLUK.items():
                if len(k) == n and all(es(a, b) for a, b in zip(k, parca)):
                    bulundu = (v[0], v[1], parca); break
            if bulundu:
                break
        if bulundu:
            out.append(bulundu); i += len(bulundu[2])
        else:
            t = toks[i]
            tur = "SAYI" if t.startswith("#") else ("BIRIM" if t in BIRIM or t == "yüzde" else "DIGER")
            out.append((tur, None, [t])); i += 1
    return out

def parametreler(toks):
    """Sırayla gelen sayı ve birimleri eşler."""
    ps, i = [], 0
    duz = [t for t in toks if t.startswith("#") or t in BIRIM or t == "yüzde"]
    while i < len(duz):
        t = duz[i]
        if t.startswith("#"):
            if i + 1 < len(duz) and duz[i + 1] in BIRIM:
                ps.append(t[1:] + " " + duz[i + 1]); i += 2
            else:
                ps.append(t[1:]); i += 1
        elif t == "yüzde" and i + 1 < len(duz) and duz[i + 1].startswith("#"):
            ps.append("yüzde " + duz[i + 1][1:]); i += 2
        else:
            ps.append("1 " + t); i += 1
    return ps

def ortu(toks):
    """Sıra serbest eşleme: bölümdeki sözcükler bir söyleyişi içeriyor ve
    geri kalanı yalnızca dolgu, sayı ve birim mi? En uzun söyleyiş kazanır."""
    en_iyi, en_n = set(), 0
    for k, komut in KOMUT_KALIPLARI:
        if len(k) < en_n or len(k) > len(toks):
            continue
        kalan, tamam = list(toks), True
        for kt in k:
            for idx, t in enumerate(kalan):
                if es(kt, t):
                    del kalan[idx]; break
            else:
                tamam = False; break
        if not tamam:
            continue
        if all(t in DOLGU or t.startswith("#") or t in BIRIM or t == "yüzde" for t in kalan):
            if len(k) > en_n:
                en_iyi, en_n = {komut}, len(k)
            else:
                en_iyi.add(komut)
    return next(iter(en_iyi)) if len(en_iyi) == 1 else None

def coz(cumle, soru_bekliyor=False):
    toks = hazirla(cumle)
    # "on dakika sonra" bir gecikmedir, bağlaç değil
    i, gecikme = 0, []
    while i < len(toks):
        if toks[i] == "sonra" and i >= 1 and toks[i - 1] in ZAMAN:
            j = i - 1
            if j >= 1 and toks[j - 1].startswith("#"):
                sayi, bas = toks[j - 1][1:], j - 1
            else:
                sayi, bas = "1", j
            gecikme.append(sayi + " " + toks[j] + " sonra")
            toks = toks[:bas] + toks[i + 1:]
            i = bas
        else:
            i += 1

    # bağlaçlardan böl; çok sözcüklü dolguları at
    bolumler, cur = [], []
    for p in bol(toks):
        if p[0] == "BAG":
            if cur:
                bolumler.append(cur)
            cur = []
        elif p[0] == "YOK" and len(p[2]) > 1:
            continue
        else:
            cur += p[2]
    if cur:
        bolumler.append(cur)

    komutlar, artan, sorular = [], [], []
    olumsuz = aktarma = dolgu_var = False
    for b in bolumler:
        ps = parametreler(b)
        if any(t in AKTARMA for t in b):
            aktarma = True
            if "dur" in b:
                komutlar.append(("Dur", [], ""))
            continue
        if any(t in OLUMSUZ for t in b):
            olumsuz = True; continue
        tek = ortu(b)
        if not tek and "bakalım" in b:          # "yukarı bakalım": bakalım burada eylemdir
            tek = ortu(["bak" if t == "bakalım" else t for t in b])
        if tek:
            komutlar.append((tek, [] if tek == "Dur" else ps, "")); continue
        # birden çok komut ya da listede olmayan sözcük: bitişik eşleme
        p1 = bol(b)
        p2 = [p for p in bol([t for p in p1 if p[0] != "YOK" for t in p[2]]) if p[0] != "YOK"]
        baska = [p for p in p2 if not (p[0] == "KOMUT" and p[1] in ONAY)]
        if baska and not (soru_bekliyor and len(p2) == 1):
            p2 = baska
        kmt = [p for p in p2 if p[0] == "KOMUT"]
        sor = [p for p in p2 if p[0] == "SOR"]
        diger = [t for p in p2 if p[0] == "DIGER" for t in p[2]]
        if not p2:
            dolgu_var = True; continue
        if sor and not kmt and not diger:
            sorular.append(sor[0][1]); continue
        diger += [t for p in sor for t in p[2]] if (kmt or diger) else []
        for n, p in enumerate(kmt):
            metin = ""
            if diger and p[1] in SERBEST_METIN:
                metin, diger = " ".join(diger), []
            komutlar.append((p[1], ps if n == 0 else [], metin))
        artan += diger

    tekil = []                              # aynı komut art arda gelmişse bir kez
    for k in komutlar:
        if not tekil or tekil[-1][0] != k[0]:
            tekil.append(k)
    komutlar = tekil
    if gecikme and komutlar:
        k = komutlar[0]
        komutlar[0] = (k[0], gecikme + k[1], k[2])

    dur_var = any(k[0] == "Dur" for k in komutlar)
    DUR = [("Dur", [], "")]
    if aktarma:
        return {"karar": "Model", "komutlar": DUR if dur_var else [],
                "not": "Aktarılan söz; komut uygulanmaz" + (", yalnızca dur uygulanır" if dur_var else "")}
    if olumsuz:
        return {"karar": "Otomatik", "komutlar": DUR, "not": "Olumsuz emir; hareket varsa durur"}
    if artan:
        return {"karar": "Model", "komutlar": DUR if dur_var else [],
                "not": "Listede olmayan sözcük: " + ", ".join(artan) + ("; önce durur" if dur_var else "")}
    if sorular and not komutlar:
        return {"karar": "Sorar", "komutlar": [], "not": sorular[0].replace("Sorulur: ", "")}
    if not komutlar:
        if dolgu_var:
            return {"karar": "Hazır yanıt", "komutlar": [], "not": "Yalnızca hitap ya da kibarlık sözü"}
        return {"karar": "Model", "komutlar": [], "not": "Komut bulunamadı"}
    return {"karar": "Otomatik", "komutlar": komutlar, "not": ""}

def yaz(sonuc):
    parcalar = []
    for ad, ps, metin in sonuc["komutlar"]:
        s, ek = ad, []
        if ps:
            ek.append(", ".join(ps))
        if metin:
            ek.append("not: " + metin)
        if ek:
            s += " (" + "; ".join(ek) + ")"
        parcalar.append(s)
    return " → ".join(parcalar) if parcalar else "—"
