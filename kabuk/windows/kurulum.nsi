; Windows kurulumu: yönetici izni istemez, yalnız kuran kullanıcıya kurar. makensis -DKLASOR=… -DCIKTI=… kurulum.nsi
Unicode true
!include MUI2.nsh
Name "Gürcüce ve İngilizce"
OutFile "${CIKTI}"
InstallDir "$LOCALAPPDATA\Programs\DilProgrami"
RequestExecutionLevel user
SetCompressor zlib
BrandingText " "
!define MUI_ICON simge.ico
!define MUI_UNICON simge.ico
!define MUI_WELCOMEPAGE_TITLE "Gürcüce ve İngilizce"
!define MUI_WELCOMEPAGE_TEXT "Dil programı bu bilgisayara kurulacak. İnternet gerekmez.$\r$\n$\r$\nDaha önce kurduysan üzerine kurulur; kişiler ve ilerleme silinmez."
!define MUI_FINISHPAGE_RUN "$INSTDIR\DilProgrami.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Programı aç"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Turkish"
!macro ACIKMI un
Function ${un}acikMi
  tekrar:
  FindWindow $0 "" "Gürcüce ve İngilizce" 0
  System::Call 'kernel32::OpenMutex(i 0x100000, i 0, t "DilProgrami-tek-pencere") i .r1'
  IntCmp $1 0 tamam
  System::Call 'kernel32::CloseHandle(i r1)'
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Program şu anda açık. Kapatıp Yeniden Deneʼye bas." IDRETRY tekrar
  Abort
  tamam:
FunctionEnd
!macroend
!insertmacro ACIKMI ""
!insertmacro ACIKMI "un."
Section
  Call acikMi
  RMDir /r "$INSTDIR\program"
  SetOutPath "$INSTDIR"
  File /r /x ses.pak "${KLASOR}\*.*"
  SetCompress off
  SetOutPath "$INSTDIR\program"
  File "${KLASOR}\program\ses.pak"
  SetCompress auto
  SetOutPath "$INSTDIR"
  WriteUninstaller "$INSTDIR\Kaldir.exe"
  CreateShortCut "$DESKTOP\Gürcüce ve İngilizce.lnk" "$INSTDIR\DilProgrami.exe"
  CreateShortCut "$SMPROGRAMS\Gürcüce ve İngilizce.lnk" "$INSTDIR\DilProgrami.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\DilProgrami" "DisplayName" "Gürcüce ve İngilizce"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\DilProgrami" "DisplayIcon" "$INSTDIR\DilProgrami.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\DilProgrami" "UninstallString" '"$INSTDIR\Kaldir.exe"'
SectionEnd
Section "un."
  Call un.acikMi
  RMDir /r "$INSTDIR\program"
  RMDir /r "$INSTDIR\kitaplik"
  Delete "$INSTDIR\*.dll"
  Delete "$INSTDIR\DilProgrami.exe"
  Delete "$INSTDIR\DilProgrami.exe.config"
  Delete "$INSTDIR\Kaldir.exe"
  RMDir "$INSTDIR"
  Delete "$DESKTOP\Gürcüce ve İngilizce.lnk"
  Delete "$SMPROGRAMS\Gürcüce ve İngilizce.lnk"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\DilProgrami"
  MessageBox MB_OK "Program kaldırıldı. Kişiler ve ilerleme kayıtları bilgisayarda duruyor; yeniden kurarsan kaldığı yerden sürer."
SectionEnd
