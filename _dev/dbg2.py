import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1440,'height':940})
        await pg.goto('file:///home/user/ledger-erp-lite/index.html')
        await pg.wait_for_timeout(2000)
        print('reduce:', await pg.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"))
        nb = await pg.locator('.nav-item[data-view="reports"]').bounding_box()
        await pg.mouse.click(nb['x']+60, nb['y']+18)
        await pg.wait_for_timeout(60)
        info = await pg.evaluate("""() => {
          const w = document.querySelector('.lq-wave');
          if(!w) return 'NO WAVE';
          const cs = getComputedStyle(w), r = w.getBoundingClientRect();
          return {rect:[r.x|0,r.y|0,r.width|0,r.height|0], z:cs.zIndex, op:cs.opacity, bg:cs.backgroundImage.slice(0,80), tr:cs.transform};
        }""")
        print(info)
        await b.close()
asyncio.run(main())
