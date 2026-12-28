#!/bin/bash
# SlaxxNet for macOS (Apple Silicon) – Done by IT-DUMMKOPFEN
#   bash install-macos.sh            install or update
#   bash install-macos.sh --remove   remove SlaxxNet (your profile and Helium stay)
set -euo pipefail
FALLBACK=0.23.4.1
SRC="$(cd "$(dirname "$0")/.." && pwd)"
APP="$HOME/Applications/SlaxxNet.app"; HEL="/Applications/Helium.app"; PROFILE="$HOME/Library/Application Support/SlaxxNet"
if [ "${1:-}" = --remove ]; then rm -rf "$APP"; echo "SlaxxNet wurde entfernt. Dein Profil liegt noch in: $PROFILE"; exit 0; fi
if pgrep -f "user-data-dir=$PROFILE" >/dev/null 2>&1; then echo "SlaxxNet läuft noch. Bitte mit Cmd+Q beenden und das Skript noch einmal starten."; exit 1; fi
[ "$(uname -m)" = arm64 ] || { echo "Dieses Skript ist für Macs mit Apple Silicon."; exit 1; }
if [ ! -d "$HEL" ]; then
  VER="$(curl -fsSI https://github.com/imputnet/helium-macos/releases/latest 2>/dev/null | tr -d '\r' | sed -n 's#^[Ll]ocation: .*/tag/##p' | tail -1 || true)"
  [[ "$VER" =~ ^[0-9.]+$ ]] || VER=$FALLBACK
  TMP="$(mktemp -d)"; MNT="$TMP/mnt"; mkdir "$MNT"
  trap 'hdiutil detach "$MNT" -quiet 2>/dev/null || true; rm -rf "$TMP"' EXIT
  echo "Lade Helium $VER …"
  curl -fL --progress-bar -o "$TMP/h.dmg" "https://github.com/imputnet/helium-macos/releases/download/$VER/helium_${VER}_arm64-macos.dmg"
  hdiutil attach "$TMP/h.dmg" -nobrowse -readonly -quiet -mountpoint "$MNT"
  # Genuine Helium: valid signature from its maker's Apple Developer ID (imput LLC, team S4Q33XPHB4).
  # No --strict here: it also rejects harmless Finder metadata inside the disk image.
  codesign --verify --deep -R '=anchor apple generic and certificate leaf[subject.OU] = "S4Q33XPHB4"' "$MNT/Helium.app" \
    || { echo "Helium ist nicht gültig vom Hersteller signiert. Abbruch, es wurde nichts installiert."; exit 1; }
  ditto "$MNT/Helium.app" "$HEL"
fi
rm -rf "$APP"; mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp -R "$SRC/extension" "$APP/Contents/Resources/extension"; cp "$SRC/design/slaxxnet.icns" "$APP/Contents/Resources/"
cat > "$APP/Contents/Info.plist" <<'X'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>SlaxxNet</string><key>CFBundleDisplayName</key><string>SlaxxNet</string>
<key>CFBundleIdentifier</key><string>de.itdummkopfen.slaxxnet</string><key>CFBundleExecutable</key><string>SlaxxNet</string>
<key>CFBundleIconFile</key><string>slaxxnet</string><key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>0.4.0</string><key>CFBundleVersion</key><string>0.4.0</string>
<key>LSMinimumSystemVersion</key><string>12.0</string><key>NSHighResolutionCapable</key><true/>
</dict></plist>
X
cat > "$APP/Contents/MacOS/SlaxxNet" <<'X'
#!/bin/bash
R="$(cd "$(dirname "$0")/../Resources" && pwd)"
exec "/Applications/Helium.app/Contents/MacOS/Helium" --user-data-dir="$HOME/Library/Application Support/SlaxxNet" --load-extension="$R/extension" "$@"
X
chmod +x "$APP/Contents/MacOS/SlaxxNet"
echo "Fertig. SlaxxNet liegt in: $APP"; open -R "$APP" || true
