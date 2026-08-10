namespace LightWeightChart.Models;

public record TradingViewChartOptions(
    int? Width = null,
    int? Height = null,
    bool AutoSize = true,
    object? Layout = null,
    object? Grid = null,
    object? Crosshair = null,
    object? Watermark = null,
    object? TimeScale = null,
    object? RightPriceScale = null)
{
    public static TradingViewChartOptions DarkTheme { get; } = new(
        Layout: new
        {
            background = new { type = "solid", color = "#1e1e1e" },
            textColor = "#e6e6e6",
            panes = new
            {
                separatorColor = "#ef4444",
                separatorHoverColor = "#dc2626",
                enableResize = true,
            },
        },
        Grid: new
        {
            vertLines = new { color = "#2f2f2f" },
            horzLines = new { color = "#2f2f2f" },
        });

    public static TradingViewChartOptions LightTheme { get; } = new(
        Layout: new
        {
            background = new { type = "solid", color = "#ffffff" },
            textColor = "#222222",
        },
        Grid: new
        {
            vertLines = new { color = "#ececec" },
            horzLines = new { color = "#ececec" },
        });
}

public record TimeRange(long From, long To);

public record LogicalRange(double From, double To);

public record SeriesHandle(string ChartId, string SeriesId);

public record OhlcBar(DateTimeOffset Time, double Open, double High, double Low, double Close, double? Volume = null);

public record LineDataPoint(DateTimeOffset Time, double Value);

public record HistogramDataPoint(DateTimeOffset Time, double Value, string? Color = null);

public record Marker(
    DateTimeOffset Time,
    string Position,
    string Color,
    string Shape,
    string? Text = null);

public record IconMarker(
    DateTimeOffset Time,
    string Position,
    string Color,
    string IconHex,
    double Size = 16,
    string Variant = IconVariants.Solid,
    string? Text = null);

// A full-height background band across a time range (TradingView premarket /
// session shading style), rendered behind the candles. Color should be a
// translucent CSS color (e.g. "rgba(96,165,250,0.12)").
public record SessionHighlight(
    DateTimeOffset From,
    DateTimeOffset To,
    string Color,
    string? Label = null,
    string? LabelColor = null);

public record PriceLineOptions(
    double Price,
    string? Color = null,
    int LineWidth = 1,
    string? LineStyle = null,
    bool AxisLabelVisible = true,
    string? Title = null);

public record CrosshairMoveEvent(long? Time, ChartPoint? Point);

public record ChartClickEvent(long? Time, ChartPoint? Point);

public record VisibleTimeRangeChangedEvent(long? From, long? To);

public record VisibleLogicalRangeChangedEvent(double? From, double? To);

public record BarsInfo(double BarsBefore, double BarsAfter);

public record ChartPoint(double X, double Y);

public static class MarkerPositions
{
    public const string AboveBar = "aboveBar";
    public const string BelowBar = "belowBar";
    public const string InBar = "inBar";
}

public static class MarkerShapes
{
    public const string Circle = "circle";
    public const string Square = "square";
    public const string Triangle = "triangle";
    public const string ArrowUp = "arrowUp";
    public const string ArrowDown = "arrowDown";
}

public static class IconVariants
{
    public const string Solid = "solid";
    public const string Regular = "regular";
    public const string Brands = "brands";
}
