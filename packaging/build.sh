#!/usr/bin/env bash
# Builds the finished packages for the system it runs on into out/ – needs internet for Helium
set -euo pipefail
cd "$(dirname "$0")/.."
HV=$(tr -d '\r\n' < packaging/helium.version)
V=$(sed -n 's/^ *"version": "\([0-9.]*\)",*/\1/p' extension/manifest.json)
R=https://github.com/imputnet; mkdir -p build out
get() { [ -s "build/$2" ] || curl -fsSL --retry 3 -o "build/$2" "$1"; }
notes() { cat <<X
SlaxxNet $V mit Helium $HV
Done by IT-DUMMKOPFEN – https://github.com/IT-DUMMKOPFEN/SlaxxNet

Helium ist freie Software (GPL-3.0 und BSD-3-Clause, (c) The Helium Authors) und unverändert enthalten.
Quelltext: https://github.com/imputnet/helium
X
}
stage() { rm -rf build/SlaxxNet; mkdir -p build/SlaxxNet; }
case "$(uname -s)" in
Linux)
  N=helium-$HV-x86_64_linux; get "$R/helium-linux/releases/download/$HV/$N.tar.xz" $N.tar.xz; get "$R/helium-linux/releases/download/$HV/$N.tar.xz.asc" $N.asc
  G=$(mktemp -d); gpg --homedir "$G" -q --import install/helium-pubkey.asc; gpg --homedir "$G" --verify build/$N.asc build/$N.tar.xz; rm -r "$G"
  stage; S=build/SlaxxNet; tar xJf build/$N.tar.xz -C build; mv build/$N $S/helium
  cp -r extension $S/; cp design/logo-512.png $S/slaxxnet.png; cp LICENSE $S/; notes > $S/LIESMICH.txt; echo $V > $S/version
  cat > $S/slaxxnet <<'X'
#!/bin/sh
D="$(dirname "$(readlink -f "$0")")"
P="${XDG_CONFIG_HOME:-$HOME/.config}/SlaxxNet"
# first start: German and English spell checking, Helium then fetches the word lists itself
[ -e "$P/Default/Preferences" ] || { mkdir -p "$P/Default" && printf '{"spellcheck":{"dictionaries":["de","en-US"]}}' > "$P/Default/Preferences"; }
exec "$D/helium/helium-wrapper" --user-data-dir="$P" --load-extension="$D/extension" --class=SlaxxNet "$@"
X
  sed -e '/^@DESKTOP@$/{r packaging/slaxxnet.desktop' -e 'd}' packaging/install.sh > $S/install.sh; chmod 755 $S/slaxxnet $S/install.sh
  tar -C build --owner=0 --group=0 -czf out/SlaxxNet-$V-Linux-x86_64.tar.gz SlaxxNet
  D=build/deb; rm -rf $D; mkdir -p $D/DEBIAN $D/opt/slaxxnet $D/usr/bin $D/usr/share/applications $D/usr/share/icons/hicolor/512x512/apps $D/etc/apparmor.d $D/usr/share/doc/slaxxnet
  cp -r $S/helium $S/extension $S/slaxxnet $D/opt/slaxxnet/; ln -s /opt/slaxxnet/slaxxnet $D/usr/bin/slaxxnet; cp design/logo-512.png $D/usr/share/icons/hicolor/512x512/apps/slaxxnet.png
  sed -e 's#@EXEC@#slaxxnet#' -e 's#@ICON@#slaxxnet#' packaging/slaxxnet.desktop > $D/usr/share/applications/slaxxnet.desktop; { notes; echo; cat LICENSE; } > $D/usr/share/doc/slaxxnet/copyright
  printf 'abi <abi/4.0>,\ninclude <tunables/global>\n\nprofile slaxxnet "/opt/slaxxnet/helium/helium" flags=(default_allow) {\n  userns,\n}\n' > $D/etc/apparmor.d/slaxxnet; echo /etc/apparmor.d/slaxxnet > $D/DEBIAN/conffiles
  cat > $D/DEBIAN/control <<X
Package: slaxxnet
Version: $V
Architecture: amd64
Maintainer: IT-DUMMKOPFEN <noreply@github.com>
Installed-Size: $(du -sk $D/opt | cut -f1)
Section: web
Priority: optional
Homepage: https://github.com/IT-DUMMKOPFEN/SlaxxNet
Provides: www-browser
Depends: libasound2t64 | libasound2, libatk-bridge2.0-0t64 | libatk-bridge2.0-0, libcairo2, libcups2t64 | libcups2, libdbus-1-3, libexpat1, libgbm1, libglib2.0-0t64 | libglib2.0-0, libgtk-3-0t64 | libgtk-3-0, libnspr4, libnss3, libpango-1.0-0, libudev1, libx11-6, libxcb1, libxcomposite1, libxdamage1, libxext6, libxfixes3, libxkbcommon0, libxrandr2, xdg-utils, fonts-liberation
Description: Browser with galaxy start page, weather and disguise
 SlaxxNet is the Chromium browser Helium plus the SlaxxNet extension.
