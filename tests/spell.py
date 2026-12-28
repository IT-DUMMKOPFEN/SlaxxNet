"""Starts Helium with the preset of a fresh SlaxxNet, accepts its setup, types into a text field and
   waits for the German and English word lists, if needed over a second start (needs internet).
   usage: python3 tests/spell.py /path/to/helium"""
import asyncio, pathlib, re, sys, tempfile
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
async def main():
    prof = pathlib.Path(tempfile.mkdtemp()); (prof / 'Default').mkdir()
    (prof / 'Default/Preferences').write_text(re.search(r"printf '(\{.*?\})'", (ROOT / 'packaging/build.sh').read_text())[1])
    lists = lambda: sorted({x.name for d in (prof, pathlib.Path.home()) for x in d.rglob('*.bdic')}); full = lambda: all(any(n.startswith(k) for n in lists()) for k in ('de', 'en'))
    async with async_playwright() as p:
        for start in (1, 2):
            log = prof / f'net{start}.json'
            c = await p.chromium.launch_persistent_context(prof, executable_path=sys.argv[1], headless=False, args=['--no-sandbox', f'--load-extension={ROOT}/extension', f'--log-net-log={log}'], ignore_default_args=['--disable-extensions', '--no-first-run', '--disable-component-update', '--disable-background-networking'])
            await asyncio.sleep(4); pg = next((x for x in c.pages if 'setup' in x.url), None)
            if pg: await pg.wait_for_timeout(1000); await pg.locator('button').first.click(); await asyncio.sleep(3)
            t = await c.new_page(); await t.goto('data:text/html,<textarea></textarea>'); await t.click('textarea'); await t.keyboard.type('Das ist falschh. This is wrongg. ')
            for _ in range(20):
                if full(): break
                await asyncio.sleep(2)
            await c.close(); text = log.read_text(errors='replace'); print('start', start, 'word lists', lists(), 'asked for', sorted(set(re.findall(r'https://[^"\s]*\.bdic', text))), 'answers', sorted(set(re.findall(r'HTTP/[\d.]+ \d{3}|:status: \d{3}', text))))
            if full(): break
    sys.exit(not full())
asyncio.run(main())
