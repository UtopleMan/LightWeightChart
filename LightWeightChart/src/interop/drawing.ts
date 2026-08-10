// Drawing interop: wires the copied DrawingManager to a chart for interactive
// (user-drawn) annotations and exposes create/select/delete/clear + JSON
// export/import to C#. The DrawingManager itself only owns selection, anchor
// dragging, events and serialization — click-to-place of NEW drawings is
// app-side (this module ports that placement loop from the library's demo).

import { DrawingManager } from '../drawing/core/drawing-manager';
import { getToolRegistry } from '../drawing/registry/tool-registry';
import { _getChartHandle, _getSeries, _onDispose, pruneNull } from './interop';

const PREVIEW_ID = '__preview__';

const DEFAULT_STYLE: any = {
    lineColor: '#2962FF',
    lineWidth: 2,
    fillColor: 'rgba(41, 98, 255, 0.15)',
    fillOpacity: 0.15,
};

const managers = new Map<string, any>();

function forwardEvent(state: any, ev: any): void {
    // Preview drawings live only in the browser during placement — never surface
    // them to C#.
    if (ev.drawing && ev.drawing.id === PREVIEW_ID) return;
    const serialized = ev.drawing && typeof ev.drawing.toJSON === 'function' ? ev.drawing.toJSON() : null;
    if (serialized) {
        const text = getDrawingText(ev.drawing);
        if (text != null) serialized.text = text;
    }
    const drawingId = ev.drawingId ?? (ev.drawing ? ev.drawing.id : null);
    if (drawingId === PREVIEW_ID) return;
    try {
        state.dotnetRef.invokeMethodAsync('OnDrawingEvent', ev.type, {
            type: ev.type,
            drawingId,
            drawing: serialized,
        });
    } catch (e) {
        console.error('drawing event dispatch failed', e);
    }
}

// Text-bearing tools keep their text inside the drawing instance, not in the
// library's SerializedDrawing. Duck-type the accessor so any text tool round-trips
// (getText / getLabel / getNote, and getRows for Table) without hard-coding types.
function getDrawingText(d: any): string | null {
    if (!d) return null;
    if (typeof d.getRows === 'function') return d.getRows().map((r: any[]) => r.join('\t')).join('\n');
    if (typeof d.getText === 'function') return d.getText();
    if (typeof d.getLabel === 'function') return d.getLabel();
    if (typeof d.getNote === 'function') return d.getNote();
    return null;
}

function setDrawingText(d: any, text: any): void {
    if (!d || text == null) return;
    if (typeof d.setRows === 'function') { d.setRows(String(text).split('\n').map((l: string) => l.split('\t'))); return; }
    if (typeof d.setText === 'function') { d.setText(text); return; }
    if (typeof d.setLabel === 'function') { d.setLabel(text); return; }
    if (typeof d.setNote === 'function') { d.setNote(text); return; }
}

function anchorFromEvent(state: any, event: MouseEvent): any {
    const rect = state.container.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const time = state.chart.timeScale().coordinateToTime(x);
    const price = state.series.coordinateToPrice(y);
    if (time === null || price === null) return null;
    return { time, price };
}

// lightweight-charts v5 has no explicit "redraw primitives" API. Drawings repaint
// automatically while the mouse moves over the chart, but programmatic changes
// (final click placement, load, delete, clear) leave the canvas stale until the
// next interaction — so nudge a repaint with a no-op applyOptions, matching the
// LineOverBar / IconMarker primitives.
function nudge(state: any): void {
    try { state.chart.applyOptions({}); } catch (_) { /* swallow */ }
}

function removePreview(state: any): void {
    if (state.previewDrawing) {
        try { state.manager.removeDrawing(PREVIEW_ID); } catch (_) { /* swallow */ }
        state.previewDrawing = null;
    }
}

function updatePreview(state: any, mouseAnchor: any): void {
    const previewAnchors = [...state.pendingAnchors];
    while (previewAnchors.length < state.requiredAnchors) previewAnchors.push({ ...mouseAnchor });
    removePreview(state);
    const registry = getToolRegistry();
    state.previewDrawing = registry.createDrawing(state.activeTool, PREVIEW_ID, previewAnchors, state.style);
    if (state.previewDrawing) state.manager.addDrawing(state.previewDrawing);
}

function onClick(state: any, event: MouseEvent): void {
    if (!state.activeTool) return;
    const anchor = anchorFromEvent(state, event);
    if (!anchor) return;
    state.pendingAnchors.push(anchor);
    if (state.pendingAnchors.length >= state.requiredAnchors) {
        removePreview(state);
        const id = `d-${++state.idCounter}`;
        const registry = getToolRegistry();
        const drawing = registry.createDrawing(state.activeTool, id, [...state.pendingAnchors], state.style);
        state.pendingAnchors = [];
        if (drawing) {
            state.manager.addDrawing(drawing);
            state.manager.selectDrawing(id);
            nudge(state);
        }
    } else {
        updatePreview(state, anchor);
    }
}

function onMouseMove(state: any, event: MouseEvent): void {
    if (!state.activeTool || state.pendingAnchors.length === 0) return;
    const anchor = anchorFromEvent(state, event);
    if (!anchor) return;
    const updateIndex = state.pendingAnchors.length;
    if (state.previewDrawing && updateIndex < state.requiredAnchors) {
        state.previewDrawing.updateAnchor(updateIndex, anchor);
    } else {
        updatePreview(state, anchor);
    }
}

function onKeyDown(state: any, event: KeyboardEvent): void {
    if (event.key === 'Escape') {
        removePreview(state);
        state.pendingAnchors = [];
    }
}

