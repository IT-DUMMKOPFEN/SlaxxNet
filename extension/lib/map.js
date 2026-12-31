// World map without any map service: drawn from bundled outlines, so nobody learns which route you look at
import { WORLD } from './world.js';
const NS = 'http://www.w3.org/2000/svg', K = 20, R = Math.PI / 180, el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
const xy = (lon, lat) => [lon * K, -Math.log(Math.tan(Math.PI / 4 + Math.max(-80, Math.min(83, lat)) * R / 2)) / R * K];
// shortest way on the globe; longitudes run on past 180 so that lines over the Pacific do not jump
export function arc(a, b, from = a.lon) {
  const v = p => [Math.cos(p.lat * R) * Math.cos(p.lon * R), Math.cos(p.lat * R) * Math.sin(p.lon * R), Math.sin(p.lat * R)], A = v(a), B = v(b), w = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))), n = Math.max(2, Math.ceil(w / R / 2)), out = []; let last = from;
  for (let i = 0; i <= n; i++) { const t = i / n, s = w < 1e-6 ? [1 - t, t] : [Math.sin((1 - t) * w) / Math.sin(w), Math.sin(t * w) / Math.sin(w)], p = A.map((x, k) => x * s[0] + B[k] * s[1]); let lon = Math.atan2(p[1], p[0]) / R; while (lon - last > 180) lon -= 360; while (lon - last < -180) lon += 360; last = lon; out.push([lon, Math.atan2(p[2], Math.hypot(p[0], p[1])) / R]); } return out;
}
export const km = (a, b) => 6371 * Math.acos(Math.max(-1, Math.min(1, Math.sin(a.lat * R) * Math.sin(b.lat * R) + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.cos((a.lon - b.lon) * R))));
// trips: [{ id, legs: [[point, …], …] }], point = { code, city, lat, lon, note }
export function flightMap({ label, plus, minus, fit, pick }) {
  const box = document.createElement('div'), svg = el('svg', { role: 'img', 'aria-label': label }), land = el('g', { class: 'land' }), dim = el('g', { class: 'ways' }), hot = el('g', { class: 'way' }), dots = el('g', { class: 'dots' }); box.className = 'map'; let view = [-3600, -1800, 7200, 3600], home = view, marks = [];
  const shape = el('path', { d: WORLD, id: 'land' }); land.append(shape); for (const o of [-7200, 7200]) land.append(el('path', { d: WORLD, transform: `translate(${o} 0)` })); svg.append(land, dim, hot, dots);
  const show = v => { const r = svg.clientWidth / (svg.clientHeight || 1) || 2; let [x, y, w, hh] = v; const cx = x + w / 2, cy = y + hh / 2; w = Math.max(60, Math.min(9000, Math.max(w, hh * r))); hh = w / r; view = [cx - w / 2, cy - hh / 2, w, hh]; svg.setAttribute('viewBox', view.join(' ')); const u = w / (svg.clientWidth || 800);
    for (const m of marks) { m.dot.setAttribute('r', (m.end ? 6 : 5) * u); m.text.setAttribute('font-size', 13 * u); m.text.setAttribute('x', m.x + 9 * u); m.text.setAttribute('y', m.y + (m.low ? 17 : -7) * u); m.text.setAttribute('stroke-width', 3.5 * u); } };
  const zoom = (f, px = .5, py = .5) => { const [x, y, w, hh] = view, W = Math.max(60, Math.min(9000, w * f)), g = W / w; view = [x + w * px * (1 - g), y + hh * py * (1 - g), w * g, hh * g]; show(view); };
  const d = pts => 'M' + pts.map(p => xy(...p).map(n => n.toFixed(1)).join(' ')).join('L');
  function line(leg) { let from = leg[0].lon; const parts = [], at = [{ ...leg[0], lon: from }]; for (let i = 1; i < leg.length; i++) { const p = arc(leg[i - 1], leg[i], from); from = p.at(-1)[0]; parts.push(p); at.push({ ...leg[i], lon: from }); } return { parts, at }; }
  function draw(trips, id) {
    dim.replaceChildren(); hot.replaceChildren(); dots.replaceChildren(); marks = []; const seen = new Set(), all = [];
    for (const t of trips) for (const l of t.legs) { const k = l.map(p => p.code).join('-'); if (seen.has(k) || l.length < 2) continue; seen.add(k); const p = el('path', { d: line(l).parts.map(d).join('') }); const ti = el('title'); ti.textContent = l.map(x => x.code).join(' → '); p.append(ti); p.addEventListener('click', () => pick?.(t.id)); dim.append(p); }
    const t = trips.find(x => x.id === id), codes = new Map();
    t?.legs.forEach((l, i) => { const w = line(l); w.parts.forEach(p => { hot.append(el('path', { d: d(p), class: i ? 'back' : 'out' })); all.push(...p); }); w.at.forEach((p, k) => { const o = codes.get(p.code) || { ...p, notes: [], end: false }; if (p.note) o.notes.push(p.note); o.end ||= k === 0 || k === w.at.length - 1; codes.set(p.code, o); }); });
    for (const p of codes.values()) { const [x, y] = xy(p.lon, p.lat), g = el('g'), dot = el('circle', { cx: x, cy: y, class: p.end ? 'end' : 'stop' }), text = el('text', { x, y }); text.textContent = p.mute ? '' : `${p.code} ${p.city || ''}${p.notes.length ? ' · ' + p.notes.join(' / ') : ''}`; g.append(dot, text); dots.append(g); marks.push({ dot, text, x, y, end: p.end, low: marks.some(m => Math.abs(m.x - x) < 300 && Math.abs(m.y - y) < 60) }); }
    if (all.length) { const q = all.map(p => xy(...p)), X = q.map(p => p[0]), Y = q.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), m = Math.max(40, (x1 - x0) * .14, (y1 - y0) * .16); home = [x0 - m, y0 - m, x1 - x0 + 2.6 * m, y1 - y0 + 2 * m]; } show(home);
  }
  svg.addEventListener('wheel', e => { e.preventDefault(); const r = svg.getBoundingClientRect(); zoom(e.deltaY > 0 ? 1.2 : 1 / 1.2, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }, { passive: false });
  let grab = null; svg.addEventListener('pointerdown', e => { grab = [e.clientX, e.clientY, ...view, false]; }); svg.addEventListener('pointermove', e => { if (!grab) return; const dx = e.clientX - grab[0], dy = e.clientY - grab[1]; if (!grab[6] && Math.hypot(dx, dy) > 4) { grab[6] = true; svg.setPointerCapture(e.pointerId); } if (grab[6]) { const u = grab[4] / svg.clientWidth; show([grab[2] - dx * u, grab[3] - dy * u, grab[4], grab[5]]); } }); for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, () => { grab = null; });
  const b = (txt, name, f) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'btn'; x.textContent = txt; x.title = name; x.setAttribute('aria-label', name); x.onclick = f; return x; }, tools = document.createElement('div'); tools.className = 'maptools'; tools.append(b('+', plus, () => zoom(1 / 1.5)), b('−', minus, () => zoom(1.5)), b('⤢', fit, () => show(home))); box.append(svg, tools); new ResizeObserver(() => show(view)).observe(svg);
  return { box, draw };
}
