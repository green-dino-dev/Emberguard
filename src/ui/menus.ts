// Main menu, world map and modal screens (tech tree, codex, achievements,
// settings, help, credits). Pure DOM builders driven by the UIApi controller.
import { LEVELS, LEVEL_MAP } from '../data/waves';
import { TRIALS, TRIAL_LEVEL_MAP } from '../data/modes';
import { REGIONS, REGION_MAP, calcStars, isLevelUnlocked, isRegionUnlocked, kingdomGoldReward } from '../data/regions';
import { ENEMIES, ENEMY_MAP } from '../data/enemies';
import { TECHS, TECH_BRANCHES, TECH_MAP, techBonus, techCost, techLocked } from '../data/tech';
import { ACHIEVEMENTS } from '../data/achievements';
import { HERO_MAP, HEROES, GLOBAL_SKILLS, heroXpToNext, isHeroUnlocked, unlockedHeroCount } from '../data/heroes';
import { LORE, LORE_MAP, LORE_CATEGORIES, loreProgress } from '../data/lore';
import { CUTSCENES, CUTSCENE_MAP, speakerColor, speakerRole } from '../data/story';
import { RELICS, RELIC_MAP, RELIC_RARITY, relicProgress } from '../data/relics';
import { TOWER_MAP } from '../data/towers';
import type { Difficulty, EnemyDef, HeroDef, LevelDef, SaveData } from '../core/types';
import { h, clear, starsHtml, type Child } from './dom';
import { enemySprite, heroSprite, propSprite, spriteDataUrl } from '../render/sprites';
import type { ModalKind, UIApi } from './api';
import { artUrl } from './artUrl';
import { hasPaintedChapter, farChapterArt } from './farArt';
import { achIconUrl, trialEmblemUrl } from './achArt';

// ---------------------------------------------------------------- helpers ---
export function clearedNormalSet(save: SaveData): Set<string> {
  const s = new Set<string>();
  for (const l of LEVELS) if (save.levels[l.id]?.normal?.cleared) s.add(l.id);
  return s;
}
export function totalStars(save: SaveData, diff: Difficulty = 'normal'): number {
  return LEVELS.reduce((n, l) => n + (save.levels[l.id]?.[diff]?.stars ?? 0), 0);
}

const ENEMY_TAGS: { key: keyof EnemyDef; label: string }[] = [
  { key: 'boss', label: '首领' }, { key: 'flying', label: '飞行' }, { key: 'ranged', label: '远程' },
  { key: 'heal', label: '治疗' }, { key: 'summon', label: '召唤' }, { key: 'slam', label: '震地' }, { key: 'enrage', label: '狂暴' },
];

const LEVEL_ART_IDS = [
  'goblin', 'wolfrider', 'boss1',
  'orc_armored', 'axethrower', 'boss2',
  'cultist', 'drake', 'boss3',
  'golem', 'drake', 'boss4',
  'oathbreaker', 'inquisitor', 'boss5',
  'duskblade', 'boss6', 'boss6',
  // V1.5 第二部 · 远火篇：每章三战各用一位代表敌人 / 首领做卡片肖像
  'drowned', 'siren', 'boss7',
  'sandguard', 'scorpion', 'boss8',
  'icehusk', 'mammoth', 'boss9',
  'shardling', 'gemeye', 'boss10',
  'harpy', 'cloudknight', 'boss11',
  'starling', 'meteorite', 'boss12',
  // V2.1 第三部 · 余烬之外：余烬泽野三战
  'mirefang', 'clockwork', 'boss13',
];

