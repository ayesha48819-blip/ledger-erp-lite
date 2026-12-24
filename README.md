# Ledger ERP Lite — front-end

A modular ERP dashboard for small & medium businesses (Sales · Purchase · Inventory ·
Accounting · Reports · RBAC settings), rebuilt pixel-for-pixel from the reference
dashboard animation, with all product details taken from the *Project 5 of 13 —
MERN Stack · Ledger Family* brief.

Assigned to: **Muhammad Haroon**

---

## Open it

Just double-click **`index.html`**. The file is fully self-contained — fonts
(Urbanist + Oswald), the generated avatar and the dotted world-map mask are all
inlined as data URIs, so it renders with **no network, no build step, no server**.

```
index.html          ← open this (single file, ~184 KB, everything inside)
```

## Project structure

```
ledger-erp-lite/
├── index.html              built, self-contained deliverable (~285 KB)
├── build.py                bundles src/ → index.html (inlines fonts + images)
├── package.json            npm scripts: start · build · test · zip
├── COMMANDS.md             GitHub upload + npm cheat-sheet (Windows)
├── .gitignore
├── assets/
│   ├── worldmask.png       world silhouette used as a CSS mask for dotted maps
│   └── avatar.jpg          profile avatar (inlined at build time)
├── scripts/
│   ├── serve.mjs           zero-dependency static server (npm start → :5173)
│   ├── py.mjs              cross-platform python launcher (py/python/python3)
│   ├── zip.py              packages the deliverable zip
│   └── push-to-github.ps1  one-shot init → commit → push helper
├── _dev/                   playwright checks: check.py · test_all.py · fuzz.py
└── src/
    ├── index.template.html markup for all seven screens + icon sprite
    ├── style.css           design system, layout, animations, liquid layer
    ├── app.js              router, renderers, filters, UI kit, all actions
    └── fonts.css           base64 Urbanist + Oswald webfonts
```

Rebuild after editing `src/`:

```bash
python3 build.py        # → "built index.html (… KB)"
```

---

## Design tokens (identical to the reference)

| Token     | Value     | Used for                                  |
|-----------|-----------|-------------------------------------------|
| Primary   | `#d5a42c` | buttons, active icons, focus ring, charts |
| Secondary | `#405b53` | sidebar, hero card, filter panel, tabs    |
| Tint      | `#e1ebe5` | page hue                                  |
| Paper     | `#fbfaf5` | cards                                     |
| Display   | Oswald    | codes (`LON`, `KHI`), figures, amounts    |
| Body      | Urbanist  | all UI text                               |

Five palettes ship with the app (Brass & Pine, Harbour, Terracotta, Runway,
Lagoon), exactly as the reference's Settings → Appearance panel shows them.

## Screens

1. **Dashboard** — next-bill hero card with dotted world map + animated route,
   countdown, six stat cells, four-step approval track, and the 2×2 card grid
   (cash & bank, revenue, open orders, stock value) with animated sparklines.
2. **Sales** — date-total strip, order list (badge + amount + action), sticky
   dark filter panel with segment chips and a draggable dual range slider.
