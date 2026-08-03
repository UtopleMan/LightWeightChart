# Font Awesome Icon Markers

Render any Font Awesome glyph (by hex codepoint, e.g. `f005`) as a chart marker via a
custom `ISeriesPrimitive`, in the style of the existing `setLineOverBarPrimitive`.
FA Free (Solid + Regular + Brands) is bundled in the RCL; consumers need zero setup.

## Context (read this first, future agent)

- Repo: Blazor RCL `LightWeightChart/` wrapping vendored TradingView lightweight-charts
  **v5.0.7** (UMD bundle at `LightWeightChart/wwwroot/lib/lightweight-charts/`), plus
  demo app `LightWeightChart.Showcase/` (Blazor WASM).
- Built-in markers (`setMarkers` → v5 `createSeriesMarkers`) cannot render FA glyphs:
  no per-marker font family/weight. Hence a custom primitive.
- Pattern to mirror exactly: `LineOverBarPaneView` / `LineOverBarPrimitive` /
  `setLineOverBarPrimitive` in
  `LightWeightChart/wwwroot/js/lightweight-charts-interop.js:289-385`, exposed from C#
  as `ChartInterop.SetLineOverBarPrimitiveAsync` (`ChartInterop.cs:92`). Primitives are
  keyed `${guid}|${key}` in a module-level Map; first call creates + attaches, later
  calls swap data via `setData`; redraw is nudged with `chart.applyOptions({})`.
- Canvas `fillText` does NOT trigger CSS font loading — must `document.fonts.load(...)`
  each FA face before first draw or glyphs render as tofu.
- Decisions already made with the user: bundle FA Free in RCL; all three variants
  (solid 900 / regular 400 / brands 400); per-marker size + color; `Text` label drawn
  alongside glyph; positions `aboveBar`/`belowBar`/`inBar` with stacking among icon
  markers only (no coordination with built-in marker offsets); hex accepted literally
  (any codepoint, no FA-catalog validation); API mirrors LineOverBar style
  (`setIconMarkersPrimitive`), not an extension of the `Marker` record.
- Conventions: AGENTS.md — no comments except "why" edge cases, primary constructors,
  records for DTOs, file-scoped namespaces, no underscore prefixes in C# (JS interop
  file already uses `_field` style in its classes; match the JS file's local style).
  Commits `type: description` (feat/fix/...). Never mention AI/Claude anywhere.
  Always work on a branch.

## For Future Agents
As work proceeds: mark checkboxes `- [x]` as items complete; when a phase is done,
set its status to `Complete` and write its **Phase Summary** (what was done, key
decisions, anything needed to continue with zero context); run the phase's
**Verification Plan** and record the result before moving on. When all phases are
done, fill in **Final Recap** and **Deployment Plan**.

## Phase 1: Branch + Font Awesome assets
Status: Complete

- [x] `git checkout -b feature/icon-markers`
- [x] Determine latest FA release. Latest is now **7.3.1** (2026-07-15), not 6.x —
      chose latest since ask is "any font awesome hex". FA 7 renamed the webfont
      families vs FA 6 (see summary).
- [x] Download release zip
      `https://github.com/FortAwesome/Font-Awesome/releases/download/7.3.1/fontawesome-free-7.3.1-web.zip`,
      extract `webfonts/fa-solid-900.woff2`, `webfonts/fa-regular-400.woff2`,
      `webfonts/fa-brands-400.woff2` into `LightWeightChart/wwwroot/lib/fontawesome/`.
- [x] Copy FA `LICENSE.txt` into the same folder; also wrote `VERSION.txt` = 7.3.1.
- [x] Create `font-awesome-markers.css` with three `@font-face` rules,
      `url('./fa-*.woff2') format('woff2')`, `font-display: block` — using the exact
      FA 7 family names verified from the release's own css/all.css:
      - family `Font Awesome 7 Free`, weight 900 → fa-solid-900.woff2
      - family `Font Awesome 7 Free`, weight 400 → fa-regular-400.woff2
      - family `Font Awesome 7 Brands`, weight 400 → fa-brands-400.woff2

### Verification Plan
- `ls LightWeightChart/wwwroot/lib/fontawesome/` shows 3 woff2 + css + LICENSE.txt.
- `file LightWeightChart/wwwroot/lib/fontawesome/*.woff2` → each reports
  "Web Open Font Format (Version 2)".

### Phase Summary
Bundled FA Free **7.3.1** into `LightWeightChart/wwwroot/lib/fontawesome/`:
`fa-solid-900.woff2`, `fa-regular-400.woff2`, `fa-brands-400.woff2`, `LICENSE.txt`,
`VERSION.txt`, `font-awesome-markers.css`. Served at
`_content/LightWeightChart/lib/fontawesome/` by the RCL static-web-assets pipeline.

