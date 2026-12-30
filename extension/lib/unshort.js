// Finds out where a short link leads. Only the shortening service is asked; the page behind it is not opened.
import { parse } from './clean.js';
const SHORT = new Set('bit.ly bitly.com j.mp t.co tinyurl.com tiny.cc tiny.one goo.gl ow.ly ht.ly is.gd v.gd buff.ly amzn.to amzn.eu amzn.asia a.co lnkd.in rebrand.ly cutt.ly shorturl.at shorturl.com t1p.de kurzelinks.de kurzlink.de spoti.fi spotify.link fb.me dlvr.it trib.al ebay.us rb.gy s.id bl.ink soo.gd qrco.de adf.ly aka.ms git.io wp.me maps.app.goo.gl on.soundcloud.com vm.tiktok.com vt.tiktok.com redd.it pin.it flip.it ift.tt tr.im u.to surl.li urlz.fr shorter.me dub.sh t.ly g.co nyti.ms reut.rs apne.ws bbc.in cnn.it wapo.st cnet.co zurl.co hubs.ly hubs.la snip.ly mz.la x.co qr.ae db.tt youtu.be sptfy.com grnh.se lmy.de kutt.it 1drv.ms forms.gle shor.by bitly.ws tmblr.co rplg.co clck.ru gg.gg n9.cl acortar.link urlzs.com lihi.cc reurl.cc ppt.cc'.split(' '));
export const isShort = h => SHORT.has(h.replace(/^www\./, ''));
let nr = 0;
// One step: what does this address answer? The new address is read from the reply header, it is not followed.
async function ask(url) {
  const mark = '#slaxxnet' + ++nr, bare = url.split('#')[0]; let head = null;
  const see = d => { if (d.url.split('#')[0] === bare && d.initiator === location.origin) { const l = d.responseHeaders?.find(x => x.name.toLowerCase() === 'location')?.value; head = { code: d.statusCode, to: l && new URL(l, bare).href }; } };
  let app = false; const sad = d => { if (d.url.split('#')[0] === bare && d.error === 'net::ERR_UNSAFE_REDIRECT') app = true; };
  chrome.webRequest.onErrorOccurred.addListener(sad, { urls: ['http://*/*', 'https://*/*'] });
  chrome.webRequest.onHeadersReceived.addListener(see, { urls: ['http://*/*', 'https://*/*'] }, ['responseHeaders']);
  try {
    const r = await fetch(bare + mark, { redirect: 'manual', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (r.type === 'opaqueredirect') { for (let i = 0; i < 20 && !head; i++) await new Promise(x => setTimeout(x, 25)); return { code: head?.code || 302, to: head?.to || null }; }
    let to = null; if (isShort(new URL(bare).hostname) && /html/.test(r.headers.get('content-type') || '')) to = inPage((await r.text()).slice(0, 200000), bare); // some services redirect from inside a page
    return { code: r.status, to };
  } catch (e) { for (let i = 0; i < 12 && !app; i++) await new Promise(x => setTimeout(x, 25)); if (app) return { code: 302, to: null, app }; throw e; // redirects into apps are refused and their address is kept secret
  } finally { chrome.webRequest.onErrorOccurred.removeListener(sad); chrome.webRequest.onHeadersReceived.removeListener(see); }
}
export function inPage(text, base) {
  const d = new DOMParser().parseFromString(text, 'text/html'), m = [...d.querySelectorAll('meta[http-equiv]')].find(x => x.httpEquiv.toLowerCase() === 'refresh')?.content.match(/url\s*=\s*['"]?([^'"]+)/i)?.[1] || [...d.scripts].map(s => s.textContent.match(/location(?:\.href)?(?:\s*=\s*|\.replace\(\s*)(["'])(https?:.+?)\1/)?.[2]?.replace(/\\\//g, '/')).find(Boolean);
  try { const u = m && new URL(m, base); return u && /^https?:$/.test(u.protocol) && u.href !== base ? u.href : null; } catch { return null; }
}
// Goes on while the next address is again a shortening service; max is the emergency stop
export async function follow(input, { deeper = false, max = 10 } = {}) {
  const u = parse(input); if (!u) throw new Error('address'); u.hash = ''; if (u.protocol === 'http:') u.protocol = 'https:';
  const steps = [{ url: u.href }], been = new Set([u.href]); let open = true;
  for (let i = 0; i < max; i++) {
    const at = steps.at(-1); let r;
    try { r = await ask(at.url); } catch (e) { if (i || !/^http:/i.test(input.trim())) { at.error = true; return { steps, final: at.url, visited: false, failed: true }; } at.url = at.url.replace(/^https:/, 'http:'); try { r = await ask(at.url); } catch { at.error = true; return { steps, final: at.url, visited: false, failed: true }; } }
    at.code = r.code; if (r.app) return { steps, final: '', app: true, visited: false, failed: false }; if (!r.to) { open = false; break; } if (!/^https?:/.test(r.to)) { steps.push({ url: r.to, app: true }); break; }
    if (been.has(r.to)) { at.loop = true; break; } been.add(r.to); steps.push({ url: r.to }); if (!deeper && !isShort(new URL(r.to).hostname)) break;
  }
  return { steps, final: steps.at(-1).url, visited: !open, failed: false };
}
export function warnings(url) { const u = parse(url); if (!u) return ['app']; const w = []; if (u.protocol === 'http:') w.push('http'); if (/(^|\.)xn--/.test(u.hostname)) w.push('puny'); if (/^\d+(\.\d+){3}$|^\[/.test(u.hostname)) w.push('ip'); if (u.username) w.push('user'); if (/\.(exe|msi|dmg|pkg|scr|bat|cmd|apk|jar|vbs|ps1|iso|deb|rpm)$/i.test(u.pathname)) w.push('file'); return w; }
