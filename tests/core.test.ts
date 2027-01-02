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
  setActiveHero,
  writeSave,
  type StorageLike,
} from '../src/core/save';
import type { EnemyDef, SaveData } from '../src/core/types';
import { ACHIEVEMENTS, ACHIEVEMENT_MAP, evaluateAchievements, type BattleSummary } from '../src/data/achievements';
import { BOSS_ENEMIES, ENEMIES, ENEMY_MAP, REGULAR_ENEMIES } from '../src/data/enemies';
import { GLOBAL_SKILLS, HEROES, HERO_MAX_META_LEVEL, HERO_MAP, heroMetaBonus, heroXpToNext, isHeroUnlocked, unlockedHeroCount } from '../src/data/heroes';
import { LORE, LORE_CATEGORIES, loreProgress, unlockedLore } from '../src/data/lore';
import { CUTSCENES, SPEAKERS, eligibleCutscenes, markCutsceneSeen, pendingCutscene } from '../src/data/story';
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
    expect(s.heroes).toEqual({
      arthur: { level: 1, xp: 0 }, lyra: { level: 1, xp: 0 }, sera: { level: 1, xp: 0 }, livia: { level: 1, xp: 0 },
      mira: { level: 1, xp: 0 }, kail: { level: 1, xp: 0 },
    });
    expect(s.activeHero).toBe('arthur');
    expect(s.seenStory).toEqual([]);
    expect(s.relics).toEqual([]);
    expect(CURRENT_VERSION).toBe(2);
    expect(s.kingdomGold).toBe(0);
    expect(s.tutorialDone).toBe(false);
  });

  it('migrates v1 saves into the v2 multi-hero shape without losing progress', () => {
    const s = migrateSave({
      version: 1, kingdomGold: 120, hero: { level: 5, xp: 40 },
      levels: { l1: { normal: { stars: 3, bestLives: 20, cleared: true } } },
    });
    expect(s.version).toBe(2);
    expect(s.heroes.arthur).toEqual({ level: 5, xp: 40 });
    expect(s.hero).toEqual({ level: 5, xp: 40 });
    expect(s.activeHero).toBe('arthur');
    expect(s.heroes.lyra).toEqual({ level: 1, xp: 0 });
    expect(s.heroes.sera).toEqual({ level: 1, xp: 0 });
    expect(s.heroes.livia).toEqual({ level: 1, xp: 0 });
    expect(s.heroes.mira).toEqual({ level: 1, xp: 0 });
    expect(s.heroes.kail).toEqual({ level: 1, xp: 0 });
    expect(s.relics).toEqual([]);
    expect(s.seenStory).toEqual([]);
    expect(s.kingdomGold).toBe(120);
    expect(s.levels.l1.normal?.cleared).toBe(true);
  });

  it('tracks per-hero progression and the active hero', () => {
    const s = defaultSave();
    expect(setActiveHero(s, 'lyra')).toBe(true);
    expect(s.activeHero).toBe('lyra');
    expect(s.hero).toEqual({ level: 1, xp: 0 });
    addHeroXp(s, heroXpToNext(1) + 5, 'lyra');
    expect(s.heroes.lyra).toEqual({ level: 2, xp: 5 });
    expect(s.hero).toEqual({ level: 2, xp: 5 });
    expect(s.heroes.arthur).toEqual({ level: 1, xp: 0 });
    // xp for a non-active hero never leaks into the active hero's mirror
    addHeroXp(s, 100, 'arthur');
    expect(s.heroes.arthur).toEqual({ level: 1, xp: 100 });
    expect(s.heroes.lyra).toEqual({ level: 2, xp: 5 });
    expect(s.hero).toEqual({ level: 2, xp: 5 });
    expect(setActiveHero(s, 'nobody')).toBe(false);
    expect(s.activeHero).toBe('lyra');
    // seenStory is sanitised to a unique string list on load
    s.seenStory = ['cs_act2', 'cs_act2', 42 as unknown as string, 'cs_finale'];
    // relics are sanitised the same way: unknown ids and duplicates are dropped
    s.relics = ['r_tide_shell', 'r_tide_shell', 'not_a_relic', 7 as unknown as string];
    const back = migrateSave(JSON.parse(JSON.stringify(s)));
    expect(back.seenStory).toEqual(['cs_act2', 'cs_finale']);
    expect(back.relics).toEqual(['r_tide_shell']);
    // a V1.4 save (version 2, no relics field) loads cleanly and gains an empty collection
    const old = migrateSave({ version: 2, activeHero: 'sera', heroes: { sera: { level: 4, xp: 10 } }, levels: { l1: { normal: { stars: 3, bestLives: 20, cleared: true } } } });
    expect(old.version).toBe(2);
    expect(old.relics).toEqual([]);
    expect(old.heroes.sera).toEqual({ level: 4, xp: 10 });
    expect(old.heroes.mira).toEqual({ level: 1, xp: 0 });
    expect(old.levels.l1.normal?.cleared).toBe(true);
  });

  it('unlocks the optional heroes by clearing their home region', () => {
    const s = defaultSave();
    expect(isHeroUnlocked(s, 'arthur')).toBe(true);
    expect(isHeroUnlocked(s, 'lyra')).toBe(false);
    expect(isHeroUnlocked(s, 'sera')).toBe(false);
    expect(isHeroUnlocked(s, 'livia')).toBe(false);
    expect(unlockedHeroCount(s)).toBe(1);
    for (const id of ['l1', 'l2', 'l3']) s.levels[id].normal = { stars: 3, bestLives: 20, cleared: true };
    expect(isHeroUnlocked(s, 'lyra')).toBe(true);
    expect(unlockedHeroCount(s)).toBe(2);
    expect(isHeroUnlocked(s, 'sera')).toBe(false);
    for (const id of ['l4', 'l5', 'l6']) s.levels[id].normal = { stars: 3, bestLives: 20, cleared: true };
    expect(isHeroUnlocked(s, 'sera')).toBe(true);
    expect(unlockedHeroCount(s)).toBe(3);
    for (const id of ['l7', 'l8', 'l9']) s.levels[id].normal = { stars: 3, bestLives: 20, cleared: true };
    expect(isHeroUnlocked(s, 'livia')).toBe(true);
    expect(unlockedHeroCount(s)).toBe(4);
    // V1.5 heroes sit deeper in the far lands
    expect(isHeroUnlocked(s, 'mira')).toBe(false);
    expect(isHeroUnlocked(s, 'kail')).toBe(false);
    for (const id of ['l19', 'l20', 'l21']) s.levels[id].normal = { stars: 3, bestLives: 20, cleared: true };
    expect(isHeroUnlocked(s, 'mira')).toBe(true);
    expect(unlockedHeroCount(s)).toBe(5);
    expect(isHeroUnlocked(s, 'kail')).toBe(false);
    for (const id of ['l28', 'l29', 'l30']) s.levels[id].normal = { stars: 3, bestLives: 20, cleared: true };
    expect(isHeroUnlocked(s, 'kail')).toBe(true);
    expect(unlockedHeroCount(s)).toBe(6);
    expect(isHeroUnlocked(s, 'ghost')).toBe(false);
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
    expect(REGIONS.length).toBe(13);
    expect(REGIONS.map((r) => r.id)).toEqual(['verdant', 'frostforge', 'ember', 'dragonpeak', 'crown', 'longnight', 'tide', 'dune', 'glacier', 'crystal', 'sky', 'astral', 'mire']);
    const all = new Set(LEVELS.map((l) => l.id));
    for (const reg of REGIONS) {
      expect(reg.unlockAfter === null || all.has(LEVELS.find((l) => l.region === reg.unlockAfter)!.id)).toBe(true);
    }
    const firstNine = new Set(['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9']);
    const firstTwelve = new Set([...firstNine, 'l10', 'l11', 'l12']);
    const firstFifteen = new Set([...firstTwelve, 'l13', 'l14', 'l15']);
    expect(isRegionUnlocked('crown', firstTwelve)).toBe(true);
    expect(isRegionUnlocked('longnight', firstTwelve)).toBe(false);
    expect(isRegionUnlocked('longnight', firstFifteen)).toBe(true);
    expect(isLevelUnlocked('l13', firstTwelve)).toBe(true);
    expect(isLevelUnlocked('l16', firstFifteen)).toBe(true);
    expect(isLevelUnlocked('l16', firstTwelve)).toBe(false);
    // the far lands unlock one region at a time after the long night
    const firstEighteen = new Set(LEVELS.slice(0, 18).map((l) => l.id));
    expect(isRegionUnlocked('tide', firstEighteen)).toBe(true);
    expect(isRegionUnlocked('dune', firstEighteen)).toBe(false);
    expect(isRegionUnlocked('dune', new Set([...firstEighteen, 'l19', 'l20', 'l21']))).toBe(true);
    expect(isLevelUnlocked('l19', firstEighteen)).toBe(true);
    expect(isLevelUnlocked('l22', firstEighteen)).toBe(false);
    expect(isLevelUnlocked('l36', new Set(LEVELS.slice(0, 35).map((l) => l.id)))).toBe(true);
    expect(isRegionUnlocked('astral', new Set(LEVELS.slice(0, 33).map((l) => l.id)))).toBe(true);
    // V2.1 third act: 余烬泽野 unlocks after the astral chapter, one level at a time
    const first36 = new Set(LEVELS.slice(0, 36).map((l) => l.id));
    expect(isRegionUnlocked('mire', first36)).toBe(true);
    expect(isRegionUnlocked('mire', new Set(LEVELS.slice(0, 35).map((l) => l.id)))).toBe(false);
    expect(isLevelUnlocked('l37', first36)).toBe(true);
    expect(isLevelUnlocked('l38', first36)).toBe(false);
    expect(isLevelUnlocked('l39', new Set([...first36, 'l37', 'l38']))).toBe(true);
    for (const l of LEVELS) expect(isLevelUnlocked(l.id, all)).toBe(true);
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
  it('has 6 base towers (4 original + frost/banner) with agreed costs, 4 levels and 2 specialisations each', () => {
    expect(TOWERS.map((t) => [t.id, t.levels[0].cost])).toEqual([
      ['archer', 70], ['barracks', 80], ['mage', 100], ['artillery', 125], ['frost', 90], ['banner', 110],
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
        const eff = (x: typeof st) => (x.auraRadius > 0
          ? (x.auraRate * 100 + x.auraDmg * 100 + x.auraBurnDps + x.auraShred * 5 + x.auraBounty * 8 + (x.income / Math.max(1, x.incomeInterval)) * 12) * x.auraRadius
          : x.soldiers ? x.soldiers.dmg * x.soldiers.count / x.soldiers.attackInterval : x.dmg * x.rate * (x.multiShot || 1));
        expect(eff(st)).toBeGreaterThan(0);
        expect(eff(st)).toBeGreaterThanOrEqual(eff(l4) * 0.9);
        expect(st.dmg === l4.dmg && st.range === l4.range && st.rate === l4.rate && (st.multiShot || 1) === (l4.multiShot || 1)).toBe(false);
      }
    }
    expect(forms).toBe(24);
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

  it('has 48 regular enemies + 15 bosses covering every required archetype', () => {
    expect(REGULAR_ENEMIES.length).toBe(48);
    expect(BOSS_ENEMIES.length).toBe(15);
    expect(ENEMIES.length).toBe(REGULAR_ENEMIES.length + 15);
    expect(ENEMIES.length).toBe(63);
    for (const id of ['mirefang', 'bogshade', 'bogwarden', 'mirepriest', 'clockwork', 'furnaceknight', 'bomber', 'emberling', 'flamewraith', 'halochampion', 'voidherald', 'cinderlord', 'boss13', 'boss14', 'boss15']) {
      expect(ENEMY_MAP[id], `missing ${id}`).toBeTruthy();
    }
    // V2.0 mechanics are present in the roster
    const allDefs: EnemyDef[] = ENEMIES;
    expect(allDefs.some((e) => !!e.shield)).toBe(true);
    expect(allDefs.some((e) => !!e.stealth)).toBe(true);
    expect(allDefs.some((e) => !!e.ward)).toBe(true);
    expect(allDefs.some((e) => !!e.split)).toBe(true);
    for (const id of ['oathbreaker', 'inquisitor', 'chaplain', 'eclipse', 'duskblade', 'boss5', 'boss6',
      'drowned', 'siren', 'crab', 'boss7', 'sandguard', 'scorpion', 'duskpriest', 'boss8',
      'icehusk', 'frostshade', 'mammoth', 'boss9', 'shardling', 'gemeye', 'crystalwarden', 'boss10',
      'harpy', 'cloudknight', 'stormcaller', 'boss11', 'starling', 'voidpriest', 'meteorite', 'boss12']) {
      expect(ENEMY_MAP[id], `missing ${id}`).toBeTruthy();
    }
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

  it('has 13 regions, 39 levels with 8-15 waves each, multi-path maps and enough build spots', () => {
    expect(LEVELS.length).toBe(39);
    expect(REGIONS.length).toBe(13);
    for (const reg of REGIONS) expect(LEVELS.filter((l) => l.region === reg.id).length).toBe(3);
    expect(LEVELS.map((l) => l.index)).toEqual(LEVELS.map((_, i) => i));
    let multiPath = 0;
    let bossWaves = 0;
    let bossLevels = 0;
    let storyLevels = 0;
    for (const l of LEVELS) {
      expect(l.waves.length).toBeGreaterThanOrEqual(8);
      expect(l.waves.length).toBeLessThanOrEqual(15);
      expect(l.map.spots.length).toBeGreaterThanOrEqual(12);
      expect(l.map.paths.length).toBeGreaterThanOrEqual(1);
      if (l.map.paths.length >= 2) multiPath++;
      if (l.story?.length) storyLevels++;
      expect(l.lives).toBeGreaterThan(0);
      expect(l.startGold).toBeGreaterThan(0);
      // boss wave at the end
      const last = l.waves[l.waves.length - 1];
      const hasBoss = last.groups.some((g) => ENEMY_MAP[g.type]?.boss);
      if (hasBoss) { bossWaves++; bossLevels++; }
      // every spawn type exists
      for (const w of l.waves) for (const g of w.groups) {
        expect(ENEMY_MAP[g.type], `${l.id} uses ${g.type}`).toBeTruthy();
        expect(g.count).toBeGreaterThan(0);
      }
    }
    expect(multiPath).toBeGreaterThanOrEqual(12);
    expect(bossWaves).toBeGreaterThanOrEqual(12);
    expect(bossLevels).toBeGreaterThanOrEqual(12);
    expect(storyLevels).toBeGreaterThanOrEqual(18);
    expect(LEVEL_MAP.l1.waves.length).toBeGreaterThanOrEqual(10);
    // finale fields the end boss in two consecutive waves
    const finaleBosses = LEVEL_MAP.l18.waves.filter((wv) => wv.groups.some((g) => g.type === 'boss6')).length;
    expect(finaleBosses).toBe(2);
    const farFinaleBosses = LEVEL_MAP.l36.waves.filter((wv) => wv.groups.some((g) => g.type === 'boss12')).length;
    expect(farFinaleBosses).toBe(2);
    // V2.1 third-act finale fields 回声之喉·墨迦 in two consecutive waves too
    const beyondFinaleBosses = LEVEL_MAP.l39.waves.filter((wv) => wv.groups.some((g) => g.type === 'boss13')).length;
    expect(beyondFinaleBosses).toBe(2);
    for (const id of ['l37', 'l38', 'l39']) {
      const lv = LEVEL_MAP[id];
      expect(lv.region).toBe('mire');
      expect(lv.theme).toBe('swamp');
      expect(lv.map.spots.length).toBeGreaterThanOrEqual(12);
    }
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
    expect(HEROES.map((h) => h.id)).toEqual(['arthur', 'lyra', 'sera', 'livia', 'mira', 'kail']);
    const [arthur, lyra, sera, livia, mira, kail] = HEROES;
    expect(arthur.skillName).toBe('圣焰斩');
    expect(arthur.attackType).toBe('melee');
    expect(arthur.damageType).toBe('physical');
    expect(arthur.skillType).toBe('true');
    expect(lyra.attackType).toBe('ranged');
    expect(lyra.flyHit).toBe(true);
    expect(lyra.skillStun).toBeGreaterThan(0);
    expect(sera.attackType).toBe('ranged');
    expect(sera.damageType).toBe('magic');
    expect(sera.splash).toBeGreaterThan(0);
    expect(livia.attackType).toBe('ranged');
    expect(livia.skillAllyHealPct).toBeGreaterThan(0);
    expect(livia.auraHeal?.amount).toBeGreaterThan(0);
    expect(arthur.unlockRegion).toBeNull();
    expect(lyra.unlockRegion).toBe('verdant');
    expect(sera.unlockRegion).toBe('frostforge');
    expect(livia.unlockRegion).toBe('ember');
    expect(mira.attackType).toBe('ranged');
    expect(mira.damageType).toBe('magic');
    expect(mira.skillKind).toBe('nova');
    expect(mira.unlockRegion).toBe('tide');
    expect(kail.attackType).toBe('melee');
    expect(kail.skillKind).toBe('slash');
    expect(kail.unlockRegion).toBe('crystal');
    expect(Object.keys(HERO_MAP).sort()).toEqual(['arthur', 'kail', 'livia', 'lyra', 'mira', 'sera']);
    for (const h of HEROES) {
      expect(h.skillRadius).toBeGreaterThan(0);
      expect(h.respawn).toBeGreaterThan(0);
      expect(h.skillCooldown).toBeGreaterThan(0);
      expect(h.skillMult).toBeGreaterThan(0);
      expect(h.hp).toBeGreaterThan(0);
      expect(h.dmg).toBeGreaterThan(0);
      expect(h.roleLabel.length).toBeGreaterThan(0);
      expect(h.unlockText.length).toBeGreaterThan(0);
      expect(h.skillDesc.length).toBeGreaterThan(10);
    }
    // ranged heroes never block the road; only the melee knight does
    expect(HEROES.filter((h) => h.attackType === 'melee').map((h) => h.id)).toEqual(['arthur', 'kail']);
    expect(GLOBAL_SKILLS.map((s) => s.id)).toEqual(['guardian', 'meteor']);
    for (const s of GLOBAL_SKILLS) {
      expect(s.cooldown).toBeGreaterThan(0);
      expect(s.radius).toBeGreaterThan(0);
      expect(s.hotkey).toMatch(/^[A-Z]$/);
    }
  });

  it('has 57 achievements with positive rewards, including trial badges', () => {
    expect(ACHIEVEMENTS.length).toBe(57);
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(57);
    for (const a of ACHIEVEMENTS) expect(a.reward).toBeGreaterThan(0);
    for (const id of ['a_companions', 'a_hero_max', 'a_lore', 'a_act5', 'a_act6', 'a_veteran', 'a_iron',
      'a_act7', 'a_act8', 'a_act9', 'a_act10', 'a_act11', 'a_act12', 'a_relic1', 'a_relic2', 'a_relic3', 'a_relic_all', 'a_hard_all', 'a_codex3', 'a_lore4',
      'a_act13', 'a_mire_boss', 'a_beyond_all', 'a_trial_first', 'a_trial_bog', 'a_trial_astral', 'a_trial_bossrush', 'a_trial_waves', 'a_trial_triple']) {
      expect(ACHIEVEMENT_MAP[id], `missing achievement ${id}`).toBeTruthy();
    }
    // every trial carries its own achievement badge
    for (const tid of ['trial_bog', 'trial_astral', 'trial_bossrush']) {
      expect(ACHIEVEMENTS.some((a) => a.trialId === tid), `trial badge for ${tid}`).toBe(true);
    }
  });

  it('collects the 66-entry world chronicle across four sections as the campaign advances', () => {
    expect(LORE.length).toBe(66);
    expect(LORE_CATEGORIES.map((c) => c.id)).toEqual(['chapter', 'world', 'figure', 'secret']);
    expect(new Set(LORE.map((e) => e.id)).size).toBe(66);
    for (const c of LORE_CATEGORIES) {
      expect(LORE.filter((e) => e.cat === c.id).length).toBeGreaterThanOrEqual(6);
      expect(c.name.length).toBeGreaterThan(0);
    }
    for (const e of LORE) {
      expect(e.title.length).toBeGreaterThan(0);
      expect(e.text.length).toBeGreaterThan(20);
      expect(e.how.length).toBeGreaterThan(0);
    }
    const s = defaultSave();
    // 初火 and 亚瑟 are known from the very first launch
    expect(unlockedLore(s).map((e) => e.id).sort()).toEqual(['f_arthur', 'w_firstflame']);
    expect(loreProgress(s).got).toBe(2);
    s.levels.l1.normal = { stars: 3, bestLives: 20, cleared: true };
    expect(loreProgress(s).got).toBe(3);
    for (const l of LEVELS) s.levels[l.id].normal = { stars: 3, bestLives: 20, cleared: true };
    expect(loreProgress(s).got).toBe(66);
    for (const c of LORE_CATEGORIES) {
      const p = loreProgress(s, c.id);
      expect(p.got).toBe(p.total);
    }
  });

  it('triggers chapter cutscenes once when a region is cleared', () => {
    expect(CUTSCENES.length).toBe(14);
    expect(CUTSCENES.map((c) => c.id)).toEqual(['cs_act2', 'cs_act3', 'cs_act4', 'cs_act5', 'cs_act6', 'cs_finale',
      'cs_act7', 'cs_act8', 'cs_act9', 'cs_act10', 'cs_act11', 'cs_act12', 'cs_finale2', 'cs_act13']);
    for (const c of CUTSCENES) {
      expect(c.lines.length).toBeGreaterThanOrEqual(6);
      expect(c.title.length).toBeGreaterThan(0);
      for (const line of c.lines) {
        expect(line.text.length).toBeGreaterThan(0);
        if (line.who) expect(SPEAKERS[line.who], `${c.id} speaker ${line.who}`).toBeTruthy();
      }
    }
    const s = defaultSave();
    expect(eligibleCutscenes(s)).toEqual([]);
    expect(pendingCutscene(s)).toBeNull();
    for (const id of ['l1', 'l2', 'l3']) s.levels[id].normal = { stars: 3, bestLives: 20, cleared: true };
    expect(eligibleCutscenes(s).map((c) => c.id)).toEqual(['cs_act2']);
    const c = pendingCutscene(s)!;
    expect(c.id).toBe('cs_act2');
    markCutsceneSeen(s, c.id);
    expect(pendingCutscene(s)).toBeNull();
    // marking twice never duplicates the record
    markCutsceneSeen(s, c.id);
    expect(s.seenStory.filter((x) => x === c.id).length).toBe(1);
    // clearing everything makes every chapter cutscene eligible, in story order
    for (const l of LEVELS) s.levels[l.id].normal = { stars: 3, bestLives: 20, cleared: true };
    expect(eligibleCutscenes(s).map((x) => x.id)).toEqual(['cs_act3', 'cs_act4', 'cs_act5', 'cs_act6', 'cs_finale',
      'cs_act7', 'cs_act8', 'cs_act9', 'cs_act10', 'cs_act11', 'cs_act12', 'cs_finale2', 'cs_act13']);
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
