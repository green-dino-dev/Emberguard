// ============================================================================
// Emberguard — end-to-end suite (Playwright, Chromium)
//
// Covers: main menu & world map, every modal (incl. hero roster, world
// chronicle and cutscene player), build / upgrade / sell radial flows, pause
// & restart, real-click playthrough of levels 1-3, hero switching, story
// cutscenes & replay, all 39 levels on both difficulties, defeat & retry flow,
// hard-mode gating, save persistence across reloads, five resolutions + portrait
// rotate hint, touch input.
// ============================================================================
import { test, expect, type Page } from '@playwright/test';
import { balancedPlan } from '../src/sim/plans';
import { LEVEL_MAP } from '../src/data/waves';
import { TOWER_MAP } from '../src/data/towers';
import type { PlanGoal, PlanStep, SimPlan } from '../src/sim/autoPlayer';

const VIEW_H = 540;
const HUD_H = 60;

// ----------------------------------------------------------------- helpers --
async function boot(page: Page): Promise<void> {
  await page.waitForFunction(() => !!(window as any).__EMBER__, null, { timeout: 20_000 });
  await page.waitForTimeout(1100); // boot splash fade-out
}

async function fresh(page: Page): Promise<void> {
  await page.goto('./');
  await boot(page);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await boot(page);
}

interface SeedOpts {
  /** every tech at this level (default 2 = mid-game investment) */
  tech?: number;
  /** hero meta level (default 8) */
  hero?: number;
  /** mark all levels cleared on normal + hard (used for sweeps) */
  unlockAll?: boolean;
}

async function seed(page: Page, opts: SeedOpts = {}): Promise<void> {
  await page.evaluate((o) => {
    const g = (window as any).__EMBER__;
    const s = JSON.parse(JSON.stringify(g.save));
    if (o.unlockAll) {
      for (const id of Object.keys(s.levels)) {
        s.levels[id] = {
          normal: { stars: 3, bestLives: 20, cleared: true },
          hard: { stars: 3, bestLives: 20, cleared: true },
        };
      }
    }
    s.kingdomGold = 1234;
    s.hero = { level: o.hero, xp: 0 };
    s.heroes = s.heroes || {};
    s.heroes.arthur = { level: o.hero, xp: 0 };
    s.activeHero = 'arthur';
    // full-clear seeds have every region finished: mark every chapter cutscene as already watched
    // so the sweep can click level cards without a story modal popping up over the map
    if (o.unlockAll) {
      s.seenStory = ['cs_act2', 'cs_act3', 'cs_act4', 'cs_act5', 'cs_act6', 'cs_finale', 'cs_act7', 'cs_act8', 'cs_act9', 'cs_act10', 'cs_act11', 'cs_act12', 'cs_finale2', 'cs_act13'];
      // V2.1 圣物阁: a full-clear profile also owns every codex page (63) and 39 hard clears → 27/27 relics
      s.codex = ['goblin', 'wolfrider', 'orc', 'shaman', 'healer', 'ogre', 'orc_armored', 'axethrower', 'bat', 'golem', 'skeleton', 'cultist', 'drake',
        'boss1', 'boss2', 'boss3', 'boss4', 'oathbreaker', 'inquisitor', 'chaplain', 'eclipse', 'duskblade', 'boss5', 'boss6',
        'drowned', 'siren', 'crab', 'boss7', 'sandguard', 'scorpion', 'duskpriest', 'boss8', 'icehusk', 'frostshade', 'mammoth', 'boss9',
        'shardling', 'gemeye', 'crystalwarden', 'boss10', 'harpy', 'cloudknight', 'stormcaller', 'boss11', 'starling', 'voidpriest', 'meteorite', 'boss12',
        'mirefang', 'bogshade', 'bogwarden', 'mirepriest', 'clockwork', 'furnaceknight', 'bomber', 'emberling', 'flamewraith', 'halochampion', 'voidherald', 'cinderlord', 'boss13', 'boss14', 'boss15'];
      s.stats = { ...(s.stats || {}), wins: 78, hardClears: 39, perfectClears: 39 };
    }
    for (const k of Object.keys(s.tech)) s.tech[k] = o.tech;
    s.tutorialDone = true;
    localStorage.setItem('emberguard.save', JSON.stringify(s));
  }, { unlockAll: !!opts.unlockAll, tech: opts.tech ?? 2, hero: opts.hero ?? 8 });
  await page.reload();
  await boot(page);
}

async function stageBox(page: Page) {
  return page.evaluate(() => {
    const r = document.getElementById('stage')!.getBoundingClientRect();
    return { l: r.left, t: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom };
  });
}

async function spotClient(page: Page, i: number): Promise<{ x: number; y: number }> {
  const s = await page.evaluate((idx) => {
    const g = (window as any).__EMBER__;
    const sp = g.battle.spots[idx];
    return { x: sp.x as number, y: sp.y as number, viewW: (g.viewW as number) ?? 960, offX: (g.viewOffX as number) ?? 0 };
  }, i);
  const r = await stageBox(page);
  // wide phone screens extend the stage sideways: the 960-wide playfield starts at offX
  return { x: r.l + ((s.offX + s.x) / s.viewW) * r.w, y: r.t + ((s.y + HUD_H) / VIEW_H) * r.h };
}

async function clickSpot(page: Page, i: number, settle = 160): Promise<void> {
  const p = await spotClient(page, i);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(settle);
}

async function worldClick(page: Page, wx: number, wy: number): Promise<void> {
  const r = await stageBox(page);
  const meta = await page.evaluate(() => {
    const g = (window as any).__EMBER__;
    return { viewW: (g.viewW as number) ?? 960, offX: (g.viewOffX as number) ?? 0 };
  });
  await page.mouse.click(r.l + ((meta.offX + wx) / meta.viewW) * r.w, r.t + ((wy + HUD_H) / VIEW_H) * r.h);
}

/** V2.1 chapter pager (13 chapters): flip to the level's chapter through the real chapter chip, then click its card */
async function focusLevel(page: Page, levelId: string): Promise<void> {
  const n = Number(levelId.replace(/^l/, ''));
  const ch = Math.min(13, Math.max(1, Math.ceil(n / 3)));
  const chip = page.locator(`[data-testid="chapter-${ch}"]`);
  if ((await chip.count()) && !(await chip.evaluate((el) => el.classList.contains('active')))) {
    await chip.click({ timeout: 4000 });
    await page.waitForTimeout(160);
  }
  await page.click(`[data-testid="level-${levelId}"]`);
  await page.waitForTimeout(120);
}

async function startLevel(page: Page, levelId: string, diff: 'normal' | 'hard'): Promise<void> {
  await focusLevel(page, levelId);
  await page.click(`[data-testid="diff-${diff}"]`);
  await page.waitForTimeout(140);
  await page.click('[data-testid="btn-battle"]');
  await page.waitForTimeout(480);
  if (await page.locator('[data-testid="tutorial-skip"]').count()) {
    await page.click('[data-testid="tutorial-skip"]');
    await page.waitForTimeout(120);
  }
}

/** geometry + visibility checks for the currently open radial menu */
async function radialInfo(page: Page) {
  return page.evaluate(() => {
    const st = document.getElementById('stage')!.getBoundingClientRect();
    const viewW = ((window as any).__EMBER__.viewW as number) ?? 960;
    const k = st.width / viewW;
    const bs = [...document.querySelectorAll('[data-testid="radial"] .radial-btn')].map((b) => b.getBoundingClientRect());
    return {
      count: bs.length,
      inside: bs.length > 0 && bs.every((b) => b.left >= st.left - 0.5 && b.right <= st.right + 0.5 && b.top >= st.top - 0.5 && b.bottom <= st.bottom + 0.5),
      minLogicalPx: bs.length ? Math.min(...bs.map((b) => Math.min(b.width, b.height) / k)) : 0,
    };
  });
}

interface SpotState { towerId: string; level: number; spec: string | null }
interface Snapshot {
  gold: number;
  phase: string;
  over: boolean;
  spots: (SpotState | null)[];
  enemies: { x: number; y: number; boss: boolean }[];
}

async function snapshot(page: Page): Promise<Snapshot> {
  return page.evaluate(() => {
    const g = (window as any).__EMBER__;
    const b = g.battle;
    const spots = b.spots.map((s: any) => {
      if (s.towerId == null) return null;
      const tw = b.getTower(s.towerId);
      return tw ? { towerId: tw.towerId as string, level: tw.level as number, spec: (tw.spec ?? null) as string | null } : null;
    });
    return {
      gold: b.gold as number,
      phase: b.phase as string,
      over: g.over as boolean,
      spots,
      enemies: b.enemies.filter((e: any) => e.alive).map((e: any) => ({ x: e.x as number, y: e.y as number, boss: !!e.boss })),
    };
  });
}

// -------------------------------------------------- scripted real-click play --
// The same build order as the balance simulation ("balanced" plan), but every
// action is performed through the real UI: click a stone spot, click the radial
// button, click the hero skill, click the map to place guardian / meteor, click
// the ground to move the hero. Simulated time is advanced with the test hook
// `fastForward` (identical tick pipeline, no wall-clock waiting).

interface PlanAction { kind: 'build' | 'upgrade' | 'spec'; step: PlanStep; tier: number; specId?: string }

const GOAL_TIER: Record<PlanGoal, number> = { l1: 1, l2: 2, l3: 3, l4: 4, specA: 5, specB: 5 };

function expandPlan(plan: SimPlan): PlanAction[] {
  const steps = plan.steps;
  const n = steps.length;
  const actions: PlanAction[] = [];
  const pushed = new Set<string>();
  const pushUp = (i: number, tier: number) => {
    const step = steps[i];
    const goal = step.goal ?? 'specA';
    if (GOAL_TIER[goal] < tier) return;
    const specId = tier === 5 ? TOWER_MAP[step.tower].specs[goal === 'specB' ? 1 : 0].id : undefined;
    const key = `${i}:${tier}`;
    if (pushed.has(key)) return;
    pushed.add(key);
    actions.push({ kind: tier === 5 ? 'spec' : 'upgrade', step, tier, specId });
  };
  const pushUpRange = (hi: number, toTier: number) => {
    for (let t = 2; t <= toTier; t++) for (let i = 0; i < Math.min(hi, n); i++) pushUp(i, t);
  };
  const pushBuild = (from: number, to: number) => {
    for (let i = from; i < Math.min(to, n); i++) actions.push({ kind: 'build', step: steps[i], tier: 1 });
  };
  pushBuild(0, 3);
  pushUpRange(3, 2);
  pushBuild(3, 5);
  pushUpRange(5, 3);
  pushBuild(5, 7);
  pushUpRange(7, 4);
  pushBuild(7, n);
  pushUpRange(n, 4);
  for (let i = 0; i < n; i++) pushUp(i, 5);
  return actions;
}

const DBG = !!process.env.E2E_DEBUG;

/** try to perform one plan action through the UI; returns false when not affordable yet */
async function tryAction(page: Page, a: PlanAction): Promise<boolean> {
  // pressing Esc is what a player does to dismiss any open radial before selecting the next spot;
  // it also prevents a second click on the same stone from toggling the menu closed
  await page.evaluate(() => (window as any).__EMBER__.closeRadial());
  await clickSpot(page, a.step.spot, 110);
  const testid = a.kind === 'build' ? `build-${a.step.tower}` : a.kind === 'upgrade' ? 'tower-upgrade' : `tower-spec-${a.specId}`;
  const btn = page.locator(`[data-testid="${testid}"]`).first();
  if ((await btn.count()) === 0) {
    if (DBG) console.log(`[action] no ${testid} after clicking spot ${a.step.spot} (${a.kind} ${a.step.tower} tier ${a.tier})`);
    return false;
  }
  const cls = (await btn.getAttribute('class')) ?? '';
  if (cls.includes('disabled')) {
    // leave the menu politely; gold will arrive with the next kills
    await page.evaluate(() => (window as any).__EMBER__.closeRadial());
    return false;
  }
  try {
    // short timeout: the battle can reach victory while we are clicking, which closes the radial
    await btn.click({ timeout: 2500 });
  } catch {
    if (DBG) console.log(`[action] click failed on ${testid} at spot ${a.step.spot} (${a.kind} tier ${a.tier})`);
    await page.evaluate(() => (window as any).__EMBER__.closeRadial()).catch(() => {});
    return false;
  }
  await page.waitForTimeout(90);
  return true;
}

