import type { SaveData } from '../core/types';
import { LEVELS } from './waves';
import { HEROES, isHeroUnlocked } from './heroes';
import { loreProgress } from './lore';

// ---------------------------------------------------------------------------
// 圣物阁 (V1.5–V2.1) — 27 collectible relics. Pure collection: each relic is a
// memento of a place, a foe or a milestone, and grants no combat stats so the
// balance of the campaign is untouched and saves stay small.
// ---------------------------------------------------------------------------
export type RelicRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface RelicDef {
  id: string;
  name: string;
  title: string;
  desc: string;
  rarity: RelicRarity;
  /** single glyph drawn inside the relic frame */
  glyph: string;
  /** accent colour of the relic frame */
  tint: string;
  /** requirement shown while locked */
  how: string;
  unlocked: (save: SaveData) => boolean;
}

export const RELIC_RARITY: Record<RelicRarity, { name: string; color: string }> = {
  common: { name: '凡品', color: '#9aa7b8' },
  rare: { name: '珍品', color: '#5fb8e8' },
  epic: { name: '秘宝', color: '#c08cff' },
  legendary: { name: '传说', color: '#ffd76a' },
};

const cleared = (s: SaveData, levelId: string): boolean => !!s.levels[levelId]?.normal?.cleared;
const totalNormalStars = (s: SaveData): number =>
  LEVELS.reduce((sum, l) => sum + (s.levels[l.id]?.normal?.stars ?? 0), 0);
const allLevelsCleared = (s: SaveData): boolean =>
  LEVELS.length > 0 && LEVELS.every((l) => s.levels[l.id]?.normal?.cleared);

