import { t } from './lib/i18n.js';
import { load, h, onSystemMode } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { shotKey } from './lib/shot.js';
const s = await load(), app = document.getElementById('app'), want = new URLSearchParams(location.search).get('id'), { shot } = await chrome.storage.session.get('shot'), m = want && shot?.id === want ? shot : null;
const ask = (id, full) => chrome.runtime.sendMessage({ shot: { id, full } }), two = n => String(n).padStart(2, '0');
let urls = []; if (m && !m.error) { const box = await caches.open('shots'); for (let i = 0; i < m.sizes.length; i++) { const r = await box.match(shotKey(m.id, i)); if (r) urls.push({ blob: await r.blob() }); } for (const u of urls) u.url = URL.createObjectURL(u.blob); }
const file = i => { const d = new Date(m.at); return `SlaxxNet_${new URL(m.url).hostname.replace(/^www\./, '')}_${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}_${two(d.getHours())}-${two(d.getMinutes())}${urls.length > 1 ? '_' + (i + 1) : ''}.png`; };
function draw(open) {
  topbar(s, draw, open); document.title = t('t_shot') + ' – SlaxxNet'; const said = h('p', { role: 'status', class: 'good' }), head = [h('h1', {}, t('t_shot'))];
  if (m && urls.length) { const copy = async (u, b) => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': u.blob })]); said.textContent = t('h_copied'); } catch { said.textContent = t('copyFail'); } };
    return app.replaceChildren(h('div', { class: 'page' }, head, h('p', { class: 'lead' }, m.title), m.cut && h('p', { class: 'note' }, t('h_cut')), urls.length > 1 && h('p', { class: 'note' }, t('h_parts', { n: urls.length })), said,
      urls.map((u, i) => h('section', { class: 'card' }, h('div', { class: 'acts' }, h('a', { class: 'btn main', href: u.url, download: file(i) }, t('h_save')), h('button', { type: 'button', class: 'btn', onclick: () => copy(u) }, t('h_copy')), h('small', {}, `${m.sizes[i].join(' × ')} px · ${(u.blob.size / 1e6).toFixed(1)} MB`)), h('img', { class: 'shot', src: u.url, alt: m.title }))))); }
  chrome.tabs.query({}).then(tabs => { const l = tabs.filter(x => /^https?:/.test(x.url || ''));
    app.replaceChildren(h('div', { class: 'page' }, head, h('p', { class: 'lead' }, t('h_intro')), m?.error && h('p', { class: 'card warnp' }, t(m.error === 'left' ? 'h_left' : 'h_refused')), h('section', { class: 'card' }, l.length ? l.map(x => h('div', { class: 'tab' }, h('div', {}, h('b', {}, x.title), h('small', {}, new URL(x.url).hostname)), h('button', { type: 'button', class: 'btn', onclick: () => ask(x.id, false) }, t('h_visible')), h('button', { type: 'button', class: 'btn', onclick: () => ask(x.id, true) }, t('h_full')))) : h('p', {}, t('h_none'))), h('p', { class: 'note' }, t('h_note')))); });
}
paint(s); draw(); onSystemMode(() => { paint(s); draw(); });
