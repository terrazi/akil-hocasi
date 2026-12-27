#!/bin/bash
# dil-programi dalına yedek (kullanıcı onayladı 23.12 18:18)
set -e; S=/home/claude/dil; cd /home/claude/akil-hocasi; [ "$(git branch --show-current)" = dil-programi ]
cp $S/NOTLAR.md .; cp $S/betik/*.{py,sh} betik/; cp $S/diyalog/metin/*.{txt,py,json} diyalog/metin/; mkdir -p yarisma; cp $S/yarisma/*.{txt,py} yarisma/
mkdir -p dersler; cp -r $S/dersler/. dersler/
for k in oyunveri kesfet okuma sozluk; do mkdir -p $k; find $S/$k -maxdepth 1 -type f \( -name '*.txt' -o -name '*.py' -o -name '*.json' \) -size -3M -exec cp -u -t $k/ {} +; done
mkdir -p ders_ses/ses; cp $S/ders_ses/*.{py,json,txt} ders_ses/;   # 27.12 03:55: ses dosyaları artık gönderilmez (depo herkese açık; Natia lisansı kişisel kullanım). Eskiden gönderilenlerin silinmesi kullanıcıya soruldu
mkdir -p ders_ses/harf; cp $S/ders_ses/harf/* ders_ses/harf/
mkdir -p ders_ses/harf_yapay; cp $S/ders_ses/harf_yapay/* ders_ses/harf_yapay/
mkdir -p harf_yaz; cp $S/harf_yaz/*.{py,html,json} $S/harf_yaz/kaynak.png harf_yaz/
mkdir -p kabuk; tar -C $S/kabuk --exclude=yapi --exclude=imza --exclude="*.dll" --exclude="onbellek.*" --exclude=__pycache__ -cf - . | tar -C kabuk -xf -   # imza anahtarı ve ses paketi yedeğe girmez (depo herkese açık)
mkdir -p gorsel_simge; cp $S/gorsel/kaynak/simge/* gorsel_simge/; mkdir -p program indirici; rm -rf program/*; tar -C $S/program --exclude=cikti --exclude="*.png" -cf - . | tar -C program -xf -; cp $S/indirici/*.bat indirici/
mkdir -p .github/workflows deneme; cp $S/kabuk/deneme/is.yml .github/workflows/dil-programi.yml; cp $S/kabuk/tam_boy/is.yml .github/workflows/dil-tam-boy.yml; cp $S/betik/uzak/teslim.yml .github/workflows/dil-teslim.yml; cp $S/betik/uzak/denet.yml .github/workflows/dil-denet.yml; cp $S/betik/uzak/tam.yml .github/workflows/dil-tam.yml; cp $S/betik/uzak/tam2.yml .github/workflows/dil-tam2.yml; [ -f $S/kabuk/yapi/icerik_gonder.zip ] && cp $S/kabuk/yapi/icerik_gonder.zip deneme/icerik.zip   # gerçek sistem denemesi (kullanıcı onayı 26.12 13:40); içerik değişince iş yeniden çalışır
mkdir -p betik/uzak ders_ses/uzak; cp $S/betik/uzak/* betik/uzak/; if [ -f $S/ders_ses/uzak/GONDER ]; then rm -rf ders_ses/uzak; cp -r $S/ders_ses/uzak ders_ses/uzak; cp $S/betik/uzak/is.yml .github/workflows/dil-sesler.yml; cp $S/betik/uzak/tasi.yml .github/workflows/dil-ses-tasi.yml; fi   # ses üretimi GitHub'da (kullanıcı onayı 26.12 17:53); plan.json değişince iş çalışır
mkdir -p gorsel_uzak; cp $S/gorsel/uzak/{foto.py,foto_oi.py,foto_px.py,foto_hf.py,foto_buyuk.py,buyuk.txt,hf.txt,gorev_acik.txt,oi.txt,konu.txt,gorev.txt,secim.txt} gorsel_uzak/; cp $S/gorsel/uzak/{foto_site.py,konu_site.txt,gorev_site.txt} gorsel_uzak/; cp $S/gorsel/uzak/is_site.yml .github/workflows/dil-foto-site.yml; cp $S/gorsel/uzak/is.yml .github/workflows/dil-foto.yml; cp $S/gorsel/uzak/is_acik.yml .github/workflows/dil-foto-acik.yml; cp $S/gorsel/uzak/is_buyuk.yml .github/workflows/dil-foto-buyuk.yml; cp $S/gorsel/*.{py,txt} gorsel_uzak/   # fotoğraf toplama GitHub'da (kullanıcı onayı 26.12 22:38)
mkdir -p indirici/sinama; cp $S/indirici/sinama/sunucu.py indirici/sinama/; cp $S/indirici/gemini_yap.py $S/indirici/gemini.ps1 indirici/; cp $S/indirici/sinama/is.yml .github/workflows/dil-betik-deneme.yml
git add -A; git commit -qm "$1"; git push -q origin dil-programi 2>&1 | tail -2; echo "yerel $(git rev-parse HEAD)"; git ls-remote --heads origin dil-programi
