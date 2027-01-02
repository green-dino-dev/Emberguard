// ============================================================================
// Emberguard — V2.0 trial modes (试炼): 无尽回廊 (endless) ×2 + 首领试炼 (boss rush)
// Trial levels are full LevelDefs synthesised here, so the real Battle engine,
// renderer, HUD, save pipeline and tests all drive them unchanged.
// ============================================================================
import type { LevelDef, SpawnGroup, WaveDef } from '../core/types';
import { MAPS } from './maps';

const g = (type: string, count: number, interval: number, delay = 0, path = 0, hpMult = 1): SpawnGroup => ({
  type, count, interval, delay, path, hpMult,
});

export type TrialKind = 'endless' | 'bossrush';
export interface TrialDef {
  id: string;
  kind: TrialKind;
  name: string;
  title: string;
  desc: string;
  /** unlock requirement described in the trial panel */
  unlockText: string;
  unlock: (cleared: Set<string>) => boolean;
  waves: number;
  accent: string;
  /** V2.1: pixel-art emblem key drawn by src/ui/achArt.ts on the trial card */
  emblem: string;
}

const ENDLESS_WAVES = 24;

/** wave 7 / 15 / 23 are boss waves in both endless arenas (indices 7, 15, 23 = 8th / 16th / 24th) */
const ENDLESS_BOSSES: Record<number, string> = { 7: 'boss13', 15: 'boss14', 23: 'boss15' };

function endlessWaves(pool: string[], hp0: number, hp1: number, count0: number, bossHp: [number, number, number]): WaveDef[] {
  const bossHpAt: Record<number, number> = { 7: bossHp[0], 15: bossHp[1], 23: bossHp[2] };
  const waves: WaveDef[] = [];
  for (let i = 0; i < ENDLESS_WAVES; i++) {
    const k = i / (ENDLESS_WAVES - 1);
    const hp = Math.round((hp0 + (hp1 - hp0) * k) * 100) / 100;
    const n = count0 + Math.floor(k * 4);
    const groups: SpawnGroup[] = [];
    // three rotating squads drawn from the pool + one flanking pack on the second lane
    for (let j = 0; j < 3; j++) {
      const type = pool[(i * 2 + j * 3) % pool.length];
      groups.push(g(type, Math.max(2, Math.round(n / (j + 1.6))), 0.62 - j * 0.08, j * 1.6, (i + j) % 2, hp));
    }
    groups.push(g(pool[(i * 5 + 1) % pool.length], Math.max(2, Math.round(n * 0.5)), 0.38, 3.2, (i + 1) % 2, hp));
    if (ENDLESS_BOSSES[i]) {
      groups.push(g(ENDLESS_BOSSES[i], 1, 1, 2.5, 0, bossHpAt[i]));
    }
    waves.push({ groups, reward: 24 + i * 4, boss: !!ENDLESS_BOSSES[i] });
  }
  return waves;
}

/** 15 boss waves — every boss of the saga, with its signature escort, then the three new ones */
const BOSS_RUSH: { boss: string; escort: [string, number][] }[] = [
  { boss: 'boss1', escort: [['goblin', 6], ['wolfrider', 3]] },
  { boss: 'boss2', escort: [['orc_armored', 2], ['axethrower', 4]] },
  { boss: 'boss3', escort: [['cultist', 5], ['skeleton', 5]] },
  { boss: 'boss4', escort: [['drake', 2], ['cultist', 4]] },
  { boss: 'boss5', escort: [['inquisitor', 3], ['oathbreaker', 3]] },
  { boss: 'boss6', escort: [['eclipse', 4], ['duskblade', 4]] },
  { boss: 'boss7', escort: [['drowned', 4], ['siren', 3]] },
  { boss: 'boss8', escort: [['sandguard', 4], ['scorpion', 4]] },
  { boss: 'boss9', escort: [['icehusk', 4], ['frostshade', 3]] },
  { boss: 'boss10', escort: [['crystalwarden', 2], ['gemeye', 3]] },
  { boss: 'boss11', escort: [['cloudknight', 3], ['harpy', 4]] },
  { boss: 'boss12', escort: [['meteorite', 2], ['starling', 5]] },
  { boss: 'boss13', escort: [['bogshade', 3], ['bogwarden', 2]] },
  { boss: 'boss14', escort: [['clockwork', 3], ['cinderlord', 1]] },
  { boss: 'boss15', escort: [['halochampion', 2], ['flamewraith', 3]] },
];

function bossRushWaves(): WaveDef[] {
  return BOSS_RUSH.map((b, i) => {
    const hpMult = Math.round((0.68 + i * 0.02) * 100) / 100;
    const groups: SpawnGroup[] = [g(b.boss, 1, 1, 2.5, 0, hpMult)];
    b.escort.forEach(([type, count], j) => {
      groups.push(g(type, count, 1.1, 4 + j * 2, (i + j) % 2, Math.round((0.6 + i * 0.02) * 100) / 100));
    });
    return { groups, reward: 130 + i * 18, boss: true };
  });
}

const BOG_POOL = ['mirefang', 'bogshade', 'bogwarden', 'mirepriest', 'bomber', 'emberling', 'flamewraith', 'drowned', 'siren', 'crab', 'duskblade', 'sandguard'];

