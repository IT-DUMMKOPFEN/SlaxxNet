// Everything the disguise can pretend to be. After a change here run: node tools/make-options.mjs
const g = (id, name, os, vendor, renderer, info, cores) => ({ id, name, os, v: { vendor, renderer, info }, cores });
const win = ['win11', 'win10'];
export const OPT = {
  os: [
    { id: 'win11', name: 'Windows 11', v: { ua: 'Windows NT 10.0; Win64; x64', platform: 'Win32', ch: 'Windows', chv: '15.0.0', arch: 'x86', bar: 48 } },
    { id: 'win10', name: 'Windows 10', v: { ua: 'Windows NT 10.0; Win64; x64', platform: 'Win32', ch: 'Windows', chv: '10.0.0', arch: 'x86', bar: 40 } },
    { id: 'mac', name: 'macOS', v: { ua: 'Macintosh; Intel Mac OS X 10_15_7', platform: 'MacIntel', ch: 'macOS', chv: '15.6.0', arch: 'arm', bar: 0, top: 33 } },
    { id: 'linux', name: 'Linux', v: { ua: 'X11; Linux x86_64', platform: 'Linux x86_64', ch: 'Linux', chv: '', arch: 'x86', bar: 40 } },
    { id: 'cros', name: 'ChromeOS', v: { ua: 'X11; CrOS x86_64 14541.0.0', platform: 'Linux x86_64', ch: 'Chrome OS', chv: '16328.65.0', arch: 'x86', bar: 48 } },
  ],
  browser: [{ id: 'chrome', name: 'Google Chrome', v: 'chrome' }, { id: 'edge', name: 'Microsoft Edge', v: 'edge' }],
  screen: ['1280x720', '1366x768', '1440x900', '1470x956', '1512x982', '1536x864', '1600x900', '1680x1050', '1728x1117', '1920x1080', '1920x1200', '2048x1152', '2560x1080', '2560x1440', '3440x1440', '3840x2160']
    .map(id => ({ id, name: id.replace('x', ' × '), v: id.split('x').map(Number), os: ['1470x956', '1512x982', '1728x1117'].includes(id) ? ['mac'] : null })),
  lang: ['de-DE', 'de-AT', 'de-CH', 'en-US', 'en-GB', 'en-CA', 'en-AU', 'fr-FR', 'es-ES', 'es-MX', 'it-IT', 'nl-NL', 'pl-PL', 'pt-PT', 'pt-BR', 'da-DK', 'sv-SE', 'nb-NO', 'fi-FI', 'cs-CZ', 'hu-HU', 'el-GR', 'tr-TR', 'uk-UA', 'ja-JP', 'ko-KR', 'zh-CN'].map(id => ({ id, v: id })),
  tz: ['Europe/Berlin', 'Europe/Vienna', 'Europe/Zurich', 'Europe/London', 'Europe/Dublin', 'Europe/Paris', 'Europe/Madrid', 'Europe/Rome', 'Europe/Amsterdam', 'Europe/Warsaw', 'Europe/Lisbon', 'Europe/Copenhagen', 'Europe/Stockholm', 'Europe/Oslo', 'Europe/Helsinki', 'Europe/Prague', 'Europe/Budapest', 'Europe/Athens', 'Europe/Istanbul', 'Europe/Kyiv', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Toronto', 'America/Mexico_City', 'America/Sao_Paulo', 'Asia/Tokyo', 'Asia/Seoul', 'Asia/Shanghai', 'Asia/Singapore', 'Asia/Kolkata', 'Asia/Dubai', 'Australia/Sydney', 'UTC']
    .map(v => ({ id: v.replace('/', '_'), name: v.replaceAll('_', ' '), v })),
  gpu: [
    g('rtx4060', 'NVIDIA GeForce RTX 4060', win, 'Google Inc. (NVIDIA)', 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 (0x00002882) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'nvidia'),
    g('rtx3060', 'NVIDIA GeForce RTX 3060', win, 'Google Inc. (NVIDIA)', 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002504) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'nvidia'),
    g('gtx1650', 'NVIDIA GeForce GTX 1650', win, 'Google Inc. (NVIDIA)', 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1650 (0x00001F82) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'nvidia'),
    g('rx6600', 'AMD Radeon RX 6600', win, 'Google Inc. (AMD)', 'ANGLE (AMD, AMD Radeon RX 6600 (0x000073FF) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'amd'),
    g('irisxe', 'Intel Iris Xe', win, 'Google Inc. (Intel)', 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'intel'),
    g('uhd630', 'Intel UHD Graphics 630', win, 'Google Inc. (Intel)', 'ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'intel'),
    ...[['m1', 'M1', 8], ['m2', 'M2', 8], ['m3', 'M3', 8], ['m4', 'M4', 10], ['m1pro', 'M1 Pro', 10], ['m3pro', 'M3 Pro', 12]].map(([id, n, c]) => g(id, 'Apple ' + n, ['mac'], 'Google Inc. (Apple)', `ANGLE (Apple, ANGLE Metal Renderer: Apple ${n}, Unspecified Version)`, 'apple', c)),
    g('lnv', 'NVIDIA GeForce RTX 3060 (Linux)', ['linux'], 'Google Inc. (NVIDIA Corporation)', 'ANGLE (NVIDIA Corporation, NVIDIA GeForce RTX 3060/PCIe/SSE2, OpenGL 4.5.0)', 'nvidia'),
    g('lamd', 'AMD Radeon Graphics (Linux)', ['linux'], 'Google Inc. (AMD)', 'ANGLE (AMD, AMD Radeon Graphics (radeonsi, renoir, LLVM 17.0.6, DRM 3.57, 6.8.0-49-generic), OpenGL 4.6)', 'amd'),
    g('lintel', 'Intel UHD Graphics 620 (Linux)', ['linux', 'cros'], 'Google Inc. (Intel)', 'ANGLE (Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2), OpenGL 4.6)', 'intel'),
  ],
  cores: [2, 4, 6, 8, 10, 12, 16, 24].map(v => ({ id: String(v), name: String(v), v })),
  mem: [4, 8, 16, 32].map(v => ({ id: String(v), name: v + ' GB', v })),
};
export const KEYS = Object.keys(OPT);
export const find = (k, id) => OPT[k].find(o => o.id === id);
const PLACES = [['de-DE', 'Europe_Berlin'], ['de-AT', 'Europe_Vienna'], ['de-CH', 'Europe_Zurich'], ['en-GB', 'Europe_London'], ['en-US', 'America_New_York'], ['en-US', 'America_Chicago'], ['en-US', 'America_Los_Angeles'], ['en-CA', 'America_Toronto'], ['en-AU', 'Australia_Sydney'], ['fr-FR', 'Europe_Paris'], ['es-ES', 'Europe_Madrid'], ['it-IT', 'Europe_Rome'], ['nl-NL', 'Europe_Amsterdam'], ['pl-PL', 'Europe_Warsaw'], ['sv-SE', 'Europe_Stockholm'], ['da-DK', 'Europe_Copenhagen']];
const pick = a => a[crypto.getRandomValues(new Uint32Array(1))[0] % a.length];
// Random, but believable: every part has to fit the chosen system
export function randomise(old, withPlace) {
  const os = pick(['win11', 'win11', 'win11', 'win11', 'win10', 'mac', 'mac', 'mac', 'linux', 'linux']), fits = o => !o.os || o.os.includes(os);
  const gpu = pick(OPT.gpu.filter(fits)), small = ['uhd630', 'irisxe', 'lintel'].includes(gpu.id);
  const screens = os === 'mac' ? ['1440x900', '1470x956', '1512x982', '1728x1117', '1920x1080', '2560x1440'] : small ? ['1366x768', '1536x864', '1920x1080', '1920x1080', '1920x1200'] : ['1920x1080', '1920x1080', '2560x1440', '2560x1440', '3440x1440', '3840x2160'];
  const place = withPlace ? pick(PLACES) : [old.lang || '', old.tz || ''];
  return { os, gpu: gpu.id, screen: pick(screens), browser: os === 'linux' ? 'chrome' : pick(['chrome', 'chrome', 'chrome', 'edge']),
    cores: String(gpu.cores || pick(small ? [4, 8] : [6, 8, 12, 16])), mem: String(pick(small ? [8, 16] : [16, 16, 32])), lang: place[0], tz: place[1] };
}
// Combinations that give the disguise away
export function mismatch(v) {
  const out = [], bad = k => v[k] && find(k, v[k])?.os && !find(k, v[k]).os.includes(v.os);
  if (v.os && !v.gpu) out.push('w_gpuReal'); else if (v.gpu && (!v.os || bad('gpu'))) out.push('w_gpu');
  if (v.screen && v.os && bad('screen')) out.push('w_screen');
  if (v.browser === 'edge' && ['linux', 'cros'].includes(v.os)) out.push('w_edge');
  if (!!v.lang !== !!v.tz) out.push('w_place');
  return out;
}
export const languages = l => l.startsWith('en') ? [l, 'en'] : [l, l.split('-')[0], 'en-US', 'en'];
