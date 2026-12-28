import { t, getLang } from './lib/i18n.js';
import { load, save, h, onSystemMode } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { calc, plain } from './lib/calc.js';
const s = await load(), app = document.getElementById('app'), FIAT = new Set(Intl.supportedValuesOf('currency')), TOP = ['EUR', 'USD', 'GBP', 'CHF', 'JPY', 'CAD', 'AUD', 'DKK', 'SEK', 'NOK', 'PLN', 'CZK', 'TRY', 'CNY']; let r, amount = '100', failed = false;
async function rates(force) {
  const old = (await chrome.storage.local.get('rates')).rates; if (old && !force && Date.now() - old.at < 3 * 3600e3) { r = old; return; }
  try { const q = await fetch('https://api.frankfurter.dev/v2/rates', { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(9000) }); if (!q.ok) throw new Error(q.status);
    const l = (await q.json()).filter(x => x.base === 'EUR' && FIAT.has(x.quote) && x.rate > 0), v = { EUR: 1 }, d = {}; if (l.length < 10) throw new Error('empty'); for (const x of l) { v[x.quote] = x.rate; d[x.quote] = x.date; } r = { at: Date.now(), v, d }; failed = false; await chrome.storage.local.set({ rates: r });
  } catch { r = old; failed = true; }
}
function draw(open) {
  topbar(s, draw, open); document.title = t('t_currency') + ' – SlaxxNet'; const L = getLang();
  const again = h('button', { type: 'button', class: 'btn', onclick: async () => { await rates(true); draw(); } }, t('m_refresh'));
  if (!r) return app.replaceChildren(h('div', { class: 'page' }, h('h1', {}, t('t_currency')), h('section', { class: 'card' }, h('p', {}, t('offline')), again)));
  const names = new Intl.DisplayNames(L, { type: 'currency' }), all = Object.keys(r.v).sort(), [a, b] = s.pair.map((x, i) => r.v[x] ? x : ['EUR', 'USD'][i]);
  const money = (n, c) => n.toLocaleString(L, { style: 'currency', currency: c, currencyDisplay: 'code', maximumFractionDigits: n && Math.abs(n) < 1 ? 5 : 2, minimumFractionDigits: Math.abs(n) < 1 ? 2 : undefined }).replace(/\u00a0/g, ' '), conv = (n, x, y) => n / r.v[x] * r.v[y], opt = (c, cur) => h('option', { value: c, selected: c === cur }, `${c} – ${names.of(c)}`);
  const pick = (cur, i) => h('select', { 'aria-label': t(i ? 'm_to' : 'm_from'), onchange: async e => { s.pair = i ? [a, e.target.value] : [e.target.value, b]; await save(s); draw(); } }, h('optgroup', { label: t('m_common') }, TOP.filter(c => r.v[c]).map(c => opt(c, cur))), h('optgroup', { label: t('m_all') }, all.filter(c => !TOP.includes(c)).map(c => opt(c, cur))));
  const inp = h('input', { class: 'screen', inputmode: 'decimal', value: amount, 'aria-label': t('m_amount'), autocomplete: 'off', autofocus: true }), out = h('output', { class: 'big' }), rows = h('tbody');
  const go = () => { amount = inp.value; let n; try { n = calc(amount || '0'); } catch { out.textContent = '–'; return; } out.textContent = money(conv(n, a, b), b); rows.replaceChildren(...TOP.filter(c => c !== a && r.v[c]).map(c => h('tr', {}, h('td', {}, h('b', {}, c), ' ', names.of(c)), h('td', {}, money(conv(n, a, c), c))))); }; inp.oninput = go; go();
  const dates = [r.d[a], r.d[b]].filter(Boolean).sort(), date = dates[0] ? new Date(dates[0] + 'T12:00Z').toLocaleDateString(L, { dateStyle: 'medium', timeZone: 'UTC' }) : '–';
  app.replaceChildren(h('div', { class: 'page' }, h('h1', {}, t('t_currency')), h('p', { class: 'lead' }, t('m_intro')), h('div', { class: 'duo' }, h('section', { class: 'card' }, inp, h('div', { class: 'pair' }, pick(a, 0), h('button', { type: 'button', class: 'btn', id: 'swap', 'aria-label': t('m_swap'), title: t('m_swap'), onclick: async () => { s.pair = [b, a]; await save(s); draw(); } }, '⇄'), pick(b, 1)), out,
    h('p', { class: 'dim' }, `1 ${a} = ${conv(1, a, b).toLocaleString(L, { maximumSignificantDigits: 6 })} ${b} · ${t('m_date', { date })}`), failed && h('p', { class: 'warnp' }, t('m_old')), again, h('p', { class: 'dim' }, t('m_note'), ' ', h('a', { href: 'https://frankfurter.dev/', rel: 'noreferrer' }, 'frankfurter.dev'))),
    h('section', { class: 'card' }, h('h2', {}, t('m_table')), h('table', { class: 'rates' }, rows))))); inp.select();
}
paint(s); await rates(false); draw(); onSystemMode(() => { paint(s); draw(); });