/** keep the targeting clicks away from HUD overlays so they always reach the canvas */
function safeCanvasPoint(x: number, y: number): { x: number; y: number } {
  let px = x;
  let py = y;
  if (px < 318 && py > 378) px = 322; // hero card (bottom-left)
  if (px > 794 && py > 380) px = 788; // global skill dock (bottom-right)
  if (py > 392) py = 386; // bottom info strip
  px = Math.max(30, Math.min(930, px));
  py = Math.max(24, Math.min(386, py));
  return { x: px, y: py };
}

async function castHeroSkillIfUseful(page: Page): Promise<void> {
  const want = await page.evaluate(() => {
    const b = (window as any).__EMBER__.battle;
    const h = b.hero;
    if (!h.alive || h.skillCd > 0 || h.stunUntil > b.time) return false;
    let c = 0;
    let boss = false;
    for (const e of b.enemies) {
      if (!e.alive) continue;
      if (Math.hypot(e.x - h.x, e.y - h.y) <= h.def.skillRadius) { c++; if (e.boss) boss = true; }
    }
    return c >= 2 || boss || (c >= 1 && h.hp < h.maxHp * 0.45);
  });
  if (!want) return;
  const btn = page.locator('[data-testid="btn-hero-skill"]');
  if (await btn.isEnabled()) {
    await btn.click({ timeout: 2500 }).catch(() => {});
    await page.waitForTimeout(60);
  }
}

/** point on a polyline path at distance d from its spawn (same maths as core/path.ts pointAt) */
const PATH_AT_SRC = `
  const pathAt = (path, d) => {
    let acc = 0;
    for (const sg of path.segs) {
      if (d <= acc + sg.len) {
        const t = Math.max(0, Math.min(1, (d - acc) / Math.max(1e-6, sg.len)));
        return { x: sg.x1 + (sg.x2 - sg.x1) * t, y: sg.y1 + (sg.y2 - sg.y1) * t };
      }
      acc += sg.len;
    }
    const last = path.segs[path.segs.length - 1];
    return { x: last.x2, y: last.y2 };
  };
`;

async function castGlobalSkillsIfUseful(page: Page): Promise<void> {
  const info = (await page.evaluate(`(() => {
    const b = window.__EMBER__.battle;
    const alive = b.enemies.filter((e) => e.alive);
    let cluster = null;
    if (alive.length >= 4) {
      let best = { x: 0, y: 0, count: 0, boss: false };
      for (const c of alive) {
        let count = 0;
        let boss = false;
        for (const o of alive) {
          if (Math.hypot(o.x - c.x, o.y - c.y) <= 66) { count++; if (o.boss) boss = true; }
        }
        if (count > best.count || (count === best.count && boss && !best.boss)) best = { x: c.x, y: c.y, count, boss };
      }
      if (best.count >= 5 || (best.boss && best.count >= 2)) cluster = { x: best.x, y: best.y };
    }
    let lead = null;
    if (alive.length >= 4) {
      let bestLead = null;
      let bestRemain = Infinity;
      for (const e of alive) {
        const path = b.paths[e.pathIndex];
        const remain = path.length - e.dist;
        if (remain < bestRemain) { bestRemain = remain; bestLead = e; }
      }
      if (bestLead) {
        const path = b.paths[bestLead.pathIndex];
        const remain = path.length - bestLead.dist;
        if (alive.length >= 6 || remain < path.length * 0.3) {
          ${PATH_AT_SRC}
          lead = pathAt(path, Math.min(path.length - 14, bestLead.dist + 34));
        }
      }
    }
    return { cluster, lead, meteorCd: b.meteorCd, guardianCd: b.guardianCd };
  })()`)) as {
    cluster: { x: number; y: number } | null;
    lead: { x: number; y: number } | null;
    meteorCd: number;
    guardianCd: number;
  };
  // Meteor: needs a real cluster and an off-cooldown button.
  if (info.cluster && info.meteorCd <= 0) {
    const btn = page.locator('[data-testid="btn-meteor"]');
    if (await btn.isEnabled().catch(() => false)) {
      await btn.click({ timeout: 2500 }).catch(() => {});
      await page.waitForTimeout(40);
      if ((await page.evaluate(() => (window as any).__EMBER__.targeting)) === 'meteor') {
        const p = safeCanvasPoint(info.cluster.x, info.cluster.y);
        await worldClick(page, p.x, p.y);
        await page.waitForTimeout(40);
      }
      if ((await page.evaluate(() => (window as any).__EMBER__.targeting)) === 'meteor') await page.keyboard.press('Escape');
    }
  }
  // Guardian reinforcements: intercept the leading enemy on its own path, like a competent player would.
  if (info.lead && info.guardianCd <= 0) {
    const btn = page.locator('[data-testid="btn-guardian"]');
    if (await btn.isEnabled().catch(() => false)) {
      await btn.click({ timeout: 2500 }).catch(() => {});
      await page.waitForTimeout(40);
      if ((await page.evaluate(() => (window as any).__EMBER__.targeting)) === 'guardian') {
        const p = safeCanvasPoint(info.lead.x, info.lead.y);
        await worldClick(page, p.x, p.y);
        await page.waitForTimeout(40);
      }
      if ((await page.evaluate(() => (window as any).__EMBER__.targeting)) === 'guardian') await page.keyboard.press('Escape');
    }
  }
}

async function moveHeroTowardFight(page: Page): Promise<void> {
  const pt = (await page.evaluate(`(() => {
    const b = window.__EMBER__.battle;
    const h = b.hero;
    if (!h.alive) return null;
    ${PATH_AT_SRC}
    let lead = null;
    let best = Infinity;
    for (const e of b.enemies) {
      if (!e.alive || e.flying) continue;
      const path = b.paths[e.pathIndex];
      const remain = path.length - e.dist;
      if (remain > 40 && remain < best) { best = remain; lead = e; }
    }
    if (!lead) return null;
    const path = b.paths[lead.pathIndex];
    const clickable = (p) => p.x >= 24 && p.x <= 936 && p.y >= 24 && p.y <= 468 && !(p.x < 330 && p.y > 370) && !(p.x > 786 && p.y > 374)
      && b.spots.every((s) => Math.hypot(s.x - p.x, s.y - p.y) >= 28);
    for (const dd of [20, 4, -16, 36, -36, 52, -52, 68]) {
      const d = Math.max(6, Math.min(path.length - 12, lead.dist + dd));
      const p = pathAt(path, d);
      if (!clickable(p)) continue;
      if (Math.hypot(p.x - h.x, p.y - h.y) < 22) return null;
      return p;
    }
    return null;
  })()`)) as { x: number; y: number } | null;
  if (pt) {
    await worldClick(page, pt.x, pt.y);
    await page.waitForTimeout(50);
  }
}

async function playLevelWithUi(page: Page, levelId: string, opts: { secondsPerRound?: number; maxRounds?: number } = {}): Promise<void> {
  const plan = balancedPlan(LEVEL_MAP[levelId], 10);
  const actions = expandPlan(plan);
  // short rounds: like a human (and the AutoPlayer used by the balance simulations) we re-check
  // gold, hero position and skill cooldowns every couple of simulated seconds.
  const step = opts.secondsPerRound ?? 2;
  const maxRounds = opts.maxRounds ?? 900;
  let ai = 0;
  for (let round = 0; round < maxRounds; round++) {
    let snap = await snapshot(page);
    if (snap.over || snap.phase === 'victory' || snap.phase === 'defeat') return;

    // 1) build / upgrade / specialise through the real radial menus
    for (let k = 0; k < 4; k++) {
      snap = await snapshot(page);
      let act: PlanAction | null = null;
      while (ai < actions.length) {
        const a = actions[ai];
        const tw = snap.spots[a.step.spot];
        if (a.kind === 'build') {
          if (tw) { ai++; continue; }
          act = a;
          break;
        }
        if (a.kind === 'upgrade') {
          if (!tw || tw.towerId !== a.step.tower) { ai++; continue; }
          if (tw.level >= a.tier || tw.spec) { ai++; continue; }
          if (tw.level !== a.tier - 1) { act = null; break; }
          act = a;
          break;
        }
        if (!tw || tw.towerId !== a.step.tower) { ai++; continue; }
        if (tw.spec) { ai++; continue; }
        if (tw.level < 4) { act = null; break; }
        act = a;
        break;
      }
      if (!act) break;
      const done = await tryAction(page, act);
      if (!done) break;
      ai++;
    }

    // 2) hero micro & active skills through real clicks (same priorities as the scripted player)
    await moveHeroTowardFight(page);
    await castHeroSkillIfUseful(page);
    await castGlobalSkillsIfUseful(page);

    // 3) advance the deterministic battle clock
    const ended = await page.evaluate((s) => {
      const g = (window as any).__EMBER__;
      g.fastForward(s);
      const b = g.battle;
      return !b || g.over || b.phase === 'victory' || b.phase === 'defeat';
    }, step);
    await page.waitForTimeout(20);
    if (DBG && (round % 5 === 0 || ended)) {
      const d = await page.evaluate(() => {
        const g = (window as any).__EMBER__;
        const b = g.battle;
        return {
          wave: g.debugInfo().wave, phase: b.phase, lives: b.lives, gold: Math.floor(b.gold),
          towers: b.towers.map((t: any) => `${t.towerId[0]}${t.level}${t.spec ? '*' : ''}`).join(','),
          heroes: b.stats.heroSkillCasts, meteors: b.stats.meteorsCast, guardians: b.stats.guardianCasts,
          hLv: b.hero.level, hHp: Math.round(b.hero.hp), hx: Math.round(b.hero.x), hy: Math.round(b.hero.y), time: Math.round(b.time),
        };
      });
      console.log(`[round ${round}] w${d.wave} ${d.phase} lives=${d.lives} gold=${d.gold} hero=${d.hx},${d.hy} lv=${d.hLv} hp=${d.hHp} skills=${d.heroes}/${d.meteors}/${d.guardians} t=${d.time} ai=${ai}/${actions.length} towers=[${d.towers}]`);
    }
    if (ended) return;
  }
}

const ALL_LEVELS = [
  'l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9',
  'l10', 'l11', 'l12', 'l13', 'l14', 'l15', 'l16', 'l17', 'l18',
  'l19', 'l20', 'l21', 'l22', 'l23', 'l24', 'l25', 'l26', 'l27',
  'l28', 'l29', 'l30', 'l31', 'l32', 'l33', 'l34', 'l35', 'l36',
  'l37', 'l38', 'l39',
];

// ================================================================== tests ===

