<p align="center"><img src="design/logo-512.png" width="180" alt="SlaxxNet"></p>
<h1 align="center">SlaxxNet</h1>
<p align="center"><b>Dein Browser mit Galaxie, Wetter und Nachrichten.</b><br>Linux · macOS (Apple Silicon) · Windows 11<br><i>Done by IT-DUMMKOPFEN</i></p>
<p align="center"><img src="design/screenshot.png" width="860" alt="Startseite mit Testmeldungen"></p>

## 🇩🇪 Deutsch
SlaxxNet besteht aus dem quelloffenen Chromium-Browser [Helium](https://github.com/imputnet/helium) und der SlaxxNet-Erweiterung. Helium selbst bleibt unverändert.

### Version 0.8
- **Fakeshop or not?** (Werkzeuge): prüft die Adresse eines Onlineshops mit drei Fakeshop-Listen, Alter der Adresse, Impressum, Umsatzsteuer-ID, Zahlungsarten und nachgeahmten Markennamen. Mit Ampel, Tipps und Links zu weiteren Prüfdiensten.
- **Warnung beim Surfen**, wenn eine Seite auf einer Fakeshop-Liste steht. Der Abgleich läuft auf dem eigenen Rechner, die Listen werden täglich von GitHub geladen. Abschaltbar auf der Fakeshop-Seite.
- **Flugpreise** (Werkzeuge): Flüge vieler Airlines mit Umsteigen, sortiert nach Preis, Umsteigen oder Gesamtdauer, mit Karte und Buchungslink. Nur hin oder hin und zurück, jeweils mit Datum und bis zu 3 Tagen Spielraum. Die Daten kommen von Kiwi.com.
- Datenquellen: Fakeshop-Listen von [nice42q](https://github.com/nice42q) (Verbraucherzentrale, Watchlist Internet) und Online-Sicher.de über [kdkiss](https://github.com/kdkiss/online-sicher-blocklist) (CC BY-NC-SA 4.0), Flughäfen von OurAirports, Karte von Natural Earth (beide gemeinfrei).

### Version 0.7
- **Lesezeichen** links neben „Nachrichten“: Ordner aufklappen, suchen, jeder Klick öffnet einen neuen Tab
- **Streaming DE, UK, US** mit viel mehr Sendern, sortiert nach „Frei“, „Nur Anmeldung“ und „Bezahldienst“
- **Retro-News:** Commodore News, amiga-news.de, Indie Retro News und Time Extension
- **Amtliche Unwetterwarnungen und Luftqualität** für die beiden Wetterstädte (Deutscher Wetterdienst, National Weather Service, Open-Meteo)
- **Neue Werkzeuge:** Link-Reiniger, Kurzlink prüfen, QR-Code, Bildwandler, Einheitenrechner mit Hex/Dez/Bin/Okt, Timer und Stoppuhr

### Version 0.6
- **Suchmaschine für den ganzen Browser:** Die Wahl unter Werkzeuge, „Suchmaschine“ gilt jetzt auch für die Adresszeile. Dafür ist „SlaxxNet“ als Standardsuche eingetragen und leitet jede Suche schon auf dem eigenen Rechner weiter. In Inkognito-Fenstern sucht die Adresszeile mit Google
- **IT-News DE:** Heise, Golem und Security-Insider
- **Sport DE:** Sportschau, neben „Sport USA“

### Version 0.5
- **Nachrichten Deutschland:** n-tv, DER SPIEGEL, Tagesschau, Deutschlandfunk und Frankfurter Allgemeine, mit Bild und Kurztext
- **macOS:** Im Dock steht jetzt das SlaxxNet-Icon statt des Helium-Icons

### Version 0.4
- **Startseite:** deutsche Uhrzeit, Wetter für 5 Tage in USA (links) und Deutschland (rechts), Städte wählbar, °C oder °F
- **Suche:** geht direkt zu Google. Unter Werkzeuge, „Suchmaschine“ stehen auch Bing, Yahoo, Brave, Qwant, DuckDuckGo, Startpage und Ecosia. Die alte Metasuche ist entfernt
- **Rechner** mit Verlauf und **Währungsrechner** mit aktuellen Referenzkursen
- **Screenshot:** sichtbarer Bereich oder ganze Seite
- **Streaming DE, UK und US**
- **Rechtschreibprüfung** Deutsch und Englisch: Windows und Linux laden die Wörterbücher bei neuen Profilen selbst, macOS nutzt die Prüfung des Systems. Einstellen: Werkzeuge, „Rechtschreibung“

### Version 0.2
- **Wer bin ich:** IP, Land, System, Bildschirm, Schriften, Fingerabdruck und mehr, auf Wunsch mit VPN-Leck-Test. Getarnte Angaben stehen neben den echten
- **Tarnung:** System, Browser, Bildschirm, Sprache, Zeitzone, Grafikkarte, Kerne, Arbeitsspeicher. Zufallsknopf mit stimmigen Kombinationen, ein Klick stellt das Original wieder her. Streaming bleibt immer ungetarnt, eigene Ausnahmen sind möglich
- **Cookies:** nach Website sortiert ansehen, einzeln oder gesammelt löschen, Lieblingsseiten behalten, auf Wunsch Aufräumen beim Start

### Version 0.1
- Startseite mit Galaxie, Tag/Nacht, 12 Farbthemen, Deutsch/Englisch
- In der Adresszeile: `sx`, Leertaste, Suchwort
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

**macOS:** Die App ist nicht von Apple notarisiert. Nach dem Ziehen in „Programme“ einmalig im Terminal: `xattr -dr com.apple.quarantine /Applications/SlaxxNet.app`. Wer SlaxxNet vorher per Skript installiert hat, löscht die alte App aus dem Ordner „Programme“ im Benutzerordner. Das Profil bleibt dasselbe.

**Windows:** Die Installation ist nicht signiert, SmartScreen warnt deshalb: „Weitere Informationen“, dann „Trotzdem ausführen“.

**Linux:** Die `.tar.gz` landet in `~/IT-Dummkopfen/SlaxxNet` und im Startmenü, entfernen mit `install.sh --remove`.

SlaxxNet nutzt ein eigenes Profil, andere Browser bleiben unberührt. Die Skripte im Ordner `install` gibt es weiterhin, sie laden Helium selbst.

**Updates:** SlaxxNet fragt einmal am Tag bei GitHub nach und zeigt oben „Update verfügbar“. Neue Pakete einfach darüber installieren. Bitte nicht aufschieben, denn darin stecken auch die Sicherheitsupdates von Chromium.

### Gut zu wissen
- Die Tarnung ändert nicht die IP-Adresse und täuscht spezialisierte Erkennungsdienste nicht vollständig (Web Worker, Schriften, Pixeldichte).
- „Wer bin ich“ fragt Cloudflare nach der öffentlichen IP. Alles andere wird lokal gemessen.
- **macOS und Windows:** Fragt der Browser, ob die Seite für neue Tabs oder die Suche geändert bleiben soll, „Beibehalten“ wählen. Sonst wird SlaxxNet abgeschaltet. Wieder einschalten: `helium://extensions`.
- Wetter kommt von [Open-Meteo](https://open-meteo.com/) (CC BY 4.0, nicht kommerzielle Nutzung), übertragen werden nur die Koordinaten der Stadt. Kurse kommen von [Frankfurter](https://frankfurter.dev/).
- Die Suchmaschinen und Nachrichtenseiten sehen deine IP-Adresse, außer ein VPN ist an.

## 🇬🇧 English
SlaxxNet is the open-source Chromium browser [Helium](https://github.com/imputnet/helium), left unmodified, plus the SlaxxNet extension: galaxy start page, day/night, 12 colour themes, German/English, news and sports headlines, fixed links and a “Copy link” button. New in 0.2: “Who am I” (what websites see), a disguise for system, screen, language, time zone and hardware with a random button, and a cookie manager. New in 0.4: German clock, weather for the USA and Germany, choice of search engine, calculator, currency converter, screenshots, streaming links for DE, UK and US, German and English spell checking. New in 0.7: bookmarks menu, many more channels by price, retro news, official weather warnings, air quality, link cleaner, short link checker, QR codes, image converter, unit converter, timer. New in 0.6: the chosen search engine also applies to the address bar, IT news and German sports.

Get the finished packages from [Releases](https://github.com/IT-DUMMKOPFEN/SlaxxNet/releases). macOS is not notarized, run once: `xattr -dr com.apple.quarantine /Applications/SlaxxNet.app`. SlaxxNet tells you when a new version is out; please install it soon, it carries Chromium's security updates.

## Bauen / Building
`packaging/build.sh` baut die Pakete für das System, auf dem es läuft. `packaging/helium.version` legt die Helium-Version fest. Täglich prüft ein Workflow, ob es eine neue gibt, und bereitet dann einen Release-Entwurf vor. Von Hand: Actions, „Build SlaxxNet“, „Run workflow“, Version wie `v0.3.0` eintragen. Der Entwurf erscheint unter Releases und wird erst mit „Publish release“ öffentlich. Ein von Hand veröffentlichtes Release ohne Dateien füllt der Workflow nach etwa fünf Minuten selbst.

## Tests
`python3 tests/run.py /path/to/helium [screenshot folder]` (Playwright, Pillow; on a server with `xvfb-run`). Uses made-up feeds and pages. `tests/engine.py` checks the address bar search of a finished package. `tests/tools.py` checks the tools of 0.7. `tests/privacy.py` checks disguise and cookies the same way, `node tests/zone.mjs` the time zones.

## Lizenz / License
GPL-3.0. Helium: GPL-3.0 and BSD-3-Clause, © The Helium Authors. News, names and trademarks belong to their owners; SlaxxNet is not affiliated with them.
