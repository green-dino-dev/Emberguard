import type { EnemyDef } from '../core/types';

// ---------------------------------------------------------------------------
// 13 regular enemies + 3 bosses = 16 entries
// ---------------------------------------------------------------------------
export const ENEMIES: EnemyDef[] = [
  {
    id: 'goblin', name: '哥布林', title: '荒野喽啰', family: 'goblin',
    desc: '成群结队的绿皮小怪，个体弱小却数量惊人。',
    lore: '烬火王庭崩塌之后，散居荒野的哥布林最先嗅到了王国的虚弱。它们扛着锈迹斑斑的短刀，像蝗虫一样涌向村庄。',
    hint: '用弓箭塔或火炮塔清理大量哥布林；它们会很快被任何拦截部队缠住。',
    hp: 60, speed: 62, armor: 0, mr: 0, dmg: 6, attackInterval: 1.1, gold: 6, region: 'verdant',
  },
  {
    id: 'wolfrider', name: '狼骑兵', title: '霜原奔袭者', family: 'beast',
    desc: '骑着荒原巨狼的轻骑，速度极快，最容易突破防线。',
    lore: '北境的狼群被黑暗驯服，成为游荡骑兵的坐骑。它们来去如风，专挑防线最薄弱的地方撕开缺口。',
    hint: '速度极快，极易漏怪。在弯道处布置冰冻以外的控制与高爆发，或提前用兵营拦截。',
    hp: 105, speed: 88, armor: 1, mr: 0, dmg: 10, attackInterval: 0.95, gold: 11, region: 'verdant',
  },
  {
    id: 'orc', name: '兽人掠夺者', title: '部落主力', family: 'orc',
    desc: '手持重斧的兽人战士，攻守均衡的部落中坚。',
    lore: '被放逐的兽人部落与暗影缔结契约，重新拿起战斧。他们强壮、固执，一旦咬住防线就不会松口。',
    hint: '常规近战单位。弓箭塔与火法师都能有效处理，兵营可以稳稳顶住他们。',
    hp: 190, speed: 48, armor: 2, mr: 0, dmg: 12, attackInterval: 1.2, gold: 12, region: 'verdant',
  },
  {
    id: 'shaman', name: '荒野萨满', title: '远程施法者', family: 'shaman',
    desc: '在远处投掷暗影火球的萨满，会停下脚步攻击士兵与英雄。',
    lore: '萨满们从陨落王庭的灰烬里窃取残存的咒火，将其扭曲为灼人的暗影。他们从不冲锋，只在后方低语诅咒。',
    hint: '会远程攻击士兵与英雄，且魔法抗性较高。用物理弓手或火炮尽快解决。',
    hp: 180, speed: 46, armor: 0, mr: 0.45, dmg: 8, attackInterval: 1.3, gold: 18, region: 'verdant',
    ranged: { range: 78, dmg: 14, interval: 1.6, projSpeed: 210, dmgType: 'magic' },
  },
  {
    id: 'healer', name: '雾苔祭司', title: '战地治疗者', family: 'healer',
    desc: '为周围友军持续恢复生命的祭司，是持久战的噩梦。',
    lore: '生活在古林深处的苔藓信徒，能将潮湿的生命之力注入同伴体内。只要祭司还活着，倒下的人就会再次站起来。',
    hint: '治疗范围内最多 3 名友军。优先集火击杀，不要让治疗把战斗拖入消耗。',
    hp: 240, speed: 44, armor: 1, mr: 0.35, dmg: 8, attackInterval: 1.4, gold: 22, region: 'verdant',
    heal: { amount: 26, radius: 72, interval: 2.2, maxTargets: 3 },
  },
  {
    id: 'ogre', name: '食人魔', title: '重锤巨怪', family: 'ogre',
    desc: '缓慢而庞大的巨怪，生命极高，重锤能砸碎普通士兵。',
    lore: '食人魔的智商只够听懂“砸”这个字。但一头被激怒的食人魔足以撕开一整条防线，连大地都为之震颤。',
    hint: '高生命高伤害。需要兵营拖住，后方布置法师塔或升级后的弓箭塔持续输出。',
    hp: 680, speed: 32, armor: 4, mr: 0, dmg: 30, attackInterval: 1.7, gold: 35, region: 'verdant', scale: 1.25,
  },
  {
    id: 'orc_armored', name: '铁甲兽人', title: '重装步兵', family: 'orc',
    desc: '披挂厚重重甲的兽人，物理攻击对它收效甚微。',
    lore: '霜铁要塞的熔炉日夜不息，黑铁被锻造成厚重的板甲。这些重装兽人是督军最忠诚的先锋。',
    hint: '护甲 8 使其几乎免疫低级物理攻击，请使用法师塔或破甲后的高伤物理塔。',
    hp: 420, speed: 40, armor: 8, mr: 0.1, dmg: 20, attackInterval: 1.35, gold: 24, region: 'frostforge',
  },
  {
    id: 'axethrower', name: '掷斧手', title: '霜原猎手', family: 'axe',
    desc: '在远处投掷飞斧的猎手，攻击不低且射程比萨满更远。',
    lore: '它们曾是雪原上的猎人，如今为霜铁督军效力。飞斧在寒风中呼啸，专挑士兵与英雄下手。',
    hint: '远程物理攻击，会被高护甲的圣殿骑士克制。尽快用炮火覆盖。',
    hp: 210, speed: 52, armor: 1, mr: 0, dmg: 10, attackInterval: 1.2, gold: 17, region: 'frostforge',
    ranged: { range: 86, dmg: 16, interval: 1.5, projSpeed: 240, dmgType: 'physical' },
  },
  {
    id: 'bat', name: '暗夜蝠', title: '飞行掠食者', family: 'bat',
    desc: '成群飞行的吸血蝠群，无视地面阻拦，直扑守备之火。',
    lore: '王庭的阴影里孕育出嗜血的蝠群。它们越过城墙与拒马，尖啸着掠过士兵的头顶。',
    hint: '飞行单位无法被士兵或英雄阻挡，炮火炮也不能命中。请准备弓箭塔与法师塔。',
    hp: 70, speed: 76, armor: 0, mr: 0.2, dmg: 7, attackInterval: 1.0, gold: 9, flying: true, region: 'frostforge',
  },
  {
    id: 'golem', name: '符文石魔', title: '远古构装体', family: 'golem',
    desc: '被符文驱动的巨大石魔，护甲极高、魔抗不俗，移动缓慢。',
    lore: '霜铁要塞的工匠在矿脉深处挖出了古代石魔，并用符文将其唤醒。它们每一步都令地面颤抖。',
    hint: '双抗极高。使用真实伤害技能、英雄圣焰斩，或依靠兵营与专精塔的持续输出将其磨平。',
    hp: 1120, speed: 26, armor: 16, mr: 0.25, dmg: 42, attackInterval: 2.0, gold: 55, region: 'frostforge', scale: 1.35,
  },
  {
    id: 'skeleton', name: '骸骨卫士', title: '不灭残兵', family: 'skeleton',
    desc: '被灰烬复生的骸骨战士，数量众多而且从不畏惧。',
    lore: '王庭陷落那夜，所有战死的卫兵都没有真正离开。灰烬君王将他们从长眠中唤起，继续履行早已破碎的誓言。',
    hint: '单个不强，但数量庞大且攻速快。火炮塔的范围伤害对它们非常有效。',
    hp: 130, speed: 56, armor: 3, mr: 0, dmg: 9, attackInterval: 1.15, gold: 8, region: 'ember',
  },
  {
    id: 'cultist', name: '余烬狂徒', title: '狂热刺客', family: 'cultist',
    desc: '速度极快、伤害极高的狂信徒，会疯狂撕咬拦截他们的士兵。',
    lore: '他们崇拜灰烬中的低语，用烙铁在皮肤上刻下符文。疼痛对他们毫无意义，只有撕开防线才能带来狂喜。',
    hint: '攻击很高但生命偏低。不要只靠未升级的民兵硬挡，用高爆发在他们接触前削减数量。',
    hp: 170, speed: 92, armor: 0, mr: 0.25, dmg: 22, attackInterval: 1.3, gold: 14, region: 'ember',
  },
  {
    id: 'drake', name: '幼焰龙', title: '飞行精英', family: 'drake',
    desc: '翱翔战场的幼龙，会喷吐灼热吐息远程攻击士兵与英雄。',
    lore: '灰烬君王在火山深处孵化了自己的血脉。尚为幼体的它们已足够可怕，吐息能融化钢铁与勇气。',
    hint: '飞行、高生命、魔法吐息。需要大量弓箭塔与法师塔，兵营对它无能为力。',
    hp: 380, speed: 50, armor: 3, mr: 0.3, dmg: 22, attackInterval: 1.4, gold: 30, region: 'ember', flying: true, scale: 1.2,
    ranged: { range: 82, dmg: 18, interval: 2.0, projSpeed: 250, dmgType: 'magic' },
  },
  {
    id: 'boss1', name: '巨魔王·格鲁姆', title: '翠绿边境的灾祸', family: 'boss1',
    desc: '食人魔一族的暴君，会震地重砸并不断召唤哥布林。',
    lore: '格鲁姆用一根从城门上拆下的撞木打穿了三个村庄。它从不单独出现——哥布林群永远簇拥在它脚边。',
    hint: 'Boss：周期性震晕周围士兵与英雄，并召唤哥布林。用圣焰斩与陨星审判压低血线。',
    hp: 3800, speed: 28, armor: 6, mr: 0.1, dmg: 55, attackInterval: 1.8, gold: 150, livesCost: 3, region: 'verdant', boss: true, scale: 1.8,
    slam: { radius: 58, dmg: 40, interval: 7, stun: 1.8, firstDelay: 5 },
    summon: { type: 'goblin', count: 2, interval: 9, firstDelay: 4, maxTotal: 10 },
    enrage: true,
  },
  {
    id: 'boss2', name: '霜铁督军·瓦尔加', title: '黑铁王座的守门人', family: 'boss2',
    desc: '身披符文重甲的兽人督军，护甲极高，会召唤铁甲兽人与震地打击。',
    lore: '瓦尔加曾是人类王国的骑士团长，直到霜铁腐蚀了他的铠甲与心智。如今他挥动冰封巨戟，为灰烬君王看守北境门户。',
    hint: 'Boss：护甲 14 且魔抗 30%。法师塔与灼烧是主力，兵营圣殿骑士能有效拖住它的脚步。',
    hp: 6400, speed: 30, armor: 14, mr: 0.3, dmg: 75, attackInterval: 1.6, gold: 220, livesCost: 3, region: 'frostforge', boss: true, scale: 1.85,
    slam: { radius: 64, dmg: 55, interval: 7.5, stun: 2.0, firstDelay: 5 },
    summon: { type: 'orc_armored', count: 1, interval: 10, firstDelay: 6, maxTotal: 6 },
    enrage: true,
  },
  {
    id: 'boss3', name: '灰烬君王·莫尔葛', title: '王庭的最后暴君', family: 'boss3',
    desc: '堕落王国的末代君主，双抗极高，会召唤狂徒并以灰烬震爆碾碎防线。',
    lore: '莫尔葛为了追求不朽，将整个王庭献祭给了灰烬中的古神。他如愿以偿地活了下来——以火焰与骸骨的形式。只要守备之火仍在燃烧，他的统治就尚未终结。',
    hint: '最终 Boss：第三阶段会狂暴。保留陨星审判与圣焰斩用于它的攻势，兵营与专精塔缺一不可。',
    hp: 15000, speed: 30, armor: 12, mr: 0.45, dmg: 100, attackInterval: 1.5, gold: 400, livesCost: 5, region: 'ember', boss: true, scale: 2.0,
    slam: { radius: 72, dmg: 80, interval: 6.5, stun: 2.2, firstDelay: 5 },
    summon: { type: 'cultist', count: 2, interval: 8, firstDelay: 4, maxTotal: 14 },
    enrage: true,
  },
  {
    id: 'boss4', name: '烬翼古龙·伊格尼斯', title: '龙脊之巅的太古之影', family: 'boss4',
    desc: '盘踞龙脊之巅的太古巨龙，双抗极高，会以龙息震爆灼烧防线并召唤幼焰龙助战。',
    lore: '传说王国建立之前，伊格尼斯便已沉睡在云端的龙脊之上。莫尔葛的王庭火种，不过是借自它的一场噩梦。当灰烬君王倒下，被惊醒的古龙展开了燃烧的双翼——它要收回借出的每一簇火。',
    hint: '终局 Boss：护甲与魔抗都很高，还会召唤幼焰龙。用圣殿骑士拖住它的脚步，把陨星审判留给幼焰龙群，再以圣焰斩压低古龙血线。',
    hp: 29000, speed: 24, armor: 16, mr: 0.5, dmg: 140, attackInterval: 1.5, gold: 600, livesCost: 5, region: 'dragonpeak', boss: true, scale: 2.1,
    slam: { radius: 80, dmg: 100, interval: 6.2, stun: 2.4, firstDelay: 5 },
    summon: { type: 'drake', count: 1, interval: 9, firstDelay: 5, maxTotal: 8 },
    enrage: true,
  },
];

export const ENEMY_MAP: Record<string, EnemyDef> = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

export const REGULAR_ENEMIES = ENEMIES.filter((e) => !e.boss);
export const BOSS_ENEMIES = ENEMIES.filter((e) => e.boss);
