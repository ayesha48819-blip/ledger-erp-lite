import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1440,'height':940})
        msgs=[]
        pg.on('console', lambda m: msgs.append(m.type+': '+m.text))
        pg.on('pageerror', lambda e: msgs.append('PAGEERROR: '+str(e)))
        await pg.goto('file:///home/user/ledger-erp-lite/index.html')
        await pg.wait_for_timeout(1500)
        await pg.click('.nav-item[data-view="settings"]')
        await pg.wait_for_timeout(1200)
        info = await pg.evaluate("""() => {
          const seg = document.querySelector('[data-seg="settings"]');
          const pill = seg.querySelector('.seg-pill');
          const act = seg.querySelector('.seg-item.active');
          const cs = getComputedStyle(pill);
          return {segW: seg.offsetWidth, itemW: act.offsetWidth, itemL: act.offsetLeft,
                  pillW: cs.width, pillT: cs.transform, pillBg: cs.backgroundColor, pillH: cs.height,
                  segBg: getComputedStyle(seg).backgroundColor};
        }""")
        print(info)
        print('\n'.join(msgs[:20]))
        await b.close()
asyncio.run(main())
