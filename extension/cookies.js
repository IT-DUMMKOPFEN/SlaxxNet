import { t, getLang } from './lib/i18n.js';
import { load, save, h, onSystemMode } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { groups, removeOne, removeSites } from './lib/cookies.js';
const s = await load(), app = document.getElementById('app'); let all = await groups(), find = '', said = '', asking = false;
const opened = new Set(), again = async () => { all = await groups(); draw(); };
function group(g) {
  const kept = s.cookieKeep.includes(g.name);
  const d = h('details', { class: 'site', open: opened.has(g.name), ontoggle: e => { if (e.target.open) { opened.add(g.name); if (!e.target.querySelector('table')) e.target.append(table(g)); } else opened.delete(g.name); } },
    h('summary', {}, h('b', {}, g.name), h('span', { class: 'n' }, g.list.length), h('label', { class: 'ck', onclick: e => e.stopPropagation() }, h('input', { type: 'checkbox', checked: kept, onchange: async e => { s.cookieKeep = e.target.checked ? [...s.cookieKeep, g.name] : s.cookieKeep.filter(x => x !== g.name); await save(s); } }), t('c_keep')),
      h('button', { type: 'button', class: 'btn', onclick: async e => { e.preventDefault(); await removeSites([g]); said = t('c_deleted', { n: g.name }); again(); } }, t('c_delete'))));
  if (opened.has(g.name)) d.append(table(g)); return d;
}
const table = g => h('table', {}, h('thead', {}, h('tr', {}, ['c_name', 'c_value', 'c_expires', ''].map(k => h('th', {}, k && t(k))))), h('tbody', {}, g.list.map(c => h('tr', {},
  h('td', {}, c.name, h('small', {}, [c.domain, c.secure && t('c_import'), c.httpOnly && t('c_http')].filter(Boolean).join(' · '))), h('td', {}, h('button', { type: 'button', class: 'show', onclick: e => { e.target.replaceWith(h('code', {}, c.value || '–')); } }, t('c_show'))),
  h('td', {}, c.expirationDate ? t('c_until', { d: new Date(c.expirationDate * 1e3).toLocaleDateString(getLang()) }) : t('c_session')), h('td', {}, h('button', { type: 'button', class: 'btn', 'aria-label': `${t('c_delete')}: ${c.name}`, onclick: async () => { await removeOne(c); again(); } }, '×'))))));
function rows() { const l = all.filter(g => g.name.includes(find)); return l.length ? l.map(group) : [h('p', { class: 'dim' }, t('c_none'))]; }
function draw(open) {
  topbar(s, draw, open); document.title = t('t_cookies') + ' – SlaxxNet';
  const list = h('div', { class: 'card sites' }, rows()), out = all.filter(g => !s.cookieKeep.includes(g.name));
  app.replaceChildren(h('div', { class: 'page' }, h('h1', {}, t('t_cookies')), h('p', { class: 'lead' }, t('c_intro')), h('section', { class: 'card id' },
    h('div', {}, h('h2', {}, t('c_count', { c: all.reduce((n, g) => n + g.list.length, 0), s: all.length })), h('p', { role: 'status' }, said), h('label', { class: 'ck' }, h('input', { type: 'checkbox', checked: s.cookieSweep, onchange: async e => { s.cookieSweep = e.target.checked; await save(s); } }), h('span', {}, t('c_sweep'), h('small', {}, t('c_sweepText'))))),
    asking ? h('div', { class: 'acts', role: 'alertdialog' }, h('p', {}, t('c_sure', { n: out.length })), h('button', { type: 'button', class: 'btn main', id: 'yes', onclick: async () => { asking = false; const now = (await groups()).filter(g => !s.cookieKeep.includes(g.name)); await removeSites(now); said = t('c_deleted', { n: now.length }); again(); } }, t('c_do')), h('button', { type: 'button', class: 'btn', onclick: () => { asking = false; draw(); } }, t('c_cancel')))
      : h('div', { class: 'acts' }, h('button', { type: 'button', class: 'btn', id: 'all', onclick: () => { asking = true; draw(); } }, t('c_all')))),
  h('input', { type: 'search', class: 'txt wide', placeholder: t('c_search'), 'aria-label': t('c_search'), value: find, oninput: e => { find = e.target.value.trim().toLowerCase(); list.replaceChildren(...rows()); } }), list, h('p', { class: 'note' }, t('c_also'))));
}
paint(s); draw(); onSystemMode(() => { paint(s); draw(); });
