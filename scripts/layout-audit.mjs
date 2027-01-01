// Layout audit: real Chromium, multiple resolutions, menus / map / modals / battle HUD.
// Usage: node scripts/layout-audit.mjs [url]   (run from Emberguard/)
import { chromium } from 'playwright';
import fs from 'node:fs';

const base = process.argv[2] ?? 'http://127.0.0.1:4173/Emberguard/';
const outDir = '../_preview/audit';
fs.mkdirSync(outDir, { recursive: true });
const sizes = (process.env.AUDIT_SIZES ? JSON.parse(process.env.AUDIT_SIZES) : null) ?? [
  [1920, 1080], [1440, 900], [1366, 768], [1280, 720], [1024, 768], [932, 430], [844, 390],
];

const auditFn = ({ groups, stageSel }) => {
  const vis = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const info = {};
  for (const g of groups) {
    const els = [...document.querySelectorAll(g)];
    info[g] = els.filter(vis).map((el) => {
      const r = el.getBoundingClientRect();
      return {
        cls: (el.className && typeof el.className === 'string' ? el.className : el.tagName).split(' ').slice(0, 2).join('.'),
        t: Math.round(r.top), l: Math.round(r.left), b: Math.round(r.bottom), r: Math.round(r.right),
        w: Math.round(r.width), h: Math.round(r.height),
        txt: (el.textContent || '').trim().slice(0, 14),
      };
    });
  }
  const names = Object.keys(info);
  const overlaps = [];
  const outside = [];
  for (const a of names) for (const e of info[a]) {
    if (e.l < -1 || e.t < -1 || e.r > innerWidth + 1 || e.b > innerHeight + 1) outside.push({ g: a, ...e });
  }
  // parent/child containment is not an overlap: compare real elements
  const elsByGroup = {};
  for (const g of groups) elsByGroup[g] = [...document.querySelectorAll(g)].filter(vis);
  for (let i = 0; i < names.length; i++) for (let j = i; j < names.length; j++) {
    const A = info[names[i]], B = info[names[j]];
    const EA = elsByGroup[names[i]], EB = elsByGroup[names[j]];
    for (let x = 0; x < A.length; x++) for (let y = (i === j ? x + 1 : 0); y < B.length; y++) {
      const a = A[x], b = B[y];
      if (EA[x].contains(EB[y]) || EB[y].contains(EA[x])) continue;
      const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l);
      const oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (ox > 2 && oy > 2) overlaps.push({ a: `${names[i]}:${a.cls}(${a.txt})`, b: `${names[j]}:${b.cls}(${b.txt})`, ox, oy });
    }
  }
  const stage = stageSel ? document.querySelector(stageSel)?.getBoundingClientRect() : null;
  return { info, overlaps, outside, stage: stage ? { l: Math.round(stage.left), t: Math.round(stage.top), w: Math.round(stage.width), h: Math.round(stage.height) } : null, vw: innerWidth, vh: innerHeight };
};

