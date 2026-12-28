// Asks GitHub at most once a day whether there is a newer SlaxxNet. Nothing is downloaded by itself.
const API = 'https://api.github.com/repos/IT-DUMMKOPFEN/SlaxxNet/releases/latest';
export const PAGE = 'https://github.com/IT-DUMMKOPFEN/SlaxxNet/releases/latest';
export const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
export async function update() {
  let { release } = await chrome.storage.local.get('release');
  if (!release || Date.now() - release.at > 864e5) {
    release = { at: Date.now(), v: release?.v || '' };
    try { const r = await fetch(API, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(6000) }); if (r.ok) release.v = ((await r.json()).tag_name || '').replace(/^v/i, ''); } catch { /* tomorrow */ }
    await chrome.storage.local.set({ release });
  }
  return /^\d+(\.\d+)*$/.test(release.v) && newer(release.v, chrome.runtime.getManifest().version) ? release.v : null;
}
