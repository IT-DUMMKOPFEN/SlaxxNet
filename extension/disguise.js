import { t, getLang } from './lib/i18n.js';
import { load, h, onSystemMode } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { OPT, KEYS, mismatch } from './lib/options.js';
import { read, change, randomise, reloadTabs, FIXED, listed } from './lib/disguise.js';
const s = await load(), app = document.getElementById('app'); let d = await read(), said = '';
const gl = document.createElement('canvas').getContext('webgl'), N = navigator; gl?.getExtension('WEBGL_debug_renderer_info');
const label = (k, o) => { if (o.name) return o.name; const [l, r] = o.id.split('-'); return `${new Intl.DisplayNames(getLang(), { type: 'language' }).of(l)} (${new Intl.DisplayNames(getLang(), { type: 'region' }).of(r)})`; };
const real = { os: N.userAgentData?.platform, browser: 'Helium (Chrome)', screen: `${screen.width} × ${screen.height}`, lang: N.language, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, gpu: gl?.getParameter(37446)?.replace(/^ANGLE \(|\)$/g, '').slice(0, 60), cores: N.hardwareConcurrency, mem: N.deviceMemory && N.deviceMemory + ' GB' };
async function set(p, msg = 'd_saved') { d = { ...d, ...p }; said = msg; await change(d); draw(); }
function field(k) {
  const v = d.values[k] || '', opt = o => h('option', { value: o.id, selected: o.id === v }, label(k, o)), fits = o => !d.values.os || !o.os || o.os.includes(d.values.os), good = OPT[k].filter(fits), rest = OPT[k].filter(o => !fits(o));
  return h('label', { class: 'f' }, t('o_' + k), h('select', { 'data-key': k, onchange: e => { const values = { ...d.values, [k]: e.target.value }; set({ values, on: KEYS.some(x => values[x]) }); } },
    h('option', { value: '', selected: !v }, `${t('d_original')} (${real[k] ?? '–'})`), rest.length ? [h('optgroup', { label: t('fitting') }, good.map(opt)), h('optgroup', { label: t('others') }, rest.map(opt))] : good.map(opt)));
}
function add(e) { e.preventDefault(); const f = e.target.elements.host; let x = ''; try { x = new URL(/^https?:/.test(f.value) ? f.value : 'https://' + f.value.trim()).hostname.replace(/^www\./, ''); } catch { /* below */ }
  if (!/^([a-z0-9-]+\.)+[a-z0-9-]{2,}$/.test(x)) { f.setCustomValidity(t('d_bad')); f.reportValidity(); f.oninput = () => f.setCustomValidity(''); return; } set({ except: listed(x, [...FIXED, ...d.except]) ? d.except : [...d.except, x] }); }
function draw(open) {
  topbar(s, draw, open); document.title = t('t_disguise') + ' – SlaxxNet';
  const any = KEYS.some(k => d.values[k]), warn = any ? mismatch(d.values) : [], ck = (k, a, b) => h('label', { class: 'ck' }, h('input', { type: 'checkbox', checked: d[k], onchange: e => set({ [k]: e.target.checked }) }), h('span', {}, a, b && h('small', {}, b)));
  app.replaceChildren(h('div', { class: 'page' }, h('h1', {}, t('t_disguise')), h('p', { class: 'lead' }, t('d_intro')),
    h('section', { class: 'card id' }, h('div', {}, h('h2', { class: d.on && any ? 'good' : '' }, t(d.on && any ? 'd_on' : 'd_off')), h('p', { role: 'status' }, said && t(said))),
      h('div', { class: 'acts' }, h('button', { type: 'button', class: 'btn main', id: 'dice', onclick: () => set({ on: true, values: randomise(d.values, d.mixPlace) }) }, t('d_random')), h('button', { type: 'button', class: 'btn', id: 'restore', disabled: !any, onclick: () => set({ on: false, values: {}, everyStart: false }, 'd_restored') }, t('d_restore')),
        any && h('button', { type: 'button', class: 'btn', onclick: () => set({ on: !d.on }) }, t(d.on ? 'd_switchOff' : 'd_switchOn')), h('button', { type: 'button', class: 'btn', onclick: reloadTabs }, t('d_reload')), h('a', { class: 'btn', href: 'who.html' }, t('t_who')))),
    h('section', { class: 'card' }, h('div', { class: 'fields' }, KEYS.map(field)), any && h('ul', { class: 'warn' }, warn.length ? warn.map(w => h('li', {}, t(w))) : h('li', { class: 'good' }, t('d_fits'))), h('div', { class: 'cks' }, ck('mixPlace', t('d_place'), t('d_placeText')), ck('everyStart', t('d_every')))),
    h('div', { class: 'cards two' }, h('section', { class: 'card' }, h('h2', {}, t('d_except')), h('p', { class: 'dim' }, t('d_exceptText')), h('form', { class: 'add', onsubmit: add }, h('input', { name: 'host', class: 'txt', placeholder: t('d_addPh'), 'aria-label': t('d_except'), autocomplete: 'off', spellcheck: 'false' }), h('button', { class: 'btn main' }, t('d_add'))),
      h('ul', { class: 'tags' }, d.except.map(x => h('li', {}, x, h('button', { type: 'button', 'aria-label': `${x} ${t('d_remove')}`, title: t('d_remove'), onclick: () => set({ except: d.except.filter(y => y !== x) }) }, '×')))), h('details', {}, h('summary', {}, t('d_fixed', { n: FIXED.length })), h('p', { class: 'dim' }, FIXED.join(', ')))),
    h('section', { class: 'card' }, h('h2', {}, t('d_limits')), h('p', {}, t('d_limitsText'))))));
}
paint(s); draw(); onSystemMode(() => { paint(s); draw(); });
