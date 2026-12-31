import type { AchievementDef, SaveData } from '../core/types';
import { LEVELS } from './waves';
import { isHeroUnlocked, HEROES } from './heroes';
import { loreProgress } from './lore';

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

const clearedCountIn = (save: SaveData, region: string) =>
  LEVELS.filter((l) => l.region === region && save.levels[l.id]?.normal?.cleared).length;

const totalNormalStars = (save: SaveData) =>
  LEVELS.reduce((sum, l) => sum + (save.levels[l.id]?.normal?.stars ?? 0), 0);

const maxHeroLevel = (save: SaveData) =>
  Math.max(...HEROES.map((h) => save.heroes?.[h.id]?.level ?? (h.id === 'arthur' ? save.hero.level : 1)));

const unlockedCompanions = (save: SaveData) => HEROES.filter((h) => isHeroUnlocked(save, h.id)).length;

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
    id: 'a_codex', name: '图鉴学者', desc: '怪物图鉴收录 18 种敌人。', icon: 'book', reward: 30,
    check: (s) => s.codex.length >= 18, progress: (s) => `${Math.min(s.codex.length, 18)}/18`,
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
    check: (s) => clearedNormal(s, 'verdant'), progress: (s) => `${clearedCountIn(s, 'verdant')}/3`,
  },
  {
    id: 'a_act2', name: '霜铁克星', desc: '通关「霜铁要塞」的全部关卡。', icon: 'snow', reward: 45,
    check: (s) => clearedNormal(s, 'frostforge'), progress: (s) => `${clearedCountIn(s, 'frostforge')}/3`,
  },
  {
    id: 'a_act3', name: '王庭之主', desc: '通关「烬火王庭」的全部关卡。', icon: 'crown', reward: 80,
    check: (s) => clearedNormal(s, 'ember'), progress: (s) => `${clearedCountIn(s, 'ember')}/3`,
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
    id: 'a_hero', name: '传奇骑士', desc: '将任意一位英雄的局外等级提升至 5 级。', icon: 'hero', reward: 40,
    check: (s) => maxHeroLevel(s) >= 5, progress: (s) => `${Math.min(maxHeroLevel(s), 5)}/5`,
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
    check: (s) => clearedNormal(s, 'dragonpeak'), progress: (s) => `${clearedCountIn(s, 'dragonpeak')}/3`,
  },
  {
    id: 'a_allstar', name: '星辉满堂', desc: '在普通难度下集齐全部 54 颗星。', icon: 'crownstar', reward: 100,
    check: (s) => totalNormalStars(s) >= 54, progress: (s) => `${totalNormalStars(s)}/54`,
  },
  // ------------------------------------------------------------ V1.3 新增 --
  {
    id: 'a_companions', name: '同行的灯火', desc: '集齐全部 4 位可选英雄（亚瑟、莱拉、塞拉、莉薇娅）。', icon: 'companions', reward: 60,
    check: (s) => unlockedCompanions(s) >= HEROES.length, progress: (s) => `${unlockedCompanions(s)}/${HEROES.length}`,
  },
  {
    id: 'a_hero_max', name: '火之极致', desc: '将任意一位英雄的局外等级提升至 12 级。', icon: 'hero', reward: 80,
    check: (s) => maxHeroLevel(s) >= 12, progress: (s) => `${Math.min(maxHeroLevel(s), 12)}/12`,
  },
  {
    id: 'a_lore', name: '拾史者', desc: '在世界编年史中收录 15 条记载。', icon: 'scroll', reward: 40,
    check: (s) => loreProgress(s).got >= 15, progress: (s) => `${Math.min(loreProgress(s).got, 15)}/15`,
  },
  {
    id: 'a_act5', name: '王都清道夫', desc: '通关「白金王都」的全部关卡。', icon: 'crown', reward: 140,
    check: (s) => clearedNormal(s, 'crown'), progress: (s) => `${clearedCountIn(s, 'crown')}/3`,
  },
  {
    id: 'a_act6', name: '长夜执灯人', desc: '通关「熄火长夜」的全部关卡。', icon: 'night', reward: 200,
    check: (s) => clearedNormal(s, 'longnight'), progress: (s) => `${clearedCountIn(s, 'longnight')}/3`,
  },
  {
    id: 'a_veteran', name: '百战之身', desc: '累计赢得 30 场战斗。', icon: 'battle', reward: 60,
    check: (s) => s.stats.wins >= 30, progress: (s) => `${Math.min(s.stats.wins, 30)}/30`,
  },
  {
    id: 'a_iron', name: '铁血长歌', desc: '以困难难度通关 9 场战斗。', icon: 'sword', reward: 80,
    check: (s) => s.stats.hardClears >= 9, progress: (s) => `${Math.min(s.stats.hardClears, 9)}/9`,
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
