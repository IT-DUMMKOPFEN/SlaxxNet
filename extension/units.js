import { t, getLang } from './lib/i18n.js';
import { load, h, onSystemMode } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { calc } from './lib/calc.js';
import { UNITS, convert, BASES, readBase, writeBase, group, stored } from './lib/units.js';
const s = await load(), app = document.getElementById('app'), v = { kind: 'base', amount: '1', n: 53280n, pair: {}, ...(await chrome.storage.local.get('units')).units }; if (typeof v.n === 'string') v.n = BigInt(v.n);
const keep = () => chrome.storage.local.set({ units: { kind: v.kind, amount: v.amount, n: String(v.n ?? 0), pair: v.pair } });
const show = n => { if (!Number.isFinite(n)) return '–'; const a = Math.abs(n); return a && (a >= 1e15 || a < 1e-6) ? n.toLocaleString(getLang(), { notation: 'scientific', maximumSignificantDigits: 7 }) : n.toLocaleString(getLang(), { maximumSignificantDigits: a >= 1e8 ? 15 : 8 }); };
function bases() {
  const out = h('div', { class: 'bits' }), box = {}, L = getLang();
  const fill = (n, but) => { for (const [k, b] of BASES) if (k !== but) box[k].value = n == null ? '' : k === 'dec' ? writeBase(n, 10) : group(writeBase(n, b), k === 'bin' ? 4 : k === 'hex' ? 4 : 3);
    const x = n == null ? null : stored(n), row = (a, c) => h('div', { class: 'kv' }, h('dt', {}, a), h('dd', {}, c)); out.replaceChildren(...(x ? [h('dl', {}, row(t('n_width'), `${x.bits} Bit · ${x.bytes.length} ${x.bytes.length > 1 ? 'Bytes' : 'Byte'}`), row(t('n_unsigned'), x.unsigned.toLocaleString(L)), row(t('n_signed'), x.signed.toLocaleString(L)), row(t('n_c64'), h('span', { class: 'mono' }, `$${x.hex} · %${x.bin}`)), x.bytes.length > 1 && row(t('n_little'), h('span', { class: 'mono' }, x.little.map(b => '$' + b).join(' '))), n >= 32n && n < 1114112n && !(n >= 127n && n < 160n) && !(n >= 0xD800n && n < 0xE000n) && row(t('n_char'), String.fromCodePoint(Number(n))))] : n == null ? [] : [h('p', { class: 'warnp' }, t('n_tooBig'))])); };
  const el = BASES.map(([k, b]) => h('label', { class: 'f' }, t('n_' + k), box[k] = h('input', { class: 'txt mono', id: 'b_' + k, type: 'text', autocomplete: 'off', spellcheck: 'false', oninput: e => { const raw = e.target.value, n = readBase(raw, b), bad = !!raw.trim() && n == null; e.target.setAttribute('aria-invalid', String(bad)); if (!bad) for (const x of Object.values(box)) x.removeAttribute('aria-invalid'); v.n = n; fill(n, k); keep(); } }))); fill(v.n);
  return h('div', { class: 'duo' }, h('section', { class: 'card bases' }, el, h('p', { class: 'dim' }, t('n_baseTip'))), h('section', { class: 'card' }, out));
}
function units() {
  const u = UNITS[v.kind], L = getLang() === 'de' ? 1 : 2, [a, b] = v.pair[v.kind] || u.pair, name = id => u.list.find(x => x[0] === id)[L], set = p => { v.pair = { ...v.pair, [v.kind]: p }; keep(); draw(); };
  const pick = (cur, i) => h('select', { 'aria-label': t(i ? 'm_to' : 'm_from'), onchange: e => set(i ? [a, e.target.value] : [e.target.value, b]) }, u.list.map(x => h('option', { value: x[0], selected: x[0] === cur }, x[L])));
  const inp = h('input', { class: 'screen', inputmode: 'decimal', value: v.amount, 'aria-label': t('n_value'), autocomplete: 'off' }), out = h('output', { class: 'big' }), rows = h('tbody');
  const go = () => { v.amount = inp.value; let n; try { n = calc(v.amount || '0'); } catch { out.textContent = '–'; rows.replaceChildren(); return; } out.textContent = `${show(convert(v.kind, n, a, b))} ${name(b)}`; rows.replaceChildren(...u.list.filter(x => x[0] !== a).map(x => h('tr', {}, h('td', {}, x[L]), h('td', {}, show(convert(v.kind, n, a, x[0])))))); keep(); }; inp.oninput = go; go();
  return h('div', { class: 'duo' }, h('section', { class: 'card' }, inp, h('div', { class: 'pair' }, pick(a, 0), h('button', { type: 'button', class: 'btn', id: 'swap', 'aria-label': t('n_swap'), title: t('n_swap'), onclick: () => set([b, a]) }, '⇄'), pick(b, 1)), out), h('section', { class: 'card' }, h('h2', {}, t('m_table')), h('table', { class: 'rates' }, rows)));
}
function draw(open) {
  topbar(s, draw, open); document.title = t('t_units') + ' – SlaxxNet';
  app.replaceChildren(h('div', { class: 'page' }, h('h1', {}, t('t_units')), h('p', { class: 'lead' }, t('n_unitsIntro')), h('div', { class: 'tabs' }, ['base', ...Object.keys(UNITS)].map(k => h('button', { type: 'button', class: 'btn', 'data-k': k, 'aria-pressed': String(v.kind === k), onclick: () => { v.kind = k; keep(); draw(); } }, t('u_' + (k === 'base' ? 'base' : k))))), v.kind === 'base' ? bases() : units())); const f = app.querySelector('.duo input'); f.focus(); f.select();
}
if (v.kind !== 'base' && !UNITS[v.kind]) v.kind = 'base'; paint(s); draw(); onSystemMode(() => { paint(s); draw(); });
