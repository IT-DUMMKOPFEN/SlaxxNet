// Fixed links. [name, url]
export const PROTON = [
  ['Proton Mail', 'https://mail.proton.me/'], ['Proton Calendar', 'https://calendar.proton.me/'],
  ['Proton Drive', 'https://drive.proton.me/'], ['Proton Docs', 'https://docs.proton.me/'],
  ['Proton Pass', 'https://pass.proton.me/'], ['Proton VPN', 'https://account.protonvpn.com/'],
  ['Proton Wallet', 'https://wallet.proton.me/'], ['Lumo', 'https://lumo.proton.me/'],
  ['Proton Account', 'https://account.proton.me/'], ['Proton Status', 'https://status.proton.me/'],
];
export { STREAMING, GROUPS } from './streaming.js';
export const NEWSLINKS = {
  de: [['Tagesschau', 'https://www.tagesschau.de/'], ['ZDFheute', 'https://www.zdfheute.de/'],
    ['Deutschlandfunk', 'https://www.deutschlandfunk.de/'], ['DER SPIEGEL', 'https://www.spiegel.de/'],
    ['ZEIT ONLINE', 'https://www.zeit.de/'], ['FAZ', 'https://www.faz.net/'],
    ['Süddeutsche', 'https://www.sueddeutsche.de/'], ['WELT', 'https://www.welt.de/'],
    ['n-tv', 'https://www.n-tv.de/'], ['taz', 'https://taz.de/'],
    ['Handelsblatt', 'https://www.handelsblatt.com/'], ['heise online', 'https://www.heise.de/']],
  uk: [['BBC News', 'https://www.bbc.co.uk/news'], ['The Guardian', 'https://www.theguardian.com/uk'],
    ['Sky News', 'https://news.sky.com/'], ['The Times', 'https://www.thetimes.com/'],
    ['The Telegraph', 'https://www.telegraph.co.uk/'], ['The Independent', 'https://www.independent.co.uk/'],
    ['Financial Times', 'https://www.ft.com/'], ['ITV News', 'https://www.itv.com/news'],
    ['Channel 4 News', 'https://www.channel4.com/news/'], ['The Economist', 'https://www.economist.com/']],
  us: [['AP News', 'https://apnews.com/'], ['Reuters', 'https://www.reuters.com/'],
    ['New York Times', 'https://www.nytimes.com/'], ['Washington Post', 'https://www.washingtonpost.com/'],
    ['Wall Street Journal', 'https://www.wsj.com/'], ['NPR', 'https://www.npr.org/'],
    ['PBS News', 'https://www.pbs.org/newshour/'], ['CNN', 'https://www.cnn.com/'],
    ['Fox News', 'https://www.foxnews.com/'], ['NBC News', 'https://www.nbcnews.com/'],
    ['CBS News', 'https://www.cbsnews.com/'], ['ABC News', 'https://abcnews.go.com/'],
    ['USA Today', 'https://www.usatoday.com/'], ['Bloomberg', 'https://www.bloomberg.com/']],
};
const STORE = 'https://chromewebstore.google.com/detail/';
export const EXTENSIONS = [
  { id: 'bgnkhhnnamicmpeenaelnjfhikgbkllg', name: 'AdGuard', url: STORE + 'adguard-werbeblocker/bgnkhhnnamicmpeenaelnjfhikgbkllg' },
  { id: 'jplgfhpmjnbigmhklmmbgecoobifkmpa', name: 'Proton VPN', url: STORE + 'proton-vpn-fast-secure/jplgfhpmjnbigmhklmmbgecoobifkmpa' },
  { id: 'ghmbeldphafepmbegfdlkpapadhbakde', name: 'Proton Pass', url: STORE + 'proton-pass-free-password/ghmbeldphafepmbegfdlkpapadhbakde' },
];
export const TOOLS = [
  ['calc', 'calc.html'], ['currency', 'currency.html'], ['units', 'units.html'], ['timer', 'timer.html'], ['fakeshop', 'fakeshop.html'], ['flights', 'flights.html'], ['clean', 'clean.html'], ['unshort', 'unshort.html'], ['qr', 'qr.html'], ['image', 'image.html'], ['shot', 'shot.html'], ['engine', 'engine.html'],
  ['who', 'who.html'], ['disguise', 'disguise.html'],
  ['bookmarks', 'chrome://bookmarks/'], ['import', 'chrome://settings/importData'],
  ['extensions', 'chrome://extensions/'], ['cookies', 'cookies.html'], ['spelling', 'chrome://settings/languages'],
  ['clear', 'chrome://settings/clearBrowserData'], ['downloads', 'chrome://downloads/'],
  ['history', 'chrome://history/'], ['settings', 'chrome://settings/'],
];
