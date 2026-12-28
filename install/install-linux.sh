#!/usr/bin/env bash
# SlaxxNet for Linux – Done by IT-DUMMKOPFEN
#   ./install-linux.sh            install or update
#   ./install-linux.sh --remove   remove the program (your profile stays)
set -euo pipefail
FALLBACK=0.23.4.1
SRC="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
DIR="$HOME/IT-Dummkopfen/SlaxxNet"
DESK="${XDG_DATA_HOME:-$HOME/.local/share}/applications/slaxxnet.desktop"
PROFILE="${XDG_CONFIG_HOME:-$HOME/.config}/SlaxxNet"

if [ "${1:-}" = --remove ]; then
  rm -rf "$DIR/helium" "$DIR/extension" "$DIR/slaxxnet" "$DIR/slaxxnet.png" "$DIR/version" "$DESK"
  rmdir "$DIR" 2>/dev/null || true
  echo "SlaxxNet wurde entfernt. Dein Profil liegt noch in: $PROFILE"; exit 0
fi
# helpers of a browser that was just closed need a moment
for _ in $(seq 15); do pgrep -f "^$DIR/helium/helium " >/dev/null 2>&1 || break; sleep 1; done
if pgrep -f "^$DIR/helium/helium " >/dev/null 2>&1; then echo "Bitte SlaxxNet zuerst schließen."; exit 1; fi
case "$(uname -m)" in x86_64) ARCH=x86_64;; aarch64|arm64) ARCH=arm64;; *) echo "Nicht unterstützt: $(uname -m)"; exit 1;; esac
for c in curl tar xz; do command -v $c >/dev/null || { echo "Bitte zuerst '$c' installieren."; exit 1; }; done

VER="$(curl -fsSI https://github.com/imputnet/helium-linux/releases/latest 2>/dev/null | tr -d '\r' | sed -n 's#^[Ll]ocation: .*/tag/##p' | tail -1 || true)"
[[ "$VER" =~ ^[0-9.]+$ ]] || VER=$FALLBACK
mkdir -p "$DIR" "$(dirname "$DESK")"
if [ "$(cat "$DIR/version" 2>/dev/null || true)" != "$VER" ] || [ ! -x "$DIR/helium/helium" ]; then
  TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
  F="helium-$VER-${ARCH}_linux.tar.xz"; U="https://github.com/imputnet/helium-linux/releases/download/$VER/$F"
  echo "Lade Helium $VER (etwa 130 MB) …"
  curl -fL --progress-bar -o "$TMP/$F" "$U"
  if command -v gpg >/dev/null; then
    curl -fsSL -o "$TMP/$F.asc" "$U.asc"; mkdir -m 700 "$TMP/gpg"
    gpg --homedir "$TMP/gpg" --quiet --import "$SRC/install/helium-pubkey.asc" 2>/dev/null
    if gpg --homedir "$TMP/gpg" --verify "$TMP/$F.asc" "$TMP/$F" 2>/dev/null; then echo "Signatur geprüft."; else echo "Die Signatur von Helium stimmt nicht. Abbruch."; exit 1; fi
  fi
  tar xJf "$TMP/$F" -C "$TMP"
  rm -rf "$DIR/helium"; mv "$TMP/helium-$VER-${ARCH}_linux" "$DIR/helium"; echo "$VER" > "$DIR/version"
fi
rm -rf "$DIR/extension"; cp -r "$SRC/extension" "$DIR/extension"; cp "$SRC/design/logo-512.png" "$DIR/slaxxnet.png"
cat > "$DIR/slaxxnet" <<X
#!/bin/sh
P="$PROFILE"
# first start: German and English spell checking, Helium then fetches the word lists itself
[ -e "\$P/Default/Preferences" ] || { mkdir -p "\$P/Default" && printf '{"spellcheck":{"dictionaries":["de","en-US"]}}' > "\$P/Default/Preferences"; }
exec "$DIR/helium/helium-wrapper" --user-data-dir="$PROFILE" --load-extension="$DIR/extension" --class=SlaxxNet "\$@"
X
chmod +x "$DIR/slaxxnet"
cat > "$DESK" <<X
[Desktop Entry]
Type=Application
Name=SlaxxNet
GenericName=Browser
Comment=Browser von IT-DUMMKOPFEN
Exec="$DIR/slaxxnet" %U
Icon=$DIR/slaxxnet.png
Terminal=false
Categories=Network;WebBrowser;
MimeType=text/html;x-scheme-handler/http;x-scheme-handler/https;
StartupWMClass=SlaxxNet
StartupNotify=true
X
command -v update-desktop-database >/dev/null && update-desktop-database "$(dirname "$DESK")" 2>/dev/null || true

# Ubuntu 24.04 and relatives only let programs with an AppArmor profile build the browser sandbox
if [ "$(cat /proc/sys/kernel/apparmor_restrict_unprivileged_userns 2>/dev/null || echo 0)" != 0 ] && command -v apparmor_parser >/dev/null; then
  P="/etc/apparmor.d/slaxxnet-$(id -u)"
  NEW="abi <abi/4.0>,
include <tunables/global>

profile slaxxnet-$(id -u) \"$DIR/helium/helium\" flags=(default_allow) {
  userns,
}"
  if [ "$(cat "$P" 2>/dev/null || true)" != "$NEW" ]; then
    echo "Dein System verlangt ein AppArmor-Profil, damit die Browser-Sandbox läuft. Dafür wird einmal dein Passwort gebraucht."
    echo "$NEW" | sudo tee "$P" >/dev/null && sudo apparmor_parser -r "$P"
  fi
fi
echo "Fertig. SlaxxNet steht im Startmenü."
