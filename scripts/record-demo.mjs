// ============================================================================
// Emberguard — demo recording (publisher / rating screener)
//
// Usage:  npm run build && npm run preview      (in another terminal)
//         node scripts/record-demo.mjs
// Optional env:
//         BASE_URL   default http://127.0.0.1:4173/Emberguard/
//         VIDEO_DIR  default ../_video-raw (next to the repo, not committed)
//
// Drives the real production build in Chromium with real mouse clicks and
// records a 1280x720 VP9 .webm (Playwright's built-in recorder, silent).
// Convert to MP4 afterwards if needed:
//   ffmpeg -i raw.webm -c:v libx264 -pix_fmt yuv420p -crf 24 -preset medium -movflags +faststart demo.mp4
// ============================================================================
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.VIDEO_DIR
  ? path.resolve(process.env.VIDEO_DIR)
  : path.resolve(__dirname, '..', '..', '_video-raw');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173/Emberguard/';
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.webm')) fs.unlinkSync(path.join(OUT, f));

const wait = (page, ms) => page.waitForTimeout(ms);

async function boot(page) {
  await page.waitForFunction(() => !!window.__EMBER__, null, { timeout: 30000 });
  await page.waitForTimeout(1200);
}

const rec = (stars, lives = 20) => ({ stars, bestLives: lives, cleared: true });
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
  heroes: { arthur: { level: 9, xp: 180 }, lyra: { level: 7, xp: 120 }, sera: { level: 6, xp: 80 }, livia: { level: 5, xp: 40 }, mira: { level: 4, xp: 30 }, kail: { level: 3, xp: 20 } },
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

