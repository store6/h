# Spec: حِرفة 3D Gaming Desk & Room Configurator

## Objective

Build a single-page Arabic RTL product configurator for a gaming desk. A shopper selects dimensions, colors, drawer count, add-ons, PC placement, monitors and lighting; sees a 3D room with the supplied desk model update immediately; reads a live SAR price breakdown; and opens the Harfa store with the full configuration encoded in the URL.

Success means: every option mutates both the UI and the 3D scene, the price is always reproducible from the tables below, and the store CTA carries every selection plus quantity and total.

## Assumptions made explicit

1. The reference `harfa-ai-room-designer.html` and the attached image `cf892567-0822-43d1-9a2d-36a5056d9bac.jpg` were **not readable in this session** (image input is unsupported). The written brief, palette, copy and official store page are the reference of record; no pixel-level matching to that image was attempted.
2. The header intentionally contains only the title `صمّم غرفتك على ذوقك`; there is no logo, brand identity, subtitle, or badge in it.
3. `STORE_URL` defaults to the official product page `https://harfa.store/طاولة-اليكس-للالعاب/p1790741059` and is a single editable constant.
4. `BASE_DESK_PRICE` is `848` SAR, confirmed on the official store page, and is a single editable constant.
5. The desk body is the user-supplied `public/models/modern-office-desk.glb`; the room, PC, monitors, peripherals and add-ons remain procedural. The ARAK palette stays the source of truth for surface and drawer colours. Fonts are self-hosted through the existing `@fontsource-variable/cairo` dependency.
6. Thickness is fixed at the official `3.6` cm; the catalog contains only that value.

## Tech stack detected

- React `19.3.1` (`package.json`)
- Vite `8.4.0`
- `@react-three/fiber` `9.8.2`
- `@react-three/drei` `10.7.9`
- `three` `0.187.0`
- `@phosphor-icons/react` `2.1.10`
- `@fontsource-variable/cairo` `5.3.0`
- Node `v24.19.0`; tests use built-in `node:test` (no new dependency)

Framework patterns verified from official sources:
- R3F `<Canvas>`, `args`, lights and WebGL fallback: https://r3f.docs.pmnd.rs/getting-started/your-first-scene and https://r3f.docs.pmnd.rs/api/canvas
- Drei controls inherit THREE.Controls and manage their own updates: https://drei.docs.pmnd.rs/controls/introduction
- React `useReducer` immutable reducer pattern: https://react.dev/reference/react/useReducer
- React external-store pattern was reviewed but not used because app state is entirely React-owned: https://react.dev/reference/react/useSyncExternalStore

## Commands

```bash
npm install          # install declared dependencies
npm run dev          # Vite dev server
npm test             # node --test tests/*.test.js
npm run typecheck    # tsc --noEmit
npm run build        # production build to dist/
npm run preview      # serve the production build
```

## Project structure

```
gaming-desk-studio/
  docs/                  # capability map, spec, source notes
  tasks/                 # plan.md and todo.md
  tests/                 # node:test suites for pure logic
  public/models/         # modern-office-desk.glb (user-supplied desk model)
  src/
    main.jsx             # React root, self-hosted Cairo font
    App.jsx              # RTL page composition
    config.js            # constants, catalogs, price tables, URL helpers
    styles.css           # design tokens and all layout/component styles
    state/
      ConfiguratorContext.jsx  # reducer, provider, clipboard, checkout redirect
      hydration.js             # deep-link query validation
      specText.js              # copy-spec text + four-installment preview
    commerce/
      pricing.js           # pure price calculator and breakdown
      storeUrl.js          # pure store URL builder
    three/
      Scene.jsx            # Canvas, camera presets, controls, lighting, room
      buildDeskModel.js    # pure GLB clone + ARAK material mapping, including drawer interiors
      Desk.jsx             # GLB component: drawer animation, handles, add-ons
      Setup.jsx            # landscape gaming main screen, portrait extras, keyboard, mouse, PC tower, RGB
      materials.js         # procedural canvas textures/colors
      layout.js            # pure geometry: GLB scaling, drawers, PC, 3.6 cm top
    ui/
      Header.jsx
      Viewport.jsx
      ConfigCards.jsx      # five cards, composed from small field components
      BottomBar.jsx
      Footer.jsx           # trust badge + WhatsApp link
      shared.jsx           # PriceBadge, ChoiceButton, Swatch, SectionCard
```

## Code style

- Plain `.jsx` with named exports for components, default export only for `App` and provider.
- Pure logic lives in `src/commerce`, `src/state/hydration.js`, `src/state/specText.js` and `src/three/layout.js`; no React imports there.
- Reducer actions are objects with a `type` string and plain payloads; reducers always return new objects (React `useReducer` requirement).
- Semantic CSS tokens only; no raw hex values in components. Example:

