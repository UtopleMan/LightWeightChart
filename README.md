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

## Notes

- The interop module is `wwwroot/js/lightweight-charts-interop.js`; the bundle is `wwwroot/lib/lightweight-charts/lightweight-charts.standalone.production.js` (UMD/IIFE attaching to `window.LightweightCharts`).

