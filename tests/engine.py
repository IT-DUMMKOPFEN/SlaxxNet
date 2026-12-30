"""Checks that a finished package searches the whole browser with the engine chosen in SlaxxNet, in a new profile and
   in one that an older version has used. usage: python tests/engine.py <program>   (needs playwright, no browser of its own)"""
import asyncio, json, os, pathlib, shutil, subprocess, sys, tempfile
from playwright.async_api import async_playwright
EXT = pathlib.Path(__file__).resolve().parent.parent / 'extension'; LINUX = sys.platform.startswith('linux'); BASE = 'chrome-extension://ddjpiigghfpfbmgcidkeepfbpgbohnkc/'
GET = "import('chrome://resources/js/cr.js').then(m=>m.sendWithPromise('getSearchEnginesList')).then(l=>[...l.defaults,...(l.others||[]),...(l.extensions||[])].filter(x=>x.default).map(x=>[x.name,x.url]))"
fails = []
def ok(name, cond, info=''): print('ok  ' if cond else 'FAIL', name, info, flush=True); cond or fails.append(name)
async def session(pw, home, job, *more):
    # on Linux the start script prepares the profile, so it has to choose the folder itself
    env = {**os.environ, 'XDG_CONFIG_HOME': home} if LINUX else os.environ; place = [] if LINUX else ['--user-data-dir=' + home]
    p = subprocess.Popen([sys.argv[1], *place, '--remote-debugging-port=9556', '--no-first-run', *more], env=env)
    for i in range(60):
        await asyncio.sleep(1)
        try: b = await pw.chromium.connect_over_cdp('http://127.0.0.1:9556', timeout=5000); break
        except Exception: pass
    else: raise SystemExit('browser did not start')
    await asyncio.sleep(3)
    try: return await job(b.contexts[0])
    finally:
        await (await b.new_browser_cdp_session()).send('Browser.close'); await asyncio.sleep(4)
        try: p.wait(20)
        except subprocess.TimeoutExpired: p.kill()
async def check(name, c):
    g = await c.new_page(); await g.goto('chrome://settings/search'); await g.wait_for_timeout(1500); d = await g.evaluate(GET)
    ok(name + ': SlaxxNet is the default search', len(d) == 1 and d[0][0] == 'SlaxxNet' and 'slaxxnet=1' in d[0][1], d)
    s = await c.new_page(); await s.goto(BASE + 'engine.html')
    for eng, want in (('qwant', 'https://www.qwant.com/?q=SID+%26+Chip+%C3%BC'), ('google', 'https://www.google.com/search?q=SID+%26+Chip+%C3%BC')):
        await s.click(f'label:has([value={eng}])'); await s.wait_for_timeout(700)
        t = await c.new_page(); urls = []; t.on('request', lambda r: urls.append(r.url) if r.is_navigation_request() else None)
        try: await t.goto(d[0][1].replace('%s', 'SID+%26+Chip+%C3%BC') if d else 'about:blank', wait_until='commit', timeout=15000)
        except Exception: pass
        await t.wait_for_timeout(4000); ok(f'{name}: address bar goes to {eng}', want in urls and eng in (t.url if t.url.startswith('http') else eng), [t.url, *urls[:8]]); await t.close()
async def main():
    async with async_playwright() as pw:
        await session(pw, tempfile.mkdtemp(), lambda c: check('new profile', c))
        home, old = tempfile.mkdtemp(), pathlib.Path(tempfile.mkdtemp()) / 'extension'; shutil.copytree(EXT, old)
        m = json.loads((old / 'manifest.json').read_text(encoding='utf-8')); del m['chrome_settings_overrides']; m['permissions'] = [x for x in m['permissions'] if x not in ('bookmarks', 'favicon', 'webRequest', 'alarms', 'notifications', 'offscreen')]; m['version'] = '0.5.0'; (old / 'manifest.json').write_text(json.dumps(m), encoding='utf-8')
        mark = pathlib.Path(home) / 'SlaxxNet/.slaxxnet-search'; pref = mark.parent / 'Default/Preferences'
        if LINUX: pref.parent.mkdir(parents=True); pref.write_text('{"spellcheck":{"dictionaries":["de","en-US"]}}'); mark.touch()
        async def before(c):
            g = await c.new_page(); await g.goto('chrome://settings/search'); await g.wait_for_timeout(1500); d = await g.evaluate(GET); ok('older version had another default', all(x[0] != 'SlaxxNet' for x in d), d)
            if LINUX: # somebody who had picked an engine by hand
                await g.evaluate("import('chrome://settings/settings.js').then(async m=>{const b=m.SearchEnginesBrowserProxyImpl.getInstance(),l=await b.getSearchEnginesList();const x=[...l.defaults,...l.others].find(x=>!x.default&&x.canBeDefault);b.setDefaultSearchEngine(x.id,0,null)})"); await g.wait_for_timeout(1500); print('picked by hand', await g.evaluate(GET))
            s = await c.new_page(); await s.goto(BASE + 'start.html'); await s.evaluate("chrome.storage.local.set({probe:'da'})")
        await session(pw, home, before, '--load-extension=' + str(old))
        if LINUX: mark.unlink()
        async def after(c):
            await check('after the update', c); s = await c.new_page(); await s.goto(BASE + 'start.html'); ok('settings are kept', await s.evaluate("chrome.storage.local.get('probe').then(x=>x.probe)") == 'da'); ok('new permissions are there', await s.evaluate("!!(chrome.bookmarks&&chrome.webRequest&&chrome.alarms&&chrome.notifications&&chrome.offscreen)") and await s.evaluate("chrome.management.getSelf().then(x=>x.enabled)"))
        await session(pw, home, after)
        if LINUX: ok('spell checking is kept', json.loads(pref.read_text())['spellcheck']['dictionaries'] == ['de', 'en-US'])
    print('FAILED: ' + ', '.join(fails) if fails else 'all passed'); sys.exit(bool(fails))
asyncio.run(main())
