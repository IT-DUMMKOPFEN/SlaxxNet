"""Runs the extension in a real Helium/Chromium with made-up feeds and search pages (no internet needed).
   usage: python3 tests/run.py /path/to/helium [screenshot folder]"""
import asyncio, io, json, pathlib, sys, tempfile
from urllib.parse import urlparse, parse_qs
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
DAYS = ['2026-12-%02d' % d for d in range(28, 32)] + ['2027-01-01']
def weather(q):
    us = float(q['longitude'][0]) < 0
    return json.dumps({'timezone': 'America/Chicago' if us else 'Europe/Berlin', 'current': {'temperature_2m': -5.0 if us else 4.4, 'weather_code': 73 if us else 61, 'is_day': 0 if us else 1}, 'daily': {'time': DAYS, 'weather_code': [73, 0, 2, 45, 95] if us else [61, 3, 55, 1, 0], 'temperature_2m_max': [-2, 0, 3, 5, 10] if us else [6, 7, 5, 4, 2], 'temperature_2m_min': [-11, -8, -4, 0, 2] if us else [1, 2, 0, -1, -3], 'precipitation_probability_max': [80, 0, 10, 20, None]}})
RATES = [{'date': '2026-12-28', 'base': 'EUR', 'quote': k, 'rate': v} for k, v in dict(USD=1.2, GBP=0.86, CHF=0.93, JPY=182.5, CAD=1.61, AUD=1.77, DKK=7.46, SEK=10.9, NOK=11.8, PLN=4.22, CZK=24.3, TRY=50.1, CNY=8.3, ISK=147.0, ADA=8.1).items()]
LONG = '<title>Lange Seite</title><style>body{margin:0;width:100%}header{position:fixed;top:0;height:50px;width:100%;background:#f0f}main div{height:500px}aside{position:sticky;top:0;height:20px;background:#0ff}</style><header></header><main><aside></aside>' + ''.join(f'<div style="background:rgb({i*6},{255-i*6},{i%2*200})"></div>' for i in range(40)) + '</main>'
seen, down = [], set()
IT = {'www.heise.de': 'heise', 'rss.golem.de': 'golem', 'www.security-insider.de': 'si', 'www.sportschau.de': 'ard'}
def special(kind): # the shape of the real feeds: Atom with pictures in the content, RSS with a counting pixel, Atom 0.3 with doubles
    out = ''
    for i, x in enumerate(H):
        x = esc(x); img = f'https://img.test/{kind}{i}.jpg'
        if kind == 'heise': out += f'<entry><title type="html">{x}</title><link href="https://www.heise.de/news/{i}.html?wt_mc=rss.red.ho.atom&amp;x=1"/><updated>2026-12-28T0{i}:12:00+01:00</updated><summary type="html">Kurzer Text aus der Technik.</summary><content type="html">&lt;p&gt;&lt;img src="{img}" /&gt;&lt;/p&gt;</content></entry>'
        elif kind == 'ard': out += f'<entry><title>{x}</title><link rel="alternate" href="https://www.sportschau.de/s/{i}.html"/><id>{i}</id><issued>2026-12-28T0{i}:12:00Z</issued><summary>Kurzer Text aus dem Sport.</summary><content type="text/html" mode="escaped">&lt;img src="{img}"/&gt;&lt;br/&gt;Text</content></entry>' * (2 if i == 0 else 1)
        elif kind == 'golem': out += f'<item><title>{x}</title><link>https://www.golem.de/news/{i}.html</link><pubDate>Mon, 28 Dec 2026 0{i}:12:00 +0100</pubDate><description>Kurzer Text aus der Technik. &lt;img src="https://cpx.golem.de/cpx.php?class=17" alt="" width="1" height="1" /&gt;</description><content:encoded><![CDATA[<img src="{img}" width="416" height="234"/><p>x</p>]]></content:encoded></item>'
        else: out += f'<item><title>{x}</title><link>https://www.security-insider.de/a-{i}/</link><pubDate>Mon, 28 Dec 2026 0{i}:12:00 +0100</pubDate><description>Kurzer Text aus der Technik.</description><enclosure url="{img.replace("https", "http")}" type="image/jpeg" length="10000"/></item>'
    if kind in ('heise', 'ard'): return f'<?xml version="1.0"?><feed xmlns="{"http://www.w3.org/2005/Atom" if kind == "heise" else "http://purl.org/atom/ns#"}">{out}</feed>'
    return f'<?xml version="1.0"?><rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel>{out}</channel></rss>'