function levelArt(level: LevelDef): string {
  const idx = LEVELS.indexOf(level);
  const id = LEVEL_ART_IDS[idx] ?? 'goblin';
  const spr = enemySprite(id);
  // keep tiny far-land critters readable in the small card portrait: 18–21px sprites go ×3, 22–39px ×2, bosses ×1
  const scale = spr.width >= 40 ? 1 : spr.width >= 22 ? 2 : 3;
  const c = document.createElement('canvas');
  c.width = spr.width * scale;
  c.height = spr.height * scale;
  const x = c.getContext('2d')!;
  x.imageSmoothingEnabled = false;
  x.drawImage(spr, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

// ------------------------------------------------------- shared art maps ---
const PORTRAITS: Record<string, string> = {
  arthur: 'portraits/arthur.webp', lyra: 'portraits/lyra.webp', sera: 'portraits/sera.webp', livia: 'portraits/livia.webp',
  boss1: 'portraits/boss1.webp', boss2: 'portraits/boss2.webp', boss3: 'portraits/boss3.webp',
  boss4: 'portraits/boss4.webp', boss5: 'portraits/boss5.webp', boss6: 'portraits/boss6.webp',
};
/** painted 512×512 portrait for heroes and bosses (null for minor enemies) */
export function portraitUrl(id: string): string | null {
  const rel = PORTRAITS[id];
  return rel ? artUrl(rel) : null;
}
/** chapter banner illustration (region index 0..11): painted for ch1–6, procedural for the far lands */
export function chapterArtUrl(regionIdx: number): string {
  const i = Math.max(0, Math.min(REGIONS.length - 1, regionIdx));
  if (hasPaintedChapter(i)) return artUrl(`chapters/ch${i + 1}.webp`);
  return farChapterArt(i);
}
const STORY_ART: Record<string, number> = {
  cs_act2: 1, cs_act3: 2, cs_act4: 3, cs_act5: 4, cs_act6: 5, cs_finale: 5,
  cs_act7: 6, cs_act8: 7, cs_act9: 8, cs_act10: 9, cs_act11: 10, cs_act12: 11, cs_finale2: 11,
  cs_act13: 12,
};
/** speaker → painted portrait id (heroes / old bosses) or `hero:` / `enemy:` sprite key (V1.5 cast) */
const SPEAKER_PORTRAIT: Record<string, string> = {
  '亚瑟': 'arthur', '莱拉': 'lyra', '塞拉': 'sera', '莉薇娅': 'livia',
  '瓦尔莫': 'boss5', '诺克斯': 'boss6', '莫尔葛': 'boss3', '伊格尼斯': 'boss4',
  '弥拉': 'hero:mira', '凯尔': 'hero:kail',
  '阿比索': 'enemy:boss7', '赫普图': 'enemy:boss8', '凛霜': 'enemy:boss9',
  '棱光': 'enemy:boss10', '飓霆': 'enemy:boss11', '阿丝特拉': 'enemy:boss12',
  '卡珊': 'enemy:starling', '墨迦': 'enemy:boss13',
};
const CHAPTER_NAMES = [
  '第一章', '第二章', '第三章', '第四章', '第五章', '第六章',
  '第七章', '第八章', '第九章', '第十章', '第十一章', '第十二章', '第十三章',
];

// -------------------------------------------------------------- main menu ---
export function renderMenu(root: HTMLElement, api: UIApi): void {
  const save = api.save;
  clear(root);
  const screen = h('div', { class: 'screen menu-screen', attrs: { 'data-testid': 'screen-menu' } });
  const stars = totalStars(save);
  const hasProgress = Object.values(save.levels).some((r) => r.normal?.cleared || r.hard?.cleared) || save.stats.wins > 0;
  const nightSeen = save.seenStory.includes('cs_finale');
  const finaleSeen = save.seenStory.includes('cs_finale2');
  const beyondSeen = save.seenStory.includes('cs_act13');

  screen.append(h('img', { class: 'menu-art', attrs: { src: artUrl('keyart-main.webp'), alt: '', draggable: 'false' } }));
  screen.append(h('div', { class: 'menu-shade' }));
  screen.append(h('div', { class: 'menu-stars' }));
  screen.append(h('div', { class: 'menu-glow' }));

  const embers = h('div', { class: 'menu-embers' });
  for (let i = 0; i < 26; i++) {
    const e = h('i');
    const left = (i * 37 + 11) % 100;
    e.style.left = `${left}%`;
    e.style.setProperty('--dx', `${((i * 53) % 90) - 45}px`);
    e.style.animationDuration = `${4.2 + ((i * 17) % 40) / 10}s`;
    e.style.animationDelay = `${-((i * 13) % 45) / 10}s`;
    const sz = 2 + (i % 3) * 2;
    e.style.width = `${sz}px`;
    e.style.height = `${sz}px`;
    embers.append(e);
  }
  screen.append(embers);

  const content = h('div', { class: 'menu-content' });
  const activeHeroDef = HERO_MAP[save.activeHero] ?? HERO_MAP.arthur;
  content.append(h('div', { class: 'menu-badge', text: '原创像素塔防 · V2.1 余烬之外' }));
  content.append(h('div', { class: 'menu-title', text: '烬火王庭' }));
  content.append(h('div', { class: 'menu-sub', text: 'THE LAST KINGDOM · 最后的王国' }));
  content.append(h('div', { class: 'menu-tag', text: '圣火将熄，王冠蒙尘。统领六位守火人，踏过十三章征途——从麦浪边境到熄火长夜，越过六片远土点亮六座远火，再走进余烬泽野，把最后一簇火递给每一个愿意伸手的人。' }));
  if (beyondSeen) {
    content.append(h('div', { class: 'menu-cleared', attrs: { 'data-testid': 'menu-cleared' }, text: '✦ 远火长明 · 余烬之外，十三火归位' }));
  } else if (finaleSeen) {
    content.append(h('div', { class: 'menu-cleared', attrs: { 'data-testid': 'menu-cleared' }, text: '✦ 远火长明 · 长夜已尽，六火重燃' }));
  } else if (nightSeen) {
    content.append(h('div', { class: 'menu-cleared', attrs: { 'data-testid': 'menu-cleared' }, text: '✦ 长夜已尽 · 远方的火还没有灭' }));
  }

  const actions = h('div', { class: 'menu-actions' });
  const primary = h('button', {
    class: 'btn btn-primary btn-lg',
    text: hasProgress ? '继续征战' : '开始征战',
    attrs: { 'data-testid': 'btn-start' },
    on: { click: () => { api.play('click'); api.goScreen('map'); } },
  });
  const settings = h('button', {
    class: 'btn btn-lg', text: '设置', attrs: { 'data-testid': 'btn-settings' },
    on: { click: () => { api.play('click'); api.openModal('settings'); } },
  });
  actions.append(primary, settings);
  content.append(actions);

  const mini = h('div', { class: 'menu-mini' });
  mini.append(
    h('button', { class: 'btn btn-sm btn-ghost', text: '⚔ 余烬试炼', attrs: { 'data-testid': 'btn-trials' }, on: { click: () => { api.play('page'); api.openModal('trials'); } } }),
    h('button', { class: 'btn btn-sm btn-ghost', text: '玩法说明', attrs: { 'data-testid': 'btn-help' }, on: { click: () => { api.play('page'); api.openModal('help'); } } }),
    h('button', { class: 'btn btn-sm btn-ghost', text: '制作信息', attrs: { 'data-testid': 'btn-credits' }, on: { click: () => { api.play('page'); api.openModal('credits'); } } }),
    h('button', { class: 'btn btn-sm btn-ghost', text: '⛶ 全屏', attrs: { 'data-testid': 'btn-fullscreen-menu', title: '进入 / 退出全屏（也可按 F11）' }, on: { click: () => api.toggleFullscreen() } }),
  );
  if (beyondSeen || finaleSeen || nightSeen) {
    const replayId = beyondSeen ? 'cs_act13' : finaleSeen ? 'cs_finale2' : 'cs_finale';
    mini.append(h('button', { class: 'btn btn-sm btn-ghost', text: '✦ 重温终章', attrs: { 'data-testid': 'btn-replay-finale' }, on: { click: () => { api.play('page'); api.watchStory(replayId); } } }));
  }
  content.append(mini);

  // slim progress ribbon (no longer collides with the party lineup)
  const stats = h('div', { class: 'menu-stats' });
  const heroProg = save.heroes[save.activeHero] ?? save.hero;
  stats.append(
    h('div', { class: 'stat-chip' }, [h('i', { class: 'ico ico-star' }), ' 星辉 ', h('b', { text: `${stars}/${LEVELS.length * 3}` })]),
    h('div', { class: 'stat-chip' }, [h('i', { class: 'ico ico-sword' }), ` ${activeHeroDef.name.split('·')[0]} `, h('b', { text: `Lv.${heroProg.level}` })]),
    h('div', { class: 'stat-chip' }, [h('i', { class: 'ico ico-coin' }), ' 王国金币 ', h('b', { text: `${save.kingdomGold}` })]),
    h('div', { class: 'stat-chip' }, [h('i', { class: 'ico ico-book' }), ' 编年史 ', h('b', { text: `${loreProgress(save).got}/${LORE.length}` })]),
    h('div', { class: 'stat-chip', attrs: { 'data-testid': 'chip-relics' } }, [h('span', { text: '❖', attrs: { style: 'color:#c9a0ff' } }), ' 圣物 ', h('b', { text: `${relicProgress(save).got}/${RELICS.length}` })]),
  );
  content.append(stats);

  // party lineup: the firekeepers standing on the dark road at the lower left (lead hero first)
  const lineup = h('div', { class: 'menu-lineup', attrs: { 'aria-hidden': 'true' } });
  const heroIds = HEROES.map((x) => x.id);
  const activeId = HERO_MAP[save.activeHero] ? save.activeHero : 'arthur';
  for (const id of [activeId, ...heroIds.filter((x) => x !== activeId)]) {
    const def = HERO_MAP[id];
    const isLead = id === activeId;
    lineup.append(makeImg(heroSprite(id), isLead ? 2.55 : 1.95, def.name, 0, isLead ? 'lead' : ''));
  }
  screen.append(content, lineup);
  screen.append(h('div', { class: 'menu-foot', text: '手机请横屏游玩 · 触屏点按即可操作 · 进度自动保存在本机 · 无需联网' }));
  root.append(screen);
}

function makeImg(spr: HTMLCanvasElement, scale: number, alt: string, mb: number, cls = ''): HTMLImageElement {
  const img = h('img', { attrs: { alt, draggable: 'false' } });
  if (cls) img.className = cls;
  img.src = spr.toDataURL('image/png');
  img.width = Math.round(spr.width * scale);
  img.height = Math.round(spr.height * scale);
  img.style.marginBottom = `${mb}px`;
  return img;
}

// -------------------------------------------------------------- world map ---
let lastChapterWheel = 0;

export function renderMap(root: HTMLElement, api: UIApi): void {
  const save = api.save;
  clear(root);
  const cleared = clearedNormalSet(save);
  const screen = h('div', { class: 'screen map-screen', attrs: { 'data-testid': 'screen-map' } });

  // default selection
  if (!api.mapLevel || !LEVEL_MAP[api.mapLevel]) {
    const firstOpen = LEVELS.find((l) => isLevelUnlocked(l.id, cleared) && !save.levels[l.id]?.normal?.cleared) ?? LEVELS[0];
    api.mapLevel = firstOpen.id;
    api.mapRegion = firstOpen.region;
  }
  const sel = LEVEL_MAP[api.mapLevel];
  const selChapter = Math.max(0, REGIONS.findIndex((r) => r.id === sel.region));
  if (typeof api.mapChapter !== 'number' || !Number.isFinite(api.mapChapter)) api.mapChapter = selChapter;
  // the briefing always belongs to the chapter on display — keep the two in sync
  if (api.mapChapter !== selChapter) api.mapChapter = selChapter;
  const chapterIdx = Math.max(0, Math.min(REGIONS.length - 1, api.mapChapter));
  const reg = REGIONS[chapterIdx];
  const regOpen = isRegionUnlocked(reg.id, cleared);
  const regLevels = LEVELS.filter((l) => l.region === reg.id);
  const regStars = regLevels.reduce((n, l) => n + (save.levels[l.id]?.normal?.stars ?? 0), 0);
  const regCleared = regLevels.every((l) => save.levels[l.id]?.normal?.cleared);
  const regHardDone = regLevels.filter((l) => save.levels[l.id]?.hard?.cleared).length;
  const nightSeen = save.seenStory.includes('cs_finale');
  const finaleSeen = save.seenStory.includes('cs_finale2');
  const beyondSeen = save.seenStory.includes('cs_act13');
  const recommended = LEVELS.find((l) => isRegionUnlocked(l.region, cleared) && isLevelUnlocked(l.id, cleared) && !save.levels[l.id]?.normal?.cleared) ?? null;

  // ---- header
  const head = h('div', { class: 'map-head' });
  const activeHeroId = HERO_MAP[save.activeHero] ? save.activeHero : 'arthur';
  const heroDef = HERO_MAP[activeHeroId];
  const heroProg = save.heroes[activeHeroId] ?? save.hero;
  const xpNext = heroXpToNext(heroProg.level);
  head.append(h('div', { class: 'map-head-title', text: '世界地图' }));
  const res = h('div', { class: 'head-res' });
  res.append(
    h('div', { class: 'res-chip', attrs: { 'data-testid': 'res-gold' } }, [h('i', { class: 'ico ico-coin' }), h('b', { text: `${save.kingdomGold}` }), h('small', { text: '王国金币' })]),
    h('div', { class: 'res-chip', attrs: { title: `${heroDef.name} · ${heroDef.title}`, 'data-testid': 'res-hero' } }, [h('i', { class: 'ico ico-sword' }), h('b', { text: `Lv.${heroProg.level}` }), h('small', { text: `${heroDef.name.split('·')[0]}经验 ${heroProg.xp}/${xpNext}` })]),
    h('div', { class: 'res-chip' }, [h('i', { class: 'ico ico-star' }), h('b', { text: `${totalStars(save)}/${LEVELS.length * 3}` }), h('small', { text: '星辉' })]),
  );
  head.append(res);
  const hbtns = h('div', { class: 'head-btns' });
  const tab = (glyph: string, label: string, fn: () => void, testid?: string) => {
    const b = h('button', { class: 'tab-btn', attrs: testid ? { 'data-testid': testid } : {}, on: { click: () => { api.play('page'); fn(); } } }, [h('span', { class: 'tab-glyph', text: glyph }), label]);
    return b;
  };
  hbtns.append(
    tab('✦', '科技树', () => api.openModal('tech'), 'btn-tech'),
    tab('骑', '英雄', () => api.openModal('heroes'), 'btn-heroes'),
    tab('▤', '图鉴', () => api.openModal('codex'), 'btn-codex'),
    tab('卷', '编年史', () => api.openModal('lore'), 'btn-lore'),
    tab('★', '成就', () => api.openModal('achievements'), 'btn-achievements'),
    tab('❖', '圣物阁', () => api.openModal('relics'), 'btn-relics'),
    tab('⚔', '试炼', () => api.openModal('trials'), 'btn-trials'),
    tab('⚙', '设置', () => api.openModal('settings'), 'btn-settings'),
    tab('⌂', '主菜单', () => api.goScreen('menu'), 'btn-menu'),
  );
  head.append(hbtns);
  screen.append(head);

  // ---- body: left chapter pager + right briefing
  const body = h('div', { class: 'map-body' });
  const main = h('div', { class: 'map-main', attrs: { 'data-testid': 'map-main' } });

  // chapter banner
  const banner = h('div', {
    class: `chapter-banner${regOpen ? '' : ' locked'}`,
    attrs: { style: `--racc:${reg.palette[2]};--rbg:${reg.palette[0]}`, 'data-testid': 'chapter-banner' },
  });
  const bimg = h('img', { class: 'chapter-art', attrs: { src: chapterArtUrl(chapterIdx), alt: '', draggable: 'false' } });
  const bshade = h('div', { class: 'chapter-shade' });
  const [bno, bsub] = (reg.subtitle.split(' · ') as [string, string]);
  const binfo = h('div', { class: 'chapter-info' }, [
    h('div', { class: 'chapter-no', text: `${bno || CHAPTER_NAMES[chapterIdx]} · 第 ${chapterIdx + 1} / ${REGIONS.length} 章` }),
    h('div', { class: 'chapter-name', text: reg.name }),
    h('div', { class: 'chapter-sub', text: bsub ?? '' }),
    h('p', { class: 'chapter-desc', text: reg.desc }),
  ]);
  const chapterDoneText = (id: string, allCleared: boolean): string => {
    if (!allCleared) return '已通关';
    if (id === 'longnight') return nightSeen ? '长夜已尽' : '已通关';
    if (id === 'astral') return finaleSeen ? '远火长明' : '已通关';
    if (id === 'mire') return beyondSeen ? '余烬之外' : '已通关';
    return '已通关';
  };
  const bside = h('div', { class: 'chapter-side' }, [
    h('div', { class: 'chapter-stars' }, [h('i', { class: 'ico ico-star' }), h('b', { text: `${regStars}/${regLevels.length * 3}` })]),
    h('span', {
      class: `chapter-state${regOpen ? (regCleared ? ' done' : '') : ' locked'}`,
      text: regOpen ? (regCleared ? chapterDoneText(reg.id, regCleared) : '征战中') : '🔒 未解锁',
    }),
    regOpen ? h('span', { class: 'chapter-hard', text: `困难 ${regHardDone}/${regLevels.length}` }) : null,
  ]);
  banner.append(bimg, bshade, binfo, bside);
  if (!regOpen) {
    const prev = REGIONS[chapterIdx - 1];
    banner.append(h('div', { class: 'chapter-lockmsg', text: `🔒 通关「${prev?.name ?? '上一章'}」后解锁` }));
  }

  // chapter nav: arrows + chapter chips (13 chapters: 7 + 6 grid on wide screens)
  const nav = h('div', { class: 'chapter-nav' });
  const atEdge = (d: -1 | 1) => (d < 0 ? chapterIdx === 0 : chapterIdx === REGIONS.length - 1);
  const arrow = (d: -1 | 1, testid: string) => h('button', {
    class: `chapter-arrow${atEdge(d) ? ' edge' : ''}`,
    attrs: { 'data-testid': testid, 'aria-label': d < 0 ? '上一章' : '下一章' },
    text: d < 0 ? '◀' : '▶',
    on: { click: () => api.setMapChapter(chapterIdx + d) },
  });
  const chips = h('div', { class: 'chapter-chips' });
  REGIONS.forEach((r, i) => {
    const open = isRegionUnlocked(r.id, cleared);
    const lvls = LEVELS.filter((l) => l.region === r.id);
    const st = lvls.reduce((n, l) => n + (save.levels[l.id]?.normal?.stars ?? 0), 0);
    const doneAll = open && lvls.every((l) => save.levels[l.id]?.normal?.cleared);
    chips.append(h('button', {
      class: `chapter-chip${i === chapterIdx ? ' active' : ''}${open ? '' : ' locked'}${doneAll ? ' done' : ''}`,
      attrs: { 'data-testid': `chapter-${i + 1}`, title: `${r.subtitle} · ${r.name}` },
      on: { click: () => api.setMapChapter(i) },
    }, [
      h('span', { class: 'cc-top' }, [h('i', { class: 'cc-no', text: `${i + 1}` }), h('b', { text: r.name })]),
      h('small', { text: open ? `★ ${st}/${lvls.length * 3}` : '🔒 未解锁' }),
    ]));
  });
  nav.append(arrow(-1, 'chapter-prev'), chips, arrow(1, 'chapter-next'));

  // chapter panes: all 39 level cards stay in the DOM, only the active chapter is visible
  const panes = h('div', { class: 'chapter-panes' });
  REGIONS.forEach((r, ci) => {
    const open = isRegionUnlocked(r.id, cleared);
    const pane = h('div', { class: `chapter-pane${ci === chapterIdx ? '' : ' hidden'}`, attrs: { 'data-region': r.id } });
    const cards = h('div', { class: 'level-cards' });
    for (const lv of LEVELS.filter((l) => l.region === r.id)) {
      const rec = save.levels[lv.id];
      const lvOpen = open && isLevelUnlocked(lv.id, cleared);
      const stars = rec?.normal?.stars ?? 0;
      const card = h('button', {
        class: `level-card${api.mapLevel === lv.id ? ' selected' : ''}${rec?.normal?.cleared ? ' cleared' : ''}${lvOpen ? '' : ' locked'}`,
        attrs: { 'data-testid': `level-${lv.id}`, 'aria-label': `第 ${lv.index + 1} 战 ${lv.name}` },
        on: {
          click: () => {
            if (!lvOpen) { api.play('click2'); return; }
            api.play('click');
            api.focusMapLevel(lv.id);
          },
        },
      });
      const portrait = h('div', { class: 'level-portrait' });
      const pimg = h('img', { attrs: { alt: '', draggable: 'false' } });
      pimg.src = levelArt(lv);
      portrait.append(pimg);
      const tail = lv.subtitle.split(' · ')[1] ?? '';
      const headEl = h('div', { class: 'lc-head' }, [
        h('div', { class: 'level-no', text: `第 ${lv.index + 1} 战${tail ? ` · ${tail}` : ''}` }),
        h('div', { class: 'level-name', text: lv.name }),
        h('div', { class: 'lc-stars', html: starsHtml(stars) }),
      ]);
      const desc = h('p', { class: 'lc-desc', text: lv.desc });
      const flags = h('div', { class: 'level-flags' }, [
        h('span', { class: `flag${rec?.normal?.cleared ? ' on' : ''}`, text: '普', attrs: { title: '普通难度' } }),
        h('span', { class: `flag hard${rec?.hard?.cleared ? ' on' : ''}`, text: '困', attrs: { title: '困难难度（通关普通后开放）' } }),
        recommended && recommended.id === lv.id ? h('span', { class: 'next-badge', attrs: { title: '推荐下一战：从这里继续' }, text: '▶ 推荐' }) : null,
        rec?.normal?.cleared ? h('span', { class: 'lc-cleared', text: '✓ 已通关' }) : null,
      ]);
      card.append(h('div', { class: 'lc-top' }, [portrait, headEl]), desc, flags);
      if (!lvOpen) card.append(h('div', { class: 'level-lock', text: '🔒' }));
      cards.append(card);
    }
    pane.append(cards);
    panes.append(pane);
  });

  const hintRow = h('div', { class: 'map-wheel', attrs: { 'data-testid': 'map-wheel-hint' } }, [
    h('span', {}, [h('b', { text: '滚轮' }), ' / ', h('b', { text: '◀ ▶' }), ' / 左右滑动']),
    h('span', { text: '切换章节' }),
    h('span', { class: 'mw-dot', text: '·' }),
    h('span', { text: '点击关卡卡片查看简报' }),
    h('span', { class: 'mw-dots' }, REGIONS.map((_, i) => h('i', { class: i === chapterIdx ? 'on' : '' }))),
  ]);

  main.append(banner, nav, panes, hintRow);

  // wheel flips chapters (throttled so a single flick never skips two chapters)
  main.addEventListener('wheel', (e) => {
    e.preventDefault();
    const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(d) < 4) return;
    const now = performance.now();
    if (now - lastChapterWheel < 380) return;
    lastChapterWheel = now;
    api.setMapChapter(api.mapChapter + (d > 0 ? 1 : -1));
  }, { passive: false });
  // touch swipe flips chapters too
  let swipe: { x: number; y: number } | null = null;
  main.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') swipe = { x: e.clientX, y: e.clientY };
  });
  main.addEventListener('pointerup', (e) => {
    if (!swipe || e.pointerType !== 'touch') return;
    const dx = e.clientX - swipe.x;
    const dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) api.setMapChapter(api.mapChapter + (dx < 0 ? 1 : -1));
  });
  main.addEventListener('pointercancel', () => { swipe = null; });

  // ---- briefing panel (body scrolls, hero + difficulty + start stay pinned at the bottom)
  const brief = h('div', { class: 'brief', attrs: { 'data-testid': 'briefing' } });
  const open = regOpen && isLevelUnlocked(sel.id, cleared);
  if (!open) {
    brief.append(h('div', { class: 'brief-empty' }, [h('div', { class: 'be-lock', text: '🔒' }), h('b', { text: '该关卡尚未解锁' }), h('small', { text: '通关前置关卡后即可挑战' })]));
  } else {
    const rec = save.levels[sel.id];
    const hardOpen = !!rec?.normal?.cleared;
    const diff: Difficulty = api.mapDiff === 'hard' && hardOpen ? 'hard' : 'normal';
    const readonlyRec = rec?.[diff] ?? null;
    const bscroll = h('div', { class: 'brief-scroll' });
    bscroll.append(
      h('div', { class: 'brief-head' }, [
        h('div', {}, [
          h('div', { class: 'brief-title', text: sel.name }),
          h('div', { class: 'brief-sub', text: `${REGION_MAP[sel.region].name} · ${sel.subtitle}` }),
        ]),
        h('div', { class: 'brief-stars', html: starsHtml(readonlyRec?.stars ?? 0) }),
      ]),
      h('div', { class: 'brief-desc', text: sel.desc }),
    );
    if (sel.story?.length) {
      bscroll.append(
        h('div', { class: 'brief-story', attrs: { 'data-testid': 'brief-story' } }, sel.story.map((line) =>
          line.who
            ? h('p', { class: 'story-line has-who' }, [
                h('b', { class: 'story-who', text: line.who, attrs: { style: `color:${speakerColor(line.who)}` } }),
                h('span', { text: line.text }),
              ])
            : h('p', { class: 'story-line narr', text: line.text }),
        )),
      );
    }
    bscroll.append(h('div', { class: 'brief-tip', text: `军师提示：${sel.tip}` }));
    const seen = new Map<string, number>();
    for (const w of sel.waves) for (const g of w.groups) seen.set(g.type, (seen.get(g.type) ?? 0) + 1);
    const chipsRow = h('div', { class: 'enemy-chips' });
    for (const [type] of seen) {
      const def = ENEMY_MAP[type];
      if (!def) continue;
      const img = h('img', { attrs: { alt: def.name } });
      img.src = spriteDataUrl(`enemy:${type}`, 1);
      chipsRow.append(h('div', { class: `echip${def.boss ? ' boss' : ''}`, attrs: { title: def.name } }, [img, def.name]));
    }
    bscroll.append(h('div', { class: 'brief-sec', text: '敌情预报' }), chipsRow);

    const meta = h('div', { class: 'brief-meta' });
    meta.append(
      h('div', { class: 'meta-box' }, [h('b', { text: `${sel.waves.length}` }), h('span', { text: '波次' })]),
      h('div', { class: 'meta-box' }, [h('b', { text: `${sel.startGold}` }), h('span', { text: '初始金币' })]),
      h('div', { class: 'meta-box' }, [h('b', { text: `${sel.lives}` }), h('span', { text: '守备之火' })]),
      h('div', { class: 'meta-box' }, [h('b', { text: `${kingdomGoldReward(sel.index, diff, 3, !rec?.[diff]?.cleared)}` }), h('span', { text: '王国金币' })]),
    );
    bscroll.append(meta);

    const bfoot = h('div', { class: 'brief-foot' });
    const heroRow = h('div', { class: 'brief-hero', attrs: { 'data-testid': 'brief-hero' } });
    const hpImg = h('img', { class: 'bh-portrait', attrs: { alt: heroDef.name } });
    const pUrl = portraitUrl(activeHeroId);
    hpImg.src = pUrl ?? spriteDataUrl(`hero:${activeHeroId}`, 2);
    hpImg.style.imageRendering = pUrl ? 'auto' : 'pixelated';
    heroRow.append(
      hpImg,
      h('div', { class: 'bh-info' }, [
        h('b', { text: heroDef.name }),
        h('small', { text: `${heroDef.roleLabel} · Lv.${heroProg.level} · ${heroDef.skillName}` }),
      ]),
      h('button', { class: 'btn btn-sm', text: '更换英雄', attrs: { 'data-testid': 'btn-pick-hero' }, on: { click: () => { api.play('page'); api.openModal('heroes'); } } }),
    );
    const toggle = h('div', { class: 'diff-toggle' });
    const normalBtn = h('button', {
      class: `diff-btn${diff === 'normal' ? ' active' : ''}`, attrs: { 'data-testid': 'diff-normal' },
      on: { click: () => { api.play('click'); api.mapDiff = 'normal'; api.rerender(); } },
    }, ['普通难度', h('small', { text: rec?.normal ? `最佳 ${rec.normal.stars}★ · 生命 ${rec.normal.bestLives}` : '适合熟悉关卡' })]);
    const hardBtn = h('button', {
      class: `diff-btn hard${diff === 'hard' ? ' active' : ''}${hardOpen ? '' : ' locked'}`, attrs: { 'data-testid': 'diff-hard', 'aria-disabled': hardOpen ? 'false' : 'true' },
      on: { click: () => { if (!hardOpen) { api.play('click2'); return; } api.play('click'); api.mapDiff = 'hard'; api.rerender(); } },
    }, ['困难难度', h('small', { text: !hardOpen ? '🔒 通关普通难度后开放' : rec?.hard ? `最佳 ${rec.hard.stars}★ · 生命 ${rec.hard.bestLives}` : '敌人更强 · 额外波次' })]);
    hardBtn.title = hardOpen ? '困难模式：敌人更强并追加额外波次' : '先通关本关普通难度后开放';
    toggle.append(normalBtn, hardBtn);
    const startBtn = h('button', {
      class: 'btn btn-primary brief-start', attrs: { 'data-testid': 'btn-battle' },
      text: diff === 'hard' ? '困难模式 · 开始战斗' : '开始战斗',
      on: { click: () => { api.play('click'); api.startLevel(sel.id, diff); } },
    });
    bfoot.append(heroRow, toggle, startBtn);
    brief.append(bscroll, bfoot);
  }
  body.append(main, brief);
  screen.append(body);
  root.append(screen);
  void regCleared;
  void calcStars;
}

