import { buildPath, nearestPointOnPath, tileToPx, type PathInfo } from '../core/path';
import type { Difficulty, LevelDef, TowerId } from '../core/types';
import { Battle } from '../game/battle';
import { LEVEL_MAP, LEVELS } from '../data/waves';
import { AutoPlayer, runSimulation, type PlanGoal, type PlanStep, type SimPlan } from './autoPlayer';

const pathCache = new Map<string, PathInfo[]>();
export function levelPaths(level: LevelDef): PathInfo[] {
  let p = pathCache.get(level.id);
  if (!p) {
    p = level.map.paths.map((mp) => buildPath(mp.pts));
    pathCache.set(level.id, p);
  }
  return p;
}

/** total path length (px) that lies within `radius` of a spot */
export function spotCoverage(level: LevelDef, spotIdx: number, radius = 112): number {
  const [tx, ty] = level.map.spots[spotIdx];
  const x = tileToPx(tx);
  const y = tileToPx(ty);
  let total = 0;
  for (const p of levelPaths(level)) {
    for (let d = 0; d < p.length; d += 8) {
      const at = pointAtCached(p, d);
      if (Math.hypot(at.x - x, at.y - y) <= radius) total += 8;
    }
  }
  return total;
}

function pointAtCached(path: PathInfo, dist: number): { x: number; y: number } {
  // local lightweight sampler (avoids importing pointAt twice)
  let acc = 0;
  for (const s of path.segs) {
    if (dist <= acc + s.len) {
      const t = s.len > 0 ? (dist - acc) / s.len : 0;
      return { x: s.x1 + (s.x2 - s.x1) * t, y: s.y1 + (s.y2 - s.y1) * t };
    }
    acc += s.len;
  }
  return { x: 0, y: 0 };
}

/** how far along the map the nearest path point of a spot lies (0 = spawn, 1 = exit) */
export function spotCentrality(level: LevelDef, spotIdx: number): number {
  const [tx, ty] = level.map.spots[spotIdx];
  const x = tileToPx(tx);
  const y = tileToPx(ty);
  let best = { dist: Infinity, frac: 0.5 };
  for (const p of levelPaths(level)) {
    const r = nearestPointOnPath(p, x, y);
    if (r.dist < best.dist) best = { dist: r.dist, frac: r.along / p.length };
  }
  return best.frac;
}

/**
 * Greedy maximum-coverage selection: repeatedly pick the spot that covers the
 * largest amount of path not yet covered. Produces a spatially spread defence
 * covering every route segment (including both exits and both spawn lanes).
 */
export function rankedSpots(level: LevelDef, count: number, radius = 110): number[] {
  const samples: { x: number; y: number; w: number }[] = [];
  for (const p of levelPaths(level)) {
    for (let d = 0; d <= p.length; d += 10) {
      const a = pointAtCached(p, d);
      const frac = d / p.length;
      // late-route segments weigh more: an uncovered exit loses lives immediately
      samples.push({ x: a.x, y: a.y, w: 0.5 + 2.5 * frac * frac + (frac >= 0.7 ? 5 : 0) });
    }
  }
  const spots = level.map.spots.map(([tx, ty]) => ({ x: tileToPx(tx), y: tileToPx(ty) }));
  const covered = new Uint8Array(samples.length);
  const selected: number[] = [];
  while (selected.length < count && selected.length < spots.length) {
    let best = -1;
    let bestScore = -1;
    for (let i = 0; i < spots.length; i++) {
      if (selected.includes(i)) continue;
      let score = 0;
      for (let s = 0; s < samples.length; s++) {
        if (covered[s]) continue;
        if (Math.hypot(samples[s].x - spots[i].x, samples[s].y - spots[i].y) <= radius) score += samples[s].w;
      }
      // tiny bonus so central positions win ties (easier to intercept mid-route)
      const tie = 1 - Math.abs(spotCentrality(level, i) - 0.5);
      const total = score + tie * 0.3;
      if (total > bestScore) {
        bestScore = total;
        best = i;
      }
    }
    if (best < 0) break;
    selected.push(best);
    for (let s = 0; s < samples.length; s++) {
      if (Math.hypot(samples[s].x - spots[best].x, samples[s].y - spots[best].y) <= radius) covered[s] = 1;
    }
  }
  return selected;
}

const RANGED_ROLES: { tower: TowerId; goal: PlanGoal }[] = [
  { tower: 'archer', goal: 'specA' },
  { tower: 'mage', goal: 'specA' },
  { tower: 'archer', goal: 'specB' },
  { tower: 'artillery', goal: 'specA' },
  { tower: 'mage', goal: 'specB' },
  { tower: 'artillery', goal: 'specB' },
  { tower: 'archer', goal: 'specA' },
  { tower: 'mage', goal: 'specA' },
  { tower: 'artillery', goal: 'specA' },
  { tower: 'archer', goal: 'specB' },
  { tower: 'mage', goal: 'specB' },
];

/** greedy-coverage, role-diverse plan: the "intended" way to play the map */
export function balancedPlan(level: LevelDef, count = 8): SimPlan {
  const chosen = rankedSpots(level, count, 110);
  const steps: PlanStep[] = [];
  let roleIdx = 0;
  chosen.forEach((spot, i) => {
    if (i === 1) {
      steps.push({ spot, tower: 'barracks', goal: 'specA' });
    } else if (i === 6) {
      steps.push({ spot, tower: 'barracks', goal: 'specB' });
    } else {
      const r = RANGED_ROLES[roleIdx % RANGED_ROLES.length];
      steps.push({ spot, tower: r.tower, goal: r.goal });
      roleIdx++;
    }
  });
  return { name: 'balanced', steps };
}

/** all-in on a single tower type — used to prove no single strategy solves every map */
export function monoPlan(level: LevelDef, tower: TowerId, count = 9): SimPlan {
  const ranked = rankedSpots(level, count, 108);
  return {
    name: `mono-${tower}`,
    steps: ranked.map((spot, i) => ({
      spot,
      tower,
      goal: (i % 2 === 0 ? 'specA' : 'specB') as PlanGoal,
    })),
    useHero: true,
    useSkills: true,
  };
}

/** start a battle with given plan and run it to completion */
export function simulate(
  levelId: string,
  difficulty: Difficulty,
  plan: SimPlan,
  opts: { tech?: Record<string, number>; heroLevel?: number; maxSeconds?: number; extraGold?: number } = {},
) {
  const level = LEVEL_MAP[levelId];
  const battle = new Battle({
    level,
    difficulty,
    tech: opts.tech ?? {},
    heroMeta: { level: opts.heroLevel ?? 1, xp: 0 },
    extraGold: opts.extraGold,
  });
  const res = runSimulation(battle, plan, opts.maxSeconds ?? 1600, 1 / 30);
  return { level, ...res };
}

export { LEVELS, LEVEL_MAP, AutoPlayer, runSimulation };
