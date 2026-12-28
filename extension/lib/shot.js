// Screenshots: the visible part, or the whole page put together from several pictures
const nap = ms => new Promise(r => setTimeout(r, ms)), KEY = 'https://shot.slaxxnet.invalid/', PART = 15000, MAX = 80;
export const shotKey = (id, i) => `${KEY}${id}/${i}`;
const run = async (tabId, func, ...args) => (await chrome.scripting.executeScript({ target: { tabId }, func, args }))[0].result;
function prepare() {
  const e = document.scrollingElement || document.documentElement, st = document.createElement('style'); st.id = '__slaxxshot'; st.textContent = 'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none!important}'; document.documentElement.append(st);
  return { x: scrollX, y: scrollY, w: innerWidth, h: innerHeight, full: Math.max(e.scrollHeight, innerHeight) };
}
function step(y) { // headers that travel along would show up in every piece
  if (y > 0) for (const e of document.querySelectorAll('body *')) { const p = getComputedStyle(e).position; if (p === 'fixed' && !e.dataset.slaxxshot) { e.dataset.slaxxshot = 'v' + e.style.visibility; e.style.setProperty('visibility', 'hidden', 'important'); } else if (p === 'sticky' && !e.dataset.slaxxshot) { e.dataset.slaxxshot = 'p' + e.style.position; e.style.setProperty('position', 'relative', 'important'); e.style.setProperty('inset', 'auto', 'important'); } }
  scrollTo({ top: y, left: 0, behavior: 'instant' }); return { y: scrollY, full: Math.max((document.scrollingElement || document.documentElement).scrollHeight, innerHeight) };
}
function restore(x, y) { document.getElementById('__slaxxshot')?.remove(); for (const e of document.querySelectorAll('[data-slaxxshot]')) { const k = e.dataset.slaxxshot; if (k[0] === 'v') e.style.visibility = k.slice(1); else { e.style.position = k.slice(1); e.style.removeProperty('inset'); } delete e.dataset.slaxxshot; } scrollTo({ top: y, left: x, behavior: 'instant' }); }
async function photo(tab) { if (!(await chrome.tabs.get(tab.id)).active) throw new Error('left'); return createImageBitmap(await (await fetch(await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' }))).blob()); }
export async function shoot(tabId, full) {
  const id = Date.now().toString(36), tab = await chrome.tabs.get(tabId), meta = { id, title: tab.title, url: tab.url, at: Date.now(), full, sizes: [], cut: false };
  try {
    await chrome.windows.update(tab.windowId, { focused: true }); await chrome.tabs.update(tabId, { active: true }); await nap(350);
    const blobs = [];
    if (!full) { const b = await photo(tab), c = new OffscreenCanvas(b.width, b.height); c.getContext('2d').drawImage(b, 0, 0); blobs.push(await c.convertToBlob()); meta.sizes.push([b.width, b.height]); }
    else {
      const p = await run(tabId, prepare); let c, g, k, top = 0, end = 0, last = 0;
      const close = async bottom => { const hh = Math.round((bottom - top) * k); const o = new OffscreenCanvas(c.width, hh); o.getContext('2d').drawImage(c, 0, 0); blobs.push(await o.convertToBlob()); meta.sizes.push([o.width, hh]); };
      try {
        for (let i = 0, y = 0; ; i++, y += p.h) {
          const pos = await run(tabId, step, y); await nap(620); const b = await photo(tab); // Chromium allows two pictures a second
          k ??= b.width / p.w; end = Math.min(pos.y + p.h, pos.full);
          const fresh = () => { c = new OffscreenCanvas(b.width, Math.round(Math.max(PART, p.h * k) + p.h * k)); g = c.getContext('2d'); };
          if (!c) fresh();
          g.drawImage(b, 0, Math.round((pos.y - top) * k)); last = end;
          if (end >= pos.full - 1) break; if (i + 1 >= MAX) { meta.cut = true; break; }
          if ((end - top) * k >= PART) { await close(end); top = end; fresh(); }
        }
        if (last > top) await close(last);
      } finally { await run(tabId, restore, p.x, p.y).catch(() => {}); }
    }
    await caches.delete('shots'); const box = await caches.open('shots'); for (let i = 0; i < blobs.length; i++) await box.put(shotKey(id, i), new Response(blobs[i], { headers: { 'Content-Type': 'image/png' } }));
  } catch (e) { console.warn('SlaxxNet screenshot', String(e)); meta.error = e.message === 'left' ? 'left' : 'refused'; }
  await chrome.storage.session.set({ shot: meta }); await chrome.tabs.create({ url: chrome.runtime.getURL('shot.html?id=' + id), index: tab.index + 1, windowId: tab.windowId, openerTabId: tabId });
}
