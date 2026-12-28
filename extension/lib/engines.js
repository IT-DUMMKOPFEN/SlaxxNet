// Metasearch: every engine is asked directly from this computer, without cookies and without referrer.
// No attempt is made to get around blocks: an engine that refuses is shown as refusing.
const doc = s => new DOMParser().parseFromString(s, 'text/html');
const txt = e => (e?.textContent || '').replace(/\s+/g, ' ').trim();
const region = lang => lang === 'de' ? { l: 'de', c: 'DE' } : { l: 'en', c: 'US' };
const web = (u, base) => { try { const x = new URL(u, base); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
class Refused extends Error { constructor(why) { super(why); this.why = why; } }

const unwrap = {
  google(u) { const x = new URL(u); return x.hostname === 'www.google.com' && x.pathname === '/url' ? x.searchParams.get('q') || x.searchParams.get('url') : u; },
  bing(u) {
    const x = new URL(u);
    if (!/bing\.com$/.test(x.hostname) || !x.pathname.startsWith('/ck/')) return u;
    const v = (x.searchParams.get('u') || '').replace(/^a1/, '').replace(/-/g, '+').replace(/_/g, '/');
    try { return new TextDecoder().decode(Uint8Array.from(atob(v), c => c.charCodeAt(0))); } catch { return null; }
  },
  yahoo(u) { const m = u.match(/\/RU=([^/]+)\//); return m ? decodeURIComponent(m[1]) : u; },
};
const OWN = /(^|\.)(google\.[a-z.]+|gstatic\.com|googleusercontent\.com|bing\.com|microsoft\.com|msn\.com|yahoo\.com|yahoo\.net|yimg\.com|brave\.com|qwant\.com)$/;
// Fallback when an engine renames its classes: a heading together with an outside link is a result
function generic(d, base, fix) {
  const out = [];
  for (const hd of d.querySelectorAll('h2, h3')) {
    const a = hd.closest('a[href]') || hd.querySelector('a[href]');
    const abs = a && web(a.getAttribute('href'), base), url = abs && fix(abs);
    if (!url || !web(url) || OWN.test(new URL(url).hostname)) continue;
    const title = txt(hd); let box = a.parentElement;
    for (let i = 0; i < 4 && box?.parentElement && txt(box).length < title.length + 60; i++) box = box.parentElement;
    out.push({ url, title, text: txt(box).replace(title, '').slice(0, 260) });
  }
  return out;
}
function pick(d, base, fix, box, a, title, text) {
  const out = [];
  for (const b of d.querySelectorAll(box)) {
    const l = b.querySelector(a), abs = l && web(l.getAttribute('href'), base), url = abs && fix(abs);
    const ti = txt(b.querySelector(title));
    if (url && web(url) && ti) out.push({ url, title: ti, text: txt(b.querySelector(text)) });
  }
  return out.length ? out : generic(d, base, fix);
}
export const ENGINES = {
  google: {
    name: 'Google', site: q => 'https://www.google.com/search?q=' + encodeURIComponent(q),
    url: (q, p, r) => `https://www.google.com/search?q=${encodeURIComponent(q)}&hl=${r.l}&gl=${r.c}&start=${p * 10}`,
    parse(s) {
      const res = pick(doc(s), 'https://www.google.com/', unwrap.google, 'div.zMzFAb, div.MjjYud, div.g', 'a[href]', 'h3, .CVA68e', '.VwiC3b, .FrIlee, .fYyStc');
      if (!res.length && /enablejs|httpservice\/retry|unusual traffic|\/sorry\//i.test(s)) throw new Refused('blocked');
      return res;
    },
  },
  bing: {
    name: 'Bing', site: q => 'https://www.bing.com/search?q=' + encodeURIComponent(q),
    url: (q, p, r) => `https://www.bing.com/search?q=${encodeURIComponent(q)}&setlang=${r.l}&cc=${r.c}&first=${p * 10 + 1}`,
    parse: s => pick(doc(s), 'https://www.bing.com/', unwrap.bing, '#b_results > li.b_algo', 'h2 a[href]', 'h2', '.b_caption p, p'),
  },
  yahoo: {
    name: 'Yahoo', site: q => 'https://search.yahoo.com/search?p=' + encodeURIComponent(q),
    url: (q, p, r) => `https://${r.l === 'de' ? 'de.' : ''}search.yahoo.com/search?p=${encodeURIComponent(q)}&b=${p * 7 + 1}`,
    parse: s => pick(doc(s), 'https://search.yahoo.com/', unwrap.yahoo, 'div.algo-sr, div.algo', '.compTitle a[href]', 'h3', '.compText'),
  },
  brave: {
    name: 'Brave', site: q => 'https://search.brave.com/search?q=' + encodeURIComponent(q),
    url: (q, p) => `https://search.brave.com/search?q=${encodeURIComponent(q)}&source=web&offset=${p}`,
    parse: s => pick(doc(s), 'https://search.brave.com/', u => u, '.snippet[data-type="web"], #results .snippet[data-pos]', 'a[href^="http"]', '.search-snippet-title, .title, .snippet-title', '.generic-snippet, .snippet-description, .description'),
  },
  wikipedia: {
    name: 'Wikipedia', site: q => `https://www.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}`,
    url: (q, p, r) => `https://${r.l}.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=5&sroffset=${p * 5}&srsearch=${encodeURIComponent(q)}`,
    parse: (s, u) => (JSON.parse(s).query?.search || []).map(i => ({ url: new URL('/wiki/' + encodeURIComponent(i.title.replaceAll(' ', '_')), u).href, title: i.title + ' – Wikipedia', text: txt(doc(i.snippet || '').body) + ' …' })),
  },
  qwant: {
    name: 'Qwant', site: q => 'https://www.qwant.com/?q=' + encodeURIComponent(q),
    url: (q, p, r) => `https://api.qwant.com/v3/search/web?q=${encodeURIComponent(q)}&count=10&locale=${r.l}_${r.c}&offset=${p * 10}&device=desktop&tgp=3&safesearch=1&displayed=true&llm=false`,
    parse(s) {
      let j; try { j = JSON.parse(s); } catch { throw new Refused('blocked'); }
      if (j.status !== 'success') throw new Refused('blocked');
      const rows = j.data?.result?.items?.mainline || [];
      return rows.filter(r => r.type === 'web').flatMap(r => r.items || []).filter(i => web(i.url))
        .map(i => ({ url: i.url, title: txt(doc(i.title || '').body), text: txt(doc(i.desc || '').body) }));
    },
  },
};
// Brave's official interface, used as soon as the person has entered a key of their own
const BRAVE_API = {
  url: (q, p, r) => `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(q)}&count=20&offset=${p}&country=${r.c}&search_lang=${r.l}`,
  parse: s => (JSON.parse(s).web?.results || []).filter(i => web(i.url)).map(i => ({ url: i.url, title: txt(doc(i.title || '').body), text: txt(doc(i.description || '').body) })),
};
export async function ask(id, q, page, lang, braveKey) {
  const api = id === 'brave' && braveKey, e = api ? BRAVE_API : ENGINES[id];
  try {
    const r = await fetch(e.url(q, page, region(lang)), { headers: api ? { Accept: 'application/json', 'X-Subscription-Token': braveKey } : {}, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (/consent\.|guce\./.test(new URL(r.url).hostname)) return { id, state: 'consent', items: [] };
    if (api && !r.ok) return { id, state: [401, 403, 422].includes(r.status) ? 'key' : [402, 429].includes(r.status) ? 'limit' : 'error', items: [], http: r.status };
    if (/\/sorry\//.test(r.url) || [401, 403, 429, 503].includes(r.status)) return { id, state: 'blocked', items: [], http: r.status };
    if (!r.ok) return { id, state: 'error', items: [], http: r.status };
    const body = await r.text(), items = e.parse(body, r.url);
    if (!items.length && /captcha|challenge-form|unusual traffic/i.test(body)) return { id, state: 'blocked', items, http: r.status };
    return { id, state: items.length ? 'ok' : 'empty', items, http: r.status };
  } catch (x) {
    return { id, state: x.why || (x.name === 'TimeoutError' ? 'timeout' : 'error'), items: [] };
  }
}
export function normal(u) {
  const x = new URL(u);
  for (const k of [...x.searchParams.keys()]) if (/^(utm_|gclid|fbclid|msclkid|srsltid)/.test(k)) x.searchParams.delete(k);
  x.hash = '';
  return { url: x.href, key: x.hostname.replace(/^(www|m)\./, '') + x.pathname.replace(/\/$/, '') + x.search };
}
// Reciprocal rank fusion: a page several engines rank high wins
export function merge(answers) {
  const map = new Map();
  for (const a of answers) {
    const seen = new Set();
    a.items.forEach((it, i) => {
      const { url, key } = normal(it.url);
      if (seen.has(key)) return; seen.add(key);
      const m = map.get(key) || { key, url, title: it.title, text: '', by: [], score: 0 };
      m.score += 1 / (20 + i); m.by.push(a.id);
      if ((it.text || '').length > m.text.length) m.text = it.text;
      map.set(key, m);
    });
  }
  return [...map.values()].sort((a, b) => b.score - a.score);
}
