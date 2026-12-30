import { KEYS, find, languages, randomise } from './options.js';
import { SEARCH_RULE } from './search.js';
export { randomise };
// Streaming keeps its real identity, otherwise copy protection refuses to play
export const FIXED = ['netflix.com', 'disneyplus.com', 'primevideo.com', 'amazon.de', 'amazon.com', 'amazon.co.uk', 'waipu.tv', 'wowtv.de', 'sky.de', 'paramountplus.com', 'rtl.de', 'joyn.de', 'dazn.com', 'tv.apple.com', 'crunchyroll.com', 'spotify.com', 'zattoo.com', 'ardmediathek.de', 'zdf.de', 'arte.tv', 'twitch.tv', 'youtube.com', 'max.com', 'hbomax.com',
  'bbc.co.uk', 'itv.com', 'channel4.com', 'channel5.com', 'u.co.uk', 'nowtv.com', 'sky.com', 'stv.tv', 's4c.cymru',
  'hulu.com', 'peacocktv.com', 'tubitv.com', 'pluto.tv', 'roku.com', 'plex.tv', 'fubo.tv', 'sling.com', 'philo.com', 'espn.com', 'pbs.org', 'amcplus.com', 'starz.com', 'kanopy.com',
  'rakuten.tv', 'magentatv.de', 'discoveryplus.com', 'britbox.com', 'acorn.tv', 'mgmplus.com', 'mubi.com', 'shudder.com', 'curiositystream.com', 'directv.com', 'frndlytv.com', 'fox.com', 'abc.com', 'nbc.com', 'xumo.com', 'hayu.com', 'criterionchannel.com', 'hidive.com', 'samsungtvplus.com', 'fandango.com', 'hoopladigital.com', 'cwtv.com', 'vix.com', 'sporteurope.tv', 'magentasport.de', 'ardplus.de', 'videoload.de', 'filmfriend.de', 'tntsports.co.uk'];
const EMPTY = { on: false, values: {}, except: [], mixPlace: false, everyStart: false };
export const read = async () => ({ ...EMPTY, ...(await chrome.storage.local.get('disguise')).disguise });
export const write = d => chrome.storage.local.set({ disguise: d });
export const chosen = d => d.on ? KEYS.filter(k => find(k, d.values[k])) : [];
export const files = d => { const k = chosen(d); return k.length ? [...k.map(x => `spoof/opt/${x}-${d.values[x]}.js`), 'spoof/main.js'] : []; };
const ALL = ['sub_frame', 'stylesheet', 'script', 'image', 'font', 'object', 'xmlhttprequest', 'ping', 'csp_report', 'media', 'websocket', 'webtransport', 'webbundle', 'other'];

export function headers(d) {
  const has = chosen(d), v = Object.fromEntries(has.map(k => [k, find(k, d.values[k]).v])), any = [], secure = [];
  const set = (header, value) => ({ header, operation: 'set', value });
  if (v.os || v.browser) {
    const major = navigator.userAgent.match(/Chrome\/(\d+)/)[1]; let ua = navigator.userAgent;
    if (v.os) ua = ua.replace(/\([^)]*\)/, `(${v.os.ua})`);
    if (v.browser === 'edge') ua += ` Edg/${major}.0.0.0`;
    any.push(set('User-Agent', ua));
    if (v.browser) secure.push(set('Sec-CH-UA', navigator.userAgentData.brands.map(b => `"${/^(Google Chrome|Microsoft Edge)$/.test(b.brand) ? (v.browser === 'edge' ? 'Microsoft Edge' : 'Google Chrome') : b.brand}";v="${b.version}"`).join(', ')));
    if (v.os) secure.push(set('Sec-CH-UA-Platform', `"${v.os.ch}"`));
    for (const x of ['Platform-Version', 'Arch', 'Bitness', 'Model', 'Full-Version', 'Full-Version-List', 'WoW64']) secure.push({ header: 'Sec-CH-UA-' + x, operation: 'remove' });
  }
  if (v.mem) for (const x of ['Device-Memory', 'Sec-CH-Device-Memory']) any.push({ header: x, operation: 'remove' });
  if (v.lang) any.push(set('Accept-Language', languages(v.lang).map((l, i) => i ? `${l};q=${(1 - i / 10).toFixed(1)}` : l).join(',')));
  return { any, secure };
}
export async function applyDisguise(d) {
  const js = files(d), ex = [...new Set([...FIXED, ...d.except])];
  await chrome.scripting.unregisterContentScripts({ ids: ['slaxxnet'] }).catch(() => {});
  if (js.length) await chrome.scripting.registerContentScripts([{ id: 'slaxxnet', js, matches: ['<all_urls>'], excludeMatches: ex.map(x => `*://*.${x}/*`), allFrames: true, matchOriginAsFallback: true, runAt: 'document_start', world: 'MAIN', persistAcrossSessions: true }]);
  const { any, secure } = headers(d), rules = [];
  const add = (list, cond) => { if (!list.length) return;
    rules.push({ action: { type: 'modifyHeaders', requestHeaders: list }, condition: { ...cond, excludedRequestDomains: ex, resourceTypes: ['main_frame'] } },
      { action: { type: 'modifyHeaders', requestHeaders: list }, condition: { ...cond, excludedRequestDomains: ex, excludedInitiatorDomains: ex, resourceTypes: ALL } }); };
  add(any, {}); add(secure, { urlFilter: '|https://' });
  const old = (await chrome.declarativeNetRequest.getDynamicRules()).filter(r => r.id !== SEARCH_RULE);
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: old.map(r => r.id), addRules: rules.map((r, i) => ({ id: i + 1, priority: 1, ...r })) });
}
export const change = async d => { await write(d); await applyDisguise(d); };
export const listed = (host, list) => list.find(x => host === x || host.endsWith('.' + x));
export async function reloadTabs() { for (const t of await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] })) if (!t.audible) chrome.tabs.reload(t.id); }