X
  printf '#!/bin/sh\nset -e\nif [ "$1" = configure ] && [ -e /proc/sys/kernel/apparmor_restrict_unprivileged_userns ] && command -v apparmor_parser >/dev/null; then apparmor_parser -r /etc/apparmor.d/slaxxnet || true; fi\n' > $D/DEBIAN/postinst; chmod 755 $D/DEBIAN/postinst
  chmod -R u+rwX,go+rX,go-w $D; dpkg-deb --root-owner-group -Zxz -b $D out/SlaxxNet-$V-Linux-amd64.deb;;
Darwin)
  get "$R/helium-macos/releases/download/$HV/helium_${HV}_arm64-macos.dmg" h.dmg; M=$(mktemp -d); hdiutil attach build/h.dmg -nobrowse -readonly -quiet -mountpoint "$M"
  Q='=anchor apple generic and certificate leaf[subject.OU] = "S4Q33XPHB4"'; codesign --verify --deep -R "$Q" "$M/Helium.app"
  stage; A=build/SlaxxNet/SlaxxNet.app; mkdir -p $A/Contents/{MacOS,Resources,Helpers}; ditto "$M/Helium.app" $A/Contents/Helpers/Helium.app; hdiutil detach "$M" -quiet
  xattr -cr $A; codesign --verify --deep --strict -R "$Q" $A/Contents/Helpers/Helium.app   # still untouched and valid without the Finder leftovers
  cp -R extension $A/Contents/Resources/; cp design/slaxxnet.icns LICENSE $A/Contents/Resources/; notes > $A/Contents/Resources/LIESMICH.txt
  clang -arch arm64 -mmacosx-version-min=12.0 -O2 -Wall -Werror -fobjc-arc -framework AppKit packaging/launcher.m -o $A/Contents/MacOS/SlaxxNet
  cat > $A/Contents/Info.plist <<X
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>SlaxxNet</string><key>CFBundleDisplayName</key><string>SlaxxNet</string>
<key>CFBundleIdentifier</key><string>de.itdummkopfen.slaxxnet</string><key>CFBundleExecutable</key><string>SlaxxNet</string>
<key>CFBundleIconFile</key><string>slaxxnet</string><key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>$V</string><key>CFBundleVersion</key><string>$V</string>
<key>LSMinimumSystemVersion</key><string>12.0</string><key>NSHighResolutionCapable</key><true/>
</dict></plist>
X
  plutil -lint $A/Contents/Info.plist; codesign --force -s - $A; codesign --verify --deep --strict $A
  $A/Contents/MacOS/SlaxxNet --slaxxnet-dress   # SlaxxNet's icon for the Dock
  codesign --verify --deep -R "$Q" $A/Contents/Helpers/Helium.app; codesign --verify --deep $A
  ln -s /Applications build/SlaxxNet/Applications; hdiutil create -volname SlaxxNet -srcfolder build/SlaxxNet -fs HFS+ -format UDZO -ov -quiet out/SlaxxNet-$V-macOS-AppleSilicon.dmg;;
MINGW*|MSYS*|CYGWIN*)
  get "$R/helium-windows/releases/download/$HV/helium_${HV}_x64-windows.zip" h.zip; stage; S=build/SlaxxNet; rm -rf build/h; 7z x -bso0 -obuild/h build/h.zip
  E=$(find build/h \( -name helium.exe -o -name chrome.exe \) | head -1); echo "Helium: $E"; mv "$(dirname "$E")" $S/helium
  powershell -NoProfile -Command "\$s = Get-AuthenticodeSignature '$(cygpath -w "$S/helium/$(basename "$E")")'; Write-Host \$s.Status \$s.SignerCertificate.Subject; if (\$s.Status -ne 'Valid' -or \$s.SignerCertificate.Subject -notlike '*O=imput LLC,*') { exit 1 }"
  cp -r extension $S/; cp LICENSE $S/; notes > $S/LIESMICH.txt; echo "Diese Datei macht SlaxxNet portabel: Das Profil liegt im Ordner Profil." > $S/portable.txt
  C=$(ls -d /c/Windows/Microsoft.NET/Framework64/v4*/csc.exe | tail -1); MSYS2_ARG_CONV_EXCL='*' "$C" /nologo /target:winexe /platform:x64 /win32icon:design\\slaxxnet.ico /out:build\\SlaxxNet\\SlaxxNet.exe packaging\\Launcher.cs
  (cd build && 7z a -bso0 -mx=7 ../out/SlaxxNet-$V-Windows-Portable.zip SlaxxNet)
  I="/c/Program Files (x86)/Inno Setup 6/ISCC.exe"; [ -x "$I" ] || choco install innosetup -y --no-progress; MSYS2_ARG_CONV_EXCL='*' "$I" /Qp /DVersion=$V packaging\\slaxxnet.iss;;
esac
ls -la out
