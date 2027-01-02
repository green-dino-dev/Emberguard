// ============================================================================
// Emberguard — repeatable battle-simulation & balance test-suite
//
// Every scenario runs the REAL deterministic battle engine (`Battle`) with a
// scripted "competent player" (`AutoPlayer`) — no wall-clock waiting, no mocks.
// Console tables are the source data quoted in docs/BALANCE.md:
//   npm run sim
// ============================================================================
import { describe, expect, it } from 'vitest';
import { unitDps } from '../src/core/combat';
import type { Difficulty, LevelDef } from '../src/core/types';
import { ENEMY_MAP } from '../src/data/enemies';
import { HERO_MAP } from '../src/data/heroes';
import { TECHS, TECH_MAP, techBonus } from '../src/data/tech';
import { TOWERS, getTowerStats } from '../src/data/towers';
import { LEVELS, getWaveGroups, waveReward, waveTotalHp } from '../src/data/waves';
import type { SimPlan } from '../src/sim/autoPlayer';
import { balancedPlan, monoPlan, simulate } from '../src/sim/plans';

// --------------------------------------------------------------- presets ----
function halfTech(): Record<string, number> {
  const t: Record<string, number> = {};
  for (const [id, def] of Object.entries(TECH_MAP)) t[id] = Math.ceil(def.maxLevel / 2);
  return t;
}
function maxTech(): Record<string, number> {
  const t: Record<string, number> = {};
  for (const [id, def] of Object.entries(TECH_MAP)) t[id] = def.maxLevel;
  return t;
}

interface Row { id: string; win: boolean; lives: number; stars: number; simSeconds: number }

function runRow(planFor: (l: LevelDef) => SimPlan, difficulty: Difficulty, opts: { tech?: Record<string, number>; heroLevel?: number }): Row[] {
  return LEVELS.map((l) => {
    const r = simulate(l.id, difficulty, planFor(l), opts);
    const b = r.battle;
    return { id: l.id, win: b.phase === 'victory', lives: b.lives, stars: b.stars, simSeconds: Math.round(r.simSeconds) };
  });
}
const fmt = (rows: Row[]) => rows.map((r) => `${r.id}:${r.win ? 'W' : 'L'}${r.lives}`).join(' ');
const report = (label: string, rows: Row[]) => console.log(`[${label}] ${fmt(rows)}`);

const NO_META = { tech: {}, heroLevel: 1 };

