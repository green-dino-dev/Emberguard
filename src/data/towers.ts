import type { TowerDef, TowerLevelDef, TowerSpecDef } from '../core/types';

// ---------------------------------------------------------------------------
// 4 base towers × 4 levels (16 base forms) + 2 specialization branches each
// ---------------------------------------------------------------------------

const archerLevels: TowerLevelDef[] = [
  { cost: 70, damageType: 'physical', dmg: 9, range: 128, rate: 1.15, projSpeed: 430, upgradeText: '快速单体物理射击' },
  { cost: 70, damageType: 'physical', dmg: 15, range: 138, rate: 1.3, projSpeed: 470, upgradeText: '伤害 9→15，射速与射程提升' },
  { cost: 95, damageType: 'physical', dmg: 23, range: 148, rate: 1.45, projSpeed: 520, upgradeText: '伤害 15→23，射速与射程提升' },
  { cost: 130, damageType: 'physical', dmg: 34, range: 160, rate: 1.6, projSpeed: 560, upgradeText: '伤害 23→34，可解锁专精' },
];

const archerSpecs: TowerSpecDef[] = [
  {
    id: 'ranger', name: '鹰眼游侠', title: '远程狙击 · 破甲重箭', cost: 170,
    desc: '超远射程的精灵游侠。每第 3 箭造成 200% 暴击伤害，适合点杀高价值目标。',
    upgradeText: '射程大幅提升，每第 3 箭暴击', damageType: 'physical', dmg: 42, range: 184, rate: 1.4, projSpeed: 640, critEvery: 3, critMult: 2.0,
  },
  {
    id: 'crossbow', name: '连弩哨塔', title: '双发速射 · 压制专家', cost: 170,
    desc: '每次攻击同时射出两支弩箭。总输出极高，但单发伤害低，惧怕高护甲敌人。',
    upgradeText: '每次齐射 2 支弩箭', damageType: 'physical', dmg: 21, range: 156, rate: 2.3, projSpeed: 580, multiShot: 2,
  },
];

const barracksLevels: TowerLevelDef[] = [
  {
    cost: 80, damageType: 'physical', dmg: 0, range: 96, rate: 0, upgradeText: '驻扎 2 名民兵，拦截并阻挡敌人',
    soldiers: { count: 2, hp: 95, dmg: 8, armor: 2, attackInterval: 1.0, respawn: 9, leash: 102, speed: 98, label: '民兵' },
  },
  {
    cost: 70, damageType: 'physical', dmg: 0, range: 102, rate: 0, upgradeText: '士兵生命 95→140，攻击 8→12',
    soldiers: { count: 2, hp: 140, dmg: 12, armor: 3, attackInterval: 0.98, respawn: 8, leash: 108, speed: 98, label: '步兵' },
  },
  {
    cost: 95, damageType: 'physical', dmg: 0, range: 108, rate: 0, upgradeText: '增派至 3 名士兵，生命 195，攻击 17',
    soldiers: { count: 3, hp: 195, dmg: 17, armor: 4, attackInterval: 0.95, respawn: 8, leash: 114, speed: 100, label: '精锐步兵' },
  },
  {
    cost: 130, damageType: 'physical', dmg: 0, range: 114, rate: 0, upgradeText: '士兵生命 270，攻击 24，护甲 6，可解锁专精',
    soldiers: { count: 3, hp: 270, dmg: 24, armor: 6, attackInterval: 0.92, respawn: 7, leash: 120, speed: 102, label: '王国卫士' },
  },
];

