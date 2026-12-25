@echo off
chcp 65001 >nul
title Gurcu alfabesi indirici
set "DOSYA=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$m=[IO.File]::ReadAllText($env:DOSYA,[Text.Encoding]::UTF8); iex $m.Substring($m.IndexOf('#PS'+'BASLA'))"
echo.
pause
exit /b
#PSBASLA
$ErrorActionPreference = 'Stop'
$sayfa = 'https://learnkartuli.com/georgian-alphabet/'
if ($env:SINAMA_ADRES) { $sayfa = $env:SINAMA_ADRES }
$masa = [Environment]::GetFolderPath('Desktop')
if ($env:SINAMA_KLASOR) { $masa = $env:SINAMA_KLASOR }
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch {}

$is = Join-Path ([IO.Path]::GetTempPath()) ('kartuli_' + [Guid]::NewGuid().ToString('N').Substring(0,8))
foreach ($a in 'ses','animasyon','sayfa') { [void][IO.Directory]::CreateDirectory((Join-Path $is $a)) }
$anaHost = ([Uri]$sayfa).Host
$sesUz = 'mp3','wav','ogg','oga','m4a','aac','opus','flac','weba'
$gorUz = 'svg','gif','webp','apng','mp4','webm','lottie','riv'
$kodUz = 'js','mjs','css','json','html','htm','txt','webmanifest'
$tum   = ($sesUz + $gorUz + $kodUz) -join '|'
$desen = '(?i)[^\s"''`<>()\\,;=]+\.(?:' + $tum + ')(?:\?[^\s"''`<>()\\]*)?(?=["''`<>()\\\s,;]|$)'

$kuyruk = New-Object 'System.Collections.Generic.Queue[string]'
$goruldu = New-Object 'System.Collections.Generic.HashSet[string]'
$rapor = New-Object 'System.Collections.Generic.List[string]'
$sablon = New-Object 'System.Collections.Generic.HashSet[string]'
$say = @{ ses = 0; animasyon = 0; sayfa = 0; hata = 0 }

function Uzanti([Uri]$u) { [IO.Path]::GetExtension($u.AbsolutePath).TrimStart('.').ToLower() }
function Ekle([string]$ham, [Uri]$taban) {
  if ($ham -match '^(data|blob|javascript|mailto):') { return }
  if ($ham.Contains('${') -or $ham.Contains('{') -or $ham.Contains('*')) { [void]$sablon.Add($ham); return }
  $adaylar = @($ham)
  # Paketlenmis kodda yollar cogu kez kok dizine gore yazilir
  if ($ham -notmatch '^(https?:|/|\./|\.\./)') { $adaylar += '/' + $ham }
  foreach ($a in $adaylar) {
    $u = $null
    if (-not [Uri]::TryCreate($taban, $a, [ref]$u)) { continue }
    if ($u.Scheme -ne 'http' -and $u.Scheme -ne 'https') { continue }
    $uz = Uzanti $u
    if (($kodUz -contains $uz) -and $u.Host -ne $anaHost) { continue }
    $t = $u.GetLeftPart([UriPartial]::Query)
    if ($goruldu.Add($t)) { $kuyruk.Enqueue($t) }
  }
}
function Indir([string]$adres) {
  $w = New-Object Net.WebClient
  $w.Headers['User-Agent'] = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
  $w.Headers['Referer'] = $sayfa
  try { $b = $w.DownloadData($adres); return @{ veri = $b; tur = [string]$w.ResponseHeaders['Content-Type'] } }
  finally { $w.Dispose() }
}

