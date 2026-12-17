# Teton Valley, ID — Underwriting map & comp picker

Static site (no build step for the page): the Flagstaff, AZ underwriting map and comp picker (`underwritten.html`), ported to Teton Valley on 2026-12-05 with Island Park's 2026-12-04 underwriting changes (comp details card kept inside the map; one **Copy to sheet** choice that sets the distance written into every copied comp note). `index.html` forwards to `underwritten.html`, keeping any `#p=` link. There are no UW sheets yet: **+ Add listing** puts a Zillow listing on the map to rank its comps, build a comp set and download a UW CSV.

## What is new on this page

- **Quick bar above the map:** Bedrooms (Studio, 1–5, 6+), Baths (1, 1.5 … 3.5, 4+) and Setting chips. Tap several to combine them; each chip shows how many comps it would give with the other filters. They are the same filters as the panel's Filters tab and go into the `#beds=…&ba=…` link.
- **Map built for selecting comps:**
  - *Click a dot to* **Select** (default) or **See details** (the full popup). Hovering a dot shows a summary card.
  - **Box select** button, or **Shift + drag** anywhere: selects every comp shown inside the box. Grey (filtered-out) dots are never selected. **Box remove** (appears once something is selected), or **Alt / Option + drag**, unselects the picked comps inside a box.
  - Selected comps get a blue ring; the **tray** at the bottom copies them for the UW sheet, opens the comp list, zooms to them or clears them. The selection is kept per tab (sessionStorage): a reload keeps it, a new visit starts empty. **Clear** (tray, list or panel) offers **Undo** in the message.
  - Basemaps: **Terrain** (Esri Light Gray over Esri World Hillshade, the default), Topo, Satellite, Streets. Whole zoom steps only (fractional zoom drew tile seams in Chrome).
- **Towns and mountains marked** (View box / Layers tab toggles): the Driggs, Victor and Tetonia city limits (US Census TIGER/Line) with the dashed 1.5 km edge-of-town line and the Driggs and Victor main-street pins; the Teton Range with the Grand Teton (USGS 13,775 ft) and 15 other named peaks with heights in feet (OpenStreetMap; minor ones, Mount Moran included, appear once zoomed in); the Grand Targhee ski-area outline; the Driggs airport, Huntsman Springs, Teton Springs and Teton Pass; and Tetonia, Felt and Alta, WY.
- **Overview and property mode:** the page opens in **Overview** (nothing selected, the whole-valley view: a fixed zoom-11 view from Victor to Felt with Grand Targhee and the Grand Teton on a desktop-sized map). Clicking a target (Targets tab, or its buttons on the map) enters **property mode**: the map zooms to that one property and its matches, a gold outline and a "Viewing only …" box show it. The **Overview** button on the map (also ← Overview in the panel) or **Esc** leaves it: the whole map again, with the overview's filters and matching rules put back and your picked comps untouched. Esc goes one step at a time: finish a pin placement, cancel a box, close a popup, then leave the property; it does nothing while you type in a field. Adding a listing shows it on the map but does not enter property mode. The comp list's bar stays under the header while you scroll and has **↑ Back to map**.
- **Zillow search strip** (top of the page, `uw-zillow.js`): pick *All of Teton Valley*, one of the five areas, or *This map view*, plus optional minimum beds and baths, then **Open on Zillow**. It opens zillow.com/teton-county-id/ with the frame already set (`mapBounds` in the `searchQueryState`), so the map never has to be drawn. Area frames are the 2nd–98th percentile box of each area's Airbnb comps (the full box for areas under 50 homes), padded about 1 km (`bbox` per area and `marketBbox` in `data/comps.json`); Zillow takes a rectangle, so an edge can include a little of the next area. The choices are remembered in this browser.
- **My comps** (below the map, `uw-list.js`): tick comps (map click, box, or the tick boxes), optionally choose a **Mark** (Low / Mid / High), press **✓ Confirm to My comps** (map tray, or the list bar). They move into **My comps**, a table in the UW sheet's comp columns (Listing URL, Revenue Potential, Bedrooms, Sleeps, ADR, Occupancy, the 8 amenity flags, Notes):
  - **Every cell is editable**; changed cells turn yellow, ↺ puts a row back to the workbook's values, × removes it. Tab moves between cells without the table redrawing. Edits never change the workbook's data or the Low / Mid / High revenue cases.
  - **Low / Mid / High** are a colour mark only: light green, green, dark green rows (click a mark again to remove it). They are not written into the notes or the revenue cases, so they don't appear in the copied text (the CSV download has a Mark column).
  - **Copy for UW sheet** pastes the rows with every edit, revenue high to low (optional header row); **Download CSV**; **Remove all** (with Undo).
  - My comps is kept in this browser (localStorage) until you remove them; the ticks are per tab. Rows already in My comps show "✓ My comps" in the other lists and in the dot's hover card.
  - Other tabs: *Ticked*, *All shown on the map*, *Matches for the selected target* (sortable, one tick box per row = the same selection). Copy formats for those:
  - **UW sheet rows**: the sheet's 15 comp columns (URL, revenue, bedrooms, sleeps, ADR, occupancy %, 8 amenity 1/0 flags in the target sheet's own column order, notes), revenue high to low; the same text as every other copy on the page. Optional header row with the sheet's own column names.
  - **Full details**: every table column plus the URL, the amenity 1/0 columns, mountain view and the note, in the table's order.
  - **Download CSV** of the rows in view (UTF-8 with BOM, opens cleanly in Excel).

