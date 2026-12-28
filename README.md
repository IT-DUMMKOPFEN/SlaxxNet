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
ZIP entpacken, dann:

| System | Befehl |
|---|---|
| Linux | `./install/install-linux.sh` |
| macOS | `bash install/install-macos.sh` |
| Windows 11 | `install\install-windows.cmd` doppelklicken |

Das Skript lädt Helium von GitHub, wenn es fehlt. Entfernen: unter Linux und macOS mit `--remove`, unter Windows mit `install-windows.cmd -Remove`. SlaxxNet nutzt ein eigenes Profil, andere Browser bleiben unberührt.

**Updates:** Unter Linux das Skript regelmäßig neu starten, es holt die aktuelle Helium-Version samt Sicherheitsupdates. Unter macOS und Windows bringt Helium eigene automatische Updates mit.

### Gut zu wissen
- Die Tarnung ändert nicht die IP-Adresse und täuscht spezialisierte Erkennungsdienste nicht vollständig (Web Worker, Schriften, Pixeldichte).
- „Wer bin ich“ fragt Cloudflare nach der öffentlichen IP. Alles andere wird lokal gemessen.
- **macOS und Windows:** Fragt der Browser, ob die Seite für neue Tabs geändert bleiben soll, „Beibehalten“ wählen. Sonst wird SlaxxNet abgeschaltet. Wieder einschalten: `helium://extensions`.
- Suchmaschinen können die Abfrage ablehnen, vor allem Google. SlaxxNet zeigt das an, umgeht es nicht und fragt erst nach 30 Minuten wieder. Die Suche lässt sich dort mit einem Klick in normalen Tabs öffnen. Mit einem eigenen Schlüssel von [brave.com/search/api](https://brave.com/search/api/) (Zahnrad-Menü) antwortet Brave über die offizielle Schnittstelle. „Diagnose kopieren“ unter den Treffern enthält nur den Zustand der Suchmaschinen, keine Suchwörter.
- Die Suchmaschinen und Nachrichtenseiten sehen deine IP-Adresse, außer ein VPN ist an.

### Geplant
0.3: fertige Pakete für alle drei Systeme

## 🇬🇧 English
SlaxxNet is the open-source Chromium browser [Helium](https://github.com/imputnet/helium), left unmodified, plus the SlaxxNet extension: galaxy start page, day/night, 12 colour themes, German/English, a cookie-free metasearch, news and sports headlines, fixed links and a “Copy link” button. New in 0.2: “Who am I” (what websites see), a disguise for system, screen, language, time zone and hardware with a random button, and a cookie manager.

Unzip, then run `./install/install-linux.sh`, `bash install/install-macos.sh` or `install\install-windows.cmd`. Remove with `--remove` (Windows: `-Remove`). On Linux, run the script again regularly to get Helium's security updates.

## Tests
`python3 tests/run.py /path/to/helium [screenshot folder]` (Playwright, Pillow; on a server with `xvfb-run`). Uses made-up feeds and search pages. `tests/privacy.py` checks disguise and cookies the same way, `node tests/zone.mjs` the time zones.

## Lizenz / License
GPL-3.0. Helium: GPL-3.0 and BSD-3-Clause, © The Helium Authors. News, names and trademarks belong to their owners; SlaxxNet is not affiliated with them.
