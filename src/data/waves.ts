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

  // =================================================== 第二部 · 远火篇 (V1.5)
  // ======================================================== ACT VII · 潮汐海岸
  {
    id: 'l19', index: 18, region: 'tide', name: '贝壳滩', subtitle: '第十九战 · 退潮时分',
    desc: '黎明后的第一个清晨，西海的潮水退去，露出一条通向沉没港湾的旧栈道。溺亡水手在礁石间列队，潮歌海妖盘踞在半空。沿着贝壳滩向沉钟的方向推进。',
    story: [
      { text: '天亮了。可西边的海面上，却传来一阵不该存在的钟声。' },
      { who: '卡珊', text: '六座远火……第一座，就沉在潮汐海岸的钟楼里。钟声是在唤守钟的人。' },
      { who: '亚瑟', text: '那就去应一声。' },
    ],
    theme: 'tide', map: MAPS.m19, startGold: 1300, lives: 20, prepTime: 18, rewardBase: 64, rewardStep: 9, rewardGold: 430,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '溺亡水手护甲高、潮歌海妖是飞行单位。开局先补齐弓箭塔对空，再以法师塔处理礁甲巨蟹。',
    waves: [
      w([g('drowned', 6, 1.1)]),
      w([g('drowned', 5, 1.0), g('siren', 3, 1.3, 3)]),
      w([g('crab', 3, 1.8), g('drowned', 5, 0.95, 2)]),
      w([g('siren', 5, 1.15), g('drowned', 6, 0.95, 3)]),
      w([g('crab', 3, 1.7), g('siren', 4, 1.2, 2), g('drowned', 5, 0.95, 4)]),
      w([g('drowned', 8, 0.85), g('siren', 5, 1.1, 3), g('crab', 2, 1.8, 5)]),
      w([g('crab', 4, 1.55), g('siren', 5, 1.05, 2), g('drowned', 6, 0.9, 4)], { boss: true, hint: '礁甲巨蟹与海妖同时压上：法师清蟹，弓手点海妖' }),
      w([g('drowned', 9, 0.8), g('siren', 6, 1.0, 2), g('crab', 2, 1.8, 5)]),
      w([g('crab', 5, 1.45), g('drowned', 7, 0.85, 2), g('siren', 5, 1.05, 4)]),
      w([g('siren', 8, 0.9), g('drowned', 9, 0.8, 3), g('crab', 2, 1.7, 6)]),
      w([g('crab', 6, 1.4), g('siren', 6, 1.0, 2), g('drowned', 7, 0.85, 4)]),
      w([g('drowned', 10, 0.75), g('crab', 4, 1.5, 2), g('siren', 5, 1.0, 4)]),
      w([g('crab', 6, 1.35), g('siren', 7, 0.95, 1), g('drowned', 10, 0.7, 3)], { boss: true, hint: '潮水总攻：巨蟹开路，海妖压后' }),
    ],
  },
  {
    id: 'l20', index: 19, region: 'tide', name: '沉船湾', subtitle: '第二十战 · 残桅之下',
    desc: '海湾里搁浅着上百艘旧船，残桅像一片枯死的森林。敌人会从南北两道潮沟同时涌入——守住汇合口，别让它们摸到栈桥尽头。',
    story: [
      { text: '退潮后的沉船湾，桅杆密密麻麻地立着，像一片铁与木的坟场。' },
      { who: '莱拉', text: '它们在从两边往这边聚，像是被钟声赶过来的。' },
      { who: '弥拉', text: '不是赶。是来「应钟」的……它们等了一百年，就等有人再敲一次。' },
      { who: '亚瑟', text: '那就快一点，别让它们等太久。' },
    ],
    theme: 'tide', map: MAPS.m20, startGold: 1340, lives: 20, prepTime: 18, rewardBase: 66, rewardStep: 9, rewardGold: 450,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '两条潮沟在湾心汇合，把主力塔群放在汇合点之后能同时覆盖两路；出口前的弯道留给兵营。',
    waves: [
      w([g('drowned', 6, 1.1, 0, 0), g('siren', 2, 1.3, 3, 1)]),
      w([g('crab', 3, 1.8, 0, 0), g('drowned', 5, 0.95, 0, 1)]),
      w([g('siren', 5, 1.15, 0, 1), g('drowned', 6, 0.95, 0, 0)]),
      w([g('crab', 4, 1.6, 0, 0), g('siren', 4, 1.15, 2, 1), g('drowned', 4, 1.0, 4, 0)]),
      w([g('drowned', 8, 0.85, 0, 0), g('siren', 5, 1.05, 2, 1), g('crab', 2, 1.7, 6, 1)]),
      w([g('crab', 5, 1.5, 0, 0), g('drowned', 6, 0.9, 2, 1), g('siren', 4, 1.1, 4, 1)]),
      w([g('siren', 4, 1.1, 0, 0), g('drowned', 6, 0.9, 0, 0), g('siren', 4, 1.1, 3, 1), g('drowned', 5, 0.9, 3, 1)], { boss: true, hint: '双路同时压上：两边出口都要有塔' }),
      w([g('crab', 6, 1.45, 0, 0), g('siren', 5, 1.05, 2, 1), g('drowned', 6, 0.9, 4, 1)]),
      w([g('drowned', 9, 0.8, 0, 0), g('crab', 3, 1.6, 0, 1), g('siren', 5, 1.05, 3, 1)]),
      w([g('crab', 4, 1.55, 0, 0), g('drowned', 7, 0.85, 2, 0), g('siren', 7, 0.95, 3, 1), g('crab', 2, 1.6, 8, 1)]),
      w([g('drowned', 10, 0.78, 0, 0), g('crab', 4, 1.5, 2, 0), g('siren', 5, 1.0, 4, 1)]),
      w([g('siren', 8, 0.9, 0, 1), g('drowned', 8, 0.82, 2, 0), g('crab', 4, 1.5, 5, 0)]),
      w([g('crab', 7, 1.35, 0, 0), g('drowned', 9, 0.8, 2, 1), g('siren', 6, 1.0, 4, 1)]),
      w([g('drowned', 10, 0.75, 0, 0), g('crab', 5, 1.45, 2, 1), g('siren', 8, 0.9, 3, 1), g('siren', 3, 1.2, 8, 0)], { boss: true, hint: '沉船湾总攻：双路潮水一起涌来' }),
    ],
  },
  {
    id: 'l21', index: 20, region: 'tide', name: '沉钟楼', subtitle: '第二十一战 · 潮声与沉钟',
    desc: '沉钟楼孤零零地立在退潮后的礁盘中央，青铜巨钟半悬在楼顶，钟舌已经被海盐焊死。钟声从北面的潮口传来——沉钟领主阿比索拖着整条钟链，站在了楼道前。',
    story: [
      { who: '阿比索', text: '一百年……我每天敲一次。没有人应。' },
      { who: '亚瑟', text: '我们听到了。所以来了。' },
      { who: '阿比索', text: '那就让我看看——你们配不配接过这口钟。' },
      { who: '卡珊', text: '楼顶那簇青焰就是第一座远火。敲响沉钟，火就会认主。' },
    ],
    theme: 'tide', map: MAPS.m21, startGold: 1380, lives: 20, prepTime: 20, rewardBase: 68, rewardStep: 10, rewardGold: 520,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '北侧潮口直插楼心，路程很短，务必先在那里放兵营与对空塔。阿比索会召唤潮歌海妖——把陨星审判留给海妖群。',
    waves: [
      w([g('drowned', 6, 1.05, 0, 0), g('siren', 2, 1.3, 3, 0)]),
      w([g('crab', 3, 1.75, 0, 0), g('siren', 4, 1.15, 2, 0), g('drowned', 3, 1.0, 5, 0)]),
      w([g('drowned', 8, 0.85, 0, 0), g('siren', 3, 1.2, 3, 0)]),
      w([g('crab', 4, 1.6, 0, 0), g('siren', 5, 1.1, 2, 0), g('drowned', 3, 1.0, 5, 0)]),
      w([g('drowned', 8, 0.85, 0, 0), g('siren', 5, 1.05, 3, 0), g('crab', 2, 1.7, 6, 1)]),
      w([g('crab', 5, 1.5, 0, 0), g('siren', 5, 1.05, 2, 1), g('drowned', 5, 0.9, 5, 0)]),
      w([g('siren', 8, 0.9, 0, 1), g('drowned', 8, 0.85, 2, 0), g('crab', 2, 1.7, 6, 0)]),
      w([g('drowned', 10, 0.78, 0, 0), g('crab', 4, 1.55, 2, 0), g('siren', 4, 1.1, 4, 1)]),
      w([g('crab', 6, 1.45, 0, 0), g('siren', 6, 1.0, 2, 1), g('drowned', 7, 0.85, 4, 0)]),
      w([g('siren', 9, 0.88, 0, 1), g('drowned', 10, 0.78, 2, 0), g('crab', 3, 1.6, 5, 0)]),
      w([g('drowned', 11, 0.75, 0, 0), g('crab', 5, 1.45, 2, 0), g('siren', 6, 1.0, 4, 1)]),
      w([g('crab', 7, 1.35, 0, 0), g('siren', 8, 0.9, 2, 1), g('drowned', 9, 0.8, 4, 0)]),
      w([g('drowned', 12, 0.72, 0, 0), g('siren', 9, 0.88, 2, 1), g('crab', 4, 1.5, 5, 0)], { boss: true, hint: '沉钟前的最后一波' }),
      w([g('boss7', 1, 1, 2, 0, 0.5), g('siren', 6, 1.0, 4, 1), g('drowned', 5, 0.9, 6, 0), g('crab', 2, 1.7, 8, 1)], { boss: true, hint: '沉钟领主的投影：只有本体一半力量' }),
      w([g('boss7', 1, 1, 2, 0), g('siren', 8, 0.95, 4, 1), g('drowned', 8, 0.85, 6, 0), g('crab', 4, 1.55, 8, 1)], { boss: true, hint: '终战：沉钟领主·阿比索 · 护甲 12 / 魔抗 50%，半血狂暴' }),
    ],
  },
  // ======================================================== ACT VIII · 赤沙荒漠
  {
    id: 'l22', index: 21, region: 'dune', name: '沙脊古道', subtitle: '第二十二战 · 风里的盐',
    desc: '钟声把队伍引向南方。赤沙没过脚踝，风里带着盐和铁锈的味道。沙卫木乃伊沿着古道的残桩缓缓走来，赤沙巨蝎在沙脊下游弋，暮沙祭司的祷词让倒下的人重新站起。',
    story: [
      { text: '海在身后退成一条细线，眼前只剩下红色的沙。' },
      { who: '塞拉', text: '这里的星象不对劲……天上的星星，比王都少了一颗。' },
      { who: '卡珊', text: '第二座远火在沙海深处。可这片沙下面，埋着一座不肯落日的城。' },
    ],
    theme: 'dune', map: MAPS.m22, startGold: 1400, lives: 20, prepTime: 18, rewardBase: 68, rewardStep: 10, rewardGold: 470,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '赤沙巨蝎速度极快且半血狂暴，在弯道处用兵营卡位；暮沙祭司一次治疗 5 人，需要优先点杀。',
    waves: [
      w([g('sandguard', 5, 1.1)]),
      w([g('sandguard', 4, 1.05), g('scorpion', 2, 0.95, 3)]),
      w([g('scorpion', 5, 0.9), g('sandguard', 3, 1.1, 3), g('duskpriest', 1, 1, 5)]),
      w([g('sandguard', 5, 1.0), g('scorpion', 3, 0.9, 3)]),
      w([g('scorpion', 6, 0.85), g('sandguard', 4, 1.05, 2), g('duskpriest', 2, 2.4, 4)]),
      w([g('sandguard', 7, 0.92), g('scorpion', 3, 0.9, 3), g('duskpriest', 1, 1, 6)]),
      w([g('scorpion', 8, 0.8), g('sandguard', 5, 1.0, 2), g('duskpriest', 2, 2.4, 4)], { boss: true, hint: '暮沙祭司在后方持续治疗：用陨星审判优先点杀' }),
      w([g('sandguard', 8, 0.88), g('scorpion', 5, 0.85, 3), g('duskpriest', 1, 1, 6)]),
      w([g('scorpion', 9, 0.78), g('sandguard', 5, 0.98, 2), g('duskpriest', 2, 2.4, 4)]),
      w([g('sandguard', 9, 0.85), g('scorpion', 6, 0.82, 3), g('duskpriest', 2, 2.4, 5)]),
      w([g('scorpion', 10, 0.75), g('sandguard', 7, 0.92, 2), g('duskpriest', 2, 2.4, 4)]),
      w([g('sandguard', 11, 0.8), g('scorpion', 6, 0.8, 3), g('duskpriest', 3, 2.3, 5)]),
      w([g('scorpion', 10, 0.72), g('sandguard', 9, 0.85, 2), g('duskpriest', 3, 2.3, 4)], { boss: true, hint: '沙脊总攻：巨蝎绕弯，木乃伊压路' }),
    ],
  },
  {
    id: 'l23', index: 22, region: 'dune', name: '孤城残垣', subtitle: '第二十三战 · 不落的黄昏',
    desc: '沙丘之间露出一截截断墙与半埋的拱门。残阳悬在城头，海市蜃楼里能看见旧日的街市。两条沙道从东西两面穿城而过，在残破的中庭汇合。',
    story: [
      { text: '一座城从沙里露出半截，屋檐下还挂着风干的花环。' },
      { who: '莉薇娅', text: '这里的人……都还在。只是被黄昏留住了。' },
      { who: '亚瑟', text: '那就把天捅亮。先守住中庭。' },
    ],
    theme: 'dune', map: MAPS.m23, startGold: 1440, lives: 20, prepTime: 18, rewardBase: 70, rewardStep: 10, rewardGold: 490,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '两条沙道在城中庭汇合。中庭之后是主要火力区；祭司常随第二路而来，留好范围技能。',
    waves: [
      w([g('sandguard', 4, 1.1, 0, 0), g('scorpion', 2, 0.95, 3, 1)]),
      w([g('scorpion', 4, 0.92, 0, 1), g('sandguard', 4, 1.08, 0, 0)]),
      w([g('sandguard', 5, 1.0, 0, 0), g('duskpriest', 1, 1, 4, 0), g('scorpion', 3, 0.9, 0, 1)]),
      w([g('scorpion', 5, 0.88, 0, 1), g('sandguard', 4, 1.02, 2, 0), g('duskpriest', 1, 1, 4, 1)]),
      w([g('sandguard', 6, 0.95, 0, 0), g('scorpion', 4, 0.88, 2, 1), g('duskpriest', 1, 1, 5, 0)]),
      w([g('scorpion', 7, 0.82, 0, 1), g('sandguard', 5, 0.95, 2, 0), g('duskpriest', 2, 2.4, 4, 1)]),
      w([g('sandguard', 6, 0.95, 0, 0), g('scorpion', 4, 0.85, 2, 0), g('sandguard', 4, 1.0, 3, 1), g('duskpriest', 2, 2.4, 6, 1)], { boss: true, hint: '双路并进：别让后排祭司把两路都奶起来' }),
      w([g('scorpion', 8, 0.8, 0, 1), g('sandguard', 6, 0.92, 2, 0), g('duskpriest', 2, 2.4, 4, 0)]),
      w([g('sandguard', 8, 0.88, 0, 0), g('scorpion', 5, 0.85, 2, 1), g('duskpriest', 2, 2.4, 4, 1)]),
      w([g('scorpion', 9, 0.78, 0, 1), g('sandguard', 7, 0.9, 2, 0), g('duskpriest', 2, 2.4, 5, 1), g('scorpion', 2, 1.0, 8, 0)]),
      w([g('sandguard', 9, 0.85, 0, 0), g('scorpion', 6, 0.82, 2, 1), g('duskpriest', 3, 2.3, 4, 0)]),
      w([g('scorpion', 10, 0.75, 0, 1), g('sandguard', 8, 0.86, 2, 0), g('duskpriest', 2, 2.4, 5, 0), g('duskpriest', 1, 1, 8, 1)]),
      w([g('sandguard', 10, 0.82, 0, 0), g('scorpion', 7, 0.8, 2, 1), g('duskpriest', 3, 2.3, 4, 1), g('scorpion', 2, 1.0, 8, 0)]),
      w([g('scorpion', 10, 0.74, 0, 1), g('sandguard', 10, 0.84, 2, 0), g('duskpriest', 3, 2.3, 4, 0), g('duskpriest', 2, 2.4, 8, 1)], { boss: true, hint: '孤城总攻：两路同时压到中庭' }),
    ],
  },
  {
    id: 'l24', index: 23, region: 'dune', name: '沙海王庭', subtitle: '第二十四战 · 法老的孤城',
    desc: '孤城最深处的宫殿从沙里完整地站了起来，金顶在残阳下亮得刺眼。沙海法老赫普图坐在金棺之上，身边的赤沙巨蝎尾针滴着沙。他身后，是第二座远火。',
    story: [
      { who: '赫普图', text: '你们看，太阳还在。孤城还在。寡人的子民，一个都没有走。' },
      { who: '亚瑟', text: '可他们一整天都在等天黑。' },
      { who: '赫普图', text: '……等天黑，又如何？至少他们还在。' },
      { who: '莉薇娅', text: '让他们走吧，法老。日出不是终结——是第二天还能再点一次灯。' },
    ],
    theme: 'dune', map: MAPS.m24, startGold: 1480, lives: 20, prepTime: 20, rewardBase: 72, rewardStep: 10, rewardGold: 560,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '北侧沙道直通王庭深处，先在那里布防。法老护甲 13、魔抗 48%，会召唤赤沙巨蝎——兵营拖住，法师塔与灼烧持续输出。',
    waves: [
      w([g('sandguard', 4, 1.1, 0, 0), g('scorpion', 3, 0.95, 2, 1)]),
      w([g('scorpion', 5, 0.9, 0, 1), g('sandguard', 4, 1.05, 0, 0), g('duskpriest', 1, 1, 5, 0)]),
      w([g('sandguard', 6, 0.98, 0, 0), g('scorpion', 3, 0.9, 3, 1)]),
      w([g('scorpion', 6, 0.88, 0, 1), g('sandguard', 5, 1.0, 2, 0), g('duskpriest', 2, 2.4, 4, 0)]),
      w([g('sandguard', 7, 0.94, 0, 0), g('scorpion', 4, 0.88, 2, 1), g('duskpriest', 1, 1, 5, 1)]),
      w([g('scorpion', 8, 0.82, 0, 1), g('sandguard', 6, 0.95, 2, 0), g('duskpriest', 2, 2.4, 4, 0)]),
      w([g('sandguard', 8, 0.9, 0, 0), g('scorpion', 5, 0.85, 2, 1), g('duskpriest', 2, 2.4, 5, 1)]),
      w([g('scorpion', 9, 0.78, 0, 1), g('sandguard', 7, 0.92, 2, 0), g('duskpriest', 2, 2.4, 4, 0)]),
      w([g('sandguard', 10, 0.85, 0, 0), g('scorpion', 5, 0.84, 2, 1), g('duskpriest', 3, 2.3, 4, 1)]),
      w([g('scorpion', 10, 0.76, 0, 1), g('sandguard', 8, 0.88, 2, 0), g('duskpriest', 3, 2.3, 4, 0)]),
      w([g('sandguard', 11, 0.82, 0, 0), g('scorpion', 7, 0.8, 2, 1), g('duskpriest', 3, 2.3, 4, 1)]),
      w([g('scorpion', 11, 0.74, 0, 1), g('sandguard', 10, 0.84, 2, 0), g('duskpriest', 3, 2.3, 5, 0)]),
      w([g('sandguard', 12, 0.8, 0, 0), g('scorpion', 8, 0.78, 2, 1), g('duskpriest', 4, 2.2, 4, 1)], { boss: true, hint: '法老禁卫：双祭司群在后排同时吟唱' }),
      w([g('boss8', 1, 1, 2, 0, 0.5), g('scorpion', 6, 0.85, 4, 1), g('sandguard', 4, 1.0, 6, 0), g('duskpriest', 2, 2.4, 8, 1)], { boss: true, hint: '沙海法老的投影：只有本体一半力量' }),
      w([g('boss8', 1, 1, 2, 0), g('scorpion', 8, 0.82, 4, 1), g('sandguard', 6, 0.95, 6, 0), g('duskpriest', 3, 2.3, 8, 1)], { boss: true, hint: '终战：沙海法老·赫普图 · 护甲 13 / 魔抗 48%，半血狂暴' }),
    ],
  },
  // ======================================================== ACT IX · 永冻冰原
  {
    id: 'l25', index: 24, region: 'glacier', name: '冰河渡口', subtitle: '第二十五战 · 霜歌初起',
    desc: '越过大漠，寒潮在一个晚上里冻住了整条河。冰壳行尸踩着蓝白色的冰面缓缓走来，霜影贴着雪地呼啸而过，冻原长毛象在远处发出一声悠长的低鸣。',
    story: [
      { text: '风忽然变冷了。沙粒在脚下凝成了白色的晶。' },
      { who: '塞拉', text: '又一颗星灭了……就在正北。' },
      { who: '卡珊', text: '第三座远火在永冻冰原的冰穹下面。那里的雪，三百年没有化过。' },
    ],
    theme: 'glacier', map: MAPS.m25, startGold: 1500, lives: 20, prepTime: 18, rewardBase: 72, rewardStep: 10, rewardGold: 510,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '霜影飞行且魔抗 50%，必须靠弓箭塔与游侠；长毛象生命极高且半血狂暴，用兵营卡在弯道再集火。',
    waves: [
      w([g('icehusk', 4, 1.15)]),
      w([g('icehusk', 3, 1.1), g('frostshade', 3, 1.0, 3)]),
      w([g('frostshade', 5, 0.95), g('icehusk', 3, 1.05, 3)]),
      w([g('icehusk', 5, 1.05), g('frostshade', 3, 0.98, 3)]),
      w([g('frostshade', 5, 0.92), g('icehusk', 4, 1.02, 2), g('mammoth', 1, 1, 6)]),
      w([g('icehusk', 6, 0.98), g('frostshade', 4, 0.95, 3)]),
      w([g('mammoth', 2, 2.4), g('frostshade', 6, 0.88, 2), g('icehusk', 3, 1.02, 4)], { boss: true, hint: '冻原长毛象半血狂暴：用兵营拖住，陨星审判留给它' }),
      w([g('icehusk', 7, 0.92), g('frostshade', 5, 0.9, 2)]),
      w([g('frostshade', 8, 0.85), g('icehusk', 6, 0.95, 2), g('mammoth', 1, 1, 6)]),
      w([g('icehusk', 8, 0.9), g('frostshade', 5, 0.88, 2), g('mammoth', 1, 1, 5)]),
      w([g('mammoth', 2, 2.3), g('icehusk', 6, 0.94, 2), g('frostshade', 5, 0.88, 4)]),
      w([g('icehusk', 9, 0.86), g('frostshade', 7, 0.82, 2), g('mammoth', 1, 1, 6)]),
      w([g('mammoth', 3, 2.2), g('frostshade', 7, 0.8, 2), g('icehusk', 7, 0.88, 4)], { boss: true, hint: '霜牙谷总攻：长毛象结伴而来' }),
    ],
  },
  {
    id: 'l26', index: 25, region: 'glacier', name: '霜牙谷', subtitle: '第二十六战 · 雪原的牙',
    desc: '两排冰峰像巨兽的獠牙一样夹着一条雪谷。霜影会从两侧冰壁上俯冲下来，长毛象群踏碎了谷底的冰河——两条雪道在谷心汇合。',
    story: [
      { text: '冰壁上的裂缝会动。仔细看，是霜影贴着雪面滑了过去。' },
      { who: '莱拉', text: '它们从两边一起下来。谷心那个风口，是必经之路。' },
      { who: '亚瑟', text: '让它们有来无回。' },
    ],
    theme: 'glacier', map: MAPS.m26, startGold: 1540, lives: 20, prepTime: 18, rewardBase: 74, rewardStep: 10, rewardGold: 530,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '两条雪道在霜牙谷心汇合。对空火力放在谷心能覆盖两路霜影，兵营放在汇合后的直道上拖住长毛象。',
    waves: [
      w([g('icehusk', 4, 1.1, 0, 0), g('frostshade', 2, 1.0, 3, 1)]),
      w([g('frostshade', 4, 0.95, 0, 1), g('icehusk', 4, 1.08, 0, 0)]),
      w([g('icehusk', 5, 1.0, 0, 0), g('frostshade', 3, 0.95, 2, 0), g('mammoth', 1, 1, 6, 1)]),
      w([g('frostshade', 6, 0.9, 0, 1), g('icehusk', 4, 1.02, 2, 0)]),
      w([g('mammoth', 1, 1, 0, 1), g('icehusk', 6, 0.96, 2, 0), g('frostshade', 4, 0.92, 4, 1)]),
      w([g('icehusk', 7, 0.92, 0, 0), g('frostshade', 5, 0.88, 2, 1), g('mammoth', 1, 1, 7, 0)]),
      w([g('frostshade', 6, 0.88, 0, 0), g('icehusk', 5, 0.96, 2, 0), g('mammoth', 2, 2.4, 4, 1), g('frostshade', 2, 1.0, 8, 1)], { boss: true, hint: '两路同时压上：谷心与出口都不能空' }),
      w([g('icehusk', 8, 0.9, 0, 0), g('frostshade', 6, 0.85, 3, 1), g('mammoth', 1, 1, 7, 1)]),
      w([g('frostshade', 9, 0.82, 0, 1), g('icehusk', 7, 0.9, 2, 0), g('mammoth', 1, 1, 6, 0)]),
      w([g('icehusk', 9, 0.86, 0, 0), g('mammoth', 2, 2.3, 3, 1), g('frostshade', 5, 0.85, 5, 0)]),
      w([g('frostshade', 10, 0.8, 0, 1), g('icehusk', 8, 0.88, 2, 0), g('mammoth', 1, 1, 7, 1)]),
      w([g('mammoth', 2, 2.3, 0, 1), g('icehusk', 9, 0.86, 2, 0), g('frostshade', 7, 0.82, 5, 1)]),
      w([g('icehusk', 10, 0.84, 0, 0), g('frostshade', 8, 0.8, 3, 1), g('mammoth', 2, 2.2, 6, 0)]),
      w([g('mammoth', 2, 2.2, 0, 0), g('frostshade', 9, 0.8, 2, 1), g('icehusk', 9, 0.84, 4, 0), g('frostshade', 2, 1.0, 9, 1)], { boss: true, hint: '霜牙谷总攻：双路长毛象与霜影齐至' }),
    ],
  },
  {
    id: 'l27', index: 26, region: 'glacier', name: '冰穹之下', subtitle: '第二十七战 · 永冬之心',
    desc: '冰穹像一口倒扣的巨碗罩在冰原尽头，穹顶之下封着第三座远火，淡蓝色的火苗在冰里一动不动。永冬巨像凛霜立在穹心，它的胸腔里透出一点微弱的暖光。',
    story: [
      { who: '凛霜', text: '……冷。看守。冷。看守。' },
      { who: '莉薇娅', text: '它不是在守火。它是在替所有人记住暖——只是记得太久了，把自己也冻住了。' },
      { who: '亚瑟', text: '那就把暖还给它。' },
      { who: '卡珊', text: '第三座远火就在它身后。击碎冰穹，火会自己醒来。' },
    ],
    theme: 'glacier', map: MAPS.m27, startGold: 1580, lives: 20, prepTime: 20, rewardBase: 76, rewardStep: 11, rewardGold: 600,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '北侧冰缝直插穹心，路程极短，先用兵营与箭塔封住出口。凛霜护甲 14、魔抗 50%——真实伤害技能与法师塔是主力。',
    waves: [
      w([g('icehusk', 3, 1.05, 0, 0), g('frostshade', 2, 0.95, 3, 0)]),
      w([g('icehusk', 4, 1.0, 0, 1), g('frostshade', 3, 0.92, 0, 0), g('icehusk', 3, 1.0, 2, 0)]),
      w([g('icehusk', 5, 0.95, 0, 0), g('frostshade', 3, 0.9, 3, 0)]),
      w([g('mammoth', 1, 1, 0, 0), g('icehusk', 4, 0.96, 2, 1), g('frostshade', 3, 0.9, 4, 0)]),
      w([g('icehusk', 5, 0.92, 0, 0), g('frostshade', 5, 0.86, 2, 0), g('icehusk', 3, 0.96, 2, 1), g('mammoth', 1, 1, 7, 0)]),
      w([g('icehusk', 6, 0.9, 0, 0), g('frostshade', 4, 0.86, 2, 0), g('mammoth', 1, 1, 6, 1)]),
      w([g('mammoth', 2, 2.3, 0, 0), g('frostshade', 5, 0.82, 2, 0), g('icehusk', 5, 0.92, 4, 1)], { boss: true, hint: '冰穹守卫：长毛象开路，霜影压后' }),
      w([g('icehusk', 7, 0.86, 0, 0), g('frostshade', 5, 0.82, 2, 0), g('mammoth', 1, 1, 7, 1)]),
      w([g('frostshade', 8, 0.78, 0, 0), g('icehusk', 6, 0.88, 2, 0), g('mammoth', 1, 1, 7, 1)]),
      w([g('icehusk', 8, 0.84, 0, 0), g('mammoth', 2, 2.2, 3, 1), g('frostshade', 5, 0.8, 5, 0)]),
      w([g('frostshade', 9, 0.76, 0, 0), g('icehusk', 7, 0.86, 2, 0), g('mammoth', 2, 2.2, 5, 1)]),
      w([g('mammoth', 2, 2.1, 0, 0), g('icehusk', 8, 0.84, 2, 0), g('frostshade', 6, 0.8, 5, 0)]),
      w([g('icehusk', 8, 0.82, 0, 0), g('frostshade', 7, 0.76, 2, 0), g('mammoth', 2, 2.1, 5, 1)], { boss: true, hint: '冰穹前的最后一波' }),
      w([g('boss9', 1, 1, 2, 0, 0.5), g('icehusk', 4, 0.95, 4, 0), g('frostshade', 4, 0.86, 6, 0), g('mammoth', 1, 1, 8, 1)], { boss: true, hint: '永冬巨像的投影：只有本体一半力量' }),
      w([g('boss9', 1, 1, 2, 0), g('icehusk', 5, 0.92, 4, 0), g('frostshade', 5, 0.84, 6, 0), g('mammoth', 2, 2.2, 8, 1)], { boss: true, hint: '终战：永冬巨像·凛霜 · 护甲 14 / 魔抗 50%，半血狂暴' }),
    ],
  },
  // ======================================================== ACT X · 晶簇秘境
  {
    id: 'l28', index: 27, region: 'crystal', name: '晶簇回廊', subtitle: '第二十八战 · 会回声的森林',
    desc: '冰穹裂开一道缝，缝里长出一片紫黑色的晶体森林。晶簇从地面一直长到穹顶，每走一步都有回声在晶面之间弹来弹去。晶屑虫在脚下沙沙作响，宝石瞳怪悬在半空，一动不动地盯着来客。',
    story: [
      { text: '所有的晶体都在微微发光，像是无数只半睁的眼睛。' },
      { who: '塞拉', text: '这里的星光是向下流的……晶核在吸天上的光。' },
      { who: '卡珊', text: '第四座远火就长在晶核里。小心，这些东西会「学」你的样子。' },
    ],
    theme: 'crystal', map: MAPS.m28, startGold: 1600, lives: 20, prepTime: 18, rewardBase: 76, rewardStep: 10, rewardGold: 550,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '晶屑虫数量极多，火炮塔的范围伤害最划算；宝石瞳怪是飞行单位，晶甲卫士双抗极高，需要灼烧与真实伤害。',
    waves: [
      w([g('shardling', 14, 0.45)]),
      w([g('shardling', 12, 0.45), g('gemeye', 2, 1.3, 3)]),
      w([g('crystalwarden', 2, 1.7), g('shardling', 10, 0.48, 2)]),
      w([g('gemeye', 4, 1.2), g('shardling', 14, 0.45, 2)]),
      w([g('crystalwarden', 3, 1.6), g('gemeye', 4, 1.15, 2), g('shardling', 10, 0.5, 4)]),
      w([g('shardling', 22, 0.4), g('gemeye', 5, 1.1, 2), g('crystalwarden', 1, 1, 5)]),
      w([g('crystalwarden', 4, 1.55), g('gemeye', 5, 1.1, 2), g('shardling', 14, 0.46, 4)], { boss: true, hint: '晶甲卫士双抗极高：优先用灼烧与真实伤害处理' }),
      w([g('gemeye', 8, 1.0), g('shardling', 18, 0.42, 2), g('crystalwarden', 2, 1.6, 6)]),
      w([g('crystalwarden', 4, 1.5), g('shardling', 20, 0.4, 2), g('gemeye', 5, 1.05, 4)]),
      w([g('gemeye', 10, 0.95), g('shardling', 22, 0.38, 2), g('crystalwarden', 3, 1.55, 5)]),
      w([g('crystalwarden', 5, 1.45), g('gemeye', 8, 0.98, 2), g('shardling', 16, 0.42, 4)]),
      w([g('shardling', 26, 0.36), g('crystalwarden', 4, 1.5, 2), g('gemeye', 8, 0.95, 5)]),
      w([g('crystalwarden', 6, 1.4), g('gemeye', 9, 0.92, 2), g('shardling', 18, 0.4, 4)], { boss: true, hint: '晶簇回廊总攻：卫士成排，瞳怪压后' }),
    ],
  },
  {
    id: 'l29', index: 28, region: 'crystal', name: '晶核裂谷', subtitle: '第二十九战 · 千万只眼睛',
    desc: '回廊尽头是一道深不见底的裂谷，裂缝两侧的晶壁上嵌满了半睁的竖瞳。两条晶桥从裂谷两端伸向中央的晶核平台，宝石瞳怪会从任意一侧浮上来。',
    story: [
      { text: '裂谷里没有风。可所有的竖瞳，都在同一刻转向了同一个方向。' },
      { who: '莱拉', text: '它们在看我们……不对，是在看我们身后的火。' },
      { who: '亚瑟', text: '那就让它们看清楚。' },
    ],
    theme: 'crystal', map: MAPS.m29, startGold: 1640, lives: 20, prepTime: 18, rewardBase: 78, rewardStep: 11, rewardGold: 570,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '两条晶桥在晶核平台汇合。平台之后是火力重叠区；宝石瞳怪数量多，别把全部输出都压在单一伤害类型上。',
    waves: [
      w([g('shardling', 12, 0.46, 0, 0), g('gemeye', 2, 1.3, 3, 1)]),
      w([g('crystalwarden', 2, 1.7, 0, 0), g('shardling', 12, 0.46, 2, 1)]),
      w([g('gemeye', 5, 1.15, 0, 1), g('shardling', 14, 0.44, 2, 0), g('crystalwarden', 1, 1, 5, 0)]),
      w([g('shardling', 18, 0.4, 0, 0), g('gemeye', 4, 1.15, 2, 1), g('crystalwarden', 1, 1, 5, 1)]),
      w([g('crystalwarden', 3, 1.6, 0, 0), g('gemeye', 5, 1.1, 2, 1), g('shardling', 14, 0.45, 3, 0)]),
      w([g('gemeye', 8, 1.0, 0, 1), g('shardling', 20, 0.38, 2, 0), g('crystalwarden', 2, 1.6, 6, 0)]),
      w([g('crystalwarden', 3, 1.55, 0, 0), g('gemeye', 4, 1.1, 2, 0), g('crystalwarden', 2, 1.6, 4, 1), g('gemeye', 4, 1.1, 6, 1)], { boss: true, hint: '两桥同时压上：晶核平台前后都要有塔' }),
      w([g('shardling', 24, 0.36, 0, 0), g('gemeye', 7, 1.0, 2, 1), g('crystalwarden', 2, 1.6, 5, 1)]),
      w([g('crystalwarden', 4, 1.5, 0, 0), g('shardling', 20, 0.38, 2, 1), g('gemeye', 6, 1.0, 4, 0)]),
      w([g('gemeye', 9, 0.95, 0, 1), g('crystalwarden', 3, 1.55, 2, 0), g('shardling', 22, 0.36, 5, 0)]),
      w([g('shardling', 26, 0.35, 0, 0), g('crystalwarden', 4, 1.5, 2, 1), g('gemeye', 7, 0.98, 4, 1)]),
      w([g('crystalwarden', 5, 1.45, 0, 0), g('gemeye', 8, 0.95, 2, 1), g('shardling', 20, 0.36, 4, 0)]),
      w([g('gemeye', 10, 0.92, 0, 1), g('shardling', 24, 0.34, 2, 0), g('crystalwarden', 4, 1.5, 5, 1)]),
      w([g('crystalwarden', 4, 1.45, 0, 0), g('crystalwarden', 3, 1.5, 3, 1), g('gemeye', 8, 0.95, 4, 1), g('shardling', 16, 0.38, 6, 0)], { boss: true, hint: '晶核裂谷总攻：两桥的卫士同时抵达平台' }),
    ],
  },
  {
    id: 'l30', index: 29, region: 'crystal', name: '晶核之座', subtitle: '第三十战 · 深渊的看门人',
    desc: '晶核平台中央悬着一颗缓缓搏动的紫色晶体，第四座远火就封在晶核正中。晶核守卫棱光从千万片晶面中站了起来，每一片晶面里都映着同一个持剑的人。',
    story: [
      { who: '棱光', text: '……不能……再往里了。' },
      { who: '亚瑟', text: '里面有什么？' },
      { who: '棱光', text: '……什么也没有。只有晶核在长。可我……得守着。' },
      { who: '塞拉', text: '它不是敌人，亚瑟。它是这座秘境唯一还在做梦的东西。' },
    ],
    theme: 'crystal', map: MAPS.m30, startGold: 1680, lives: 20, prepTime: 20, rewardBase: 80, rewardStep: 11, rewardGold: 640,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '北侧晶道直插晶核，路程很短，先用兵营与对空塔封住。棱光魔抗高达 60% 并会召唤宝石瞳怪——物理输出与对空火力缺一不可。',
    waves: [
      w([g('shardling', 12, 0.45, 0, 0), g('gemeye', 1, 1.25, 3, 0)]),
      w([g('crystalwarden', 2, 1.6, 0, 0), g('shardling', 10, 0.46, 2, 0)]),
      w([g('gemeye', 3, 1.1, 0, 0), g('shardling', 12, 0.42, 0, 0), g('crystalwarden', 1, 1, 5, 1)]),
      w([g('crystalwarden', 2, 1.55, 0, 0), g('gemeye', 4, 1.06, 2, 0), g('shardling', 8, 0.46, 4, 0), g('crystalwarden', 1, 1, 5, 1)]),
      w([g('shardling', 16, 0.4, 0, 0), g('gemeye', 4, 1.04, 2, 0), g('crystalwarden', 2, 1.55, 5, 1)]),
      w([g('crystalwarden', 3, 1.5, 0, 0), g('gemeye', 5, 1.0, 2, 0), g('shardling', 12, 0.42, 4, 0)]),
      w([g('crystalwarden', 3, 1.5, 0, 0), g('gemeye', 5, 1.0, 2, 0), g('shardling', 12, 0.42, 4, 0)]),
      w([g('gemeye', 6, 0.96, 0, 0), g('crystalwarden', 3, 1.5, 2, 0), g('shardling', 14, 0.4, 4, 0)]),
      w([g('crystalwarden', 4, 1.46, 0, 0), g('shardling', 16, 0.38, 2, 0), g('gemeye', 5, 0.96, 4, 0)]),
      w([g('shardling', 18, 0.36, 0, 0), g('crystalwarden', 4, 1.46, 2, 0), g('gemeye', 6, 0.94, 4, 0)]),
      w([g('crystalwarden', 4, 1.42, 0, 0), g('gemeye', 6, 0.92, 2, 0), g('shardling', 14, 0.38, 4, 0)]),
      w([g('gemeye', 8, 0.9, 0, 0), g('crystalwarden', 4, 1.44, 2, 0), g('shardling', 16, 0.36, 4, 0)]),
      w([g('crystalwarden', 5, 1.4, 0, 0), g('shardling', 18, 0.34, 2, 0), g('gemeye', 7, 0.92, 4, 0)], { boss: true, hint: '晶核前的最后一波' }),
      w([g('boss10', 1, 1, 2, 0, 0.5), g('crystalwarden', 2, 1.55, 4, 0), g('gemeye', 4, 1.02, 5, 0), g('shardling', 8, 0.42, 7, 0)], { boss: true, hint: '晶核守卫的投影：只有本体一半力量' }),
      w([g('boss10', 1, 1, 2, 0), g('crystalwarden', 3, 1.5, 4, 0), g('gemeye', 5, 0.98, 5, 0), g('shardling', 10, 0.4, 7, 0)], { boss: true, hint: '终战：晶核守卫·棱光 · 护甲 14 / 魔抗 50%，半血狂暴' }),
    ],
  },
  // ======================================================== ACT XI · 浮空群岛
  {
    id: 'l31', index: 30, region: 'sky', name: '断桥云渡', subtitle: '第三十一战 · 云海之上',
    desc: '晶核的光芒散尽后，脚下的大地忽然消失了——只剩一条悬在云海之上的断桥。逐风鹰身女妖在桥索之间穿梭，云海骑士踏着雷光，从桥的另一端缓缓走来。',
    story: [
      { text: '桥下是翻涌的云海，抬头却是万丈星空。' },
      { who: '卡珊', text: '第五座远火悬在浮空群岛最高的地方。要想到那里，得先过云门。' },
      { who: '凯尔', text: '云门啊……我小时候在那儿掏过鹰巢。走吧，我带路。' },
    ],
    theme: 'sky', map: MAPS.m31, startGold: 1700, lives: 20, prepTime: 18, rewardBase: 80, rewardStep: 11, rewardGold: 590,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '断桥前半段以重甲的云海骑士为主，先用法师塔与灼烧破防；鹰身女妖成群出现时，对空火力必须已经就位。',
    waves: [
      w([g('cloudknight', 2, 1.5), g('harpy', 2, 0.95, 3)]),
      w([g('cloudknight', 2, 1.45), g('harpy', 3, 0.9, 3)]),
      w([g('cloudknight', 3, 1.4), g('harpy', 3, 0.88, 3)]),
      w([g('cloudknight', 2, 1.42), g('harpy', 5, 0.82, 2), g('stormcaller', 1, 1, 6)]),
      w([g('cloudknight', 3, 1.36), g('harpy', 4, 0.84, 2), g('stormcaller', 1, 1, 6)]),
      w([g('cloudknight', 3, 1.34), g('harpy', 6, 0.78, 2), g('stormcaller', 1, 1, 6)]),
      w([g('cloudknight', 4, 1.28), g('harpy', 5, 0.8, 2), g('stormcaller', 1, 1, 6)], { boss: true, hint: '云海骑士开路、女妖压后：留好范围技能清女妖' }),
      w([g('cloudknight', 4, 1.26), g('harpy', 5, 0.78, 2), g('stormcaller', 1, 1, 6)]),
      w([g('cloudknight', 4, 1.24), g('harpy', 7, 0.72, 2), g('stormcaller', 2, 2.3, 5)]),
      w([g('cloudknight', 5, 1.2), g('harpy', 6, 0.74, 2), g('stormcaller', 2, 2.3, 5)]),
      w([g('cloudknight', 4, 1.22), g('harpy', 8, 0.68, 2), g('stormcaller', 2, 2.3, 5)]),
      w([g('cloudknight', 5, 1.18), g('harpy', 8, 0.66, 2), g('stormcaller', 2, 2.3, 5)]),
      w([g('cloudknight', 5, 1.15), g('harpy', 10, 0.6, 2), g('stormcaller', 3, 2.2, 5)], { boss: true, hint: '断桥总攻：女妖遮天，骑士压桥' }),
    ],
  },
  {
    id: 'l32', index: 31, region: 'sky', name: '雷池浮岛', subtitle: '第三十二战 · 踏雷而行',
    desc: '断桥通向一座被雷云环绕的浮岛。岛上的雷池翻滚着紫白色的电光，云海骑士在雷光里列阵，唤雷祭司的祷声让整片云层都压低了三分。两条雷桥从浮岛两侧伸向云门。',
    story: [
      { text: '脚下的浮石在微微震动，雷光顺着铁链一节一节往下爬。' },
      { who: '塞拉', text: '雷云里有东西在回应我的星火……它不欢迎我们。' },
      { who: '凯尔', text: '飓霆老爷子脾气不好，但讲道理。只要你别先掉下去。' },
    ],
    theme: 'sky', map: MAPS.m32, startGold: 1740, lives: 20, prepTime: 18, rewardBase: 82, rewardStep: 11, rewardGold: 610,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '两条雷桥在浮岛中央汇合，主力塔群放在汇合点之后；唤雷祭司会给整队回血，优先用范围技能清掉。',
    waves: [
      w([g('cloudknight', 2, 1.48, 0, 0), g('harpy', 2, 0.95, 3, 1)]),
      w([g('cloudknight', 2, 1.45, 0, 1), g('harpy', 3, 0.9, 2, 0)]),
      w([g('cloudknight', 2, 1.42, 0, 0), g('harpy', 4, 0.84, 2, 1), g('stormcaller', 1, 1, 6, 0)]),
      w([g('cloudknight', 3, 1.38, 0, 0), g('harpy', 4, 0.84, 2, 1), g('stormcaller', 1, 1, 6, 1)]),
      w([g('cloudknight', 3, 1.36, 0, 1), g('harpy', 5, 0.8, 2, 0), g('stormcaller', 1, 1, 6, 0)]),
      w([g('cloudknight', 4, 1.3, 0, 0), g('harpy', 5, 0.78, 2, 1), g('stormcaller', 1, 1, 6, 0)]),
      w([g('cloudknight', 3, 1.34, 0, 0), g('harpy', 3, 0.82, 2, 0), g('cloudknight', 2, 1.4, 3, 1), g('harpy', 3, 0.82, 5, 1)], { boss: true, hint: '两桥同时压上：汇合点之后才是火力重叠区' }),
      w([g('cloudknight', 4, 1.28, 0, 0), g('harpy', 6, 0.74, 2, 1), g('stormcaller', 2, 2.3, 5, 0)]),
      w([g('cloudknight', 4, 1.26, 0, 1), g('harpy', 7, 0.72, 2, 0), g('stormcaller', 2, 2.3, 5, 1)]),
      w([g('cloudknight', 5, 1.22, 0, 0), g('harpy', 7, 0.7, 2, 1), g('stormcaller', 2, 2.3, 5, 0)]),
      w([g('cloudknight', 4, 1.22, 0, 0), g('harpy', 9, 0.66, 2, 1), g('stormcaller', 2, 2.3, 5, 1)]),
      w([g('cloudknight', 5, 1.2, 0, 1), g('harpy', 8, 0.66, 2, 0), g('stormcaller', 2, 2.3, 5, 0)]),
      w([g('cloudknight', 5, 1.16, 0, 0), g('harpy', 10, 0.6, 2, 1), g('stormcaller', 3, 2.2, 5, 0)]),
      w([g('cloudknight', 5, 1.14, 0, 0), g('harpy', 9, 0.62, 2, 1), g('stormcaller', 3, 2.2, 4, 1), g('cloudknight', 1, 1, 8, 0)], { boss: true, hint: '雷池总攻：双桥的骑士与女妖一起抵达' }),
    ],
  },
  {
    id: 'l33', index: 32, region: 'sky', name: '云门', subtitle: '第三十三战 · 雷云领主',
    desc: '雷池尽头，两座云峰之间悬着一道由雷光织成的巨门。雷云领主飓霆立于云门之巅，身后的雷电像披风一样垂下。第五座远火的光芒，就从门后透出来。',
    story: [
      { who: '飓霆', text: '一千年了。走过来的人很多，走过去的一个也没有。' },
      { who: '亚瑟', text: '我不是要走过去。我是来请门后的火，去照亮别的地方。' },
      { who: '飓霆', text: '……那就让我看看，你的火够不够亮。' },
      { who: '凯尔', text: '老爷子，这回我可带了个像样的对手来！' },
    ],
    theme: 'sky', map: MAPS.m33, startGold: 1780, lives: 20, prepTime: 20, rewardBase: 84, rewardStep: 12, rewardGold: 680,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '北侧云隙直插云门中段，务必第一时间布防。飓霆护甲 15、魔抗 52%，召唤鹰身女妖群——把陨星审判留给女妖。',
    waves: [
      w([g('cloudknight', 2, 1.45, 0, 0), g('harpy', 2, 0.92, 3, 0)]),
      w([g('cloudknight', 2, 1.42, 0, 1), g('harpy', 2, 0.88, 2, 0)]),
      w([g('cloudknight', 2, 1.36, 0, 0), g('harpy', 3, 0.86, 2, 0), g('stormcaller', 1, 1, 6, 0)]),
      w([g('cloudknight', 3, 1.34, 0, 0), g('harpy', 3, 0.84, 2, 0), g('stormcaller', 1, 1, 6, 0)]),
      w([g('cloudknight', 3, 1.32, 0, 0), g('harpy', 4, 0.8, 2, 0), g('stormcaller', 1, 1, 6, 0)]),
      w([g('cloudknight', 3, 1.28, 0, 1), g('harpy', 4, 0.78, 2, 0), g('stormcaller', 1, 1, 6, 0)]),
      w([g('cloudknight', 4, 1.26, 0, 0), g('harpy', 4, 0.78, 2, 0), g('stormcaller', 1, 1, 5, 0)]),
      w([g('cloudknight', 4, 1.24, 0, 0), g('harpy', 5, 0.74, 2, 0), g('stormcaller', 2, 2.3, 5, 0)]),
      w([g('cloudknight', 4, 1.2, 0, 1), g('harpy', 5, 0.74, 2, 0), g('stormcaller', 2, 2.3, 5, 0)]),
      w([g('cloudknight', 4, 1.2, 0, 0), g('harpy', 6, 0.7, 2, 0), g('stormcaller', 2, 2.3, 5, 0)]),
      w([g('cloudknight', 5, 1.18, 0, 0), g('harpy', 6, 0.7, 2, 0), g('stormcaller', 2, 2.3, 5, 0)]),
      w([g('cloudknight', 5, 1.16, 0, 0), g('harpy', 7, 0.66, 2, 0), g('stormcaller', 2, 2.3, 5, 1)]),
      w([g('cloudknight', 5, 1.12, 0, 0), g('harpy', 7, 0.64, 2, 0), g('stormcaller', 3, 2.2, 5, 0)], { boss: true, hint: '云门前的最后一波' }),
      w([g('boss11', 1, 1, 2, 0, 0.5), g('harpy', 4, 0.8, 4, 0), g('cloudknight', 2, 1.3, 6, 0), g('stormcaller', 2, 2.3, 8, 1)], { boss: true, hint: '雷云领主的投影：只有本体一半力量' }),
      w([g('boss11', 1, 1, 2, 0), g('harpy', 5, 0.74, 4, 0), g('cloudknight', 3, 1.24, 6, 0), g('stormcaller', 2, 2.3, 8, 1)], { boss: true, hint: '终战：雷云领主·飓霆 · 护甲 15 / 魔抗 52%，半血狂暴' }),
    ],
  },
  // ======================================================== ACT XII · 星陨天穹
  {
    id: 'l34', index: 33, region: 'astral', name: '星陨回廊', subtitle: '第三十四战 · 落进夜里的火',
    desc: '穿过云门，脚下不再有云，只有一条由星屑铺成的长廊。陨星幼体像下雨一样从穹顶坠落，虚空祭司立在星碑之间低语，陨星巨像拖着长长的焰尾缓缓走过。',
    story: [
      { text: '这里没有天，也没有地。只有一条发光的走廊，通向星空最深处。' },
      { who: '塞拉', text: '所有的星都在往那边掉……不，是被吸过去的。' },
      { who: '卡珊', text: '第六座远火就在路的尽头。也是最后一座。' },
    ],
    theme: 'astral', map: MAPS.m34, startGold: 1800, lives: 20, prepTime: 18, rewardBase: 84, rewardStep: 11, rewardGold: 630,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '陨星巨像生命高、护甲高，用兵营与灼烧拖住；陨星幼体成群飞行，别让对空出现空档；虚空祭司魔抗 55%，优先用物理爆发点杀。',
    waves: [
      w([g('meteorite', 1, 1, 0), g('starling', 4, 0.72, 3)]),
      w([g('meteorite', 1, 1, 0), g('starling', 6, 0.66, 2), g('voidpriest', 1, 1, 6)]),
      w([g('meteorite', 2, 2.3, 0), g('starling', 4, 0.72, 3)]),
      w([g('meteorite', 1, 1, 0), g('starling', 8, 0.62, 2), g('voidpriest', 1, 1, 6)]),
      w([g('meteorite', 2, 2.3, 0), g('starling', 6, 0.66, 2), g('voidpriest', 1, 1, 6)]),
      w([g('meteorite', 1, 1, 0), g('starling', 10, 0.58, 2), g('voidpriest', 2, 2.3, 5)]),
      w([g('meteorite', 2, 2.2, 0), g('starling', 8, 0.6, 2), g('voidpriest', 2, 2.3, 5)], { boss: true, hint: '虚空祭司在后方大量治疗：用真实伤害与物理爆发优先点杀' }),
      w([g('meteorite', 2, 2.2, 0), g('starling', 8, 0.6, 2), g('voidpriest', 2, 2.3, 5)]),
      w([g('meteorite', 2, 2.2, 0), g('starling', 10, 0.56, 2), g('voidpriest', 2, 2.3, 5)]),
      w([g('meteorite', 3, 2.1, 0), g('starling', 8, 0.58, 2), g('voidpriest', 2, 2.3, 5)]),
      w([g('meteorite', 2, 2.2, 0), g('starling', 12, 0.54, 2), g('voidpriest', 3, 2.2, 5)]),
      w([g('meteorite', 3, 2.05, 0), g('starling', 10, 0.56, 2), g('voidpriest', 3, 2.2, 5)]),
      w([g('meteorite', 3, 2.0, 0), g('starling', 12, 0.52, 2), g('voidpriest', 3, 2.2, 5)], { boss: true, hint: '星陨回廊总攻：巨像踏星而来' }),
    ],
  },
  {
    id: 'l35', index: 34, region: 'astral', name: '群星之墓', subtitle: '第三十五战 · 熄灭的名字',
    desc: '回廊两侧立满了星碑，每一块碑上都刻着一颗已经熄灭的星。两条星桥从碑林两头通向墓心，虚空祭司的祷声在碑面之间来回碰撞，像有无数人在替群星念诵悼词。',
    story: [
      { text: '星碑上刻满了名字。越往深处走，碑面上的字越新。' },
      { who: '莉薇娅', text: '这些……都是被「抱住」的星。' },
      { who: '亚瑟', text: '那就别再添新的名字了。' },
    ],
    theme: 'astral', map: MAPS.m35, startGold: 1840, lives: 20, prepTime: 18, rewardBase: 86, rewardStep: 12, rewardGold: 650,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '两条星桥在墓心汇合。陨星巨像走得不快，把它留在火力圈里慢慢磨；虚空祭司成对出现时，用陨星审判一口气砸掉。',
    waves: [
      w([g('meteorite', 1, 1, 0, 0), g('starling', 4, 0.72, 3, 1)]),
      w([g('meteorite', 1, 1, 0, 1), g('starling', 6, 0.66, 2, 0), g('voidpriest', 1, 1, 6, 0)]),
      w([g('meteorite', 2, 2.3, 0, 0), g('starling', 5, 0.72, 3, 1)]),
      w([g('meteorite', 1, 1, 0, 1), g('starling', 8, 0.62, 2, 0), g('voidpriest', 1, 1, 6, 1)]),
      w([g('meteorite', 2, 2.3, 0, 0), g('starling', 7, 0.66, 2, 1), g('voidpriest', 1, 1, 6, 1)]),
      w([g('meteorite', 2, 2.3, 0, 1), g('starling', 8, 0.6, 2, 0), g('voidpriest', 2, 2.3, 5, 1)]),
      w([g('meteorite', 2, 2.2, 0, 0), g('voidpriest', 2, 2.3, 3, 0), g('meteorite', 1, 1, 4, 1), g('starling', 6, 0.64, 6, 1)], { boss: true, hint: '两桥同时压上：墓心之后是火力重叠区' }),
      w([g('meteorite', 2, 2.2, 0, 0), g('starling', 9, 0.56, 2, 1), g('voidpriest', 2, 2.3, 5, 0)]),
      w([g('meteorite', 3, 2.2, 0, 1), g('starling', 9, 0.56, 2, 0), g('voidpriest', 2, 2.3, 5, 1)]),
      w([g('meteorite', 4, 2.1, 0, 0), g('starling', 8, 0.58, 2, 1), g('voidpriest', 3, 2.2, 5, 0)]),
      w([g('meteorite', 2, 2.2, 0, 1), g('starling', 10, 0.54, 2, 0), g('voidpriest', 3, 2.2, 5, 0)]),
      w([g('meteorite', 3, 2.05, 0, 0), g('starling', 9, 0.56, 2, 1), g('voidpriest', 3, 2.2, 5, 0)]),
      w([g('meteorite', 4, 2.0, 0, 1), g('starling', 12, 0.52, 2, 0), g('voidpriest', 3, 2.2, 5, 1)]),
      w([g('voidpriest', 3, 2.2, 0, 1), g('starling', 13, 0.52, 2, 0), g('meteorite', 3, 2.05, 4, 1), g('voidpriest', 2, 2.3, 9, 0)], { boss: true, hint: '群星之墓总攻：双桥的祭司与巨像同时抵达' }),
    ],
  },
  {
    id: 'l36', index: 35, region: 'astral', name: '蚀星之渊', subtitle: '第三十六战 · 远火与星穹',
    desc: '六座远火汇成的光路在这里到了尽头。星穹像一块被凿穿的夜幕，缺口中央悬着一个蜷缩的巨大身影——蚀星之母阿丝特拉。她缓缓张开双臂，要把最后一簇火拥进怀里。',
    story: [
      { who: '阿丝特拉', text: '……冷。好冷。把火……给我。' },
      { who: '亚瑟', text: '火不能给你。给了你，它就会灭。' },
      { who: '阿丝特拉', text: '……那就一起冷着。一起，不要有光。' },
      { who: '塞拉', text: '她不是要毁掉世界，亚瑟。她只是从没被人教会怎么取暖。' },
      { who: '亚瑟', text: '那就教她。以烬火之名——把火，点给所有还冷着的人。' },
    ],
    theme: 'astral', map: MAPS.m36, startGold: 1880, lives: 20, prepTime: 20, rewardBase: 88, rewardStep: 12, rewardGold: 800,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '终局之战：北侧星隙直插中段，务必第一时间布防。阿丝特拉护甲 16、魔抗 55%，会召唤陨星幼体——物理法术两条输出线都要齐备，把陨星审判留给幼体群。',
    waves: [
      w([g('meteorite', 1, 1, 0, 0), g('starling', 3, 0.72, 3, 0)]),
      w([g('meteorite', 1, 1, 0, 0), g('starling', 5, 0.66, 2, 0), g('voidpriest', 1, 1, 6, 0)]),
      w([g('meteorite', 1, 1, 0, 1), g('voidpriest', 1, 1, 4, 0), g('starling', 4, 0.7, 3, 0)]),
      w([g('meteorite', 1, 1.1, 0, 0), g('starling', 6, 0.64, 2, 0), g('voidpriest', 1, 1, 6, 0)]),
      w([g('meteorite', 2, 2.2, 0, 0), g('starling', 5, 0.66, 2, 0), g('voidpriest', 1, 1, 6, 1)]),
      w([g('meteorite', 2, 2.2, 0, 0), g('starling', 6, 0.62, 2, 0), g('voidpriest', 2, 2.3, 5, 1)]),
      w([g('meteorite', 2, 2.1, 0, 0), g('starling', 7, 0.6, 2, 0), g('voidpriest', 2, 2.3, 5, 0)]),
      w([g('meteorite', 2, 2.1, 0, 0), g('starling', 7, 0.6, 2, 0), g('voidpriest', 2, 2.3, 5, 1)]),
      w([g('meteorite', 3, 2.0, 0, 0), g('starling', 7, 0.58, 2, 0), g('voidpriest', 2, 2.3, 5, 1)]),
      w([g('meteorite', 2, 2.0, 0, 1), g('starling', 8, 0.56, 2, 0), g('voidpriest', 3, 2.2, 5, 0)]),
      w([g('meteorite', 3, 2.0, 0, 0), g('starling', 8, 0.56, 2, 0), g('voidpriest', 3, 2.2, 5, 1)]),
      w([g('meteorite', 3, 1.95, 0, 0), g('starling', 9, 0.54, 2, 0), g('voidpriest', 3, 2.2, 5, 0)]),
      w([g('meteorite', 3, 1.95, 0, 0), g('starling', 9, 0.54, 2, 0), g('voidpriest', 3, 2.2, 5, 1)], { boss: true, hint: '蚀星之渊的最后一波' }),
      w([g('boss12', 1, 1, 2, 0, 0.5), g('starling', 5, 0.64, 4, 0), g('voidpriest', 2, 2.3, 6, 0), g('meteorite', 2, 2.1, 8, 1)], { boss: true, hint: '蚀星之母的投影：只有本体一半力量' }),
      w([g('boss12', 1, 1, 2, 0), g('starling', 6, 0.6, 4, 0), g('voidpriest', 2, 2.3, 6, 0), g('meteorite', 2, 2.1, 8, 1)], { boss: true, hint: '终局：蚀星之母·阿丝特拉 · 护甲 16 / 魔抗 55%，半血狂暴' }),
    ],
  },
  // ======================================================== ACT XIII · 余烬泽野
  {
    id: 'l37', index: 36, region: 'mire', name: '雾沼浅滩', subtitle: '第三十七战 · 雾里的钟',
    desc: '十二座远火重燃后的第七个清晨，星碑最末一块空白处渗出了雾。雾水顺着星穹的裂缝淌下，在旧战场低处积成一片沼泽。泥沼之下有东西在动——它们不举旗、不列阵，只追着光跑。',
    story: [
      { text: '星碑上的雾还没散，脚下的水已经漫过了靴面。' },
      { who: '卡珊', text: '星轨又变了。不是十二颗，是……十三颗。多出来的那一颗，平时看不见。' },
      { who: '亚瑟', text: '它在哪儿？' },
      { who: '卡珊', text: '就在我们脚下。或者说，在星碑上那句话里——「余烬之外」。' },
      { who: '塞拉', text: '星碑照得见星，照不见火。余烬……是火烧过之后剩下的东西。这片沼泽，是被初火遗忘的余烬堆成的。' },
    ],
    theme: 'swamp', map: MAPS.m37, startGold: 980, lives: 20, prepTime: 20, rewardBase: 88, rewardStep: 11, rewardGold: 760,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '雾沼潜影会在雾里隐去身形，防御塔锁不住它——用霜语塔的溅射、英雄与陨星审判逼它现形。优先点掉举着破旗的守旗人，周围敌人少了 30% 减伤才打得动。',
    waves: [
      w([g('mirefang', 10, 0.62), g('bomber', 4, 1.0, 4)]),
      w([g('mirefang', 12, 0.56), g('bogshade', 4, 1.1, 3)]),
      w([g('bogwarden', 2, 2.4, 0), g('mirefang', 10, 0.58, 2), g('bogshade', 4, 1.0, 6)]),
      w([g('mirepriest', 2, 2.2, 0), g('bogwarden', 2, 2.4, 1), g('mirefang', 12, 0.52, 3), g('bomber', 5, 0.9, 7)]),
      w([g('bogshade', 7, 0.8, 0), g('mirefang', 14, 0.48, 2), g('bomber', 6, 0.85, 6)]),
      w([g('bogwarden', 3, 2.2, 0), g('mirepriest', 2, 2.2, 2), g('mirefang', 14, 0.46, 2), g('bogshade', 5, 0.9, 7)]),
      w([g('bomber', 10, 0.6, 0), g('mirefang', 12, 0.46, 2), g('bogshade', 6, 0.8, 5), g('mirepriest', 2, 2.2, 8)]),
      w([g('bogwarden', 3, 2.0, 0), g('mirepriest', 3, 2.0, 1), g('bogshade', 7, 0.75, 3), g('mirefang', 16, 0.42, 4)]),
      w([g('mirefang', 18, 0.4, 0), g('bogwarden', 4, 1.9, 2), g('bogshade', 8, 0.7, 4), g('bomber', 8, 0.7, 8), g('mirepriest', 2, 2.0, 10)]),
      w([g('bogwarden', 4, 1.8, 0), g('mirepriest', 3, 1.9, 1), g('bogshade', 10, 0.62, 3), g('mirefang', 20, 0.36, 4), g('bomber', 8, 0.66, 9)], { hint: '泽野的潮水：守旗人、祭司、潜影与獠牙一同涌来' }),
    ],
  },
  {
    id: 'l38', index: 37, region: 'mire', name: '回声泥沼', subtitle: '第三十八战 · 雾里的铁',
    desc: '走进沼泽深处，雾里开始传来齿轮咬合的声音。泥水尽头，一队队发条卫兵正把腐烂的战旗插进烂泥；它们胸口没有心跳，只有一簇被强行按进黄铜里的火。',
    story: [
      { text: '齿轮声从雾的深处传来，咔哒、咔哒，像有谁在给整片沼泽上发条。' },
      { who: '塞拉', text: '这不是泽野自己的东西。发条、黄铜、符文护盾……像是什么熔炉里倒出来的残骸，被沼泽的回声重新拼了起来。' },
      { who: '莉薇娅', text: '它们胸口那点光是活的。不是火，是火被拆成了零件。' },
      { who: '亚瑟', text: '那就把零件一件件拆回去。' },
    ],
    theme: 'swamp', map: MAPS.m38, startGold: 1120, lives: 20, prepTime: 20, rewardBase: 94, rewardStep: 12, rewardGold: 820,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '发条卫兵与余烬领主带着符文护盾（先破盾才能伤到本体，余烬领主的护盾还会缓慢恢复），用高攻速与法师塔集中削盾；爆破工虫死后会分裂成两只爆裂余烬，留好范围火力。',
    waves: [
      w([g('bogwarden', 2, 2.4, 0), g('bogshade', 4, 1.0, 2), g('mirefang', 12, 0.52, 1)]),
      w([g('clockwork', 3, 2.0, 0), g('mirefang', 10, 0.56, 2), g('bogshade', 3, 1.0, 5)]),
      w([g('furnaceknight', 1, 1, 1), g('clockwork', 3, 2.0, 0), g('bogwarden', 2, 2.4, 3), g('bogshade', 4, 1.0, 6)]),
      w([g('mirepriest', 2, 2.2, 0), g('furnaceknight', 2, 2.8, 2), g('clockwork', 3, 1.9, 1), g('mirefang', 12, 0.5, 4)]),
      w([g('bogshade', 6, 0.85, 0), g('clockwork', 4, 1.8, 2), g('bomber', 8, 0.75, 5), g('bogwarden', 2, 2.4, 8)]),
      w([g('cinderlord', 1, 1, 2), g('furnaceknight', 2, 2.8, 0), g('clockwork', 3, 1.9, 4), g('mirepriest', 2, 2.2, 6)]),
      w([g('bogwarden', 3, 2.2, 0), g('bogshade', 7, 0.8, 2), g('clockwork', 4, 1.8, 4), g('mirefang', 16, 0.44, 6)]),
      w([g('cinderlord', 2, 2.4, 0), g('furnaceknight', 2, 2.8, 2), g('bogshade', 6, 0.85, 5), g('bomber', 9, 0.7, 8)]),
      w([g('bogwarden', 4, 2.0, 0), g('mirepriest', 3, 2.0, 1), g('clockwork', 5, 1.7, 3), g('bogshade', 8, 0.75, 6)]),
      w([g('cinderlord', 2, 2.2, 0), g('furnaceknight', 3, 2.6, 2), g('mirepriest', 2, 2.0, 4), g('bogshade', 8, 0.72, 6), g('mirefang', 16, 0.42, 8)]),
      w([g('bogwarden', 4, 1.9, 0), g('mirepriest', 3, 1.9, 1), g('cinderlord', 2, 2.2, 3), g('furnaceknight', 3, 2.6, 4), g('bogshade', 10, 0.65, 6), g('bomber', 10, 0.62, 9)], { hint: '雾里的铁流：双层护盾与守旗光环叠在一起，先破盾、再清旗' }),
    ],
  },
  {
    id: 'l39', index: 38, region: 'mire', name: '回声之喉', subtitle: '第三十九战 · 余烬之外',
    desc: '沼泽的尽头是一道向下张开的裂谷，泥水倒流进谷底，无数个声音从那里一起呼出白雾——回响之喉·墨迦。它不是一个人，也不是一头兽，是成千上万个没走出泽野的人叠在一起的那一口气。',
    story: [
      { text: '泥水在这里倒流。雾从谷底涌上来，带着千万个人同时开口的重量。' },
      { who: '墨迦', text: '……听……见……了……吗……' },
      { who: '卡珊', text: '它在说话。不——是他们在说话。那些被泽野吞掉的人，都还在里面。' },
      { who: '莉薇娅', text: '它不是要把我们拖下去。它只是想让外面的人，听一听。' },
      { who: '亚瑟', text: '那就听。听完，再告诉他们：火已经点起来了，不用再喊了。' },
    ],
    theme: 'swamp', map: MAPS.m39, startGold: 1320, lives: 20, prepTime: 20, rewardBase: 98, rewardStep: 12, rewardGold: 980,
    hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 },
    tip: '墨迦带 2500 点符文护盾，会震地眩晕防线并召唤会隐身的雾沼潜影。两路敌人都会汇入东侧出口：用兵营与圣火援军顶住前线，把陨星审判与真实伤害技能留给破盾后的爆发。',
    waves: [
      w([g('bogshade', 5, 0.9, 0), g('mirefang', 12, 0.52, 2)]),
      w([g('clockwork', 3, 1.9, 0), g('bogshade', 5, 0.9, 3), g('mirefang', 10, 0.54, 5)]),
      w([g('bogwarden', 3, 2.2, 0), g('mirepriest', 2, 2.2, 1), g('bogshade', 5, 0.9, 3), g('bomber', 8, 0.75, 6)]),
      w([g('furnaceknight', 2, 2.8, 1), g('cinderlord', 1, 1, 3), g('clockwork', 2, 1.9, 0), g('bogshade', 4, 0.95, 5)]),
      w([g('bogwarden', 3, 2.0, 0), g('bogshade', 6, 0.82, 2), g('mirepriest', 2, 2.0, 4), g('mirefang', 14, 0.46, 3)]),
      w([g('cinderlord', 2, 2.4, 0), g('furnaceknight', 2, 2.7, 2), g('clockwork', 3, 1.8, 4), g('bomber', 10, 0.64, 7)]),
      w([g('bogwarden', 4, 1.9, 0), g('mirepriest', 3, 1.9, 1), g('bogshade', 8, 0.75, 3), g('clockwork', 4, 1.7, 5)]),
      w([g('furnaceknight', 3, 2.5, 0), g('cinderlord', 2, 2.2, 2), g('bogshade', 6, 0.8, 5), g('mirefang', 16, 0.42, 7)]),
      w([g('bogwarden', 4, 1.8, 0), g('mirepriest', 3, 1.9, 1), g('bogshade', 9, 0.68, 3), g('bomber', 10, 0.6, 6), g('clockwork', 4, 1.7, 8)]),
      w([g('cinderlord', 2, 2.2, 0), g('furnaceknight', 3, 2.4, 2), g('bogwarden', 3, 1.9, 4), g('mirepriest', 2, 2.0, 5), g('bogshade', 8, 0.7, 6)], { hint: '裂谷的呼吸越来越重——墨迦快要醒了' }),
      w([g('boss13', 1, 1, 2.5, 0, 0.5), g('bogshade', 6, 0.8, 4), g('mirefang', 14, 0.44, 6), g('bogwarden', 2, 2.0, 8)], { boss: true, hint: '回响之喉的投影：只有本体一半的力量' }),
      w([g('boss13', 1, 1, 2.5, 0), g('bogshade', 8, 0.72, 4), g('bogwarden', 3, 2.0, 6), g('mirepriest', 2, 2.0, 8), g('cinderlord', 1, 1, 10)], { boss: true, hint: '终局：回响之喉·墨迦 · 护甲 14 / 魔抗 50% · 2500 符文护盾，半血狂暴' }),
    ],
  },
];

