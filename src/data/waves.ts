import type { Difficulty, LevelDef, RegionId, SpawnGroup, WaveDef } from '../core/types';
import { MAPS } from './maps';
import { ENEMY_MAP } from './enemies';

/** compact spawn-group builder */
const g = (type: string, count: number, interval: number, delay = 0, path = 0, hpMult?: number): SpawnGroup => ({
  type, count, interval, delay, path, ...(hpMult ? { hpMult } : {}),
});

const w = (groups: SpawnGroup[], extra?: Partial<WaveDef>): WaveDef => ({ groups, ...extra });

// ---------------------------------------------------------------------------
// 18 levels across 6 acts — each with an independent wave script (10–15 waves)
// and its own story beats (speaker + line).
// Pacing guideline: wave HP grows ~800 → ~10000 across a level; boss waves
// sit on top of a full wave. Hard mode adds extra squads + multipliers.
// ---------------------------------------------------------------------------
export const LEVELS: LevelDef[] = [
  // ======================================================== ACT I · 翠绿边境
  {
    id: 'l1', index: 0, region: 'verdant', name: '绿野村口', subtitle: '第一战 · 火种初燃',
    desc: '哥布林斥候正沿着村口的老路逼近。守住风车下的岔路，让村民有机会撤入城堡。',
story: [
      { who: '老执火人', text: '王国的火种只剩最后一簇，藏在烬火王庭的废墟之下。' },
      { who: '亚瑟', text: '那就让它烧下去。把剑给我——从这座村口开始，我们一寸一寸把王国夺回来。' },
    ],
    theme: 'meadow', map: MAPS.m1, startGold: 230, lives: 20, prepTime: 20, rewardGold: 50,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '弯道两侧的建塔点能覆盖更长的道路。先建 2 座弓箭塔，再补一座兵营拖延敌人。',
    waves: [
      w([g('goblin', 8, 0.75)]),
      w([g('goblin', 10, 0.6), g('wolfrider', 4, 0.95, 4.5)]),
      w([g('orc', 7, 1.15), g('goblin', 6, 0.5, 5)]),
      w([g('wolfrider', 6, 0.85), g('goblin', 10, 0.45, 3)]),
      w([g('orc', 9, 1.0), g('shaman', 3, 1.4, 4)]),
      w([g('goblin', 16, 0.38), g('orc', 5, 1.2, 2), g('wolfrider', 6, 0.75, 6.5), g('shaman', 2, 1.5, 8)]),
      w([g('orc', 11, 0.85), g('shaman', 4, 1.5, 3), g('healer', 1, 1, 6)]),
      w([g('ogre', 2, 3.0), g('goblin', 12, 0.4, 2), g('wolfrider', 6, 0.7, 8)]),
      w([g('orc', 13, 0.75), g('shaman', 5, 1.15, 2), g('wolfrider', 8, 0.6, 7), g('healer', 2, 2.8, 10)]),
      w([g('ogre', 3, 2.4), g('goblin', 18, 0.32, 1), g('wolfrider', 8, 0.55, 6), g('shaman', 4, 1.05, 10), g('healer', 2, 3, 12)]),
    ],
  },
  {
    id: 'l2', index: 1, region: 'verdant', name: '风车农庄', subtitle: '第二战 · 双路夹击',
    desc: '敌人从西南两侧同时涌入农庄。南北两条道路会在麦田中央汇合，那里是布防的关键。',
    story: [
      { text: '麦田被马蹄踏出两道尘烟，两条路在风车下汇合。' },
      { who: '亚瑟', text: '它们想把村子一口吞掉——那就让汇合口变成它们的坟场。' },
    ],
    theme: 'autumn', map: MAPS.m2, startGold: 250, lives: 20, prepTime: 18, rewardGold: 60,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '两条道路最终汇入同一条主路，把主力塔群布置在汇合点之后可以同时覆盖两路敌人。',
    waves: [
      w([g('goblin', 10, 0.6, 0, 0), g('goblin', 6, 0.7, 3, 1)]),
      w([g('wolfrider', 5, 0.95, 0, 1), g('goblin', 10, 0.5, 0, 0)]),
      w([g('orc', 8, 1.0, 0, 0), g('wolfrider', 4, 0.85, 4, 1)]),
      w([g('shaman', 4, 1.3, 0, 0), g('orc', 8, 0.95, 2, 1), g('goblin', 8, 0.5, 6, 0)]),
      w([g('wolfrider', 8, 0.7, 0, 1), g('goblin', 14, 0.4, 0, 0), g('orc', 6, 1.0, 5, 1)]),
      w([g('ogre', 1, 1, 0, 0), g('orc', 10, 0.9, 2, 0), g('shaman', 3, 1.5, 5, 1)]),
      w([g('healer', 1, 1, 2, 1), g('orc', 12, 0.8, 0, 0), g('wolfrider', 6, 0.7, 6, 1)]),
      w([g('goblin', 20, 0.3, 0, 0), g('wolfrider', 8, 0.6, 2, 1), g('shaman', 4, 1.2, 4, 0)]),
      w([g('ogre', 2, 2.5, 0, 0), g('healer', 2, 2.5, 3, 1), g('orc', 10, 0.8, 2, 0)]),
      w([g('orc', 14, 0.7, 0, 0), g('wolfrider', 10, 0.55, 0, 1), g('shaman', 5, 1.0, 3, 0), g('healer', 2, 3, 6, 1)]),
      w([g('ogre', 3, 2.2, 0, 0), g('healer', 2, 2.5, 4, 1), g('wolfrider', 10, 0.5, 2, 1), g('goblin', 16, 0.35, 6, 0), g('shaman', 4, 1.0, 8, 1)]),
    ],
  },
  {
    id: 'l3', index: 2, region: 'verdant', name: '古木哨所', subtitle: '第三战 · 巨魔王格鲁姆',
    desc: '古林深处的哨所被两条岔路贯通。斥候回报：食人魔暴君格鲁姆正亲自率军前来。',
    story: [
      { who: '老执火人', text: '古林深处的哨所……格鲁姆的大军就在前面。它一路都在找一样东西：火种。' },
      { who: '亚瑟', text: '那就让它在这里找到我。' },
    ],
    theme: 'swamp', map: MAPS.m3, startGold: 270, lives: 20, prepTime: 18, rewardGold: 80,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '两条岔路通往两个出口，任一出口失守都会损失生命。Boss 会震晕士兵，别把全部希望寄托在兵营上。',
    waves: [
      w([g('goblin', 10, 0.6, 0, 0), g('goblin', 6, 0.6, 3, 1)]),
      w([g('orc', 6, 1.0, 0, 0), g('wolfrider', 5, 0.9, 0, 1)]),
      w([g('wolfrider', 8, 0.7, 0, 1), g('goblin', 12, 0.45, 0, 0)]),
      w([g('shaman', 4, 1.2, 0, 0), g('orc', 8, 0.9, 0, 1), g('healer', 1, 1, 4, 1)]),
      w([g('wolfrider', 6, 0.7, 0, 0), g('goblin', 12, 0.45, 0, 1), g('healer', 1, 1, 3, 1)]),
      w([g('ogre', 1, 1, 0, 0), g('orc', 10, 0.85, 0, 1), g('shaman', 3, 1.4, 3, 0)]),
      w([g('healer', 2, 2.5, 0, 1), g('orc', 10, 0.8, 0, 0), g('wolfrider', 8, 0.6, 4, 1)]),
      w([g('ogre', 2, 2.6, 0, 1), g('goblin', 18, 0.35, 0, 0), g('shaman', 4, 1.2, 4, 0)]),
      w([g('wolfrider', 10, 0.55, 0, 0), g('orc', 12, 0.75, 0, 1), g('healer', 1, 1, 2, 0)]),
      w([g('ogre', 2, 2.4, 0, 0), g('shaman', 5, 1.1, 0, 1), g('orc', 10, 0.8, 4, 1), g('healer', 2, 2.5, 5, 0)]),
      w([g('orc', 14, 0.7, 0, 0), g('wolfrider', 10, 0.5, 0, 1), g('ogre', 1, 1, 3, 1), g('healer', 2, 2.5, 3, 0), g('shaman', 4, 1.0, 5, 0)]),
      w([g('boss1', 1, 1, 2, 0), g('orc', 10, 0.8, 0, 1), g('goblin', 12, 0.4, 6, 1), g('healer', 2, 3, 12, 1)], { boss: true }),
    ],
  },
  // ======================================================== ACT II · 霜铁要塞
  {
    id: 'l4', index: 3, region: 'frostforge', name: '霜风隘口', subtitle: '第四战 · 黑铁先锋',
    desc: '穿过风雪弥漫的隘口，铁甲兽人与掷斧手已经列阵。寒风会磨碎轻率的防线。',
    story: [
      { text: '风雪里，黑铁旗第一次映入眼帘。' },
      { who: '老执火人', text: '霜铁督军瓦尔加……他曾经是王国的骑士团长。圣座的一纸密令，把他和他的军团送进了北境的雪里。' },
    ],
    theme: 'snow', map: MAPS.m4, startGold: 300, lives: 20, prepTime: 18, rewardGold: 90,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '铁甲兽人护甲很高，弓箭很难打动它们——尽早建造法师塔，并用兵营挡住掷斧手。',
    waves: [
      w([g('goblin', 8, 0.65), g('orc', 3, 1.2, 3)]),
      w([g('bat', 4, 0.9), g('orc', 5, 1.05, 2)]),
      w([g('orc_armored', 3, 1.5), g('goblin', 8, 0.5, 2)]),
      w([g('axethrower', 3, 1.3), g('orc', 6, 1.0, 2), g('bat', 4, 0.85, 6)]),
      w([g('orc_armored', 4, 1.25), g('healer', 1, 1, 3), g('wolfrider', 6, 0.7, 5)]),
      w([g('ogre', 2, 2.8), g('axethrower', 4, 1.3, 3), g('goblin', 10, 0.45, 5)]),
      w([g('bat', 8, 0.6), g('orc_armored', 5, 1.2, 2), g('shaman', 3, 1.2, 6)]),
      w([g('golem', 1, 1, 0), g('orc', 8, 0.9, 2), g('healer', 2, 2.5, 5)]),
      w([g('orc_armored', 6, 0.95), g('axethrower', 5, 1.1, 2), g('healer', 1, 1, 8)]),
      w([g('ogre', 3, 2.2), g('bat', 8, 0.55, 3), g('shaman', 4, 1.1, 4)]),
      w([g('golem', 2, 4.0), g('orc_armored', 6, 0.9, 2), g('axethrower', 6, 1.1, 4), g('healer', 2, 2.5, 8)]),
    ],
  },
  {
    id: 'l5', index: 4, region: 'frostforge', name: '铁砧关', subtitle: '第五战 · 熔炉与铁流',
    desc: '铁砧关的熔炉日夜不息。敌军从正门与矿道两路进攻，矿道短促，正门漫长。',
    story: [
      { text: '铁砧关的熔炉仍在燃烧，只是炉火已不再为王冠而燃。' },
      { who: '亚瑟', text: '拿回熔炉，就拿回了北境的呼吸。' },
    ],
    theme: 'forge', map: MAPS.m5, startGold: 400, lives: 20, prepTime: 18, rewardGold: 100,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '矿道出口离终点很近，务必在矿道汇入主路前布置能拦截的兵营或火炮。',
    waves: [
      w([g('goblin', 8, 0.65, 0, 1), g('orc', 3, 1.2, 2, 0)]),
      w([g('orc', 6, 1.05, 0, 0), g('goblin', 6, 0.55, 2, 1)]),
      w([g('orc_armored', 3, 1.5, 0, 0), g('bat', 3, 0.95, 0, 1)]),
      w([g('axethrower', 3, 1.35, 0, 1), g('orc', 6, 1.0, 2, 0), g('goblin', 6, 0.55, 4, 1)]),
      w([g('ogre', 1, 1, 0, 0), g('orc_armored', 3, 1.4, 2, 0), g('bat', 4, 0.85, 4, 1)]),
      w([g('orc_armored', 5, 1.15, 0, 0), g('axethrower', 4, 1.15, 2, 1), g('healer', 1, 1, 4, 0)]),
      w([g('bat', 7, 0.65, 0, 1), g('orc', 8, 0.95, 2, 0), g('goblin', 6, 0.5, 4, 1)]),
      w([g('golem', 1, 1, 0, 0), g('orc_armored', 4, 1.15, 2, 0), g('healer', 2, 2.6, 5, 1)]),
      w([g('ogre', 3, 2.4, 0, 0), g('axethrower', 6, 1.0, 2, 1), g('bat', 8, 0.6, 3, 0)]),
      w([g('orc_armored', 9, 0.9, 0, 0), g('goblin', 14, 0.45, 0, 1), g('healer', 2, 2.5, 4, 0), g('shaman', 4, 1.1, 5, 1)]),
      w([g('golem', 2, 3.5, 0, 0), g('ogre', 3, 2.2, 2, 1), g('bat', 8, 0.6, 3, 0), g('healer', 2, 2.6, 5, 1)]),
      w([g('golem', 2, 3.2, 0, 0), g('orc_armored', 8, 0.9, 2, 1), g('bat', 9, 0.6, 2, 0), g('axethrower', 6, 1.1, 4, 1), g('healer', 2, 2.5, 6, 0)]),
    ],
  },
  {
    id: 'l6', index: 5, region: 'frostforge', name: '冰牙谷', subtitle: '第六战 · 霜铁督军瓦尔加',
    desc: '冰牙谷的岔路通向两座关门。霜铁督军瓦尔加披着冰封巨戟，正率亲卫踏冰而来。',
    story: [
      { who: '老执火人', text: '瓦尔加就在关门之后。冷静点，孩子——他手里那柄巨戟，曾经为王座挡过千军。' },
      { who: '亚瑟', text: '那他应该记得，自己的剑原本朝哪一边。' },
    ],
    theme: 'ice', map: MAPS.m6, startGold: 600, lives: 20, prepTime: 18, rewardGold: 120,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '上方关门离岔口很近、路径更短。用兵营和控制拖住，再靠法师塔融化督军的重甲。',
    waves: [
      w([g('orc', 4, 1.15, 0, 0), g('goblin', 8, 0.6, 2, 1)]),
      w([g('orc_armored', 3, 1.5, 0, 1), g('bat', 4, 0.9, 0, 0)]),
      w([g('axethrower', 3, 1.25, 0, 1), g('orc', 6, 1.0, 0, 0), g('goblin', 6, 0.55, 3, 1)]),
      w([g('ogre', 1, 1, 0, 0), g('bat', 6, 0.7, 0, 1), g('healer', 1, 1, 4, 1), g('orc', 4, 1.0, 2, 0)]),
      w([g('orc_armored', 4, 1.2, 0, 1), g('axethrower', 4, 1.15, 2, 0), g('shaman', 3, 1.3, 4, 0)]),
      w([g('golem', 1, 1, 0, 1), g('orc', 8, 0.9, 2, 0), g('goblin', 10, 0.45, 3, 1)]),
      w([g('bat', 8, 0.65, 0, 0), g('orc_armored', 5, 1.1, 2, 1), g('healer', 1, 1, 4, 1)]),
      w([g('ogre', 2, 2.6, 0, 1), g('axethrower', 6, 1.0, 2, 0), g('shaman', 4, 1.2, 4, 0)]),
      w([g('orc_armored', 8, 0.9, 0, 1), g('goblin', 16, 0.4, 0, 0), g('healer', 2, 2.5, 4, 1)]),
      w([g('golem', 2, 3.2, 0, 0), g('bat', 9, 0.6, 2, 1), g('axethrower', 6, 1.1, 3, 0)]),
      w([g('ogre', 4, 2.1, 0, 1), g('orc_armored', 7, 0.95, 2, 0), g('healer', 2, 2.5, 4, 1), g('bat', 6, 0.65, 5, 0)]),
      w([g('boss2', 1, 1, 2, 1), g('orc_armored', 5, 1.1, 6, 0), g('bat', 8, 0.6, 4, 0), g('healer', 2, 3, 10, 1)], { boss: true }),
    ],
  },
  // ======================================================== ACT III · 烬火王庭
  {
    id: 'l7', index: 6, region: 'ember', name: '灰烬荒原', subtitle: '第七战 · 余烬行军',
    desc: '踏入灰烬覆盖的荒原，空气里满是焦糊味。西侧古道与北侧裂谷的亡灵正同时苏醒。',
    story: [
      { text: '王庭的旧址只剩灰烬与骸骨，远处仍有钟声在风里回荡。' },
      { who: '老执火人', text: '这些骸骨……都曾是我们的同袍。' },
      { who: '亚瑟', text: '那就让他们看着——有人还记得誓言。' },
    ],
    theme: 'ash', map: MAPS.m7, startGold: 500, lives: 20, prepTime: 18, rewardGold: 140,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '北侧裂谷路程更短，是狂徒与幼焰龙突袭的捷径。火炮塔清理骸骨群，法师塔对付幼焰龙。',
    waves: [
      w([g('skeleton', 8, 0.6, 0, 0), g('cultist', 3, 1.0, 3, 1)]),
      w([g('skeleton', 8, 0.55, 0, 0), g('cultist', 4, 0.9, 2, 1), g('shaman', 2, 1.5, 5, 0)]),
      w([g('orc_armored', 3, 1.35, 0, 0), g('skeleton', 8, 0.5, 2, 1), g('shaman', 2, 1.4, 4, 0)]),
      w([g('bat', 6, 0.7, 0, 1), g('cultist', 5, 0.85, 2, 0), g('skeleton', 6, 0.5, 3, 1), g('healer', 1, 1, 4, 0)]),
      w([g('ogre', 2, 2.6, 0, 0), g('skeleton', 12, 0.45, 2, 1), g('healer', 1, 1, 5, 1)]),
      w([g('drake', 2, 2.6, 0, 1), g('orc_armored', 4, 1.2, 2, 0), g('axethrower', 4, 1.1, 4, 1)]),
      w([g('golem', 1, 1, 0, 0), g('skeleton', 16, 0.4, 2, 1), g('healer', 2, 2.5, 4, 0)]),
      w([g('drake', 3, 2.2, 0, 0), g('ogre', 2, 2.5, 2, 1), g('cultist', 10, 0.6, 3, 0)]),
      w([g('golem', 2, 3.2, 0, 1), g('bat', 10, 0.6, 2, 0), g('shaman', 5, 1.1, 3, 0), g('healer', 2, 2.5, 5, 1)]),
      w([g('drake', 4, 2.1, 0, 0), g('skeleton', 20, 0.38, 0, 1), g('healer', 2, 2.5, 4, 0)]),
      w([g('ogre', 4, 2.1, 0, 0), g('orc_armored', 7, 0.9, 2, 1), g('healer', 2, 2.5, 2, 1), g('cultist', 8, 0.6, 5, 0)]),
      w([g('golem', 3, 2.8, 0, 1), g('drake', 4, 2.0, 0, 0), g('axethrower', 6, 0.95, 3, 1), g('healer', 2, 2.5, 6, 0)]),
      w([g('golem', 2, 3.0, 0, 0), g('ogre', 4, 2.1, 0, 1), g('drake', 5, 1.9, 3, 0), g('cultist', 12, 0.55, 4, 1), g('healer', 3, 2.3, 8, 0)]),
    ],
  },
  {
    id: 'l8', index: 7, region: 'ember', name: '熔岩王座', subtitle: '第八战 · 熔火试炼',
    desc: '熔岩在王座四周翻涌，主路在中央分岔，通向两座燃烧的关门。任何一条失守都是灭顶之灾。',
    story: [
      { text: '熔岩在旧日王座四周翻涌，两条火路通向同一扇门。' },
      { who: '莫尔葛', text: '到王座前面来，守誓者。让我看看你的火，够不够照亮这些人。' },
    ],
    theme: 'lava', map: MAPS.m8, startGold: 700, lives: 20, prepTime: 18, rewardBase: 54, rewardStep: 7, rewardGold: 160,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '岔路后的南侧道路更短。两座关门都要有独立防线，别让炮火只集中在一侧。',
    waves: [
      w([g('skeleton', 8, 0.6, 0, 0), g('cultist', 2, 1.0, 2, 1)]),
      w([g('cultist', 4, 0.85, 0, 1), g('shaman', 2, 1.35, 2, 0), g('skeleton', 6, 0.55, 3, 0)]),
      w([g('orc_armored', 3, 1.35, 0, 0), g('skeleton', 9, 0.5, 2, 1), g('healer', 1, 1, 4, 1)]),
      w([g('drake', 1, 2.6, 0, 0), g('bat', 3, 0.85, 0, 1), g('cultist', 4, 0.9, 3, 0)]),
      w([g('ogre', 2, 2.6, 0, 1), g('axethrower', 4, 1.15, 0, 0), g('skeleton', 6, 0.5, 2, 1), g('healer', 1, 1, 3, 0)]),
      w([g('golem', 1, 1, 0, 0), g('skeleton', 8, 0.5, 2, 1), g('cultist', 5, 0.65, 4, 0)]),
      w([g('drake', 1, 2.4, 0, 1), g('shaman', 4, 1.1, 0, 0), g('orc_armored', 4, 1.0, 3, 1), g('healer', 1, 1, 5, 0)]),
      w([g('ogre', 2, 2.3, 0, 0), g('cultist', 8, 0.6, 0, 1), g('bat', 5, 0.65, 3, 0)]),
      w([g('golem', 1, 3.0, 0, 1), g('drake', 2, 2.1, 0, 0), g('axethrower', 6, 0.95, 2, 1), g('healer', 2, 2.5, 4, 0)]),
      w([g('skeleton', 22, 0.32, 0, 0), g('ogre', 3, 2.3, 2, 1), g('healer', 2, 2.4, 4, 1)]),
      w([g('drake', 3, 2.0, 0, 1), g('golem', 1, 3.0, 2, 0), g('cultist', 10, 0.55, 3, 1), g('shaman', 4, 1.15, 5, 0)]),
      w([g('ogre', 3, 2.1, 0, 0), g('golem', 2, 2.8, 2, 1), g('axethrower', 6, 0.95, 3, 0), g('healer', 2, 2.4, 5, 1)]),
      w([g('golem', 2, 2.8, 0, 0), g('drake', 3, 1.9, 2, 1), g('cultist', 12, 0.5, 3, 0), g('healer', 2, 2.4, 4, 1), g('skeleton', 14, 0.4, 6, 1)]),
    ],
  },
  {
    id: 'l9', index: 8, region: 'ember', name: '烬火王庭', subtitle: '终战 · 灰烬君王',
    desc: '王庭就在眼前。西侧长阶与北侧密道都通向王座大厅，灰烬君王莫尔葛正在那里等待最后的献祭。',
story: [
      { who: '莫尔葛', text: '又一个举着火把的孩子。你以为熄灭火种的是我，还是那些先我一步背叛王国的人？' },
      { who: '亚瑟', text: '火种不是谁赐予的——是我们自己点燃的。今天，我来把它带回人间。' },
    ],
    theme: 'citadel', map: MAPS.m9, startGold: 650, lives: 20, prepTime: 20, rewardGold: 220,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '北侧密道短而致命，西侧长阶适合层层设防。旧日的两位噩梦会再度现身——保留技能应对最终君王。',
    waves: [
      w([g('skeleton', 8, 0.6, 0, 0), g('cultist', 3, 0.95, 3, 1)]),
      w([g('orc_armored', 3, 1.4, 0, 0), g('skeleton', 6, 0.55, 2, 1), g('shaman', 2, 1.4, 4, 0)]),
      w([g('cultist', 6, 0.8, 0, 1), g('bat', 6, 0.7, 0, 0), g('skeleton', 6, 0.55, 3, 0)]),
      w([g('drake', 2, 2.6, 0, 0), g('ogre', 1, 1, 2, 1), g('cultist', 5, 0.85, 4, 1)]),
      w([g('axethrower', 5, 1.15, 0, 1), g('orc_armored', 4, 1.25, 2, 0), g('healer', 1, 1, 4, 0)]),
      w([g('golem', 1, 1, 0, 1), g('skeleton', 12, 0.45, 2, 0), g('cultist', 6, 0.7, 4, 1)]),
      w([g('boss1', 1, 1, 2, 1, 1.35), g('goblin', 14, 0.4, 2, 0), g('healer', 2, 2.5, 5, 0), g('bat', 6, 0.7, 4, 1)], { boss: true }),
      w([g('ogre', 3, 2.2, 0, 0), g('cultist', 12, 0.55, 0, 1), g('drake', 3, 2.0, 3, 0), g('healer', 2, 2.5, 4, 1)]),
      w([g('golem', 2, 3.0, 0, 1), g('drake', 3, 2.1, 0, 0), g('axethrower', 8, 0.95, 2, 1), g('healer', 2, 2.5, 4, 0)]),
      w([g('skeleton', 22, 0.32, 0, 0), g('orc_armored', 6, 0.9, 0, 1), g('drake', 3, 2.1, 3, 0), g('healer', 3, 2.3, 5, 1)]),
      w([g('boss2', 1, 1, 2, 0, 1.15), g('orc_armored', 6, 1.0, 4, 1), g('bat', 8, 0.6, 2, 0), g('healer', 2, 2.5, 8, 1)], { boss: true }),
      w([g('golem', 3, 2.7, 0, 1), g('cultist', 14, 0.48, 0, 0), g('drake', 3, 2.0, 3, 1), g('healer', 3, 2.3, 5, 0)]),
      w([g('ogre', 4, 2.0, 0, 0), g('axethrower', 9, 0.85, 0, 1), g('golem', 2, 3.0, 2, 0), g('shaman', 6, 1.0, 4, 1), g('healer', 2, 2.5, 6, 0)]),
      w([g('drake', 4, 1.9, 0, 1), g('skeleton', 22, 0.32, 0, 0), g('cultist', 12, 0.5, 3, 1), g('healer', 3, 2.3, 5, 0)]),
      w([g('boss3', 1, 1, 2, 0), g('cultist', 12, 0.5, 4, 1), g('drake', 3, 2.2, 6, 0), g('healer', 3, 2.3, 10, 1), g('skeleton', 14, 0.38, 12, 0)], { boss: true }),
    ],
  },
  // ======================================================== ACT IV · 龙脊天险
  {
    id: 'l10', index: 9, region: 'dragonpeak', name: '雷鸣隘口', subtitle: '第十战 · 风暴前的低语',
    desc: '王庭的余烬尚未冷却，云端却已传来龙吟。穿过雷鸣隘口的唯一一条盘山古道，两侧尽是破碎的旧日哨塔。',
story: [
      { text: '灰烬君王倒下的那一刻，一道火柱从北方的云层里冲天而起。' },
      { who: '老执火人', text: '不是我们在守着火种，是它在守着我们……王庭的火，原本是借来的。' },
      { who: '亚瑟', text: '那就去问问那团火的旧主人，他愿不愿意再借我们一个黎明。' },
    ],
    theme: 'storm', map: MAPS.m10, startGold: 760, lives: 20, prepTime: 18, rewardGold: 180,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '盘山古道折返多次，拐角处的建塔点能同时覆盖两段道路。用兵营把敌人堵在拐角，把法师塔放在回环中心。',
    waves: [
      w([g('skeleton', 8, 0.6, 0, 0), g('cultist', 3, 1.0, 3, 0)]),
      w([g('orc_armored', 4, 1.4, 0, 0), g('skeleton', 7, 0.55, 2, 0), g('shaman', 2, 1.4, 4, 0)]),
      w([g('cultist', 6, 0.8, 0, 0), g('bat', 7, 0.65, 2, 0), g('drake', 1, 2.6, 3, 0)]),
      w([g('ogre', 2, 2.6, 0, 0), g('axethrower', 5, 1.15, 2, 0), g('healer', 1, 1, 4, 0)]),
      w([g('drake', 2, 2.4, 0, 0), g('orc_armored', 4, 1.2, 2, 0), g('skeleton', 10, 0.45, 3, 0)]),
      w([g('golem', 1, 1, 0, 0), g('cultist', 8, 0.65, 2, 0), g('healer', 1, 1, 4, 0)]),
      w([g('bat', 9, 0.6, 0, 0), g('ogre', 2, 2.4, 2, 0), g('shaman', 4, 1.05, 3, 0), g('healer', 1, 1, 5, 0)]),
      w([g('golem', 2, 3.4, 0, 0), g('skeleton', 16, 0.38, 2, 0), g('drake', 2, 2.3, 3, 0)]),
      w([g('drake', 3, 2.2, 0, 0), g('orc_armored', 6, 1.0, 2, 0), g('axethrower', 5, 1.0, 3, 0), g('healer', 2, 2.5, 4, 0)]),
      w([g('ogre', 3, 2.2, 0, 0), g('cultist', 10, 0.55, 2, 0), g('bat', 8, 0.6, 3, 0), g('healer', 2, 2.4, 5, 0)]),
      w([g('golem', 2, 2.9, 0, 0), g('drake', 3, 2.1, 2, 0), g('skeleton', 14, 0.4, 3, 0), g('shaman', 4, 1.05, 4, 0), g('healer', 2, 2.4, 6, 0)]),
      w([g('boss1', 1, 1, 2, 0, 1.35), g('ogre', 3, 2.2, 2, 0), g('drake', 3, 2.1, 3, 0), g('cultist', 10, 0.55, 3, 0), g('healer', 2, 2.4, 8, 0)], { boss: true }),
    ],
  },
  {
    id: 'l11', index: 10, region: 'dragonpeak', name: '风暴祭坛', subtitle: '第十一战 · 云端祭坛',
    desc: '两路敌军沿着旧日朝圣者的阶梯涌向云中祭坛。祭坛的残破石柱间回荡着龙语，风里带着焦灼的硫磺味。',
story: [
      { text: '祭坛的石板上刻着古老的盟约：「以火借火，以血偿血」。' },
      { who: '老执火人', text: '当年初代国王就是在这里向古龙借来了第一簇火。' },
      { who: '亚瑟', text: '那这笔债，该由我来还——不是用整个王国。' },
    ],
    theme: 'storm', map: MAPS.m11, startGold: 820, lives: 20, prepTime: 18, rewardGold: 200,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '两路在祭坛中央汇合，把主力放在汇合点之后收益最高；汇合前也要留一两个兵营拖住西路。',
    waves: [
      w([g('cultist', 4, 0.85, 0, 0), g('skeleton', 8, 0.55, 0, 1)]),
      w([g('orc_armored', 4, 1.35, 0, 1), g('bat', 5, 0.85, 0, 0), g('shaman', 2, 1.4, 3, 0)]),
      w([g('drake', 1, 2.6, 0, 0), g('skeleton', 10, 0.5, 2, 1), g('healer', 1, 1, 4, 0)]),
      w([g('ogre', 2, 2.5, 0, 1), g('axethrower', 5, 1.1, 0, 0), g('cultist', 6, 0.75, 3, 1)]),
      w([g('golem', 1, 1, 0, 0), g('bat', 8, 0.65, 0, 1), g('healer', 2, 2.6, 4, 0)]),
      w([g('drake', 2, 2.4, 0, 1), g('orc_armored', 5, 1.15, 0, 0), g('skeleton', 12, 0.45, 2, 1), g('shaman', 3, 1.2, 4, 0)]),
      w([g('boss1', 1, 1, 2, 0, 1.3), g('cultist', 8, 0.65, 2, 1), g('bat', 6, 0.65, 3, 0), g('healer', 1, 1, 5, 0)], { boss: true }),
      w([g('skeleton', 18, 0.36, 0, 1), g('cultist', 10, 0.55, 2, 0), g('healer', 2, 2.5, 4, 1)]),
      w([g('drake', 3, 2.3, 0, 0), g('golem', 1, 3.0, 2, 1), g('axethrower', 6, 1.0, 3, 0)]),
      w([g('ogre', 3, 2.3, 0, 1), g('drake', 3, 2.2, 2, 0), g('healer', 2, 2.4, 4, 1), g('bat', 8, 0.6, 5, 0)]),
      w([g('golem', 2, 2.9, 0, 0), g('cultist', 12, 0.5, 2, 1), g('bat', 9, 0.6, 3, 0), g('healer', 2, 2.4, 5, 1)]),
      w([g('boss2', 1, 1, 2, 1, 1.1), g('orc_armored', 6, 1.0, 4, 0), g('drake', 3, 2.1, 4, 1), g('healer', 2, 2.5, 8, 0)], { boss: true }),
      w([g('golem', 2, 2.9, 0, 0), g('ogre', 3, 2.2, 0, 1), g('drake', 4, 2.0, 2, 0), g('cultist', 12, 0.5, 3, 1), g('healer', 2, 2.4, 6, 0)]),
    ],
  },
  {
    id: 'l12', index: 11, region: 'dragonpeak', name: '龙脊之巅', subtitle: '终战 · 烬翼古龙',
    desc: '云海之上，龙脊之巅。西侧天梯与北侧裂谷都通向古龙的巢穴，烬翼古龙伊格尼斯展开双翼，等待最后一位守誓者。',
story: [
      { who: '伊格尼斯', text: '小小的人类，你手里的火，是我很久以前借出去的一粒火星。' },
      { who: '亚瑟', text: '那你借出去的，已经成了千万人心里烧不灭的火。今天，我来替他们还给你——用剑。' },
      { who: '老执火人', text: '去吧，孩子。无论结局如何，从今往后，王国的火由我们自己点燃。' },
    ],
    theme: 'storm', map: MAPS.m12, startGold: 900, lives: 20, prepTime: 20, rewardGold: 320,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '终局之战：北侧裂谷短而陡，务必第一时间布防；古龙护甲与魔抗极高，兵营专精与陨星审判缺一不可。',
    waves: [
      w([g('skeleton', 9, 0.6, 0, 0), g('cultist', 3, 1.0, 3, 1)]),
      w([g('orc_armored', 4, 1.35, 0, 1), g('skeleton', 8, 0.55, 2, 0), g('shaman', 2, 1.4, 4, 0)]),
      w([g('drake', 1, 2.6, 0, 0), g('bat', 7, 0.7, 0, 1), g('cultist', 6, 0.85, 3, 0)]),
      w([g('ogre', 2, 2.6, 0, 0), g('axethrower', 5, 1.15, 2, 1), g('healer', 1, 1, 4, 0)]),
      w([g('golem', 1, 1, 0, 1), g('skeleton', 14, 0.4, 2, 0), g('cultist', 6, 0.7, 4, 1)]),
      w([g('drake', 2, 2.4, 0, 0), g('cultist', 8, 0.65, 2, 1), g('healer', 2, 2.5, 4, 0)]),
      w([g('boss1', 1, 1, 2, 1, 1.35), g('goblin', 14, 0.4, 2, 0), g('bat', 6, 0.7, 4, 1), g('healer', 2, 2.5, 5, 0)], { boss: true }),
      w([g('golem', 2, 3.0, 0, 1), g('drake', 3, 2.2, 0, 0), g('axethrower', 6, 1.0, 3, 1)]),
      w([g('ogre', 3, 2.3, 0, 0), g('cultist', 10, 0.55, 2, 1), g('healer', 2, 2.5, 4, 0)]),
      w([g('boss2', 1, 1, 2, 0, 1.15), g('orc_armored', 6, 1.0, 4, 1), g('drake', 2, 2.2, 4, 0), g('healer', 2, 2.5, 8, 1)], { boss: true }),
      w([g('golem', 2, 2.9, 0, 1), g('skeleton', 18, 0.36, 0, 0), g('drake', 3, 2.1, 3, 1), g('healer', 2, 2.4, 5, 0)]),
      w([g('ogre', 3, 2.2, 0, 0), g('axethrower', 7, 0.95, 0, 1), g('golem', 1, 3.0, 2, 0), g('shaman', 4, 1.05, 4, 1), g('healer', 2, 2.5, 6, 0)]),
      w([g('drake', 4, 2.0, 0, 1), g('skeleton', 18, 0.36, 0, 0), g('cultist', 10, 0.5, 3, 1), g('healer', 2, 2.4, 5, 0)]),
      w([g('boss3', 1, 1, 2, 0, 0.9), g('cultist', 10, 0.5, 4, 1), g('drake', 2, 2.3, 6, 0), g('healer', 2, 2.4, 10, 1), g('skeleton', 12, 0.38, 12, 0)], { boss: true }),
      w([g('boss4', 1, 1, 2, 0), g('drake', 3, 2.2, 6, 1), g('cultist', 10, 0.55, 4, 0), g('healer', 2, 2.5, 10, 1), g('skeleton', 12, 0.4, 12, 0)], { boss: true }),
    ],
  },
  // ======================================================== ACT V · 白金王都
  {
    id: 'l13', index: 12, region: 'crown', name: '白垩长桥', subtitle: '第十三战 · 王都之门',
    desc: '白金王都的南门长桥横跨护城河，桥面只容一条长路。白袍军已封锁城头——他们称你为「弑龙者」，称你的火为「窃来之火」。',
    story: [
      { text: '白金王都的南门长桥横跨护城河。桥的尽头，白袍军列成一道苍白的墙。' },
      { who: '传令官', text: '奉无冕主教法旨：弑龙者亚瑟，交出古龙逆鳞，就地受缚！' },
      { who: '老执火人', text: '别信他。那枚逆鳞是伊格尼斯亲口交还的——瓦尔莫怕的不是你，是它。' },
      { who: '亚瑟', text: '那就把它带到国王面前。桥只有一条，我们一步一步走过去。' },
    ],
    theme: 'capital', map: MAPS.m13, startGold: 950, lives: 20, prepTime: 18, rewardBase: 55, rewardStep: 8, rewardGold: 240,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '长桥只有一条路，拐角处的建塔点能同时覆盖两段桥面。背誓骑士护甲很高，用「背誓骑士」克星法师塔与点燃；白袍祭司要优先点杀。',
    waves: [
      w([g('orc_armored', 4, 1.3, 0, 0), g('axethrower', 4, 1.1, 2, 0)]),
      w([g('skeleton', 12, 0.45, 0, 0), g('inquisitor', 3, 1.5, 2, 0)]),
      w([g('oathbreaker', 2, 1.8, 0, 0), g('skeleton', 10, 0.5, 2, 0), g('shaman', 3, 1.3, 4, 0)]),
      w([g('bat', 9, 0.65, 0, 0), g('chaplain', 1, 1, 3, 0), g('orc_armored', 4, 1.25, 0, 0)]),
      w([g('drake', 2, 2.4, 0, 0), g('inquisitor', 4, 1.35, 2, 0), g('healer', 1, 1, 4, 0)]),
      w([g('oathbreaker', 3, 1.6, 0, 0), g('axethrower', 6, 1.0, 2, 0), g('skeleton', 12, 0.45, 3, 0)]),
      w([g('golem', 1, 1, 0, 0), g('chaplain', 2, 2.8, 2, 0), g('inquisitor', 5, 1.3, 3, 0)]),
      w([g('ogre', 3, 2.2, 0, 0), g('oathbreaker', 3, 1.5, 2, 0), g('healer', 2, 2.5, 4, 0)]),
      w([g('drake', 3, 2.1, 0, 0), g('bat', 10, 0.6, 1, 0), g('axethrower', 6, 0.95, 3, 0)]),
      w([g('oathbreaker', 5, 1.4, 0, 0), g('inquisitor', 6, 1.25, 2, 0), g('chaplain', 2, 2.8, 4, 0)]),
      w([g('golem', 2, 3.0, 0, 0), g('ogre', 3, 2.1, 2, 0), g('healer', 3, 2.3, 3, 0), g('skeleton', 14, 0.4, 4, 0)]),
      w([g('oathbreaker', 4, 1.5, 0, 0, 1.15), g('drake', 3, 2.0, 2, 0), g('axethrower', 6, 0.95, 3, 0), g('chaplain', 2, 2.8, 5, 0)]),
      w([g('oathbreaker', 4, 2.0, 0, 0, 1.4), g('inquisitor', 4, 1.4, 2, 0), g('chaplain', 2, 3.0, 4, 0), g('oathbreaker', 3, 1.6, 9, 0, 1.2)], { boss: true, hint: '白袍军主力：背誓骑士开路、审判官压阵、祭司殿后' }),
    ],
  },
  {
    id: 'l14', index: 13, region: 'crown', name: '圣焰大教堂', subtitle: '第十四战 · 熄火弥撒',
    desc: '大教堂的穹顶下，熄火弥撒正在进行。白袍祭司的歌声里，圣火被一寸寸抽离祭坛，汇向王座的方向。',
    story: [
      { text: '祭坛上的圣火被十二座银灯层层环绕，灯火却齐齐朝着王座厅的方向倾斜。' },
      { who: '老执火人', text: '这是熄火弥撒……我当年在圣座抄经的时候，亲手誊写过这份仪轨。每一个字，都是我写的。' },
      { who: '亚瑟', text: '那就由你来把它改掉。今天这一页，写我们自己的。' },
    ],
    theme: 'capital', map: MAPS.m14, startGold: 1000, lives: 20, prepTime: 18, rewardBase: 56, rewardStep: 8, rewardGold: 260,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '两条走廊在祭坛前汇合。把主力塔放在汇合点之后，同时用兵营堵住西侧通道；白袍祭司会治疗全队，用陨星审判先手覆盖。',
    waves: [
      w([g('cultist', 6, 0.8, 0, 0), g('inquisitor', 3, 1.4, 1, 1)]),
      w([g('skeleton', 12, 0.45, 0, 0), g('skeleton', 10, 0.5, 0, 1)]),
      w([g('oathbreaker', 2, 1.8, 0, 0), g('inquisitor', 4, 1.35, 2, 1), g('chaplain', 1, 1, 4, 0)]),
      w([g('bat', 10, 0.6, 0, 0), g('axethrower', 5, 1.05, 2, 1), g('orc_armored', 4, 1.25, 3, 1)]),
      w([g('drake', 2, 2.4, 0, 0), g('oathbreaker', 3, 1.6, 2, 1), g('healer', 1, 1, 4, 0)]),
      w([g('chaplain', 2, 2.8, 0, 0), g('skeleton', 16, 0.4, 1, 1), g('inquisitor', 5, 1.3, 3, 1)]),
      w([g('golem', 1, 1, 0, 0), g('ogre', 3, 2.2, 1, 1), g('axethrower', 6, 1.0, 3, 0)]),
      w([g('oathbreaker', 4, 1.45, 0, 1), g('bat', 10, 0.6, 0, 0), g('chaplain', 2, 2.8, 3, 1)]),
      w([g('drake', 3, 2.1, 0, 0), g('inquisitor', 6, 1.25, 2, 1), g('healer', 2, 2.5, 4, 0)]),
      w([g('golem', 2, 3.0, 0, 1), g('oathbreaker', 4, 1.4, 2, 0), g('shaman', 5, 1.1, 4, 1)]),
      w([g('ogre', 4, 2.1, 0, 0), g('chaplain', 3, 2.6, 1, 1), g('skeleton', 18, 0.36, 2, 1)]),
      w([g('drake', 4, 2.0, 0, 0), g('oathbreaker', 4, 1.4, 1, 1), g('inquisitor', 6, 1.2, 3, 1), g('healer', 2, 2.5, 5, 0)]),
      w([g('golem', 2, 2.9, 0, 1), g('ogre', 4, 2.0, 2, 0), g('chaplain', 3, 2.6, 3, 1), g('axethrower', 7, 0.95, 4, 0)]),
      w([g('oathbreaker', 4, 2.0, 0, 0, 1.5), g('chaplain', 3, 2.8, 2, 0, 1.1), g('inquisitor', 4, 1.4, 4, 1), g('oathbreaker', 3, 1.6, 9, 1, 1.2)], { boss: true, hint: '白袍枢机团：三祭司同场治疗，先用陨星审判砸穿中路' }),
    ],
  },
  {
    id: 'l15', index: 14, region: 'crown', name: '王座之间', subtitle: '第十五战 · 守夜之战',
    desc: '王座之间的门在身后合上。无冕主教瓦尔莫立在王座之前，熄火之阵的最后一道刻线正沿着地砖亮起——国王艾德蒙被缚在王座上，守备之火在胸口将熄。',
    story: [
      { who: '瓦尔莫', text: '看啊，最后一个守誓者。你父亲当年也是这样举着剑站在这里，然后被自己的国王下令烧死。' },
      { who: '亚瑟', text: '……你说什么？' },
      { who: '瓦尔莫', text: '火从来不属于人类。把它还给初火，我就是新世界唯一的执火人——而你们，只需要跪着。' },
      { who: '艾德蒙', text: '亚瑟……别听他的。王冠可以没有，火不能熄在……我们自己手里。' },
      { who: '亚瑟', text: '陛下，退后。今晚我守的不是王冠——是您，是这座城，是每一个借过火的人。' },
    ],
    theme: 'throne', map: MAPS.m15, startGold: 1050, lives: 20, prepTime: 20, rewardBase: 58, rewardStep: 8, rewardGold: 320,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '北侧密道短而致命，西侧长阶适合层层设防。无冕主教会在王座前召唤白袍审判官——把圣域/圣焰斩与陨星审判留到他的狂暴阶段。',
    waves: [
      w([g('skeleton', 10, 0.5, 0, 0), g('cultist', 5, 0.8, 2, 1)]),
      w([g('orc_armored', 4, 1.25, 0, 0), g('inquisitor', 3, 1.4, 2, 1)]),
      w([g('oathbreaker', 2, 1.7, 0, 0), g('bat', 9, 0.65, 2, 0), g('shaman', 3, 1.3, 3, 1)]),
      w([g('drake', 2, 2.4, 0, 1), g('skeleton', 12, 0.45, 2, 0), g('chaplain', 1, 1, 3, 0)]),
      w([g('ogre', 2, 2.6, 0, 0), g('axethrower', 6, 1.0, 2, 1), g('healer', 1, 1, 4, 0)]),
      w([g('oathbreaker', 3, 1.55, 0, 1), g('inquisitor', 5, 1.3, 2, 0), g('skeleton', 12, 0.45, 3, 1)]),
      w([g('golem', 1, 1, 0, 0), g('chaplain', 2, 2.8, 1, 1), g('drake', 3, 2.1, 3, 0), g('oathbreaker', 2, 1.6, 5, 1)], { boss: true }),
      w([g('ogre', 3, 2.2, 0, 1), g('oathbreaker', 3, 1.5, 2, 0), g('healer', 2, 2.5, 4, 1)]),
      w([g('bat', 10, 0.6, 0, 0), g('drake', 3, 2.1, 1, 1), g('axethrower', 7, 0.95, 3, 0), g('inquisitor', 4, 1.3, 4, 1)]),
      w([g('golem', 2, 3.0, 0, 0), g('oathbreaker', 4, 1.4, 2, 1), g('chaplain', 2, 2.8, 3, 0)]),
      w([g('skeleton', 20, 0.36, 0, 1), g('ogre', 4, 2.1, 2, 0), g('shaman', 5, 1.1, 4, 1), g('healer', 2, 2.5, 5, 0)]),
      w([g('drake', 4, 2.0, 0, 0), g('oathbreaker', 4, 1.4, 2, 1), g('inquisitor', 6, 1.2, 3, 0), g('chaplain', 2, 2.8, 5, 1)]),
      w([g('golem', 2, 2.9, 0, 1), g('ogre', 4, 2.0, 2, 0), g('axethrower', 7, 0.95, 2, 1), g('healer', 3, 2.3, 4, 0)]),
      w([g('boss5', 1, 1, 2, 0), g('oathbreaker', 4, 1.6, 4, 1), g('inquisitor', 4, 1.4, 6, 0), g('chaplain', 2, 3.0, 10, 1), g('skeleton', 12, 0.4, 12, 0)], { boss: true, hint: '无冕主教·瓦尔莫：护甲 12 / 魔抗 50%，会召唤白袍审判官' }),
    ],
  },
  // ======================================================== ACT VI · 熄火长夜
  {
    id: 'l16', index: 15, region: 'longnight', name: '熄火之阵', subtitle: '第十六战 · 逆流的火',
    desc: '瓦尔莫倒下时，熄火之阵已经启动。王都四角的火坛同时熄灭，被抽走的火汇成一道逆流的柱，直指夜空。守住阵眼，把火夺回来。',
    story: [
      { text: '无冕主教的血渗进地砖，阵纹却亮得更凶。火没有熄，而是倒着流向了天空。' },
      { who: '老执火人', text: '阵已经转起来了……他在死前把整座王都的火都献了出去。' },
      { who: '艾德蒙', text: '四座火坛还亮着余烬。只要它们不灭，初火就还没赢。' },
      { who: '亚瑟', text: '陛下，您留在这里守钟。我去把每一座火坛重新点上。' },
    ],
    theme: 'night', map: MAPS.m16, startGold: 1100, lives: 20, prepTime: 18, rewardBase: 58, rewardStep: 8, rewardGold: 300,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '长夜里的蚀影是飞行单位且魔抗 50%，务必把弓箭塔升到能打飞行；暮刃刺客速度极快，在折返弯道用兵营卡住它们。',
    waves: [
      w([g('duskblade', 6, 0.9, 0, 0), g('eclipse', 4, 1.0, 2, 0)]),
      w([g('skeleton', 12, 0.45, 0, 0), g('eclipse', 5, 0.9, 1, 0), g('cultist', 5, 0.8, 3, 0)]),
      w([g('oathbreaker', 3, 1.6, 0, 0), g('duskblade', 6, 0.8, 2, 0)]),
      w([g('eclipse', 8, 0.7, 0, 0), g('inquisitor', 4, 1.3, 2, 0), g('shaman', 3, 1.3, 4, 0)]),
      w([g('drake', 3, 2.2, 0, 0), g('duskblade', 7, 0.75, 2, 0), g('chaplain', 1, 1, 4, 0)]),
      w([g('golem', 1, 1, 0, 0), g('eclipse', 8, 0.65, 2, 0), g('healer', 2, 2.5, 4, 0)]),
      w([g('ogre', 3, 2.2, 0, 0), g('oathbreaker', 3, 1.5, 2, 0), g('duskblade', 8, 0.7, 4, 0)]),
      w([g('eclipse', 10, 0.6, 0, 0), g('chaplain', 2, 2.7, 2, 0), g('skeleton', 16, 0.4, 3, 0)]),
      w([g('drake', 4, 2.0, 0, 0), g('oathbreaker', 4, 1.4, 2, 0), g('inquisitor', 5, 1.25, 4, 0)]),
      w([g('golem', 2, 3.0, 0, 0), g('duskblade', 10, 0.65, 2, 0), g('healer', 3, 2.3, 4, 0)]),
      w([g('eclipse', 12, 0.55, 0, 0), g('ogre', 3, 2.1, 2, 0), g('chaplain', 2, 2.7, 4, 0), g('shaman', 4, 1.1, 5, 0)]),
      w([g('oathbreaker', 5, 1.35, 0, 0), g('drake', 4, 2.0, 2, 0), g('duskblade', 10, 0.65, 4, 0)]),
      w([g('duskblade', 8, 1.2, 0, 0, 1.5), g('eclipse', 8, 0.8, 2, 0, 1.3), g('inquisitor', 5, 1.3, 4, 0, 1.2), g('chaplain', 2, 3.0, 6, 0, 1.2)], { boss: true, hint: '长夜的第一波总攻：蚀影与暮刃同时压上' }),
    ],
  },
  {
    id: 'l17', index: 16, region: 'longnight', name: '观星高塔', subtitle: '第十七战 · 夜之倒影',
    desc: '观星高塔的穹顶裂开一道夜痕，永夜之影诺克斯以半醒之姿降临。它还不完整——但它已经足够让整座高塔陷入永夜。',
    story: [
      { text: '高塔的星盘停止了转动。所有的星光都被吸向塔顶那道漆黑的裂口。' },
      { who: '老执火人', text: '星术士说过，那是初火第一次照见人间时落在地上的影子……它醒了。' },
      { who: '诺克斯', text: '你们从光里借走了火，又把它还给了黑暗……现在，连你们自己也一起沉下来吧。' },
      { who: '亚瑟', text: '影子再大，也总得有人举着火站在那里。' },
    ],
    theme: 'night', map: MAPS.m17, startGold: 1150, lives: 20, prepTime: 18, rewardBase: 60, rewardStep: 8, rewardGold: 340,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '北侧裂口直通高塔中段，路程很短：先在裂口出口布置兵营与箭塔。诺克斯的倒影只有本体一半的力量，但它的蚀影召唤不容小觑。',
    waves: [
      w([g('duskblade', 5, 0.9, 0, 0), g('cultist', 4, 0.8, 2, 1)]),
      w([g('eclipse', 6, 0.8, 0, 0), g('skeleton', 10, 0.5, 1, 1), g('shaman', 2, 1.4, 3, 0)]),
      w([g('oathbreaker', 3, 1.6, 0, 1), g('inquisitor', 3, 1.4, 1, 0), g('duskblade', 6, 0.8, 3, 1)]),
      w([g('drake', 2, 2.4, 0, 0), g('eclipse', 8, 0.7, 1, 0), g('healer', 1, 1, 4, 1)]),
      w([g('ogre', 2, 2.5, 0, 1), g('oathbreaker', 3, 1.5, 1, 0), g('chaplain', 1, 1, 4, 1)]),
      w([g('golem', 1, 1, 0, 0), g('duskblade', 8, 0.7, 2, 1), g('inquisitor', 4, 1.3, 3, 0)]),
      w([g('eclipse', 10, 0.6, 0, 1), g('drake', 3, 2.1, 2, 0), g('chaplain', 2, 2.7, 4, 1)]),
      w([g('oathbreaker', 4, 1.4, 0, 0), g('duskblade', 9, 0.7, 2, 1), g('healer', 2, 2.5, 4, 0)]),
      w([g('golem', 2, 3.0, 0, 1), g('eclipse', 10, 0.6, 2, 0), g('inquisitor', 5, 1.25, 3, 1)]),
      w([g('ogre', 3, 2.1, 0, 0), g('drake', 4, 2.0, 1, 1), g('chaplain', 2, 2.7, 3, 0), g('skeleton', 14, 0.4, 5, 1)]),
      w([g('oathbreaker', 5, 1.35, 0, 1), g('duskblade', 10, 0.65, 2, 0), g('healer', 2, 2.5, 4, 1)]),
      w([g('eclipse', 12, 0.55, 0, 0), g('golem', 2, 2.9, 2, 1), g('inquisitor', 6, 1.2, 3, 0), g('chaplain', 2, 2.7, 5, 1)]),
      w([g('boss6', 1, 1, 2, 0, 0.55), g('eclipse', 6, 0.8, 4, 1), g('duskblade', 8, 0.8, 6, 0), g('oathbreaker', 3, 1.6, 8, 1)], { boss: true, hint: '永夜之影的倒影：只有本体一半力量，但它已经会召唤蚀影' }),
    ],
  },
  {
    id: 'l18', index: 17, region: 'longnight', name: '初火之座', subtitle: '第十八战 · 黎明之前',
    desc: '火之柱的尽头，初火之座悬浮在夜的中央。永夜之影·诺克斯完全苏醒——它要把整个王国拉回没有光的寂静里。把火夺回来，还给人间。',
    story: [
      { who: '诺克斯', text: '火回到我身边，夜便不必结束。你们人类，为什么总要点燃不该点燃的东西？' },
      { who: '亚瑟', text: '因为火从来不是为了照亮王座——是为了让身边人看清彼此的脸。伊格尼斯教会我的。' },
      { who: '老执火人', text: '去吧，孩子。这一炷香，我替你点到最后。从今往后，愿每一盏灯都由你们自己点起。' },
      { who: '亚瑟', text: '以烬火之名——黎明，该来了。' },
    ],
    theme: 'night', map: MAPS.m18, startGold: 1250, lives: 20, prepTime: 20, rewardBase: 62, rewardStep: 9, rewardGold: 420,
    hard: { hpMult: 1.35, dmgMult: 1.2, goldMult: 0.92, speedMult: 1.04 },
    tip: '终局之战：北侧裂口直插中段，务必第一时间布防。诺克斯双抗极高且会召唤蚀影——物理法术两条输出线都要齐备，把陨星审判留给蚀影群。',
    waves: [
      w([g('duskblade', 6, 0.85, 0, 0), g('skeleton', 10, 0.5, 2, 1)]),
      w([g('eclipse', 7, 0.75, 0, 1), g('oathbreaker', 3, 1.6, 1, 0)]),
      w([g('inquisitor', 4, 1.3, 0, 0), g('duskblade', 7, 0.75, 2, 1), g('cultist', 6, 0.8, 3, 1)]),
      w([g('drake', 3, 2.2, 0, 0), g('eclipse', 8, 0.7, 2, 1), g('healer', 1, 1, 4, 0)]),
      w([g('golem', 1, 1, 0, 1), g('oathbreaker', 3, 1.5, 1, 0), g('chaplain', 2, 2.8, 3, 1)]),
      w([g('ogre', 3, 2.2, 0, 0), g('duskblade', 9, 0.7, 2, 1), g('inquisitor', 5, 1.25, 4, 0)]),
      w([g('eclipse', 12, 0.6, 0, 1), g('skeleton', 16, 0.4, 1, 0), g('shaman', 4, 1.1, 4, 1)], { boss: true }),
      w([g('golem', 2, 3.0, 0, 0), g('oathbreaker', 4, 1.4, 2, 1), g('healer', 2, 2.5, 4, 0)]),
      w([g('drake', 4, 2.0, 0, 1), g('duskblade', 10, 0.65, 2, 0), g('chaplain', 2, 2.8, 4, 1)]),
      w([g('eclipse', 12, 0.55, 0, 0), g('ogre', 3, 2.1, 2, 1), g('inquisitor', 6, 1.2, 4, 0)]),
      w([g('golem', 2, 2.9, 0, 1), g('oathbreaker', 5, 1.35, 2, 0), g('duskblade', 10, 0.65, 3, 1), g('healer', 2, 2.5, 5, 0)]),
      w([g('drake', 5, 1.9, 0, 0), g('eclipse', 12, 0.55, 1, 1), g('chaplain', 3, 2.6, 3, 0), g('inquisitor', 5, 1.25, 5, 1)], { boss: true }),
      w([g('golem', 3, 2.8, 0, 0), g('ogre', 4, 2.0, 2, 1), g('duskblade', 12, 0.6, 3, 0), g('healer', 3, 2.3, 5, 1)]),
      w([g('boss6', 1, 1, 2, 0, 0.5), g('eclipse', 8, 0.75, 4, 1), g('oathbreaker', 4, 1.5, 6, 0), g('chaplain', 2, 2.8, 8, 1)], { boss: true }),
      w([g('boss6', 1, 1, 2, 0), g('eclipse', 8, 0.8, 4, 1), g('duskblade', 10, 0.7, 6, 0), g('oathbreaker', 4, 1.5, 8, 1), g('chaplain', 2, 2.8, 10, 0)], { boss: true, hint: '终局：永夜之影·诺克斯 · 双抗极高，半血狂暴' }),
    ],
  },

];

