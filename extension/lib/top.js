import { t, getLang } from './i18n.js';
import { h, save, apply, THEMES, openTab } from './ui.js';
import { sky } from './sky.js';
import { read, chosen } from './disguise.js';
import { update, PAGE } from './update.js';
import './i18n-tools.js';
import './i18n-new.js';
import './i18n-shop.js';
import { PROTON, STREAMING, GROUPS, NEWSLINKS, TOOLS } from './links.js';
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
export const streams = c => h('div', { class: 'tv' }, GROUPS.map(g => h('section', { class: 'tv-' + g }, h('h4', {}, t('tv_' + g)), linkList(STREAMING[c][g]))), h('p', { class: 'tvnote' }, t(c === 'de' ? 'tv_note' : 'tv_noteAbroad')));
// The browser's own bookmarks, read when the menu opens. Every click opens a new tab.
export async function fillBookmarks(box) {
  const root = await chrome.bookmarks.getTree().catch(() => null); if (!root) return box.replaceChildren(h('p', { class: 'msg' }, t('b_none')));
  const face = u => /^https?:/.test(u) && h('img', { src: chrome.runtime.getURL('/_favicon/') + '?size=16&pageUrl=' + encodeURIComponent(u), alt: '', width: 16, height: 16, loading: 'lazy' }), name = x => x.title || x.url.replace(/^https?:\/\/(www\.)?/, '');
  const link = x => h('a', { class: 'bm', href: /^(https?|file|chrome|ftp):/.test(x.url) ? x.url : '#', title: `${name(x)}\n${x.url}`, rel: 'noreferrer', onclick: e => { e.preventDefault(); chrome.tabs.create({ url: x.url, active: !(e.ctrlKey || e.metaKey) }).catch(() => {}); } }, face(x.url), h('span', {}, name(x)));
  const count = x => x.url ? 1 : (x.children || []).reduce((n, y) => n + count(y), 0), usable = x => x.url ? !/^javascript:/i.test(x.url) : count(x) > 0;
  const folder = (x, open) => { const body = h('div', { class: 'kids' }), d = h('details', { open }, h('summary', {}, h('b', {}, x.title), h('small', {}, String(count(x)))), body); let full = false; const fill = () => { if (!full) { full = true; body.append(...x.children.filter(usable).map(y => y.url ? link(y) : folder(y, false))); } }; if (open) fill(); d.addEventListener('toggle', () => d.open && fill()); return d; };
  const tops = root[0].children.filter(usable), all = []; const walk = x => x.url ? usable(x) && all.push(x) : (x.children || []).forEach(walk); tops.forEach(walk);
  const list = h('div', { class: 'bms' }), fold = x => x.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  const tree = () => list.replaceChildren(...(tops.length ? tops.map((x, i) => folder(x, i === 0)) : [h('p', { class: 'msg' }, t('b_none'))]));
  const find = h('input', { type: 'search', class: 'txt', placeholder: t('b_find'), 'aria-label': t('b_find'), autocomplete: 'off', spellcheck: 'false', oninput: e => { const q = fold(e.target.value.trim()).split(/\s+/).filter(Boolean); if (!q.length) return tree(); const hit = all.filter(x => { const y = fold(x.title + ' ' + x.url); return q.every(z => y.includes(z)); }); list.replaceChildren(...(hit.length ? hit.slice(0, 200).map(link) : [h('p', { class: 'msg' }, t('w_none'))])); }, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); if (find.value.trim()) list.querySelector('.bm')?.click(); } } });
  tree(); box.replaceChildren(find, list, h('div', { class: 'acts' }, h('button', { type: 'button', class: 'btn', onclick: () => openTab('chrome://bookmarks/') }, t('b_edit')), h('button', { type: 'button', class: 'btn', onclick: () => openTab('chrome://settings/importData') }, t('t_import')))); find.focus();
}
export const newsCols = () => h('div', { class: 'cols' }, ['de', 'uk', 'us'].map(c => h('div', {}, h('h4', {}, t(c)), linkList(NEWSLINKS[c]))));
export const toolList = () => h('div', { class: 'links' }, TOOLS.map(([k, u]) => h('button', { type: 'button', onclick: () => openTab(u) }, t('t_' + k))));

function closeAll(except) {
  for (const b of document.querySelectorAll('.menu>button')) if (b !== except) { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; }
}
document.addEventListener('click', e => { if (!e.target.closest('.menu')) closeAll(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
function menu(label, body, cls, aria, opened) {
  const d = h('div', { class: 'drop' }, body); d.hidden = true;
  const b = h('button', { type: 'button', class: cls, 'aria-expanded': 'false', 'aria-label': aria, title: aria, onclick: () => { closeAll(b); d.hidden = !d.hidden; b.setAttribute('aria-expanded', String(!d.hidden)); if (!d.hidden) opened?.(); } }, label);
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
    ck('showNews', t('showNews')), ck('showNewsDe', t('showNewsDe')), ck('showIt', t('showIt')), ck('showRetro', t('showRetro')), ck('showSport', t('showSport')), ck('showSportDe', t('showSportDe')), ck('images', t('images')));
  const marks = h('div', { class: 'marks' });
  const gear = menu(icon('set'), look, 'ib', t('look'));
  document.getElementById('top').replaceChildren(
    h('a', { class: 'brand', href: 'start.html', 'aria-label': 'SlaxxNet ' + t('home') }, h('img', { src: 'img/icon-48.png', alt: '' }), h('span', {}, 'SlaxxNet')),
    menu(t('t_bookmarks'), marks, 'bookmarks', null, () => fillBookmarks(marks)), menu(t('news'), newsCols()), ...['de', 'uk', 'us'].map(c => menu(t('stream_' + c), streams(c))), menu(t('proton'), linkList(PROTON)), menu(t('tools'), toolList()),
    h('button', { type: 'button', class: 'ib', title: t('language'), 'aria-label': getLang() === 'de' ? 'Switch to English' : 'Auf Deutsch umschalten', onclick: () => change({ lang: getLang() === 'de' ? 'en' : 'de' }) }, getLang() === 'de' ? 'EN' : 'DE'),
    h('button', { type: 'button', class: 'ib', title: t(night ? 'day' : 'night'), 'aria-label': t(night ? 'day' : 'night'), onclick: () => change({ mode: night ? 'day' : 'night' }) }, icon(night ? 'sun' : 'moon')),
    gear);
  if (keepOpen) gear.firstChild.click();
  read().then(d => { if (chosen(d).length && !document.querySelector('.mask:not(.new)')) document.querySelector('.brand').after(h('a', { class: 'mask', href: 'disguise.html' }, t('d_active'))); });
  update().then(v => { if (v && !document.querySelector('.new')) document.querySelector('.brand').after(h('a', { class: 'mask new', href: PAGE, rel: 'noreferrer' }, t('u_new', { v }))); });
}
