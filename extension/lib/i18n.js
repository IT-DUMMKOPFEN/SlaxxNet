const T = {
  de: {
    searchBtn: 'Suchen', news: 'Nachrichten', sport: 'Sport', proton: 'Proton', tools: 'Werkzeuge',
    de: 'Deutschland', uk: 'Großbritannien', us: 'USA', day: 'Tag', night: 'Nacht', auto: 'Automatisch', look: 'Aussehen', theme: 'Farbthema', background: 'Hintergrund',
    bg_slaxx: 'Slaxx-Galaxie', bg_live: 'Drehende Galaxie', bg_plain: 'Nur Farbe', language: 'Sprache', mode: 'Tag und Nacht', images: 'Bilder bei Nachrichten laden',
    newsUs: 'Nachrichten USA', newsDe: 'Nachrichten Deutschland', showNews: 'Nachrichten aus den USA zeigen', showNewsDe: 'Nachrichten aus Deutschland zeigen', itDe: 'IT-News DE', sportUs: 'Sport USA', sportDe: 'Sport DE', showIt: 'IT-News zeigen', showSport: 'Sport aus den USA zeigen', showSportDe: 'Sport aus Deutschland zeigen', refresh: 'Neu laden', updated: 'Stand', offline: 'Gerade nicht erreichbar', old: 'Älterer Stand von', retry: 'Nochmal versuchen',
    first: 'Erste Schritte', firstText: 'Noch drei Erweiterungen und deine Lesezeichen, dann ist SlaxxNet komplett.', install: 'Installieren', installed: 'Installiert', hide: 'Ausblenden',
    pin: 'Für den Knopf „Link kopieren“: oben rechts auf das Puzzle-Symbol klicken und SlaxxNet anheften. Mit der Tastatur geht es über Alt+Umschalt+C.',
    importBm: 'Chrome-Lesezeichen', importDo: 'Einlesen', ublock: 'Helium bringt schon einen Werbeblocker (uBlock Origin) mit. Wenn AdGuard läuft, schalte einen von beiden aus.',
    t_bookmarks: 'Lesezeichen', t_import: 'Lesezeichen einlesen', t_extensions: 'Erweiterungen', t_cookies: 'Cookies und Website-Daten', t_clear: 'Browserdaten löschen', t_downloads: 'Downloads', t_history: 'Verlauf', t_settings: 'Einstellungen',
    keep: 'Fragt der Browser, ob die Seite für neue Tabs geändert bleiben soll, wähle „Beibehalten“. Sonst wird SlaxxNet abgeschaltet.',
    copyTitle: 'Aktuelle Seite', copy: 'Link kopieren', copied: 'Kopiert. Jetzt im anderen Browser einfügen.', copyFail: 'Kopieren hat nicht geklappt', noUrl: 'Diese Seite hat keinen Link zum Weitergeben.', copyHint: 'Praktisch für 4K: Link in einem anderen Browser öffnen.', home: 'Startseite', close: 'Schließen', 
  },
  en: {
    searchBtn: 'Search', news: 'News', sport: 'Sports', proton: 'Proton', tools: 'Tools',
    de: 'Germany', uk: 'United Kingdom', us: 'USA', day: 'Day', night: 'Night', auto: 'Automatic', look: 'Appearance', theme: 'Colour theme', background: 'Background',
    bg_slaxx: 'Slaxx galaxy', bg_live: 'Rotating galaxy', bg_plain: 'Colour only', language: 'Language', mode: 'Day and night', images: 'Load news pictures',
    newsUs: 'News USA', newsDe: 'News Germany', showNews: 'Show news from the USA', showNewsDe: 'Show news from Germany', itDe: 'IT News DE', sportUs: 'Sports USA', sportDe: 'Sports DE', showIt: 'Show IT news', showSport: 'Show sports from the USA', showSportDe: 'Show sports from Germany', refresh: 'Reload', updated: 'Updated', offline: 'Not reachable right now', old: 'Older version from', retry: 'Try again',
    first: 'First steps', firstText: 'Three extensions and your bookmarks to go, then SlaxxNet is complete.', install: 'Install', installed: 'Installed', hide: 'Hide',
    pin: 'For the “Copy link” button: click the puzzle icon at the top right and pin SlaxxNet. On the keyboard use Alt+Shift+C.',
    importBm: 'Chrome bookmarks', importDo: 'Import', ublock: 'Helium already includes an ad blocker (uBlock Origin). Once AdGuard is running, turn one of the two off.',
    t_bookmarks: 'Bookmarks', t_import: 'Import bookmarks', t_extensions: 'Extensions', t_cookies: 'Cookies and site data', t_clear: 'Clear browsing data', t_downloads: 'Downloads', t_history: 'History', t_settings: 'Settings',
    keep: 'If the browser asks whether to keep the changed new tab page, choose “Keep it”. Otherwise SlaxxNet is switched off.',
    copyTitle: 'Current page', copy: 'Copy link', copied: 'Copied. Now paste it into the other browser.', copyFail: 'Copying did not work', noUrl: 'This page has no link to share.', copyHint: 'Handy for 4K: open the link in another browser.', home: 'Start page', close: 'Close', 
  },
};
let lang = 'de';
export const setLang = l => { lang = l === 'auto' ? (navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en') : l; if (globalThis.document) document.documentElement.lang = lang; };
export const getLang = () => lang;
export const t = (k, v = {}) => (T[lang][k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n]);
export const dict = T;
