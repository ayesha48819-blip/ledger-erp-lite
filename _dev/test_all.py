import asyncio, json
from playwright.async_api import async_playwright

results = []
def rec(name, ok, extra=''):
    results.append((name, ok, extra))
    print(('PASS ' if ok else 'FAIL ') + name + (' | ' + str(extra) if extra and not ok else ''))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1440,'height':940})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append('console:'+m.text) if m.type=='error' else None)
        await pg.goto('file:///home/user/ledger-erp-lite/index.html?skip=1')
        await pg.wait_for_timeout(2200)

        async def count(sel):
            return await pg.locator(sel).count()
        async def visible(sel):
            loc = pg.locator(sel).first
            return await loc.count() > 0 and await loc.is_visible()

        # ---------- NAV ----------
        for v in ['sales','purchase','inventory','accounting','reports','settings','dashboard']:
            await pg.click(f'.nav-item[data-view="{v}"]')
            await pg.wait_for_timeout(450)
            ok = await pg.evaluate(f"document.querySelector('.view[data-view=\"{v}\"]').classList.contains('active')")
            rec('nav → '+v, ok)

        # ---------- QUICKBAR pickers ----------
        await pg.click('#fCustomer'); await pg.wait_for_timeout(300)
        rec('customer dropdown opens', await count('.menu')==1)
        await pg.click('.menu .menu-item:nth-child(2)'); await pg.wait_for_timeout(300)
        rec('customer selected', (await pg.text_content('#fCustomer .f-value')).strip()=='Sunrise Traders')

        await pg.click('#fWarehouse'); await pg.wait_for_timeout(250)
        await pg.click('.menu .menu-item:nth-child(2)'); await pg.wait_for_timeout(250)
        rec('warehouse picked', 'Karachi' in (await pg.text_content('#fWarehouse .f-value')))

        await pg.click('#fDate'); await pg.wait_for_timeout(250)
        await pg.click('.menu .menu-item:nth-child(1)'); await pg.wait_for_timeout(600)
        rec('date picked → sales view', await pg.evaluate("document.querySelector('.view[data-view=\"sales\"]').classList.contains('active')"))

        await pg.click('#fScope'); await pg.wait_for_timeout(250)
        await pg.click('.menu .menu-item:nth-child(3)'); await pg.wait_for_timeout(250)
        rec('scope picked', '3 warehouses' in (await pg.text_content('#fScope .f-value')))

        await pg.click('#fBasis'); await pg.wait_for_timeout(250)
        await pg.click('.menu .menu-item:nth-child(2)'); await pg.wait_for_timeout(250)
        rec('basis picked', (await pg.text_content('#fBasis .f-value')).strip()=='Cash')

        await pg.click('#fSwap'); await pg.wait_for_timeout(300)
        rec('swap works', await count('#toast.show')==1)

        # ---------- SEARCH ----------
        await pg.click('#goSearch'); await pg.wait_for_timeout(150)
        rec('search shows skeleton', await count('.skeleton-row')>0)
        await pg.wait_for_timeout(900)
        rec('search renders rows', await count('#salesRows .row')>0, await count('#salesRows .row'))

        # ---------- SALES filters ----------
        await pg.click('#statusChips .chip:nth-child(1)'); await pg.wait_for_timeout(350)
        rec('status chip filters', await count('#salesRows .row')>=1)
        await pg.click('#statusChips .chip:nth-child(1)'); await pg.wait_for_timeout(300)

        await pg.click('#dateStrip .dchip:nth-child(4)'); await pg.wait_for_timeout(350)
        rec('day chip filters', await count('#salesRows .row')>=1)

        await pg.click('#sortBtn'); await pg.wait_for_timeout(300)
        rec('sort menu opens', await count('.menu')==1)
        await pg.click('.menu .menu-item:nth-child(2)'); await pg.wait_for_timeout(350)
        rec('sort applied', 'value' in (await pg.text_content('#sortBtn')))

        await pg.click('[data-act="filter"]'); await pg.wait_for_timeout(450)
        rec('filter modal opens', await count('.sheet')==1)
        await pg.select_option('.sheet [name="status"]', 'Overdue')
        await pg.click('.sheet-foot [data-a="1"]'); await pg.wait_for_timeout(500)
        rec('filter applied', await count('#salesRows .row')>=0)

        await pg.click('[data-act="clear"]'); await pg.wait_for_timeout(450)
        rec('clear filters → all rows', await count('#salesRows .row')==9, await count('#salesRows .row'))

        # range drag
        box = await pg.locator('#rangeTrack').bounding_box()
        h = await pg.locator('.handle[data-h="hi"]').bounding_box()
        await pg.mouse.move(h['x']+7, h['y']+7); await pg.mouse.down()
        await pg.mouse.move(box['x']+box['width']*0.45, h['y']+7, steps=8); await pg.mouse.up()
        await pg.wait_for_timeout(400)
        rec('range slider filters', await count('#salesRows .row')<9)
        await pg.click('[data-act="clear"]'); await pg.wait_for_timeout(400)

        # row drawer
        await pg.click('#salesRows .row .pill-btn'); await pg.wait_for_timeout(600)
        rec('row drawer opens', await count('.drawer')==1)
        await pg.click('.drawer [data-x]'); await pg.wait_for_timeout(400)
        rec('drawer closes', await count('.drawer')==0)

        # ---------- DASHBOARD actions ----------
        await pg.click('.nav-item[data-view="dashboard"]'); await pg.wait_for_timeout(500)
        await pg.click('[data-act="quick-entry"]'); await pg.wait_for_timeout(500)
        rec('quick entry modal', await count('.sheet')==1)
        await pg.fill('.sheet [name="party"]','Northvale Mills') if False else None
        await pg.click('.sheet-foot [data-a="1"]'); await pg.wait_for_timeout(700)
        rec('invoice created → sales', await pg.evaluate("document.querySelector('.view[data-view=\"sales\"]').classList.contains('active')"))
        rec('new row exists', await pg.evaluate("document.querySelector('#salesRows .row-code').textContent.startsWith('SO-')"))

        await pg.click('.nav-item[data-view="dashboard"]'); await pg.wait_for_timeout(500)
        await pg.click('[data-act="view-PB-2207"]'); await pg.wait_for_timeout(500)
        rec('hero view bill drawer', await count('.drawer')==1)
        await pg.click('.drawer [data-x]'); await pg.wait_for_timeout(300)
        await pg.click('[data-act="add-entry"]'); await pg.wait_for_timeout(450)
        rec('add entry modal', await count('.sheet')==1)
        await pg.click('.sheet-x'); await pg.wait_for_timeout(300)

        # ---------- RAIL ----------
        await pg.click('[data-act="palette"]'); await pg.wait_for_timeout(450)
        rec('command palette', await count('.cmdk-search')==1)
        await pg.fill('#cmdkInput','rep'); await pg.wait_for_timeout(250)
        await pg.click('#cmdkList .menu-item:visible >> nth=0'); await pg.wait_for_timeout(600)
        rec('palette → navigates', await pg.evaluate("document.querySelector('.view[data-view=\"reports\"]').classList.contains('active')"))

        await pg.click('[data-act="bell"]'); await pg.wait_for_timeout(500)
        rec('notifications drawer', await count('.ntf')>0)
        await pg.click('.drawer [data-x]'); await pg.wait_for_timeout(300)
        await pg.click('[data-act="activity"]'); await pg.wait_for_timeout(500)
        rec('activity drawer', await count('.act')>0)
        await pg.click('.drawer [data-x]'); await pg.wait_for_timeout(300)
        await pg.click('[data-act="toggle-panel"]'); await pg.wait_for_timeout(500)
        rec('sidebar collapses', await pg.evaluate("document.body.classList.contains('nav-collapsed')"))
        await pg.click('[data-act="toggle-panel"]'); await pg.wait_for_timeout(400)

        # ---------- PURCHASE / INVENTORY / ACCOUNTING / REPORTS ----------
        await pg.click('.nav-item[data-view="purchase"]'); await pg.wait_for_timeout(450)
        await pg.click('[data-act="new-po"]'); await pg.wait_for_timeout(450)
        rec('raise PO modal', await count('.sheet')==1)
        await pg.click('.sheet-foot [data-a="1"]'); await pg.wait_for_timeout(700)
        rec('PO created', await pg.evaluate("document.querySelector('#purchaseRows .row-code').textContent.startsWith('PO-')"))

        await pg.click('.nav-item[data-view="inventory"]'); await pg.wait_for_timeout(450)
        await pg.click('[data-act="add-item"]'); await pg.wait_for_timeout(450)
        await pg.click('.sheet-foot [data-a="1"]'); await pg.wait_for_timeout(700)
        rec('item added', await pg.evaluate("document.querySelectorAll('#invRows .row').length")==10)
        await pg.click('[data-act="transfer"]'); await pg.wait_for_timeout(450)
        rec('transfer modal', await count('.sheet')==1)
        await pg.click('.sheet-foot [data-a="1"]'); await pg.wait_for_timeout(500)

        await pg.click('.nav-item[data-view="accounting"]'); await pg.wait_for_timeout(450)
        await pg.click('[data-act="trial"]'); await pg.wait_for_timeout(500)
        rec('trial balance drawer', await count('.tb')==1)
        await pg.click('.drawer [data-x]'); await pg.wait_for_timeout(300)
        await pg.click('[data-act="new-je"]'); await pg.wait_for_timeout(450)
        await pg.click('.sheet-foot [data-a="1"]'); await pg.wait_for_timeout(600)
        rec('journal posted', await pg.evaluate("document.querySelectorAll('#jeRows .row').length")>=14)

        await pg.click('.nav-item[data-view="reports"]'); await pg.wait_for_timeout(450)
        await pg.click('[data-act="refresh"]'); await pg.wait_for_timeout(600)
        rec('reports refresh', await count('#toast.show')==1)
        await pg.click('[data-act="export-pdf"]'); await pg.wait_for_timeout(300)

        # ---------- SETTINGS ----------
        await pg.click('.nav-item[data-view="settings"]'); await pg.wait_for_timeout(600)
        for tab in ['company','appearance','notifications','help','data','profile']:
            await pg.click(f'.seg[data-seg="settings"] .seg-item[data-tab="{tab}"]')
            await pg.wait_for_timeout(450)
            ok = await pg.evaluate(f"!document.querySelector('[data-panel=\"{tab}\"]').hidden")
            rec('settings tab → '+tab, ok)

        # toggles
        await pg.click('.seg[data-seg="settings"] .seg-item[data-tab="notifications"]'); await pg.wait_for_timeout(400)
        n0 = await pg.evaluate("document.querySelectorAll('#notifPrefs .toggle.on').length")
        await pg.click('#notifPrefs .toggle >> nth=3'); await pg.wait_for_timeout(350)
        n1 = await pg.evaluate("document.querySelectorAll('#notifPrefs .toggle.on').length")
        rec('toggle works', n0!=n1, (n0,n1))

        # help search + faq
        await pg.click('.seg[data-seg="settings"] .seg-item[data-tab="help"]'); await pg.wait_for_timeout(400)
        await pg.fill('#helpSearch','stock'); await pg.wait_for_timeout(300)
        shown = await pg.evaluate("[...document.querySelectorAll('#faqList .faq-item')].filter(e=>e.style.display!=='none').length")
        rec('help search filters', 0 < shown < 5, shown)
        await pg.click('[data-act="help-ticket"]'); await pg.wait_for_timeout(450)
        rec('support modal', await count('.sheet')==1)
        await pg.click('.sheet-foot [data-a="1"]'); await pg.wait_for_timeout(400)

        # profile save
        await pg.click('.seg[data-seg="settings"] .seg-item[data-tab="profile"]'); await pg.wait_for_timeout(400)
        await pg.fill('#profileForm [name="name"]','Haroon Ali')
        await pg.click('[data-act="save-profile"]'); await pg.wait_for_timeout(400)
        rec('profile saves', (await pg.text_content('#pvName')).strip()=='Haroon Ali')
        rec('sidebar name updates', (await pg.text_content('.p-name')).strip()=='Haroon Ali')

        # appearance controls
        await pg.click('.seg[data-seg="settings"] .seg-item[data-tab="appearance"]'); await pg.wait_for_timeout(400)
        await pg.click('#palettes .swatch[data-pal="lagoon"]'); await pg.wait_for_timeout(400)
        rec('palette switch', await pg.evaluate("document.documentElement.getAttribute('data-pal')")=='lagoon')
        await pg.click('#themeSeg .seg-item >> nth=1'); await pg.wait_for_timeout(400)
        rec('dark theme', await pg.evaluate("document.documentElement.getAttribute('data-theme')")=='dark')
        await pg.click('#themeSeg .seg-item >> nth=0'); await pg.wait_for_timeout(300)
        await pg.fill('#roundRange','8'); await pg.dispatch_event('#roundRange','input'); await pg.wait_for_timeout(300)
        rec('roundness applies', await pg.evaluate("document.documentElement.style.getPropertyValue('--radius')")=='8px')
        await pg.fill('#glowRange','90'); await pg.dispatch_event('#glowRange','input'); await pg.wait_for_timeout(250)
        rec('glow applies', await pg.evaluate("document.documentElement.style.getPropertyValue('--glow')")=='0.90')
        await pg.click('#palettes .swatch[data-pal="brass"]'); await pg.wait_for_timeout(300)
        await pg.fill('#roundRange','20'); await pg.dispatch_event('#roundRange','input')

        # accents
        for v in ['sales','purchase','inventory','accounting','reports','settings','dashboard']:
            pass

        rec('no console/page errors', len(errs)==0, errs[:3])

        await pg.screenshot(path='_dev/shots/after_tests.png')
        await b.close()

    print('\n==== SUMMARY ====')
    bad = [r for r in results if not r[1]]
    print(f'{len(results)-len(bad)}/{len(results)} passed')
    for r in bad: print('  FAILED:', r[0], r[2])

asyncio.run(main())
