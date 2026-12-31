// ============================================================================
// Emberguard — shared type definitions (data-driven design)
// ============================================================================

export type DamageType = 'physical' | 'magic' | 'true';
export type TowerId = 'archer' | 'barracks' | 'mage' | 'artillery';
export type TowerKind = TowerId;
export type RegionId = 'verdant' | 'frostforge' | 'ember' | 'dragonpeak';
export type Difficulty = 'normal' | 'hard';
export type ThemeId = 'meadow' | 'autumn' | 'swamp' | 'snow' | 'forge' | 'ice' | 'ash' | 'lava' | 'citadel' | 'storm';

// ---------------------------------------------------------------- towers ----
export interface SoldierDef {
  count: number;
  hp: number;
  dmg: number;
  armor: number;
  attackInterval: number;
  respawn: number;
  /** engagement leash radius around the rally point */
  leash: number;
  speed: number;
  label: string;
}

export interface TowerLevelDef {
  /** cost to build (L1) or to upgrade INTO this level (L2..L4) */
  cost: number;
  damageType: DamageType;
  /** damage per hit */
  dmg: number;
  /** range in logical px (for barracks: max distance of rally point from tower) */
  range: number;
  /** attacks per second */
  rate: number;
  projSpeed?: number;
  /** splash radius in px (artillery) */
  splash?: number;
  soldiers?: SoldierDef;
  /** short text describing what this level adds */
  upgradeText: string;
}

export interface TowerSpecDef {
  id: string;
  name: string;
  title: string;
  desc: string;
  upgradeText: string;
  cost: number;
  damageType: DamageType;
  dmg: number;
  range: number;
  rate: number;
  projSpeed?: number;
  splash?: number;
  soldiers?: SoldierDef;
  // special mechanics
  chain?: number;
  chainRange?: number;
  chainFalloff?: number;
  burnDps?: number;
  burnDur?: number;
  stun?: number;
  multiShot?: number;
  critEvery?: number;
  critMult?: number;
  /** gold bonus per kill credited to this tower */
  bountyGold?: number;
}

export interface TowerDef {
  id: TowerId;
  name: string;
  title: string;
  desc: string;
  role: string;
  damageType: DamageType;
  hotkey: string;
  accent: string;
  levels: TowerLevelDef[]; // 4 levels (index 0 = L1)
  specs: TowerSpecDef[]; // 2 specialization branches (available at L4)
}

// --------------------------------------------------------------- enemies ----
export interface HealAbility {
  amount: number;
  radius: number;
  interval: number;
  maxTargets: number;
}
export interface RangedAbility {
  range: number;
  dmg: number;
  interval: number;
  projSpeed: number;
  dmgType?: DamageType;
}
export interface SummonAbility {
  type: string;
  count: number;
  interval: number;
  firstDelay: number;
  maxTotal: number;
}
export interface SlamAbility {
  radius: number;
  dmg: number;
  interval: number;
  stun: number;
  firstDelay: number;
}

export interface EnemyDef {
  id: string;
  name: string;
  title: string;
  desc: string;
  lore: string;
  hint: string;
  /** glyph used for the codex / silhouette */
  family: 'goblin' | 'beast' | 'orc' | 'ogre' | 'shaman' | 'healer' | 'bat' | 'skeleton' | 'axe' | 'golem' | 'cultist' | 'drake' | 'boss1' | 'boss2' | 'boss3' | 'boss4';
  hp: number;
  speed: number;
  armor: number;
  /** magic resistance as a fraction 0..0.9 */
  mr: number;
  dmg: number;
  attackInterval: number;
  gold: number;
  /** lives lost when this enemy reaches the exit (default 1) */
  livesCost?: number;
  flying?: boolean;
  boss?: boolean;
  /** draw scale multiplier for the sprite */
  scale?: number;
  heal?: HealAbility;
  ranged?: RangedAbility;
  summon?: SummonAbility;
  slam?: SlamAbility;
  enrage?: boolean;
  region: RegionId | 'any';
}

// ---------------------------------------------------------------- skills ----
export interface HeroDef {
  id: string;
  name: string;
  title: string;
  desc: string;
  hp: number;
  dmg: number;
  armor: number;
  range: number;
  attackInterval: number;
  speed: number;
  respawn: number;
  hpPerLevel: number;
  dmgPerLevel: number;
  skillName: string;
  skillDesc: string;
  skillRadius: number;
  skillMult: number;
  skillBurnDps: number;
  skillBurnDur: number;
  skillCooldown: number;
  skillHealPct: number;
}