```jsx
export function PriceBadge({ amount, recommended = false }) {
  return (
    <span className={`price-badge${recommended ? ' is-recommended' : ''}`}>
      {amount > 0 ? `+${amount} ر.س` : 'بدون إضافة'}
    </span>
  );
}
```

- Prices are formatted with `Intl.NumberFormat('ar-SA-u-nu-latn')` (Arabic locale, Latin tabular digits); all numeric UI uses `font-variant-numeric: tabular-nums`.
- State IDs are stable kebab/lowercase strings; visible Arabic labels are catalog metadata, never state keys.

## Module: foundation

- Export `BASE_DESK_PRICE = 848`, `STORE_URL`, `TRUST_BADGE`, `WHATSAPP_URL`.
- Export option catalogs with `id`, `label`, `value`, `priceDelta`, and optional `note`.
- Length: 140/160 (+0), 180 (+19), 200 (+29), 220 (+39), 240 (+49); the last three carry note `ينصح بإضافة عمود`.
- Depth: 60 (+0), 65 (+39), 70 (+59), 75 (+79), 80 (+99).
- Height: 70 (`مناسب لكرسي الاسترخاء`), 73 (`الطبيعي والمناسب للعمود`), 75.
- Thickness: fixed `3.6` cm only; no other value is selectable.
- Surface and drawer colors share one exact ARAK catalog, in the order of the supplied swatch photo. Each hex is the median pixel color sampled from its swatch in that photo: `ARAK 934-10` `#3A1F17` (default), `ARAK 1105-10` `#65402A`, `ARAK 2500-10` `#F2D5AD`, `ARAK 4560-10` `#4C372B`, `ARAK 103-3` `#F3F0DB`, `ARAK 152-3` `#595B58`, `ARAK 525-3` `#F4F3EF`, `ARAK 2333-3` `#9A9A95`, `ARAK 2050-4` `#5D5455`, `ARAK 6050-4` `#EBECF1`, `ARAK 593-3` `#0C0C0A`.
- Drawer counts `5 ادراج` / `4 ادراج` / `3 ادراج مساحة تخزين اكبر`; handles `مخفية` / `مقبض مخفي (كالخزانة)` (the default). The latter is a recessed notch carved into the top edge of each drawer front, alternating sides (left, right, left, ...) as in the supplied dresser.
- Wall colors: `مريح` `#A89F96`, `أزرق` `#A5B5C2`, `سمح` `#C7CFC4`, `عاجي` `#EAE4D7`, `فحمي` `#282B30`, `غامق` `#676B75`, `أخضر` `#7B877E`, `رملي` `#CBB293`; plus a non-priced `wallSlats` toggle for vertical wood slats.
- Add-ons: `none` (+0), `column` (+99), `cable-bridge` (+69); both add-ons may be selected together. The column offers exactly two non-priced finishes, `أسود` `#1D1B19` and `أبيض` `#F4F3EF`, and the cable bridge always inherits the selected ARAK drawer colour automatically.
- PC placement: `right`, `left`, `under`; monitors: `1`, `2`, `3`; lighting: `day`, `night-rgb`.
- Visible design tokens must match the brief exactly: page `#F5F3EC`, card `#FFFFFF`, border `#E7E3DA`, viewport `#E4DFD5`, viewport border `#D8D2C6`, primary button `#1D1B19`, pill `#EFECE4`, bronze accent `#85532D`.

## Module: state

- One immutable reducer owns every selection and `quantity`.
- Deep links parse query params on load; invalid values fall back to defaults and never throw.
- `copySpecText(state)` returns a grouped Arabic multiline summary: dimensions, surface/drawer finishes, drawers/handles, wall, add-ons with their exact finishes, PC/monitors/lighting, and a price breakdown (base + dimension difference + add-ons + unit price + quantity + total).
## Module: commerce

- `calculatePrice(state)` returns:
  - `base`, `dimensionDelta`, `addOnsDelta`, `unitPrice`, `total`, `lines`
  - `dimensionDelta = lengthDelta + depthDelta + heightDelta + thicknessDelta`
  - `addOnsDelta = (column ? 99 : 0) + (cableBridge ? 69 : 0)`
  - `total = unitPrice * quantity`
