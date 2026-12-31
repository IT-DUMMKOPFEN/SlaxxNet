"""Fakeshop or not and flight prices in a real Helium, against a small local server that plays all services.
   usage: python3 tests/shops.py /path/to/helium [screenshot folder]"""
import asyncio, datetime, http.server, json, pathlib, ssl, subprocess, sys, tempfile, threading
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
EXE, OUT = sys.argv[1], pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else tempfile.mkdtemp()); OUT.mkdir(exist_ok=True, parents=True); fails, hits, asked = [], [], []; state = {'kiwi': 'ok', 'lists': True}
def ok(name, cond, info=''): print('ok  ' if cond else 'FAIL', name, info, flush=True); cond or fails.append(name)
now = datetime.datetime.now(datetime.UTC); ago = lambda d: (now - datetime.timedelta(days=d)).strftime('%Y-%m-%dT%H:%M:%SZ')
LIST = '\n'.join(f'fake{i}.example' for i in range(300)) + '\n'
SHOP = lambda body, foot: f'<html lang="de"><title>Shop</title><body><h1>Mein Shop</h1><p>{"Schöne Waren für Haus und Garten, jetzt in den Warenkorb legen. " * 9}</p>{body}<a href="/a">A</a><a href="/b">B</a><a href="/c">C</a><a href="/agb">AGB</a>{foot}</body></html>'
IMP = '<html><body>Laden GmbH, Hauptstr. 5, 12345 Berlin, Tel. +49 30 1234567, info@guter-laden.de, HRB 12345, USt-IdNr. DE 123 456 789</body></html>'
def seg(a, b, dep, arr, mins, c, n, fc, tc): return {'from': a, 'to': b, 'fromCity': fc, 'toCity': tc, 'departureTime': dep, 'arrivalTime': arr, 'durationSeconds': mins * 60, 'carrier': c, 'carrierName': n, 'flightNumber': c + '12' + str(mins % 10), 'cabinClass': 'Economy'}
def way(mins, *s): return {'from': s[0]['from'], 'to': s[-1]['to'], 'departureTime': s[0]['departureTime'], 'arrivalTime': s[-1]['arrivalTime'], 'durationSeconds': mins * 60, 'stops': len(s) - 1, 'segments': list(s)}
def trip(p, u, o, i): return {'price': p, 'bookingUrl': u, 'totalDurationSeconds': 0, 'baggage': {'personalItem': 1, 'cabinBag': 1, 'checkedBag': 0}, 'outbound': o, 'inbound': i}
D, B = '2027-03-10', '2027-03-20'
NON = way(570, seg('BER', 'JFK', D + 'T10:00:00', D + 'T14:30:00', 570, 'UA', 'United Airlines', 'Berlin', 'New York')); NONB = way(500, seg('JFK', 'BER', B + 'T18:00:00', '2027-03-21T07:20:00', 500, 'UA', 'United Airlines', 'New York', 'Berlin'))
ONE = way(760, seg('BER', 'LIS', D + 'T06:00:00', D + 'T08:40:00', 220, 'TP', 'TAP Portugal', 'Berlin', 'Lissabon'), seg('LIS', 'JFK', D + 'T10:00:00', D + 'T13:40:00', 460, 'TP', 'TAP Portugal', 'Lissabon', 'New York')); ONEB = way(700, seg('JFK', 'KEF', B + 'T20:00:00', '2027-03-21T06:00:00', 330, 'FI', 'Icelandair', 'New York', 'Reykjavik'), seg('KEF', 'BER', '2027-03-21T07:30:00', '2027-03-21T12:40:00', 250, 'FI', 'Icelandair', 'Reykjavik', 'Berlin'))
TWO = way(1300, seg('BER', 'LHR', D + 'T06:00:00', D + 'T07:10:00', 130, 'BA', 'British Airways', 'Berlin', 'London'), seg('LGW', 'BOS', D + 'T13:00:00', D + 'T16:00:00', 480, 'BA', 'British Airways', 'London', 'Boston'), seg('BOS', 'JFK', D + 'T16:45:00', D + 'T18:00:00', 75, 'B6', 'JetBlue', 'Boston', 'New York'))
def kiwi(q):
    l = [trip(612, 'https://kiwi.com/u/direkt', NON, NONB), trip(389, 'https://kiwi.com/u/eins', ONE, ONEB)] if q['sort'] == 'duration' else [trip(389, 'https://kiwi.com/u/eins', ONE, ONEB), trip(341.5, 'https://evil.test/x', TWO, ONEB)]
    if q['flyTo'] == 'LAX': l = [trip(700, 'https://kiwi.com/u/lax', way(600, seg('NRT', 'LAX', D + 'T17:00:00', D + 'T10:00:00', 600, 'NH', 'ANA', 'Tokio', 'Los Angeles')), None)]
    return {'query': 'x', 'currency': q['currency'], 'resultsCount': len(l), 'itineraries': l, 'error': None}
