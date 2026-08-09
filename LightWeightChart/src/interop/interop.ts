// TypeScript port of the former hand-written lightweight-charts-interop.js.
// Behavior-preserving: the only structural change from the JS original is that
// lightweight-charts is now a bundled ES import (`LC`) instead of a
// window.LightweightCharts global loaded via script injection. Every exported
// function keeps its original name/signature — the C# ChartInterop invokes
// them by name and must not need changes.

import * as LC from 'lightweight-charts';

// Font Awesome Free (bundled in the RCL) drives icon markers. Canvas fillText
// does NOT trigger CSS @font-face loading, so we inject the stylesheet once and
// explicitly await document.fonts.load for each face before the first draw —
// otherwise glyphs paint as tofu on a cold load.
const FA_VARIANTS: Record<string, { family: string; weight: string }> = {
    solid: { family: 'Font Awesome 7 Free', weight: '900' },
    regular: { family: 'Font Awesome 7 Free', weight: '400' },
    brands: { family: 'Font Awesome 7 Brands', weight: '400' },
};

let fontAwesomeReady: Promise<void> | null = null;
function ensureFontAwesome(): Promise<void> {
    if (fontAwesomeReady) return fontAwesomeReady;
    fontAwesomeReady = (async () => {
        if (!document.querySelector('link[data-fa-markers]')) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = '/_content/LightWeightChart/lib/fontawesome/font-awesome-markers.css';
            link.dataset.faMarkers = 'true';
            document.head.appendChild(link);
        }
        try {
            await Promise.all([
                document.fonts.load('900 16px "Font Awesome 7 Free"'),
                document.fonts.load('400 16px "Font Awesome 7 Free"'),
                document.fonts.load('400 16px "Font Awesome 7 Brands"'),
            ]);
        } catch (_) { /* draw still attempts; font-display:block avoids tofu */ }
    })();
    return fontAwesomeReady;
}

const charts = new Map<string, any>();
const series = new Map<string, Map<string, any>>();
const subscriptions = new Map<string, Map<string, () => void>>();
const dotnetRefs = new Map<string, any>();

export function pruneNull(value: any): any {
    if (Array.isArray(value)) return value.map(pruneNull);
    if (value && typeof value === 'object') {
        const out: any = {};
        for (const k in value) {
            const v = value[k];
            if (v === null || v === undefined) continue;
            out[k] = pruneNull(v);
        }
        return out;
    }
    return value;
}

// v5 of lightweight-charts removed the per-series `setMarkers` instance method;
// markers now live behind a `createSeriesMarkers(series, markers)` primitive that
// you mutate via `primitive.setMarkers(next)`. We cache one primitive per
// (chart, series) key so subsequent setMarkers calls replace the layer rather
// than stack new primitives.
const seriesMarkers = new Map<string, any>();

let resizeObserver: ResizeObserver | null = null;
function ensureResizeObserver(): ResizeObserver {
    if (resizeObserver) return resizeObserver;
    resizeObserver = new ResizeObserver(entries => {
        for (const entry of entries) {
            const guid = (entry.target as HTMLElement).dataset.chartGuid;
            const handle = guid ? charts.get(guid) : null;
            if (handle) {
                const { width, height } = entry.contentRect;
                handle.api.applyOptions({ width: Math.max(1, Math.floor(width)), height: Math.max(1, Math.floor(height)) });
            }
        }
    });
    return resizeObserver;
}

// SeriesKind enum string from C# -> constructor on the bundled LC module.
function resolveSeriesCtor(kind: string): any {
    const ctor = (LC as any)[`${kind}Series`];
    if (!ctor) throw new Error(`Unknown series kind: ${kind}`);
    return ctor;
}

export function createChart(guid: string, container: HTMLElement, options: any): void {
    if (!container) throw new Error('createChart: container is null');
    container.dataset.chartGuid = guid;
    const opts = Object.assign({}, options || {});
    if (opts.autoSize) {
        const rect = container.getBoundingClientRect();
        opts.width = opts.width || Math.max(1, Math.floor(rect.width));
        opts.height = opts.height || Math.max(1, Math.floor(rect.height));
        ensureResizeObserver().observe(container);
    }
    const api = LC.createChart(container, pruneNull(opts));
    charts.set(guid, { api, container, autoSize: !!opts.autoSize });
    series.set(guid, new Map());
    subscriptions.set(guid, new Map());
}

export function applyChartOptions(guid: string, options: any): void {
    const handle = charts.get(guid);
    if (handle) handle.api.applyOptions(pruneNull(options || {}));
}

