import { t } from './lib/i18n.js';
import { load, apply, h } from './lib/ui.js';
import { linkList, newsCols, toolList } from './lib/top.js';
import { PROTON, STREAMING } from './lib/links.js';
import { read, change, chosen, listed, FIXED } from './lib/disguise.js';
const s = await load(); apply(s);
const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const url = /^https?:/.test(tab?.url || '') ? tab.url : null, msg = h('small', { role: 'status' }, url ? t('copyHint') : t('noUrl'));
const copy = h('button', { type: 'button', class: 'btn main', disabled: !url, onclick: async () => {
  try { await navigator.clipboard.writeText(url); msg.textContent = t('copied'); } catch { msg.textContent = t('copyFail'); } } }, t('copy'));
const d = await read(), host = url && new URL(url).hostname.replace(/^www\./, ''), mine = host && listed(host, d.except), stream = host && listed(host, FIXED);
const mask = chosen(d).length > 0 && host && h('section', { class: 'now' }, h('b', {}, t('p_here', { host })), stream ? h('small', {}, t('p_streaming')) : h('button', { type: 'button', class: 'btn', id: 'here', onclick: async () => {
  await change({ ...d, except: mine ? d.except.filter(x => x !== mine) : [...d.except, host] }); chrome.tabs.reload(tab.id); window.close(); } }, t(mine ? 'p_onHere' : 'p_offHere')));
const box = (n, body) => h('details', {}, h('summary', {}, n), body);
document.getElementById('app').replaceChildren(
  h('section', { class: 'now' }, h('b', {}, url ? tab.title : t('copyTitle')), url && h('div', { class: 'u' }, url), copy, msg), ...(mask ? [mask] : []),
  ...(url ? [h('section', { class: 'now' }, h('b', {}, t('t_shot')), h('div', { class: 'acts' }, [['h_visible', false], ['h_full', true]].map(([k, full]) => h('button', { type: 'button', class: 'btn', onclick: () => { chrome.runtime.sendMessage({ shot: { id: tab.id, full } }); window.close(); } }, t(k)))))] : []),
  ...['de', 'uk', 'us'].map(c => box(t('stream_' + c), linkList(STREAMING[c]))), box(t('proton'), linkList(PROTON)), box(t('news'), newsCols()), box(t('tools'), toolList()));
// links in a popup have to open a real tab
document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (a) { e.preventDefault(); chrome.tabs.create({ url: a.href }); window.close(); } });
copy.focus();
