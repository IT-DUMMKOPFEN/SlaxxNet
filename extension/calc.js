import { t, getLang } from './lib/i18n.js';
import { load, h, onSystemMode } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { calc, show, plain } from './lib/calc.js';
const s = await load(), app = document.getElementById('app'); let past = (await chrome.storage.local.get('calc')).calc || [], typed = '';
function draw(open) {
  topbar(s, draw, open); document.title = t('t_calc') + ' – SlaxxNet'; const L = getLang(), dot = L === 'de' ? ',' : '.';
  const inp = h('input', { class: 'screen', value: typed, 'aria-label': t('k_input'), autocomplete: 'off', spellcheck: 'false', autofocus: true }), out = h('output', { class: 'result', 'aria-live': 'polite' }), list = h('ol', { class: 'past' }); let fresh = false;
  const live = () => { typed = inp.value; out.classList.remove('bad'); try { out.textContent = typed.trim() ? '= ' + show(calc(typed), L) : ''; } catch { out.textContent = ''; } };
  const put = x => { const num = /[\d,.π√(]/.test(x); if (fresh) { if (num) inp.value = ''; fresh = false; inp.selectionStart = inp.selectionEnd = inp.value.length; } inp.setRangeText(x, inp.selectionStart, inp.selectionEnd, 'end'); live(); inp.focus(); };
  const equals = async () => { if (!inp.value.trim()) return; try { const n = calc(inp.value), q = inp.value; past = [{ q, n }, ...past.filter(p => p.q !== q)].slice(0, 30); await chrome.storage.local.set({ calc: past }); inp.value = plain(n, L); live(); out.textContent = `${q} =`; fresh = true; hist(); } catch (e) { out.textContent = t(e.message === 'zero' ? 'k_zero' : 'k_bad'); out.classList.add('bad'); } inp.focus(); };
  const wipe = () => { inp.value = ''; fresh = false; live(); inp.focus(); }, back = () => { if (inp.selectionStart === inp.selectionEnd && inp.selectionStart) inp.setSelectionRange(inp.selectionStart - 1, inp.selectionStart); inp.setRangeText('', inp.selectionStart, inp.selectionEnd, 'end'); live(); inp.focus(); };
  inp.oninput = live; inp.onkeydown = e => { if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); equals(); } else if (e.key === 'Escape') wipe(); else if (e.key === '*' || e.key === '/') { e.preventDefault(); put(e.key === '*' ? '×' : '÷'); } else if (fresh && e.key.length === 1 && !e.ctrlKey && !e.metaKey) { e.preventDefault(); put(e.key); } };
  const hist = () => list.replaceChildren(...(past.length ? past.map(p => h('li', {}, h('button', { type: 'button', onclick: () => put(plain(p.n, L)) }, h('span', {}, p.q + ' ='), h('b', {}, show(p.n, L))))) : [h('li', { class: 'dim' }, t('k_empty'))])); hist();
  const keys = [['C', wipe], ['(', '('], [')', ')'], ['⌫', back], ['√', '√'], ['x²', '^2'], ['xʸ', '^'], ['÷', '÷'], ['7'], ['8'], ['9'], ['×', '×'], ['4'], ['5'], ['6'], ['−', '−'], ['1'], ['2'], ['3'], ['+', '+'], ['%', '%'], ['0'], [dot], ['=', equals]];
  app.replaceChildren(h('div', { class: 'page' }, h('h1', {}, t('t_calc')), h('p', { class: 'lead' }, t('k_intro')), h('div', { class: 'duo' }, h('section', { class: 'card' }, inp, out, h('div', { class: 'keys' }, keys.map(([n, f = n]) => h('button', { type: 'button', 'aria-label': { '⌫': t('k_back'), C: t('k_clear') }[n] || n, class: n === '=' ? 'eq' : /^\d|^[,.]$/.test(n) ? 'num' : '', onclick: () => typeof f === 'function' ? f() : put(f) }, n)))),
    h('section', { class: 'card' }, h('h2', {}, t('k_past')), list, past.length > 0 && h('button', { type: 'button', class: 'btn', onclick: async () => { past = []; await chrome.storage.local.remove('calc'); draw(); } }, t('k_wipe'))))));
  live(); inp.focus();
}
paint(s); draw(); onSystemMode(() => { paint(s); draw(); });