- `buildStoreUrl(state)` preserves any existing query params in `STORE_URL`, then appends every selected option id/value, `quantity`, `unit_price`, and `total`.
- URL keys: `length`, `depth`, `height`, `thickness`, `surface`, `drawer_color`, `drawer_count`, `handles`, `wall_color`, `wall_slats`, `addons`, `column_color`, `pc`, `pc_color`, `monitors`, `lighting`, `quantity`, `unit_price`, `total`.
- Checkout CTA copies the Arabic spec block to the clipboard, confirms with a toast, then redirects to the official product page after 650 ms so the shopper can paste it into «إضافة ملاحظة».

## Module: scene

- `<Canvas>` uses `shadows`, `dpr={[1, 1.8]}`, explicit camera, and a DOM `fallback` for no WebGL.
- Lighting: ambient + hemisphere + one shadow-casting directional light, plus restrained warm fills. Night RGB mode changes light colors/intensity but never blanks the scene.
- Room: floor, back wall, side wall, optional vertical slats.
- Desk: `public/models/modern-office-desk.glb`, scaled to the selected length/depth/height. The tabletop keeps the official 3.6 cm thickness while its top surface lands exactly on the selected height. The ARAK surface texture maps to the tabletop and the ARAK drawer colour maps to **every cabinet mesh**: shell, drawer fronts, drawer interiors and the former dark handle insert, so no black accent appears when a drawer opens. Native 3/4/5 drawer groups are redistributed evenly; the metal handle bar is removed, so drawers are handle-less. Optional slim cylindrical center-back support column (6 cm post, no base) painted in the selected `columnColor`; optional rear cable bridge/tray whose bar and brackets always reuse the selected ARAK drawer colour.
- Setup: 1–3 monitors. The first is a landscape gaming monitor with HUD artwork and an accent strip under the screen; every extra monitor is portrait with a vertical HUD. All stands land on the tabletop and the group stays inside the selected desk width. Keyboard/mouse/mat and the RGB tower animate smoothly between right/left/under positions using frame-rate-independent damping.
- Camera presets: `منظور`, `أمامي`, `جانبي`, `علوي`; OrbitControls allow drag-to-rotate, pinch-to-zoom and optional auto-rotate.
- The room, PC, monitors, peripherals and add-ons remain procedural. Canvas-generated wood/plaster textures are created in `materials.js`; the only external model is the user-supplied desk GLB.

## Module: ui

- Header: only the H1 title `صمّم غرفتك على ذوقك`; no logo, brand identity, subtitle, or badge.
- Footer: trust badge `موثّق في منصة الأعمال • وثيقة العمل الحر: FL-234002148` and direct WhatsApp link `https://wa.me/966511355395`.
- Viewport overlays: `اسحب للتدوير • قرّب بإصبعين` and viewer tools for `فتح الأدراج` / `إغلاق الأدراج` and `دوران تلقائي`; the four camera presets live in a standalone `زاوية العرض` bar below the viewport, not inside it.
- Five cards with exact labels and option lists from the brief; helper notes appear for 200/220/240 cm and the column recommendation is visually highlighted. The column colour field only appears when the column is selected, and a quiet line states that the bridge follows the drawer colour.
- Sticky bottom bar with `الإجمالي: XXXX ر.س`, live `أو 4 دفعات شهرية بقيمة XX.XX ر.س بدون فوائد عبر تمارا / تابي` pill, and dark store CTA `اطلب طاولة اليكس من متجر حِرفة`.
- Responsive: ≥1024px two-column workspace; <900px stacked viewport then cards with sticky bottom bar. Hero copy stays within initial viewport.
- Accessibility: real buttons/checkboxes, labels above inputs, visible focus rings, keyboard operable controls, reduced-motion media query, contrast-checked CTA text.

## Feature: PC case color (black / white)

- **Objective:** let the shopper choose the gaming PC case finish from exactly two options — `أسود` and `أبيض` — and see it change in the 3D preview, the copied specifications, the store URL, and the live viewport caption. Default is `أسود`; the choice does not change the price.
- **Commands:** `npm test` (Node built-in test runner), `npm run typecheck`, `npm run build`, `npm run dev` for browser QA.
- **Contract:** `PC_COLOR_OPTIONS` in `src/config.js` holds `{ id, label, color, panel }` entries with ids `black` and `white`; `color` tints the whole case shell, feet and side trim, and `panel` tints the front panel so the selected finish covers the entire PC. `DEFAULT_CONFIG.pcColor = 'black'`. The state key is `pcColor`; the query parameter is `pc_color` in both deep links and the store URL; the copied specification line is `لون البي سي: <label>`. RGB fan rings remain lighting accents.
- **Code style:** extend existing catalogs and `findById` lookups; do not add a new abstraction. Color UI uses the existing `Field` + `Swatch` primitives with `choice-grid--two`.
- **Testing strategy:** RED tests first in `harfa-official`, `hydration`, `store-url`, `spec-text`, and `pricing`; then browser QA at 390px and 1440px verifying active swatch, 3D case color, zero console errors, and no overflow.
- **Boundaries:** Always validate `pc_color` against the catalog and keep the total unchanged. Ask first before adding paid color options or more finishes. Never let an invalid deep-link value crash hydration.
- **Success criteria:** both finishes are selectable; default is black; `?pc_color=white` hydrates and the store URL carries `pc_color=white`; invalid values fall back to black; copied specs include the selected Arabic label; the 3D case visibly changes color; `npm test`, `npm run typecheck`, and `npm run build` pass.

