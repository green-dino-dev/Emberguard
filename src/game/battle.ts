import {
  EARLY_CALL_CAP,
  HERO_BLOCK_MAX,
  HERO_XP_RADIUS,
  HERO_XP_SHARE_FAR,
  SELL_REFUND,
  SOLDIER_BLOCK_OFFSET,
  WORLD_H,
  WORLD_W,
} from '../core/constants';
import { computeDamage, clamp } from '../core/combat';
import { buildPath, nearestPointOnPath, pointAt, tileToPx, type PathInfo } from '../core/path';
import type {
  DamageType,
  Difficulty,
  EnemyDef,
  HeroDef,
  LevelDef,
  SoldierDef,
  TowerId,
} from '../core/types';
import { ENEMY_MAP } from '../data/enemies';
import { HERO_MAP, GUARDIAN_BASE, METEOR_BASE, heroMetaBonus, SKILL_MAP } from '../data/heroes';
import { techBonus, type TechBonus } from '../data/tech';
import { TOWER_MAP, getTowerStats, type TowerStats } from '../data/towers';
import { getWaveGroups, waveReward } from '../data/waves';

// ============================================================================
// FX event queue (renderer / audio consume, simulation ignores)
// ============================================================================
export type FxEvent =
  | { type: 'shoot'; tower: TowerId; spec: string | null; x: number; y: number }
  | { type: 'hit'; kind: 'arrow' | 'bolt' | 'cannon' | 'hero' | 'soldier' | 'enemy' | 'skill'; x: number; y: number; crit?: boolean }
  | { type: 'explosion'; x: number; y: number; r: number; big: boolean }
  | { type: 'death'; x: number; y: number; enemy: string; boss: boolean }
  | { type: 'leak'; x: number; y: number; amount: number; enemy?: string }
  | { type: 'coin'; x: number; y: number; amount: number }
  | { type: 'build'; x: number; y: number; tower: TowerId }
  | { type: 'upgrade'; x: number; y: number; spec: boolean }
  | { type: 'sell'; x: number; y: number }
  | { type: 'waveStart'; wave: number; boss: boolean }
  | { type: 'waveClear'; wave: number; gold: number }
  | { type: 'bossEnter'; enemy: string; x: number; y: number }
  | { type: 'heal'; x: number; y: number }
  | { type: 'summon'; x: number; y: number }
  | { type: 'slam'; x: number; y: number; r: number }
  | { type: 'chain'; pts: { x: number; y: number }[] }
  | { type: 'arrowHit'; x: number; y: number }
  | { type: 'heroSkill'; x: number; y: number; r: number }
  | { type: 'heroShot'; style: 'arrow' | 'orb' | 'star'; x1: number; y1: number; x2: number; y2: number }
  | { type: 'heroLevelUp'; x: number; y: number; level: number }
  | { type: 'heroDown'; x: number; y: number }
  | { type: 'heroRevive'; x: number; y: number }
  | { type: 'guardian'; x: number; y: number }
  | { type: 'meteorWarn'; x: number; y: number; r: number }
  | { type: 'meteorImpact'; x: number; y: number; r: number }
  | { type: 'soldierDown'; x: number; y: number }
  | { type: 'enemyShoot'; x: number; y: number }
  | { type: 'error'; x: number; y: number }
  | { type: 'victory' }
  | { type: 'defeat' };

// ============================================================================
// Entity interfaces (plain objects — easy to serialise, render & test)
// ============================================================================
export interface SpotState {
  index: number;
  x: number;
  y: number;
  towerId: number | null;
}

export interface Tower {
  id: number;
  towerId: TowerId;
  spotIndex: number;
  x: number;
  y: number;
  level: number; // 1..4
  spec: string | null;
  cooldown: number;
  aim: number;
  fireAnim: number;
  totalSpent: number;
  kills: number;
  damage: number;
  targetId: number;
  shots: number;
  rallyX: number;
  rallyY: number;
  buildAnim: number;
  /** V2.0: banner aura buffs granted by nearby war-drum towers (recomputed each tick) */
  incomeTimer?: number;
  auraRate?: number;
  auraDmg?: number;
  auraBounty?: number;
  auraBurnDps?: number;
  auraBurnDur?: number;
  auraShred?: number;
}

/** Snapshot of the tower most recently sold, kept so the HUD can offer a short undo window. */
export interface SoldTowerSnapshot {
  tower: Tower;
  spotIndex: number;
  refund: number;
}

export interface Enemy {
  id: number;
  type: string;
  def: EnemyDef;
  hp: number;
  maxHp: number;
  speed: number;
  armor: number;
  mr: number;
  dmg: number;
  attackInterval: number;
  gold: number;
  flying: boolean;
  boss: boolean;
  pathIndex: number;
  dist: number;
  x: number;
  y: number;
  angle: number;
  blockedByKind: 'soldier' | 'hero' | null;
  blockedById: number;
  attackTimer: number;
  healTimer: number;
  summonTimer: number;
  slamTimer: number;
  rangedTimer: number;
  stunUntil: number;
  slowPct: number;
  slowUntil: number;
  burnDps: number;
  burnUntil: number;
  burnSource: string;
  burnAcc: number;
  summoned: number;
  enraged: boolean;
  alive: boolean;
  hitFlash: number;
  animTime: number;
  spawnTime: number;
  lastSource: string;
  slowed?: boolean;
  /** V2.0 mechanics */
  shield: number;
  maxShield: number;
  shieldRegen: number;
  stealthed: boolean;
  shred: number;
  shredUntil: number;
}

export interface Soldier {
  id: number;
  kind: 'barracks' | 'guardian';
  towerId: number; // 0 for guardians
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  hp: number;
  maxHp: number;
  dmg: number;
  armor: number;
  attackInterval: number;
  attackTimer: number;
  speed: number;
  state: 'idle' | 'move' | 'fight' | 'return' | 'dead';
  targetId: number;
  respawnTimer: number;
  life: number; // remaining life for guardians (seconds)
  maxLife: number;
  stunUntil: number;
  facing: number;
  label: string;
  kills: number;
  hitFlash: number;
  attackAnim: number;
  bornAt: number;
  alive: boolean;
}

export interface HeroState {
  def: HeroDef;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  hp: number;
  maxHp: number;
  dmg: number;
  armor: number;
  range: number;
  attackInterval: number;
  speed: number;
  attackTimer: number;
  moveTargetX: number | null;
  moveTargetY: number | null;
  facing: number;
  level: number;
  xp: number;
  xpNext: number;
  alive: boolean;
  respawnTimer: number;
  skillCd: number;
  skillCdMax: number;
  stunUntil: number;
  blockedIds: number[];
  kills: number;
  hitFlash: number;
  attackAnim: number;
  skillAnim: number;
  lastHurtAt: number;
  moving: boolean;
  stepTime: number;
  /** periodic heal-aura timer (support heroes such as Livia) */
  auraTimer: number;
}

export interface Projectile {
  id: number;
  team: 'tower' | 'enemy';
  kind: 'arrow' | 'bolt' | 'cannon' | 'enemyBolt' | 'enemyAxe' | 'frost';
  x: number;
  y: number;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  targetId: number;
  targetKind: 'enemy' | 'soldier' | 'hero';
  speed: number;
  dmg: number;
  dmgType: DamageType;
  splash: number;
  srcTowerId: number;
  srcEnemyId: number;
  burnDps: number;
  burnDur: number;
  stun: number;
  chain: number;
  chainRange: number;
  chainFalloff: number;
  crit: boolean;
  /** V2.0 status payloads */
  slowPct: number;
  slowDur: number;
  shred: number;
  bonusVsSlowed: number;
  frost: boolean;
  // homing / ballistic state
  t: number;
  duration: number;
  traveled: number;
  totalDist: number;
  arc: number;
  dead: boolean;
  delay: number;
  deadTarget: boolean;
}

export interface MeteorPending {
  x: number;
  y: number;
  timer: number;
  total: number;
  radius: number;
  dmg: number;
  burnDps: number;
  burnDur: number;
  stun: number;
}

export interface BattleConfig {
  level: LevelDef;
  difficulty: Difficulty;
  tech?: Record<string, number>;
  heroMeta?: { level: number; xp: number };
  /** which hero takes the field (defaults to arthur) */
  heroId?: string;
  /** if false the first wave will not auto-start (used by tutorial / tests) */
  autoStart?: boolean;
  seed?: number;
  /** extra starting gold (used by tutorials / balance experiments) */
  extraGold?: number;
}

export interface BattleStats {
  kills: number;
  goldEarned: number;
  goldSpent: number;
  towersBuilt: number;
  towersSold: number;
  specCount: number;
  soldierKills: number;
  heroKills: number;
  heroSkillKills: number;
  meteorsCast: number;
  bestMeteorHits: number;
  guardianCasts: number;
  heroSkillCasts: number;
  bossKills: number;
  livesLost: number;
  wavesCleared: number;
  heroXpGained: number;
  damageDealt: number;
  enemiesSpawned: number;
}

export type BattlePhase = 'prep' | 'wave' | 'victory' | 'defeat';

interface SpawnEntry {
  t: number;
  type: string;
  path: number;
  hpMult: number;
  boss: boolean;
}

// ============================================================================
// Battle — deterministic, render-agnostic combat simulation
// ============================================================================
export class Battle {
  readonly cfg: BattleConfig;
  readonly level: LevelDef;
  readonly difficulty: Difficulty;
  readonly bonus: TechBonus;
  readonly paths: PathInfo[];
  readonly totalWaves: number;
  readonly tech: Record<string, number>;

  time = 0;
  realTime = 0;
  phase: BattlePhase = 'prep';
  speed = 1;
  paused = false;

  gold: number;
  lives: number;
  maxLives: number;
  waveIndex = -1;
  prepTimer: number;
  waitingNext = false;
  spawnDone = true;
  private spawnQueue: SpawnEntry[] = [];
  private waveRewardGiven: boolean[] = [];

  spots: SpotState[] = [];
  towers: Tower[] = [];
  enemies: Enemy[] = [];
  soldiers: Soldier[] = [];
  projectiles: Projectile[] = [];
  meteors: MeteorPending[] = [];
  hero: HeroState;
  fx: FxEvent[] = [];

  // enemy helpers
  private enemyMap = new Map<number, Enemy>();
  private soldierMap = new Map<number, Soldier>();
  private nextId = 1;
  /** last tower sold, so an accidental sale can be undone within the HUD's undo window */
  private lastSold: SoldTowerSnapshot | null = null;

  // skills
  guardianCd = 0;
  guardianCdMax: number;
  meteorCd = 0;
  meteorCdMax: number;

