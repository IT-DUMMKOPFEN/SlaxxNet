"""Asks the real services from inside the browser and reports. Never fails the build: services may block data centres.
   usage: python3 tests/live.py /path/to/helium [screenshot folder]"""
import asyncio, datetime, pathlib, sys, tempfile
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; EXE, OUT = sys.argv[1], pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else tempfile.mkdtemp()); OUT.mkdir(exist_ok=True, parents=True)
def day(n): return (datetime.date.today() + datetime.timedelta(days=n)).isoformat()
async def main():
    async with async_playwright() as p:
        ctx = await p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path=EXE, headless=False, viewport={'width': 1500, 'height': 1000}, locale='de-DE', color_scheme='dark', args=['--no-sandbox', f'--load-extension={ROOT}/extension', '--lang=de'], ignore_default_args=['--disable-extensions', '--enable-automation'])
        pg = await ctx.new_page(); pg.on('console', lambda m: m.type in ('warning', 'error') and print('   console:', m.text[:300], flush=True)); await pg.wait_for_timeout(2500); base = 'chrome-extension://ddjpiigghfpfbmgcidkeepfbpgbohnkc/'
        for a, b, one in (('BER', 'JFK', False), ('MUC', 'BKK', False), ('HAM', 'PMI', True)):
            try:
                await pg.goto(base + 'flights.html'); await pg.click(f'[data-one={str(one).lower()}]'); await pg.fill('#from', a); await pg.keyboard.press('Enter'); await pg.fill('#to', b); await pg.keyboard.press('Enter'); await pg.fill('#out', day(45)); one or await pg.fill('#back', day(55)); await pg.click('#go'); await pg.wait_for_selector('.flight, .found [role=alert], .found .card p[role=status]:not(:has(+ .sk))', timeout=90000)
                l = await pg.eval_on_selector_all('.flight', "e=>e.map(x=>[x.dataset.price,x.dataset.stops,x.dataset.min,!!x.querySelector('.buy a'),x.querySelector('.who b').textContent])"); print(f'FLIGHTS {a}-{b}:', len(l), l[:4], '' if l else (await pg.inner_text('.found'))[:200], flush=True); await pg.screenshot(path=OUT / f'live-{a}-{b}.png', full_page=True)
            except Exception as e: print(f'FLIGHTS {a}-{b}: error', str(e)[:300], flush=True)
        try:
            await pg.goto(base + 'flights.html'); print('OPTIONS', await pg.evaluate("fetch('https://mcp.kiwi.com',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/list'})}).then(r=>r.text()).then(t=>{const l=t.startsWith('{')?t:t.split('\\n').find(x=>x.startsWith('data:')).slice(5);const p=JSON.parse(l).result.tools.find(x=>x.name==='search-flight').inputSchema.properties;return JSON.stringify(Object.fromEntries(Object.entries(p).filter(([k])=>/date|flex|night/i.test(k))))})"), flush=True)
            for fo, fb in ((0, 0), (2, 0), (0, 2), (2, 2)): print(f'FLEX {fo}/{fb}:', await pg.evaluate("async([o,b,fo,fb])=>{const {find}=await import('./lib/flights.js');const r=await find({from:'HAM',to:'PMI',out:o,back:b,flexOut:fo,flexBack:fb,adults:1,cur:'EUR',lang:'de',cabin:'M',stops:'',safe:false});const c={};for(const f of r.list){const k=f.legs.map(l=>l.dep.slice(0,10)).join(' / ');c[k]=(c[k]||0)+1}return JSON.stringify([r.half,c])}", [day(45), day(52), fo, fb]), flush=True)
        except Exception as e: print('FLEX error', str(e)[:300], flush=True)
        await pg.goto(base + 'fakeshop.html')
        for u in ('thomann.de', 'reichelt.de', 'pollin.de', 'zalando.de', 'wikipedia.org'):
            try:
                await pg.fill('#shop', u); await pg.keyboard.press('Enter'); v = None
                for _ in range(400):
                    await pg.wait_for_timeout(100); v = await pg.evaluate("document.querySelector('#verdict')?.dataset.v")
                    if v and v != 'busy': break
                print(f'SHOP {u}:', v, '|', (await pg.inner_text('.fgroups')).replace('\n', ' '), flush=True); await pg.screenshot(path=OUT / f'live-{u}.png', full_page=True); await pg.reload()
            except Exception as e: print(f'SHOP {u}: error', str(e)[:300], flush=True)
        await ctx.close()
try: asyncio.run(asyncio.wait_for(main(), 600))
except Exception as e: print('live report stopped:', repr(e)[:300])
