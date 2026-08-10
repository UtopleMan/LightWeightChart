# Drawing Tools (data-driven + user-drawn)

Bring the full **`lightweight-charts-drawing`** library (the user's own repo — copy freely)
into the LightWeightChart Blazor component so the chart supports **both** modes:
**user-drawn** (interactive: pick a tool, draw with the mouse, select/drag/delete) **and
data-driven** (C# creates/updates drawings from typed records). All **68 tools** usable;
**typed C# records for every tool**; user-drawn drawings **round-trip to C# for
save/restore**. Done as part of migrating the JS interop to **TypeScript + Vite**.

## Context (read this first, future agent)

### The repo today
- Blazor RCL `LightWeightChart/` wrapping TradingView lightweight-charts **v5.0.7**, plus
  demo app `LightWeightChart.Showcase/` (Blazor WASM). No unit-test project.
- Today lightweight-charts is a **vendored UMD bundle** at
  `LightWeightChart/wwwroot/lib/lightweight-charts/lightweight-charts.standalone.production.js`,
  attached to the `window.LightweightCharts` global and loaded by a script-injection dance
  (`ensureLightweightCharts()` in the interop).
- The interop is one hand-written vanilla-JS file,
  `LightWeightChart/wwwroot/js/lightweight-charts-interop.js`, loaded from C# as an ES
  module: `ChartInterop.cs:9` → `import("./_content/LightWeightChart/js/lightweight-charts-interop.js")`.
  **Every export it names is C#-invoked** (createChart, applyChartOptions,
  applyTimeScaleOptions, applyPriceScaleOptions, fitContent, setVisibleRange,
  setVisibleLogicalRange, barsInLogicalRange, addSeries, setSeriesData, pinPriceScale,
  updateSeries, setMarkers, addPriceLine, removePriceLine, setLineOverBarPrimitive,
  setIconMarkersPrimitive, removeSeries, subscribe, unsubscribe, takeScreenshot,
  disposeChart, `_liveChartCount`, `_liveSubscriptionCount`). The TS build MUST re-emit a
  single ES module at the **same path** with the **same export names** so the existing
  `ChartInterop.cs` methods keep working unchanged.
- Existing custom primitives to mirror for the **data-driven** style: `LineOverBar*` and
  `IconMarker*` in the interop. Keyed `${guid}|${key}` Map; first call
  `series.attachPrimitive(...)`, later calls swap via `setData`; redraw nudged with
  `chart.applyOptions({})`; all canvas work inside `target.useBitmapCoordinateSpace(...)`
  scaled by pixel ratios; cleanup in `removeSeries` + `disposeChart`.
- The Blazor component `TradingViewChart.razor` renders the chart container
  `<div @ref="_container" data-chart-guid="@_chartId">` — this element is what the
  drawing library's `DrawingManager` attaches its mouse listeners to.

### The drawing library (user's own — copy directly, no license concern)
- Source: `github.com/deepentropy/lightweight-charts-drawing` (TypeScript, 158 files, **68
  tools**, peer dep `lightweight-charts ^5.0.0`, runtime dep `fancy-canvas ^2.1.0`).
- Architecture:
  - `src/core/drawing-manager.ts` — **`DrawingManager`**: `attach(chart, series, container)`
    / `detach()`; subscribes `chart.subscribeClick` + container `mousedown/mousemove/mouseup`;
    owns create/select/drag, hit-testing, JSON `export`/`import`, and event emission
    (`DrawingEventType`, e.g. `'drawing:selected'`, via `on(type, cb)`).
  - Each tool = a `Drawing` subclass (`src/core/drawing.ts` base) holding anchors + state +
    hit-test, paired with an `IPrimitivePaneView` (`*-pane-view.ts`) doing the canvas render.
  - `src/interaction/` — `InteractionHandler` FSM variants (single/two/three-point) for
    placing anchors.
  - `src/registry/tool-registry.ts` — maps tool ids → tool definitions/categories.
  - `src/rendering/` — canvas utils + preview renderers + `DrawingPaneView`.
  - `src/core/types.ts` — `SerializedDrawing`, `DrawingStyle`, `DrawingOptions`, `Anchor`,
    `Point`, `DrawingToolDefinition`, `DrawingCategory`, etc. **Read this + tool-registry
    first when building the C# typed model** — the `type` id and options per tool are the
    source of truth for the enum + records + mapping.
- Tool categories (counts): Lines (8), Channels (4), Pitchforks (4), Fibonacci (11),
  Gann (4), Forecasting/Measurement (8), Shapes (11), Annotations (14). Full file tree is
  in the repo under `src/tools/<category>/<tool>.ts` + `<tool>-pane-view.ts`.

### Decisions (current — supersede earlier ones)
- **Both modes:** user-drawn (interactive) AND data-driven (C# typed records).
- **Copy** their `src/` into `LightWeightChart/src/` (the user owns the code). Build it
  together with our migrated interop into one Vite ES bundle. No npm dep, no submodule.
- **All 68 tools** usable for user-drawing via the `DrawingManager` + tool registry.
- **Typed C# records for every tool** (no opaque JSON in the public API). A typed
  `DrawingTool` enum (68 members) selects the active tool; user-drawn and data-driven
  drawings are both represented as typed `Drawing` records; save/restore is a typed
  `IReadOnlyList<Drawing>` (our own System.Text.Json polymorphic (de)serialization maps to
  the library's `SerializedDrawing` on the JS↔C# wire).
- **Round-trip persistence:** `DrawingManager` events (created/updated/removed/selected)
  surface serialized drawings to C# as typed records; `GetDrawingsAsync()` /
  `LoadDrawingsAsync(records)` save & restore.
- **Toolchain:** TypeScript + Vite, npm. MSBuild target auto-builds on `dotnet build`
  (`npm ci` when `node_modules` missing, then `npm run build`); built ES bundle **committed**
  to `wwwroot/js/`.
- **Runtime unification (technical call, flag if user vetoes):** add
  `lightweight-charts@5.0.7` + `fancy-canvas` as npm deps and **bundle them into our one ES
  module** via Vite; retire the vendored UMD file + `window.LightweightCharts` global +
  script-injection. One version, one bundle, and the copied library's `from 'lightweight-charts'`
  / `from 'fancy-canvas'` imports resolve with no shim. (Alternative if vetoed: keep the
  vendored UMD global and add a Vite alias mapping the `lightweight-charts` import to the
  global — more moving parts.)

### Superseded (do NOT follow — kept for history)
Earlier answers of "clean-room reimplement", "data-driven only", and "starter subset" were
**reversed** by the user: it's their code (copy it), interactivity is required, and all 68
tools are in scope. Ignore any earlier plan text implying otherwise.

### Conventions (AGENTS.md)
- C#: no comments except "why" edge cases; primary constructors; records for DTOs;
  file-scoped namespaces; **no underscore prefixes**; language keywords; Allman braces;
  4-space indent; latest C#/.NET 10 features; explicit mappings (no AutoMapper).
- TS: match the copied library's own style (its classes use `_field` privates — a C#-only
  rule, fine in TS).
- Commits `type: description`. **Never mention AI/Claude/Anthropic** anywhere. Always work
  on a branch.

## For Future Agents
As work proceeds: mark checkboxes `- [x]` as items complete; when a phase is done,
set its status to `Complete` and write its **Phase Summary** (what was done, key
decisions, anything needed to continue with zero context); run the phase's
**Verification Plan** and record the result before moving on. When all phases are
done, fill in **Final Recap** and **Deployment Plan**.

## Phase 1: TS + Vite toolchain, copy library source, migrate interop → TS
Status: Complete

Unify the runtime on bundled npm packages, copy the drawing library in, migrate our interop
to TS — one Vite ES bundle at the existing path. **Behavior-preserving for existing
features** (the regression gate is the point). No drawing wiring yet.

- [x] Confirm Node toolchain: `node -v`, `npm -v` succeed. **node v26.5.0, npm 11.17.0.**
- [x] `git checkout -b feature/drawing-tools`.
- [x] `LightWeightChart/package.json`: `"private":true`, `"type":"module"`; scripts
      `build`/`typecheck`/`dev`; deps `lightweight-charts@5.0.7`, `fancy-canvas@^2.1.0`;
      devDeps `typescript@^5.7.2`, `vite@^6.0.3`. `npm install` → `package-lock.json`.
- [x] `LightWeightChart/tsconfig.json`: strict, ES2020, ESNext, bundler resolution, noEmit,
      isolatedModules, skipLibCheck, `include:["src"]` (mirrors the library's own tsconfig
      minus `noUnusedLocals`/`noUnusedParameters` to reduce interop friction).
- [x] `LightWeightChart/vite.config.ts`: lib es, entry `src/index.ts`, output
      `wwwroot/js/lightweight-charts-interop.js`, `emptyOutDir:false`, `minify:false`, LC +
      fancy-canvas bundled in (not external).
- [x] Copied the library `src/` (158 TS files) into `LightWeightChart/src/drawing/`
      (core/interaction/registry/rendering/tools preserved).
- [x] Migrated the interop to `src/interop/interop.ts`, swapping the
      `window.LightweightCharts` global + `ensureLightweightCharts()` script injection for
      `import * as LC from 'lightweight-charts'` (used `(LC as any)[`${kind}Series`]`,
      `LC.createChart`, `LC.createSeriesMarkers`, `LC.LineStyle`).
- [x] `LightWeightChart/src/index.ts` re-exports the full interop surface.
- [x] `LightWeightChart.csproj`: `BuildInteropJs` target (npm ci when node_modules missing +
      npm run build) `BeforeTargets="ResolveStaticWebAssetsInputs;BeforeBuild"`, incremental
      via `Inputs="@(InteropSrc)"`/`Outputs`.
- [x] `.gitignore`: added `node_modules/`, `*.tsbuildinfo`; built bundle stays tracked.
- [x] Removed the vendored UMD `lightweight-charts.standalone.production.js` (git rm).

### Verification Plan
- `cd LightWeightChart && npm ci && npm run typecheck` → 0 errors (includes the copied
  library type-checking clean).
- `npm run build` → writes `wwwroot/js/lightweight-charts-interop.js`; its export list
  includes every C#-invoked name.
- `dotnet build LightWeightChart.slnx` → `BuildInteropJs` runs; Build succeeded, 0 warnings.
- **Regression gate:** showcase Home renders candles + existing marker/icon/line-over-bar
  features still work.

### Phase Summary
Toolchain + migration landed and **fully verified**. The RCL now builds its JS from
TypeScript under `LightWeightChart/src/` (`interop/` = our ported interop, `drawing/` = the
copied library) into a single ~272 kB ES module at the unchanged path
`wwwroot/js/lightweight-charts-interop.js`; `ChartInterop.cs` was **not touched**.

**Key deviations from the plan (intentional):**
- **Interop is one module** (`src/interop/interop.ts`), not the suggested multi-file split.
  It's a near-1:1 behavior-preserving port of the old JS; a single file kept the diff
  reviewable and the risk low. Split later if it grows.
- **Runtime unified on bundled npm `lightweight-charts@5.0.7`** (the flagged decision). The
  vendored UMD + `window.LightweightCharts` global + script injection are **gone**; nothing
  in the repo referenced them (grep-verified before removal). Added two tiny exported
  helpers `_getChartHandle` / `_getSeries` for the Phase 2 drawing module to resolve handles.

**Verification results (all passed):**
- `tsc --noEmit` → exit 0, no errors (interop + all 158 copied library files typecheck).
- `vite build` → exit 0, `wwwroot/js/lightweight-charts-interop.js` 272.49 kB; export block
  lists all 24 C#-invoked names + `_getChartHandle`/`_getSeries`.
- `dotnet build LightWeightChart.slnx` → Build succeeded, **0 warnings, 0 errors**; the
  `BuildInteropJs` MSBuild target confirmed firing on TS change (touch → vite ran → rebuilt)
  and correctly skipping when up-to-date (incremental).
- **Regression gate (headless Chrome via CDP, real-time boot):** showcase Home rendered 7
  chart canvases with candlesticks, price scale, time axis, crosshair, "Chart ready — 180
  daily bars"; clicking **Buy / sell signals** drew BUY/SELL markers (`setMarkers` →
  `createSeriesMarkers`), **Icon gallery** and **Show per-bar ticks** (LineOverBar
  primitive) both fired. **Zero console errors** across load + all three interactions.
  Screenshots in scratchpad (`showcase2.png` clean chart, `showcase3.png` with markers).

**For the next agent:** Phase 2 wires the `DrawingManager`. Import it from
`./drawing/core/drawing-manager` (or `./drawing` barrel); create a new `src/interop/drawing.ts`
module, add its exports to `src/index.ts`. Resolve chart/series via the exported
`_getChartHandle(guid)` / `_getSeries(guid, seriesId)` from `interop.ts`. Integration template
is the library's `demo/main.ts` (cloned at
`scratchpad/lwcd/demo/main.ts`): `new DrawingManager()` → `.attach(chart, series, container)`;
tool placement is done app-side (container click → `timeScale().coordinateToTime` +
`series.coordinateToPrice` → accumulate `{time,price}` anchors → `getToolRegistry().createDrawing(toolType, id, anchors, style)` → `manager.addDrawing(d)`); manager owns
select/drag of existing drawings + events (`manager.on('drawing:added'|'drawing:removed'|'drawing:selected', cb)`, `addDrawing`/`removeDrawing`/`selectDrawing`/`getSelectedDrawing`/`getAllDrawings`/`clearAll`). Anchor = `{ time, price }`. `requiredAnchors` per tool from the registry.

