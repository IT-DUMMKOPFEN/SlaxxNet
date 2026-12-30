import { t } from './lib/i18n.js';
import { load, h, put, onSystemMode } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { follow, warnings } from './lib/unshort.js';
import { clean, parse } from './lib/clean.js';
const s = await load(), app = document.getElementById('app'); let typed = '', result = null, nr = 0;
const mark = u => { const x = parse(u); if (!x) return u; const i = u.indexOf(x.hostname); return i < 0 ? u : [u.slice(0, i), h('b', {}, x.hostname), u.slice(i + x.hostname.length)]; };
function draw(open) {
  topbar(s, draw, open); document.title = t('t_unshort') + ' – SlaxxNet';
  const inp = h('input', { class: 'txt big1', type: 'text', value: typed, 'aria-label': t('n_short'), placeholder: 'https://bit.ly/…', autocomplete: 'off', spellcheck: 'false', autofocus: true }), out = h('div', { 'aria-live': 'polite' });
  const show = () => { const r = result; if (!r) return put(out); if (r.busy) return put(out, h('p', { class: 'dim' }, t('n_checking'))); if (r.bad) return put(out, h('p', { class: 'warnp' }, t('d_bad')));
    if (r.app) return put(out, h('h2', {}, t('n_appOnly')), h('p', { class: 'dim' }, t('n_appText')));
    const said = h('small', { role: 'status' }), c = clean(r.final), w = warnings(r.final), copy = x => async () => { try { await navigator.clipboard.writeText(x); said.textContent = t('n_copied'); } catch { said.textContent = t('copyFail'); } }, moved = r.steps.length > 1;
    put(out, h('h2', {}, t(r.failed && !moved ? 'n_failed' : moved ? 'n_leads' : 'n_direct')), h('div', { class: 'linkout', id: 'final' }, mark(r.final)), ...w.map(x => h('p', { class: 'warnp' }, '⚠ ' + t('n_w_' + x))),
      c && c.url !== r.final && h('p', { class: 'dim' }, t('n_tidy') + ' ', h('span', { class: 'mono' }, c.url)),
      h('div', { class: 'acts' }, h('button', { type: 'button', class: 'btn main', id: 'copy', onclick: copy(c?.url || r.final) }, t('n_copy')), c && h('a', { class: 'btn', href: c.url, target: '_blank', rel: 'noreferrer' }, t('n_open')), !r.visited && !r.failed && c && h('button', { type: 'button', class: 'btn', id: 'deeper', title: t('n_deeperTip'), onclick: () => run(true) }, t('n_deeper')), said),
      moved && h('ol', { class: 'hops' }, r.steps.map((x, i) => h('li', {}, h('span', { class: 'mono' }, mark(x.url)), h('small', {}, x.error ? t('offline') : x.code ? t(i < r.steps.length - 1 ? 'n_hop' : 'n_end', { code: x.code }) : t('n_unopened')))))); };
  const run = async deeper => { typed = inp.value; const n = ++nr; if (!typed.trim()) { result = null; return show(); } result = { busy: true }; show(); let r; try { r = await follow(typed, { deeper }); } catch { r = { bad: true }; } if (n === nr) { result = r; show(); } };
  app.replaceChildren(h('div', { class: 'page slim' }, h('h1', {}, t('t_unshort')), h('p', { class: 'lead' }, t('n_shortIntro')), h('section', { class: 'card' }, h('form', { class: 'add', onsubmit: e => { e.preventDefault(); run(false); } }, inp, h('button', { class: 'btn main' }, t('n_check'))), out), h('p', { class: 'note' }, t('n_shortNote')))); show(); inp.focus();
}
paint(s); draw(); onSystemMode(() => { paint(s); draw(); });
