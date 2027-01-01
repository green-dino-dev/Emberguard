// ============================================================================
// Emberguard — official screenshot capture (docs/screenshots/*.png)
//
// Usage:  npm run build && npm run preview   (in another terminal)
//         node scripts/screenshots.mjs
// Optional env: BASE_URL (default http://127.0.0.1:4173/Emberguard/)
//
// The script drives the REAL production build in Chromium: it clicks stone
// spots and radial buttons, opens menus and modals, and advances the battle
// clock with the same fastForward hook the e2e suite uses. No UI is mocked.
// ============================================================================
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, '..', 'docs', 'screenshots');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173/Emberguard/';
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function boot(page) {
  await page.waitForFunction(() => !!(window).__EMBER__, null, { timeout: 30000 });
  await page.waitForTimeout(1200);
}

async function setSave(page, patch) {
  await page.evaluate((p) => {
    const g = window.__EMBER__;
    const s = JSON.parse(JSON.stringify(g.save));
    if (p.levels) s.levels = { ...s.levels, ...p.levels };
    if (p.tech) Object.assign(s.tech, p.tech);
    if (p.kingdomGold != null) s.kingdomGold = p.kingdomGold;
    if (p.hero) s.hero = p.hero;
    if (p.heroes) s.heroes = p.heroes;
    if (p.activeHero) s.activeHero = p.activeHero;
    if (p.seenStory) s.seenStory = p.seenStory;
    if (p.codex) s.codex = p.codex;
    if (p.achievements) s.achievements = p.achievements;
    if (p.stats) Object.assign(s.stats, p.stats);
    if (p.tutorialDone != null) s.tutorialDone = p.tutorialDone;
    if (p.heroes) s.hero = s.heroes[s.activeHero || 'arthur'] || s.hero;
    s.settings = { ...s.settings, speed: 1 };
    localStorage.setItem('emberguard.save', JSON.stringify(s));
  }, patch);
  await page.reload();
  await boot(page);
}

const rec = (stars, lives = 20) => ({ stars, bestLives: lives, cleared: true });

const HEROES_DEMO = {
  arthur: { level: 9, xp: 180 },
  lyra: { level: 7, xp: 120 },
  sera: { level: 6, xp: 80 },
  livia: { level: 5, xp: 40 },
  mira: { level: 4, xp: 30 },
  kail: { level: 3, xp: 20 },
};

const DEMO_SAVE = {
  levels: {
    l1: { normal: rec(3), hard: rec(3) },
    l2: { normal: rec(3, 20), hard: rec(2, 14) },
    l3: { normal: rec(2, 14), hard: rec(1, 8) },
    l4: { normal: rec(2, 15), hard: rec(2, 13) },
    l5: { normal: rec(1, 9), hard: rec(1, 6) },
    l6: { normal: rec(2, 13), hard: null },
    l7: { normal: rec(3, 20), hard: null },
    l8: { normal: rec(1, 7), hard: null },
    l9: { normal: rec(2, 12), hard: null },
    l10: { normal: rec(2, 13), hard: null },
    l11: { normal: rec(1, 8), hard: null },
    l12: { normal: rec(2, 16), hard: null },
    l13: { normal: rec(2, 16), hard: null },
    l14: { normal: rec(1, 9), hard: null },
    l15: { normal: rec(2, 14), hard: null },
    l16: { normal: rec(2, 15), hard: null },
    l17: { normal: rec(1, 11), hard: null },
    l18: { normal: null, hard: null },
  },
  tech: { tw_dmg: 3, tw_range: 2, tw_barracks: 2, tw_discount: 1, tw_spec: 1, hero_might: 2, hero_vit: 2, sk_meteor: 1, sk_guardian: 1, kd_bounty: 2, kd_blessing: 1, kd_ward: 1 },
  kingdomGold: 1460,
  hero: { level: 9, xp: 180 },
  heroes: HEROES_DEMO,
  activeHero: 'arthur',
  seenStory: ['cs_act2', 'cs_act3', 'cs_act4', 'cs_act5', 'cs_act6'],
  codex: [
    'goblin', 'wolfrider', 'orc', 'shaman', 'healer', 'ogre', 'orc_armored', 'axethrower', 'bat', 'golem',
    'skeleton', 'cultist', 'drake', 'boss1', 'boss2', 'boss3', 'boss4', 'oathbreaker', 'inquisitor',
    'chaplain', 'eclipse', 'duskblade', 'boss5',
  ],
  achievements: {
    a_first_win: 1, a_perfect: 1, a_builder: 1, a_codex: 1, a_boss: 1, a_spec: 1, a_hard: 1, a_act1: 1,
    a_act2: 1, a_act3: 1, a_act4: 1, a_meteor: 1, a_guardian: 1, a_hero: 1, a_gold: 1, a_companions: 1,
    a_lore: 1, a_act5: 1, a_veteran: 1, a_iron: 1,
  },
  tutorialDone: true,
};