export function applyTimeScaleOptions(guid: string, options: any): void {
    const handle = charts.get(guid);
    if (handle) handle.api.timeScale().applyOptions(options || {});
}

export function applyPriceScaleOptions(guid: string, scaleId: string, options: any): void {
    const handle = charts.get(guid);
    if (handle) handle.api.priceScale(scaleId).applyOptions(options || {});
}

export function fitContent(guid: string): void {
    const handle = charts.get(guid);
    if (handle) handle.api.timeScale().fitContent();
}

export function setVisibleRange(guid: string, range: any): void {
    const handle = charts.get(guid);
    if (handle) handle.api.timeScale().setVisibleRange(range);
}

export function setVisibleLogicalRange(guid: string, range: any): void {
    const handle = charts.get(guid);
    if (handle) handle.api.timeScale().setVisibleLogicalRange(range);
}

export function barsInLogicalRange(guid: string, seriesId: string, from: number, to: number): any {
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (!s || typeof s.barsInLogicalRange !== 'function') return null;
    const info = s.barsInLogicalRange({ from, to });
    if (!info) return null;
    return {
        barsBefore: info.barsBefore,
        barsAfter: info.barsAfter,
    };
}

export function addSeries(guid: string, seriesId: string, kind: string, options: any, data: any, paneIndex: number): void {
    const handle = charts.get(guid);
    if (!handle) throw new Error(`addSeries: no chart for guid ${guid}`);
    const ctor = resolveSeriesCtor(kind);
    const pane = (typeof paneIndex === 'number' && paneIndex > 0) ? paneIndex : 0;
    const s = handle.api.addSeries(ctor, options || {}, pane);
    if (Array.isArray(data) && data.length > 0) s.setData(data);
    series.get(guid)!.set(seriesId, s);
}

export function setSeriesData(guid: string, seriesId: string, data: any): void {
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (s) s.setData(Array.isArray(data) ? data : []);
}

// Pin the series' price-scale range to [minValue, maxValue] with zero margins.
export function pinPriceScale(guid: string, seriesId: string, minValue: number, maxValue: number): void {
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (!s) return;
    if (typeof s.applyOptions === 'function') {
        s.applyOptions({
            autoscaleInfoProvider: () => ({
                priceRange: { minValue, maxValue },
                margins: { above: 0, below: 0 },
            }),
        });
    }
}

export function updateSeries(guid: string, seriesId: string, bar: any): void {
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (s) s.update(bar);
}

export function setMarkers(guid: string, seriesId: string, markers: any): void {
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (!s) return;
    const arr = Array.isArray(markers) ? markers : [];
    const key = `${guid}|${seriesId}`;
    try {
        let primitive = seriesMarkers.get(key);
        if (primitive) {
            primitive.setMarkers(arr);
            return;
        }
        if (arr.length === 0) return;
        if (typeof (LC as any).createSeriesMarkers === 'function') {
            primitive = (LC as any).createSeriesMarkers(s, arr);
            seriesMarkers.set(key, primitive);
            return;
        }
        if (typeof s.setMarkers === 'function') s.setMarkers(arr);
    } catch (e) {
        console.error('lightweight-charts setMarkers failed', { count: arr.length, first: arr[0], error: e });
    }
}

// C# serializes LineStyle as a string like "Dotted" / "Dashed" / "Solid".
function normalizeLineStyle(value: any): number {
    if (typeof value === 'number') return value;
    const styles: any = (LC as any).LineStyle ?? { Solid: 0, Dotted: 1, Dashed: 2, LargeDashed: 3, SparseDotted: 4 };
    if (typeof value === 'string') return styles[value] ?? 0;
    return 0;
}

const priceLines = new Map<string, any>();
export function addPriceLine(guid: string, seriesId: string, lineId: string, options: any): void {
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (!s) return;
    const key = `${guid}|${seriesId}|${lineId}`;
    const existing = priceLines.get(key);
    if (existing) {
        try { s.removePriceLine(existing); } catch (_) { /* swallow */ }
        priceLines.delete(key);
    }
    const opts = { ...(options || {}) };
    if (opts.lineStyle !== undefined) opts.lineStyle = normalizeLineStyle(opts.lineStyle);
    const line = s.createPriceLine(opts);
    priceLines.set(key, line);
}

export function removePriceLine(guid: string, seriesId: string, lineId: string): void {
    const key = `${guid}|${seriesId}|${lineId}`;
    const line = priceLines.get(key);
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (s && line) {
        s.removePriceLine(line);
        priceLines.delete(key);
    }
}

const lineOverBars = new Map<string, any>();