// ---------------------------------------------------------------- modals ----
export function renderModal(root: HTMLElement, api: UIApi, kind: Exclude<ModalKind, null>): void {
  const save = api.save;
  const overlay = h('div', { class: 'overlay', attrs: { 'data-testid': `modal-${kind}` } });
  const close = () => { api.play('click2'); api.closeModal(); };
  let title = '';
  let body: HTMLElement;
  let wide = true;
  switch (kind) {
    case 'tech':
      title = '王国科技树';
      body = techBody(api);
      break;
    case 'heroes':
      title = '英雄名册';
      body = heroesBody(api);
      break;
    case 'lore':
      title = '世界编年史';
      body = loreBody(api);
      break;
    case 'story':
      title = '';
      wide = false;
      body = storyBody(api);
      break;
    case 'codex':
      title = '怪物图鉴';
      body = codexBody(api);
      break;
    case 'achievements':
      title = '成就殿堂';
      body = achievementsBody(save);
      break;
    case 'relics':
      title = '圣物阁';
      body = relicsBody(api);
      break;
    case 'trials':
      title = '余烬试炼';
      body = trialsBody(api);
      break;
    case 'settings':
      title = '设置';
      wide = false;
      body = settingsBody(api);
      break;
    case 'help':
      title = '玩法说明';
      body = helpBody();
      break;
    default:
      title = '制作信息';
      wide = false;
      body = creditsBody();
      break;
  }
  const modal = h('div', { class: `modal${wide ? ' wide' : ''} modal-${kind}${kind === 'story' ? ' story-modal' : ''}` });
  if (kind === 'story') {
    const artIdx = STORY_ART[api.storyId ?? ''] ?? 5;
    modal.style.setProperty('--sart', `url("${chapterArtUrl(artIdx)}")`);
    modal.append(body);
  } else {
    modal.append(
      h('div', { class: 'modal-head' }, [
        h('div', { class: 'modal-title', text: title }),
        h('button', { class: 'modal-close', text: '✕', attrs: { 'aria-label': '关闭', 'data-testid': 'modal-close' }, on: { click: close } }),
      ]),
    );
    const bodyWrap = h('div', { class: 'modal-body' });
    bodyWrap.append(body);
    modal.append(bodyWrap);
  }
  overlay.append(modal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  root.append(overlay);
}

function techBody(api: UIApi): HTMLElement {
  const save = api.save;
  const bonus = techBonus(save.tech);
  const wrap = h('div', {});
  const top = h('div', { class: 'brief-tip', attrs: { style: 'margin-bottom:8px' } });
  top.textContent = `王国金币 ${save.kingdomGold} · 科技永久生效并作用于所有关卡。当前加成：物理塔伤害 +${Math.round((bonus.physicalDmgMult - 1) * 100)}%，射程 +${Math.round((bonus.rangeMult - 1) * 100)}%，士兵 +${Math.round((bonus.soldierMult - 1) * 100)}%，英雄攻击 +${Math.round((bonus.heroDmgMult - 1) * 100)}%，开局金币 +${bonus.startGold}，守备之火 +${bonus.extraLives}。`;
  wrap.append(top);
  const cols = h('div', { class: 'tech-cols' });
  for (const br of TECH_BRANCHES) {
    const col = h('div', { class: 'tech-col' });
    col.append(h('div', { class: 'tech-branch', text: br.name }));
    for (const t of TECHS.filter((x) => x.branch === br.id)) {
      const lv = save.tech[t.id] ?? 0;
      const maxed = lv >= t.maxLevel;
      const locked = techLocked(t.id, save.tech);
      const cost = techCost(t.id, lv);
      const card = h('div', { class: `tech-card${maxed ? ' maxed' : ''}${locked ? ' locked' : ''}`, attrs: { 'data-tech': t.id } });
      const glyph = h('div', { class: 'tech-glyph', text: TECH_GLYPH[t.id] ?? '✦' });
      const info = h('div', { class: 'tech-info' });
      info.append(
        h('div', { class: 'tech-name', text: t.name }),
        h('div', { class: 'tech-cur', text: lv > 0 ? t.fmt(t.perLevel * lv) : t.desc }),
        h('div', { class: 'tech-desc', text: maxed ? '已达到最高等级' : `${t.desc} 下一级：${t.fmt(t.perLevel * (lv + 1))}` }),
      );
      if (locked && t.requires) info.append(h('div', { class: 'tech-desc', attrs: { style: 'color:#f08a6a' }, text: `需要「${TECH_MAP[t.requires.id]?.name}」达到 ${t.requires.level} 级` }));
      const side = h('div', { class: 'tech-side' });
      const pips = h('div', { class: 'tech-pips' });
      for (let i = 0; i < t.maxLevel; i++) pips.append(h('i', { class: i < lv ? 'on' : '' }));
      side.append(pips);
      if (!maxed && cost != null) {
        const buy = h('button', { class: 'tech-buy', attrs: { 'data-testid': `buy-${t.id}` }, on: { click: () => api.buyTech(t.id) } }, [h('i', { class: 'ico ico-coin', attrs: { style: 'width:12px;height:12px' } }), `${cost}`]);
        buy.disabled = locked || save.kingdomGold < cost;
        side.append(buy);
      } else {
        side.append(h('div', { class: 'tech-cur', text: 'MAX' }));
      }
      card.append(glyph, info, side);
      col.append(card);
    }
    cols.append(col);
  }
  wrap.append(cols);
  return wrap;
}

const TECH_GLYPH: Record<string, string> = {
  arrow: '箭', eye: '目', shield: '盾', hammer: '锤', scroll: '卷', sword: '刃', heart: '心',
  meteor: '陨', flame: '焰', coin: '金', chest: '赐', castle: '城', tower: '塔', hero: '骑',
};

function codexBody(api: UIApi): HTMLElement {
  const save = api.save;
  const wrap = h('div', { class: 'codex-wrap' });
  const unlocked = new Set(save.codex);
  if (!api.codexSel || !ENEMY_MAP[api.codexSel]) api.codexSel = ENEMIES[0].id;
  const sel = ENEMY_MAP[api.codexSel];
  const grid = h('div', { class: 'codex-grid' });
  for (const e of ENEMIES) {
    const known = unlocked.has(e.id);
    const card = h('button', {
      class: `codex-card${api.codexSel === e.id ? ' selected' : ''}${known ? '' : ' locked'}${e.boss ? ' boss' : ''}`,
      attrs: { 'data-testid': `codex-${e.id}` },
      on: { click: () => { api.play('click'); api.codexSel = e.id; api.rerender(); } },
    });
    const img = h('img', { attrs: { alt: known ? e.name : '未知' } });
    const spr = enemySprite(e.id);
    const c = document.createElement('canvas');
    c.width = 46;
    c.height = 46;
    const cx = c.getContext('2d')!;
    cx.imageSmoothingEnabled = false;
    const k = Math.min(46 / spr.width, 46 / spr.height);
    const dw = spr.width * k;
    const dh = spr.height * k;
    cx.drawImage(spr, (46 - dw) / 2, (46 - dh) / 2, dw, dh);
    img.src = c.toDataURL('image/png');
    card.append(img, h('span', { text: known ? e.name : '？？？' }));
    if (e.boss) card.append(h('span', { class: 'c-mark', text: '首领' }));
    grid.append(card);
  }
  wrap.append(grid);

  const detail = h('div', { class: 'codex-detail', attrs: { 'data-testid': 'codex-detail' } });
  const known = unlocked.has(sel.id);
  if (!known) {
    detail.append(h('h3', { text: '？？？' }), h('div', { class: 'cd-title', text: '尚未遭遇的敌人' }));
    detail.append(h('div', { class: 'codex-text', text: '在战斗途中遭遇该敌人后，图鉴会自动收录它的情报。' }));
    detail.append(h('div', { class: 'codex-text hint', text: `线索：${sel.hint}` }));
  } else {
    const portrait = h('div', { class: `codex-portrait${portraitUrl(sel.id) ? ' painted' : ''}` });
    const pUrl = portraitUrl(sel.id);
    const img = h('img', { attrs: { alt: sel.name } });
    if (pUrl) {
      img.src = pUrl;
      img.className = 'cd-painted';
    } else {
      img.src = spriteDataUrl(`enemy:${sel.id}`, sel.boss ? 2 : 3);
      img.style.imageRendering = 'pixelated';
    }
    portrait.append(img);
    detail.append(h('h3', { text: sel.name }), h('div', { class: 'cd-title', text: sel.title }), portrait);
    const tags = h('div', {});
    for (const tg of ENEMY_TAGS) if (sel[tg.key]) tags.append(h('span', { class: 'tag', text: tg.label }));
    detail.append(tags);
    const stats = h('div', { class: 'codex-stats' });
    const row = (k: string, v: string) => stats.append(h('div', {}, [k, h('b', { text: v })]));
    row('生命', `${sel.hp}`);
    row('速度', `${sel.speed}`);
    row('护甲', `${sel.armor}`);
    row('魔抗', `${Math.round(sel.mr * 100)}%`);
    row('攻击', `${sel.dmg}`);
    row('攻速', `${sel.attackInterval}s`);
    row('赏金', `${sel.gold}`);
    row('漏怪', `${sel.livesCost ?? 1} 火`);
    detail.append(stats);
    detail.append(h('div', { class: 'codex-text', text: sel.desc }), h('div', { class: 'codex-text hint', text: `对策：${sel.hint}` }), h('div', { class: 'codex-text', attrs: { style: 'color:#9a8aa6;font-style:italic' }, text: sel.lore }));
  }
  wrap.append(detail);
  return wrap;
}

function achievementsBody(save: SaveData): HTMLElement {
  const grid = h('div', { class: 'ach-grid' });
  let done = 0;
  for (const a of ACHIEVEMENTS) {
    const on = !!save.achievements[a.id];
    if (on) done++;
    const card = h('div', { class: `ach-card${on ? ' on' : ''}`, attrs: { 'data-testid': `ach-${a.id}` } });
    const prog = a.progress ? a.progress(save) : '';
    let pct = 0;
    const m = /(\d+)\/(\d+)/.exec(prog);
    if (m) pct = Math.min(100, (Number(m[1]) / Number(m[2])) * 100);
    card.append(
      h('div', { class: 'ach-icon' }, [h('img', { attrs: { src: achIconUrl(a.icon), alt: '', draggable: 'false', 'data-icon': a.icon } })]),
      h('div', { class: 'ach-info' }, [
        h('div', { class: 'ach-name' }, [a.name, a.group === 'trial' ? h('em', { class: 'ach-tag tag-trial', text: '试炼' }) : a.group === 'beyond' ? h('em', { class: 'ach-tag tag-beyond', text: '余烬之外' }) : null]),
        h('div', { class: 'ach-desc', text: a.desc }),
        h('div', { class: 'ach-prog' }, [h('i', { attrs: { style: `width:${on ? 100 : pct}%` } })]),
      ]),
    );
    const rw = h('div', { class: 'ach-reward' }, [on ? '已达成' : `${prog || ''}`, h('small', { text: `+${a.reward} 金币` })]);
    card.append(rw);
    grid.append(card);
  }
  const wrap = h('div', {});
  wrap.append(h('div', { class: 'brief-tip', text: `已达成 ${done}/${ACHIEVEMENTS.length} 项成就。每一枚徽章都有专属的像素图案——达成成就将获得王国金币奖励，用于解锁科技树。` }));
  wrap.append(grid);
  return wrap;
}

// ------------------------------------------------------------- reliquary ---
function relicsBody(api: UIApi): HTMLElement {
  const save = api.save;
  const prog = relicProgress(save);
  const owned = (id: string) => save.relics.includes(id) || !!RELIC_MAP[id]?.unlocked(save);
  const wrap = h('div', { class: 'relic-wrap' });
  wrap.append(h('div', {
    class: 'brief-tip', attrs: { 'data-testid': 'relic-progress' },
    text: `圣物阁：已收集 ${prog.got}/${prog.total} 件圣物。每一件都是某处远土、某位对手或某段征途留下的纪念——它们不入战斗数值，只入你的收藏。`,
  }));
  const tally = h('div', { class: 'relic-tally' });
  (['common', 'rare', 'epic', 'legendary'] as const).forEach((rar) => {
    const list = RELICS.filter((r) => r.rarity === rar);
    const got = list.filter((r) => owned(r.id)).length;
    tally.append(h('span', { class: 'relic-pill', attrs: { style: `--rtint:${RELIC_RARITY[rar].color}` } }, [`${RELIC_RARITY[rar].name} `, h('b', { text: `${got}/${list.length}` })]));
  });
  wrap.append(tally);

  if (!api.relicSel || !RELIC_MAP[api.relicSel]) {
    api.relicSel = (RELICS.find((r) => owned(r.id)) ?? RELICS[0]).id;
  }
  const grid = h('div', { class: 'relic-grid' });
  for (const r of RELICS) {
    const on = owned(r.id);
    const card = h('button', {
      class: `relic-card r-${r.rarity}${on ? ' on' : ' locked'}${api.relicSel === r.id ? ' selected' : ''}`,
      attrs: { 'data-testid': `relic-${r.id}`, style: `--rtint:${r.tint}`, title: on ? `${r.name} · ${r.title}` : r.how },
      on: { click: () => { api.play('click'); api.relicSel = r.id; api.rerender(); } },
    }, [
      h('span', { class: 'relic-icon', text: on ? r.glyph : '?' }),
      h('b', { text: on ? r.name : '？？？' }),
      h('small', { text: RELIC_RARITY[r.rarity].name }),
    ]);
    grid.append(card);
  }
  const sel = RELIC_MAP[api.relicSel];
  const selOn = owned(sel.id);
  const detail = h('div', { class: `relic-detail r-${sel.rarity}${selOn ? '' : ' locked'}`, attrs: { 'data-testid': 'relic-detail', style: `--rtint:${sel.tint}` } });
  detail.append(
    h('div', { class: 'relic-badge' }, [h('span', { class: 'relic-glyph', text: selOn ? sel.glyph : '?' })]),
    h('div', { class: 'relic-rar', text: RELIC_RARITY[sel.rarity].name }),
    h('h3', { text: selOn ? sel.name : '？？？' }),
    h('div', { class: 'relic-sub', text: selOn ? sel.title : '尚未入阁的圣物' }),
    h('p', { class: 'relic-text', text: selOn ? sel.desc : '这件圣物还沉睡在远土的某个角落。' }),
    h('div', { class: 'relic-how', attrs: { 'data-testid': 'relic-how' }, text: selOn ? `✓ 已入阁 · ${sel.how}` : `🔒 入阁方式：${sel.how}` }),
  );
  wrap.append(h('div', { class: 'relic-cols' }, [grid, detail]));
  return wrap;
}

// ------------------------------------------------------------ hero roster ---
function heroesBody(api: UIApi): HTMLElement {
  const save = api.save;
  const wrap = h('div', { class: 'hero-wrap' });
  if (!api.heroSel || !HERO_MAP[api.heroSel]) api.heroSel = HERO_MAP[save.activeHero] ? save.activeHero : 'arthur';
  wrap.append(h('div', {
    class: 'brief-tip', attrs: { 'data-testid': 'hero-tip' },
    text: `已招募 ${unlockedHeroCount(save)}/${HEROES.length} 位守火人。每位英雄有独立的等级、攻击方式与技能：近战英雄站在路上拦截敌人，远程英雄在后方输出、不阻挡敌人。点击「出战」即可在下一场战斗换上他。`,
  }));
  const grid = h('div', { class: 'hero-grid' });
  for (const def of HEROES) {
    const unlocked = isHeroUnlocked(save, def.id);
    const prog = save.heroes[def.id] ?? { level: 1, xp: 0 };
    const active = save.activeHero === def.id;
    const nextXp = heroXpToNext(prog.level);
    const pUrl = portraitUrl(def.id);
    const card = h('div', {
      class: `hero-roster${active ? ' active' : ''}${unlocked ? '' : ' locked'}${api.heroSel === def.id ? ' selected' : ''}`,
      attrs: { 'data-testid': `hero-${def.id}`, style: `--hacc:${def.accent}` },
      on: {
        click: () => {
          if (!unlocked || api.heroSel === def.id) return;
          api.play('page');
          api.heroSel = def.id;
          api.rerender();
        },
      },
    });
    // painted portrait with the hero's role ribbon
    const art = h('div', { class: 'hr-portrait' });
    const img = h('img', { class: `hr-art${unlocked ? '' : ' silhouette'}`, attrs: { alt: unlocked ? def.name : '未知守火人', draggable: 'false' } });
    img.src = pUrl ?? spriteDataUrl(`hero:${def.id}`, 3);
    if (!pUrl) img.style.imageRendering = 'pixelated';
    art.append(img, h('span', { class: 'hr-role', text: def.roleLabel }));
    if (active) art.append(h('span', { class: 'hr-active', text: '出战中' }));

    const main = h('div', { class: 'hr-main' });
    const epithet = def.name.split('·')[1] ?? '';
    main.append(h('div', { class: 'hero-roster-head' }, [
      h('b', { text: unlocked ? def.name.split('·')[0] : '？？？' }),
      h('small', { text: unlocked ? `${epithet} · ${def.roleLabel}` : '尚未加入的守火人' }),
    ]));
    if (!unlocked) {
      main.append(h('p', { class: 'hero-roster-desc', text: '这位守火人尚未加入征途。' }));
      card.append(art, main);
      card.append(h('div', { class: 'hero-roster-lock', attrs: { 'data-testid': `lock-${def.id}` }, text: `🔒 ${def.unlockText}` }));
      card.append(h('button', { class: 'btn btn-sm hero-pick', text: '尚未招募', attrs: { 'data-testid': `pick-${def.id}`, disabled: 'disabled' } }));
    } else {
      main.append(h('p', { class: 'hero-roster-desc', text: def.desc }));
      const lvRow = h('div', { class: 'hero-roster-lv' });
      lvRow.append(
        h('span', { text: `Lv.${prog.level}` }),
        h('i', { class: 'hero-xp-bar' }, [h('b', { attrs: { style: `width:${Math.min(100, Math.round((prog.xp / nextXp) * 100))}%` } })]),
        h('small', { text: `${prog.xp}/${nextXp} 经验` }),
      );
      main.append(lvRow);
      const stats = h('div', { class: 'hero-roster-stats' });
      const st = (k: string, v: string) => stats.append(h('span', {}, [k, h('b', { text: v })]));
      st('生命', `${def.hp}`); st('攻击', `${def.dmg}`); st('护甲', `${def.armor}`); st('射程', `${def.range}`); st('攻速', `${def.attackInterval}s`);
      main.append(stats);
      card.append(art, main);
      card.append(h('div', { class: 'hero-roster-skill' }, [
        h('b', { text: `${def.skillName}（Q）` }),
        h('span', { text: def.skillDesc }),
        h('small', { text: `冷却 ${def.skillCooldown} 秒` }),
      ]));
      const btn = h('button', {
        class: `btn btn-sm hero-pick${active ? '' : ' btn-primary'}`,
        text: active ? '✓ 已出战' : '出战',
        attrs: active ? { 'data-testid': `active-${def.id}`, disabled: 'disabled' } : { 'data-testid': `pick-${def.id}` },
        on: { click: (e) => { e.stopPropagation(); api.selectHero(def.id); } },
      });
      card.append(h('div', { class: 'hr-foot' }, [h('span', { class: 'hr-hint', text: active ? '当前出战英雄' : '点击换上这位守火人' }), btn]));
    }
    grid.append(card);
  }
  wrap.append(grid);
  return wrap;
}

// ------------------------------------------------------------ world book ---
function loreBody(api: UIApi): HTMLElement {
  const save = api.save;
  if (!LORE_CATEGORIES.some((c) => c.id === api.loreCat)) api.loreCat = 'chapter';
  const wrap = h('div', { class: 'lore-wrap' });
  const all = loreProgress(save);
  const catDef = LORE_CATEGORIES.find((c) => c.id === api.loreCat) ?? LORE_CATEGORIES[0];
  wrap.append(h('div', {
    class: 'brief-tip', attrs: { 'data-testid': 'lore-progress' },
    text: `世界编年史：已收集 ${all.got}/${all.total} 条 · ${catDef.desc}。走过更多战役、换一位英雄再战，缺失的篇章会逐步显形。`,
  }));
  const tabs = h('div', { class: 'lore-tabs' });
  for (const c of LORE_CATEGORIES) {
    const p = loreProgress(save, c.id);
    tabs.append(h('button', {
      class: `lore-tab${api.loreCat === c.id ? ' active' : ''}`,
      attrs: { 'data-testid': `lore-tab-${c.id}` },
      on: { click: () => { api.play('page'); api.loreCat = c.id; api.loreSel = null; api.rerender(); } },
    }, [h('b', { text: `${c.glyph} ${c.name}` }), h('small', { text: `${p.got}/${p.total}` })]));
  }
  wrap.append(tabs);
  const entries = LORE.filter((e) => e.cat === api.loreCat);
  const cur = api.loreSel ? LORE_MAP[api.loreSel] : null;
  if (!cur || cur.cat !== api.loreCat) {
    const firstOpen = entries.find((e) => e.unlocked(save)) ?? entries[0];
    api.loreSel = firstOpen?.id ?? null;
  }
  const list = h('div', { class: 'lore-list', attrs: { 'data-testid': 'lore-list' } });
  for (const e of entries) {
    const known = e.unlocked(save);
    list.append(h('button', {
      class: `lore-item${api.loreSel === e.id ? ' selected' : ''}${known ? '' : ' locked'}`,
      attrs: { 'data-testid': `lore-item-${e.id}` },
      on: { click: () => { api.play('click'); api.loreSel = e.id; api.rerender(); } },
    }, [
      h('b', { text: known ? e.title : '？？？' }),
      h('small', { text: known ? (e.subtitle ?? '') : `🔒 ${e.how}` }),
    ]));
  }
  const detail = h('div', { class: 'lore-detail', attrs: { 'data-testid': 'lore-detail' } });
  const sel = api.loreSel ? LORE_MAP[api.loreSel] : null;
  if (!sel) {
    detail.append(h('div', { class: 'lore-empty', text: '暂无条目' }));
  } else if (!sel.unlocked(save)) {
    detail.append(
      h('div', { class: 'lore-cat', text: `${catDef.name} · 未解锁` }),
      h('h3', { text: '？？？' }),
      h('div', { class: 'lore-sub', text: '尚未发现的历史' }),
      h('p', { class: 'lore-text', text: '这一页还藏在王国的迷雾里。' }),
      h('div', { class: 'lore-hint', attrs: { 'data-testid': 'lore-how' }, text: `解锁方式：${sel.how}` }),
    );
  } else {
    detail.append(
      h('div', { class: 'lore-cat', text: `${catDef.name} · 已收集` }),
      h('h3', { text: sel.title }),
      h('div', { class: 'lore-sub', text: sel.subtitle ?? '' }),
      ...sel.text.split('\n\n').map((p) => h('p', { class: 'lore-text', text: p })),
    );
  }
  wrap.append(h('div', { class: 'lore-cols' }, [list, detail]));
  // chapter cutscene replay shelf
  const replay = h('div', { class: 'story-replay' });
  replay.append(h('div', { class: 'brief-sec', text: '章节过场回放' }));
  const row = h('div', { class: 'story-replay-row' });
  for (const c of CUTSCENES) {
    const seen = save.seenStory.includes(c.id);
    const open = seen || c.when(save);
    row.append(h('button', {
      class: `story-replay-btn${seen ? '' : open ? ' ready' : ' locked'}`,
      attrs: { 'data-testid': `replay-${c.id}`, title: open ? `${c.chapter} · ${c.title}` : '继续推进征途后解锁' },
      on: { click: () => { if (!open) { api.play('click2'); return; } api.play('page'); api.watchStory(c.id); } },
    }, [
      h('small', { text: c.chapter }),
      h('b', { text: open ? c.title : '？？？' }),
      h('i', { text: seen ? '重温' : open ? '新' : '🔒' }),
    ]));
  }
  replay.append(row);
  wrap.append(replay);
  return wrap;
}

// ---------------------------------------------------------- story player ---
function storyBody(api: UIApi): HTMLElement {
  const c = (api.storyId && CUTSCENE_MAP[api.storyId]) || CUTSCENES[0];
  const lines = c.lines;
  const idx = Math.max(0, Math.min(lines.length - 1, api.storyLine));
  const line = lines[idx];
  const last = idx >= lines.length - 1;
  const stage = h('div', {
    class: 'story-stage',
    attrs: { 'data-testid': 'story-stage', style: `--sacc:${line.who ? speakerColor(line.who) : '#ffd76a'}` },
  });
  stage.append(
    h('div', { class: 'story-chapter', text: `${c.chapter}${c.subtitle ? ` · ${c.subtitle}` : ''}` }),
    h('div', { class: 'story-title', text: c.title }),
  );
  if (idx > 0) {
    const prev = h('div', { class: 'story-prev' });
    for (let i = Math.max(0, idx - 2); i < idx; i++) {
      const l = lines[i];
      prev.append(h('p', {}, [
        l.who ? h('b', { attrs: { style: `color:${speakerColor(l.who)}` }, text: `${l.who}：` }) : null,
        l.text,
      ]));
    }
    stage.append(prev);
  }
  const lineBox = h('div', { class: 'story-linebox story-enter', attrs: { 'data-testid': 'story-line' } });
  const col = h('div', { class: 'story-col' });
  if (line.who) {
    const role = speakerRole(line.who);
    col.append(h('div', { class: 'story-speaker' }, [
      h('b', { attrs: { style: `color:${speakerColor(line.who)}` }, text: line.who }),
      role ? h('small', { text: role }) : null,
    ]));
  } else {
    col.append(h('div', { class: 'story-speaker narr' }, [h('b', { text: '旁白' })]));
  }
  col.append(h('p', { class: 'story-text', text: line.text }));
  const pid = line.who ? SPEAKER_PORTRAIT[line.who] : undefined;
  let pUrl: string | null = null;
  let pixel = false;
  if (pid) {
    if (pid.startsWith('hero:') || pid.startsWith('enemy:')) {
      // V1.5 cast without a painted portrait: show their (upscaled) pixel sprite instead
      pUrl = spriteDataUrl(pid, 3);
      pixel = true;
    } else {
      pUrl = portraitUrl(pid);
    }
  }
  if (pUrl) {
    lineBox.classList.add('has-portrait');
    lineBox.append(col, h('img', { class: `story-portrait${pixel ? ' px' : ''}`, attrs: { src: pUrl, alt: line.who ?? '', draggable: 'false' } }));
  } else {
    lineBox.append(col);
  }
  stage.append(lineBox);
  const dots = h('div', { class: 'story-dots' });
  for (let i = 0; i < lines.length; i++) dots.append(h('i', { class: i === idx ? 'on' : i < idx ? 'done' : '' }));
  const controls = h('div', { class: 'story-controls' });
  controls.append(
    h('span', { class: 'story-count', attrs: { 'data-testid': 'story-count' }, text: `${idx + 1} / ${lines.length}` }),
    h('span', { class: 'story-keyhint', text: '空格 / → 下一句 · ← 上一句 · Esc 跳过' }),
    h('button', { class: 'btn btn-sm btn-ghost', text: '◂ 上一句', attrs: { 'data-testid': 'story-prev', ...(idx === 0 ? { disabled: 'disabled' } : {}) }, on: { click: () => api.retreatStory() } }),
    h('button', { class: 'btn btn-sm', text: '跳过', attrs: { 'data-testid': 'story-skip' }, on: { click: () => api.skipStory() } }),
    h('button', { class: 'btn btn-primary', text: last ? '结束 · 合上这一页' : '下一句 ▸', attrs: { 'data-testid': 'story-next' }, on: { click: () => api.advanceStory() } }),
  );
  stage.append(dots, controls);
  // tapping anywhere on the stage advances, like a visual novel
  stage.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('button')) return;
    api.advanceStory();
  });
  return stage;
}

