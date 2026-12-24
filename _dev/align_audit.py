import asyncio
from playwright.async_api import async_playwright

VIEWS = ['dashboard','sales','purchase','inventory','accounting','reports']

async def check(pg, w, label):
    issues = []
    # 1) clipped text (text node ka content box se bada, ellipsis ke baghair)
    clipped = await pg.evaluate("""() => {
      const out=[];
      document.querySelectorAll('.view.active *').forEach(el=>{
        if (el.children.length) return;
        const cs=getComputedStyle(el);
        if (cs.overflow==='visible' && el.scrollWidth > el.clientWidth + 2 && el.clientWidth>0)
          out.push({t:el.textContent.trim().slice(0,28), cls:(el.className||'').toString().slice(0,24), sw:el.scrollWidth, cw:el.clientWidth});
      });
      return out.slice(0,8);
    }""")
    if clipped: issues.append(('clipped', clipped))
    # 2) elements jinka text box apne parent ke center se 20px+ offset hai (misaligned)
    return issues

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w,h,tag in [(1440,900,'d'),(375,667,'m')]:
            pg = await b.new_page(viewport={'width':w,'height':h}, device_scale_factor=1, has_touch=(tag=='m'), is_mobile=(tag=='m'))
            await pg.goto('file:///home/user/ledger-erp-lite/index.html?skip=1'); await pg.wait_for_timeout(1800)
            for v in VIEWS:
                await (pg.tap if tag=='m' else pg.click)(f'.nav-item[data-view="{v}"]'); await pg.wait_for_timeout(1100)
                iss = await check(pg, w, tag)
                print(f'{tag}{w} {v:11}', iss if iss else 'ok')
                await pg.screenshot(path=f'_dev/shots/al_{tag}_{v}.png', full_page=(tag=='m'))
            await pg.close()
        await b.close()

asyncio.run(main())
