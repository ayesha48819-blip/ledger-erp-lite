import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1440,'height':940})
        await pg.goto('file:///home/user/ledger-erp-lite/index.html?skip=1'); await pg.wait_for_timeout(2200)
        await pg.click('.nav-item[data-view="settings"]'); await pg.wait_for_timeout(1400)
        await pg.click('#themeSeg .seg-item:nth-child(2)'); await pg.wait_for_timeout(600)
        await pg.click('#styleSeg .seg-item:nth-child(2)'); await pg.wait_for_timeout(600)
        await pg.click('#palettes .swatch[data-pal="harbour"]'); await pg.wait_for_timeout(900)
        await pg.click('.nav-item[data-view="dashboard"]'); await pg.wait_for_timeout(2200)
        await pg.screenshot(path='shots/dark.png')
        await b.close()
asyncio.run(main())