const ENDLESS_BOG: LevelDef = {
  id: 'trial_bog', index: 100, region: 'tide',
  name: '回响泽野 · 无尽回廊', subtitle: '试炼 · 二十四波',
  desc: '余烬之外的第一道试炼。泽野的雾里藏着潜影与守旗人；撑过二十四波，并击败镇守其间的三位旧日之王。',
  theme: 'swamp', map: MAPS.m3, startGold: 520, lives: 20, prepTime: 20, rewardGold: 120,
  hard: { hpMult: 1.25, dmgMult: 1.15, goldMult: 0.95, speedMult: 1.03 },
  tip: '潜影在雾中无法被锁定，靠霜语塔的溅射与英雄技能逼它现形。优先击杀守旗人，否则周围敌人减伤 30%。',
  waves: endlessWaves(BOG_POOL, 0.62, 1.3, 5, [0.55, 0.7, 0.85]),
};

const ASTRAL_POOL = ['flamewraith', 'halochampion', 'voidherald', 'cinderlord', 'clockwork', 'furnaceknight', 'bomber', 'meteorite', 'cloudknight', 'stormcaller', 'voidpriest', 'starling'];

const ENDLESS_ASTRAL: LevelDef = {
  id: 'trial_astral', index: 101, region: 'astral',
  name: '星陨长阶 · 无尽回廊', subtitle: '试炼 · 二十四波',
  desc: '初火庭前的星陨长阶。发条与熔炉的造物、虚空的传令使与初火的倒影依次登场——这是为所有守火者准备的终局试炼。',
  theme: 'astral', map: MAPS.m36, startGold: 780, lives: 20, prepTime: 18, rewardGold: 160,
  hard: { hpMult: 1.3, dmgMult: 1.15, goldMult: 0.95, speedMult: 1.03 },
  tip: '余烬领主与发条卫兵携带会再生的符文护盾，必须在破盾后立刻集火；虚空传令使会让周围敌人减伤 25%。',
  waves: endlessWaves(ASTRAL_POOL, 0.9, 2.0, 6, [0.8, 0.95, 1.1]),
};

const BOSS_RUSH_LEVEL: LevelDef = {
  id: 'trial_bossrush', index: 102, region: 'sky',
  name: '万王回廊 · 首领试炼', subtitle: '试炼 · 十五连战',
  desc: '十五位首领与他们的亲卫在雷云回廊中排成一列。没有杂兵波次，没有喘息时间——只有一场接一场的首领战。',
  theme: 'storm', map: MAPS.m12, startGold: 1100, lives: 20, prepTime: 24, rewardGold: 300,
  hard: { hpMult: 1.25, dmgMult: 1.15, goldMult: 0.95, speedMult: 1.03 },
  tip: '每波都是一位首领：赏金极高，但撼地、召唤与狂暴一个不少。逐步扩建防线，把全局技能留给后半程的强敌。',
  waves: bossRushWaves(),
};

const ALL_36 = ['l16', 'l17', 'l18'];

export const TRIALS: TrialDef[] = [
  {
    id: 'trial_bog', kind: 'endless', name: '余烬泽野', title: '无尽回廊 · 二十四波',
    desc: '通关「熄火长夜」后开放。泽野的雾里藏着泥沼獠牙、雾沼潜影、泥沼守旗人、回响祭司、爆破工虫与爆裂余烬——撑过二十四波，并击败镇守其间的三位旧日之王。',
    unlockText: '通关「熄火长夜」后解锁', unlock: (c) => ALL_36.every((id) => c.has(id)), waves: ENDLESS_WAVES, accent: '#7fd6c8', emblem: 'bog',
  },
  {
    id: 'trial_astral', kind: 'endless', name: '星陨长阶', title: '无尽回廊 · 二十四波（高阶）',
    desc: '通关「星陨天穹」后开放。发条卫兵、熔炉骑士、焰灵、圣环斗士、虚空传令使与余烬领主依次登场——这是为所有守火者准备的终局试炼。',
    unlockText: '通关「星陨天穹」全部关卡后解锁', unlock: (c) => ['l34', 'l35', 'l36'].every((id) => c.has(id)), waves: ENDLESS_WAVES, accent: '#b8a0ff', emblem: 'astral',
  },
  {
    id: 'trial_bossrush', kind: 'bossrush', name: '万王回廊', title: '首领试炼 · 十五连战',
    desc: '通关「星陨天穹」后开放。十五位首领携亲卫依次登场，包括三位全新首领：回响之喉·墨迦、熔心机神·奥格姆、初火之影·埃忒恩。',
    unlockText: '通关「星陨天穹」全部关卡后解锁', unlock: (c) => ['l34', 'l35', 'l36'].every((id) => c.has(id)), waves: BOSS_RUSH.length, accent: '#f2c84b', emblem: 'king',
  },
];

export const TRIAL_LEVELS: LevelDef[] = [ENDLESS_BOG, ENDLESS_ASTRAL, BOSS_RUSH_LEVEL];
export const TRIAL_LEVEL_MAP: Record<string, LevelDef> = Object.fromEntries(TRIAL_LEVELS.map((l) => [l.id, l]));
export const TRIAL_MAP: Record<string, TrialDef> = Object.fromEntries(TRIALS.map((t) => [t.id, t]));

export const TRIAL_IDS = TRIALS.map((t) => t.id);
