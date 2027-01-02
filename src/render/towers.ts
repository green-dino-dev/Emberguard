// ============================================================================
// Emberguard — defence tower sprites (v2, 34×44 art pixels → 68×88 on screen)
// 4 series × 4 levels (16 base forms) + 2 specialisations each (8). Every tier
// builds on the last one: taller shaft, sturdier material, then gold, banners,
// side turrets and glowing runes — so an upgrade is readable at a glance.
// Palette discipline: RAMP.* only (Ember-24), top-left key light, 1px ink outline.
// ============================================================================
import { Art, RAMP, type Ramp } from './art';
import type { TowerId } from '../core/types';

const W = 34;
const H = 44;
const CX = 17;
const BASE = 38; // top row of the shared stone plinth (plinth body 38..43)

// ------------------------------------------------------------- primitives ---
function plinth(a: Art, w: number): void {
  const x0 = CX - (w >> 1);
  // contact shadow row
  a.r(RAMP.ink.deep, x0 + 1, BASE + 5, w - 2, 1);
  // lower step
  a.r(RAMP.stone.dark, x0, BASE + 2, w, 3);
  a.r(RAMP.stone.deep, x0, BASE + 4, w, 1);
  a.r(RAMP.stone.mid, x0 + 1, BASE + 2, w - 2, 1);
  // top slab
  a.r(RAMP.stone.dark, x0 + 1, BASE, w - 2, 2);
  a.r(RAMP.stone.mid, x0 + 2, BASE, w - 4, 1);
  a.r(RAMP.stone.light, x0 + 3, BASE, Math.max(2, (w >> 1) - 2), 1);
  a.r(RAMP.stone.hi, x0 + 4, BASE, 2, 1);
  // right-end shade
  a.r(RAMP.stone.deep, x0 + w - 3, BASE + 2, 2, 3);
  // seams + moss accents
  a.r(RAMP.stone.deep, x0 + 3, BASE + 3, 2, 1);
  a.r(RAMP.stone.deep, CX, BASE + 3, 3, 1);
  a.r(RAMP.moss.dark, x0 + 1, BASE + 4, 3, 1);
  a.r(RAMP.moss.mid, x0 + 1, BASE + 3, 1, 1);
  a.r(RAMP.moss.dark, x0 + w - 6, BASE + 4, 3, 1);
  a.r(RAMP.moss.mid, x0 + w - 5, BASE + 3, 1, 1);
}

function masonry(a: Art, r: Ramp, x0: number, top: number, bot: number, w: number): void {
  const h = bot - top;
  if (h <= 0) return;
  a.r(r.dark, x0, top, w, h);
  a.r(r.mid, x0 + 1, top, w - 2, h);
  a.r(r.light, x0 + 1, top, 1, h);
  a.r(r.hi, x0 + 1, top, Math.max(1, w - 4), 1);
  a.r(r.deep, x0 + w - 2, top + 1, 2, h - 1);
  a.r(r.deep, x0, top, 1, h);
  // horizontal courses
  for (let y = top + 4; y < bot; y += 4) {
    a.r(r.deep, x0 + 1, y, w - 3, 1);
  }
  // staggered vertical joints
  let row = 0;
  for (let y = top + 1; y < bot - 1; y += 4, row++) {
    for (let x = x0 + 4 + (row % 2 ? 2 : 0); x < x0 + w - 3; x += 5) {
      a.r(r.dark, x, y, 1, Math.min(3, bot - y));
    }
    // occasional chipped highlight
    if (w >= 11) a.p(r.light, x0 + 3 + (row % 2 ? 2 : 0), y + 1);
  }
}

function planks(a: Art, r: Ramp, x0: number, top: number, bot: number, w: number, bands = true): void {
  const h = bot - top;
  if (h <= 0) return;
  a.r(r.dark, x0, top, w, h);
  a.r(r.mid, x0 + 1, top + 1, w - 2, h - 2);
  a.r(r.light, x0 + 1, top + 1, 1, h - 2);
  a.r(r.hi, x0 + 1, top + 1, Math.max(1, w - 3), 1);
  for (let x = x0 + 3; x < x0 + w - 2; x += 3) a.r(r.deep, x, top + 1, 1, h - 2);
  if (bands && h >= 8) {
    a.r(RAMP.iron.dark, x0, top + 3, w, 1);
    a.r(RAMP.iron.mid, x0 + 1, top + 3, Math.min(3, w - 2), 1);
    a.r(RAMP.iron.dark, x0, bot - 4, w, 1);
    a.r(RAMP.iron.mid, x0 + 1, bot - 4, Math.min(3, w - 2), 1);
    a.p(RAMP.iron.hi, x0 + 2, top + 3);
    a.p(RAMP.iron.hi, x0 + 2, bot - 4);
  }
}

function crenels(a: Art, r: Ramp, y: number, halfW: number, n: number): void {
  // wall head at y..y+2 with merlons rising 3px above it
  a.r(r.dark, CX - halfW, y, halfW * 2 + 1, 3);
  a.r(r.mid, CX - halfW + 1, y, halfW * 2 - 1, 2);
  a.r(r.hi, CX - halfW + 1, y, Math.max(1, halfW >> 1), 1);
  a.r(r.deep, CX - halfW, y + 3, halfW * 2 + 1, 1);
  const span = halfW * 2 + 1;
  const gap = 2;
  const mw = Math.max(2, Math.floor((span - (n - 1) * gap) / n));
  for (let i = 0; i < n; i++) {
    const x = CX - halfW + i * (mw + gap);
    a.r(r.deep, x, y - 3, mw, 3);
    a.r(r.dark, x + 1, y - 3, Math.max(1, mw - 1), 3);
    a.r(r.mid, x + 1, y - 3, Math.max(1, mw - 2), 2);
    a.r(r.hi, x + 1, y - 3, Math.max(1, mw - 2), 1);
  }
}

function banner(a: Art, x: number, top: number, w: number, h: number, r: Ramp, emblem: 'flame' | 'sword' | 'arrow' | 'eye' | 'cross'): void {
  // rod
  a.r(RAMP.wood.deep, x - 1, top - 1, w + 2, 1);
  a.p(RAMP.gold.hi, x - 2, top - 1);
  a.p(RAMP.gold.hi, x + w + 1, top - 1);
  // cloth
  a.r(r.deep, x, top, w, h);
  a.r(r.dark, x + 1, top, w - 1, h - 1);
  a.r(r.mid, x + 1, top, w - 2, h - 3);
  a.r(r.light, x + 1, top, 1, Math.max(1, h - 4));
  // swallowtail bottom
  a.r(r.deep, x + 1, top + h - 1, 1, 2);
  a.r(r.deep, x + w - 2, top + h - 1, 1, 2);
  // gold hem
  a.r(RAMP.gold.dark, x + 1, top + h - 3, w - 2, 1);
  // emblem
  const mx = x + Math.floor(w / 2);
  const my = top + Math.floor(h / 2) - 1;
  if (emblem === 'flame') {
    a.p(RAMP.gold.hi, mx, my - 2);
    a.r(RAMP.gold.mid, mx - 1, my - 1, 3, 1);
    a.r(RAMP.gold.hi, mx, my - 1, 1, 1);
    a.r(RAMP.fire.mid, mx - 1, my, 3, 2);
    a.p(RAMP.gold.hi, mx, my + 1);
  } else if (emblem === 'sword') {
    a.r(RAMP.gold.hi, mx, my - 2, 1, 5);
    a.r(RAMP.gold.mid, mx - 1, my + 1, 3, 1);
    a.p(RAMP.gold.hi, mx, my + 3);
  } else if (emblem === 'arrow') {
    a.r(RAMP.gold.hi, mx, my - 2, 1, 5);
    a.p(RAMP.gold.hi, mx - 1, my - 1);
    a.p(RAMP.gold.hi, mx + 1, my - 1);
    a.p(RAMP.gold.mid, mx - 1, my + 2);
    a.p(RAMP.gold.mid, mx + 1, my + 2);
  } else if (emblem === 'eye') {
    a.r(RAMP.gold.mid, mx - 2, my - 1, 5, 3);
    a.r(RAMP.gold.hi, mx - 1, my, 3, 1);
    a.p(r.deep, mx, my);
  } else {
    a.r(RAMP.gold.hi, mx, my - 2, 1, 5);
    a.r(RAMP.gold.hi, mx - 1, my - 1, 3, 1);
  }
}

function pennant(a: Art, x: number, top: number, w: number, h: number, r: Ramp, dir: 1 | -1 = 1): void {
  a.r(RAMP.wood.dark, x, top + 1, 1, h + 3);
  a.p(RAMP.gold.hi, x, top);
  for (let i = 0; i < h; i++) {
    const len = Math.max(1, w - (i === h - 1 ? 1 : 0));
    a.r(i === 0 ? r.light : r.mid, dir > 0 ? x + 1 : x - len, top + 1 + i, len, 1);
    a.p(r.deep, dir > 0 ? x + len : x - len, top + 1 + i + (i === h - 1 ? 0 : 1));
  }
}

function torch(a: Art, x: number, y: number): void {
  // iron sconce at y, flame above
  a.r(RAMP.iron.dark, x, y, 1, 3);
  a.r(RAMP.iron.mid, x - 1, y - 1, 3, 1);
  a.p(RAMP.iron.hi, x - 1, y - 1);
  a.r(RAMP.fire.dark, x - 1, y - 2, 3, 1);
  a.r(RAMP.fire.mid, x, y - 4, 1, 3);
  a.r(RAMP.fire.light, x, y - 4, 1, 2);
  a.p(RAMP.fire.hi, x, y - 5);
  a.p(RAMP.fire.dark, x + 1, y - 3);
}

function orb(a: Art, x: number, y: number, r: number, g: Ramp): void {
  a.circ(g.dark, x, y, r + 1);
  a.circ(g.mid, x, y, r);
  a.circ(g.light, x - 1, y - 1, Math.max(1, r - 1));
  a.p(g.hi, x - 1, y - 1);
}

function slit(a: Art, x: number, top: number, h: number, glow: Ramp | null = null): void {
  a.r(RAMP.ink.deep, x - 1, top, 3, h);
  if (glow) {
    a.r(glow.dark, x, top + 1, 1, h - 2);
    a.r(glow.mid, x, top + 2, 1, Math.max(1, h - 4));
    a.p(glow.hi, x, top + 2);
  } else {
    a.r(RAMP.ink.dark, x, top + 1, 1, h - 2);
  }
}

function archedWindow(a: Art, x: number, top: number, w: number, h: number, glass: Ramp): void {
  // dark frame with rounded top, glowing panes
  a.r(RAMP.ink.deep, x, top + 1, w, h - 1);
  a.r(RAMP.ink.deep, x + 1, top, w - 2, 1);
  a.r(glass.dark, x + 1, top + 2, w - 2, h - 3);
  a.r(glass.mid, x + 1, top + 2, Math.max(1, w - 4), h - 4);
  a.r(glass.light, x + 1, top + 3, 1, Math.max(1, h - 6));
  a.r(RAMP.ink.deep, x + (w >> 1), top + 1, 1, h - 1);
  a.r(RAMP.ink.deep, x + 1, top + (h >> 1), w - 2, 1);
}

function goldBand(a: Art, x0: number, y: number, w: number): void {
  a.r(RAMP.gold.dark, x0, y, w, 2);
  a.r(RAMP.gold.mid, x0, y, w, 1);
  a.r(RAMP.gold.hi, x0 + 1, y, Math.max(1, w >> 2), 1);
  a.p(RAMP.gold.hi, x0 + w - 3, y);
}

