import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1440,'height':940})
        await pg.goto('file:///home/user/ledger-erp-lite/index.html')
        await pg.wait_for_timeout(2200)
        btn = pg.locator(".view.active .head-actions .pill-btn.dark").first
        box = await btn.bounding_box()
        cx, cy = box['x']+box['width']/2, box['y']+box['height']/2
        await pg.mouse.move(cx-120, cy+60)
        await pg.wait_for_timeout(300)
        await pg.mouse.move(cx, cy, steps=6)
        await pg.mouse.down()
        await pg.wait_for_timeout(70)
        await pg.screenshot(path='_dev/shots/lq1.png')
        await pg.wait_for_timeout(90)
        await pg.screenshot(path='_dev/shots/lq2.png')
        await pg.mouse.up()
        await pg.wait_for_timeout(300)
        # page change wave
        nb = await pg.locator('.nav-item[data-view="reports"]').bounding_box()
        await pg.mouse.click(nb['x']+60, nb['y']+18)
        await pg.wait_for_timeout(90)
        await pg.screenshot(path='_dev/shots/lq3.png')
        await pg.wait_for_timeout(200)
        await pg.screenshot(path='_dev/shots/lq4.png')
        await pg.wait_for_timeout(900)
        await pg.screenshot(path='_dev/shots/lq5.png')
        await b.close()
asyncio.run(main())
