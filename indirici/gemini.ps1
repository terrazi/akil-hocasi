$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch {}
$adres = 'https://generativelanguage.googleapis.com/v1beta/models/'
$masa = [Environment]::GetFolderPath('Desktop')
$sinama = $false
if ($env:SINAMA_ADRES) { $adres = $env:SINAMA_ADRES; $masa = $env:SINAMA_KLASOR; $sinama = $true }

# Ucuzdan pahalıya; ücret 1K resim başına, dolar (Google fiyat listesi, 26.12.2026)
$modeller = @(
  @{ ad = 'gemini-nano-banana-2.1';       ucret = 0.0336; boy = $true  },
  @{ ad = 'gemini-3.1-flash-lite-image';  ucret = 0.0336; boy = $true  },
  @{ ad = 'gemini-2.5-flash-image';       ucret = 0.039;  boy = $false },
  @{ ad = 'gemini-3.1-flash-image';       ucret = 0.067;  boy = $true  }
)
$liste = @'
##LISTE##
'@
$isler = @($liste -split "`r?`n" | Where-Object { $_ -match '\|' } | ForEach-Object { $p = $_ -split '\|', 3; @{ ad = $p[0]; soz = $p[1]; tarif = $p[2] } })

$klasor = Join-Path $masa 'Gemini Resimleri'
[void][IO.Directory]::CreateDirectory($klasor)
function Var($ad) { (Test-Path (Join-Path $klasor "$ad.jpg")) -or (Test-Path (Join-Path $klasor "$ad.png")) }
$kalan = @($isler | Where-Object { -not (Var $_.ad) })

Write-Host ''
Write-Host "Toplam $($isler.Count) resim, kalan $($kalan.Count). Resimler masaüstünde 'Gemini Resimleri' klasörüne iner."
Write-Host 'Pencereyi kapatırsan sorun olmaz; yeniden çalıştırınca kaldığı yerden sürer.'
Write-Host ''
Write-Host 'Anahtar yalnız bu pencerede kullanılır, hiçbir yere yazılmaz. Yazarken ekranda yıldız görünür.'
Write-Host 'Yapıştırmak için pencereye sağ tıkla.'
Write-Host ''

function Gizli($soru) {
  $s = Read-Host $soru -AsSecureString
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)
  try { ([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)).Trim() } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
}
if ($sinama) { $a1 = $env:SINAMA_ANAHTAR1; $a2 = $env:SINAMA_ANAHTAR2; $sinirYazi = $env:SINAMA_SINIR }
elseif ($kalan.Count -gt 0) {
  $a1 = Gizli '1) ÜCRETSİZ anahtar (faturalandırması kapalı proje; yoksa boş bırak, Enter)'
  $a2 = Gizli '2) ÜCRETLİ anahtar (faturalandırması açık proje; yoksa boş bırak, Enter)'
  $sinirYazi = Read-Host '3) Bu çalıştırmada en çok kaç dolar harcansın? (Enter = 15)'
}
$sinir = 15.0
if ($sinirYazi) { $d = 0.0; if ([double]::TryParse(($sinirYazi -replace ',', '.'), [Globalization.NumberStyles]::Float, [Globalization.CultureInfo]::InvariantCulture, [ref]$d)) { $sinir = $d } else { Write-Host 'Sayı anlaşılmadı; sınır 0 dolar sayıldı.'; $sinir = 0.0 } }

$asamalar = New-Object 'System.Collections.Generic.List[object]'
if ($a1) { foreach ($m in $modeller) { $asamalar.Add(@{ tur = 'ücretsiz'; anahtar = $a1; model = $m }) } }
if ($a2 -and $a2 -ne $a1) { foreach ($m in $modeller) { $asamalar.Add(@{ tur = 'ücretli'; anahtar = $a2; model = $m }) } }
if ($kalan.Count -gt 0 -and $asamalar.Count -eq 0) { Write-Host 'Anahtar girilmedi. Yeniden çalıştırıp en az birini gir.'; return }