// Act IV tuning: the dragonpeak garrison is battle-hardened (wave HP scales up per level;
// the final elder dragon is tuned directly in ENEMIES). Keeps normal winnable with an 8-tower
// mixed defence + skills while punishing skill-less or zero-meta hard runs.
const DRAGONPEAK_HP: Record<string, number> = { l10: 1.4, l11: 1.35, l12: 1.05 };
// Act V / VI tuning: the capital garrison and the shadows of the long night are
// tuned as a block (bosses are tuned directly in ENEMIES.ts).
const LATE_HP: Record<string, number> = { l13: 1.7, l14: 1.3, l15: 1.4, l16: 1.15, l17: 0.85, l18: 1.0 };
for (const l of LEVELS) {
  const m = DRAGONPEAK_HP[l.id] ?? LATE_HP[l.id];
  if (!m) continue;
  for (const wv of l.waves) for (const grp of wv.groups) {
    if (grp.type === 'boss4' || grp.type === 'boss5' || grp.type === 'boss6') continue;
    grp.hpMult = (grp.hpMult ?? 1) * m;
  }
}

export const LEVEL_MAP: Record<string, LevelDef> = Object.fromEntries(LEVELS.map((l) => [l.id, l]));

// ---------------------------------------------------------------- helpers ---
export function waveReward(level: LevelDef, waveIdx: number): number {
  return level.waves[waveIdx]?.reward ?? (level.rewardBase ?? 22) + waveIdx * (level.rewardStep ?? 2);
}

