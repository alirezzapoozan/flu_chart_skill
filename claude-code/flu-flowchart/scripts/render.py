#!/usr/bin/env python3
"""Save a published flu.pzorion.ir chart as an image or PDF, through the editor's own «دانلود» menu.

    render.py <view-or-edit-link> <out.png|out.svg|out.pdf> [--transparent] [--dark]

Uses headless Chromium (Playwright). The picture is exactly what the editor exports: high-resolution
PNG, a transparent PNG, a vector SVG or a PDF.
"""
import asyncio
import json
import sys

from playwright.async_api import async_playwright


async def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    flags = {a for a in sys.argv[1:] if a.startswith('--')}
    if len(args) != 2:
        sys.exit(__doc__)
    url, out = args
    ext = out.rsplit('.', 1)[-1].lower()
    if ext not in ('png', 'svg', 'pdf'):
        sys.exit('the output must end in .png, .svg or .pdf')
    # menu labels in the Persian interface (components/TopBar.tsx)
    item = {'png': 'PNG بدون زمینه' if '--transparent' in flags else 'PNG', 'svg': 'SVG', 'pdf': 'PDF'}[ext]
    sep = '&' if '?' in url.split('#')[0] else '?'
    base, _, frag = url.partition('#')
    target = f'{base}{sep}lang=fa' + (f'#{frag}' if frag else '')
    theme = 'dark' if '--dark' in flags else 'light'
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 1400, 'height': 900}, accept_downloads=True)
        await ctx.add_init_script(f"try{{const k='pzflow:settings';const s=JSON.parse(localStorage.getItem(k)||'{{}}');s.theme='{theme}';localStorage.setItem(k,JSON.stringify(s))}}catch(e){{}}")
        pg = await ctx.new_page()
        await pg.goto(target)
        await pg.wait_for_selector('.react-flow__node', timeout=30000)
        await pg.wait_for_timeout(1500)  # fonts, measured sizes, routed lines
        await pg.mouse.move(2, 450)  # nothing under the pointer: no highlight
        await pg.get_by_title('دانلود تصویر، PDF یا فایل').first.click()
        async with pg.expect_download(timeout=60000) as dl:
            await pg.get_by_role('menuitem', name=item, exact=False).first.click()
        d = await dl.value
        await d.save_as(out)
        shapes = await pg.evaluate("document.querySelectorAll('.react-flow__node').length")
        lines = await pg.evaluate("document.querySelectorAll('.react-flow__edge').length")
        await b.close()
    print(json.dumps({'ok': True, 'file': out, 'shapes_on_page': shapes, 'lines_on_page': lines}))


asyncio.run(main())
