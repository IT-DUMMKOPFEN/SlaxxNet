// Weather from Open-Meteo (CC BY 4.0). Only the coordinates of the chosen city are sent.
export const CITIES = {
  de: [['Berlin', 52.52, 13.41], ['Hamburg', 53.55, 9.99], ['München', 48.14, 11.58], ['Köln', 50.94, 6.96], ['Frankfurt am Main', 50.11, 8.68], ['Stuttgart', 48.78, 9.18], ['Düsseldorf', 51.23, 6.78], ['Leipzig', 51.34, 12.37], ['Dortmund', 51.51, 7.47], ['Essen', 51.46, 7.01], ['Bremen', 53.08, 8.80], ['Dresden', 51.05, 13.74], ['Hannover', 52.37, 9.73], ['Nürnberg', 49.45, 11.08], ['Duisburg', 51.43, 6.76], ['Bochum', 51.48, 7.22], ['Wuppertal', 51.26, 7.15], ['Bielefeld', 52.02, 8.53], ['Bonn', 50.73, 7.10], ['Münster', 51.96, 7.63], ['Mannheim', 49.49, 8.47], ['Karlsruhe', 49.01, 8.40], ['Augsburg', 48.37, 10.90], ['Wiesbaden', 50.08, 8.24], ['Mönchengladbach', 51.19, 6.44], ['Gelsenkirchen', 51.52, 7.10], ['Aachen', 50.78, 6.08], ['Braunschweig', 52.27, 10.52], ['Kiel', 54.32, 10.13], ['Chemnitz', 50.83, 12.92], ['Halle (Saale)', 51.48, 11.97], ['Magdeburg', 52.13, 11.63], ['Freiburg im Breisgau', 48.00, 7.85], ['Krefeld', 51.33, 6.56], ['Mainz', 50.00, 8.27], ['Lübeck', 53.87, 10.69], ['Erfurt', 50.98, 11.03], ['Rostock', 54.09, 12.14], ['Kassel', 51.32, 9.50], ['Saarbrücken', 49.23, 7.00]],
  us: [['Milwaukee', 43.04, -87.91], ['New York', 40.71, -74.01], ['Los Angeles', 34.05, -118.24], ['Chicago', 41.88, -87.63], ['Houston', 29.76, -95.37], ['Phoenix', 33.45, -112.07], ['Philadelphia', 39.95, -75.17], ['San Antonio', 29.42, -98.49], ['San Diego', 32.72, -117.16], ['Dallas', 32.78, -96.80], ['Jacksonville', 30.33, -81.66], ['Austin', 30.27, -97.74], ['Fort Worth', 32.76, -97.33], ['San Jose', 37.34, -121.89], ['Columbus', 39.96, -83.00], ['Charlotte', 35.23, -80.84], ['Indianapolis', 39.77, -86.16], ['San Francisco', 37.77, -122.42], ['Seattle', 47.61, -122.33], ['Denver', 39.74, -104.98], ['Oklahoma City', 35.47, -97.52], ['Nashville', 36.16, -86.78], ['Washington, D.C.', 38.91, -77.04], ['El Paso', 31.76, -106.49], ['Las Vegas', 36.17, -115.14], ['Boston', 42.36, -71.06], ['Detroit', 42.33, -83.05], ['Portland', 45.52, -122.68], ['Louisville', 38.25, -85.76], ['Memphis', 35.15, -90.05], ['Baltimore', 39.29, -76.61], ['Albuquerque', 35.08, -106.65], ['Tucson', 32.22, -110.97], ['Fresno', 36.74, -119.79], ['Sacramento', 38.58, -121.49], ['Atlanta', 33.75, -84.39], ['Kansas City', 39.10, -94.58], ['Miami', 25.76, -80.19], ['Minneapolis', 44.98, -93.27], ['New Orleans', 29.95, -90.07], ['Honolulu', 21.31, -157.86], ['Anchorage', 61.22, -149.90]],
};
const get = async u => { const r = await fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
export async function findCity(q, land, lang) {
  const j = await get(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=${lang}&format=json&countryCode=${land.toUpperCase()}`);
  return (j.results || []).filter(x => x.country_code === land.toUpperCase()).map(x => [x.name, x.latitude, x.longitude, x.admin1 || '']);
}
export async function forecast(land, [name, lat, lon], force) {
  const key = 'weather_' + land, id = `${lat},${lon}`, old = (await chrome.storage.local.get(key))[key], same = old?.id === id;
  if (same && !force && Date.now() - old.at < 20 * 60e3) return old;
  try {
    const j = await get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`);
    const d = j.daily, rec = { id, at: Date.now(), tz: j.timezone, now: { t: j.current.temperature_2m, code: j.current.weather_code, day: !!j.current.is_day }, days: d.time.map((x, i) => ({ date: x, code: d.weather_code[i], max: d.temperature_2m_max[i], min: d.temperature_2m_min[i], rain: d.precipitation_probability_max[i] })) };
    await chrome.storage.local.set({ [key]: rec }); return rec;
  } catch (e) { if (same) return { ...old, stale: true }; throw e; }
}
export const degrees = (c, f) => c == null ? '–' : Math.round(f ? c * 9 / 5 + 32 : c) + '°';
// WMO weather codes → picture and word
export const kind = c => c === 0 ? 'clear' : c <= 2 ? 'partly' : c === 3 ? 'cloudy' : c === 45 || c === 48 ? 'fog' : c >= 51 && c <= 57 ? 'drizzle' : c >= 95 ? 'thunder' : c >= 71 && c <= 77 || c === 85 || c === 86 ? 'snow' : c >= 61 && c <= 82 ? 'rain' : 'cloudy';
const CLOUD = 'M7 17.5a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6-1.1 4.6 4.6 0 0 1-.6 9.1Z', HIGH = 'M7 14a3.7 3.7 0 0 1-.4-7.4 5.2 5.2 0 0 1 10-1 4.3 4.3 0 0 1-.5 8.4Z';
const SUN = 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2.5v2M12 19.5v2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M2.5 12h2M19.5 12h2M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4';
const MOON = 'M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2Z';
const SHAPE = { cloudy: [[CLOUD, 'c']], fog: [[HIGH, 'c'], ['M5 17.5h14M7 20.5h10', 'c']], drizzle: [[HIGH, 'c'], ['M9 17.5v1.5M13 17.5v1.5M11 20v1.5M15 20v1.5', 'w']], rain: [[HIGH, 'c'], ['M8.5 17l-1.5 4M12.5 17L11 21M16.5 17L15 21', 'w']], snow: [[HIGH, 'c'], ['M8 18h.01M12 18h.01M16 18h.01M10 21h.01M14 21h.01', 'n']], thunder: [[HIGH, 'c'], ['M12.5 13l-3 4.5h3.5L11 22', 's']] };
export function picture(k, day = true) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'wx'); s.setAttribute('aria-hidden', 'true');
  const add = (d, c, tr) => { const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', d); p.setAttribute('class', c); if (tr) p.setAttribute('transform', tr); s.append(p); };
  if (k === 'clear') add(day ? SUN : MOON, day ? 's' : 'm'); else if (k === 'partly') { add(day ? SUN : MOON, day ? 's' : 'm', 'translate(8 -1) scale(.62)'); add(CLOUD, 'c f', 'translate(-1 3) scale(.94)'); } else for (const [d, c] of SHAPE[k]) add(d, c);
  return s;
}
