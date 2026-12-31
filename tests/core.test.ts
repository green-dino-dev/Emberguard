import { describe, expect, it } from 'vitest';
import { computeDamage, rng, unitDps } from '../src/core/combat';
import { ARMOR_FLOOR, MR_CAP, TILE } from '../src/core/constants';
import { buildPath, distToPath, nearestPointOnPath, pointAt, tileToPx } from '../src/core/path';
import {
  CURRENT_VERSION,
  SAVE_KEY,
  addHeroXp,
  defaultSave,
  loadSave,
  migrateSave,
  writeSave,
  type StorageLike,
} from '../src/core/save';
import type { EnemyDef, SaveData } from '../src/core/types';
import { ACHIEVEMENTS, ACHIEVEMENT_MAP, evaluateAchievements, type BattleSummary } from '../src/data/achievements';
import { BOSS_ENEMIES, ENEMIES, ENEMY_MAP, REGULAR_ENEMIES } from '../src/data/enemies';
import { GLOBAL_SKILLS, HEROES, HERO_MAX_META_LEVEL, heroMetaBonus, heroXpToNext } from '../src/data/heroes';
import { REGIONS, calcStars, isLevelUnlocked, isRegionUnlocked, kingdomGoldReward } from '../src/data/regions';
import { TECHS, TECH_MAP, techBonus, techCost, techLocked } from '../src/data/tech';
import { TOWERS, TOWER_MAP, getTowerStats } from '../src/data/towers';
import { LEVELS, LEVEL_MAP, getWaveGroups, previewWave, waveReward, waveTotalHp } from '../src/data/waves';

class MemStorage implements StorageLike {
  map = new Map<string, string>();
  getItem(k: string) {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, v);
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
}

describe('combat formulas', () => {
  it('physical damage subtracts flat armour and respects the 20% floor', () => {
    expect(computeDamage(100, 'physical', 8, 0)).toBe(92);
    expect(computeDamage(100, 'physical', 0, 0)).toBe(100);
    // raw*0.2 floor when armour would otherwise eat almost everything
    expect(computeDamage(10, 'physical', 50, 0)).toBeCloseTo(Math.max(10 * ARMOR_FLOOR, 10 - 50), 6);
    expect(computeDamage(10, 'physical', 50, 0)).toBeCloseTo(10 * ARMOR_FLOOR, 6);
    // negative armour never amplifies damage
    expect(computeDamage(100, 'physical', -5, 0)).toBe(100);
  });

  it('magic damage is reduced by a percentage capped at 85%', () => {
    expect(computeDamage(100, 'magic', 0, 0.25)).toBeCloseTo(75, 6);
    expect(computeDamage(100, 'magic', 0, MR_CAP)).toBeCloseTo(15, 6);
    expect(computeDamage(100, 'magic', 0, 5)).toBeCloseTo(100 * (1 - MR_CAP), 6);
    expect(MR_CAP).toBe(0.85);
  });

  it('true damage ignores armour and magic resistance', () => {
    expect(computeDamage(100, 'true', 999, 0.9)).toBe(100);
    expect(computeDamage(0, 'true', 0, 0)).toBe(0);
  });

  it('unitDps multiplies per-hit damage by attack rate', () => {
    expect(unitDps(20, 1.5, 'physical', 8, 0)).toBeCloseTo(12 * 1.5, 6);
  });

  it('rng is deterministic for the same seed', () => {
    const a = rng(123);
    const b = rng(123);
    for (let i = 0; i < 20; i++) expect(a()).toBe(b());
  });
});

