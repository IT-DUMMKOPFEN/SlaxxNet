// Public lists of reported fake shops. They are downloaded as a whole once a day and searched on this computer,
// so nobody learns which shop is being checked.
export const LISTS = [
  { id: 'vz', name: 'Verbraucherzentrale Fakeshop-Finder', url: 'https://raw.githubusercontent.com/nice42q/verbraucherzentrale-fakeshops/main/blocklist-domains.txt', home: 'https://warnung.fakeshop-finder.de/' },
  { id: 'wl', name: 'Watchlist Internet', url: 'https://raw.githubusercontent.com/nice42q/watchlist-internet/main/blocklist-domains.txt', home: 'https://www.watchlist-internet.at/' },
  { id: 'os', name: 'Online-Sicher.de', url: 'https://raw.githubusercontent.com/kdkiss/online-sicher-blocklist/main/domains.txt', home: 'https://online-sicher.de/' },
];
const DAY = 864e5, key = id => 'shops_' + id; let ram = null;
export const names = t => [...new Set(t.split('\n').map(l => l.trim().toLowerCase()).filter(l => /^[a-z0-9_-]+(\.[a-z0-9_-]+)+$/.test(l)))];
export async function refresh(force) {
  const old = await chrome.storage.local.get(LISTS.map(l => key(l.id)));
  await Promise.all(LISTS.map(async l => { const o = old[key(l.id)]; if (!force && o && Date.now() - o.at < DAY) return; if (!force && o?.tried && Date.now() - o.tried < 36e5) return;
    try { const r = await fetch(l.url, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error('HTTP ' + r.status); const n = names(await r.text()); if (n.length < 100) throw new Error('too short'); await chrome.storage.local.set({ [key(l.id)]: { at: Date.now(), n: n.length, text: '\n' + n.join('\n') + '\n' } }); ram = null; }
    catch (e) { console.warn('SlaxxNet shop list', l.id, String(e)); if (o) await chrome.storage.local.set({ [key(l.id)]: { ...o, tried: Date.now() } }); } }));
}
async function all() { if (ram && Date.now() - ram.at < 6e5) return ram.l; const s = await chrome.storage.local.get(LISTS.map(l => key(l.id))); ram = { at: Date.now(), l: LISTS.map(l => ({ ...l, rec: s[key(l.id)] || null })) }; return ram.l; }
// shop.example.de is found through its own name and through example.de
export async function lookup(host) {
  const p = host.replace(/^www\./, '').split('.'), tries = p.slice(0, -1).map((_, i) => p.slice(i).join('.')).filter(x => x.includes('.'));
  return (await all()).map(l => ({ id: l.id, name: l.name, home: l.home, at: l.rec?.at || null, n: l.rec?.n || 0, hit: !!l.rec && tries.find(x => l.rec.text.includes('\n' + x + '\n')) || null }));
}
