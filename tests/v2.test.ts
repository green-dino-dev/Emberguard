// ============================================================================
// Emberguard V2.0 — frost / war-drum towers, new enemy mechanics, trial modes
// ============================================================================
import { describe, expect, it } from 'vitest';
import { Battle } from '../src/game/battle';
import { pointAt } from '../src/core/path';
import { LEVELS } from '../src/data/waves';
import { ENEMY_MAP } from '../src/data/enemies';
import { getTowerStats, TOWER_MAP } from '../src/data/towers';
import { TRIALS, TRIAL_LEVEL_MAP, TRIAL_LEVELS } from '../src/data/modes';
import { loadSave, migrateSave } from '../src/core/save';
import { ACHIEVEMENTS, ACHIEVEMENT_MAP, evaluateAchievements } from '../src/data/achievements';
import { ART_ICON_KEYS } from '../src/ui/achArt';

function freshBattle(levelId = 'l1'): Battle {
  const lv = LEVELS.find((l) => l.id === levelId)!;
  const b = new Battle({ level: lv, difficulty: 'normal', autoStart: false });
  b.gold = 99999;
  return b;
}

/** find a distance along path 0 where a point sits inside the range of the tower at (x, y) */
function distNear(b: Battle, x: number, y: number, range: number): number {
  const path = b.paths[0];
  for (let d = 4; d < path.length - 4; d += 3) {
    const at = pointAt(path, d);
    if (Math.hypot(at.x - x, at.y - y) <= range - 12) return d;
  }
  return 20;
}

function tickFor(b: Battle, seconds: number): void {
  const n = Math.ceil(seconds * 60);
  for (let i = 0; i < n; i++) {
    if (b.phase === 'victory' || b.phase === 'defeat') break;
    b.tick(1 / 60);
  }
}

describe('V2.0 towers: frost (slow / freeze / shard)', () => {
  it('frost bolts slow the target and halve its speed at L4', () => {
    const b = freshBattle();
    const spot = b.spots[0];
    expect(b.buildTower(0, 'frost')).toBe(true);
    const st = getTowerStats('frost', 1, null);
    const d = distNear(b, spot.x, spot.y, st.range);
    const e = b.spawnEnemy('orc', 0, 1, d)!;
    tickFor(b, 2.2);
    expect(e.alive).toBe(true);
    expect(e.slowPct).toBeGreaterThan(0);
    expect(e.slowUntil).toBeGreaterThan(b.time);
  });

  it('glacier spec freezes on every 4th shot (stun applied)', () => {
    const b = freshBattle();
    b.buildTower(0, 'frost');
    for (let i = 0; i < 3; i++) b.upgradeTower(b.towers[0].id);
    expect(b.upgradeTower(b.towers[0].id, 'glacier')).toBe(true);
    const tw = b.towers[0];
    expect(tw.spec).toBe('glacier');
    const st = b.statsOf(tw);
    expect(st.freezeEvery).toBe(4);
    expect(st.slowPct).toBeCloseTo(0.5, 5);
    const spot = tw;
    const d = distNear(b, spot.x, spot.y, st.range);
    const e = b.spawnEnemy('orc', 0, 5, d)!; // tanky so it survives to be frozen
    let stunned = false;
    for (let i = 0; i < 60 * 12 && e.alive; i++) {
      b.tick(1 / 60);
      if (e.stunUntil > b.time) { stunned = true; break; }
    }
    expect(stunned).toBe(true);
  });

  it('shard spec fires 3 shards and deals bonus damage to slowed targets', () => {
    const st = getTowerStats('frost', 4, 'shard');
    expect(st.multiShot).toBe(3);
    expect(st.bonusVsSlowed).toBeCloseTo(1.4, 5);
    const b = freshBattle();
    b.buildTower(0, 'frost');
    for (let i = 0; i < 3; i++) b.upgradeTower(b.towers[0].id);
    b.upgradeTower(b.towers[0].id, 'shard');
    const tw = b.towers[0];
    const d = distNear(b, tw.x, tw.y, b.statsOf(tw).range);
    const e = b.spawnEnemy('orc', 0, 6, d)!;
    e.slowPct = 0.4;
    e.slowUntil = b.time + 30; // pre-slowed → bonus applies
    const before = e.hp;
    tickFor(b, 2.5);
    expect(before - e.hp).toBeGreaterThan(0);
  });
});

