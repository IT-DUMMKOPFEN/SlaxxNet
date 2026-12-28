// Writes one tiny script per option. Page scripts cannot read extension storage in time,
// so the disguise is put together from these files before a page's own code runs.
import { writeFileSync, mkdirSync } from 'node:fs';
import { OPT, languages } from '../extension/lib/options.js';
const dir = new URL('../extension/spoof/opt/', import.meta.url); mkdirSync(dir, { recursive: true }); let n = 0;
for (const [k, list] of Object.entries(OPT)) for (const o of list) {
  const v = k === 'lang' ? languages(o.v) : o.v;
  writeFileSync(new URL(`${k}-${o.id}.js`, dir), `(globalThis.__slaxxnet??={}).${k}=${JSON.stringify(v)};\n`); n++;
}
console.log(n, 'options');
