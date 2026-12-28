import { t, getLang } from './lib/i18n.js';
import { load, h } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { ENGINES, ask, merge } from './lib/engines.js';
const s = await load(), app = document.getElementById('app');
const q = (new URLSearchParams(location.search).get('q') || '').trim();
let run = 0;
function draw(open) {
  topbar(s, draw, open);
  document.title = q ? `${q} – SlaxxNet` : 'SlaxxNet';
  const me = ++run, on = Object.keys(ENGINES).filter(id => s.engines[id]);
  const cells = {}, answers = []; let page = 0, shown = [], settled = false;
  const list = h('ol', { class: 'hits' }), info = h('p', { class: 'note', role: 'status' }), more = h('button', { type: 'button', class: 'btn', onclick: () => go(++page) }, t('more')); more.hidden = true;
  const state = h('div', { class: 'state', 'aria-label': t('openAt') }, on.map(id => cells[id] = h('a', { href: ENGINES[id].site(q), rel: 'noreferrer', title: `${t('openAt')} ${ENGINES[id].name}` }, ENGINES[id].name, h('span', {}, t('s_wait')))));
  const rest = h('div', { class: 'rest' });
  // engine states only, never the search words
  const diag = h('button', { type: 'button', class: 'btn', onclick: () => navigator.clipboard.writeText(`SlaxxNet ${chrome.runtime.getManifest().version} | ${getLang()} | ` + answers.map(a => `${a.id}: ${a.state} ${a.http ?? '-'} ${a.items.length}`).join(' | ')).then(() => { diag.textContent = t('diagDone'); }) }, t('diag')); diag.hidden = true;
  const row = m => { const u = new URL(m.url);
    const li = h('li', {}, h('div', { class: 'u' }, u.hostname.replace(/^www\./, '') + decodeURISafe(u.pathname).replace(/\/$/, '').replaceAll('/', ' › ')), h('a', { class: 't', href: m.url, rel: 'noreferrer' }, m.title), h('p', {}, m.text), h('div', { class: 'by' })); m.li = li; return li; };
  const badge = m => m.li.querySelector('.by').replaceChildren(...m.by.map(b => h('span', {}, ENGINES[b].name)));
  // First sort everything that has arrived. Whatever comes later is appended, so nothing jumps under the mouse.
  function show(final) {
    if (me !== run) return;
    for (const m of merge(answers)) {
      const old = shown.find(x => x.key === m.key);
      if (old) { old.by = [...new Set(m.by)]; badge(old); continue; }
      m.by = [...new Set(m.by)]; shown.push(m); list.append(row(m)); badge(m);
    }
    list.hidden = !shown.length;
    info.textContent = shown.length ? `${shown.length} ${t('results')}` : final ? t('none') : t('searching');
    if (final) more.hidden = !shown.length;
  }
  // An engine that refuses is left alone for half an hour, asking on and on only prolongs a block
  async function polite(id, p) {
    const { pause = {} } = await chrome.storage.local.get('pause'), viaKey = id === 'brave' && s.braveKey;
    if (!viaKey && pause[id] > Date.now()) return { id, state: 'blocked', items: [], http: 'paused' };
    const a = await ask(id, q, p, getLang(), s.braveKey);
    if (a.state === 'blocked') { const now = (await chrome.storage.local.get('pause')).pause || {}; await chrome.storage.local.set({ pause: { ...now, [id]: Date.now() + 30 * 60e3 } }); }
    return a;
  }
  function offer() {
    const bad = answers.filter(a => !['ok', 'empty'].includes(a.state)).map(a => a.id);
    if (!bad.length) return;
    rest.replaceChildren(h('button', { type: 'button', class: 'btn', onclick: () => bad.forEach(id => chrome.tabs.create({ url: ENGINES[id].site(q), active: false })) }, t('openRest', { n: bad.map(id => ENGINES[id].name).join(', ') })),
      ...(answers.some(a => a.http === 'paused') ? [h('button', { type: 'button', class: 'btn', onclick: async () => { await chrome.storage.local.remove('pause'); draw(); } }, t('again'))] : []));
  }
  async function go(p) {
    more.hidden = true; settled = false;
    const wait = setTimeout(() => { if (answers.some(a => a.items.length)) { settled = true; show(false); } }, 2500);
    await Promise.all(on.map(async id => {
      const a = await polite(id, p); if (me !== run) return;
      answers.push(a); console.info('SlaxxNet search', id, a.state, a.http ?? '', a.items.length);
      if (p === 0 || a.state === 'ok') { const n = answers.filter(x => x.id === id).reduce((k, x) => k + x.items.length, 0); cells[id].className = a.state; cells[id].lastChild.textContent = t('s_' + a.state, { n }); }
      if (settled) show(false);
    }));
    clearTimeout(wait); show(true); diag.hidden = false; if (p === 0) offer();
  }
  app.replaceChildren(h('div', { class: 'sr' }, h('section', { class: 'hero' },
    h('form', { class: 'find', role: 'search', action: 'search.html' }, h('input', { type: 'search', name: 'q', value: q, 'aria-label': t('search'), placeholder: t('search'), autocomplete: 'off' }), h('button', { class: 'go' }, t('searchBtn'))),
    state, rest, h('p', { class: 'note' }, t('anon'))), info, list, h('div', { class: 'foot' }, more, diag)));
  list.hidden = true;
  if (!q) { info.textContent = ''; state.hidden = true; } else if (!on.length) info.textContent = t('noEngine'); else { info.textContent = t('searching'); go(0); }
}
function decodeURISafe(p) { try { return decodeURIComponent(p); } catch { return p; } }
paint(s); draw();
