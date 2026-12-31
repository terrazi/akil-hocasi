# Köpek sesi ve kişi tanıma ölçümleri (bilgisayarda)

Telefona koymadan önce iki şeyi gerçek modellerle ölçmek için: (1) Türkçe ses inceltilince anlaşılır kalıyor mu,
(2) kişi tanıma eşikleri ne olmalı. Uygulamayla aynı kitaplık sürümü (sherpa-onnx 1.12.33) kullanılır.

Hazırlık: `pip install sherpa-onnx==1.12.33 numpy`; modeller `/tmp/sherpa/model/<ad>/` altına açılır
(k2-fsa/sherpa-onnx sürümlerinden: `vits-piper-tr_TR-{dfki,fahrettin,fettah}-medium`, `vits-piper-en_US-libritts_r-medium`,
`sherpa-onnx-whisper-small`; kişi tanıma modeli `wespeaker_en_voxceleb_CAM++.onnx`).

- `python3 kopek_sesi_sinama.py fettah 1.0,1.3,1.4,1.5,1.6` — sesi üretir, inceltir, başka bir modelle yazıya çevirip
  söylenenle karşılaştırır; temel frekansı (Hz) ve üretim hızını da yazar.
- `python3 kisi_izleri.py <kişi modeli.onnx> izler.tsv` — 45 yapay konuşmacının (15 aile, 30 yabancı) ses izlerini çıkarır;
  her cümlenin bir de "robotun mikrofonundan" (dar bant, yankı, gürültü) hâli vardır.
- `cekirdek/sina.sh` derledikten sonra: `java -cp /tmp/kopekjava kopek.sinama.IzGercekSinama izler.tsv 1.5 0.65 0.35 0.10 kulaklik`
  — uygulamadaki `IzDeposu` sınıfını bu izlerle çalıştırır.

Sınırı: konuşmacılar yapay seslerdir; gerçek aile sesleriyle sonuç farklı çıkabilir. Son söz telefondaki denemededir.
