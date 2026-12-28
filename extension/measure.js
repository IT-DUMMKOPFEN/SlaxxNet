// Everything a website can read out by script
(async () => {
  const r = {}, put = async (k, f) => { try { const v = await Promise.race([f(), new Promise((_, x) => setTimeout(x, 2500))]); if (v !== undefined && v !== null && v !== '') r[k] = String(v); } catch { /* not offered by this browser */ } };
  const hash = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', typeof b === 'string' ? new TextEncoder().encode(b) : b))].slice(0, 6).map(x => x.toString(16).padStart(2, '0')).join('');
  const n = navigator, mq = q => matchMedia(q).matches, high = await n.userAgentData?.getHighEntropyValues(['platformVersion', 'architecture', 'fullVersionList', 'bitness', 'model']).catch(() => null);
  const gl = document.createElement('canvas').getContext('webgl');
  await Promise.all([
    put('ua', () => n.userAgent), put('brands', () => n.userAgentData.brands.map(b => b.brand + ' ' + b.version).join(', ')), put('platform', () => n.platform),
    put('system', () => [high.platform, high.platformVersion, high.architecture, high.bitness + ' Bit'].filter(Boolean).join(', ')),
    put('language', () => n.language), put('languages', () => n.languages.join(', ')), put('locale', () => Intl.DateTimeFormat().resolvedOptions().locale), put('tz', () => Intl.DateTimeFormat().resolvedOptions().timeZone),
    put('now', () => new Date().toString()), put('numbers', () => (1234567.89).toLocaleString()),
    put('screen', () => `${screen.width} × ${screen.height}`), put('avail', () => `${screen.availWidth} × ${screen.availHeight}`), put('depth', () => screen.colorDepth + ' Bit'), put('dpr', () => devicePixelRatio),
    put('scheme', () => mq('(prefers-color-scheme: dark)') ? 'dark' : 'light'), put('motion', () => mq('(prefers-reduced-motion: reduce)') ? 'reduce' : 'normal'), put('gamut', () => ['rec2020', 'p3', 'srgb'].find(g => mq(`(color-gamut: ${g})`))), put('hdr', () => mq('(dynamic-range: high)') ? 'HDR' : 'SDR'),
    put('cores', () => n.hardwareConcurrency), put('mem', () => n.deviceMemory && n.deviceMemory + ' GB'), put('touch', () => n.maxTouchPoints),
    put('gpuVendor', () => gl.getExtension('WEBGL_debug_renderer_info') && gl.getParameter(37445)), put('gpu', () => gl.getParameter(37446)), put('texture', () => gl.getParameter(gl.MAX_TEXTURE_SIZE)),
    put('canvas', () => { const c = Object.assign(document.createElement('canvas'), { width: 260, height: 60 }), x = c.getContext('2d'); x.fillStyle = '#f60'; x.fillRect(100, 5, 80, 40); x.fillStyle = '#069'; x.font = '17px Arial'; x.fillText('SlaxxNet 64 😺 ßÄ', 4, 24); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(90,200,120)'; x.arc(70, 30, 26, 0, 7); x.fill(); return hash(c.toDataURL()); }),
    put('audio', async () => { const a = new OfflineAudioContext(1, 5000, 44100), o = a.createOscillator(), k = a.createDynamicsCompressor(); o.type = 'triangle'; o.frequency.value = 9000; o.connect(k).connect(a.destination); o.start(); return hash((await a.startRendering()).getChannelData(0).buffer); }),
    put('fonts', () => { const x = document.createElement('canvas').getContext('2d'), w = f => { x.font = '64px ' + f; return x.measureText('mmMwWLliI0O&@').width; }, base = ['monospace', 'serif', 'sans-serif'], b = base.map(w);
      return ['Arial', 'Helvetica Neue', 'Segoe UI', 'Segoe UI Variable', 'Calibri', 'Cambria', 'Consolas', 'Menlo', 'Monaco', 'SF Pro', 'Avenir', 'Futura', 'Gill Sans', 'Hiragino Sans', 'Ubuntu', 'Cantarell', 'DejaVu Sans', 'Liberation Sans', 'Noto Sans', 'Roboto', 'Inter', 'Courier New', 'Georgia', 'Verdana', 'Comic Sans MS', 'Times New Roman', 'Trebuchet MS', 'Impact', 'Tahoma', 'Helvetica', 'Optima', 'Papyrus'].filter(f => base.some((q, i) => w(`"${f}", ${q}`) !== b[i])).join(', '); }),
    put('cookies', () => n.cookieEnabled ? 'yes' : 'no'), put('dnt', () => n.doNotTrack === '1' ? 'yes' : 'no'), put('gpc', () => n.globalPrivacyControl ? 'yes' : 'no'), put('pdf', () => n.pdfViewerEnabled ? 'yes' : 'no'), put('plugins', () => n.plugins.length),
    put('net', () => `${n.connection.effectiveType}, ${n.connection.downlink} Mbit/s, ${n.connection.rtt} ms`), put('battery', async () => { const b = await n.getBattery(); return `${Math.round(b.level * 100)} %${b.charging ? ' ⚡' : ''}`; }),
    put('devices', async () => { const d = await n.mediaDevices.enumerateDevices(), z = k => d.filter(x => x.kind === k).length; return `${z('audioinput')} / ${z('audiooutput')} / ${z('videoinput')}`; }),
    put('voices', async () => { let v = speechSynthesis.getVoices(); if (!v.length) { await new Promise(o => { speechSynthesis.onvoiceschanged = o; setTimeout(o, 700); }); v = speechSynthesis.getVoices(); } return v.length; }),
    put('drm', async () => { const has = async (s, rob) => n.requestMediaKeySystemAccess(s, [{ initDataTypes: ['cenc'], videoCapabilities: [{ contentType: 'video/mp4;codecs="avc1.42E01E"', robustness: rob }] }]).then(() => true, () => false); return await has('com.widevine.alpha', 'SW_SECURE_CRYPTO') ? 'Widevine' : 'no'; }),
  ]);
  const { battery, now, net, ...fixed } = r; r.id = (await hash(JSON.stringify(Object.entries(fixed).sort()))).toUpperCase().match(/.{4}/g).join('-');
  parent.postMessage({ probe: new URLSearchParams(location.search).get('n'), r }, location.origin);
})();
