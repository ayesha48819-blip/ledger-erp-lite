import asyncio
from playwright.async_api import async_playwright

VIEWS = ['dashboard','sales','purchase','inventory','accounting','reports','settings']
TABS  = ['profile','company','appearance','notifications','help','data']

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':375,'height':667}, device_scale_factor=2, has_touch=True, is_mobile=True)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append('C:'+m.text) if m.type=='error' else None)
        await pg.goto('file:///home/user/ledger-erp-lite/index.html?skip=1'); await pg.wait_for_timeout(2000)

        async def overflow():
            return await pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")

        async def wide_children(sel):
            # elements jo viewport se bahar nikle hue hain
            return await pg.evaluate("""(sel) => {
              const root = document.querySelector(sel); if(!root) return [];
              const out = [];
              root.querySelectorAll('*').forEach(el => {
                const r = el.getBoundingClientRect();
                if (r.width > 0 && (r.right > innerWidth + 1.5 || r.left < -1.5)) {
                  const cls = (el.className || '').toString().split(' ')[0];
                  out.push(cls + ':' + Math.round(r.left) + '→' + Math.round(r.right));
                }
              });
              return out.slice(0, 6);
            }""", sel)

        print('--- VIEWS ---')
        for v in VIEWS:
            await pg.tap(f".nav-item[data-view=\"{v}\"]"); await pg.wait_for_timeout(1250)
            ow = await overflow()
            bad = await wide_children(f'.view[data-view="{v}"]')
            print(f'{v:12} overflow={ow:>3}  outside={bad}')
            await pg.screenshot(path=f'_dev/shots/ma_{v}.png', full_page=True)

        print('--- SETTINGS TABS ---')
        for t in TABS:
            await pg.tap(f'.seg[data-seg="settings"] .seg-item[data-tab="{t}"]'); await pg.wait_for_timeout(600)
            ow = await overflow()
            bad = await wide_children(f'[data-panel="{t}"]')
            print(f'{t:14} overflow={ow:>3}  outside={bad}')
            await pg.screenshot(path=f'_dev/shots/ma_set_{t}.png')

        print('--- LAYERS ---')
        await pg.tap('.nav-item[data-view="sales"]'); await pg.wait_for_timeout(700)
        layers = [
            ('doc drawer', "async () => { await pg.tap('#salesRows .row >> nth=0'); }"),
        ]
        await pg.tap('#salesRows .row >> nth=0'); await pg.wait_for_timeout(800)
        print('doc drawer   fits=', await pg.evaluate("(()=>{const d=document.querySelector('.drawer').getBoundingClientRect();return d.right<=innerWidth+1&&d.left>=-1&&d.height<=innerHeight;})()"))
        await pg.screenshot(path='_dev/shots/ma_drawer.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)

        await pg.tap('[data-act="filter"]'); await pg.wait_for_timeout(700)
        print('filter modal fits=', await pg.evaluate("(()=>{const s=document.querySelector('.sheet').getBoundingClientRect();return s.right<=innerWidth+1&&s.left>=-1;})()"))
        await pg.screenshot(path='_dev/shots/ma_filter.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)

        await pg.tap('[data-act="palette"]'); await pg.wait_for_timeout(700)
        print('palette fits =', await pg.evaluate("(()=>{const s=document.querySelector('.sheet').getBoundingClientRect();return s.right<=innerWidth+1&&s.height<=innerHeight;})()"))
        await pg.screenshot(path='_dev/shots/ma_palette.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)

        await pg.tap('[data-act="bell"]'); await pg.wait_for_timeout(700)
        print('notif drawer fits=', await pg.evaluate("(()=>{const d=document.querySelector('.drawer').getBoundingClientRect();return d.right<=innerWidth+1;})()"))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        await pg.tap('[data-act="activity"]'); await pg.wait_for_timeout(600)
        await pg.screenshot(path='_dev/shots/ma_activity.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)

        await pg.tap('.nav-item[data-view="accounting"]'); await pg.wait_for_timeout(600)
        await pg.tap('#jeRows .row >> nth=0'); await pg.wait_for_timeout(700)
        print('voucher fits =', await pg.evaluate("(()=>{const d=document.querySelector('.drawer').getBoundingClientRect();return d.right<=innerWidth+1;})()"))
        await pg.screenshot(path='_dev/shots/ma_voucher.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)

        await pg.tap('.p-badge'); await pg.wait_for_timeout(700)
        print('roles fits   =', await pg.evaluate("(()=>{const d=document.querySelector('.drawer').getBoundingClientRect();return d.right<=innerWidth+1;})()"))
        await pg.screenshot(path='_dev/shots/ma_roles.png')

        print('ERRORS:', errs[:5])
        await b.close()

asyncio.run(main())
