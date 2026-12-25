# Ders dosyası biçimi
Dosya: `<dil>/<düzey>_<ünite>.txt`. `{…}` içi hedef dildir ve o dilin sesiyle okunur; dışı Türkçedir ve Türkçe sesle okunur.
Ders dosyalarında öbür yabancı dil hiç geçmez (Gürcüce dersinde İngilizce, İngilizce dersinde Gürcüce yok).

- `# ünite|düzey|no|{hedef başlık}|Türkçe başlık`
- `@ no|alan|Türkçe başlık` : dersin başı. Alanlar: Konuşma, Harf ve Ses, Dil Bilgisi, Sözcük, Okuma, Dinleme, Yazma, Kültür, Edebiyat, Çeviri
- İZLE satırları: `harf: ა|okunuşu|örnek sözcük = Türkçe` · `anlat: metin` · `soz: hedef = Türkçe|görsel` · `orn: hedef = Türkçe` · `kon: Konuşan: hedef = Türkçe` · `oku: hedef = Türkçe` · `kultur: metin` · `resim: görsel`
- `[dene]` SEN DENE (3 soru, ipucu verilir, puansız) · `[test]` KONU TESTİ (5 soru, geçme 4/5) · `@@ünite testi` (10 soru, geçme 8/10)
- Soru: `tür|soru|doğru|yanlış;yanlış;yanlış|açıklama`
  - `sec` dört seçenek · `dinle` sesi duy, seç (soru alanı okunur, yazısı gizlenir) · `resim` soru alanı görseldir
  - `sirala` doğru cümle sözcüklere bölünür, yanlış alanındakiler fazladan sözcüktür · `yaz` klavyeyle yazılır · `esle` doğru alanında `a=b;c=d` çiftleri
- Görsel: yalnız kullanıcının Bilgi Atölyesi resimleri: `foto/<kod>`, `nesne/<ad>`, `kesif/<yer>`. Yeni resim çizilmez.
- Gürcücede `oku` ve `harf` örnekleri yalnız o derse kadar öğrenilen harflerle yazılır; `denetle_d.py` denetler.

## Genişletme ölçüsü (25.12 20:34, kullanıcı: "Ders içeriklerini daha kapsamlı ve titiz hazırla")
Ana dosyaya dokunulmaz; ek içerik `<dil>/ek/<düzey>_<ünite>.txt` dosyasına yazılır, `birlestir.py` aynı numaralı dersin sonuna ekler (`@ 1` yalnız numara; yeni ders `@ 7|alan|ad`; `@@` ünite testine ek).
- Her derse: en az 1 `tablo`, 1–2 `yanlis`, 1–3 `anlat` (neden böyle?), 5–8 yeni `soz`, 4–6 `orn`, uygun yerde yeni konuşma; +2 [dene], +3 [test] → toplam 5 + 8.
- Her üniteye iki yeni ders: 7 (Dinleme ya da Yazma) ve 8 "Ünite atölyesi" (özet tablosu, çeviri, kültür, konuşma/yazma görevi); 5 dene + 8 test. Ünite testi +5 = 15.
- `tablo: Başlık|sütun;sütun|hücre;hücre|…` (hedef dil {…} içinde, dokununca okunur) · `yanlis: {yanlış}|{doğru}|açıklama`
- Gürcücede `oku` ve `yaz` yanıtları yalnız o âna kadar öğrenilen harflerle. Kişiler ve yaşlar üniteler arasında tutarlı (Elif 12, Jack 11, Yuki 12; Tom, Emma, Mrs Brown öğretmen).
- Geçme sınırı %80 yuvarlanır (8 soruda 6, 15 soruda 12). Eksik sözcük: `python3 betik/eksik_soz.py a1_04`. Ses işi: ses_sira.txt başına `ka - a1ek04`, `ensoz heart a1ek04`, `encum heart a1ek04`, `enkis - a1ek04`.
