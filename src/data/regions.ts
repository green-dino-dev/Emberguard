import type { RegionId } from '../core/types';
import { LEVELS } from './waves';

export interface RegionInfo {
  id: RegionId;
  name: string;
  subtitle: string;
  desc: string;
  palette: [string, string, string, string];
  unlockAfter: RegionId | null;
}

export const REGIONS: RegionInfo[] = [
  {
    id: 'verdant', name: '翠绿边境', subtitle: '第一章 · 麦浪与狼烟',
    desc: '王国最南端的丰饶乡野。哥布林与狼骑兵的旗帜出现在地平线上，古林深处的巨魔王也嗅到了血腥味。',
    palette: ['#3f7a3a', '#7fbf5a', '#d9a441', '#2a4d2e'], unlockAfter: null,
  },
  {
    id: 'frostforge', name: '霜铁要塞', subtitle: '第二章 · 黑铁与寒霜',
    desc: '北境群山之间的黑铁堡垒。铁甲兽人在熔炉旁列阵，霜铁督军守着通往王庭的必经之路。',
    palette: ['#5d7f9e', '#bfdff2', '#f08a52', '#2c3e52'], unlockAfter: 'verdant',
  },
  {
    id: 'ember', name: '烬火王庭', subtitle: '第三章 · 灰烬与王座',
    desc: '昔日王国的中心，如今只剩熔岩与灰烬。灰烬君王莫尔葛盘踞在王座之上，等待最后一位守誓者。',
    palette: ['#5a2b2b', '#c9472f', '#f2b33d', '#1f1418'], unlockAfter: 'frostforge',
  },
  {
    id: 'dragonpeak', name: '龙脊天险', subtitle: '第四章 · 龙焰与黎明',
    desc: '云端之上的雷鸣山脊，传说中古龙伊格尼斯的沉眠之地。当灰烬君王倒下，被惊醒的古龙张开燃烧的双翼——它要收回借给王庭的每一簇火。越过风暴、祭坛与山巅，去为这个王国画上句点。',
    palette: ['#46536a', '#9ad8ff', '#f2b33d', '#1e2638'], unlockAfter: 'ember',
  },
  {
    id: 'crown', name: '白金王都', subtitle: '第五章 · 王冠与阴谋',
    desc: '带着古龙的逆鳞回到王都，等来的却是紧闭的城门与白袍军的刀枪。摄政主教瓦尔莫宣布你弑龙叛国——国王艾德蒙被「保护」在白垩塔顶。穿过白垩长桥、圣焰大教堂，直到王座之间，在熄火之夜守住国王，揭开二十年来所有灾祸背后的那只手。',
    palette: ['#b9b3a6', '#f4ead8', '#f2c84b', '#3a3038'], unlockAfter: 'dragonpeak',
  },
  {
    id: 'longnight', name: '熄火长夜', subtitle: '第六章 · 黎明之前',
    desc: '瓦尔莫倒下的那一刻，熄火之阵已经启动：整座王都的火被抽成一道逆流的柱，涌向悬浮在夜空中央的初火之座。永夜之影在黑暗里睁开了眼。重燃四座火坛，登上观星高塔，在黎明之前把火夺回来，还给每一个点灯的人。',
    palette: ['#1e2238', '#8fd0ff', '#ffd76a', '#10121f'], unlockAfter: 'crown',
  },
];

export const REGION_MAP: Record<RegionId, RegionInfo> = Object.fromEntries(REGIONS.map((r) => [r.id, r])) as Record<
  RegionId,
  RegionInfo
>;

// ------------------------------------------------------------- star rating --
export function calcStars(lives: number, maxLives: number): number {
  if (lives <= 0) return 0;
  if (lives >= maxLives) return 3;
  if (lives >= Math.ceil(maxLives * 0.6)) return 2;
  return 1;
}

// ------------------------------------------------------ kingdom gold reward --
/** Gold granted to the kingdom vault after a victory. */
export function kingdomGoldReward(levelIndex: number, difficulty: 'normal' | 'hard', stars: number, firstClear: boolean): number {
  const base = 22 + levelIndex * 6 + stars * 8 + (difficulty === 'hard' ? 26 + levelIndex * 4 : 0);
  return Math.round(base * (firstClear ? 1.6 : 1));
}

/** progression unlock checks */
export function isRegionUnlocked(region: RegionId, clearedLevelIds: Set<string>): boolean {
  const info = REGION_MAP[region];
  if (!info.unlockAfter) return true;
  const prev = LEVELS.filter((l) => l.region === info.unlockAfter);
  return prev.every((l) => clearedLevelIds.has(l.id));
}

export function isLevelUnlocked(levelId: string, clearedNormal: Set<string>): boolean {
  const idx = LEVELS.findIndex((l) => l.id === levelId);
  if (idx <= 0) return true;
  // first level of each region unlocks when previous region is cleared (handled by region gate)
  const level = LEVELS[idx];
  const firstOfRegion = LEVELS.findIndex((l) => l.region === level.region) === idx;
  if (firstOfRegion) return isRegionUnlocked(level.region, clearedNormal);
  return clearedNormal.has(LEVELS[idx - 1].id);
}