  stats: BattleStats = {
    kills: 0, goldEarned: 0, goldSpent: 0, towersBuilt: 0, towersSold: 0, specCount: 0,
    soldierKills: 0, heroKills: 0, heroSkillKills: 0, meteorsCast: 0, bestMeteorHits: 0,
    guardianCasts: 0, heroSkillCasts: 0, bossKills: 0, livesLost: 0, wavesCleared: 0,
    heroXpGained: 0, damageDealt: 0, enemiesSpawned: 0,
  };
  discovered = new Set<string>();
  bossesSlain = new Set<string>();
  /** hint list for tutorial overlays (level 1) */
  tutorialStep = 0;

  constructor(cfg: BattleConfig) {
    this.cfg = cfg;
    this.level = cfg.level;
    this.difficulty = cfg.difficulty;
    this.tech = cfg.tech ?? {};
    this.bonus = techBonus(this.tech);
    this.paths = this.level.map.paths.map((p) => buildPath(p.pts));
    this.totalWaves = this.level.waves.length;
    this.spots = this.level.map.spots.map(([tx, ty], index) => ({
      index, x: tileToPx(tx), y: tileToPx(ty), towerId: null,
    }));
    this.gold = this.level.startGold + this.bonus.startGold + (cfg.extraGold ?? 0);
    this.maxLives = this.level.lives + this.bonus.extraLives;
    this.lives = this.maxLives;
    this.prepTimer = this.level.prepTime;
    this.waveRewardGiven = new Array(this.totalWaves).fill(false);

    // skills
    const gDef = SKILL_MAP.guardian;
    const mDef = SKILL_MAP.meteor;
    this.guardianCdMax = gDef.cooldown;
    this.meteorCdMax = Math.max(20, mDef.cooldown - 2 * this.bonus.meteorLvl);
    this.guardianCd = gDef.startCooldown;
    this.meteorCd = mDef.startCooldown;

    // hero
    const hDef = HERO_MAP[cfg.heroId ?? 'arthur'] ?? HERO_MAP.arthur;
    const meta = heroMetaBonus(cfg.heroMeta?.level ?? 1);
    const maxHp = Math.round((hDef.hp + meta.hp) * this.bonus.heroHpMult);
    const dmg = (hDef.dmg + meta.dmg) * this.bonus.heroDmgMult;
    const hs = tileToPx(this.level.map.heroStart[0]);
    const hy = tileToPx(this.level.map.heroStart[1]);
    this.hero = {
      def: hDef, x: hs, y: hy, homeX: hs, homeY: hy,
      hp: maxHp, maxHp, dmg, armor: hDef.armor, range: hDef.range, attackInterval: hDef.attackInterval,
      speed: hDef.speed, attackTimer: 0, moveTargetX: null, moveTargetY: null, facing: 1,
      level: 1, xp: 0, xpNext: 60, alive: true, respawnTimer: 0,
      skillCd: 0, skillCdMax: hDef.skillCooldown, stunUntil: 0,
      blockedIds: [], kills: 0, hitFlash: 0, attackAnim: 0, skillAnim: 0, lastHurtAt: -99, moving: false, stepTime: 0,
      auraTimer: 0,
    };
    if (cfg.autoStart === false) this.prepTimer = 9999;
  }

  // ------------------------------------------------------------------ fx ----
  emit(e: FxEvent): void {
    this.fx.push(e);
    if (this.fx.length > 700) this.fx.splice(0, this.fx.length - 500);
  }
  drainFx(): FxEvent[] {
    const out = this.fx;
    this.fx = [];
    return out;
  }

  // ------------------------------------------------------------- helpers ----
  get towerDiscount(): number {
    return this.bonus.buildDiscount;
  }
  buildCost(towerId: TowerId): number {
    const base = TOWER_MAP[towerId].levels[0].cost;
    return Math.round(base * (1 - this.bonus.buildDiscount));
  }
  getTower(towerId: number | null): Tower | undefined {
    if (towerId == null) return undefined;
    return this.towers.find((t) => t.id === towerId);
  }
  /** upgrade cost for the next step: level+1 or a spec */
  upgradeCost(tower: Tower, specId?: string): number | null {
    const def = TOWER_MAP[tower.towerId];
    if (specId) {
      const spec = def.specs.find((s) => s.id === specId);
      if (!spec || tower.level < 4 || tower.spec) return null;
      return Math.round(spec.cost * (1 - this.bonus.specDiscount));
    }
    if (tower.spec || tower.level >= 4) return null;
    return Math.round(def.levels[tower.level].cost * (1 - this.bonus.buildDiscount));
  }
  sellValue(tower: Tower): number {
    return Math.floor(tower.totalSpent * SELL_REFUND);
  }
  /** effective tower stats after tech bonuses */
  statsOf(tower: Tower): TowerStats {
    const st = { ...getTowerStats(tower.towerId, tower.level, tower.spec) };
    if (st.damageType === 'physical') st.dmg *= this.bonus.physicalDmgMult;
    st.range *= this.bonus.rangeMult;
    if (st.soldiers) {
      st.soldiers = { ...st.soldiers, hp: Math.round(st.soldiers.hp * this.bonus.soldierMult), dmg: st.soldiers.dmg * this.bonus.soldierMult };
    }
    return st;
  }
  /** preview stats for a tower that would exist at (towerId, level, spec) */
  previewStats(towerId: TowerId, level: number, spec: string | null): TowerStats {
    const st = { ...getTowerStats(towerId, level, spec) };
    if (st.damageType === 'physical') st.dmg *= this.bonus.physicalDmgMult;
    st.range *= this.bonus.rangeMult;
    if (st.soldiers) {
      st.soldiers = { ...st.soldiers, hp: Math.round(st.soldiers.hp * this.bonus.soldierMult), dmg: st.soldiers.dmg * this.bonus.soldierMult };
    }
    return st;
  }
  enemyById(id: number): Enemy | undefined {
    return this.enemyMap.get(id);
  }
  soldierById(id: number): Soldier | undefined {
    return this.soldierMap.get(id);
  }

  // --------------------------------------------------------------- waves ----
  /** can the player call the next wave right now? */
  canCallNext(): boolean {
    if (this.phase === 'victory' || this.phase === 'defeat') return false;
    if (this.waveIndex + 1 >= this.totalWaves) return false;
    if (this.phase === 'prep') return true;
    return this.spawnDone; // waiting during 'wave'
  }
  /** gold bonus granted if calling early right now */
  earlyBonus(): number {
    if (!this.canCallNext()) return 0;
    if (this.phase === 'prep') return Math.min(EARLY_CALL_CAP, Math.max(1, Math.ceil(this.prepTimer * 0.75)));
    if (this.waitingNext) return Math.min(EARLY_CALL_CAP, Math.max(1, Math.ceil(this.prepTimer * 0.75)));
    return 0;
  }
  /** calls next wave; returns gold bonus earned */
  callNextWave(): number {
    if (!this.canCallNext()) return 0;
    return this.startNextWave(true);
  }
  private startNextWave(early: boolean): number {
    let bonus = 0;
    if (early) {
      bonus = this.earlyBonus();
      if (bonus > 0) {
        this.gold += bonus;
        this.stats.goldEarned += bonus;
      }
    }
    this.waveIndex += 1;
    this.phase = 'wave';
    this.waitingNext = false;
    this.spawnDone = false;
    this.prepTimer = 0;
    this.spawnQueue = [];
    let boss = false;
    const groups = getWaveGroups(this.level, this.waveIndex, this.difficulty);
    const base = this.time;
    for (const grp of groups) {
      const def = ENEMY_MAP[grp.type];
      if (!def) continue;
      if (def.boss) boss = true;
      for (let i = 0; i < grp.count; i++) {
        const t = base + (grp.delay ?? 0) + i * grp.interval;
        let path = grp.path ?? 0;
        if (this.paths.length > 1) path = path % this.paths.length;
        else path = 0;
        this.spawnQueue.push({ t, type: grp.type, path, hpMult: grp.hpMult ?? 1, boss: !!def.boss });
        // spawn entries must be unique per group even if identical type/path: add tiny tiebreaker
        this.spawnQueue[this.spawnQueue.length - 1].t += i * 0.0001;
      }
    }
    this.spawnQueue.sort((a, b) => b.t - a.t); // descending, pop from end
    this.emit({ type: 'waveStart', wave: this.waveIndex, boss });
    return bonus;
  }

  // ------------------------------------------------------------- building ---
  canBuild(spotIndex: number, towerId: TowerId): boolean {
    const spot = this.spots[spotIndex];
    if (!spot || spot.towerId != null) return false;
    if (this.phase === 'victory' || this.phase === 'defeat') return false;
    return this.gold >= this.buildCost(towerId);
  }
  buildTower(spotIndex: number, towerId: TowerId): boolean {
    const spot = this.spots[spotIndex];
    if (!spot || spot.towerId != null || this.phase === 'victory' || this.phase === 'defeat') return false;
    const cost = this.buildCost(towerId);
    if (this.gold < cost) {
      this.emit({ type: 'error', x: spot.x, y: spot.y });
      return false;
    }
    this.gold -= cost;
    this.stats.goldSpent += cost;
    const id = this.nextId++;
    let rallyX = spot.x;
    let rallyY = spot.y;
    if (towerId === 'barracks') {
      const r = this.computeRally(spot.x, spot.y, getTowerStats('barracks', 1, null).range * this.bonus.rangeMult);
      rallyX = r.x;
      rallyY = r.y;
    }
    const tower: Tower = {
      id, towerId, spotIndex, x: spot.x, y: spot.y, level: 1, spec: null,
      cooldown: 0, aim: -Math.PI / 2, fireAnim: 0, totalSpent: cost, kills: 0, damage: 0,
      targetId: 0, shots: 0, rallyX, rallyY, buildAnim: 0.35, incomeTimer: 0,
    };
    spot.towerId = id;
    this.towers.push(tower);
    this.stats.towersBuilt += 1;
    if (towerId === 'barracks') this.syncBarracksSoldiers(tower, true);
    this.emit({ type: 'build', x: spot.x, y: spot.y, tower: towerId });
    this.tutorialStep = Math.max(this.tutorialStep, 1);
    return true;
  }

  upgradeTower(towerId: number, specId?: string): boolean {
    const tower = this.getTower(towerId);
    if (!tower) return false;
    if (this.phase === 'victory' || this.phase === 'defeat') return false;
    const cost = this.upgradeCost(tower, specId);
    if (cost == null) return false;
    if (this.gold < cost) {
      this.emit({ type: 'error', x: tower.x, y: tower.y });
      return false;
    }
    this.gold -= cost;
    this.stats.goldSpent += cost;
    tower.totalSpent += cost;
    if (specId) {
      tower.spec = specId;
      this.stats.specCount += 1;
    } else {
      tower.level += 1;
    }
    if (tower.towerId === 'barracks') this.syncBarracksSoldiers(tower, false);
    this.emit({ type: 'upgrade', x: tower.x, y: tower.y, spec: !!specId });
    return true;
  }

