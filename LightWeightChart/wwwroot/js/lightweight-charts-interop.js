// Phase 15.6 / 15.6b: thin interop surface around the vendored
// lightweight-charts v5 bundle. Loaded by ChartInterop.cs as an ES
// module via IJSRuntime.InvokeAsync<IJSObjectReference>("import", ...).
//
// Exports a small, stable function set that the Blazor TradingViewChart
// component invokes via JSInterop. JS-side state lives in two maps keyed
// by the Blazor-supplied chart guid: `charts` (chart api handle) and
// `series` (per-chart map of series-id → ISeriesApi). One shared
// ResizeObserver multiplexes auto-resize for every chart with autoSize=true.

// The vendored standalone bundle is a UMD/IIFE that attaches to
// `window.LightweightCharts` — not an ES module. Load it as a classic
// script (idempotent) and reach into the global for the constructors.
async function ensureLightweightCharts() {
    if (window.LightweightCharts) return window.LightweightCharts;
    await new Promise((resolve, reject) => {
        const existing = document.querySelector('script[data-lightweight-charts]');
        if (existing) {
            existing.addEventListener('load', resolve, { once: true });
            existing.addEventListener('error', reject, { once: true });
            return;
        }
        const script = document.createElement('script');
        script.src = '/_content/LightWeightChart/lib/lightweight-charts/lightweight-charts.standalone.production.js';
        script.async = true;
        script.dataset.lightweightCharts = 'true';
        script.addEventListener('load', resolve, { once: true });
        script.addEventListener('error', reject, { once: true });
        document.head.appendChild(script);
    });
    if (!window.LightweightCharts) {
        throw new Error('lightweight-charts bundle loaded but window.LightweightCharts is undefined');
    }
    return window.LightweightCharts;
}

// Font Awesome Free (bundled in the RCL) drives icon markers. Canvas
// fillText does NOT trigger CSS @font-face loading, so we inject the
// stylesheet once and explicitly await document.fonts.load for each face
// before the first draw — otherwise glyphs paint as tofu on a cold load.
const FA_VARIANTS = {
    solid: { family: 'Font Awesome 7 Free', weight: '900' },
    regular: { family: 'Font Awesome 7 Free', weight: '400' },
    brands: { family: 'Font Awesome 7 Brands', weight: '400' },
};