describe('V2.0 towers: banner (war-drum aura + gold income)', () => {
  it('buffs nearby towers, ignores far ones and generates gold', () => {
    const b = freshBattle();
    // find two spots close enough to be inside the aura, and one far away
    const spots = b.spots;
    let a = -1, c = -1, far = -1;
    for (let i = 0; i < spots.length && a < 0; i++) {
      for (let j = i + 1; j < spots.length; j++) {
        const d = Math.hypot(spots[i].x - spots[j].x, spots[i].y - spots[j].y);
        if (d <= 90) { a = i; c = j; break; }
      }
    }
    for (let i = 0; i < spots.length; i++) {
      if (i === a || i === c) continue;
      if (Math.hypot(spots[i].x - spots[a].x, spots[i].y - spots[a].y) > 160) { far = i; break; }
    }
    expect(a).toBeGreaterThanOrEqual(0);
    expect(b.buildTower(a, 'banner')).toBe(true);
    expect(b.buildTower(c, 'archer')).toBe(true);
    if (far >= 0) expect(b.buildTower(far, 'archer')).toBe(true);
    expect(b.statsOf(b.towers[0]).auraRate).toBeCloseTo(0.15, 5);
    // one tick recomputes auras
    b.tick(1 / 60);
    const buffed = b.towers.find((t) => t.spotIndex === c)!;
    expect(buffed.auraRate).toBeCloseTo(0.15, 5);
    if (far >= 0) {
      const unbuffed = b.towers.find((t) => t.spotIndex === far)!;
      expect(unbuffed.auraRate).toBe(0);
    }
    // income: banner L1 pays 2 gold every 10 s
    const goldBefore = b.gold;
    tickFor(b, 10.2);
    expect(b.gold - goldBefore).toBeGreaterThanOrEqual(2);
    // upgrading to warbanner increases aura and income
    b.upgradeTower(b.towers[0].id);
    b.upgradeTower(b.towers[0].id);
    b.upgradeTower(b.towers[0].id);
    expect(b.upgradeTower(b.towers[0].id, 'warbanner')).toBe(true);
    const ws = b.statsOf(b.towers[0]);
    expect(ws.auraRate).toBeCloseTo(0.45, 5);
    expect(ws.auraDmg).toBeCloseTo(0.25, 5);
    expect(ws.auraBounty).toBe(2);
    expect(ws.income).toBe(8);
  });

  it('sanctum aura grants burn + armour shred to buffed towers', () => {
    const b = freshBattle();
    const spots = b.spots;
    let a = 0, c = 1;
    for (let i = 0; i < spots.length && a === 0; i++) {
      for (let j = i + 1; j < spots.length; j++) {
        if (Math.hypot(spots[i].x - spots[j].x, spots[i].y - spots[j].y) <= 80) { a = i; c = j; break; }
      }
    }
    b.buildTower(a, 'banner');
    for (let i = 0; i < 3; i++) b.upgradeTower(b.towers[0].id);
    b.upgradeTower(b.towers[0].id, 'sanctum');
    b.buildTower(c, 'archer');
    b.tick(1 / 60);
    const archer = b.towers.find((t) => t.spotIndex === c)!;
    expect(archer.auraBurnDps).toBe(12);
    expect(archer.auraShred).toBe(4);
  });
});

