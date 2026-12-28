// Calculator without eval: + − × ÷ ^ % √ ( ) π, decimal comma or point
export function calc(text) {
  // 1.234,56 and 1,234.56: the last sign is the decimal one
  const s = text.replace(/\s/g, '').replace(/\d[\d.,]*/g, x => x.includes('.') && x.includes(',') ? x.replaceAll(x.lastIndexOf('.') > x.lastIndexOf(',') ? ',' : '.', '') : x).replace(/[×·*]/g, '*').replace(/[÷:/]/g, '/').replace(/[−–]/g, '-').replace(/,/g, '.'); let i = 0;
  const bad = () => { throw new Error('syntax'); };
  function sum() { let v = product(); for (;;) { const o = s[i]; if (o !== '+' && o !== '-') return v.n; i++; const r = product(), n = r.pct ? v.n * r.n : r.n; v = { n: o === '+' ? v.n + n : v.n - n }; } }  // 200+10% = 220
  function product() { let v = sign(); for (;;) { const o = s[i], implied = o === '(' || o === '√' || o === 'π'; if (o !== '*' && o !== '/' && !implied) return v; if (!implied) i++; const r = sign(); if (o === '/' && r.n === 0) throw new Error('zero'); v = { n: o === '/' ? v.n / r.n : v.n * r.n }; } }
  function sign() { if (s[i] === '-') { i++; const v = sign(); return { ...v, n: -v.n }; } if (s[i] === '+') { i++; return sign(); } return power(); }
  function power() { const v = post(); if (s[i] === '^') { i++; return { n: v.n ** sign().n }; } return v; }
  function post() { let v = { n: atom() }; while (s[i] === '%') { i++; v = { n: v.n / 100, pct: true }; } return v; }
  function atom() {
    if (s[i] === '(') { i++; const n = sum(); if (s[i] === ')') i++; else if (i < s.length) bad(); return n; }
    if (s[i] === '√') { i++; const n = atom(); if (n < 0) throw new Error('root'); return Math.sqrt(n); }
    if (s[i] === 'π') { i++; return Math.PI; }
    const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) bad(); i += m[0].length; return +m[0];
  }
  if (!s) bad(); const n = sum(); if (i < s.length) bad(); if (!Number.isFinite(n)) throw new Error('big'); return +n.toPrecision(13);
}
export const show = (n, lang) => Math.abs(n) >= 1e15 || (n && Math.abs(n) < 1e-9) ? n.toExponential(8).replace('.', lang === 'de' ? ',' : '.') : n.toLocaleString(lang, { maximumFractionDigits: 12 });
export const plain = (n, lang) => { const s = Math.abs(n) >= 1e21 || (n && Math.abs(n) < 1e-6) ? n.toFixed(20).replace(/0+$/, '').replace(/\.$/, '') : String(n); return lang === 'de' ? s.replace('.', ',') : s; };