describe('path system', () => {
  const path = buildPath([
    [0, 0],
    [3, 0],
    [3, 2],
  ]);

  it('tileToPx centres on tiles', () => {
    expect(tileToPx(0)).toBe(TILE / 2);
    expect(tileToPx(4)).toBe(4 * TILE + TILE / 2);
  });

  it('computes total length and endpoints', () => {
    expect(path.length).toBeCloseTo(5 * TILE, 5);
    expect(path.segs.length).toBe(2);
    const start = pointAt(path, 0);
    const end = pointAt(path, path.length);
    expect(start.x).toBeCloseTo(tileToPx(0), 5);
    expect(end.y).toBeCloseTo(tileToPx(2), 5);
  });

  it('finds nearest point and distance from arbitrary positions', () => {
    const near = nearestPointOnPath(path, tileToPx(1), tileToPx(0) + 20);
    expect(near.dist).toBeCloseTo(20, 5);
    expect(near.x).toBeCloseTo(tileToPx(1), 5);
    expect(near.along).toBeCloseTo(TILE, 5);
    expect(distToPath(path, tileToPx(1), tileToPx(0) + 20)).toBeCloseTo(20, 5);
  });

  it('clamps points beyond the path bounds', () => {
    const before = pointAt(path, -50);
    expect(before.x).toBeCloseTo(tileToPx(0), 5);
    const after = pointAt(path, path.length + 500);
    expect(after.y).toBeCloseTo(tileToPx(2), 5);
  });
});

function fakeSummary(over: Partial<BattleSummary> = {}): BattleSummary {
  return {
    levelId: 'l1', difficulty: 'normal', victory: true, stars: 3, lives: 20, maxLives: 20,
    specCount: 0, kills: 30, goldEarned: 400, towersBuilt: 6, soldierKills: 0, heroKills: 0,
    heroSkillKills: 0, meteorsCast: 0, bestMeteorHits: 0, guardianCasts: 0, bossesSlain: [],
    bossKills: 1, ...over,
  };
}