## Feature: column and cable bridge finishes

- **Objective:** let the shopper pick one of exactly two column finishes while the cable bridge follows the selected drawer colour automatically, with no price change.
- **Contract:** `COLUMN_COLOR_OPTIONS` in `src/config.js` holds `{ id, label, color, base }` entries with ids `black` (`#1D1B19` / base `#100F0E`) and `white` (`#F4F3EF` / base `#E2DFD6`). `DEFAULT_CONFIG.columnColor = 'black'`; the state key is `columnColor`. The query parameter is `column_color` in deep links and the store URL. Copied specs include `لون العامود: <label>` only when the column is selected. `Desk.jsx` reuses `drawerColor.color` for the bridge bar and both brackets, and `columnColor.color` / `columnColor.base` for the post and its floor plate.
- **Code style:** reuse the `PC_COLOR_OPTIONS` black/white palette and the existing `Field` + `Swatch` primitives inside the add-ons card; no new abstraction.
- **Boundaries:** colour choices are visual-only and must never change the total. ARAK codes/colours, PC case colours, add-on prices and viewer-only state rules stay untouched. Invalid `column_color` values fall back to black.
- **Success criteria:** the column colour field appears only with the column; exactly two swatches render; switching them changes the 3D post with no price change; the bridge visually matches the selected drawer colour in both directions; deep links and the store URL carry `column_color`; tests, typecheck, build and browser QA pass.

## Feature: GLB desk scene and viewer options

- **Objective:** replace the procedural desk with the user-supplied `modern-office-desk.glb` while keeping every existing option, price, ARAK code and colour unchanged. Add the useful viewer controls from the supplied `3d.html`: open/close drawers, auto-rotate, and four camera presets.
- **Commands:** `npm test`, `npm run typecheck`, `npm run build`, `npm run dev` for browser QA.
- **Contract:** `useGLTF('/models/modern-office-desk.glb')` loads the model inside `<Suspense>`; the cached scene is cloned in the pure `buildDeskModel.js` module before any material edit. `DESK_MODEL` and `getDeskModelTransform` in `src/three/layout.js` map the native `1.6 × 0.7 × 0.7505` m model to the selected outer dimensions and counter-scale the tabletop to 3.6 cm. `getDrawerSlot(index, count)` redistributes the native five drawers over 5/4/3 slots. `SURFACE_OPTIONS` and `DRAWER_COLOR_OPTIONS` remain the only colour source; drawer interiors use the selected ARAK drawer colour with no fixed light interior, and the GLB's dark handle insert is recoloured too so no black piece shows when drawers open. `drawersOpen` and `autoRotate` are viewer-only reducer state: they never enter `config`, the deep link, the copied specs, the store URL, or the price. Camera ids are `perspective`, `front`, `side`, `top`.
- **Code style:** keep model math pure in `layout.js`; keep Three.js mutations inside `Desk.jsx`'s memoised build; reuse the existing `Field`/`Choice` primitives for viewer controls; no new state library.
- **Testing strategy:** RED tests for GLB scale, 3.6 cm tabletop, drawer slot distribution and hidden drawers; then browser QA at 1440×900 and 390×844 with clipped canvas hashes for surface colour, drawer colour, drawer count, handles, drawer open/close, each camera preset and auto-rotate.
- **Boundaries:** never change ARAK codes or hex values for this feature; never let viewer-only state alter price, deep links or the store URL; keep the desk add-ons and PC/monitor layout intact. Ask first before swapping the model or changing the native drawer layout.
- **Success criteria:** the GLB renders at every supported size; the tabletop is 3.6 cm and its top equals the selected height; ARAK surface and drawer colours change independently; 5/4/3 drawers fill each cabinet; the column is a bare post without a base; opening and closing drawers is animated and returns to the exact closed frame; all four camera presets work; auto-rotate orbits and stops; no horizontal overflow or console errors at both viewports; all tests, typecheck and build pass.

## Feature: gaming monitors with portrait extras