export const RELICS: RelicDef[] = [
  // ------------------------------------------------- 第七章 · 潮汐海岸 (3) --
  {
    id: 'r_tide_shell', name: '潮声贝铃', title: '贝壳滩的馈赠', rarity: 'common',
    glyph: '铃', tint: '#7fd8d8', how: '通关「贝壳滩」',
    desc: '一枚被潮水磨得发亮的螺旋贝。贴在耳边，能听见很远的地方有钟声在回响——那是沉钟楼在唤人。',
    unlocked: (s) => cleared(s, 'l19'),
  },
  {
    id: 'r_tide_bell', name: '沉钟残片', title: '沉船湾的旧响', rarity: 'rare',
    glyph: '钟', tint: '#5fb8c8', how: '通关「沉船湾」',
    desc: '从海底沉钟上崩落的一角青铜。断口处凝着盐霜，敲一下，声音不是「当」，而是像一个溺水的人终于呼出了最后一口气。',
    unlocked: (s) => cleared(s, 'l20'),
  },
  {
    id: 'r_tide_pearl', name: '鲛人泪珠', title: '沉钟领主的叹息', rarity: 'epic',
    glyph: '珠', tint: '#8fe3e0', how: '击败「沉钟领主·阿比索」',
    desc: '潮汐大君阿比索守了沉钟一百年，只为等一个能听见钟声的人。它倒下时，钟楼顶的青焰落进海里，凝成这颗珠子。',
    unlocked: (s) => cleared(s, 'l21'),
  },
  // ------------------------------------------------- 第八章 · 赤沙荒漠 (3) --
  {
    id: 'r_dune_seal', name: '赤沙封泥', title: '古城的门牌', rarity: 'common',
    glyph: '印', tint: '#e0b45a', how: '通关「沙脊古道」',
    desc: '一块刻着古城徽记的封泥，边角已被风沙磨圆。徽记上的太阳有十二道光芒——和远火的数量一样。',
    unlocked: (s) => cleared(s, 'l22'),
  },
  {
    id: 'r_dune_mirror', name: '残阳石镜', title: '孤城的黄昏', rarity: 'rare',
    glyph: '镜', tint: '#f2d08a', how: '通关「孤城残垣」',
    desc: '打磨得极薄的赤铜镜。无论什么时候照它，镜里的天边都挂着同一轮将落未落的残阳，像一座城不肯结束的黄昏。',
    unlocked: (s) => cleared(s, 'l23'),
  },
  {
    id: 'r_dune_ankh', name: '法老金符', title: '沙海的权柄', rarity: 'epic',
    glyph: '符', tint: '#ffcf5a', how: '击败「沙海法老·赫普图」',
    desc: '赫普图把整座孤城炼进了自己的金棺，却没能炼掉对日落的执念。金符上的铭文写着：日落之后，火仍要有人守。',
    unlocked: (s) => cleared(s, 'l24'),
  },
  // ------------------------------------------------- 第九章 · 永冻冰原 (3) --
  {
    id: 'r_glacier_lily', name: '霜歌铃兰', title: '冰河岸的花', rarity: 'common',
    glyph: '兰', tint: '#bfe6ff', how: '通关「冰河渡口」',
    desc: '只开在冰缝里的透明小花。轻轻摇晃，花瓣相碰会发出极细的声响，像有人在很远的地方哼一首霜原的摇篮曲。',
    unlocked: (s) => cleared(s, 'l25'),
  },
  {
    id: 'r_glacier_fang', name: '长毛象獠牙', title: '冻原的旧主', rarity: 'rare',
    glyph: '牙', tint: '#d6f0ff', how: '通关「霜牙谷」',
    desc: '一根弯如新月的獠牙，上面刻着霜原部族的猎纹。那些部族曾把远火当作冬夜里唯一的神。',
    unlocked: (s) => cleared(s, 'l26'),
  },
  {
    id: 'r_glacier_heart', name: '永冬之心', title: '冰穹下的余温', rarity: 'epic',
    glyph: '心', tint: '#8fd0ff', how: '击败「永冬巨像·凛霜」',
    desc: '巨像凛霜的胸腔里没有心脏，只有一簇被冻了三百年还没熄灭的火。冰裂开的时候，它第一次学会了「暖」这个字。',
    unlocked: (s) => cleared(s, 'l27'),
  },
  // ------------------------------------------------- 第十章 · 晶簇秘境 (3) --
  {
    id: 'r_crystal_shard', name: '棱光碎晶', title: '会回声的石头', rarity: 'common',
    glyph: '晶', tint: '#c9a0ff', how: '通关「晶簇回廊」',
    desc: '一块多面体的紫晶。对着它说话，回声总会晚半拍——像是有另一个人，在晶簇深处替你重复了一遍。',
    unlocked: (s) => cleared(s, 'l28'),
  },
  {
    id: 'r_crystal_eye', name: '瞳怪之眼', title: '深渊的注视', rarity: 'rare',
    glyph: '眼', tint: '#7fe0ff', how: '通关「晶核裂谷」',
    desc: '一颗被封在透明晶石里的竖瞳。它已经不会转动了，可放在桌上时，你总觉得屋子里多了一道目光。',
    unlocked: (s) => cleared(s, 'l29'),
  },
  {
    id: 'r_crystal_core', name: '晶核之心', title: '棱光的抉择', rarity: 'epic',
    glyph: '核', tint: '#e0c8ff', how: '击败「晶核守卫·棱光」',
    desc: '晶核守卫棱光守着一座会生长的墓穴。它碎成千百片晶面时，每一片里都映着同一个倒影——一个终于决定不再看守的人。',
    unlocked: (s) => cleared(s, 'l30'),
  },
  // ------------------------------------------------- 第十一章 · 浮空群岛 (3)
  {
    id: 'r_sky_feather', name: '逐风羽', title: '断桥上的风', rarity: 'common',
    glyph: '羽', tint: '#bfe6ff', how: '通关「断桥云渡」',
    desc: '鹰身女妖落下的翎羽，握在手里轻得像没有重量。风从羽毛的纹路里穿过去，会发出一声很短的口哨。',
    unlocked: (s) => cleared(s, 'l31'),
  },
  {
    id: 'r_sky_hammer', name: '雷云之锤', title: '云门的钥匙', rarity: 'rare',
    glyph: '锤', tint: '#ffe066', how: '通关「雷池浮岛」',
    desc: '一小块被雷劈过的浮石，握久了掌心会发麻。岛上的云海骑士说，这是飓霆大人打盹时落下的牙。',
    unlocked: (s) => cleared(s, 'l32'),
  },
  {
    id: 'r_sky_crown', name: '飓霆之冠', title: '雷云领主的王冠', rarity: 'epic',
    glyph: '冠', tint: '#fff09a', how: '击败「雷云领主·飓霆」',
    desc: '一圈用凝固的雷光编成的冠冕。飓霆守了云门一千年，只放行过一个人——它说，那个人眼里有和远火一样的颜色。',
    unlocked: (s) => cleared(s, 'l33'),
  },
  // ------------------------------------------------- 第十二章 · 星陨天穹 (3)
  {
    id: 'r_astral_shard', name: '陨星碎片', title: '天穹的雨滴', rarity: 'common',
    glyph: '陨', tint: '#b8a0ff', how: '通关「星陨回廊」',
    desc: '一枚还带着余温的星屑。夜深的时候把它放在窗台上，它会微微发亮，像在替天上的某颗星数着回家的路。',
    unlocked: (s) => cleared(s, 'l34'),
  },
  {
    id: 'r_astral_tablet', name: '星碑拓片', title: '群星之名', rarity: 'rare',
    glyph: '碑', tint: '#d6c8ff', how: '通关「群星之墓」',
    desc: '从星碑上拓下的残文，记载着十二座远火的名字。最后一行被人用力划去，只留下一个「蚀」字。',
    unlocked: (s) => cleared(s, 'l35'),
  },
  {
    id: 'r_astral_ember', name: '远火余烬', title: '星穹之战的见证', rarity: 'legendary',
    glyph: '烬', tint: '#ffe066', how: '击败「蚀星之母·阿丝特拉」',
    desc: '阿丝特拉不是要熄灭火，她只是太冷了，想把所有的火抱在怀里取暖。最后一点余烬从她掌心落下，落进你的手里，是温的。',
    unlocked: (s) => cleared(s, 'l36'),
  },
  // ------------------------------------------------- 第十三章 · 余烬泽野 (3)
  {
    id: 'r_mire_fang', name: '雾沼獠牙', title: '泽野的赠礼', rarity: 'common',
    glyph: '獠', tint: '#b7c76a', how: '通关「雾沼浅滩」',
    desc: '泥沼獠牙脱落的一枚弯牙，根部还缠着湿漉漉的雾苔。它追着光跑了一辈子，最后停在你脚边——泽野的东西，其实都只是想去有光的地方。',
    unlocked: (s) => cleared(s, 'l37'),
  },
  {
    id: 'r_mire_flag', name: '守旗人的破旗', title: '雾里的铁与回声', rarity: 'rare',
    glyph: '旗', tint: '#e8944a', how: '通关「回声泥沼」',
    desc: '一面被泥水泡得发黑的旧旗，旗角绣着早已认不出的徽记。守旗人举着它，不是为了号令谁，只是怕雾里的同伴找不到回来的路。',
    unlocked: (s) => cleared(s, 'l38'),
  },
  {
    id: 'r_morga_echo', name: '喉中的余音', title: '被听见的那一句话', rarity: 'legendary',
    glyph: '响', tint: '#ffd27a', how: '击败「回响之喉·墨迦」',
    desc: '裂谷深处的白雾散尽后，泥水里浮起一枚温热的石子。贴在耳边，听见的不是千万个声音，只有一句很轻的「说完了」——像一盏灯，终于被人看见。',
    unlocked: (s) => cleared(s, 'l39'),
  },
  // --------------------------------------------------------- 里程碑 (6) -----
  {
    id: 'r_farfire', name: '远火灯芯', title: '六座远火已燃', rarity: 'legendary',
    glyph: '芯', tint: '#ffcf5a', how: '通关全部 39 关',
    desc: '远火的光被拧成一根灯芯。它不灭，也不烫手——只是安静地亮着，提醒你：世界这么大，每一处都有人在点灯。',
    unlocked: (s) => allLevelsCleared(s),
  },
  {
    id: 'r_iron', name: '铁血徽记', title: '困难难度的证明', rarity: 'rare',
    glyph: '徽', tint: '#e08a6a', how: '以困难难度通关 18 场战斗',
    desc: '一枚边角带缺口的铁徽。每一道缺口都是一场硬仗留下的，握着它，掌心会想起握剑的感觉。',
    unlocked: (s) => s.stats.hardClears >= 18,
  },
  {
    id: 'r_perfect', name: '无瑕星徽', title: '一星不落', rarity: 'legendary',
    glyph: '星', tint: '#ffe980', how: '在普通难度下集齐全部 117 颗星',
    desc: '一百一十七颗星，一颗不少。它不挂在任何人的胸前，而是悬在圣物阁最高处，照着每一盏你亲手点过的灯。',
    unlocked: (s) => totalNormalStars(s) >= 108,
  },
  {
    id: 'r_oath', name: '同行者之誓', title: '六人同行', rarity: 'epic',
    glyph: '誓', tint: '#ffb066', how: '集齐全部 6 位可选英雄',
    desc: '亚瑟、莱拉、塞拉、莉薇娅、弥拉、凯尔——六个名字刻在同一枚铜环上。环上没有主从，只有并肩。',
    unlocked: (s) => HEROES.every((h) => isHeroUnlocked(s, h.id)),
  },
  {
    id: 'r_bestiary', name: '万怪图录', title: '走遍远土的眼睛', rarity: 'epic',
    glyph: '录', tint: '#9fe0a0', how: '怪物图鉴收录全部 63 种敌人',
    desc: '从哥布林到回响之喉，六十三种敌人的名字与弱点被一笔一画记了下来。图录的最后一页是空白的——留给还没遇见的东西。',
    unlocked: (s) => s.codex.length >= 63,
  },
  {
    id: 'r_chronicle', name: '编年史全卷', title: '十三卷的尽头', rarity: 'epic',
    glyph: '卷', tint: '#f2d08a', how: '世界编年史收录 50 条记载',
    desc: '十三卷章节、世界、人物与秘辛汇成的厚册。翻到最后一页，你会发现最后一句话和第一页一模一样：火由人点，人为火守。',
    unlocked: (s) => loreProgress(s).got >= 50,
  },
];

export const RELIC_MAP: Record<string, RelicDef> = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function unlockedRelics(save: SaveData): RelicDef[] {
  return RELICS.filter((r) => r.unlocked(save));
}

export function relicProgress(save: SaveData): { got: number; total: number } {
  return { got: RELICS.filter((r) => r.unlocked(save)).length, total: RELICS.length };
}

/** syncs `save.relics` with every relic whose requirement is met; returns newly earned ids */
export function collectRelics(save: SaveData): string[] {
  const fresh: string[] = [];
  for (const r of RELICS) {
    if (!save.relics.includes(r.id) && r.unlocked(save)) {
      save.relics.push(r.id);
      fresh.push(r.id);
    }
  }
  return fresh;
}
