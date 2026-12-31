import { read, change, applyDisguise, randomise } from './lib/disguise.js';
import { load, save } from './lib/ui-settings.js';
import { cleanUp } from './lib/cookies.js';
import { searchUrl, applySearch } from './lib/search.js';
import { shoot } from './lib/shot.js';
import { refresh, lookup } from './lib/shoplist.js';
import { ring, wake } from './lib/timer.js';
import { t, setLang } from './lib/i18n.js';
import './lib/i18n-new.js';
import './lib/i18n-shop.js';
chrome.runtime.onMessage.addListener((m, from) => { if (from.id === chrome.runtime.id && m.shot) shoot(m.shot.id, m.shot.full); });
// Timers
const words = async () => { const s = await load(); setLang(s.lang); return { title: t('n_ring'), body: t('n_over') }; };
chrome.alarms.onAlarm.addListener(async a => { if (a.name.startsWith('timer:')) ring(a.name.slice(6), await words()); });
chrome.notifications.onClicked.addListener(async id => { if (!id.startsWith('timer:')) return; chrome.notifications.clear(id); const url = chrome.runtime.getURL('timer.html'), [tab] = await chrome.tabs.query({ url }); if (tab) { chrome.tabs.update(tab.id, { active: true }); chrome.windows.update(tab.windowId, { focused: true }); } else chrome.tabs.create({ url }); });
// Address bar: type "sx", space, then the search words
chrome.omnibox.onInputEntered.addListener(async (text, how) => {
  const url = searchUrl(await load(), text);
  if (how === 'currentTab') chrome.tabs.update({ url }); else chrome.tabs.create({ url, active: how === 'newForegroundTab' });
});
// The address bar follows the engine chosen in SlaxxNet
load().then(applySearch);
chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.settings && c.settings.newValue?.engine !== c.settings.oldValue?.engine) load().then(applySearch); });
// The very first tab can be faster than this extension and then shows Helium's own page: load it once more
async function firstTab() {
  if ((await chrome.storage.session.get('checked')).checked) return;
  await chrome.storage.session.set({ checked: true });
  for (let i = 0; i < 6; i++) {
    for (const t of await chrome.tabs.query({})) {
      if (t.url === 'chrome://newtab/' && t.status === 'complete' && t.title !== 'SlaxxNet') await chrome.tabs.update(t.id, { url: 'chrome://newtab/' });
    }
    await new Promise(r => setTimeout(r, 500));
  }
}
firstTab();
// Once per browser start: put the disguise back in place, roll new dice or sweep cookies if wanted
async function start() {
  if ((await chrome.storage.session.get('started')).started) return;
  await chrome.storage.session.set({ started: true });
  wake(await words());
  const d = await read();
  if (d.on && d.everyStart) await change({ ...d, values: randomise(d.values, d.mixPlace) }); else await applyDisguise(d);
  const s = await load(); await chrome.storage.local.remove('pause'); const { settings } = await chrome.storage.local.get('settings'); if (settings && ('braveKey' in settings || 'engines' in settings)) await save(s);
  if (s.cookieSweep) await cleanUp(s.cookieKeep);
}
start();

// Warns on shops from the public lists. The lists lie on this computer, no address is sent anywhere.
const shops = async () => { const s = await load(); if (s.warnShops) await refresh(); };
chrome.alarms.create('shops', { periodInMinutes: 360, delayInMinutes: 1 }); chrome.alarms.onAlarm.addListener(a => { if (a.name === 'shops') shops(); });
chrome.tabs.onUpdated.addListener(async (id, c, tab) => {
  if (!c.status || !/^https?:/.test(tab.url || '')) return; const host = new URL(tab.url).hostname, s = await load(); if (!s.warnShops) return; setLang(s.lang);
  const l = (await lookup(host)).filter(x => x.hit); if (!l.length) return; const fine = (await chrome.storage.session.get('shopsFine')).shopsFine || []; if (fine.includes(host)) return;
  chrome.action.setBadgeBackgroundColor({ tabId: id, color: '#c4231a' }).catch(() => {}); chrome.action.setBadgeText({ tabId: id, text: '!' }).catch(() => {}); if (c.status !== 'complete') return;
  chrome.scripting.executeScript({ target: { tabId: id }, func: bar, args: [{ title: t('x_barTitle'), text: t('x_barText', { list: l.map(x => x.name).join(', ') }), leave: t('x_barLeave'), stay: t('x_barStay'), more: t('x_barMore') }] }).catch(() => {});
});
function bar(w) { // runs inside the shop's page
  if (window.__slaxxnetBar) return; window.__slaxxnetBar = true; const host = document.createElement('div'); host.style.cssText = 'all:initial;position:fixed;inset:0 0 auto 0;z-index:2147483647'; const r = host.attachShadow({ mode: 'closed' }), box = document.createElement('div'); box.setAttribute('role', 'alert');
  box.style.cssText = 'font:16px/1.45 system-ui,sans-serif;background:#8f1510;color:#fff;padding:14px 18px;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;box-shadow:0 4px 18px #0009'; const text = document.createElement('div'); text.style.cssText = 'flex:1 1 380px'; const b = document.createElement('b'); b.textContent = w.title + ' '; text.append(b, w.text); box.append(text);
  for (const [name, what, main] of [[w.leave, 'leave', true], [w.more, 'more'], [w.stay, 'stay']]) { const x = document.createElement('button'); x.textContent = name; x.style.cssText = `font:600 15px system-ui,sans-serif;padding:8px 14px;border-radius:9px;cursor:pointer;border:1px solid #fff;${main ? 'background:#fff;color:#8f1510' : 'background:transparent;color:#fff'}`; x.addEventListener('click', e => { if (!e.isTrusted) return; if (what !== 'more') host.remove(); chrome.runtime.sendMessage({ shop: what }); }); box.append(x); }
  r.append(box); document.documentElement.append(host);
}
chrome.runtime.onMessage.addListener((m, from) => { if (!m?.shop || !from.tab) return; const host = new URL(from.tab.url).hostname; (async () => {
  if (m.shop === 'stay') { const s = (await chrome.storage.session.get('shopsFine')).shopsFine || []; await chrome.storage.session.set({ shopsFine: [...s, host] }); }
  if (m.shop === 'leave') chrome.tabs.update(from.tab.id, { url: chrome.runtime.getURL('start.html') });
  if (m.shop === 'more') chrome.tabs.create({ url: chrome.runtime.getURL('fakeshop.html#') + encodeURIComponent(host) }); })(); });
