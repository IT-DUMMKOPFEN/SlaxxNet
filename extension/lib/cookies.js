// Cookies grouped by website
const SECOND = /^(co|com|org|net|gov|ac|edu|or|ne|go|gob|nom)$/;
export function site(domain) { const p = domain.replace(/^\./, '').split('.'); if (p.length < 3 || /^\d+$/.test(p.at(-1))) return p.join('.'); return p.slice(p.at(-1).length === 2 && SECOND.test(p.at(-2)) ? -3 : -2).join('.'); }
export async function groups() {
  const m = new Map(); for (const c of await chrome.cookies.getAll({ partitionKey: {} })) { const s = site(c.domain); if (!m.has(s)) m.set(s, []); m.get(s).push(c); }
  return [...m].map(([name, list]) => ({ name, list })).sort((a, b) => a.name.localeCompare(b.name));
}
export const removeOne = c => chrome.cookies.remove({ url: `${c.secure ? 'https' : 'http'}://${c.domain.replace(/^\./, '')}${c.path}`, name: c.name, storeId: c.storeId, ...(c.partitionKey ? { partitionKey: c.partitionKey } : {}) });
export async function removeSites(list) {
  for (const g of list) await Promise.all(g.list.map(removeOne));
  const hosts = new Set(list.flatMap(g => [g.name, 'www.' + g.name, ...g.list.map(c => c.domain.replace(/^\./, ''))]));
  const origins = [...hosts].flatMap(h => ['https://' + h, 'http://' + h]);
  if (origins.length) await chrome.browsingData.remove({ origins }, { localStorage: true, indexedDB: true, serviceWorkers: true, cacheStorage: true });
}
export async function cleanUp(keep) { const l = (await groups()).filter(g => !keep.includes(g.name)); await removeSites(l); return l.length; }