- **Objective:** make the main monitor read as a gaming monitor and turn every extra monitor vertical, without changing the `1/2/3` monitor option, ARAK codes, colours or price.
- **Commands:** `npm test`, `npm run typecheck`, `npm run build`, `npm run dev` for browser QA.
- **Contract:** `getMonitorLayout(config)` in `src/three/layout.js` returns one landscape entry (`primary`, 16:9) followed by portrait entries (`portrait`, 9:16); all screen bottoms equal the desk height + 0.21 m and the whole group fits the selected desk width. `getScreenArt(primary, night)` in `src/three/materials.js` supplies distinct landscape/portrait canvas sizes and day/night keys, and `getScreenTexture(night, primary)` paints the matching HUD. `MONITOR_OPTIONS`, the `monitors` state key, the price and the store URL are unchanged.
- **Testing strategy:** RED tests for orientation, desk fit/grounding and screen-art keys first; browser QA compares clipped canvas hashes for 1/2/3 monitors and day/night lighting at 1440×900 and 390×844.
- **Boundaries:** keep the existing warm palette and lighting colours; do not add paid monitor options or new URL/spec fields.
- **Success criteria:** main monitor stays landscape with gaming HUD and an accent strip; extras are portrait; all screens rest on the desk at every supported size; 1/2/3 options still select correctly with no price change; tests, typecheck, build and browser QA pass.

## Module: verification

- Unit tests cover all price deltas, add-on combinations, quantity multiplication, URL encoding, deep-link fallbacks, scene geometry, and copy-spec output.
- Production build must pass.
- Browser QA at 390px and 1440px: no app console errors, the local GLB request returns 200, all controls update DOM and 3D state, store link contains all params, camera presets and viewer tools work, and viewer state stays out of the URL and price.

## Testing strategy

- `node:test` small unit tests for `commerce/pricing.js`, `commerce/storeUrl.js`, `state/specText.js`, URL hydration helpers, and `three/layout.js`.
- TDD RED → GREEN for each pure module before wiring it into React.
- Browser-level verification through Chrome DevTools tools after implementation; no external E2E framework is added.
- Coverage requirement: every price table row and every grounding/clearance rule in `three/layout.js` has at least one assertion.

## Boundaries

- **Always:** keep state immutable, use semantic CSS tokens, validate URL values against catalogs, run `npm test` and `npm run build` after each implementation slice.
- **Ask first:** changing `STORE_URL` to a real production endpoint, adding paid dependencies, replacing the supplied desk GLB with a different model.
- **Never:** commit secrets, use external model/font/image CDNs, disable failing tests, change ARAK codes or colours, hardcode a customer-specific store domain other than the documented default.

## Success criteria

- [x] `npm test` passes with tests for every price row and scene-grounding rule.
- [x] `npm run build` passes.
- [x] Default total is `848 ر.س`; length 200 + depth 65 + column + quantity 2 totals `(848 + 29 + 39 + 99) × 2 = 2,030 ر.س`.
- [x] 49 unit tests pass; `npm run typecheck` and `npm run build` pass.
- [x] Pedestals sit at y=0 and touch the tabletop underside (0.694 m at height 73); the PC case rests on four feet at y=0 and clears the tabletop in every placement. The rendered GLB top is exactly 3.6 cm.
- [x] The supplied GLB renders inside the room at every supported size; the ARAK catalog stays exactly 11 codes/colours with `934-10` default, and no colour from `3d.html` was adopted.
- [x] 5/4/3 drawers redistribute inside both GLB cabinets, drawer interiors and the former dark handle insert use the selected ARAK colour (no light interior and no black accent), drawer open/close is animated, and closing returns to the identical closed canvas frame.
- [x] Four camera presets work, auto-rotate orbits and stops, and `drawersOpen` / `autoRotate` never appear in config, deep links, copied specs, the store URL, or the price.
- [x] Browser QA confirmed clipboard copy, toast and redirect to the official Arabic product URL with all params; zero app console errors.
- [x] Every swatch/choice is reflected in both DOM state and 3D material/geometry.
- [x] `عمود` adds a visible center-back support; `جسر وحامل كيابل مخفي` adds a visible rear tray.
- [x] PC tower animates between right/left/under without jump cuts.
- [x] Store CTA URL contains all documented params and preserves existing store query params.
- [x] No runtime console errors in browser QA; WebGL fallback is present.
- [x] Arabic RTL layout works at 390px and 1440px with no horizontal overflow.
- [x] Header contains only `صمّم غرفتك على ذوقك`; no logo, identity, subtitle, or badge markup.

## Open questions

- The store URL and all prices were confirmed from the live official page.
