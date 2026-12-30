// Official warnings and air quality for the two weather cities. Only the coordinates are sent.
// Germany: Deutscher Wetterdienst through Bright Sky. USA: National Weather Service.
const get = async (u, accept = 'application/json') => { const r = await fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-cache', headers: { Accept: accept }, signal: AbortSignal.timeout(9000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
export const SEVERITY = ['minor', 'moderate', 'severe', 'extreme'];
export const OFFICE = { de: ['Deutscher Wetterdienst', 'https://www.dwd.de/DE/wetter/warnungen/warnWetter_node.html'], us: ['National Weather Service', 'https://www.weather.gov/alerts'] };
const time = x => { const n = Date.parse(x); return Number.isFinite(n) ? n : null; };
const from = {
  async de(lat, lon, lang) {
    const l = lang === 'de' ? 'de' : 'en', j = await get(`https://api.brightsky.dev/alerts?lat=${lat}&lon=${lon}`); if (!Array.isArray(j.alerts)) throw new Error('shape');
    return j.alerts.filter(a => a.status === 'actual' && a.response_type !== 'allclear').map(a => ({ id: a.alert_id, level: String(a.severity || 'minor').toLowerCase(), event: a['event_' + l] || a.event_de, text: a['description_' + l] || a.description_de || '', todo: a['instruction_' + l] || a.instruction_de || '', start: time(a.onset || a.effective), end: time(a.expires) }));
  },
  async us(lat, lon) {
    const j = await get(`https://api.weather.gov/alerts/active?point=${(+lat).toFixed(4)},${(+lon).toFixed(4)}`, 'application/geo+json'); if (!Array.isArray(j.features)) throw new Error('shape');
    return j.features.map(f => f.properties).filter(p => p.status === 'Actual' && p.messageType !== 'Cancel').map(p => ({ id: p.id, level: String(p.severity || 'minor').toLowerCase(), event: p.event, text: p.description || '', todo: p.instruction || '', start: time(p.onset || p.effective), end: time(p.ends || p.expires) }));
  },
};
const live = l => { const seen = new Set(); return l.filter(a => (!a.end || a.end > Date.now()) && !seen.has(a.event + a.start + a.end) && seen.add(a.event + a.start + a.end)).sort((a, b) => SEVERITY.indexOf(b.level) - SEVERITY.indexOf(a.level) || (a.start || 0) - (b.start || 0)); };
async function kept(key, id, age, force, work) {
  const old = (await chrome.storage.local.get(key))[key], same = old?.id === id;
  if (same && !force && Date.now() - old.at < age) return old;
  try { const rec = { id, at: Date.now(), data: await work() }; await chrome.storage.local.set({ [key]: rec }); return rec; } catch (e) { if (same) return { ...old, stale: true }; throw e; }
}
// An old answer never counts as "no warnings": the caller sees stale and says so
export async function alerts(land, [, lat, lon], lang, force) {
  const r = await kept('alerts_' + land, `${lat},${lon},${lang}`, 5 * 60e3, force, () => from[land](lat, lon, lang));
  return { list: live(r.data), at: r.at, stale: !!r.stale };
}
export async function air(land, [, lat, lon], force) {
  const r = await kept('air_' + land, `${lat},${lon}`, 30 * 60e3, force, async () => {
    const c = (await get(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone`)).current, v = land === 'us' ? c.us_aqi : c.european_aqi;
    if (typeof v !== 'number') throw new Error('empty'); return { v: Math.round(v), pm25: c.pm2_5, pm10: c.pm10, no2: c.nitrogen_dioxide, o3: c.ozone };
  });
  return { ...r.data, at: r.at, stale: !!r.stale, step: grade(land, r.data.v) };
}
// Both official scales have six steps
export const grade = (land, v) => { const i = (land === 'us' ? [50, 100, 150, 200, 300] : [20, 40, 60, 80, 100]).findIndex(x => v <= x); return i < 0 ? 5 : i; };
