/**
 * Shared shapes for the hand-written architecture diagrams.
 * Coordinates are SVG user units; each diagram declares its own viewBox.
 */

export type Point = readonly [number, number];

export type BoxKind =
  /** A component: paper fill, ink outline. */
  | 'node'
  /** The one component the diagram is about (accent outline, tinted fill). */
  | 'key'
  /** A boundary that holds other boxes (accent outline, title top-left). */
  | 'group'
  /** A privilege band: tinted ground, no outline, title top-left. */
  | 'band'
  /** A small labelled part inside a group. */
  | 'chip';

export interface Box {
  kind: BoxKind;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  /** Secondary line(s) under the title. */
  sub?: string | readonly string[];
  /** Chips only: draw the (single) sub on the title's baseline, this far from the box's left edge. */
  inlineSub?: number;
}

export type EdgeEnd =
  /** Arrowhead at the last point. */
  | 'arrow'
  /** Perpendicular bar at the last point: "cannot reach". */
  | 'block'
  | 'none';

export interface Edge {
  points: readonly Point[];
  end?: EdgeEnd;
  /** Also put an arrowhead at the first point. */
  start?: boolean;
  /** Dashed: the far side is replaceable. */
  dashed?: boolean;
  accent?: boolean;
  label?: { text: string; x: number; y: number; anchor?: 'start' | 'middle' | 'end' };
}

export interface DiagramSpec {
  width: number;
  height: number;
  boxes: readonly Box[];
  edges: readonly Edge[];
}

export const pathOf = (pts: readonly Point[]) =>
  pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');

/** Unit direction of the segment from a to b. */
const dir = (a: Point, b: Point): Point => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
};

/** Closed triangle at `tip`, pointing along a→tip. */
export function arrowHead(from: Point, tip: Point, size = 9): string {
  const [ux, uy] = dir(from, tip);
  const bx = tip[0] - ux * size;
  const by = tip[1] - uy * size;
  const half = size * 0.55;
  const p = (x: number, y: number) => `${+x.toFixed(2)} ${+y.toFixed(2)}`;
  return `M${p(tip[0], tip[1])} L${p(bx - uy * half, by + ux * half)} L${p(bx + uy * half, by - ux * half)} Z`;
}

/** Bar across the line at `tip`. */
export function blockBar(from: Point, tip: Point, size = 9): string {
  const [ux, uy] = dir(from, tip);
  const p = (x: number, y: number) => `${+x.toFixed(2)} ${+y.toFixed(2)}`;
  return `M${p(tip[0] - uy * size, tip[1] + ux * size)} L${p(tip[0] + uy * size, tip[1] - ux * size)}`;
}

/** Pull the end of a line back so it stops at the base of its arrowhead. */
export function trimEnd(pts: readonly Point[], by: number): Point[] {
  const out = pts.slice() as Point[];
  const n = out.length;
  const [ux, uy] = dir(out[n - 2], out[n - 1]);
  out[n - 1] = [out[n - 1][0] - ux * by, out[n - 1][1] - uy * by];
  return out;
}