3. **Purchase** — committed/received/pending mini stats and PO list.
4. **Inventory** — SKU table with on-hand vs reorder and status badges.
5. **Accounting** — double-entry voucher list + posting-balance card.
6. **Reports** — consolidated revenue vs cost bars, net-profit spark, module table.
7. **Login** — split screen: pine brand panel (wordmark, dotted world map, gold
   arc, the brief's 8-step flow) beside the credential form with the RBAC role
   tiles.
8. **Settings** — Appearance panel (theme, palette, live hex tokens, text size,
   glow, heading font, solid/glass, roundness) with a live preview card.
   Every control actually restyles the whole app.

## Login & role-based access (step 1 of the brief)

The app opens on a **login screen**, not on the dashboard — because the brief's
step 1 is *"User logs in; RBAC checks permissions"*.

| Field | Demo behaviour |
|---|---|
| **Work email** | pre-filled `haroon@ledgererp.app`; any valid e-mail is accepted |
| **Password** | `ledger2026` — minimum 4 characters, otherwise the inline error shakes |
| **Role (RBAC)** | four tiles: Admin · Purchase User · Sales User · Accountant |
| **Keep me signed in** | writes the session to `localStorage` so a reload lands straight in the app |

What RBAC actually does (no fake toggles):

* Choosing a role immediately prints the granted scope under the tiles
  ("Full access · 7 of 7 modules" vs "Limited access · 4 of 7 modules").
* On sign-in the profile card shows the real name, e-mail and role badge, and a
  toast confirms *"Signed in as … · RBAC applied"*.
* Sidebar items outside the role are **locked** (dimmed + 🔒). Clicking one is
  refused with a toast and the current view stays put — the same `can()` guard
  also runs on every view switch and on every write action.
* Sign out lives in the profile menu → **Sign out** (Roles & permissions drawer
  footer as well). It clears the session and returns to the login screen.

`?skip=1` in the URL signs you in as Admin without typing — used by the test
suite (`index.html?skip=1`), handy for demos and for opening a specific view.

## Motion (matching the reference reel)

* Page transitions: the outgoing view fades and lifts, the incoming view staggers
  its cards in (`--i` delay per card).
* Sliding segmented-control pill that re-measures after webfonts load.
* Sidebar active item slides/glows; gold rail indicator animates in; bell dot pulses.
* Dotted world map fades in, the gold route draws with `stroke-dashoffset`,
  endpoints ping.
* Numbers count up with cubic easing; sparklines draw their stroke then fade the
  area fill; report bars grow; share bars fill.
* Gold buttons carry a periodic sheen sweep plus a glow whose strength is the
  `Glow` slider (also from the reference).
* Hover: cards lift, rows show a gold inset edge, buttons raise, chips toggle.
* All motion respects `prefers-reduced-motion`.



## Deploy

| Platform | Kya karna hai | Link |
|---|---|---|
| **GitHub Pages** | Settings → Pages → Branch `main` / root → Save | `https://ayesha48819-blip.github.io/ledger-erp-lite/` |
| **Vercel** | repo import karein — `vercel.json` static serve karta hai, koi build step nahi | `https://ledger-erp-lite.vercel.app` |
| **Netlify** | publish directory `.` , build command khali | drag & drop bhi chalega |
| **Local** | `index.html` double-click, ya `npm start` → `:5173` | — |

Koi bhi hosting chahiye hi na ho: file self-contained hai, USB/WhatsApp se bhi chal jati hai.

## Brief → UI map (Project 5 of 13, Muhammad Haroon)

Every content detail in the app is taken from the brief screenshot
(`uploads/WhatsApp Image 2026-12-24 at 11.35.12.jpeg`), not from the reference reel.
The reel only supplies theme, layout and animation.

| Brief item | Where it lives in the app |
|---|---|
| Title "Ledger ERP Lite" + assigned to Muhammad Haroon | Sidebar wordmark, profile block, footer |
| Sales module | `SALES` view — orders, invoices, alerts docs, filters, drawer |
| Purchase module | `PURCHASE` view — POs, low-stock rows, goods receipt action |
| Inventory module | `INVENTORY` view — SKUs, on-hand, low badges, transfer, add item |
| Accounting module | `ACCOUNTING` view — journal rows, voucher drawer (Dr/Cr legs), trial balance |
| Consolidated reports | `REPORTS` view — module table, report stats, CSV/PDF export, Redis refresh |
| Role-based access / "Assign roles and permissions" | Click the **ADMIN 97%** pill → *Roles & permissions* drawer: Admin · Purchase User · Sales User · Accountant × 7 modules, switches persist in `localStorage` |
| "Manage master data" | Quickbar customer / warehouse menus end with **“+ Add new party…”** / **“+ Add new warehouse…”** — real form, pushes into the master list and selects it |
| Actors: Purchase User, Sales User, Accountant | Role names in the RBAC drawer + the "What can each role do?" FAQ |
| 8-step workflow (login/RBAC → SO → stock ↓ → PO → goods receipt → JE → Redis → consolidated) | Settings → **HELP** tab → “How an order runs end to end”: 8 numbered steps, each one clickable and jumps to the matching module |
| Stack MongoDB · Express · React · Node · monorepo · RBAC · Redis | Footer strip, caching copy in the dashboard/report panels, README stack notes |

**Honest scope note:** this file is the interactive front-end (HTML/CSS/JS in one
bundle). The MERN services — Express routes, Mongo schemas, Redis cache and JWT/RBAC
middleware — are the next layer; the UI already speaks their language (cache TTLs,
posting steps, permission matrix) so wiring them is additive.

## Interaction wiring (every control is real)

No `data-toast` placeholders remain — `grep -c data-toast src/*` returns 0. Every
clickable element carries `data-act="<verb-noun>"` and is dispatched by
`runAction(act, el)` in `src/app.js`:

| Area | Acts | What really happens |
|---|---|---|
| Quickbar | `pick-customer`, `pick-warehouse`, `pick-date`, `pick-scope`, `pick-basis`, `swap` | Opens a `UI.dropdown` menu; picking rewrites the pill, re-renders the active view, swaps party direction |
| Sales | `search`, `filter`, `sort`, `clear`, `open-<code>` | Search shows skeleton rows for 700 ms then renders `filtered()`; chips + day strip + range slider all feed one `state` object; rows open a document drawer with status steps |
| Create flows | `quick-entry`, `new-invoice`, `new-po`, `add-item`, `transfer`, `new-je`, `add-entry`, `invite`, `help-ticket` | `UI.modal` sheet, validates input, then pushes into `SALES/PURCHASE/INV/JE`, re-renders and navigates |
| Rail / sidebar | `toggle-panel`, `palette`, `activity`, `bell`, `nav` | Sidebar collapse (`.nav-collapsed`), ⌘K palette with live filtering, notifications + activity drawers |
| Accounting | `voucher-<code>`, `trial`, `ledger` | Voucher drawer lists every Dr/Cr leg and reports "balanced"; trial balance drawer renders the TB table |
| Settings | `save-profile`, `undo-profile`, `save-company`, `palette-switch`, `theme-*`, `apply-*`, `save-notifs`, `save-ticket` | Profile save writes to `localStorage` and updates the sidebar name + preview card; appearance writes `--radius`, `--glow`, `data-pal`, `data-theme` on `<html>`; toggles flip `.on` |
| Reports | `refresh`, `export`, `export-pdf`, `module-<Name>` | Refresh clears `[data-done]` and remounts counters, export writes a CSV blob, module rows jump to their module |

Everything is delegated from `document`, so rows created after a mutation work
without rebinding.

### Test suite

```bash
python3 build.py            # inline fonts/CSS/JS  → index.html (~270 KB)
python3 _dev/check.py       # console errors at 1280 + 900 px
python3 _dev/test_all.py    # 59 scripted assertions (clicks, filters, modals, drawers)
python3 _dev/fuzz.py        # clicks all 84 data-act elements across 7 views
python3 _dev/test_login.py  # 22 login + RBAC + session assertions
```

Latest run: **59/59 passed**, fuzz **0 errors, 0 stuck layers**, login
**22/22 passed**, `check.py` `errors: []` at both widths, mobile audit 7 views
`overflow 0`. The app-level scripts open `index.html?skip=1` so they start behind
the login gate exactly like a signed-in Admin.

## Liquid interaction layer (v2)

Everything you touch now behaves like liquid — the "click vibe" from the reel:

| Effect | What happens |
|---|---|
| **Gooey click burst** | A gold blob with an SVG `#goo` filter (blur + alpha-sharpen) blooms out of the exact click point, plus 5 droplets that merge into it and fly apart. |
| **Liquid fill** | The control you hit (button, nav item, field, chip, card, table row, swatch…) grows a gooey gold blob from the cursor position, clipped to its own shape (`--lq-fill`). |
| **Jelly press** | The pressed element squashes to `scale(.965,.937)` and springs back past 1 before settling. |
| **Liquid screen change** | Switching screens spawns a blurred gold/pine bloom that carries the new view in; the outgoing view scales + blurs out, the incoming cards rise from `blur(7px)` with the staggered delay. |
| **Nav pill morph** | The active sidebar pill squashes and springs while the gold rail indicator re-draws. |
| **Segmented pill stretch** | The sliding pill stretches `scaleX(1.16)` at the midpoint of its travel, then settles (Web Animations API). |
| **Cursor blob** | A soft blurred gold gel follows the pointer with a lagged spring and squishes on every press (pointer devices only). |
| **Card spotlight** | A warm radial glow tracks the pointer across cards/panels (`--mx`, `--my`). |

Colour follows the active palette (`--gold`, `--gold-2`), so the liquid is brass in
Brass & Pine, blue in Harbour, terracotta, red or teal in the other palettes — in
both light and dark themes. All of it is skipped under
`prefers-reduced-motion: reduce`, and the cursor gel is hidden on touch devices.

Files: the layer lives at the end of `src/style.css` (`LIQUID INTERACTION LAYER`)
and as the `LIQ` module in `src/app.js`; rebuild with `python3 build.py`.

## Wiring it to MERN

The UI renders from plain JS arrays at the top of `src/app.js` (`SALES`,
`PURCHASE`, `INV`, `JE`, `MODULES`, …). Swap those for API calls, e.g.:

```
GET  /api/sales/orders?from&to&status&min&max      → SALES
GET  /api/purchase/orders                          → PURCHASE
GET  /api/inventory/items                          → INV
GET  /api/accounting/journal                       → JE
GET  /api/reports/consolidated                     → REPORT_STATS + MODULES
GET  /api/dashboard/summary                        → hero + 4 cards
```

Redis is the natural cache for `/api/dashboard/summary` and
`/api/reports/consolidated`; RBAC roles (`admin`, `sales`, `purchase`,
`accountant`) map onto the sidebar entries plus the `ADMIN 97%` badge.

## Browser support

Chromium, Edge, Firefox and Safari (recent). Uses `color-mix()`, CSS masks and
`mask-composite`-free masking, so no polyfills are needed on evergreen browsers.