test.describe('Emberguard V1.0 — 主菜单 / 世界地图 / 弹窗', () => {
  test('主菜单、全部弹窗可开合，新存档默认只开放第 1 关与普通难度', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    await fresh(page);
    await expect(page.locator('.menu-title')).toHaveText('烬火王庭');
    await expect(page.locator('[data-testid="btn-start"]')).toContainText('开始征战');
    await expect(page.locator('.menu-sub')).toContainText('THE LAST KINGDOM');

    // help / credits / settings from the main menu
    await page.getByRole('button', { name: '玩法说明' }).click();
    await expect(page.locator('[data-testid="modal-help"]')).toBeVisible();
    await page.click('[data-testid="modal-close"]');
    await expect(page.locator('[data-testid="modal-help"]')).toHaveCount(0);
    await page.getByRole('button', { name: '制作信息' }).click();
    await expect(page.locator('[data-testid="modal-credits"]')).toBeVisible();
    await page.click('[data-testid="modal-close"]');
    await page.click('[data-testid="btn-settings"]');
    await expect(page.locator('[data-testid="modal-settings"]')).toBeVisible();
    await page.click('[data-testid="set-mute"]');
    expect(await page.evaluate(() => (window as any).__EMBER__.save.settings.muted)).toBe(true);
    await page.click('[data-testid="set-mute"]');
    await expect.poll(() => page.evaluate(() => (window as any).__EMBER__.save.settings.muted)).toBe(false);
    await page.click('[data-testid="modal-close"]');

    // world map
    await page.click('[data-testid="btn-start"]');
    await expect(page.locator('[data-testid="screen-map"]')).toBeVisible();
    await expect(page.locator('[data-testid^="level-l"]')).toHaveCount(39);
    await expect(page.locator('.level-card.locked')).toHaveCount(38);
    await expect(page.locator('[data-testid="briefing"]')).toContainText('绿野村口');
    await expect(page.locator('[data-testid="res-hero"]')).toContainText('Lv.1');
    await expect(page.locator('[data-testid="res-hero"]')).toContainText('亚瑟经验');
    await expect(page.locator('[data-testid="brief-hero"]')).toContainText('亚瑟·烬火骑士');
    await expect(page.locator('[data-testid="brief-hero"]')).toContainText('圣焰斩');
    // hard mode locked until normal is cleared: the button is disabled, forcing a click must not change the selection
    await expect(page.locator('[data-testid="diff-hard"]')).toHaveAttribute('aria-disabled', 'true');
    await page.locator('[data-testid="diff-hard"]').click({ force: true });
    await page.waitForTimeout(120);
    expect(await page.evaluate(() => (window as any).__EMBER__.mapDiff)).toBe('normal');
    await expect(page.locator('[data-testid="btn-battle"]')).toHaveText('开始战斗');

    // tech tree
    await page.click('[data-testid="btn-tech"]');
    await expect(page.locator('[data-testid="modal-tech"]')).toBeVisible();
    await expect(page.locator('[data-testid^="buy-"]')).toHaveCount(12);
    await page.click('[data-testid="modal-close"]');
    // codex
    await page.click('[data-testid="btn-codex"]');
    await expect(page.locator('[data-testid="modal-codex"]')).toBeVisible();
    await expect(page.locator('[data-testid^="codex-"]:not([data-testid="codex-detail"])')).toHaveCount(63);
    await page.click('[data-testid="codex-ogre"]');
    // an enemy that has not been encountered yet stays classified: only a hint is shown
    await expect(page.locator('[data-testid="codex-detail"]')).toContainText('尚未遭遇');
    await page.click('[data-testid="modal-close"]');
    // hero roster: all four heroes are listed, only Arthur is recruited on a fresh save
    await page.click('[data-testid="btn-heroes"]');
    await expect(page.locator('[data-testid="modal-heroes"]')).toBeVisible();
    await expect(page.locator('.hero-roster')).toHaveCount(6);
    await expect(page.locator('[data-testid="hero-tip"]')).toContainText('已招募 1/6');
    await expect(page.locator('[data-testid="active-arthur"]')).toBeDisabled();
    await expect(page.locator('[data-testid="pick-lyra"]')).toBeDisabled();
    await expect(page.locator('[data-testid="hero-lyra"]')).toContainText('通关「翠绿边境」全部关卡后加入');
    await page.click('[data-testid="modal-close"]');
    // world chronicle: 4 sections, 66 entries, 2 known from the start, locked entries hint how to unlock
    await page.click('[data-testid="btn-lore"]');
    await expect(page.locator('[data-testid="modal-lore"]')).toBeVisible();
    await expect(page.locator('.lore-tab')).toHaveCount(4);
    await expect(page.locator('[data-testid="lore-progress"]')).toContainText('2/66');
    await expect(page.locator('.lore-item')).toHaveCount(13);
    await page.click('[data-testid="lore-tab-world"]');
    await expect(page.locator('.lore-item')).toHaveCount(18);
    await page.click('[data-testid="lore-item-w_firstflame"]');
    await expect(page.locator('[data-testid="lore-detail"]')).toContainText('初火');
    await expect(page.locator('[data-testid="lore-detail"]')).toContainText('古龙');
    await page.click('[data-testid="lore-item-w_pact"]');
    await expect(page.locator('[data-testid="lore-detail"]')).toContainText('解锁方式');
    await expect(page.locator('[data-testid="lore-detail"]')).toContainText('冰牙谷');
    // chapter cutscenes are listed for replay; unseen ones stay locked
    await expect(page.locator('[data-testid="replay-cs_act2"]')).toHaveClass(/locked/);
    await page.click('[data-testid="modal-close"]');
    // achievements
    await page.click('[data-testid="btn-achievements"]');
    await expect(page.locator('[data-testid="modal-achievements"]')).toBeVisible();
    await expect(page.locator('[data-testid^="ach-"]')).toHaveCount(57);
    // V2.1: every achievement badge is a pixel-art image, not a single glyph
    await expect(page.locator('.ach-icon img')).toHaveCount(57);
    const achImg = await page.locator('[data-testid="ach-a_trial_bog"] .ach-icon img').getAttribute('src');
    expect(achImg?.startsWith('data:image/png;base64,')).toBe(true);
    await page.click('[data-testid="modal-close"]');
    // reliquary (V2.1): 27 relics, none collected on a fresh save; locked relics show how to unlock
    await page.click('[data-testid="btn-relics"]');
    await expect(page.locator('[data-testid="modal-relics"]')).toBeVisible();
    await expect(page.locator('[data-testid^="relic-r_"]')).toHaveCount(27);
    await expect(page.locator('[data-testid="relic-progress"]')).toContainText('0/27');
    await expect(page.locator('[data-testid="relic-detail"]')).toContainText('通关「贝壳滩」');
    await page.click('[data-testid="modal-close"]');
    // V2.1: trials modal shows three pixel emblems and their trial-specific achievements
    await page.click('[data-testid="btn-trials"]');
    await expect(page.locator('[data-testid="modal-trials"]')).toBeVisible();
    await expect(page.locator('.trial-card')).toHaveCount(3);
    await expect(page.locator('.trial-emblem img')).toHaveCount(3);
    await expect(page.locator('[data-testid="trial-ach-a_trial_bossrush"]')).toBeVisible();
    await page.click('[data-testid="modal-close"]');
    // settings from map
    await page.click('[data-testid="btn-settings"]');
    await expect(page.locator('[data-testid="modal-settings"]')).toBeVisible();
    await page.click('[data-testid="modal-close"]');
    // back to main menu
    await page.click('[data-testid="btn-menu"]');
    await expect(page.locator('[data-testid="screen-menu"]')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('困难难度需先通关普通难度（界面与逻辑双重校验）', async ({ page }) => {
    await fresh(page);
    await page.click('[data-testid="btn-start"]');
    await page.waitForTimeout(250);
    // UI lock
    const hard = page.locator('[data-testid="diff-hard"]');
    await expect(hard).toHaveAttribute('aria-disabled', 'true');
    await expect(hard).toContainText('通关普通难度后开放');
    // logic guard: trying to start hard directly falls back to normal
    const diff = await page.evaluate(() => {
      const g = (window as any).__EMBER__;
      g.startLevel('l1', 'hard');
      return g.debugInfo().difficulty as string;
    });
    expect(diff).toBe('normal');
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => (window as any).__EMBER__.debugInfo().screen)).toBe('battle');
  });
});

