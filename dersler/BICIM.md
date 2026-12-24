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