function doorArch(a: Art, x: number, top: number, w: number, bot: number, glow: boolean): void {
  const h = bot - top;
  // stone surround
  a.r(RAMP.stone.deep, x - 1, top, w + 2, h);
  a.r(RAMP.stone.dark, x - 1, top, 1, h);
  a.r(RAMP.stone.mid, x + w, top, 1, h);
  // opening
  a.r(RAMP.ink.deep, x, top + 1, w, h - 1);
  a.r(RAMP.ink.deep, x + 1, top, w - 2, 1);
  if (glow) {
    a.r(RAMP.ember.dark, x + 1, top + 2, w - 2, h - 2);
    a.r(RAMP.ember.mid, x + 1, bot - 4, w - 2, 2);
    a.r(RAMP.gold.mid, x + 1, bot - 3, w - 2, 1);
    a.r(RAMP.gold.hi, x + 2, bot - 3, Math.max(1, w - 5), 1);
  } else {
    a.r('#2c1a18', x + 1, top + 2, w - 2, h - 2);
  }
  // portcullis bars
  for (let yy = top + 3; yy < bot - 1; yy += 2) a.r(RAMP.iron.dark, x + 1, yy, w - 2, 1);
}

function star4(a: Art, x: number, y: number, r: Ramp): void {
  a.p(r.mid, x, y - 1);
  a.p(r.mid, x, y + 1);
  a.p(r.mid, x - 1, y);
  a.p(r.mid, x + 1, y);
  a.p(r.hi, x, y);
}

// ================================================================ ARCHER ====
function archer(a: Art, tier: number, spec: string | null): void {
  const g = RAMP.green;
  const wood = RAMP.wood;

  if (spec === 'ranger') {
    // — Ivory elven spire, sweeping leaf roof, star finial ——————————————
    const iv = RAMP.bone;
    plinth(a, 22);
    // slender tower: wider foot, slim shaft
    masonry(a, iv, CX - 6, 21, BASE, 13);
    masonry(a, iv, CX - 5, 12, 21, 11);
    // green carved bands
    a.r(g.dark, CX - 6, 21, 13, 2);
    a.r(g.mid, CX - 6, 21, 12, 1);
    a.r(g.hi, CX - 5, 21, 4, 1);
    // tall glowing windows
    archedWindow(a, 14, 23, 3, 9, RAMP.arcane);
    archedWindow(a, 18, 23, 3, 9, RAMP.arcane);
    // balcony ring
    a.r(wood.deep, CX - 9, 19, 19, 2);
    a.r(g.dark, CX - 9, 18, 19, 1);
    a.r(g.mid, CX - 8, 18, 15, 1);
    a.r(g.hi, CX - 8, 18, 5, 1);
    for (let i = 0; i < 5; i++) a.r(wood.dark, CX - 8 + i * 4, 16, 1, 2);
    a.r(wood.mid, CX - 8, 16, 17, 1);
    // hanging vines
    a.r(RAMP.moss.dark, CX - 9, 20, 1, 6);
    a.p(RAMP.moss.light, CX - 9, 23);
    a.r(RAMP.moss.dark, CX + 8, 20, 1, 4);
    // sweeping curved roof
    a.spire(g, CX, 2, 12, 12);
    // upturned eave tips
    a.ln(g.dark, CX - 12, 12, CX - 14, 9, 1);
    a.p(g.light, CX - 14, 8);
    a.ln(g.dark, CX + 12, 12, CX + 14, 9, 1);
    a.p(g.light, CX + 14, 8);
    // gold eave + ridge
    a.r(RAMP.gold.mid, CX - 9, 12, 19, 1);
    a.r(RAMP.gold.hi, CX - 8, 12, 5, 1);
    // star finial
    a.r(RAMP.wood.dark, CX, 0, 1, 2);
    star4(a, CX, 1, RAMP.gold);
    // banners
    banner(a, 1, 22, 5, 11, g, 'arrow');
    banner(a, 28, 22, 5, 11, g, 'arrow');
    // drifting leaves
    a.p(RAMP.moss.hi, 5, 11); a.p(RAMP.moss.light, 6, 10);
    a.p(RAMP.moss.light, 28, 6); a.p(RAMP.moss.mid, 29, 7);
    a.p(RAMP.moss.hi, 7, 28); a.p(RAMP.moss.mid, 26, 30);
    return;
  }

  if (spec === 'crossbow') {
    // — Stone bastion with a siege ballista ————————————————————————————
    plinth(a, 24);
    masonry(a, RAMP.stone, CX - 11, 27, BASE, 23);
    crenels(a, RAMP.stone, 26, 11, 5);
    // dark embrasure + gold trim
    a.r(RAMP.ink.deep, CX - 2, 30, 5, 4);
    a.r(RAMP.iron.dark, CX - 1, 30, 3, 1);
    goldBand(a, CX - 11, 36, 23);
    // timber stock with iron bands
    planks(a, wood, 2, 18, 23, 30, false);
    for (const bx of [7, 15, 23]) {
      a.r(RAMP.iron.dark, bx, 17, 2, 7);
      a.r(RAMP.iron.mid, bx, 17, 1, 6);
      a.p(RAMP.iron.hi, bx, 17);
    }
    // steel bow limbs (recurve seen from above)
    const limb = (pts: [number, number][]) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i];
        const [bx2, by] = pts[i + 1];
        a.ln(RAMP.steel.deep, ax, ay, bx2, by, 3);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i];
        const [bx2, by] = pts[i + 1];
        a.ln(RAMP.steel.mid, ax, ay, bx2, by, 2);
      }
      for (const [px, py] of pts) a.p(RAMP.steel.hi, px, py);
    };
    const leftPts: [number, number][] = [[8, 8], [5, 11], [4, 14], [4, 17], [5, 20], [8, 23]];
    const rightPts: [number, number][] = [[26, 8], [29, 11], [30, 14], [30, 17], [29, 20], [26, 23]];
    limb(leftPts);
    limb(rightPts);
    // bowstring drawn back to the trigger nut
    a.ln(RAMP.bone.mid, 8, 8, 15, 20, 1);
    a.ln(RAMP.bone.mid, 26, 8, 15, 20, 1);
    a.p(RAMP.bone.hi, 15, 19);
    // loaded heavy bolt
    a.r(wood.light, 14, 19, 16, 2);
    a.r(wood.hi, 14, 19, 14, 1);
    a.r(RAMP.steel.mid, 30, 18, 3, 4);
    a.p(RAMP.steel.hi, 31, 18);
    a.p(RAMP.steel.deep, 32, 21);
    a.p(RAMP.crimson.mid, 13, 18);
    a.p(RAMP.crimson.hi, 13, 21);
    // trigger + handle
    a.r(RAMP.iron.dark, 14, 22, 3, 2);
    a.p(RAMP.gold.hi, 15, 23);
    // windlass wheel on the bastion face
    a.circ(wood.dark, CX - 4, 32, 3.4);
    a.circ(wood.mid, CX - 4, 32, 2.4);
    a.circ(wood.light, CX - 5, 31, 1);
    a.r(RAMP.iron.dark, CX - 4, 30, 1, 5);
    a.r(RAMP.iron.dark, CX - 7, 32, 7, 1);
    a.p(RAMP.gold.hi, CX - 4, 32);
    // banners + quiver rack
    banner(a, 8, 28, 5, 8, RAMP.crimson, 'arrow');
    banner(a, 21, 28, 5, 8, RAMP.crimson, 'arrow');
    torch(a, 30, 33);
    return;
  }

  if (tier === 1) {
    // — L1: Scout's timber post ————————————————————————————————————————
    plinth(a, 18);
    planks(a, wood, 11, 27, BASE, 4, false);
    planks(a, wood, 20, 27, BASE, 4, false);
    planks(a, wood, 15, 30, BASE, 5, false);
    // cross brace + door
    a.ln(wood.dark, 12, 34, 19, 30, 1);
    a.r(RAMP.ink.deep, 16, 33, 3, 5);
    a.r(RAMP.ember.dark, 16, 35, 3, 3);
    a.p(RAMP.gold.hi, 17, 35);
    // projecting deck with corbels
    a.r(wood.deep, 7, 26, 21, 1);
    a.r(wood.dark, 7, 24, 21, 2);
    a.r(wood.mid, 8, 24, 19, 1);
    a.r(wood.hi, 8, 24, 8, 1);
    a.r(wood.deep, 9, 27, 2, 1);
    a.r(wood.deep, 16, 27, 3, 1);
    a.r(wood.deep, 24, 27, 2, 1);
    // railing
    for (const px of [8, 12, 22, 26]) { a.r(wood.dark, px, 20, 1, 4); a.p(wood.hi, px, 20); }
    a.r(wood.mid, 8, 20, 19, 1);
    a.r(wood.dark, 8, 21, 19, 1);
    // roof + finial
    a.spire(g, CX, 10, 22, 9);
    a.r(RAMP.gold.mid, CX - 8, 22, 17, 1);
    a.p(RAMP.gold.hi, CX - 7, 22);
    a.r(wood.deep, CX, 5, 1, 5);
    a.p(RAMP.gold.hi, CX, 4);
    pennant(a, CX + 1, 4, 4, 4, RAMP.crimson, 1);
    // hanging bow + quiver
    a.ln(wood.light, 25, 28, 27, 32, 1);
    a.ln(wood.light, 27, 32, 25, 36, 1);
    a.ln(RAMP.bone.mid, 25, 29, 25, 35, 1);
    a.r(RAMP.leather.dark, 8, 30, 2, 5);
    a.r(RAMP.leather.mid, 8, 30, 1, 4);
    a.p(RAMP.steel.hi, 8, 28); a.p(RAMP.steel.mid, 9, 29);
    return;
  }

  if (tier === 2) {
    // — L2: Stone-footed watchtower ——————————————————————————————————————
    plinth(a, 20);
    masonry(a, RAMP.stone, CX - 7, 31, BASE, 15);
    a.r(RAMP.stone.deep, CX - 8, 30, 17, 1);
    a.r(RAMP.stone.mid, CX - 8, 30, 17, 1);
    planks(a, wood, CX - 5, 21, 31, 11);
    // corbelled gallery
    a.r(wood.deep, 7, 19, 21, 1);
    a.r(wood.dark, 7, 17, 21, 2);
    a.r(wood.mid, 8, 17, 19, 1);
    a.r(wood.hi, 8, 17, 8, 1);
    for (const cx of [9, 12, 16, 20, 24]) a.r(wood.deep, cx, 20, 2, 1);
    // railing posts
    for (const px of [8, 11, 22, 25]) { a.r(wood.dark, px, 13, 1, 4); a.p(wood.hi, px, 13); }
    a.r(wood.mid, 8, 13, 19, 1);
    a.r(wood.dark, 8, 14, 19, 1);
    // window
    slit(a, CX, 24, 5, null);
    // roof
    a.spire(g, CX, 4, 13, 10);
    a.r(RAMP.gold.mid, CX - 9, 13, 19, 1);
    a.r(RAMP.gold.hi, CX - 8, 13, 6, 1);
    // finial: gold sphere + tiny pennant
    a.r(wood.deep, CX, 1, 1, 3);
    orb(a, CX, 2, 1.6, RAMP.gold);
    pennant(a, CX + 2, 1, 4, 3, RAMP.crimson, 1);
    // banner + ladder
    banner(a, 2, 21, 5, 10, RAMP.crimson, 'arrow');
    for (let yy = 28; yy < 37; yy += 3) a.r(wood.dark, 19, yy, 4, 1);
    a.r(wood.mid, 18, 30, 1, 8);
    a.r(wood.mid, 23, 30, 1, 8);
    return;
  }

  if (tier === 3) {
    // — L3: Stone keep with timber hoarding ——————————————————————————————
    plinth(a, 22);
    masonry(a, RAMP.stone, CX - 7, 19, BASE, 15);
    // flared foot
    masonry(a, RAMP.stone, CX - 8, 34, BASE, 17);
    // gate with ember glow
    doorArch(a, 14, 31, 7, BASE, true);
    // glowing arrow slits
    slit(a, 12, 23, 6, RAMP.gold);
    slit(a, 22, 23, 6, RAMP.gold);
    // timber hoarding gallery around the fighting platform
    planks(a, wood, 6, 15, 19, 23, false);
    for (const bx of [7, 12, 17, 22, 27]) { a.r(wood.deep, bx, 19, 1, 2); a.p(wood.hi, bx, 19); }
    // battlement walkway above the gallery
    crenels(a, RAMP.stone, 15, 8, 4);
    // hanging shields on the gallery
    a.r(RAMP.iron.dark, 9, 16, 4, 3); a.r(RAMP.crimson.mid, 10, 17, 2, 1);
    a.r(RAMP.iron.dark, 22, 16, 4, 3); a.r(RAMP.crimson.mid, 23, 17, 2, 1);
    // tall roof with pages of shingles
    a.spire(g, CX, 1, 12, 10);
    a.r(RAMP.gold.mid, CX - 9, 12, 19, 1);
    a.r(RAMP.gold.hi, CX - 8, 12, 7, 1);
    star4(a, CX, 1, RAMP.gold);
    // banners
    banner(a, 2, 17, 5, 11, RAMP.crimson, 'arrow');
    banner(a, 27, 17, 5, 11, RAMP.crimson, 'flame');
    // ladder + quiver
    a.r(wood.dark, 20, 30, 1, 8);
    a.r(wood.mid, 19, 30, 1, 8);
    for (let yy = 31; yy < 38; yy += 2) a.r(wood.mid, 19, yy, 2, 1);
    return;
  }

  // — L4: Royal Eagle Spire ——————————————————————————————————————————————
  plinth(a, 24);
  // grand base block
  masonry(a, RAMP.stone, CX - 10, 28, BASE, 21);
  goldBand(a, CX - 10, 28, 21);
  doorArch(a, 14, 31, 7, BASE, true);
  torch(a, 10, 33); torch(a, 24, 34);
  // main shaft
  masonry(a, RAMP.stone, CX - 7, 15, 28, 15);
  goldBand(a, CX - 7, 27, 15);
  slit(a, 12, 19, 6, RAMP.gold);
  slit(a, 22, 19, 6, RAMP.gold);
  // side turrets
  for (const dx of [-10, 10]) {
    const tx = CX + dx;
    masonry(a, RAMP.stone, tx - 3, 22, BASE, 7);
    crenels(a, RAMP.stone, 22, 3, 2);
    a.spire(g, tx, 14, 20, 4);
    a.r(RAMP.gold.mid, tx - 3, 20, 7, 1);
    orb(a, tx, 12, 1.4, RAMP.gold);
    slit(a, tx, 26, 5, RAMP.gold);
  }
  // upper battlement + great spire
  crenels(a, RAMP.stone, 15, 8, 3);
  a.spire(g, CX, 1, 11, 9);
  a.r(RAMP.gold.mid, CX - 8, 11, 17, 1);
  a.r(RAMP.gold.hi, CX - 7, 11, 6, 1);
  a.r(RAMP.gold.dark, CX - 8, 12, 17, 1);
  star4(a, CX, 1, RAMP.gold);
  a.p(RAMP.gold.hi, CX, 0);
  // grand banners
  banner(a, 1, 17, 6, 13, RAMP.crimson, 'flame');
  banner(a, 27, 17, 6, 13, RAMP.crimson, 'sword');
  // golden eagle plate over the gate
  a.r(RAMP.gold.dark, CX - 3, 30, 7, 1);
  a.p(RAMP.gold.hi, CX - 2, 30); a.p(RAMP.gold.hi, CX + 2, 30);
  a.p(RAMP.gold.hi, CX, 29);
}