function settingsBody(api: UIApi): HTMLElement {
  const save = api.save;
  const wrap = h('div', {});
  const mkSlider = (label: string, key: 'music' | 'sfx', testid: string) => {
    const val = h('span', { class: 'set-val', text: `${Math.round(save.settings[key] * 100)}%` });
    const input = h('input', {
      attrs: { type: 'range', min: '0', max: '100', value: String(Math.round(save.settings[key] * 100)), 'data-testid': testid },
      on: {
        input: (e) => {
          const v = Number((e.target as HTMLInputElement).value) / 100;
          save.settings[key] = v;
          val.textContent = `${Math.round(v * 100)}%`;
          api.applySettings();
        },
      },
    });
    return h('div', { class: 'set-row' }, [h('label', { text: label }), input, val]);
  };
  wrap.append(mkSlider('音乐音量', 'music', 'set-music'), mkSlider('音效音量', 'sfx', 'set-sfx'));
  const mkSwitch = (label: string, get: () => boolean, set: (v: boolean) => void, testid: string) => {
    const sw = h('button', { class: `switch${get() ? ' on' : ''}`, attrs: { 'data-testid': testid, 'aria-pressed': get() ? 'true' : 'false' }, on: { click: () => { set(!get()); sw.classList.toggle('on', get()); sw.setAttribute('aria-pressed', get() ? 'true' : 'false'); api.play('click'); api.applySettings(); } } }, [h('i')]);
    return h('div', { class: 'set-row' }, [h('label', { text: label }), sw]);
  };
  wrap.append(
    mkSwitch('静音（关闭全部声音）', () => save.settings.muted, (v) => (save.settings.muted = v), 'set-mute'),
    mkSwitch('伤害与金币飘字', () => save.settings.showDamage !== false, (v) => (save.settings.showDamage = v), 'set-damage'),
  );
  // fullscreen toggle (most useful on phones & tablets)
  const fsRow = h('div', { class: 'set-row' }, [
    h('label', { text: '全屏游玩（手机横屏更沉浸）' }),
    h('button', { class: 'btn btn-sm btn-primary', text: '切换全屏', attrs: { 'data-testid': 'btn-fullscreen' }, on: { click: () => { api.toggleFullscreen(); } } }),
  ]);
  wrap.append(fsRow);
  const resetRow = h('div', { class: 'set-row', attrs: { style: 'border-bottom:none;margin-top:6px' } });
  const resetBtn = h('button', { class: 'btn btn-sm btn-danger', text: '重置全部存档', attrs: { 'data-testid': 'btn-reset' } });
  let armed = false;
  resetBtn.addEventListener('click', () => {
    if (!armed) {
      armed = true;
      resetBtn.textContent = '再次点击确认重置';
      return;
    }
    api.resetSave();
  });
  resetRow.append(h('label', { text: '清除关卡进度、科技、成就与设置', attrs: { style: 'font-size:13px;color:#a898b0' } }), resetBtn);
  wrap.append(resetRow);
  wrap.append(h('div', { class: 'brief-tip', text: '所有进度自动保存在浏览器本地（LocalStorage），刷新或关闭页面都不会丢失。' }));
  return wrap;
}