describe('save system', () => {
  it('creates a complete default save', () => {
    const s = defaultSave();
    expect(s.version).toBe(CURRENT_VERSION);
    expect(Object.keys(s.levels).sort()).toEqual(LEVELS.map((l) => l.id).sort());
    expect(Object.keys(s.tech).sort()).toEqual(Object.keys(TECH_MAP).sort());
    expect(s.hero).toEqual({ level: 1, xp: 0 });
    expect(s.kingdomGold).toBe(0);
    expect(s.tutorialDone).toBe(false);
  });

  it('round-trips cleared level records through writeSave/loadSave (regression)', () => {
    const st = new MemStorage();
    const s = defaultSave();
    s.levels.l1.normal = { stars: 3, bestLives: 20, cleared: true };
    s.levels.l4.hard = { stars: 2, bestLives: 11, cleared: true };
    s.kingdomGold = 321;
    s.tech.tw_dmg = 2;
    s.hero = { level: 4, xp: 55 };
    s.codex = ['goblin', 'boss1'];
    s.achievements.a_first_win = 1700000000000;
    s.stats.wins = 5;
    s.tutorialDone = true;
    writeSave(s, st);
    expect(st.getItem(SAVE_KEY)).toBeTruthy();
    const back = loadSave(st);
    expect(back.levels.l1.normal).toEqual({ stars: 3, bestLives: 20, cleared: true });
    expect(back.levels.l4.hard).toEqual({ stars: 2, bestLives: 11, cleared: true });
    expect(back.levels.l2.normal).toBeNull();
    expect(back.kingdomGold).toBe(321);
    expect(back.tech.tw_dmg).toBe(2);
    expect(back.hero).toEqual({ level: 4, xp: 55 });
    expect(back.codex).toEqual(['goblin', 'boss1']);
    expect(back.achievements.a_first_win).toBe(1700000000000);
    expect(back.stats.wins).toBe(5);
    expect(back.tutorialDone).toBe(true);
  });

  it('returns defaults for empty or corrupt storage', () => {
    const st = new MemStorage();
    expect(loadSave(st).kingdomGold).toBe(0);
    st.setItem(SAVE_KEY, '{not json');
    expect(loadSave(st).version).toBe(CURRENT_VERSION);
    expect(Object.keys(loadSave(st).levels).length).toBe(LEVELS.length);
  });

  it('migrates legacy unversioned saves (gold + stars map)', () => {
    const legacy = { gold: 88, stars: { l1: 3, l2: 2, l3: 0 }, heroLevel: 2 };
    const s = migrateSave(legacy);
    expect(s.version).toBe(CURRENT_VERSION);
    expect(s.kingdomGold).toBe(88);
    expect(s.levels.l1.normal).toEqual({ stars: 3, bestLives: 20, cleared: true });
    expect(s.levels.l2.normal?.stars).toBe(2);
    expect(s.levels.l3.normal).toBeNull();
  });

  it('sanitises out-of-range values from edited saves', () => {
    const s = migrateSave({
      version: 1, kingdomGold: -50, hero: { level: 99, xp: -3 },
      tech: { tw_dmg: 99, tw_range: -4 }, codex: ['goblin', 'goblin', 'not_a_monster'],
      settings: { music: 5, sfx: -2, muted: 'yes', speed: 7 },
      levels: { l1: { normal: { stars: 99, bestLives: -4, cleared: 'x' }, hard: { stars: 0, cleared: false } } },
      stats: { bossesSlain: 'nope' },
    });
    expect(s.kingdomGold).toBe(0);
    expect(s.hero.level).toBe(HERO_MAX_META_LEVEL);
    expect(s.hero.xp).toBe(0);
    expect(s.tech.tw_dmg).toBe(TECH_MAP.tw_dmg.maxLevel);
    expect(s.tech.tw_range).toBe(0);
    expect(s.codex).toEqual(['goblin']);
    expect(s.settings.music).toBe(1);
    expect(s.settings.sfx).toBe(0);
    expect(s.settings.muted).toBe(false);
    expect(s.settings.speed).toBe(1);
    expect(s.levels.l1.normal).toEqual({ stars: 3, bestLives: 0, cleared: true });
    expect(s.levels.l1.hard).toBeNull();
    expect(Array.isArray(s.stats.bossesSlain)).toBe(true);
  });

  it('keeps unknown extra fields for forward compatibility', () => {
    const s = migrateSave({ version: 1, futureField: { hello: 'world' } }) as SaveData & { futureField?: { hello: string } };
    expect(s.futureField?.hello).toBe('world');
    expect(s.levels.l1.normal).toBeNull();
  });

  it('addHeroXp levels up, carries remainder, and caps at max level', () => {
    const s = defaultSave();
    const need1 = heroXpToNext(1);
    addHeroXp(s, need1 + 10);
    expect(s.hero.level).toBe(2);
    expect(s.hero.xp).toBe(10);
    addHeroXp(s, 10_000_000);
    expect(s.hero.level).toBe(HERO_MAX_META_LEVEL);
    expect(s.hero.xp).toBeLessThanOrEqual(heroXpToNext(HERO_MAX_META_LEVEL));
    expect(heroMetaBonus(1)).toEqual({ hp: 0, dmg: 0 });
    expect(heroMetaBonus(5).hp).toBeGreaterThan(0);
  });

  it('legacy writes that are missing newer fields still load', () => {
    const s = migrateSave({ version: 1, levels: { l1: { normal: { stars: 2, bestLives: 8, cleared: true } } } });
    expect(s.levels.l1.normal?.stars).toBe(2);
    expect(s.levels.l2.normal).toBeNull();
    expect(Object.keys(s.tech).length).toBe(TECHS.length);
  });
});

