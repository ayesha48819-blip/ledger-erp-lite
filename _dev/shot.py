import asyncio, sys
from playwright.async_api import async_playwright

VIEWS = sys.argv[1].split(',') if len(sys.argv) > 1 else ['dashboard']

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1440,'height':940}, device_scale_factor=1)
        await pg.goto('file:///home/user/ledger-erp-lite/index.html?skip=1')
        await pg.wait_for_timeout(2600)
        for v in VIEWS:
            if v != 'dashboard':
                await pg.click(f'.nav-item[data-view="{v}"]')
                await pg.wait_for_timeout(2400)
            await pg.screenshot(path=f'shots/{v}.png', full_page=(v=='full'))
        errs = await pg.evaluate("window.__errs || []")
        await b.close()

asyncio.run(main())
