import { t } from './lib/i18n.js';
import { load, h, onSystemMode } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
import { make, svgText, draw as picture } from './lib/qr.js';
const s = await load(), app = document.getElementById('app'), v = { kind: 'text', text: '', ssid: '', pass: '', safe: 'WPA', hidden: false }, esc = x => x.replace(/([\\;,":])/g, '\\$1');
const content = () => v.kind === 'text' ? v.text : v.ssid ? `WIFI:T:${v.safe};S:${esc(v.ssid)};${v.safe === 'nopass' ? '' : `P:${esc(v.pass)};`}${v.hidden ? 'H:true;' : ''};` : '';
function draw(open) {
  topbar(s, draw, open); document.title = t('t_qr') + ' – SlaxxNet'; const out = h('div', { class: 'qrbox', 'aria-live': 'polite' });
  const save = (blob, name) => { const a = h('a', { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  const show = () => { const c = content(); if (!c) return out.replaceChildren(h('p', { class: 'dim' }, t('n_qrEmpty'))); let q; try { q = make(c); } catch { try { q = make(c, 'L'); } catch { return out.replaceChildren(h('p', { class: 'warnp' }, t('n_qrLong'))); } }
    const svg = new Blob([svgText(q)], { type: 'image/svg+xml' });
    const png = async () => { const im = new Image(), k = Math.max(8, Math.ceil(1000 / q.n)) * q.n; im.src = URL.createObjectURL(svg); im.width = im.height = k; await im.decode(); const cv = h('canvas'); cv.width = cv.height = k; cv.getContext('2d').drawImage(im, 0, 0, k, k); save(await new Promise(r => cv.toBlob(r)), 'SlaxxNet_QR.png'); };
    const pic = picture(q); pic.setAttribute('aria-label', t('t_qr')); out.replaceChildren(pic, h('div', { class: 'acts' }, h('button', { type: 'button', class: 'btn main', id: 'png', onclick: png }, t('n_savePng')), h('button', { type: 'button', class: 'btn', onclick: () => save(svg, 'SlaxxNet_QR.svg') }, t('n_saveSvg')))); };
  const field = (k, n, o = {}) => h('label', { class: 'f' }, n, h('input', { class: 'txt', type: 'text', value: v[k], autocomplete: 'off', spellcheck: 'false', oninput: e => { v[k] = e.target.value; show(); }, ...o }));
  const area = h('textarea', { class: 'txt area', rows: '4', 'aria-label': t('n_qrText'), placeholder: t('n_qrPh'), autofocus: true, oninput: e => { v.text = e.target.value; show(); } }); area.value = v.text;
  const body = v.kind === 'text' ? [area] : [h('div', { class: 'fields' }, field('ssid', t('n_ssid')), v.safe !== 'nopass' && field('pass', t('n_pass')), h('label', { class: 'f' }, t('n_safe'), h('select', { onchange: e => { v.safe = e.target.value; draw(); } }, [['WPA', 'WPA / WPA2 / WPA3'], ['WEP', 'WEP'], ['nopass', t('n_open0')]].map(([a, b]) => h('option', { value: a, selected: a === v.safe }, b))))), h('div', { class: 'cks' }, h('label', { class: 'ck' }, h('input', { type: 'checkbox', checked: v.hidden, onchange: e => { v.hidden = e.target.checked; show(); } }), t('n_hidden')))];
  app.replaceChildren(h('div', { class: 'page' }, h('h1', {}, t('t_qr')), h('p', { class: 'lead' }, t('n_qrIntro')), h('div', { class: 'duo' }, h('section', { class: 'card' }, h('div', { class: 'tabs' }, [['text', t('n_qrText')], ['wifi', t('n_wifi')]].map(([k, n]) => h('button', { type: 'button', class: 'btn', 'aria-pressed': String(v.kind === k), onclick: () => { v.kind = k; draw(); } }, n))), body), h('section', { class: 'card' }, out)))); show(); if (v.kind === 'text') area.focus();
}
paint(s); draw(); onSystemMode(() => { paint(s); draw(); });