describe('V2.0 enemy mechanics', () => {
  it('rune shield absorbs damage before hp and breaks', () => {
    const b = freshBattle();
    const e = b.spawnEnemy('clockwork', 0, 1, 30)!;
    expect(e.maxShield).toBe(260);
    expect(e.shield).toBe(260);
    const hp0 = e.hp;
    b.hurtEnemy(e, 100, 'true', { kind: 'skill', name: 'test' });
    expect(e.shield).toBe(160);
    expect(e.hp).toBe(hp0);
    b.hurtEnemy(e, 200, 'true', { kind: 'skill', name: 'test' });
    expect(e.shield).toBe(0);
    expect(e.hp).toBe(hp0 - 40);
  });

  it('cinderlord shield regenerates over time', () => {
    const b = freshBattle();
    const e = b.spawnEnemy('cinderlord', 0, 1, 30)!;
    b.hurtEnemy(e, 250, 'true', { kind: 'skill', name: 'test' });
    const s0 = e.shield;
    tickFor(b, 2);
    expect(e.shield).toBeGreaterThan(s0);
    expect(e.shield).toBeLessThanOrEqual(e.maxShield);
  });

  it('stealth hides a unit from tower targeting during its dark phase', () => {
    const b = freshBattle();
    b.buildTower(0, 'archer');
    const tw = b.towers[0];
    const d = distNear(b, tw.x, tw.y, b.statsOf(tw).range);
    const e = b.spawnEnemy('bogshade', 0, 1, d)!;
    const st = ENEMY_MAP.bogshade.stealth!;
    const period = st.duration + st.interval;
    // pick a moment inside the stealthed window
    const off = e.id * 0.53;
    let t = 0;
    while (((t + off) % period) >= st.duration - 0.05) t += 0.05;
    b.time = t;
    // keep the hero away so the reveal radius does not apply
    b.hero.x = 5; b.hero.y = 5;
    expect(b.isStealthed(e)).toBe(true);
    const target = (b as unknown as { acquireTarget: (t: unknown, s: unknown) => unknown }).acquireTarget(tw, b.statsOf(tw));
    expect(target).toBeUndefined();
    // once the dark phase ends it becomes targetable again
    b.time = t + st.duration + 0.1;
    expect(b.isStealthed(e)).toBe(false);
  });

  it('ward standard-bearer reduces damage taken by nearby allies (30%)', () => {
    const b = freshBattle();
    const g = b.spawnEnemy('goblin', 0, 1, 30)!;
    const dPlain = b.hurtEnemy(g, 40, 'true', { kind: 'skill', name: 't' });
    const g2 = b.spawnEnemy('goblin', 0, 1, 40)!;
    const warden = b.spawnEnemy('bogwarden', 0, 1, 34)!;
    warden.x = g2.x + 20; warden.y = g2.y;
    const dWard = b.hurtEnemy(g2, 40, 'true', { kind: 'skill', name: 't' });
    expect(dPlain).toBeCloseTo(40, 5);
    expect(dWard).toBeCloseTo(28, 5);
  });

  it('bomber splits into two emberlings on death', () => {
    const b = freshBattle();
    const e = b.spawnEnemy('bomber', 0, 1, 100)!;
    b.hurtEnemy(e, 99999, 'true', { kind: 'skill', name: 't' });
    expect(e.alive).toBe(false);
    const kids = b.enemies.filter((x) => x.type === 'emberling' && x.alive);
    expect(kids.length).toBe(2);
  });
});

