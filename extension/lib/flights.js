// Flight search through the public server of Kiwi.com (https://www.kiwi.com/en/pages/mcp/). No account, no key.
// Sent: airports, dates, travellers, class. Nothing is searched before the button is pressed.
const URL_ = 'https://mcp.kiwi.com', dmy = d => d.split('-').reverse().join('/');
async function call(args) {
  const r = await fetch(URL_, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'search-flight', arguments: args } }), signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error('HTTP ' + r.status); return unpack(await r.text());
}
export function unpack(text) {
  const line = text.trimStart().startsWith('{') ? text : text.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).find(l => /"result"|"error"/.test(l)); if (!line) throw new Error('shape');
  const j = JSON.parse(line); if (j.error || !j.result) throw new Error(j.error?.message || 'shape'); let d = j.result.structuredContent; if (!d) { const c = j.result.content?.find(x => x.type === 'text')?.text; try { d = JSON.parse(c); } catch { throw new Error(String(c || 'shape').slice(0, 200)); } }
  if (j.result.isError || d.error) throw new Error(String(d.error || 'error').slice(0, 200)); if (!Array.isArray(d.itineraries)) throw new Error('shape'); return d;
}
const mins = (a, b) => Math.round((Date.parse(b + 'Z') - Date.parse(a + 'Z')) / 60000);
function leg(l) {
  if (!l?.segments?.length) return null; const s = l.segments.map(x => ({ from: x.from, to: x.to, fromCity: x.fromCity, toCity: x.toCity, dep: x.departureTime, arr: x.arrivalTime, min: Math.round((x.durationSeconds || 0) / 60), code: x.carrier, airline: x.carrierName || x.carrier || '', nr: x.flightNumber || '' }));
  // waiting time: arrival and next departure are both in the local time of the same place
  const wait = s.slice(1).map((x, i) => ({ at: s[i].to, city: s[i].toCity, min: mins(s[i].arr, x.dep), change: s[i].to !== x.from ? x.from : null }));
  return { from: s[0].from, to: s.at(-1).to, dep: l.departureTime || s[0].dep, arr: l.arrivalTime || s.at(-1).arr, min: Math.round((l.durationSeconds || 0) / 60), stops: s.length - 1, seg: s, wait };
}
export function tidy(d) {
  return d.itineraries.map(x => { const out = leg(x.outbound), back = leg(x.inbound); if (!out || typeof x.price !== 'number') return null; const legs = back ? [out, back] : [out]; let url = null; try { const u = new URL(x.bookingUrl); if (u.protocol === 'https:' && /(^|\.)kiwi\.com$/.test(u.hostname)) url = u.href; } catch { /* no link */ }
    return { key: legs.map(l => l.seg.map(s => s.nr + s.dep).join('>')).join('|'), price: x.price, cur: d.currency || 'EUR', url, bags: x.baggage || null, legs, min: legs.reduce((n, l) => n + l.min, 0), stops: legs.reduce((n, l) => n + l.stops, 0), airlines: [...new Set(legs.flatMap(l => l.seg.map(s => s.airline)))].filter(Boolean) }; }).filter(Boolean);
}
// The server returns only a few trips per question. Asking for the cheapest and for the fastest gives a fair choice.
export async function find(q) {
  const a = { flyFrom: q.from, flyTo: q.to, departureDate: dmy(q.out), adults: q.adults, currency: q.cur, locale: q.lang, cabinClass: q.cabin }; if (q.back) a.returnDate = dmy(q.back);
  if (q.flexOut) a.departureDateFlexDays = q.flexOut; if (q.back && q.flexBack) a.returnDateFlexDays = q.flexBack; if (q.stops !== '') a.max_sector_stopovers = +q.stops; if (q.safe) a.allow_self_transfer = false;
  const got = await Promise.allSettled(['price', 'duration'].map(sort => call({ ...a, sort }))), ok = got.filter(x => x.status === 'fulfilled'); if (!ok.length) throw got[0].reason;
  const all = new Map(); for (const x of ok) for (const f of tidy(x.value)) if (!all.has(f.key) || all.get(f.key).price > f.price) all.set(f.key, f); return { list: [...all.values()], half: ok.length < 2 };
}
export const SORT = { price: (a, b) => a.price - b.price || a.min - b.min, stops: (a, b) => a.stops - b.stops || a.price - b.price, time: (a, b) => a.min - b.min || a.price - b.price };
// The same trip on other portals
export function portals(q) {
  const A = q.from, B = q.to, a = A.toLowerCase(), b = B.toLowerCase(), s = d => d.slice(2).replace(/-/g, ''), de = q.lang === 'de', back = q.back;
  return [['Google Flights', `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights from ${A} to ${B} on ${q.out}${back ? ' through ' + back : ' one way'}`)}&hl=${q.lang}&curr=${q.cur}`], ['Skyscanner', `https://www.skyscanner.${de ? 'de' : 'com'}/transport/flights/${a}/${b}/${s(q.out)}/${back ? s(back) + '/' : ''}`],
    ['KAYAK', `https://www.kayak.${de ? 'de' : 'com'}/flights/${A}-${B}/${q.out}${back ? '/' + back : ''}`], ['momondo', `https://www.momondo.${de ? 'de' : 'com'}/flight-search/${A}-${B}/${q.out}${back ? '/' + back : ''}`], ['Kiwi.com', `https://www.kiwi.com/${de ? 'de' : 'en'}/search/results/${a}/${b}/${q.out}/${back || 'no-return'}`]];
}
