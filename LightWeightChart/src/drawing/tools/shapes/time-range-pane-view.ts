import type { IPrimitivePaneView, IPrimitivePaneRenderer } from 'lightweight-charts';
import type { CanvasRenderingTarget2D, BitmapCoordinatesRenderingScope } from 'fancy-canvas';

import type { TimeRange } from './time-range';
import { drawControlPoints } from '../../rendering/canvas-utils';

export class TimeRangePaneView implements IPrimitivePaneView {
  private _renderer: TimeRangePaneRenderer;

  constructor(drawing: TimeRange) {
    this._renderer = new TimeRangePaneRenderer(drawing);
  }

  // Behind the series data — this is a background band.
  zOrder(): 'bottom' | 'normal' | 'top' {
    return 'bottom';
  }

  renderer(): IPrimitivePaneRenderer {
    return this._renderer;
  }
}

class TimeRangePaneRenderer implements IPrimitivePaneRenderer {
  private _drawing: TimeRange;

  constructor(drawing: TimeRange) {
    this._drawing = drawing;
  }

  draw(target: CanvasRenderingTarget2D): void {
    target.useBitmapCoordinateSpace((scope: BitmapCoordinatesRenderingScope) => {
      this.drawImpl(scope);
    });
  }

  private drawImpl(scope: BitmapCoordinatesRenderingScope): void {
    if (!this._drawing.options.visible || !this._drawing.isValid()) return;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    const range = this._drawing.getXRange(viewport);
    if (!range) return;

    const { context: ctx, horizontalPixelRatio: hr, bitmapSize } = scope;
    const style = this._drawing.style;
    const height = bitmapSize.height;
    const x1 = range.x1 * hr;
    const bandWidth = (range.x2 - range.x1) * hr;

    // Fill the full-height band.
    ctx.fillStyle = style.fillColor || style.lineColor + '22';
    ctx.fillRect(x1, 0, bandWidth, height);

    // Vertical edges.
    ctx.strokeStyle = style.lineColor;
    ctx.lineWidth = Math.max(1, style.lineWidth * hr);
    ctx.beginPath();
    ctx.moveTo(x1, 0);
    ctx.lineTo(x1, height);
    ctx.moveTo(x1 + bandWidth, 0);
    ctx.lineTo(x1 + bandWidth, height);
    ctx.stroke();

    // Anchor handles when selected/editing.
    const state = this._drawing.state;
    if (state === 'selected' || state === 'editing') {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, hr);
    }
  }
}