**Key decision — FA 7, not FA 6:** latest release is 7.3.1. FA 7's canvas font
families are **`"Font Awesome 7 Free"`** (weight 900 = solid, weight 400 = regular)
and **`"Font Awesome 7 Brands"`** (weight 400). Phase 2's `ensureFontAwesome()` and
variant table MUST use these `7` names — not the `6` names in the original Phase 2
draft below. Names verified against the release's own `css/all.css` @font-face rules,
not guessed. `font-display: block` avoids a tofu flash before the face loads.
Verification passed: all three woff2 report "Web Open Font Format (Version 2)".

## Phase 2: JS icon-marker primitive
Status: Complete

All in `LightWeightChart/wwwroot/js/lightweight-charts-interop.js`.

- [x] `ensureFontAwesome()`: idempotently inject
      `<link rel="stylesheet" href="/_content/LightWeightChart/lib/fontawesome/font-awesome-markers.css" data-fa-markers>`
      (same idempotence pattern as `ensureLightweightCharts()`), then
      `await Promise.all(document.fonts.load(...))` for
      `'900 16px "Font Awesome 7 Free"'`, `'400 16px "Font Awesome 7 Free"'`,
      `'400 16px "Font Awesome 7 Brands"'`. Cache the promise so repeat calls are free.
- [ ] Variant table: `solid → { family: 'Font Awesome 7 Free', weight: '900' }`,
      `regular → { family: 'Font Awesome 7 Free', weight: '400' }`,
      `brands → { family: 'Font Awesome 7 Brands', weight: '400' }`; unknown variant
      falls back to solid.
- [ ] `IconMarkerPaneView` (mirror `LineOverBarPaneView`): `update(state)` computes per
      marker `{x, yAnchor, dir}`:
      - x from `timeScale().timeToCoordinate(marker.time)`.
      - Anchor price looked up from `state.series.data()` at the marker time:
        OHLC bar → `aboveBar` anchors `high`, `belowBar` anchors `low`, `inBar` anchors
        `(high + low) / 2`; line/area/histogram point → `value` for all positions.
        Marker whose time has no series data point is skipped.
      - y via `series.priceToCoordinate(anchorPrice)`.
      - Stacking: group markers by (time, position); each subsequent marker in a group
        offsets further from the bar by `previousIconSize + gap` (gap ≈ 4px media);
        aboveBar stacks upward, belowBar downward, inBar renders at center without
        stacking.
- [x] Renderer `draw(target)` via `useBitmapCoordinateSpace`:
      - `ctx.font = `${weight} ${Math.round(size * vr)}px "${family}"``,
        `textAlign = 'center'`, `textBaseline = 'middle'`, `fillStyle = color`,
        `fillText(String.fromCodePoint(parseInt(hex, 16)), px, py)`.
      - Base offset from anchor: aboveBar → half glyph size + margin above the anchor
        y; belowBar → below; inBar → centered on anchor.
      - `Text` label: rendered with chart default font at ~11px media, same color,
        placed beyond the glyph (above the glyph for aboveBar, below for belowBar,
        below for inBar) — same visual convention as built-in markers.
      - `zOrder() { return 'top'; }`.
- [x] `IconMarkerPrimitive` (mirror `LineOverBarPrimitive`): `attached`/`setData`/
      `updateAllViews`/`paneViews`; `setData(markers)` swaps the array and nudges
      redraw with `chart.applyOptions({})`.
- [x] `export async function setIconMarkersPrimitive(guid, anchorSeriesId, key, markers)`:
      `await ensureFontAwesome()` first; then create-or-update in a module-level
      `iconMarkers` Map keyed `${guid}|${key}` (exact `setLineOverBarPrimitive` shape).
      Empty/undefined array → `setData([])` (clears drawing, keeps primitive).
- [x] Cleanup: delete matching `iconMarkers` entries in `removeSeries` (entries whose
      `anchorSeriesId` matches, same as lineOverBars handling — check how lineOverBars
      is cleaned in `disposeChart` and mirror for both maps).

### Verification Plan
- `node --check LightWeightChart/wwwroot/js/lightweight-charts-interop.js` → exits 0.
- Phase 4 showcase run gives the visual/behavioral check.

### Phase Summary
Added to `lightweight-charts-interop.js`: `FA_VARIANTS` table + cached
`ensureFontAwesome()` (stylesheet inject + `document.fonts.load` per face) near the
top; `IconMarkerPaneView` / `IconMarkerPrimitive` / `export async setIconMarkersPrimitive`
beside the LineOverBar block; `iconMarkers` map cleanup in both `removeSeries` and
`disposeChart`.

Key implementation choices:
- **Anchor price** read from `series.data()` into a time→bar map each `update()`:
  single-value series (`typeof bar.value === 'number`) use `value`; OHLC uses high
  (aboveBar) / low (belowBar) / mid (inBar). Markers whose time has no data point, or
  whose x/y coordinate is null (off-screen), are skipped.
