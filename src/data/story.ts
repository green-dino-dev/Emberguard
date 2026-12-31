import type { Cutscene, SaveData } from '../core/types';
import { regionCleared } from './lore';

// ---------------------------------------------------------------------------
// Story layer — speakers and chapter-transition cutscenes.
// Each cutscene fires once, the first time its trigger is satisfied, and is
// recorded in `save.seenStory` so it never replays.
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
      { who: '老执火人', text: '村口守住了，可这只是一簇火苗。北边的霜铁要塞还亮着炉火——那是王国最后一支还能打仗的军团。' },
      { who: '亚瑟', text: '他们还会听王庭的号令吗？' },
      { who: '老执火人', text: '听圣座的。……三年前，是圣座的一纸密令，把瓦尔加和他的骑士团送进了北境的雪里。' },
      { who: '亚瑟', text: '圣座……白袍。' },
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
      { who: '老执火人', text: '……是旧王庭。三年前，白垩塔的守备之火烧了七天七夜，王宫、钟楼、半个王都，全成了灰。' },
      { who: '亚瑟', text: '是灰烬君王干的？' },
      { who: '老执火人', text: '史书上是这么写的。可你我都知道，史书是谁写的。' },
      { text: '灰烬深处，一个坐在王座上的影子睁开了眼。' },
    ],
  },
  {
    id: 'cs_act4',
    chapter: '第四章',
    title: '古龙的方向',
    subtitle: '被藏了三年的秘密',
    when: (s) => regionCleared(s, 'ember'),
    lines: [
      { who: '老执火人', text: '莫尔葛……他最后说了什么？' },
      { who: '亚瑟', text: '他问，熄灭火种的，是他，还是那些先他一步背叛王国的人。' },
      { text: '老人沉默了很久，忽然解下腰间那盏旧灯笼，把灯芯转向北方。' },
      { who: '老执火人', text: '王庭的火，从来不是人类自己的。三百年前，初代国王在龙脊之巅向古龙借了一簇火。' },
      { who: '亚瑟', text: '借的？' },
      { who: '老执火人', text: '借的。约上写着：以火借火，以血偿血。去龙脊吧，孩子。它等了三年了。' },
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
      { who: '传令官', text: '无冕主教法旨：守誓骑士亚瑟，弑杀古龙、窃取龙焰，即刻剥夺姓氏，就地受缚！' },
      { who: '亚瑟', text: '我杀的是要吞掉王都的龙？我手里是它亲手交还的逆鳞。' },
      { who: '老执火人', text: '这就是他怕的。大教堂的钟一响，整座城的火都会认得这枚鳞。' },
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
      { who: '老执火人', text: '孩子，我该告诉你了。三十年前，写下《熄火弥撒》的人是我。是我把这一夜写进了经文里。' },
      { who: '亚瑟', text: '……那就再提一次笔。这一页，由您亲手改掉。' },
      { who: '老执火人', text: '好。去观星高塔，去初火之座——把每一盏灯，重新点起来。' },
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
      { who: '老执火人', text: '去吧，孩子。这一炷香……我替你点到最后。' },
      { text: '香燃尽时，老人靠在塔栏边睡着了。手里那盏提了三十年的旧灯笼，第一次没有再亮。' },
      { who: '艾德蒙', text: '从今日起，王国不再向古龙借火，不再向初火献祭。每一盏灯，由点火的人自己看护。' },
      { text: '香灰落下的地方，天亮了。新约只有一句话——火由人点，人为火守。' },
      { who: '亚瑟', text: '只要还有一盏灯是自己点的，黑夜就不算赢。' },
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
