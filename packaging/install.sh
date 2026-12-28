#!/usr/bin/env bash
# SlaxxNet – install for the current user, done by IT-DUMMKOPFEN – GPL-3.0
#   ./install.sh            install / update
#   ./install.sh --remove   uninstall (your profile stays)
set -euo pipefail
SRC="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"
DEST="$HOME/IT-Dummkopfen/SlaxxNet"
DESKTOP="${XDG_DATA_HOME:-$HOME/.local/share}/applications/slaxxnet.desktop"
PROFILE="${XDG_CONFIG_HOME:-$HOME/.config}/SlaxxNet"
say() { if [[ "${LANG:-}" == de* ]]; then echo "$1"; else echo "$2"; fi; }
# helpers of a browser that was just closed need a moment
for _ in $(seq 15); do pgrep -f "^$DEST/helium/helium " >/dev/null 2>&1 || break; sleep 1; done
if pgrep -f "^$DEST/helium/helium " >/dev/null 2>&1; then say "Bitte SlaxxNet zuerst schließen." "Please close SlaxxNet first."; exit 1; fi
FILES=(helium extension slaxxnet slaxxnet.png install.sh LIESMICH.txt LICENSE version)
if [[ "${1:-}" == --remove ]]; then
  for f in "${FILES[@]}"; do rm -rf "${DEST:?}/$f"; done
  rm -f "$DESKTOP"; rmdir "$DEST" "$HOME/IT-Dummkopfen" 2>/dev/null || true
  say "SlaxxNet wurde entfernt. Dein Profil liegt noch in: $PROFILE" "SlaxxNet has been removed. Your profile is still in: $PROFILE"; exit 0
fi
if [[ "$SRC" != "$DEST" ]]; then
  mkdir -p "$DEST"; rm -rf "${DEST:?}/helium" "${DEST:?}/extension"
  for f in "${FILES[@]}"; do cp -r "$SRC/$f" "$DEST/"; done
fi
mkdir -p "$(dirname "$DESKTOP")"
sed -e "s#@EXEC@#\"$DEST/slaxxnet\"#" -e "s#@ICON@#$DEST/slaxxnet.png#" > "$DESKTOP" <<'X'
@DESKTOP@
X
command -v update-desktop-database >/dev/null && update-desktop-database "$(dirname "$DESKTOP")" 2>/dev/null || true
# Ubuntu 24.04 and relatives only let programs with an AppArmor profile build the browser sandbox
if [[ "$(cat /proc/sys/kernel/apparmor_restrict_unprivileged_userns 2>/dev/null || echo 0)" != 0 ]] && command -v apparmor_parser >/dev/null; then
  P="/etc/apparmor.d/slaxxnet-$(id -u)"
  NEW="abi <abi/4.0>,
include <tunables/global>

profile slaxxnet-$(id -u) \"$DEST/helium/helium\" flags=(default_allow) {
  userns,
}"
  if [[ "$(cat "$P" 2>/dev/null || true)" != "$NEW" ]]; then
    say "Dein System verlangt ein AppArmor-Profil für die Browser-Sandbox. Dafür wird einmal dein Passwort gebraucht." "Your system needs an AppArmor profile for the browser sandbox. This asks for your password once."
    echo "$NEW" | sudo tee "$P" >/dev/null && sudo apparmor_parser -r "$P"
  fi
fi
say "SlaxxNet ist installiert: $DEST. Es steht im Startmenü." "SlaxxNet is installed: $DEST. You find it in the start menu."
