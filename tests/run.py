"""Runs the extension in a real Helium/Chromium with made-up feeds and search pages (no internet needed).
   usage: python3 tests/run.py /path/to/helium [screenshot folder]"""
import asyncio, base64, io, json, pathlib, sys, tempfile
from urllib.parse import urlparse, parse_qs, quote
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
EXE, OUT = sys.argv[1], pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else tempfile.mkdtemp())
OUT.mkdir(exist_ok=True, parents=True); fails = []
def ok(name, cond, info=''):
    print('ok  ' if cond else 'FAIL', name, info); cond or fails.append(name)
def pic(n):
    im = Image.new('RGB', (480, 320), ((n * 67) % 160 + 40, (n * 41) % 150 + 50, (n * 97) % 160 + 60)); d = ImageDraw.Draw(im)
    d.ellipse((150, 70, 420, 340), fill=((n * 31) % 200 + 50, 140, 190)); b = io.BytesIO(); im.save(b, 'JPEG'); return b.getvalue()
H = ['Testmeldung: Leuchtturm bekommt neue Lampe & Hafen feiert', 'Example headline about a very long bridge that connects two small towns after eleven years of careful work', 'Testmeldung: Museum zeigt alte Heimcomputer', 'Example: city plants ten thousand trees', 'Testmeldung: Zug faehrt puenktlich', 'sechste Meldung darf nicht erscheinen']
esc = lambda s: s.replace('&', '&amp;')
def rss(kind, host):
    it = ''
    for i, x in enumerate(H):
        link = f'https://{host}/story/{i}?utm_source=flipboard'; img = f'https://img.test/{kind}{i}.jpg'
        if kind == 'google': x += ' - Reuters'; link = f'https://news.google.com/rss/articles/{i}?oc=5'
        media = {'media': f'<media:content url="{img}" type="image/jpeg" width="599"/>', 'enc': f'<enclosure url="{img}" type="image/jpeg" length="1"/>',
                 'npr': f"<content:encoded><![CDATA[<img src='{img}'/><p>x</p><img src='https://media.npr.org/include/images/tracking/npr-rss-pixel.png?story=1'/>]]></content:encoded>"}.get(kind, '')
        it += f'<item><title>{esc(x)}</title><link>{esc(link)}</link><pubDate>Mon, 28 Dec 2026 0{i}:12:00 GMT</pubDate>{media}</item>'
    return f'<?xml version="1.0"?><rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>c</title>{it}</channel></rss>'
def atom():
    return '<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom">' + ''.join(f'<entry><title>{esc(x)}</title><link rel="alternate" type="text/html" href="https://www.nbcsports.com/n/{i}"/><published>2026-12-28T05:06:21Z</published></entry>' for i, x in enumerate(H)) + '</feed>'
