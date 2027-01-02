// ============================================================================
// Emberguard — shared type definitions (data-driven design)
// ============================================================================

export type DamageType = 'physical' | 'magic' | 'true';
export type TowerId = 'archer' | 'barracks' | 'mage' | 'artillery' | 'frost' | 'banner';
export type TowerKind = TowerId;
export type RegionId =
  | 'verdant' | 'frostforge' | 'ember' | 'dragonpeak' | 'crown' | 'longnight'
  | 'tide' | 'dune' | 'glacier' | 'crystal' | 'sky' | 'astral' | 'mire';
export type Difficulty = 'normal' | 'hard';
export type ThemeId =
  | 'meadow' | 'autumn' | 'swamp' | 'snow' | 'forge' | 'ice' | 'ash' | 'lava' | 'citadel' | 'storm'
  | 'capital' | 'throne' | 'night'
  | 'tide' | 'dune' | 'glacier' | 'crystal' | 'sky' | 'astral';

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
  /** status / support mechanics (V2.0) */
  slowPct?: number;
  slowDur?: number;
  freezeEvery?: number;
  freezeDur?: number;
  bonusVsSlowed?: number;
  auraRadius?: number;
  auraRate?: number;
  auraDmg?: number;
  auraBounty?: number;
  auraBurnDps?: number;
  auraBurnDur?: number;
  auraShred?: number;
  income?: number;
  incomeInterval?: number;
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
  /** status / support mechanics (V2.0) */
  slowPct?: number;
  slowDur?: number;
  freezeEvery?: number;
  freezeDur?: number;
  bonusVsSlowed?: number;
  auraRadius?: number;
  auraRate?: number;
  auraDmg?: number;
  auraBounty?: number;
  auraBurnDps?: number;
  auraBurnDur?: number;
  auraShred?: number;
  income?: number;
  incomeInterval?: number;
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
  family:
    | 'goblin' | 'beast' | 'orc' | 'ogre' | 'shaman' | 'healer' | 'bat' | 'skeleton' | 'axe' | 'golem' | 'cultist' | 'drake'
    | 'oathbreaker' | 'inquisitor' | 'chaplain' | 'eclipse' | 'duskblade'
    | 'boss1' | 'boss2' | 'boss3' | 'boss4' | 'boss5' | 'boss6'
    | 'drowned' | 'siren' | 'crab' | 'sandguard' | 'scorpion' | 'duskpriest'
    | 'icehusk' | 'frostshade' | 'mammoth' | 'shardling' | 'gemeye' | 'crystalwarden'
    | 'harpy' | 'cloudknight' | 'stormcaller' | 'starling' | 'voidpriest' | 'meteorite'
    | 'boss7' | 'boss8' | 'boss9' | 'boss10' | 'boss11' | 'boss12'
    | 'mirefang' | 'bogshade' | 'bogwarden' | 'mirepriest'
    | 'clockwork' | 'furnaceknight' | 'bomber' | 'emberling'
    | 'flamewraith' | 'halochampion' | 'voidherald' | 'cinderlord'
    | 'boss13' | 'boss14' | 'boss15';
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
  /** V2.0 mechanics */
  shield?: { hp: number; regen?: number };
  stealth?: { duration: number; interval: number };
  ward?: { radius: number; dr: number };
  split?: { type: string; count: number };
  region: RegionId | 'any';
}

// ---------------------------------------------------------------- skills ----
/** how a hero's active skill resolves when cast (Q) */
export type HeroSkillKind = 'slash' | 'volley' | 'nova' | 'sanctuary';
export interface HeroAuraDef {
  /** hp restored per pulse */
  amount: number;
  radius: number;
  interval: number;
}
export interface HeroDef {
  id: string;
  name: string;
  title: string;
  desc: string;
  /** one-line battlefield role shown on the roster card */
  roleLabel: string;
  hp: number;
  dmg: number;
  armor: number;
  range: number;
  attackInterval: number;
  speed: number;
  respawn: number;
  hpPerLevel: number;
  dmgPerLevel: number;
  /** 'melee' heroes block ground enemies and swing in range; 'ranged' shoot projectiles */
  attackType?: 'melee' | 'ranged';
  damageType?: DamageType;
  /** splash radius of ranged attacks (px) */
  splash?: number;
  /** ranged heroes can hit flying enemies unless set to false */
  flyHit?: boolean;
  projSpeed?: number;
  skillName: string;
  skillDesc: string;
  skillKind?: HeroSkillKind;
  skillType?: DamageType;
  skillRadius: number;
  skillMult: number;
  /** stun (seconds) applied by the skill to every enemy in radius */
  skillStun?: number;
  skillBurnDps: number;
  skillBurnDur: number;
  skillCooldown: number;
  /** fraction of the hero's own max hp restored on cast */
  skillHealPct: number;
  /** fraction of nearby soldiers' max hp restored on cast (sanctuary) */
  skillAllyHealPct?: number;
  /** periodic healing pulse for support heroes (soldiers inside radius) */
  auraHeal?: HeroAuraDef;
  /** hero joins the roster once every level of this region is cleared (null = from the start) */
  unlockRegion?: RegionId | null;
  unlockText: string;
  accent: string;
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
/** a narrative beat — `who` omitted means narration */
export interface StoryLine {
  who?: string;
  text: string;
}
export interface LevelDef {
  id: string;
  index: number; // 0..17
  region: RegionId;
  name: string;
  subtitle: string;
  desc: string;
  /** optional narrative beats (dialogue / narration) shown in the briefing panel */
  story?: StoryLine[];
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
export interface HeroProgress {
  level: number;
  xp: number;
}
export interface TrialRecord {
  /** highest wave cleared (endless) or bosses felled (boss rush) */
  bestWave: number;
  cleared: boolean;
  /** best run time in seconds (lower is better) */
  bestTime: number;
  runs: number;
}
export interface SaveData {
  version: number;
  levels: Record<string, { normal: LevelRecord | null; hard: LevelRecord | null }>;
  kingdomGold: number;
  tech: Record<string, number>;
  /** mirror of the active hero's progression (kept for older callers & tests) */
  hero: HeroProgress;
  /** per-hero out-of-battle progression */
  heroes: Record<string, HeroProgress>;
  /** hero chosen for the next battle */
  activeHero: string;
  /** cutscene ids already watched */
  seenStory: string[];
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
  /** collectible relics (V1.5) */
  relics: string[];
  /** trial modes (V2.0): endless / boss rush / contract */
  trials: Record<string, TrialRecord>;
  settings: { music: number; sfx: number; muted: boolean; speed: number; showDamage?: boolean };
  tutorialDone: boolean;
}

// ------------------------------------------------------- story & lorebook --
export type LoreCategory = 'chapter' | 'world' | 'figure' | 'secret';
export interface LoreEntry {
  id: string;
  cat: LoreCategory;
  title: string;
  subtitle?: string;
  /** body copy; paragraphs separated by \n\n */
  text: string;
  /** requirement shown while locked */
  how: string;
  unlocked: (save: SaveData) => boolean;
}
export interface Cutscene {
  id: string;
  /** small chapter label above the title, e.g. "第二章" */
  chapter: string;
  title: string;
  subtitle?: string;
  lines: StoryLine[];
}