let fontAwesomeReady = null;
function ensureFontAwesome() {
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

const charts = new Map();
const series = new Map();
const subscriptions = new Map();
const dotnetRefs = new Map();

function pruneNull(value) {
    if (Array.isArray(value)) return value.map(pruneNull);
    if (value && typeof value === 'object') {
        const out = {};
        for (const k in value) {
            const v = value[k];
            if (v === null || v === undefined) continue;
            out[k] = pruneNull(v);
        }
        return out;
    }
    return value;
}
// v5 of lightweight-charts removed the per-series `setMarkers` instance
// method; markers now live behind a `createSeriesMarkers(series, markers)`
// primitive that you mutate via `primitive.setMarkers(next)`. We cache one
// primitive per (chart, series) key so subsequent setMarkers calls replace
// the layer rather than stack new primitives.
const seriesMarkers = new Map();

let resizeObserver = null;
function ensureResizeObserver() {
    if (resizeObserver) return resizeObserver;
    resizeObserver = new ResizeObserver(entries => {
        for (const entry of entries) {
            const guid = entry.target.dataset.chartGuid;
            const handle = guid ? charts.get(guid) : null;
            if (handle) {
                const { width, height } = entry.contentRect;
                handle.api.applyOptions({ width: Math.max(1, Math.floor(width)), height: Math.max(1, Math.floor(height)) });
            }
        }
    });
    return resizeObserver;
}

// Resolves at call time so we don't crash at module load if the bundle
// is still in flight. SeriesKind enum string from C# → constructor.
function resolveSeriesCtor(kind) {
    const lc = window.LightweightCharts;
    if (!lc) throw new Error('lightweight-charts global not loaded');
    const ctor = lc[`${kind}Series`];
    if (!ctor) throw new Error(`Unknown series kind: ${kind}`);
    return ctor;
}

export async function createChart(guid, container, options) {
    if (!container) throw new Error('createChart: container is null');
    const lc = await ensureLightweightCharts();
    container.dataset.chartGuid = guid;
    const opts = Object.assign({}, options || {});
    if (opts.autoSize) {
        const rect = container.getBoundingClientRect();
        opts.width = opts.width || Math.max(1, Math.floor(rect.width));
        opts.height = opts.height || Math.max(1, Math.floor(rect.height));
        ensureResizeObserver().observe(container);
    }
    const api = lc.createChart(container, pruneNull(opts));
    charts.set(guid, { api, container, autoSize: !!opts.autoSize });
    series.set(guid, new Map());
    subscriptions.set(guid, new Map());
}

export function applyChartOptions(guid, options) {
    const handle = charts.get(guid);
    if (handle) handle.api.applyOptions(pruneNull(options || {}));
}

export function applyTimeScaleOptions(guid, options) {
    const handle = charts.get(guid);
    if (handle) handle.api.timeScale().applyOptions(options || {});
}

export function applyPriceScaleOptions(guid, scaleId, options) {
    const handle = charts.get(guid);
    if (handle) handle.api.priceScale(scaleId).applyOptions(options || {});
}

export function fitContent(guid) {
    const handle = charts.get(guid);
    if (handle) handle.api.timeScale().fitContent();
}

export function setVisibleRange(guid, range) {
    const handle = charts.get(guid);
    if (handle) handle.api.timeScale().setVisibleRange(range);
}

export function setVisibleLogicalRange(guid, range) {
    const handle = charts.get(guid);
    if (handle) handle.api.timeScale().setVisibleLogicalRange(range);
}

// Phase 19: returns lightweight-charts' barsInLogicalRange for the named
// series. Used by FactorVisualizer to detect when the visible window is
// running close to either edge of loaded data and trigger a paged fetch.
// Returns null when the chart/series is gone or no bars overlap the range.
export function barsInLogicalRange(guid, seriesId, from, to) {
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

export function addSeries(guid, seriesId, kind, options, data, paneIndex) {
    const handle = charts.get(guid);
    if (!handle) throw new Error(`addSeries: no chart for guid ${guid}`);
    const ctor = resolveSeriesCtor(kind);
    // Phase 17: lightweight-charts v5 `addSeries(ctor, options, paneIndex?)`.
    // Visualizer renderers declare their pane via PaneSpec; we forward the
    // resolved index so RSI / divergence land on their own panes rather
    // than overlaying the price candles.
    const pane = (typeof paneIndex === 'number' && paneIndex > 0) ? paneIndex : 0;
    const s = handle.api.addSeries(ctor, options || {}, pane);
    if (Array.isArray(data) && data.length > 0) s.setData(data);
    series.get(guid).set(seriesId, s);
}

export function setSeriesData(guid, seriesId, data) {
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (s) s.setData(Array.isArray(data) ? data : []);
}

// Pin the series' price-scale range to [minValue, maxValue] with zero
// margins. lightweight-charts' default autoscale adds top=0.2 / bottom=0.1
// margins, which would stretch a 0-100 oscillator pane to roughly
// -10..120 — far enough off that the 0/100 boundaries float inside the
// visible region instead of at the very edge. The autoscale info
// provider overrides this per series; once installed the pane shows
// exactly the requested range regardless of data outliers.
export function pinPriceScale(guid, seriesId, minValue, maxValue) {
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

export function updateSeries(guid, seriesId, bar) {
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (s) s.update(bar);
}

export function setMarkers(guid, seriesId, markers) {
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (!s) return;
    const arr = Array.isArray(markers) ? markers : [];
    const key = `${guid}|${seriesId}`;
    const lc = window.LightweightCharts;
    try {
        let primitive = seriesMarkers.get(key);
        if (primitive) {
            primitive.setMarkers(arr);
            return;
        }
        // No-op when first call carries no markers — don't materialise an
        // empty primitive on the candle series (creating a markers
        // primitive on the price series can interfere with hit-testing /
        // visibility on some chart configurations).
        if (arr.length === 0) return;
        // v5 path: createSeriesMarkers attaches a markers primitive to the
        // series and we cache the handle for future updates.
        if (lc && typeof lc.createSeriesMarkers === 'function') {
            primitive = lc.createSeriesMarkers(s, arr);
            seriesMarkers.set(key, primitive);
            return;
        }
        // Pre-v5 fallback: the series itself owned setMarkers.
        if (typeof s.setMarkers === 'function') s.setMarkers(arr);
    } catch (e) {
        // Don't propagate — a marker-side error must not be allowed to
        // tear down the surrounding chart. Surface it to the console for
        // diagnosis and leave the existing markers alone.
        console.error('lightweight-charts setMarkers failed', { count: arr.length, first: arr[0], error: e });
    }
}

// lightweight-charts v5's LineStyle is a numeric enum on the global
// LightweightCharts object (Solid=0, Dotted=1, Dashed=2, LargeDashed=3,
// SparseDotted=4). The C# side serializes its LineStyle as a string
// like "Dotted" / "Dashed" / "Solid"; createPriceLine ignores unknown
// string values and the line renders with width 0 (axis label still
// shows). Translate at the JS boundary so the C# helper stays string-
// typed and ergonomic.
function normalizeLineStyle(value) {
    if (typeof value === 'number') return value;
    const lc = window.LightweightCharts;
    const styles = lc && lc.LineStyle ? lc.LineStyle : { Solid: 0, Dotted: 1, Dashed: 2, LargeDashed: 3, SparseDotted: 4 };
    if (typeof value === 'string') return styles[value] ?? 0;
    return 0;
}

const priceLines = new Map(); // key: `${guid}|${seriesId}|${lineId}`
export function addPriceLine(guid, seriesId, lineId, options) {
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (!s) return;
    // Idempotent: remove any existing line with the same id before re-adding.
    // Without this, repeated renders (e.g. dynamic-load on pan) would stack
    // duplicate price lines on the chart.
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

export function removePriceLine(guid, seriesId, lineId) {
    const key = `${guid}|${seriesId}|${lineId}`;
    const line = priceLines.get(key);
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (s && line) {
        s.removePriceLine(line);
        priceLines.delete(key);
    }
}

// Phase 26 follow-up: per-bar overlay primitive map keyed by `${guid}|${key}`.
// Each entry: { primitive, anchor, view }. setLineOverBarPrimitive both creates
// the primitive on first call and swaps its data on subsequent calls.
const lineOverBars = new Map();

// Custom ISeriesPrimitive that renders an array of {time, value} points
// as free-standing horizontal segments anchored to each bar's x-coord.
// zOrder = 'top' so the tick paints above the candle body. Width comes
// from the timeScale's current barSpacing, scaled to the canvas's
// horizontal pixel ratio so it stays crisp on retina + auto-tracks zoom.
class LineOverBarPaneView {
    constructor() {
        this._coords = [];
        this._barSpacing = 6;
        this._color = '#ffffff';
        this._lineWidthPx = 2;
    }
    update(state) {
        this._series = state.series;
        this._chart = state.chart;
        this._points = state.points;
        this._color = state.color;
        this._lineWidthPx = state.lineWidthPx;
        this._barSpacing = state.chart.timeScale().options().barSpacing;
        const xToCoord = (t) => state.chart.timeScale().timeToCoordinate(t);
        const yToCoord = (p) => state.series.priceToCoordinate(p);
        this._coords = state.points.map(p => ({
            x: xToCoord(p.time),
            y: yToCoord(p.value),
        })).filter(c => c.x !== null && c.y !== null);
    }
    renderer() {
        const coords = this._coords;
        const barSpacing = this._barSpacing;
        const color = this._color;
        const lineWidthPx = this._lineWidthPx;
        return {
            draw(target) {
                target.useBitmapCoordinateSpace(scope => {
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
    zOrder() { return 'top'; }
}

class LineOverBarPrimitive {
    constructor(initial) {
        this._state = initial;
        this._view = new LineOverBarPaneView();
        this._view.update(initial);
    }
    attached(param) {
        this._state.series = param.series;
        this._state.chart = param.chart;
        this._view.update(this._state);
    }
    detached() { }
    setData(points, color, lineWidthPx) {
        this._state.points = points;
        if (color !== undefined) this._state.color = color;
        if (lineWidthPx !== undefined) this._state.lineWidthPx = lineWidthPx;
        this._view.update(this._state);
        if (this._state.series && typeof this._state.series.attachPrimitive === 'function') {
            // No explicit redraw API in v5 — primitive views recompute on
            // every paint; nudge the chart by applying a no-op option.
            this._state.chart.applyOptions({});
        }
    }
    updateAllViews() { this._view.update(this._state); }
    paneViews() { return [this._view]; }
}

export function setLineOverBarPrimitive(guid, anchorSeriesId, key, color, lineWidthPx, points) {
    const handle = charts.get(guid);
    const map = series.get(guid);
    const anchor = map ? map.get(anchorSeriesId) : null;
    if (!handle || !anchor) return;

    const mapKey = `${guid}|${key}`;
    let entry = lineOverBars.get(mapKey);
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

// Icon markers are a separate custom primitive from the built-in
// createSeriesMarkers layer. Keyed `${guid}|${key}` like lineOverBars:
// first call attaches, later calls swap the marker array via setData.
const iconMarkers = new Map();

// Renders Font Awesome glyphs anchored to bars. Anchor price per position:
// OHLC bars use high (aboveBar), low (belowBar) or mid (inBar); single-value
// series use `value`. Markers sharing a (time, position) stack away from the
// bar so they don't overlap. Coordinates recompute every paint so glyphs
// track zoom/pan, matching LineOverBarPaneView.
class IconMarkerPaneView {
    constructor() {
        this._items = [];
    }
    update(state) {
        this._series = state.series;
        this._chart = state.chart;
        const ts = state.chart.timeScale();
        const priceMap = new Map();
        const data = typeof state.series.data === 'function' ? state.series.data() : [];
        for (const bar of data) priceMap.set(bar.time, bar);

        const anchorPrice = (bar, position) => {
            if (bar == null) return null;
            if (typeof bar.value === 'number') return bar.value;
            if (position === 'aboveBar') return bar.high;
            if (position === 'belowBar') return bar.low;
            return (bar.high + bar.low) / 2;
        };

        const stackCounters = new Map();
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
    renderer() {
        const items = this._items;
        return {
            draw(target) {
                target.useBitmapCoordinateSpace(scope => {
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
    zOrder() { return 'top'; }
}

class IconMarkerPrimitive {
    constructor(initial) {
        this._state = initial;
        this._view = new IconMarkerPaneView();
        this._view.update(initial);
    }
    attached(param) {
        this._state.series = param.series;
        this._state.chart = param.chart;
        this._view.update(this._state);
    }
    detached() { }
    setData(markers) {
        this._state.markers = markers || [];
        this._view.update(this._state);
        if (this._state.chart && typeof this._state.chart.applyOptions === 'function') {
            // No explicit redraw API in v5 — nudge a repaint with a no-op option.
            this._state.chart.applyOptions({});
        }
    }
    updateAllViews() { this._view.update(this._state); }
    paneViews() { return [this._view]; }
}

export async function setIconMarkersPrimitive(guid, anchorSeriesId, key, markers) {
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

export function removeSeries(guid, seriesId) {
    const handle = charts.get(guid);
    const map = series.get(guid);
    const s = map ? map.get(seriesId) : null;
    if (handle && s) {
        handle.api.removeSeries(s);
        map.delete(seriesId);
        seriesMarkers.delete(`${guid}|${seriesId}`);
        for (const key of [...iconMarkers.keys()]) {
            if (iconMarkers.get(key).anchorSeriesId === seriesId && key.startsWith(`${guid}|`)) {
                iconMarkers.delete(key);
            }
        }
    }
}

export function subscribe(guid, eventName, dotnetRef, subscriptionId) {
    const handle = charts.get(guid);
    if (!handle) return;
    dotnetRefs.set(`${guid}|${subscriptionId}`, dotnetRef);
    const handler = (param) => {
        try {
            dotnetRef.invokeMethodAsync('OnChartEvent', eventName, serialise(param));
        } catch (e) {
            console.error('chart event dispatch failed', e);
        }
    };
    let unsub = null;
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
    subscriptions.get(guid).set(subscriptionId, unsub);
}

export function unsubscribe(guid, subscriptionId) {
    const map = subscriptions.get(guid);
    const unsub = map ? map.get(subscriptionId) : null;
    if (unsub) {
        try { unsub(); } catch (_) { /* swallow */ }
        map.delete(subscriptionId);
    }
    dotnetRefs.delete(`${guid}|${subscriptionId}`);
}

export function takeScreenshot(guid) {
    const handle = charts.get(guid);
    if (!handle) return null;
    const canvas = handle.api.takeScreenshot();
    return canvas ? canvas.toDataURL('image/png') : null;
}

export function disposeChart(guid) {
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

function serialise(param) {
    if (!param) return null;
    // visibleLogicalRangeChanged / visibleTimeRangeChanged deliver a
    // {from, to} range — not a crosshair-style param. Pass those fields
    // through so the .NET side can decode them. Crosshair events keep the
    // existing time/point/logical/seriesData payload.
    if (typeof param.from !== 'undefined' || typeof param.to !== 'undefined') {
        return {
            from: param.from ?? null,
            to: param.to ?? null,
        };
    }
    const out = { time: param.time ?? null };
    if (param.point) out.point = { x: param.point.x, y: param.point.y };
    if (param.logical !== undefined) out.logical = param.logical;
    if (param.seriesData && typeof param.seriesData.forEach === 'function') {
        out.seriesData = [];
        param.seriesData.forEach((value, key) => {
            out.seriesData.push({ id: key.options ? key.options().title : null, value });
        });
    }
    return out;
}

// Test hook: returns the count of live charts. Lets BUnit assertions verify
// dispose() actually drops state without reaching into private maps.
export function _liveChartCount() { return charts.size; }
export function _liveSubscriptionCount(guid) {
    const map = subscriptions.get(guid);
    return map ? map.size : 0;
}
