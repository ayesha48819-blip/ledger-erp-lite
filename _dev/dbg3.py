import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1440,'height':940})
        await pg.goto('file:///home/user/ledger-erp-lite/index.html')
        await pg.wait_for_timeout(2000)
        nb = await pg.locator('.nav-item[data-view="reports"]').bounding_box()
        await pg.mouse.click(nb['x']+60, nb['y']+18)
        for t in (100,200,350,600):
            await pg.wait_for_timeout(t if t==100 else 100)
            r = await pg.evaluate("()=>{const w=document.querySelector('.lq-wave'); return w? [w.getBoundingClientRect().width|0, getComputedStyle(w).opacity] : 'none'}")
            print(t, r)
            if t==200: await pg.screenshot(path='_dev/shots/wave200.png')
            if t==350: await pg.screenshot(path='_dev/shots/wave350.png')
        await b.close()
asyncio.run(main())
