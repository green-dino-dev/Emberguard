import type { Difficulty, LevelDef, RegionId, SpawnGroup, WaveDef } from '../core/types';
import { MAPS } from './maps';
import { ENEMY_MAP } from './enemies';

/** compact spawn-group builder */
const g = (type: string, count: number, interval: number, delay = 0, path = 0, hpMult?: number): SpawnGroup => ({
  type, count, interval, delay, path, ...(hpMult ? { hpMult } : {}),
});

const w = (groups: SpawnGroup[], extra?: Partial<WaveDef>): WaveDef => ({ groups, ...extra });

// ---------------------------------------------------------------------------
// 12 levels — each with an independent wave script (10–15 waves)
// Pacing guideline: wave HP grows ~800 → ~10000 across a level; boss waves
// sit on top of a full wave. Hard mode adds extra squads + multipliers.
// ---------------------------------------------------------------------------
export const LEVELS: LevelDef[] = [
  // ======================================================== ACT I · 翠绿边境
  {
    id: 'l1', index: 0, region: 'verdant', name: '绿野村口', subtitle: '第一战 · 火种初燃',
    desc: '哥布林斥候正沿着村口的老路逼近。守住风车下的岔路，让村民有机会撤入城堡。',
    story: ['老执火人说：王国的火种只剩最后一簇，藏在烬火王庭的废墟之下。', '亚瑟：那就让它烧下去。把剑给我——从这座村口开始，我们一寸一寸把王国夺回来。'],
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
    story: ['莫尔葛：又一个举着火把的孩子。你以为熄灭火种的是我，还是那些先我一步背叛王国的人？', '亚瑟：火种不是谁赐予的——是我们自己点燃的。今天，我来把它带回人间。'],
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
    story: ['灰烬君王倒下的那一刻，一道火柱从北方的云层里冲天而起。', '老执火人：不是我们在守着火种，是它在守着我们……王庭的火，原本是借来的。', '亚瑟：那就去问问那团火的旧主人，他愿不愿意再借我们一个黎明。'],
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
    story: ['祭坛的石板上刻着古老的盟约：「以火借火，以血偿血」。', '老执火人：当年初代国王就是在这里向古龙借来了第一簇火。', '亚瑟：那这笔债，该由我来还——不是用整个王国。'],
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
    story: ['伊格尼斯：小小的人类，你手里的火，是我很久以前借出去的一粒火星。', '亚瑟：那你借出去的，已经成了千万人心里烧不灭的火。今天，我来替他们还给你——用剑。', '老执火人：去吧，孩子。无论结局如何，从今往后，王国的火由我们自己点燃。'],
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
];

// Act IV tuning: the dragonpeak garrison is battle-hardened (wave HP scales up per level;
// the final elder dragon is tuned directly in ENEMIES). Keeps normal winnable with an 8-tower
// mixed defence + skills while punishing skill-less or zero-meta hard runs.
const DRAGONPEAK_HP: Record<string, number> = { l10: 1.4, l11: 1.35, l12: 1.05 };
for (const l of LEVELS) {
  const m = DRAGONPEAK_HP[l.id];
  if (!m) continue;
  for (const wv of l.waves) for (const grp of wv.groups) {
    if (grp.type === 'boss4') continue;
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

export const REGION_ORDER: RegionId[] = ['verdant', 'frostforge', 'ember', 'dragonpeak'];
export function levelsOfRegion(region: RegionId): LevelDef[] {
  return LEVELS.filter((l) => l.region === region);
}
