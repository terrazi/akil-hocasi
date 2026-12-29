# Sınav Değerlendirme web sürümü — kurulum

Adres: **https://sinav.akilhocasi.workers.dev**

Bu sürüm Akıl Hocası'nın Cloudflare hesabında durur ama ayrı bir programdır: adresi, veritabanı ve kullanıcıları
ayrıdır. Birinde yapılan güncelleme ötekini etkilemez.

**Anahtarları sohbete, e-postaya ya da bir dosyaya yazmayın**; yalnızca GitHub'daki gizli alana girin.
GitHub gizli alanı: https://github.com/terrazi/akil-hocasi/settings/secrets/actions

## 1. Cloudflare anahtarları (Akıl Hocası için girildiyse atlayın)

Akıl Hocası'nın web kapısını kurarken `CLOUDFLARE_API_TOKEN` ve `CLOUDFLARE_ACCOUNT_ID` girildiyse bu sürüm de
onları kullanır; yeniden girmeyin. Girilmediyse:

1. https://dash.cloudflare.com › **Workers & Pages** sayfasındaki **Account ID** değerini kopyalayın.
2. **Account API tokens › Create Token** › hazır **Edit Cloudflare Workers** iznini seçin; listede **D1 › Edit**
   yoksa ekleyin. Jetonu kopyalayın (yalnızca bir kez gösterilir).
3. GitHub gizli alanına `CLOUDFLARE_ACCOUNT_ID` ve `CLOUDFLARE_API_TOKEN` adlarıyla ekleyin.

## 2. Kurulum kodu (bir kez)

GitHub gizli alanında **New repository secret**: ad `SINAV_KURULUM_KODU`, değer kendi belirlediğiniz en az 12
karakterlik bir kod (ör. harf, rakam karışık). Bu kod yalnızca ilk yönetici hesabını açmak için kullanılır.

## 3. Yayımlama

GitHub › **Actions › Web sürümü (Cloudflare) › Run workflow** (dal: `sinav-degerlendirme`). İş akışı programı
sınar, sonra yayımlar; bitince özet bölümünde adres yazar. Sonraki güncellemeler kendiliğinden yayımlanır.

## 4. İlk yönetici

https://sinav.akilhocasi.workers.dev adresini açın. Sistem ilk kez açıldığı için "İlk yönetici hesabı" ekranı çıkar:
kurulum kodunu, adınızı, e-postanızı ve parolanızı yazın. Yönetici oluşunca kod bir daha işe yaramaz.
Güvendiğiniz ikinci bir kişiyi de yönetici yapın (tek yöneticinin parolası unutulursa yönetim sayfasına girilemez).

## 5. Kısayol simgesi

- **iPhone:** Safari'de adresi açın › Paylaş › **Ana Ekrana Ekle**.
- **Samsung / Android:** Chrome'da adresi açın › menü (⋮) › **Ana ekrana ekle** ya da **Uygulamayı yükle**.
- **Bilgisayar:** Chrome ya da Edge'de adres çubuğunun sağındaki **Yükle** simgesi. Program masaüstündeki simgeyle
  kendi penceresinde açılır.

## 6. Kullanıcılar

- Herkes siteden **Hesap aç** ile kaydolur; siz **Yönetim** sayfasından onaylarsınız. Onaylanmayan hesap giremez.
- Her kullanıcının iki alt hesabı vardır: **telefon** ve **bilgisayar**. Hangisinin açılacağını program cihazdan
  kendisi anlar (iPhone, iPad ve Android: telefon hesabı; Windows, Mac ve Linux bilgisayar: bilgisayar hesabı);
  kullanıcıya sorulmaz. Açılan hesap ekranın üstündeki şeritte her zaman görünür. Bir alt hesapta okutulan
  sınavlar ötekine geçmez.
- Bir alt hesaba başka bir cihazdan girilirse "eski verilerinizi göremeyeceksiniz" uyarısı çıkar; giriş engellenmez.
  Sınavlar yedek dosyasıyla taşınabilir (Ayarlar › Yedek al / Yedekten yükle).
- Parolasını unutan kişiye Yönetim sayfasından **Parola sıfırlama kodu** üretip yüz yüze ya da telefonla iletin;
  kişi giriş ekranında "Parolamı unuttum" ile yeni parolasını belirler.

## Veriler nerede durur

| Nerede | Ne |
|---|---|
| Kullanıcının cihazı | Sınavlar, cevap anahtarları, öğrenci listeleri, kâğıt görüntüleri, Excel raporları, devamsız listeleri |
| Cloudflare (D1, Avrupa Birliği bölgesi) | Ad soyad, unvan, birim, e-posta, parolanın geri çözülemez özeti, hesap durumu, son giriş zamanı, ortak ayarlar ve logolar |

- Bilgisayar hesabında sınavlar kullanıcının seçtiği klasörde (önerilen: Belgeler › Sınav Değerlendirme) durur;
  Chrome ya da Edge gerekir. Telefonda tarayıcının kalıcı deposundadır.
- Ortak ayarlar: cevap kâğıdı şablonu, logolar, köşe kodları, not kuralları, harf tablosu ve tanımlama bilgileri
  (birim, bölüm, program, unvan, öğretim elemanı). Derse özel devamsız öğrenci numaraları sunucuya gitmez.
- IP adresi saklanmaz. Depo herkese açık olduğu için iş akışı günlüklerini herkes görebilir: günlükte adres yazar,
  anahtar yazmaz.
- Ücretsiz planın günlük 100.000 istek hakkı Akıl Hocası ile ortaktır. Program dosyalarının indirilmesi bu haktan
  sayılmaz; yalnızca giriş, onay ve ayar istekleri sayılır.