export interface GlobalSkillDef {
  id: 'guardian' | 'meteor';
  name: string;
  desc: string;
  hotkey: string;
  cooldown: number;
  /** initial cooldown at battle start (seconds) */
  startCooldown: number;
  targeting: 'ground';
  radius: number; // preview radius
}

// ------------------------------------------------------------------ maps ----
export interface MapPathDef {
  /** waypoints in tile units (may start off-map at -1 or 30) */
  pts: [number, number][];
}

export type TerrainKind = 'water' | 'lava' | 'ice' | 'stone' | 'dark' | 'sand' | 'forest' | 'ash' | 'moss';
export interface TerrainPatch {
  kind: TerrainKind;
  x: number;
  y: number;
  rx: number;
  ry: number;
}
export interface MapPropDef {
  kind: string;
  x: number; // tile coords
  y: number;
  scale?: number;
}

export interface MapDef {
  id: string;
  theme: ThemeId;
  seed: number;
  paths: MapPathDef[];
  /** fixed build spots, tile coordinates */
  spots: [number, number][];
  patches?: TerrainPatch[];
  /** hand placed landmark props (tile coords) */
  props?: MapPropDef[];
  heroStart: [number, number];
  /** decoration density multiplier */
  density?: number;
}

// ----------------------------------------------------------------- waves ----
export interface SpawnGroup {
  type: string;
  count: number;
  /** seconds between spawns inside this group */
  interval: number;
  /** delay before this group starts, seconds after wave start */
  delay?: number;
  /** which path index to use (default 0; if path index >= paths.length wraps around) */
  path?: number;
  /** override spawn spacing for boss-style single spawns */
  hpMult?: number;
}
export interface WaveDef {
  groups: SpawnGroup[];
  /** extra gold granted when the whole wave is cleared */
  reward?: number;
  boss?: boolean;
  hint?: string;
  /** additional groups appended on hard difficulty */
  hardExtra?: SpawnGroup[];
}
export interface LevelDef {
  id: string;
  index: number; // 0..11
  region: RegionId;
  name: string;
  subtitle: string;
  desc: string;
  /** optional narrative beats (lines of narration / dialogue) shown in the briefing panel */
  story?: string[];
  theme: ThemeId;
  map: MapDef;
  startGold: number;
  lives: number;
  /** seconds of prep before wave 1 and between waves */
  prepTime: number;
  waves: WaveDef[];
  /** optional per-wave gold reward curve override (default base 22, step 2) */
  rewardBase?: number;
  rewardStep?: number;
  rewardGold: number; // kingdom gold base reward
  hard: { hpMult: number; dmgMult: number; goldMult: number; speedMult: number };
  /** suggested tower mix shown in briefing */
  tip: string;
}

// ---------------------------------------------------------------- region ----
export interface RegionDef {
  id: RegionId;
  name: string;
  subtitle: string;
  desc: string;
  palette: [string, string, string, string];
  levels: string[];
}

// ------------------------------------------------------------------ tech ----
export interface TechDef {
  id: string;
  name: string;
  desc: string;
  branch: 'tower' | 'hero' | 'kingdom';
  maxLevel: number;
  costs: number[];
  /** per-level effect value, formatted by `fmt` */
  perLevel: number;
  fmt: (v: number) => string;
  requires?: { id: string; level: number };
  icon: string;
}

// ---------------------------------------------------------- achievements ----
export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  icon: string;
  reward: number; // kingdom gold
}

// ------------------------------------------------------------------ save ----
export interface LevelRecord {
  stars: number;
  bestLives: number;
  cleared: boolean;
}
export interface SaveData {
  version: number;
  levels: Record<string, { normal: LevelRecord | null; hard: LevelRecord | null }>;
  kingdomGold: number;
  tech: Record<string, number>;
  hero: { level: number; xp: number };
  achievements: Record<string, number>; // id -> unlocked timestamp (0 = locked)
  stats: {
    kills: number;
    wins: number;
    towersBuilt: number;
    goldEarned: number;
    soldierKills: number;
    heroKills: number;
    heroSkillKills: number;
    meteorsCast: number;
    guardianCasts: number;
    specsBuilt: number;
    heroSkillCasts: number;
    bestMeteorHits: number;
    hardClears: number;
    perfectClears: number;
    playTime: number;
    bossesSlain: string[];
  };
  codex: string[];
  settings: { music: number; sfx: number; muted: boolean; speed: number; showDamage?: boolean };
  tutorialDone: boolean;
}