async function main() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    recordVideo: { dir: OUT, size: { width: 1280, height: 720 } },
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  const stageBox = () => page.evaluate(() => {
    const r = document.getElementById('stage').getBoundingClientRect();
    return { l: r.left, t: r.top, w: r.width, h: r.height };
  });
  const worldClient = async (x, y) => {
    const r = await stageBox();
    const v = await page.evaluate(() => ({ viewW: window.__EMBER__.viewW ?? 960, offX: window.__EMBER__.viewOffX ?? 0 }));
    return { x: r.l + ((v.offX + x) / v.viewW) * r.w, y: r.t + ((y + 60) / 540) * r.h };
  };
  const worldClick = async (x, y, settle = 120) => {
    const p = await worldClient(x, y);
    await page.mouse.click(p.x, p.y);
    await wait(page, settle);
  };
  const spotClient = async (i) => {
    const s = await page.evaluate((idx) => {
      const g = window.__EMBER__;
      const sp = g.battle?.spots?.[idx];
      return sp ? { x: sp.x, y: sp.y } : null;
    }, i);
    if (!s) throw new Error('no battle spot ' + i);
    return worldClient(s.x, s.y);
  };
  const clickSpot = async (i, settle = 320) => {
    const p = await spotClient(i);
    await page.mouse.click(p.x, p.y);
    await wait(page, settle);
  };

  // ---------------------------------------------------------------- 1. menu
  await page.goto(BASE);
  await boot(page);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await boot(page);
  await page.evaluate((src) => {
    const s = JSON.parse(src);
    s.version = window.__EMBER__.save.version;
    localStorage.setItem('emberguard.save', JSON.stringify(s));
  }, JSON.stringify(DEMO_SAVE));
  await page.reload();
  await boot(page);
  // wait out the menu entrance animation, then let the key art breathe
  await wait(page, 2200);
  // show the options panel briefly? no — keep the intro clean

  // ---------------------------------------------------------------- 2. map
  await page.click('[data-testid="btn-start"]');
  await page.waitForSelector('[data-testid="screen-map"]');
  await wait(page, 1700); // chapter 6 (the long night) opens first on this near-complete save
  // flip chapters with the real mouse wheel over the chapter pager: 6 → 7 (V1.5 locked preview) → 6 → 5 → 4
  const mapBox = await page.locator('[data-testid="map-main"]').boundingBox();
  await page.mouse.move(mapBox.x + mapBox.width / 2, mapBox.y + mapBox.height / 2);
  await page.mouse.wheel(0, 120);
  await wait(page, 1500); // chapter 7 · tide coast (V1.5 preview, locked on this save)
  await page.mouse.wheel(0, -120);
  await wait(page, 1200); // back to chapter 6
  await page.mouse.wheel(0, -120);
  await wait(page, 1350); // chapter 5 · the white capital
  await page.mouse.wheel(0, -120);
  await wait(page, 1350); // chapter 4 · dragon's ridge
  await page.click('[data-testid="chapter-3"]');
  await wait(page, 1000); // chapter 3 · the ember court
  await page.hover('[data-testid="level-l8"]');
  await wait(page, 700);
  await page.click('[data-testid="chapter-4"]');
  await wait(page, 900);
  await page.hover('[data-testid="level-l10"]');
  await wait(page, 700);
  await page.click('[data-testid="level-l10"]');
  await wait(page, 2400); // briefing with story lines
  await page.click('[data-testid="diff-normal"]');
  await wait(page, 300);
  await page.click('[data-testid="btn-battle"]');
  await wait(page, 1500);
  if (await page.locator('[data-testid="tutorial-skip"]').count()) {
    await page.click('[data-testid="tutorial-skip"]');
    await wait(page, 200);
  }

  // ------------------------------------------------------- 3. build defence
  await page.evaluate(() => { window.__EMBER__.battle.gold = 99999; });
  const spots = await page.evaluate(() => window.__EMBER__.battle.spots.map((s, i) => ({ i, x: s.x, y: s.y })));
  const plan = ['barracks', 'archer', 'mage', 'artillery', 'mage', 'archer', 'barracks'];
  const used = [];
  for (const sp of spots) {
    if (used.length >= plan.length) break;
    if (sp.x < 320 && sp.y > 372) continue;
    if (sp.x > 792 && sp.y > 376) continue;
    try {
      await clickSpot(sp.i, used.length === 0 ? 1000 : 420); // linger on the first radial so viewers see it
      const btn = page.locator(`[data-testid="build-${plan[used.length]}"]`).first();
      if (!(await btn.count())) continue;
      await btn.click();
      await wait(page, used.length === 0 ? 520 : 300);
      used.push(sp.i);
    } catch { /* occupied or hidden */ }
  }
  await page.evaluate(() => { window.__EMBER__.battle.gold = 540; });
  await wait(page, 400);

  // ---------------------------------------------------------- 4. first wave
  await page.click('[data-testid="hud-call"]');
  await wait(page, 900);
  await page.evaluate(() => window.__EMBER__.fastForward(13));
  await wait(page, 1100);

  // ---------------------------------------------------------- 5. hero skills
  const enemyPt = await page.evaluate(() => {
    const b = window.__EMBER__.battle;
    const e = b.enemies.find((x) => x.alive && x.x > 120 && x.x < 860);
    return e ? { x: Math.round(e.x), y: Math.round(e.y) } : { x: 470, y: 250 };
  });
  await page.click('[data-testid="btn-meteor"]');
  await wait(page, 650);
  const mp = await worldClient(enemyPt.x, enemyPt.y);
  await page.mouse.move(mp.x, mp.y, { steps: 12 });
  await wait(page, 420);
  await page.mouse.click(mp.x, mp.y);
  await wait(page, 1500);
  await page.click('[data-testid="btn-guardian"]');
  await wait(page, 520);
  const gp = await worldClient(enemyPt.x - 20, enemyPt.y + 10);
  await page.mouse.move(gp.x, gp.y, { steps: 12 });
  await wait(page, 380);
  await page.mouse.click(gp.x, gp.y);
  await wait(page, 1600);

  // ------------------------------------------------------- 6. live combat x2
  await page.click('[data-testid="hud-speed"]');
  await wait(page, 3200);
  await page.evaluate(() => window.__EMBER__.fastForward(5));
  await wait(page, 1700);

  // ------------------------------------- 7. tower card -> upgrade -> dismiss
  if (used.length > 1) {
    await clickSpot(used[1], 1400);
    const up = page.locator('[data-testid="tower-upgrade"]');
    if (await up.count()) {
      const cls = (await up.getAttribute('class')) || '';
      if (!cls.includes('disabled')) { await up.click(); await wait(page, 1200); }
    }
    // click bare ground: card must vanish at once and the hero walks there
    await worldClick(540, 220, 1400);
  }

  // ---------------------------------------------------------- 8. pause panel
  await page.click('[data-testid="hud-pause"]');
  await page.waitForSelector('[data-testid="pause-overlay"]');
  await wait(page, 700);
  await page.locator('.pause-legend summary').click();
  await wait(page, 2100);
  await page.click('[data-testid="pause-resume"]');
  await wait(page, 900);

  // ------------------------------------------------------------ 9. victory
  const res = await page.evaluate(() => window.__EMBER__.autoFinish(900, 'balanced'));
  console.log('autoFinish', JSON.stringify(res));
  // wait for the result dialog + star reveal to settle
  await wait(page, 4200);

  console.log('console errors:', JSON.stringify(errors));
  const vid = page.video();
  await ctx.close();
  await browser.close();
  const src = await vid.path();
  const dst = path.join(OUT, 'emberguard-demo-raw.webm');
  fs.copyFileSync(src, dst);
  console.log('saved', dst);
}

main().catch((e) => { console.error(e); process.exit(1); });