## Data

- Workbook `../Teton Valley - ID.xlsx` (snapshot 2026-12-03), sheet `Cleaned_Data`: 253 rows, **all 253 entire homes** used as comps (Driggs 151, Victor 77, Tetonia 23, Felt 2 by the workbook's City; 33 condos).
- `../notebooks/market_common.py` (same API as the other ports) gives each home:
  - its **area**: Ward clusters (k=5) of the coordinates: Victor 79, Driggs 110, North Driggs (the east bench toward Tetonia) 41, West side (west of the Teton River) 7, Tetonia & Felt 16. A new target takes the nearest listing's area (252 of 253 in a leave-one-out test);
  - its **setting** (stored where the coastal pages keep "position on the water"): In town (inside the Driggs, Victor or Tetonia city limits) 119 / Edge of town (outside them but within 1.5 km) 48 / Countryside 86. A setting chosen on a target's card wins;
  - km to town (the nearer of the Driggs and Victor main-street centres, OSM place nodes) and km to the Grand Targhee Resort outline; the Airbnb `SYSTEM_VIEW_MOUNTAIN` flag as the `mountain_view` amenity (97 homes);
  - size bucket 1-2BR / 3BR / 4BR / 5BR+ and tiers, as the other markets.
- Quick read (median revenue vs. the typical home of the same size): In town 0.92x, Edge of town 1.05x, Countryside 1.15x; North Driggs 1.21x is the strongest area. Distance to Grand Targhee shows no steady pattern. Shallow check only, not a location study.
- No default revenue floor (`minRevDefault` null): market median about $56k (top 25% from $80k, top 10% from $111k).
- `../notebooks/teton_city_tiger.json` (US Census TIGER/Line 2025 Idaho places: Driggs 1622690, Victor 1684250, Tetonia 1680470; downloaded 2026-12-05) and `../notebooks/teton_geo.json` (Overpass, 2026-12-05: peaks, Grand Targhee way 952802401, places, the Driggs airport, golf courses, Teton Pass; plus the drawn 1.5 km edge-of-town line) are the cached geography; the build copies them into `data/geo.json`. TIGERweb itself could not be reached from this machine, so the TIGER/Line shapefile was used (same boundaries).
- Zillow frames: whole market and per area (2nd–98th percentile box of each area's comps; areas under 50 homes use the full box), opening `zillow.com/teton-county-id/`.

## Sheet tab: the comp table works like Google Sheets

In a target's Sheet tab, the comp table (Listing URL, Revenue Potential, Bedrooms, Sleeps, ADR, Occupancy, the eight amenity 1 / 0 cells, Notes; 15 rows) behaves like a spreadsheet grid (`uw-sheet.js`, `initGrid`):

- **Paste a block** copied from Google Sheets or Excel into any cell: it fills right and down from that cell. A header row starting "Listing URL" is skipped. One value pasted onto a selected range fills the whole range. Cells that fall outside the 15 x 15 table are left out (a toast says how many).
- **Select** by dragging, Shift+click, Shift+arrows, or clicking a row number (the whole comp row). Cmd/Ctrl+C copies the range as tab-separated rows (pastes straight into Sheets / Excel), Cmd/Ctrl+X cuts, Delete clears it. A second Cmd/Ctrl+A selects the whole table.
- **Move** with the arrows (Left / Right once the caret is at the edge of the text), Enter / Shift+Enter down / up, Tab right. The first click selects a cell; typing replaces it; a double-click edits inside it; Esc puts the cell back.
- **Values:** money and numbers as Sheets shows them ($61,000, 61000); occupancy as 41.5% or 41.5 (a percent) or 0.415 (a fraction); amenities 1 / 0 (also yes, x, true). A cell that isn't a number keeps its old value.
- A row with a Listing URL is a comp; clearing the URL takes the comp out (Undo in the toast). The stored comps stay in revenue order and on-screen rows don't jump; they re-sort the next time the sheet is opened. Download UW CSV carries everything.

## OPEX defaults by size (Google Sheet tab "OPEX Defaults")

Teton Valley uses the **Shenandoah Valley, VA** tables (supplied 2026-12-17), with property taxes at $300 a month up to 3 bedrooms and $400 from 4 (no longer $900). They live in the Google Sheet's **OPEX Defaults** tab, which is the single source: `scripts/sync_gsheet.py` downloads it to `underwriting/opex_defaults.csv`, the build puts it in `data/underwritten.json` (`opexTables`) and the page loads it (`UWRules.setOpexTables`). Change a number in that tab and sync, and the sheet and the page change together.

- **In the Google Sheet.** The Template has **Bedrooms** and **Sq Ft** inputs at K12:L12 (above Cleaning Cost / # of Turns). Its Internet, Utilities, Pest Control, Software, Household Supplies, Property Taxes, Insurance HOI and CapEx Reserve lines and the cleaning cost and turns are formulas over the OPEX Defaults tab, so every tab made from the Template re-prices when you change its bedrooms or sq ft. Typing a number over one of those lines sets it by hand.
- **On the page.** A new listing from the blank sheet takes its bedrooms (projected if given, else as listed) and sqft from the add dialog, and its Sheet tab shows them as the same Bedrooms / Sq Ft inputs. Changing them there (or in Edit listing details) moves every size-driven line that still holds its default; a line you typed over keeps its amount, as in the sheet. Create / Update tab sends a typed-over line as a value over the tab's formula and leaves the others to the formulas.
- Bedrooms 1–7 (a studio counts as 1, 8+ as 7). Sq Ft uses the smallest row that covers the home (1,800 sq ft uses the 2,000 row; above 4,500 uses the 4,500 row). A blank Bedrooms or Sq Ft uses the **Not set** row.

| Bedrooms | Cleaning Fee | CapEx Reserve | Insurance (HOI) | Supplies | Software | Turns | Property Taxes (Monthly) |
|---|---|---|---|---|---|---|---|
| 1 | $125 | $300 | $200 | $125 | $0 | 8 | $300 |
| 2 | $150 | $325 | $250 | $125 | $0 | 7.75 | $300 |
| 3 | $175 | $350 | $300 | $175 | $0 | 6.75 | $300 |
| 4 | $225 | $400 | $350 | $205 | $0 | 6.25 | $400 |
| 5 | $275 | $500 | $400 | $250 | $0 | 5.5 | $400 |
| 6 | $350 | $600 | $450 | $300 | $0 | 5 | $400 |
| 7 | $400 | $700 | $500 | $330 | $0 | 5 | $400 |
| Not set | $275 | $500 | $600 | $250 | $0 | 6 | $400 |

| Sq Ft (up to) | Internet | Pest Control | Utilities |
|---|---|---|---|
| 1,000 | $100 | $60 | $325 |
| 1,500 | $100 | $60 | $425 |
| 2,000 | $100 | $60 | $525 |
| 2,750 | $100 | $75 | $625 |
| 3,500 | $125 | $75 | $725 |
| 4,500 | $150 | $75 | $850 |
| Not set | $100 | $50 | $500 |

## Google Sheet: the underwriting workbook behind this page

The underwriting sheets live in **[Teton Valley Underwriting Iqbal](https://docs.google.com/spreadsheets/d/1pwGaKfDk0potC6nY3vI_94wEcZYsZaoRAM08E8auYHA/edit)**. It has the same layout as the Livingston/Bozeman workbook: `Main_Sheet` (one row per property, read from its tab by formulas), a `Template` tab, and one numbered tab per property (101, 102, …). It is shared as anyone-with-the-link can view. The page and the sheet stay in step both ways:

- **Sheet → page.** `/Users/ifraham/Work/STRWork/str/bin/python scripts/sync_gsheet.py` reads the tab list, downloads every tab as CSV (`Main_Sheet` → `underwriting/main_sheet.csv`, `Template` → `underwriting/template/UW'ing - template (Google Sheet).csv`, tab `N` → `underwriting/source_csv/UW'ing - N.csv`, `N (2)` or `Copy of N` → a second version of N), records each tab's gid in `underwriting/gsheet_tabs.json`, moves files that no longer have a tab to `underwriting/archive/<date>/`, and runs the build. Each underwritten target's Sheet tab is then that Google tab, cell for cell, and its card links straight to it. `--no-build` only downloads; `--offline` is passed on to the build. Settings are in `underwriting/gsheet.json`.
- **Page → sheet.** The Google Sheet bar under the hero links the workbook and its Template tab. A new listing's card has **Create tab in Google Sheet**: it copies `Template`, writes this listing's input cells (notes, Zillow link, price, down payment, rate, closing, setup list, OPEX, cleaning cost and turns, revenue cases, the 15 comp rows; Bedrooms and Sq Ft; the 282 cells the page's Sheet tab edits) and adds the tab's row to `Main_Sheet`. Formula cells are never written, so the tab does its own totals and returns. A card with a tab gets **Open tab N in Google Sheets** and, once edited here, **Update tab N from this page**. Run the sync afterwards to make a new tab an underwritten target here.
- **The bridge (set up once).** A static page can't write to Google by itself, so creating and updating tabs goes through `underwriting/apps_script/Code.gs`, an Apps Script web app that runs as you. One deployment serves Boise, Teton Valley and Flagstaff; the steps are at the top of the file. Paste its `/exec` URL and the `UW_KEY` passphrase into **Connect this page to the sheet**. Both stay in that browser only.
- Checked on 2026-12-17 in the Boise workbook (its `Template` tab is identical to this one's): a tab made from `Template` with the page's cells for a test listing gave the page's own numbers (cash needed, OPEX, NOI, debt service, cash on cash, total return with tax, 5-year block). The one gap is principal paydown, $3,921 in the sheet against $3,919.82 on the page.

## Pipeline

1. `python scripts/build_underwritten.py` (the `str` venv; add `--offline` to skip geocoding) writes `data/*.json`, `tests/fixtures/place_check.json` and `reports/comp_audit.csv`, then runs `node tests/test_underwritten.mjs` (47 checks: browser vs Python location rules on 1,225 grid points and all 253 listings, copy rows, matching, the Google Sheet cells).
2. Browser test: `NODE_PATH=<playwright-core node_modules> node tests/test_underwritten_browser.mjs` (116 checks: comp picker: chips, click and box select, tray and list copies, reload; then add a listing, match, copy, download, phone width).
3. Underwriting sheets come from the Google Sheet (see above): `python scripts/sync_gsheet.py` pulls every tab and rebuilds. Hand-dropped "UW'ing - NN.csv" exports in `underwriting/source_csv/` still work, but the next sync moves any file that has no tab in the sheet to `underwriting/archive/<date>/`.
