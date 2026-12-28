import { t } from './lib/i18n.js';
import { load, h, onSystemMode } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { read, files } from './lib/disguise.js';
const s = await load(), app = document.getElementById('app');
const GROUPS = { browser: ['ua', 'brands', 'cookies', 'dnt', 'gpc', 'pdf', 'plugins', 'drm'], system: ['system', 'platform', 'cores', 'mem', 'gpu', 'gpuVendor', 'texture', 'touch', 'battery'], screen: ['screen', 'avail', 'dpr', 'depth', 'gamut', 'hdr', 'scheme', 'motion'], place: ['language', 'languages', 'tz', 'now', 'numbers', 'locale'], traces: ['canvas', 'audio', 'fonts', 'voices', 'devices', 'net'] };
let count = 0, data = null;
const probe = list => new Promise((ok, no) => { const n = String(++count), f = h('iframe', { class: 'probe', 'aria-hidden': 'true', tabindex: '-1', src: `probe.html?n=${n}&files=${encodeURIComponent(JSON.stringify(list))}` });
  const on = e => { if (e.source !== f.contentWindow || e.data.probe !== n) return; removeEventListener('message', on); f.remove(); ok(e.data.r); }; addEventListener('message', on); setTimeout(no, 12000); document.body.append(f); });
async function net() { try { const x = await (await fetch('https://www.cloudflare.com/cdn-cgi/trace', { credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(7000) })).text(), o = Object.fromEntries(x.trim().split('\n').map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
  let land = o.loc; try { land = new Intl.DisplayNames(document.documentElement.lang, { type: 'region' }).of(o.loc); } catch { /* keep code */ }
  return { ip: o.ip, country: land, colo: o.colo, proto: `${(o.http || '').toUpperCase()}, ${o.tls}`, seenUa: o.uag }; } catch { return null; } }
const word = v => ['yes', 'no', 'dark', 'light', 'reduce', 'normal'].includes(v) ? t(v) : v;
function leak(out) { out.textContent = '…'; const seen = new Set(), pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] }); pc.createDataChannel('x');
  const done = () => { pc.close(); const l = [...seen], ip = data?.net?.ip; out.textContent = !l.length ? t('w_leakNone') : l.every(x => x === ip) ? t('w_leakSame', { ip }) : t('w_leakDiff', { ip: l.filter(x => x !== ip).join(', ') }); };
  const timer = setTimeout(done, 5000); pc.onicecandidate = e => { if (!e.candidate) { clearTimeout(timer); return done(); } const a = e.candidate.address || ''; if (e.candidate.type !== 'host' && a && !a.endsWith('.local')) seen.add(a); }; pc.createOffer().then(o => pc.setLocalDescription(o)); }
function view() {
  const { real, shown, net: w } = data, changed = Object.keys(shown).filter(k => !['id', 'now', 'battery', 'net', 'canvas', 'audio'].includes(k) && shown[k] !== real[k]);
  const row = (k, v, r) => h('div', { class: 'kv' + (r !== undefined ? ' fake' : '') }, h('dt', {}, t('f_' + k)), h('dd', {}, word(v), r !== undefined && h('small', {}, t('w_real') + word(r))));
  const card = (g, rows) => h('section', { class: 'card' }, h('h2', {}, t('g_' + g)), h('dl', {}, rows));
  const text = () => [...document.querySelectorAll('.kv')].map(x => x.querySelector('dt').textContent + ': ' + x.querySelector('dd').firstChild.textContent).join('\n'), res = h('p', { role: 'status' });
  const copy = h('button', { type: 'button', class: 'btn', onclick: () => navigator.clipboard.writeText(text()).then(() => { copy.textContent = '✓'; }) }, t('w_copy'));
  return [h('section', { class: 'card id' }, h('div', {}, h('h2', {}, t('w_id')), h('output', {}, shown.id), h('p', {}, t('w_idText')), h('p', { class: changed.length ? 'good' : '' }, changed.length ? t('w_masked', { n: changed.length }) : t('w_open'))),
    h('div', { class: 'acts' }, h('a', { class: 'btn main', href: 'disguise.html' }, t('w_to')), h('button', { type: 'button', class: 'btn', onclick: run }, t('w_again')), copy)),
  h('div', { class: 'cards' }, h('section', { class: 'card' }, h('h2', {}, t('g_net')), h('dl', {}, w ? ['ip', 'country', 'proto', 'colo', 'seenUa'].filter(k => w[k]).map(k => row(k, w[k])) : h('p', {}, t('w_ipFail'))), h('p', { class: 'dim' }, t('w_ipNote')), h('p', { class: 'dim' }, t('w_leakText')), h('button', { type: 'button', class: 'btn', onclick: () => leak(res) }, t('w_leak')), res),
    Object.entries(GROUPS).map(([g, ks]) => card(g, ks.filter(k => shown[k] !== undefined).map(k => row(k, shown[k], changed.includes(k) ? real[k] ?? '–' : undefined))))), h('p', { class: 'note' }, t('w_noise'))];
}
async function run() { data = null; draw(); const list = files(await read()), [real, shown, w] = await Promise.all([probe([]), probe(list), net()]); data = { real, shown, net: w }; draw(); }
function draw(open) { topbar(s, draw, open); document.title = t('t_who') + ' – SlaxxNet'; app.replaceChildren(h('div', { class: 'page' }, h('h1', {}, t('t_who')), h('p', { class: 'lead' }, t('w_intro')), data ? view() : h('p', { class: 'note', role: 'status' }, t('w_measuring')))); }
paint(s); onSystemMode(() => { paint(s); draw(); }); run();
