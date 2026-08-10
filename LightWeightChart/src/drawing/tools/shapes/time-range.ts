import type { IPrimitivePaneView } from 'lightweight-charts';

import { Drawing } from '../../core/drawing';
import type { Anchor, Point, Viewport, DrawingStyle, DrawingOptions, IDrawing } from '../../core/types';
import type { Geometry } from '../../core/geometry';
import { TimeRangePaneView } from './time-range-pane-view';

/**
 * TimeRange - a full-height background band between two times (TradingView
 * premarket / session shading style). Two anchors; only their time component is
 * used, the band always spans the full pane height. Painted behind the series.
 */
export class TimeRange extends Drawing {
  readonly type = 'time-range';

  protected static readonly REQUIRED_ANCHORS = 2;

  isValid(): boolean {
    return this._anchors.length >= TimeRange.REQUIRED_ANCHORS;
  }

  paneViews(): IPrimitivePaneView[] {
    return [new TimeRangePaneView(this)];
  }

  // Clamped pixel x-range of the band, or null when off-screen / zero-width.
  // Clamps to the viewport so a band with an edge scrolled off still fills the
  // visible portion.
  getXRange(viewport: Viewport): { x1: number; x2: number } | null {
    if (!this.isValid()) return null;
    const t1 = Math.min(this._anchors[0].time as number, this._anchors[1].time as number);
    const t2 = Math.max(this._anchors[0].time as number, this._anchors[1].time as number);
    const width = viewport.width;
    const visible = this._chart ? this._chart.timeScale().getVisibleRange() : null;

    let x1: number | null = viewport.timeScale.timeToCoordinate(t1 as any);
    let x2: number | null = viewport.timeScale.timeToCoordinate(t2 as any);
    if (x1 === null) {
      if (!visible) return null;
      x1 = t1 >= (visible.to as number) ? width : 0;
    }
    if (x2 === null) {
      if (!visible) return null;
      x2 = t2 <= (visible.from as number) ? 0 : width;
    }
    const a = Math.min(x1, x2);
    const b = Math.max(x1, x2);
    if (b - a < 0.5) return null;
    return { x1: a, x2: b };
  }

  testHit(point: Point, viewport: Viewport): boolean {
    const range = this.getXRange(viewport);
    if (!range) return false;
    return point.x >= range.x1 && point.x <= range.x2;
  }

  computeGeometry(_viewport: Viewport): Geometry[] {
    return [];
  }

  clone(newId: string): IDrawing {
    return new TimeRange(newId, [...this._anchors], { ...this._style }, { ...this._options });
  }

  static create(
    id: string,
    start: Anchor,
    end: Anchor,
    style?: Partial<DrawingStyle>,
    options?: Partial<DrawingOptions>
  ): TimeRange {
    return new TimeRange(id, [start, end], style, options);
  }
}
