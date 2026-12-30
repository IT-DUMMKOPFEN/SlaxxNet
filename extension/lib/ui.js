import { setLang } from './i18n.js';
export { DEFAULTS, load, save } from './ui-settings.js';
// hue/sat recolour the galaxy; accent colours are listed for night and day
export const THEMES = {
  slaxx:   { name: 'Slaxx Blue',   n: '#5aa6ff', d: '#1f5fc4', base: '#0c2149', hue: 0,    sat: 1 },
  nebula:  { name: 'Nebula',       n: '#b99aff', d: '#6a3fd0', base: '#1f1547', hue: 45,   sat: 1.05 },
  magenta: { name: 'Magenta',      n: '#ff8ad6', d: '#b3207f', base: '#3a1038', hue: 100,  sat: 1.1 },
  mars:    { name: 'Mars',         n: '#ff9a7a', d: '#b53a1c', base: '#3a1712', hue: 150,  sat: 1 },
  sun:     { name: 'Supernova',    n: '#ffcf5c', d: '#8a5a00', base: '#33240a', hue: 190,  sat: 1 },
  aurora:  { name: 'Aurora',       n: '#6fe3a8', d: '#0f7a4c', base: '#0b2f24', hue: -70,  sat: 0.95 },
  lagoon:  { name: 'Lagoon',       n: '#5fdcea', d: '#0b7285', base: '#0a2c38', hue: -28,  sat: 1 },
  c64:     { name: 'C64',          n: '#a59be8', d: '#483aaa', base: '#352879', hue: 28,   sat: 0.8 },
  amiga:   { name: 'Workbench',    n: '#ffa94d', d: '#a84f00', base: '#0a3f86', hue: -6,   sat: 1.2 },
  amber:   { name: 'Amber CRT',    n: '#ffb000', d: '#8f5c00', base: '#1f1400', hue: 185,  sat: 1.3 },
  green:   { name: 'Green CRT',    n: '#4dff88', d: '#0b7a33', base: '#04200e', hue: -80,  sat: 1.3 },
  graphite:{ name: 'Graphite',     n: '#d5dbe4', d: '#3d4757', base: '#1b1f26', hue: 0,    sat: 0 },
};
const dark = matchMedia('(prefers-color-scheme: dark)');
export function apply(s) {
  setLang(s.lang);
  const night = s.mode === 'night' || (s.mode === 'auto' && dark.matches);
  const th = THEMES[s.theme] || THEMES.slaxx, r = document.documentElement;
  r.dataset.mode = night ? 'night' : 'day'; r.dataset.bg = s.bg;
  r.style.setProperty('--accent', night ? th.n : th.d);
  r.style.setProperty('--base', th.base);
  r.style.setProperty('--hue', th.hue + 'deg'); r.style.setProperty('--sat', th.sat);
  return night;
}
export const onSystemMode = fn => dark.addEventListener('change', fn);
// tiny DOM helper: strings always become text nodes, never HTML
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k in e && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter(x => x != null && x !== false));
  return e;
}
// like replaceChildren, but leaves out what is false or missing
export const put = (e, ...kids) => e.replaceChildren(...kids.flat().filter(x => x != null && x !== false));
export const openTab = url => chrome.tabs.create({ url });
