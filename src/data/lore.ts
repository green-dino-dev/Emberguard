import type { LevelDef, LoreEntry, RegionId, SaveData } from '../core/types';
import { LEVELS } from './waves';
import { isHeroUnlocked } from './heroes';

// ---------------------------------------------------------------------------
// The Ember Codex — 30 collectible lore entries across four sections.
// Entries unlock automatically from campaign progress; the World Book shows
// what is still missing (and how to find it) so exploration has a payoff.
// ---------------------------------------------------------------------------
const cleared = (s: SaveData, levelId: string): boolean => !!s.levels[levelId]?.normal?.cleared;
const anyCleared = (s: SaveData, region: RegionId): boolean =>
  LEVELS.some((l: LevelDef) => l.region === region && s.levels[l.id]?.normal?.cleared);
const regionCleared = (s: SaveData, region: RegionId): boolean => {
  const list = LEVELS.filter((l) => l.region === region);
  return list.length > 0 && list.every((l) => s.levels[l.id]?.normal?.cleared);
};

export const LORE: LoreEntry[] = [
  // ------------------------------------------------------------- 章节 (6) --
  {
    id: 'ch_verdant', cat: 'chapter', title: '第一章 · 麦浪与狼烟', subtitle: '翠绿边境',
    how: '通关「绿野村口」',
    text: '王庭陷落后的第三年，哥布林与狼骑兵出现在王国最南端的麦田里。老执火人带着最后一簇火种找到守在村口的亚瑟——那是王国仅剩的、还未被灰烬吞没的地方。\n\n在这里，亚瑟第一次听说「守誓骑士团」这个名字，也第一次决定：不再后退。',
    unlocked: (s) => cleared(s, 'l1'),
  },
  {
    id: 'ch_frostforge', cat: 'chapter', title: '第二章 · 黑铁与寒霜', subtitle: '霜铁要塞',
    how: '通关「霜风隘口」',
    text: '北境的黑铁堡垒本是王国抵御霜原的屏障。如今熔炉仍在燃烧，炉前却站着铁甲兽人与霜铁督军瓦尔加。\n\n老执火人告诉亚瑟：瓦尔加曾经是王国的骑士团长，是圣座的一纸密令把他和他的军团送进了北境的雪里。那是亚瑟第一次听见「圣座」这个词，语气里带着刺。',
    unlocked: (s) => cleared(s, 'l4'),
  },
  {
    id: 'ch_ember', cat: 'chapter', title: '第三章 · 灰烬与王座', subtitle: '烬火王庭',
    how: '通关「灰烬荒原」',
    text: '王庭只剩灰烬。三年前那场烧了七天七夜的大火，把王宫、钟楼与半个王都一起化作了焦土。灰烬君王莫尔葛盘踞在王座之上，把战死的卫兵从长眠里唤起。\n\n亚瑟一路杀向王座。莫尔葛临倒下前说的那句话，像一根刺扎进他心里：「你以为熄灭火种的是我，还是那些先我一步背叛王国的人？」',
    unlocked: (s) => cleared(s, 'l7'),
  },
  {
    id: 'ch_dragonpeak', cat: 'chapter', title: '第四章 · 龙焰与黎明', subtitle: '龙脊天险',
    how: '通关「雷鸣隘口」',
    text: '莫尔葛倒下时，一道火柱从北方云层里冲天而起。老执火人终于说出那个藏了三年的秘密：王庭的火，是初代国王向古龙借来的。\n\n越过风暴、祭坛与山巅，亚瑟见到了烬翼古龙伊格尼斯。古龙没有立刻喷火——它只是问：「你们人类，打算拿借来的火做什么？」',
    unlocked: (s) => cleared(s, 'l10'),
  },
  {
    id: 'ch_crown', cat: 'chapter', title: '第五章 · 王冠与阴谋', subtitle: '白金王都',
    how: '通关「白垩长桥」',
    text: '带着古龙交还的逆鳞回到王都，亚瑟等来的却是紧闭的城门。无冕主教瓦尔莫宣布他弑龙叛国，白袍军接管了整座王都，国王艾德蒙被「保护」在白垩塔顶。\n\n长桥、大教堂、王座之间——亚瑟一层层杀进去，才发现自己面对的不是一支叛军，而是一场写了二十年的阴谋。',
    unlocked: (s) => cleared(s, 'l13'),
  },
  {
    id: 'ch_longnight', cat: 'chapter', title: '第六章 · 熄火长夜', subtitle: '熄火长夜',
    how: '通关「熄火之阵」',
    text: '瓦尔莫倒下时，熄火之阵已经启动。整座王都的火被抽离灯火、炉膛与人心，汇成一道逆流的柱，涌向悬浮在夜空中央的初火之座。\n\n永夜之影诺克斯在黑暗里睁开了眼。要熄灭长夜，就得有人先把自己点着。',
    unlocked: (s) => cleared(s, 'l16'),
  },

  // ------------------------------------------------------------- 世界 (8) --
  {
    id: 'w_firstflame', cat: 'world', title: '初火', subtitle: '世界的第一缕光',
    how: '初始掌握',
    text: '传说世界尚未有名字的时候，只有一团无名的火在黑暗里安静地燃烧。它不取暖，也不照明，只是存在着。\n\n后来，古龙从它那里衔走了一粒火星，人类又从古龙那里借来了一簇火。初火从不说话，它只是等——等借出去的火，有一天自己回来。',
    unlocked: () => true,
  },
  {
    id: 'w_emberguard', cat: 'world', title: '守备之火', subtitle: '王国的命脉',
    how: '通关「风车农庄」',
    text: '王国的每一座城、每一个村庄，都有一盏以「守备之火」为名的灯。它不灭，城便不亡；它熄灭，便会有灰烬从北方漫来。\n\n只有王都的白垩塔里那盏真正被称做「守备之火」的母火，才是所有灯火的源头——它藏在王座之下，已经烧了三百年。',
    unlocked: (s) => cleared(s, 'l2'),
  },
  {
    id: 'w_pact', cat: 'world', title: '以火借火，以血偿血', subtitle: '初代盟约',
    how: '通关「冰牙谷」',
    text: '王国历元年，初代国王奥瑞恩登上龙脊之巅，向古龙伊格尼斯借火。古龙以龙语立约：「以火借火，以血偿血。」王族世代以守备之火看护这簇借来的火，直到它自己愿意留下，或古龙前来收回。\n\n三百年过去，王族渐渐忘了这是一笔债。他们开始相信，火本来就是王国的东西。',
    unlocked: (s) => cleared(s, 'l6'),
  },
  {
    id: 'w_kingdom', cat: 'world', title: '白垩之地与烬火王庭', subtitle: '王国小史',
    how: '通关「古木哨所」',
    text: '王国旧名「白垩之地」——因为王都的城墙与塔楼都以白垩石砌成，远远望去像落在地上的月光。借来火种之后，人们开始叫它「烬火王庭」。\n\n三年前的那场大火之后，王都被迫迁往灰烬覆盖的旧王庭废墟；而真正的白金王都，一直握在圣座手里。',
    unlocked: (s) => cleared(s, 'l3'),
  },
  {
    id: 'w_emberorder', cat: 'world', title: '守誓骑士团', subtitle: '只对火起誓的人',
    how: '通关「铁砧关」',
    text: '守誓骑士团是王国唯一不向王冠下跪的骑士团。他们的誓言只有一句：「守住火，不问王座。」也正因如此，历代国王既依赖他们，又忌惮他们。\n\n二十年前，骑士团一夜之间被定为叛党。最后一位受膏骑士的名字，叫亚瑟。',
    unlocked: (s) => cleared(s, 'l5'),
  },
  {
    id: 'w_whitecrown', cat: 'world', title: '白袍圣座', subtitle: '无冠的教会',
    how: '通关「熔岩王座」',
    text: '圣座是初代盟约的守约祭司传下来的教会，本该监督王族履行盟约。可当王室不再守约、国王又年幼时，教会的权柄便一点点长到了王座之上。\n\n白袍圣座没有王冠，却握有加冕与废黜的经文。现任最高主教瓦尔莫，已经摄政了整整二十年。',
    unlocked: (s) => cleared(s, 'l8'),
  },
  {
    id: 'w_dragonpeaks', cat: 'world', title: '龙脊天险', subtitle: '云端之上的禁地',
    how: '通关「风暴祭坛」',
    text: '龙脊天险是王国北境之外的一道云上山脊——雷鸣隘口、风暴祭坛、龙脊之巅，三处旧日朝圣的遗迹连着一条路。\n\n山脊上终年风暴，只有古龙的逆鳞能平息云中的雷。三百年来，没有人走到过山巅；走到的人，也没有回来过。',
    unlocked: (s) => cleared(s, 'l11'),
  },
  {
    id: 'w_longnight', cat: 'world', title: '熄火之夜', subtitle: '被写下的预言',
    how: '通关「圣焰大教堂」',
    text: '圣座的旧经文里有一页从不外传的《熄火篇》：当王国的火被全部归还初火，长夜会降临七日七夜，初火的影子将起身行走人间。\n\n经文没有写的是——第七夜之后，若还有人手中有火，那火便再也无需向任何神、任何人借。',
    unlocked: (s) => cleared(s, 'l14'),
  },

  // ------------------------------------------------------------- 人物 (8) --
  {
    id: 'f_arthur', cat: 'figure', title: '亚瑟 · 烬火骑士', subtitle: '最后的守誓者',
    how: '初始掌握',
    text: '守誓骑士团最后的受膏骑士。他话不多，习惯把剑立在身边，先听完别人说话。他的父亲是骑士团团长，在二十年前的那场清洗里被处以火刑。\n\n亚瑟自己并不知道全部真相——他只知道，自己必须守住那簇火。',
    unlocked: () => true,
  },
  {
    id: 'f_owen', cat: 'figure', title: '老执火人 · 欧文', subtitle: '抄经人的忏悔',
    how: '通关「灰烬荒原」',
    text: '一个背驼得厉害的老人，提着一盏从不熄灭的旧灯笼。他自称「老执火人」，可他的手背上印着圣座抄经人特有的墨纹。\n\n他读过所有的经文，也亲手写过其中最坏的一页。如今他跟着亚瑟，像在跟着一场迟来了二十年的赎罪。',
    unlocked: (s) => cleared(s, 'l7'),
  },
  {
    id: 'f_edmund', cat: 'figure', title: '国王艾德蒙四世', subtitle: '被守护的年轻国王',
    how: '通关「王座之间」',
    text: '二十年前，九岁的艾德蒙在先王的棺木前被白袍加冕。他从未真正握过一天权柄，却记得每一个对他好过的名字。\n\n当熄火之夜来临，他说的第一句话不是「救寡人」，而是「别让火熄在我们自己手里」。',
    unlocked: (s) => cleared(s, 'l15'),
  },
  {
    id: 'f_mohr', cat: 'figure', title: '莫尔葛 · 灰烬君王', subtitle: '被写成暴君的摄政王',
    how: '通关「烬火王庭」',
    text: '先王之弟，王国曾经的摄政王。二十年前，他查出圣座暗中调动北境军团，还查到了那场火刑的真相——然后他成了「叛徒」，被灰烬吞没，被写成一个暴君。\n\n他坐在王座上的三年，也许只是在等一个能听完那句话的人。',
    unlocked: (s) => cleared(s, 'l9'),
  },
  {
    id: 'f_varro', cat: 'figure', title: '瓦尔莫 · 无冕主教', subtitle: '圣座的最高主教',
    how: '通关「王座之间」',
    text: '白金王都的摄政者，白袍圣座的最高主教，一个笑起来很温和的老人。他记得每一个修士的名字，也亲手签发了每一张清洗令。\n\n他不是疯子。他真心相信：只要把火全部还回去，再让初火重新燃烧，他就是唯一有资格站在火前的人。',
    unlocked: (s) => cleared(s, 'l15'),
  },
  {
    id: 'f_ignis', cat: 'figure', title: '伊格尼斯 · 烬翼古龙', subtitle: '火的旧主人',
    how: '通关「龙脊之巅」',
    text: '沉睡在龙脊之巅的太古巨龙。它借出火种，不是出于仁慈，也不是出于算计，只是因为它想看看：把火交给一群寿命短暂、却总爱点灯的生灵，会发生什么。\n\n它看到了贪婪与背叛，也看到了亚瑟。所以它把一枚逆鳞交还人间，像是在说：这一局，算你们赢了一次。',
    unlocked: (s) => cleared(s, 'l12'),
  },
  {
    id: 'f_nox', cat: 'figure', title: '诺克斯 · 永夜之影', subtitle: '初火在人间的倒影',
    how: '通关「观星高塔」',
    text: '初火第一次照见人间时，落在地上的那道影子。它没有恶意，只是太冷了——它想让整个世界都安静下来，回到没有光、也没有灼痛的寂静里。\n\n它和亚瑟很像：一个要把火拿走，一个要把火留下。',
    unlocked: (s) => cleared(s, 'l17'),
  },
  {
    id: 'f_companions', cat: 'figure', title: '同行的灯火', subtitle: '莱拉 · 塞拉 · 莉薇娅',
    how: '招募任意一位新英雄',
    text: '莱拉是翠绿边境的游侠，亚瑟在麦田里替她挡过一支狼骑兵的矛；塞拉是被圣座逐出观星塔的星术士，她比任何人都清楚云层之上有什么；莉薇娅是圣焰大教堂最后的守灯人，在熄火弥撒开始的那天，她抱着最后一盏灯逃了出来。\n\n她们不是亚瑟的随从。她们各自点着自己的那盏火，只是恰好走到了同一条路上。',
    unlocked: (s) => isHeroUnlocked(s, 'lyra') || isHeroUnlocked(s, 'sera') || isHeroUnlocked(s, 'livia'),
  },

  // ------------------------------------------------------------- 秘辛 (8) --
  {
    id: 's_ignisgift', cat: 'secret', title: '逆鳞', subtitle: '古龙交还的东西',
    how: '通关「龙脊之巅」',
    text: '伊格尼斯被击败后，从颈下拔下一枚燃烧的鳞片，放在亚瑟面前。老执火人说，那是「火之凭证」——古龙认可某个守火人时才会给出的信物。\n\n瓦尔莫真正害怕的，从来不是亚瑟的剑，而是这枚逆鳞能唤醒王都里所有被借走的火。',
    unlocked: (s) => cleared(s, 'l12'),
  },
  {
    id: 's_mohr', cat: 'secret', title: '莫尔葛的真相', subtitle: '被烧掉的那页史书',
    how: '通关「烬火王庭」',
    text: '莫尔葛没有背叛任何人。二十年前，他查到圣座私调北境军团、查到守誓骑士团团长被诬陷、查到先王的死并非意外——然后他被冠上叛国之名，连同喝下他血的人一起被推入灰烬。\n\n他成了灰烬君王，却始终没有对王都出手。也许他在等的，从来不是复仇，而是一个能替他把话说完的人。',
    unlocked: (s) => cleared(s, 'l9'),
  },
  {
    id: 's_owen', cat: 'secret', title: '抄经人的忏悔', subtitle: '熄火弥撒的作者',
    how: '通关「圣焰大教堂」',
    text: '三十年前，年轻的抄经人欧文受瓦尔莫之命，誊写并补全了《熄火弥撒》的仪轨。那时他以为那只是一场关于「火归于神」的祷文。\n\n等他明白那些字意味着什么，已经太迟了。他逃出圣座，带着偷出的一簇火种一路向南——直到在村口遇见亚瑟。',
    unlocked: (s) => cleared(s, 'l14'),
  },
  {
    id: 's_purge', cat: 'secret', title: '二十年前的清洗', subtitle: '一个没有留下名字的夜晚',
    how: '通关「白垩长桥」',
    text: '那一年，守誓骑士团被指控「私通北境、图谋弑君」。团长被绑在白垩塔下烧死，骑士团除名，年仅九岁的王子艾德蒙被白袍拥上王座。\n\n签下那份判决书的，正是文笔最好的抄经人；而真正写下令箭的，是当时还在圣座里沉默旁观的瓦尔莫。',
    unlocked: (s) => cleared(s, 'l13'),
  },
  {
    id: 's_arthur', cat: 'secret', title: '守誓者的血脉', subtitle: '亚瑟的父亲',
    how: '通关「王座之间」',
    text: '守誓骑士团团长在火刑架上没有喊冤，只对行刑人说了一句话：「火种还在，别让我的孩子碰它——让他离火远一点，活得久一点。」\n\n瓦尔莫记下了这句话。二十年后，他看见亚瑟举着剑站在王座前，忽然笑出声来：那孩子终究还是举起了火。',
    unlocked: (s) => cleared(s, 'l15'),
  },
  {
    id: 's_ritual', cat: 'secret', title: '熄火之阵', subtitle: '王都地砖下的刻线',
    how: '通关「王座之间」',
    text: '白金王都的每一块地砖下面，都刻着一条浅浅的引火纹。二十年来，瓦尔莫以修葺王都为名，把整座城变成了一座巨大的阵——四角是火坛，中心是王座，阵眼是守备之火。\n\n只要在熄火之夜把王族血脉与整城的火一起献出去，初火就会重新点燃，而执火者将获得永生。',
    unlocked: (s) => cleared(s, 'l15'),
  },
  {
    id: 's_lantern', cat: 'secret', title: '最后一炷香', subtitle: '执火人的灯火',
    how: '通关「熄火之阵」',
    text: '老执火人欧文提了三十年的那盏旧灯笼里，装的不是火种，而是他自己的命。当年他从圣座带出的火种早已交给了亚瑟，余下的岁月，是他向初火借来的。\n\n他算得很清楚：等走到初火之座的那一刻，借来的时间刚好够点完最后一炷香。',
    unlocked: (s) => cleared(s, 'l16'),
  },
  {
    id: 's_dawn', cat: 'secret', title: '星火之约', subtitle: '黎明之后的新约',
    how: '通关「黎明之前」',
    text: '亚瑟没有把火还给初火，也没有把火据为己有。他把火种分进了王都的每一盏灯、每一座炉、每一个还愿意点灯的人手里。\n\n初火没有得到献祭，却得到了它真正想要的东西——被人自己点燃的火。于是长夜退去，天亮了。新约只有一句：火由人点，人为火守。',
    unlocked: (s) => cleared(s, 'l18'),
  },
];

export const LORE_MAP: Record<string, LoreEntry> = Object.fromEntries(LORE.map((e) => [e.id, e]));

export const LORE_CATEGORIES: { id: LoreEntry['cat']; name: string; glyph: string; desc: string }[] = [
  { id: 'chapter', name: '章节', glyph: '卷', desc: '走过六章征途留下的篇章纪事' },
  { id: 'world', name: '世界', glyph: '世', desc: '初火、盟约、王国与圣座' },
  { id: 'figure', name: '人物', glyph: '人', desc: '旅途中相遇或对峙的人' },
  { id: 'secret', name: '秘辛', glyph: '秘', desc: '藏在史书背面、需要亲自走到才能看见的真相' },
];

export function unlockedLore(save: SaveData): LoreEntry[] {
  return LORE.filter((e) => e.unlocked(save));
}
export function loreProgress(save: SaveData, cat?: LoreEntry['cat']): { got: number; total: number } {
  const pool = cat ? LORE.filter((e) => e.cat === cat) : LORE;
  return { got: pool.filter((e) => e.unlocked(save)).length, total: pool.length };
}
export { anyCleared, regionCleared };
