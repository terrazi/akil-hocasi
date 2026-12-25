@echo off
chcp 65001 >nul
title Gurcu harf sesleri indirici
set "DOSYA=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$m=[IO.File]::ReadAllText($env:DOSYA,[Text.Encoding]::UTF8); iex $m.Substring($m.IndexOf('#PS'+'BASLA'))"
echo.
pause
exit /b
#PSBASLA
$ErrorActionPreference = 'Stop'
$kok = 'https://ik.imagekit.io/yefslmhxy/kartuli/sounds/ka/'
if ($env:SINAMA_ADRES) { $kok = $env:SINAMA_ADRES }
$masa = [Environment]::GetFolderPath('Desktop')
if ($env:SINAMA_KLASOR) { $masa = $env:SINAMA_KLASOR }
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch {}
$is = Join-Path ([IO.Path]::GetTempPath()) ('harfses_' + [Guid]::NewGuid().ToString('N').Substring(0,8))
[void][IO.Directory]::CreateDirectory($is)
$tamam = 0; $olmadi = @(); $not = @()
Write-Host '33 harfin sesi indiriliyor...'
foreach ($n in 0x10D0..0x10F0) {
  $k = '{0:X4}' -f $n; $ad = "${k}_ka.m4a"
  $w = New-Object Net.WebClient
  $w.Headers['User-Agent'] = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
  $w.Headers['Referer'] = 'https://learnkartuli.com/'
  try {
    $b = $w.DownloadData($kok + $ad); $tur = [string]$w.ResponseHeaders['Content-Type']
    if ($b.Length -lt 500 -or $tur -match 'html|json') { throw "ses gelmedi ($tur, $($b.Length) bayt)" }
    [IO.File]::WriteAllBytes((Join-Path $is $ad), $b); $tamam++; $not += "TAMAM $ad $($b.Length)"
    Write-Host "  $tamam  $ad"
  } catch { $olmadi += $k; $not += "ALINAMADI $ad " + $_.Exception.GetBaseException().Message; Write-Host "  alınamadı: $ad" -ForegroundColor Yellow }
  finally { $w.Dispose() }
  Start-Sleep -Milliseconds 200
}
[IO.File]::WriteAllLines((Join-Path $is 'liste.txt'), [string[]]$not, [Text.Encoding]::UTF8)
$zip = Join-Path $masa 'gurcu-harf-sesleri.zip'
if (Test-Path -LiteralPath $zip) { Remove-Item -LiteralPath $zip -Force }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::CreateFromDirectory($is, $zip)
Remove-Item -LiteralPath $is -Recurse -Force
Write-Host ''
Write-Host "Bitti. İnen ses: $tamam / 33" -ForegroundColor Green
Write-Host "Zip dosyası: $zip"
Write-Host 'Bu zip dosyasını sohbete ekleyin.'