/** deterministic extra squads added on hard difficulty */
export function autoHardExtra(level: LevelDef, waveIdx: number): SpawnGroup[] {
  if (waveIdx < 2) return [];
  const p = waveIdx % 2;
  const k = 1 + Math.floor(waveIdx / 4);
  switch (level.region) {
    case 'verdant':
      return waveIdx % 2 === 0
        ? [g('wolfrider', 2 + k, 0.6, 2.5, 1 - p)]
        : [g('orc', 2 + k, 0.8, 3, 0)];
    case 'frostforge':
      return [g(waveIdx % 3 === 0 ? 'axethrower' : 'orc_armored', 1 + k, 1.0, 2.5, p)];
    case 'ember':
      return waveIdx % 2 === 0
        ? [g('cultist', 2 + k, 0.55, 2.5, 1 - p)]
        : [g('skeleton', 5 + k * 2, 0.35, 2.5, p)];
    case 'dragonpeak':
      return waveIdx % 2 === 0
        ? [g('drake', 1 + Math.floor(k / 2), 1.8, 2.5, 1 - p)]
        : [g('skeleton', 4 + k * 2, 0.35, 2.5, p)];
    case 'crown':
      return waveIdx % 2 === 0
        ? [g('oathbreaker', 1 + Math.floor(k / 2), 1.2, 2.5, 1 - p)]
        : [g('inquisitor', 2 + Math.floor(k / 2), 0.9, 2.5, p)];
    case 'longnight':
      return waveIdx % 2 === 0
        ? [g('eclipse', 3 + k, 0.5, 2.5, 1 - p)]
        : [g('duskblade', 2 + k, 0.6, 2.5, p)];
  }
}