// =============================================================== BARRACKS ====
function barracks(a: Art, tier: number, spec: string | null): void {
  const red = RAMP.crimson;
  const wood = RAMP.wood;

  if (spec === 'templar') {
    // — White marble chapel-fort with a gilded cross ————————————————————
    const iv = RAMP.bone;
    plinth(a, 24);
    // nave
    masonry(a, iv, CX - 8, 21, BASE, 17);
    // corner pinnacles
    for (const dx of [-11, 11]) {
      const px = CX + dx;
      a.block(iv, px - 1, 12, 4, 26);
      a.r(RAMP.gold.mid, px - 2, 11, 6, 1);
      a.r(RAMP.gold.hi, px - 1, 11, 2, 1);
      a.spire(iv, px, 6, 10, 2);
      a.p(RAMP.gold.hi, px, 5);
    }
    // gable roof
    for (let i = 0; i < 9; i++) {
      const hw = Math.max(1, 9 - Math.round((i / 8) * 8));
      a.r(iv.dark, CX - hw, 20 - i, hw * 2 + 1, 1);
      a.r(iv.mid, CX - hw + 1, 20 - i, Math.max(1, hw * 2 - 1), 1);
      a.r(iv.hi, CX - hw + 1, 20 - i, Math.max(1, hw - 1), 1);
      a.r(RAMP.gold.dark, CX + hw - 1, 20 - i, 1, 1);
    }
    a.r(RAMP.gold.mid, CX - 9, 20, 19, 1);
    a.r(RAMP.gold.hi, CX - 8, 20, 6, 1);
    // rose window
    a.circ(iv.deep, CX, 16, 3.2);
    a.circ(RAMP.gold.mid, CX, 16, 2.4);
    a.circ(RAMP.arcane.mid, CX, 16, 1.4);
    a.p(RAMP.gold.hi, CX - 1, 15);
    a.p(RAMP.arcane.hi, CX, 16);
    // twin stained-glass lancets
    archedWindow(a, 12, 23, 4, 11, RAMP.arcane);
    archedWindow(a, 19, 23, 4, 11, RAMP.arcane);
    // gilded door
    doorArch(a, 14, 31, 7, BASE, true);
    a.r(RAMP.gold.mid, 14, 32, 7, 1);
    a.p(RAMP.gold.hi, 17, 30);
    // great cross on the gable
    a.r(RAMP.gold.mid, CX, 4, 2, 9);
    a.r(RAMP.gold.hi, CX, 4, 1, 8);
    a.r(RAMP.gold.mid, CX - 3, 7, 8, 2);
    a.r(RAMP.gold.hi, CX - 2, 7, 4, 1);
    a.p(RAMP.gold.hi, CX, 3);
    // white-gold banners
    banner(a, 2, 22, 5, 11, iv, 'cross');
    banner(a, 27, 22, 5, 11, iv, 'cross');
    torch(a, 12, 34); torch(a, 22, 34);
    return;
  }

  if (spec === 'berserker') {
    // — Dark war pavilion of the axe cult ——————————————————————————————
    const dr = { deep: '#320c12', dark: '#54161a', mid: '#8a2622', light: '#c04432', hi: '#ef6a52' } as Ramp;
    plinth(a, 24);
    // pavilion tent body, widening to the floor
    for (let i = 0; i <= 22; i++) {
      const hw = Math.max(1, Math.round((i / 22) * 13));
      const y = 10 + i;
      a.r(dr.deep, CX - hw, y, hw * 2 + 1, 1);
      a.r(dr.dark, CX - hw + 1, y, Math.max(1, hw * 2 - 1), 1);
      if (hw >= 3) {
        a.r(dr.mid, CX - hw + 1, y, Math.max(1, Math.round(hw * 0.9)), 1);
        a.r(dr.light, CX - hw + 1, y, Math.max(1, hw >> 1), 1);
        a.r(dr.deep, CX + hw - Math.max(1, hw >> 2), y, Math.max(1, hw >> 2), 1);
      }
      if (i % 5 === 3 && hw > 4) a.r(dr.deep, CX - hw + 2, y, hw * 2 - 4, 1);
    }
    // spiked hem
    for (let x = 5; x < 29; x += 3) {
      a.r(RAMP.steel.dark, x, 32, 2, 2);
      a.p(RAMP.steel.hi, x, 32);
    }
    a.r(wood.deep, CX - 13, 33, 27, 1);
    // dark entrance with fang-like teeth
    for (let i = 0; i < 8; i++) {
      const hw = 5 - Math.round(i * 0.5);
      a.r(RAMP.ink.deep, CX - hw, 24 + i, hw * 2, 1);
    }
    a.r('#22101a', CX - 3, 27, 6, 7);
    a.p(RAMP.ember.mid, CX - 2, 30); a.p(RAMP.ember.hi, CX - 1, 30);
    a.p(RAMP.ember.mid, CX + 2, 30); a.p(RAMP.ember.hi, CX + 1, 30);
    a.p(RAMP.fire.mid, CX, 32); a.p(RAMP.gold.hi, CX, 33);
    for (let i = 0; i < 5; i++) { a.p(RAMP.bone.light, CX - 4 + i * 2, 27); a.p(RAMP.bone.mid, CX - 4 + i * 2, 28); }
    // crossed giant axes above the entrance
    a.ln(wood.dark, 6, 14, 27, 30, 2);
    a.ln(wood.mid, 6, 14, 26, 29, 1);
    a.ln(wood.dark, 28, 14, 7, 30, 2);
    a.ln(wood.mid, 28, 14, 8, 29, 1);
    // axe heads (top ends)
    a.ell(RAMP.steel.dark, 5, 13, 4.6, 3.4);
    a.ell(RAMP.steel.mid, 5, 12.4, 3.6, 2.6);
    a.ell(RAMP.steel.light, 4, 11, 2.4, 1.4);
    a.p(RAMP.steel.hi, 3, 11);
    a.p(RAMP.steel.hi, 27, 12);
    a.ell(RAMP.steel.dark, 29, 13, 4.6, 3.4);
    a.ell(RAMP.steel.mid, 29, 12.4, 3.6, 2.6);
    a.ell(RAMP.steel.light, 28, 11, 2.4, 1.4);
    // horned skull crest
    a.blob(RAMP.bone, CX, 8, 4, 3.6);
    a.p(RAMP.ink.deep, CX - 2, 8); a.p(RAMP.ink.deep, CX + 2, 8);
    a.p(RAMP.ember.hi, CX - 2, 8); a.p(RAMP.ember.hi, CX + 2, 8);
    a.p(RAMP.bone.hi, CX, 10); a.r(RAMP.bone.dark, CX - 1, 11, 3, 1);
    a.ln(RAMP.bone.light, CX - 4, 6, CX - 8, 2, 1);
    a.p(RAMP.bone.hi, CX - 8, 1);
    a.ln(RAMP.bone.mid, CX + 4, 6, CX + 8, 2, 1);
    a.p(RAMP.bone.hi, CX + 8, 1);
    // war drum + banner
    a.circ(RAMP.wood.dark, 8, 35, 3.2);
    a.circ(dr.mid, 8, 35, 2.4);
    a.circ(RAMP.gold.mid, 8, 35, 1.2);
    a.p(RAMP.gold.hi, 8, 35);
    for (let i = 0; i < 3; i++) { a.p(wood.hi, 9 + i, 32 - i); }
    banner(a, 27, 12, 5, 10, dr, 'flame');
    a.p(RAMP.ember.hi, 2, 22); a.p(RAMP.ember.mid, 31, 26); a.p(RAMP.ember.mid, 2, 27);
    return;
  }

  if (tier === 1) {
    // — L1: War tent on a timber deck ————————————————————————————————————
    plinth(a, 20);
    planks(a, wood, 6, 32, BASE, 23, false);
    // striped tent cone
    for (let i = 0; i <= 20; i++) {
      const hw = Math.max(1, Math.round((i / 20) * 12));
      const y = 12 + i;
      a.r(red.deep, CX - hw, y, hw * 2 + 1, 1);
      a.r(red.dark, CX - hw + 1, y, Math.max(1, hw * 2 - 1), 1);
      if (hw >= 2) {
        a.r(red.mid, CX - hw + 1, y, Math.max(1, Math.round(hw * 1.1)), 1);
        a.r(red.light, CX - hw + 1, y, Math.max(1, hw >> 1), 1);
        a.r(red.deep, CX + hw - Math.max(1, hw >> 2), y, Math.max(1, hw >> 2), 1);
      }
    }
    a.r(RAMP.gold.mid, CX - 12, 32, 25, 1);
    a.r(RAMP.gold.hi, CX - 11, 32, 8, 1);
    // entrance flap
    for (let i = 0; i < 7; i++) {
      const hw = 3 - Math.round(i * 0.25);
      a.r(RAMP.ink.deep, CX - hw, 26 + i, hw * 2, 1);
    }
    a.r('#2a1216', CX - 2, 28, 4, 5);
    a.r(RAMP.gold.mid, CX, 27, 1, 6);
    a.p(RAMP.ember.mid, CX - 1, 31); a.p(RAMP.ember.mid, CX + 1, 31);
    // ridge pole + pennant
    a.r(wood.deep, CX, 5, 1, 8);
    a.p(RAMP.gold.hi, CX, 4);
    pennant(a, CX + 1, 4, 5, 5, RAMP.crimson, 1);
    // spear rack + shield
    a.r(wood.dark, 4, 21, 1, 13); a.p(RAMP.steel.hi, 4, 19); a.p(RAMP.steel.mid, 5, 20);
    a.r(wood.dark, 6, 22, 1, 12); a.p(RAMP.steel.hi, 6, 20);
    a.r(RAMP.leather.dark, 4, 26, 3, 2);
    a.circ(RAMP.iron.dark, 28, 29, 3.4);
    a.circ(wood.mid, 28, 29, 2.6);
    a.circ(RAMP.gold.mid, 28, 29, 1.2);
    a.p(RAMP.steel.hi, 28, 29);
    return;
  }

  if (tier === 2) {
    // — L2: Stone keep with gate and torches ————————————————————————————
    plinth(a, 22);
    masonry(a, RAMP.stone, CX - 9, 19, BASE, 19);
    masonry(a, RAMP.stone, CX - 10, 34, BASE, 21);
    crenels(a, RAMP.stone, 19, 9, 4);
    // gate
    doorArch(a, 13, 27, 9, BASE, true);
    // torches + slit
    torch(a, 11, 32); torch(a, 23, 32);
    slit(a, CX, 22, 3, null);
    // banners
    banner(a, 9, 21, 5, 9, red, 'flame');
    banner(a, 20, 21, 5, 9, red, 'flame');
    // wooden hoarding roof strip
    a.r(wood.dark, CX - 8, 18, 17, 1);
    a.r(wood.mid, CX - 7, 18, 8, 1);
    return;
  }

  if (tier === 3) {
    // — L3: Fortress keep with central turret ————————————————————————————
    plinth(a, 24);
    masonry(a, RAMP.stone, CX - 10, 22, BASE, 21);
    masonry(a, RAMP.stone, CX - 11, 34, BASE, 23);
    crenels(a, RAMP.stone, 22, 10, 5);
    // gate
    doorArch(a, 13, 28, 9, BASE, true);
    a.r(RAMP.gold.mid, 13, 28, 9, 1);
    torch(a, 10, 33); torch(a, 24, 33);
    // leaning buttresses
    a.r(RAMP.stone.dark, 4, 31, 3, 7); a.r(RAMP.stone.mid, 4, 31, 1, 6); a.p(RAMP.stone.hi, 5, 31);
    a.r(RAMP.stone.dark, 27, 31, 3, 7); a.r(RAMP.stone.mid, 27, 31, 1, 6); a.p(RAMP.stone.hi, 28, 31);
    // central round turret
    masonry(a, RAMP.stone, CX - 5, 12, 22, 11);
    slit(a, CX, 15, 4, RAMP.gold);
    a.spire(red, CX, 2, 11, 6);
    a.r(RAMP.gold.mid, CX - 6, 11, 13, 1);
    a.r(RAMP.gold.hi, CX - 5, 11, 4, 1);
    penNantTop(a, CX, 0);
    // banners
    banner(a, 6, 24, 5, 10, red, 'flame');
    banner(a, 23, 24, 5, 10, red, 'flame');
    return;
  }

  // — L4: Royal citadel ———————————————————————————————————————————————
  plinth(a, 24);
  // curtain wall
  masonry(a, RAMP.stone, CX - 11, 27, BASE, 23);
  goldBand(a, CX - 11, 34, 23);
  doorArch(a, 13, 31, 8, BASE, true);
  a.r(RAMP.gold.mid, 13, 31, 8, 1);
  a.p(RAMP.gold.hi, 17, 30);
  torch(a, 10, 34); torch(a, 24, 34);
  // side towers
  for (const dx of [-12, 12]) {
    const tx = CX + dx;
    masonry(a, RAMP.stone, tx - 3, 19, BASE, 7);
    crenels(a, RAMP.stone, 19, 3, 2);
    a.spire(red, tx, 10, 17, 4);
    a.r(RAMP.gold.mid, tx - 3, 17, 7, 1);
    a.p(RAMP.gold.hi, tx, 8);
    slit(a, tx, 23, 5, RAMP.gold);
    a.r(RAMP.gold.dark, tx - 3, 29, 7, 1);
  }
  // keep
  masonry(a, RAMP.stone, CX - 7, 14, 27, 15);
  crenels(a, RAMP.stone, 14, 7, 3);
  goldBand(a, CX - 7, 26, 15);
  // central high tower
  masonry(a, RAMP.stone, CX - 3, 6, 14, 7);
  slit(a, CX, 8, 4, RAMP.gold);
  a.spire(red, CX, 0, 5, 5);
  a.p(RAMP.gold.hi, CX, 0);
  // grand banners
  banner(a, 2, 16, 6, 13, red, 'flame');
  banner(a, 26, 16, 6, 13, red, 'sword');
  return;
}

