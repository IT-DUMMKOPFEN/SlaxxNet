export const DEFAULTS = {
  lang: 'auto', mode: 'auto', theme: 'slaxx', bg: 'slaxx', images: true, showNews: true, showSport: true, firstDone: false, cookieKeep: ['proton.me'], cookieSweep: false, braveKey: '',
  engines: { google: true, bing: true, yahoo: true, brave: true, wikipedia: true, qwant: true },
};
export async function load() {
  const { settings = {} } = await chrome.storage.local.get('settings');
  return { ...DEFAULTS, ...settings, engines: { ...DEFAULTS.engines, ...settings.engines } };
}
export const save = s => chrome.storage.local.set({ settings: s });