  sellTower(towerId: number): number {
    const tower = this.getTower(towerId);
    if (!tower) return 0;
    const refund = this.sellValue(tower);
    // remember the sale so the HUD can offer a short undo window
    this.lastSold = { tower: { ...tower }, spotIndex: tower.spotIndex, refund };
    this.gold += refund;
    this.stats.goldSpent -= 0; // keep spent gross for stats
    this.stats.towersSold += 1;
    // remove soldiers belonging to the tower
    for (const s of this.soldiers) {
      if (s.kind === 'barracks' && s.towerId === tower.id) {
        if (s.alive) this.releaseEnemyBlockedBy('soldier', s.id);
        s.alive = false;
        s.state = 'dead';
        this.soldierMap.delete(s.id);
      }
    }
    this.soldiers = this.soldiers.filter((s) => s.alive);
    this.spots[tower.spotIndex].towerId = null;
    this.towers = this.towers.filter((t) => t.id !== towerId);
    this.emit({ type: 'sell', x: tower.x, y: tower.y });
    return refund;
  }

  /**
   * Undo the most recent tower sale. Fails when nothing is left to undo, the stone spot was
   * rebuilt in the meantime, the battle is over, or the refund was already spent.
   */
  undoSell(): boolean {
    const snap = this.lastSold;
    if (!snap) return false;
    if (this.phase === 'victory' || this.phase === 'defeat') return false;
    const spot = this.spots[snap.spotIndex];
    if (!spot || spot.towerId != null) return false;
    if (this.gold < snap.refund) return false;
    this.gold -= snap.refund;
    this.stats.towersSold = Math.max(0, this.stats.towersSold - 1);
    const tower: Tower = { ...snap.tower, cooldown: 0, fireAnim: 0, targetId: 0, buildAnim: 0.25 };
    spot.towerId = tower.id;
    this.towers.push(tower);
    if (tower.towerId === 'barracks') this.syncBarracksSoldiers(tower, true);
    this.lastSold = null;
    return true;
  }

  private computeRally(x: number, y: number, maxDist: number): { x: number; y: number } {
    let best: { x: number; y: number; dist: number } | null = null;
    for (const p of this.paths) {
      const r = nearestPointOnPath(p, x, y);
      if (!best || r.dist < best.dist) best = { x: r.x, y: r.y, dist: r.dist };
    }
    if (!best) return { x, y };
    if (best.dist > maxDist) {
      const dx = best.x - x;
      const dy = best.y - y;
      const k = maxDist / best.dist;
      return { x: x + dx * k, y: y + dy * k };
    }
    return { x: best.x, y: best.y };
  }

  /** create / refresh soldiers of a barracks tower after build / upgrade */
  private syncBarracksSoldiers(tower: Tower, initial: boolean): void {
    const st = this.statsOf(tower);
    const sd = st.soldiers;
    if (!sd) return;
    const existing = this.soldiers.filter((s) => s.kind === 'barracks' && s.towerId === tower.id);
    const aliveExisting = existing.filter((s) => s.alive);
    // refresh alive soldiers
    for (const s of aliveExisting) {
      const oldMax = s.maxHp;
      s.maxHp = Math.round(sd.hp);
      s.hp = Math.min(s.maxHp, s.hp + Math.max(0, s.maxHp - oldMax));
      s.dmg = sd.dmg;
      s.armor = sd.armor;
      s.attackInterval = sd.attackInterval;
      s.speed = sd.speed;
      s.label = sd.label;
    }
    // refresh dead ones too (they respawn with new stats)
    for (const s of existing) {
      if (!s.alive) {
        s.maxHp = Math.round(sd.hp);
        s.dmg = sd.dmg;
        s.armor = sd.armor;
        s.attackInterval = sd.attackInterval;
        s.speed = sd.speed;
        s.label = sd.label;
      }
    }
    // add missing
    for (let i = aliveExisting.length; i < sd.count; i++) {
      const delay = initial ? 0 : 0.35;
      const ang = -Math.PI / 2 + (i - (sd.count - 1) / 2) * 0.7;
      const sx = tower.x + Math.cos(ang) * 12;
      const sy = tower.y + Math.sin(ang) * 6;
      const s: Soldier = {
        id: this.nextId++, kind: 'barracks', towerId: tower.id,
        x: sx, y: sy, homeX: tower.rallyX, homeY: tower.rallyY,
        hp: Math.round(sd.hp), maxHp: Math.round(sd.hp), dmg: sd.dmg, armor: sd.armor,
        attackInterval: sd.attackInterval, attackTimer: delay, speed: sd.speed,
        state: 'move', targetId: 0, respawnTimer: 0, life: 0, maxLife: 0,
        stunUntil: 0, facing: 1, label: sd.label, kills: 0, hitFlash: 0, attackAnim: 0,
        bornAt: this.time, alive: true,
      };
      this.soldiers.push(s);
      this.soldierMap.set(s.id, s);
      if (initial) s.attackTimer = 0;
    }
    // trim extras (never happens with current data, but safe)
    if (aliveExisting.length > sd.count) {
      for (const s of aliveExisting.slice(sd.count)) {
        this.releaseEnemyBlockedBy('soldier', s.id);
        s.alive = false;
        this.soldierMap.delete(s.id);
      }
      this.soldiers = this.soldiers.filter((s) => s.alive);
    }
  }

