import type { Cutscene, SaveData } from '../core/types';
import { regionCleared } from './lore';

// ---------------------------------------------------------------------------
// Story layer — speakers and chapter-transition cutscenes.
// Each cutscene fires once, the first time its trigger is satisfied, and is
// recorded in `save.seenStory` so it never replays.
//
// Timeline canon (V2.1, after the full story pass):
//   · 300 years ago — King Orin borrowed fire from Ignis; the first Firekeepers
//     lit the twelve Far Fires across twelve lands.
//   · 30 years ago  — the young scribe Owen completed the "Extinguishing Mass".
//   · 20 years ago  — the Oathbound knight order was purged, the nine-year-old
//     Edmund was crowned, Varro became regent; Owen fled south with a seed of fire.
//   · 3 years ago   — the old court at Emberguard burned for seven days and nights;
//     the court moved to the White Chalk Capital, which the White See already held.
//   · Now           — the Long Night (seven days) ends at l18; the six dead Far
//     Fires are relit at l19–l36; beyond the twelfth land lies the Ember Marsh
//     (l37–l39), where the Thirteenth Fire — the fire that belongs to no land —
//     is kindled.
// ---------------------------------------------------------------------------
export interface SpeakerStyle {
  color: string;
  /** short role caption shown beside the name */
  role?: string;
}

export const SPEAKERS: Record<string, SpeakerStyle> = {
  '亚瑟': { color: '#f08a2e', role: '烬火骑士' },
  '老执火人': { color: '#f2c84b', role: '提灯的老人' },
  '欧文': { color: '#f2c84b', role: '抄经人' },
  '莱拉': { color: '#7fd06a', role: '风语游侠' },
  '塞拉': { color: '#9a8cf0', role: '暮星术士' },
  '莉薇娅': { color: '#f4ead8', role: '守灯人' },
  '艾德蒙': { color: '#e6d4a8', role: '国王' },
  '瓦尔莫': { color: '#cfd6ff', role: '无冕主教' },
  '传令官': { color: '#b8b4c8', role: '白袍圣座' },
  '莫尔葛': { color: '#c49ae0', role: '灰烬君王' },
  '伊格尼斯': { color: '#e06a4a', role: '烬翼古龙' },
  '诺克斯': { color: '#8fd0ff', role: '永夜之影' },
  // -------------------------------------------- 第二部 · 远火篇 (V1.5) ----
  '卡珊': { color: '#8fd0ff', role: '星轨引路人' },
  '弥拉': { color: '#3fb6c8', role: '潮歌祭司' },
  '凯尔': { color: '#ffe066', role: '云隼骑手' },
  '阿比索': { color: '#4fb6c8', role: '沉钟领主' },
  '赫普图': { color: '#e0b45a', role: '沙海法老' },
  '凛霜': { color: '#9fd8ff', role: '永冬巨像' },
  '棱光': { color: '#c9a0ff', role: '晶核守卫' },
  '飓霆': { color: '#ffe066', role: '雷云领主' },
  '阿丝特拉': { color: '#d6c8ff', role: '蚀星之母' },
  // -------------------------------------------- 第三部 · 余烬之外 (V2.1) --
  '墨迦': { color: '#b7c76a', role: '回响之喉' },
};

export function speakerColor(who?: string): string {
  if (!who) return '#e8dcc0';
  return SPEAKERS[who]?.color ?? '#e8dcc0';
}
export function speakerRole(who?: string): string | undefined {
  return who ? SPEAKERS[who]?.role : undefined;
}

export interface StoryCutscene extends Cutscene {
  /** fires once when this becomes true (and the id is not yet in seenStory) */
  when: (save: SaveData) => boolean;
}

