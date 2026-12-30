// News and sports feeds. All requests go straight from this computer to the publisher, without cookies.
const gnews = (site, place = 'hl=en-US&gl=US&ceid=US:en') => `https://news.google.com/rss/search?q=${encodeURIComponent('when:24h site:' + site)}&${place}`, german = site => gnews(site, 'hl=de&gl=DE&ceid=DE:de');
export const NEWS = [
  { id: 'ap', name: 'Associated Press', home: 'https://apnews.com/', urls: ['https://flipboard.com/@associatedpress/top-stories-u7govdf1z.rss', gnews('apnews.com')] },
  { id: 'reuters', name: 'Reuters', home: 'https://www.reuters.com/', urls: [gnews('reuters.com/world'), gnews('reuters.com')] },
  { id: 'pbs', name: 'PBS NewsHour', home: 'https://www.pbs.org/newshour/', urls: ['https://www.pbs.org/newshour/feeds/rss/headlines'] },
  { id: 'npr', name: 'NPR', home: 'https://www.npr.org/', urls: ['https://feeds.npr.org/1001/rss.xml'] },
  { id: 'nyt', name: 'The New York Times', home: 'https://www.nytimes.com/', urls: ['https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml'] },
];
// pics: where the feed has no picture or teaser, the article's own preview data fills the gap
export const NEWS_DE = [
  { id: 'ntv', name: 'n-tv', home: 'https://www.n-tv.de/', urls: ['https://www.n-tv.de/rss', german('n-tv.de')], pics: 'n-tv.de' },
  { id: 'spiegel', name: 'DER SPIEGEL', home: 'https://www.spiegel.de/', urls: ['https://www.spiegel.de/schlagzeilen/tops/index.rss', 'https://www.spiegel.de/schlagzeilen/index.rss', german('spiegel.de')], pics: 'spiegel.de' },
  { id: 'tagesschau', name: 'Tagesschau', home: 'https://www.tagesschau.de/', urls: ['https://www.tagesschau.de/index~rss2.xml', 'https://www.tagesschau.de/infoservices/alle-meldungen-100~rss2.xml', german('tagesschau.de')], pics: 'tagesschau.de' },
  { id: 'dlf', name: 'Deutschlandfunk', home: 'https://www.deutschlandfunk.de/', urls: ['https://www.deutschlandfunk.de/nachrichten-100.rss', german('deutschlandfunk.de')], pics: 'deutschlandfunk.de' },
  { id: 'faz', name: 'Frankfurter Allgemeine', home: 'https://www.faz.net/', urls: ['https://www.faz.net/rss/aktuell/', german('faz.net')], pics: 'faz.net' },
].map(x => ({ ...x, teaser: true, lang: 'de' }));
// These have their own checked feeds, there is no detour through Google News
const own = x => ({ ...x, teaser: true, lang: 'de' });
export const IT_DE = [
  { id: 'heise', name: 'heise online', home: 'https://www.heise.de/', urls: ['https://www.heise.de/rss/heise-Rubrik-IT-atom.xml', 'https://www.heise.de/rss/heise-atom.xml'], pics: 'heise.de' },
  { id: 'golem', name: 'Golem.de', home: 'https://www.golem.de/', urls: ['https://rss.golem.de/rss.php?feed=RSS2.0'], pics: 'golem.de' },
  { id: 'secinsider', name: 'Security-Insider', home: 'https://www.security-insider.de/', urls: ['https://www.security-insider.de/rss/news.xml'], pics: 'security-insider.de' },
].map(own);
export const RETRO = [
  { id: 'cbmnews', name: 'Commodore News', home: 'https://www.commodore-news.com/news/index/1/de', urls: ['https://commodore-news.com/rss/rss-de.xml'], pics: 'commodore-news.com' },
  { id: 'amiganews', name: 'amiga-news.de', home: 'https://www.amiga-news.de/', urls: ['https://www.amiga-news.de/en/backends/news/rss20.xml'], pics: 'amiga-news.de', lang: 'en' },
  { id: 'indieretro', name: 'Indie Retro News', home: 'https://www.indieretronews.com/', urls: ['https://www.indieretronews.com/feeds/posts/default?alt=rss'], pics: 'indieretronews.com', lang: 'en' },
  { id: 'timeext', name: 'Time Extension', home: 'https://www.timeextension.com/', urls: ['https://www.timeextension.com/feeds/latest', 'https://www.timeextension.com/feeds/news'], pics: 'timeextension.com', lang: 'en' },
].map(x => ({ ...own(x), lang: x.lang || 'de' }));
export const SPORT_DE = [{ id: 'sportschau', name: 'Sportschau', home: 'https://www.sportschau.de/', urls: ['https://www.sportschau.de/index~atom.xml'], pics: 'sportschau.de' }].map(own);
export const SPORT = [
  { id: 'espn', name: 'ESPN', home: 'https://www.espn.com/', urls: ['https://www.espn.com/espn/rss/news'], pics: 'espn.com' },
  { id: 'cbs', name: 'CBS Sports', home: 'https://www.cbssports.com/', urls: ['https://www.cbssports.com/rss/headlines/'] },
  { id: 'nbc', name: 'NBC Sports', home: 'https://www.nbcsports.com/', urls: ['https://www.nbcsports.com/index.atom'], pics: 'nbcsports.com' },
];
export const MAX_AGE = 10 * 60e3;
const MEDIA = 'http://search.yahoo.com/mrss/', CONTENT = 'http://purl.org/rss/1.0/modules/content/';
const get = (url, ms = 9000) => fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-cache', signal: AbortSignal.timeout(ms) })
  .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer().then(b => decode(b, r.headers.get('content-type'))); });