const barracksSpecs: TowerSpecDef[] = [
  {
    id: 'templar', name: '圣殿骑士团', title: '重甲壁垒 · 铜墙铁壁', cost: 170,
    desc: '三名披坚执锐的圣殿骑士，拥有极高生命与护甲，并能更快重返战场，是拖延强敌的铜墙铁壁。',
    upgradeText: '3 名圣殿骑士：480 生命 / 10 护甲 / 6 秒复活', damageType: 'physical', dmg: 0, range: 118, rate: 0,
    soldiers: { count: 3, hp: 480, dmg: 30, armor: 10, attackInterval: 0.95, respawn: 6, leash: 124, speed: 104, label: '圣殿骑士' },
  },
  {
    id: 'berserker', name: '狂战士团', title: '狂暴输出 · 以攻代守', cost: 170,
    desc: '舍弃重甲的狂战士，攻击速度与伤害极为惊人，能迅速撕碎被拦截的敌人。',
    upgradeText: '3 名狂战士：46 攻击 / 0.65 秒攻速 / 300 生命', damageType: 'physical', dmg: 0, range: 118, rate: 0,
    soldiers: { count: 3, hp: 300, dmg: 46, armor: 4, attackInterval: 0.65, respawn: 6, leash: 124, speed: 108, label: '狂战士' },
  },
];

const mageLevels: TowerLevelDef[] = [
  { cost: 100, damageType: 'magic', dmg: 22, range: 120, rate: 0.62, projSpeed: 310, upgradeText: '奥术飞弹，无视护甲、受魔抗削减' },
  { cost: 85, damageType: 'magic', dmg: 38, range: 128, rate: 0.68, projSpeed: 330, upgradeText: '伤害 22→38，射速与射程提升' },
  { cost: 110, damageType: 'magic', dmg: 60, range: 136, rate: 0.75, projSpeed: 350, upgradeText: '伤害 38→60，射速与射程提升' },
  { cost: 145, damageType: 'magic', dmg: 92, range: 148, rate: 0.82, projSpeed: 370, upgradeText: '伤害 60→92，可解锁专精' },
];

const mageSpecs: TowerSpecDef[] = [
  {
    id: 'arcane', name: '奥术方尖碑', title: '连锁闪电 · 群体法术', cost: 185,
    desc: '飞弹命中后分裂为连锁闪电，最多额外弹射 2 个目标（每次衰减 35%），擅长清理密集队列。',
    upgradeText: '连锁 3 目标，伤害 95，射速提升', damageType: 'magic', dmg: 95, range: 158, rate: 0.95, projSpeed: 400, chain: 3, chainRange: 88, chainFalloff: 0.65,
  },
  {
    id: 'pyromancer', name: '烈焰法师', title: '灼烧持续 · 专克巨兽', cost: 185,
    desc: '火焰弹命中后点燃目标，在 3.5 秒内持续造成魔法伤害。灼烧可叠加刷新，对高生命目标极其有效。',
    upgradeText: '命中附加 22/秒 灼烧，持续 3.5 秒', damageType: 'magic', dmg: 82, range: 150, rate: 1.0, projSpeed: 330, burnDps: 22, burnDur: 3.5,
  },
];

const artilleryLevels: TowerLevelDef[] = [
  { cost: 125, damageType: 'physical', dmg: 34, range: 138, rate: 0.42, projSpeed: 250, splash: 34, upgradeText: '抛射炮弹，对范围内地面敌人造成伤害' },
  { cost: 95, damageType: 'physical', dmg: 58, range: 146, rate: 0.46, projSpeed: 260, splash: 38, upgradeText: '伤害 34→58，爆炸范围扩大' },
  { cost: 125, damageType: 'physical', dmg: 88, range: 156, rate: 0.5, projSpeed: 270, splash: 42, upgradeText: '伤害 58→88，射速与射程提升' },
  { cost: 165, damageType: 'physical', dmg: 132, range: 168, rate: 0.55, projSpeed: 285, splash: 48, upgradeText: '伤害 88→132，可解锁专精' },
];

const artillerySpecs: TowerSpecDef[] = [
  {
    id: 'dragon', name: '巨龙火炮', title: '超大范围 · 火焰洗礼', cost: 195,
    desc: '发射龙息爆弹，爆炸范围大幅提升并点燃范围内的所有敌人，是清理大群敌人的终极大炮。',
    upgradeText: '爆炸半径 66，伤害 230，附带灼烧', damageType: 'physical', dmg: 230, range: 182, rate: 0.55, projSpeed: 290, splash: 66, burnDps: 18, burnDur: 2.5,
  },
  {
    id: 'quake', name: '震地迫击炮', title: '范围眩晕 · 控场核心', cost: 195,
    desc: '震地弹落地后使范围内的地面敌人眩晕 0.9 秒。射速更快、射程更远，能有效打乱敌方节奏。',
    upgradeText: '爆炸眩晕 0.9 秒，伤害 150，射速提升', damageType: 'physical', dmg: 150, range: 198, rate: 0.72, projSpeed: 340, splash: 56, stun: 0.9,
  },
];