const browser = await chromium.launch();
const report = {};
for (const [w, h] of sizes) {
  const key = `${w}x${h}`;
  const r = (report[key] = {});
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForSelector('[data-testid="screen-menu"]');
  await page.waitForTimeout(950);

  // ---------- main menu
  r.menu = await page.evaluate(auditFn, {
    groups: ['.menu-content > *', '.menu-lineup img', '.menu-foot', '.menu-actions .btn', '.menu-mini .btn'],
    stageSel: '#stage',
  });
  await page.screenshot({ path: `${outDir}/${key}-menu.png` });

  // ---------- world map
  await page.click('[data-testid="btn-start"]');
  await page.waitForSelector('[data-testid="screen-map"]');
  await page.waitForTimeout(350);
  r.map = await page.evaluate(auditFn, {
    groups: ['.map-head > *', '.chapter-nav', '.chapter-chips', '.chapter-chip', '.level-card', '.brief > *', '.tab-btn'],
    stageSel: '#stage',
  });
  r.mapClip = await page.evaluate(() => {
    const nav = document.querySelector('.chapter-nav');
    const chips = [...document.querySelectorAll('.chapter-chip')].map((c) => c.getBoundingClientRect());
    const pane = document.querySelector('.chapter-pane:not(.hidden)');
    const cards = pane ? [...pane.querySelectorAll('.level-card')] : [];
    const txt = cards.map((c) => c.querySelector('.level-name')).filter(Boolean).every((n) => n.scrollWidth <= n.clientWidth + 1);
    const banner = pane?.querySelector('.chapter-banner')?.getBoundingClientRect();
    const brief = document.querySelector('.brief');
    return {
      chapterNav: nav ? { h: Math.round(nav.getBoundingClientRect().height), sh: nav.scrollHeight, ch: nav.clientHeight } : null,
      chipCount: chips.length,
      chipsOut: chips.filter((c) => c.right > innerWidth + 1 || c.bottom > innerHeight + 1).length,
      chipsClip: [...document.querySelectorAll('.chapter-chip')].filter((c) => c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1).length,
      cards: cards.length,
      textFits: txt,
      pane: pane ? { region: pane.dataset.region || pane.dataset.chapter || null, cards: cards.length } : null,
      banner: banner ? { w: Math.round(banner.width), h: Math.round(banner.height) } : null,
      brief: brief ? { sh: brief.scrollHeight, ch: brief.clientHeight } : null,
    };
  });
  await page.screenshot({ path: `${outDir}/${key}-map.png` });

  // ---------- modals
  r.modals = {};
  for (const [btn, kind] of [['btn-heroes', 'heroes'], ['btn-lore', 'lore'], ['btn-relics', 'relics'], ['btn-codex', 'codex'], ['btn-tech', 'tech'], ['btn-achievements', 'achievements'], ['btn-settings', 'settings']]) {
    await page.click(`[data-testid="${btn}"]`);
    await page.waitForSelector(`[data-testid="modal-${kind}"]`);
    await page.waitForTimeout(220);
    r.modals[kind] = await page.evaluate(() => {
      const ov = document.querySelector('#modal-root .overlay');
      const m = ov?.querySelector('.modal') || ov?.firstElementChild;
      if (!m) return null;
      const mr = m.getBoundingClientRect();
      const body = m.querySelector('.modal-body');
      return {
        modal: { t: Math.round(mr.top), l: Math.round(mr.left), b: Math.round(mr.bottom), r: Math.round(mr.right), w: Math.round(mr.width), h: Math.round(mr.height) },
        fitsV: mr.top >= -1 && mr.bottom <= innerHeight + 1 && mr.left >= -1 && mr.right <= innerWidth + 1,
        bodyScroll: body ? { sh: body.scrollHeight, ch: body.clientHeight } : null,
        docScroll: { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight },
      };
    });
    if (['heroes', 'lore', 'relics'].includes(kind)) await page.screenshot({ path: `${outDir}/${key}-${kind}.png` });
    await page.click('[data-testid="modal-close"]');
    await page.waitForTimeout(120);
  }

  // ---------- battle (l1) HUD
  await page.click('[data-testid="level-l1"]');
  await page.waitForTimeout(150);
  await page.click('[data-testid="btn-battle"]');
  await page.waitForSelector('[data-testid="hud"]', { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(700);
  if (await page.locator('[data-testid="tutorial-skip"]').count()) {
    await page.click('[data-testid="tutorial-skip"]');
    await page.waitForTimeout(200);
  }
  r.battle = await page.evaluate(auditFn, {
    groups: ['.hud-left', '.hud-mid', '.hud-mid > *', '.hud-right', '.next-wave', '.hero-console', '.hero-console > *', '.hint-bar', '.tower-card', '.banner:not(.hidden)', '.toasts > *', '.tutorial:not(.hidden)'],
    stageSel: '#stage',
  });
  r.battleStage = await page.evaluate(() => {
    const st = document.getElementById('stage').getBoundingClientRect();
    const cv = document.getElementById('game').getBoundingClientRect();
    return { stage: { l: Math.round(st.left), t: Math.round(st.top), r: Math.round(st.right), b: Math.round(st.bottom) }, canvas: { w: Math.round(cv.width), h: Math.round(cv.height) }, viewW: window.__EMBER__?.viewW, compact: window.__EMBER__?.compact };
  });
  await page.screenshot({ path: `${outDir}/${key}-battle.png` });
  r.errs = errs;
  await ctx.close();
}
await browser.close();

const lines = [];
for (const key of Object.keys(report)) {
  const R = report[key];
  const fmt = (arr) => (arr.length ? arr.map((o) => JSON.stringify(o)).join(' ; ') : 'none');
  lines.push(`=== ${key} ===`);
  lines.push(` stage=${JSON.stringify(R.menu.stage)}`);
  lines.push(` menu overlaps=${R.menu.overlaps.length}: ${fmt(R.menu.overlaps.slice(0, 6))}`);
  lines.push(` menu outside=${R.menu.outside.length}: ${fmt(R.menu.outside.slice(0, 4))}`);
  lines.push(` map overlaps=${R.map.overlaps.length}: ${fmt(R.map.overlaps.slice(0, 5))}`);
  lines.push(` map outside=${R.map.outside.length}: ${fmt(R.map.outside.slice(0, 5))}`);
  lines.push(` map clip=${JSON.stringify(R.mapClip)}`);
  for (const [k, v] of Object.entries(R.modals)) {
    lines.push(` modal ${k}: ${v ? `fitsV=${v.fitsV} modal=${JSON.stringify(v.modal)} bodyScroll=${JSON.stringify(v.bodyScroll)}` : 'MISSING'}`);
  }
  lines.push(` battle overlaps=${R.battle.overlaps.length}: ${fmt(R.battle.overlaps.slice(0, 12))}`);
  lines.push(` battle outside=${R.battle.outside.length}: ${fmt(R.battle.outside.slice(0, 8))}`);
  lines.push(` battleStage=${JSON.stringify(R.battleStage)} errs=${JSON.stringify(R.errs)}`);
}
fs.writeFileSync(`${outDir}/report.txt`, lines.join('\n'));
fs.writeFileSync(`${outDir}/report.json`, JSON.stringify(report, null, 1));
console.log(lines.join('\n'));