class LineOverBarPaneView {
    private _coords: any[] = [];
    private _barSpacing = 6;
    private _color = '#ffffff';
    private _lineWidthPx = 2;
    private _series: any;
    private _chart: any;
    private _points: any;
    update(state: any): void {
        this._series = state.series;
        this._chart = state.chart;
        this._points = state.points;
        this._color = state.color;
        this._lineWidthPx = state.lineWidthPx;
        this._barSpacing = state.chart.timeScale().options().barSpacing;
        const xToCoord = (t: any) => state.chart.timeScale().timeToCoordinate(t);
        const yToCoord = (p: any) => state.series.priceToCoordinate(p);
        this._coords = state.points.map((p: any) => ({
            x: xToCoord(p.time),
            y: yToCoord(p.value),
        })).filter((c: any) => c.x !== null && c.y !== null);
    }
    renderer(): any {
        const coords = this._coords;
        const barSpacing = this._barSpacing;
        const color = this._color;
        const lineWidthPx = this._lineWidthPx;
        return {
            draw(target: any) {
                target.useBitmapCoordinateSpace((scope: any) => {
                    const ctx = scope.context;
                    const hr = scope.horizontalPixelRatio;
                    const vr = scope.verticalPixelRatio;
                    ctx.fillStyle = color;
                    const halfBar = (barSpacing * 0.5) * hr;
                    const thickness = Math.max(1, Math.round(lineWidthPx * vr));
                    for (const c of coords) {
                        const px = Math.round(c.x * hr);
                        const py = Math.round(c.y * vr) - Math.floor(thickness / 2);
                        ctx.fillRect(px - halfBar, py, halfBar * 2, thickness);
                    }
                });
            },
        };
    }
    zOrder(): string { return 'top'; }
}

class LineOverBarPrimitive {
    private _state: any;
    private _view: LineOverBarPaneView;
    constructor(initial: any) {
        this._state = initial;
        this._view = new LineOverBarPaneView();
        this._view.update(initial);
    }
    attached(param: any): void {
        this._state.series = param.series;
        this._state.chart = param.chart;
        this._view.update(this._state);
    }
    detached(): void { }
    setData(points: any, color?: any, lineWidthPx?: any): void {
        this._state.points = points;
        if (color !== undefined) this._state.color = color;
        if (lineWidthPx !== undefined) this._state.lineWidthPx = lineWidthPx;
        this._view.update(this._state);
        if (this._state.series && typeof this._state.series.attachPrimitive === 'function') {
            this._state.chart.applyOptions({});
        }
    }
    updateAllViews(): void { this._view.update(this._state); }
    paneViews(): any[] { return [this._view]; }
}

export function setLineOverBarPrimitive(guid: string, anchorSeriesId: string, key: string, color: string, lineWidthPx: number, points: any): void {
    const handle = charts.get(guid);
    const map = series.get(guid);
    const anchor = map ? map.get(anchorSeriesId) : null;
    if (!handle || !anchor) return;

    const mapKey = `${guid}|${key}`;
    const entry = lineOverBars.get(mapKey);
    if (entry) {
        entry.primitive.setData(points, color, lineWidthPx);
        return;
    }
    const state = {
        series: anchor,
        chart: handle.api,
        points: points || [],
        color: color || '#ffffff',
        lineWidthPx: lineWidthPx || 2,
    };
    const primitive = new LineOverBarPrimitive(state);
    anchor.attachPrimitive(primitive);
    lineOverBars.set(mapKey, { primitive, anchorSeriesId });
}

const iconMarkers = new Map<string, any>();

