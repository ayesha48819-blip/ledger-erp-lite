import asyncio
from playwright.async_api import async_playwright

VIEWS=['dashboard','sales','purchase','inventory','accounting','reports','settings']

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await b.new_page(viewport={'width':1440,'height':940})
        errs=[]
        pg.on('pageerror',lambda e:errs.append('ERR '+str(e)))
        pg.on('console',lambda m: errs.append('CONSOLE '+m.text) if m.type=='error' else None)
        await pg.goto('file:///home/user/ledger-erp-lite/index.html?skip=1'); await pg.wait_for_timeout(2000)
        clicked=0
        for v in VIEWS:
            await pg.click(f'.nav-item[data-view="{v}"]'); await pg.wait_for_timeout(650)
            n=await pg.evaluate("document.querySelectorAll('.view.active [data-act]').length")
            for i in range(n):
                loc=pg.locator('.view.active [data-act]').nth(i)
                try:
                    if not await loc.is_visible(): continue
                    act=await loc.get_attribute('data-act')
                    await loc.click(timeout=2500)
                    clicked+=1
                    await pg.wait_for_timeout(320)
                    # close any layer
                    for _ in range(3):
                        if await pg.locator('.layer-pop,.layer-modal,.layer-drawer').count():
                            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(220)
                        else: break
                    # return to view if navigation happened
                    if not await pg.evaluate(f"document.querySelector('.view[data-view=\"{v}\"]').classList.contains('active')"):
                        await pg.click(f'.nav-item[data-view="{v}"]'); await pg.wait_for_timeout(400)
                    stuck=await pg.locator('.layer-pop,.layer-modal,.layer-drawer').count()
                    if stuck: 
                        errs.append(f'STUCK layer after {v}/{act}')
                        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(250)
                except Exception as e:
                    errs.append(f'CLICKFAIL {v}[{i}] {str(e)[:80]}')
            print(v,'done',n,'elements')
        # rail + quickbar + sidebar
        for i in range(await pg.evaluate("document.querySelectorAll('.rail [data-act], .sidebar [data-act], .quickbar [data-act]').length")):
            loc=pg.locator('.rail [data-act], .sidebar [data-act], .quickbar [data-act]').nth(i)
            if not await loc.is_visible(): continue
            try:
                await loc.click(timeout=2500); clicked+=1
                await pg.wait_for_timeout(300)
                for _ in range(3):
                    if await pg.locator('.layer-pop,.layer-modal,.layer-drawer').count():
                        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
                    else: break
            except Exception as e:
                errs.append('CLICKFAIL chrome: '+str(e)[:80])
        print('clicked total',clicked)
        print('ERRORS:',len(errs))
        for e in errs[:25]: print(' ',e)
        await b.close()
asyncio.run(main())