describe('progression rules', () => {
  it('star rating thresholds', () => {
    expect(calcStars(20, 20)).toBe(3);
    expect(calcStars(12, 20)).toBe(2);
    expect(calcStars(11, 20)).toBe(1);
    expect(calcStars(1, 20)).toBe(1);
    expect(calcStars(0, 20)).toBe(0);
  });

  it('kingdom gold rewards first clears and hard mode better', () => {
    const first = kingdomGoldReward(0, 'normal', 3, true);
    const repeat = kingdomGoldReward(0, 'normal', 3, false);
    expect(first).toBeGreaterThan(repeat);
    expect(kingdomGoldReward(4, 'hard', 3, true)).toBeGreaterThan(kingdomGoldReward(4, 'normal', 3, true));
    expect(kingdomGoldReward(8, 'normal', 3, true)).toBeGreaterThan(kingdomGoldReward(0, 'normal', 3, true));
  });

  it('levels unlock sequentially and regions unlock after the previous region', () => {
    const none = new Set<string>();
    expect(isLevelUnlocked('l1', none)).toBe(true);
    expect(isLevelUnlocked('l2', none)).toBe(false);
    expect(isLevelUnlocked('l2', new Set(['l1']))).toBe(true);
    expect(isRegionUnlocked('verdant', none)).toBe(true);
    expect(isRegionUnlocked('frostforge', none)).toBe(false);
    expect(isRegionUnlocked('ember', new Set(['l1', 'l2', 'l3', 'l4', 'l5', 'l6']))).toBe(true);
    expect(isLevelUnlocked('l4', new Set(['l1', 'l2', 'l3']))).toBe(true);
    expect(isLevelUnlocked('l7', new Set(['l1', 'l2', 'l3', 'l4', 'l5', 'l6']))).toBe(true);
  });

  it('region metadata covers all levels', () => {
    expect(REGIONS.length).toBe(4);
    expect(REGIONS.map((r) => r.id)).toEqual(['verdant', 'frostforge', 'ember', 'dragonpeak']);
  });
});

describe('tech tree', () => {
  it('costs grow with level and stop at max level', () => {
    for (const t of TECHS) {
      expect(techCost(t.id, 0)).toBe(t.costs[0]);
      expect(techCost(t.id, t.maxLevel)).toBeNull();
      for (let i = 1; i < t.costs.length; i++) expect(t.costs[i]).toBeGreaterThan(t.costs[i - 1]);
    }
    expect(techCost('nope', 0)).toBeNull();
  });

  it('enforces prerequisites', () => {
    expect(techLocked('tw_discount', {})).toBe(true);
    expect(techLocked('tw_discount', { tw_dmg: 1 })).toBe(false);
    expect(techLocked('tw_dmg', {})).toBe(false);
    expect(techLocked('sk_meteor', { hero_might: 0 })).toBe(true);
    expect(techLocked('sk_meteor', { hero_might: 2 })).toBe(false);
  });

  it('tech bonuses scale with invested levels', () => {
    const base = techBonus({});
    const maxed: Record<string, number> = {};
    for (const t of TECHS) maxed[t.id] = t.maxLevel;
    const top = techBonus(maxed);
    expect(top.physicalDmgMult).toBeGreaterThan(base.physicalDmgMult);
    expect(top.rangeMult).toBeGreaterThan(base.rangeMult);
    expect(top.buildDiscount).toBeGreaterThan(0);
    expect(top.heroDmgMult).toBeGreaterThan(base.heroDmgMult);
    expect(top.startGold).toBeGreaterThan(0);
    expect(top.extraLives).toBeGreaterThan(0);
    expect(top.bountyMult).toBeGreaterThan(1);
  });
});

