// Timers live in storage and run on Chromium's alarms: they also ring when the page is closed, as long as the browser runs
const KEY = 'timers';
export const list = async () => (await chrome.storage.local.get(KEY)).timers || [];
const write = l => chrome.storage.local.set({ timers: l });
let line = Promise.resolve(); // one change after the other
const edit = f => line = line.catch(() => {}).then(async () => { const l = await list(), n = await f(l) || l; await write(n); return n; });
export const add = (ms, name) => edit(async l => { const id = crypto.randomUUID(), end = Date.now() + ms; await chrome.alarms.create('timer:' + id, { when: end }); l.push({ id, name, ms, end, left: null, done: false }); });
export const drop = id => edit(async l => { await chrome.alarms.clear('timer:' + id); await quiet(id); return l.filter(x => x.id !== id); });
export const pause = id => edit(async l => { const x = l.find(y => y.id === id); if (!x || x.done) return; await chrome.alarms.clear('timer:' + id); x.left = Math.max(0, x.end - Date.now()); x.end = null; });
export const go = id => edit(async l => { const x = l.find(y => y.id === id); if (!x) return; if (x.done) await quiet(id); x.end = Date.now() + (x.done ? x.ms : x.left ?? x.ms); x.left = null; x.done = false; await chrome.alarms.create('timer:' + id, { when: x.end }); });
export const stop = id => edit(async l => { const x = l.find(y => y.id === id); if (x) { x.done = true; x.rung = true; } await quiet(id); });
// --- only called in the background
const quiet = async id => { await chrome.notifications.clear('timer:' + id).catch(() => {}); if (await chrome.offscreen.hasDocument()) await chrome.offscreen.closeDocument().catch(() => {}); };
export async function ring(id, text) {
  let x; await edit(l => { x = l.find(y => y.id === id); if (x) { x.done = true; x.end = null; x.rung = false; } }); if (!x) return;
  await chrome.notifications.create('timer:' + id, { type: 'basic', iconUrl: chrome.runtime.getURL('img/icon-128.png'), title: text.title, message: x.name || text.body, requireInteraction: true, silent: true }).catch(e => console.warn('SlaxxNet notification', String(e)));
  if (!await chrome.offscreen.hasDocument()) await chrome.offscreen.createDocument({ url: 'sound.html', reasons: ['AUDIO_PLAYBACK'], justification: 'Timer' }).catch(e => console.warn('SlaxxNet sound', String(e)));
}
// After a restart: set the alarms again, ring for what ran out meanwhile
export async function wake(text) { for (const x of await list()) if (x.end) { if (x.end <= Date.now()) await ring(x.id, text); else await chrome.alarms.create('timer:' + x.id, { when: x.end }); } }
