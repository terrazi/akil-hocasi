; Inno Setup kurulum tarifi (UTF-8, BOM'lu kaydedilmelidir)
#define AppName "Sınav Değerlendirme"
#ifndef AppVersion
  #define AppVersion "1.5.1"
#endif

[Setup]
AppId={{7C0F3F4E-2B6A-4E1D-9B57-3A1D5E8C4F21}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} {#AppVersion}
DefaultDirName={autopf}\Sinav Degerlendirme
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
DisableDirPage=auto
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
OutputDir=..\dist
OutputBaseFilename=SinavDegerlendirme-Kurulum
SetupIconFile=..\sinavdeg\assets\icon.ico
UninstallDisplayIcon={app}\SinavDegerlendirme.exe
UninstallDisplayName={#AppName}
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
CloseApplications=yes

[Languages]
Name: "turkish"; MessagesFile: "compiler:Languages\Turkish.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "..\dist\SinavDegerlendirme\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\SinavDegerlendirme.exe"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\SinavDegerlendirme.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\SinavDegerlendirme.exe"; Description: "{cm:LaunchProgram,{#AppName}}"; Flags: nowait postinstall skipifsilent