- **Stacking** counts markers per `${time}|${position}`; stack offset =
  `stackIndex * (sizePx + gapPx)`. aboveBar grows up (`textBaseline=bottom`), belowBar
  grows down (`top`), inBar centers (`middle`, no stacking).
- **Text label** drawn at ~11px sans-serif beyond the glyph, same color, matching
  built-in marker convention (above for aboveBar, below otherwise).
- All drawing in `useBitmapCoordinateSpace`; sizes × pixel ratios for retina crispness.
- Redraw nudged via `chart.applyOptions({})` (no v5 redraw API), same as LineOverBar.

Verification passed: `node --check` → SYNTAX OK.

**Pre-existing gap noted (out of scope, not fixed):** `disposeChart` never cleaned up
the older `lineOverBars` map (only `priceLines`/`seriesMarkers`). I mirrored the
correct cleanup for the new `iconMarkers` map in both `removeSeries` and `disposeChart`;
`lineOverBars` still leaks its entries on chart disposal — flagging once per AGENTS.md.

## Phase 3: C# API
Status: Complete

- [x] `LightWeightChart/Models/ChartModels.cs`: added `IconMarker` record (Time,
      Position, Color, IconHex, Size = 16, Variant = IconVariants.Solid, Text = null)
      and `IconVariants` const class (Solid/Regular/Brands).
- [x] `ChartInterop.cs`: added `SetIconMarkersPrimitiveAsync`, mirroring
      `SetLineOverBarPrimitiveAsync` — projects to wire `{ time, position, color, hex,
      size, variant, text }` ordered by time, invokes `setIconMarkersPrimitive`.
- [x] `TradingViewChart.razor`: added public `SetIconMarkersPrimitiveAsync(SeriesHandle
      anchor, string key, IEnumerable<IconMarker> markers)` wrapper next to the
      LineOverBar one.
- [x] `README.md`: documented icon markers under "Custom marker features" with a code
      example (bundled FA 7.3.1, variants, hex input, clear-with-empty-array).

### Verification Plan
- `dotnet build` at repo root → Build succeeded, 0 warnings attributable to new code.

### Phase Summary
C# surface added mirroring the LineOverBar style: `IconMarker` record + `IconVariants`
constants in ChartModels.cs; `ChartInterop.SetIconMarkersPrimitiveAsync` serializing to
the JS wire shape (`hex`/`size`/`variant`/`text`, null text passes through as JSON null
which the JS reads as `m.text || null`); `TradingViewChart.SetIconMarkersPrimitiveAsync`
public wrapper; README section + example. Clearing is `SetIconMarkersPrimitiveAsync(anchor,
key, [])`. Verification passed: `dotnet build LightWeightChart.csproj` → Build succeeded,
0 warnings, 0 errors.

## Phase 4: Showcase demo + end-to-end verification
Status: Complete

- [x] `LightWeightChart.Showcase/Pages/Home.razor`: added "Icon markers" button group
      (`Icon gallery` / `Clear icons`) beside "Series markers". `AddIconGalleryAsync`
      places six markers on the candle data covering all three variants (solid `f005`
      star / `f071` warning / `f0d8` caret-up / `f0e7` bolt; regular `f118` face-smile;
      brands `f09b` github), all three positions, mixed sizes (16/18/20/24), distinct
      colors, several with `Text`.
- [x] `ClearIconMarkersAsync` calls the wrapper with `[]`.

### Verification Plan
- `dotnet build` → succeeds.
- `dotnet run --project LightWeightChart.Showcase` → app serves; open browser, click
  `Icon gallery`: FA glyphs visible at correct positions/colors/sizes (not tofu
  boxes), text labels beside glyphs; `Clear icons` removes them; built-in marker
  demos still work unchanged. If browser automation available (run/verify skill,
  Playwright), screenshot the chart after clicking the gallery button and confirm
  glyph pixels present; otherwise record manual observation here.

### Phase Summary
Showcase gained an "Icon markers" group with `AddIconGalleryAsync` / `ClearIconMarkersAsync`.

**Verification performed (autonomous):**
- `dotnet build LightWeightChart.slnx` → Build succeeded, 0 warnings, 0 errors.
- Ran the Release showcase on `localhost:5299` and probed the RCL static web assets —
  the highest-risk integration point. All served correctly under
  `_content/LightWeightChart/lib/fontawesome/`: `font-awesome-markers.css` (200),
  `fa-solid-900.woff2` (200, `font/woff2`, 119488 B), `fa-regular-400.woff2` (200,
  19512 B), `fa-brands-400.woff2` (200, 115420 B) — byte sizes match the bundled
  originals. The interop module served over HTTP contains the
  `export async function setIconMarkersPrimitive`.
