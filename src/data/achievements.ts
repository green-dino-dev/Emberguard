import type { AchievementDef, SaveData } from '../core/types';
import { LEVELS } from './waves';

export interface BattleSummary {
  levelId: string;
  difficulty: 'normal' | 'hard';
  victory: boolean;
  stars: number;
  lives: number;
  maxLives: number;
  specCount: number;
  kills: number;
  goldEarned: number;
  towersBuilt: number;
  soldierKills: number;
  heroKills: number;
  heroSkillKills: number;
  meteorsCast: number;
  bestMeteorHits: number;
  guardianCasts: number;
  bossesSlain: string[];
  bossKills: number;
}

export interface AchievementDefEx extends AchievementDef {
  check: (save: SaveData, last?: BattleSummary) => boolean;
  progress?: (save: SaveData, last?: BattleSummary) => string;
}

const clearedNormal = (save: SaveData, region: string) =>
  LEVELS.filter((l) => l.region === region).every((l) => save.levels[l.id]?.normal?.cleared);

const totalNormalStars = (save: SaveData) =>
  LEVELS.reduce((sum, l) => sum + (save.levels[l.id]?.normal?.stars ?? 0), 0);

export const ACHIEVEMENTS: AchievementDefEx[] = [
  {
    id: 'a_first_win', name: '初燃之火', desc: '赢得第一场战斗的胜利。', icon: 'flame', reward: 20,
    check: (s) => s.stats.wins >= 1, progress: (s) => `${Math.min(s.stats.wins, 1)}/1`,
  },
  {
    id: 'a_perfect', name: '固若金汤', desc: '在一场战斗中不让任何敌人抵达终点（三星通关）。', icon: 'shield', reward: 25,
    check: (s) => s.stats.perfectClears >= 1, progress: (s) => `${Math.min(s.stats.perfectClears, 1)}/1`,
  },
  {
    id: 'a_builder', name: '筑城者', desc: '累计建造 40 座防御塔。', icon: 'hammer', reward: 25,
    check: (s) => s.stats.towersBuilt >= 40, progress: (s) => `${Math.min(s.stats.towersBuilt, 40)}/40`,
  },
  {
    id: 'a_codex', name: '图鉴学者', desc: '怪物图鉴收录 12 种敌人。', icon: 'book', reward: 30,
    check: (s) => s.codex.length >= 12, progress: (s) => `${Math.min(s.codex.length, 12)}/12`,
  },
  {
    id: 'a_boss', name: '弑王序曲', desc: '击败任意一位首领级敌人。', icon: 'skull', reward: 30,
    check: (s) => s.stats.bossesSlain.length >= 1, progress: (s) => `${Math.min(s.stats.bossesSlain.length, 1)}/1`,
  },
  {
    id: 'a_spec', name: '工艺巅峰', desc: '将任意防御塔升级为专精形态。', icon: 'star', reward: 30,
    check: (s) => s.stats.specsBuilt >= 1, progress: (s) => `${Math.min(s.stats.specsBuilt, 1)}/1`,
  },
  {
    id: 'a_hard', name: '铁血守卫', desc: '以困难难度通关任意关卡。', icon: 'sword', reward: 40,
    check: (s) => s.stats.hardClears >= 1, progress: (s) => `${Math.min(s.stats.hardClears, 1)}/1`,
  },
  {
    id: 'a_act1', name: '边境守护者', desc: '通关「翠绿边境」的全部关卡。', icon: 'leaf', reward: 35,
    check: (s) => clearedNormal(s, 'verdant'), progress: (s) => `${LEVELS.filter((l) => l.region === 'verdant' && s.levels[l.id]?.normal?.cleared).length}/3`,
  },
  {
    id: 'a_act2', name: '霜铁克星', desc: '通关「霜铁要塞」的全部关卡。', icon: 'snow', reward: 45,
    check: (s) => clearedNormal(s, 'frostforge'), progress: (s) => `${LEVELS.filter((l) => l.region === 'frostforge' && s.levels[l.id]?.normal?.cleared).length}/3`,
  },
  {
    id: 'a_act3', name: '王庭之主', desc: '通关「烬火王庭」的全部关卡。', icon: 'crown', reward: 80,
    check: (s) => clearedNormal(s, 'ember'), progress: (s) => `${LEVELS.filter((l) => l.region === 'ember' && s.levels[l.id]?.normal?.cleared).length}/3`,
  },
  {
    id: 'a_meteor', name: '天降正义', desc: '单次陨星审判命中 10 名以上的敌人。', icon: 'meteor', reward: 30,
    check: (s) => s.stats.bestMeteorHits >= 10, progress: (s) => `${Math.min(s.stats.bestMeteorHits, 10)}/10`,
  },
  {
    id: 'a_guardian', name: '圣火不灭', desc: '累计释放 10 次圣火援军。', icon: 'guardian', reward: 25,
    check: (s) => s.stats.guardianCasts >= 10, progress: (s) => `${Math.min(s.stats.guardianCasts, 10)}/10`,
  },
  {
    id: 'a_hero', name: '传奇骑士', desc: '将亚瑟的局外等级提升至 5 级。', icon: 'hero', reward: 40,
    check: (s) => s.hero.level >= 5, progress: (s) => `${Math.min(s.hero.level, 5)}/5`,
  },
  {
    id: 'a_soldier', name: '精锐之师', desc: '让士兵累计击杀 100 名敌人。', icon: 'soldier', reward: 30,
    check: (s) => s.stats.soldierKills >= 100, progress: (s) => `${Math.min(s.stats.soldierKills, 100)}/100`,
  },
  {
    id: 'a_gold', name: '富甲一方', desc: '在战斗中共计获取 5000 金币。', icon: 'coin', reward: 30,
    check: (s) => s.stats.goldEarned >= 5000, progress: (s) => `${Math.min(Math.floor(s.stats.goldEarned), 5000)}/5000`,
  },
  {
    id: 'a_act4', name: '屠龙者', desc: '通关「龙脊天险」的全部关卡。', icon: 'crownstar', reward: 120,
    check: (s) => clearedNormal(s, 'dragonpeak'), progress: (s) => `${LEVELS.filter((l) => l.region === 'dragonpeak' && s.levels[l.id]?.normal?.cleared).length}/3`,
  },
  {
    id: 'a_allstar', name: '星辉满堂', desc: '在普通难度下集齐全部 36 颗星。', icon: 'crownstar', reward: 100,
    check: (s) => totalNormalStars(s) >= 36, progress: (s) => `${totalNormalStars(s)}/36`,
  },
];

export const ACHIEVEMENT_MAP: Record<string, AchievementDefEx> = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

/** returns ids newly unlocked */
export function evaluateAchievements(save: SaveData, last?: BattleSummary): string[] {
  const unlocked: string[] = [];
  for (const a of ACHIEVEMENTS) {
    if (save.achievements[a.id]) continue;
    if (a.check(save, last)) {
      save.achievements[a.id] = Date.now();
      save.kingdomGold += a.reward;
      unlocked.push(a.id);
    }
  }
  return unlocked;
}
