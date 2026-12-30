import { t } from './lib/i18n.js';
import { load, h, put, onSystemMode } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { cleanText, parse } from './lib/clean.js';
const s = await load(), app = document.getElementById('app'); let typed = '';
function draw(open) {
  topbar(s, draw, open); document.title = t('t_clean') + ' – SlaxxNet';
  const inp = h('textarea', { class: 'txt area', rows: '5', 'aria-label': t('n_paste'), placeholder: t('n_cleanPh'), spellcheck: 'false', autofocus: true }), out = h('div', { 'aria-live': 'polite' });
  const go = () => { typed = inp.value; const raw = typed.trim(), lone = !/\s/.test(raw) && !/^https?:/i.test(raw) && parse(raw), r = cleanText(lone ? 'https://' + raw : typed); if (!raw) return put(out);
    if (!r.found) return put(out, h('p', { class: 'warnp' }, t('n_noLink')));
    const said = h('small', { role: 'status' }), one = r.found === 1 && parse(r.text.trim());
    put(out, h('h2', {}, t(r.changed ? 'n_cleaned' : 'n_already')), h('div', { class: 'linkout' }, r.text), r.removed.length > 0 && h('p', { class: 'dim' }, t('n_removed') + ' ' + r.removed.join(', ')),
      h('div', { class: 'acts' }, h('button', { type: 'button', class: 'btn main', id: 'copy', onclick: async () => { try { await navigator.clipboard.writeText(r.text); said.textContent = t('n_copied'); } catch { said.textContent = t('copyFail'); } } }, t('n_copy')), one && h('a', { class: 'btn', href: one.href, target: '_blank', rel: 'noreferrer' }, t('n_open')), said)); };
  inp.value = typed; inp.oninput = go;
  app.replaceChildren(h('div', { class: 'page slim' }, h('h1', {}, t('t_clean')), h('p', { class: 'lead' }, t('n_cleanIntro')), h('section', { class: 'card' }, inp, out), h('p', { class: 'note' }, t('n_cleanNote')))); go(); inp.focus();
}
paint(s); draw(); onSystemMode(() => { paint(s); draw(); });
