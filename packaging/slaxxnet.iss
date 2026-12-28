; SlaxxNet installer, per user, no administrator rights
[Setup]
AppId={{6C0F2C0B-51A4-4E0C-9B7E-51AA7E0D64C6}
AppName=SlaxxNet
AppVersion={#Version}
AppPublisher=IT-DUMMKOPFEN
AppPublisherURL=https://github.com/IT-DUMMKOPFEN/SlaxxNet
DefaultDirName={localappdata}\Programs\SlaxxNet
PrivilegesRequired=lowest
DisableProgramGroupPage=yes
DisableDirPage=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
OutputDir=..\out
OutputBaseFilename=SlaxxNet-{#Version}-Windows-Setup
SetupIconFile=..\design\slaxxnet.ico
UninstallDisplayIcon={app}\SlaxxNet.exe
LicenseFile=..\LICENSE
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes
[Languages]
Name: "de"; MessagesFile: "compiler:Languages\German.isl"
Name: "en"; MessagesFile: "compiler:Default.isl"
[InstallDelete]
Type: filesandordirs; Name: "{app}\helium"
Type: filesandordirs; Name: "{app}\extension"
[Files]
Source: "..\build\SlaxxNet\*"; DestDir: "{app}"; Excludes: "portable.txt"; Flags: recursesubdirs ignoreversion
[Icons]
Name: "{userprograms}\SlaxxNet"; Filename: "{app}\SlaxxNet.exe"
Name: "{userdesktop}\SlaxxNet"; Filename: "{app}\SlaxxNet.exe"
[Run]
Filename: "{app}\SlaxxNet.exe"; Description: "{cm:LaunchProgram,SlaxxNet}"; Flags: nowait postinstall skipifsilent
