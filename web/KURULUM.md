# Akıl Hocası web sürümü — kurulum

Bir kez yapılır; telefondan da yapılabilir. **Anahtarları sohbete, e-postaya ya da dosyaya yazmayın**: yalnız
GitHub'daki gizli alana ve programın yönetici paneline girilir.

GitHub gizli alanı: depo › **Settings › Secrets and variables › Actions › New repository secret**
(https://github.com/terrazi/akil-hocasi/settings/secrets/actions)

## 1. Cloudflare (giriş kapısı)

1. https://dash.cloudflare.com adresinde ücretsiz hesap açın ve e-postanızı doğrulayın.
2. Menüden **Workers & Pages** sayfasını bir kez açın. İstenirse `workers.dev` alt adınızı seçin; site adresiniz
   `https://www.<alt-ad>.workers.dev` olur (`https://akilhocasi.<alt-ad>.workers.dev` de aynı siteyi açar). Aynı sayfadaki **Account ID** değerini kopyalayın.
3. **Account API tokens** sayfasında **Create Token** deyin, hazır izinlerden **Edit Cloudflare Workers**'ı seçin.
   Listede **D1 › Edit** izni yoksa ekleyin. Jetonu oluşturup kopyalayın (yalnız bir kez gösterilir).
4. GitHub'a üç gizli değer ekleyin:

   | Ad | Değer |
   |---|---|
   | `CLOUDFLARE_ACCOUNT_ID` | Account ID |
   | `CLOUDFLARE_API_TOKEN` | Oluşturduğunuz jeton |
   | `KURULUM_KODU` | Kendi belirlediğiniz, en az 12 karakterlik rastgele bir kod |

5. GitHub › **Actions › Web kapısını yayımla › Run workflow**. Bitince özet bölümünde site adresi yazar.
6. Sitenin adresini sonuna `/#kurulum` ekleyerek açın ve ilk yönetici hesabını kurulum koduyla oluşturun.
   Yönetici oluştuktan sonra kod işe yaramaz.
7. Siteyi üniversite ağından da açıp deneyin.

## 2. Modal (her hesap için aynı adımlar)

1. https://modal.com hesabında ödeme yöntemi ekleyin (ekran kartı için gerekli).
2. https://modal.com/settings/usage sayfasında aylık kullanım sınırını (usage limit / workspace budget) **30 $** yapın.
   Bunu motoru kurmadan önce yapın: kredi bitince fatura çıkmasını bu sınır önler.
3. https://modal.com/settings/tokens sayfasında yeni jeton oluşturun; GitHub'a iki gizli değer ekleyin:
   birinci hesap için `MODAL_TOKEN_ID_1` ve `MODAL_TOKEN_SECRET_1`, ikinci için `_2`, böyle devam eder.
4. https://modal.com/settings/proxy-auth-tokens sayfasında bir vekil anahtarı oluşturun
   (kimliği `wk-`, gizli değeri `ws-` ile başlar). Bu GitHub'a değil, 4. adımda panele girilir.

Önce tek hesapla kurup deneyin; öbürlerini sonra ekleyin.

## 3. Motoru kurma

GitHub › **Actions › Web motoru › Run workflow**. Anahtarı girilmemiş hesaplar atlanır. İlk kurulum uzun sürer
(yapay zekâ sunucusu derlenir, model indirilir). "Motoru kur" adımının günlüğünde `https://….modal.run` adresi yazar.

## 4. Hesabı panele ekleme

Sitede **Yönetim › Modal hesapları › Hesap ekle**: adres, vekil anahtarının kimliği ve gizli değeri. **Kaydet ve
denetle** deyince "motor hazır" yazmalı. "Fatura dönemi başlangıç günü" Modal'ın kullanım sayfasındaki dönemle aynı
olmalı.

## 5. Personele açma

- Personel siteden kaydolur; siz **Yönetim › Kullanıcılar** sayfasında onaylarsınız.
- Güvendiğiniz ikinci bir kişiyi de yönetici yapın: tek yöneticinin parolası unutulursa panele girilemez.
- Yeni model çıkınca **Web motoru** iş akışını yeni model adıyla çalıştırmak yeter. Hesaplar güncellenene dek
  eski sürümde kalan hesap sırada atlanır.

## Veriler nerede durur

- Hesaplar, sorular ve cevaplar: Cloudflare D1, Avrupa Birliği bölgesi. Kullanıcı kendi geçmişini silebilir.
- Yazı bölümünde seçilen Word/PDF dosyası metnini okumak için Modal'a maskelenmeden gider, saklanmaz; okunan metin maskelenir.
- Motor günlüğe soru yazmaz; ancak Modal, işlerin girdi ve sonuçlarını kendi kuyruğunda 7 güne kadar tutabilir.
- TC kimlik no ve IBAN kaydedilmeden ve Modal'a gönderilmeden önce maskelenir; ad gibi bilgiler maskelenmez.
- Depo herkese açık olduğu için iş akışı günlüklerini de herkes görebilir: günlükte adresler yazar, anahtarlar yazmaz.
