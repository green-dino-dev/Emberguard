import type { GlobalSkillDef, HeroDef } from '../core/types';

export const HEROES: HeroDef[] = [
  {
    id: 'arthur',
    name: '亚瑟·烬火骑士',
    title: '最后的守誓者',
    desc: '王国最后的受膏骑士。他挥舞着永不熄灭的圣焰之剑，只要火种尚存，他便不会倒下。',
    hp: 340,
    dmg: 26,
    armor: 4,
    range: 40,
    attackInterval: 0.9,
    speed: 98,
    respawn: 12,
    hpPerLevel: 36,
    dmgPerLevel: 5,
    skillName: '圣焰斩',
    skillDesc: '旋转挥斩周围所有敌人，造成 260% 真实伤害并点燃 3 秒，同时恢复 18% 最大生命。',
    skillRadius: 84,
    skillMult: 2.6,
    skillBurnDps: 18,
    skillBurnDur: 3,
    skillCooldown: 22,
    skillHealPct: 0.18,
  },
];

export const HERO_MAP: Record<string, HeroDef> = Object.fromEntries(HEROES.map((h) => [h.id, h]));

// ------------------------------------------------------------ global skills --
export const GLOBAL_SKILLS: GlobalSkillDef[] = [
  {
    id: 'guardian',
    name: '圣火援军',
    hotkey: 'W',
    desc: '在指定位置召唤 3 名圣火守卫，持续 18 秒，自动拦截附近的地面敌人。',
    cooldown: 58,
    startCooldown: 14,
    targeting: 'ground',
    radius: 58,
  },
  {
    id: 'meteor',
    name: '陨星审判',
    hotkey: 'E',
    desc: '1.1 秒后一颗陨星坠落指定区域，对半径 74 内的所有敌人造成巨额伤害、眩晕并点燃。',
    cooldown: 42,
    startCooldown: 10,
    targeting: 'ground',
    radius: 74,
  },
];

export const SKILL_MAP: Record<string, GlobalSkillDef> = Object.fromEntries(GLOBAL_SKILLS.map((s) => [s.id, s]));

export const GUARDIAN_BASE = { count: 3, hp: 160, dmg: 19, armor: 5, attackInterval: 0.85, life: 18, leash: 112, speed: 104 };
export const METEOR_BASE = { dmg: 430, fallDelay: 1.1, burnDps: 26, burnDur: 3, stun: 1.0 };

// ----------------------------------------------------------- hero meta xp ---
export const HERO_MAX_META_LEVEL = 12;
export function heroXpToNext(level: number): number {
  return 140 + (level - 1) * 90;
}
export function heroMetaBonus(metaLevel: number): { hp: number; dmg: number } {
  const l = Math.max(0, metaLevel - 1);
  return { hp: l * 9, dmg: l * 1.5 };
}
