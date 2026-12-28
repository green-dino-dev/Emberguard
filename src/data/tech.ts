import type { TechDef } from '../core/types';

// ---------------------------------------------------------------------------
// Kingdom tech tree — purchased with 王国金币 (kingdom gold), permanent bonuses
// ---------------------------------------------------------------------------
export const TECHS: TechDef[] = [
  // ---- 防御塔 branch
  {
    id: 'tw_dmg', name: '锋锐箭矢', branch: 'tower', icon: 'arrow',
    desc: '弓箭塔与火炮塔的伤害提升。',
    maxLevel: 4, costs: [35, 55, 85, 120], perLevel: 0.06, fmt: (v) => `物理塔伤害 +${Math.round(v * 100)}%`,
  },
  {
    id: 'tw_range', name: '鹰眼瞭望', branch: 'tower', icon: 'eye',
    desc: '所有防御塔的射程提升。',
    maxLevel: 3, costs: [40, 70, 110], perLevel: 0.05, fmt: (v) => `全塔射程 +${Math.round(v * 100)}%`,
  },
  {
    id: 'tw_barracks', name: '铁血操练', branch: 'tower', icon: 'shield',
    desc: '所有士兵的生命与攻击提升。',
    maxLevel: 4, costs: [35, 55, 85, 120], perLevel: 0.08, fmt: (v) => `士兵生命与攻击 +${Math.round(v * 100)}%`,
  },
  {
    id: 'tw_discount', name: '工匠行会', branch: 'tower', icon: 'hammer',
    desc: '建造与升级防御塔的费用降低。',
    maxLevel: 3, costs: [50, 80, 120], perLevel: 0.04, fmt: (v) => `建造/升级费用 -${Math.round(v * 100)}%`,
    requires: { id: 'tw_dmg', level: 1 },
  },
  {
    id: 'tw_spec', name: '古代图纸', branch: 'tower', icon: 'scroll',
    desc: '防御塔专精的费用降低。',
    maxLevel: 2, costs: [60, 100], perLevel: 0.1, fmt: (v) => `专精费用 -${Math.round(v * 100)}%`,
    requires: { id: 'tw_dmg', level: 2 },
  },
  // ---- 英雄 branch
  {
    id: 'hero_might', name: '圣焰之刃', branch: 'hero', icon: 'sword',
    desc: '亚瑟的攻击力提升。',
    maxLevel: 4, costs: [35, 60, 90, 130], perLevel: 0.1, fmt: (v) => `英雄攻击 +${Math.round(v * 100)}%`,
  },
  {
    id: 'hero_vit', name: '不灭意志', branch: 'hero', icon: 'heart',
    desc: '亚瑟的最大生命提升。',
    maxLevel: 4, costs: [35, 60, 90, 130], perLevel: 0.12, fmt: (v) => `英雄生命 +${Math.round(v * 100)}%`,
  },
  {
    id: 'sk_meteor', name: '陨星铭文', branch: 'hero', icon: 'meteor',
    desc: '陨星审判伤害提升、冷却缩短。',
    maxLevel: 3, costs: [50, 80, 120], perLevel: 1, fmt: (v) => `陨星伤害 +${v * 15}%，冷却 -${v * 2} 秒`,
    requires: { id: 'hero_might', level: 1 },
  },
  {
    id: 'sk_guardian', name: '圣火誓约', branch: 'hero', icon: 'flame',
    desc: '圣火援军持续时间与守卫攻击提升。',
    maxLevel: 3, costs: [45, 75, 110], perLevel: 1, fmt: (v) => `援军持续 +${v * 3} 秒，攻击 +${v * 10}%`,
    requires: { id: 'hero_vit', level: 1 },
  },
  // ---- 王国 branch
  {
    id: 'kd_bounty', name: '战利品征收', branch: 'kingdom', icon: 'coin',
    desc: '战斗中击杀敌人获得的金币提升。',
    maxLevel: 3, costs: [40, 70, 105], perLevel: 0.05, fmt: (v) => `击杀金币 +${Math.round(v * 100)}%`,
  },
  {
    id: 'kd_blessing', name: '王国馈赠', branch: 'kingdom', icon: 'chest',
    desc: '每场战斗的初始金币增加。',
    maxLevel: 3, costs: [40, 70, 105], perLevel: 25, fmt: (v) => `开局金币 +${v}`,
  },
  {
    id: 'kd_ward', name: '守备结界', branch: 'kingdom', icon: 'castle',
    desc: '每场战斗的守备之火（生命）增加。',
    maxLevel: 2, costs: [60, 110], perLevel: 2, fmt: (v) => `开局生命 +${v}`,
    requires: { id: 'kd_bounty', level: 1 },
  },
];

export const TECH_MAP: Record<string, TechDef> = Object.fromEntries(TECHS.map((t) => [t.id, t]));
export const TECH_BRANCHES: { id: 'tower' | 'hero' | 'kingdom'; name: string; icon: string }[] = [
  { id: 'tower', name: '防御塔', icon: 'tower' },
  { id: 'hero', name: '英雄与技能', icon: 'hero' },
  { id: 'kingdom', name: '王国', icon: 'castle' },
];

export function techCost(techId: string, currentLevel: number): number | null {
  const def = TECH_MAP[techId];
  if (!def || currentLevel >= def.maxLevel) return null;
  return def.costs[currentLevel];
}
export function techLocked(techId: string, tech: Record<string, number>): boolean {
  const def = TECH_MAP[techId];
  if (!def?.requires) return false;
  return (tech[def.requires.id] ?? 0) < def.requires.level;
}

/** aggregated tech bonuses used by the battle engine */
export interface TechBonus {
  physicalDmgMult: number;
  rangeMult: number;
  soldierMult: number;
  buildDiscount: number;
  specDiscount: number;
  heroDmgMult: number;
  heroHpMult: number;
  meteorLvl: number;
  guardianLvl: number;
  bountyMult: number;
  startGold: number;
  extraLives: number;
}
export function techBonus(tech: Record<string, number>): TechBonus {
  const lv = (id: string) => tech[id] ?? 0;
  return {
    physicalDmgMult: 1 + 0.06 * lv('tw_dmg'),
    rangeMult: 1 + 0.05 * lv('tw_range'),
    soldierMult: 1 + 0.08 * lv('tw_barracks'),
    buildDiscount: 0.04 * lv('tw_discount'),
    specDiscount: 0.1 * lv('tw_spec'),
    heroDmgMult: 1 + 0.1 * lv('hero_might'),
    heroHpMult: 1 + 0.12 * lv('hero_vit'),
    meteorLvl: lv('sk_meteor'),
    guardianLvl: lv('sk_guardian'),
    bountyMult: 1 + 0.05 * lv('kd_bounty'),
    startGold: 25 * lv('kd_blessing'),
    extraLives: 2 * lv('kd_ward'),
  };
}
