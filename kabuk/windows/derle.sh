#!/bin/bash
# Windows: bash derle.sh <program klasörü> <Kurulum.exe>
set -e; P=$(realpath "$1"); O=$(realpath -m "$2"); cd "$(dirname "$0")"; K=$(dirname "$O")/windows; rm -rf "$K"; mkdir -p "$K"
mcs -out:"$K/DilProgrami.exe" -target:winexe -optimize+ -win32icon:simge.ico -r:System.Windows.Forms -r:System.Drawing -r:System.Web.Extensions -r:kitaplik/Microsoft.Web.WebView2.Core.dll -r:kitaplik/Microsoft.Web.WebView2.WinForms.dll Program.cs Pak.cs
cp DilProgrami.exe.config "$K/"; cp kitaplik/*.dll "$K/"; mkdir -p "$K/kitaplik"; cp -r kitaplik/x64 kitaplik/x86 kitaplik/arm64 "$K/kitaplik/"; cp -rl "$P" "$K/program"
makensis -V2 -INPUTCHARSET UTF8 -DKLASOR="$K" -DCIKTI="$O" kurulum.nsi; ls -l "$O" | awk '{printf "%.1f MB\n",$5/1e6}'