test.describe('Emberguard V1.0 — 战斗内交互', () => {
  test('建造 / 升级 / 出售、塔菜单、暂停与重开', async ({ page }) => {
    await fresh(page);
    await page.click('[data-testid="btn-start"]');
    await page.waitForTimeout(250);
    await page.click('[data-testid="btn-battle"]');
    await page.waitForTimeout(650);
    await expect(page.locator('[data-testid="hud"]')).toBeVisible();
    await expect(page.locator('[data-testid="tutorial"]')).toBeVisible();
    await page.click('[data-testid="tutorial-skip"]');
    await expect(page.locator('[data-testid="tutorial"]')).toBeHidden();

    // build radial on an empty stone spot
    await clickSpot(page, 0);
    await expect(page.locator('[data-testid="build-archer"]')).toBeVisible();
    const rInfo = await radialInfo(page);
    expect(rInfo.count).toBe(6);
    expect(rInfo.inside).toBe(true);
    expect(rInfo.minLogicalPx).toBeGreaterThanOrEqual(40);
    await page.click('[data-testid="build-archer"]');
    await expect.poll(() => page.evaluate(() => (window as any).__EMBER__.battle.towers.length)).toBe(1);
    expect(await page.evaluate(() => Math.floor((window as any).__EMBER__.battle.gold))).toBe(160);
    // building closes the radial; the info card appears when a tower is selected
    await expect(page.locator('[data-testid="tower-card"]')).toBeHidden();

    // tower radial: select the tower to inspect it, then upgrade and sell
    await clickSpot(page, 0);
    await expect(page.locator('[data-testid="tower-upgrade"]')).toBeVisible();
    await expect(page.locator('[data-testid="tower-sell"]')).toBeVisible();
    await expect(page.locator('[data-testid="tower-card"]')).toContainText('弓箭塔');
    await expect(page.locator('[data-testid="tower-card"]')).toContainText('DPS');
    const tInfo = await radialInfo(page);
    expect(tInfo.inside).toBe(true);
    expect(tInfo.minLogicalPx).toBeGreaterThanOrEqual(40);
    await page.click('[data-testid="tower-upgrade"]');
    await expect.poll(() => page.evaluate(() => (window as any).__EMBER__.battle.towers[0].level)).toBe(2);
    await expect(page.locator('[data-testid="tower-card"]')).toContainText('Lv.2');
    // first tap only arms the confirm state; the tower must still be standing
    await page.click('[data-testid="tower-sell"]');
    await expect(page.locator('[data-testid="tower-sell"]')).toContainText('确认出售');
    expect(await page.evaluate(() => (window as any).__EMBER__.battle.towers.length)).toBe(1);
    // second tap confirms the sale
    await page.click('[data-testid="tower-sell"]');
    await expect.poll(() => page.evaluate(() => (window as any).__EMBER__.battle.towers.length)).toBe(0);
    // 230 - 70 - 70 + 70% of 140 = 188
    expect(await page.evaluate(() => Math.floor((window as any).__EMBER__.battle.gold))).toBe(188);
    // undo the sale: tower returns at Lv.2, refund is taken back
    await expect(page.locator('[data-testid="sell-undo-btn"]')).toBeVisible();
    await page.click('[data-testid="sell-undo-btn"]');
    await expect.poll(() => page.evaluate(() => (window as any).__EMBER__.battle.towers.length)).toBe(1);
    expect(await page.evaluate(() => (window as any).__EMBER__.battle.towers[0].level)).toBe(2);
    expect(await page.evaluate(() => Math.floor((window as any).__EMBER__.battle.gold))).toBe(90);
    await expect(page.locator('[data-testid="sell-undo"]')).toHaveCount(0);
    // sell it again so the stone spot is free for the restart check below
    await clickSpot(page, 0);
    await page.click('[data-testid="tower-sell"]');
    await page.click('[data-testid="tower-sell"]');
    await expect.poll(() => page.evaluate(() => (window as any).__EMBER__.battle.towers.length)).toBe(0);

    // clicking the road never opens a build menu (it moves the hero instead)
    const road = await page.evaluate(() => {
      const b = (window as any).__EMBER__.battle;
      const r = document.getElementById('stage')!.getBoundingClientRect();
      let pick = { x: 400, y: 260 };
      outer: for (const p of b.paths) {
        for (let d = 60; d < p.length - 60; d += 12) {
          let acc = 0;
          let pt: { x: number; y: number } | null = null;
          for (const sg of p.segs) {
            if (d <= acc + sg.len) {
              const t = (d - acc) / sg.len;
              pt = { x: sg.x1 + (sg.x2 - sg.x1) * t, y: sg.y1 + (sg.y2 - sg.y1) * t };
              break;
            }
            acc += sg.len;
          }
          if (!pt || pt.x < 60 || pt.x > 900 || pt.y < 60 || pt.y > 360) continue;
          if (b.spots.every((sp: any) => Math.hypot(sp.x - pt!.x, sp.y - pt!.y) > 48)) { pick = pt; break outer; }
        }
      }
      const g = (window as any).__EMBER__;
      const viewW = (g.viewW as number) ?? 960;
      const offX = (g.viewOffX as number) ?? 0;
      return { x: r.left + ((offX + pick.x) / viewW) * r.width, y: r.top + ((pick.y + 60) / 540) * r.height };
    });
    await page.mouse.click(road.x, road.y);
    await page.waitForTimeout(200);
    await expect(page.locator('[data-testid="build-archer"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="tower-upgrade"]')).toHaveCount(0);

    // pause overlay: damage-number toggle, restart, back to map
    await page.click('[data-testid="hud-pause"]');
    await expect(page.locator('[data-testid="pause-overlay"]')).toBeVisible();
    const dmgBefore = await page.evaluate(() => (window as any).__EMBER__.save.settings.showDamage !== false);
    await page.click('[data-testid="pause-damage"]');
    expect(await page.evaluate(() => (window as any).__EMBER__.save.settings.showDamage !== false)).toBe(!dmgBefore);
    await page.click('[data-testid="pause-damage"]');
    await page.click('[data-testid="pause-resume"]');
    await expect(page.locator('[data-testid="pause-overlay"]')).toHaveCount(0);
    await page.keyboard.press('Space');
    await expect(page.locator('[data-testid="pause-overlay"]')).toBeVisible();
    await page.keyboard.press('Space');
    await expect(page.locator('[data-testid="pause-overlay"]')).toHaveCount(0);
    // build something, restart, battle must be fresh
    await clickSpot(page, 0);
    await page.click('[data-testid="build-archer"]');
    await expect.poll(() => page.evaluate(() => (window as any).__EMBER__.battle.towers.length)).toBe(1);
    await page.click('[data-testid="hud-pause"]');
    await page.click('[data-testid="pause-restart"]');
    await page.waitForTimeout(420);
    const afterRestart = await page.evaluate(() => {
      const d = (window as any).__EMBER__.debugInfo();
      return { phase: d.phase as string, towers: d.towers as number, paused: d.paused as boolean, over: d.over as boolean };
    });
    expect(afterRestart).toEqual({ phase: 'prep', towers: 0, paused: false, over: false });
    await page.click('[data-testid="hud-pause"]');
    await page.click('[data-testid="pause-map"]');
    await expect(page.locator('[data-testid="screen-map"]')).toBeVisible();
  });

  test('塔详情卡即点即清；全局技能收进左下英雄控制台，不再遮挡右侧出口', async ({ page }) => {
    await fresh(page);
    await page.click('[data-testid="btn-start"]');
    await page.waitForTimeout(250);
    await page.click('[data-testid="btn-battle"]');
    await page.waitForTimeout(650);
    if (await page.locator('[data-testid="tutorial-skip"]').count()) await page.click('[data-testid="tutorial-skip"]');

    // global skill buttons live inside the bottom-left hero console (never over the right-hand exit keep)
    await expect(page.locator('.skill-dock')).toHaveCount(0);
    const console_ = await page.evaluate(() => {
      const st = document.getElementById('stage')!.getBoundingClientRect();
      const hc = document.querySelector('[data-testid="hero-console"]')!.getBoundingClientRect();
      const g = document.querySelector('[data-testid="btn-guardian"]')!.getBoundingClientRect();
      const m = document.querySelector('[data-testid="btn-meteor"]')!.getBoundingClientRect();
      const host = document.querySelector('[data-testid="hero-console"]')!.contains(document.querySelector('[data-testid="btn-guardian"]'));
      return { host, inside: g.left >= st.left - 1 && m.right <= st.right + 1 && g.top >= st.top - 1 && m.bottom <= st.bottom + 1, rightFrac: (Math.max(g.right, m.right) - st.left) / st.width, consoleRightFrac: (hc.right - st.left) / st.width };
    });
    expect(console_.host).toBe(true);
    expect(console_.inside).toBe(true);
    expect(console_.consoleRightFrac).toBeLessThan(0.56);

    // build a tower, open its detail card
    await clickSpot(page, 0);
    await page.click('[data-testid="build-archer"]');
    await clickSpot(page, 0);
    await expect(page.locator('[data-testid="tower-card"]')).toBeVisible();
    await expect(page.locator('[data-testid="tower-card"]')).toContainText('弓箭塔');
    await expect(page.locator('[data-testid="tower-upgrade"]')).toBeVisible();

    // 1) clicking a blank HUD area immediately clears the card and the radial menu
    await page.locator('.hud-sub').click();
    await expect(page.locator('[data-testid="tower-card"]')).toBeHidden();
    await expect(page.locator('[data-testid="tower-upgrade"]')).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).__EMBER__.selectedTower)).toBeNull();

    // 2) clicking open ground clears it immediately and still moves the hero
    await clickSpot(page, 0);
    await expect(page.locator('[data-testid="tower-card"]')).toBeVisible();
    await worldClick(page, 80, 430);
    await expect(page.locator('[data-testid="tower-card"]')).toBeHidden();
    expect(await page.evaluate(() => (window as any).__EMBER__.selectedTower)).toBeNull();

    // 3) clicking the hero card switches selection to the hero and clears the card
    await clickSpot(page, 0);
    await expect(page.locator('[data-testid="tower-card"]')).toBeVisible();
    await page.locator('[data-testid="hero-card"] .hero-portrait').click();
    await expect(page.locator('[data-testid="tower-card"]')).toBeHidden();
    expect(await page.evaluate(() => ({ tower: (window as any).__EMBER__.selectedTower, hero: (window as any).__EMBER__.heroSelected }))).toEqual({ tower: null, hero: true });
  });


  test('英雄与全局技能：点击地面移动英雄、圣焰斩、陨星审判、圣火援军', async ({ page }) => {
    await fresh(page);
    await page.click('[data-testid="btn-start"]');
    await page.waitForTimeout(250);
    await startLevel(page, 'l1', 'normal');
    // x3 speed via the HUD button
    await page.click('[data-testid="hud-speed"]');
    await page.click('[data-testid="hud-speed"]');
    expect(await page.evaluate(() => (window as any).__EMBER__.battle.speed)).toBe(3);
    await expect(page.locator('[data-testid="hud-speed"]')).toContainText('x3');
    await expect(page.locator('[data-testid="hud-speed"]')).toContainText('倍速');
    // build two towers + barracks
    await clickSpot(page, 0); await page.click('[data-testid="build-archer"]'); await page.waitForTimeout(100);
    await clickSpot(page, 1); await page.click('[data-testid="build-barracks"]'); await page.waitForTimeout(100);
    await clickSpot(page, 2); await page.click('[data-testid="build-archer"]'); await page.waitForTimeout(100);
    expect(await page.evaluate(() => (window as any).__EMBER__.battle.towers.length)).toBe(3);
    // start wave and let it run in real time for a few seconds
    await page.click('[data-testid="hud-call"]');
    await page.waitForTimeout(5500);
    const mid = await page.evaluate(() => {
      const b = (window as any).__EMBER__.battle;
      return {
        wave: (window as any).__EMBER__.debugInfo().wave as number,
        soldiers: b.towers.reduce((n: number, t: any) => n + (t.soldiersCreated ?? 0), 0) as number,
        moved: b.enemies.some((e: any) => e.dist > 20) as boolean,
        enemies: b.enemies.filter((e: any) => e.alive).length as number,
      };
    });
    expect(mid.wave).toBeGreaterThanOrEqual(1);
    expect(mid.moved).toBe(true);
    expect(mid.enemies).toBeGreaterThan(0);

    // hero: click ground to move, then cast the active skill via the hero card button
    const heroBefore = await page.evaluate(() => { const h = (window as any).__EMBER__.battle.hero; return { x: h.x, y: h.y }; });
    // wait until the hero's skill is off cooldown (or keep casting when ready)
    for (let i = 0; i < 14; i++) {
      const ready = await page.evaluate(() => {
        const b = (window as any).__EMBER__.battle;
        return b.hero.alive && b.hero.skillCd <= 0;
      });
      if (ready) break;
      await page.evaluate(() => (window as any).__EMBER__.fastForward(2));
      await page.waitForTimeout(60);
    }
    await page.click('[data-testid="btn-hero-skill"]');
    await page.waitForTimeout(200);
    const skillUse = await page.evaluate(() => (window as any).__EMBER__.battle.stats.heroSkillCasts as number);
    expect(skillUse).toBeGreaterThanOrEqual(1);
    // move the hero with a real click on open ground
    const pt = await page.evaluate(() => {
      const b = (window as any).__EMBER__.battle;
      for (let r = 30; r < 120; r += 10) {
        for (let a = 0; a < 12; a++) {
          const x = 480 + Math.cos((a * Math.PI) / 6) * r;
          const y = 250 + Math.sin((a * Math.PI) / 6) * r;
          if (x < 320 || x > 790 || y < 30 || y > 370) continue;
          if (b.spots.some((s: any) => Math.hypot(s.x - x, s.y - y) < 36)) continue;
          if (Math.hypot(b.hero.x - x, b.hero.y - y) < 30) continue;
          return { x, y };
        }
      }
      return null;
    });
    expect(pt).not.toBeNull();
    await worldClick(page, pt!.x, pt!.y);
    await page.waitForTimeout(1300);
    const heroAfter = await page.evaluate(() => { const h = (window as any).__EMBER__.battle.hero; return { x: h.x, y: h.y }; });
    expect(Math.hypot(heroAfter.x - heroBefore.x, heroAfter.y - heroBefore.y)).toBeGreaterThan(20);

    // meteor: arm then click the map at the enemy cluster (real clicks)
    await page.evaluate(() => (window as any).__EMBER__.fastForward(2));
    await page.click('[data-testid="btn-meteor"]');
    await expect(page.locator('[data-testid="btn-meteor"]')).toHaveClass(/armed/);
    const target = await page.evaluate(() => {
      const b = (window as any).__EMBER__.battle;
      const e = b.enemies.find((x: any) => x.alive);
      return e ? { x: e.x as number, y: e.y as number } : { x: 480, y: 240 };
    });
    const mt = safeCanvasPoint(target.x, target.y);
    await worldClick(page, mt.x, mt.y);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as any).__EMBER__.battle.stats.meteorsCast)).toBeGreaterThanOrEqual(1);
    expect(await page.evaluate(() => (window as any).__EMBER__.targeting)).toBeNull();

    // guardian reinforcements: arm then click the map
    await page.click('[data-testid="btn-guardian"]');
    await expect(page.locator('[data-testid="btn-guardian"]')).toHaveClass(/armed/);
    await worldClick(page, mt.x, mt.y);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as any).__EMBER__.battle.stats.guardianCasts)).toBeGreaterThanOrEqual(1);
    // Escape cancels an armed global skill without casting it
    await page.evaluate(() => { (window as any).__EMBER__.battle.meteorCd = 0; });
    await page.click('[data-testid="btn-meteor"]');
    expect(await page.evaluate(() => (window as any).__EMBER__.targeting)).toBe('meteor');
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => (window as any).__EMBER__.targeting)).toBeNull();
    expect(await page.evaluate(() => (window as any).__EMBER__.paused)).toBe(false);
  });
});