class IconMarkerPaneView {
    private _items: any[] = [];
    private _series: any;
    private _chart: any;
    update(state: any): void {
        this._series = state.series;
        this._chart = state.chart;
        const ts = state.chart.timeScale();
        const priceMap = new Map<any, any>();
        const data = typeof state.series.data === 'function' ? state.series.data() : [];
        for (const bar of data) priceMap.set(bar.time, bar);

        const anchorPrice = (bar: any, position: string) => {
            if (bar == null) return null;
            if (typeof bar.value === 'number') return bar.value;
            if (position === 'aboveBar') return bar.high;
            if (position === 'belowBar') return bar.low;
            return (bar.high + bar.low) / 2;
        };

        const stackCounters = new Map<string, number>();
        this._items = [];
        for (const m of state.markers) {
            const bar = priceMap.get(m.time);
            const price = anchorPrice(bar, m.position);
            if (price == null) continue;
            const x = ts.timeToCoordinate(m.time);
            const y = state.series.priceToCoordinate(price);
            if (x === null || y === null) continue;
            const groupKey = `${m.time}|${m.position}`;
            const stackIndex = stackCounters.get(groupKey) || 0;
            stackCounters.set(groupKey, stackIndex + 1);
            const variant = FA_VARIANTS[m.variant] || FA_VARIANTS.solid;
            this._items.push({
                x,
                y,
                size: m.size > 0 ? m.size : 16,
                color: m.color || '#000000',
                family: variant.family,
                weight: variant.weight,
                glyph: String.fromCodePoint(parseInt(m.hex, 16)),
                text: m.text || null,
                position: m.position,
                stackIndex,
            });
        }
    }
    renderer(): any {
        const items = this._items;
        return {
            draw(target: any) {
                target.useBitmapCoordinateSpace((scope: any) => {
                    const ctx = scope.context;
                    const hr = scope.horizontalPixelRatio;
                    const vr = scope.verticalPixelRatio;
                    ctx.textAlign = 'center';
                    for (const it of items) {
                        const px = it.x * hr;
                        const sizePx = it.size * vr;
                        const marginPx = 4 * vr;
                        const gapPx = 4 * vr;
                        const stackPx = it.stackIndex * (sizePx + gapPx);
                        ctx.font = `${it.weight} ${Math.round(sizePx)}px "${it.family}"`;
                        ctx.fillStyle = it.color;
                        let glyphY;
                        let labelY;
                        let labelBaseline;
                        if (it.position === 'aboveBar') {
                            ctx.textBaseline = 'bottom';
                            glyphY = it.y * vr - marginPx - stackPx;
                            labelY = glyphY - sizePx - 2 * vr;
                            labelBaseline = 'bottom';
                        } else if (it.position === 'belowBar') {
                            ctx.textBaseline = 'top';
                            glyphY = it.y * vr + marginPx + stackPx;
                            labelY = glyphY + sizePx + 2 * vr;
                            labelBaseline = 'top';
                        } else {
                            ctx.textBaseline = 'middle';
                            glyphY = it.y * vr;
                            labelY = glyphY + sizePx * 0.5 + 2 * vr;
                            labelBaseline = 'top';
                        }
                        ctx.fillText(it.glyph, px, glyphY);
                        if (it.text) {
                            ctx.font = `${Math.round(11 * vr)}px sans-serif`;
                            ctx.textBaseline = labelBaseline;
                            ctx.fillText(it.text, px, labelY);
                        }
                    }
                });
            },
        };
    }
    zOrder(): string { return 'top'; }
}

class IconMarkerPrimitive {
    private _state: any;
    private _view: IconMarkerPaneView;
    constructor(initial: any) {
        this._state = initial;
        this._view = new IconMarkerPaneView();
        this._view.update(initial);
    }
    attached(param: any): void {
        this._state.series = param.series;
        this._state.chart = param.chart;
        this._view.update(this._state);
    }
    detached(): void { }
    setData(markers: any): void {
        this._state.markers = markers || [];
        this._view.update(this._state);
        if (this._state.chart && typeof this._state.chart.applyOptions === 'function') {
            this._state.chart.applyOptions({});
        }
    }
    updateAllViews(): void { this._view.update(this._state); }
    paneViews(): any[] { return [this._view]; }
}

export async function setIconMarkersPrimitive(guid: string, anchorSeriesId: string, key: string, markers: any): Promise<void> {
    const handle = charts.get(guid);
    const map = series.get(guid);
    const anchor = map ? map.get(anchorSeriesId) : null;
    if (!handle || !anchor) return;
    await ensureFontAwesome();

    const mapKey = `${guid}|${key}`;
    const entry = iconMarkers.get(mapKey);
    if (entry) {
        entry.primitive.setData(markers);
        return;
    }
    const state = {
        series: anchor,
        chart: handle.api,
        markers: markers || [],
    };
    const primitive = new IconMarkerPrimitive(state);
    anchor.attachPrimitive(primitive);
    iconMarkers.set(mapKey, { primitive, anchorSeriesId });
}

export function removeSeries(guid: string, seriesId: string): void {
    const handle = charts.get(guid);
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (handle && s) {
        handle.api.removeSeries(s);
        map!.delete(seriesId);
        seriesMarkers.delete(`${guid}|${seriesId}`);
        for (const key of [...iconMarkers.keys()]) {
            if (iconMarkers.get(key).anchorSeriesId === seriesId && key.startsWith(`${guid}|`)) {
                iconMarkers.delete(key);
            }
        }
    }
}

