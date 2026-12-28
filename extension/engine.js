import { t } from './lib/i18n.js';
import { load, save, h, onSystemMode, openTab } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { ENGINES } from './lib/search.js';
const s = await load(), app = document.getElementById('app'); let said = false;
function draw(open) {
  topbar(s, draw, open); document.title = t('t_engine') + ' – SlaxxNet';
  app.replaceChildren(h('div', { class: 'page' }, h('h1', {}, t('t_engine')), h('p', { class: 'lead' }, t('e_intro')), h('section', { class: 'card' }, h('div', { class: 'engines', role: 'radiogroup', 'aria-label': t('t_engine') }, Object.entries(ENGINES).map(([id, [n, u]]) => h('label', {}, h('input', { type: 'radio', name: 'engine', value: id, checked: (ENGINES[s.engine] ? s.engine : 'google') === id, onchange: async () => { s.engine = id; said = true; await save(s); draw(); document.querySelector(`input[value=${id}]`).focus(); } }), h('span', {}, h('b', {}, n), h('small', {}, new URL(u).hostname.replace(/^www\./, '')))))), h('p', { role: 'status', class: 'good' }, said && t('e_saved'))),
    h('section', { class: 'card' }, h('h2', {}, t('e_bar')), h('p', {}, t('e_barText')), h('button', { type: 'button', class: 'btn', onclick: () => openTab('chrome://settings/search') }, t('e_barBtn')))));
}
paint(s); draw(); onSystemMode(() => { paint(s); draw(); });
