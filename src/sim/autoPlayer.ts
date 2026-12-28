import { WORLD_H, WORLD_W } from '../core/constants';
import { pointAt } from '../core/path';
import type { TowerId } from '../core/types';
import { TOWER_MAP } from '../data/towers';
import type { Battle } from '../game/battle';

export type PlanGoal = 'l1' | 'l2' | 'l3' | 'l4' | 'specA' | 'specB';

export interface PlanStep {
  spot: number;
  tower: TowerId;
  goal?: PlanGoal;
}

export interface SimPlan {
  name: string;
  steps: PlanStep[];
  /** whether the auto player uses active skills / hero micro */
  useSkills?: boolean;
  useHero?: boolean;
}

const GOAL_TIER: Record<PlanGoal, number> = { l1: 1, l2: 2, l3: 3, l4: 4, specA: 5, specB: 5 };

interface Action {
  kind: 'build' | 'upgrade' | 'spec';
  step: PlanStep;
  tier: number;
  specId?: string;
}

/**
 * Human-like spending schedule: open with 3 towers, upgrade them, then grow
 * the defence in small batches while keeping upgrades up to date, and finally
 * specialize. If the plan marks a goal that we cannot afford to upgrade to,
 * the action is skipped at that point.
 */
function expandPlan(plan: SimPlan): Action[] {
  const steps = plan.steps;
  const n = steps.length;
  const actions: Action[] = [];
  const pushed = new Set<string>();
  const pushUp = (i: number, tier: number) => {
    const step = steps[i];
    const goal = step.goal ?? 'specA';
    if (GOAL_TIER[goal] < tier) return;
    const specId = tier === 5 ? TOWER_MAP[step.tower].specs[goal === 'specB' ? 1 : 0].id : undefined;
    const key = `${i}:${tier}`;
    if (pushed.has(key)) return;
    pushed.add(key);
    actions.push({ kind: tier === 5 ? 'spec' : 'upgrade', step, tier, specId });
  };
  const pushUpRange = (hi: number, toTier: number) => {
    for (let t = 2; t <= toTier; t++) {
      for (let i = 0; i < Math.min(hi, n); i++) pushUp(i, t);
    }
  };
  const pushBuild = (from: number, to: number) => {
    for (let i = from; i < Math.min(to, n); i++) actions.push({ kind: 'build', step: steps[i], tier: 1 });
  };
  // opening: 3 towers
  pushBuild(0, 3);
  pushUpRange(3, 2);
  // second wave of expansion: +2 towers, then push to L3
  pushBuild(3, 5);
  pushUpRange(5, 3);
  // third wave: +2 towers, then push to L4
  pushBuild(5, 7);
  pushUpRange(7, 4);
  // remaining towers, then finish L4 for all
  pushBuild(7, n);
  pushUpRange(n, 4);
  // specializations
  for (let i = 0; i < n; i++) pushUp(i, 5);
  return actions;
}

/**
 * Deterministic scripted player used by balance simulations and e2e fast-forward.
 * Mirrors what a competent human does: follow a build order, micro hero & skills.
 */
export class AutoPlayer {
  battle: Battle;
  plan: SimPlan;
  private actions: Action[];
  private actionIdx = 0;
  private thinkTimer = 0;
  private heroTimer = 0;
  private meteorTimer = 0;
  private guardianTimer = 0;
  private waveTimer = 0;
  private waveEarlyDelay = 1.2;

  constructor(battle: Battle, plan: SimPlan) {
    this.battle = battle;
    this.plan = plan;
    this.actions = expandPlan(plan);
  }

  /** advance the player's decision making; call once per simulation step */
  step(dt: number): void {
    const b = this.battle;
    if (b.phase === 'victory' || b.phase === 'defeat') return;
    this.thinkTimer -= dt;
    if (this.thinkTimer <= 0) {
      this.thinkTimer = 0.2;
      this.manageBuild();
      this.manageHeroMovement();
      if (this.plan.useSkills !== false) this.manageSkills(dt);
      this.manageWave();
    }
  }

  private manageBuild(): void {
    const b = this.battle;
    let guard = 0;
    while (this.actionIdx < this.actions.length && guard++ < 4) {
      const a = this.actions[this.actionIdx];
      const spot = b.spots[a.step.spot];
      if (!spot) {
        this.actionIdx++;
        continue;
      }
      const tower = spot.towerId ? b.getTower(spot.towerId) : undefined;
      if (a.kind === 'build') {
        if (tower) {
          // spot already occupied: if same tower continue, otherwise skip this step
          this.actionIdx++;
          continue;
        }
        if (!b.canBuild(a.step.spot, a.step.tower)) return; // wait for gold
        b.buildTower(a.step.spot, a.step.tower);
        this.actionIdx++;
      } else if (a.kind === 'upgrade') {
        if (!tower || tower.towerId !== a.step.tower) {
          this.actionIdx++;
          continue;
        }
        if (tower.level >= a.tier) {
          this.actionIdx++;
          continue;
        }
        if (tower.spec) {
          this.actionIdx++;
          continue;
        }
        if (tower.level !== a.tier - 1) return;
        const cost = b.upgradeCost(tower);
        if (cost == null || b.gold < cost) return;
        b.upgradeTower(tower.id);
        this.actionIdx++;
      } else {
        if (!tower || tower.towerId !== a.step.tower) {
          this.actionIdx++;
          continue;
        }
        if (tower.spec) {
          if (tower.spec === a.specId) this.actionIdx++;
          else this.actionIdx++;
          continue;
        }
        if (tower.level < 4) return;
        const cost = b.upgradeCost(tower, a.specId);
        if (cost == null || b.gold < cost) return;
        b.upgradeTower(tower.id, a.specId);
        this.actionIdx++;
      }
    }
  }