  // --------------------------------------------------------------- skills ---
  castGuardian(x: number, y: number): boolean {
    if (this.guardianCd > 0 || this.phase === 'victory' || this.phase === 'defeat') return false;
    const cx = clamp(x, 12, WORLD_W - 12);
    const cy = clamp(y, 12, WORLD_H - 12);
    const lvl = this.bonus.guardianLvl;
    const life = GUARDIAN_BASE.life + 3 * lvl;
    const count = GUARDIAN_BASE.count;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const s: Soldier = {
        id: this.nextId++, kind: 'guardian', towerId: 0,
        x: cx + Math.cos(ang) * 16, y: cy + Math.sin(ang) * 10,
        homeX: cx + Math.cos(ang) * 14, homeY: cy + Math.sin(ang) * 9,
        hp: GUARDIAN_BASE.hp, maxHp: GUARDIAN_BASE.hp, dmg: GUARDIAN_BASE.dmg * (1 + 0.1 * lvl), armor: GUARDIAN_BASE.armor,
        attackInterval: GUARDIAN_BASE.attackInterval, attackTimer: 0, speed: GUARDIAN_BASE.speed,
        state: 'idle', targetId: 0, respawnTimer: 0, life, maxLife: life,
        stunUntil: 0, facing: 1, label: '圣火守卫', kills: 0, hitFlash: 0, attackAnim: 0,
        bornAt: this.time, alive: true,
      };
      this.soldiers.push(s);
      this.soldierMap.set(s.id, s);
    }
    this.guardianCd = this.guardianCdMax;
    this.stats.guardianCasts += 1;
    this.emit({ type: 'guardian', x: cx, y: cy });
    return true;
  }

  getMeteorDamage(): number {
    return METEOR_BASE.dmg * (1 + 0.15 * this.bonus.meteorLvl);
  }
  castMeteor(x: number, y: number): boolean {
    if (this.meteorCd > 0 || this.phase === 'victory' || this.phase === 'defeat') return false;
    const cx = clamp(x, 0, WORLD_W);
    const cy = clamp(y, 0, WORLD_H);
    const radius = SKILL_MAP.meteor.radius;
    this.meteors.push({
      x: cx, y: cy, timer: METEOR_BASE.fallDelay, total: METEOR_BASE.fallDelay,
      radius, dmg: this.getMeteorDamage(), burnDps: METEOR_BASE.burnDps, burnDur: METEOR_BASE.burnDur, stun: METEOR_BASE.stun,
    });
    this.meteorCd = this.meteorCdMax;
    this.stats.meteorsCast += 1;
    this.emit({ type: 'meteorWarn', x: cx, y: cy, r: radius });
    return true;
  }

  // ----------------------------------------------------------------- hero ---
  moveHero(x: number, y: number): void {
    const h = this.hero;
    if (!h.alive || this.phase === 'victory' || this.phase === 'defeat') return;
    h.moveTargetX = clamp(x, 8, WORLD_W - 8);
    h.moveTargetY = clamp(y, 8, WORLD_H - 8);
  }
  castHeroSkill(): boolean {
    const h = this.hero;
    if (!h.alive || h.skillCd > 0 || h.stunUntil > this.time) return false;
    if (this.phase === 'victory' || this.phase === 'defeat') return false;
    const def = h.def;
    const radius = def.skillRadius;
    const skillType = def.skillType ?? 'true';
    let hit = 0;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (Math.hypot(e.x - h.x, e.y - h.y) <= radius) {
        const dmg = h.dmg * def.skillMult;
        this.hurtEnemy(e, dmg, skillType, { kind: 'heroSkill' });
        if (e.alive) {
          if (def.skillStun && def.skillStun > 0) e.stunUntil = Math.max(e.stunUntil, this.time + def.skillStun);
          if (def.skillBurnDps > 0 && def.skillBurnDur > 0) this.applyBurn(e, def.skillBurnDps, def.skillBurnDur, 'heroSkill');
        }
        hit++;
      }
    }
    // self heal (every hero recovers a share of max hp on cast)
    h.hp = Math.min(h.maxHp, h.hp + h.maxHp * def.skillHealPct);
    // sanctuary (Livia): also mend every soldier inside the ring
    if (def.skillAllyHealPct && def.skillAllyHealPct > 0) {
      for (const s of this.soldiers) {
        if (!s.alive || s.hp <= 0 || s.hp >= s.maxHp) continue;
        if (Math.hypot(s.x - h.x, s.y - h.y) > radius) continue;
        s.hp = Math.min(s.maxHp, s.hp + s.maxHp * def.skillAllyHealPct);
        this.emit({ type: 'heal', x: s.x, y: s.y - 8 });
      }
    }
    h.skillCd = h.skillCdMax;
    h.skillAnim = 0.45;
    this.stats.heroSkillCasts += 1;
    this.emit({ type: 'heroSkill', x: h.x, y: h.y, r: radius });
    return hit >= 0;
  }

  // ============================================================ main loop ==
  /** advance by real frame delta; handles pause / speed with fixed sub-steps */
  update(dt: number): void {
    if (this.paused) return;
    if (this.phase === 'victory' || this.phase === 'defeat') {
      this.realTime += dt;
      return;
    }
    this.realTime += dt;
    const step = 1 / 60;
    const scaled = Math.min(dt, 0.1) * this.speed;
    let remaining = Math.min(scaled, step * 14);
    while (remaining > 0.0001) {
      const s = Math.min(step, remaining);
      this.tick(s);
      remaining -= s;
      if ((this.phase as BattlePhase) === 'victory' || (this.phase as BattlePhase) === 'defeat') break;
    }
  }

  /** deterministic single simulation step (seconds) */
  tick(dt: number): void {
    if (this.phase === 'victory' || this.phase === 'defeat') return;
    this.time += dt;

    // ---- spawn queue ----
    while (this.spawnQueue.length && this.spawnQueue[this.spawnQueue.length - 1].t <= this.time) {
      const s = this.spawnQueue.pop()!;
      this.spawnEnemy(s.type, s.path, s.hpMult, 0);
    }
    if (this.phase === 'wave' && this.spawnQueue.length === 0 && !this.spawnDone) {
      this.spawnDone = true;
      if (this.waveIndex < this.totalWaves - 1) {
        this.waitingNext = true;
        this.prepTimer = this.level.prepTime;
      }
    }
    // ---- prep / inter-wave timer ----
    if (this.phase === 'prep' || (this.phase === 'wave' && this.waitingNext)) {
      if (this.cfg.autoStart !== false || this.waveIndex >= 0) {
        this.prepTimer -= dt;
        if (this.prepTimer <= 0) {
          if (this.waveIndex + 1 < this.totalWaves) {
            if (this.phase === 'prep' && this.waveIndex < 0) this.prepTimer = 0;
            this.startNextWave(false);
          }
        }
      }
    }

    // ---- cooldowns ----
    this.guardianCd = Math.max(0, this.guardianCd - dt);
    this.meteorCd = Math.max(0, this.meteorCd - dt);

    // ---- entities ----
    this.updateTowers(dt);
    this.updateSoldiers(dt);
    this.updateHero(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateMeteors(dt);
    this.cleanup(dt);
  }

  // -------------------------------------------------------------- spawning --
  spawnEnemy(type: string, pathIdx: number, hpMult: number, dist: number, posOverride?: { x: number; y: number }): Enemy | null {
    const def = ENEMY_MAP[type];
    if (!def) return null;
    if (this.paths.length === 0) return null;
    const pi = ((pathIdx % this.paths.length) + this.paths.length) % this.paths.length;
    const path = this.paths[pi];
    const hardHp = this.difficulty === 'hard' ? this.level.hard.hpMult : 1;
    const hardDmg = this.difficulty === 'hard' ? this.level.hard.dmgMult : 1;
    const hardSpd = this.difficulty === 'hard' ? this.level.hard.speedMult : 1;
    const hp = Math.round(def.hp * hpMult * hardHp);
    const at = pointAt(path, dist);
    const pos = posOverride ?? { x: at.x, y: at.y };
    const e: Enemy = {
      id: this.nextId++, type, def, hp, maxHp: hp,
      speed: def.speed * hardSpd, armor: def.armor, mr: def.mr,
      dmg: def.dmg * hardDmg, attackInterval: def.attackInterval, gold: def.gold,
      flying: !!def.flying, boss: !!def.boss,
      pathIndex: pi, dist, x: pos.x, y: pos.y, angle: at.angle,
      blockedByKind: null, blockedById: 0,
      attackTimer: 0.4,
      healTimer: def.heal ? def.heal.interval * 0.6 : 0,
      summonTimer: def.summon ? def.summon.firstDelay : 0,
      slamTimer: def.slam ? def.slam.firstDelay : 0,
      rangedTimer: 0.5,
      stunUntil: 0, slowPct: 0, slowUntil: 0,
      burnDps: 0, burnUntil: 0, burnSource: '', burnAcc: 0,
      summoned: 0, enraged: false, alive: true, hitFlash: 0, animTime: ((this.nextId * 0.37) % 2),
      spawnTime: this.time, lastSource: '',
      shield: Math.round((def.shield?.hp ?? 0) * hpMult), maxShield: Math.round((def.shield?.hp ?? 0) * hpMult),
      shieldRegen: def.shield?.regen ?? 0, stealthed: false, shred: 0, shredUntil: 0,
    };
    if (def.scale && def.scale > 1) {
      // bigger enemies are slightly easier to hit; hp bar drawn wider in renderer via def.scale
    }
    this.enemies.push(e);
    this.enemyMap.set(e.id, e);
    this.stats.enemiesSpawned += 1;
    if (!this.discovered.has(type)) this.discovered.add(type);
    if (def.boss) {
      this.emit({ type: 'bossEnter', enemy: type, x: pos.x, y: pos.y });
      // boss entry roar: slow nearby soldiers briefly? keep pure cinematic
    }
    return e;
  }

  // --------------------------------------------------------------- towers ---
  private updateTowers(dt: number): void {
    this.computeAuras();
    for (const t of this.towers) {
      if (t.fireAnim > 0) t.fireAnim -= dt;
      if (t.buildAnim > 0) t.buildAnim -= dt;
      if (t.towerId === 'barracks') continue;
      const st = this.statsOf(t);
      if (t.towerId === 'banner') {
        // war-drum: periodically generates gold for the kingdom
        if (st.income > 0 && st.incomeInterval > 0) {
          t.incomeTimer = (t.incomeTimer ?? 0) + dt;
          if (t.incomeTimer >= st.incomeInterval) {
            t.incomeTimer -= st.incomeInterval;
            const g = Math.round(st.income * (this.difficulty === 'hard' ? this.level.hard.goldMult : 1));
            this.gold += g;
            this.stats.goldEarned += g;
            this.emit({ type: 'coin', x: t.x, y: t.y - 34, amount: g });
          }
        }
        continue;
      }
      t.cooldown -= dt;
      // validate current target
      let target = t.targetId ? this.enemyById(t.targetId) : undefined;
      if (target && (!target.alive || !this.inRange(t, target, st.range) || (t.towerId === 'artillery' && target.flying) || this.isStealthed(target))) {
        target = undefined;
        t.targetId = 0;
      }
      if (!target) {
        target = this.acquireTarget(t, st);
        t.targetId = target ? target.id : 0;
      }
      if (!target) continue;
      t.aim = Math.atan2(target.y - (target.boss ? 14 : 8) - t.y, target.x - t.x);
      if (t.cooldown > 0) continue;
      // aura-buffed attack speed
      const rate = st.rate * (1 + (t.auraRate ?? 0));
      t.cooldown = 1 / Math.max(0.05, rate);
      t.shots += 1;
      t.fireAnim = 0.16;
      this.fireTower(t, st, target);
    }
  }

  /** recompute war-drum auras: nearby towers gain attack speed / damage / burn / shred / bounty */
  private computeAuras(): void {
    let banners: Tower[] | null = null;
    for (const t of this.towers) {
      t.auraRate = 0; t.auraDmg = 0; t.auraBounty = 0; t.auraBurnDps = 0; t.auraBurnDur = 0; t.auraShred = 0;
      if (t.towerId === 'banner') continue;
      if (!banners) banners = this.towers.filter((b) => b.towerId === 'banner');
      for (const b of banners) {
        const bs = this.statsOf(b);
        if (bs.auraRadius <= 0) continue;
        if (Math.hypot(t.x - b.x, t.y - b.y) > bs.auraRadius * this.bonus.rangeMult) continue;
        t.auraRate = Math.max(t.auraRate, bs.auraRate);
        t.auraDmg = Math.max(t.auraDmg, bs.auraDmg);
        t.auraBounty = Math.max(t.auraBounty, bs.auraBounty);
        t.auraShred = Math.max(t.auraShred, bs.auraShred);
        if (bs.auraBurnDps > 0) {
          t.auraBurnDps = Math.max(t.auraBurnDps, bs.auraBurnDps);
          t.auraBurnDur = Math.max(t.auraBurnDur, bs.auraBurnDur);
        }
      }
    }
  }

  /** stealth (bogshade / flamewraith): towers cannot target it while the phase holds, unless revealed up close */
  isStealthed(e: Enemy): boolean {
    const st = e.def.stealth;
    if (!st) return false;
    if (!e.alive) return false;
    if (e.blockedByKind) return false;
    for (const t of this.towers) {
      if (Math.hypot(t.x - e.x, t.y - e.y) < 46) return false;
    }
    const h = this.hero;
    if (h.alive && Math.hypot(h.x - e.x, h.y - e.y) < 74) return false;
    const period = st.duration + st.interval;
    const phase = (this.time + e.id * 0.53) % period;
    return phase < st.duration;
  }

  /** ward aura: damage reduction granted by nearby standard-bearers (excludes the bearer itself) */
  private wardFactor(e: Enemy): number {
    let dr = 0;
    for (const o of this.enemies) {
      if (!o.alive || o.id === e.id || !o.def.ward) continue;
      if (Math.hypot(o.x - e.x, o.y - e.y) <= o.def.ward.radius + (e.boss ? 10 : 0)) dr = Math.max(dr, o.def.ward.dr);
    }
    return 1 - dr;
  }

  private inRange(t: Tower, e: Enemy, range: number): boolean {
    return Math.hypot(e.x - t.x, e.y - t.y) <= range + 2;
  }

  private acquireTarget(t: Tower, st: TowerStats): Enemy | undefined {
    let best: Enemy | undefined;
    let bestScore = -Infinity;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (t.towerId === 'artillery' && e.flying) continue;
      if (this.isStealthed(e)) continue;
      if (!this.inRange(t, e, st.range)) continue;
      const path = this.paths[e.pathIndex];
      const remaining = path.length - e.dist; // smaller = closer to exit
      const score = -remaining + (e.boss ? 0 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }

  private fireTower(t: Tower, st: TowerStats, target: Enemy): void {
    const muzzleY = t.y - (t.towerId === 'archer' ? 16 : 14);
    const auraDmg = 1 + (t.auraDmg ?? 0);
    const auraBurnDps = t.auraBurnDps ?? 0;
    const auraBurnDur = t.auraBurnDur ?? 0;
    const auraShred = t.auraShred ?? 0;
    const burnDps = Math.max(st.burnDps, auraBurnDps);
    const burnDur = Math.max(st.burnDur, auraBurnDur);
    if (t.towerId === 'artillery') {
      // predicted landing point
      const dist = Math.hypot(target.x - t.x, target.y - t.y);
      const flight = Math.max(0.35, dist / st.projSpeed);
      const vel = this.enemyVelocity(target);
      const tx = clamp(target.x + vel.x * flight, 4, WORLD_W - 4);
      const ty = clamp(target.y + vel.y * flight, 4, WORLD_H - 4);
      const sid = target.id;
      this.projectiles.push(this.makeProjectile({
        team: 'tower', kind: 'cannon', sx: t.x, sy: muzzleY, tx, ty, targetId: 0, targetKind: 'enemy',
        speed: st.projSpeed, dmg: st.dmg * auraDmg, dmgType: st.damageType, splash: Math.max(8, st.splash),
        srcTowerId: t.id, burnDps, burnDur, stun: st.stun, crit: false, shred: auraShred,
      }));
      void sid;
    } else {
      const freezeShot = st.freezeEvery > 0 && t.shots % st.freezeEvery === 0;
      const crit = freezeShot || (st.critEvery > 0 && t.shots % st.critEvery === 0);
      let dmg = st.dmg;
      if (st.critEvery > 0 && t.shots % st.critEvery === 0) dmg *= st.critMult;
      dmg *= auraDmg;
      // archers are the dedicated anti-air tower: +30% damage against flyers
      if (t.towerId === 'archer' && target.flying) dmg *= 1.3;
      const shots = Math.max(1, st.multiShot);
      const stun = freezeShot ? Math.max(st.stun, st.freezeDur) : st.stun;
      const frost = t.towerId === 'frost';
      for (let i = 0; i < shots; i++) {
        this.projectiles.push(this.makeProjectile({
          team: 'tower', kind: frost ? 'frost' : t.towerId === 'mage' ? 'bolt' : 'arrow',
          sx: t.x + (i === 0 ? 0 : -6), sy: muzzleY, tx: target.x, ty: target.y,
          targetId: target.id, targetKind: 'enemy', speed: st.projSpeed, dmg, dmgType: st.damageType,
          srcTowerId: t.id, burnDps, burnDur, stun,
          chain: st.chain, chainRange: st.chainRange, chainFalloff: st.chainFalloff, crit,
          slowPct: st.slowPct, slowDur: st.slowDur, shred: auraShred,
          bonusVsSlowed: st.bonusVsSlowed, frost,
          splash: freezeShot && st.splash > 0 ? st.splash : 0,
          delay: i * 0.09,
        }));
      }
    }
    this.emit({ type: 'shoot', tower: t.towerId, spec: t.spec, x: t.x, y: muzzleY });
  }

  private enemyVelocity(e: Enemy): { x: number; y: number } {
    if (!e.alive || e.blockedByKind || e.stunUntil > this.time) return { x: 0, y: 0 };
    const sp = e.speed * this.speedFactor(e);
    return { x: Math.cos(e.angle) * sp, y: Math.sin(e.angle) * sp };
  }
  private speedFactor(e: Enemy): number {
    let f = e.enraged ? 1.25 : 1;
    if (e.slowUntil > this.time) f *= 1 - e.slowPct;
    return f;
  }

  private makeProjectile(p: Partial<Projectile> & {
    team: 'tower' | 'enemy'; kind: Projectile['kind']; sx: number; sy: number; tx: number; ty: number;
    targetId: number; targetKind: Projectile['targetKind']; speed: number; dmg: number; dmgType: DamageType;
    srcTowerId: number; srcEnemyId?: number;
  }): Projectile {
    const dx = p.tx - p.sx;
    const dy = p.ty - p.sy;
    const totalDist = Math.hypot(dx, dy);
    return {
      id: this.nextId++,
      team: p.team, kind: p.kind, x: p.sx, y: p.sy, sx: p.sx, sy: p.sy, tx: p.tx, ty: p.ty,
      targetId: p.targetId, targetKind: p.targetKind, speed: p.speed, dmg: p.dmg, dmgType: p.dmgType,
      splash: p.splash ?? 0, srcTowerId: p.srcTowerId ?? 0, srcEnemyId: p.srcEnemyId ?? 0,
      burnDps: p.burnDps ?? 0, burnDur: p.burnDur ?? 0, stun: p.stun ?? 0,
      chain: p.chain ?? 0, chainRange: p.chainRange ?? 0, chainFalloff: p.chainFalloff ?? 0.6,
      crit: !!p.crit, slowPct: p.slowPct ?? 0, slowDur: p.slowDur ?? 0, shred: p.shred ?? 0,
      bonusVsSlowed: p.bonusVsSlowed ?? 0, frost: !!p.frost,
      t: 0, duration: p.kind === 'cannon' ? Math.max(0.35, totalDist / Math.max(60, p.speed)) : 0,
      traveled: 0, totalDist, arc: p.kind === 'cannon' ? clamp(totalDist * 0.28, 26, 78) : 0,
      dead: false, delay: p.delay ?? 0, deadTarget: false,
    };
  }

  // -------------------------------------------------------------- soldiers ---
  private updateSoldiers(dt: number): void {
    // refresh soldier stats for barracks towers that got upgraded (handled in upgrade) — tick logic:
    for (const s of this.soldiers) {
      if (!s.alive) continue;
      if (s.hitFlash > 0) s.hitFlash -= dt;
      if (s.attackAnim > 0) s.attackAnim -= dt;
      const stunned = s.stunUntil > this.time;
      // guardian lifetime
      if (s.kind === 'guardian') {
        s.life -= dt;
        if (s.life <= 0) {
          this.releaseEnemyBlockedBy('soldier', s.id);
          s.alive = false;
          this.emit({ type: 'sell', x: s.x, y: s.y });
          continue;
        }
      }
      if (s.state === 'dead') {
        if (s.kind === 'barracks') {
          s.respawnTimer -= dt;
          if (s.respawnTimer <= 0) {
            const tower = this.getTower(s.towerId);
            if (tower) {
              const st = this.statsOf(tower);
              if (st.soldiers) {
                s.maxHp = Math.round(st.soldiers.hp);
                s.dmg = st.soldiers.dmg;
                s.armor = st.soldiers.armor;
                s.attackInterval = st.soldiers.attackInterval;
                s.speed = st.soldiers.speed;
                s.label = st.soldiers.label;
              }
              s.hp = s.maxHp;
              s.x = tower.x + ((s.id % 5) - 2) * 2.5;
              s.y = tower.y + 4;
              s.state = 'move';
              s.targetId = 0;
              s.attackTimer = 0;
              s.stunUntil = 0;
            }
          }
        }
        continue;
      }
      if (stunned) continue;

      if (s.state === 'idle') {
        // stay near home, look for an unblocked ground enemy within leash
        const dx = s.homeX - s.x;
        const dy = s.homeY - s.y;
        const d = Math.hypot(dx, dy);
        if (d > 2) {
          const v = Math.min(d, s.speed * 0.8 * dt);
          s.x += (dx / d) * v;
          s.y += (dy / d) * v;
          s.facing = dx >= 0 ? 1 : -1;
        } else if (s.hp < s.maxHp) {
          s.hp = Math.min(s.maxHp, s.hp + s.maxHp * 0.08 * dt);
        }
        const cand = this.findEngageCandidate(s);
        if (cand) {
          cand.blockedByKind = 'soldier';
          cand.blockedById = s.id;
          cand.attackTimer = Math.min(cand.attackTimer, 0.45);
          s.targetId = cand.id;
          s.state = 'move';
        }
      } else if (s.state === 'move') {
        const e = this.enemyById(s.targetId);
        if (!e || !e.alive || e.blockedByKind !== 'soldier' || e.blockedById !== s.id) {
          this.detachSoldier(s);
          s.state = 'return';
          continue;
        }
        const dx = e.x - s.x;
        const dy = (e.y + 2) - s.y;
        const d = Math.hypot(dx, dy);
        s.facing = dx >= 0 ? 1 : -1;
        if (d <= 15) {
          s.state = 'fight';
          s.attackTimer = Math.min(s.attackTimer, 0.25);
        } else {
          const v = s.speed * dt;
          s.x += (dx / d) * v;
          s.y += (dy / d) * v;
        }
      } else if (s.state === 'fight') {
        const e = this.enemyById(s.targetId);
        if (!e || !e.alive || e.blockedByKind !== 'soldier' || e.blockedById !== s.id) {
          this.detachSoldier(s);
          s.state = 'return';
          continue;
        }
        // hovers beside the enemy
        const side = s.id % 2 === 0 ? 1 : -1;
        const tx = e.x + side * SOLDIER_BLOCK_OFFSET;
        const ty = e.y + 3;
        s.x += (tx - s.x) * Math.min(1, dt * 10);
        s.y += (ty - s.y) * Math.min(1, dt * 10);
        s.facing = e.x >= s.x ? 1 : -1;
        s.attackTimer -= dt;
        if (s.attackTimer <= 0) {
          s.attackTimer = s.attackInterval;
          s.attackAnim = 0.22;
          this.hurtEnemy(e, s.dmg, 'physical', { kind: 'soldier', soldierId: s.id });
          this.emit({ type: 'hit', kind: 'soldier', x: (s.x + e.x) / 2, y: e.y - 8 });
          // enemy retaliates immediately if ready
          if (e.alive && e.attackTimer > s.attackInterval + 0.15) e.attackTimer = Math.min(e.attackTimer, 0.2);
        }
        if (s.hp <= 0) this.killSoldier(s);
      } else if (s.state === 'return') {
        const dx = s.homeX - s.x;
        const dy = s.homeY - s.y;
        const d = Math.hypot(dx, dy);
        s.facing = dx >= 0 ? 1 : -1;
        if (d <= 3) {
          s.x = s.homeX;
          s.y = s.homeY;
          s.state = 'idle';
        } else {
          const v = Math.min(d, s.speed * dt);
          s.x += (dx / d) * v;
          s.y += (dy / d) * v;
        }
        // regenerate on the way back
        s.hp = Math.min(s.maxHp, s.hp + s.maxHp * 0.10 * dt);
      }
    }
  }

  private findEngageCandidate(s: Soldier): Enemy | undefined {
    const leash = s.kind === 'guardian' ? GUARDIAN_BASE.leash : this.leashOf(s);
    let best: Enemy | undefined;
    let bestScore = Infinity;
    for (const e of this.enemies) {
      if (!e.alive || e.flying || e.blockedByKind) continue;
      const d = Math.hypot(e.x - s.homeX, e.y - s.homeY);
      if (d > leash) continue;
      const score = d;
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }
  private leashOf(s: Soldier): number {
    const t = this.getTower(s.towerId);
    if (!t) return 100;
    const st = this.statsOf(t);
    return (st.soldiers?.leash ?? 100) * (1 + (this.bonus.rangeMult - 1) * 0.5);
  }

  /** soldier no longer targets enemy; release block if still pointing at it */
  private detachSoldier(s: Soldier): void {
    const e = this.enemyById(s.targetId);
    if (e && e.blockedByKind === 'soldier' && e.blockedById === s.id) {
      e.blockedByKind = null;
      e.blockedById = 0;
      e.attackTimer = Math.max(e.attackTimer, 0.35);
    }
    s.targetId = 0;
  }

  private killSoldier(s: Soldier): void {
    this.detachSoldier(s);
    s.hp = 0;
    s.state = 'dead';
    s.attackAnim = 0;
    this.emit({ type: 'soldierDown', x: s.x, y: s.y });
    if (s.kind === 'guardian') {
      s.alive = false;
      this.soldierMap.delete(s.id);
    } else {
      const tower = this.getTower(s.towerId);
      const sd = tower ? this.statsOf(tower).soldiers : undefined;
      const respawn = sd?.respawn ?? 8;
      s.respawnTimer = respawn;
    }
  }

  releaseEnemyBlockedBy(kind: 'soldier' | 'hero', id: number): void {
    for (const e of this.enemies) {
      if (e.blockedByKind === kind && (kind === 'hero' || e.blockedById === id)) {
        e.blockedByKind = null;
        e.blockedById = 0;
        e.attackTimer = Math.max(e.attackTimer, 0.35);
      }
    }
  }

  /** deal damage to a soldier (used by enemy melee / ranged) */
  private hurtSoldier(s: Soldier, raw: number, type: DamageType, sourceEnemy: Enemy | null): void {
    if (!s.alive || s.state === 'dead') return;
    const dmg = computeDamage(raw, type, s.armor, 0);
    s.hp -= dmg;
    s.hitFlash = 0.14;
    if (s.hp <= 0) {
      this.killSoldier(s);
    }
    void sourceEnemy;
  }

  // ------------------------------------------------------------------ hero ---
  private updateHero(dt: number): void {
    const h = this.hero;
    if (h.hitFlash > 0) h.hitFlash -= dt;
    if (h.attackAnim > 0) h.attackAnim -= dt;
    if (h.skillAnim > 0) h.skillAnim -= dt;
    if (!h.alive) {
      h.respawnTimer -= dt;
      if (h.respawnTimer <= 0) {
        h.alive = true;
        h.hp = Math.round(h.maxHp * 0.7);
        h.x = h.homeX;
        h.y = h.homeY;
        h.moveTargetX = null;
        h.moveTargetY = null;
        h.blockedIds = [];
        h.stunUntil = 0;
        this.emit({ type: 'heroRevive', x: h.x, y: h.y });
      }
      return;
    }
    h.skillCd = Math.max(0, h.skillCd - dt);
    // out-of-combat regeneration
    if (this.time - h.lastHurtAt > 3 && h.hp < h.maxHp) {
      h.hp = Math.min(h.maxHp, h.hp + 3 * dt);
    }
    if (h.stunUntil > this.time) return;

    // ---- movement ----
    let arrived = true;
    if (h.moveTargetX != null && h.moveTargetY != null) {
      const dx = h.moveTargetX - h.x;
      const dy = h.moveTargetY - h.y;
      const d = Math.hypot(dx, dy);
      if (d > 3) {
        arrived = false;
        const v = Math.min(d, h.speed * dt);
        h.x += (dx / d) * v;
        h.y += (dy / d) * v;
        h.facing = dx >= 0 ? 1 : -1;
        h.moving = true;
        h.stepTime += dt;
        // release blocked enemies that are now too far
        this.releaseFarHeroBlocks();
      } else {
        h.moveTargetX = null;
        h.moveTargetY = null;
      }
    }
    const def = h.def;
    const ranged = def.attackType === 'ranged';
    if (arrived) {
      h.moving = false;
      // melee heroes block nearby unblocked ground enemies (rangers stand clear)
      if (!ranged && h.blockedIds.length < HERO_BLOCK_MAX) {
        for (const e of this.enemies) {
          if (h.blockedIds.length >= HERO_BLOCK_MAX) break;
          if (!e.alive || e.flying || e.blockedByKind) continue;
          if (Math.hypot(e.x - h.x, e.y - h.y) <= 24) {
            e.blockedByKind = 'hero';
            e.blockedById = 0;
            e.attackTimer = Math.min(e.attackTimer, 0.4);
            h.blockedIds.push(e.id);
          }
        }
      }
    }
    this.releaseFarHeroBlocks();
    if (!h.alive) return;

    // ---- support aura: periodic mend for nearby soldiers (Livia) ----
    if (def.auraHeal) {
      h.auraTimer -= dt;
      if (h.auraTimer <= 0) {
        h.auraTimer = def.auraHeal.interval;
        const au = def.auraHeal;
        for (const s of this.soldiers) {
          if (!s.alive || s.hp <= 0 || s.hp >= s.maxHp) continue;
          if (Math.hypot(s.x - h.x, s.y - h.y) > au.radius) continue;
          s.hp = Math.min(s.maxHp, s.hp + au.amount);
          this.emit({ type: 'heal', x: s.x, y: s.y - 8 });
        }
      }
    }

    // ---- attack ----
    h.attackTimer -= dt;
    let target: Enemy | undefined;
    if (!ranged) {
      for (const id of h.blockedIds) {
        const e = this.enemyById(id);
        if (e && e.alive) {
          target = e;
          break;
        }
      }
    }
    if (!target) {
      let bestD = h.range + (ranged ? 0 : 8);
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (ranged && e.flying && def.flyHit === false) continue;
        const d = Math.hypot(e.x - h.x, e.y - h.y);
        if (d < bestD) {
          bestD = d;
          target = e;
        }
      }
    }
    if (target && h.attackTimer <= 0) {
      h.attackTimer = h.attackInterval;
      h.attackAnim = 0.28;
      h.facing = target.x >= h.x ? 1 : -1;
      const dtype = def.damageType ?? 'physical';
      if (ranged) {
        const style = def.id === 'lyra' ? 'arrow' : def.id === 'sera' || def.id === 'mira' ? 'orb' : 'star';
        this.emit({ type: 'heroShot', style, x1: h.x, y1: h.y - 14, x2: target.x, y2: target.y - 10 });
        this.hurtEnemy(target, h.dmg, dtype, { kind: 'hero' });
        this.emit({ type: 'hit', kind: 'hero', x: target.x, y: target.y - 10 });
        // splash (Sera's star-fall bursts on impact)
        if (def.splash && def.splash > 0) {
          const sx = target.x;
          const sy = target.y;
          for (const o of this.enemies) {
            if (o === target || !o.alive) continue;
            if (o.flying && def.flyHit === false) continue;
            if (Math.hypot(o.x - sx, o.y - sy) <= def.splash) {
              this.hurtEnemy(o, h.dmg * 0.5, dtype, { kind: 'hero' });
            }
          }
        }
      } else {
        this.hurtEnemy(target, h.dmg, dtype, { kind: 'hero' });
        this.emit({ type: 'hit', kind: 'hero', x: (h.x + target.x) / 2, y: target.y - 10 });
      }
    }
  }

  private releaseFarHeroBlocks(): void {
    const h = this.hero;
    if (h.blockedIds.length === 0) return;
    const keep: number[] = [];
    for (const id of h.blockedIds) {
      const e = this.enemyById(id);
      if (!e || !e.alive) continue;
      const far = Math.hypot(e.x - h.x, e.y - h.y) > (h.moving ? 26 : 44);
      if (far || e.blockedByKind !== 'hero') {
        if (e.blockedByKind === 'hero') {
          e.blockedByKind = null;
          e.blockedById = 0;
          e.attackTimer = Math.max(e.attackTimer, 0.35);
        }
        continue;
      }
      keep.push(id);
    }
    h.blockedIds = keep;
  }

  gainHeroXp(xp: number): void {
    const h = this.hero;
    if (xp <= 0) return;
    this.stats.heroXpGained += xp;
    if (h.level >= 10) return; // in-battle cap
    h.xp += xp;
    while (h.xp >= h.xpNext && h.level < 10) {
      h.xp -= h.xpNext;
      h.level += 1;
      const def = h.def;
      h.maxHp += def.hpPerLevel;
      h.dmg += def.dmgPerLevel;
      if (h.alive) h.hp = Math.min(h.maxHp, h.hp + def.hpPerLevel + h.maxHp * 0.15);
      h.xpNext = 60 + 40 * (h.level - 1);
      this.emit({ type: 'heroLevelUp', x: h.x, y: h.y, level: h.level });
    }
  }

  private hurtHero(raw: number, type: DamageType): void {
    const h = this.hero;
    if (!h.alive) return;
    const dmg = computeDamage(raw, type, h.armor, 0);
    h.hp -= dmg;
    h.hitFlash = 0.14;
    h.lastHurtAt = this.time;
    if (h.hp <= 0) {
      h.hp = 0;
      h.alive = false;
      h.respawnTimer = h.def.respawn;
      h.moving = false;
      h.moveTargetX = null;
      h.moveTargetY = null;
      this.releaseEnemyBlockedBy('hero', 0);
      h.blockedIds = [];
      this.emit({ type: 'heroDown', x: h.x, y: h.y });
    }
  }

  // --------------------------------------------------------------- enemies ---
  private updateEnemies(dt: number): void {
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.animTime += dt;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.shieldRegen > 0 && e.shield < e.maxShield) e.shield = Math.min(e.maxShield, e.shield + e.shieldRegen * dt);
      if (e.slowUntil <= this.time && e.slowPct > 0) e.slowPct = 0;
      if (e.shredUntil <= this.time && e.shred > 0) e.shred = 0;
      e.stealthed = this.isStealthed(e);

      // burn damage over time
      if (e.burnUntil > this.time && e.burnDps > 0) {
        const tick = e.burnDps * dt;
        e.burnAcc += tick;
        const dmg = this.hurtEnemy(e, tick, 'true', { kind: 'burn', source: e.burnSource }, true);
        void dmg;
        if (!e.alive) continue;
      }
      if (e.stunUntil > this.time) continue;

      // enrage at low health
      if (e.def.enrage && !e.enraged && e.hp <= e.maxHp * 0.3) {
        e.enraged = true;
        this.emit({ type: 'slam', x: e.x, y: e.y, r: 26 });
      }

      // ---- abilities (work even while blocked) ----
      if (e.def.heal) {
        e.healTimer -= dt;
        if (e.healTimer <= 0) {
          e.healTimer = e.def.heal.interval;
          const { amount, radius, maxTargets } = e.def.heal;
          const healed: number[] = [];
          for (const o of this.enemies) {
            if (!o.alive || o.hp >= o.maxHp) continue;
            if (Math.hypot(o.x - e.x, o.y - e.y) <= radius) {
              if (healed.length >= maxTargets) break;
              o.hp = Math.min(o.maxHp, o.hp + amount);
              healed.push(o.id);
              this.emit({ type: 'heal', x: o.x, y: o.y });
            }
          }
        }
      }
      if (e.def.summon) {
        e.summonTimer -= dt;
        if (e.summonTimer <= 0 && e.summoned < e.def.summon.maxTotal) {
          e.summonTimer = e.def.summon.interval;
          const sm = e.def.summon;
          const path = this.paths[e.pathIndex];
          for (let i = 0; i < sm.count && e.summoned < sm.maxTotal; i++) {
            const d = Math.max(0, e.dist - 10 - i * 12);
            const at = pointAt(path, d);
            const child = this.spawnEnemy(sm.type, e.pathIndex, 1, d, { x: at.x, y: at.y });
            if (child) e.summoned += 1;
          }
          this.emit({ type: 'summon', x: e.x, y: e.y });
        }
      }
      if (e.def.slam) {
        e.slamTimer -= dt;
        if (e.slamTimer <= 0) {
          const sl = e.def.slam;
          let any = false;
          for (const s of this.soldiers) {
            if (!s.alive || s.state === 'dead') continue;
            if (Math.hypot(s.x - e.x, s.y - e.y) <= sl.radius) {
              this.hurtSoldier(s, sl.dmg * (e.enraged ? 1.2 : 1), 'physical', e);
              if (s.alive) s.stunUntil = Math.max(s.stunUntil, this.time + sl.stun);
              any = true;
            }
          }
          const h = this.hero;
          if (h.alive && Math.hypot(h.x - e.x, h.y - e.y) <= sl.radius + 6) {
            this.hurtHero(sl.dmg * (e.enraged ? 1.2 : 1), 'physical');
            if (h.alive) h.stunUntil = Math.max(h.stunUntil, this.time + sl.stun * 0.6);
            any = true;
          }
          if (any) {
            e.slamTimer = sl.interval;
            this.emit({ type: 'slam', x: e.x, y: e.y, r: sl.radius });
          } else {
            e.slamTimer = 0.4; // check again soon
          }
        }
      }

      // ---- blocked: melee fight ----
      if (e.blockedByKind) {
        let blocker: Soldier | HeroState | null | undefined = null;
        if (e.blockedByKind === 'soldier') {
          blocker = this.soldierById(e.blockedById);
          if (!blocker || !blocker.alive || blocker.state === 'dead') {
            e.blockedByKind = null;
            e.blockedById = 0;
          }
        } else {
          blocker = this.hero.alive ? this.hero : null;
          if (!blocker) {
            e.blockedByKind = null;
            e.blockedById = 0;
          }
        }
        if (e.blockedByKind && blocker) {
          e.attackTimer -= dt;
          if (e.attackTimer <= 0) {
            e.attackTimer = e.attackInterval;
            const raw = e.dmg * (e.enraged ? 1.2 : 1);
            const tx = e.blockedByKind === 'soldier' ? (blocker as Soldier).x : (blocker as HeroState).x;
            e.angle = Math.atan2(0, tx - e.x) || 0;
            if (e.blockedByKind === 'soldier') this.hurtSoldier(blocker as Soldier, raw, 'physical', e);
            else this.hurtHero(raw, 'physical');
            this.emit({ type: 'hit', kind: 'enemy', x: (e.x + tx) / 2, y: e.y - 8 });
          }
          continue; // blocked enemies never move
        }
      }

      // ---- ranged attack from afar ----
      if (e.def.ranged) {
        const rg = e.def.ranged;
        let tgtSoldier: Soldier | null = null;
        let tgtHero = false;
        let bestD = rg.range;
        for (const s of this.soldiers) {
          if (!s.alive || s.state === 'dead') continue;
          const d = Math.hypot(s.x - e.x, s.y - e.y);
          if (d <= bestD) {
            bestD = d;
            tgtSoldier = s;
            tgtHero = false;
          }
        }
        const h = this.hero;
        if (h.alive) {
          const dh = Math.hypot(h.x - e.x, h.y - e.y);
          if (dh <= bestD) {
            bestD = dh;
            tgtSoldier = null;
            tgtHero = true;
          }
        }
        if (tgtSoldier || tgtHero) {
          e.rangedTimer -= dt;
          if (e.rangedTimer <= 0) {
            e.rangedTimer = rg.interval;
            const sx = e.x;
            const sy = e.y - 10;
            const tx = tgtHero ? h.x : tgtSoldier!.x;
            const ty = tgtHero ? h.y : tgtSoldier!.y;
            this.projectiles.push(this.makeProjectile({
              team: 'enemy', kind: e.type === 'axethrower' ? 'enemyAxe' : 'enemyBolt',
              sx, sy, tx, ty, targetId: tgtHero ? -1 : tgtSoldier!.id, targetKind: tgtHero ? 'hero' : 'soldier',
              speed: rg.projSpeed, dmg: rg.dmg * (e.enraged ? 1.2 : 1), dmgType: rg.dmgType ?? 'magic',
              srcTowerId: 0, srcEnemyId: e.id,
            }));
            this.emit({ type: 'enemyShoot', x: sx, y: sy });
          }
          // ground ranged units hold position to shoot; flyers keep advancing
          if (!e.flying) continue;
        }
      }

      // ---- move along path ----
      const sp = e.speed * this.speedFactor(e);
      const path = this.paths[e.pathIndex];
      e.dist += sp * dt;
      if (e.dist >= path.length) {
        this.leakEnemy(e);
        continue;
      }
      const at = pointAt(path, e.dist);
      e.x = at.x;
      e.y = at.y;
      e.angle = at.angle;
    }
  }

  private leakEnemy(e: Enemy): void {
    if (!e.alive) return;
    e.alive = false;
    // release anything blocking it
    if (e.blockedByKind === 'soldier') {
      const s = this.soldierById(e.blockedById);
      if (s && s.targetId === e.id) {
        s.targetId = 0;
        if (s.alive && s.state !== 'dead') s.state = 'return';
      }
    }
    if (e.blockedByKind === 'hero') this.hero.blockedIds = this.hero.blockedIds.filter((id) => id !== e.id);
    e.blockedByKind = null;
    const loss = e.def.livesCost ?? 1;
    this.lives = Math.max(0, this.lives - loss);
    this.stats.livesLost += loss;
    this.emit({ type: 'leak', x: Math.min(WORLD_W - 10, Math.max(10, e.x)), y: e.y, amount: loss, enemy: e.type });
    if (this.lives <= 0) {
      this.phase = 'defeat';
      this.paused = false;
      this.emit({ type: 'defeat' });
    }
  }

  // ---------------------------------------------------------- projectiles ---
  private updateProjectiles(dt: number): void {
    for (const p of this.projectiles) {
      if (p.dead) continue;
      if (p.delay > 0) {
        p.delay -= dt;
        continue;
      }
      if (p.kind === 'cannon') {
        p.t += dt / p.duration;
        const t = Math.min(1, p.t);
        p.x = p.sx + (p.tx - p.sx) * t;
        p.y = p.sy + (p.ty - p.sy) * t - Math.sin(Math.PI * t) * p.arc;
        if (p.t >= 1) {
          p.dead = true;
          this.explode(p);
        }
        continue;
      }
      // homing projectile
      let tx = p.tx;
      let ty = p.ty;
      let valid = true;
      if (p.team === 'tower') {
        const e = this.enemyById(p.targetId);
        if (!e || !e.alive) valid = false;
        else {
          tx = e.x;
          ty = e.y - (e.boss ? 16 : 8);
        }
      } else {
        if (p.targetKind === 'hero') {
          const h = this.hero;
          if (!h.alive) valid = false;
          else {
            tx = h.x;
            ty = h.y - 8;
          }
        } else {
          const s = this.soldierById(p.targetId);
          if (!s || !s.alive || s.state === 'dead') valid = false;
          else {
            tx = s.x;
            ty = s.y - 8;
          }
        }
      }
      if (!valid) {
        p.dead = true;
        p.deadTarget = true;
        continue;
      }
      p.tx = tx;
      p.ty = ty;
      const dx = tx - p.x;
      const dy = ty - p.y;
      const d = Math.hypot(dx, dy);
      const step = p.speed * dt;
      if (d <= step + 4) {
        p.x = tx;
        p.y = ty;
        p.dead = true;
        this.projectileHit(p);
      } else {
        p.x += (dx / d) * step;
        p.y += (dy / d) * step;
      }
    }
  }

  private projectileHit(p: Projectile): void {
    if (p.team === 'tower') {
      const e = this.enemyById(p.targetId);
      if (!e || !e.alive) return;
      if (p.kind === 'bolt') {
        this.emit({ type: 'hit', kind: 'bolt', x: e.x, y: e.y - 8, crit: p.crit });
      } else {
        this.emit({ type: 'hit', kind: 'arrow', x: e.x, y: e.y - 8, crit: p.crit });
      }
      // shard spec: bonus damage against already-slowed targets
      let dmg = p.dmg;
      if (p.bonusVsSlowed > 0 && e.slowUntil > this.time) dmg *= p.bonusVsSlowed;
      this.hurtEnemy(e, dmg, p.dmgType, { kind: 'tower', towerId: p.srcTowerId });
      if (e.alive) {
        if (p.burnDps > 0) this.applyBurn(e, p.burnDps, p.burnDur, `tower:${p.srcTowerId}`);
        if (p.stun > 0) e.stunUntil = Math.max(e.stunUntil, this.time + p.stun);
        this.applyFrostStatus(e, p);
      }
      // frost nova splash (glacier freeze shot / frost L3+ mist)
      if (p.frost && p.splash > 0) {
        for (const o of this.enemies) {
          if (!o.alive || o.id === e.id) continue;
          if (Math.hypot(o.x - e.x, o.y - e.y) > p.splash + (o.boss ? 8 : 0)) continue;
          this.hurtEnemy(o, p.dmg * 0.55, p.dmgType, { kind: 'tower', towerId: p.srcTowerId });
          if (o.alive) {
            this.applyFrostStatus(o, p);
            if (p.stun > 0 && !o.flying) o.stunUntil = Math.max(o.stunUntil, this.time + p.stun);
          }
        }
      }
      // chain lightning
      if (p.chain > 1) {
        const hits: Enemy[] = [e];
        const pts: { x: number; y: number }[] = [{ x: e.x, y: e.y - 8 }];
        let last = e;
        for (let i = 1; i < p.chain; i++) {
          let next: Enemy | undefined;
          let bd = p.chainRange;
          for (const o of this.enemies) {
            if (!o.alive || hits.includes(o)) continue;
            const d = Math.hypot(o.x - last.x, o.y - last.y);
            if (d <= bd) {
              bd = d;
              next = o;
            }
          }
          if (!next) break;
          const dmg = p.dmg * Math.pow(p.chainFalloff, i);
          this.hurtEnemy(next, dmg, p.dmgType, { kind: 'tower', towerId: p.srcTowerId });
          hits.push(next);
          pts.push({ x: next.x, y: next.y - 8 });
          last = next;
        }
        if (pts.length > 1) this.emit({ type: 'chain', pts });
      }
    } else {
      // enemy projectile
      if (p.targetKind === 'hero') {
        this.hurtHero(p.dmg, p.dmgType);
        this.emit({ type: 'hit', kind: 'enemy', x: this.hero.x, y: this.hero.y - 12 });
      } else {
        const s = this.soldierById(p.targetId);
        if (s && s.alive && s.state !== 'dead') {
          this.hurtSoldier(s, p.dmg, p.dmgType, this.enemyById(p.srcEnemyId) ?? null);
          this.emit({ type: 'hit', kind: 'enemy', x: s.x, y: s.y - 10 });
        }
      }
    }
  }

  private explode(p: Projectile): void {
    const enemies = this.enemies;
    for (const e of enemies) {
      if (!e.alive || e.flying) continue;
      const d = Math.hypot(e.x - p.tx, e.y - p.ty);
      if (d <= p.splash + (e.boss ? 8 : 0)) {
        this.hurtEnemy(e, p.dmg, p.dmgType, { kind: 'tower', towerId: p.srcTowerId });
        if (e.alive) {
          if (p.stun > 0) e.stunUntil = Math.max(e.stunUntil, this.time + p.stun);
          if (p.burnDps > 0) this.applyBurn(e, p.burnDps, p.burnDur, `tower:${p.srcTowerId}`);
          this.applyFrostStatus(e, p);
        }
      }
    }
    this.emit({ type: 'explosion', x: p.tx, y: p.ty, r: p.splash, big: p.splash >= 60 });
  }

  // --------------------------------------------------------------- meteors ---
  private updateMeteors(dt: number): void {
    if (this.meteors.length === 0) return;
    const keep: MeteorPending[] = [];
    for (const m of this.meteors) {
      m.timer -= dt;
      if (m.timer > 0) {
        keep.push(m);
        continue;
      }
      let hits = 0;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (Math.hypot(e.x - m.x, e.y - m.y) <= m.radius + (e.boss ? 10 : 4)) {
          this.hurtEnemy(e, m.dmg, 'magic', { kind: 'skill', name: 'meteor' });
          if (e.alive) {
            e.stunUntil = Math.max(e.stunUntil, this.time + m.stun);
            this.applyBurn(e, m.burnDps, m.burnDur, 'skill:meteor');
          }
          hits++;
        }
      }
      this.stats.bestMeteorHits = Math.max(this.stats.bestMeteorHits, hits);
      this.emit({ type: 'meteorImpact', x: m.x, y: m.y, r: m.radius });
    }
    this.meteors = keep;
  }

  // ---------------------------------------------------------------- damage ---
  /** apply slow / armor shred carried by a projectile (frost tower + sanctum aura) */
  private applyFrostStatus(e: Enemy, p: Projectile): void {
    if (p.slowPct > 0 && p.slowDur > 0) {
      e.slowPct = Math.max(e.slowPct, p.slowPct);
      e.slowUntil = Math.max(e.slowUntil, this.time + p.slowDur);
    }
    if (p.shred > 0) {
      e.shred = Math.max(e.shred, p.shred);
      e.shredUntil = Math.max(e.shredUntil, this.time + 3);
    }
  }

  applyBurn(e: Enemy, dps: number, dur: number, source: string): void {
    if (!e.alive) return;
    // refresh (not stack infinitely): keep stronger dps
    if (dps >= e.burnDps || e.burnUntil <= this.time) {
      e.burnDps = dps;
      e.burnSource = source;
    }
    e.burnUntil = Math.max(e.burnUntil, this.time + dur);
  }

  hurtEnemy(e: Enemy, raw: number, type: DamageType, source: DamageSource, silent = false): number {
    if (!e.alive) return 0;
    // ward aura (standard-bearers / heralds) softens incoming damage
    const ward = this.wardFactor(e);
    const armorNow = Math.max(0, e.armor - (e.shredUntil > this.time ? e.shred : 0));
    const final = computeDamage(raw * ward, type, armorNow, e.mr);
    let left = final;
    // rune shield absorbs damage before hp (lasts until broken, some regrow)
    if (e.shield > 0) {
      const absorbed = Math.min(e.shield, left);
      e.shield -= absorbed;
      left -= absorbed;
    }
    if (left > 0) e.hp -= left;
    if (!silent) e.hitFlash = 0.12;
    e.lastSource = sourceToString(source);
    this.stats.damageDealt += final;
    if (source.kind === 'tower') {
      const t = this.getTower(source.towerId);
      if (t) t.damage += final;
    }
    if (e.hp <= 0) {
      this.killEnemy(e, source);
    }
    return final;
  }

  private killEnemy(e: Enemy, source: DamageSource): void {
    if (!e.alive) return;
    e.alive = false;
    e.hp = 0;
    // release blocker
    if (e.blockedByKind === 'soldier') {
      const s = this.soldierById(e.blockedById);
      if (s && s.targetId === e.id) {
        s.targetId = 0;
        if (s.alive && s.state !== 'dead') {
          s.state = 'return';
          s.attackTimer = 0.2;
        }
      }
    }
    if (e.blockedByKind === 'hero') {
      this.hero.blockedIds = this.hero.blockedIds.filter((id) => id !== e.id);
    }
    e.blockedByKind = null;

    // gold
    const hardGold = this.difficulty === 'hard' ? this.level.hard.goldMult : 1;
    let bounty = 0;
    if (source.kind === 'tower') {
      const srcTower = this.getTower(source.towerId);
      if (srcTower && (srcTower.auraBounty ?? 0) > 0) bounty = srcTower.auraBounty ?? 0;
    }
    const gold = Math.max(1, Math.round(e.gold * this.bonus.bountyMult * hardGold)) + bounty;
    this.gold += gold;
    this.stats.goldEarned += gold;

    // kill credit
    this.stats.kills += 1;
    if (source.kind === 'tower') {
      const t = this.getTower(source.towerId);
      if (t) t.kills += 1;
    } else if (source.kind === 'soldier') {
      const s = this.soldierById(source.soldierId);
      if (s) s.kills += 1;
      this.stats.soldierKills += 1;
    } else if (source.kind === 'hero') {
      this.hero.kills += 1;
      this.stats.heroKills += 1;
    } else if (source.kind === 'heroSkill') {
      this.hero.kills += 1;
      this.stats.heroSkillKills += 1;
    }
    if (e.boss) {
      this.stats.bossKills += 1;
      this.bossesSlain.add(e.type);
    }
    // hero xp
    const h = this.hero;
    if (h.alive) {
      const d = Math.hypot(h.x - e.x, h.y - e.y);
      const baseXp = e.boss ? 90 : 6 + Math.floor(e.def.hp / 55);
      this.gainHeroXp(Math.round(baseXp * (d <= HERO_XP_RADIUS ? 1 : HERO_XP_SHARE_FAR)));
    }
    this.emit({ type: 'death', x: e.x, y: e.y, enemy: e.type, boss: e.boss });
    this.emit({ type: 'coin', x: e.x, y: e.y - 10, amount: gold });
    // splitter: bursts into smaller kin
    const sp = e.def.split;
    if (sp) {
      const path = this.paths[e.pathIndex];
      for (let i = 0; i < sp.count; i++) {
        const d = Math.min(path.length - 1, Math.max(0, e.dist + (i - (sp.count - 1) / 2) * 10));
        const at = pointAt(path, d);
        this.spawnEnemy(sp.type, e.pathIndex, 1, d, { x: at.x, y: at.y });
      }
      this.emit({ type: 'summon', x: e.x, y: e.y });
    }
  }

  // --------------------------------------------------------------- cleanup ---
  private cleanup(dt: number): void {
    // remove dead enemies / projectiles
    let removedEnemy = false;
    for (const e of this.enemies) {
      if (!e.alive) {
        this.enemyMap.delete(e.id);
        removedEnemy = true;
      }
    }
    if (removedEnemy) this.enemies = this.enemies.filter((e) => e.alive);
    this.projectiles = this.projectiles.filter((p) => !p.dead);
    // remove dead guardians / sold barracks handled in updateSoldiers
    this.soldiers = this.soldiers.filter((s) => s.alive || (s.kind === 'barracks' && s.state === 'dead' && this.getTower(s.towerId) != null));
    for (const s of this.soldiers) {
      if (!s.alive) this.soldierMap.delete(s.id);
    }

    if ((this.phase as BattlePhase) === 'defeat' || (this.phase as BattlePhase) === 'victory') return;

    // wave cleared reward & transitions
    if (this.phase === 'wave' && this.spawnDone && this.enemies.length === 0) {
      if (this.waveIndex >= 0 && !this.waveRewardGiven[this.waveIndex]) {
        this.waveRewardGiven[this.waveIndex] = true;
        const gold = waveReward(this.level, this.waveIndex);
        this.gold += gold;
        this.stats.goldEarned += gold;
        this.stats.wavesCleared += 1;
        this.emit({ type: 'waveClear', wave: this.waveIndex, gold });
      }
      if (this.waveIndex >= this.totalWaves - 1) {
        this.phase = 'victory';
        this.paused = false;
        this.emit({ type: 'victory' });
      }
    }
    void dt;
  }

  // ---------------------------------------------------------------- result ---
  get stars(): number {
    if (this.phase !== 'victory') return 0;
    if (this.lives >= this.maxLives) return 3;
    if (this.lives >= Math.ceil(this.maxLives * 0.6)) return 2;
    return 1;
  }

  /** UI helper: info about the upcoming wave for preview */
  get nextWaveInfo(): { index: number; groups: { type: string; count: number }[]; boss: boolean } | null {
    const next = this.waveIndex + 1;
    if (next >= this.totalWaves) return null;
    const groups = getWaveGroups(this.level, next, this.difficulty);
    const totals = new Map<string, number>();
    let boss = false;
    for (const g of groups) {
      totals.set(g.type, (totals.get(g.type) ?? 0) + g.count);
      if (ENEMY_MAP[g.type]?.boss) boss = true;
    }
    return { index: next, groups: [...totals.entries()].map(([type, count]) => ({ type, count })), boss };
  }
}

export type DamageSource =
  | { kind: 'tower'; towerId: number }
  | { kind: 'soldier'; soldierId: number }
  | { kind: 'hero' }
  | { kind: 'heroSkill' }
  | { kind: 'skill'; name: string }
  | { kind: 'burn'; source: string };

function sourceToString(s: DamageSource): string {
  switch (s.kind) {
    case 'tower': return `tower:${s.towerId}`;
    case 'soldier': return `soldier:${s.soldierId}`;
    case 'hero': return 'hero';
    case 'heroSkill': return 'heroSkill';
    case 'skill': return `skill:${s.name}`;
    case 'burn': return s.source;
  }
}

// Hero-level soldier stat helper is exported for UI previews
export function soldierPreview(battle: Battle, towerId: TowerId, level: number, spec: string | null): SoldierDef | undefined {
  return battle.previewStats(towerId, level, spec).soldiers;
}
