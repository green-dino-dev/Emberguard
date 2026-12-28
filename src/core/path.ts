import { TILE } from './constants';

export interface Pt {
  x: number;
  y: number;
}
export interface PathSeg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  len: number;
  start: number;
}
export interface PathInfo {
  pts: Pt[];
  segs: PathSeg[];
  length: number;
}

/** convert tile coordinate to pixel center */
export const tileToPx = (t: number) => t * TILE + TILE / 2;

export function buildPath(tilePts: [number, number][]): PathInfo {
  const pts: Pt[] = tilePts.map(([tx, ty]) => ({ x: tileToPx(tx), y: tileToPx(ty) }));
  const segs: PathSeg[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    segs.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, len, start: total });
    total += len;
  }
  return { pts, segs, length: total };
}

export function pointAt(path: PathInfo, dist: number): { x: number; y: number; angle: number } {
  if (path.segs.length === 0) return { x: 0, y: 0, angle: 0 };
  const d = Math.max(0, Math.min(path.length, dist));
  let seg = path.segs[path.segs.length - 1];
  for (const s of path.segs) {
    if (d <= s.start + s.len) {
      seg = s;
      break;
    }
  }
  const t = seg.len > 0 ? (d - seg.start) / seg.len : 0;
  return {
    x: seg.x1 + (seg.x2 - seg.x1) * t,
    y: seg.y1 + (seg.y2 - seg.y1) * t,
    angle: Math.atan2(seg.y2 - seg.y1, seg.x2 - seg.x1),
  };
}

export function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): { dist: number; x: number; y: number; t: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  let t = l2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  const x = x1 + dx * t;
  const y = y1 + dy * t;
  return { dist: Math.hypot(px - x, py - y), x, y, t };
}

export function nearestPointOnPath(path: PathInfo, px: number, py: number): { x: number; y: number; dist: number; along: number; segIndex: number } {
  let best = { x: 0, y: 0, dist: Infinity, along: 0, segIndex: 0 };
  path.segs.forEach((s, i) => {
    const r = distToSegment(px, py, s.x1, s.y1, s.x2, s.y2);
    if (r.dist < best.dist) best = { x: r.x, y: r.y, dist: r.dist, along: s.start + s.len * r.t, segIndex: i };
  });
  return best;
}

export function distToPath(path: PathInfo, px: number, py: number): number {
  let best = Infinity;
  for (const s of path.segs) {
    const d = distToSegment(px, py, s.x1, s.y1, s.x2, s.y2).dist;
    if (d < best) best = d;
  }
  return best;
}

export function distPointSeg(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  return distToSegment(px, py, ax, ay, bx, by).dist;
}