function penNantTop(a: Art, x: number, y: number): void {
  a.r(RAMP.wood.dark, x, y, 1, 3);
  a.p(RAMP.gold.hi, x, y - 1);
  a.r(RAMP.crimson.light, x + 1, y, 4, 2);
  a.p(RAMP.crimson.mid, x + 4, y + 1);
}

// ================================================================== MAGE ====
function mage(a: Art, tier: number, spec: string | null): void {
  const vio = RAMP.violet;
  const arc = RAMP.arcane;

  if (spec === 'arcane') {
    // — Obsidian obelisk with rune seams and orbiting shards ————————————
    const ob = { deep: '#15102e', dark: '#2a1e4a', mid: '#4a3a9a', light: '#8a78e8', hi: '#c8b8ff' } as Ramp;
    plinth(a, 22);
    // summoning circle on the plinth
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2;
      const ex = Math.round(CX + Math.cos(t) * 9);
      const ey = Math.round(36 + Math.sin(t) * 2.4);
      a.p(arc.mid, ex, ey);
      if (i % 4 === 0) a.p(arc.hi, ex, ey);
    }
    // tapering monolith
    for (let i = 0; i < 29; i++) {
      const t = i / 28;
      const y = 36 - i;
      const hw = Math.max(1, Math.round(4.4 - t * 2.2 + Math.sin(t * 2.4) * 1.1));
      a.r(ob.dark, CX - hw, y, hw * 2 + 1, 1);
      a.r(ob.mid, CX - hw + 1, y, Math.max(1, hw * 2 - 1), 1);
      a.r(ob.light, CX - hw + 1, y, Math.max(1, hw >> 1), 1);
      a.r(ob.deep, CX + hw - 1, y, 2, 1);
    }
    // pointed apex
    for (let i = 0; i < 5; i++) {
      const hw = Math.max(0, 2 - i);
      a.r(ob.mid, CX - hw, 7 - i, hw * 2 + 1, 1);
      a.p(ob.light, CX - hw, 7 - i);
    }
    // cyan rune seam down the centre
    a.r(arc.dark, CX, 12, 1, 20);
    for (let i = 0; i < 5; i++) {
      const y = 14 + i * 4;
      a.r(arc.mid, CX - 1, y, 3, 1);
      a.p(arc.hi, CX, y);
      a.p(arc.light, CX, y + 1);
    }
    a.r(arc.mid, CX, 25, 1, 5);
    a.p(arc.hi, CX, 27);
    // floating crystal above the apex
    a.r(arc.dark, CX - 1, 1, 3, 4);
    a.r(arc.mid, CX - 1, 2, 3, 2);
    a.r(arc.hi, CX, 1, 1, 2);
    a.p(RAMP.bone.hi, CX, 2);
    // orbiting shards
    for (const [dx, dy, w2] of [[-9, 12, 2], [9, 16, 2], [-8, 25, 2], [9, 28, 1]] as [number, number, number][]) {
      a.r(ob.dark, CX + dx - 1, dy, 4, 2);
      a.r(arc.mid, CX + dx, dy, w2, 1);
      a.p(arc.hi, CX + dx, dy);
      a.p(arc.light, CX + dx + 2, dy + 1);
    }
    // floating rune sparks
    a.p(arc.light, 5, 18); a.p(arc.mid, 29, 21); a.p(arc.hi, 6, 32);
    banner(a, 1, 15, 5, 11, ob, 'eye');
    return;
  }

  if (spec === 'pyromancer') {
    // — Red-brick furnace tower crowned with fire ————————————————————————
    const brick = { deep: '#4a2620', dark: '#7a4234', mid: '#a85c48', light: '#d4866a', hi: '#f2b090' } as Ramp;
    plinth(a, 24);
    // side chimneys
    for (const dx of [-9, 9]) {
      const px = CX + dx;
      masonry(a, brick, px - 2, 19, BASE, 5);
      a.r(RAMP.iron.dark, px - 3, 18, 7, 2);
      a.r(RAMP.ember.mid, px - 1, 25, 3, 2);
      a.r(RAMP.ember.hi, px, 25, 1, 1);
      a.r(RAMP.ember.mid, px - 1, 33, 3, 1);
    }
    // main furnace shaft
    masonry(a, brick, CX - 6, 16, BASE, 13);
    // furnace mouth
    doorArch(a, 13, 28, 9, BASE, true);
    a.r(RAMP.ember.mid, 14, 31, 7, 4);
    a.r(RAMP.gold.mid, 15, 32, 5, 2);
    a.r(RAMP.gold.hi, 16, 32, 3, 1);
    a.r(RAMP.iron.dark, 13, 34, 9, 1);
    for (let x = 14; x < 22; x += 2) a.r(RAMP.iron.mid, x, 30, 1, 4);
    // ember cracks
    a.ln(RAMP.ember.dark, 12, 22, 14, 25, 1);
    a.ln(RAMP.ember.mid, 21, 20, 22, 24, 1);
    a.p(RAMP.ember.hi, 14, 25);
    // iron crown / brazier rim
    a.r(RAMP.iron.deep, CX - 8, 15, 17, 2);
    a.r(RAMP.iron.dark, CX - 8, 14, 17, 1);
    a.r(RAMP.gold.mid, CX - 7, 15, 15, 1);
    a.r(RAMP.gold.hi, CX - 6, 15, 5, 1);
    for (const x of [-6, -2, 2, 6]) a.p(RAMP.gold.hi, CX + x, 14);
    // roaring crown of flame
    const flame = (fx: number, top: number, base: number, wdt: number) => {
      for (let y = base; y >= top; y--) {
        const t = (base - y) / Math.max(1, base - top);
        const hw = Math.max(1, Math.round(wdt * (1 - t * 0.85)));
        const wob = Math.round(Math.sin((y + fx) * 1.3) * 0.8);
        a.r(RAMP.fire.dark, fx - hw + wob, y, hw * 2 + 1, 1);
        a.r(RAMP.fire.mid, fx - hw + wob + 1, y, Math.max(1, hw * 2 - 1), 1);
        a.r(RAMP.fire.light, fx - hw + wob + 1, y, Math.max(1, hw), 1);
        if (t < 0.6) a.p(RAMP.fire.hi, fx + wob, y);
      }
    };
    flame(10, 5, 14, 3);
    flame(24, 4, 14, 3);
    flame(CX, 1, 14, 5);
    a.p(RAMP.fire.hi, CX, 3); a.p(RAMP.fire.hi, 10, 8); a.p(RAMP.fire.hi, 24, 7);
    // drifting sparks
    a.p(RAMP.fire.mid, 4, 9); a.p(RAMP.fire.light, 30, 8); a.p(RAMP.fire.mid, 7, 3); a.p(RAMP.fire.hi, 27, 2);
    banner(a, 2, 19, 4, 9, RAMP.fire, 'flame');
    return;
  }

  if (tier === 1) {
    // — L1: Apprentice's tower ——————————————————————————————————————————
    plinth(a, 20);
    masonry(a, vio, CX - 5, 21, BASE, 11);
    a.r(RAMP.stone.light, CX - 6, 20, 13, 1);
    a.r(RAMP.stone.mid, CX - 6, 21, 13, 1);
    slit(a, CX, 25, 6, arc);
    a.spire(arc, CX, 8, 19, 8);
    a.r(RAMP.gold.mid, CX - 8, 19, 17, 1);
    a.r(RAMP.gold.hi, CX - 7, 19, 5, 1);
    orb(a, CX, 4, 2.2, arc);
    a.p(arc.hi, 22, 9); a.p(arc.mid, 11, 11);
    return;
  }

  if (tier === 2) {
    // — L2: Spire with hovering crystal ——————————————————————————————————
    plinth(a, 20);
    // buttress skirt
    a.r(RAMP.stone.dark, CX - 7, 27, 3, 11);
    a.r(RAMP.stone.mid, CX - 7, 27, 1, 10);
    a.r(RAMP.stone.dark, CX + 5, 27, 3, 11);
    a.r(RAMP.stone.mid, CX + 5, 27, 1, 10);
    masonry(a, vio, CX - 6, 17, BASE, 13);
    // cornice
    a.r(RAMP.stone.dark, CX - 8, 16, 17, 3);
    a.r(RAMP.stone.mid, CX - 7, 16, 15, 2);
    a.r(RAMP.stone.light, CX - 7, 16, 7, 1);
    a.r(RAMP.stone.hi, CX - 6, 16, 3, 1);
    archedWindow(a, CX - 1, 22, 3, 9, arc);
    a.spire(arc, CX, 4, 16, 9);
    a.r(RAMP.gold.mid, CX - 8, 16, 17, 1);
    a.r(RAMP.gold.hi, CX - 7, 16, 6, 1);
    // crystal halo
    orb(a, CX, 2, 2.2, arc);
    a.p(arc.mid, CX - 5, 3); a.p(arc.mid, CX + 5, 3);
    a.p(arc.hi, CX - 1, 1);
    // orbiting shards
    a.r(arc.light, 6, 9, 2, 1); a.p(arc.hi, 7, 9);
    a.r(arc.light, 26, 11, 2, 1); a.p(arc.hi, 27, 11);
    return;
  }

  if (tier === 3) {
    // — L3: Starlight spire with buttresses and orbiting crystals ————————
    plinth(a, 22);
    for (const dx of [-9, 9]) {
      const px = CX + dx;
      a.r(RAMP.stone.dark, px - 1, 24, 3, 14);
      a.r(RAMP.stone.mid, px - 1, 24, 1, 13);
      a.r(RAMP.stone.light, px, 24, 1, 4);
      a.r(RAMP.stone.dark, px - 1, 22, 3, 2);
      a.p(arc.mid, px, 21);
      a.r(arc.dark, px - 2, 15, 5, 1);
      a.r(arc.light, px, 13, 1, 3);
      a.p(arc.hi, px, 12);
    }
    masonry(a, vio, CX - 7, 13, BASE, 15);
    archedWindow(a, 11, 21, 3, 8, arc);
    archedWindow(a, 20, 21, 3, 8, arc);
    a.r(RAMP.stone.dark, CX - 9, 12, 19, 3);
    a.r(RAMP.stone.mid, CX - 8, 12, 17, 2);
    a.r(RAMP.stone.light, CX - 8, 12, 8, 1);
    a.r(RAMP.gold.mid, CX - 8, 14, 17, 1);
    a.spire(arc, CX, 3, 12, 9);
    a.r(RAMP.gold.mid, CX - 8, 12, 17, 1);
    a.r(RAMP.gold.hi, CX - 7, 12, 5, 1);
    // hovering orb in front of the spire
    orb(a, CX, 6, 3, arc);
    a.p(arc.mid, CX - 8, 6); a.p(arc.hi, CX - 9, 6);
    a.p(arc.mid, CX + 8, 7); a.p(arc.hi, CX + 9, 7);
    a.p(arc.light, CX - 5, 1); a.p(arc.hi, CX + 4, 1);
    // banners
    banner(a, 2, 16, 5, 11, vio, 'eye');
    banner(a, 27, 16, 5, 11, vio, 'eye');
    // motes
    a.p(arc.hi, 5, 21); a.p(arc.mid, 29, 24); a.p(arc.light, 26, 9);
    return;
  }

  // — L4: Archmage's grand spire ——————————————————————————————————————
  plinth(a, 24);
  // base keep
  masonry(a, vio, CX - 10, 30, BASE, 21);
  goldBand(a, CX - 10, 36, 21);
  archedWindow(a, 15, 31, 3, 6, arc);
  // main shaft
  masonry(a, vio, CX - 7, 14, 30, 15);
  goldBand(a, CX - 7, 29, 15);
  archedWindow(a, 11, 19, 3, 8, arc);
  archedWindow(a, 20, 19, 3, 8, arc);
  // side towers with floating orbs
  for (const dx of [-11, 11]) {
    const px = CX + dx;
    masonry(a, RAMP.stone, px - 2, 25, BASE, 5);
    a.spire(vio, px, 15, 24, 4);
    a.r(RAMP.gold.mid, px - 3, 24, 7, 1);
    a.p(RAMP.gold.hi, px, 24);
    orb(a, px, 11, 2, arc);
  }
  // crown cornice + tall spire
  a.r(RAMP.stone.dark, CX - 9, 13, 19, 3);
  a.r(RAMP.stone.mid, CX - 8, 13, 17, 2);
  a.r(RAMP.stone.light, CX - 8, 13, 8, 1);
  a.r(RAMP.gold.mid, CX - 8, 14, 17, 1);
  a.r(RAMP.gold.hi, CX - 7, 14, 5, 1);
  a.spire(arc, CX, 2, 13, 8);
  a.r(RAMP.gold.mid, CX - 7, 13, 15, 1);
  // grand orb inside a golden ring
  orb(a, CX, 7, 3.6, arc);
  a.p(RAMP.gold.hi, CX - 5, 7); a.p(RAMP.gold.mid, CX - 6, 7);
  a.p(RAMP.gold.hi, CX + 5, 7); a.p(RAMP.gold.mid, CX + 6, 7);
  a.p(RAMP.gold.hi, CX, 3); a.p(RAMP.gold.mid, CX, 2);
  a.p(RAMP.gold.hi, CX, 11);
  a.p(arc.light, CX - 9, 4); a.p(arc.hi, CX + 9, 5);
  // grand banners
  banner(a, 1, 15, 6, 13, vio, 'eye');
  banner(a, 27, 15, 6, 13, vio, 'eye');
  // stars & motes
  a.p(arc.hi, 5, 10); a.p(arc.mid, 29, 11); a.p(arc.light, 3, 31); a.p(arc.mid, 31, 32);
  return;
}

