"""Starts Helium with the preset of a fresh SlaxxNet and waits for the German and English word lists (needs internet).
   usage: python3 tests/spell.py /path/to/helium"""
import asyncio, pathlib, re, sys, tempfile
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
async def main():
    prof = pathlib.Path(tempfile.mkdtemp()); (prof / 'Default').mkdir()
    (prof / 'Default/Preferences').write_text(re.search(r"printf '(\{.*?\})'", (ROOT / 'packaging/build.sh').read_text())[1])
    async with async_playwright() as p:
        c = await p.chromium.launch_persistent_context(prof, executable_path=sys.argv[1], headless=False, args=['--no-sandbox', f'--load-extension={ROOT}/extension'], ignore_default_args=['--disable-extensions', '--no-first-run', '--disable-component-update', '--disable-background-networking'])
        await asyncio.sleep(4); pg = next((x for x in c.pages if 'setup' in x.url), None); print('pages', [x.url for x in c.pages])
        if not pg: pg = await c.new_page(); await pg.goto('chrome://setup')
        await pg.wait_for_timeout(1500); await pg.locator('button').first.click(); names = []
        for _ in range(45):
            await asyncio.sleep(2); names = sorted(x.name for x in prof.rglob('*.bdic'))
            if len(names) >= 2: break
        print('word lists', names); await c.close(); sys.exit(not (any(n.startswith('de') for n in names) and any(n.startswith('en') for n in names)))
asyncio.run(main())