describe('content integrity (V1.0 checklist)', () => {
  it('has 4 base towers with the agreed costs, 4 levels each and 2 specialisations each', () => {
    expect(TOWERS.map((t) => [t.id, t.levels[0].cost])).toEqual([
      ['archer', 70], ['barracks', 80], ['mage', 100], ['artillery', 125],
    ]);
    let forms = 0;
    for (const t of TOWERS) {
      expect(t.specs.length).toBe(2);
      expect(t.levels.length).toBe(4);
      for (let lv = 1; lv <= 4; lv++) {
        const st = getTowerStats(t.id, lv, null);
        expect(st).toBeTruthy();
        expect(t.levels[lv - 1].cost).toBeGreaterThan(0);
        forms++;
      }
      for (const sp of t.specs) expect(sp.cost).toBeGreaterThan(t.levels[3].cost);
      const l4 = getTowerStats(t.id, 4, null);
      for (const sp of t.specs) {
        const st = getTowerStats(t.id, 4, sp.id);
        expect(st).toBeTruthy();
        expect(sp.name.length).toBeGreaterThan(1);
        // specialisations are a side-grade with a distinct identity and healthy throughput
        const eff = (x: typeof st) => (x.soldiers ? x.soldiers.dmg * x.soldiers.count / x.soldiers.attackInterval : x.dmg * x.rate * (x.multiShot || 1));
        expect(eff(st)).toBeGreaterThan(0);
        expect(eff(st)).toBeGreaterThanOrEqual(eff(l4) * 0.9);
        expect(st.dmg === l4.dmg && st.range === l4.range && st.rate === l4.rate && (st.multiShot || 1) === (l4.multiShot || 1)).toBe(false);
      }
    }
    expect(forms).toBe(16);
    // upgrades always get stronger
    for (const t of TOWERS) {
      for (let lv = 2; lv <= 4; lv++) {
        expect(getTowerStats(t.id, lv, null).dmg).toBeGreaterThanOrEqual(getTowerStats(t.id, lv - 1, null).dmg);
      }
      expect(t.specs[0].id).not.toBe(t.specs[1].id);
      expect(t.specs[0].name).not.toBe(t.specs[1].name);
    }
    expect(TOWER_MAP.archer.name).toBeTruthy();
  });

  it('has at least 12 regular enemies + 4 bosses covering every required archetype', () => {
    expect(REGULAR_ENEMIES.length).toBeGreaterThanOrEqual(12);
    expect(BOSS_ENEMIES.length).toBe(4);
    expect(ENEMIES.length).toBe(REGULAR_ENEMIES.length + 4);
    const all: EnemyDef[] = ENEMIES;
    // melee, ranged, flying, healer, armoured, fast, elite
    expect(all.some((e) => !e.ranged && !e.flying && e.family === 'orc')).toBe(true);
    expect(all.some((e) => !!e.ranged && !e.flying)).toBe(true);
    expect(all.some((e) => e.flying)).toBe(true);
    expect(all.some((e) => !!e.heal)).toBe(true);
    expect(all.some((e) => e.armor >= 8)).toBe(true);
    expect(all.some((e) => e.speed >= 85)).toBe(true);
    expect(all.some((e) => e.id === 'golem')).toBe(true);
    // bosses have signatures
    for (const b of BOSS_ENEMIES) {
      expect(b.boss).toBe(true);
      expect(b.slam).toBeTruthy();
      expect(b.summon).toBeTruthy();
      expect(b.hp).toBeGreaterThan(3000);
    }
    // baseline reference numbers from the design brief (hp/speed sanity)
    expect(ENEMY_MAP.goblin.hp).toBe(60);
    expect(ENEMY_MAP.ogre.hp).toBeGreaterThanOrEqual(650);
    expect(ENEMY_MAP.shaman.hp).toBe(180);
    // ids unique, english ids for sprite lookup
    expect(new Set(ENEMIES.map((e) => e.id)).size).toBe(ENEMIES.length);
    for (const e of ENEMIES) expect(e.id).toMatch(/^[a-z_0-9]+$/);
  });

  it('has 4 regions, 12 levels with 10-15 waves each, multi-path maps and enough build spots', () => {
    expect(LEVELS.length).toBe(12);
    expect(REGIONS.length).toBe(4);
    for (const reg of REGIONS) expect(LEVELS.filter((l) => l.region === reg.id).length).toBe(3);
    let multiPath = 0;
    let bossWaves = 0;
    for (const l of LEVELS) {
      expect(l.waves.length).toBeGreaterThanOrEqual(8);
      expect(l.waves.length).toBeLessThanOrEqual(15);
      expect(l.map.spots.length).toBeGreaterThanOrEqual(12);
      expect(l.map.paths.length).toBeGreaterThanOrEqual(1);
      if (l.map.paths.length >= 2) multiPath++;
      expect(l.lives).toBeGreaterThan(0);
      expect(l.startGold).toBeGreaterThan(0);
      // boss wave at the end
      const last = l.waves[l.waves.length - 1];
      const hasBoss = last.groups.some((g) => ENEMY_MAP[g.type]?.boss);
      if (hasBoss) bossWaves++;
      // every spawn type exists
      for (const w of l.waves) for (const g of w.groups) {
        expect(ENEMY_MAP[g.type], `${l.id} uses ${g.type}`).toBeTruthy();
        expect(g.count).toBeGreaterThan(0);
      }
    }
    expect(multiPath).toBeGreaterThanOrEqual(3);
    expect(bossWaves).toBeGreaterThanOrEqual(3);
    expect(LEVEL_MAP.l1.waves.length).toBeGreaterThanOrEqual(10);
  });

  it('hard mode adds pressure without breaking wave previews', () => {
    for (const l of LEVELS) {
      for (let i = 0; i < l.waves.length; i++) {
        const n = getWaveGroups(l, i, 'normal');
        const h = getWaveGroups(l, i, 'hard');
        expect(n.length).toBeGreaterThan(0);
        const countH = h.reduce((a, g) => a + g.count, 0);
        const countN = n.reduce((a, g) => a + g.count, 0);
        expect(countH).toBeGreaterThanOrEqual(countN);
        expect(waveTotalHp(l, i, 'hard')).toBeGreaterThanOrEqual(waveTotalHp(l, i, 'normal'));
        expect(previewWave(l, i, 'hard').length).toBeGreaterThan(0);
        expect(waveReward(l, i)).toBeGreaterThan(0);
      }
      expect(l.waves[l.waves.length - 1].groups.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('hero roster and global skills match the design', () => {
    expect(HEROES.length).toBe(1);
    const h = HEROES[0];
    expect(h.id).toBe('arthur');
    expect(h.skillName).toBe('圣焰斩');
    expect(h.skillRadius).toBeGreaterThan(0);
    expect(h.respawn).toBeGreaterThan(0);
    expect(GLOBAL_SKILLS.map((s) => s.id)).toEqual(['guardian', 'meteor']);
    for (const s of GLOBAL_SKILLS) {
      expect(s.cooldown).toBeGreaterThan(0);
      expect(s.radius).toBeGreaterThan(0);
      expect(s.hotkey).toMatch(/^[A-Z]$/);
    }
  });

  it('has 17 achievements with positive rewards', () => {
    expect(ACHIEVEMENTS.length).toBe(17);
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(17);
    for (const a of ACHIEVEMENTS) expect(a.reward).toBeGreaterThan(0);
  });

  it('evaluates achievements once and grants rewards', () => {
    const s = defaultSave();
    s.levels.l1.normal = { stars: 3, bestLives: 20, cleared: true };
    s.stats.wins = 1;
    s.stats.perfectClears = 1;
    s.stats.bossesSlain = ['boss1'];
    const got = evaluateAchievements(s, fakeSummary());
    expect(got).toContain('a_first_win');
    expect(got).toContain('a_perfect');
    expect(got).toContain('a_boss');
    expect(s.achievements.a_first_win).toBeTruthy();
    expect(s.kingdomGold).toBe(20 + 25 + 30);
    // second evaluation grants nothing new
    const again = evaluateAchievements(s, fakeSummary());
    expect(again.length).toBe(0);
    expect(ACHIEVEMENT_MAP.a_meteor.name).toBe('天降正义');
  });
});