export function subscribe(guid: string, eventName: string, dotnetRef: any, subscriptionId: string): void {
    const handle = charts.get(guid);
    if (!handle) return;
    dotnetRefs.set(`${guid}|${subscriptionId}`, dotnetRef);
    const handler = (param: any) => {
        try {
            dotnetRef.invokeMethodAsync('OnChartEvent', eventName, serialise(param));
        } catch (e) {
            console.error('chart event dispatch failed', e);
        }
    };
    let unsub: (() => void) | null = null;
    switch (eventName) {
        case 'crosshairMove':
            handle.api.subscribeCrosshairMove(handler);
            unsub = () => handle.api.unsubscribeCrosshairMove(handler);
            break;
        case 'click':
            handle.api.subscribeClick(handler);
            unsub = () => handle.api.unsubscribeClick(handler);
            break;
        case 'visibleTimeRangeChanged':
            handle.api.timeScale().subscribeVisibleTimeRangeChange(handler);
            unsub = () => handle.api.timeScale().unsubscribeVisibleTimeRangeChange(handler);
            break;
        case 'visibleLogicalRangeChanged':
            handle.api.timeScale().subscribeVisibleLogicalRangeChange(handler);
            unsub = () => handle.api.timeScale().unsubscribeVisibleLogicalRangeChange(handler);
            break;
        default:
            return;
    }
    subscriptions.get(guid)!.set(subscriptionId, unsub);
}

export function unsubscribe(guid: string, subscriptionId: string): void {
    const map = subscriptions.get(guid);
    const unsub = map ? map.get(subscriptionId) : null;
    if (unsub) {
        try { unsub(); } catch (_) { /* swallow */ }
        map!.delete(subscriptionId);
    }
    dotnetRefs.delete(`${guid}|${subscriptionId}`);
}

export function takeScreenshot(guid: string): string | null {
    const handle = charts.get(guid);
    if (!handle) return null;
    const canvas = handle.api.takeScreenshot();
    return canvas ? canvas.toDataURL('image/png') : null;
}

// Modules layered on top of the core interop (e.g. the drawing module) register
// a cleanup callback here so disposeChart tears their per-chart state down too,
// without interop.ts needing to import them (which would be circular).
const disposeCallbacks: Array<(guid: string) => void> = [];
export function _onDispose(cb: (guid: string) => void): void { disposeCallbacks.push(cb); }

export function disposeChart(guid: string): void {
    for (const cb of disposeCallbacks) {
        try { cb(guid); } catch (_) { /* swallow */ }
    }
    const subs = subscriptions.get(guid);
    if (subs) {
        for (const unsub of subs.values()) {
            try { unsub(); } catch (_) { /* swallow */ }
        }
        subscriptions.delete(guid);
    }
    series.delete(guid);
    const handle = charts.get(guid);
    if (handle) {
        if (handle.autoSize && resizeObserver && handle.container) {
            try { resizeObserver.unobserve(handle.container); } catch (_) { /* swallow */ }
        }
        try { handle.api.remove(); } catch (_) { /* swallow */ }
        charts.delete(guid);
    }
    for (const key of [...dotnetRefs.keys()]) {
        if (key.startsWith(`${guid}|`)) dotnetRefs.delete(key);
    }
    for (const key of [...priceLines.keys()]) {
        if (key.startsWith(`${guid}|`)) priceLines.delete(key);
    }
    for (const key of [...seriesMarkers.keys()]) {
        if (key.startsWith(`${guid}|`)) seriesMarkers.delete(key);
    }
    for (const key of [...iconMarkers.keys()]) {
        if (key.startsWith(`${guid}|`)) iconMarkers.delete(key);
    }
}

function serialise(param: any): any {
    if (!param) return null;
    if (typeof param.from !== 'undefined' || typeof param.to !== 'undefined') {
        return {
            from: param.from ?? null,
            to: param.to ?? null,
        };
    }
    const out: any = { time: param.time ?? null };
    if (param.point) out.point = { x: param.point.x, y: param.point.y };
    if (param.logical !== undefined) out.logical = param.logical;
    if (param.seriesData && typeof param.seriesData.forEach === 'function') {
        out.seriesData = [];
        param.seriesData.forEach((value: any, key: any) => {
            out.seriesData.push({ id: key.options ? key.options().title : null, value });
        });
    }
    return out;
}

// Test hooks: expose live-state counts for BUnit assertions.
export function _liveChartCount(): number { return charts.size; }
export function _liveSubscriptionCount(guid: string): number {
    const map = subscriptions.get(guid);
    return map ? map.size : 0;
}

// Shared registries exposed for the drawing interop module (Phase 2+) so it can
// resolve chart/series handles without duplicating the maps.
export function _getChartHandle(guid: string): any { return charts.get(guid); }
export function _getSeries(guid: string, seriesId: string): any {
    const map = series.get(guid);
    return map ? map.get(seriesId) : null;
}
