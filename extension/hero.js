// Clock, search box and the two weather cards at the top of the start page
import { t, getLang } from './lib/i18n.js';
import { save, h } from './lib/ui.js';
import { engine, searchUrl } from './lib/search.js';
import { alerts, air, OFFICE } from './lib/alerts.js';
import { CITIES, findCity, forecast, degrees, kind, picture } from './lib/weather.js';
let timer, again, cards = [];
function clock() {
  const time = h('time', { class: 'clock' }), date = h('div', { class: 'date' }), tick = () => { const n = new Date(); time.textContent = n.toLocaleTimeString('de-DE', { timeZone: 'Europe/Berlin' }); time.dateTime = n.toISOString();
    date.textContent = `${n.toLocaleDateString(getLang(), { timeZone: 'Europe/Berlin', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${t('de')}`;
    for (const e of document.querySelectorAll('.there[data-tz]')) e.textContent = t('w_local', { time: n.toLocaleTimeString(getLang(), { timeZone: e.dataset.tz, hour: '2-digit', minute: '2-digit' }) }); };
  clearInterval(timer); tick(); timer = setInterval(tick, 1000); clock.tick = tick; return h('div', { class: 'now-de' }, time, date);
}
function weather(s, land, redraw) {
  const body = h('div', { class: 'wbody' }), lamp = h('div', { class: 'lamp', 'aria-live': 'polite' }), lung = h('div', { class: 'lung' }), there = h('small', { class: 'there' }, '\u00a0'), city = s.city[land], f = s.unit === 'f';
  const paint = r => { there.dataset.tz = r.tz; clock.tick?.();
    const k = kind(r.now.code), day = d => new Date(d + 'T12:00Z').toLocaleDateString(getLang(), { weekday: 'short', timeZone: 'UTC' });
    body.replaceChildren(h('div', { class: 'wnow' }, picture(k, r.now.day), h('b', {}, degrees(r.now.t, f)), h('span', {}, t('x_' + k), r.stale && h('small', {}, `${t('old')} ${new Date(r.at).toLocaleString(getLang(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`))),
      h('ol', { class: 'wdays' }, r.days.map((d, i) => { const p = picture(kind(d.code)); return h('li', { title: t('x_' + kind(d.code)) }, h('span', {}, i ? day(d.date) : t('today')), p, h('b', {}, degrees(d.max, f)), h('i', {}, degrees(d.min, f)), h('small', { title: t('rain') }, d.rain == null ? '' : d.rain + ' %')); }))); };
  const load = force => { if (!body.firstChild || force) body.replaceChildren(h('div', { class: 'sk' })); forecast(land, city, force).then(paint, () => body.replaceChildren(h('p', { class: 'msg' }, t('offline'), h('br'), h('button', { type: 'button', class: 'btn', onclick: () => load(true) }, t('retry'))))); }; load(false);
  // official warnings: an answer that failed is never shown as "no warnings"
  const when = n => n && new Date(n).toLocaleString(getLang(), { timeZone: there.dataset.tz || undefined, ...(Math.abs(n - Date.now()) > 5 * 864e5 ? { day: 'numeric', month: 'short' } : { weekday: 'short' }), hour: '2-digit', minute: '2-digit' }), at = n => new Date(n).toLocaleTimeString(getLang(), { hour: '2-digit', minute: '2-digit' });
  const warn = async force => { let r; try { r = await alerts(land, city, getLang(), force); } catch { lamp.replaceChildren(h('p', { class: 'unsure' }, t('a_fail'), ' ', h('a', { href: OFFICE[land][1], rel: 'noreferrer' }, OFFICE[land][0]))); return; }
    const was = new Set([...lamp.querySelectorAll('details[open]')].map(x => x.dataset.id));
    lamp.replaceChildren(...r.list.map(a => h('details', { class: 'al ' + a.level, 'data-id': a.id, open: was.has(a.id) }, h('summary', {}, h('b', {}, a.event), h('small', {}, a.start > Date.now() ? t('a_from', { t: when(a.start) }) : '', a.end ? ' ' + t('a_until', { t: when(a.end) }) : '')), h('p', {}, a.text), a.todo && h('p', { class: 'todo' }, a.todo), h('p', { class: 'dim' }, t('a_by') + ' ', h('a', { href: OFFICE[land][1], rel: 'noreferrer' }, OFFICE[land][0])))), ...(r.stale ? [h('p', { class: 'unsure' }, t('a_old', { t: at(r.at) }))] : r.list.length ? [] : [h('p', { class: 'calm' }, t('a_none'))])); };
  const breathe = async force => { let r; try { r = await air(land, city, force); } catch { lung.replaceChildren(h('span', { class: 'dim' }, t('l_fail'))); return; } const n = x => x == null ? '–' : Math.round(x) + ' µg/m³';
    lung.replaceChildren(h('details', {}, h('summary', { title: t('l_more') }, h('i', { class: 'aq q' + r.step }), h('span', {}, t('l_air') + ': '), h('b', {}, t(`l_${land}${r.step}`)), h('small', {}, `${r.v} · ${t('l_index_' + land)}`)), h('p', { class: 'dim' }, `${t('l_pm25')} ${n(r.pm25)} · ${t('l_pm10')} ${n(r.pm10)} · ${t('l_no2')} ${n(r.no2)} · ${t('l_o3')} ${n(r.o3)}`, r.stale && h('span', { class: 'unsure' }, ` ${t('old')} ${at(r.at)}`)))); };
  warn(false); breathe(false); cards.push(() => { load(false); warn(false); breathe(false); });
  // city list with search: the big cities at once, everything else from the place index
  const input = h('input', { type: 'search', class: 'txt', placeholder: t('w_find'), 'aria-label': t('w_find'), autocomplete: 'off', spellcheck: 'false' }), list = h('ul', { class: 'clist' }); let wait, ask = 0;
  const choose = async c => { s.city = { ...s.city, [land]: c.slice(0, 3) }; await save(s); redraw(); };
  const show = (l, note) => list.replaceChildren(...l.map(c => h('li', {}, h('button', { type: 'button', 'aria-current': c[1] === city[1] && c[2] === city[2] ? 'true' : null, onclick: () => choose(c) }, c[0], c[3] && h('small', {}, c[3])))), ...(note ? [h('li', { class: 'dim' }, note)] : []));
  const fold = x => x.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss');
  input.oninput = () => { const q = input.value.trim(), n = ++ask, near = CITIES[land].filter(c => fold(c[0]).includes(fold(q))); clearTimeout(wait); show(near, q.length > 2 ? '…' : '');
    if (q.length > 2) wait = setTimeout(async () => { let more = []; try { more = await findCity(q, land, getLang()); } catch { /* big cities still work */ } if (n !== ask) return; const all = [...near, ...more.filter(m => !near.some(c => Math.abs(c[1] - m[1]) < .1 && Math.abs(c[2] - m[2]) < .1))]; show(all, all.length ? '' : t('w_none')); }, 350); };
  input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); list.querySelector('button')?.click(); } if (e.key === 'ArrowDown') { e.preventDefault(); list.querySelector('button')?.focus(); } };
  list.onkeydown = e => { const li = e.target.closest('li'), to = e.key === 'ArrowDown' ? li?.nextElementSibling : e.key === 'ArrowUp' ? li?.previousElementSibling : null; if (to) { e.preventDefault(); to.querySelector('button')?.focus(); } };
  const drop = h('div', { class: 'drop' }, input, list); drop.hidden = true;
  const btn = h('button', { type: 'button', class: 'city', 'aria-expanded': 'false', title: t('w_choose'), onclick: () => { drop.hidden = !drop.hidden; btn.setAttribute('aria-expanded', String(!drop.hidden)); if (!drop.hidden) { input.value = ''; show(CITIES[land]); input.focus(); } } }, city[0]);
  return h('section', { class: 'weather ' + land, 'aria-label': `${t('w_title')} ${t(land)}` }, h('header', {}, h('div', { class: 'menu' }, btn, drop), h('span', { class: 'land' }, t(land)),
    h('button', { type: 'button', class: 'unit', title: t('w_unit'), 'aria-label': t('w_unit'), onclick: async () => { s.unit = f ? 'c' : 'f'; await save(s); redraw(); } }, f ? '°F' : '°C')), there, lamp, body, lung);
}
export function hero(s) {
  const box = h('section', { class: 'hero' });
  const redraw = land => { cards = []; clearInterval(again); again = setInterval(() => { if (!document.hidden) cards.forEach(f => f()); }, 5 * 60e3); const q = box.querySelector('.find input')?.value; box.replaceChildren(...parts()); if (q) box.querySelector('.find input').value = q; };
  const parts = () => { const inp = h('input', { type: 'search', name: 'q', placeholder: t('searchWith', { e: engine(s)[0] }), 'aria-label': t('searchWith', { e: engine(s)[0] }), autocomplete: 'off', autofocus: true, spellcheck: 'true' });
    return [weather(s, 'us', redraw), h('div', { class: 'mid' }, clock(), h('form', { class: 'find', role: 'search', onsubmit: e => { e.preventDefault(); if (inp.value.trim()) location.href = searchUrl(s, inp.value); } }, inp, h('button', { class: 'go' }, t('searchBtn')))), weather(s, 'de', redraw),
      h('div', { class: 'credit' }, h('a', { href: 'https://open-meteo.com/', rel: 'noreferrer' }, t('w_credit')), ' · ', h('a', { href: 'https://brightsky.dev/', rel: 'noreferrer' }, t('a_credit')))]; };
  redraw(); return box;
}
