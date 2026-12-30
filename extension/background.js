import { read, change, applyDisguise, randomise } from './lib/disguise.js';
import { load, save } from './lib/ui-settings.js';
import { cleanUp } from './lib/cookies.js';
import { searchUrl, applySearch } from './lib/search.js';
import { shoot } from './lib/shot.js';
import { ring, wake } from './lib/timer.js';
import { t, setLang } from './lib/i18n.js';
import './lib/i18n-new.js';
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