export function enableDrawing(guid: string, anchorSeriesId: string, dotnetRef: any): void {
    const handle = _getChartHandle(guid);
    const anchor = _getSeries(guid, anchorSeriesId);
    if (!handle || !anchor) return;
    if (managers.has(guid)) disableDrawing(guid);

    const manager = new DrawingManager();
    manager.attach(handle.api, anchor, handle.container);

    const state: any = {
        manager,
        chart: handle.api,
        series: anchor,
        container: handle.container,
        dotnetRef,
        anchorSeriesId,
        activeTool: null,
        requiredAnchors: 2,
        pendingAnchors: [],
        style: DEFAULT_STYLE,
        idCounter: 0,
        previewDrawing: null,
        unsubs: [] as Array<() => void>,
    };

    state.clickHandler = (e: MouseEvent) => onClick(state, e);
    state.moveHandler = (e: MouseEvent) => onMouseMove(state, e);
    state.keyHandler = (e: KeyboardEvent) => onKeyDown(state, e);
    handle.container.addEventListener('click', state.clickHandler);
    handle.container.addEventListener('mousemove', state.moveHandler);
    document.addEventListener('keydown', state.keyHandler);

    for (const type of ['drawing:added', 'drawing:removed', 'drawing:updated', 'drawing:selected', 'drawing:deselected', 'drawing:cleared']) {
        state.unsubs.push(manager.on(type as any, (ev: any) => forwardEvent(state, ev)));
    }

    managers.set(guid, state);
}

export function disableDrawing(guid: string): void {
    const state = managers.get(guid);
    if (!state) return;
    removePreview(state);
    state.container.removeEventListener('click', state.clickHandler);
    state.container.removeEventListener('mousemove', state.moveHandler);
    document.removeEventListener('keydown', state.keyHandler);
    for (const unsub of state.unsubs) { try { unsub(); } catch (_) { /* swallow */ } }
    try { state.manager.detach(); } catch (_) { /* swallow */ }
    managers.delete(guid);
}

export function setActiveTool(guid: string, toolType: string, style: any): void {
    const state = managers.get(guid);
    if (!state) return;
    const def = getToolRegistry().get(toolType);
    removePreview(state);
    state.activeTool = toolType;
    state.requiredAnchors = def ? def.requiredAnchors : 2;
    state.style = style ? { ...DEFAULT_STYLE, ...pruneNull(style) } : DEFAULT_STYLE;
    state.pendingAnchors = [];
    state.manager.setActiveTool(toolType);
}

export function clearActiveTool(guid: string): void {
    const state = managers.get(guid);
    if (!state) return;
    removePreview(state);
    state.activeTool = null;
    state.pendingAnchors = [];
    state.manager.setActiveTool(null);
}

export function deleteSelectedDrawing(guid: string): void {
    const state = managers.get(guid);
    if (!state) return;
    const selected = state.manager.getSelectedDrawing();
    if (selected) { state.manager.removeDrawing(selected.id); nudge(state); }
}

export function clearDrawings(guid: string): void {
    const state = managers.get(guid);
    if (!state) return;
    removePreview(state);
    state.manager.clearAll();
    nudge(state);
}

export function getDrawings(guid: string): any[] {
    const state = managers.get(guid);
    if (!state) return [];
    return state.manager.getAllDrawings()
        .filter((d: any) => d.id !== PREVIEW_ID)
        .map((d: any) => {
            const json = d.toJSON();
            const text = getDrawingText(d);
            if (text != null) json.text = text;
            return json;
        });
}

// Build a drawing instance from a serialized wire object. Ensures a unique id
// (the manager rejects null/duplicate ids) and passes undefined for absent
// style/options so the tool constructors' parameter defaults apply (several
// destructure options and throw on an explicit null).
function createFromWire(state: any, data: any): any {
    const id = (data && data.id) ? data.id : `d-${++state.idCounter}`;
    const style = pruneNull(data.style) ?? undefined;
    const options = pruneNull(data.options) ?? undefined;
    const drawing = getToolRegistry().createDrawing(data.type, id, data.anchors, style, options);
    if (drawing && data.text != null) setDrawingText(drawing, data.text);
    return drawing;
}

export function loadDrawings(guid: string, serialized: any[]): void {
    const state = managers.get(guid);
    if (!state) return;
    removePreview(state);
    state.manager.clearAll();
    state.manager.importDrawings(serialized || [], (_type: string, data: any) => {
        try {
            return createFromWire(state, data);
        } catch (e) {
            console.error('createDrawing failed for', data && data.type, e);
            return null;
        }
    });
    nudge(state);
}

export function addDrawing(guid: string, serialized: any): string | null {
    const state = managers.get(guid);
    if (!state) return null;
    try {
        const drawing = createFromWire(state, serialized);
        if (!drawing) return null;
        state.manager.addDrawing(drawing);
        nudge(state);
        return drawing.id;
    } catch (e) {
        console.error('addDrawing failed for', serialized && serialized.type, e);
        return null;
    }
}

export function updateDrawing(guid: string, id: string, serialized: any): void {
    const state = managers.get(guid);
    if (!state || !id) return;
    if (state.manager.getDrawing(id)) state.manager.removeDrawing(id);
    try {
        const drawing = createFromWire(state, { ...serialized, id });
        if (drawing) state.manager.addDrawing(drawing);
        nudge(state);
    } catch (e) {
        console.error('updateDrawing failed for', serialized && serialized.type, e);
    }
}

export function removeDrawing(guid: string, id: string): void {
    const state = managers.get(guid);
    if (!state) return;
    state.manager.removeDrawing(id);
    nudge(state);
}

_onDispose(disableDrawing);
