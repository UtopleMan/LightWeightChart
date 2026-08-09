namespace LightWeightChart.Models;

// Wire DTOs mirroring the drawing library's SerializedDrawing shape. Field names
// map to the JS camelCase via the Blazor JSON defaults. Kept internal — the
// public surface is the Drawing record; Mapping converts between the two.
internal sealed record DrawingWire(
    string? Id,
    string Type,
    DrawingAnchorWire[] Anchors,
    DrawingStyleWire? Style,
    DrawingOptionsWire? Options,
    string? Text);

internal sealed record DrawingAnchorWire(double Time, double Price);

internal sealed record DrawingStyleWire(
    string? LineColor,
    int? LineWidth,
    int[]? LineDash,
    string? FillColor,
    double? FillOpacity,
    bool? ShowLabels,
    string? LabelFont,
    string? LabelColor);

internal sealed record DrawingOptionsWire(
    bool? Visible,
    bool? Locked,
    int? ZIndex,
    bool? ExtendLeft,
    bool? ExtendRight);

internal sealed record DrawingEventWire(string Type, string? DrawingId, DrawingWire? Drawing);

internal static class DrawingWireMapping
{
    public static DrawingWire ToWire(Drawing drawing) => new(
        drawing.Id,
        drawing.Tool.ToToolId(),
        [.. drawing.Anchors.Select(a => new DrawingAnchorWire(a.Time.ToUnixTimeSeconds(), a.Price))],
        drawing.Style is null ? null : new DrawingStyleWire(
            drawing.Style.LineColor,
            drawing.Style.LineWidth,
            drawing.Style.LineDash?.ToArray(),
            drawing.Style.FillColor,
            drawing.Style.FillOpacity,
            drawing.Style.ShowLabels,
            drawing.Style.LabelFont,
            drawing.Style.LabelColor),
        drawing.Options is null ? null : new DrawingOptionsWire(
            drawing.Options.Visible,
            drawing.Options.Locked,
            drawing.Options.ZIndex,
            drawing.Options.ExtendLeft,
            drawing.Options.ExtendRight),
        drawing.Text);

    public static Drawing FromWire(DrawingWire wire) => new(
        DrawingToolExtensions.FromToolId(wire.Type),
        [.. wire.Anchors.Select(a => new DrawingAnchor(
            DateTimeOffset.FromUnixTimeSeconds((long)Math.Round(a.Time)), a.Price))],
        wire.Style is null ? null : new DrawingStyle(
            wire.Style.LineColor,
            wire.Style.LineWidth,
            wire.Style.LineDash,
            wire.Style.FillColor,
            wire.Style.FillOpacity,
            wire.Style.ShowLabels,
            wire.Style.LabelFont,
            wire.Style.LabelColor),
        wire.Options is null ? null : new DrawingOptions(
            wire.Options.Visible,
            wire.Options.Locked,
            wire.Options.ZIndex,
            wire.Options.ExtendLeft,
            wire.Options.ExtendRight),
        wire.Id,
        wire.Text);
}