test.describe('Emberguard V1.0 — 实玩第 1–3 关（真实点击）', () => {
  test('依次通关前三关并进入下一关，结算与存档正确', async ({ page }) => {
    test.setTimeout(840_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    await fresh(page);
    await page.click('[data-testid="btn-start"]');
    await page.waitForTimeout(300);

    // ---- level 1 (tutorial flow: skip tutorial card like a returning player)
    await page.click('[data-testid="btn-battle"]');
    await page.waitForTimeout(600);
    await expect(page.locator('[data-testid="tutorial"]')).toBeVisible();
    await page.click('[data-testid="tutorial-skip"]');
    await playLevelWithUi(page, 'l1');
    await expect(page.locator('[data-testid="result-overlay"]')).toBeVisible();
    await expect(page.locator('[data-testid="result-title"]')).toHaveText(/胜\s*利/);
    await expect(page.locator('[data-testid="result-next"]')).toBeVisible();
    const l1 = await page.evaluate(() => (window as any).__EMBER__.debugInfo().save.levels.l1.normal);
    expect(l1?.cleared).toBe(true);
    expect(l1?.stars).toBeGreaterThanOrEqual(1);
    const goldAfterL1 = await page.evaluate(() => (window as any).__EMBER__.save.kingdomGold as number);
    expect(goldAfterL1).toBeGreaterThan(0);
    expect(await page.evaluate(() => (window as any).__EMBER__.save.hero.xp > 0 || (window as any).__EMBER__.save.hero.level > 1)).toBe(true);

    // ---- level 2 via the "next level" button
    await page.click('[data-testid="result-next"]');
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => (window as any).__EMBER__.activeLevelId)).toBe('l2');
    expect(await page.evaluate(() => (window as any).__EMBER__.save.levels.l2.normal)).toBeNull();
    // play l2 with real clicks; the UI must have built a real defence
    await playLevelWithUi(page, 'l2');
    await expect(page.locator('[data-testid="result-title"]')).toHaveText(/胜\s*利/);
    const l2 = await page.evaluate(() => ({ rec: (window as any).__EMBER__.save.levels.l2.normal, towers: (window as any).__EMBER__.battle.stats.towersBuilt as number }));
    expect(l2.rec?.cleared).toBe(true);
    expect(l2.towers).toBeGreaterThanOrEqual(6);

    // ---- level 3 via "next level"
    await page.click('[data-testid="result-next"]');
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => (window as any).__EMBER__.activeLevelId)).toBe('l3');
    await playLevelWithUi(page, 'l3');
    await expect(page.locator('[data-testid="result-title"]')).toHaveText(/胜\s*利/);
    const afterL3 = await page.evaluate(() => {
      const s = (window as any).__EMBER__.debugInfo().save;
      return { l3: s.levels.l3.normal, gold: s.kingdomGold as number, hero: s.hero, l4: s.levels.l4.normal };
    });
    expect(afterL3.l3?.cleared).toBe(true);
    expect(afterL3.gold).toBeGreaterThan(goldAfterL1);
    expect(afterL3.l4).toBeNull();

    // back to the map: stars and unlock chain visible
    await page.click('[data-testid="result-map"]');
    await expect(page.locator('[data-testid="screen-map"]')).toBeVisible();
    // clearing the first region auto-plays the chapter-2 cutscene; tap to advance one line, then skip
    await expect(page.locator('[data-testid="modal-story"]')).toBeVisible();
    await expect(page.locator('.story-title')).toHaveText('霜铁之下');
    await expect(page.locator('.story-chapter')).toContainText('第二章');
    await expect(page.locator('[data-testid="story-count"]')).toHaveText('1 / 8');
    await page.locator('.story-linebox').click();
    await expect(page.locator('[data-testid="story-count"]')).toHaveText('2 / 8');
    await page.click('[data-testid="story-skip"]');
    await expect(page.locator('[data-testid="modal-story"]')).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).__EMBER__.save.seenStory)).toContain('cs_act2');
    await expect(page.locator('[data-testid="level-l1"]')).toHaveClass(/cleared/);
    await expect(page.locator('[data-testid="level-l3"]')).toHaveClass(/cleared/);
    await expect(page.locator('[data-testid="level-l4"]')).not.toHaveClass(/locked/);
    await expect(page.locator('[data-testid="level-l5"]')).toHaveClass(/locked/);
    // hard mode is now open for cleared levels
    await page.click('[data-testid="level-l1"]');
    await page.waitForTimeout(150);
    await expect(page.locator('[data-testid="diff-hard"]')).toHaveAttribute('aria-disabled', 'false');
    // Lyra joins the roster once the Verdant region is cleared
    await page.click('[data-testid="btn-heroes"]');
    await expect(page.locator('[data-testid="hero-tip"]')).toContainText('已招募 2/6');
    await expect(page.locator('[data-testid="pick-lyra"]')).toBeEnabled();
    await page.click('[data-testid="modal-close"]');

    expect(errors).toEqual([]);
  });
});

