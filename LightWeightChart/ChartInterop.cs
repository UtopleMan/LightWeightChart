using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;
using LightWeightChart.Models;

namespace LightWeightChart;

public sealed class ChartInterop : IAsyncDisposable
{
    private const string ModulePath = "./_content/LightWeightChart/js/lightweight-charts-interop.js";

    private readonly IJSRuntime jsRuntime;
    private IJSObjectReference? module;

    public ChartInterop(IJSRuntime jsRuntime)
    {
        this.jsRuntime = jsRuntime;
    }

    public async ValueTask EnsureLoadedAsync()
    {
        module ??= await jsRuntime.InvokeAsync<IJSObjectReference>("import", ModulePath);
    }

    public async ValueTask CreateChartAsync(string chartId, ElementReference container, TradingViewChartOptions options)
    {
        await EnsureLoadedAsync();
        await module!.InvokeVoidAsync("createChart", chartId, container, options);
    }

    public async ValueTask AddSeriesAsync(string chartId, string seriesId, SeriesKind kind, object? options, IEnumerable<object>? data, int paneIndex = 0)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("addSeries", chartId, seriesId, kind.ToString(), options, data, paneIndex);
    }

    public async ValueTask SetSeriesDataAsync(string chartId, string seriesId, IEnumerable<object> data)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("setSeriesData", chartId, seriesId, data);
    }

    public async ValueTask PinPriceScaleAsync(string chartId, string seriesId, double minValue, double maxValue)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("pinPriceScale", chartId, seriesId, minValue, maxValue);
    }

    public async ValueTask UpdateSeriesAsync(string chartId, string seriesId, object bar)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("updateSeries", chartId, seriesId, bar);
    }

    public async ValueTask SetMarkersAsync(string chartId, string seriesId, IEnumerable<Marker> markers)
    {
        if (module is null) return;

        var wire = markers
            .OrderBy(m => m.Time)
            .Select(m => m.Text is null
                ? (object)new
                {
                    time = m.Time.ToUnixTimeSeconds(),
                    position = m.Position,
                    color = m.Color,
                    shape = m.Shape,
                }
                : (object)new
                {
                    time = m.Time.ToUnixTimeSeconds(),
                    position = m.Position,
                    color = m.Color,
                    shape = m.Shape,
                    text = m.Text,
                })
            .ToArray();
        await module.InvokeVoidAsync("setMarkers", chartId, seriesId, wire);
    }

    public async ValueTask AddPriceLineAsync(string chartId, string seriesId, string lineId, PriceLineOptions options)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("addPriceLine", chartId, seriesId, lineId, options);
    }

    public async ValueTask RemovePriceLineAsync(string chartId, string seriesId, string lineId)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("removePriceLine", chartId, seriesId, lineId);
    }

    public async ValueTask SetLineOverBarPrimitiveAsync(
        string chartId, string anchorSeriesId, string key, string color, double lineWidthPx, IEnumerable<LineDataPoint> points)
    {
        if (module is null) return;

        var wire = points
            .OrderBy(p => p.Time)
            .Select(p => new { time = p.Time.ToUnixTimeSeconds(), value = p.Value })
            .ToArray();
        await module.InvokeVoidAsync("setLineOverBarPrimitive", chartId, anchorSeriesId, key, color, lineWidthPx, wire);
    }

    public async ValueTask SetIconMarkersPrimitiveAsync(
        string chartId, string anchorSeriesId, string key, IEnumerable<IconMarker> markers)
    {
        if (module is null) return;

        var wire = markers
            .OrderBy(m => m.Time)
            .Select(m => new
            {
                time = m.Time.ToUnixTimeSeconds(),
                position = m.Position,
                color = m.Color,
                hex = m.IconHex,
                size = m.Size,
                variant = m.Variant,
                text = m.Text,
            })
            .ToArray();
        await module.InvokeVoidAsync("setIconMarkersPrimitive", chartId, anchorSeriesId, key, wire);
    }

    public async ValueTask EnableDrawingAsync<T>(string chartId, string anchorSeriesId, DotNetObjectReference<T> dotnetRef)
        where T : class
    {
        if (module is null) return;
        await module.InvokeVoidAsync("enableDrawing", chartId, anchorSeriesId, dotnetRef);
    }

    public async ValueTask DisableDrawingAsync(string chartId)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("disableDrawing", chartId);
    }

    public async ValueTask SetActiveToolAsync(string chartId, DrawingTool tool, DrawingStyle? style)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("setActiveTool", chartId, tool.ToToolId(), style);
    }

    public async ValueTask ClearActiveToolAsync(string chartId)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("clearActiveTool", chartId);
    }

    public async ValueTask DeleteSelectedDrawingAsync(string chartId)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("deleteSelectedDrawing", chartId);
    }

    public async ValueTask ClearDrawingsAsync(string chartId)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("clearDrawings", chartId);
    }

    public async ValueTask<IReadOnlyList<Drawing>> GetDrawingsAsync(string chartId)
    {
        if (module is null) return [];
        var wire = await module.InvokeAsync<DrawingWire[]>("getDrawings", chartId);
        return [.. wire.Select(DrawingWireMapping.FromWire)];
    }

    public async ValueTask LoadDrawingsAsync(string chartId, IEnumerable<Drawing> drawings)
    {
        if (module is null) return;
        var wire = drawings.Select(DrawingWireMapping.ToWire).ToArray();
        await module.InvokeVoidAsync("loadDrawings", chartId, wire);
    }

    public async ValueTask<string?> AddDrawingAsync(string chartId, Drawing drawing)
    {
        if (module is null) return null;
        return await module.InvokeAsync<string?>("addDrawing", chartId, DrawingWireMapping.ToWire(drawing));
    }

    public async ValueTask AddDrawingsAsync(string chartId, IEnumerable<Drawing> drawings)
    {
        if (module is null) return;
        foreach (var drawing in drawings)
        {
            await module.InvokeAsync<string?>("addDrawing", chartId, DrawingWireMapping.ToWire(drawing));
        }
    }

    public async ValueTask UpdateDrawingAsync(string chartId, Drawing drawing)
    {
        if (module is null || drawing.Id is null) return;
        await module.InvokeVoidAsync("updateDrawing", chartId, drawing.Id, DrawingWireMapping.ToWire(drawing));
    }

    public async ValueTask RemoveDrawingAsync(string chartId, string drawingId)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("removeDrawing", chartId, drawingId);
    }

    public async ValueTask SetSessionHighlightsAsync(
        string chartId, string anchorSeriesId, string key, IEnumerable<SessionHighlight> spans)
    {
        if (module is null) return;

        var wire = spans
            .OrderBy(s => s.From)
            .Select(s => new
            {
                from = s.From.ToUnixTimeSeconds(),
                to = s.To.ToUnixTimeSeconds(),
                color = s.Color,
                label = s.Label,
                labelColor = s.LabelColor,
            })
            .ToArray();
        await module.InvokeVoidAsync("setSessionHighlights", chartId, anchorSeriesId, key, wire);
    }

    public async ValueTask RemoveSeriesAsync(string chartId, string seriesId)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("removeSeries", chartId, seriesId);
    }

    public async ValueTask ApplyTradingViewChartOptionsAsync(string chartId, TradingViewChartOptions options)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("applyChartOptions", chartId, options);
    }

    public async ValueTask FitContentAsync(string chartId)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("fitContent", chartId);
    }

    public async ValueTask SetVisibleRangeAsync(string chartId, TimeRange range)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("setVisibleRange", chartId, range);
    }

    public async ValueTask<BarsInfo?> BarsInLogicalRangeAsync(string chartId, string seriesId, double from, double to)
    {
        if (module is null) return null;
        return await module.InvokeAsync<BarsInfo?>("barsInLogicalRange", chartId, seriesId, from, to);
    }

    public async ValueTask SubscribeAsync<T>(string chartId, string eventName, string subscriptionId, DotNetObjectReference<T> dotnetRef)
        where T : class
    {
        if (module is null) return;
        await module.InvokeVoidAsync("subscribe", chartId, eventName, dotnetRef, subscriptionId);
    }

    public async ValueTask UnsubscribeAsync(string chartId, string subscriptionId)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("unsubscribe", chartId, subscriptionId);
    }

    public async ValueTask<string?> TakeScreenshotAsync(string chartId)
    {
        if (module is null) return null;
        return await module.InvokeAsync<string?>("takeScreenshot", chartId);
    }

    public async ValueTask DisposeChartAsync(string chartId)
    {
        if (module is null) return;
        await module.InvokeVoidAsync("disposeChart", chartId);
    }

    public async ValueTask DisposeAsync()
    {
        if (module is null) return;
        try
        {
            await module.DisposeAsync();
        }
        catch (JSDisconnectedException)
        {
        }
        module = null;
    }
}