  private manageHeroMovement(): void {
    if (this.plan.useHero === false) return;
    const b = this.battle;
    const h = b.hero;
    if (!h.alive) return;
    if (h.blockedIds.length > 0) return; // currently tanking, stay put
    this.heroTimer -= 0.2;
    if (this.heroTimer > 0) return;
    this.heroTimer = 0.5;
    // pick the most advanced on-screen enemy
    let lead = null as null | (typeof b.enemies)[number];
    let leadRemain = Infinity;
    for (const e of b.enemies) {
      if (!e.alive || e.flying) continue;
      if (e.x < 4 || e.x > WORLD_W - 4 || e.y < 4 || e.y > WORLD_H - 4) continue;
      const remain = b.paths[e.pathIndex].length - e.dist;
      if (remain > 40 && remain < leadRemain) {
        leadRemain = remain;
        lead = e;
      }
    }
    if (!lead) return;
    // move to a point slightly ahead of the lead enemy on its path
    const path = b.paths[lead.pathIndex];
    const ahead = pointAt(path, Math.min(path.length - 12, lead.dist + 20));
    if (Math.hypot(ahead.x - h.x, ahead.y - h.y) > 28) {
      b.moveHero(ahead.x, ahead.y);
    }
  }

  private manageSkills(_dt: number): void {
    const b = this.battle;
    const h = b.hero;
    // hero skill
    if (h.alive && h.skillCd <= 0) {
      let cnt = 0;
      let boss = false;
      for (const e of b.enemies) {
        if (!e.alive) continue;
        if (Math.hypot(e.x - h.x, e.y - h.y) <= h.def.skillRadius) {
          cnt++;
          if (e.boss) boss = true;
        }
      }
      if (cnt >= 2 || boss || (cnt >= 1 && h.hp < h.maxHp * 0.45)) {
        b.castHeroSkill();
      }
    }
    // meteor
    this.meteorTimer -= 0.2;
    if (b.meteorCd <= 0 && this.meteorTimer <= 0) {
      this.meteorTimer = 0.45;
      const alive = b.enemies.filter((e) => e.alive);
      if (alive.length >= 4) {
        let best = { x: 0, y: 0, count: 0, boss: false };
        for (const c of alive) {
          let count = 0;
          let boss = false;
          for (const o of alive) {
            if (Math.hypot(o.x - c.x, o.y - c.y) <= 66) {
              count++;
              if (o.boss) boss = true;
            }
          }
          if (count > best.count || (count === best.count && boss && !best.boss)) {
            best = { x: c.x, y: c.y, count, boss };
          }
        }
        if (best.count >= 5 || (best.boss && best.count >= 2)) {
          b.castMeteor(best.x, best.y);
        }
      }
    }
    // guardian reinforcements
    this.guardianTimer -= 0.2;
    if (b.guardianCd <= 0 && this.guardianTimer <= 0) {
      this.guardianTimer = 0.5;
      const alive = b.enemies.filter((e) => e.alive);
      if (alive.length >= 4) {
        let lead = alive[0];
        let leadRemain = Infinity;
        for (const e of alive) {
          const remain = b.paths[e.pathIndex].length - e.dist;
          if (remain < leadRemain) {
            leadRemain = remain;
            lead = e;
          }
        }
        const path = b.paths[lead.pathIndex];
        const remain = path.length - lead.dist;
        if (alive.length >= 6 || remain < path.length * 0.3) {
          const p = pointAt(path, Math.min(path.length - 14, lead.dist + 34));
          b.castGuardian(p.x, p.y);
        }
      }
    }
  }

  private manageWave(): void {
    const b = this.battle;
    this.waveTimer -= 0.2;
    if (this.waveTimer > 0) return;
    this.waveTimer = 0.2;
    if (!b.canCallNext()) return;
    // mimic a player calling the next wave shortly before the countdown ends
    if (b.prepTimer <= this.waveEarlyDelay) {
      b.callNextWave();
    }
  }
}

/** run a full battle headlessly with an auto player; returns battle after completion */
export function runSimulation(battle: Battle, plan: SimPlan, maxSimSeconds = 1500, dt = 1 / 30): { battle: Battle; simSeconds: number; timedOut: boolean } {
  const player = new AutoPlayer(battle, plan);
  let sim = 0;
  let acc = 0;
  while (sim < maxSimSeconds && battle.phase !== 'victory' && battle.phase !== 'defeat') {
    // fixed micro-step for stability
    player.step(dt);
    battle.tick(dt);
    battle.drainFx();
    sim += dt;
    acc += dt;
  }
  void acc;
  return { battle, simSeconds: sim, timedOut: battle.phase !== 'victory' && battle.phase !== 'defeat' };
}