test.describe('Emberguard V1.0 — 全部关卡胜负流程', () => {
  test('39 关 × 普通/困难 全部可胜利结算并写档', async ({ page }) => {
    test.setTimeout(5_400_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('./');
    await boot(page);
    // full-progression player: every tech node maxed and the knight at Lv.10 (clears all 39 on hard)
    await seed(page, { unlockAll: true, tech: 9, hero: 10 });
    await page.click('[data-testid="btn-start"]');
    await page.waitForTimeout(300);
    await expect(page.locator('.level-card.locked')).toHaveCount(0);
    // baseline counters: the sweep must add 39 normal + 39 hard wins on top of whatever the seed had
    const before = await page.evaluate(() => {
      const st = (window as any).__EMBER__.debugInfo().save.stats;
      return { wins: st.wins as number, hard: st.hardClears as number };
    });

    for (const diff of ['normal', 'hard'] as const) {
      for (const id of ALL_LEVELS) {
        await focusLevel(page, id);
        await page.click(`[data-testid="diff-${diff}"]`);
        await page.waitForTimeout(130);
        await expect(page.locator(`[data-testid="diff-${diff}"]`)).toHaveClass(/active/);
        await page.click('[data-testid="btn-battle"]');
        await page.waitForTimeout(420);
        if (await page.locator('[data-testid="tutorial-skip"]').count()) await page.click('[data-testid="tutorial-skip"]');
        const meta = await page.evaluate(() => {
          const d = (window as any).__EMBER__.debugInfo();
          return { levelId: d.levelId as string, difficulty: d.difficulty as string, waves: d.waves as number };
        });
        expect(meta.levelId).toBe(id);
        expect(meta.difficulty).toBe(diff);
        expect(meta.waves).toBeGreaterThanOrEqual(10);

        const res = await page.evaluate(() => (window as any).__EMBER__.autoFinish());
        await page.waitForTimeout(220);
        expect(res.victory, `${diff} ${id} should be winnable`).toBe(true);
        expect(res.timedOut).toBe(false);
        await expect(page.locator('[data-testid="result-overlay"]')).toBeVisible();
        await expect(page.locator('[data-testid="result-title"]')).toHaveText(/胜\s*利/);
        await expect(page.locator('[data-testid="result-next"], [data-testid="result-map"]').first()).toBeVisible();
        const rec = await page.evaluate(([lvl, d]) => (window as any).__EMBER__.save.levels[lvl][d], [id, diff] as const);
        expect(rec?.cleared, `${diff} ${id} record`).toBe(true);
        expect(rec?.stars).toBeGreaterThanOrEqual(1);
        // leave through the result screen button
        await page.click('[data-testid="result-map"]');
        await expect(page.locator('[data-testid="screen-map"]')).toBeVisible();
        await page.waitForTimeout(120);
      }
    }
    const save = await page.evaluate(() => (window as any).__EMBER__.debugInfo().save);
    for (const id of ALL_LEVELS) {
      expect(save.levels[id].normal.cleared).toBe(true);
      expect(save.levels[id].hard.cleared).toBe(true);
    }
    expect(save.stats.wins).toBeGreaterThanOrEqual(before.wins + 78);
    expect(save.stats.hardClears).toBeGreaterThanOrEqual(before.hard + 39);
    // all fourteen chapter cutscenes were pre-marked as seen by the full-clear seed
    expect(save.seenStory.length).toBeGreaterThanOrEqual(14);
    expect(errors).toEqual([]);
  });

  test('失败结算：不建塔必败，可再次挑战或返回地图', async ({ page }) => {
    await page.goto('./');
    await boot(page);
    await seed(page, { unlockAll: true, tech: 0, hero: 1 });
    await page.click('[data-testid="btn-start"]');
    await page.waitForTimeout(300);
    await startLevel(page, 'l9', 'hard');
    const res = await page.evaluate(() => (window as any).__EMBER__.autoFinish(700, 'none'));
    expect(res.victory).toBe(false);
    expect(res.phase).toBe('defeat');
    await page.waitForTimeout(220);
    await expect(page.locator('[data-testid="result-title"]')).toHaveText(/败\s*北/);
    await expect(page.locator('[data-testid="result-next"]')).toHaveCount(0);
    // defeat no longer grants a clear record
    expect(await page.evaluate(() => (window as any).__EMBER__.save.levels.l1.normal?.cleared)).toBe(true);
    // retry starts a fresh battle with full lives
    await page.click('[data-testid="result-retry"]');
    await page.waitForTimeout(480);
    const st = await page.evaluate(() => {
      const d = (window as any).__EMBER__.debugInfo();
      return { phase: d.phase as string, over: d.over as boolean, lives: d.lives as number, levelLives: (window as any).__EMBER__.battle.level.lives as number };
    });
    expect(st.phase).toBe('prep');
    expect(st.over).toBe(false);
    expect(st.lives).toBe(st.levelLives);
    await expect(page.locator('[data-testid="result-overlay"]')).toHaveCount(0);
    // pause → back to map works after a defeat-retry too
    await page.click('[data-testid="hud-pause"]');
    await page.click('[data-testid="pause-map"]');
    await expect(page.locator('[data-testid="screen-map"]')).toBeVisible();
  });
});

test.describe('Emberguard V1.0 — 存档', () => {
  test('通关后刷新不丢档：关卡记录、王国金币、英雄经验、设置全部保留', async ({ page }) => {
    await fresh(page);
    await page.click('[data-testid="btn-start"]');
    await page.waitForTimeout(300);
    await page.click('[data-testid="btn-battle"]');
    await page.waitForTimeout(600);
    await page.click('[data-testid="tutorial-skip"]');
    // build three towers by hand, then let the scripted hero finish the level
    await clickSpot(page, 0); await page.click('[data-testid="build-archer"]'); await page.waitForTimeout(100);
    await clickSpot(page, 1); await page.click('[data-testid="build-barracks"]'); await page.waitForTimeout(100);
    await clickSpot(page, 2); await page.click('[data-testid="build-archer"]'); await page.waitForTimeout(100);
    const res = await page.evaluate(() => (window as any).__EMBER__.autoFinish());
    expect(res.victory).toBe(true);
    await page.waitForTimeout(200);
    await expect(page.locator('[data-testid="result-overlay"]')).toBeVisible();
    const before = await page.evaluate(() => {
      const s = (window as any).__EMBER__.debugInfo().save;
      return { l1: s.levels.l1.normal, gold: s.kingdomGold as number, hero: s.hero, kingdom: s.kingdomGold as number };
    });
    expect(before.l1?.cleared).toBe(true);
    expect(before.gold).toBeGreaterThan(0);

    // change settings, then reload
    await page.click('[data-testid="result-map"]');
    await expect(page.locator('[data-testid="screen-map"]')).toBeVisible();
    await page.click('[data-testid="btn-settings"]');
    await page.click('[data-testid="set-mute"]');
    await page.click('[data-testid="modal-close"]');
    await page.reload();
    await boot(page);
    const after = await page.evaluate(() => {
      const s = (window as any).__EMBER__.debugInfo().save;
      return { l1: s.levels.l1.normal, gold: s.kingdomGold as number, hero: s.hero, muted: s.settings.muted as boolean };
    });
    expect(after.l1).toEqual(before.l1);
    expect(after.gold).toBe(before.gold);
    expect(after.hero).toEqual(before.hero);
    expect(after.muted).toBe(true);
    // the menu offers to continue, and the map shows the cleared level + unlocked hard mode
    await expect(page.locator('[data-testid="btn-start"]')).toContainText('继续征战');
    await page.click('[data-testid="btn-start"]');
    await expect(page.locator('[data-testid="level-l1"]')).toHaveClass(/cleared/);
    await expect(page.locator('.level-card.locked')).toHaveCount(37);
    // the map defaults to the next uncleared level (l2); selecting the cleared l1 opens hard mode
    await expect(page.locator('[data-testid="level-l2"]')).toHaveClass(/selected/);
    await page.click('[data-testid="level-l1"]');
    await expect(page.locator('[data-testid="diff-hard"]')).toHaveAttribute('aria-disabled', 'false');
    expect(await page.evaluate(() => (window as any).__EMBER__.save.codex.length)).toBeGreaterThan(0);
  });
});

test.describe('Emberguard V1.3 — 英雄选择 / 编年史 / 章节过场', () => {
  test('英雄名册可切换出战英雄，战斗 HUD 与结算都使用所选英雄', async ({ page }) => {
    test.setTimeout(240_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('./');
    await boot(page);
    await seed(page, { unlockAll: true, tech: 2, hero: 6 });
    await page.click('[data-testid="btn-start"]');
    await page.waitForTimeout(300);
    await expect(page.locator('[data-testid="res-hero"]')).toContainText('亚瑟经验');
    await page.click('[data-testid="btn-pick-hero"]');
    await expect(page.locator('[data-testid="modal-heroes"]')).toBeVisible();
    await expect(page.locator('[data-testid="hero-tip"]')).toContainText('已招募 6/6');
    for (const id of ['arthur', 'lyra', 'sera', 'livia', 'mira', 'kail']) {
      await expect(page.locator(`[data-testid="hero-${id}"]`)).toBeVisible();
    }
    await expect(page.locator('[data-testid="pick-lyra"]')).toBeEnabled();
    await page.click('[data-testid="pick-lyra"]');
    await expect(page.locator('[data-testid="active-lyra"]')).toBeDisabled();
    await expect(page.locator('[data-testid="pick-arthur"]')).toBeEnabled();
    expect(await page.evaluate(() => (window as any).__EMBER__.save.activeHero)).toBe('lyra');
    await page.click('[data-testid="modal-close"]');
    await expect(page.locator('[data-testid="res-hero"]')).toContainText('莱拉经验');
    await expect(page.locator('[data-testid="brief-hero"]')).toContainText('莱拉·风语游侠');
    await expect(page.locator('[data-testid="brief-hero"]')).toContainText('穿云箭雨');

    // take Lyra into battle: the HUD shows her name & skill and the engine spawns her
    await page.click('[data-testid="level-l1"]');
    await page.waitForTimeout(140);
    await page.click('[data-testid="btn-battle"]');
    await page.waitForTimeout(650);
    if (await page.locator('[data-testid="tutorial-skip"]').count()) {
      await page.click('[data-testid="tutorial-skip"]');
      await page.waitForTimeout(100);
    }
    await expect(page.locator('[data-testid="hero-name"]')).toContainText('莱拉');
    await expect(page.locator('[data-testid="btn-hero-skill"]')).toContainText('穿云箭雨');
    const inBattle = await page.evaluate(() => {
      const g = (window as any).__EMBER__;
      return { id: g.battle.hero.def.id as string, range: g.battle.hero.range as number, active: g.save.activeHero as string };
    });
    expect(inBattle.id).toBe('lyra');
    expect(inBattle.range).toBe(150);
    expect(inBattle.active).toBe('lyra');

    // finish the real battle: only Lyra gains xp, the knight's progress is untouched
    const res = await page.evaluate(() => (window as any).__EMBER__.autoFinish());
    expect(res.victory).toBe(true);
    await page.waitForTimeout(220);
    await expect(page.locator('[data-testid="reward-xp"]')).toContainText('莱拉');
    const prog = await page.evaluate(() => {
      const g = (window as any).__EMBER__;
      return { lyra: g.save.heroes.lyra, arthur: g.save.heroes.arthur, hero: g.save.hero };
    });
    expect(prog.lyra.xp).toBeGreaterThan(0);
    expect(prog.arthur).toEqual({ level: 6, xp: 0 });
    expect(prog.hero).toEqual(prog.lyra);
    expect(errors).toEqual([]);
  });

  test('章节过场：通关区域后自动播放、可逐句阅读、跳过并在编年史回放，不会重复弹出', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('./');
    await boot(page);
    // clear Verdant only, with no cutscenes watched yet
    await page.evaluate(() => {
      const g = (window as any).__EMBER__;
      const s = JSON.parse(JSON.stringify(g.save));
      for (const id of ['l1', 'l2', 'l3']) s.levels[id] = { normal: { stars: 3, bestLives: 20, cleared: true }, hard: null };
      s.seenStory = [];
      s.tutorialDone = true;
      localStorage.setItem('emberguard.save', JSON.stringify(s));
    });
    await page.reload();
    await boot(page);
    await page.click('[data-testid="btn-start"]');
    await expect(page.locator('[data-testid="modal-story"]')).toBeVisible();
    await expect(page.locator('.story-title')).toHaveText('霜铁之下');
    await expect(page.locator('.story-chapter')).toContainText('第二章');
    await expect(page.locator('[data-testid="story-count"]')).toHaveText('1 / 8');
    // first line is narration; the second is spoken by 莱拉 with her role caption
    await page.locator('.story-linebox').click();
    await expect(page.locator('[data-testid="story-count"]')).toHaveText('2 / 8');
    await expect(page.locator('.story-speaker')).toContainText('莱拉');
    await expect(page.locator('.story-speaker')).toContainText('风语游侠');
    // V2.1: keyboard shortcuts drive the cutscene too (→ next, ← back)
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-testid="story-count"]')).toHaveText('3 / 8');
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('[data-testid="story-count"]')).toHaveText('2 / 8');
    // walk to the last line and close with the finish button
    for (let i = 0; i < 6; i++) {
      await page.click('[data-testid="story-next"]');
      await page.waitForTimeout(60);
    }
    await expect(page.locator('[data-testid="story-count"]')).toHaveText('8 / 8');
    await expect(page.locator('[data-testid="story-next"]')).toContainText('结束');
    await page.click('[data-testid="story-next"]');
    await expect(page.locator('[data-testid="modal-story"]')).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).__EMBER__.save.seenStory)).toEqual(['cs_act2']);
    // it never triggers twice: leave to the menu and re-enter the map
    await page.click('[data-testid="btn-menu"]');
    await page.waitForTimeout(160);
    await page.click('[data-testid="btn-start"]');
    await expect(page.locator('[data-testid="screen-map"]')).toBeVisible();
    await expect(page.locator('[data-testid="modal-story"]')).toHaveCount(0);
    // ...but it can be replayed from the world chronicle shelf
    await page.click('[data-testid="btn-lore"]');
    await expect(page.locator('[data-testid="modal-lore"]')).toBeVisible();
    await expect(page.locator('[data-testid="replay-cs_act2"]')).not.toHaveClass(/locked/);
    await page.click('[data-testid="replay-cs_act2"]');
    await expect(page.locator('[data-testid="modal-story"]')).toBeVisible();
    await expect(page.locator('[data-testid="story-count"]')).toHaveText('1 / 8');
    await expect(page.locator('.story-title')).toHaveText('霜铁之下');
    await page.click('[data-testid="story-skip"]');
    await expect(page.locator('[data-testid="modal-story"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="screen-map"]')).toBeVisible();
    // still a single seen record, and Lyra joined the roster
    expect(await page.evaluate(() => (window as any).__EMBER__.save.seenStory)).toEqual(['cs_act2']);
    await page.click('[data-testid="btn-heroes"]');
    await expect(page.locator('[data-testid="hero-tip"]')).toContainText('已招募 2/6');
    await expect(page.locator('[data-testid="pick-lyra"]')).toBeEnabled();
    await page.click('[data-testid="modal-close"]');
    expect(errors).toEqual([]);
  });
});