A, B, C = 'https://www.c64-wiki.de/wiki/SID', 'https://de.wikipedia.org/wiki/MOS_Technology_SID', 'https://example.org/sid?utm_source=x'
ck = lambda u: 'https://www.bing.com/ck/a?!&&p=1&u=a1' + base64.urlsafe_b64encode(u.encode()).decode().rstrip('=') + '&ntb=1'
BING = '<ol id="b_results">' + ''.join(f'<li class="b_algo"><h2><a href="{esc(ck(u))}">{t}</a></h2><div class="b_caption"><p>{s}</p></div></li>' for u, t, s in [(A, 'SID – C64-Wiki', 'Beispieltext zum Soundchip.'), (B, 'MOS Technology SID', 'Kurz.')]) + '</ol>'
YAHOO = ''.join(f'<div class="dd algo algo-sr"><div class="compTitle"><a href="https://r.search.yahoo.com/_ylt=x/RV=2/RE=1/RO=10/RU={quote(u, safe="")}/RK=2/RS=y-"><h3>{t}</h3></a></div><div class="compText">Etwas laengerer Beispieltext fuer Treffer.</div></div>' for u, t in [(B, 'MOS Technology SID'), (C, '<b>Beispiel</b> SID')])
BRAVE = ''.join(f'<section class="neu"><a href="{u}"><h3>{t}</h3></a><div>Diese Seite hat umbenannte Klassen, der Notfall-Leser greift hier ein und findet den Text.</div></section>' for u, t in [(B + '#Geschichte', 'SID bei Wikipedia'), ('https://csdb.dk/', 'CSDb'), ('javascript:alert(1)', 'boese')])
QWANT = json.dumps({'status': 'success', 'data': {'result': {'items': {'mainline': [{'type': 'ads', 'items': [{'url': 'https://ad.test', 'title': 'Werbung'}]}, {'type': 'web', 'items': [{'url': A + '/', 'title': '<b>SID</b> im Wiki', 'desc': '<img src=x onerror=alert(1)>Text'}, {'url': 'https://hvsc.c64.org/', 'title': 'HVSC', 'desc': 'Sammlung'}]}]}}}})
seen, down = [], set()
async def route(r):
    u = urlparse(r.request.url); q = parse_qs(u.query)
    if u.scheme == 'chrome-extension': return await r.continue_()
    seen.append((r.request.url, await r.request.all_headers()))
    send = lambda b, ct='text/html; charset=utf-8', st=200: r.fulfill(status=st, body=b, content_type=ct, headers={'access-control-allow-origin': '*'})
    h = u.hostname
    if h in down: return await r.abort()
    if h == 'img.test': return await send(pic(sum(map(ord, u.path))), 'image/jpeg')
    if h == 'flipboard.com': return await send(rss('media', 'apnews.com'), 'text/xml')
    if h == 'news.google.com': return await send(rss('google', h), 'text/xml')
    if h in ('www.pbs.org', 'rss.nytimes.com'): return await send(rss('media', h), 'text/xml')
    if h == 'feeds.npr.org': return await send(rss('npr', 'www.npr.org'), 'text/xml')
    if h == 'www.cbssports.com': return await send(rss('enc', h), 'text/xml')
    if h == 'www.espn.com' and 'rss' in u.path: return await send(rss('none', h), 'text/xml')
    if h == 'www.nbcsports.com' and 'atom' in u.path: return await send(atom(), 'text/xml')
    if h in ('www.espn.com', 'www.nbcsports.com'): return await send(f'<meta property="og:image" content="https://img.test/{h}{u.path}.jpg">')
    if h == 'api.github.com': return await send(json.dumps({'tag_name': 'v99.1.0'}), 'application/json')
    if h == 'www.google.com': return await send('<noscript><meta content="0;url=/httpservice/retry/enablejs?sei=1"></noscript>')
    if h == 'www.bing.com': return await send(BING if q.get('first') == ['1'] else '<ol id="b_results"></ol>')
    if h.endswith('search.yahoo.com'): await asyncio.sleep(3.2); return await send(YAHOO)
    if h == 'search.brave.com': return await send(BRAVE)
    if h == 'de.wikipedia.org': return await send(json.dumps({'query': {'search': [{'title': 'MOS Technology SID', 'snippet': 'Der <span class="searchmatch">SID</span> ist'}]}}), 'application/json')
    if h == 'api.search.brave.com':
        good = (await r.request.all_headers()).get('x-subscription-token') == 'geheim'
        return await r.fulfill(status=200 if good else 401, content_type='application/json', headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, body=json.dumps({'web': {'results': [{'url': 'https://sidmusic.org/', 'title': 'Per <b>Schluessel</b>', 'description': 'x'}]}}))
    if h == 'api.qwant.com': return await send(QWANT, 'application/json')
    if h == 'www.netflix.com': return await send('<title>Testseite</title>')
    await r.abort()