function heroHelpLine(def: HeroDef): string {
  return `<b>${def.name}</b>（${def.roleLabel} · ${def.title}）：${def.desc} 技能 <b>${def.skillName}</b>（<kbd>Q</kbd>）——${def.skillDesc}`;
}

function helpBody(): HTMLElement {
  const grid = h('div', { class: 'help-grid' });
  const sec = (title: string, lines: string[]) => h('div', {}, [h('h4', { text: title }), ...lines.map((l) => h('div', { html: l }))]);
  const cn = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
  const word = (n: number) => cn[n] ?? String(n);
  grid.append(
    sec('目标', [
      '敌人沿道路涌向<b>守备之火</b>，漏过会损失生命。守住全部波次即可获胜；生命归零则失败。',
      `全篇共 <b>${word(REGIONS.length)}大区域 · ${LEVELS.length} 个关卡</b>，分为三部：第一部「最后的王国」6 章 18 关，从翠绿边境打到熄火长夜；第二部「远火篇」6 章 18 关，去潮汐海岸、赤沙荒漠、永冻冰原、晶簇秘境、浮空群岛与星陨天穹，点亮六座远火；第三部「余烬之外」（V2.1）1 章 3 关，走进余烬泽野，续写第十三章。`,
      '生命越完整星级越高：全守住 ★★★，损失不超过 40% ★★。',
    ]),
    sec(`${word(HEROES.length)}位守火人`, [
      '开局只有<b>亚瑟</b>；通关「翠绿边境」「霜铁要塞」「烬火王庭」后，<b>莱拉、塞拉、莉薇娅</b>会陆续加入；通关「潮汐海岸」招募潮歌祭司<b>弥拉</b>，通关「晶簇秘境」招募云隼骑手<b>凯尔</b>。点击地图右上角「英雄」或简报里的「更换英雄」随时切换。',
      '点击地面指挥英雄移动，英雄会自动攻击附近敌人。<b>近战</b>英雄会站在路上拦截地面敌人；<b>远程</b>英雄不阻挡敌人，但能射击飞行单位，并在更远处输出。',
      `每位英雄独立升级（局外经验来自每场战斗，最高 Lv.12），并拥有各自的 <kbd>Q</kbd> 技能：<br>${HEROES.map(heroHelpLine).join('<br>')}`,
    ]),
    sec('建造与升级', ['点击战场上的<b>圆形石台</b>，在环形菜单中选择防御塔（<kbd>1</kbd>~<kbd>6</kbd>，或用鼠标/手指点选）。', '点击已建成的塔可<b>升级</b>（4 级）、选择 2 条<b>专精</b>分支之一，或<b>出售</b>（返还 70%，需二次确认，5 秒内可撤销）。']),
    sec('六种防御塔', [TOWERS_HELP()]),
    sec('敌人与克制', [
      '<b>飞行</b>敌人无视士兵与火炮，用弓箭塔、法师塔、远程英雄或技能应对；<b>重甲</b>敌人需要法师塔或真实伤害。',
      '治疗者、萨满与首领需要优先集火；<b>符文石魔</b>双抗极高，靠英雄技能与集火磨平。',
      '王都篇有<b>背誓骑士</b>（重甲）、<b>白袍审判官</b>（远程）、<b>白袍祭司</b>（群体治疗）、<b>蚀影</b>（高速飞行）与<b>暮刃刺客</b>（高攻速）。',
      '远火篇与余烬之外新增 27 种敌人：<b>潮歌海妖</b>、<b>赤沙巨蝎</b>、<b>霜影</b>、<b>宝石瞳怪</b>、<b>逐风鹰身女妖</b>、<b>陨星幼体</b>等飞行或远程单位，以及会<b>治疗</b>、<b>狂暴</b>、<b>震地</b>、<b>隐身</b>、<b>符文护盾</b>、<b>分裂</b>的远土守卫；九位新首领各守一方，注意保留爆发技能。',
      '余烬泽野的<b>雾沼潜影</b>在雾里无法被锁定，<b>泥沼守旗人</b>让周围敌人减伤 30%，<b>发条卫兵</b>与<b>余烬领主</b>带着会再生的符文护盾——先用范围伤害破盾、清旗，再集火本体。',
    ]),
    sec('全局技能', ['<kbd>W</kbd> <b>圣火援军</b>：召唤 3 名守卫拦截地面敌人 18 秒。', '<kbd>E</kbd> <b>陨星审判</b>：1.1 秒后陨星坠落，造成巨额范围伤害并眩晕。']),
    sec('编年史、过场与圣物阁', [
      `每通关一个关键区域，都会解锁一段<b>章节过场</b>与《世界编年史》条目；过场可在「编年史」里回放，阅读时可用 <kbd>空格</kbd> / <kbd>→</kbd> 翻页、<kbd>←</kbd> 回到上一句。编年史共 ${LORE.length} 条，分为章节 / 世界 / 人物 / 秘辛四卷；章节过场共 ${CUTSCENES.length} 段。`,
      `「圣物阁」收藏 ${RELICS.length} 件圣物：通关章节关卡、击败首领、集齐英雄、集齐星辉与图鉴都会让圣物自动入阁。圣物不加战斗数值，只作纪念与收藏。`,
      '未解锁的条目会显示解锁线索——探索不同关卡、换不同英雄出战，才能拼出完整的真相。',
    ]),
    sec('世界地图与章节', [
      `世界地图按 <b>${word(REGIONS.length)}个章节</b> 翻页展示（章节条共 ${REGIONS.length} 格，宽屏两排、手机适配）：在左侧地图区域<b>滚动鼠标滚轮</b>、按 <b>◀ ▶</b> 或点章节条即可切换章节；手机可<b>左右滑动</b>，键盘可用 <b>← →</b>（或 PageUp / PageDown）。`,
      '每一章有 3 张关卡卡片：点击卡片，右侧简报会显示该关的故事、敌情、波次与奖励，再按底部「开始战斗」。带 <b>▶ 推荐</b> 标记的就是下一场该打的仗。',
    ]),
    sec('手机游玩', ['<b>请横屏</b>：竖屏会显示旋转提示；手机横屏时战场会自动向两侧延展并铺满整个屏幕。进入战斗时会自动尝试全屏，也可在<b>暂停菜单</b>、<b>设置</b>或主菜单的 <b>⛶ 全屏</b> 里切换全屏。', '触屏：点<b>＋ 石台</b>建塔，点<b>防御塔</b>升级/专精/出售，点<b>地面</b>移动英雄，点右下角<b>技能</b>后再点战场施放；右上角是倍速、音效与暂停。']),
    sec('快捷键', ['<kbd>空格</kbd> 暂停 · <kbd>F</kbd> 切换倍速 · <kbd>W</kbd>/<kbd>E</kbd>/<kbd>Q</kbd> 技能 · <kbd>1</kbd>-<kbd>6</kbd> 选择塔 · <kbd>←</kbd>/<kbd>→</kbd> 地图切章 · <kbd>Esc</kbd> 取消/暂停；过场中 <kbd>空格</kbd>/<kbd>→</kbd> 下一句、<kbd>←</kbd> 上一句、<kbd>Esc</kbd> 跳过。', '手机与平板：直接点按即可完成全部操作。']),
    sec('波次与奖励', ['点击<b>提前开波</b>可立即召唤下一波，并按剩余准备时间获得额外金币（最多 +12）。', '通关获得<b>王国金币</b>与当前出战英雄的经验；在科技树中永久强化防御塔、英雄与王国。']),
  );
  return grid;
}


