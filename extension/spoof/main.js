// The disguise itself. Runs inside web pages before their own scripts.
(() => {
  const c = globalThis.__slaxxnet; if (!c) return; delete globalThis.__slaxxnet;
  const { apply, construct } = Reflect, desc = Object.getOwnPropertyDescriptor, def = Object.defineProperty;
  const names = new WeakMap(), nameGet = WeakMap.prototype.get, native = Function.prototype.toString;
  const mask = (f, n) => { names.set(f, `function ${n}() { [native code] }`); return f; };
  const own = { toString() { return apply(nameGet, names, [this]) ?? apply(native, this, arguments); } }.toString;
  def(Function.prototype, 'toString', { ...desc(Function.prototype, 'toString'), value: mask(own, 'toString') });
  // getter that still fails like the original on wrong objects
  const get = (o, k, v) => { const d = o && desc(o, k); if (!d?.get) return;
    const f = desc({ get [k]() { const real = apply(d.get, this, []); return typeof v === 'function' ? v(real) : v; } }, k).get; def(o, k, { ...d, get: mask(f, 'get ' + k) }); };
  const method = (o, k, make) => { const d = o && desc(o, k); if (typeof d?.value !== 'function') return; const f = { [k](...a) { return make(d.value, this, a); } }[k]; def(o, k, { ...d, value: mask(f, k) }); };
  const N = globalThis.Navigator?.prototype, major = (navigator.userAgent.match(/Chrome\/(\d+)/) || [])[1];

  if (c.os || c.browser) {
    const ua = s => { if (c.os) s = s.replace(/\([^)]*\)/, `(${c.os.ua})`); if (c.browser) s = s.replace(/ Edg\/[\d.]+/, '') + (c.browser === 'edge' ? ` Edg/${major}.0.0.0` : ''); return s; };
    get(N, 'userAgent', ua); get(N, 'appVersion', ua);
    if (c.os) { get(N, 'platform', c.os.platform); get(N, 'maxTouchPoints', 0); }
    const brand = l => l.map(b => ({ ...b, brand: /^(Google Chrome|Microsoft Edge)$/.test(b.brand) && c.browser ? (c.browser === 'edge' ? 'Microsoft Edge' : 'Google Chrome') : b.brand }));
    const U = globalThis.NavigatorUAData?.prototype;
    get(U, 'brands', l => Object.freeze(brand(l).map(Object.freeze))); if (c.os) get(U, 'platform', c.os.ch);
    const fix = o => { for (const k of ['brands', 'fullVersionList']) if (o[k]) o[k] = brand(o[k]);
      if (c.os) { const x = { platform: c.os.ch, platformVersion: c.os.chv, architecture: c.os.arch, bitness: '64', model: '', wow64: false }; for (const k in x) if (k in o) o[k] = x[k]; } return o; };
    method(U, 'toJSON', (f, t, a) => fix(apply(f, t, a))); method(U, 'getHighEntropyValues', (f, t, a) => apply(f, t, a).then(fix));
  }
  if (c.cores) get(N, 'hardwareConcurrency', c.cores);
  if (c.mem) get(N, 'deviceMemory', c.mem);
  if (c.screen) {
    const [w, h] = c.screen, S = globalThis.Screen?.prototype, top = c.os?.top || 0, bar = c.os?.bar ?? 40;
    get(S, 'width', w); get(S, 'height', h); get(S, 'availWidth', w); get(S, 'availHeight', h - bar - top); get(S, 'availLeft', 0); get(S, 'availTop', top);
    get(globalThis, 'outerWidth', r => Math.min(r, w)); get(globalThis, 'outerHeight', r => Math.min(r, h - bar - top));
  }
  if (c.gpu) {
    for (const G of [globalThis.WebGLRenderingContext, globalThis.WebGL2RenderingContext]) method(G?.prototype, 'getParameter', (f, t, a) => { const r = apply(f, t, a); return r && a[0] === 37445 ? c.gpu.vendor : r && a[0] === 37446 ? c.gpu.renderer : r; });
    const I = globalThis.GPUAdapterInfo?.prototype; get(I, 'vendor', c.gpu.info); for (const k of ['architecture', 'device', 'description']) get(I, k, '');
  }

  const lang = c.lang?.[0], tz = c.tz, D = Date, DTF = Intl.DateTimeFormat;
  if (lang) { const all = Object.freeze([...c.lang]); get(N, 'language', lang); get(N, 'languages', () => all); }
  if (lang || tz) {
    const args = (n, a) => { const r = [a[0] ?? lang, ...a.slice(1)]; if (n === 'DateTimeFormat' && tz && r[1]?.timeZone === undefined) r[1] = { ...r[1], timeZone: tz }; return r; };
    for (const n of ['DateTimeFormat', 'NumberFormat', 'Collator', 'PluralRules', 'RelativeTimeFormat', 'ListFormat', 'DisplayNames', 'Segmenter', 'DurationFormat']) {
      const O = Intl[n]; if (!O) continue;
      const P = new Proxy(O, { construct: (T, a, nt) => construct(T, args(n, a), nt === P ? T : nt), apply: (T, th, a) => apply(T, th, args(n, a)) });
      mask(P, n); def(O.prototype, 'constructor', { ...desc(O.prototype, 'constructor'), value: P }); def(Intl, n, { ...desc(Intl, n), value: P });
    }
    for (const k of ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString']) method(D.prototype, k, (f, t, a) => apply(f, t, args('DateTimeFormat', a)));
    method(Number.prototype, 'toLocaleString', (f, t, a) => apply(f, t, args('', a)));
  }
  if (tz) {
    const P = D.prototype, real = {}; for (const k of Object.getOwnPropertyNames(P)) if (typeof P[k] === 'function') real[k] = P[k];
    const time = d => apply(real.getTime, d, []), part = new DTF('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', era: 'short' });
    const long = new DTF(lang || undefined, { timeZone: tz, timeZoneName: 'long' }), cache = new Map(), utc = D.UTC;
    // minutes between UTC and the pretended place, same sign as getTimezoneOffset
    const off = ms => { const k = Math.floor(ms / 9e5); let o = cache.get(k);
      if (o === undefined) { const x = {}; for (const p of part.formatToParts(k * 9e5)) x[p.type] = p.value; const y = x.era === 'BC' ? 1 - x.year : +x.year, d = new D(0); apply(real.setUTCFullYear, d, [y, x.month - 1, +x.day]); apply(real.setUTCHours, d, [+x.hour, +x.minute, +x.second, 0]);
        o = (k * 9e5 - time(d)) / 6e4; if (cache.size > 5000) cache.clear(); cache.set(k, o); } return o; };
    const local = ms => new D(ms - off(ms) * 6e4), back = l => { // clock changes: doubled and skipped times use the offset before the change, like the language standard
      const a = off(l - 864e5), b = off(l + 864e5), m = l + a * 6e4, n = l + b * 6e4; return off(m) === a ? m : off(n) === b ? n : m; };
    method(P, 'getTimezoneOffset', (f, t) => { const m = time(t); return m !== m ? NaN : Math.round(off(m)); });
    for (const k of ['Date', 'Day', 'FullYear', 'Hours', 'Minutes', 'Month']) method(P, 'get' + k, (f, t) => { const m = time(t); return m !== m ? NaN : apply(real['getUTC' + k], local(m), []); });
    method(P, 'getYear', (f, t) => { const m = time(t); return m !== m ? NaN : apply(real.getUTCFullYear, local(m), []) - 1900; });
    for (const k of ['Date', 'FullYear', 'Hours', 'Minutes', 'Month']) method(P, 'set' + k, (f, t, a) => { let m = time(t); if (m !== m) { if (k !== 'FullYear') return NaN; m = back(0); }
      const l = local(m); return apply(real.setTime, t, [back(apply(real['setUTC' + k], l, a))]); });
    const two = n => String(Math.abs(n)).padStart(2, '0');
    const day = l => apply(real.toUTCString, l, []).replace(/^(\w+), (\d+) (\w+) (-?\d+).*/, '$1 $3 $2 $4');
    const clock = (m, l) => { const o = -Math.round(off(m)), n = long.formatToParts(m).find(p => p.type === 'timeZoneName')?.value;
      return `${two(apply(real.getUTCHours, l, []))}:${two(apply(real.getUTCMinutes, l, []))}:${two(apply(real.getUTCSeconds, l, []))} GMT${o < 0 ? '-' : '+'}${two(Math.trunc(o / 60))}${two(o % 60)} (${n})`; };
    const text = (k, f) => method(P, k, (_, t) => { const m = time(t); return m !== m ? 'Invalid Date' : f(m, local(m)); });
    text('toDateString', (m, l) => day(l)); text('toTimeString', clock); text('toString', (m, l) => day(l) + ' ' + clock(m, l));
    const zoned = s => /(Z|GMT|UTC?|[+-]\d\d:?\d\d|\b[ECMP][SD]T)\s*(\(.*\))?\s*$/i.test(s) && !/^\d{4}-\d\d-\d\d$/.test(s) || /^\s*[+-]?\d{4,6}(-\d\d){0,2}\s*$/.test(s);
    const parse = s => { const m = +new D(s); if (m !== m || zoned(s)) return m;
      let l = +new D(s.trim() + 'Z'); if (l !== l) l = +new D(s + ' UTC'); return l !== l ? m : back(l); };
    const prim = v => v !== null && typeof v === 'object' ? (v instanceof D ? time(v) : v[Symbol.toPrimitive]?.('default') ?? (typeof v.valueOf() === 'object' ? String(v) : v.valueOf())) : v;
    const F = new Proxy(D, { apply: () => apply(P.toString, new D(), []),
      construct: (T, a, nt) => { if (a.length === 1) { const v = prim(a[0]); a = [typeof v === 'string' ? parse(v) : v]; } else if (a.length > 1) a = [back(utc(...a))]; return construct(T, a, nt === F ? T : nt); } });
    mask(F, 'Date'); method(D, 'parse', (f, t, a) => parse(String(a[0]))); def(P, 'constructor', { ...desc(P, 'constructor'), value: F }); def(globalThis, 'Date', { ...desc(globalThis, 'Date'), value: F });
  }
})();