- **Glyph-rendering proof (headless Chrome):** a same-origin harness loaded the served
  woff2 faces and drew `String.fromCodePoint(0xf005)` to a canvas — the exact call the
  primitive makes. Result: `solidLoaded/regularLoaded/brandsLoaded` all `true`
  (`document.fonts.check`), star glyph `starWidth=45`, `opaquePixels=1039`. Confirms an
  arbitrary FA hex renders as a real glyph (not a tofu box) through the bundled fonts.
  Harness file was removed after the check; the Release server was stopped.

**Not autonomously verified (needs a human glance):** exact on-chart placement of the
markers relative to bars (aboveBar/belowBar/inBar offsets, stacking, text-label
position) inside the live Blazor app — this is JS layout logic that mirrors the already
-proven `LineOverBarPrimitive`, but pixel-perfect positioning wasn't screenshot-verified
because driving the WASM button click headlessly needs CDP scripting that isn't set up.
Recommend one manual pass: `dotnet run --project LightWeightChart.Showcase`, click
**Icon gallery**, confirm glyphs sit at the right bars/positions and **Clear icons**
removes them.

## Final Recap
Added Font Awesome icon markers to the LightWeightChart Blazor component: any FA glyph
can be rendered as a chart marker by its hex codepoint (e.g. `"f005"`), in Solid,
Regular, or Brands variant, with per-marker color, pixel size, position
(aboveBar/belowBar/inBar with stacking), and an optional text label.

Implemented as a custom `ISeriesPrimitive` (`IconMarkerPrimitive` in
`lightweight-charts-interop.js`) modeled on the existing `LineOverBarPrimitive`, since
lightweight-charts v5's built-in `createSeriesMarkers` cannot set a per-marker font
family/weight. Font Awesome **Free 7.3.1** (three woff2 faces + license) is bundled in
the RCL under `wwwroot/lib/fontawesome/` and served as static web assets, so consuming
apps need zero setup; the interop injects the `@font-face` stylesheet and awaits
`document.fonts.load` before the first paint (canvas `fillText` does not trigger CSS
font loading on its own).

Public API: `TradingViewChart.SetIconMarkersPrimitiveAsync(SeriesHandle anchor, string
key, IEnumerable<IconMarker> markers)`; clear by passing `[]`. Types: `IconMarker`
record and `IconVariants` constants in `Models/ChartModels.cs`.

Files touched:
- `LightWeightChart/wwwroot/lib/fontawesome/` — new: 3× woff2, LICENSE.txt, VERSION.txt,
  font-awesome-markers.css
- `LightWeightChart/wwwroot/js/lightweight-charts-interop.js` — `ensureFontAwesome`,
  `FA_VARIANTS`, `IconMarkerPaneView`, `IconMarkerPrimitive`, `setIconMarkersPrimitive`,
  cleanup in `removeSeries` + `disposeChart`
- `LightWeightChart/Models/ChartModels.cs` — `IconMarker`, `IconVariants`
- `LightWeightChart/ChartInterop.cs` — `SetIconMarkersPrimitiveAsync`
- `LightWeightChart/TradingViewChart.razor` — public `SetIconMarkersPrimitiveAsync`
- `LightWeightChart.Showcase/Pages/Home.razor` — Icon markers demo group
- `README.md` — Icon markers docs

Known follow-ups (out of scope, noted): the pre-existing `lineOverBars` map is not
cleaned up in `disposeChart` (only the new `iconMarkers` map is); consider fixing
separately. No unit-test project exists in the repo, so verification is build + runtime
asset/render checks.

## Deployment Plan
This is a library feature; "deployment" = merge + package.

1. Optional final manual check: `dotnet run --project LightWeightChart.Showcase`, click
   **Icon gallery** / **Clear icons**, confirm glyphs render and clear.
2. `dotnet build LightWeightChart.slnx -c Release` → expect 0 warnings / 0 errors.
3. Confirm the FA assets are committed (they are static content, must ship in the RCL):
   `git status --short LightWeightChart/wwwroot/lib/fontawesome/` should show the 3
   woff2 + css + LICENSE.txt + VERSION.txt as added.
4. Commit on `feature/icon-markers` (`feat: font awesome icon markers`), push, open a PR
   into `main`.
5. If the RCL is packed to NuGet, `dotnet pack LightWeightChart/LightWeightChart.csproj
   -c Release` and confirm the `wwwroot/lib/fontawesome/*` assets are included in the
   `.nupkg` under `staticwebassets` (they are wwwroot content, so the SDK includes them
   automatically). Bump the package version per the repo's convention.
6. FA Free license (OFL-1.1 fonts / MIT code / CC BY 4.0 icons) permits redistribution;
   `LICENSE.txt` ships alongside the fonts to satisfy attribution.