// ============================================================== ARTILLERY ====
function artillery(a: Art, tier: number, spec: string | null): void {
  const iron = RAMP.iron;
  const wood = RAMP.wood;

  if (spec === 'dragon') {
    // — Dragon-maw cannon on a bastion ————————————————————————————————————
    const scale = { deep: '#3e1016', dark: '#5a1c1c', mid: '#8a2a24', light: '#c24a34', hi: '#ef6a52' } as Ramp;
    plinth(a, 24);
    masonry(a, RAMP.stone, CX - 11, 27, BASE, 23);
    crenels(a, RAMP.stone, 27, 11, 4);
    goldBand(a, CX - 11, 36, 23);
    // wing fins behind the barrel
    a.r(scale.deep, 2, 12, 5, 9);
    a.r(scale.mid, 3, 13, 3, 6);
    a.r(scale.light, 3, 13, 1, 4);
    a.ln(scale.dark, 3, 12, 7, 17, 1);
    // barrel: tapered dragon body angled up-right
    for (let i = 0; i < 22; i++) {
      const x = 6 + i;
      const y = 22 - Math.round(i * 0.42);
      const h = 9 - Math.round(i * 0.1);
      const top = y - h;
      a.r(scale.deep, x, top, 1, h);
      a.r(scale.mid, x, top + 1, 1, h - 2);
      a.r(scale.light, x, top + 1, 1, 2);
      a.r(scale.dark, x, top + h - 2, 1, 2);
      if (i % 4 === 2) { a.p(scale.deep, x, top + 3); a.p(scale.deep, x, top + 6); }
    }
    // gold bands + iron rivets
    for (const bx of [11, 19]) {
      const y = 22 - Math.round((bx - 6) * 0.42);
      a.r(RAMP.gold.dark, bx, y - 8, 2, 9);
      a.r(RAMP.gold.mid, bx, y - 8, 1, 8);
      a.r(RAMP.gold.hi, bx, y - 7, 1, 2);
    }
    // dragon head muzzle
    const hx = 26;
    const hy = 8;
    a.blob(scale, hx + 2, hy + 5, 6, 5);
    a.r(scale.deep, hx + 4, hy + 8, 5, 4);
    a.r(scale.mid, hx + 5, hy + 8, 4, 2);
    // horns swept back
    a.ln(RAMP.gold.mid, hx - 1, hy + 2, hx - 5, hy - 2, 2);
    a.p(RAMP.gold.hi, hx - 6, hy - 3);
    a.ln(RAMP.gold.dark, hx + 2, hy + 1, hx + 1, hy - 4, 2);
    a.p(RAMP.gold.hi, hx + 1, hy - 5);
    // brow + eye
    a.r(RAMP.ink.deep, hx + 2, hy + 3, 4, 2);
    a.r(RAMP.fire.mid, hx + 3, hy + 3, 2, 2);
    a.p(RAMP.fire.hi, hx + 3, hy + 3);
    // nostril + teeth
    a.p(RAMP.ink.deep, hx + 8, hy + 6);
    a.p(RAMP.bone.hi, hx + 7, hy + 9); a.p(RAMP.bone.hi, hx + 9, hy + 9);
    a.r(RAMP.bone.mid, hx + 6, hy + 10, 1, 1);
    // fire in the throat
    a.p(RAMP.fire.mid, hx + 8, hy + 7); a.p(RAMP.fire.hi, hx + 9, hy + 7); a.p(RAMP.fire.dark, hx + 10, hy + 6);
    // carriage wheels
    for (const [wx, wy] of [[13, 25], [22, 23]] as [number, number][]) {
      a.circ(wood.deep, wx, wy, 4.4);
      a.circ(wood.mid, wx, wy, 3.4);
      a.circ(wood.light, wx - 1, wy - 1, 1.6);
      a.r(RAMP.iron.dark, wx - 4, wy, 9, 1);
      a.r(RAMP.iron.dark, wx, wy - 4, 1, 9);
      a.p(RAMP.gold.hi, wx, wy);
    }
    banner(a, 1, 14, 5, 10, RAMP.crimson, 'flame');
    torch(a, 30, 31);
    return;
  }

  if (spec === 'quake') {
    // — Squat iron mortar on a heavy timber bed ————————————————————————————
    plinth(a, 24);
    masonry(a, RAMP.stone, CX - 11, 29, BASE, 23);
    // timber bed beams
    a.r(wood.deep, 4, 26, 27, 1);
    a.r(wood.dark, 5, 24, 25, 2);
    a.r(wood.mid, 5, 24, 25, 1);
    a.r(wood.hi, 6, 24, 12, 1);
    for (const bx of [8, 17, 25]) { a.r(RAMP.iron.dark, bx, 23, 2, 4); a.r(RAMP.iron.mid, bx, 24, 1, 2); }
    // squat mortar tube (flared muzzle)
    for (let i = 0; i < 17; i++) {
      const y = 23 - i;
      const t = i / 16;
      const hw = Math.round(4 + Math.sin(t * Math.PI) * 2.6 + (t > 0.82 ? (t - 0.82) * 16 : 0));
      a.r(iron.deep, CX - hw, y, hw * 2 + 1, 1);
      a.r(iron.dark, CX - hw + 1, y, hw * 2 - 1, 1);
      a.r(iron.mid, CX - hw + 1, y, Math.max(1, Math.round(hw * 1.1)), 1);
      a.r(iron.light, CX - hw + 1, y, Math.max(1, hw >> 1), 1);
      a.r(iron.hi, CX - hw + 2, y, Math.max(1, hw >> 2), 1);
    }
    // iron bands with gold rivets
    for (const by of [14, 20]) {
      a.r(iron.deep, CX - 8, by, 17, 2);
      a.r(RAMP.gold.dark, CX - 7, by, 15, 1);
      a.r(RAMP.gold.mid, CX - 6, by, 9, 1);
      a.p(RAMP.gold.hi, CX - 5, by);
      a.p(RAMP.gold.hi, CX + 4, by);
    }
    // muzzle ring + bore
    a.r(iron.deep, CX - 8, 7, 17, 2);
    a.r(iron.dark, CX - 7, 6, 15, 1);
    a.r(iron.mid, CX - 7, 6, 8, 1);
    a.r(iron.hi, CX - 6, 6, 3, 1);
    a.r(RAMP.ink.deep, CX - 5, 6, 10, 2);
    a.r(RAMP.fire.dark, CX - 3, 7, 6, 1);
    a.r(RAMP.fire.mid, CX - 1, 7, 2, 1);
    a.p(RAMP.fire.hi, CX, 7);
    // powder kegs & shells
    for (const [kx, ky] of [[4, 30], [9, 32]] as [number, number][]) {
      a.r(wood.deep, kx, ky, 5, 6);
      a.r(wood.mid, kx + 1, ky, 3, 5);
      a.r(wood.hi, kx + 1, ky, 1, 3);
      a.r(RAMP.iron.dark, kx, ky + 1, 5, 1);
      a.r(RAMP.iron.dark, kx, ky + 4, 5, 1);
    }
    for (const [sx, sy] of [[25, 32], [29, 33], [27, 28]] as [number, number][]) {
      a.r(iron.deep, sx, sy, 3, 4);
      a.r(iron.mid, sx, sy + 1, 2, 2);
      a.p(RAMP.fire.mid, sx + 1, sy);
      a.p(iron.hi, sx, sy + 1);
    }
    torch(a, 13, 28);
    banner(a, 27, 12, 5, 9, RAMP.crimson, 'flame');
    return;
  }

  if (tier === 1) {
    // — L1: Timber gun carriage ————————————————————————————————————————
    plinth(a, 20);
    // deck
    a.r(wood.deep, 5, 33, 25, 1);
    a.r(wood.dark, 5, 30, 25, 3);
    a.r(wood.mid, 6, 30, 23, 2);
    a.r(wood.hi, 6, 30, 10, 1);
    for (const px of [8, 16, 24]) { a.r(wood.dark, px, 33, 2, 5); a.r(wood.mid, px, 33, 1, 4); }
    // small iron cannon pointing right
    for (let i = 0; i < 15; i++) {
      const x = 10 + i;
      const y = 26 - Math.round(i * 0.33);
      a.r(iron.deep, x, y - 2, 1, 6);
      a.r(iron.dark, x, y - 1, 1, 4);
      a.r(iron.mid, x, y - 1, 1, 2);
      a.r(iron.light, x, y - 1, 1, 1);
      if (i === 5 || i === 10) { a.r(RAMP.gold.dark, x, y - 2, 1, 6); a.p(RAMP.gold.hi, x, y - 2); }
    }
    // muzzle ring
    a.r(iron.deep, 25, 19, 3, 8);
    a.r(iron.mid, 25, 20, 2, 5);
    a.r(iron.hi, 25, 20, 2, 1);
    a.r(RAMP.ink.deep, 26, 22, 2, 4);
    a.p(RAMP.fire.mid, 26, 23);
    // carriage + wheels
    a.r(wood.dark, 12, 27, 11, 3);
    a.r(wood.mid, 12, 27, 10, 1);
    a.circ(wood.deep, 15, 29, 3.4);
    a.circ(wood.mid, 15, 29, 2.4);
    a.p(RAMP.iron.mid, 15, 29);
    a.circ(wood.deep, 22, 29, 2.6);
    a.circ(wood.mid, 22, 29, 1.6);
    // cannonball pile
    a.circ(iron.deep, 27, 35, 2); a.circ(iron.dark, 27, 35, 1.4); a.p(iron.hi, 26, 34);
    a.circ(iron.deep, 23, 35, 2); a.circ(iron.dark, 23, 35, 1.4); a.p(iron.hi, 22, 34);
    a.circ(iron.deep, 25, 32, 2); a.circ(iron.dark, 25, 32, 1.4); a.p(iron.hi, 24, 31);
    // powder keg
    a.r(wood.deep, 5, 26, 4, 5); a.r(wood.mid, 6, 26, 2, 4); a.r(RAMP.iron.dark, 5, 27, 4, 1);
    return;
  }

  if (tier === 2) {
    // — L2: Stone bastion battery ————————————————————————————————————————
    plinth(a, 22);
    masonry(a, RAMP.stone, CX - 8, 25, BASE, 17);
    crenels(a, RAMP.stone, 25, 8, 3);
    // cannon
    for (let i = 0; i < 16; i++) {
      const x = 10 + i;
      const y = 17 - Math.round(i * 0.3);
      a.r(iron.deep, x, y - 3, 1, 8);
      a.r(iron.dark, x, y - 2, 1, 6);
      a.r(iron.mid, x, y - 2, 1, 3);
      a.r(iron.light, x, y - 2, 1, 1);
      if (i === 5 || i === 11) { a.r(RAMP.gold.dark, x, y - 3, 1, 8); a.r(RAMP.gold.hi, x, y - 3, 1, 1); }
    }
    a.r(iron.deep, 26, 9, 3, 9);
    a.r(iron.mid, 26, 10, 2, 6);
    a.r(iron.hi, 26, 10, 2, 1);
    a.r(RAMP.ink.deep, 27, 12, 2, 4);
    a.p(RAMP.fire.mid, 27, 13);
    // carriage + big wheels
    a.r(wood.dark, 12, 18, 12, 3);
    a.r(wood.mid, 12, 18, 11, 1);
    a.circ(wood.deep, 14, 20, 3.6);
    a.circ(wood.mid, 14, 20, 2.6);
    a.circ(wood.light, 13, 19, 1);
    a.r(iron.dark, 13, 20, 3, 1);
    a.p(RAMP.gold.hi, 14, 20);
    a.circ(wood.deep, 22, 19, 3.2);
    a.circ(wood.mid, 22, 19, 2.2);
    a.p(RAMP.gold.hi, 22, 19);
    // powder keg + shot
    a.r(wood.deep, 5, 31, 5, 6); a.r(wood.mid, 6, 31, 3, 5); a.r(RAMP.iron.dark, 5, 32, 5, 1); a.r(RAMP.iron.dark, 5, 35, 5, 1);
    for (const [sx, sy] of [[24, 34], [20, 35], [22, 31]] as [number, number][]) { a.circ(iron.deep, sx, sy, 2); a.circ(iron.dark, sx, sy, 1.4); a.p(iron.hi, sx - 1, sy - 1); }
    // banner + slit
    banner(a, 2, 22, 5, 9, RAMP.crimson, 'flame');
    slit(a, CX, 30, 5, null);
    return;
  }

  if (tier === 3) {
    // — L3: Heavy bombard fortress ——————————————————————————————————————
    plinth(a, 24);
    masonry(a, RAMP.stone, CX - 10, 22, BASE, 21);
    crenels(a, RAMP.stone, 22, 10, 4);
    slit(a, 11, 28, 5, RAMP.gold);
    slit(a, 23, 28, 5, RAMP.gold);
    goldBand(a, CX - 10, 36, 21);
    // bombard barrel
    for (let i = 0; i < 20; i++) {
      const x = 7 + i;
      const y = 15 - Math.round(i * 0.28);
      a.r(iron.deep, x, y - 4, 1, 10);
      a.r(iron.dark, x, y - 3, 1, 8);
      a.r(iron.mid, x, y - 3, 1, 4);
      a.r(iron.light, x, y - 3, 1, 2);
      a.r(iron.hi, x, y - 3, 1, 1);
      if (i === 6 || i === 13) { a.r(RAMP.gold.dark, x, y - 4, 1, 10); a.r(RAMP.gold.hi, x, y - 4, 1, 2); }
    }
    // flared muzzle
    a.r(iron.deep, 26, 5, 4, 12);
    a.r(iron.dark, 26, 6, 3, 10);
    a.r(iron.mid, 27, 7, 2, 7);
    a.r(iron.hi, 27, 7, 2, 1);
    a.r(RAMP.ink.deep, 28, 9, 2, 5);
    a.r(RAMP.fire.mid, 28, 11, 1, 2);
    a.p(RAMP.fire.hi, 28, 11);
    // wheels
    for (const [wx, wy] of [[12, 19], [21, 18]] as [number, number][]) {
      a.circ(wood.deep, wx, wy, 4.4);
      a.circ(wood.mid, wx, wy, 3.4);
      a.circ(wood.light, wx - 1, wy - 1, 1.4);
      a.r(iron.dark, wx - 4, wy, 9, 1);
      a.r(iron.dark, wx, wy - 4, 1, 9);
      a.p(RAMP.gold.hi, wx, wy);
    }
    banner(a, 1, 16, 5, 11, RAMP.crimson, 'flame');
    torch(a, 28, 27);
    // shot pyramid
    for (const [sx, sy] of [[17, 34], [21, 34], [19, 32]] as [number, number][]) { a.circ(iron.deep, sx, sy, 2); a.circ(iron.dark, sx, sy, 1.4); a.p(iron.hi, sx - 1, sy - 1); }
    return;
  }

  // — L4: Grand bombard ———————————————————————————————————————————————
  plinth(a, 26);
  masonry(a, RAMP.stone, CX - 12, 24, BASE, 25);
  crenels(a, RAMP.stone, 24, 12, 5);
  goldBand(a, CX - 12, 35, 25);
  slit(a, 9, 29, 5, RAMP.gold);
  slit(a, 25, 29, 5, RAMP.gold);
  torch(a, 12, 37); torch(a, 23, 37);
  // massive bombard barrel
  for (let i = 0; i < 23; i++) {
    const x = 6 + i;
    const y = 16 - Math.round(i * 0.26);
    a.r(iron.deep, x, y - 5, 1, 12);
    a.r(iron.dark, x, y - 4, 1, 10);
    a.r(iron.mid, x, y - 4, 1, 5);
    a.r(iron.light, x, y - 4, 1, 2);
    a.r(iron.hi, x, y - 4, 1, 1);
    if (i === 5 || i === 11 || i === 17) { a.r(RAMP.gold.dark, x, y - 5, 1, 12); a.r(RAMP.gold.mid, x + 1, y - 5, 1, 11); a.r(RAMP.gold.hi, x, y - 5, 1, 2); }
  }
  // crown crest riding the barrel
  a.r(RAMP.gold.dark, 14, 8, 13, 2);
  a.r(RAMP.gold.mid, 14, 8, 13, 1);
  a.r(RAMP.gold.mid, 15, 6, 2, 2); a.r(RAMP.gold.mid, 19, 5, 2, 3); a.r(RAMP.gold.mid, 23, 6, 2, 2);
  a.p(RAMP.gold.hi, 15, 6); a.p(RAMP.gold.hi, 19, 5); a.p(RAMP.gold.hi, 23, 6);
  a.p(RAMP.crimson.mid, 20, 8); a.p(RAMP.arcane.hi, 16, 8);
  // flared muzzle with ember glow
  a.r(iron.deep, 28, 4, 5, 14);
  a.r(iron.dark, 28, 5, 4, 12);
  a.r(iron.mid, 29, 6, 3, 8);
  a.r(iron.hi, 29, 6, 3, 1);
  a.r(RAMP.ink.deep, 30, 9, 2, 6);
  a.r(RAMP.fire.dark, 30, 11, 2, 3);
  a.r(RAMP.fire.mid, 30, 12, 1, 2);
  a.p(RAMP.fire.hi, 30, 12);
  // wheels
  for (const [wx, wy] of [[11, 21], [21, 20]] as [number, number][]) {
    a.circ(wood.deep, wx, wy, 4.6);
    a.circ(wood.mid, wx, wy, 3.6);
    a.circ(wood.light, wx - 1, wy - 1, 1.6);
    a.r(RAMP.iron.dark, wx - 4, wy, 9, 1);
    a.r(RAMP.iron.dark, wx, wy - 4, 1, 9);
    a.p(RAMP.gold.hi, wx, wy);
  }
  // twin pennants
  pennant(a, 2, 9, 5, 5, RAMP.crimson, 1);
  a.r(wood.dark, 2, 10, 1, 15);
  // shot stack
  for (const [sx, sy] of [[17, 36], [21, 36], [19, 34]] as [number, number][]) { a.circ(iron.deep, sx, sy, 2); a.circ(iron.dark, sx, sy, 1.4); a.p(iron.hi, sx - 1, sy - 1); }
  return;
}

