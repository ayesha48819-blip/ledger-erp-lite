import asyncio
from playwright.async_api import async_playwright

URL = 'file:///home/user/ledger-erp-lite/index.html'
res = []
def rec(name, ok, extra=''):
    res.append((name, ok))
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else ' | ' + str(extra)))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':1440,'height':940})
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append('C:'+m.text) if m.type=='error' else None)
        await pg.goto(URL); await pg.wait_for_timeout(2000)

        rec('login screen visible', await pg.evaluate("!document.querySelector('#auth').hidden"))
        rec('app locked behind login', await pg.evaluate("document.body.classList.contains('auth-lock')"))
        rec('email pre-filled', (await pg.input_value('#lgEmail')) == 'haroon@ledgererp.app')

        # invalid email
        await pg.fill('#lgEmail', 'not-an-email'); await pg.click('#lgSubmit'); await pg.wait_for_timeout(350)
        rec('invalid email blocked', await pg.evaluate("!document.querySelector('#lgErr').hidden"))
        rec('still on login', await pg.evaluate("!document.querySelector('#auth').hidden"))

        # short password
        await pg.fill('#lgEmail', 'haroon@ledgererp.app'); await pg.fill('#lgPass', '12')
        await pg.click('#lgSubmit'); await pg.wait_for_timeout(350)
        rec('short password blocked', 'at least 4' in (await pg.text_content('#lgErr')))

        # role chips
        for role in ['Purchase User', 'Sales User', 'Accountant', 'Admin']:
            await pg.click(f'.auth-role[data-role="{role}"]'); await pg.wait_for_timeout(220)
            active = await pg.text_content('.auth-role.active')
            note = await pg.text_content('#lgPerms')
            rec(f'role chip {role}', role.split()[0].lower() in active.lower(), (active, note))

        # login as Sales User
        await pg.click('.auth-role[data-role="Sales User"]')
        await pg.fill('#lgPass', 'ledger2026')
        await pg.click('#lgSubmit'); await pg.wait_for_timeout(1600)
        rec('login succeeds', await pg.evaluate("document.querySelector('#auth').hidden"))
        rec('app unlocked', await pg.evaluate("!document.body.classList.contains('auth-lock')"))
        rec('badge shows role', (await pg.text_content('.p-badge')).strip() == 'Sales User')
        locked = await pg.evaluate("[...document.querySelectorAll('.nav-item.locked')].map(n=>n.dataset.view)")
        rec('RBAC locks purchase+accounting', locked == ['purchase','accounting'], locked)
        await pg.click(".nav-item[data-view=\"purchase\"]", force=True); await pg.wait_for_timeout(400)
        rec('locked view blocked', await pg.evaluate("document.querySelector('.view.active').dataset.view") != 'purchase')
        await pg.click('.nav-item[data-view="sales"]'); await pg.wait_for_timeout(500)
        rec('allowed view opens', await pg.evaluate("document.querySelector('.view.active').dataset.view") == 'sales')

        # session persistence
        await pg.reload(); await pg.wait_for_timeout(1800)
        rec('session remembered', await pg.evaluate("document.querySelector('#auth').hidden"))
        rec('role remembered', (await pg.text_content('.p-badge')).strip() == 'Sales User')

        # sign out
        await pg.click('.p-badge'); await pg.wait_for_timeout(700)
        await pg.click('.drawer [data-act="logout"]'); await pg.wait_for_timeout(900)
        rec('sign out → login screen', await pg.evaluate("!document.querySelector('#auth').hidden"))
        await pg.reload(); await pg.wait_for_timeout(1600)
        rec('sign out clears session', await pg.evaluate("!document.querySelector('#auth').hidden"))

        # demo bypass
        await pg.goto(URL + '?skip=1'); await pg.wait_for_timeout(1600)
        rec('?skip=1 bypass works', await pg.evaluate("document.querySelector('#auth').hidden"))

        rec('no console errors', len(errs) == 0, errs[:3])
        await b.close()

    bad = [r for r in res if not r[1]]
    print(f'\n==== {len(res)-len(bad)}/{len(res)} passed ====')
    for r in bad: print('  FAILED:', r[0])

asyncio.run(main())
