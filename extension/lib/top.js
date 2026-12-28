import { t, getLang } from './i18n.js';
import { h, save, apply, THEMES, openTab } from './ui.js';
import { sky } from './sky.js';
import { read, chosen } from './disguise.js';
import { update, PAGE } from './update.js';
import './i18n-tools.js';
import { PROTON, STREAMING, NEWSLINKS, TOOLS } from './links.js';
const ICON = {
  sun: 'M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM12 2v2.5M12 19.5V22M4.900 4.900l1.800 1.800M17.300 17.300l1.800 1.800M2 12h2.5M19.5 12H22M4.900 19.100l1.800-1.800M17.300 6.700l1.800-1.800',
  moon: 'M20.5 14.200A8.5 8.5 0 0 1 9.800 3.5a8.5 8.5 0 1 0 10.700 10.700Z', set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
};
export function icon(n) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); for (const [k, v] of [['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.9'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round'], ['d', ICON[n]]]) p.setAttribute(k, v);
  s.append(p); return s;
}
export const linkList = (l, cls = '') => h('div', { class: 'links ' + cls }, l.map(([n, u]) => h('a', { href: u, rel: 'noreferrer' }, n)));
export const newsCols = () => h('div', { class: 'cols' }, ['de', 'uk', 'us'].map(c => h('div', {}, h('h4', {}, t(c)), linkList(NEWSLINKS[c]))));
export const toolList = () => h('div', { class: 'links' }, TOOLS.map(([k, u]) => h('button', { type: 'button', onclick: () => openTab(u) }, t('t_' + k))));

function closeAll(except) {
  for (const b of document.querySelectorAll('.menu>button')) if (b !== except) { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; }
}
document.addEventListener('click', e => { if (!e.target.closest('.menu')) closeAll(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
function menu(label, body, cls, aria) {
  const d = h('div', { class: 'drop' }, body); d.hidden = true;
  const b = h('button', { type: 'button', class: cls, 'aria-expanded': 'false', 'aria-label': aria, title: aria, onclick: () => { closeAll(b); d.hidden = !d.hidden; b.setAttribute('aria-expanded', String(!d.hidden)); } }, label);
  return h('div', { class: 'menu' }, b, d);
}
export function paint(s) { const night = apply(s); sky(document.getElementById('sky'), s, night, THEMES[s.theme] || THEMES.slaxx); return night; }

export function topbar(s, redraw, keepOpen) {
  const night = document.documentElement.dataset.mode === 'night';
  const change = async (p, open) => { Object.assign(s, p); await save(s); paint(s); redraw(open); };
  const sel = (k, opts) => h('label', { class: 'f' }, t({ lang: 'language', mode: 'mode', bg: 'background' }[k]),
    h('select', { onchange: e => change({ [k]: e.target.value }, true) }, opts.map(([v, n]) => h('option', { value: v, selected: s[k] === v }, n))));
  const ck = (k, n) => h('label', { class: 'ck' }, h('input', { type: 'checkbox', checked: s[k], onchange: e => change({ [k]: e.target.checked }, true) }), n);
  const look = h('div', { class: 'set' },
    h('label', { class: 'f' }, t('theme')),
    h('div', { class: 'themes' }, Object.entries(THEMES).map(([id, x]) => h('button', { type: 'button', class: 'th', 'aria-pressed': String(s.theme === id), onclick: () => change({ theme: id }, true) }, h('i', { style: `background:linear-gradient(120deg,${x.base} 35%,${x.n})` }), x.name))),
    sel('bg', ['slaxx', 'live', 'plain'].map(b => [b, t('bg_' + b)])), sel('mode', ['auto', 'day', 'night'].map(m => [m, t(m)])),
    sel('lang', [['auto', t('auto')], ['de', 'Deutsch'], ['en', 'English']]),
    ck('showNews', t('showNews')), ck('showSport', t('showSport')), ck('images', t('images')),
    h('label', { class: 'f' }, t('braveKey'), h('input', { type: 'password', class: 'txt', value: s.braveKey, autocomplete: 'off', spellcheck: 'false', onchange: e => change({ braveKey: e.target.value.trim() }, true) })),
    h('small', {}, t('braveHint') + ' ', h('a', { href: 'https://brave.com/search/api/', rel: 'noreferrer' }, 'brave.com/search/api')));
  const gear = menu(icon('set'), look, 'ib', t('look'));
  document.getElementById('top').replaceChildren(
    h('a', { class: 'brand', href: 'start.html', 'aria-label': 'SlaxxNet ' + t('home') }, h('img', { src: 'img/icon-48.png', alt: '' }), h('span', {}, 'SlaxxNet')),
    menu(t('news'), newsCols()), menu(t('streaming'), linkList(STREAMING, 'three')), menu(t('proton'), linkList(PROTON)), menu(t('tools'), toolList()),
    h('button', { type: 'button', class: 'ib', title: t('language'), 'aria-label': getLang() === 'de' ? 'Switch to English' : 'Auf Deutsch umschalten', onclick: () => change({ lang: getLang() === 'de' ? 'en' : 'de' }) }, getLang() === 'de' ? 'EN' : 'DE'),
    h('button', { type: 'button', class: 'ib', title: t(night ? 'day' : 'night'), 'aria-label': t(night ? 'day' : 'night'), onclick: () => change({ mode: night ? 'day' : 'night' }) }, icon(night ? 'sun' : 'moon')),
    gear);
  if (keepOpen) gear.firstChild.click();
  read().then(d => { if (chosen(d).length && !document.querySelector('.mask:not(.new)')) document.querySelector('.brand').after(h('a', { class: 'mask', href: 'disguise.html' }, t('d_active'))); });
  update().then(v => { if (v && !document.querySelector('.new')) document.querySelector('.brand').after(h('a', { class: 'mask new', href: PAGE, rel: 'noreferrer' }, t('u_new', { v }))); });
}
