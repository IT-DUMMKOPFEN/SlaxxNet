# SlaxxNet for Windows 11 - Done by IT-DUMMKOPFEN
param([switch]$Remove)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$Fallback = '0.23.4.1'
$Src  = Split-Path -Parent $PSScriptRoot
$Dir  = Join-Path $env:LOCALAPPDATA 'IT-Dummkopfen\SlaxxNet'
$Prof = Join-Path $env:LOCALAPPDATA 'IT-Dummkopfen\SlaxxNet-Profil'
$Links = @((Join-Path ([Environment]::GetFolderPath('Programs')) 'SlaxxNet.lnk'), (Join-Path ([Environment]::GetFolderPath('Desktop')) 'SlaxxNet.lnk'))
if ($Remove) {
  foreach ($p in $Links + $Dir) { if (Test-Path $p) { Remove-Item $p -Recurse -Force } }
  Write-Host "SlaxxNet wurde entfernt. Dein Profil liegt noch in: $Prof"; exit 0
}
function Find-Helium {
  foreach ($base in $env:LOCALAPPDATA, $env:ProgramFiles) {
    foreach ($exe in 'helium.exe', 'chrome.exe') {
      $p = Join-Path $base "imput\Helium\Application\$exe"
      if (Test-Path $p) { return $p }
    }
  }
}
$Exe = Find-Helium
if (-not $Exe) {
  $Ver = $Fallback
  try { $u = (Invoke-WebRequest 'https://github.com/imputnet/helium-windows/releases/latest' -UseBasicParsing).BaseResponse
        $s = if ($u.ResponseUri) { $u.ResponseUri.AbsoluteUri } else { $u.RequestMessage.RequestUri.AbsoluteUri }
        if ($s -match '/tag/([0-9.]+)$') { $Ver = $Matches[1] } } catch { }
  $Arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'x64' }
  $Setup = Join-Path $env:TEMP "helium_$Ver-installer.exe"
  Write-Host "Lade Helium $Ver ..."
  Invoke-WebRequest "https://github.com/imputnet/helium-windows/releases/download/$Ver/helium_${Ver}_$Arch-installer.exe" -OutFile $Setup -UseBasicParsing
  Write-Host 'Helium wird installiert ...'
  Start-Process $Setup -Wait
  Remove-Item $Setup -ErrorAction SilentlyContinue
  $Exe = Find-Helium
  if (-not $Exe) { Write-Host 'Helium wurde nicht gefunden. Bitte Helium installieren und dieses Skript noch einmal starten.'; exit 1 }
}
New-Item -ItemType Directory -Force $Dir | Out-Null
$Ext = Join-Path $Dir 'extension'
if (Test-Path $Ext) { Remove-Item $Ext -Recurse -Force }
Copy-Item (Join-Path $Src 'extension') $Ext -Recurse
Copy-Item (Join-Path $Src 'design\slaxxnet.ico') $Dir -Force
$Prefs = Join-Path $Prof 'Default\Preferences'
if (-not (Test-Path $Prefs)) { New-Item -ItemType Directory -Force (Split-Path $Prefs) | Out-Null; [IO.File]::WriteAllText($Prefs, '{"spellcheck":{"dictionaries":["de","en-US"]}}') }
$Shell = New-Object -ComObject WScript.Shell
foreach ($l in $Links) {
  $s = $Shell.CreateShortcut($l)
  $s.TargetPath = $Exe
  $s.Arguments = "--user-data-dir=`"$Prof`" --load-extension=`"$Ext`""
  $s.IconLocation = Join-Path $Dir 'slaxxnet.ico'
  $s.WorkingDirectory = Split-Path $Exe
  $s.Save()
}
Write-Host 'Fertig. SlaxxNet liegt auf dem Desktop und im Startmenue.'
