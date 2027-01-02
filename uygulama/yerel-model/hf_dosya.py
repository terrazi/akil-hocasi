#!/usr/bin/env python3
"""Hugging Face deposundaki dosyaları listeler ve adı verilen kalıba uyan ilk dosyayı indirir (derleme işlerinde kullanılır).

  hf_dosya.py liste <depo> [kalıp]            → uyan dosyaların adı ve boyutu
  hf_dosya.py indir <çıktı> <depo> <kalıp> [<depo> <kalıp> ...]
      → sırayla depolara bakar; kalıba (düzenli ifade, büyük-küçük harf ayrımsız) uyan EN KÜÇÜK dosyayı indirir.
        Bulunca seçilen adresi yazar ve 0 ile biter; hiçbirinde bulunamazsa 1 ile biter.
"""
import json
import re
import subprocess
import sys
import urllib.request


def dosyalar(depo):
    with urllib.request.urlopen("https://huggingface.co/api/models/%s?blobs=true" % depo, timeout=60) as r:
        veri = json.load(r)
    return [(s["rfilename"], s.get("size") or 0) for s in veri.get("siblings", [])]


def uyanlar(depo, kalip):
    k = re.compile(kalip, re.I)
    return sorted([d for d in dosyalar(depo) if k.search(d[0])], key=lambda d: d[1])


def main(a):
    if len(a) >= 2 and a[0] == "liste":
        for ad, boyut in uyanlar(a[1], a[2] if len(a) > 2 else r"\.gguf$"):
            print("%12d  %s" % (boyut, ad))
        return 0
    if len(a) >= 4 and a[0] == "indir":
        cikti = a[1]
        for i in range(2, len(a) - 1, 2):
            depo, kalip = a[i], a[i + 1]
            try:
                bulunan = uyanlar(depo, kalip)
            except Exception as e:  # depo yok ya da erişilemiyor: sıradakine bak
                print("%s: bakılamadı (%s)" % (depo, e))
                continue
            if not bulunan:
                print("%s: '%s' kalıbına uyan dosya yok" % (depo, kalip))
                continue
            ad, boyut = bulunan[0]
            adres = "https://huggingface.co/%s/resolve/main/%s" % (depo, ad)
            print("seçilen: %s (%d bayt)" % (adres, boyut))
            if subprocess.call(["curl", "-fL", "--retry", "3", "-sS", "-o", cikti, adres]) == 0:
                return 0
            print("%s: indirilemedi" % adres)
        return 1
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
