"""Disguise, Who am I and cookies against a local HTTPS server that reports what really arrives.
   usage: python3 tests/privacy.py /path/to/helium [screenshot folder]"""
import asyncio, http.server, json, pathlib, ssl, subprocess, sys, tempfile, threading
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; EXE = sys.argv[1]; OUT = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else tempfile.mkdtemp()); OUT.mkdir(exist_ok=True, parents=True)
fails, log = [], []
def ok(n, c, i=''): print('ok  ' if c else 'FAIL', n, i if not c else ''); c or fails.append(n)
PAGE = '''<title>t</title><script>const G=()=>{const g=document.createElement('canvas').getContext('webgl');return g&&g.getExtension('WEBGL_debug_renderer_info')?g.getParameter(37446):null};
window.R={ua:navigator.userAgent,av:navigator.appVersion,pl:navigator.platform,lang:navigator.language,langs:navigator.languages.join(),cores:navigator.hardwareConcurrency,mem:navigator.deviceMemory,sc:[screen.width,screen.height,screen.availHeight].join(),tz:Intl.DateTimeFormat().resolvedOptions().timeZone,loc:new Intl.NumberFormat().resolvedOptions().locale,off:new Date(Date.UTC(2026,6,1)).getTimezoneOffset(),str:String(new Date(0)),num:(1234.5).toLocaleString(),gpu:G(),brands:navigator.userAgentData.brands.map(b=>b.brand).join(),
native:[Date,Intl.DateTimeFormat,Function.prototype.toString,Date.prototype.getHours,Object.getOwnPropertyDescriptor(Navigator.prototype,'userAgent').get].every(f=>/\\[native code\\]/.test(Function.prototype.toString.call(f))),left:typeof __slaxxnet,own:Object.getOwnPropertyNames(navigator).length};
try{Navigator.prototype.userAgent;R.brand=false}catch(e){R.brand=true}
navigator.userAgentData.getHighEntropyValues(['platformVersion','architecture','fullVersionList']).then(x=>{R.high=JSON.stringify(x);R.done=1});localStorage.a=1</script><iframe src="/frame"></iframe>'''
class S(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def do_GET(self):
        host = self.headers['Host'].split(':')[0]; log.append((host, self.path, dict(self.headers)))
        body = f"ip=203.0.113.7\nuag={self.headers['User-Agent']}\ncolo=HAM\nhttp=http/2\nloc=DE\ntls=TLSv1.3\n" if 'trace' in self.path else PAGE if self.path in ('/', '/frame', '/two') else ''
        self.send_response(200); self.send_header('Content-Type', 'text/plain' if 'trace' in self.path else 'text/html; charset=utf-8'); self.send_header('Accept-CH', 'Sec-CH-UA-Platform-Version, Sec-CH-UA-Arch, Sec-CH-UA-Full-Version-List')
        if self.path == '/': self.send_header('Set-Cookie', 'sid=abc; Max-Age=99999; Secure; HttpOnly'); self.send_header('Set-Cookie', 'theme=dark; Max-Age=99999')
        b = body.encode(); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
async def main():
    tmp = pathlib.Path(tempfile.mkdtemp()); subprocess.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', tmp / 'k', '-out', tmp / 'c', '-days', '2', '-subj', '/CN=test'], check=True, capture_output=True)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), S); cx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); cx.load_cert_chain(tmp / 'c', tmp / 'k'); srv.socket = cx.wrap_socket(srv.socket, server_side=True); threading.Thread(target=srv.serve_forever, daemon=True).start()
    prof = tempfile.mkdtemp()
    async with async_playwright() as p:
        async def start(): return await p.chromium.launch_persistent_context(prof, executable_path=EXE, headless=False, viewport={'width': 1500, 'height': 1000}, color_scheme='dark',
            args=['--no-sandbox', f'--load-extension={ROOT}/extension', '--lang=de', '--no-proxy-server', '--ignore-certificate-errors', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', f'--host-resolver-rules=MAP * 127.0.0.1:{srv.server_port}'], ignore_default_args=['--disable-extensions', '--enable-automation'])
        ctx = await start(); errs = []; pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        for _ in range(20):
            if ctx.service_workers: break
            await asyncio.sleep(.3)
        base = 'chrome-extension://ddjpiigghfpfbmgcidkeepfbpgbohnkc/'
        async def site(host, path='/'):
            t = await ctx.new_page(); t.on('pageerror', lambda e: errs.append(host + str(e))); log.clear(); await t.goto(f'https://{host}{path}'); await t.wait_for_function('window.R&&R.done'); r = await t.evaluate('R'); f = await t.frames[1].evaluate('R'); hd = next(h for a, b, h in log if a == host and b == path); await t.close(); return r, f, {k.lower(): v for k, v in hd.items()}
        plain, _, ph = await site('beispiel.test'); ok('untouched at first', 'Linux' in plain['ua'] and 'sec-ch-ua-platform' in ph, plain)
        await pg.goto(base + 'disguise.html'); await pg.evaluate("chrome.storage.local.set({settings:{lang:'de'}})"); await pg.reload(); await pg.wait_for_selector('[data-key]')
        for k, v in dict(os='win11', browser='edge', screen='2560x1440', lang='fr-FR', tz='America_New_York', gpu='rtx4060', cores='12', mem='32').items(): await pg.select_option(f'[data-key={k}]', v); await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(400); await pg.screenshot(path=OUT / 'disguise.png', full_page=True)
        r, f, hd = await site('beispiel.test'); print(json.dumps(r)[:900]); print({k: v for k, v in hd.items() if 'sec-ch' in k or k in ('user-agent', 'accept-language')})
        ok('page: system', 'Windows NT 10.0' in r['ua'] and 'Edg/' in r['ua'] and r['pl'] == 'Win32' and r['av'] == r['ua'][8:]); ok('page: brands', 'Microsoft Edge' in r['brands'] and 'Google' not in r['brands'], r['brands'])
        ok('page: high entropy', '"platform":"Windows"' in r['high'] and '15.0.0' in r['high'] and 'Google' not in r['high'], r['high']); ok('page: hardware', r['cores'] == 12 and r['mem'] == 32 and 'RTX 4060' in (r['gpu'] or ''), [r['gpu'], r.get('why')]); ok('page: screen', r['sc'] == '2560,1440,1392', r['sc'])
        ok('page: place', r['lang'] == 'fr-FR' and r['langs'] == 'fr-FR,fr,en-US,en' and r['tz'] == 'America/New_York' and r['loc'] == 'fr-FR' and r['off'] == 240 and r['str'].startswith('Wed Dec 31 1969 19:00:00 GMT-0500') and r['num'] == '1\u202f234,5', r)
        ok('page: no traces', r['native'] and r['left'] == 'undefined' and r['own'] == 0 and r['brand'], r); ok('frame wears the same', f['ua'] == r['ua'] and f['tz'] == r['tz'] and f['gpu'] == r['gpu'])
        ok('server sees the same browser', hd['user-agent'] == r['ua'] and hd['sec-ch-ua-platform'] == '"Windows"' and 'Microsoft Edge' in hd['sec-ch-ua'] and hd['accept-language'].startswith('fr-FR,fr;q=0.9'), hd)
        r2, _, h2 = await site('beispiel.test', '/two'); ok('requested details do not leak', not any(k in h2 for k in ('sec-ch-ua-platform-version', 'sec-ch-ua-arch', 'sec-ch-ua-full-version-list')), h2)
        n, _, nh = await site('www.netflix.com'); ok('streaming stays real', n['ua'] == plain['ua'] and nh['user-agent'] == ph['user-agent'] and nh['sec-ch-ua-platform'] == ph['sec-ch-ua-platform'] and n['tz'] == plain['tz'])
        # who am I
        w = await ctx.new_page(); w.on('pageerror', lambda e: errs.append('who ' + str(e))); await w.goto(base + 'who.html'); await w.wait_for_selector('.kv', timeout=20000); await w.wait_for_timeout(300); tx = await w.inner_text('main'); (OUT / 'who.txt').write_text(tx); await w.screenshot(path=OUT / 'who.png', full_page=True)
        ok('who: ip and country', '203.0.113.7' in tx and 'Deutschland' in tx); ok('who: disguise and truth', 'RTX 4060' in tx and 'In Wirklichkeit: Linux' in tx); ok('who: server view matches', await w.locator('.kv', has_text='beim Server').locator('dd').inner_text() == r['ua']); ident = await w.inner_text('output'); print(ident)
        # exceptions through the page and the popup
        await pg.bring_to_front(); await pg.fill('[name=host]', 'https://www.beispiel.test/x'); await pg.click('.add button'); await pg.wait_for_timeout(500); e, _, eh = await site('beispiel.test'); ok('own exception', e['ua'] == plain['ua'] and eh['user-agent'] == ph['user-agent'])
        o, _, _ = await site('anders.test'); ok('others still disguised', o['pl'] == 'Win32'); await pg.fill('[name=host]', 'quatsch'); await pg.click('.add button'); await pg.wait_for_timeout(200); ok('bad address refused', await pg.locator('.tags li').count() == 1)
        # restart, restore, dice
        await ctx.close(); ctx = await start(); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); await asyncio.sleep(2); o, _, oh = await site('anders.test'); ok('survives restart', o['pl'] == 'Win32' and 'Edg/' in oh['user-agent'], o['pl'])
        await pg.goto(base + 'disguise.html'); await pg.click('#restore'); await pg.wait_for_timeout(500); o, _, oh = await site('anders.test'); ok('original is back', {k: v for k, v in o.items()} == {k: v for k, v in plain.items()} or [k for k in o if o[k] != plain[k]] in ([], ['cores']), [k for k in o if o[k] != plain[k]]); ok('original headers', oh['user-agent'] == ph['user-agent'] and oh['accept-language'] == ph['accept-language'])
        seen = set()
        for i in range(25):
            await pg.click('#dice'); await pg.wait_for_timeout(90); seen.add(tuple(await pg.eval_on_selector_all('select[data-key]', 'e=>e.map(x=>x.value)'))); 
            if await pg.locator('.warn li:not(.good)').count(): ok('dice are believable', False, await pg.inner_text('.warn')); break
        ok('dice differ', len(seen) > 15, len(seen)); ok('disguise keeps the address bar search', await pg.evaluate('chrome.declarativeNetRequest.getDynamicRules().then(r=>r.length>1&&r.some(x=>x.id===900))')); ok('dice leave the language alone', all(x[3] == '' and x[4] == '' for x in seen)); await pg.wait_for_timeout(500); o, _, _ = await site('anders.test'); ok('dice work on pages', o['gpu'] and o['gpu'] != plain['gpu'], [o['gpu'], o.get('why'), plain['gpu']])
        # popup
        po = await ctx.new_page(); await po.set_viewport_size({'width': 360, 'height': 560}); await po.add_init_script("if(chrome.tabs){chrome.tabs.query=async()=>[{id:1,url:'https://www.anders.test/',title:'Anders'}];chrome.tabs.reload=()=>{};window.close=()=>{}}"); await po.goto(base + 'popup.html'); await po.screenshot(path=OUT / 'popup2.png'); await po.click('#here'); await po.wait_for_timeout(500); o, _, _ = await site('anders.test'); ok('popup switches a site off', o['pl'] == plain['pl'])
        # cookies
        await site('shop.example.co.uk'); await site('mail.proton.me'); await pg.goto(base + 'cookies.html'); await pg.wait_for_selector('.site'); names = await pg.eval_on_selector_all('.site b', 'e=>e.map(x=>x.textContent)'); print(names)
        ok('cookies grouped', 'example.co.uk' in names and 'proton.me' in names); await pg.locator('.site', has_text='example.co.uk').locator('summary').click(position={'x': 60, 'y': 15}); await pg.wait_for_timeout(200); await pg.locator('.show').first.click(); await pg.screenshot(path=OUT / 'cookies.png')
        ok('details open', 'theme' in await pg.inner_text('.site[open]')); await pg.locator('.site', has_text='anders.test').locator('summary .btn').click(); await pg.wait_for_timeout(600); names = await pg.eval_on_selector_all('.site b', 'e=>e.map(x=>x.textContent)'); ok('one site deleted', 'anders.test' not in names, names)
        t = await ctx.new_page(); await t.goto('https://anders.test/leer'); ok('site data deleted too', await t.evaluate('localStorage.length') == 0); await t.close()
        await pg.click('#all'); ok('asks first', 'proton.me' in await pg.inner_text('.sites')); await pg.click('#yes'); await pg.wait_for_timeout(900); names = await pg.eval_on_selector_all('.site b', 'e=>e.map(x=>x.textContent)'); ok('kept site survives', names == ['proton.me'], names)
        ok('no script errors', not errs, errs); await ctx.close()
    print('FAILED: ' + ', '.join(fails) if fails else 'all passed'); sys.exit(bool(fails))
asyncio.run(main())