def retro(h): # no picture in the feed, Latin-9 encoding, Blogger's tiny thumbnails
    host = {'commodore-news.com': 'www.commodore-news.com'}.get(h, h); it = ''.join(f'<item><title>{esc(x)} für ß</title><link>http{"" if "indie" in h else "s"}://{host}/news/{i}/de</link><pubDate>Fri, 25 Dec 2026 1{i}:26:00 GMT</pubDate><description>Neues für alte Rechner.</description>' + (f'<media:thumbnail url="https://img.test/a/s72-c/{i}.jpg" height="72" width="72"/>' if 'indie' in h else f'<media:content url="https://img.test/t{i}.jpg" type="image/jpeg"/>' if 'time' in h else '') + '</item>' for i, x in enumerate(H))
    return f'<?xml version="1.0" encoding="ISO-8859-15"?><rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/"><channel>{it}</channel></rss>'.encode('iso-8859-15')
RETRO = ('commodore-news.com', 'www.commodore-news.com', 'www.amiga-news.de', 'www.indieretronews.com', 'www.timeextension.com')
SOON = '2099-01-01T06:00:00+00:00'
def dwd(): a = dict(alert_id='x1', status='actual', response_type='prepare', severity='moderate', event_de='STURMBÖEN', event_en='gale-force gusts', headline_de='x', description_de='Es treten Sturmböen auf.', description_en='Gusts.', instruction_de='Türen und Fenster schließen.', instruction_en='Close windows.', onset='2026-12-28T00:00:00+00:00', expires=SOON); return {'alerts': [a, {**a, 'alert_id': 'alt', 'event_de': 'ABGELAUFEN', 'expires': '2020-01-01T00:00:00+00:00'}, {**a, 'alert_id': 't', 'event_de': 'PROBE', 'status': 'test'}, {**a, 'alert_id': 'x2', 'event_de': 'ORKAN', 'severity': 'extreme'}]}
DE = {'www.n-tv.de': 'enc', 'www.spiegel.de': 'enc', 'www.tagesschau.de': 'npr', 'www.faz.net': 'media', 'www.deutschlandfunk.de': 'none'}
async def route(r):
    u = urlparse(r.request.url); q = parse_qs(u.query)
    if u.scheme == 'chrome-extension': return await r.continue_()
    seen.append((r.request.url, await r.request.all_headers()))
    send = lambda b, ct='text/html; charset=utf-8', st=200: r.fulfill(status=st, body=b, content_type=ct, headers={'access-control-allow-origin': '*'})
    h = u.hostname
    if h in down: return await r.abort()
    if h == 'img.test': return await send(pic(sum(map(ord, u.path))), 'image/jpeg')
    if h in DE and ('rss' in u.path): return await send(rss(DE[h], h).replace('<pubDate>', '<description><![CDATA[<p>Kurzer Text &amp; mehr, der die Meldung in ein oder zwei Saetzen erklaert.</p>]]></description><pubDate>' if h != 'www.deutschlandfunk.de' else '<pubDate>'), 'text/xml')
    if h == 'www.deutschlandfunk.de': return await send(f'<meta property="og:image" content="https://img.test/{"logo" if u.path[-1] in "012" else u.path}.jpg"><meta property="og:description" content="Aus dem Artikel">')
    if h in IT and 'story' not in u.path: return await send(special(IT[h]), 'text/xml')
    if h in RETRO: return await send(retro(h), 'text/xml') if 'rss' in r.request.url or 'feeds' in r.request.url else await send(f'<meta property="og:image" content="https://img.test{u.path}.jpg">')
    if h == 'api.brightsky.dev': return await send(json.dumps(dwd()), 'application/json')
    if h == 'api.weather.gov': return await send(json.dumps({'features': []}), 'application/geo+json')
    if h == 'air-quality-api.open-meteo.com': return await send(json.dumps({'current': {'european_aqi': 47, 'us_aqi': 162, 'pm2_5': 12.4, 'pm10': 20, 'nitrogen_dioxide': 30, 'ozone': None}}), 'application/json')
    if h == 'flipboard.com': return await send(rss('media', 'apnews.com'), 'text/xml')
    if h == 'news.google.com': return await send(rss('google', h), 'text/xml')
    if h in ('www.pbs.org', 'rss.nytimes.com'): return await send(rss('media', h), 'text/xml')
    if h == 'feeds.npr.org': return await send(rss('npr', 'www.npr.org'), 'text/xml')
    if h == 'www.cbssports.com': return await send(rss('enc', h), 'text/xml')
    if h == 'www.espn.com' and 'rss' in u.path: return await send(rss('none', h), 'text/xml')
    if h == 'www.nbcsports.com' and 'atom' in u.path: return await send(atom(), 'text/xml')
    if h in ('www.espn.com', 'www.nbcsports.com'): return await send(f'<meta property="og:image" content="https://img.test/{h}{u.path}.jpg">')
    if h == 'api.github.com': return await send(json.dumps({'tag_name': 'v99.1.0'}), 'application/json')
    if h == 'api.open-meteo.com': return await send(weather(q), 'application/json')
    if h == 'geocoding-api.open-meteo.com': return await send(json.dumps({'results': [{'name': 'Green Bay', 'latitude': 44.52, 'longitude': -88.02, 'country_code': 'US', 'admin1': 'Wisconsin'}, {'name': 'Falsch', 'latitude': 1, 'longitude': 1, 'country_code': 'CA'}]}), 'application/json')
    if h == 'api.frankfurter.dev': return await send(json.dumps(RATES), 'application/json')
    if h in ('www.google.com', 'www.qwant.com'): return await send('<title>Suche</title>' + h)
    if h == 'lang.test': return await send(LONG)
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
        ok('21 sources with 5 stories', len(n) == 21 and all(x[1] == 5 for x in n), n)
        ok('pictures where there are any', all(x[2] == {'Reuters': 0, 'Deutschlandfunk': 2}.get(x[0], 5) for x in n), n)
        hd = await pg.locator('.block h2').all_inner_texts(); ok('German news below the American ones', hd == ['Nachrichten USA', 'Nachrichten Deutschland', 'IT-News DE', 'Retro-News', 'Sport USA', 'Sport DE'], hd); blk = pg.locator('.block').nth(1); ok('German stories have a teaser', await blk.locator('.story p').count() == 25 and 'Kurzer Text & mehr' in await blk.inner_text() and 'Aus dem Artikel' in await blk.inner_text() and await pg.locator('.block').nth(0).locator('.story p').count() == 0); await blk.scroll_into_view_if_needed(); await pg.wait_for_timeout(700); await blk.screenshot(path=OUT / 'german.png'); await pg.evaluate('scrollTo(0,0)')
        it = pg.locator('.block').nth(2); side = pg.locator('.side'); de = side.locator('.block').nth(1)
        ok('IT news: Heise, Golem, Security-Insider with text and time', await it.locator('h3 a').all_inner_texts() == ['heise online', 'Golem.de', 'Security-Insider'] and await it.locator('.story p').count() == 15 and await it.locator('.story small').count() == 15 and 'wt_mc' not in await it.inner_html())
        ok('German sports: only Sportschau, no doubles', await de.locator('h3 a').all_inner_texts() == ['Sportschau'] and await de.locator('.story p').count() == 5 and await de.locator('.story small').count() == 5 and len(set(await de.locator('.story b').all_inner_texts())) == 5)
        bb = [await x.bounding_box() for x in (side.locator('.block').nth(0), de)]; ok('German sports beside the American ones', abs(bb[0]['y'] - bb[1]['y']) < 2 and bb[1]['x'] >= bb[0]['x'] + bb[0]['width'], bb)
        rt = pg.locator('.block').nth(3); ok('retro news in old encodings, thumbnails enlarged', 'für ß' in await rt.inner_text() and '/s400/' in await rt.inner_html() and await rt.locator('.story p').count() == 20, await rt.locator('h3 a').all_inner_texts())
        for x, f in ((rt, 'retro.png'), (it, 'it.png'), (side, 'sport.png')): await x.scroll_into_view_if_needed(); await pg.wait_for_timeout(700); await x.screenshot(path=OUT / f)
        await pg.evaluate('scrollTo(0,0)')
        first = await pg.eval_on_selector('.story', 'e=>[e.href,e.textContent]'); ok('tracking removed, entity decoded', 'utm_' not in first[0] and '& Hafen' in first[1], first)
        ok('Reuters suffix removed', ' - Reuters' not in await pg.inner_text('.block'))
        ok('no cookies or referrer sent', not any('cookie' in h or 'referer' in h for _, h in seen))
        ok('update is announced', '99.1.0' in await pg.inner_text('#top'))
        ok('first steps offers 4 items', await pg.locator('.step').count() == 4)
        bar = await pg.inner_text('#top'); ok('three streaming menus', all(x in bar for x in ('Streaming DE', 'Streaming UK', 'Streaming US')))
        for i in range(7):
            await pg.locator('#top .menu>button').nth(i).click(); ok(f'menu {i} opens alone', await pg.locator('.drop:visible').count() == 1)
        await pg.locator('#top .menu>button').nth(4).click(); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT / 'menu.png')
        for i, c in enumerate(('DE', 'UK', 'US')):
            m = pg.locator('#top .menu', has=pg.get_by_role('button', name='Streaming ' + c, exact=True)); g = [await m.locator('section').nth(k).locator('a').all_inner_texts() for k in range(3)]; ok(f'{c}: three groups, Plex is free', len(g[0]) > 18 and 'Plex' in g[0] and 'Netflix' in g[2] and await m.locator('h4').all_text_contents() == ['Frei', 'Nur Anmeldung', 'Bezahldienst'], [len(x) for x in g])
        await pg.keyboard.press('Escape')
        # bookmarks
        await pg.evaluate("(async()=>{const f=await chrome.bookmarks.create({parentId:'1',title:'C64 <b>Ordner</b>'});await chrome.bookmarks.create({parentId:f.id,title:'Lemon',url:'https://lang.test/lemon'});await chrome.bookmarks.create({parentId:'1',title:'Testseite',url:'https://lang.test/'});await chrome.bookmarks.create({parentId:'1',title:'Skript',url:'javascript:alert(1)'})})()")
        first = pg.locator('#top .menu>button').first; ok('bookmarks left of the news', await first.inner_text() == 'Lesezeichen' and await pg.locator('#top .menu>button').nth(1).inner_text() == 'Nachrichten'); await first.click(); await pg.wait_for_selector('.bm')
        ok('folders and bookmarks listed', 'Testseite' in await pg.inner_text('.bms') and 'C64 <b>Ordner</b>' in await pg.inner_text('.bms') and 'Skript' not in await pg.inner_text('.bms'), await pg.inner_text('.bms')); await pg.locator('.kids summary').click(); await pg.wait_for_selector('text=Lemon'); await pg.screenshot(path=OUT / 'bookmarks.png')
        async with ctx.expect_page() as w: await pg.locator('.bm', has_text='Lemon').click()
        await pg.wait_for_timeout(500); tb = await pg.evaluate("chrome.tabs.query({active:true}).then(x=>x.map(y=>y.pendingUrl||y.url))"); ok('bookmark opens in a new tab', tb == ['https://lang.test/lemon'] and pg.url.endswith('start.html'), tb); await (await w.value).close(); await pg.bring_to_front(); await pg.fill('.marks .txt', 'TESTseite'); ok('bookmark search', await pg.locator('.bm').all_inner_texts() == ['Testseite']); await pg.keyboard.press('Escape')
        # warnings and air
        await pg.wait_for_selector('.weather.de .al'); al = await pg.locator('.weather.de .al b').all_inner_texts(); ok('warnings: worst first, no old or test ones', al == ['ORKAN', 'STURMBÖEN'], al); await pg.locator('.weather.de .al').first.locator('summary').click(); ok('warning says what to do', 'Fenster schließen' in await pg.inner_text('.weather.de .al')); await pg.screenshot(path=OUT / 'warn.png'); await pg.locator('.weather.de .al').first.locator('summary').click()
        ok('no warnings for the USA', 'Keine amtlichen Warnungen' in await pg.inner_text('.weather.us .lamp')); ok('air quality with its own scale', 'mäßig' in await pg.inner_text('.weather.de .lung') and '47' in await pg.inner_text('.weather.de .lung') and '162' in await pg.inner_text('.weather.us .lung') and 'ungesund' in await pg.inner_text('.weather.us .lung'))
        down.update({'api.weather.gov', 'api.brightsky.dev'}); await pg.evaluate("chrome.storage.local.remove('alerts_us').then(()=>chrome.storage.local.get('alerts_de')).then(x=>chrome.storage.local.set({alerts_de:{...x.alerts_de,at:1}}))"); await pg.reload(); await pg.wait_for_selector('.weather.de .unsure'); await pg.wait_for_selector('.weather.us .unsure')
        ok('unreachable is never shown as no warnings', 'nicht abrufbar' in await pg.inner_text('.weather.us .lamp') and 'Keine' not in await pg.inner_text('.weather.us .lamp') and 'ORKAN' in await pg.inner_text('.weather.de .lamp') and 'letzter Stand' in await pg.inner_text('.weather.de .lamp')); down.clear(); await pg.reload(); await pg.wait_for_selector('.story')
        # day / English / theme
        await pg.locator('#top > .ib').nth(1).click(); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT / 'start-day.png'); ok('day mode', await pg.evaluate('document.documentElement.dataset.mode') == 'day')
        await pg.locator('#top > .ib').nth(0).click(); await pg.wait_for_timeout(400); ok('English', 'News' in await pg.inner_text('.block h2'))
        await pg.locator('#top > .ib').nth(0).click(); await pg.locator('#top > .ib').nth(1).click()
        await pg.locator('#top .menu .ib').click(); await pg.locator('.th').nth(1).click(); await pg.wait_for_timeout(600); await pg.locator('.set select').nth(0).select_option('live'); await pg.wait_for_timeout(1500); await pg.screenshot(path=OUT / 'theme-live.png')
        await pg.reload(); await pg.wait_for_selector('.story'); ok('settings survive reload', await pg.evaluate('document.documentElement.dataset.bg') == 'live')
        # feed failures
        down.update({'www.pbs.org', 'flipboard.com'}); before = len(seen); await pg.locator('.block .btn').first.click(); await pg.wait_for_timeout(2500)
        tx = await pg.eval_on_selector_all('.src', 'e=>e.slice(0,3).map(x=>x.innerText)'); ok('dead feed keeps old stories', 'Älterer Stand' in tx[2] and 'Museum' in tx[2]); ok('AP falls back to Google News', 'Museum' in tx[0] and 'Älterer' not in tx[0])
        await pg.evaluate("chrome.storage.local.remove('feed_pbs')"); await pg.reload(); await pg.wait_for_timeout(1500); ok('dead feed without cache is explained', 'nicht erreichbar' in await pg.inner_text('.src:nth-child(3)')); down.clear()
        # clock and weather
        await pg.evaluate("chrome.storage.local.set({settings:{lang:'de',braveKey:'alt',engines:{google:false}}})"); await pg.goto(base + 'start.html'); await pg.wait_for_selector('.wdays'); await pg.wait_for_timeout(1200)
        berlin = await pg.evaluate("new Date().toLocaleTimeString('de-DE',{timeZone:'Europe/Berlin'})"); shown = await pg.inner_text('.clock'); ok('clock shows German time', shown[:5] == berlin[:5] and len(shown) == 8, [shown, berlin])
        us, de = await pg.inner_text('.weather.us'), await pg.inner_text('.weather.de'); ok('Milwaukee left, Berlin right', 'Milwaukee' in us and '-5°' in us and 'Schnee' in us and 'Berlin' in de and '4°' in de and 'Ortszeit' in us, [us, de]); await pg.screenshot(path=OUT / 'start-night.png')
        bx = [await pg.locator(x).bounding_box() for x in ('.weather.us', '.find', '.weather.de', '.clock')]; ok('layout', bx[0]['x'] + bx[0]['width'] <= bx[1]['x'] and bx[1]['x'] + bx[1]['width'] <= bx[2]['x'] and bx[3]['y'] < bx[1]['y'], bx)
        await pg.click('.weather.us .unit'); await pg.wait_for_timeout(500); ok('Fahrenheit for both', '23°' in await pg.inner_text('.weather.us') and '40°' in await pg.inner_text('.weather.de')); await pg.click('.weather.de .unit')
        await pg.click('.weather.us .city'); await pg.fill('.weather.us .txt', 'green'); await pg.wait_for_timeout(700); await pg.screenshot(path=OUT / 'city.png'); ok('city search', await pg.locator('.weather.us .clist button').all_inner_texts() == ['Green Bay\nWisconsin'], await pg.locator('.weather.us .clist button').all_inner_texts())
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(500); await pg.reload(); await pg.wait_for_selector('.wdays'); ok('city is remembered', 'Green Bay' in await pg.inner_text('.weather.us'))
        await pg.click('.weather.de .city'); await pg.fill('.weather.de .txt', 'munch'); await pg.wait_for_timeout(100); ok('umlauts are optional', 'München' in await pg.inner_text('.weather.de .clist')); await pg.keyboard.press('Escape'); await pg.click('.weather.de .city')
        # search goes straight to the chosen engine
        await pg.fill('.find input', 'SID & Chip'); await pg.keyboard.press('Enter'); await pg.wait_for_url('https://www.google.com/**'); ok('Google by default', pg.url == 'https://www.google.com/search?q=SID%20%26%20Chip', pg.url)
        await pg.goto(base + 'engine.html'); await pg.click('label:has([value=qwant])'); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT / 'engine.png'); await pg.goto(base + 'start.html'); await pg.fill('.find input', 'x'); await pg.click('.go'); await pg.wait_for_url('https://www.qwant.com/**'); ok('engine can be changed', pg.url.endswith('?q=x'))
        await pg.goto('https://www.google.com/search?q=SID+%26+Chip&slaxxnet=1'); ok('browser search follows the engine', pg.url == 'https://www.qwant.com/?q=SID+%26+Chip', pg.url); await pg.goto('https://www.google.com/search?q=eigene'); ok('ordinary Google pages stay', pg.url == 'https://www.google.com/search?q=eigene')
        sw = ctx.service_workers[0]; await sw.evaluate("chrome.storage.local.get('settings').then(x=>chrome.storage.local.set({settings:{...x.settings,showIt:false,showRetro:false,showSport:false}}))"); await pg.goto(base + 'start.html'); await pg.wait_for_selector('.story'); hd = await pg.locator('.block h2').all_inner_texts(); ok('blocks can be hidden one by one', hd == ['Nachrichten USA', 'Nachrichten Deutschland', 'Sport DE'], hd)
        await pg.goto(base + 'start.html'); st = await pg.evaluate("chrome.storage.local.get('settings').then(x=>x.settings)"); ok('old search settings are gone', 'braveKey' not in st and 'engines' not in st, st)
        # calculator
        await pg.goto(base + 'calc.html'); await pg.wait_for_selector('.eq'); await pg.wait_for_timeout(300); await pg.keyboard.type('1.234,5*2'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200); ok('calculator', await pg.input_value('.screen') == '2469', await pg.input_value('.screen')); await pg.keyboard.type('+10%'); await pg.keyboard.press('Enter'); ok('goes on with the result', await pg.input_value('.screen') == '2715,9', await pg.input_value('.screen'))
        await pg.keyboard.type('7'); ok('new number starts afresh', await pg.input_value('.screen') == '7'); await pg.keyboard.press('Escape'); await pg.keyboard.type('1/0'); await pg.keyboard.press('Enter'); ok('division by zero explained', 'null' in await pg.inner_text('.result')); await pg.keyboard.press('Escape')
        for k in '7 × 8'.split(): await pg.locator('.keys button', has_text=k).first.click()
        await pg.click('.eq'); ok('keys work', await pg.input_value('.screen') == '56'); await pg.screenshot(path=OUT / 'calc.png')
        # currency
        await pg.goto(base + 'currency.html'); await pg.wait_for_selector('.big'); ok('converter', '120,00 USD' in await pg.inner_text('.big'), await pg.inner_text('.big')); await pg.fill('.screen', '2×50+20'); ok('calculates in the amount', '144,00 USD' in await pg.inner_text('.big')); await pg.click('#swap'); ok('swap', '100,00 EUR' in await pg.inner_text('.big'), await pg.inner_text('.big')); ok('no crypto', await pg.locator('option[value=ADA]').count() == 0); await pg.screenshot(path=OUT / 'currency.png')
        down.add('api.frankfurter.dev'); await pg.locator('.duo .btn', has_text='aktualisieren').click(); await pg.wait_for_timeout(500); ok('old rates stay usable', 'letzte Stand' in await pg.inner_text('.duo') and 'EUR' in await pg.inner_text('.big')); down.clear()
        # screenshots: real capture of a long page
        await pg.set_viewport_size({'width': 1200, 'height': 700}); lp = await ctx.new_page(); await lp.goto('https://lang.test/'); await pg.bring_to_front(); await pg.goto(base + 'shot.html'); await pg.wait_for_selector('.tab')
        async def shot(k):
            async with ctx.expect_page(timeout=90000) as w: await pg.locator('.tab', has_text='Lange Seite').locator('.btn').nth(k).click()
            r = await w.value; r.on('pageerror', lambda e: errs.append('shot ' + str(e))); await r.wait_for_selector('img.shot', timeout=20000); await r.wait_for_function("[...document.querySelectorAll('img.shot')].every(i=>i.naturalWidth)")
            return r, await r.eval_on_selector_all('img.shot', '''e=>e.map(i=>{const c=document.createElement('canvas');c.width=1;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,300,0,1,i.naturalHeight,0,0,1,i.naturalHeight);const d=c.getContext('2d').getImageData(0,0,1,c.height).data;return {w:i.naturalWidth,h:i.naturalHeight,px:Array.from({length:c.height},(_,y)=>[d[4*y],d[4*y+1],d[4*y+2]].join())}})''')
        r, v = await shot(0); vh = await lp.evaluate('innerHeight'); k = v[0]['w'] / await lp.evaluate('outerWidth'); ok('visible part', len(v) == 1 and abs(v[0]['h'] - vh * await lp.evaluate('devicePixelRatio')) < 3, [v[0]['w'], v[0]['h'], vh]); await r.close(); await pg.bring_to_front()
        r, v = await shot(1); px = sum((x['px'] for x in v), []); dp = await lp.evaluate('devicePixelRatio'); full = await lp.evaluate('document.scrollingElement.scrollHeight') * dp; print([(x['w'], x['h']) for x in v], full)
        ok('whole page, split in two', len(v) == 2 and abs(len(px) - full) <= 2, [len(v), len(px), full]); near = lambda p, *w: all(abs(int(x) - y) <= 4 for x, y in zip(p.split(','), w)); pink = sum(near(p, 255, 0, 255) for p in px); ok('header only once', near(px[int(35 * dp)], 255, 0, 255) and pink <= 52 * dp, pink) # Helium adds slight noise to canvases
        at = lambda i: px[int((20 + 500 * i + 250) * dp)]; ok('every strip in place', all(near(at(i), i * 6, 255 - i * 6, i % 2 * 200) for i in range(40)), [(i, at(i)) for i in range(40)])
        ok('page is put back', await lp.evaluate("scrollY===0&&!document.querySelector('[data-slaxxshot],#__slaxxshot')&&getComputedStyle(document.querySelector('header')).visibility==='visible'")); ok('file name', (await r.get_attribute('a[download]', 'download')).startswith('SlaxxNet_lang.test_')); await r.close(); await lp.close(); await pg.bring_to_front()
        # popup next to a streaming page
        nf = await ctx.new_page(); await nf.goto('https://www.netflix.com/title/1'); po = await ctx.new_page()
        await po.set_viewport_size({'width': 360, 'height': 640}); await po.add_init_script("const o=chrome.tabs&&chrome.tabs.query;if(o)chrome.tabs.query=async()=>[{url:'https://www.netflix.com/title/1',title:'Testseite'}]")
        await po.goto(base + 'popup.html'); await ctx.grant_permissions(['clipboard-read', 'clipboard-write']); await po.click('.now .btn'); await po.wait_for_timeout(200)
        ok('link copied', await po.evaluate('navigator.clipboard.readText()') == 'https://www.netflix.com/title/1'); await po.screenshot(path=OUT / 'popup.png')
        await pg.set_viewport_size({'width': 760, 'height': 900}); await pg.goto(base + 'start.html'); await pg.wait_for_timeout(1200); await pg.screenshot(path=OUT / 'narrow.png'); ok('no sideways scroll', await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        real = [e for e in errs if 'ERR_FAILED' not in e]; ok('no script errors', not real, real); await ctx.close()
    print('FAILED: ' + ', '.join(fails) if fails else 'all passed'); sys.exit(bool(fails))
asyncio.run(main())
