export const DEFAULTS = {
  lang: 'auto', mode: 'auto', theme: 'slaxx', bg: 'slaxx', images: true, showNews: true, showNewsDe: true, showIt: true, warnShops: true, showRetro: true, showSport: true, showSportDe: true, firstDone: false, cookieKeep: ['proton.me'], cookieSweep: false, engine: 'google', unit: 'c', pair: ['EUR', 'USD'],
  city: { us: ['Milwaukee', 43.04, -87.91], de: ['Berlin', 52.52, 13.41] },
};
export async function load() {
  const { settings = {} } = await chrome.storage.local.get('settings');
  const { engines, braveKey, ...own } = settings; // left over from the old metasearch
  return { ...DEFAULTS, ...own, city: { ...DEFAULTS.city, ...own.city } };
}
export const save = s => chrome.storage.local.set({ settings: s });