// ================================================== V2.0 · FROST TOWER ========
function crystal(a: Art, x: number, top: number, bot: number, hw: number, r: Ramp): void {
  // faceted diamond shard centred on x
  const mid = Math.round((top + bot) / 2);
  for (let y = top; y <= bot; y++) {
    const k = y <= mid ? (y - top) / Math.max(1, mid - top) : (bot - y) / Math.max(1, bot - mid);
    const w2 = Math.max(0, Math.round(hw * k));
    a.r(r.dark, x - w2, y, w2 * 2 + 1, 1);
    if (w2 > 0) {
      a.r(r.mid, x - w2 + 1, y, Math.max(1, w2), 1);
      a.r(r.light, x - w2 + 1, y, Math.max(1, Math.round(w2 / 2)), 1);
      a.p(r.hi, x - w2 + 1, y);
      a.r(r.deep, x + w2, y, 1, 1);
    } else {
      a.p(r.light, x, y);
    }
  }
  a.p(r.hi, x, top + 1);
  a.p(r.hi, x - 1, mid - 1);
}

function flameShape(a: Art, x: number, base: number, h: number, w: number): void {
  for (let i = 0; i <= h; i++) {
    const y = base - i;
    const t = i / Math.max(1, h);
    const hw = Math.max(0, Math.round(w * Math.sin((1 - t) * Math.PI * 0.72)));
    const wob = Math.round(Math.sin((y + x) * 0.9) * 0.7);
    if (hw === 0) { a.p(RAMP.fire.light, x + wob, y); a.p(RAMP.fire.hi, x + wob, y - 1); continue; }
    a.r(RAMP.fire.dark, x - hw + wob, y, hw * 2 + 1, 1);
    a.r(RAMP.fire.mid, x - hw + wob + 1, y, Math.max(1, hw * 2 - 1), 1);
    a.r(RAMP.fire.light, x - hw + wob + 1, y, Math.max(1, hw), 1);
    if (t < 0.55) a.p(RAMP.fire.hi, x + wob, y);
  }
}

