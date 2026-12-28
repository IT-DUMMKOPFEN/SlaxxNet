// Runs inside a hidden frame. With ?files=… it first puts on the disguise, exactly like a web page would get it.
const list = JSON.parse(new URLSearchParams(location.search).get('files') || '[]').filter(f => /^spoof\/(main|opt\/[\w-]+)\.js$/.test(f));
for (const f of [...list, 'measure.js']) { const s = document.createElement('script'); s.src = f; s.async = false; document.body.append(s); }