/** fresh-ish save used for the main-menu / portrait shots */
const FRESH_SAVE = {
  ...DEMO_SAVE,
  levels: {},
  tech: {},
  kingdomGold: 0,
  hero: { level: 1, xp: 0 },
  heroes: {
    arthur: { level: 1, xp: 0 }, lyra: { level: 1, xp: 0 }, sera: { level: 1, xp: 0 }, livia: { level: 1, xp: 0 },
    mira: { level: 1, xp: 0 }, kail: { level: 1, xp: 0 },
  },
  activeHero: 'arthur',
  seenStory: [],
  codex: [],
  achievements: {},
};

/** story-ready save: dragonpeak cleared, cs_act5 pending → map auto-opens the cutscene player */
const STORY_SAVE = {
  ...DEMO_SAVE,
  levels: {
    ...DEMO_SAVE.levels,
    l13: { normal: null, hard: null },
    l14: { normal: null, hard: null },
    l15: { normal: null, hard: null },
    l16: { normal: null, hard: null },
    l17: { normal: null, hard: null },
  },
  seenStory: ['cs_act2', 'cs_act3', 'cs_act4'],
};

/** finale save: every level cleared (incl. l18) and the finale watched → menu shows「长夜已尽」 */
const FINALE_SAVE = {
  ...DEMO_SAVE,
  levels: { ...DEMO_SAVE.levels, l18: { normal: rec(3, 18), hard: rec(2, 12) } },
  seenStory: ['cs_act2', 'cs_act3', 'cs_act4', 'cs_act5', 'cs_act6', 'cs_finale'],
  kingdomGold: 2380,
  codex: [...DEMO_SAVE.codex, 'boss6'],
};

/** V1.5 远火篇 full-clear save: 12 chapters / 36 levels, both finales watched → menu shows「远火长明」 */
const V15_LEVELS = Object.fromEntries(
  Array.from({ length: 36 }, (_, k) => [`l${k + 1}`, { normal: rec(3, 18), hard: rec(2, 12) }]),
);
const V15_SAVE = {
  ...DEMO_SAVE,
  levels: V15_LEVELS,
  heroes: {
    arthur: { level: 15, xp: 320 }, lyra: { level: 13, xp: 260 }, sera: { level: 12, xp: 210 },
    livia: { level: 11, xp: 180 }, mira: { level: 9, xp: 120 }, kail: { level: 8, xp: 90 },
  },
  seenStory: ['cs_act2', 'cs_act3', 'cs_act4', 'cs_act5', 'cs_act6', 'cs_finale', 'cs_act7', 'cs_act8', 'cs_act9', 'cs_act10', 'cs_act11', 'cs_act12', 'cs_finale2'],
  codex: [
    'goblin', 'wolfrider', 'orc', 'shaman', 'healer', 'ogre', 'orc_armored', 'axethrower', 'bat', 'golem', 'skeleton', 'cultist', 'drake',
    'boss1', 'boss2', 'boss3', 'boss4', 'oathbreaker', 'inquisitor', 'chaplain', 'eclipse', 'duskblade', 'boss5', 'boss6',
    'drowned', 'siren', 'crab', 'boss7', 'sandguard', 'scorpion', 'duskpriest', 'boss8', 'icehusk', 'frostshade', 'mammoth', 'boss9',
    'shardling', 'gemeye', 'crystalwarden', 'boss10', 'harpy', 'cloudknight', 'stormcaller', 'boss11', 'starling', 'voidpriest', 'meteorite', 'boss12',
  ],
  kingdomGold: 3600,
  stats: {
    wins: 72, hardClears: 36, perfectClears: 36,
    bossesSlain: ['boss1', 'boss2', 'boss3', 'boss4', 'boss5', 'boss6', 'boss7', 'boss8', 'boss9', 'boss10', 'boss11', 'boss12'],
  },
};