// Older sites still use Latin-1 and friends: the header or the first line of the file says so
export function decode(buf, type) { const head = new TextDecoder('latin1').decode(buf.slice(0, 1500)), name = type?.match(/charset=["']?([\w-]+)/i)?.[1] || head.match(/<\?xml[^>]*encoding=["']([\w-]+)/i)?.[1] || head.match(/<meta[^>]*charset=["']?([\w-]+)/i)?.[1]; try { return new TextDecoder(name || 'utf-8').decode(buf); } catch { return new TextDecoder().decode(buf); } }
const html = s => new DOMParser().parseFromString(s || '', 'text/html');
const https = u => { try { const x = new URL(String(u).trim()); if (x.protocol === 'http:') x.protocol = 'https:'; return x.protocol === 'https:' ? x : null; } catch { return null; } };

const words = s => { const t = html(s).body.textContent.replace(/\s+/g, ' ').trim(); return t.length > 220 ? t.slice(0, 220).replace(/\s+\S*$/, '') + ' …' : t; };
function picture(it) {
  const media = [...it.getElementsByTagNameNS(MEDIA, 'content'), ...it.getElementsByTagNameNS(MEDIA, 'thumbnail')]
    .filter(m => !/^(video|audio)/.test(m.getAttribute('type') || m.getAttribute('medium') || ''))
    .map(m => ({ u: m.getAttribute('url'), w: +m.getAttribute('width') || 600 }))
    .sort((a, b) => Math.abs(a.w - 480) - Math.abs(b.w - 480));
  if (media[0]) return media[0].u?.replace(/\/s72(-[\w-]+)?\//, '/s400/').replace(/=s72(-[\w-]+)?$/, '=s400'); // Blogger's thumbnails are tiny
  const enc = it.querySelector('enclosure[type^="image"]');
  if (enc) return enc.getAttribute('url');
  const body = it.getElementsByTagNameNS(CONTENT, 'encoded')[0]?.textContent || it.querySelector('description')?.textContent || [...it.children].find(c => c.localName === 'content' && c.namespaceURI !== MEDIA)?.textContent;
  const img = [...html(body).querySelectorAll('img')].find(i => !/pixel|tracking|beacon|\/\/cpx\./i.test(i.getAttribute('src') || '') && i.getAttribute('width') !== '1');
  return img?.getAttribute('src');
}
export function parseFeed(xml, max = 5) {
  const d = new DOMParser().parseFromString(xml, 'text/xml');
  if (d.querySelector('parsererror')) throw new Error('XML');
  const out = [], seen = new Set();
  for (const it of d.querySelectorAll('item, entry')) {
    const kid = n => [...it.children].find(c => c.localName === n && c.namespaceURI !== MEDIA);
    const at = [...it.children].find(c => c.localName === 'link' && c.getAttribute('rel') === 'alternate') || kid('link'), link = https(at?.getAttribute('href') || at?.textContent);
    let title = html(kid('title')?.textContent).body.textContent.replace(/\s+/g, ' ').trim();
    if (link?.hostname === 'news.google.com') { const by = ' - ' + (kid('source')?.textContent.trim() || ''); title = by.length > 3 && title.endsWith(by) ? title.slice(0, -by.length) : title.replace(/\s+-\s+(Reuters|AP News|Associated Press)$/i, ''); }
    if (!link || !title || seen.has(title)) continue;
    seen.add(title);
    for (const k of [...link.searchParams.keys()]) if (/^(utm_|wt_mc)/.test(k)) link.searchParams.delete(k);
    const when = Date.parse((kid('pubDate') || kid('published') || kid('issued') || kid('date') || kid('updated') || kid('modified'))?.textContent.replace(/\bEST\b/, '-0500').replace(/\bEDT\b/, '-0400'));
    const text = link.hostname === 'news.google.com' ? '' : words((kid('description') || kid('summary'))?.textContent);
    out.push({ title, link: link.href, img: https(picture(it))?.href || null, when: when || null, text: text === title ? '' : text });
    if (out.length === max) break;
  }
  if (!out.length) throw new Error('empty');
  return out;
}
async function addPictures(src, items) {
  await Promise.all(items.map(async it => {
    const u = new URL(it.link);
    if ((it.img && (it.text || !src.teaser)) || (u.hostname !== src.pics && !u.hostname.endsWith('.' + src.pics))) return;
    try { const d = html(await get(it.link, 7000)), og = k => d.querySelector(`meta[property="og:${k}"]`)?.content; if (!it.img) { it.img = https(og('image'))?.href || null; it.late = true; } if (src.teaser && !it.text) it.text = words(og('description')); } catch { /* headline stays alone */ }
  }));
  // the same preview picture on several stories is only the publisher's logo
  for (const it of items) if (it.late && items.filter(x => x.img === it.img).length > 2) it.logo = true;
  for (const it of items) { if (it.logo) it.img = null; delete it.logo; delete it.late; }
}
export async function loadSource(src, { force = false, images = true } = {}) {
  const key = 'feed_' + src.id, old = (await chrome.storage.local.get(key))[key];
  if (old && !force && Date.now() - old.at < MAX_AGE && (!images || old.images)) return { ...old, stale: false };
  for (const url of src.urls) {
    try {
      const items = parseFeed(await get(url));
      if (images && src.pics) await addPictures(src, items);
      const rec = { at: Date.now(), items, images };
      await chrome.storage.local.set({ [key]: rec });
      return { ...rec, stale: false };
    } catch (e) { console.warn('SlaxxNet feed', src.id, url, String(e)); }
  }
  if (old) return { ...old, stale: true };
  throw new Error('offline');
}
