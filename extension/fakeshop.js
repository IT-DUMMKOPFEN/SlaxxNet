import { t, getLang } from './lib/i18n.js';
import { load, save, h, put, onSystemMode } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { check, OTHERS } from './lib/shop.js';
import { parse } from './lib/clean.js';
const s = await load(), app = document.getElementById('app'); let typed = '', state = null, nr = 0;
const SIGN = { good: '✓', warn: '!', bad: '✕', info: 'i', unknown: '?' }, date = n => new Date(n).toLocaleDateString(getLang(), { day: 'numeric', month: 'long', year: 'numeric' });
const line = ([kind, key, , v = {}]) => h('li', { class: 'f-' + kind }, h('i', { 'aria-label': t('x_k_' + kind) }, SIGN[kind]), h('span', {}, t('x_' + key, { ...v, when: v.when ? date(v.when) : '', miss: (v.miss || []).map(m => t('x_m_' + m)).join(', ') })));
const group = (title, list) => h('section', { class: 'fgroup' }, h('h3', {}, title), list ? h('ul', { class: 'facts' }, list.map(line)) : h('p', { class: 'dim' }, t('n_checking')));
const lists = l => l && (l.every(x => !x.at) ? [['unknown', 'listOff', 0]] : l.map(x => x.hit ? ['bad', 'listHit', 9, { list: x.name }] : x.at ? ['good', 'listNo', 0, { list: x.name, n: x.n.toLocaleString(getLang()) }] : ['unknown', 'listGone', 0, { list: x.name }]));
function draw(open) {
  topbar(s, draw, open); document.title = t('t_fakeshop') + ' – SlaxxNet'; const inp = h('input', { class: 'txt big1', type: 'text', id: 'shop', value: typed, 'aria-label': t('x_address'), placeholder: 'https://www.beispiel-shop.de', autocomplete: 'off', spellcheck: 'false', autofocus: true }), out = h('div', { 'aria-live': 'polite' }), said = h('small', { role: 'status' });
  const show = () => { const r = state; if (!r) return put(out); if (r.bad) return put(out, h('p', { class: 'warnp' }, t('d_bad'))); const v = r.verdict || 'busy';
    put(out, h('div', { class: 'verdict v-' + v, id: 'verdict', 'data-v': v }, h('div', { class: 'lights', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), h('div', {}, h('b', {}, t('x_v_' + v)), h('p', {}, t('x_t_' + v, { shop: r.dom })))),
      h('div', { class: 'fgroups' }, group(t('x_g_lists'), lists(r.parts.lists)), group(t('x_g_name'), r.known ? [['good', 'known', 0]] : r.parts.name.filter(x => x[1] !== 'name' || r.parts.name.length === 1)), group(t('x_g_age'), r.parts.age), group(t('x_g_page'), r.parts.page)),
      h('section', { class: 'card inner' }, h('h2', {}, t('x_others')), h('p', { class: 'dim' }, t('x_othersText')), h('div', { class: 'acts others' }, OTHERS(r.dom).map(([n, u, copy]) => h('a', { class: 'btn', href: u, target: '_blank', rel: 'noreferrer', onclick: async () => { if (!copy) return; try { await navigator.clipboard.writeText('https://' + r.host); said.textContent = t('x_pasted'); } catch { said.textContent = t('copyFail'); } } }, n, copy && ' ⧉'))), said)); };
  const run = async () => { typed = inp.value; const n = ++nr; if (!typed.trim()) { state = null; return show(); } if (!parse(typed)) { state = { bad: true }; return show(); } let r; try { r = await check(typed, x => { if (n === nr) { state = x; show(); } }); } catch (e) { console.warn('SlaxxNet shop', String(e)); r = { bad: true }; } if (n === nr) { state = r; show(); } };
  const tip = k => h('details', { class: 'tip', open: !innerWidth || innerWidth > 700 }, h('summary', {}, t(`x_tip${k}`)), h('p', {}, t(`x_tip${k}t`)));
  app.replaceChildren(h('div', { class: 'page' }, h('h1', {}, t('t_fakeshop')), h('p', { class: 'lead' }, t('x_intro')), h('section', { class: 'card' }, h('form', { class: 'add', onsubmit: e => { e.preventDefault(); run(); } }, inp, h('button', { class: 'btn main' }, t('n_check'))), out, h('label', { class: 'ck guard' }, h('input', { type: 'checkbox', id: 'guard', checked: s.warnShops, onchange: async e => { s.warnShops = e.target.checked; await save(s); } }), t('x_guard'))),
    h('section', { class: 'card' }, h('h2', {}, t('x_tips')), h('p', { class: 'dim' }, t('x_tipsText')), h('div', { class: 'tips' }, [1, 2, 3, 4, 5, 6].map(tip)), h('h2', {}, t('x_paid')), h('p', {}, t('x_paidText'))), h('p', { class: 'note' }, t('x_note')))); show(); inp.focus(); return run;
}
paint(s); const run = draw(); const ask = decodeURIComponent(location.hash.slice(1)); if (ask) { typed = ask; history.replaceState(null, '', location.pathname); draw()(); } onSystemMode(() => { paint(s); draw(); });