// ------------------------------------------------------------ trials (V2.0) --
function trialsBody(api: UIApi): HTMLElement {
  const save = api.save;
  // cleared set = every normal level cleared (uses the same helper as the map)
  const cleared = clearedNormalSet(save);
  const wrap = h('div', { class: 'trials-body' });
  wrap.append(h('p', { class: 'trials-intro', text: '试炼是主线之外的终局挑战：敌人更密集、首领成列而来，奖励大量王国金币与英雄经验。每场试炼都有一枚专属像素勋章与自己的试炼成就；进入试炼不影响主线进度，失败也不会损失任何存档。' }));
  const allTrial = ACHIEVEMENTS.filter((a) => a.group === 'trial');
  const doneAll = allTrial.filter((a) => save.achievements[a.id]).length;
  wrap.append(h('div', { class: 'trial-tally', attrs: { 'data-testid': 'trial-ach-tally' } }, [
    h('span', { text: '试炼成就总进度' }),
    h('i', { class: 'trial-tally-bar' }, [h('b', { attrs: { style: `width:${Math.round((doneAll / Math.max(1, allTrial.length)) * 100)}%` } })]),
    h('small', { text: `${doneAll}/${allTrial.length}` }),
  ]));
  for (const t of TRIALS) {
    const open = t.unlock(cleared);
    const rec = save.trials[t.id];
    const lv = TRIAL_LEVEL_MAP[t.id];
    const card = h('div', { class: `trial-card${open ? '' : ' locked'}`, attrs: { 'data-testid': `trial-card-${t.id}`, style: `--tr-acc:${t.accent}` } });
    const top = h('div', { class: 'trial-top' }, [
      h('div', { class: 'trial-emblem' }, [h('img', { class: `trial-emblem-img${open ? '' : ' dim'}`, attrs: { src: trialEmblemUrl(t.emblem, t.accent), alt: `${t.name}勋章`, draggable: 'false', 'data-emblem': t.emblem } })]),
      h('div', { class: 'trial-topinfo' }, [
        h('div', { class: 'trial-head' }, [h('b', { text: t.name }), h('span', { class: 'trial-kind', text: t.title })]),
        h('div', { class: 'trial-desc', text: t.desc }),
      ]),
    ]);
    card.append(top);
    const meta = h('div', { class: 'trial-meta' });
    meta.append(h('span', { text: `波次 ${t.waves}` }), h('span', { text: lv ? `初始金币 ${lv.startGold}` : '' }));
    if (rec) {
      meta.append(h('span', { class: 'trial-rec', attrs: { 'data-testid': `trial-rec-${t.id}` }, text: rec.cleared ? `已通过 · 最佳 ${rec.bestWave}/${t.waves} 波` : `最佳 ${rec.bestWave}/${t.waves} 波` }));
    }
    card.append(meta);
    const tAch = ACHIEVEMENTS.filter((a) => a.trialId === t.id);
    if (tAch.length) {
      const row = h('div', { class: 'trial-achs' });
      for (const a of tAch) {
        const on = !!save.achievements[a.id];
        row.append(h('div', { class: `trial-ach${on ? ' on' : ''}`, attrs: { 'data-testid': `trial-ach-${a.id}` } }, [
          h('img', { attrs: { src: achIconUrl(a.icon), alt: '', draggable: 'false' } }),
          h('span', {}, [h('b', { text: a.name }), h('small', { text: on ? '已达成' : a.desc })]),
        ]));
      }
      card.append(h('div', { class: 'trial-ach-head', text: '试炼成就' }), row);
    }
    if (!open) card.append(h('div', { class: 'trial-lock', text: `🔒 ${t.unlockText}` }));
    card.append(h('button', {
      class: `btn btn-sm${open ? ' btn-primary' : ''} trial-go`,
      text: open ? '进入试炼' : '未解锁',
      attrs: { 'data-testid': `trial-go-${t.id}`, ...(open ? {} : { 'aria-disabled': 'true' }) },
      on: { click: () => { if (!open) return; api.play('click'); api.closeModal(); api.startLevel(t.id, 'normal'); } },
    }));
    wrap.append(card);
  }
  return wrap;
}