async function freshWithSave(page, patch) {
  await page.goto(BASE);
  await boot(page);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await boot(page);
  await setSave(page, patch);
}

async function stageBox(page) {
  return page.evaluate(() => {
    const r = document.getElementById('stage').getBoundingClientRect();
    return { l: r.left, t: r.top, w: r.width, h: r.height };
  });
}

async function spotClient(page, i) {
  const s = await page.evaluate((idx) => {
    const g = window.__EMBER__;
    const sp = g.battle?.spots?.[idx];
    return sp ? { x: sp.x, y: sp.y, viewW: g.viewW ?? 960, offX: g.viewOffX ?? 0 } : null;
  }, i);
  if (!s) throw new Error('no battle spot ' + i);
  const r = await stageBox(page);
  return { x: r.l + ((s.offX + s.x) / s.viewW) * r.w, y: r.t + ((s.y + 60) / 540) * r.h };
}

async function clickSpot(page, i) {
  const p = await spotClient(page, i);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(180);
}

/** V1.4 chapter pager: open the level's chapter via the real chapter chip, then click the card */
async function pickLevel(page, levelId) {
  const n = Number(levelId.replace(/^l/, ''));
  const ch = Math.min(12, Math.max(1, Math.ceil(n / 3)));
  const chip = page.locator(`[data-testid="chapter-${ch}"]`);
  if ((await chip.count()) && !(await chip.evaluate((el) => el.classList.contains('active')))) {
    await chip.click({ timeout: 4000 });
    await page.waitForTimeout(220);
  }
  await page.click(`[data-testid="level-${levelId}"]`);
  await page.waitForTimeout(160);
}

async function openLevel(page, levelId, diff = 'normal') {
  await page.click('[data-testid="btn-start"]');
  await page.waitForSelector('[data-testid="screen-map"]');
  await page.waitForTimeout(300);
  await pickLevel(page, levelId);
  const hardOpen = diff === 'hard' && (await page.locator('[data-testid="diff-hard"]').getAttribute('aria-disabled')) === 'false';
  await page.click(`[data-testid="diff-${hardOpen ? 'hard' : 'normal'}"]`);
  await page.waitForTimeout(150);
  await page.click('[data-testid="btn-battle"]');
  await page.waitForTimeout(700);
  if (await page.locator('[data-testid="tutorial-skip"]').count()) {
    await page.click('[data-testid="tutorial-skip"]');
    await page.waitForTimeout(120);
  }
}

async function buildAt(page, spot, tower) {
  await clickSpot(page, spot);
  const btn = page.locator(`[data-testid="build-${tower}"]`).first();
  if (!(await btn.count())) throw new Error(`no build-${tower} at spot ${spot}`);
  await btn.click();
  await page.waitForTimeout(120);
}

async function setGold(page, n) {
  await page.evaluate((v) => { window.__EMBER__.battle.gold = v; }, n);
}

/** build a mixed defence on the first `n` spots of the current level; returns spots used */
async function buildDefence(page, order, gold = 99999) {
  await setGold(page, gold);
  const spots = await page.evaluate(() => window.__EMBER__.battle.spots.map((s, i) => ({ i, x: s.x, y: s.y })));
  // choose spots not hidden behind HUD overlays, ordered left-to-right along the map
  const used = [];
  for (const idx of spots.map((s) => s.i)) {
    if (used.length >= order.length) break;
    // skip spots whose screen position sits under bottom-left / bottom-right docks
    if (spots[idx].x < 320 && spots[idx].y > 372) continue;
    if (spots[idx].x > 792 && spots[idx].y > 376) continue;
    try {
      await buildAt(page, idx, order[used.length]);
      used.push(idx);
    } catch (e) {
      /* occupied or unreachable – try the next spot */
    }
  }
  return used;
}

