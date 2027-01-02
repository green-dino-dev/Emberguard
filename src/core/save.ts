import { LEVELS } from '../data/waves';
import { TRIAL_IDS } from '../data/modes';
import { TECH_MAP } from '../data/tech';
import { ENEMY_MAP } from '../data/enemies';
import {
  HEROES,
  HERO_MAP,
  HERO_MAX_META_LEVEL,
  heroXpToNext,
  isHeroUnlocked,
} from '../data/heroes';
import { RELIC_MAP } from '../data/relics';
import type { HeroProgress, SaveData } from './types';

export const SAVE_KEY = 'emberguard.save';
export const CURRENT_VERSION = 2;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function memoryStorage(): StorageLike {
  const m = new Map<string, string>();
  return {
    getItem: (k) => (m.has(k) ? m.get(k)! : null),
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
}

let fallback: StorageLike | null = null;
export function getStorage(): StorageLike {
  try {
    if (typeof localStorage !== 'undefined') {
      const probe = '__ember_probe__';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return localStorage;
    }
  } catch {
    /* private mode or blocked */
  }
  if (!fallback) fallback = memoryStorage();
  return fallback;
}

function freshHeroes(): Record<string, HeroProgress> {
  const heroes: Record<string, HeroProgress> = {};
  for (const def of HEROES) heroes[def.id] = { level: 1, xp: 0 };
  return heroes;
}

export function defaultSave(): SaveData {
  const levels: SaveData['levels'] = {};
  for (const l of LEVELS) levels[l.id] = { normal: null, hard: null };
  const tech: Record<string, number> = {};
  for (const id of Object.keys(TECH_MAP)) tech[id] = 0;
  return {
    version: CURRENT_VERSION,
    levels,
    kingdomGold: 0,
    tech,
    hero: { level: 1, xp: 0 },
    heroes: freshHeroes(),
    activeHero: 'arthur',
    seenStory: [],
    achievements: {},
    stats: {
      kills: 0,
      wins: 0,
      towersBuilt: 0,
      goldEarned: 0,
      soldierKills: 0,
      heroKills: 0,
      heroSkillKills: 0,
      meteorsCast: 0,
      guardianCasts: 0,
      specsBuilt: 0,
      heroSkillCasts: 0,
      bestMeteorHits: 0,
      hardClears: 0,
      perfectClears: 0,
      playTime: 0,
      bossesSlain: [],
    },
    codex: [],
    trials: {},
    relics: [],
    settings: { music: 0.5, sfx: 0.7, muted: false, speed: 1 },
    tutorialDone: false,
  };
}

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** fills missing fields from defaults, keeps valid stored values */
function mergeDefaults<T>(def: T, raw: unknown): T {
  // A `null` default means "free-form slot" (e.g. a level record). Keep whatever
  // the stored save had there; dedicated sanitisers validate it afterwards.
  if (def === null || def === undefined) return (raw === undefined ? def : raw) as T;
  if (Array.isArray(def)) {
    return (Array.isArray(raw) ? raw : def) as T;
  }
  if (isObj(def)) {
    const out: Record<string, unknown> = {};
    const src = isObj(raw) ? raw : {};
    for (const k of Object.keys(def)) {
      out[k] = mergeDefaults((def as Record<string, unknown>)[k], src[k]);
    }
    // keep unknown extra keys from stored data for forward compatibility
    for (const k of Object.keys(src)) {
      if (!(k in out)) out[k] = src[k];
    }
    return out as T;
  }
  if (typeof def === 'number') {
    const n = Number(raw);
    return (Number.isFinite(n) && raw !== null && raw !== undefined && raw !== '' ? n : def) as T;
  }
  if (typeof def === 'boolean') return (typeof raw === 'boolean' ? raw : def) as T;
  if (typeof def === 'string') return (typeof raw === 'string' ? raw : def) as T;
  return def;
}

/**
 * Migration pipeline. Older save versions are upgraded step by step so that
 * future releases never break existing progress.
 */
export function migrateSave(raw: unknown): SaveData {
  const def = defaultSave();
  if (!isObj(raw)) return def;

  // ---- legacy shape (pre-versioned) --------------------------------------
  const legacy = { ...raw } as Record<string, unknown>;
  if (legacy.version === undefined || legacy.version === 0) {
    if (typeof legacy.gold === 'number' && legacy.kingdomGold === undefined) legacy.kingdomGold = legacy.gold;
    if (isObj(legacy.stars) && legacy.levels === undefined) {
      const lv: Record<string, unknown> = {};
      for (const [id, stars] of Object.entries(legacy.stars as Record<string, unknown>)) {
        if (typeof stars === 'number' && stars > 0) lv[id] = { normal: { stars, bestLives: 20, cleared: true }, hard: null };
      }
      legacy.levels = lv;
    }
    legacy.version = 1;
  }

  // ---- stepwise migrations (v1 -> v2 -> ...) ------------------------------
  // v1 → v2 (V1.3 "Crown & Conspiracy"): multi-hero roster, active hero pick,
  // cutscene log. The old single `hero` becomes Arthur's record.
  if (Number(legacy.version) < 2) {
    const heroesRaw: Record<string, unknown> = isObj(legacy.heroes) ? { ...legacy.heroes } : {};
    if (isObj(legacy.hero) && !isObj(heroesRaw.arthur)) heroesRaw.arthur = legacy.hero;
    // a more generous legacy shape may carry a flat heroLevel
    if (typeof legacy.heroLevel === 'number' && !isObj(heroesRaw.arthur)) {
      heroesRaw.arthur = { level: legacy.heroLevel, xp: 0 };
    }
    legacy.heroes = heroesRaw;
    if (typeof legacy.activeHero !== 'string') legacy.activeHero = 'arthur';
    if (!Array.isArray(legacy.seenStory)) legacy.seenStory = [];
    legacy.version = 2;
  }

  const merged = mergeDefaults(def, legacy);
  merged.version = CURRENT_VERSION;

  // ---- sanitise -----------------------------------------------------------
  const levelsOut: SaveData['levels'] = {};
  for (const l of LEVELS) {
    const rec = merged.levels?.[l.id];
    levelsOut[l.id] = {
      normal: sanitizeRecord(rec?.normal),
      hard: sanitizeRecord(rec?.hard),
    };
  }
  merged.levels = levelsOut;

  for (const id of Object.keys(TECH_MAP)) {
    const t = TECH_MAP[id];
    merged.tech[id] = Math.max(0, Math.min(t.maxLevel, Math.floor(Number(merged.tech[id]) || 0)));
  }

  // heroes: rebuild a clean roster; the legacy top-level `hero` (if present in
  // the stored payload) is treated as the authoritative copy of the active
  // hero's progress so older hand-edited saves keep working.
  const rawHeroes = isObj((legacy as Record<string, unknown>).heroes) ? (legacy as Record<string, unknown>).heroes as Record<string, unknown> : {};
  const heroesOut: Record<string, HeroProgress> = {};
  for (const h of HEROES) {
    const src = isObj(rawHeroes[h.id]) ? (rawHeroes[h.id] as Record<string, unknown>) : {};
    const level = Math.max(1, Math.min(HERO_MAX_META_LEVEL, Math.floor(Number(src.level) || 1)));
    const xp = Math.max(0, Math.floor(Number(src.xp) || 0));
    heroesOut[h.id] = { level, xp };
  }
  let activeHero = typeof merged.activeHero === 'string' && HERO_MAP[merged.activeHero] ? merged.activeHero : 'arthur';
  merged.heroes = heroesOut;
  if (isHeroUnlocked(merged, activeHero) === false) activeHero = 'arthur';
  merged.activeHero = activeHero;

  const legacyHero = isObj((legacy as Record<string, unknown>).hero)
    ? ((legacy as Record<string, unknown>).hero as Record<string, unknown>)
    : null;
  if (legacyHero && (Number(raw.version) || 0) >= 2) {
    // top-level mirror wins when it was modified after the roster (round-trip)
    const level = Math.max(1, Math.min(HERO_MAX_META_LEVEL, Math.floor(Number(legacyHero.level) || 1)));
    const xp = Math.max(0, Math.floor(Number(legacyHero.xp) || 0));
    merged.heroes[activeHero] = { level, xp };
  }
  // keep `hero` as a live mirror of the active hero
  merged.hero = merged.heroes[activeHero];

  const seen = Array.isArray(merged.seenStory) ? merged.seenStory : [];
  merged.seenStory = [...new Set(seen.filter((v): v is string => typeof v === 'string' && v.length > 0))];

  merged.kingdomGold = Math.max(0, Math.floor(merged.kingdomGold || 0));
  merged.codex = [...new Set(merged.codex.filter((id) => !!ENEMY_MAP[id]))];
  // collectible relics (V1.5): unknown ids are dropped, duplicates collapsed
  merged.relics = [...new Set((Array.isArray(merged.relics) ? merged.relics : []).filter((id): id is string => typeof id === 'string' && !!RELIC_MAP[id]))];
  // trial mode records (V2.0): keep only known trials and clamp values
  const trialsOut: SaveData['trials'] = {};
  const rawTrials = isObj(merged.trials) ? (merged.trials as Record<string, unknown>) : {};
  for (const t of TRIAL_IDS) {
    const r = rawTrials[t];
    if (!isObj(r)) continue;
    const bestWave = Math.max(0, Math.floor(Number(r.bestWave) || 0));
    const cleared = !!r.cleared;
    if (bestWave <= 0 && !cleared) continue;
    trialsOut[t] = {
      bestWave,
      cleared,
      bestTime: Math.max(0, Number(r.bestTime) || 0),
      runs: Math.max(0, Math.floor(Number(r.runs) || 0)),
    };
  }
  merged.trials = trialsOut;
  merged.settings.music = clamp01(merged.settings.music);
  merged.settings.sfx = clamp01(merged.settings.sfx);
  merged.settings.muted = !!merged.settings.muted;
  if (![1, 2, 3].includes(merged.settings.speed)) merged.settings.speed = 1;
  if (!Array.isArray(merged.stats.bossesSlain)) merged.stats.bossesSlain = [];
  return merged;
}

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0.5;
  return Math.max(0, Math.min(1, v));
}

