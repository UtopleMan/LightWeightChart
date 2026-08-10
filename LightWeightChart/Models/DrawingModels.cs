using System.Text;

namespace LightWeightChart.Models;

// A drawing anchor in chart coordinates. Time is wall-clock; the interop
// converts to/from the chart's unix-second time axis.
public record DrawingAnchor(DateTimeOffset Time, double Price);

public record DrawingStyle(
    string? LineColor = null,
    int? LineWidth = null,
    IReadOnlyList<int>? LineDash = null,
    string? FillColor = null,
    double? FillOpacity = null,
    bool? ShowLabels = null,
    string? LabelFont = null,
    string? LabelColor = null);

public record DrawingOptions(
    bool? Visible = null,
    bool? Locked = null,
    int? ZIndex = null,
    bool? ExtendLeft = null,
    bool? ExtendRight = null);

// Every tool serializes to the same shape (type + anchors + style + options), so
// one typed record + the DrawingTool enum covers all tools. Anchor count and
// meaning per tool are defined by the tool itself (see the drawing library's
// registry); the interop looks up requiredAnchors when placing interactively.
public record Drawing(
    DrawingTool Tool,
    IReadOnlyList<DrawingAnchor> Anchors,
    DrawingStyle? Style = null,
    DrawingOptions? Options = null,
    string? Id = null,
    // Text content for text-bearing tools (Text/Callout/Note/Pin/Table/...). The
    // library's SerializedDrawing omits text, so the interop carries it alongside.
    string? Text = null);

public record DrawingChangedEvent(string EventType, string? DrawingId, Drawing? Drawing);

public static class DrawingEventTypes
{
    public const string Added = "drawing:added";
    public const string Removed = "drawing:removed";
    public const string Updated = "drawing:updated";
    public const string Selected = "drawing:selected";
    public const string Deselected = "drawing:deselected";
    public const string Cleared = "drawing:cleared";
}

// Every drawing tool the library registers. Each member's kebab-case tool id is
// derived mechanically from its PascalCase name (TrendLine -> "trend-line"),
// matching the registry (verified as a clean bijection for all ids).
public enum DrawingTool
{
    // Lines
    TrendLine,
    HorizontalLine,
    VerticalLine,
    Ray,
    Arrow,
    ExtendedLine,
    CrossLine,
    InfoLine,
    TrendAngle,
    HorizontalRay,

    // Shapes
    Rectangle,
    TimeRange,
    Circle,
    Triangle,
    PriceRange,
    Ellipse,
    Arc,
    RotatedRectangle,
    Path,
    Polyline,
    Curve,
    DoubleCurve,

    // Channels
    ParallelChannel,
    RegressionTrend,
    FlatTopBottom,
    DisjointChannel,

    // Fibonacci
    FibRetracement,
    FibExtension,
    FibChannel,
    FibTimeZone,
    FibSpeedFan,
    FibTimeExtension,
    FibCircles,
    FibSpiral,
    FibArcs,
    FibWedge,
    Pitchfan,

    // Pitchforks
    AndrewsPitchfork,
    SchiffPitchfork,
    ModifiedSchiffPitchfork,
    InsidePitchfork,

    // Gann
    GannBox,
    GannFan,
    GannSquareFixed,
    GannSquare,

    // Forecasting / measurement
    LongPosition,
    ShortPosition,
    DateRange,
    DatePriceRange,
    Projection,
    Forecast,
    BarsPattern,

    // Annotations
    TextAnnotation,
    Callout,
    Brush,
    Highlighter,
    ArrowMarker,
    ArrowMarkUp,
    ArrowMarkDown,
    AnchoredText,
    Note,
    PriceNote,
    PriceLabel,
    FlagMark,
    Pin,
    Comment,
    Signpost,
    Table,
}

public static class DrawingToolExtensions
{
    public static string ToToolId(this DrawingTool tool)
    {
        var name = tool.ToString();
        var builder = new StringBuilder(name.Length + 4);
        for (int i = 0; i < name.Length; i++)
        {
            char c = name[i];
            if (char.IsUpper(c))
            {
                if (i > 0)
                {
                    builder.Append('-');
                }

                builder.Append(char.ToLowerInvariant(c));
            }
            else
            {
                builder.Append(c);
            }
        }

        return builder.ToString();
    }

    public static DrawingTool FromToolId(string id)
    {
        var parts = id.Split('-', StringSplitOptions.RemoveEmptyEntries);
        var pascal = string.Concat(parts.Select(p => char.ToUpperInvariant(p[0]) + p[1..]));
        if (Enum.TryParse<DrawingTool>(pascal, out var tool))
        {
            return tool;
        }

        throw new NotSupportedException($"Unknown drawing tool id '{id}'.");
    }
}
