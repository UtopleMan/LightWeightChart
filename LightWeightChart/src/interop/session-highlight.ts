// Data-driven session/time-range background highlights: full-height colored bands
// across time ranges, painted BEHIND the candles (zOrder 'bottom') — the
// TradingView premarket/extended-hours shading style. Keyed like the other custom
// primitives; the app supplies raw {from, to, color, label?} spans.

import { _getChartHandle, _getSeries, _onDispose } from './interop';

const sessions = new Map<string, any>();

// Pixel x-range for a [from, to] time span, clamped to the visible viewport so a
// band whose edge is scrolled off still fills the visible portion. Returns null
// when the span is entirely off-screen or collapses to zero width.
function xRange(ts: any, vr: any, width: number, from: number, to: number): { x1: number; x2: number } | null {
    const t1 = Math.min(from, to);
    const t2 = Math.max(from, to);
    let x1: number | null = ts.timeToCoordinate(t1);
    let x2: number | null = ts.timeToCoordinate(t2);
    if (x1 === null) {
        if (!vr) return null;
        x1 = t1 >= (vr.to as number) ? width : 0;
    }
    if (x2 === null) {
        if (!vr) return null;
        x2 = t2 <= (vr.from as number) ? 0 : width;
    }
    const a = Math.min(x1, x2);
    const b = Math.max(x1, x2);
    if (b - a < 0.5) return null;
    return { x1: a, x2: b };
}

class SessionHighlightPaneView {
    private _chart: any;
    private _spans: any[] = [];
    update(state: any): void {
        this._chart = state.chart;
        this._spans = state.spans || [];
    }
    renderer(): any {
        const chart = this._chart;
        const spans = this._spans;
        return {
            draw(target: any) {
                target.useBitmapCoordinateSpace((scope: any) => {
                    const ctx = scope.context;
                    const hr = scope.horizontalPixelRatio;
                    const vr = scope.verticalPixelRatio;
                    const height = scope.bitmapSize.height;
                    const ts = chart.timeScale();
                    const width = ts.width();
                    const visible = ts.getVisibleRange();
                    for (const s of spans) {
                        const x = xRange(ts, visible, width, s.from, s.to);
                        if (!x) continue;
                        ctx.fillStyle = s.color || 'rgba(41, 98, 255, 0.12)';
                        ctx.fillRect(x.x1 * hr, 0, (x.x2 - x.x1) * hr, height);
                        if (s.label) {
                            ctx.fillStyle = s.labelColor || '#9aa0aa';
                            ctx.font = `${Math.round(11 * vr)}px sans-serif`;
                            ctx.textBaseline = 'top';
                            ctx.textAlign = 'left';
                            ctx.fillText(s.label, x.x1 * hr + 4 * hr, 4 * vr);
                        }
                    }
                });
            },
        };
    }
    zOrder(): string { return 'bottom'; }
}

class SessionHighlightPrimitive {
    private _state: any;
    private _view: SessionHighlightPaneView;
    constructor(initial: any) {
        this._state = initial;
        this._view = new SessionHighlightPaneView();
        this._view.update(initial);
    }
    attached(param: any): void {
        this._state.series = param.series;
        this._state.chart = param.chart;
        this._view.update(this._state);
    }
    detached(): void { }
    setData(spans: any): void {
        this._state.spans = spans || [];
        this._view.update(this._state);
        if (this._state.chart && typeof this._state.chart.applyOptions === 'function') {
            this._state.chart.applyOptions({});
        }
    }
    updateAllViews(): void { this._view.update(this._state); }
    paneViews(): any[] { return [this._view]; }
}

export function setSessionHighlights(guid: string, anchorSeriesId: string, key: string, spans: any): void {
    const handle = _getChartHandle(guid);
    const anchor = _getSeries(guid, anchorSeriesId);
    if (!handle || !anchor) return;
    const mapKey = `${guid}|${key}`;
    const entry = sessions.get(mapKey);
    if (entry) {
        entry.primitive.setData(spans);
        return;
    }
    const state = { series: anchor, chart: handle.api, spans: spans || [] };
    const primitive = new SessionHighlightPrimitive(state);
    anchor.attachPrimitive(primitive);
    sessions.set(mapKey, { primitive, anchorSeriesId });
    // Nudge a paint so the band shows on first shade without needing a later
    // interaction (v5 has no explicit primitive-redraw API).
    handle.api.applyOptions({});
}

function disposeSessions(guid: string): void {
    for (const key of [...sessions.keys()]) {
        if (key.startsWith(`${guid}|`)) sessions.delete(key);
    }
}

_onDispose(disposeSessions);