// Act XIII tuning (V2.1): 余烬泽野的波次血量倍率（首领数值在 enemies.ts 直接调）
const BEYOND_HP: Record<string, number> = { l37: 0.95, l38: 0.9, l39: 0.78 };

// Act VII–XII tuning (V1.5): 远火篇的波次血量倍率（首领数值在 ENEMIES.ts 直接调）
const FAR_HP: Record<string, number> = {
  l19: 1.15, l20: 1.15, l21: 1.0,
  l22: 1.12, l23: 1.0, l24: 1.12,
  l25: 1.15, l26: 1.05, l27: 1.06,
  l28: 1.18, l29: 1.1, l30: 0.95,
  l31: 0.9, l32: 0.85, l33: 0.86,
  l34: 0.85, l35: 0.96, l36: 0.78,
};
const NEW_BOSSES = new Set(['boss7', 'boss8', 'boss9', 'boss10', 'boss11', 'boss12', 'boss13']);

// Act IV tuning: the dragonpeak garrison is battle-hardened (wave HP scales up per level;
// the final elder dragon is tuned directly in ENEMIES). Keeps normal winnable with an 8-tower
// mixed defence + skills while punishing skill-less or zero-meta hard runs.
const DRAGONPEAK_HP: Record<string, number> = { l10: 1.4, l11: 1.35, l12: 1.05 };
// Act V / VI tuning: the capital garrison and the shadows of the long night are
// tuned as a block (bosses are tuned directly in ENEMIES.ts).
const LATE_HP: Record<string, number> = { l13: 1.7, l14: 1.3, l15: 1.4, l16: 1.15, l17: 0.85, l18: 1.0 };
for (const l of LEVELS) {
  const m = DRAGONPEAK_HP[l.id] ?? LATE_HP[l.id] ?? FAR_HP[l.id] ?? BEYOND_HP[l.id];
  if (!m) continue;
  for (const wv of l.waves) for (const grp of wv.groups) {
    if (grp.type === 'boss4' || grp.type === 'boss5' || grp.type === 'boss6' || NEW_BOSSES.has(grp.type)) continue;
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
    // ---- V1.5 far lands ----------------------------------------------------
    case 'tide':
      return waveIdx % 2 === 0
        ? [g('siren', 1 + Math.floor(k / 2), 1.3, 2.5, 1 - p)]
        : [g('drowned', 1 + Math.floor(k / 2), 1.0, 2.5, p)];
    case 'dune':
      return waveIdx % 2 === 0
        ? [g('scorpion', 1 + k, 0.65, 2.5, 1 - p)]
        : [g('sandguard', 1 + Math.floor(k / 2), 1.0, 2.5, p)];
    case 'glacier':
      return waveIdx % 2 === 0
        ? [g('frostshade', 1 + k, 0.45, 2.5, 1 - p)]
        : [g('icehusk', 1 + Math.floor(k / 2), 1.1, 2.5, p)];
    case 'crystal':
      return waveIdx % 2 === 0
        ? [g('shardling', 3 + k, 0.34, 2.5, 1 - p)]
        : [g('gemeye', 1 + Math.floor(k / 2), 1.3, 2.5, p)];
    case 'sky':
      return waveIdx % 2 === 0
        ? [g('harpy', 1 + k, 0.5, 2.5, 1 - p)]
        : [g('cloudknight', 1 + Math.floor(k / 2), 1.15, 2.5, p)];
    case 'astral':
      return waveIdx % 2 === 0
        ? [g('starling', 2 + k, 0.35, 2.5, 1 - p)]
        : [g('voidpriest', 1, 1.2, 2.5, p)];
    case 'mire':
      return waveIdx % 2 === 0
        ? [g('bogshade', 1 + Math.floor(k / 2), 0.8, 2.5, 1 - p)]
        : [g('bomber', 1 + k, 0.7, 2.5, p)];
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

export const REGION_ORDER: RegionId[] = ['verdant', 'frostforge', 'ember', 'dragonpeak', 'crown', 'longnight', 'tide', 'dune', 'glacier', 'crystal', 'sky', 'astral', 'mire'];
export function levelsOfRegion(region: RegionId): LevelDef[] {
  return LEVELS.filter((l) => l.region === region);
}