function TOWERS_HELP(): string {
  return Object.keys(TOWER_MAP)
    .map((id) => `<b>${TOWER_MAP[id].name}</b>（${TOWER_MAP[id].levels[0].cost} 金）：${TOWER_MAP[id].role}`)
    .join('；');
}

function creditsBody(): HTMLElement {
  const wrap = h('div', { class: 'credits-body' });
  wrap.innerHTML = `
    <h4>《烬火王庭：最后的王国》 Emberguard: The Last Kingdom · V2.1 余烬之外</h4>
    <p>一款原创的网页像素塔防游戏：13 大章节、39 个关卡、6 位可切换的守火人英雄（近战 / 射手 / 法术 / 辅助 / 潮歌祭司 / 云隼骑手）、6 种基础防御塔（24 种基础形态 + 12 种专精）、48 种常规敌人与 15 位首领、2 个全局技能、3 场余烬试炼、科技树、${ACHIEVEMENTS.length} 项成就（每项都有专属像素徽章）、63 张怪物图鉴、${LORE.length} 条世界编年史、${CUTSCENES.length} 段章节过场、${RELICS.length} 件可收藏圣物与 3 枚试炼勋章。</p>
    <p>第一部「最后的王国」：故事从麦浪边境的翠绿边境开始，穿过霜铁要塞与灰烬王庭，越过龙脊天险，最终回到白金王都——在那里，守誓骑士亚瑟揭开了一场写了二十年的阴谋，并在熄火长夜降临时，守住国王与最后一簇火。</p>
    <p>第二部「远火篇」：长夜退去之后，西海深处传来不属于人间的钟声。亚瑟与伙伴们走出王都，穿过潮汐海岸、赤沙荒漠、永冻冰原、晶簇秘境、浮空群岛，直抵星陨天穹——在群星熄灭的地方，把六座远火重新点亮。</p>
    <p>第三部「余烬之外」：十二座远火重燃之后，星碑最后一块空白处渗出雾来。余烬泽野——被初火遗忘的余烬积成的沼泽——深处传来千万个声音叠成的一口气。亚瑟一行走进雾里，听见那些没有星、也没有人为他们点灯的人，并点起一簇不守土地、只归伸手之人的余烬之火。</p>
    <p>V2.0–V2.1 在不增大图片资源的前提下继续扩张：霜语塔、战鼓塔与余烬试炼（两场无尽回廊 + 十五连战首领试炼）加入战场；三章新关卡、6 条新编年史、3 件新圣物、9 项新成就与全部过场文本重写；成就徽章、试炼勋章与远土章节横幅均由代码在运行时以像素绘制。</p>
    <h4>原创声明</h4>
    <p>世界观、剧情、角色、敌人、防御塔、关卡与数值均由本项目原创；战斗中的像素精灵、地形、徽章与特效由代码在运行时程序化绘制，音效与配乐由 WebAudio 实时合成，不包含任何第三方游戏素材。主菜单、章节横幅、角色名册与过场所用的插画为本项目委托 AI 生成或代码程序化生成，再经人工挑选、校正与合成，仅用于界面与宣传展示。</p>
    <h4>技术栈</h4>
    <p>TypeScript · Vite · 自研确定性战斗内核（Canvas 2D 渲染 + WebAudio 合成）· LocalStorage 存档 · GitHub Pages / GitHub Actions 自动部署。</p>
    <h4>操作</h4>
    <p>鼠标、键盘与触屏均可游玩；推荐横屏。进度自动保存在本机浏览器，旧版本存档会自动迁移。</p>
  `;
  return wrap;
}

// re-export a few helpers used by other modules
export { propSprite, GLOBAL_SKILLS };
export type { Child };