export const TOWERS: TowerDef[] = [
  {
    id: 'archer', name: '弓箭塔', title: '精灵长弓 · 单体物理', role: '单体持续输出',
    desc: '造价低廉的远程射手。射速快、单体伤害稳定，对无甲与轻甲敌人效果拔群，但面对重甲时略显无力。',
    damageType: 'physical', hotkey: '1', accent: '#8fd18b', levels: archerLevels, specs: archerSpecs,
  },
  {
    id: 'barracks', name: '剑士兵营', title: '王国步兵 · 阻挡拦截', role: '阻挡和拖延',
    desc: '派出士兵驻守附近道路，阻挡地面敌人并将其拖入近战。无法拦截飞行单位，但能为其他防御塔创造输出时间。',
    damageType: 'physical', hotkey: '2', accent: '#e2c073', levels: barracksLevels, specs: barracksSpecs,
  },
  {
    id: 'mage', name: '法师塔', title: '奥术法师 · 魔法伤害', role: '高魔法伤害',
    desc: '发射无视护甲的奥术飞弹，是击破重甲与高护甲精英的不二之选。会被魔法抗性削减，且攻击频率较低。',
    damageType: 'magic', hotkey: '3', accent: '#9a8cf0', levels: mageLevels, specs: mageSpecs,
  },
  {
    id: 'artillery', name: '火炮塔', title: '矮人重炮 · 范围物理', role: '群体输出',
    desc: '抛射爆裂炮弹，对落点周围的地面敌人造成范围物理伤害。射速缓慢、无法攻击飞行单位，但对密集队列毁灭性极强。',
    damageType: 'physical', hotkey: '4', accent: '#f08a52', levels: artilleryLevels, specs: artillerySpecs,
  },
];

export const TOWER_MAP: Record<string, TowerDef> = Object.fromEntries(TOWERS.map((t) => [t.id, t]));

/** Effective stats of a tower given base level (1..4) and optional spec id */
export interface TowerStats {
  damageType: 'physical' | 'magic' | 'true';
  dmg: number;
  range: number;
  rate: number;
  projSpeed: number;
  splash: number;
  soldiers?: import('../core/types').SoldierDef;
  chain: number;
  chainRange: number;
  chainFalloff: number;
  burnDps: number;
  burnDur: number;
  stun: number;
  multiShot: number;
  critEvery: number;
  critMult: number;
  maxLevel: boolean;
  nextCost: number | null;
  nextUpgradeText: string | null;
  spec: TowerSpecDef | null;
}

export function getTowerStats(towerId: string, level: number, specId: string | null): TowerStats {
  const def = TOWER_MAP[towerId];
  const lv = def.levels[Math.min(level, 4) - 1];
  const spec = specId ? def.specs.find((s) => s.id === specId) ?? null : null;
  const src = spec ?? lv;
  return {
    damageType: src.damageType,
    dmg: src.dmg,
    range: src.range,
    rate: src.rate,
    projSpeed: src.projSpeed ?? 0,
    splash: src.splash ?? 0,
    soldiers: src.soldiers,
    chain: spec?.chain ?? 0,
    chainRange: spec?.chainRange ?? 0,
    chainFalloff: spec?.chainFalloff ?? 0.6,
    burnDps: spec?.burnDps ?? 0,
    burnDur: spec?.burnDur ?? 0,
    stun: spec?.stun ?? 0,
    multiShot: spec?.multiShot ?? 1,
    critEvery: spec?.critEvery ?? 0,
    critMult: spec?.critMult ?? 1,
    maxLevel: !!spec,
    nextCost: spec ? null : level < 4 ? def.levels[level].cost : null,
    nextUpgradeText: spec ? null : level < 4 ? def.levels[level].upgradeText : '已达 4 级 · 可选择一条专精分支',
    spec,
  };
}