class Web(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def send(self, body, type='text/html; charset=utf-8', code=200):
        b = body.encode(); self.send_response(code); self.send_header('Content-Type', type); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_POST(self):
        q = json.loads(self.rfile.read(int(self.headers['Content-Length']))); hits.append(self.headers['Host'].split(':')[0]); a = q['params']['arguments']; asked.append(a)
        if state['kiwi'] != 'ok': return self.send('busy', code=503)
        self.send('event: message\ndata: ' + json.dumps({'jsonrpc': '2.0', 'id': 1, 'result': {'structuredContent': kiwi(a), 'content': []}}) + '\n\n', 'text/event-stream')
    def do_GET(self):
        h = self.headers['Host'].split(':')[0]; p = self.path; hits.append(h); js = 'application/json'
        if h == 'raw.githubusercontent.com': return self.send(LIST + 'boeser-shop.de\n' if state['lists'] else '', 'text/plain', 200 if state['lists'] else 404)
        if h == 'data.iana.org': return self.send(json.dumps({'services': [[['com', 'shop', 'test'], ['https://rdap.test/']]]}), js)
        if h == 'rdap.test': d = p.split('/')[-1]; return self.send(json.dumps({'events': [{'eventAction': 'registration', 'eventDate': ago(12 if 'neu' in d else 4000)}]}), js)
        if h == 'web.archive.org': return self.send(json.dumps([['timestamp'], ['20120501000000']] if 'guter' in p else []), js)
        if h == 'ec.europa.eu': return self.send(json.dumps({'isValid': '123456789' in p, 'userError': 'VALID' if '123456789' in p else 'INVALID'}), js)
        if h.endswith('guter-laden.de'): return self.send(IMP if 'impressum' in p else SHOP('PayPal Rechnung', '<a href="/impressum">Impressum</a><a href="/widerruf">Widerruf</a>'))
        if 'zalandoo-neu' in h or 'neu-' in h: return self.send(SHOP('-80% -75% -90% Zahlung: Vorkasse', ''))
        self.send('<title>x</title><body><h1>Seite</h1>')
def serve():
    d = tempfile.mkdtemp(); subprocess.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', d + '/k', '-out', d + '/c', '-days', '2', '-subj', '/CN=t'], check=True, capture_output=True)
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Web); c = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); c.load_cert_chain(d + '/c', d + '/k'); s.socket = c.wrap_socket(s.socket, server_side=True); threading.Thread(target=s.serve_forever, daemon=True).start(); return s.server_port
async def main():
    port = serve()
    async with async_playwright() as p:
        ctx = await p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path=EXE, headless=False, viewport={'width': 1500, 'height': 1000}, locale='de-DE', color_scheme='dark', ignore_https_errors=True,
            args=['--no-sandbox', f'--load-extension={ROOT}/extension', '--lang=de', f'--host-resolver-rules=MAP *:443 127.0.0.1:{port}, MAP *:80 127.0.0.1:1', '--ignore-certificate-errors', '--no-proxy-server'], ignore_default_args=['--disable-extensions', '--enable-automation'])
        errs = []; pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); await pg.wait_for_timeout(2000); base = 'chrome-extension://ddjpiigghfpfbmgcidkeepfbpgbohnkc/'; await pg.goto(base + 'fakeshop.html'); await ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
        async def check(u):
            hits.clear(); await pg.fill('#shop', u); await pg.keyboard.press('Enter')
            for _ in range(150):
                await pg.wait_for_timeout(100); v = await pg.evaluate("document.querySelector('#verdict')?.dataset.v")
                if v and v != 'busy': return v, await pg.inner_text('.fgroups')
            return None, ''
        v, x = await check('https://www.boeser-shop.de/angebot'); ok('listed shop is red', v == 'listed' and 'Verbraucherzentrale' in x, v)
        v, x = await check('guter-laden.de'); ok('honest shop has no warning signs', v == 'clear' and all(k in x for k in ('gültig', 'Impressum mit', '2012', 'Widerruf')), [v, x]); ok('and is not called safe', 'kein Beweis' in await pg.inner_text('#verdict')); await pg.screenshot(path=OUT / 'shop-ok.png', full_page=True)
        v, x = await check('zalandoo-neu.shop'); ok('imitation is red', v == 'red' and all(k in x for k in ('zalando.de', 'registriert am', 'Vorkasse', 'Kein Impressum', '70 %')), [v, x]); await pg.screenshot(path=OUT / 'shop-bad.png', full_page=True)
        v, x = await check('amazon.de'); ok('well-known shop', v == 'known', v); v, x = await check('unbekannt.de'); ok('too little information', v in ('grey', 'yellow'), [v, x]); await pg.fill('#shop', 'kein shop'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300); ok('nonsense is refused', 'keine gültige' in await pg.inner_text('.card >> nth=0'))
        await check('guter-laden.de'); o = pg.locator('.others a'); ok('other services', await o.count() == 9 and 'scamadviser.com/check-website/guter-laden.de' in await pg.inner_html('.others')); tip = await pg.inner_text('.page'); ok('tips are there', all(k in tip for k in ('Zahlungsarten bis zum Ende', 'Impressum gegenlesen', 'Schon bezahlt?')))
        async with ctx.expect_page() as w: await o.first.click()
        await (await w.value).close(); await pg.bring_to_front(); ok('address waits in the clipboard', await pg.evaluate('navigator.clipboard.readText()') == 'https://guter-laden.de')
        # the warning while browsing
        t = await ctx.new_page(); hits.clear(); await t.goto('https://shop.boeser-shop.de/'); await t.wait_for_timeout(1500); await t.screenshot(path=OUT / 'shop-bar.png'); bar = await t.evaluate("!!window.__slaxxnetBar||[...document.documentElement.children].some(e=>e.style.zIndex==='2147483647')"); ok('listed page gets a warning bar', bar); ok('without asking anybody', set(hits) <= {'shop.boeser-shop.de', 'favicon'}, set(hits)); badge = await ctx.service_workers[0].evaluate("chrome.tabs.query({url:'https://shop.boeser-shop.de/*'}).then(x=>chrome.action.getBadgeText({tabId:x[0].id}))"); ok('and a mark on the button', badge == '!', badge)
        await t.goto('https://guter-laden.de/'); await t.wait_for_timeout(800); ok('other pages do not', not await t.evaluate("[...document.documentElement.children].some(e=>e.style.zIndex==='2147483647')")); await pg.uncheck('#guard'); await pg.wait_for_timeout(300); await t.goto('https://boeser-shop.de/'); await t.wait_for_timeout(1000); ok('warning can be switched off', not await t.evaluate("[...document.documentElement.children].some(e=>e.style.zIndex==='2147483647')")); await t.close()
        state['lists'] = False; await pg.evaluate("chrome.storage.local.remove(['shops_vz','shops_wl','shops_os'])"); await pg.reload(); v, x = await check('guter-laden.de'); ok('missing lists are admitted', v == 'grey' and 'nicht abrufbar' in x, [v, x[:200]])
        # flights
        await pg.goto(base + 'flights.html'); hits.clear(); await pg.fill('#from', 'berl'); await pg.wait_for_selector('#l_from li'); ok('airport suggestions', 'BER' in await pg.inner_text('#l_from li >> nth=0')); await pg.screenshot(path=OUT / 'flights-form.png'); await pg.keyboard.press('Enter'); await pg.fill('#to', 'jfk'); await pg.keyboard.press('Tab'); ok('code is enough', await pg.input_value('#to') == 'New York (JFK)', await pg.input_value('#to')); await pg.fill('#out', D); await pg.fill('#back', B); ok('nothing sent before the search', not hits, hits); await pg.click('#go'); await pg.wait_for_selector('.flight', timeout=20000)
        ok('question to Kiwi', asked[0]['departureDate'] == '10/03/2027' and asked[0]['returnDate'] == '20/03/2027' and {a['sort'] for a in asked} == {'price', 'duration'} and asked[0]['flyFrom'] == 'BER', asked[0])
        col = lambda k: pg.eval_on_selector_all('.flight', f"e=>e.map(x=>+x.dataset.{k})"); ok('sorted by price, doubles removed', await col('price') == [341.5, 389, 612], await col('price')); await pg.click('[data-s=stops]'); ok('sorted by stops', await col('stops') == [0, 2, 3], await col('stops')); await pg.click('[data-s=time]'); m = await col('min'); ok('sorted by duration', m == sorted(m) and m[0] == 1070, m)
        x = await pg.inner_text('.flights'); ok('airlines, stops and waiting times', all(k in x for k in ('TAP Portugal', 'Icelandair', '1 Umstieg: Lissabon 1 h 20', 'Direktflug', 'Günstigster', 'Schnellster', '389')), x[:500]); links = await pg.eval_on_selector_all('.buy a', 'e=>e.map(x=>x.href)'); ok('booking links only to Kiwi.com', sorted(links) == ['https://kiwi.com/u/direkt', 'https://kiwi.com/u/eins'], links)
        await pg.click('[data-s=price]'); await pg.locator('.flight').nth(0).locator('summary').click(); d = await pg.locator('.flight').nth(0).inner_text(); ok('airport change and tight connection', 'anderer Flughafen' in d and 'knapp' in d, d[-400:]); await pg.locator('.flight').nth(1).locator('.buy button').click(); await pg.wait_for_timeout(700); dots = await pg.eval_on_selector_all('.dots text', 'e=>e.map(x=>x.textContent)'); ok('stopovers on the map', dots == ['BER Berlin', 'LIS Lissabon · 1 h 20', 'JFK New York', 'KEF Reykjavik · 1 h 30'] or len(dots) == 4 and any('LIS' in z and '1 h 20' in z for z in dots), dots); await pg.locator('.mapcard').scroll_into_view_if_needed(); await pg.screenshot(path=OUT / 'flights.png', full_page=True)
        vb = await pg.get_attribute('.map svg', 'viewBox'); await pg.locator('.maptools .btn').first.click(); ok('map zooms', vb != await pg.get_attribute('.map svg', 'viewBox')); ok('no map service asked', set(hits) == {'mcp.kiwi.com'}, set(hits)); ok('other portals', await pg.locator('a[href*="kayak.de/flights/BER-JFK/2027-03-10/2027-03-20"]').count() == 1)
        await pg.click('[data-one=true]'); await pg.fill('#from', 'tokio'); await pg.keyboard.press('Enter'); await pg.fill('#to', 'LAX'); await pg.keyboard.press('Enter'); await pg.fill('#out', D); await pg.click('#go'); await pg.wait_for_selector('.flight[data-price="700"]'); w = [float(z) for z in (await pg.get_attribute('.map svg', 'viewBox')).split()]; ok('Pacific without a jump, one way', w[2] < 5000 and 'returnDate' not in asked[-1], w); await pg.screenshot(path=OUT / 'flights-pacific.png')
        # both ways, each with its own play; the server answers 10 and 20 March
        await pg.click('[data-one=false]'); await pg.fill('#from', 'BER'); await pg.keyboard.press('Enter'); await pg.fill('#to', 'JFK'); await pg.keyboard.press('Enter'); await pg.fill('#out', '2027-03-11'); await pg.fill('#back', '2027-03-18'); await pg.select_option('#q_flexOut', '1'); await pg.select_option('#q_flexBack', '2'); await pg.click('#go'); await pg.wait_for_selector('.flight[data-price="389"]'); a = asked[-1]; ok('own play for each way', (a.get('departureDateFlexDays'), a.get('returnDateFlexDays'), a['returnDate']) == (1, 2, '18/03/2027'), a); x = await pg.inner_text('.flight >> nth=1'); ok('other days are marked, one booking for both', all(k in x for k in ('1 Tag früher', '2 Tage später', 'Hin und zurück buchen', 'zusammen')), x); await pg.evaluate('scrollTo(0,0)'); await pg.set_viewport_size({'width': 1500, 'height': 1900}); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT / 'flights-flex.png')
        state['kiwi'] = 'down'; await pg.click('#go'); await pg.wait_for_selector('[role=alert]'); ok('failure is said, portals stay', 'nicht erreichbar' in await pg.inner_text('.found') and await pg.locator('.found a').count() == 5)
        ok('no script errors', not errs, errs); await ctx.close()
    print('FAILED: ' + ', '.join(fails) if fails else 'all passed'); sys.exit(bool(fails))
asyncio.run(main())
