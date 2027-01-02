import type { AchievementDef, SaveData } from '../core/types';
import { LEVELS } from './waves';
import { isHeroUnlocked, HEROES } from './heroes';
import { loreProgress } from './lore';
import { relicProgress } from './relics';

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
  /** V2.1: trial this achievement belongs to (shown on the trial card) */
  trialId?: string;
  /** V2.1: section label used by the trophy wall (余烬之外 / 试炼) */
  group?: string;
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

const allCleared = (save: SaveData) => LEVELS.filter((l) => save.levels[l.id]?.normal?.cleared).length;
const trialRec = (save: SaveData, id: string) => save.trials?.[id];
const anyTrialCleared = (save: SaveData) => Object.values(save.trials ?? {}).some((t) => t.cleared);
const trialsCleared = (save: SaveData) => Object.values(save.trials ?? {}).filter((t) => t.cleared).length;
const endlessBest = (save: SaveData) => Math.max(0, ...['trial_bog', 'trial_astral'].map((id) => trialRec(save, id)?.bestWave ?? 0));
const ruleOf = (save: SaveData, id: string) => trialRec(save, id)?.cleared ? '已通过' : `${trialRec(save, id)?.bestWave ?? 0} 波`;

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
    id: 'a_allstar', name: '星辉满堂', desc: '在普通难度下集齐全部 117 颗星。', icon: 'crownstar', reward: 180,
    check: (s) => totalNormalStars(s) >= 117, progress: (s) => `${totalNormalStars(s)}/117`,
  },
  // ------------------------------------------------------------ V1.3 新增 --
  {
    id: 'a_companions', name: '同行的灯火', desc: '集齐全部 6 位可选英雄（亚瑟、莱拉、塞拉、莉薇娅、弥拉、凯尔）。', icon: 'companions', reward: 80,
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
  // ------------------------------------------------------------ V1.5 新增 --
  {
    id: 'a_act7', name: '潮声知音', desc: '通关「潮汐海岸」的全部关卡。', icon: 'wave', reward: 220,
    check: (s) => clearedNormal(s, 'tide'), progress: (s) => `${clearedCountIn(s, 'tide')}/3`,
  },
  {
    id: 'a_act8', name: '沙海行者', desc: '通关「赤沙荒漠」的全部关卡。', icon: 'sun', reward: 240,
    check: (s) => clearedNormal(s, 'dune'), progress: (s) => `${clearedCountIn(s, 'dune')}/3`,
  },
  {
    id: 'a_act9', name: '永冬破冰者', desc: '通关「永冻冰原」的全部关卡。', icon: 'snow', reward: 260,
    check: (s) => clearedNormal(s, 'glacier'), progress: (s) => `${clearedCountIn(s, 'glacier')}/3`,
  },
  {
    id: 'a_act10', name: '晶光破壁', desc: '通关「晶簇秘境」的全部关卡。', icon: 'gem', reward: 280,
    check: (s) => clearedNormal(s, 'crystal'), progress: (s) => `${clearedCountIn(s, 'crystal')}/3`,
  },
  {
    id: 'a_act11', name: '云海过客', desc: '通关「浮空群岛」的全部关卡。', icon: 'cloud', reward: 300,
    check: (s) => clearedNormal(s, 'sky'), progress: (s) => `${clearedCountIn(s, 'sky')}/3`,
  },
  {
    id: 'a_act12', name: '远火守望者', desc: '通关「星陨天穹」的全部关卡，集齐六座远火。', icon: 'flame', reward: 400,
    check: (s) => clearedNormal(s, 'astral'), progress: (s) => `${clearedCountIn(s, 'astral')}/3`,
  },
  {
    id: 'a_codex2', name: '图鉴大成', desc: '怪物图鉴收录 36 种敌人。', icon: 'book', reward: 60,
    check: (s) => s.codex.length >= 36, progress: (s) => `${Math.min(s.codex.length, 36)}/36`,
  },
  {
    id: 'a_codex3', name: '万怪图录', desc: '怪物图鉴收录全部 63 种敌人。', icon: 'book', reward: 120,
    check: (s) => s.codex.length >= 63, progress: (s) => `${Math.min(s.codex.length, 63)}/63`,
  },
  {
    id: 'a_lore2', name: '拾史者·续', desc: '在世界编年史中收录 30 条记载。', icon: 'scroll', reward: 60,
    check: (s) => loreProgress(s).got >= 30, progress: (s) => `${Math.min(loreProgress(s).got, 30)}/30`,
  },
  {
    id: 'a_lore3', name: '编年史家', desc: '在世界编年史中收录 45 条记载。', icon: 'scroll', reward: 100,
    check: (s) => loreProgress(s).got >= 45, progress: (s) => `${Math.min(loreProgress(s).got, 45)}/45`,
  },
  {
    id: 'a_lore4', name: '全卷通读', desc: '在世界编年史中收录全部 66 条记载。', icon: 'scroll', reward: 150,
    check: (s) => loreProgress(s).got >= 66, progress: (s) => `${Math.min(loreProgress(s).got, 66)}/66`,
  },
  {
    id: 'a_relic1', name: '收藏家', desc: '在圣物阁中收藏 6 件圣物。', icon: 'relic', reward: 40,
    check: (s) => relicProgress(s).got >= 6, progress: (s) => `${Math.min(relicProgress(s).got, 6)}/6`,
  },
  {
    id: 'a_relic2', name: '宝库主人', desc: '在圣物阁中收藏 12 件圣物。', icon: 'relic', reward: 80,
    check: (s) => relicProgress(s).got >= 12, progress: (s) => `${Math.min(relicProgress(s).got, 12)}/12`,
  },
  {
    id: 'a_relic3', name: '圣物阁主', desc: '在圣物阁中收藏 18 件圣物。', icon: 'relic', reward: 120,
    check: (s) => relicProgress(s).got >= 18, progress: (s) => `${Math.min(relicProgress(s).got, 18)}/18`,
  },
  {
    id: 'a_relic_all', name: '二十七圣物', desc: '集齐圣物阁中的全部 27 件圣物。', icon: 'relic', reward: 200,
    check: (s) => relicProgress(s).got >= 27, progress: (s) => `${Math.min(relicProgress(s).got, 27)}/27`,
  },
  {
    id: 'a_stars72', name: '星辉渐满', desc: '在普通难度下集齐 72 颗星。', icon: 'star', reward: 100,
    check: (s) => totalNormalStars(s) >= 72, progress: (s) => `${Math.min(totalNormalStars(s), 72)}/72`,
  },
  {
    id: 'a_hard_far', name: '远土铁血', desc: '以困难难度通关 18 场战斗。', icon: 'sword', reward: 120,
    check: (s) => s.stats.hardClears >= 18, progress: (s) => `${Math.min(s.stats.hardClears, 18)}/18`,
  },
  {
    id: 'a_hard_all', name: '铁血满贯', desc: '以困难难度通关全部 39 场战斗。', icon: 'sword', reward: 220,
    check: (s) => s.stats.hardClears >= 39, progress: (s) => `${Math.min(s.stats.hardClears, 39)}/39`,
  },
  {
    id: 'a_veteran2', name: '百战不殆', desc: '累计赢得 60 场战斗。', icon: 'battle', reward: 100,
    check: (s) => s.stats.wins >= 60, progress: (s) => `${Math.min(s.stats.wins, 60)}/60`,
  },
  {
    id: 'a_newheroes', name: '远土同行', desc: '让潮歌祭司弥拉与云隼骑手凯尔都加入队伍。', icon: 'companions', reward: 80,
    check: (s) => isHeroUnlocked(s, 'mira') && isHeroUnlocked(s, 'kail'),
    progress: (s) => `${(isHeroUnlocked(s, 'mira') ? 1 : 0) + (isHeroUnlocked(s, 'kail') ? 1 : 0)}/2`,
  },
  {
    id: 'a_kills', name: '千军万马', desc: '累计击杀 5000 名敌人。', icon: 'skull', reward: 80,
    check: (s) => s.stats.kills >= 5000, progress: (s) => `${Math.min(s.stats.kills, 5000)}/5000`,
  },
  {
    id: 'a_towers', name: '筑城大师', desc: '累计建造 150 座防御塔。', icon: 'hammer', reward: 80,
    check: (s) => s.stats.towersBuilt >= 150, progress: (s) => `${Math.min(s.stats.towersBuilt, 150)}/150`,
  },
  {
    id: 'a_gold2', name: '富可敌国', desc: '在战斗中共计获取 50000 金币。', icon: 'coin', reward: 80,
    check: (s) => s.stats.goldEarned >= 50000, progress: (s) => `${Math.min(Math.floor(s.stats.goldEarned), 50000)}/50000`,
  },
  {
    id: 'a_hero_team', name: '英雄集结', desc: '将全部 6 位英雄的局外等级都提升至 6 级。', icon: 'hero', reward: 120,
    check: (s) => HEROES.every((h) => (s.heroes?.[h.id]?.level ?? 1) >= 6),
    progress: (s) => `${HEROES.filter((h) => (s.heroes?.[h.id]?.level ?? 1) >= 6).length}/${HEROES.length}`,
  },
  // ------------------------------------------------------------ V2.1 新增 --
  {
    id: 'a_act13', name: '余烬行者', desc: '通关「余烬泽野」的全部关卡。', icon: 'mire', reward: 480, group: 'beyond',
    check: (s) => clearedNormal(s, 'mire'), progress: (s) => `${clearedCountIn(s, 'mire')}/3`,
  },
  {
    id: 'a_mire_boss', name: '回响之喉', desc: '击败余烬泽野的终局首领「回响之喉·墨迦」。', icon: 'echo', reward: 150, group: 'beyond',
    check: (s) => s.stats.bossesSlain.includes('boss13'), progress: (s) => `${s.stats.bossesSlain.includes('boss13') ? 1 : 0}/1`,
  },
  {
    id: 'a_beyond_all', name: '余烬长明', desc: '在普通难度下通关全部 39 场战斗，让十三簇火都亮起来。', icon: 'eternal', reward: 600, group: 'beyond',
    check: (s) => LEVELS.every((l) => s.levels[l.id]?.normal?.cleared), progress: (s) => `${allCleared(s)}/39`,
  },
  {
    id: 'a_trial_first', name: '试炼初试', desc: '首次通过任意一场余烬试炼。', icon: 'trial', reward: 80, group: 'trial',
    check: (s) => anyTrialCleared(s), progress: (s) => `${Math.min(trialsCleared(s), 1)}/1`,
  },
  {
    id: 'a_trial_bog', name: '泽野的回声', desc: '在「余烬泽野 · 无尽回廊」撑过全部 24 波。', icon: 'bog', reward: 180, group: 'trial', trialId: 'trial_bog',
    check: (s) => !!trialRec(s, 'trial_bog')?.cleared, progress: (s) => ruleOf(s, 'trial_bog'),
  },
  {
    id: 'a_trial_astral', name: '星阶登顶', desc: '在「星陨长阶 · 无尽回廊」撑过全部 24 波。', icon: 'astral', reward: 220, group: 'trial', trialId: 'trial_astral',
    check: (s) => !!trialRec(s, 'trial_astral')?.cleared, progress: (s) => ruleOf(s, 'trial_astral'),
  },
  {
    id: 'a_trial_bossrush', name: '万王加冕', desc: '在「万王回廊 · 首领试炼」击败全部十五位首领。', icon: 'king', reward: 300, group: 'trial', trialId: 'trial_bossrush',
    check: (s) => !!trialRec(s, 'trial_bossrush')?.cleared, progress: (s) => ruleOf(s, 'trial_bossrush'),
  },
  {
    id: 'a_trial_waves', name: '无尽行者', desc: '在任意一场无尽回廊中撑到第 12 波。', icon: 'endless', reward: 120, group: 'trial',
    check: (s) => endlessBest(s) >= 12, progress: (s) => `${Math.min(endlessBest(s), 12)}/12`,
  },
  {
    id: 'a_trial_triple', name: '三重试炼', desc: '通过全部三场余烬试炼。', icon: 'triple', reward: 500, group: 'trial',
    check: (s) => trialsCleared(s) >= 3, progress: (s) => `${Math.min(trialsCleared(s), 3)}/3`,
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