// =================================================================== data ===
describe('balance data tables (source data for docs/BALANCE.md)', () => {
  it('tower forms: damage, rate, range, effective DPS and cost', () => {
    expect(TOWERS.length).toBe(6);
    let baseForms = 0;
    let specs = 0;
    for (const t of TOWERS) {
      for (let lv = 1; lv <= 4; lv++) {
        const st = getTowerStats(t.id, lv, null);
        const cost = t.levels[lv - 1].cost;
        expect(cost).toBeGreaterThan(0);
        baseForms++;
        if (st.soldiers) {
          const s = st.soldiers;
          console.log(`[TOWER] ${t.id} Lv${lv} | ${s.count}×${s.hp}hp ${s.dmg}dmg ${s.armor}armor | cost ${cost} | ${t.levels[lv - 1].upgradeText}`);
        } else {
          const d0 = unitDps(st.dmg, st.rate, st.damageType, 0, 0) * (st.multiShot || 1);
          const d8 = unitDps(st.dmg, st.rate, st.damageType, 8, 0.3) * (st.multiShot || 1);
          console.log(`[TOWER] ${t.id} Lv${lv} | dmg ${st.dmg} rate ${st.rate} range ${st.range} | DPS ${d0.toFixed(1)} (vs armor8/mr30%: ${d8.toFixed(1)}) | cost ${cost}`);
        }
      }
      for (const sp of t.specs) {
        const st = getTowerStats(t.id, 4, sp.id);
        specs++;
        if (st.soldiers) {
          const s = st.soldiers;
          console.log(`[TOWER] ${t.id} spec:${sp.name} | ${s.count}×${s.hp}hp ${s.dmg}dmg ${s.armor}armor | cost ${sp.cost} | ${sp.upgradeText}`);
        } else {
          const d0 = unitDps(st.dmg, st.rate, st.damageType, 0, 0) * (st.multiShot || 1);
          const d8 = unitDps(st.dmg, st.rate, st.damageType, 8, 0.3) * (st.multiShot || 1);
          console.log(`[TOWER] ${t.id} spec:${sp.name} | dmg ${st.dmg} rate ${st.rate} range ${st.range} | DPS ${d0.toFixed(1)} (vs armor8/mr30%: ${d8.toFixed(1)}) | cost ${sp.cost}`);
        }
      }
    }
    expect(baseForms).toBe(24);
    expect(specs).toBe(12);
    // identity checks: mage ignores flat armour, archer physical is taxed by armour
    const mage = getTowerStats('mage', 4, null);
    expect(unitDps(mage.dmg, mage.rate, mage.damageType, 40, 0)).toBeCloseTo(unitDps(mage.dmg, mage.rate, mage.damageType, 0, 0), 6);
    console.log(`[HERO] ${HERO_MAP.arthur.name} hp ${HERO_MAP.arthur.hp} dmg ${HERO_MAP.arthur.dmg} | ${HERO_MAP.arthur.skillName} x${HERO_MAP.arthur.skillMult} radius ${HERO_MAP.arthur.skillRadius} cd ${HERO_MAP.arthur.skillCooldown}s`);
    console.log(`[TECH] ${TECHS.length} nodes, total ${TECHS.reduce((n, t) => n + t.costs.reduce((a, b) => a + b, 0), 0)} kingdom gold to max everything, all-max bonus ${JSON.stringify(techBonus(maxTech()))}`);
  });

  it('each level: wave count, total enemy HP per wave, gold income', () => {
    for (const l of LEVELS) {
      const hpN = l.waves.map((_, i) => Math.round(waveTotalHp(l, i, 'normal')));
      const hpH = l.waves.map((_, i) => Math.round(waveTotalHp(l, i, 'hard')));
      let killGold = 0;
      for (let i = 0; i < l.waves.length; i++) for (const g of getWaveGroups(l, i, 'normal')) killGold += (ENEMY_MAP[g.type]?.gold ?? 0) * g.count;
      let rewards = 0;
      for (let i = 0; i < l.waves.length; i++) rewards += waveReward(l, i);
      expect(hpN.length).toBe(l.waves.length);
      console.log(
        `[WAVE] ${l.id} ${l.name} | waves ${l.waves.length} | startGold ${l.startGold} | clearRewards ${rewards} | killGold≈${killGold} | maxWaveHP N${Math.max(...hpN)} H${Math.max(...hpH)} | hard hp×${l.hard.hpMult}`,
      );
    }
  });

  it('elite / boss time-to-kill under a reference defence (Lv4 archer + mage + artillery, no specs/tech)', () => {
    const a = getTowerStats('archer', 4, null);
    const m = getTowerStats('mage', 4, null);
    const c = getTowerStats('artillery', 4, null);
    const ttk: Record<string, number> = {};
    for (const id of ['ogre', 'orc_armored', 'golem', 'drake', 'shaman', 'boss1', 'boss2', 'boss3', 'boss4', 'boss5', 'boss6', 'boss7', 'boss8', 'boss9', 'boss10', 'boss11', 'boss12']) {
      const e = ENEMY_MAP[id];
      const dps =
        unitDps(a.dmg, a.rate, a.damageType, e.armor, e.mr) +
        unitDps(m.dmg, m.rate, m.damageType, e.armor, e.mr) +
        (e.flying ? 0 : unitDps(c.dmg, c.rate, c.damageType, e.armor, e.mr));
      const heal = e.heal ? e.heal.amount / e.heal.interval : 0;
      ttk[id] = e.hp / Math.max(1, dps - heal);
      console.log(`[TTK] ${id} ${e.name} | hp ${e.hp} armor ${e.armor} mr ${e.mr} | ref-DPS ${dps.toFixed(1)} | ~${ttk[id].toFixed(1)}s to kill single-target`);
    }
    // bosses are meant to be long fights; elites die fast to a specialised mix but shrug off single towers
    expect(ttk.golem).toBeGreaterThan(ttk.ogre);
    expect(ttk.boss3).toBeGreaterThan(ttk.boss1);
    expect(ttk.ogre).toBeLessThan(6);
    // the same ogre against a lone Lv1 archer: slow, showing why upgrades matter
    const a1 = getTowerStats('archer', 1, null);
    const slow = ENEMY_MAP.ogre.hp / unitDps(a1.dmg, a1.rate, a1.damageType, ENEMY_MAP.ogre.armor, 0);
    expect(slow).toBeGreaterThan(40);
    console.log(`[TTK] ogre vs single Lv1 archer: ~${slow.toFixed(0)}s (hence early upgrades + hero support)`);
  });
});