function Kac([string]$s) { $s.Replace('\', '\\').Replace('"', '\"') }
function Istek($asama, $tarif) {
  $yazi = 'Gerçek bir fotoğraf makinesiyle çekilmiş gibi görünen, kare, tek bir fotoğraf üret. Konu: ' + $tarif + '. Doğal ışık, net, konu ortada ve büyük, hiçbir yeri kenardan kesilmemiş, arka plan sade. Fotoğraf karelere ya da parçalara bölünmesin. Görselde hiçbir yazı, harf, sayı, logo, filigran, imza ya da çerçeve olmasın. Çizim, karikatür ya da üç boyutlu canlandırma değil, gerçek fotoğraf. İnsanlar doğal ve orantılı, eller beş parmaklı; kimse tanınmış bir kişiye benzemesin.'
  $boy = ''; if ($asama.model.boy) { $boy = ',"imageSize":"1K"' }
  $govde = '{"contents":[{"role":"user","parts":[{"text":"' + (Kac $yazi) + '"}]}],"generationConfig":{"responseModalities":["IMAGE"],"imageConfig":{"aspectRatio":"1:1"' + $boy + '}}}'
  $v = [Text.Encoding]::UTF8.GetBytes($govde)
  $r = [Net.HttpWebRequest]::Create($adres + $asama.model.ad + ':generateContent')
  $r.Method = 'POST'; $r.ContentType = 'application/json; charset=utf-8'; $r.Timeout = 240000; $r.ReadWriteTimeout = 240000
  $r.Headers.Add('x-goog-api-key', $asama.anahtar)
  try {
    $y = $r.GetRequestStream(); $y.Write($v, 0, $v.Length); $y.Close()
    $c = $r.GetResponse(); $kod = [int]$c.StatusCode
  } catch {
    $h = $_.Exception; while ($h -and -not ($h -is [Net.WebException])) { $h = $h.InnerException }
    if ($h -and $h.Response) { $c = $h.Response; $kod = [int]$c.StatusCode } else { return @{ kod = 0; metin = "$($_.Exception.Message)" } }
  }
  $o = New-Object IO.StreamReader($c.GetResponseStream(), [Text.Encoding]::UTF8); $t = $o.ReadToEnd(); $o.Close(); $c.Close()
  @{ kod = $kod; metin = $t }
}
$cizim = $false
try { Add-Type -AssemblyName System.Drawing; $deneme = New-Object Drawing.Bitmap 4, 4; $deneme.Dispose(); $cizim = $true } catch {}
# Yalnız Windows'ta çağrılır: ortadan kare keser, en çok 800 piksel jpg yazar
function Kucult([byte[]]$b, [string]$yol) {
    $ms = New-Object IO.MemoryStream(, $b); $im = [Drawing.Image]::FromStream($ms)
    $n = [Math]::Min(800, [Math]::Min($im.Width, $im.Height)); $k = [Math]::Min($im.Width, $im.Height)
    $yeni = New-Object Drawing.Bitmap $n, $n; $g = [Drawing.Graphics]::FromImage($yeni)
    $g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic; $g.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($im, (New-Object Drawing.Rectangle 0, 0, $n, $n), (New-Object Drawing.Rectangle ([int](($im.Width - $k) / 2)), ([int](($im.Height - $k) / 2)), $k, $k), [Drawing.GraphicsUnit]::Pixel)
    $kd = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
    $ep = New-Object Drawing.Imaging.EncoderParameters 1; $ep.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]90)
    $yeni.Save($yol, $kd, $ep); $g.Dispose(); $yeni.Dispose(); $im.Dispose(); $ms.Dispose()
}
function Kaydet([byte[]]$b, [string]$ad) {
  if ($cizim) {
    try { Kucult $b (Join-Path $klasor "$ad.jpg"); return }
    catch { $script:cizim = $false; Remove-Item (Join-Path $klasor "$ad.jpg") -ErrorAction SilentlyContinue }
  }
  $uz = 'png'; if ($b[0] -eq 0xFF) { $uz = 'jpg' }
  [IO.File]::WriteAllBytes((Join-Path $klasor "$ad.$uz"), $b)
}
function Bekle([int]$sn) { if ($sinama) { $sn = 0 }; Start-Sleep -Seconds $sn }

