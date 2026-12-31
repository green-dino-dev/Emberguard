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
    id: 'ember', name: '烬火王庭', subtitle: '终章 · 灰烬与王座',
    desc: '昔日王国的中心，如今只剩熔岩与灰烬。灰烬君王莫尔葛盘踞在王座之上，等待最后一位守誓者。',
    palette: ['#5a2b2b', '#c9472f', '#f2b33d', '#1f1418'], unlockAfter: 'frostforge',
  },
  {
    id: 'dragonpeak', name: '龙脊天险', subtitle: '终章 · 龙焰与黎明',
    desc: '云端之上的雷鸣山脊，传说中古龙伊格尼斯的沉眠之地。当灰烬君王倒下，被惊醒的古龙张开燃烧的双翼——它要收回借给王庭的每一簇火。越过风暴、祭坛与山巅，去为这个王国画上句点。',
    palette: ['#46536a', '#9ad8ff', '#f2b33d', '#1e2638'], unlockAfter: 'ember',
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