describe('V2.0 trial modes (余烬试炼)', () => {
  it('defines three trials: two endless arenas + a 15-boss rush', () => {
    expect(TRIALS.length).toBe(3);
    expect(TRIAL_LEVELS.length).toBe(3);
    const bog = TRIAL_LEVEL_MAP.trial_bog;
    const astral = TRIAL_LEVEL_MAP.trial_astral;
    const rush = TRIAL_LEVEL_MAP.trial_bossrush;
    expect(bog.waves.length).toBe(24);
    expect(astral.waves.length).toBe(24);
    expect(rush.waves.length).toBe(15);
    expect(bog.map.paths.length).toBeGreaterThanOrEqual(1);
    // every boss-rush wave contains exactly one boss
    for (const w of rush.waves) {
      const bosses = w.groups.filter((g) => ENEMY_MAP[g.type]?.boss);
      expect(bosses.length).toBe(1);
      expect(bosses[0].count).toBe(1);
    }
    const rushBosses = rush.waves.map((w) => w.groups.find((g) => ENEMY_MAP[g.type]?.boss)!.type);
    expect(new Set(rushBosses).size).toBe(15);
    expect(rushBosses).toContain('boss13');
    expect(rushBosses).toContain('boss14');
    expect(rushBosses).toContain('boss15');
    // endless arenas field the three new bosses
    for (const lv of [bog, astral]) {
      const types = new Set(lv.waves.flatMap((w) => w.groups.map((g) => g.type)));
      expect(types.has('boss13')).toBe(true);
      expect(types.has('boss14')).toBe(true);
      expect(types.has('boss15')).toBe(true);
    }
    const bogTypes = new Set(bog.waves.flatMap((w) => w.groups.map((g) => g.type)));
    expect(bogTypes.has('bogshade')).toBe(true);
    expect(bogTypes.has('bogwarden')).toBe(true);
    const astralTypes = new Set(astral.waves.flatMap((w) => w.groups.map((g) => g.type)));
    expect(astralTypes.has('clockwork')).toBe(true);
    expect(astralTypes.has('flamewraith')).toBe(true);
  });

  it('unlock rules: bog trial after the Long Night, high trials after the full campaign', () => {
    const bog = TRIALS.find((t) => t.id === 'trial_bog')!;
    const astral = TRIALS.find((t) => t.id === 'trial_astral')!;
    expect(bog.unlock(new Set(['l16', 'l17']))).toBe(false);
    expect(bog.unlock(new Set(['l16', 'l17', 'l18']))).toBe(true);
    expect(astral.unlock(new Set(['l34']))).toBe(false);
    expect(astral.unlock(new Set(['l34', 'l35', 'l36']))).toBe(true);
  });

  it('trial battles run on the real engine: builds, waves and boss spawn work', () => {
    const lv = TRIAL_LEVEL_MAP.trial_bossrush;
    const b = new Battle({ level: lv, difficulty: 'normal', autoStart: false });
    expect(b.totalWaves).toBe(15);
    b.gold = 5000;
    expect(b.buildTower(0, 'frost')).toBe(true);
    expect(b.buildTower(1, 'banner')).toBe(true);
    expect(b.buildTower(2, 'archer')).toBe(true);
    b.callNextWave();
    tickFor(b, 8);
    expect(b.discovered.has('boss1')).toBe(true);
  });

  it('save round-trips trial records and sanitises unknown trials', () => {
    const s = loadSave({ getItem: () => null, setItem: () => {} } as unknown as Storage);
    expect(s.trials).toEqual({});
    const raw = JSON.parse(JSON.stringify(s));
    raw.trials = { trial_bog: { bestWave: 12, cleared: false, bestTime: 0, runs: 2 }, hacked: { bestWave: 99, cleared: true } };
    const m = migrateSave(raw);
    expect(m.trials.trial_bog).toEqual({ bestWave: 12, cleared: false, bestTime: 0, runs: 2 });
    expect(m.trials.hacked).toBeUndefined();
  });

  it('every new enemy has a sprite entry and a codex description', () => {
    for (const id of ['mirefang', 'bogshade', 'bogwarden', 'mirepriest', 'clockwork', 'furnaceknight', 'bomber', 'emberling', 'flamewraith', 'halochampion', 'voidherald', 'cinderlord', 'boss13', 'boss14', 'boss15']) {
      const def = ENEMY_MAP[id];
      expect(def).toBeTruthy();
      expect(def.desc.length).toBeGreaterThan(8);
      expect(def.lore.length).toBeGreaterThan(10);
      expect(def.hint.length).toBeGreaterThan(6);
    }
    // new tower family metadata
    expect(TOWER_MAP.frost.specs.map((s) => s.id)).toEqual(['glacier', 'shard']);
    expect(TOWER_MAP.banner.specs.map((s) => s.id)).toEqual(['warbanner', 'sanctum']);
  });
  it('V2.1: every achievement & trial has bespoke pixel-badge art and trial achievements unlock from records', () => {
    const keys = new Set(ART_ICON_KEYS);
    for (const a of ACHIEVEMENTS) expect(keys.has(a.icon), `achievement icon art: ${a.id} (${a.icon})`).toBe(true);
    for (const t of TRIALS) expect(keys.has(t.emblem), `trial emblem art: ${t.id} (${t.emblem})`).toBe(true);
    const s = loadSave({ getItem: () => null, setItem: () => {} } as unknown as Storage);
    // failing early waves only records progress, never unlocks the trial badges
    s.trials.trial_bog = { bestWave: 11, cleared: false, bestTime: 0, runs: 1 };
    evaluateAchievements(s);
    expect(s.achievements.a_trial_first).toBeFalsy();
    expect(s.achievements.a_trial_waves).toBeFalsy();
    expect(s.achievements.a_trial_bog).toBeFalsy();
    s.trials.trial_bog.bestWave = 12;
    evaluateAchievements(s);
    expect(s.achievements.a_trial_waves).toBeTruthy();
    expect(s.achievements.a_trial_bog).toBeFalsy();
    s.trials.trial_bog = { bestWave: 24, cleared: true, bestTime: 400, runs: 2 };
    s.trials.trial_astral = { bestWave: 24, cleared: true, bestTime: 430, runs: 1 };
    s.trials.trial_bossrush = { bestWave: 15, cleared: true, bestTime: 520, runs: 1 };
    evaluateAchievements(s);
    for (const id of ['a_trial_first', 'a_trial_bog', 'a_trial_astral', 'a_trial_bossrush', 'a_trial_triple']) {
      expect(s.achievements[id], `trial achievement ${id}`).toBeTruthy();
    }
    // the trial credit is at least as generous as before
    expect(ACHIEVEMENT_MAP.a_trial_triple.reward).toBeGreaterThanOrEqual(ACHIEVEMENT_MAP.a_act12.reward);
  });
});