/** final spawn list for a wave at a difficulty */
export function getWaveGroups(level: LevelDef, waveIdx: number, difficulty: Difficulty): SpawnGroup[] {
  const wave = level.waves[waveIdx];
  if (!wave) return [];
  const list = [...wave.groups];
  if (difficulty === 'hard') {
    if (wave.hardExtra?.length) list.push(...wave.hardExtra);
    else list.push(...autoHardExtra(level, waveIdx));
  }
  return list;
}

/** human readable preview of the enemy types in a wave (with counts) */
export function previewWave(level: LevelDef, waveIdx: number, difficulty: Difficulty): { type: string; count: number }[] {
  const totals = new Map<string, number>();
  for (const grp of getWaveGroups(level, waveIdx, difficulty)) {
    totals.set(grp.type, (totals.get(grp.type) ?? 0) + grp.count);
  }
  return [...totals.entries()].map(([type, count]) => ({ type, count }));
}

/** total raw HP of a wave — used by balance simulation & previews */
export function waveTotalHp(level: LevelDef, waveIdx: number, difficulty: Difficulty = 'normal'): number {
  const groups = getWaveGroups(level, waveIdx, difficulty);
  const mult = difficulty === 'hard' ? level.hard.hpMult : 1;
  let total = 0;
  for (const grp of groups) {
    const def = ENEMY_MAP[grp.type];
    if (!def) continue;
    total += def.hp * grp.count * mult * (grp.hpMult ?? 1);
  }
  return Math.round(total);
}

export const REGION_ORDER: RegionId[] = ['verdant', 'frostforge', 'ember', 'dragonpeak', 'crown', 'longnight'];
export function levelsOfRegion(region: RegionId): LevelDef[] {
  return LEVELS.filter((l) => l.region === region);
}
