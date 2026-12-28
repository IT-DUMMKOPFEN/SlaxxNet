const T = {
  de: {
    search: 'Anonym suchen', searchBtn: 'Suchen', news: 'Nachrichten', sport: 'Sport', streaming: 'Streaming', proton: 'Proton', tools: 'Werkzeuge',
    de: 'Deutschland', uk: 'Großbritannien', us: 'USA', day: 'Tag', night: 'Nacht', auto: 'Automatisch', look: 'Aussehen', theme: 'Farbthema', background: 'Hintergrund',
    bg_slaxx: 'Slaxx-Galaxie', bg_live: 'Drehende Galaxie', bg_plain: 'Nur Farbe', language: 'Sprache', mode: 'Tag und Nacht', images: 'Bilder bei Nachrichten laden',
    showNews: 'Nachrichten zeigen', showSport: 'Sport zeigen', refresh: 'Neu laden', updated: 'Stand', offline: 'Gerade nicht erreichbar', old: 'Älterer Stand von', retry: 'Nochmal versuchen',
    first: 'Erste Schritte', firstText: 'Noch drei Erweiterungen und deine Lesezeichen, dann ist SlaxxNet komplett.', install: 'Installieren', installed: 'Installiert', hide: 'Ausblenden',
    pin: 'Für den Knopf „Link kopieren“: oben rechts auf das Puzzle-Symbol klicken und SlaxxNet anheften. Mit der Tastatur geht es über Alt+Umschalt+C.',
    importBm: 'Chrome-Lesezeichen', importDo: 'Einlesen', ublock: 'Helium bringt schon einen Werbeblocker (uBlock Origin) mit. Wenn AdGuard läuft, schalte einen von beiden aus.',
    t_bookmarks: 'Lesezeichen', t_import: 'Lesezeichen einlesen', t_extensions: 'Erweiterungen', t_cookies: 'Cookies und Website-Daten', t_clear: 'Browserdaten löschen', t_downloads: 'Downloads', t_history: 'Verlauf', t_settings: 'Einstellungen',
    results: 'Ergebnisse', searching: 'Suche läuft …', none: 'Keine Ergebnisse. Öffne die Suche direkt bei einer der Suchmaschinen oben.', more: 'Mehr Ergebnisse', openAt: 'Direkt öffnen bei', noEngine: 'Alle Suchmaschinen sind ausgeschaltet. Schalte mindestens eine ein.',
    s_ok: '{n} Treffer', s_wait: 'lädt …', s_blocked: 'blockiert die Abfrage', s_consent: 'verlangt Einwilligung', s_empty: 'nichts lesbar', s_timeout: 'zu langsam', s_error: 'nicht erreichbar', s_key: 'Schlüssel ungültig', s_limit: 'Guthaben oder Limit erreicht',
    openRest: '{n} in neuen Tabs öffnen', again: 'Blockierte noch einmal fragen',
    braveKey: 'Schlüssel für die Brave-Suche (freiwillig)', braveHint: 'Damit antwortet Brave zuverlässig. Der Schlüssel bleibt auf diesem Computer. Erhältlich unter', keep: 'Fragt der Browser, ob die Seite für neue Tabs geändert bleiben soll, wähle „Beibehalten“. Sonst wird SlaxxNet abgeschaltet.',
    anon: 'Ohne Cookies, ohne Konto, ohne Suchverlauf bei SlaxxNet. Deine IP-Adresse sehen die Suchmaschinen trotzdem, außer Proton VPN ist an.',
    copyTitle: 'Aktuelle Seite', copy: 'Link kopieren', copied: 'Kopiert. Jetzt im anderen Browser einfügen.', copyFail: 'Kopieren hat nicht geklappt', noUrl: 'Diese Seite hat keinen Link zum Weitergeben.', copyHint: 'Praktisch für 4K: Link in einem anderen Browser öffnen.', home: 'Startseite', close: 'Schließen', diag: 'Diagnose kopieren', diagDone: 'Diagnose kopiert',
  },
  en: {
    search: 'Search anonymously', searchBtn: 'Search', news: 'News', sport: 'Sports', streaming: 'Streaming', proton: 'Proton', tools: 'Tools',
    de: 'Germany', uk: 'United Kingdom', us: 'USA', day: 'Day', night: 'Night', auto: 'Automatic', look: 'Appearance', theme: 'Colour theme', background: 'Background',
    bg_slaxx: 'Slaxx galaxy', bg_live: 'Rotating galaxy', bg_plain: 'Colour only', language: 'Language', mode: 'Day and night', images: 'Load news pictures',
    showNews: 'Show news', showSport: 'Show sports', refresh: 'Reload', updated: 'Updated', offline: 'Not reachable right now', old: 'Older version from', retry: 'Try again',
    first: 'First steps', firstText: 'Three extensions and your bookmarks to go, then SlaxxNet is complete.', install: 'Install', installed: 'Installed', hide: 'Hide',
    pin: 'For the “Copy link” button: click the puzzle icon at the top right and pin SlaxxNet. On the keyboard use Alt+Shift+C.',
    importBm: 'Chrome bookmarks', importDo: 'Import', ublock: 'Helium already includes an ad blocker (uBlock Origin). Once AdGuard is running, turn one of the two off.',
    t_bookmarks: 'Bookmarks', t_import: 'Import bookmarks', t_extensions: 'Extensions', t_cookies: 'Cookies and site data', t_clear: 'Clear browsing data', t_downloads: 'Downloads', t_history: 'History', t_settings: 'Settings',
    results: 'results', searching: 'Searching …', none: 'No results. Open the search directly at one of the engines above.', more: 'More results', openAt: 'Open directly at', noEngine: 'All search engines are switched off. Switch on at least one.',
    s_ok: '{n} hits', s_wait: 'loading …', s_blocked: 'blocks the request', s_consent: 'asks for consent', s_empty: 'nothing readable', s_timeout: 'too slow', s_error: 'not reachable', s_key: 'key not valid', s_limit: 'credit or limit used up',
    openRest: 'Open {n} in new tabs', again: 'Ask blocked ones again',
    braveKey: 'Key for Brave Search (optional)', braveHint: 'With it, Brave answers reliably. The key stays on this computer. Get one at', keep: 'If the browser asks whether to keep the changed new tab page, choose “Keep it”. Otherwise SlaxxNet is switched off.',
    anon: 'No cookies, no account, no search log kept by SlaxxNet. The engines still see your IP address unless Proton VPN is on.',
    copyTitle: 'Current page', copy: 'Copy link', copied: 'Copied. Now paste it into the other browser.', copyFail: 'Copying did not work', noUrl: 'This page has no link to share.', copyHint: 'Handy for 4K: open the link in another browser.', home: 'Start page', close: 'Close', diag: 'Copy diagnostics', diagDone: 'Diagnostics copied',
  },
};
let lang = 'de';
export const setLang = l => { lang = l === 'auto' ? (navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en') : l; document.documentElement.lang = lang; };
export const getLang = () => lang;
export const t = (k, v = {}) => (T[lang][k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n]);
export const dict = T;
