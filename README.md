<p align="center"><img src="design/logo-512.png" width="180" alt="SlaxxNet"></p>
<h1 align="center">SlaxxNet</h1>
<p align="center"><b>Dein Browser mit Galaxie, Metasuche und Nachrichten.</b><br>Linux · macOS (Apple Silicon) · Windows 11<br><i>Done by IT-DUMMKOPFEN</i></p>
<p align="center"><img src="design/screenshot.png" width="860" alt="Startseite mit Testmeldungen"></p>

## 🇩🇪 Deutsch
SlaxxNet besteht aus dem quelloffenen Chromium-Browser [Helium](https://github.com/imputnet/helium) und der SlaxxNet-Erweiterung. Helium selbst bleibt unverändert.

### Version 0.2
- **Wer bin ich:** IP, Land, System, Bildschirm, Schriften, Fingerabdruck und mehr, auf Wunsch mit VPN-Leck-Test. Getarnte Angaben stehen neben den echten
- **Tarnung:** System, Browser, Bildschirm, Sprache, Zeitzone, Grafikkarte, Kerne, Arbeitsspeicher. Zufallsknopf mit stimmigen Kombinationen, ein Klick stellt das Original wieder her. Streaming bleibt immer ungetarnt, eigene Ausnahmen sind möglich
- **Cookies:** nach Website sortiert ansehen, einzeln oder gesammelt löschen, Lieblingsseiten behalten, auf Wunsch Aufräumen beim Start

### Version 0.1
- Startseite mit Galaxie, Tag/Nacht, 12 Farbthemen, Deutsch/Englisch
- Metasuche über Google, Bing, Yahoo, Brave, Qwant und Wikipedia, ohne Cookies und Konto. In der Adresszeile: `sx`, Leertaste, Suchwort
- Je 5 Meldungen von AP, Reuters, PBS, NPR, New York Times, ESPN, CBS Sports, NBC Sports
- Links zu Proton, Streaming und Nachrichtenseiten (Deutschland, Großbritannien, USA)
- Knopf „Link kopieren“ für einen anderen Browser (Alt+Umschalt+C)
- Hilfe beim Einrichten von AdGuard, Proton VPN, Proton Pass und den Chrome-Lesezeichen

### Installieren
Fertige Programme liegen unter **[Releases](https://github.com/IT-DUMMKOPFEN/SlaxxNet/releases)**, Zwischenstände als *Artifacts* bei den [Actions](https://github.com/IT-DUMMKOPFEN/SlaxxNet/actions). Helium ist schon eingebaut.

| System | Datei |
|---|---|
| macOS, Apple Silicon | `…-macOS-AppleSilicon.dmg` |
| Windows 11 | `…-Windows-Setup.exe` oder `…-Windows-Portable.zip` |
| Linux Mint, Ubuntu, Debian | `…-Linux-amd64.deb` |
| Linux allgemein | `…-Linux-x86_64.tar.gz` (entpacken, `./install.sh`) |

**macOS:** Die App ist nicht von Apple notarisiert. Nach dem Ziehen in „Programme“ einmalig im Terminal: `xattr -cr /Applications/SlaxxNet.app`. Wer SlaxxNet vorher per Skript installiert hat, löscht die alte App aus dem Ordner „Programme“ im Benutzerordner. Das Profil bleibt dasselbe.

**Windows:** Die Installation ist nicht signiert, SmartScreen warnt deshalb: „Weitere Informationen“, dann „Trotzdem ausführen“.

**Linux:** Die `.tar.gz` landet in `~/IT-Dummkopfen/SlaxxNet` und im Startmenü, entfernen mit `install.sh --remove`.

SlaxxNet nutzt ein eigenes Profil, andere Browser bleiben unberührt. Die Skripte im Ordner `install` gibt es weiterhin, sie laden Helium selbst.

**Updates:** SlaxxNet fragt einmal am Tag bei GitHub nach und zeigt oben „Update verfügbar“. Neue Pakete einfach darüber installieren. Bitte nicht aufschieben, denn darin stecken auch die Sicherheitsupdates von Chromium.

### Gut zu wissen
- Die Tarnung ändert nicht die IP-Adresse und täuscht spezialisierte Erkennungsdienste nicht vollständig (Web Worker, Schriften, Pixeldichte).
- „Wer bin ich“ fragt Cloudflare nach der öffentlichen IP. Alles andere wird lokal gemessen.
- **macOS und Windows:** Fragt der Browser, ob die Seite für neue Tabs geändert bleiben soll, „Beibehalten“ wählen. Sonst wird SlaxxNet abgeschaltet. Wieder einschalten: `helium://extensions`.
- Suchmaschinen können die Abfrage ablehnen, vor allem Google. SlaxxNet zeigt das an, umgeht es nicht und fragt erst nach 30 Minuten wieder. Die Suche lässt sich dort mit einem Klick in normalen Tabs öffnen. Mit einem eigenen Schlüssel von [brave.com/search/api](https://brave.com/search/api/) (Zahnrad-Menü) antwortet Brave über die offizielle Schnittstelle. „Diagnose kopieren“ unter den Treffern enthält nur den Zustand der Suchmaschinen, keine Suchwörter.
- Die Suchmaschinen und Nachrichtenseiten sehen deine IP-Adresse, außer ein VPN ist an.

## 🇬🇧 English
SlaxxNet is the open-source Chromium browser [Helium](https://github.com/imputnet/helium), left unmodified, plus the SlaxxNet extension: galaxy start page, day/night, 12 colour themes, German/English, a cookie-free metasearch, news and sports headlines, fixed links and a “Copy link” button. New in 0.2: “Who am I” (what websites see), a disguise for system, screen, language, time zone and hardware with a random button, and a cookie manager.

Get the finished packages from [Releases](https://github.com/IT-DUMMKOPFEN/SlaxxNet/releases). macOS is not notarized, run once: `xattr -cr /Applications/SlaxxNet.app`. SlaxxNet tells you when a new version is out; please install it soon, it carries Chromium's security updates.

## Bauen / Building
`packaging/build.sh` baut die Pakete für das System, auf dem es läuft. `packaging/helium.version` legt die Helium-Version fest. Täglich prüft ein Workflow, ob es eine neue gibt, und bereitet dann einen Release-Entwurf vor. Von Hand: Actions, „Build SlaxxNet“, „Run workflow“, Version wie `v0.3.0` eintragen. Der Entwurf erscheint unter Releases und wird erst mit „Publish release“ öffentlich.

## Tests
`python3 tests/run.py /path/to/helium [screenshot folder]` (Playwright, Pillow; on a server with `xvfb-run`). Uses made-up feeds and search pages. `tests/privacy.py` checks disguise and cookies the same way, `node tests/zone.mjs` the time zones.

## Lizenz / License
GPL-3.0. Helium: GPL-3.0 and BSD-3-Clause, © The Helium Authors. News, names and trademarks belong to their owners; SlaxxNet is not affiliated with them.
