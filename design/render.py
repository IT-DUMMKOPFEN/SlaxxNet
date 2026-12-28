"""Renders all icon files from logo.svg / logo-small.svg (needs Playwright with Chrome and Pillow)."""
import asyncio, io, pathlib
from PIL import Image
from playwright.async_api import async_playwright
D = pathlib.Path(__file__).parent; X = D.parent / 'extension/img'
async def shot(b, f):
    p = await b.new_page(viewport={'width': 512, 'height': 512}, device_scale_factor=2)
    await p.set_content('<style>body{margin:0;background:transparent}</style>' + (D / f).read_text())
    return Image.open(io.BytesIO(await p.screenshot(omit_background=True))).convert('RGBA')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        big, small = await shot(b, 'logo.svg'), await shot(b, 'logo-small.svg'); await b.close()
    r = lambda n: (small if n <= 48 else big).resize((n, n), Image.LANCZOS)
    big.save(D / 'logo-1024.png'); r(512).save(D / 'logo-512.png'); r(256).save(D / 'logo-256.png')
    for n in (16, 32, 48, 128): r(n).save(X / f'icon-{n}.png')
    sizes = [16, 24, 32, 48, 64, 128, 256]; im = [r(n) for n in sizes]
    im[-1].save(D / 'slaxxnet.ico', sizes=[(n, n) for n in sizes], append_images=im[:-1])
    big.save(D / 'slaxxnet.icns')
asyncio.run(main())
