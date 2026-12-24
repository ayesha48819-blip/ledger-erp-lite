import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w,h,label in [(1280,860,'w1280'),(900,1200,'w900')]:
            pg = await b.new_page(viewport={'width':w,'height':h})
            errs=[]
            pg.on('console', lambda m: errs.append(m.type+': '+m.text) if m.type in ('error','warning') else None)
            pg.on('pageerror', lambda e: errs.append('PAGEERROR: '+str(e)))
            await pg.goto('file:///home/user/ledger-erp-lite/index.html?skip=1')
            await pg.wait_for_timeout(2000)
            await pg.screenshot(path=f'shots/{label}.png')
            print(label, 'errors:', errs[:5])
            await pg.close()
        await b.close()
asyncio.run(main())