async function fastForward(page, sec) {
  await page.evaluate((s) => window.__EMBER__.fastForward(s), sec);
}

async function shot(page, name) {
  const file = path.join(OUT, name);
  await page.screenshot({ path: file });
  console.log('saved', name);
}

async function main() {
  const browser = await chromium.launch();

  // ---------------------------------------------------------- desktop ------
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    // 01 main menu (fresh save so the primary button reads “开始征战”)
    await freshWithSave(page, FRESH_SAVE);
    await page.waitForTimeout(400);
    await shot(page, '01-main-menu.png');

    // 01b main menu after the finale: "长夜已尽" ribbon + replay-finale button
    await setSave(page, FINALE_SAVE);
    await page.waitForTimeout(400);
    await shot(page, '27-main-menu-finale.png');

    // 29 main menu after the far-land finale (V1.5):「远火长明」ribbon + replay of cs_finale2
    await setSave(page, V15_SAVE);
    await page.waitForTimeout(400);
    await shot(page, '29-main-menu-v15.png');

    // 28 圣物阁 (V1.5): 24 relics on the full-clear save, the legendary 远火余烬 selected
    await page.click('[data-testid="btn-start"]');
    await page.waitForSelector('[data-testid="screen-map"]');
    await page.waitForTimeout(450);
    await page.click('[data-testid="btn-relics"]');
    await page.waitForSelector('[data-testid="modal-relics"]');
    await page.waitForTimeout(300);
    await page.click('[data-testid="relic-r_astral_ember"]').catch(() => {});
    await page.waitForTimeout(300);
    await shot(page, '28-relics.png');
    await page.click('[data-testid="modal-close"]');
    await page.waitForTimeout(200);

    // 30 / 31 far-land chapter banners (V1.5 painted in code): 潮汐海岸 (ch.7) and 星陨天穹 (ch.12)
    await page.click('[data-testid="chapter-12"]');
    await page.waitForTimeout(600);
    await shot(page, '31-chapter-astral.png');
    await page.click('[data-testid="chapter-7"]');
    await page.waitForTimeout(600);
    await shot(page, '30-chapter-tide.png');

    // 02 world map (V1.4 chapter pager — chapter 3, Ember Court: cleared cards + chapter art)
    // full reset: setSave merges into the current save, and l19–l36 from V15_SAVE would otherwise
    // stay cleared and auto-open the far-land cutscenes over the map
    await freshWithSave(page, DEMO_SAVE);
    await page.click('[data-testid="btn-start"]');
    await page.waitForSelector('[data-testid="screen-map"]');
    await page.waitForTimeout(450);
    await page.click('[data-testid="chapter-3"]');
    await page.waitForTimeout(500);
    await shot(page, '02-world-map.png');

    // 25 chapter 6 (the long night): finale atmosphere, recommended last stand card
    await page.click('[data-testid="chapter-6"]');
    await page.waitForTimeout(500);
    await shot(page, '25-chapter-longnight.png');
    await page.click('[data-testid="chapter-3"]');
    await page.waitForTimeout(300);

    // 10 tech tree / 11 codex / 12 achievements
    await page.click('[data-testid="btn-tech"]');
    await page.waitForSelector('[data-testid="modal-tech"]');
    await page.waitForTimeout(300);
    await shot(page, '10-tech-tree.png');
    await page.click('[data-testid="modal-close"]');
    await page.click('[data-testid="btn-codex"]');
    await page.waitForSelector('[data-testid="modal-codex"]');
    await page.waitForTimeout(200);
    await page.click('[data-testid="codex-boss5"]').catch(() => page.click('[data-testid="codex-drake"]').catch(() => {}));
    await page.waitForTimeout(300);
    await shot(page, '11-codex.png');
    await page.click('[data-testid="modal-close"]');
    await page.click('[data-testid="btn-achievements"]');
    await page.waitForSelector('[data-testid="modal-achievements"]');
    await page.waitForTimeout(300);
    await shot(page, '12-achievements.png');
    await page.click('[data-testid="modal-close"]');
    await page.waitForTimeout(200);

    // 20 hero roster (V1.4): painted portraits, role ribbons and the three-column skill row
    await page.click('[data-testid="btn-heroes"]');
    await page.waitForSelector('[data-testid="modal-heroes"]');
    await page.waitForTimeout(350);
    await shot(page, '20-hero-roster.png');
    await page.click('[data-testid="modal-close"]');
    await page.waitForTimeout(200);

    // 21 world chronicle (V1.3): world tab, selected entry with full text + cutscene replay row
    await page.click('[data-testid="btn-lore"]');
    await page.waitForSelector('[data-testid="modal-lore"]');
    await page.waitForTimeout(250);
    await page.click('[data-testid="lore-tab-world"]').catch(() => {});
    await page.waitForTimeout(200);
    await page.click('[data-testid="lore-item-w_pact"]').catch(() => {});
    await page.waitForTimeout(300);
    await shot(page, '21-lore-book.png');
    await page.click('[data-testid="modal-close"]');
    await page.waitForTimeout(200);

    // 22 chapter cutscene (V1.3): a story-ready save opens cs_act5 automatically on entering the map
    await setSave(page, STORY_SAVE);
    await page.click('[data-testid="btn-start"]');
    await page.waitForSelector('[data-testid="story-stage"]');
    await page.waitForTimeout(350);
    await page.click('[data-testid="story-stage"]');
    await page.waitForTimeout(150);
    await page.click('[data-testid="story-stage"]');
    await page.waitForTimeout(350);
    await shot(page, '22-story-cutscene.png');
    await page.click('[data-testid="story-skip"]').catch(() => {});
    await page.waitForTimeout(250);

    // back to the demo save for the battle shots
    await setSave(page, DEMO_SAVE);
    await page.click('[data-testid="btn-start"]');
    await page.waitForSelector('[data-testid="screen-map"]');
    await page.waitForTimeout(300);

    // ---- battle l1: towers + live combat
    await pickLevel(page, 'l1');
    await page.click('[data-testid="diff-normal"]');
    await page.click('[data-testid="btn-battle"]');
    await page.waitForTimeout(800);
    await page.evaluate(() => window.__EMBER__.battle && (window.__EMBER__.fastForward(0)));
    const l1Used = await buildDefence(page, ['archer', 'barracks', 'archer', 'mage', 'artillery'], 620);
    if (!l1Used.length) throw new Error('l1: no tower built');
    await page.click('[data-testid="hud-call"]');
    await fastForward(page, 26);
    await page.mouse.move(640, 300);
    await page.waitForTimeout(500);
    await fastForward(page, 6);
    await page.waitForTimeout(250);
    await shot(page, '03-battle-l1.png');

    // 04 build radial (an empty spot in the middle of the map, affordable)
    const freeSpot = await page.evaluate(() => {
      const b = window.__EMBER__.battle;
      const free = b.spots.filter((s) => s.towerId == null);
      free.sort((a, c) => Math.abs(a.x - 520) + Math.abs(a.y - 260) - (Math.abs(c.x - 520) + Math.abs(c.y - 260)));
      return free.length ? free[0].index : 0;
    });
    await setGold(page, 420);
    await clickSpot(page, freeSpot);
    await page.waitForTimeout(250);
    await shot(page, '04-build-radial.png');

    // 05 tower panel: upgrade one archer to Lv.4 and show its card + spec radial
    const heroSpot = l1Used[0];
    await page.evaluate(() => window.__EMBER__.closeRadial());
    await setGold(page, 5000);
    await clickSpot(page, heroSpot);
    for (let i = 0; i < 3; i++) {
      const up = page.locator('[data-testid="tower-upgrade"]');
      if (await up.count()) {
        const cls = (await up.getAttribute('class')) || '';
        if (!cls.includes('disabled')) { await up.click(); await page.waitForTimeout(220); }
      }
    }
    await page.waitForTimeout(250);
    await shot(page, '05-tower-panel.png');

    // 06 specialization: pick the first branch, then show the specialized tower & its updated card
    const specBtn = page.locator('[data-testid^="tower-spec-"]').first();
    if (await specBtn.count()) { await specBtn.click().catch(() => {}); await page.waitForTimeout(350); }
    await shot(page, '06-specialization.png');
    await page.evaluate(() => window.__EMBER__.closeRadial());

    // 13 pause panel (with the "which button does what" cheat-sheet expanded)
    await page.click('[data-testid="hud-pause"]');
    await page.waitForSelector('[data-testid="pause-overlay"]');
    await page.waitForTimeout(300);
    if (await page.locator('.pause-legend summary').count()) {
      await page.click('.pause-legend summary').catch(() => {});
      await page.waitForTimeout(350);
    }
    await shot(page, '13-pause-panel.png');
    await page.click('[data-testid="pause-resume"]').catch(() => {});
    await page.waitForTimeout(150);

    // ---- victory screen: finish l1 on the real UI battle
    await setGold(page, 4000);
    const vres = await page.evaluate(() => window.__EMBER__.autoFinish(1200, 'balanced'));
    console.log('l1 autoFinish', JSON.stringify(vres));
    await page.waitForTimeout(500);
    await shot(page, '08-victory.png');
    await page.click('[data-testid="result-map"]');
    await page.waitForSelector('[data-testid="screen-map"]');
    await page.waitForTimeout(250);

    // ---- 07 boss combat on l3: build a strong defence and advance to the boss wave
    await setSave(page, DEMO_SAVE);
    await openLevel(page, 'l3', 'normal');
    await setGold(page, 99999);
    await buildDefence(page, [
      'artillery', 'mage', 'archer', 'barracks', 'mage', 'archer', 'artillery', 'mage',
      'archer', 'barracks', 'mage', 'artillery',
    ]);
    // push two towers to Lv.4 / spec so the battlefield looks developed yet the boss survives a while
    for (const idx of [0, 1]) {
      try {
        await page.evaluate(() => window.__EMBER__.closeRadial());
        await clickSpot(page, idx);
        for (let k = 0; k < 3; k++) {
          const up = page.locator('[data-testid="tower-upgrade"]');
          if (!(await up.count())) break;
          if (((await up.getAttribute('class')) || '').includes('disabled')) break;
          await up.click();
          await page.waitForTimeout(140);
        }
        const sp = page.locator('[data-testid^="tower-spec-"]').first();
        if (await sp.count()) { await sp.click(); await page.waitForTimeout(140); }
      } catch (e) { /* ignore */ }
    }
    await page.evaluate(() => window.__EMBER__.closeRadial());
    // show a natural in-battle gold amount rather than the sandbox budget used for building
    await setGold(page, 860);
    // advance until the boss wave spawns
    let bossSeen = false;
    for (let step = 0; step < 220 && !bossSeen; step++) {
      await fastForward(page, 2);
      bossSeen = await page.evaluate(() => {
        const b = window.__EMBER__.battle;
        return !!b && (b.phase === 'victory' || b.phase === 'defeat' || b.enemies.some((e) => e.alive && e.boss));
      });
    }
    // let the wave banner fade while the boss is still near its spawn point
    if (bossSeen) await page.waitForTimeout(2400);
    let bossInfo = null;
    for (let step = 0; step < 240 && !bossInfo; step++) {
      bossInfo = await page.evaluate(() => {
        const b = window.__EMBER__.battle;
        if (!b || b.phase === 'victory' || b.phase === 'defeat') return { over: true };
        const boss = b.enemies.find((e) => e.alive && e.boss);
        return boss && boss.x > 205 && boss.x < 770 ? { x: Math.round(boss.x), y: Math.round(boss.y), hp: Math.round(boss.hp), max: Math.round(boss.maxHp) } : null;
      });
      if (bossInfo && bossInfo.over) break;
      if (!bossInfo) await fastForward(page, 0.3);
    }
    if (bossInfo && !bossInfo.over) {
      await page.waitForTimeout(120);
      await shot(page, '07-combat-l3-boss.png');
    } else {
      await shot(page, '07-combat-l3-boss.png');
    }
    console.log('boss', JSON.stringify(bossInfo));

    // ---- 09 defeat screen: l9 with no defence at all
    await page.evaluate(() => window.__EMBER__.goScreen('menu'));
    await page.waitForTimeout(200);
    await setSave(page, DEMO_SAVE);
    await openLevel(page, 'l9', 'normal');
    const dres = await page.evaluate(() => window.__EMBER__.autoFinish(600, 'none'));
    console.log('l9 no-defence autoFinish', JSON.stringify(dres));
    await page.waitForTimeout(500);
    await shot(page, '09-defeat.png');

    // ---- 19 storm region: new Act IV battle (l10) with the hero console + redesigned HUD
    await page.evaluate(() => window.__EMBER__.goScreen('menu'));
    await page.waitForTimeout(200);
    await setSave(page, DEMO_SAVE);
    await openLevel(page, 'l10', 'normal');
    await buildDefence(page, ['barracks', 'archer', 'mage', 'artillery', 'mage', 'archer', 'barracks', 'artillery']);
    await setGold(page, 520);
    await page.click('[data-testid="hud-call"]');
    await fastForward(page, 22);
    await page.mouse.move(640, 320);
    await page.waitForTimeout(600);
    await fastForward(page, 5);
    await page.waitForTimeout(300);
    await shot(page, '19-battle-l10-storm.png');

    // ---- 23 Act V throne chamber (l15, throne theme)
    await page.evaluate(() => window.__EMBER__.goScreen('menu'));
    await page.waitForTimeout(200);
    await setSave(page, DEMO_SAVE);
    await openLevel(page, 'l15', 'normal');
    await buildDefence(page, ['mage', 'barracks', 'archer', 'artillery', 'mage', 'barracks', 'archer', 'artillery']);
    await setGold(page, 620);
    await page.click('[data-testid="hud-call"]');
    await fastForward(page, 22);
    await page.mouse.move(640, 300);
    await page.waitForTimeout(600);
    await fastForward(page, 5);
    await page.waitForTimeout(300);
    await shot(page, '23-battle-l15-throne.png');

    // ---- 24 Act VI beginning of the long night (l18, night theme)
    await page.evaluate(() => window.__EMBER__.goScreen('menu'));
    await page.waitForTimeout(200);
    await setSave(page, DEMO_SAVE);
    await openLevel(page, 'l18', 'normal');
    await buildDefence(page, ['archer', 'barracks', 'mage', 'artillery', 'archer', 'mage', 'barracks', 'artillery']);
    await setGold(page, 680);
    await page.click('[data-testid="hud-call"]');
    await fastForward(page, 22);
    await page.mouse.move(640, 300);
    await page.waitForTimeout(600);
    await fastForward(page, 5);
    await page.waitForTimeout(300);
    await shot(page, '24-battle-l18-night.png');

    // ---- V1.5 far-land battles: l19 潮汐海岸, l25 永冻冰原, l31 浮空群岛, l36 星陨天穹
    for (const [lid, file, order] of [
      ['l19', '32-battle-l19-tide.png', ['archer', 'barracks', 'mage', 'artillery', 'archer', 'mage', 'barracks', 'artillery']],
      ['l25', '33-battle-l25-glacier.png', ['mage', 'archer', 'barracks', 'artillery', 'mage', 'archer', 'barracks', 'artillery']],
      ['l31', '34-battle-l31-sky.png', ['artillery', 'archer', 'mage', 'barracks', 'archer', 'mage', 'artillery', 'barracks']],
      ['l36', '35-battle-l36-astral.png', ['mage', 'barracks', 'archer', 'artillery', 'mage', 'archer', 'barracks', 'artillery']],
    ]) {
      await page.evaluate(() => window.__EMBER__.goScreen('menu'));
      await page.waitForTimeout(200);
      await setSave(page, V15_SAVE);
      await openLevel(page, lid, 'normal');
      await buildDefence(page, order);
      await setGold(page, 640);
      await page.click('[data-testid="hud-call"]');
      await fastForward(page, 22);
      await page.mouse.move(640, 300);
      await page.waitForTimeout(600);
      await fastForward(page, 5);
      await page.waitForTimeout(300);
      await shot(page, file);
    }

    console.log('desktop console errors:', JSON.stringify(errors));
    await ctx.close();
  }

  // ---------------------------------------------------------- 1920x1080 -----
  {
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await freshWithSave(page, DEMO_SAVE);
    await openLevel(page, 'l5', 'normal');
    await buildDefence(page, ['artillery', 'barracks', 'archer', 'mage', 'archer', 'mage', 'artillery', 'barracks', 'mage']);
    await setGold(page, 460);
    await page.click('[data-testid="hud-call"]');
    await fastForward(page, 22);
    await page.waitForTimeout(600);
    await fastForward(page, 5);
    await shot(page, '18-desktop-1920x1080.png');
    await ctx.close();
  }

  // ------------------------------------------------------- mobile 932x430 ---
  {
    const ctx = await browser.newContext({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await freshWithSave(page, DEMO_SAVE);
    await page.tap('[data-testid="btn-start"]');
    await page.waitForSelector('[data-testid="screen-map"]');
    await page.waitForTimeout(400);
    // V1.4 mobile map: chapter pager on a 932x430 phone
    await page.tap('[data-testid="chapter-2"]');
    await page.waitForTimeout(500);
    await shot(page, '26-mobile-map-932x430.png');
    // V1.5 mobile 圣物阁 on a full-clear save
    await setSave(page, V15_SAVE);
    await page.tap('[data-testid="btn-start"]');
    await page.waitForSelector('[data-testid="screen-map"]');
    await page.waitForTimeout(400);
    await page.tap('[data-testid="btn-relics"]');
    await page.waitForSelector('[data-testid="modal-relics"]');
    await page.waitForTimeout(350);
    await shot(page, '36-mobile-relics-932x430.png');
    await page.tap('[data-testid="modal-close"]');
    await page.waitForTimeout(250);
    await freshWithSave(page, DEMO_SAVE);
    await page.tap('[data-testid="btn-start"]');
    await page.waitForSelector('[data-testid="screen-map"]');
    await page.waitForTimeout(400);
    await page.tap('[data-testid="chapter-2"]');
    await page.waitForTimeout(400);
    await page.tap('[data-testid="level-l5"]');
    await page.waitForTimeout(250);
    await page.tap('[data-testid="btn-battle"]');
    await page.waitForTimeout(800);
    if (await page.locator('[data-testid="tutorial-skip"]').count()) await page.tap('[data-testid="tutorial-skip"]');
    await setGold(page, 800);
    const p0 = await spotClient(page, 0);
    await page.touchscreen.tap(p0.x, p0.y);
    await page.waitForTimeout(300);
    await page.tap('[data-testid="build-archer"]');
    await page.waitForTimeout(200);
    await setGold(page, 520);
    const p1 = await spotClient(page, 1);
    await page.touchscreen.tap(p1.x, p1.y);
    await page.waitForTimeout(300);
    await page.tap('[data-testid="build-barracks"]').catch(() => {});
    await page.waitForTimeout(200);
    await setGold(page, 520);
    await page.tap('[data-testid="hud-call"]');
    await fastForward(page, 24);
    await page.waitForTimeout(2600);
    await fastForward(page, 4);
    await page.waitForTimeout(350);
    await shot(page, '14-mobile-932x430.png');

    // mobile radial
    const free = await page.evaluate(() => {
      const b = window.__EMBER__.battle;
      const f = b.spots.find((s) => s.towerId == null && s.x > 400 && s.x < 700 && s.y > 140 && s.y < 330);
      return f ? f.index : 2;
    });
    await setGold(page, 520);
    const pf = await spotClient(page, free);
    await page.touchscreen.tap(pf.x, pf.y);
    await page.waitForTimeout(350);
    await shot(page, '15-mobile-radial-932x430.png');
    await ctx.close();
  }

  // ------------------------------------------------- portrait / tablet ------
  {
    const ctx = await browser.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await freshWithSave(page, FRESH_SAVE);
    await page.waitForTimeout(500);
    await shot(page, '16-mobile-portrait-hint.png');
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 768, height: 1024 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await freshWithSave(page, FRESH_SAVE);
    await page.waitForTimeout(500);
    await shot(page, '17-tablet-768x1024-hint.png');
    await ctx.close();
  }

  await browser.close();
  console.log('done →', OUT);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
