# -*- coding: utf-8 -*-
"""Komut tablosunu denetler, Java çekirdeği için komutlar.tsv ve karşılaştırma dosyası üretir."""
import os, sys, json, random
BURASI = os.path.dirname(os.path.abspath(__file__))
ON = os.path.join(BURASI, "on_calisma")
sys.path.insert(0, ON)
sys.path.insert(0, BURASI)
import veri
from ek_komutlar import EK_KOMUTLAR, EK_EYLEMLER, DEGISEN
veri.KOMUTLAR = [(g, k, kod, [DEGISEN.get((k, x), x) for x in soy]) for g, k, kod, soy in veri.KOMUTLAR] + EK_KOMUTLAR
veri.EYLEMLER = list(veri.EYLEMLER) + EK_EYLEMLER.split()
import motor
from collections import Counter, defaultdict
hata = 0
for g, k, kod, soy in veri.KOMUTLAR:
    if len(soy) != 10 or len(set(soy)) != 10:
        print("SAYI HATASI", k, len(soy)); hata += 1
tum = Counter()
for g, k, kod, soy in veri.KOMUTLAR:
    for s in [k] + soy:
        tum[motor.kalip(s)] += 1
for s, n in tum.items():
    if n > 1: print("AYNI KALIP", s, n); hata += 1
if motor.CAKISMA: print("ÇAKIŞMA", motor.CAKISMA); hata += len(motor.CAKISMA)
kume = defaultdict(set)
for k, (tur, deger) in motor.SOZLUK.items():
    if tur == "KOMUT": kume[tuple(sorted(k))].add(deger)
for a, ks in kume.items():
    if len(ks) > 1: print("KÜME ÇAKIŞMASI", a, ks); hata += 1
yanlis = 0
for g, k, kod, soy in veri.KOMUTLAR:
    if k == "… sonra …": continue
    for s in [k] + soy:
        r = motor.coz(s)
        adlar = [c[0] for c in r["komutlar"]]
        if r["karar"] != "Otomatik" or adlar != [k]:
            yanlis += 1; print("YANLIŞ", repr(s), "->", r["karar"], adlar, "beklenen", k)
print("komut:", len(veri.KOMUTLAR), "sözlük:", len(motor.SOZLUK), "denetim hatası:", hata, "yanlış çözülen:", yanlis)
if "--yaz" in sys.argv:
    with open(os.path.join(BURASI, "../cekirdek/kaynak/komutlar.tsv"), "w", encoding="utf-8") as f:
        for g, k, kod, soy in veri.KOMUTLAR: f.write("\t".join(["K", g, k, kod, "|".join(soy)]) + "\n")
        for a, b in veri.YUVALI.items(): f.write("\t".join(["Y", a, b]) + "\n")
        for k in sorted(veri.SERBEST_METIN): f.write("S\t" + k + "\n")
        for k in sorted(veri.ONAY): f.write("O\t" + k + "\n")
        for tur, s, ne in veri.YARDIMCI: f.write("\t".join(["H", tur, s, ne]) + "\n")
        for e in veri.EYLEMLER: f.write("E\t" + e + "\n")
    # Java çevirisiyle birebir karşılaştırma için cümleler ve beklenen çıktılar
    random.seed(11)
    cumleler = []
    tablo = json.load(open(os.path.join(ON, "tablo.json"), encoding="utf-8"))
    cumleler += [r[0] for r in tablo["den"]]
    soyler = [s for g, k, kod, soy in veri.KOMUTLAR if k != "… sonra …" for s in [k] + soy]
    cumleler += soyler
    hitap = ["hey", "oğlum", "delikanlı", "lütfen", "hadi", "bir zahmet", "şimdi", "robot"]
    ekler = ["3 metre", "iki saniye", "on beş derece", "yüzde otuz", "5 dakika sonra", "bir buçuk metre", "yirmi beş santim"]
    for i in range(700):
        a, b = random.choice(soyler), random.choice(soyler)
        bicim = random.randrange(8)
        if bicim == 0: c = random.choice(hitap) + " " + a
        elif bicim == 1: c = a + " " + random.choice(ekler)
        elif bicim == 2: c = a + " sonra " + b
        elif bicim == 3: c = random.choice(hitap) + ", " + a + " ve " + b + " lütfen"
        elif bicim == 4: c = random.choice(ekler) + " " + a
        elif bicim == 5: c = a + " deme"
        elif bicim == 6: c = "bence " + a + " olmaz çünkü hava güzel"
        else: c = a.upper() + "!!! " + b.capitalize() + "?"
        cumleler.append(c)
    ek = ["Gelir misin buraya", "kalkıp yanıma gelsene", "ileri gidebilir misin", "sağa dönelim", "İLERİ GİT", "Işığı aç",
          "", "   ", "?!", "bir", "sonra", "dur dur dur", "hey", "lütfen", "onu aç", "şunu kapat", "dön", "üç yüz yirmi derece sola dön",
          "annem dur dedi", "sakın ileri gitme", "yüz elli santim geri git sonra iki tur dön", "saat kaç acaba", "10 dakika sonra hatırlat ilacımı al"]
    cumleler += ek
    with open(os.path.join(BURASI, "../cekirdek/kaynak/karsilastirma.tsv"), "w", encoding="utf-8") as f:
        for c in cumleler:
            for sb in (False, True):
                r = motor.coz(c, sb)
                kom = ";".join(k[0] + "[" + ",".join(k[1]) + "]" + "{" + k[2] + "}" for k in r["komutlar"])
                f.write("\t".join([c.replace("\t", " "), "1" if sb else "0", r["karar"], kom, r["not"]]) + "\n")
    print("yazıldı:", len(cumleler), "cümle")