export const CUTSCENES: StoryCutscene[] = [
  {
    id: 'cs_act2',
    chapter: '第二章',
    title: '霜铁之下',
    subtitle: '通往北境的路',
    when: (s) => regionCleared(s, 'verdant'),
    lines: [
      { text: '麦田里的火把一支支亮起来。绿野的夜风里，终于又有了人声。' },
      { who: '莱拉', text: '村口守住了，可这只是一簇火苗。北边的霜铁要塞还亮着炉火——那是王国最后一支还能打仗的军团。' },
      { who: '老执火人', text: '要塞的炉火三百年没熄过。可如今守在炉前的，是铁甲兽人和他们的督军瓦尔加。' },
      { who: '亚瑟', text: '瓦尔加……我听过这个名字。他还会听王庭的号令吗？' },
      { who: '老执火人', text: '听圣座的。……三年前，是圣座的一纸密令，把瓦尔加和他的骑士团送进了北境的雪里。' },
      { who: '亚瑟', text: '圣座……白袍。他们为什么要把自己的骑士送去冻死？' },
      { who: '老执火人', text: '因为一支离王都太远、又太会打仗的军队，比敌人更让人睡不着。' },
      { text: '老人没有接话，只是把灯笼举高了一点。灯罩里，一簇极小的火苗朝北方偏了偏。' },
    ],
  },
  {
    id: 'cs_act3',
    chapter: '第三章',
    title: '灰烬里的低语',
    subtitle: '王的旧都',
    when: (s) => regionCleared(s, 'frostforge'),
    lines: [
      { text: '霜铁要塞的炉火熄了。风从北境吹来时，已经带上了灰的味道。' },
      { who: '亚瑟', text: '前面就是王庭。' },
      { who: '老执火人', text: '……是旧王庭。三年前，圣座一纸密令召回了北境军团；同一个月，这里的守备之火烧了七天七夜。王宫、钟楼、半个旧都，全成了灰。' },
      { who: '亚瑟', text: '是灰烬君王干的？' },
      { who: '老执火人', text: '史书上是这么写的。王室南迁白金王都，旧都留给了灰。可你我都知道，史书是谁写的。' },
      { who: '亚瑟', text: '写史的人，和放火的人，是同一边的。' },
      { who: '老执火人', text: '所以火才烧得那么安静。整整七天，没有一支援军出城。' },
      { text: '灰烬深处，一个坐在王座上的影子睁开了眼。' },
    ],
  },
  {
    id: 'cs_act4',
    chapter: '第四章',
    title: '古龙的方向',
    subtitle: '被藏起来的真相',
    when: (s) => regionCleared(s, 'ember'),
    lines: [
      { who: '亚瑟', text: '莫尔葛最后问我——熄灭火种的，是他，还是那些先他一步背叛王国的人。' },
      { who: '老执火人', text: '莫尔葛……他到死都在问这个。' },
      { text: '老人沉默了很久，忽然解下腰间那盏旧灯笼，把灯芯转向北方。' },
      { who: '老执火人', text: '王庭的火，从来不是人类自己的。三百年前，初代国王奥瑞恩在龙脊之巅向古龙借了一簇火。' },
      { who: '亚瑟', text: '借的？' },
      { who: '老执火人', text: '借的。约上写着：以火借火，以血偿血。王族守了它三百年，也忘了它三百年。' },
      { who: '亚瑟', text: '那古龙为什么现在才来讨？' },
      { who: '老执火人', text: '它不是来讨债的，孩子。它只是等一个愿意亲自去还的人。去龙脊吧——它已经等了很久了。' },
    ],
  },
  {
    id: 'cs_act5',
    chapter: '第五章',
    title: '白垩城门',
    subtitle: '回家的人成了叛徒',
    when: (s) => regionCleared(s, 'dragonpeak'),
    lines: [
      { text: '越过雷鸣隘口，云层在脚下裂开。白金王都第一次出现在亚瑟眼前——像落在尘土上的一捧月光。' },
      { text: '三年前王室南迁至此。城墙是白垩石砌的，城门却是闭着的；守城的人披着白袍。' },
      { who: '传令官', text: '无冕主教法旨：守誓骑士亚瑟，弑杀古龙、窃取龙焰，即刻剥夺姓氏，就地受缚！' },
      { who: '亚瑟', text: '我杀的是要吞掉王都的龙？我手里是它亲手交还的逆鳞。' },
      { who: '传令官', text: '古龙与我主何干？圣座只说：火是借来的，借来的东西，就该由神来保管。' },
      { who: '老执火人', text: '这就是他怕的。大教堂的钟一响，整座城的火都会认得这枚鳞。' },
      { who: '亚瑟', text: '欧文，别出声——' },
      { who: '传令官', text: '至于老执火人欧文——圣座说，您写的字，还没抄完。' },
      { text: '老人的手抖了一下。二十年来，第一次有人叫出他的名字。' },
    ],
  },
  {
    id: 'cs_act6',
    chapter: '第六章',
    title: '王冠之下，长夜之上',
    subtitle: '火由人点，人为火守',
    when: (s) => regionCleared(s, 'crown'),
    lines: [
      { text: '瓦尔莫倒下的那一刻，王座之间的地砖全亮了。整座王都的火——灯火、炉火、守备之火——正沿着刻纹逆流向天。' },
      { who: '艾德蒙', text: '他把整座城做成了一座阵……四角是火坛，中心是王座，阵眼是王族血脉。他要拿寡人和这座城，去喂初火。' },
      { who: '亚瑟', text: '陛下，您先退到钟楼。钟得有人敲，城才不算丢。' },
      { who: '艾德蒙', text: '亚瑟，寡人九岁戴上这顶王冠，从未守过它一天。今夜……让寡人守一次。' },
      { who: '老执火人', text: '孩子，我该告诉你了。三十年前，受瓦尔莫之命补全《熄火弥撒》的人是我。是我把这一夜，一字一句写进了经文里。' },
      { who: '亚瑟', text: '……那今晚，就再提一次笔。这一页，由您亲手改掉。' },
      { who: '老执火人', text: '好。好孩子。去观星高塔，去初火之座——把每一盏灯，重新点起来。' },
      { who: '亚瑟', text: '您呢？' },
      { who: '老执火人', text: '我这盏灯，还能走完最后一段路。' },
      { text: '长夜降临了。但王都的每一个窗台后面，都有人在等一簇火。' },
    ],
  },
  {
    id: 'cs_finale',
    chapter: '终章',
    title: '第一缕晨光',
    subtitle: '星火之约',
    when: (s) => regionCleared(s, 'longnight'),
    lines: [
      { text: '初火之座在黎明前熄灭了。诺克斯的最后一缕影子化作薄雾，被晨风带走。' },
      { who: '诺克斯', text: '你们点燃的火……终究还是要还的……' },
      { who: '亚瑟', text: '不还。但我们答应你——每一盏都自己点，每一盏都自己守。' },
      { text: '亚瑟走上白垩塔顶，把那枚逆鳞按进熄灭的母火里。没有龙焰，没有神迹，只有一个人用双手擦出的火星。' },
      { who: '欧文', text: '去吧，孩子。这一炷香……我替你点到最后。' },
      { text: '香燃尽时，老人靠在塔栏边睡着了。手里那盏提了三十年的旧灯笼，第一次没有再亮。' },
      { who: '艾德蒙', text: '从今日起，王国不再向古龙借火，不再向初火献祭。每一盏灯，由点火的人自己看护。' },
      { text: '香灰落下的地方，天亮了。新约只有一句话——火由人点，人为火守。' },
      { who: '亚瑟', text: '只要还有一盏灯是自己点的，黑夜就不算赢。' },
    ],
  },
  // =================================================== 第二部 · 远火篇 (V1.5)
  {
    id: 'cs_act7',
    chapter: '第七章',
    title: '远火',
    subtitle: '黎明之后的钟声',
    when: (s) => regionCleared(s, 'longnight'),
    lines: [
      { text: '长夜退去的第七天，王都的钟楼在清晨敲响了九下。可西边的海面上，还荡着另一口钟的回声。' },
      { who: '亚瑟', text: '……不是王都的钟。' },
      { who: '卡珊', text: '是沉钟。六座远火里最先熄灭的那一座，在唤人。' },
      { who: '亚瑟', text: '远火？' },
      { who: '卡珊', text: '初代守火人在世间点了十二座远火，护住十二片土地。王都的守备之火是头一座；其余十一座，散在远土。' },
      { who: '塞拉', text: '我在观星塔上数过。这些年，天上的星一颗一颗暗下去——十二座远火，只剩六座还亮着。' },
      { who: '艾德蒙', text: '所以这些年的长夜，不只是王都的劫数……是十二座远火，一座接一座地暗下去。' },
      { who: '卡珊', text: '天亮只是开始。趁天还亮着，去把另外六座，重新点上。' },
      { who: '莉薇娅', text: '旧灯笼还亮着吗？……欧文爷爷的灯。' },
      { who: '亚瑟', text: '灯不亮了。但路，我们自己走。' },
      { text: '海风穿过王都的窗，带着咸味与钟声。亚瑟把剑重新系回腰间。' },
    ],
  },
  {
    id: 'cs_act8',
    chapter: '第八章',
    title: '赤沙与孤城',
    subtitle: '不落日的城',
    when: (s) => regionCleared(s, 'tide'),
    lines: [
      { text: '沉钟重新敲响的那一刻，海面上的青焰窜起三丈高。第二声回响从南方来，带着沙的味道。' },
      { who: '卡珊', text: '第二座远火在孤城。可那里的人，把一座城锁进了黄昏。' },
      { who: '塞拉', text: '星象在变……沉钟亮起的那一夜，西边有一颗星重新睁开了眼。每点燃一座远火，天上就会亮回来一颗。' },
      { who: '弥拉', text: '阿比索等了一百年，只为有人应钟。孤城那位法老……怕是等得更久。' },
      { who: '莉薇娅', text: '把一整座城都留在黄昏里的人，一定很怕天黑吧。' },
      { who: '亚瑟', text: '怕黑不是错。错的是把所有人都关在灯下，不让他们看日出。' },
      { who: '卡珊', text: '那就去把太阳请回来。' },
      { who: '亚瑟', text: '走。' },
    ],
  },
  {
    id: 'cs_act9',
    chapter: '第九章',
    title: '永冻与霜歌',
    subtitle: '把暖还回去',
    when: (s) => regionCleared(s, 'dune'),
    lines: [
      { text: '孤城的黄昏终于落了下去。第二天清晨，沙海尽头升起一轮新的太阳。第三道钟声从北方传来——很轻，像冰下的流水。' },
      { who: '莉薇娅', text: '那是霜歌。霜原的先民说，冰穹下面压着这世上最暖的东西。' },
      { who: '卡珊', text: '是第三座远火。也是头一座，看守它的人并不想熄掉它——只是想记住它。' },
      { who: '塞拉', text: '我看见了。那颗星没有灭，它只是被冻住了，光一直堵在冰壳里出不来。' },
      { who: '艾德蒙', text: '霜原的雪，比王都的冬天早来三个月。难怪那里的火，一冻就是三百年。' },
      { who: '莉薇娅', text: '守着火的人忘了怎么取暖，火就会跟着他一起冷。' },
      { who: '亚瑟', text: '那就让它记起来。把暖，还回去。' },
      { text: '队伍向北走去。风里开始有雪。' },
    ],
  },
  {
    id: 'cs_act10',
    chapter: '第十章',
    title: '晶光与深渊',
    subtitle: '会回声的森林',
    when: (s) => regionCleared(s, 'glacier'),
    lines: [
      { text: '冰穹碎裂的时候，那簇被冻了三百年的火苗轻轻跳了一下，像一个人终于呼出一口热气。第四道钟声，从冰缝下面的深处传来。' },
      { who: '塞拉', text: '下面有东西在长……一整片森林，全是晶体。' },
      { who: '凯尔', text: '我去过那儿！……好吧，没进去过。但我在门口往里看过。' },
      { who: '弥拉', text: '我在海边长大，以为只有水会反光。原来石头也会。' },
      { who: '卡珊', text: '晶核里长着第四座远火。只是晶核里的东西，会把走近的人照成它自己的样子。' },
      { who: '塞拉', text: '照出来的不是我们。是它想让我们以为的自己。' },
      { who: '亚瑟', text: '那就让它照。照完了，我们还得往前走。' },
      { text: '晶簇在脚下发出细碎的回声，像有无数个声音在学着他们说同一个字。' },
    ],
  },
  {
    id: 'cs_act11',
    chapter: '第十一章',
    title: '云海与断桥',
    subtitle: '一千年没走过人的门',
    when: (s) => regionCleared(s, 'crystal'),
    lines: [
      { text: '晶核的光芒散尽，脚下的土地也跟着散尽了。第五道钟声从云层上方落下来，声音清亮得像雷。' },
      { who: '凯尔', text: '那是云门的方向！浮空群岛……我长大的地方。' },
      { who: '卡珊', text: '第五座远火悬在群岛最高处，由雷云领主飓霆看守。一千年了，没人走过那道门。' },
      { who: '弥拉', text: '云海上的风是咸的，和海边的风一样。原来天和海的尽头是连着的。' },
      { who: '凯尔', text: '我小时候总往云边飞，想看看云下面是什么。现在才知道，云下面是你们。' },
      { who: '莉薇娅', text: '那云上面呢？' },
      { who: '凯尔', text: '云上面……是一扇一直等着有人来敲的门。' },
      { who: '亚瑟', text: '今天就有了。' },
      { text: '断桥在云海之上延伸。桥的那头，雷光正一盏一盏亮起来。' },
    ],
  },
  {
    id: 'cs_act12',
    chapter: '第十二章',
    title: '远火与星穹',
    subtitle: '最后一簇火',
    when: (s) => regionCleared(s, 'sky'),
    lines: [
      { text: '雷云散去，云门缓缓打开。第五座远火的光从门后涌出来，把整片云海都染成了金色。第六道钟声没有响——它很近，近得像心跳。' },
      { who: '卡珊', text: '最后一座远火在星穹最深处。我不能再引路了，那里连星轨都断了。' },
      { who: '塞拉', text: '我知道路。我梦见过那里——所有的星都在往下掉。' },
      { who: '塞拉', text: '可梦里还有一件事：掉到最底下的时候，有人伸手接住了一颗。' },
      { who: '艾德蒙', text: '亚瑟。带上王国所有的祝福。这一次，不只为了王都。' },
      { who: '莉薇娅', text: '带上灯。哪怕它不亮了，也带上。' },
      { who: '弥拉', text: '带上钟声。星穹再远，也听得见海。' },
      { who: '凯尔', text: '带上风。跑不动的时候，我背你。' },
      { who: '亚瑟', text: '为了每一盏还亮着的灯。' },
      { text: '云门之后，是一条由星屑铺成的长廊。' },
    ],
  },
  {
    id: 'cs_finale2',
    chapter: '终章',
    title: '远火长明',
    subtitle: '火由人点，人为火守',
    when: (s) => regionCleared(s, 'astral'),
    lines: [
      { text: '阿丝特拉张开的双臂缓缓落下。最后一簇余烬从她掌心滚落，落进亚瑟的手里——是温的。' },
      { who: '阿丝特拉', text: '……原来火被抱着的时候，是会灭的。' },
      { who: '亚瑟', text: '所以不用抱着它。伸手，就能暖到。' },
      { text: '六座远火自天穹深处升起，一道接一道，把整片夜空重新点亮。群星归位，星碑上的名字一颗一颗亮回来，仿佛从未熄灭。' },
      { who: '塞拉', text: '看……最亮的那颗是王都的母火。旁边那六颗，是我们刚点亮的。再往外一圈，还有五颗——原来它们一直都在。' },
      { who: '卡珊', text: '十二座远火，十二片土地。一颗不多，一颗不少。从今往后，每一片都有自己的守灯人了。' },
      { who: '艾德蒙', text: '王国不再向谁借火，也不再为谁熄灯。每一片远土上的每一盏灯，都由点灯的人自己看护。' },
      { text: '亚瑟把灯芯递给身后的人——莱拉、塞拉、莉薇娅、弥拉、凯尔，还有千千万万个在等火的人。' },
      { who: '亚瑟', text: '只要还有一盏灯是自己点的，黑夜就不算赢。' },
    ],
  },
  // =================================================== 第三部 · 余烬之外 (V2.1)
  {
    id: 'cs_act13',
    chapter: '第十三章',
    title: '余烬之外',
    subtitle: '第十三颗星',
    when: (s) => regionCleared(s, 'mire'),
    lines: [
      { text: '墨迦散开的时候，裂谷里的白雾第一次静了下来。千万个声音没有消失，只是不再喊了——它们只是被听见了一次。' },
      { who: '墨迦', text: '……原来，有人说完了。' },
      { who: '亚瑟', text: '你们说的，我们都听见了。余烬之外还有多少人，没有星，也没有人为他们点灯？' },
      { who: '墨迦', text: '很多。多得像雨。十二片土地之外，还有数不清的地方，连名字都没有。' },
      { who: '卡珊', text: '看天上……十二颗星都在。可它们围成的圈外面，还亮着一颗。很小，很暗，一直都在。' },
      { who: '塞拉', text: '那不是第十三座远火。远火守着一片土地，它不守任何地方。' },
      { who: '墨迦', text: '那是余烬之火。每一簇火烧过之后剩下的那一点温度，汇在一起，就是它。' },
      { who: '莉薇娅', text: '它不照亮哪里，可谁伸手，它就在谁手里。' },
      { who: '亚瑟', text: '十二座远火护着十二片土地。这一簇，不归土地，不归王冠，不归神明——它只归愿意伸手的人。' },
      { who: '艾德蒙', text: '寡人治下的疆域终有尽头。可一盏被人自己点起的火，没有尽头。' },
      { text: '亚瑟把火种按进沼泽最深处的泥里。没有钟声，没有星坠；泥水之上，一簇很小的火苗稳稳地亮了起来。' },
      { who: '塞拉', text: '星碑上那句话，我认得。初代守火人写的是——「此火不归神，不归王，只归点它的人」。' },
      { who: '卡珊', text: '那现在该写什么？' },
      { who: '亚瑟', text: '就写：余烬之外，还有人。' },
    ],
  },
];

export const CUTSCENE_MAP: Record<string, StoryCutscene> = Object.fromEntries(CUTSCENES.map((c) => [c.id, c]));

/** every cutscene whose trigger is satisfied and which has not been watched yet */
export function eligibleCutscenes(save: SaveData): StoryCutscene[] {
  return CUTSCENES.filter((c) => !save.seenStory.includes(c.id) && c.when(save));
}

/** first unwatched cutscene whose trigger is satisfied, if any */
export function pendingCutscene(save: SaveData): StoryCutscene | null {
  return eligibleCutscenes(save)[0] ?? null;
}

export function markCutsceneSeen(save: SaveData, id: string): void {
  if (!save.seenStory.includes(id)) save.seenStory.push(id);
}