function frost(a: Art, tier: number, spec: string | null): void {
  const ice = RAMP.ice;
  const teal = RAMP.teal;
  if (spec === 'glacier') {
    // — Frozen cathedral spire: pale stone + a crown of great ice shards ———
    const pale = { deep: '#5e7f9a', dark: '#8fb4cc', mid: '#c2e0f0', light: '#e8f7ff', hi: '#ffffff' } as Ramp;
    plinth(a, 26);
    // nave
    masonry(a, pale, CX - 8, 24, BASE, 17);
    // icy door
    doorArch(a, 14, 30, 7, BASE, false);
    a.r(ice.dark, 15, 33, 5, 5);
    a.r(ice.light, 16, 34, 1, 3);
    a.p(ice.hi, 17, 35);
    // tall central spire
    a.spire(pale, CX, 4, 24, 7);
    a.r(pale.deep, CX - 1, 16, 2, 8);
    a.r(ice.mid, CX, 18, 1, 6);
    a.p(ice.hi, CX, 19);
    // side spires
    a.spire(pale, CX - 9, 14, 26, 3);
    a.spire(pale, CX + 9, 14, 26, 3);
    a.p(ice.hi, CX - 9, 14); a.p(ice.hi, CX + 9, 14);
    // great ice shards fanned behind the spire
    crystal(a, CX - 11, 6, 20, 2, ice);
    crystal(a, CX + 11, 6, 20, 2, ice);
    crystal(a, CX, 1, 10, 3, ice);
    // silver clock-ring on the gable
    for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2; a.p(RAMP.steel.hi, CX + Math.round(Math.cos(t) * 4), 27 + Math.round(Math.sin(t) * 4)); }
    a.p(ice.hi, CX, 27);
    // frost dust
    a.p(ice.light, 4, 20); a.p(ice.hi, 29, 18); a.p(ice.light, 6, 10); a.p(ice.mid, 27, 33);
    pennant(a, 2, 8, 5, 5, ice, 1);
    return;
  }
  if (spec === 'shard') {
    // — Triple ice-shard array on a teal rune pillar ——————————————————————
    plinth(a, 24);
    // rune-carved low pedestal
    masonry(a, RAMP.stone, CX - 7, 26, BASE, 15);
    a.r(teal.dark, CX - 5, 29, 11, 1);
    a.r(teal.mid, CX - 4, 29, 5, 1);
    a.r(teal.mid, CX - 1, 27, 3, 9);
    a.p(teal.hi, CX, 30); a.p(teal.hi, CX, 32);
    // gold binding
    goldBand(a, CX - 7, 25, 15);
    // three fanned ice shards
    crystal(a, CX - 8, 8, 26, 3, teal);
    crystal(a, CX + 8, 8, 26, 3, teal);
    crystal(a, CX, 2, 24, 4, ice);
    // orbiting shards
    a.r(ice.mid, CX - 12, 20, 3, 1); a.p(ice.hi, CX - 12, 20);
    a.r(ice.mid, CX + 10, 18, 3, 1); a.p(ice.hi, CX + 12, 18);
    a.r(ice.mid, CX - 3, 5, 2, 1); a.p(ice.hi, CX - 3, 5);
    a.p(ice.hi, 5, 14); a.p(ice.light, 29, 11);
    return;
  }
  if (tier === 1) {
    // — Weathered frost stone with a small floating crystal —————————————
    plinth(a, 16);
    masonry(a, RAMP.stone, CX - 4, 26, BASE, 9);
    a.r(ice.dark, CX - 2, 24, 5, 2);
    a.r(ice.mid, CX - 2, 24, 3, 1);
    a.p(ice.hi, CX - 1, 24);
    a.r(teal.mid, CX, 29, 1, 7);
    a.p(teal.hi, CX, 30); a.p(teal.light, CX, 32);
    crystal(a, CX, 11, 23, 3, ice);
    a.p(ice.hi, 7, 18); a.p(ice.light, 27, 15); a.p(ice.light, 11, 8);
    return;
  }
  if (tier === 2) {
    // — Ice-crystal steeple on an ice-stone shaft ————————————————————————
    plinth(a, 20);
    masonry(a, RAMP.stone, CX - 5, 21, BASE, 11);
    // ice veins up the shaft
    a.r(ice.mid, CX - 3, 24, 1, 10);
    a.p(ice.hi, CX - 3, 26);
    a.r(ice.mid, CX + 2, 27, 1, 7);
    a.r(ice.dark, CX - 7, 24, 2, 6); a.r(ice.dark, CX + 6, 22, 2, 8);
    // snow cap
    a.r(ice.light, CX - 6, 20, 13, 2);
    a.r(ice.hi, CX - 5, 20, 6, 1);
    crystal(a, CX, 5, 20, 4, ice);
    crystal(a, CX - 7, 12, 22, 2, ice);
    crystal(a, CX + 7, 11, 21, 2, ice);
    a.r(teal.dark, CX - 3, 30, 1, 6);
    a.p(teal.hi, CX - 3, 32);
    a.p(ice.light, 5, 14); a.p(ice.hi, 29, 17); a.p(ice.light, 28, 8);
    return;
  }
  if (tier === 3) {
    // — Frost crystal tower: buttresses + great snowflake crystal ————————
    plinth(a, 24);
    masonry(a, RAMP.steel, CX - 6, 18, BASE, 13);
    // ice buttresses
    for (const s of [-1, 1]) {
      const bx = CX + s * 10;
      a.r(RAMP.stone.dark, bx - 1, 24, 3, BASE - 24);
      a.r(RAMP.stone.mid, bx - 1, 24, 1, BASE - 24);
      a.r(ice.light, bx - 1, 23, 3, 2);
      a.p(ice.hi, bx, 22);
    }
    goldBand(a, CX - 7, 26, 15);
    archedWindow(a, CX - 2, 28, 4, 6, teal);
    // crown of ice
    a.r(ice.light, CX - 8, 17, 17, 2);
    a.r(ice.hi, CX - 7, 17, 8, 1);
    crystal(a, CX, 1, 17, 5, ice);
    crystal(a, CX - 10, 8, 20, 3, teal);
    crystal(a, CX + 10, 8, 20, 3, teal);
    star4(a, CX, 8, ice);
    a.r(ice.hi, CX - 12, 22, 3, 1); a.r(ice.hi, CX + 10, 23, 3, 1);
    a.p(ice.hi, 3, 16); a.p(ice.light, 30, 14); a.p(ice.mid, 6, 7);
    pennant(a, 3, 12, 4, 4, teal, -1);
    return;
  }
  // tier 4 — the Winter Spire
  plinth(a, 26);
  masonry(a, RAMP.stone, CX - 8, 16, BASE, 17);
  // steel reinforcement + glowing rune windows
  a.r(RAMP.steel.dark, CX - 8, 16, 17, 2);
  a.r(RAMP.steel.mid, CX - 8, 16, 17, 1);
  goldBand(a, CX - 8, 21, 17);
  slit(a, CX - 4, 25, 6, ice);
  slit(a, CX + 4, 25, 6, ice);
  doorArch(a, CX - 3, 30, 7, BASE, false);
  a.r(ice.mid, CX - 2, 33, 5, 5);
  a.r(ice.light, CX - 2, 33, 2, 4);
  a.p(ice.hi, CX, 34);
  // upper gallery
  crenels(a, RAMP.steel, 14, 8, 4);
  // side turrets
  for (const s of [-1, 1]) {
    const bx = CX + s * 11;
    masonry(a, RAMP.steel, bx - 2, 20, BASE, 5);
    a.spire(ice, bx, 9, 20, 3);
    a.p(ice.hi, bx, 9);
  }
  // central crown spire
  a.spire(ice, CX, 1, 14, 6);
  a.r(ice.hi, CX, 3, 1, 10);
  crystal(a, CX, -1 + 1, 4, 2, ice);
  star4(a, CX, 22, teal);
  a.p(ice.hi, CX - 12, 26); a.p(ice.hi, CX + 12, 26);
  a.p(ice.light, 3, 18); a.p(ice.light, 30, 22); a.p(ice.mid, 5, 8);
  banner(a, 1, 24, 5, 10, ice, 'eye');
  return;
}

// ================================================== V2.0 · BANNER TOWER =======
function drum(a: Art, x: number, y: number, w: number, h: number): void {
  // side-on war drum: wooden barrel with pale hide heads and gold studs
  const wd = RAMP.wood;
  const bn = RAMP.bone;
  a.r(wd.deep, x - (w >> 1), y, w, h);
  a.r(wd.dark, x - (w >> 1) + 1, y + 1, w - 2, h - 1);
  a.r(wd.mid, x - (w >> 1) + 1, y + 1, w - 3, Math.max(1, h - 2));
  a.r(wd.light, x - (w >> 1) + 1, y + 1, 1, h - 2);
  // hide heads top & bottom
  a.r(bn.dark, x - (w >> 1) + 1, y, w - 2, 1);
  a.r(bn.mid, x - (w >> 1) + 2, y, w - 4, 1);
  a.r(bn.light, x - (w >> 1) + 2, y, Math.max(1, (w >> 1) - 2), 1);
  a.r(bn.dark, x - (w >> 1) + 1, y + h - 1, w - 2, 1);
  // gold studs
  a.p(RAMP.gold.hi, x - (w >> 1) + 1, y + 1);
  a.p(RAMP.gold.hi, x + (w >> 1) - 1, y + 1);
  a.p(RAMP.gold.mid, x - (w >> 1) + 1, y + h - 2);
  a.p(RAMP.gold.mid, x + (w >> 1) - 1, y + h - 2);
  a.r(RAMP.gold.dark, x - 1, y + 2, 2, Math.max(1, h - 4));
  a.p(RAMP.gold.hi, x - 1, y + 2);
}