// ============================================================== scenarios ===
describe('difficulty & strategy matrix (normal + hard, meta progression)', () => {
  it('NORMAL · balanced mixed defence with zero meta clears all 36 levels', () => {
    const rows = runRow((l) => balancedPlan(l, 10), 'normal', NO_META);
    report('normal balanced x10, no meta', rows);
    expect(rows.every((r) => r.win), fmt(rows)).toBe(true);
    // level 1 must be newbie friendly: a clean 3-star clear is reachable
    expect(rows[0].lives).toBeGreaterThanOrEqual(18);
    expect(rows[0].stars).toBe(3);
    // mid / late levels should not be perfect walks: they ask for coordination
    expect(rows[7].lives).toBeLessThan(20);
    expect(rows[8].lives).toBeLessThan(20);
    expect(rows[8].stars).toBeLessThan(3);
  }, 240_000);

  it('HARD · half-invested tech tree + knight Lv.6 clears all 36 levels', () => {
    const rows = runRow((l) => balancedPlan(l, 10), 'hard', { tech: halfTech(), heroLevel: 6 });
    report('hard balanced x10, half tech + hero Lv6', rows);
    expect(rows.every((r) => r.win), fmt(rows)).toBe(true);
  }, 240_000);

  it('HARD · full progression is comfortable but waves still bite', () => {
    const rows = runRow((l) => balancedPlan(l, 10), 'hard', { tech: maxTech(), heroLevel: 12 });
    report('hard balanced x10, max tech + hero Lv12', rows);
    expect(rows.every((r) => r.win), fmt(rows)).toBe(true);
    // even fully geared, the hardest hard maps are not free 3-stars for a normal build order
    expect(rows[7].lives).toBeLessThan(24);
  }, 240_000);

  it('HARD · zero tech / knight Lv.1 cannot pass the late levels (progression gate is real)', () => {
    const rows = runRow((l) => balancedPlan(l, 10), 'hard', NO_META);
    report('hard balanced x10, zero meta', rows);
    const late = rows.slice(4); // l5..l36
    expect(late.every((r) => !r.win), fmt(late)).toBe(true);
  }, 240_000);

  it('NORMAL · no single-tower build clears all levels without meta progression', () => {
    const towers = ['archer', 'mage', 'barracks', 'artillery'] as const;
    for (const tw of towers) {
      const rows = runRow((l) => monoPlan(l, tw), 'normal', NO_META);
      report(`normal mono-${tw}, no meta`, rows);
      expect(rows.some((r) => !r.win), `${tw} mono should fail somewhere: ${fmt(rows)}`).toBe(true);
      // the two hardest maps of the campaign defeat every brainless single-tower build
      expect(rows[7].win).toBe(false);
      expect(rows[8].win).toBe(false);
    }
  }, 300_000);

  it('HARD · even max progression cannot brute-force every map with one tower type', () => {
    const meta = { tech: maxTech(), heroLevel: 12 };
    for (const tw of ['archer', 'mage'] as const) {
      const rows = runRow((l) => monoPlan(l, tw), 'hard', meta);
      report(`hard mono-${tw}, max meta`, rows);
      // l8 (熔岩王座) hard is the anti-mono wall: flyers + armoured golems + healers
      expect(rows[7].win, `${tw} hard l8 should stop a mono build`).toBe(false);
    }
    for (const tw of ['barracks', 'artillery'] as const) {
      const rows = runRow((l) => monoPlan(l, tw), 'normal', { tech: maxTech(), heroLevel: 12 });
      report(`normal mono-${tw}, max meta`, rows);
      expect(rows.some((r) => !r.win)).toBe(true);
    }
  }, 300_000);

  it('TOLERANCE · an 8-tower defence still clears normal; ignoring the hero & skills fails everywhere', () => {
    const lean = runRow((l) => balancedPlan(l, 8), 'normal', NO_META);
    report('normal balanced x8, no meta', lean);
    expect(lean.every((r) => r.win), fmt(lean)).toBe(true);

    // hero walks & fights, but the player never presses a skill button
    const heroOnly = runRow((l) => ({ ...balancedPlan(l, 10), useSkills: false, useHero: true }), 'normal', NO_META);
    report('normal balanced x10, hero moves, no skills', heroOnly);
    expect(heroOnly[0].win).toBe(true);
    expect(heroOnly.slice(1).every((r) => !r.win)).toBe(true);

    // fully passive: hero never moved, no skills at all
    const passive = runRow((l) => ({ ...balancedPlan(l, 10), useSkills: false, useHero: false }), 'normal', NO_META);
    report('normal balanced x10, passive (no hero micro, no skills)', passive);
    expect(passive.every((r) => !r.win)).toBe(true);
  }, 300_000);

  it('DETERMINISM · identical plan + seed gives identical outcome', () => {
    const p = (l: LevelDef) => balancedPlan(l, 10);
    const a = simulate('l3', 'normal', p(LEVELS[2]), NO_META);
    const b = simulate('l3', 'normal', p(LEVELS[2]), NO_META);
    expect(a.battle.lives).toBe(b.battle.lives);
    expect(a.battle.phase).toBe(b.battle.phase);
    expect(a.simSeconds).toBeCloseTo(b.simSeconds, 3);
    expect(a.battle.stats.kills).toBe(b.battle.stats.kills);
    console.log(`[DETERMINISM] l3 normal: ${a.battle.phase} lives ${a.battle.lives} kills ${a.battle.stats.kills} simSeconds ${a.simSeconds.toFixed(2)} (identical across runs)`);
  }, 120_000);
});
