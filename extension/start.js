import { t, getLang } from './lib/i18n.js';
import { load, save, h, openTab, onSystemMode } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { NEWS, NEWS_DE, IT_DE, RETRO, SPORT, SPORT_DE, loadSource } from './lib/feeds.js';
import { hero } from './hero.js';
import { EXTENSIONS } from './lib/links.js';
const s = await load(), app = document.getElementById('app');
const clock = n => new Date(n).toLocaleString(getLang(), { hour: '2-digit', minute: '2-digit' });
const day = n => new Date(n).toLocaleString(getLang(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

async function first(slot) {
  if (s.firstDone) return;
  const have = new Set((await chrome.management.getAll()).map(x => x.id));
  const pinned = (await chrome.action.getUserSettings()).isOnToolbar;
  slot.replaceChildren(h('section', { class: 'first' },
    h('header', {}, h('h2', {}, t('first')), h('button', { type: 'button', class: 'btn', onclick: async () => { s.firstDone = true; await save(s); slot.replaceChildren(); } }, t('hide'))),
    h('p', {}, t('firstText')), h('p', { class: 'keep' }, t('keep')),
    h('div', { class: 'steps' },
      EXTENSIONS.map(x => h('div', { class: 'step' }, x.name, have.has(x.id) ? h('span', { class: 'done' }, '✓ ' + t('installed')) : h('button', { type: 'button', class: 'btn main', onclick: () => openTab(x.url) }, t('install')))),
      h('div', { class: 'step' }, t('importBm'), h('button', { type: 'button', class: 'btn main', onclick: () => openTab('chrome://settings/importData') }, t('importDo')))),
    !pinned && h('small', {}, t('pin')), h('small', {}, t('ublock'))));
}
function source(src) {
  const stamp = h('time'), ol = h('ol');
  const fill = async force => {
    ol.replaceChildren(...Array.from({ length: 5 }, () => h('li', { class: 'sk', 'aria-hidden': 'true' })));
    try {
      const r = await loadSource(src, { force, images: s.images });
      stamp.textContent = r.stale ? `${t('old')} ${day(r.at)}` : `${t('updated')} ${clock(r.at)}`;
      ol.replaceChildren(...r.items.map(i => h('li', {}, h('a', { class: 'story', href: i.link, rel: 'noreferrer' },
        s.images && i.img && h('img', { src: i.img, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer', onerror: e => e.target.remove() }),
        h('div', {}, h('b', { title: i.title }, i.title), src.teaser && i.text && h('p', {}, i.text), i.when && h('small', {}, day(i.when)))))));
    } catch { stamp.textContent = ''; ol.replaceChildren(h('li', { class: 'msg' }, t('offline'), h('br'), h('button', { type: 'button', class: 'btn', onclick: () => fill(true) }, t('retry')))); }
  };
  fill(false);
  return { el: h('section', { class: 'src', lang: src.lang || 'en' }, h('h3', {}, h('a', { href: src.home, rel: 'noreferrer' }, src.name), stamp), ol), fill };
}
function block(title, list) {
  const all = list.map(source);
  return h('section', { class: 'block' }, h('header', {}, h('h2', {}, title), h('button', { type: 'button', class: 'btn', onclick: () => all.forEach(x => x.fill(true)) }, t('refresh'))), h('div', { class: 'grid' }, all.map(x => x.el)));
}
// American and German sports share one row
const sport = (us, de) => us && de ? h('div', { class: 'side' }, us, de) : us || de;
function draw(open) {
  topbar(s, draw, open);
  const slot = h('div'); first(slot);
  app.replaceChildren(...[hero(s), slot, s.showNews && block(t('newsUs'), NEWS), s.showNewsDe && block(t('newsDe'), NEWS_DE), s.showIt && block(t('itDe'), IT_DE), s.showRetro && block(t('retro'), RETRO), sport(s.showSport && block(t('sportUs'), SPORT), s.showSportDe && block(t('sportDe'), SPORT_DE))].filter(Boolean));
}
paint(s); draw(); onSystemMode(() => { paint(s); draw(); });
