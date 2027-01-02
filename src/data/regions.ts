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
  // ======================================================= 第二部 · 远火篇 ====
  {
    id: 'tide', name: '潮汐海岸', subtitle: '第七章 · 潮声与沉钟',
    desc: '长夜退去后的第一个清晨，西海深处传来一阵不属于人间的钟声。退潮时，沉没百年的旧日港湾露出了礁石与残桅——溺亡的水手、潮歌海妖与礁甲巨蟹守着第一座远火：沉钟楼顶那簇青色的焰。穿过贝壳滩与沉船湾，在涨潮之前敲响沉钟，问一问它为何而鸣。',
    palette: ['#1f6f7a', '#8fe3e0', '#f2c84b', '#0e2f3a'], unlockAfter: 'longnight',
  },
  {
    id: 'dune', name: '赤沙荒漠', subtitle: '第八章 · 赤沙与孤城',
    desc: '钟声指向南方无垠的赤沙。风里埋着半座古城，残阳把每一道沙脊都烧成血色。沙卫木乃伊在残垣间列队，赤沙巨蝎伏在沙下，暮沙祭司的祷词让死者一次次站起。沙海法老赫普图守着第二座远火，和一座本不该存在的孤城。',
    palette: ['#a8752e', '#f2d08a', '#e0603a', '#3a2412'], unlockAfter: 'tide',
  },
  {
    id: 'glacier', name: '永冻冰原', subtitle: '第九章 · 永冻与霜歌',
    desc: '越过大漠，寒潮把风冻成了刀。永冻冰原上的雪从未化过，冰壳行尸与霜影在蓝白色的旷野里游荡，成群的长毛象踏碎冰河。传说第三座远火被冻在冰穹之下，而看守它的永冬巨像，是这片冰原唯一还记得温暖的东西。',
    palette: ['#4a7fa8', '#d6f0ff', '#8fd0ff', '#1c2c44'], unlockAfter: 'dune',
  },
  {
    id: 'crystal', name: '晶簇秘境', subtitle: '第十章 · 晶光与深渊',
    desc: '冰原尽头的裂谷通向一片从地底长出来的森林——所有枝干都是晶体，所有光都带着回声。晶屑虫在晶簇间沙沙爬行，宝石瞳怪在暗处睁开千万只眼睛，晶甲卫士守着第四座远火。而晶核深处，某个古老的东西正借晶面注视着来客。',
    palette: ['#5a3f8a', '#d8b8ff', '#7fe0ff', '#241838'], unlockAfter: 'glacier',
  },
  {
    id: 'sky', name: '浮空群岛', subtitle: '第十一章 · 云海与断桥',
    desc: '第五座远火悬在天上。断桥连着浮岛，风把云海撕成一条一条的通道。逐风鹰身女妖盘旋在桥头，云海骑士踏着雷光列阵，唤雷祭司的祷声引动整片天空。雷云领主飓霆守着通往天穹的最后一道云门。',
    palette: ['#3a78b8', '#bfe6ff', '#ffe066', '#1e3352'], unlockAfter: 'crystal',
  },
  {
    id: 'astral', name: '星陨天穹', subtitle: '第十二章 · 远火与星穹',
    desc: '六座远火汇成一条光路，直通向星空最深处。陨星幼体如雨落下，虚空祭司在星碑之间低语，陨星巨像拖着长长的焰尾缓缓走过。在群星熄灭的地方，蚀星之母阿丝特拉正张开双臂，等着把最后一簇火拥入怀中。',
    palette: ['#1a1636', '#b8a0ff', '#ffe066', '#0c0a1c'], unlockAfter: 'sky',
  },
  {
    id: 'mire', name: '余烬泽野', subtitle: '第十三章 · 余烬之外',
    desc: '十二座远火尽数重燃之后，星碑上最后一块空白处浮出一行湿漉漉的字：余烬之外。雾从星穹的裂缝里漫下来，汇成一片吞没过旧战场的泽野——泥沼獠牙在浊水下潜行，雾沼潜影忽隐忽现，守旗人举着早已看不出纹章的破旗。泽野深处有东西在说话，用成千上万个死去之人的声音；而更远处，熔炉的齿轮与初火的倒影，也正隔着雾等着最后一位守火人。',
    palette: ['#3d4a2a', '#b7c76a', '#e8944a', '#1a2418'], unlockAfter: 'astral',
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
