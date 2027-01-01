import type { GlobalSkillDef, HeroDef, LevelDef, RegionId, SaveData } from '../core/types';
import { LEVELS } from './waves';

// ---------------------------------------------------------------------------
// Hero roster (V1.3) — all four heroes share one progression mirror in the
// save (`save.heroes[id]`) and one selected `save.activeHero`. Each hero has a
// distinct attack pattern and active skill so the choice changes how a battle
// is played, not only its numbers.
// ---------------------------------------------------------------------------
export const HEROES: HeroDef[] = [
  {
    id: 'arthur',
    name: '亚瑟·烬火骑士',
    title: '最后的守誓者',
    roleLabel: '近战 · 守誓',
    desc: '王国最后的受膏骑士。他挥舞着永不熄灭的圣焰之剑，只要火种尚存，他便不会倒下。站在路上便能拦住敌人，为身后的防线争取时间。',
    hp: 340,
    dmg: 26,
    armor: 4,
    range: 40,
    attackInterval: 0.9,
    speed: 98,
    respawn: 12,
    hpPerLevel: 36,
    dmgPerLevel: 5,
    attackType: 'melee',
    damageType: 'physical',
    skillName: '圣焰斩',
    skillDesc: '旋转挥斩周围所有敌人，造成 260% 真实伤害并点燃 3 秒，同时恢复 18% 最大生命。',
    skillKind: 'slash',
    skillType: 'true',
    skillRadius: 84,
    skillMult: 2.6,
    skillBurnDps: 18,
    skillBurnDur: 3,
    skillCooldown: 22,
    skillHealPct: 0.18,
    unlockRegion: null,
    unlockText: '初始英雄',
    accent: '#f08a2e',
  },
  {
    id: 'lyra',
    name: '莱拉·风语游侠',
    title: '古林之眼',
    roleLabel: '远程 · 射手',
    desc: '翠绿边境的游侠，箭矢比风声更快。她不会挡在路上，而是在远处以高频射击支援全场，连飞行的敌人都逃不过她的目光。',
    hp: 215,
    dmg: 22,
    armor: 1,
    range: 150,
    attackInterval: 0.55,
    speed: 110,
    respawn: 11,
    hpPerLevel: 22,
    dmgPerLevel: 4.5,
    attackType: 'ranged',
    damageType: 'physical',
    flyHit: true,
    projSpeed: 460,
    skillName: '穿云箭雨',
    skillDesc: '向四周倾泻一轮箭雨，对半径 118 内所有敌人（含飞行）造成 200% 物理伤害并眩晕 1 秒，同时恢复 10% 最大生命。',
    skillKind: 'volley',
    skillType: 'physical',
    skillRadius: 118,
    skillMult: 2.0,
    skillStun: 1.0,
    skillBurnDps: 0,
    skillBurnDur: 0,
    skillCooldown: 20,
    skillHealPct: 0.1,
    unlockRegion: 'verdant',
    unlockText: '通关「翠绿边境」全部关卡后加入',
    accent: '#7fd06a',
  },
  {
    id: 'sera',
    name: '塞拉·暮星术士',
    title: '观星塔的流亡者',
    roleLabel: '远程 · 法术',
    desc: '被圣座放逐的星术士。她的星火会在地面炸开，对成群的敌人造成范围法术伤害，重甲在她面前形同虚设。',
    hp: 195,
    dmg: 34,
    armor: 0,
    range: 132,
    attackInterval: 1.15,
    speed: 96,
    respawn: 13,
    hpPerLevel: 20,
    dmgPerLevel: 6,
    attackType: 'ranged',
    damageType: 'magic',
    splash: 42,
    flyHit: true,
    projSpeed: 340,
    skillName: '星陨新星',
    skillDesc: '引爆一颗暮星，对半径 108 内所有敌人造成 300% 魔法伤害、眩晕 1.6 秒并点燃 3 秒，同时恢复 12% 最大生命。',
    skillKind: 'nova',
    skillType: 'magic',
    skillRadius: 108,
    skillMult: 3.0,
    skillStun: 1.6,
    skillBurnDps: 22,
    skillBurnDur: 3,
    skillCooldown: 24,
    skillHealPct: 0.12,
    unlockRegion: 'frostforge',
    unlockText: '通关「霜铁要塞」全部关卡后加入',
    accent: '#9a8cf0',
  },
  {
    id: 'livia',
    name: '莉薇娅·晨光牧师',
    title: '圣殿的余晖',
    roleLabel: '辅助 · 圣光',
    desc: '圣焰大教堂最后的守灯人。她以圣光灼烧敌人，更会持续治愈附近的士兵；只要她还站在阵线上，防线就不会轻易崩溃。',
    hp: 270,
    dmg: 20,
    armor: 2,
    range: 108,
    attackInterval: 1.0,
    speed: 100,
    respawn: 12,
    hpPerLevel: 28,
    dmgPerLevel: 3.5,
    attackType: 'ranged',
    damageType: 'magic',
    flyHit: true,
    projSpeed: 380,
    skillName: '圣域',
    skillDesc: '展开圣光结界：对半径 132 内敌人造成 180% 魔法伤害，为范围内所有士兵恢复 35% 最大生命，并恢复自身 30% 最大生命。',
    skillKind: 'sanctuary',
    skillType: 'magic',
    skillRadius: 132,
    skillMult: 1.8,
    skillStun: 0,
    skillBurnDps: 0,
    skillBurnDur: 0,
    skillCooldown: 26,
    skillHealPct: 0.3,
    skillAllyHealPct: 0.35,
    auraHeal: { amount: 28, radius: 104, interval: 2.4 },
    unlockRegion: 'ember',
    unlockText: '通关「烬火王庭」全部关卡后加入',
    accent: '#ffd76a',
  },
  // -------------------------------------------------------- 第二部新增 (V1.5)
  {
    id: 'mira',
    name: '弥拉·潮歌祭司',
    title: '沉钟湾的歌者',
    roleLabel: '远程 · 潮咏',
    desc: '潮汐海岸的守钟人后裔。她把潮声织成水刃，在敌群中漾开一圈圈涟漪；歌声落下时，整条路上的敌人都要跟着退半步。',
    hp: 190,
    dmg: 30,
    armor: 0,
    range: 136,
    attackInterval: 1.05,
    speed: 100,
    respawn: 12,
    hpPerLevel: 20,
    dmgPerLevel: 5.5,
    attackType: 'ranged',
    damageType: 'magic',
    splash: 40,
    flyHit: true,
    projSpeed: 350,
    skillName: '潮涌',
    skillDesc: '掀起一圈潮涌，对半径 114 内所有敌人造成 270% 魔法伤害、眩晕 1.8 秒，同时恢复 14% 最大生命。',
    skillKind: 'nova',
    skillType: 'magic',
    skillRadius: 114,
    skillMult: 2.7,
    skillStun: 1.8,
    skillBurnDps: 0,
    skillBurnDur: 0,
    skillCooldown: 23,
    skillHealPct: 0.14,
    unlockRegion: 'tide',
    unlockText: '通关「潮汐海岸」全部关卡后加入',
    accent: '#3fb6c8',
  },
  {
    id: 'kail',
    name: '凯尔·云隼骑手',
    title: '浮空群岛的逐风者',
    roleLabel: '近战 · 疾风',
    desc: '逐风鹰身女妖养大的少年骑手。他跑得比自己的影子还快，一把短枪连刺如风，攻速冠绝诸人，但身板并不算硬朗。',
    hp: 300,
    dmg: 30,
    armor: 3,
    range: 42,
    attackInterval: 0.62,
    speed: 112,
    respawn: 11,
    hpPerLevel: 30,
    dmgPerLevel: 5.5,
    attackType: 'melee',
    damageType: 'physical',
    skillName: '裂空连斩',
    skillDesc: '瞬间刺出数枪，对周围所有敌人造成 220% 物理伤害并点燃 3 秒，同时恢复 16% 最大生命。',
    skillKind: 'slash',
    skillType: 'physical',
    skillRadius: 88,
    skillMult: 2.2,
    skillBurnDps: 20,
    skillBurnDur: 3,
    skillCooldown: 18,
    skillHealPct: 0.16,
    unlockRegion: 'crystal',
    unlockText: '通关「晶簇秘境」全部关卡后加入',
    accent: '#ffe066',
  },
];

export const HERO_MAP: Record<string, HeroDef> = Object.fromEntries(HEROES.map((h) => [h.id, h]));

/** whether the hero has joined the roster (its unlock region is fully cleared) */
export function isHeroUnlocked(save: SaveData, heroId: string): boolean {
  const def = HERO_MAP[heroId];
  if (!def) return false;
  if (!def.unlockRegion) return true;
  const reg: RegionId = def.unlockRegion;
  const lvls: LevelDef[] = LEVELS.filter((l) => l.region === reg);
  return lvls.length > 0 && lvls.every((l) => save.levels[l.id]?.normal?.cleared);
}

export function unlockedHeroCount(save: SaveData): number {
  return HEROES.filter((h) => isHeroUnlocked(save, h.id)).length;
}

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
