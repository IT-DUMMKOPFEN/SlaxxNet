// Rotating galaxy: drawn once, then only turned by the compositor, so it costs next to nothing
export function sky(el, s, night, theme) {
  el.replaceChildren();
  if (s.bg !== 'live') return;
  const N = 1600, c = Object.assign(document.createElement('canvas'), { width: N, height: N }), g = c.getContext('2d');
  let seed = 64; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, bell = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  const m = N / 2, col = night ? [theme.n, '#ffffff', '#cfe4ff'] : [theme.d, '#3b6db8', theme.d];
  g.globalCompositeOperation = night ? 'lighter' : 'source-over';
  const glow = (x, y, r, color, a) => { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, color); k.addColorStop(1, 'transparent'); g.globalAlpha = a; g.fillStyle = k; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  for (let i = 0; i < 260; i++) { const q = i / 260, a = q * 8.4 + (i % 2) * Math.PI, r = 40 + q * 640; glow(m + Math.cos(a) * r + bell() * 60, m + Math.sin(a) * r + bell() * 60, 60 + rnd() * 90, col[0], night ? 0.10 : 0.06); }
  glow(m, m, 230, night ? '#ffffff' : col[0], night ? 0.9 : 0.4); glow(m, m, 420, col[0], 0.35);
  for (let i = 0; i < 15000; i++) {
    const q = Math.pow(rnd(), 0.8), a = q * 8.4 + (i % 2) * Math.PI, r = 26 + q * 680, w = 22 + 74 * q;
    g.globalAlpha = 0.25 + rnd() * 0.7; g.fillStyle = col[i % 3]; const z = 0.5 + rnd() * rnd() * 2.2;
    g.fillRect(m + Math.cos(a) * r + bell() * w, m + Math.sin(a) * r + bell() * w, z, z);
  }
  for (let i = 0; i < 1500; i++) { g.globalAlpha = rnd() * 0.8; g.fillStyle = col[i % 3]; const z = 0.6 + rnd() * 1.3; g.fillRect(rnd() * N, rnd() * N, z, z); }
  const t = document.createElement('div'); t.className = 'tilt'; t.append(c); el.append(t);
}
