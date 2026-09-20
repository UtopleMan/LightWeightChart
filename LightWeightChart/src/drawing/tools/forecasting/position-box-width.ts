/**
 * Width of a long/short position box in pixels.
 *
 * The box spans from the entry anchor to whichever of the stop/target anchors sits furthest to the
 * right, so a position placed with its exits on the bar it closed on covers the hold. Anchors that
 * share a bar — the first click of an interactive placement, or a round trip opened and closed on
 * one bar — leave nothing to span, so the box falls back to its historical fixed width.
 */
export const DEFAULT_POSITION_BOX_WIDTH = 200;

const MIN_SPAN = 4;

export function positionBoxWidth(entryX: number, stopX: number, targetX: number): number {
  const span = Math.max(stopX, targetX) - entryX;
  return span >= MIN_SPAN ? span : DEFAULT_POSITION_BOX_WIDTH;
}