async def main():
    async with async_playwright() as p:
        ctx = await p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path=EXE, headless=False, viewport={'width': 1640, 'height': 1000}, locale='de-DE', color_scheme='dark', timezone_id='Europe/Berlin',
            args=['--no-sandbox', f'--load-extension={ROOT}/extension', '--lang=de'], ignore_default_args=['--disable-extensions', '--enable-automation'])
        await ctx.route('**/*', route)
        errs = []; pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('chrome://newtab'); await pg.wait_for_timeout(2500)
        base = pg.url.rsplit('/', 1)[0]; print(pg.url)
        base = await pg.evaluate("chrome.runtime.getURL('')"); await pg.goto(base + 'start.html'); await pg.wait_for_selector('.story'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=OUT / 'start-night.png')
        n = await pg.eval_on_selector_all('.src', 'e=>e.map(x=>[x.querySelector("h3 a").textContent,x.querySelectorAll(".story").length,x.querySelectorAll("img").length])')
        ok('8 sources with 5 stories', len(n) == 8 and all(x[1] == 5 for x in n), n)
        ok('pictures everywhere except Reuters', all((x[2] == 5) != (x[0] == 'Reuters') for x in n))
        first = await pg.eval_on_selector('.story', 'e=>[e.href,e.textContent]'); ok('tracking removed, entity decoded', 'utm_' not in first[0] and '& Hafen' in first[1], first)
        ok('Reuters suffix removed', ' - Reuters' not in await pg.inner_text('.block'))
        ok('no cookies or referrer sent', not any('cookie' in h or 'referer' in h for _, h in seen))
        ok('update is announced', '99.1.0' in await pg.inner_text('#top'))
        ok('first steps offers 4 items', await pg.locator('.step').count() == 4)
        for i in range(4):
            await pg.locator('.menu>button').nth(i).click(); ok(f'menu {i} opens alone', await pg.locator('.drop:visible').count() == 1)
        await pg.locator('.menu>button').nth(0).click(); await pg.screenshot(path=OUT / 'menu.png'); await pg.keyboard.press('Escape')
        # day / English / theme
        await pg.locator('#top > .ib').nth(1).click(); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT / 'start-day.png'); ok('day mode', await pg.evaluate('document.documentElement.dataset.mode') == 'day')
        await pg.locator('#top > .ib').nth(0).click(); await pg.wait_for_timeout(400); ok('English', 'News' in await pg.inner_text('.block h2'))
        await pg.locator('#top > .ib').nth(0).click(); await pg.locator('#top > .ib').nth(1).click()
        await pg.locator('.menu .ib').click(); await pg.locator('.th').nth(1).click(); await pg.wait_for_timeout(600); await pg.locator('.set select').nth(0).select_option('live'); await pg.wait_for_timeout(1500); await pg.screenshot(path=OUT / 'theme-live.png')
        await pg.reload(); await pg.wait_for_selector('.story'); ok('settings survive reload', await pg.evaluate('document.documentElement.dataset.bg') == 'live')
        # feed failures
        down.update({'www.pbs.org', 'flipboard.com'}); before = len(seen); await pg.locator('.block .btn').first.click(); await pg.wait_for_timeout(2500)
        tx = await pg.eval_on_selector_all('.src', 'e=>e.slice(0,3).map(x=>x.innerText)'); ok('dead feed keeps old stories', 'Älterer Stand' in tx[2] and 'Museum' in tx[2]); ok('AP falls back to Google News', 'Museum' in tx[0] and 'Älterer' not in tx[0])
        await pg.evaluate("chrome.storage.local.remove('feed_pbs')"); await pg.reload(); await pg.wait_for_timeout(1500); ok('dead feed without cache is explained', 'nicht erreichbar' in await pg.inner_text('.src:nth-child(3)')); down.clear()
        # search
        await pg.evaluate("chrome.storage.local.remove('settings')"); await pg.goto(base + 'start.html'); await pg.fill('.find input', 'SID & Chip'); await pg.keyboard.press('Enter'); await pg.wait_for_selector('.hits li', timeout=9000)
        order = await pg.eval_on_selector_all('.hits a.t', 'e=>e.map(x=>x.href)'); await pg.wait_for_timeout(2500); after = await pg.eval_on_selector_all('.hits a.t', 'e=>e.map(x=>x.href)')
        await pg.screenshot(path=OUT / 'search.png'); print(after)
        ok('late engine only appends', after[:len(order)] == order and len(after) > len(order)); ok('duplicates merged', len(after) == 5, len(after)); ok('no scripts, ads', not any('javascript' in x or 'ad.test' in x for x in after))
        st = await pg.eval_on_selector_all('.state a', 'e=>e.map(x=>x.className)'); ok('engine states', st == ['blocked'] + ['ok'] * 5, st)
        ok('query encoded', any('q=SID%20%26%20Chip' in u for u, _ in seen))
        ok('three engines on Wikipedia hit', await pg.locator('.hits li', has=pg.locator(f'a[href^="{B}"]')).locator('.by span').count() == 4)
        # polite pause, open in tabs, Brave key
        g = sum('google.com/search' in u for u, _ in seen); await pg.reload(); await pg.wait_for_timeout(4200)
        ok('blocked engine is not asked again', sum('google.com/search' in u for u, _ in seen) == g); await pg.screenshot(path=OUT / 'search2.png')
        k = len(ctx.pages); await pg.locator('.rest .btn').first.click(); await pg.wait_for_timeout(600); ok('blocked engine opens in a tab', len(ctx.pages) == k + 1); await ctx.pages[-1].close(); await pg.bring_to_front()
        g = sum('google.com/search' in u for u, _ in seen); await pg.locator('.rest .btn').nth(1).click(); await pg.wait_for_timeout(4000); ok('asked again on request', sum('google.com/search' in u for u, _ in seen) == g + 1)
        for key, want in (('falsch', 'key'), ('geheim', 'ok')):
            await pg.locator('.menu .ib').click() if not await pg.locator('.txt').is_visible() else None
            await pg.fill('.txt', key); await pg.keyboard.press('Tab'); await pg.wait_for_timeout(4200); ok('Brave key ' + key, 'ok' if (c := await pg.locator('.state a').nth(3).get_attribute('class')) == want else '', c)
        ok('Brave result via key', await pg.locator('a[href="https://sidmusic.org/"]').count() == 1); ok('key goes only to Brave', all('api.search.brave.com' in u for u, x in seen if 'x-subscription-token' in x))
        await pg.screenshot(path=OUT / 'key.png')
        # popup next to a streaming page
        nf = await ctx.new_page(); await nf.goto('https://www.netflix.com/title/1'); po = await ctx.new_page()
        await po.set_viewport_size({'width': 360, 'height': 420}); await po.add_init_script("const o=chrome.tabs&&chrome.tabs.query;if(o)chrome.tabs.query=async()=>[{url:'https://www.netflix.com/title/1',title:'Testseite'}]")
        await po.goto(base + 'popup.html'); await ctx.grant_permissions(['clipboard-read', 'clipboard-write']); await po.click('.now .btn'); await po.wait_for_timeout(200)
        ok('link copied', await po.evaluate('navigator.clipboard.readText()') == 'https://www.netflix.com/title/1'); await po.screenshot(path=OUT / 'popup.png')
        await pg.set_viewport_size({'width': 760, 'height': 900}); await pg.goto(base + 'start.html'); await pg.wait_for_timeout(1200); await pg.screenshot(path=OUT / 'narrow.png'); ok('no sideways scroll', await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        real = [e for e in errs if 'ERR_FAILED' not in e and '401' not in e]; ok('no script errors', not real, real); await ctx.close()
    print('FAILED: ' + ', '.join(fails) if fails else 'all passed'); sys.exit(bool(fails))
asyncio.run(main())