## Phase 2: Interactive drawing core (DrawingManager wired end-to-end)
Status: Complete

Get **user-drawing** working with round-trip to C#, proven across drawing shapes, before
enumerating all tools.

- [x] TS `src/interop/drawing.ts`: one `DrawingManager` per chart guid (module Map).
      Exports `enableDrawing(guid, anchorSeriesId, dotnetRef)` (new manager + `attach` +
      container click/mousemove/keydown listeners for placement + event subscriptions),
      `disableDrawing`, `setActiveTool(guid, toolId, style)`, `clearActiveTool`,
      `deleteSelectedDrawing`, `clearDrawings`, `getDrawings` (→ serialized array),
      `loadDrawings`. Click-to-place + rubber-band preview ported from the library's
      `demo/main.ts` (the manager itself only selects/drags/serializes — it does NOT place
      new drawings). Events forwarded to C# via `dotnetRef.invokeMethodAsync('OnDrawingEvent',
      type, {type, drawingId, drawing})`. Cleanup registered through interop's new
      `_onDispose` hook. Re-exported from `src/index.ts`.
- [x] C# `Models/DrawingModels.cs`: `DrawingAnchor(Time, Price)`, `DrawingStyle`,
      `DrawingOptions`, uniform `Drawing(Tool, Anchors, Style?, Options?, Id?)` record,
      `DrawingChangedEvent`, `DrawingEventTypes`, `DrawingTool` enum (representative subset),
      and `DrawingToolExtensions.ToToolId()`/`FromToolId()` (mechanical PascalCase↔kebab).
      `Models/DrawingWire.cs`: internal wire DTOs mirroring `SerializedDrawing` + `DrawingWireMapping`.
- [x] C# `ChartInterop.cs`: `EnableDrawingAsync<T>`, `DisableDrawingAsync`,
      `SetActiveToolAsync(DrawingTool, DrawingStyle?)`, `ClearActiveToolAsync`,
      `DeleteSelectedDrawingAsync`, `ClearDrawingsAsync`, `GetDrawingsAsync`→`IReadOnlyList<Drawing>`,
      `LoadDrawingsAsync(IEnumerable<Drawing>)`.
- [x] C# `TradingViewChart.razor`: public wrappers for all of the above +
      `EventCallback<DrawingChangedEvent> OnDrawingChanged` + `[JSInvokable] OnDrawingEvent`
      (deserializes the wire payload → typed `Drawing`).
- [x] Showcase temp "Drawing tools" group for verification (enable, tool buttons,
      cursor/delete/clear, save/load, load-samples, live readout).

### Verification Plan
- `npm run typecheck && npm run build` → 0 errors; `dotnet build` → 0 warnings.
- Interactive CDP test: enable drawing, draw each of TrendLine(2)/Text(1)/Pitchfork(3)/Fib(2)
  with simulated mouse clicks → each appears, `OnDrawingChanged` fires typed; Save →
  Clear → Load restores all; zero console errors.

### Phase Summary
Interactive drawing works end-to-end in **both** modes with a fully typed C# surface, and it
is verified with real simulated mouse input.

**Architecture landed.** `src/interop/drawing.ts` holds one `DrawingManager` per chart. The
manager (copied library) owns selection, anchor-drag, events, and JSON export/import; it does
**not** place new drawings — click-to-place is app-side, ported from the library's
`demo/main.ts` (accumulate `{time,price}` anchors from container clicks → `registry.createDrawing`
→ `manager.addDrawing`), with a rubber-band preview during placement. Manager events are
forwarded to C# via `OnDrawingEvent`. Cleanup runs through a new `_onDispose(cb)` hook exported
from `interop.ts` (avoids a circular import).

**KEY DISCOVERY — serialization is uniform.** Every one of the ~66 tools serializes to the
**same** `SerializedDrawing` shape: `{ id, type, anchors[], style, options }`. So the "typed
records for all 68" goal collapses to **one** uniform `Drawing` record + a `DrawingTool` enum —
no per-tool record shapes are needed for correctness. Tool ids are kebab-case
(`trend-line`, `fib-retracement`, `schiff-pitchfork`); the enum maps mechanically via
PascalCase↔kebab (`ToToolId`/`FromToolId`), so Phase 3 is mostly just **expanding the enum to
all ~66 members** (+ optional per-tool named-anchor convenience records — a decision for the
user, see below).

**Repaint fix.** lightweight-charts v5 has no explicit primitive-redraw API; library drawings
repaint only while the mouse moves. Programmatic/final changes (final placement click, load,
delete, clear) left the canvas stale, so `drawing.ts` calls a `nudge()` (`chart.applyOptions({})`)
after those ops — same trick as the LineOverBar/IconMarker primitives. Before this fix drawings
existed in the manager but didn't paint until the next interaction.

**Verification (all passed, zero console errors):** `tsc` 0 errors; `vite build` OK (drawing
exports present); `dotnet build LightWeightChart.slnx` 0 warnings/0 errors. Headless-Chrome CDP
test with **real simulated mouse clicks**: drew TrendLine (2 anchors), TextAnnotation (1),
SchiffPitchfork (3), FibRetracement (2) — each placed, rendered, and fired `OnDrawingChanged`
deserialized to the correct typed `Drawing` (right `Tool` + anchor count). `GetDrawingsAsync`
returned 4 typed drawings; **Clear** → 0 (`drawing:cleared`); **Load** restored 4 and they
re-rendered. Screenshots (`scratchpad/draw-mid.png`, `draw.png`) show the fib (7 labeled
levels), trend line, Text box, and pitchfork channel all painted correctly.

**Discovered gaps / notes for later phases:**
- **Text tools don't round-trip their text.** `SerializedDrawing` has no text field, so
  TextAnnotation/Callout/Note/etc. lose their text on export→import (anchors/style survive).
  Phase 3 should extend serialization (or carry text in `options`) if text persistence matters.
- **`DrawingTool` enum is the Phase-2 subset** (TrendLine, HorizontalLine, VerticalLine, Ray,
  Rectangle, Circle, FibRetracement, TextAnnotation, Callout, ParallelChannel, SchiffPitchfork).
  `FromToolId` throws `NotSupportedException` for tools not yet in the enum — Phase 3 adds the rest.
- Showcase drawing group is **temporary** (Phase 5 replaces it with the polished panel).

## Phase 3: All tools in the typed model + text round-trip
Status: Complete

User decision: **enum-only** typed model (the uniform `Drawing` record covers every tool —
no per-tool record types) + **fix text round-trip**.

- [x] `DrawingTool` enum expanded to all **67** registered tools (Lines, Shapes, Channels,
      Fibonacci, Pitchforks, Gann, Forecasting/Measurement, Annotations). Verified the
      PascalCase↔kebab id mapping is a clean bijection for every id (script check).
- [x] Text round-trip: `Drawing` record + wire gain a `Text` field; `drawing.ts` duck-types
      the library's per-tool text accessors (`getText`/`getLabel`/`getNote`, `getRows` for
      Table; and the setters) and carries text through `getDrawings`, `loadDrawings`, and
      forwarded events — no per-tool library edits.

### Verification Plan
- `npm run typecheck && npm run build` → 0 errors; `dotnet build` → 0 warnings.
- Data-drive 8 tools across categories (TrendLine, Rectangle, HorizontalLine, TextAnnotation
  w/ text, Callout w/ text, GannBox, AndrewsPitchfork, ParallelChannel) via
  `LoadDrawingsAsync`; `GetDrawingsAsync` returns all 8 as typed `Drawing` with correct
  `Tool`/anchor counts and text preserved; zero console errors.

### Phase Summary
The typed model now covers **all 67 tools** with the single uniform `Drawing` record + the
expanded `DrawingTool` enum, and text-bearing tools round-trip their content.

**Two bugs found and fixed during data-driven verification** (interactive drawing had masked
both because it never exercised this path):
1. **Null options crash.** Several tool constructors destructure `options` and throw on an
   explicit `null`. C#-originated drawings serialize absent style/options as `null`;
   `loadDrawings` now coerces those to `undefined` (so constructor parameter defaults apply)
   and wraps each factory call in try/catch.
2. **Duplicate-id collapse.** The manager keys drawings by id and rejects duplicates; C#
   drawings created without an `Id` all serialized `id:null`, so only the first survived
   (`"Drawing with id null already exists"` ×7). `loadDrawings` now assigns a unique
   `d-load-N` id to any imported drawing missing one.

**Text handling.** `SerializedDrawing` has no text field, so `drawing.ts` duck-types the
accessors (`getRows`→Table first, then `getText`/`getLabel`/`getNote`) and injects `text`
into the exported/forwarded JSON; on import it calls the matching setter after
`createDrawing`. The C# `Drawing`/wire records carry a `Text` field.

**Verification (passed, zero console errors):** `tsc` 0, `vite` OK, `dotnet build` 0/0.
CDP data-drive of 8 tools across 6 categories → all 8 rendered and `GetDrawingsAsync`
returned them typed:
`TrendLine(2)=- | Rectangle(2)=- | HorizontalLine(1)=- | TextAnnotation(1)=RoundTrip |
Callout(2)=Callout note | GannBox(2)=- | AndrewsPitchfork(3)=- | ParallelChannel(3)=-`.
Screenshot `scratchpad/draw3.png` shows every drawing painted, including the "RoundTrip" text
box and "Callout note" callout with leader line — proving text persisted end-to-end.

**Note:** interactive text *entry* (double-click to edit a drawn text tool) is not wired yet
— text currently arrives via data-driven creation. Deferred to Phase 5 polish if wanted.

## Phase 4: Data-driven creation API (create/update from C#, no mouse)
Status: Complete

- [x] TS `addDrawing(guid, serialized)` (returns the new id) / `updateDrawing(guid, id,
      serialized)` (remove + re-create with the same id) / `removeDrawing(guid, id)`, sharing
      a `createFromWire` helper with `loadDrawings`. Created drawings go through the same
      manager, so they emit events and are selectable/editable.
- [x] C# `ChartInterop` + `TradingViewChart`: `AddDrawingAsync(Drawing)`→`string?` id,
      `AddDrawingsAsync(IEnumerable<Drawing>)`, `UpdateDrawingAsync(Drawing)` (uses `Id`),
      `RemoveDrawingAsync(string id)`.

### Verification Plan
- `dotnet build` → 0 warnings; CDP: add a drawing (count +1), update it (count same),
  remove it (count −1), all verified via `GetDrawingsAsync`.

### Phase Summary
Granular data-driven `AddDrawingAsync`/`UpdateDrawingAsync`/`RemoveDrawingAsync` added
(alongside the bulk `LoadDrawingsAsync` from Phase 2/3). `addDrawing` returns the created id;
`updateDrawing` replaces the drawing with the same id (simple + robust vs. mutating anchors);
all reuse `createFromWire`. Data-driven and user-drawn drawings share one manager/store, so
they coexist and both round-trip through save/restore.

**Verification (passed, zero console errors):** `dotnet build` 0/0. CDP over the polished
showcase — `GetDrawingsAsync` count across ops: sample set **8** → Add trend line **9** →
Move last **9** (in-place) → Remove last **8**. Confirms incremental add/update/remove work
and coexist with the loaded set. The saved summary was unchanged by the cycle (the 9th trend
line was added then removed), confirming Update/Remove targeted only the intended drawing.

## Phase 5: Showcase, docs, end-to-end verification
Status: Complete

- [x] `Home.razor`: "Drawing tools" panel — enable/disable; a `<select>` tool picker over
      **all 67** `DrawingTool` members (humanized labels); cursor / delete-selected /
      clear-all; Save (→ `GetDrawingsAsync`) / Load saved (→ `LoadDrawingsAsync`); Add sample
      set (bulk data-driven); Add trend line / Move last / Remove last (granular data-driven);
      live readouts + a saved-summary; `OnDrawingChanged` wired. Minimal panel CSS in `app.css`.
- [x] `README.md`: "Drawing tools" section (both modes, enable, `DrawingTool` enum, typed
      `Drawing` model incl. `Text`, events, save/restore, data-driven add/update/remove) +
      updated Notes (TS/Vite build, bundled lightweight-charts, dev commands). Credits the
      source library.
- [x] Temp Phase-2 controls replaced by the polished panel.

### Verification Plan
- `dotnet build LightWeightChart.slnx` → 0 warnings; showcase panel drives interactive +
  data-driven drawing and save/restore end to end (CDP screenshots).

### Phase Summary
Showcase now has a proper drawing panel exposing every capability (all 67 tools via a
dropdown, interactive placement, data-driven add/update/remove, save/restore, live event
readout); README documents the full drawing API and the new TS/Vite build. Verified across
Phases 2–4 with headless-Chrome CDP (interactive placement across anchor arities, 8-tool
data-driven load with text round-trip, add/update/remove counts) — all with **zero console
errors**; screenshots archived in scratchpad.

## Final Recap
Brought the user's `lightweight-charts-drawing` library (MIT) into the LightWeightChart Blazor
RCL as first-class **drawing tools**, usable **both** interactively (mouse) and data-driven
(typed C#), and in the process migrated the JS interop to **TypeScript + Vite**.

- **Toolchain (Phase 1):** the interop is now TypeScript under `LightWeightChart/src/`
  (`interop/` + the vendored `drawing/` library), bundled by Vite to one ES module at the
  unchanged path `wwwroot/js/lightweight-charts-interop.js`. Runtime unified on bundled npm
  `lightweight-charts@5.0.7` + `fancy-canvas`; the vendored UMD + `window.LightweightCharts`
  global are retired. An MSBuild target builds the bundle during `dotnet build` (committed dist).
- **Interactive (Phase 2):** `src/interop/drawing.ts` wires a `DrawingManager` per chart —
  enable/disable, active-tool selection, click-to-place with rubber-band preview (app-side,
  ported from the library demo), select/drag to edit, delete/clear, and JSON export/import.
  Events forward to C# (`OnDrawingChanged`).
- **Typed model (Phases 2–3):** every tool serializes to the same shape, so **one** uniform
  `Drawing` record + a `DrawingTool` enum (all **67** tools) is the whole public model — fully
  typed, no opaque JSON. Text-bearing tools round-trip their text via duck-typed accessors.
- **Data-driven (Phase 4):** `AddDrawingAsync`/`AddDrawingsAsync`/`UpdateDrawingAsync`/
  `RemoveDrawingAsync` + bulk `LoadDrawingsAsync`/`GetDrawingsAsync`; created drawings are then
  user-editable (both modes share one store).
- **Showcase + docs (Phase 5):** drawing panel exercising everything; README documents it.

Public C# API (on `TradingViewChart`): `EnableDrawingAsync(SeriesHandle)`,
`DisableDrawingAsync`, `SetActiveToolAsync(DrawingTool, DrawingStyle?)`, `ClearActiveToolAsync`,
`DeleteSelectedDrawingAsync`, `ClearDrawingsAsync`, `GetDrawingsAsync`,
`LoadDrawingsAsync(IEnumerable<Drawing>)`, `AddDrawingAsync(Drawing)`,
`AddDrawingsAsync`, `UpdateDrawingAsync(Drawing)`, `RemoveDrawingAsync(string)`, and
`OnDrawingChanged`. Types in `Models/DrawingModels.cs` (`Drawing`, `DrawingAnchor`,
`DrawingStyle`, `DrawingOptions`, `DrawingTool`, `DrawingChangedEvent`, `DrawingEventTypes`).

Known follow-ups (out of scope): interactive text *entry* (double-click editor) — text
currently arrives via data-driven creation; per-tool named-anchor convenience records were
deliberately **not** added (enum-only model chosen). No unit-test project exists in the repo;
verification is build + headless-browser runtime checks. The pre-existing `lineOverBars`
dispose leak noted in the icon-markers plan is unchanged.

## Deployment Plan
This is a library feature; "deployment" = merge + (optionally) package.

1. Ensure Node/npm are available on the build machine/CI (the `BuildInteropJs` MSBuild target
   runs `npm ci` + `npm run build` during `dotnet build`). Node 26 / npm 11 used here.
2. `dotnet build LightWeightChart.slnx -c Release` → expect 0 warnings / 0 errors (this also
   rebuilds `wwwroot/js/lightweight-charts-interop.js`).
3. Confirm the committed bundle is current: `git status --short
   LightWeightChart/wwwroot/js/lightweight-charts-interop.js` clean after a Release build.
4. Optional manual check: `dotnet run --project LightWeightChart.Showcase`, open the Drawing
   panel — enable, pick tools, draw, save/load, add/move/remove; confirm existing
   marker/icon/line-over-bar demos still work.
5. Merge `feature/drawing-tools` → `main` via PR.
6. If packing to NuGet: `dotnet pack LightWeightChart/LightWeightChart.csproj -c Release` —
   the built JS bundle + `src/` ship as content/static web assets; the drawing library is
   MIT (its `package.json` declares it) and is vendored under `src/drawing/`. Bump the package
   version per repo convention.