function sanitizeRecord(rec: unknown): { stars: number; bestLives: number; cleared: boolean } | null {
  if (!isObj(rec)) return null;
  const stars = Math.max(0, Math.min(3, Math.floor(Number(rec.stars) || 0)));
  if (stars <= 0 && !rec.cleared) return null;
  return { stars, bestLives: Math.max(0, Math.floor(Number(rec.bestLives) || 0)), cleared: !!rec.cleared || stars > 0 };
}

export function loadSave(storage: StorageLike = getStorage()): SaveData {
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    return migrateSave(JSON.parse(raw));
  } catch {
    return defaultSave();
  }
}

export function writeSave(save: SaveData, storage: StorageLike = getStorage()): void {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    /* quota exceeded / disabled storage — keep playing with in-memory state */
  }
}

export function resetSave(storage: StorageLike = getStorage()): SaveData {
  const s = defaultSave();
  writeSave(s, storage);
  return s;
}

// ------------------------------------------------------------- convenience --
export function addHeroXp(save: SaveData, xp: number, heroId?: string): { levelsGained: number } {
  const id = heroId && HERO_MAP[heroId] ? heroId : save.activeHero && HERO_MAP[save.activeHero] ? save.activeHero : 'arthur';
  const h = save.heroes[id] ?? (save.heroes[id] = { level: 1, xp: 0 });
  let gained = 0;
  h.xp += xp;
  while (h.xp >= heroXpToNext(h.level) && h.level < HERO_MAX_META_LEVEL) {
    h.xp -= heroXpToNext(h.level);
    h.level += 1;
    gained += 1;
  }
  if (h.level >= HERO_MAX_META_LEVEL) h.xp = Math.min(h.xp, heroXpToNext(h.level));
  if (id === save.activeHero) save.hero = h;
  return { levelsGained: gained };
}

/** switch the active hero (only if the roster slot exists) */
export function setActiveHero(save: SaveData, heroId: string): boolean {
  if (!HERO_MAP[heroId] || !save.heroes[heroId]) return false;
  save.activeHero = heroId;
  save.hero = save.heroes[heroId];
  return true;
}