test.describe('Emberguard V1.0 — 触屏与多分辨率', () => {
  const LANDSCAPES: [number, number][] = [[1920, 1080], [1366, 768], [932, 430], [844, 390]];

  for (const [w, h] of LANDSCAPES) {
    test(`${w}x${h} 横屏：舞台完整可见、无滚动溢出、边缘石台的环形菜单不出屏`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto('./');
      await boot(page);
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await boot(page);
      const fit = await page.evaluate(() => {
        const r = document.getElementById('stage')!.getBoundingClientRect();
        return { l: r.left, t: r.top, r: r.right, b: r.bottom, vw: innerWidth, vh: innerHeight, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, rotate: document.documentElement.classList.contains('force-rotate') };
      });
      expect(fit.rotate).toBe(false);
      expect(fit.l).toBeGreaterThanOrEqual(-1);
      expect(fit.t).toBeGreaterThanOrEqual(-1);
      expect(fit.r).toBeLessThanOrEqual(fit.vw + 1);
      expect(fit.b).toBeLessThanOrEqual(fit.vh + 1);
      expect(fit.sw).toBeLessThanOrEqual(fit.vw + 1);
      expect(fit.sh).toBeLessThanOrEqual(fit.vh + 1);

      await page.click('[data-testid="btn-start"]');
      await page.waitForTimeout(320);
      const mapFit = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: innerWidth, sh: document.documentElement.scrollHeight, vh: innerHeight, brief: !!document.querySelector('[data-testid="briefing"]') }));
      expect(mapFit.sw).toBeLessThanOrEqual(mapFit.vw + 1);
      expect(mapFit.sh).toBeLessThanOrEqual(mapFit.vh + 1);
      expect(mapFit.brief).toBe(true);

      await startLevel(page, 'l1', 'normal');
      const extremes = await page.evaluate(() => {
        const sp = (window as any).__EMBER__.battle.spots as { x: number; y: number }[];
        let maxX = 0, maxY = 0, minY = 0;
        sp.forEach((s, i) => {
          if (s.x > sp[maxX].x) maxX = i;
          if (s.y > sp[maxY].y) maxY = i;
          if (s.y < sp[minY].y) minY = i;
        });
        return [maxX, maxY, minY];
      });
      for (const si of extremes) {
        await page.evaluate(() => (window as any).__EMBER__.closeRadial());
        await clickSpot(page, si, 180);
        await expect(page.locator('[data-testid="build-archer"]')).toBeVisible();
        const info = await radialInfo(page);
        expect(info.count).toBe(6);
        expect(info.inside, `radial at spot ${si} must stay inside the stage`).toBe(true);
        expect(info.minLogicalPx).toBeGreaterThanOrEqual(40);
      }
      expect(errors).toEqual([]);
      await ctx.close();
    });
  }

  test('竖屏 768x1024：显示“请横屏游玩”提示', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 768, height: 1024 } });
    const page = await ctx.newPage();
    await page.goto('./');
    await boot(page);
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => {
      const hint = document.getElementById('rotate-hint')!;
      const cs = getComputedStyle(hint);
      return { force: document.documentElement.classList.contains('force-rotate'), hintVisible: cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.5, text: hint.innerText };
    });
    expect(r.force).toBe(true);
    expect(r.hintVisible).toBe(true);
    expect(r.text).toContain('请横屏游玩');
    await ctx.close();
  });

  test('手机触屏：竖屏提示 → 横屏后点击石台建塔，全程 touch 事件', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.goto('./');
    await boot(page);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.documentElement.classList.contains('force-rotate'))).toBe(true);
    // rotate the phone
    await page.setViewportSize({ width: 932, height: 430 });
    await page.waitForTimeout(450);
    expect(await page.evaluate(() => document.documentElement.classList.contains('force-rotate'))).toBe(false);
    await page.tap('[data-testid="btn-start"]');
    await page.waitForTimeout(400);
    await page.tap('[data-testid="btn-battle"]');
    await page.waitForTimeout(700);
    if (await page.locator('[data-testid="tutorial-skip"]').count()) await page.tap('[data-testid="tutorial-skip"]');
    await page.waitForTimeout(200);
    // tap a stone spot with a real touch event
    const p = await spotClient(page, 0);
    await page.touchscreen.tap(p.x, p.y);
    await page.waitForTimeout(350);
    await expect(page.locator('[data-testid="build-archer"]')).toBeVisible();
    const info = await radialInfo(page);
    expect(info.inside).toBe(true);
    expect(info.minLogicalPx).toBeGreaterThanOrEqual(40);
    const b = await page.locator('[data-testid="build-archer"]').boundingBox();
    expect(b).not.toBeNull();
    await page.touchscreen.tap(b!.x + b!.width / 2, b!.y + b!.height / 2);
    await page.waitForTimeout(350);
    expect(await page.evaluate(() => (window as any).__EMBER__.battle.towers.length)).toBe(1);
    // tap the hero skill button & the pause button with touch
    const pause = await page.locator('[data-testid="hud-pause"]').boundingBox();
    await page.touchscreen.tap(pause!.x + pause!.width / 2, pause!.y + pause!.height / 2);
    await page.waitForTimeout(250);
    await expect(page.locator('[data-testid="pause-overlay"]')).toBeVisible();
    await page.tap('[data-testid="pause-resume"]');
    await expect(page.locator('[data-testid="pause-overlay"]')).toHaveCount(0);
    await ctx.close();
  });

  test('手机横屏铺满：932x430 宽屏舞台无黑边、HUD 文字说明、空场提示条与暂停图例', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 932, height: 430 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('./');
    await boot(page);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await boot(page);
    // wide stage fills the viewport edge to edge (no letterbox bars) and the canvas is widened logically
    const fill = await page.evaluate(() => {
      const g = (window as any).__EMBER__;
      const r = document.getElementById('stage')!.getBoundingClientRect();
      return {
        viewW: g.viewW as number, offX: g.viewOffX as number, compact: g.compact as boolean,
        w: r.width, h: r.height, vw: innerWidth, vh: innerHeight,
        canvasW: (document.getElementById('game') as HTMLCanvasElement).width,
      };
    });
    expect(fill.compact).toBe(true);
    expect(fill.viewW).toBeGreaterThan(960);
    expect(fill.offX).toBeGreaterThan(0);
    expect(fill.canvasW).toBe(fill.viewW);
    expect(Math.abs(fill.w - fill.vw)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(fill.h - fill.vh)).toBeLessThanOrEqual(1.5);

    await page.tap('[data-testid="btn-start"]');
    await page.waitForTimeout(350);
    // the map marks the next recommended level so a new player always knows where to tap
    await expect(page.locator('.next-badge')).toBeVisible();
    await expect(page.locator('.next-badge')).toContainText('推荐');
    // the V2.0 header (9 tabs + 3 resource chips + title) must still fit a 932x430 landscape phone
    const headFit = await page.evaluate(() => {
      const hd = document.querySelector('.map-head')!;
      const hb = document.querySelector('.map-head .head-btns')!.getBoundingClientRect();
      const res = document.querySelector('.map-head .head-res')!.getBoundingClientRect();
      return {
        sw: hd.scrollWidth, cw: hd.clientWidth, hbR: hb.right, resL: res.left, resR: res.right,
        vw: innerWidth, tabs: document.querySelectorAll('.map-head .tab-btn').length,
      };
    });
    expect(headFit.tabs).toBe(9);
    expect(headFit.sw).toBeLessThanOrEqual(headFit.cw + 1);
    expect(headFit.hbR).toBeLessThanOrEqual(headFit.vw + 1);
    expect(headFit.resL).toBeGreaterThanOrEqual(0);
    expect(headFit.resR).toBeLessThanOrEqual(headFit.hbR + 1);
    await page.tap('[data-testid="btn-battle"]');
    await page.waitForTimeout(800);
    // the in-battle HUD stretches edge to edge as well
    const hudW = await page.evaluate(() => document.querySelector('[data-testid="hud"]')!.getBoundingClientRect().width);
    expect(Math.abs(hudW - fill.vw)).toBeLessThanOrEqual(1.5);
    // HUD buttons carry plain-language captions
    for (const [id, label] of [['hud-pause', '菜单'], ['hud-speed', '倍速'], ['hud-sound', '音效'], ['hud-pause2', '暂停']] as const) {
      await expect(page.locator(`[data-testid="${id}"]`)).toContainText(label);
    }
    // tutorial + idle helper strip are both visible
    await expect(page.locator('[data-testid="tutorial"]')).toBeVisible();
    const hint = page.locator('[data-testid="hint-bar"]');
    await expect(hint).toBeVisible();
    await expect(hint).toContainText('建防御塔');
    await expect(hint).toContainText('指挥英雄');
    const geo = await page.evaluate(() => {
      const r = (s: string) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); return { w: b.width, h: b.height, l: b.left, r: b.right, b: b.bottom }; };
      return { hero: r('.hero-card')!, con: r('.hero-console')!, hb: r('.hint-bar')!, pauseBtn: r('[data-testid="hud-pause"]')!, gskill: r('[data-testid="btn-meteor"]')!, vw: innerWidth };
    });
    // global skills live inside the bottom-left hero console; the hint strip sits right of it,
    // fully on-screen, and never covered by the console
    expect(geo.con.l).toBeLessThanOrEqual(geo.hero.l + 1);
    expect(geo.gskill.l).toBeGreaterThanOrEqual(geo.hero.r - 1);
    expect(geo.hb.l).toBeGreaterThanOrEqual(geo.con.r - 1);
    expect(geo.hb.r).toBeLessThanOrEqual(geo.vw - 1);
    // touch targets: HUD button >= 38 css px tall, global skill >= 64 css px
    expect(geo.pauseBtn.h).toBeGreaterThanOrEqual(38);
    expect(geo.gskill.h).toBeGreaterThanOrEqual(64);
    // the widened side bands are really painted with terrain (regression: the terrain canvas must
    // be blitted at -offX so it lines up with the world and never leaves the clear-colour strip visible)
    const sidePainted = await page.evaluate(() => {
      const g = (window as any).__EMBER__;
      const cv = document.getElementById('game') as HTMLCanvasElement;
      const c = cv.getContext('2d')!;
      const offX = g.viewOffX as number;
      const bg = '14,10,18';
      let painted = 0;
      let total = 0;
      for (const y of [70, 150, 240, 330, 420, 470]) {
        for (const x of [2, Math.round(offX / 2), offX - 3, cv.width - offX + 3, cv.width - Math.round(offX / 2), cv.width - 3]) {
          const d = c.getImageData(x, y, 1, 1).data;
          total++;
          if (`${d[0]},${d[1]},${d[2]}` !== bg) painted++;
        }
      }
      return { painted, total };
    });
    expect(sidePainted.painted).toBeGreaterThanOrEqual(sidePainted.total - 2);

    // pause dialog is drawn in real screen pixels (readable on a phone), fits the viewport and explains every control
    await page.tap('[data-testid="hud-pause"]');
    await expect(page.locator('[data-testid="pause-overlay"]')).toBeVisible();
    const pz = await page.evaluate(() => { const el = document.querySelector('.pause-panel')!; const b = el.getBoundingClientRect(); return { t: b.top, b: b.bottom, vh: innerHeight, fs: getComputedStyle(el.querySelector('h2')!).fontSize }; });
    expect(pz.t).toBeGreaterThanOrEqual(0);
    expect(pz.b).toBeLessThanOrEqual(pz.vh + 1);
    expect(parseFloat(pz.fs)).toBeGreaterThanOrEqual(24);
    await page.locator('.pause-legend summary').click();
    const legend = page.locator('[data-testid="pause-legend"]');
    await expect(legend).toHaveAttribute('open', '');
    await expect(legend).toContainText('守备之火');
    await expect(legend).toContainText('陨星审判');
    expect(errors).toEqual([]);
    await ctx.close();
  });
});