function horn(a: Art, x: number, y: number, dir: 1 | -1): void {
  a.r(RAMP.bone.mid, x, y, 3, 1);
  a.r(RAMP.bone.light, x, y, 2, 1);
  a.p(RAMP.gold.hi, dir > 0 ? x + 3 : x - 1, y - 1);
  a.p(RAMP.gold.mid, dir > 0 ? x + 3 : x - 1, y);
  a.p(RAMP.gold.hi, x, y - 1);
}

function bannerTower(a: Art, tier: number, spec: string | null): void {
  const gold = RAMP.gold;
  const crim = RAMP.crimson;
  const wood = RAMP.wood;
  if (spec === 'warbanner') {
    // — Dragon standard: great crimson banner + royal war drum + horns ————
    plinth(a, 26);
    // drum base on stone dais
    a.r(RAMP.stone.dark, CX - 9, 34, 19, 4);
    a.r(RAMP.stone.mid, CX - 8, 34, 17, 2);
    drum(a, CX, 25, 18, 9);
    // mast
    a.r(wood.deep, CX - 1, 6, 3, 21);
    a.r(wood.mid, CX - 1, 6, 1, 21);
    a.r(wood.light, CX - 1, 6, 1, 8);
    a.p(gold.hi, CX, 5);
    star4(a, CX, 4, gold);
    // great dragon banner streaming right
    for (let i = 0; i < 15; i++) {
      const yy = 8 + i;
      const len = i < 9 ? 11 : Math.max(2, 11 - (i - 8) * 2);
      a.r(crim.deep, CX + 2, yy, len, 1);
      a.r(crim.dark, CX + 2, yy, len - 1, 1);
      a.r(crim.mid, CX + 2, yy, Math.max(1, len - 3), 1);
      a.r(gold.dark, CX + 1 + len, yy, 1, 1);
    }
    a.r(crim.light, CX + 2, 8, 1, 7);
    // golden flame emblem
    for (let i = 0; i < 7; i++) {
      const w2 = i < 2 ? 1 : i < 5 ? 3 : 2;
      a.r(gold.mid, CX + 7 - (w2 >> 1), 14 - i, w2, 1);
      a.p(gold.hi, CX + 7 - (w2 >> 1), 14 - i);
    }
    a.p(RAMP.fire.mid, CX + 7, 13); a.p(RAMP.fire.mid, CX + 8, 14);
    // gold fringe
    for (let i = 0; i < 11; i += 2) a.p(gold.hi, CX + 2 + i, 22);
    // twin horns
    horn(a, CX - 12, 22, -1);
    horn(a, CX - 12, 22, -1);
    a.r(RAMP.bone.mid, CX - 15, 21, 4, 1); a.p(gold.hi, CX - 16, 20);
    a.r(RAMP.bone.mid, CX + 11, 21, 4, 1); a.p(gold.hi, CX + 16, 20);
    // small pennants
    pennant(a, 3, 12, 5, 5, crim, 1);
    a.p(RAMP.fire.mid, 6, 28); a.p(RAMP.fire.light, 28, 28); a.p(gold.hi, 5, 9);
    return;
  }
  if (spec === 'sanctum') {
    // — Sanctum of the first flame: white marble shrine, altar fire ——————
    const mar = RAMP.bone;
    plinth(a, 26);
    masonry(a, mar, CX - 9, 20, BASE, 19);
    // arched flanking niches
    archedWindow(a, CX - 7, 25, 4, 8, RAMP.fire);
    archedWindow(a, CX + 3, 25, 4, 8, RAMP.fire);
    // central open shrine
    doorArch(a, CX - 4, 22, 9, BASE, true);
    a.r(RAMP.ember.dark, CX - 3, 24, 7, BASE - 26);
    a.r(RAMP.ember.mid, CX - 3, 30, 7, 6);
    a.r(RAMP.fire.mid, CX - 2, 31, 5, 5);
    a.r(RAMP.fire.light, CX - 2, 32, 3, 4);
    a.r(RAMP.gold.hi, CX - 1, 34, 3, 2);
    // marble gable
    a.spire(mar, CX, 11, 20, 10);
    a.p(mar.hi, CX, 11);
    goldBand(a, CX - 9, 19, 19);
    // gold flame crest
    a.r(gold.hi, CX, 13, 1, 5);
    a.r(gold.mid, CX - 1, 15, 3, 1);
    a.p(RAMP.fire.mid, CX, 13);
    star4(a, CX, 16, gold);
    // altar fire on top
    flameShape(a, CX, 11, 7, 3);
    flameShape(a, CX - 12, 24, 4, 2);
    flameShape(a, CX + 12, 24, 4, 2);
    for (const sx of [CX - 12, CX + 12]) { a.r(gold.dark, sx - 1, 25, 3, 10); a.r(gold.light, sx - 1, 25, 1, 10); }
    a.p(RAMP.fire.hi, 4, 14); a.p(RAMP.fire.hi, 30, 12); a.p(gold.hi, 7, 8);
    return;
  }
  if (tier === 1) {
    // — Simple drum stand ————————————————————————————————————————————————
    plinth(a, 18);
    a.r(wood.deep, CX - 6, 32, 3, 6); a.r(wood.dark, CX - 6, 32, 1, 6);
    a.r(wood.deep, CX + 4, 32, 3, 6); a.r(wood.dark, CX + 4, 32, 1, 6);
    a.r(wood.dark, CX - 7, 30, 15, 2);
    a.r(wood.mid, CX - 7, 30, 13, 1);
    drum(a, CX, 19, 14, 11);
    // drumsticks
    a.r(wood.light, CX - 4, 15, 4, 1); a.p(wood.hi, CX - 5, 15);
    a.r(wood.light, CX + 2, 15, 4, 1); a.p(wood.hi, CX + 6, 15);
    pennant(a, 3, 20, 4, 4, crim, 1);
    a.r(wood.deep, 3, 22, 1, 12);
    return;
  }
  if (tier === 2) {
    // — Drum platform with a rising war pennant ————————————————————————
    plinth(a, 22);
    masonry(a, RAMP.stone, CX - 7, 31, BASE, 15);
    a.r(wood.deep, CX - 6, 24, 2, 7); a.r(wood.deep, CX + 5, 24, 2, 7);
    a.r(wood.dark, CX - 8, 22, 17, 2);
    a.r(wood.mid, CX - 8, 22, 15, 1);
    drum(a, CX - 1, 12, 13, 10);
    // pole + crimson pennant
    a.r(wood.deep, CX + 8, 6, 2, 28);
    a.r(wood.mid, CX + 8, 6, 1, 28);
    a.p(gold.hi, CX + 8, 5);
    for (let i = 0; i < 6; i++) {
      const len = 6 - (i > 3 ? i - 3 : 0);
      a.r(crim.mid, CX + 10, 7 + i, len, 1);
      a.r(crim.light, CX + 10, 7 + i, 1, 1);
      a.p(crim.deep, CX + 10 + len, 8 + i);
    }
    a.p(gold.hi, CX + 12, 9);
    a.r(gold.dark, CX - 6, 21, 13, 1);
    a.p(gold.hi, CX - 6, 21); a.p(gold.hi, CX + 6, 21);
    return;
  }
  if (tier === 3) {
    // — Banner tower: stone base, brazier, tall flame banner ————————————
    plinth(a, 24);
    masonry(a, RAMP.stone, CX - 8, 26, BASE, 17);
    goldBand(a, CX - 8, 30, 17);
    // brazier
    a.r(RAMP.iron.dark, CX - 5, 22, 11, 3);
    a.r(RAMP.iron.mid, CX - 4, 22, 9, 1);
    a.p(gold.hi, CX - 5, 22); a.p(gold.hi, CX + 5, 22);
    a.r(RAMP.iron.deep, CX - 6, 25, 3, 1);
    a.r(RAMP.iron.deep, CX + 4, 25, 3, 1);
    flameShape(a, CX, 21, 8, 4);
    // mast + banner on the left flank
    a.r(wood.deep, CX - 11, 8, 2, 26);
    a.r(wood.mid, CX - 11, 8, 1, 26);
    a.p(gold.hi, CX - 11, 7);
    banner(a, CX - 15, 10, 10, 15, crim, 'flame');
    // small drum at base
    drum(a, CX + 12, 30, 9, 7);
    a.p(RAMP.fire.hi, 6, 6); a.p(RAMP.fire.mid, 28, 10);
    return;
  }
  // tier 4 — Royal Standard
  plinth(a, 26);
  masonry(a, RAMP.stone, CX - 9, 24, BASE, 19);
  goldBand(a, CX - 9, 27, 19);
  // central arch + doors
  doorArch(a, CX - 3, 30, 7, BASE, true);
  // royal banner flying from the mast
  a.r(wood.deep, CX, 4, 2, 22);
  a.r(wood.mid, CX, 4, 1, 22);
  star4(a, CX, 3, gold);
  a.r(gold.hi, CX, 1, 1, 3);
  banner(a, CX + 2, 6, 11, 16, crim, 'flame');
  a.r(gold.mid, CX + 2, 21, 11, 1);
  // twin side turrets crowned with flame bowls
  for (const s of [-1, 1]) {
    const bx = CX + s * 12;
    masonry(a, RAMP.stone, bx - 2, 22, BASE, 5);
    a.r(RAMP.iron.dark, bx - 3, 21, 7, 2);
    a.r(gold.mid, bx - 3, 21, 7, 1);
    flameShape(a, bx, 20, 5, 2);
    a.r(gold.dark, bx - 3, 32, 7, 1);
  }
  // flanking pennants
  pennant(a, 2, 10, 5, 5, gold, 1);
  pennant(a, 31, 10, 5, 5, gold, -1);
  a.p(RAMP.fire.hi, 7, 27); a.p(RAMP.fire.mid, 28, 29); a.p(gold.hi, 8, 6);
  return;
}

// ================================================================ public =====
export function buildTowerSprite(towerId: TowerId, level: number, spec: string | null): HTMLCanvasElement {
  const a = new Art(W, H);
  const tier = spec ? 5 : level;
  if (towerId === 'archer') archer(a, tier, spec);
  else if (towerId === 'barracks') barracks(a, tier, spec);
  else if (towerId === 'mage') mage(a, tier, spec);
  else if (towerId === 'artillery') artillery(a, tier, spec);
  else if (towerId === 'frost') frost(a, tier, spec);
  else bannerTower(a, tier, spec);
  return a.finish();
}

/** small emblem used by menus */
export function buildEmblem(size = 64): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const x = c.getContext('2d')!;
  x.imageSmoothingEnabled = false;
  const s = size / 16;
  const R = (col: string, a: number, b: number, w: number, h: number) => {
    x.fillStyle = col;
    x.fillRect(a * s, b * s, w * s, h * s);
  };
  R('#140d19', 3, 1, 10, 12);
  R(RAMP.gold.mid, 4, 1, 8, 2);
  R(RAMP.crimson.mid, 4, 3, 8, 7);
  R(RAMP.crimson.light, 4, 3, 8, 1);
  R('#140d19', 4, 10, 8, 1);
  R(RAMP.gold.mid, 5, 10, 2, 2);
  R(RAMP.gold.mid, 9, 10, 2, 2);
  R('#140d19', 6, 11, 4, 2);
  R('#140d19', 7, 12, 2, 2);
  R(RAMP.gold.hi, 7, 4, 2, 4);
  R(RAMP.fire.mid, 6, 6, 4, 2);
  R(RAMP.fire.dark, 6, 8, 4, 1);
  return c;
}
