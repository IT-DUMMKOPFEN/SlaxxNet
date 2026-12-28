// News and sports feeds. All requests go straight from this computer to the publisher, without cookies.
const gnews = site => `https://news.google.com/rss/search?q=${encodeURIComponent('when:24h site:' + site)}&hl=en-US&gl=US&ceid=US:en`;
export const NEWS = [
  { id: 'ap', name: 'Associated Press', home: 'https://apnews.com/', urls: ['https://flipboard.com/@associatedpress/top-stories-u7govdf1z.rss', gnews('apnews.com')] },
  { id: 'reuters', name: 'Reuters', home: 'https://www.reuters.com/', urls: [gnews('reuters.com/world'), gnews('reuters.com')] },
  { id: 'pbs', name: 'PBS NewsHour', home: 'https://www.pbs.org/newshour/', urls: ['https://www.pbs.org/newshour/feeds/rss/headlines'] },
  { id: 'npr', name: 'NPR', home: 'https://www.npr.org/', urls: ['https://feeds.npr.org/1001/rss.xml'] },
  { id: 'nyt', name: 'The New York Times', home: 'https://www.nytimes.com/', urls: ['https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml'] },
];
export const SPORT = [
  { id: 'espn', name: 'ESPN', home: 'https://www.espn.com/', urls: ['https://www.espn.com/espn/rss/news'], pics: 'www.espn.com' },
  { id: 'cbs', name: 'CBS Sports', home: 'https://www.cbssports.com/', urls: ['https://www.cbssports.com/rss/headlines/'] },
  { id: 'nbc', name: 'NBC Sports', home: 'https://www.nbcsports.com/', urls: ['https://www.nbcsports.com/index.atom'], pics: 'www.nbcsports.com' },
];
export const MAX_AGE = 10 * 60e3;
const MEDIA = 'http://search.yahoo.com/mrss/', CONTENT = 'http://purl.org/rss/1.0/modules/content/';
const get = (url, ms = 9000) => fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-cache', signal: AbortSignal.timeout(ms) })
  .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); });
const html = s => new DOMParser().parseFromString(s || '', 'text/html');
const https = u => { try { const x = new URL(String(u).trim()); if (x.protocol === 'http:') x.protocol = 'https:'; return x.protocol === 'https:' ? x : null; } catch { return null; } };

function picture(it) {
  const media = [...it.getElementsByTagNameNS(MEDIA, 'content'), ...it.getElementsByTagNameNS(MEDIA, 'thumbnail')]
    .filter(m => !/^(video|audio)/.test(m.getAttribute('type') || m.getAttribute('medium') || ''))
    .map(m => ({ u: m.getAttribute('url'), w: +m.getAttribute('width') || 600 }))
    .sort((a, b) => Math.abs(a.w - 480) - Math.abs(b.w - 480));
  if (media[0]) return media[0].u;
  const enc = it.querySelector('enclosure[type^="image"]');
  if (enc) return enc.getAttribute('url');
  const body = it.getElementsByTagNameNS(CONTENT, 'encoded')[0]?.textContent || it.querySelector('description')?.textContent;
  const img = [...html(body).querySelectorAll('img')].find(i => !/pixel|tracking|beacon/i.test(i.getAttribute('src') || ''));
  return img?.getAttribute('src');
}
export function parseFeed(xml, max = 5) {
  const d = new DOMParser().parseFromString(xml, 'text/xml');
  if (d.querySelector('parsererror')) throw new Error('XML');
  const out = [], seen = new Set();
  for (const it of d.querySelectorAll('item, entry')) {
    const kid = n => [...it.children].find(c => c.localName === n && c.namespaceURI !== MEDIA);
    const link = https(kid('link')?.getAttribute('href') || kid('link')?.textContent);
    let title = html(kid('title')?.textContent).body.textContent.replace(/\s+/g, ' ').trim();
    if (link?.hostname === 'news.google.com') title = title.replace(/\s+-\s+(Reuters|AP News|Associated Press)$/i, '');
    if (!link || !title || seen.has(title)) continue;
    seen.add(title);
    for (const k of [...link.searchParams.keys()]) if (/^utm_/.test(k)) link.searchParams.delete(k);
    const when = Date.parse((kid('pubDate') || kid('published') || kid('updated'))?.textContent.replace(/\bEST\b/, '-0500').replace(/\bEDT\b/, '-0400'));
    out.push({ title, link: link.href, img: https(picture(it))?.href || null, when: when || null });
    if (out.length === max) break;
  }
  if (!out.length) throw new Error('empty');
  return out;
}
// ESPN and NBC list no pictures: take the preview picture the article itself announces
async function addPictures(src, items) {
  await Promise.all(items.map(async it => {
    const u = new URL(it.link);
    if (it.img || u.hostname !== src.pics) return;
    try { it.img = https(html(await get(it.link, 7000)).querySelector('meta[property="og:image"]')?.content)?.href || null; } catch { /* headline stays without picture */ }
  }));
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