test.describe('Emberguard V1.4 — 章节翻页地图 / 全屏入口 / 终章', () => {
  test('世界地图以章节翻页呈现：滚轮、按钮、章节条、键盘都能切章，锁定章节可预览但不能开战', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await fresh(page);
    await page.click('[data-testid="btn-start"]');
    await page.waitForTimeout(320);
    await expect(page.locator('[data-testid="chapter-1"]')).toHaveClass(/active/);
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('翠绿边境');
    await expect(page.locator('[data-testid="map-wheel-hint"]')).toContainText('切换章节');
    // one chapter pane is on display at a time: 3 rich cards visible, the other 36 stay in the DOM but hidden
    await expect(page.locator('.chapter-pane')).toHaveCount(13);
    await expect(page.locator('.chapter-pane:not(.hidden) .level-card')).toHaveCount(3);
    await expect(page.locator('.chapter-pane.hidden')).toHaveCount(12);

    // mouse wheel over the chapter pager flips to the next chapter (and back)
    const box = (await page.locator('[data-testid="map-main"]').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(240);
    expect(await page.evaluate(() => (window as any).__EMBER__.mapChapter)).toBe(1);
    await expect(page.locator('[data-testid="chapter-2"]')).toHaveClass(/active/);
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('霜铁要塞');
    await expect(page.locator('[data-testid="level-l4"]')).toBeVisible();
    await page.waitForTimeout(440); // throttle window between two wheel flips
    await page.mouse.wheel(0, -120);
    await page.waitForTimeout(240);
    expect(await page.evaluate(() => (window as any).__EMBER__.mapChapter)).toBe(0);
    await expect(page.locator('[data-testid="level-l1"]')).toBeVisible();

    // prev / next arrows + chapter chips
    await page.click('[data-testid="chapter-next"]');
    await page.waitForTimeout(180);
    await expect(page.locator('[data-testid="chapter-2"]')).toHaveClass(/active/);
    await page.click('[data-testid="chapter-6"]');
    await page.waitForTimeout(180);
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('熄火长夜');
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('未解锁');
    // a locked chapter shows its three cards locked; clicking one must not change selection or start a battle
    await expect(page.locator('.chapter-pane:not(.hidden) .level-card.locked')).toHaveCount(3);
    const selBefore = await page.evaluate(() => (window as any).__EMBER__.mapLevel as string);
    await page.click('[data-testid="level-l18"]');
    await page.waitForTimeout(160);
    expect(await page.evaluate(() => (window as any).__EMBER__.debugInfo().screen)).toBe('map');
    expect(await page.evaluate(() => (window as any).__EMBER__.mapLevel as string)).toBe(selBefore);
    await page.click('[data-testid="chapter-prev"]');
    await page.waitForTimeout(180);
    await expect(page.locator('[data-testid="chapter-5"]')).toHaveClass(/active/);

    // V2.1: the chapter strip now holds 13 chips (7 + 6 grid) — chapters 7–12 plus 余烬之外
    await expect(page.locator('.chapter-chip')).toHaveCount(13);
    await page.click('[data-testid="chapter-13"]');
    await page.waitForTimeout(180);
    await expect(page.locator('[data-testid="chapter-13"]')).toHaveClass(/active/);
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('余烬泽野');
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('余烬之外');
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('未解锁');
    await expect(page.locator('.chapter-pane:not(.hidden) .level-card.locked')).toHaveCount(3);
    // the 13th chapter banner is generated procedurally at runtime too (motif 'mire')
    const mireBannerSrc = await page.locator('[data-testid="chapter-banner"] img.chapter-art').getAttribute('src');
    expect(mireBannerSrc?.startsWith('data:image/png;base64,')).toBe(true);
    await page.click('[data-testid="chapter-12"]');
    await page.waitForTimeout(180);
    await expect(page.locator('[data-testid="chapter-12"]')).toHaveClass(/active/);
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('星陨天穹');
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('远火与星穹');
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('未解锁');
    await expect(page.locator('.chapter-pane:not(.hidden) .level-card.locked')).toHaveCount(3);
    // the far-land banner art is painted procedurally at runtime (a data URL, no image request)
    const bannerSrc = await page.locator('[data-testid="chapter-banner"] img.chapter-art').getAttribute('src');
    expect(bannerSrc?.startsWith('data:image/png;base64,')).toBe(true);
    await page.click('[data-testid="chapter-5"]');
    await page.waitForTimeout(180);
    await expect(page.locator('[data-testid="chapter-5"]')).toHaveClass(/active/);

    // keyboard arrows flip chapters on the map screen
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(180);
    expect(await page.evaluate(() => (window as any).__EMBER__.mapChapter)).toBe(3);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(180);
    expect(await page.evaluate(() => (window as any).__EMBER__.mapChapter)).toBe(4);

    // focusMapLevel (used by result → map) jumps straight to the level's chapter and selects it
    await page.evaluate(() => (window as any).__EMBER__.focusMapLevel('l10'));
    await page.waitForTimeout(160);
    await expect(page.locator('[data-testid="chapter-4"]')).toHaveClass(/active/);
    await expect(page.locator('[data-testid="level-l10"]')).toHaveClass(/selected/);
    // the briefing follows the selected card (a fresh save has l10 locked, so the lock hint is shown)
    await expect(page.locator('[data-testid="briefing"]')).toContainText('该关卡尚未解锁');
    expect(errors).toEqual([]);
  });

  test('最后一关通关后：结算显示终章祝词，返回地图自动播放「第一缕晨光」并点亮长夜已尽', async ({ page }) => {
    test.setTimeout(300_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('./');
    await boot(page);
    // everything cleared except the last stand; all earlier chapter cutscenes watched
    await page.evaluate(() => {
      const g = (window as any).__EMBER__;
      const s = JSON.parse(JSON.stringify(g.save));
      for (const id of Object.keys(s.levels)) {
        const n = Number(id.replace(/^l/, ''));
        // l1..l17 cleared; l18 stays the last stand and the far-land chapters (l19+) are still untouched
        s.levels[id] = n < 18 ? { normal: { stars: 3, bestLives: 20, cleared: true }, hard: null } : { normal: null, hard: null };
      }
      for (const k of Object.keys(s.tech)) s.tech[k] = 9;
      for (const h of ['arthur', 'lyra', 'sera', 'livia']) s.heroes[h] = { level: 10, xp: 0 };
      s.hero = { level: 10, xp: 0 };
      s.activeHero = 'arthur';
      s.tutorialDone = true;
      s.seenStory = ['cs_act2', 'cs_act3', 'cs_act4', 'cs_act5', 'cs_act6'];
      localStorage.setItem('emberguard.save', JSON.stringify(s));
    });
    await page.reload();
    await boot(page);
    await page.click('[data-testid="btn-start"]');
    await page.waitForTimeout(350);
    // the map opens on chapter 6 with the final card recommended
    await expect(page.locator('[data-testid="chapter-6"]')).toHaveClass(/active/);
    await expect(page.locator('[data-testid="level-l18"] .next-badge')).toBeVisible();
    await page.click('[data-testid="level-l18"]');
    await page.waitForTimeout(150);
    await page.click('[data-testid="btn-battle"]');
    await page.waitForTimeout(600);
    if (await page.locator('[data-testid="tutorial-skip"]').count()) await page.click('[data-testid="tutorial-skip"]');
    const res = await page.evaluate(() => (window as any).__EMBER__.autoFinish());
    expect(res.victory).toBe(true);
    await page.waitForTimeout(260);
    await expect(page.locator('[data-testid="result-title"]')).toHaveText(/胜\s*利/);
    await expect(page.locator('[data-testid="result-finale"]')).toContainText('长夜已尽');
    // V1.5: the victory now leads on to chapter 7 (贝壳滩) as well as back to the map
    await expect(page.locator('[data-testid="result-next"]')).toBeVisible();
    // back to the map → the finale cutscene auto-plays
    await page.click('[data-testid="result-map"]');
    await expect(page.locator('[data-testid="modal-story"]')).toBeVisible();
    await expect(page.locator('.story-title')).toHaveText('第一缕晨光');
    await expect(page.locator('.story-chapter')).toContainText('终章');
    await expect(page.locator('[data-testid="story-count"]')).toHaveText('1 / 9');
    for (let i = 0; i < 8; i++) { await page.click('[data-testid="story-next"]'); await page.waitForTimeout(60); }
    await expect(page.locator('[data-testid="story-count"]')).toHaveText('9 / 9');
    await expect(page.locator('[data-testid="story-next"]')).toContainText('结束');
    await page.click('[data-testid="story-next"]');
    // V1.5: watching the long-night finale chains straight into the far-land opening「远火」(cs_act7)
    await expect(page.locator('[data-testid="modal-story"]')).toBeVisible();
    await expect(page.locator('.story-title')).toHaveText('远火');
    await page.click('[data-testid="story-skip"]');
    await expect(page.locator('[data-testid="modal-story"]')).toHaveCount(0);
    const seen = await page.evaluate(() => (window as any).__EMBER__.save.seenStory);
    expect(seen).toContain('cs_finale');
    expect(seen).toContain('cs_act7');
    // the map is now in the end-of-night state: banner reads 长夜已尽, l18 cleared, and the road leads on to chapter 7
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('熄火长夜');
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('长夜已尽');
    await expect(page.locator('[data-testid="level-l18"]')).toHaveClass(/cleared/);
    // the next recommended battle is now the first level of the far-land saga (l19, chapter 7)
    await expect(page.locator('.next-badge')).toHaveCount(1);
    await expect(page.locator('[data-testid="level-l19"] .next-badge')).toHaveCount(1);
    await page.click('[data-testid="chapter-7"]');
    await page.waitForTimeout(180);
    await expect(page.locator('[data-testid="chapter-7"]')).not.toHaveClass(/locked/);
    await expect(page.locator('[data-testid="level-l19"] .next-badge')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('终章之后：主菜单显示「长夜已尽」与「重温终章」，终章过场可重看', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('./');
    await boot(page);
    await seed(page, { unlockAll: true, tech: 2, hero: 8 });
    // the full-clear seed has watched cs_finale2 → the main menu celebrates and offers a replay of the far-land finale
    await expect(page.locator('[data-testid="menu-cleared"]')).toBeVisible();
    await expect(page.locator('[data-testid="menu-cleared"]')).toContainText('远火长明');
    await expect(page.locator('[data-testid="btn-replay-finale"]')).toBeVisible();
    await expect(page.locator('[data-testid="btn-help"]')).toBeVisible();
    await expect(page.locator('[data-testid="btn-credits"]')).toBeVisible();
    await expect(page.locator('[data-testid="btn-fullscreen-menu"]')).toBeVisible();
    await page.click('[data-testid="btn-replay-finale"]');
    await expect(page.locator('[data-testid="modal-story"]')).toBeVisible();
    await expect(page.locator('.story-title')).toHaveText('余烬之外');
    await page.click('[data-testid="story-skip"]');
    await expect(page.locator('[data-testid="modal-story"]')).toHaveCount(0);
    // chapter 6 banner stays in the end-of-night state, chapter 12 reads 远火长明, and no "recommended" badge is left
    await page.click('[data-testid="btn-start"]');
    await page.waitForTimeout(300);
    await page.click('[data-testid="chapter-6"]');
    await page.waitForTimeout(180);
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('长夜已尽');
    await page.click('[data-testid="chapter-12"]');
    await page.waitForTimeout(180);
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('远火长明');
    await page.click('[data-testid="chapter-13"]');
    await page.waitForTimeout(180);
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('余烬之外');
    await expect(page.locator('[data-testid="chapter-banner"]')).toContainText('余烬泽野');
    await expect(page.locator('.next-badge')).toHaveCount(0);
    // the reliquary is reachable from the map header and shows the full collection
    await page.click('[data-testid="btn-relics"]');
    await expect(page.locator('[data-testid="modal-relics"]')).toBeVisible();
    await expect(page.locator('[data-testid="relic-progress"]')).toContainText('27/27');
    await page.click('[data-testid="relic-r_astral_ember"]');
    await expect(page.locator('[data-testid="relic-detail"]')).toContainText('远火余烬');
    await page.click('[data-testid="modal-close"]');
    // the new main-menu buttons open the plain-language help and credits dialogs
    await page.click('[data-testid="btn-menu"]');
    await page.waitForTimeout(200);
    await page.click('[data-testid="btn-help"]');
    await expect(page.locator('[data-testid="modal-help"]')).toBeVisible();
    await page.click('[data-testid="modal-close"]');
    await page.click('[data-testid="btn-credits"]');
    await expect(page.locator('[data-testid="modal-credits"]')).toBeVisible();
    await page.click('[data-testid="modal-close"]');
    expect(errors).toEqual([]);
  });

  test('竖屏提示页：新版的横屏引导与全屏按钮都在，且 932x430 地图章节条不溢出', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.goto('./');
    await boot(page);
    await expect(page.locator('#rotate-hint')).toBeVisible();
    await expect(page.locator('#rotate-hint')).toContainText('EMBERGUARD');
    await expect(page.locator('[data-testid="rotate-fullscreen"]')).toBeVisible();
    await expect(page.locator('.rotate-phone')).toBeVisible();
    await ctx.close();

    const ctx2 = await browser.newContext({ viewport: { width: 932, height: 430 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const p2 = await ctx2.newPage();
    await p2.goto('./');
    await boot(p2);
    await p2.evaluate(() => localStorage.clear());
    await p2.reload();
    await boot(p2);
    await p2.tap('[data-testid="btn-start"]');
    await p2.waitForTimeout(350);
    const fit = await p2.evaluate(() => {
      const m = document.querySelector('[data-testid="map-main"]')!.getBoundingClientRect();
      const chips = document.querySelectorAll('.chapter-chip').length;
      const b = document.querySelector('.brief')!.getBoundingClientRect();
      return { l: m.left, r: m.right, t: m.top, b: m.bottom, br: b.right, bb: b.bottom, vw: innerWidth, vh: innerHeight, chips, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight };
    });
    expect(fit.chips).toBe(13);
    expect(fit.l).toBeGreaterThanOrEqual(-1);
    expect(fit.r).toBeLessThanOrEqual(fit.vw + 1);
    expect(fit.b).toBeLessThanOrEqual(fit.vh + 1);
    expect(fit.br).toBeLessThanOrEqual(fit.vw + 1);
    expect(fit.bb).toBeLessThanOrEqual(fit.vh + 1);
    expect(fit.sw).toBeLessThanOrEqual(fit.vw + 1);
    expect(fit.sh).toBeLessThanOrEqual(fit.vh + 1);
    // touch swipe on the chapter pager flips chapters on a phone
    const box = (await p2.locator('[data-testid="map-main"]').boundingBox())!;
    await p2.touchscreen.tap(box.x + box.width / 2, box.y + 20);
    await p2.evaluate(() => {
      const el = document.querySelector('[data-testid="map-main"]') as HTMLElement;
      const r = el.getBoundingClientRect();
      const mk = (type: string, x: number) => new PointerEvent(type, { bubbles: true, pointerType: 'touch', clientX: x, clientY: r.top + r.height / 2, pointerId: 7, isPrimary: true });
      el.dispatchEvent(mk('pointerdown', r.left + r.width * 0.8));
      el.dispatchEvent(mk('pointerup', r.left + r.width * 0.15));
    });
    await p2.waitForTimeout(200);
    expect(await p2.evaluate(() => (window as any).__EMBER__.mapChapter)).toBe(1);
    await expect(p2.locator('[data-testid="chapter-2"]')).toHaveClass(/active/);
    await ctx2.close();
  });
});
