"""The tools of version 0.7 in a real Helium, with a small redirect server of our own (no internet needed).
   usage: python3 tests/tools.py /path/to/helium [screenshot folder]"""
import asyncio, http.server, io, json, pathlib, ssl, subprocess, sys, tempfile, threading
from PIL import Image
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
EXE, OUT = sys.argv[1], pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else tempfile.mkdtemp()); OUT.mkdir(exist_ok=True, parents=True); fails, hits = [], []
def ok(name, cond, info=''): print('ok  ' if cond else 'FAIL', name, info, flush=True); cond or fails.append(name)
GO = {'bit.ly/a': 'https://tinyurl.com/b', 'tinyurl.com/b': 'https://ziel.test/seite?utm_source=kurz&id=7', 'ziel.test/seite': 'https://ende.test/', 'bit.ly/loop': 'https://bit.ly/loop', 'bit.ly/app': 'spotify:track:1', 'bit.ly/puny': 'http://xn--pple-43d.test/setup.exe'}
class Web(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        k = self.headers['Host'].split(':')[0] + self.path.split('?')[0]; hits.append((k, dict(self.headers))); to = GO.get(k); b = b'<title>x</title>' if k != 't.co/x' else b'<head><noscript><META http-equiv="refresh" content="0;URL=https://ziel.test/ausderseite"></noscript></head>'
        self.send_response(301 if to else 200); to and self.send_header('Location', to); self.send_header('Content-Type', 'text/html'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
def serve():
    d = tempfile.mkdtemp(); subprocess.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', d + '/k', '-out', d + '/c', '-days', '2', '-subj', '/CN=t'], check=True, capture_output=True)
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Web); c = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); c.load_cert_chain(d + '/c', d + '/k'); s.socket = c.wrap_socket(s.socket, server_side=True); threading.Thread(target=s.serve_forever, daemon=True).start(); return s.server_port
async def main():
    port = serve()
    async with async_playwright() as p:
        ctx = await p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path=EXE, headless=False, viewport={'width': 1400, 'height': 900}, locale='de-DE', color_scheme='dark', ignore_https_errors=True, accept_downloads=True,
            args=['--no-sandbox', f'--load-extension={ROOT}/extension', '--lang=de', f'--host-resolver-rules=MAP *:443 127.0.0.1:{port}, MAP *:80 127.0.0.1:1', '--ignore-certificate-errors', '--no-proxy-server'], ignore_default_args=['--disable-extensions', '--enable-automation'])
        errs = []; pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); await pg.wait_for_timeout(2000); await pg.goto('chrome-extension://ddjpiigghfpfbmgcidkeepfbpgbohnkc/start.html'); base = await pg.evaluate("chrome.runtime.getURL('')"); await ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
        async def until(js):
            for _ in range(100):
                if await pg.evaluate(js): return
                await pg.wait_for_timeout(100)
            ok('waited too long for ' + js, False)
        clip = lambda: pg.evaluate('navigator.clipboard.readText()')
        # link cleaner
        await pg.goto(base + 'clean.html'); await pg.fill('textarea', 'https://www.heise.de/a.html?utm_source=x&seite=2'); ok('cleaner', await pg.inner_text('.linkout') == 'https://www.heise.de/a.html?seite=2' and 'utm_source' in await pg.inner_text('.card')); await pg.click('#copy'); await pg.wait_for_timeout(200); ok('clean link copied', await clip() == 'https://www.heise.de/a.html?seite=2'); await pg.screenshot(path=OUT / 'clean.png')
        # short links
        await pg.goto(base + 'unshort.html')
        async def check(u): hits.clear(); await pg.fill('.big1', u); await pg.keyboard.press('Enter'); await pg.wait_for_selector('.linkout, .card .warnp, .card h2', timeout=15000); await until("!document.querySelector('.card').innerText.includes('Wird geprüft')"); return [k for k, _ in hits if k != 'favicon.ico']
        h = await check('bit.ly/a'); ok('two services in a row, target not opened', await pg.inner_text('#final') == 'https://ziel.test/seite?utm_source=kurz&id=7' and h == ['bit.ly/a', 'tinyurl.com/b'], [await pg.inner_text('.card'), h]); ok('no cookies or referrer', not any(x.lower() in ('cookie', 'referer') for _, d in hits for x in d)); await pg.click('#copy'); await pg.wait_for_timeout(200); ok('copies without tracking', await clip() == 'https://ziel.test/seite?id=7'); await pg.screenshot(path=OUT / 'unshort.png')
        await pg.click('#deeper'); await until("document.querySelector('#final')?.textContent==='https://ende.test/'"); ok('goes on when asked', 'ziel.test/seite' in [k for k, _ in hits])
        await check('https://t.co/x'); ok('redirect inside the page', await pg.inner_text('#final') == 'https://ziel.test/ausderseite', await pg.inner_text('.card'))
        await check('https://bit.ly/puny'); tx = await pg.inner_text('.card'); ok('suspicious target gets warnings', all(x in tx for x in ('nicht verschlüsselt', 'Sonderzeichen', 'Programm')), tx)
        await check('https://bit.ly/loop'); ok('loop ends', await pg.locator('#final').count() == 1); await check('https://bit.ly/app'); ok('app link', 'Führt in eine App' in await pg.inner_text('.card'), await pg.inner_text('.card')); await check('kein link'); ok('nonsense is refused', 'keine gültige' in await pg.inner_text('.card'), await pg.inner_text('.card'))
        # QR: read back with OpenCV
        await pg.goto(base + 'qr.html')
        def read(b):
            try: import cv2, numpy
            except ImportError: return None
            im = Image.open(io.BytesIO(b)).convert('L'); return cv2.QRCodeDetector().detectAndDecode(numpy.array(im))[0]
        async def png():
            async with pg.expect_download() as d: await pg.click('#png')
            return pathlib.Path(await (await d.value).path()).read_bytes()
        for tx in ('https://github.com/IT-DUMMKOPFEN/SlaxxNet', 'Grüße aus dem C64 ' * 12): await pg.fill('textarea', tx); b = await png(); r = read(b); ok('QR code can be read', r in (tx, None), r)
        await pg.screenshot(path=OUT / 'qr.png'); await pg.locator('.tabs .btn').nth(1).click(); await pg.locator('.txt').nth(0).fill('Mein;WLAN'); await pg.locator('.txt').nth(1).fill('ge"heim'); r = read(await png()); ok('Wi-Fi code', r in ('WIFI:T:WPA;S:Mein\\;WLAN;P:ge\\"heim;;', None), r)
        # images
        await pg.goto(base + 'image.html'); d = pathlib.Path(tempfile.mkdtemp()); a = Image.new('RGBA', (2000, 1000), (200, 40, 40, 255)); a.paste((0, 0, 0, 0), (0, 0, 1000, 1000)); a.save(d / 'rot.png'); ex = Image.new('RGB', (300, 200), (10, 200, 30)).convert('RGB'); e = ex.getexif(); e[0x0110] = 'Geheimkamera'; ex.save(d / 'kamera.webp', exif=e); (d / 'bild.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"><rect width="20" height="10" fill="blue"/></svg>'); (d / 'kaputt.png').write_bytes(b'nix')
        await pg.set_input_files('input[type=file]', [d / 'rot.png', d / 'kamera.webp', d / 'bild.svg', d / 'kaputt.png']); await pg.select_option('#o_side', '1024'); await until("document.querySelectorAll('.imgs img').length===3&&document.body.innerText.includes('nicht lesen')"); await pg.screenshot(path=OUT / 'image.png')
        async def got(i):
            async with pg.expect_download() as w: await pg.locator('.imgs .tab').nth(i).locator('.btn').first.click()
            f = await w.value; return f.suggested_filename, Image.open(await f.path())
        n, im = await got(0); px = im.convert('RGB').getpixel((10, 10)); ok('PNG to JPG, smaller, white behind', n == 'rot.jpg' and im.size == (1024, 512) and im.format == 'JPEG' and min(px) > 245, [n, im.size, px]); n, im = await got(1); ok('camera data removed', not dict(im.getexif()) and im.size == (300, 200), n)
        await pg.select_option('#o_type', 'image/png'); await until("document.querySelectorAll('.imgs img').length===3"); n, im = await got(0); px = im.convert('RGBA'); v = [px.getpixel((900, y)) for y in range(0, 500, 7)]; dev = max(abs(a - b) for q in v for a, b in zip(q, (200, 40, 40, 255))); ok('PNG keeps transparency and colours', px.getpixel((10, 10))[3] == 0 and dev <= 1, ['largest deviation', dev])
        await pg.select_option('#o_type', 'image/webp'); await until("document.querySelectorAll('.imgs img').length===3"); n, im = await got(2); ok('SVG to WebP', n == 'bild.webp' and im.format == 'WEBP', [n, im.size])
        # units
        await pg.goto(base + 'units.html'); await pg.fill('#b_hex', '$D021'); ok('hex to the others', [await pg.input_value('#b_' + k) for k in ('dec', 'bin', 'oct')] == ['53281', '1101 0000 0010 0001', '150 041'], [await pg.input_value('#b_' + k) for k in ('dec', 'bin', 'oct')]); ok('little endian', '$21 $D0' in await pg.inner_text('.bits')); await pg.screenshot(path=OUT / 'bases.png'); await pg.fill('#b_bin', '102'); ok('wrong digit marked', await pg.get_attribute('#b_bin', 'aria-invalid') == 'true' and await pg.input_value('#b_dec') == ''); await pg.fill('#b_dec', '-1'); ok('negative', '%11111111' in await pg.inner_text('.bits'))
        await pg.click('[data-k=volume]'); await pg.fill('.screen', '3×10'); ok('litres to gallons', '7,9251616' in await pg.inner_text('.big'), await pg.inner_text('.big')); await pg.click('#swap'); ok('swap', '113,56235' in await pg.inner_text('.big'), await pg.inner_text('.big')); await pg.screenshot(path=OUT / 'units.png'); await pg.reload(); ok('choice is remembered', 'Liter' in await pg.inner_text('.big'))
        for k in await pg.eval_on_selector_all('[data-k]', 'e=>e.map(x=>x.dataset.k)'): await pg.click(f'[data-k={k}]'); ok('unit page ' + k, 'u_' not in await pg.inner_text('.page') and 'NaN' not in await pg.inner_text('.page'))
        # timer and stopwatch
        await pg.goto(base + 'timer.html'); await pg.fill('#span', 'abc'); await pg.keyboard.press('Enter'); ok('wrong duration explained', '1:30' in await pg.inner_text('.warnp')); await pg.click('[data-m="5"]'); await pg.wait_for_selector('.timers li'); await pg.wait_for_timeout(1200); ok('timer runs', (await pg.inner_text('.face')).startswith('4:5'), await pg.inner_text('.face')); await pg.locator('.timers .btn').first.click(); await pg.wait_for_timeout(300); a = await pg.inner_text('.face'); await pg.wait_for_timeout(1300); ok('pause', a == await pg.inner_text('.face')); await pg.locator('.timers .btn').last.click(); await pg.wait_for_timeout(300)
        await pg.fill('#span', '0:03'); await pg.fill('#tname', 'Pizza'); await pg.keyboard.press('Enter'); await pg.wait_for_selector('.timers li'); await pg.click('#run'); await pg.wait_for_timeout(700); await pg.click('#lap'); await pg.wait_for_timeout(300); await pg.click('#run'); ok('stopwatch with laps', await pg.locator('.laps li').count() == 1 and (await pg.inner_text('.watch'))[:5] in ('00:00', '00:01', '00:02'), await pg.inner_text('.watch')); await pg.goto('https://ende.test/')
        sw = ctx.service_workers[0]; await pg.wait_for_timeout(5000); st = await sw.evaluate("Promise.all([chrome.storage.local.get('timers'),chrome.offscreen.hasDocument(),chrome.notifications.getAll()]).then(([a,b,c])=>[a.timers[0].done,b,Object.keys(c).length])"); ok('rings with the page closed', st == [True, True, 1], st)
        await pg.goto(base + 'timer.html'); await pg.wait_for_selector('.timers .done'); await pg.screenshot(path=OUT / 'timer.png'); await pg.locator('.timers .btn.main').click(); await pg.wait_for_timeout(500); st = await sw.evaluate("Promise.all([chrome.offscreen.hasDocument(),chrome.notifications.getAll()]).then(([b,c])=>[b,Object.keys(c).length])"); ok('sound off', st == [False, 0], st)
        # popup: clean copy and QR code
        await pg.set_viewport_size({'width': 360, 'height': 800}); await pg.add_init_script("const o=chrome.tabs&&chrome.tabs.query;if(o&&location.pathname==='/popup.html')chrome.tabs.query=async()=>[{url:'https://ziel.test/?a=1&fbclid=z',title:'Seite'}]"); await pg.goto(base + 'popup.html'); await pg.click('#tidy'); await pg.wait_for_timeout(200); ok('popup copies without tracking', await clip() == 'https://ziel.test/?a=1'); await pg.click('#qr summary'); await pg.wait_for_selector('.qr'); await pg.screenshot(path=OUT / 'popup-qr.png'); r = read(await pg.locator('.qr').screenshot()); ok('popup QR code', r in ('https://ziel.test/?a=1', None), r)
        ok('no script errors', not errs, errs); await ctx.close()
    print('FAILED: ' + ', '.join(fails) if fails else 'all passed'); sys.exit(bool(fails))
asyncio.run(main())
