# LightWeightChart

A Blazor component wrapping [TradingView Lightweight Charts](https://github.com/tradingview/lightweight-charts) **v5**.

## Projects

| Project | Type | Purpose |
|---------|------|---------|
| `LightWeightChart/` | Razor Class Library | The reusable `TradingViewChart` component, its JS interop module, and the vendored lightweight-charts v5 bundle. |
| `LightWeightChart.Showcase/` | Blazor WebAssembly app | A single-page demo exercising every feature, including both custom-marker features. |

## Run the showcase

```bash
cd vendor/LightWeightChart/LightWeightChart.Showcase
dotnet run
```

Then open the printed `http://localhost:<port>` URL.

## Using the component

Reference the RCL and drop the component on a page. The JS module and the
chart bundle ship as static web assets under `_content/LightWeightChart/`, so no
extra script tags are needed - the interop module loads the bundle on demand.

```razor
<TradingViewChart @ref="_chart" OnReady="InitAsync"
                  Options="TradingViewChartOptions.DarkTheme"
                  Style="width:100%;height:520px;" />

@code {
    private TradingViewChart? _chart;
    private SeriesHandle? _candles;

    async Task InitAsync()
    {
        _candles = await _chart!.AddCandlestickSeriesAsync(bars);
        await _chart.FitContentAsync();
    }
}
```

### Series & chart API

- `AddCandlestickSeriesAsync`, `AddLineSeriesAsync`, `AddAreaSeriesAsync`, `AddBarSeriesAsync`, `AddHistogramSeriesAsync`, `AddBaselineSeriesAsync` (each takes an optional `paneIndex` for multi-pane layouts)
- `SetSeriesDataAsync`, `UpdateBarAsync`, `UpdateLineAsync`, `RemoveSeriesAsync`
- `AddPriceLineAsync` / `RemovePriceLineAsync`, `PinPriceScaleAsync`
- `FitContentAsync`, `SetVisibleRangeAsync`, `ApplyOptionsAsync`, `TakeScreenshotAsync`
- Events: `OnReady`, `OnCrosshairMove`, `OnClick`, `OnVisibleTimeRangeChanged`, `OnVisibleLogicalRangeChanged`

## Custom marker features

Two distinct mechanisms, both demonstrated in the showcase:

1. **Series markers** - `SetMarkersAsync(handle, markers)`. Built on lightweight-charts v5's `createSeriesMarkers` primitive (v5 removed the old per-series `setMarkers` method). A `Marker` has a time, a position (`MarkerPositions.AboveBar` / `BelowBar` / `InBar`), a color, a shape (`MarkerShapes.Circle` / `Square` / `Triangle` / `ArrowUp` / `ArrowDown`), and optional text. The interop caches one markers primitive per series and replaces its contents on each call.

2. **`LineOverBar`** - `SetLineOverBarPrimitiveAsync(anchor, key, color, widthPx, points)`. A fully custom `ISeriesPrimitive` (see `LineOverBarPrimitive` in the JS module) that paints a free-standing horizontal tick at each `(time, value)` over the anchor series. It draws on the bitmap canvas at `zOrder: 'top'`, sizes each tick to the time-scale's current bar spacing, and scales to the device pixel ratio so it stays crisp and tracks zoom.

3. **Icon markers** - `SetIconMarkersPrimitiveAsync(anchor, key, markers)`. A custom `ISeriesPrimitive` (`IconMarkerPrimitive`) that renders any [Font Awesome](https://fontawesome.com) glyph as a marker by its hex codepoint. FA Free **7.3.1** (Solid, Regular, Brands) is bundled in the RCL under `wwwroot/lib/fontawesome/`, so consumers need no setup - the interop injects the `@font-face` stylesheet and awaits `document.fonts.load` before the first draw. Each `IconMarker` has a time, a position (`MarkerPositions.AboveBar` / `BelowBar` / `InBar`), a color, an `IconHex` (e.g. `"f005"` for the star - any codepoint is accepted), an optional pixel `Size` (default 16), a `Variant` (`IconVariants.Solid` / `Regular` / `Brands`, default solid), and optional text drawn beside the glyph. Markers sharing a bar and position stack away from it. Anchor price is taken from the series data: OHLC bars use high/low/mid per position, single-value series use the point value.

4. **Session highlights** - `SetSessionHighlightsAsync(anchor, key, spans)`. A custom `ISeriesPrimitive` (`SessionHighlightPrimitive`) that paints full-height background bands across time ranges *behind* the candles (`zOrder: 'bottom'`) - the TradingView premarket / extended-hours shading style. Each `SessionHighlight` has a `From`, a `To`, a translucent `Color` (e.g. `"rgba(96,165,250,0.14)"`), and an optional `Label` (+ `LabelColor`) drawn at the top. Bands whose edges are scrolled off-screen clamp to the viewport so the visible part still fills. Clear by passing `[]`. (For a user-drawn version, the **Time Range** drawing tool below draws the same band by clicking two times.)

```csharp
await _chart.SetSessionHighlightsAsync(_candles, "sessions",
[
    new SessionHighlight(premarketOpen, regularOpen, "rgba(96,165,250,0.14)", "Premarket"),
]);
await _chart.SetSessionHighlightsAsync(_candles, "sessions", []); // clear
```

```csharp
await _chart.SetIconMarkersPrimitiveAsync(_candles, "icons",
[
    new IconMarker(barTime, MarkerPositions.AboveBar, "#ffd700", "f005"),
    new IconMarker(barTime, MarkerPositions.BelowBar, "#ff5252", "f071", Size: 20, Text: "Alert"),
    new IconMarker(barTime, MarkerPositions.AboveBar, "#ffffff", "f09b", Variant: IconVariants.Brands),
]);

// clear
await _chart.SetIconMarkersPrimitiveAsync(_candles, "icons", []);
```

## Drawing tools

Interactive and data-driven drawing tools (trend lines, Fibonacci, Gann, channels, pitchforks, shapes, annotations, and more - **68 tools** (including a full-height Time Range session band)), from the [`lightweight-charts-drawing`](https://github.com/deepentropy/lightweight-charts-drawing) library vendored into the RCL under `src/drawing/` and wired to the chart. Works in **both** modes:

- **User-drawn** - enable drawing, pick a tool, then click the chart to place anchors (with a rubber-band preview); select and drag a drawing's anchors to edit it.
- **Data-driven** - create/update/remove drawings from C# with typed records; they render and are then editable by the user.

Enable and drive it from the component:

```csharp
// Enable interactive drawing on a series (the anchor for coordinates)
await _chart.EnableDrawingAsync(_candles);

// Pick a tool (all 68 tools are DrawingTool enum members); click the chart to place it
await _chart.SetActiveToolAsync(DrawingTool.TrendLine);
await _chart.ClearActiveToolAsync();          // back to cursor/select

await _chart.DeleteSelectedDrawingAsync();     // remove the selected drawing
await _chart.ClearDrawingsAsync();             // remove all
```

Every tool serializes to the same typed shape, so **one** `Drawing` record covers all of them:

```csharp
public record Drawing(
    DrawingTool Tool,
    IReadOnlyList<DrawingAnchor> Anchors,   // DrawingAnchor(DateTimeOffset Time, double Price)
    DrawingStyle? Style = null,             // LineColor, LineWidth, LineDash, FillColor, ...
    DrawingOptions? Options = null,         // Visible, Locked, ExtendLeft/Right, ...
    string? Id = null,
    string? Text = null);                   // for text tools (Text/Callout/Note/Table/...)
```

Data-driven create/update/remove and save/restore:

```csharp
// Create from C# (rendered, then user-editable). AddDrawingAsync returns the new id.
var id = await _chart.AddDrawingAsync(new Drawing(DrawingTool.TrendLine,
    [new(bars[20].Time, bars[20].Low), new(bars[60].Time, bars[60].High)],
    new DrawingStyle(LineColor: "#22c55e", LineWidth: 2)));

await _chart.UpdateDrawingAsync(drawing with { Id = id });   // replace anchors/style/text
await _chart.RemoveDrawingAsync(id);

// Persist and restore (round-trips text too)
IReadOnlyList<Drawing> saved = await _chart.GetDrawingsAsync();
await _chart.LoadDrawingsAsync(saved);
```

Subscribe to changes (created / updated / removed / selected) via `OnDrawingChanged`:

```razor
<TradingViewChart @ref="_chart" OnDrawingChanged="OnDrawingChanged" />
@code {
    private Task OnDrawingChanged(DrawingChangedEvent e)
    {
        // e.EventType is a DrawingEventTypes constant; e.Drawing is the typed Drawing (or null)
        return Task.CompletedTask;
    }
}
```

## Notes

- The interop is authored in **TypeScript** under `LightWeightChart/src/` (`interop/` = the chart interop, `drawing/` = the vendored drawing library) and bundled by **Vite** into a single ES module at `wwwroot/js/lightweight-charts-interop.js`. `lightweight-charts` is bundled in (no separate UMD / `window` global). An MSBuild target runs the Vite build automatically during `dotnet build` (needs Node/npm; runs `npm ci` then `npm run build`), and the built bundle is committed.
- To iterate on the interop directly: `cd LightWeightChart && npm install`, then `npm run build` (or `npm run dev` to watch) and `npm run typecheck`.

