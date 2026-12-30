import { t, getLang } from './lib/i18n.js';
import { load, h, onSystemMode } from './lib/ui.js';
import { topbar, paint } from './lib/top.js';
const s = await load(), app = document.getElementById('app'), EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }, o = { type: 'image/jpeg', q: 85, side: 0 }; let files = [], run = 0;
const size = b => b < 1e6 ? Math.max(1, Math.round(b / 1e3)) + ' kB' : (b / 1e6).toLocaleString(getLang(), { maximumFractionDigits: 1 }) + ' MB';
async function open(f) {
  if (f.type !== 'image/svg+xml') return createImageBitmap(f);
  const im = new Image(), u = URL.createObjectURL(f); try { im.src = u; await im.decode(); const k = Math.max(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight, 1)); return await createImageBitmap(im, { resizeWidth: Math.round(im.naturalWidth * k), resizeHeight: Math.round(im.naturalHeight * k), resizeQuality: 'high' }); } finally { URL.revokeObjectURL(u); }
}
async function work(x) {
  const b = await open(x.f), k = o.side ? Math.min(1, o.side / Math.max(b.width, b.height)) : 1, w = Math.max(1, Math.round(b.width * k)), hh = Math.max(1, Math.round(b.height * k)), c = new OffscreenCanvas(w, hh), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  if (o.type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, w, hh); } g.drawImage(b, 0, 0, w, hh); b.close(); const blob = await c.convertToBlob({ type: o.type, quality: o.q / 100 }); if (blob.type !== o.type) throw new Error('type');
  return { blob, w, h: hh, name: x.f.name.replace(/\.[^.]+$/, '') + '.' + EXT[o.type] };
}
function draw(openMenu) {
  topbar(s, draw, openMenu); document.title = t('t_image') + ' – SlaxxNet'; const list = h('div', { class: 'imgs' }), all = h('div', { class: 'acts' }), pickr = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: e => add(e.target.files) });
  const add = l => { files.push(...[...l].filter(f => f.type.startsWith('image/')).map(f => ({ f }))); go(); }, save = x => { const a = h('a', { href: x.url, download: x.r.name }); a.click(); };
  const paintList = () => { list.replaceChildren(...files.map(x => h('div', { class: 'tab' }, x.url ? h('img', { src: x.url, alt: '' }) : h('i', { class: 'ph' }), h('div', {}, h('b', {}, x.r?.name || x.f.name), h('small', {}, x.bad ? t('n_imgBad') : x.r ? `${size(x.f.size)} → ${size(x.r.blob.size)} · ${x.r.w} × ${x.r.h} px` : t('n_working'))), x.r && h('button', { type: 'button', class: 'btn', onclick: () => save(x) }, t('h_save')), h('button', { type: 'button', class: 'btn', 'aria-label': t('d_remove') + ' ' + x.f.name, onclick: () => { files = files.filter(y => y !== x); paintList(); } }, '✕'))));
    const done = files.filter(x => x.r); all.replaceChildren(...(done.length > 1 ? [h('button', { type: 'button', class: 'btn main', id: 'all', onclick: async () => { for (const x of done) { save(x); await new Promise(r => setTimeout(r, 300)); } } }, t('n_saveAll', { n: done.length }))] : [])); };
  const go = async () => { const n = ++run; for (const x of files) { if (x.url) URL.revokeObjectURL(x.url); x.r = x.url = null; x.bad = false; } paintList(); for (const x of [...files]) { let r = null; try { r = await work(x); } catch { /* shown in the list */ } if (n !== run) return; if (r) { x.r = r; x.url = URL.createObjectURL(r.blob); } else x.bad = true; paintList(); } };
  const zone = h('button', { type: 'button', class: 'zone', onclick: () => pickr.click() }, h('b', {}, t('n_drop')), h('small', {}, 'PNG, JPG, WebP, AVIF, GIF, SVG, BMP, ICO')); app.ondragover = e => { e.preventDefault(); zone.classList.add('on'); }; app.ondragleave = () => zone.classList.remove('on'); app.ondrop = e => { e.preventDefault(); zone.classList.remove('on'); add(e.dataTransfer.files); };
  const qv = h('output', {}, o.q + ' %'), q = h('label', { class: 'f' }, h('span', {}, t('n_quality') + ' ', qv), h('input', { type: 'range', min: '20', max: '100', value: String(o.q), oninput: e => { o.q = +e.target.value; qv.textContent = o.q + ' %'; }, onchange: go })); q.hidden = o.type === 'image/png';
  const sel = (n, k, opts, f) => h('label', { class: 'f' }, n, h('select', { id: 'o_' + k, onchange: e => { o[k] = f(e.target.value); q.hidden = o.type === 'image/png'; go(); } }, opts.map(([a, b]) => h('option', { value: String(a), selected: a === o[k] }, b))));
  app.replaceChildren(h('div', { class: 'page' }, h('h1', {}, t('t_image')), h('p', { class: 'lead' }, t('n_imgIntro')), h('section', { class: 'card' }, h('div', { class: 'fields' }, sel(t('n_format'), 'type', [['image/jpeg', 'JPG'], ['image/png', 'PNG'], ['image/webp', 'WebP']], String), sel(t('n_side'), 'side', [[0, t('d_original')], ...[3840, 2560, 1920, 1280, 1024, 800, 640, 320].map(x => [x, x + ' px'])], Number), q), zone, pickr, list, all), h('p', { class: 'note' }, t('n_imgNote')))); paintList();
}
document.addEventListener('paste', e => { const l = [...e.clipboardData.files].filter(f => f.type.startsWith('image/')); if (l.length) app.ondrop({ preventDefault() {}, dataTransfer: { files: l } }); });
paint(s); draw(); onSystemMode(() => { paint(s); draw(); });