$i = 0; $tamam = 0; $harcama = 0.0; $olmadi = @(); $ust = 0; $dur = ''; $soruldu = $false; $uyarildi = $false
if ($kalan.Count -gt 0) { Write-Host ''; Write-Host "Önce: $($asamalar[0].tur) anahtar, $($asamalar[0].model.ad)" }
foreach ($is in $kalan) {
  if ($dur) { break }
  $bitti = $false; $deneme = 0; $bos = 0
  while (-not $bitti) {
    if ($i -ge $asamalar.Count) { $dur = 'Denenecek anahtar ya da model kalmadı. Kota yenilenince (çoğunlukla ertesi gün) yeniden çalıştır.'; break }
    $as = $asamalar[$i]
    if ($harcama + $as.model.ucret -gt $sinir + 0.00001) { $dur = "Harcama sınırına ($sinir dolar) gelindi."; break }
    $c = Istek $as $is.tarif; $t = $c.metin
    if ($c.kod -eq 200) {
      $e = [regex]::Matches($t, '"data"\s*:\s*"([^"]{1000,})"')
      if ($e.Count) {
        Kaydet ([Convert]::FromBase64String($e[$e.Count - 1].Groups[1].Value.Replace('\u003d', '=').Replace('\/', '/').Replace('\n', ''))) $is.ad
        $tamam++; $harcama += $as.model.ucret; $ust = 0; $bitti = $true
        Write-Host ("{0,4}/{1}  {2}" -f $tamam, $kalan.Count, $is.soz)
        if ($as.tur -eq 'ücretsiz' -and -not $uyarildi) { $uyarildi = $true; Write-Host '      Not: Ücretsiz anahtar resim üretti. Bu anahtarın projesinde faturalandırma açıksa bu resimler ücretli sayılır; o yüzden sınıra ekliyorum.' }
      } else {
        $bos++
        if ($bos -ge 2) { $n = [regex]::Match($t, '"(?:finishReason|blockReason)"\s*:\s*"([^"]+)"').Groups[1].Value; $olmadi += "$($is.soz) ($n)"; Write-Host "      olmadı: $($is.soz) $n"; $bitti = $true }
      }
      continue
    }
    $sonraki = $false
    if ($c.kod -eq 429) {
      $bek = [regex]::Match($t, '"retryDelay"\s*:\s*"(\d+)'); $deneme++
      if ($t -match 'limit:\s*0\b' -or $t -match 'PerDay' -or $deneme -ge 5) { $sonraki = $true; $neden = 'kota yok ya da dolu' }
      else { $sn = 20; if ($bek.Success) { $sn = [int]$bek.Groups[1].Value + 1 }; if ($sn -gt 75) { $sonraki = $true; $neden = 'kota dolu' } else { Write-Host "      dakika sınırı, $sn saniye bekleniyor"; Bekle $sn } }
    } elseif ($c.kod -eq 401 -or $t -match 'API_KEY_INVALID|API key not valid|API key expired') {
      Write-Host "      $($as.tur) anahtar geçersiz görünüyor."; $kotu = $as.anahtar
      while ($i -lt $asamalar.Count -and $asamalar[$i].anahtar -eq $kotu) { $i++ }
      if ($i -lt $asamalar.Count) { Write-Host "Geçildi: $($asamalar[$i].tur) anahtar, $($asamalar[$i].model.ad)" }
      $deneme = 0; continue
    } elseif ($c.kod -eq 403 -or $c.kod -eq 404 -or ($c.kod -eq 400 -and $t -match 'FAILED_PRECONDITION|billing')) { $sonraki = $true; $neden = 'bu anahtarla kullanılamıyor' }
    elseif ($c.kod -eq 400) { $olmadi += "$($is.soz) (400)"; $ust++; $bitti = $true; if ($ust -ge 3) { $dur = 'Google isteği üst üste reddetti: ' + ([regex]::Match($t, '"message"\s*:\s*"([^"]+)"').Groups[1].Value) } }
    else { $deneme++; if ($deneme -ge 5) { $olmadi += "$($is.soz) ($($c.kod))"; $ust++; $bitti = $true; if ($ust -ge 3) { $dur = 'Google yanıt vermiyor ya da internet bağlantısı kesik. Biraz sonra yeniden çalıştır.' } } else { Bekle (8 * $deneme) } }
    if ($sonraki) {
      Write-Host "      $($as.tur) $($as.model.ad): $neden"; $i++; $deneme = 0
      if ($i -lt $asamalar.Count) { Write-Host "Geçildi: $($asamalar[$i].tur) anahtar, $($asamalar[$i].model.ad)" }
    }
  }
  if ($tamam -eq 10 -and -not $soruldu -and $isler.Count - $kalan.Count -lt 10) {
    $soruldu = $true; Write-Host ''; Write-Host 'İlk 10 resim hazır. Klasörü açıyorum, resimlere bak.'
    if ($sinama) { $yan = $env:SINAMA_YANIT } else { try { Invoke-Item $klasor } catch {}; $yan = Read-Host 'Devam edeyim mi? (E = evet, H = hayır)' }
    if ($yan -notmatch '^[eEyY]') { $dur = 'İlk 10 resimden sonra durduruldu.' }
  }
}

Write-Host ''
if ($dur) { Write-Host $dur }
if ($olmadi.Count) { Write-Host "Üretilemeyen $($olmadi.Count) sözcük: $($olmadi -join ', ')" }
$dosya = @(Get-ChildItem $klasor | Where-Object { $_.Extension -eq '.jpg' -or $_.Extension -eq '.png' } | Sort-Object Name)
Write-Host ("Bu çalıştırmada {0} resim, tahminî en çok {1:0.00} dolar. Klasörde toplam {2}/{3} resim." -f $tamam, $harcama, $dosya.Count, $isler.Count)
if ($dosya.Count) {
  Add-Type -AssemblyName System.IO.Compression; Add-Type -AssemblyName System.IO.Compression.FileSystem
  Get-ChildItem $masa -Filter 'Gemini Resimleri *.zip' | Remove-Item
  $no = 0; $boy = 0; $z = $null; $adlar = @()
  foreach ($f in $dosya) {
    if (-not $z -or $boy + $f.Length -gt 24MB) { if ($z) { $z.Dispose() }; $no++; $boy = 0; $yol = Join-Path $masa "Gemini Resimleri $no.zip"; $adlar += "Gemini Resimleri $no.zip"; $z = [IO.Compression.ZipFile]::Open($yol, [IO.Compression.ZipArchiveMode]::Create) }
    [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $f.FullName, $f.Name, [IO.Compression.CompressionLevel]::NoCompression); $boy += $f.Length
  }
  $z.Dispose()
  Write-Host "Masaüstünde hazır: $($adlar -join ', '). Bu dosyaları sohbete ekle."
}