Write-Host ''
Write-Host 'Sayfa taranıyor. Bu birkaç dakika sürebilir, pencereyi kapatmayın.'
[void]$goruldu.Add($sayfa); $kuyruk.Enqueue($sayfa); $sira = 0
while ($kuyruk.Count -gt 0 -and $sira -lt 800) {
  $adres = $kuyruk.Dequeue(); $u = [Uri]$adres; $uz = Uzanti $u; $sira++
  try { $y = Indir $adres } catch {
    $say.hata++; $rapor.Add("ALINAMADI`t$adres`t" + $_.Exception.GetBaseException().Message)
    if ($adres -eq $sayfa) { Write-Host ('Sayfa açılamadı: ' + $_.Exception.GetBaseException().Message) -ForegroundColor Red; return }
    continue
  }
  $tur = $y.tur.ToLower()
  $htmlMi = $tur.Contains('text/html')
  # Olmayan dosya icin sitenin ana sayfasi gelirse sayma
  if ($htmlMi -and $adres -ne $sayfa -and $uz -ne 'html' -and $uz -ne 'htm') { $say.hata++; $rapor.Add("YOK`t$adres"); continue }
  if (($sesUz -contains $uz) -or $tur.StartsWith('audio/')) { $k = 'ses' }
  elseif (($gorUz -contains $uz) -or $tur.StartsWith('image/') -or $tur.StartsWith('video/')) { $k = 'animasyon' }
  else { $k = 'sayfa' }
  $ad = [Uri]::UnescapeDataString($u.AbsolutePath).Trim('/') -replace '[\\/:*?"<>|\s]+', '_'
  if (-not $ad) { $ad = 'sayfa' }
  if ($adres -eq $sayfa) { $ad = 'sayfa.html' }
  if ($ad.Length -gt 90) { $ad = $ad.Substring($ad.Length - 90) }
  $yol = Join-Path (Join-Path $is $k) $ad
  if (Test-Path -LiteralPath $yol) { $ad = "${sira}_$ad"; $yol = Join-Path (Join-Path $is $k) $ad }
  [IO.File]::WriteAllBytes($yol, $y.veri); $say[$k]++
  $rapor.Add("$k`t$ad`t$($y.veri.Length)`t$adres")
  Write-Host ("  {0,-10} {1}" -f $k, $ad)

  if ($k -eq 'sayfa') {
    $m = [Text.Encoding]::UTF8.GetString($y.veri).Replace('\/', '/').Replace('&amp;', '&').Replace('\u002F', '/').Replace('&quot;', '"')
    foreach ($e in [regex]::Matches($m, $desen)) { Ekle $e.Value $u }
    # Uzantisiz ses/kaynak baglantilari
    foreach ($e in [regex]::Matches($m, '(?i)<(?:audio|source|video|script|object|embed)\b[^>]*?\b(?:src|data)\s*=\s*["'']?([^"''\s>]+)')) {
      $h = $e.Groups[1].Value
      if ($h -match '^(https?:)?//' -and $e.Value -match '^<script' -and $h -notmatch [regex]::Escape($anaHost)) { continue }
      Ekle $h $u
    }
    # Kod icinde parca parca kurulan ses adresleri: Claude incelesin diye
    foreach ($e in [regex]::Matches($m, '(?i).{0,120}(?:new Audio\(|\.mp3|\.m4a|\.ogg|\.wav|speechSynthesis).{0,120}')) { [void]$sablon.Add($e.Value) }
  }
  Start-Sleep -Milliseconds 200
}

$ust = @("Sayfa: $sayfa", "Tarih: $(Get-Date -Format 'dd.MM.yyyy HH:mm')", "Ses: $($say.ses)  Görsel/animasyon: $($say.animasyon)  Sayfa ve kod: $($say.sayfa)  Alınamayan: $($say.hata)", '')
[IO.File]::WriteAllLines((Join-Path $is 'liste.txt'), [string[]]($ust + $rapor), [Text.Encoding]::UTF8)
[IO.File]::WriteAllLines((Join-Path $is 'ses_izleri.txt'), [string[]]@($sablon), [Text.Encoding]::UTF8)
$zip = Join-Path $masa 'gurcu-alfabesi.zip'
if (Test-Path -LiteralPath $zip) { Remove-Item -LiteralPath $zip -Force }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::CreateFromDirectory($is, $zip)
Remove-Item -LiteralPath $is -Recurse -Force
Write-Host ''
Write-Host "Bitti. Ses: $($say.ses), görsel/animasyon: $($say.animasyon), sayfa ve kod: $($say.sayfa), alınamayan: $($say.hata)" -ForegroundColor Green
Write-Host "Zip dosyası: $zip"
Write-Host 'Bu zip dosyasını sohbete ekleyin.'
