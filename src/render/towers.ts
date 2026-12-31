// ============================================================================
// Emberguard — defence tower sprites
// 30×38 art pixels (blitted 2× = 60×76). Every one of the 24 forms (4 towers ×
// 4 levels + 2 specialisations each) gets its own silhouette and ornament.
// ============================================================================
import { Art, C, INK, shade } from './art';
import type { TowerId } from '../core/types';

const cx = 15;
const BASE = 32; // top of the shared stone plinth
const {
  steel, steelHi, steelDk, steelDeep, iron, ironHi, ironDk, gold, goldHi, goldDk,
  wood, woodHi, woodDk, woodDeep, leatherDk, crimson, crimsonHi, crimsonDk, purpleHi, purpleDk,
  arcane, arcaneHi, arcaneDk, ember, emberHi, emberHot, fire, stone, stoneHi, stoneDk, stoneDeep,
  white, bone,
} = C;

// ------------------------------------------------------------- primitives ---
function plinth(a: Art, w = 20): void {
  const x0 = cx - Math.floor(w / 2);
  a.r(stoneDeep, x0 - 1, 32, w + 2, 4);
  a.r(stoneDk, x0, 32, w, 3);
  a.r(stone, x0 + 1, 32, w - 2, 2);
  a.r(stoneHi, x0 + 2, 32, w - 4, 1);
  a.r(stoneDeep, x0 + 1, 35, w - 2, 1);
  a.r(stoneHi, x0 + 2, 33, 2, 1);
  a.r(stoneHi, x0 + w - 4, 33, 2, 1);
}

function masonry(a: Art, x0: number, top: number, bot: number, w: number, col = stone, hi = stoneHi, lo = stoneDk, deep = stoneDeep): void {
  a.r(lo, x0, top, w, bot - top);
  a.r(col, x0 + 1, top, w - 2, bot - top);
  a.r(hi, x0 + 1, top, 2, bot - top);
  a.r(lo, x0 + w - 3, top + 1, 2, bot - top - 1);
  a.r(deep, x0 + w - 2, top, 1, bot - top);
  for (let y = top + 2; y < bot; y += 4) {
    a.r(lo, x0 + 2, y, w - 4, 1);
    const off = (((y - top) / 4) | 0) % 2 === 0 ? 3 : 5;
    for (let xx = x0 + off; xx < x0 + w - 2; xx += 5) {
      a.r(deep, xx, y - 3, 1, 3);
      if ((xx + y) % 3 === 0) a.p(hi, xx + 1, y - 2);
    }
  }
}

function woodPost(a: Art, top: number, bot: number, w: number, dark = false): void {
  const x0 = cx - (w >> 1);
  const col = dark ? '#6e4a2c' : wood;
  const hi = dark ? '#9a7044' : woodHi;
  a.r(woodDk, x0, top, w, bot - top);
  a.r(col, x0 + 1, top, w - 2, bot - top);
  a.r(hi, x0 + 1, top, Math.max(1, w >> 2), bot - top);
  a.r(woodDeep, x0 + w - 2, top, 1, bot - top);
  for (let y = top + 4; y < bot - 1; y += 5) {
    a.r(woodDeep, x0 + 1, y, w - 2, 1);
    a.r(hi, x0 + 1, y + 1, w - 2, 1);
  }
  a.p(goldDk, x0 + 2, top + 2);
  a.p(goldDk, x0 + w - 3, top + 2);
}

function deck(a: Art, y: number, halfW: number, col = wood, hi = woodHi, lo = woodDk): void {
  a.r(lo, cx - halfW, y, halfW * 2 + 1, 3);
  a.r(col, cx - halfW + 1, y, halfW * 2 - 1, 2);
  a.r(hi, cx - halfW + 1, y, halfW * 2 - 1, 1);
  a.r(woodDeep, cx - halfW, y + 3, halfW * 2 + 1, 1);
  for (const dx of [-halfW + 2, 0, halfW - 2]) {
    a.r(lo, cx + dx, y - 3, 1, 3);
    a.p(hi, cx + dx, y - 3);
  }
}

function roofCone(a: Art, apexY: number, baseY: number, halfW: number, col: string, hi: string, lo: string): void {
  const h = baseY - apexY;
  for (let i = 0; i <= h; i++) {
    const hw = Math.max(1, Math.round((i / h) * halfW));
    a.r(col, cx - hw, apexY + i, hw * 2 + 1, 1);
    if (i % 3 === 1) a.r(lo, cx - hw + 2, apexY + i, Math.max(1, hw * 2 - 3), 1);
    a.r(hi, cx - hw, apexY + i, Math.max(1, hw >> 1), 1);
    a.r(lo, cx + hw - Math.max(1, hw >> 2), apexY + i, Math.max(1, hw >> 2), 1);
  }
  a.r(lo, cx - halfW - 1, baseY, halfW * 2 + 3, 2);
  a.r(col, cx - halfW, baseY, halfW * 2 + 1, 1);
  a.r(hi, cx - halfW, baseY, halfW, 1);
}

function gable(a: Art, y: number, halfW: number, h: number, col: string, hi: string, lo: string): void {
  for (let i = 0; i < h; i++) {
    const hw = halfW - Math.round((i / h) * (halfW - 1));
    a.r(col, cx - hw, y - i, hw * 2 + 1, 1);
    a.r(hi, cx - hw, y - i, Math.max(1, hw >> 1), 1);
    a.r(lo, cx + hw - 1, y - i, 2, 1);
    if (i % 2 === 0) a.r(lo, cx - hw + 2, y - i, 1, 1);
  }
  a.r(lo, cx - halfW - 1, y, halfW * 2 + 3, 2);
  a.r(col, cx - halfW, y, halfW * 2 + 1, 1);
}

function crenels(a: Art, y: number, halfW: number, n: number, col = stone, hi = stoneHi, lo = stoneDk): void {
  a.r(lo, cx - halfW - 1, y, halfW * 2 + 3, 2);
  a.r(col, cx - halfW, y, halfW * 2 + 1, 1);
  const span = halfW * 2 + 1;
  const mw = Math.max(2, Math.floor((span - (n - 1)) / n));
  for (let i = 0; i < n; i++) {
    const x = cx - halfW + i * (mw + 1);
    a.r(lo, x - 1, y - 4, mw + 2, 5);
    a.r(col, x, y - 4, mw, 4);
    a.r(hi, x, y - 4, mw, 1);
    a.r(lo, x + mw - 1, y - 3, 1, 3);
  }
}

function pennant(a: Art, px: number, top: number, w: number, h: number, col: string, hi: string, dir = 1): void {
  a.r(woodDeep, px, top, 1, h + 6);
  a.p(goldHi, px, top - 1);
  for (let i = 0; i < h; i++) {
    const len = Math.max(1, w - (i % 3 === 2 ? 1 : 0) - (i >= h - 2 ? 1 : 0));
    a.r(col, dir > 0 ? px + 1 : px - len, top + i, len, 1);
    if (i === 0 || i === 3) a.r(hi, dir > 0 ? px + 1 : px - len, top + i, len, 1);
  }
}

function bannerHang(a: Art, px: number, top: number, w: number, h: number, col: string, hi: string, lo: string, emblem: 'flame' | 'sword' | 'cross' | 'eye' = 'flame'): void {
  // crossbar
  a.r(woodDeep, px - 1, top - 1, w + 3, 1);
  a.p(goldHi, px - 2, top - 1);
  a.p(goldHi, px + w + 2, top - 1);
  a.r(lo, px, top, w, h);
  a.r(col, px + 1, top, w - 2, h - 2);
  a.r(hi, px + 1, top, 1, h - 2);
  // swallow tail
  const mx = px + Math.floor(w / 2);
  a.r(lo, px, top + h - 1, 2, 2);
  a.r(lo, px + w - 2, top + h - 1, 2, 2);
  a.r(lo, mx - 1, top + h - 1, 2, 1);
  a.r(C.ink, mx - 1, top + h, 2, 1);
  // gold trim
  a.r(gold, px + 1, top + h - 3, w - 2, 1);
  const ey = top + Math.floor(h / 2) - 1;
  if (emblem === 'flame') {
    a.p(goldHi, mx, ey - 2); a.r(goldHi, mx - 1, ey - 1, 3, 2); a.r(ember, mx - 1, ey + 1, 3, 2); a.p(fire, mx, ey + 3); a.p(fire, mx - 2, ey + 1); a.p(fire, mx + 2, ey + 1);
  } else if (emblem === 'sword') {
    a.r(goldHi, mx, ey - 3, 1, 6); a.r(gold, mx - 2, ey + 1, 5, 1); a.p(goldHi, mx, ey + 2);
  } else if (emblem === 'cross') {
    a.r(goldHi, mx, ey - 3, 2, 6); a.r(goldHi, mx - 2, ey - 1, 6, 2);
  } else {
    a.r(goldHi, mx - 2, ey - 1, 5, 2); a.r(goldHi, mx - 1, ey - 2, 3, 4); a.p(crimson, mx, ey); a.p(arcaneHi, mx - 1, ey - 1);
  }
}

function orb(a: Art, x: number, y: number, r: number, col: string, hi: string, lo: string): void {
  a.circ(lo, x, y, r + 1);
  a.circ(col, x, y, r);
  a.circ(hi, x - 1, y - 1, Math.max(1, r - 2));
  a.p(white, x - 1, y - 1);
}

function torch(a: Art, x: number, y: number): void {
  a.r(ironDk, x, y, 1, 4);
  a.r(iron, x - 1, y, 3, 1);
  a.p(ember, x, y - 1); a.p(emberHi, x, y - 2); a.p(fire, x - 1, y - 1); a.p(fire, x + 1, y - 1); a.p(emberHot, x, y - 1);
}

function slit(a: Art, x: number, y: number, h = 4, glow: string | null = null): void {
  a.r(INK, x - 1, y, 3, h);
  a.r(woodDeep, x, y, 1, h);
  if (glow) a.r(glow, x, y + 1, 1, h - 2);
}

function star(a: Art, x: number, y: number, col: string, hi: string): void {
  a.p(col, x, y); a.r(col, x - 1, y, 3, 1); a.r(col, x, y - 1, 1, 3); a.p(hi, x, y); a.p(hi, x - 2, y); a.p(hi, x + 2, y); a.p(hi, x, y - 2); a.p(hi, x, y + 2);
}

// ================================================================ archer ====
function archer(a: Art, tier: number, spec: string | null): void {
  const green = '#3f8f58', greenHi = '#7cc47c', greenLo = '#1f4f36';
  if (spec === 'crossbow') {
    // stone bastion + siege ballista
    masonry(a, cx - 9, 21, BASE, 18);
    crenels(a, 20, 9, 4, stone, stoneHi, stoneDk);
    // iron-banded timber stock
    a.r(woodDk, 4, 15, 20, 3); a.r(wood, 5, 15, 18, 2); a.r(woodHi, 5, 15, 12, 1);
    a.r(ironDk, 9, 14, 2, 5); a.r(ironDk, 18, 14, 2, 5); a.r(ironHi, 9, 14, 1, 1); a.r(ironHi, 18, 14, 1, 1);
    // curved steel bow limbs
    a.ln(steelDk, 6, 8, 4, 12, 2); a.ln(steelDk, 4, 12, 6, 16, 2); a.ln(steel, 5, 9, 4, 12, 1);
    a.ln(steelDk, 21, 7, 24, 12, 2); a.ln(steelDk, 24, 12, 21, 17, 2); a.ln(steelHi, 22, 8, 24, 12, 1); a.ln(steelHi, 24, 12, 22, 16, 1);
    // bowstring + loaded bolt
    a.ln(bone, 5, 9, 7, 13, 1); a.ln(bone, 7, 13, 5, 16, 1); a.ln(bone, 22, 8, 20, 13, 1); a.ln(bone, 20, 13, 22, 16, 1);
    a.r(woodHi, 13, 13, 11, 1); a.p(steelHi, 25, 13); a.p(steel, 24, 12); a.p(steel, 24, 14); a.r(steel, 27, 13, 2, 1); a.p(steelHi, 28, 13);
    // windlass wheel
    a.circ(woodDk, 10, 19, 2.4); a.circ(wood, 10, 19, 1.4); a.p(gold, 10, 19);
    pennant(a, 26, 22, 3, 5, crimson, crimsonHi, 1);
    torch(a, 5, 28);
    return;
  }
  if (spec === 'ranger') {
    // elven ivory spire with green curved roof, star & longbow
    masonry(a, cx - 5, 15, BASE, 10, '#d9d3bd', '#fbf8ea', '#a39c84', '#6e6856');
    a.r(woodDk, cx - 7, 17, 15, 2); a.r('#4f8f5a', cx - 6, 17, 13, 1); a.r('#8fd08a', cx - 6, 17, 6, 1);
    // slim arches
    slit(a, cx - 2, 22, 5, arcane); slit(a, cx + 3, 22, 5, arcane);
    // curved elven roof
    for (let i = 0; i < 9; i++) {
      const hw = Math.max(1, 7 - Math.round((i / 8) * 6) + (i > 6 ? 1 : 0));
      a.r('#255a3e', cx - hw, 14 - i, hw * 2 + 1, 1);
      a.r('#3f8f58', cx - hw + 1, 14 - i, Math.max(1, hw * 2 - 1), 1);
      a.r(greenHi, cx - hw + 1, 14 - i, Math.max(1, hw - 1), 1);
    }
    // finial star + floating leaf
    star(a, cx, 2, goldHi, white);
    a.ln('#d8b060', 21, 10, 23, 22, 1); a.ln('#f2d488', 22, 9, 23, 22, 1); a.ln(bone, 21, 10, 22, 14, 1); a.ln(bone, 22, 14, 23, 22, 1);
    a.r(woodDk, 21, 14, 2, 3); a.p('#8fd08a', 20, 6); a.p('#b8f0a0', 19, 5);
    bannerHang(a, 3, 9, 6, 11, '#2f7a52', '#8fd08a', '#1c4a32', 'cross');
    return;
  }
  const top = tier === 1 ? 18 : tier === 2 ? 15 : tier === 3 ? 13 : 10;
  if (tier <= 2) woodPost(a, top, BASE, tier === 1 ? 9 : 11, false);
  else masonry(a, cx - (tier === 3 ? 6 : 7), top, BASE, tier === 3 ? 13 : 15);
  if (tier === 3) {
    // timber hoarding under the battlements
    a.r(woodDk, cx - 8, top + 3, 17, 4); a.r(wood, cx - 7, top + 3, 15, 2); a.r(woodHi, cx - 7, top + 3, 15, 1);
    a.p(woodDeep, cx - 4, top + 5); a.p(woodDeep, cx, top + 5); a.p(woodDeep, cx + 4, top + 5);
  }
  if (tier >= 3) slit(a, cx - 2, top + 10, 5, goldHi);
  if (tier === 2) slit(a, cx - 2, top + 8, 4, null);
  deck(a, top - 1, tier === 1 ? 8 : tier === 2 ? 9 : 10);
  // crossbow / bow silhouette on the deck
  a.r(woodDk, cx - 6, top - 4, 9, 1); a.r(woodHi, cx - 5, top - 4, 6, 1); a.p(steelHi, cx + 4, top - 4); a.ln(woodDk, cx - 6, top - 6, cx - 6, top - 2, 1);
  // roof
  const apex = top - (tier === 1 ? 10 : tier === 2 ? 11 : tier === 3 ? 12 : 13);
  const halfW = tier === 1 ? 7 : tier === 2 ? 9 : tier === 3 ? 10 : 11;
  roofCone(a, apex, top - 3, halfW, green, greenHi, greenLo);
  // eave emblem + finial
  a.r(gold, cx - halfW + 2, top - 3, halfW * 2 - 3, 1);
  if (tier >= 2) {
    a.r(goldHi, cx, apex - 3, 2, 4); a.r(gold, cx - 2, apex - 1, 6, 1); a.p(goldHi, cx, apex - 4);
  } else {
    a.r(woodDk, cx, apex - 4, 1, 5); pennant(a, cx, apex - 4, 4, 4, crimson, crimsonHi, 1);
  }
  if (tier >= 3) {
    // quiver & side pennants
    a.r(leatherDk, cx - halfW - 2, top - 4, 2, 5); a.p(steelHi, cx - halfW - 2, top - 5); a.p(steelHi, cx - halfW - 1, top - 6);
    bannerHang(a, cx - halfW - 4, top - 1, 4, 7, crimson, crimsonHi, crimsonDk, 'sword');
  }
  if (tier >= 4) {
    // twin golden-trimmed side turrets
    for (const dx of [-9, 9]) {
      masonry(a, cx + dx - 2, top + 4, BASE, 5);
      roofCone2(a, cx + dx, top - 1, top + 4, 3, green, greenHi, greenLo);
      a.r(gold, cx + dx - 2, top + 4, 5, 1);
    }
    a.r(gold, cx - 10, BASE - 2, 21, 1);
    bannerHang(a, cx + halfW - 1, top - 2, 5, 9, crimson, crimsonHi, crimsonDk, 'flame');
    // balcony arrow slits
    slit(a, cx - 4, top + 11, 4, goldHi); slit(a, cx + 2, top + 11, 4, goldHi);
  }
}

/** small cone roof centred at a custom x (used by side turrets) */
function roofCone2(a: Art, x: number, apexY: number, baseY: number, halfW: number, col: string, hi: string, lo: string): void {
  const h = baseY - apexY;
  for (let i = 0; i <= h; i++) {
    const hw = Math.max(1, Math.round((i / h) * halfW));
    a.r(col, x - hw, apexY + i, hw * 2 + 1, 1);
    a.r(hi, x - hw, apexY + i, Math.max(1, hw >> 1), 1);
    a.r(lo, x + hw - 1, apexY + i, 2, 1);
  }
  a.r(lo, x - halfW - 1, baseY, halfW * 2 + 3, 2);
  a.r(col, x - halfW, baseY, halfW * 2 + 1, 1);
}

// =============================================================== barracks ====
function barracks(a: Art, tier: number, spec: string | null): void {
  const red = '#b83a34', redHi = '#ef6a58', redLo = '#6e1f24';
  if (spec === 'templar') {
    // white marble chapel-fort with golden cross and blue glass
    masonry(a, cx - 8, 17, BASE, 16, '#e6dfc9', '#fffdf2', '#b3a98e', '#7a715c');
    // arched windows
    for (const dx of [-4, 4]) {
      a.r(INK, cx + dx - 2, 20, 5, 8); a.r('#1e3a5a', cx + dx - 1, 21, 3, 6); a.r(arcane, cx + dx, 22, 1, 4); a.p(arcaneHi, cx + dx, 22);
    }
    // door
    a.r(INK, cx - 3, 26, 7, 6); a.r('#5a3a1e', cx - 2, 27, 5, 5); a.r(gold, cx - 2, 27, 5, 1); a.p(goldHi, cx, 29);
    // gable + gold cross
    gable(a, 17, 9, 5, '#efe8d2', '#ffffff', '#b3a98e');
    a.r(gold, cx, 5, 2, 9); a.r(goldHi, cx, 5, 1, 8); a.r(gold, cx - 3, 8, 8, 2); a.r(goldHi, cx - 2, 8, 4, 1); a.p(goldHi, cx, 3);
    // rose window
    a.circ(gold, cx, 13, 2); a.circ('#3a6a9a', cx, 13, 1); a.p(arcaneHi, cx, 13);
    // corner pinnacles + banners + braziers
    for (const dx of [-9, 9]) {
      a.r('#d9d1b8', cx + dx - 1, 10, 3, 22); a.r('#fffdf2', cx + dx - 1, 10, 1, 22); a.r('#9a9076', cx + dx + 1, 10, 1, 22);
      a.p(goldHi, cx + dx, 8); a.r(gold, cx + dx - 1, 9, 3, 1);
    }
    bannerHang(a, 3, 12, 5, 11, '#f4eeda', '#ffffff', '#c9c0a6', 'cross');
    bannerHang(a, 22, 12, 5, 11, '#f4eeda', '#ffffff', '#c9c0a6', 'cross');
    torch(a, 10, 27); torch(a, 20, 27);
    return;
  }
  if (spec === 'berserker') {
    // dark war pavilion with crossed giant axes, horns & war drums
    for (let i = 0; i < 13; i++) {
      const hw = 4 + Math.round(i * 0.66);
      a.r('#4a1418', cx - hw, 18 + i, hw * 2 + 1, 1);
      a.r('#8a2a28', cx - hw + 1, 18 + i, Math.max(1, hw * 2 - 1), 1);
      a.r('#c24a38', cx - hw + 1, 18 + i, Math.max(1, hw >> 1), 1);
      if (i % 3 === 1) a.r('#4a1418', cx - hw + 2, 18 + i, Math.max(1, hw * 2 - 3), 1);
    }
    a.r(woodDeep, cx - 11, 30, 23, 2); a.r('#5a1c1c', cx - 10, 30, 21, 1);
    // entrance
    a.r(INK, cx - 4, 25, 8, 7); a.r('#170c12', cx - 3, 26, 6, 6); a.r('#c24a38', cx - 4, 25, 8, 1); a.p(emberHi, cx - 2, 29); a.p(emberHi, cx + 2, 29);
    // crossed axes silhouettes above the entrance
    a.ln(steel, cx - 9, 11, cx + 7, 23, 2); a.ln(steelHi, cx - 8, 11, cx + 7, 22, 1);
    a.ln(steel, cx + 9, 11, cx - 7, 23, 2); a.ln(steelHi, cx + 8, 11, cx - 7, 22, 1);
    // axe heads
    a.ell(steelHi, cx - 10, 11, 3, 2); a.r(steelDk, cx - 12, 12, 2, 2); a.ell(steelHi, cx + 10, 11, 3, 2); a.r(steelDk, cx + 11, 12, 2, 2);
    // horned skull atop
    a.ell(bone, cx, 12, 3.2, 3); a.r(INK, cx - 2, 12, 1, 1); a.r(INK, cx + 2, 12, 1, 1);
    a.ln(bone, cx - 3, 10, cx - 6, 7); a.ln(bone, cx + 3, 10, cx + 6, 7);
    // side spikes
    a.ln(woodDk, cx - 12, 26, cx - 14, 22); a.p(steelHi, cx - 14, 21); a.ln(woodDk, cx + 12, 26, cx + 14, 22); a.p(steelHi, cx + 14, 21);
    // gong drum
    a.circ(woodDk, cx, 22, 3); a.circ(red, cx, 22, 2); a.p(em, cx, 22);
    return;
  }
  const top = tier === 1 ? 15 : tier === 2 ? 13 : tier === 3 ? 12 : 9;
  if (tier === 1) {
    // Raised war tent on a timber deck
    deck(a, BASE - 1, 10);
    for (let i = 0; i < 12; i++) {
      const hw = 2 + Math.round(i * 0.78);
      a.r(redLo, cx - hw, 20 + i, hw * 2 + 1, 1);
      a.r(red, cx - hw + 1, 20 + i, Math.max(1, hw * 2 - 1), 1);
      a.r(redHi, cx - hw + 1, 20 + i, Math.max(1, hw >> 1), 1);
      if (i % 3 === 1) a.r(redLo, cx - hw + 2, 20 + i, Math.max(1, hw * 2 - 4), 1);
    }
    a.r(gold, cx - 10, 31, 21, 1);
    // door flap + spear rack + pennant
    a.r(INK, cx - 3, 25, 6, 7); a.r('#2a1216', cx - 2, 26, 4, 6); a.r(goldHi, cx, 25, 1, 7);
    a.r(woodDk, 6, 19, 1, 12); a.p(steelHi, 6, 17); a.p(steel, 7, 18);
    pennant(a, cx, 8, 5, 5, crimson, crimsonHi, 1);
    a.r(goldHi, cx, 12, 2, 2);
    return;
  }
  // stone keep
  const w = tier === 2 ? 15 : tier === 3 ? 17 : 19;
  masonry(a, cx - (w >> 1), top, BASE, w);
  crenels(a, top, w >> 1, tier === 2 ? 4 : tier === 3 ? 4 : 5);
  // gate with warm light + portcullis lines
  a.r(INK, cx - 4, BASE - 9, 9, 9); a.r('#3a2214', cx - 3, BASE - 8, 7, 8); a.r('#e08a2e', cx - 2, BASE - 5, 5, 5); a.r('#ffd76a', cx - 1, BASE - 3, 3, 3);
  for (let yy = BASE - 8; yy < BASE; yy += 2) a.r(ironDk, cx - 3, yy, 7, 1);
  a.r(gold, cx - 4, BASE - 10, 9, 2); a.r(goldHi, cx - 4, BASE - 10, 9, 1); a.p(goldHi, cx, BASE - 9);
  // banners, torches
  bannerHang(a, cx - (w >> 1) + 1, top + 3, 5, 10, red, redHi, redLo, 'flame');
  bannerHang(a, cx + (w >> 1) - 6, top + 3, 5, 10, red, redHi, redLo, 'flame');
  torch(a, cx - 7, BASE - 12); torch(a, cx + 7, BASE - 12);
  if (tier >= 3) {
    // central tall turret + corner towers
    masonry(a, cx - 4, top - 8, top + 2, 9);
    crenels(a, top - 8, 4, 2);
    slit(a, cx - 2, top - 4, 4, goldHi);
    roofCone(a, top - 17, top - 9, 5, red, redHi, redLo);
    pennant(a, cx, top - 22, 5, 5, crimson, crimsonHi, 1);
  }
  if (tier >= 4) {
    for (const dx of [-9, 9]) {
      masonry(a, cx + dx - 3, top + 2, BASE, 7);
      crenels(a, top + 2, 3, 2);
      roofCone2(a, cx + dx, top - 6, top + 1, 4, red, redHi, redLo);
      a.p(goldHi, cx + dx, top - 8);
      slit(a, cx + dx, top + 8, 4, goldHi);
    }
    a.r(gold, cx - 9, BASE - 3, 19, 1); a.r(gold, cx - 9, top + 5, 19, 1);
    bannerHang(a, cx - 3, top + 11, 6, 8, crimson, crimsonHi, crimsonDk, 'sword');
  }
  if (tier === 2) {
    // palisade skirt
    for (const dx of [-9, 9]) { a.r(woodDk, cx + dx - 1, BASE - 4, 3, 4); a.r(wood, cx + dx, BASE - 4, 1, 4); a.p(woodHi, cx + dx, BASE - 5); }
  }
}
const em = emberHi;

// ================================================================== mage ====
function mage(a: Art, tier: number, spec: string | null): void {
  const violet = '#6a4fc0', violetHi = '#a892f2', violetLo = '#37287a';
  if (spec === 'arcane') {
    // floating obsidian obelisk with rune seams & orbiting shards
    plinth(a, 18);
    a.ell('#2a1e4a', cx, 30, 8, 2);
    a.ell(purpleDk, cx, 29, 6, 1.6);
    // obelisk body (tall crystal-cut monolith)
    for (let i = 0; i < 20; i++) {
      const t = i / 19;
      const hw = Math.round(2 + Math.sin(Math.PI * Math.min(1, t * 1.2)) * 2.6);
      const y = 9 + i;
      a.r(violetLo, cx - hw, y, hw * 2 + 1, 1);
      a.r(violet, cx - hw + 1, y, Math.max(1, hw * 2 - 1), 1);
      a.r('#8f7ae6', cx - hw + 1, y, Math.max(1, hw >> 1), 1);
      a.r(violetLo, cx + hw - 1, y, 1, 1);
    }
    // rune seams
    a.r(arcane, cx, 11, 1, 15); a.r(arcaneHi, cx, 12, 1, 4); a.r(arcane, cx - 2, 16, 2, 1); a.r(arcane, cx + 1, 19, 2, 1); a.r(arcane, cx - 1, 23, 1, 2);
    // apex crystal + floating shards + orbit ring
    a.r(arcaneDk, cx - 2, 4, 5, 6); a.r(arcane, cx - 1, 5, 3, 4); a.r(arcaneHi, cx, 5, 1, 2); a.p(white, cx, 6);
    for (const [dx, dy] of [[-8, 12], [8, 10], [-7, 22], [8, 21]]) { a.r(arcaneDk, cx + dx - 1, dy, 3, 2); a.r(arcaneHi, cx + dx, dy, 1, 1); }
    a.r(purpleHi, cx - 9, 17, 2, 1); a.r(purpleHi, cx + 8, 16, 2, 1);
    bannerHang(a, 2, 12, 5, 10, violet, violetHi, violetLo, 'eye');
    return;
  }
  const top = tier === 1 ? 16 : tier === 2 ? 14 : tier === 3 ? 12 : 10;
  const stoneA = spec === 'pyromancer' ? '#b5745f' : '#a094c4';
  const stoneB = spec === 'pyromancer' ? '#e2a288' : '#cdc2ea';
  const stoneC = spec === 'pyromancer' ? '#7a4a3e' : '#6e6398';
  masonry(a, cx - (tier >= 3 ? 6 : 5), top, BASE, tier >= 3 ? 13 : 11, stoneA, stoneB, stoneC, shade(stoneC, 0.62));
  // glowing arched window
  slit(a, cx - 2, top + 7, 6, arcane);
  if (tier >= 2) slit(a, cx - 2, top + 15, 4, arcane);
  // buttresses for tier 3+
  if (tier >= 3) {
    for (const dx of [-8, 8]) { a.r(stoneC, cx + dx - 1, top + 4, 3, BASE - top - 4); a.r(stoneA, cx + dx - 1, top + 4, 1, BASE - top - 4); a.p(stoneB, cx + dx, top + 3); }
  }
  // crenellated crown
  crenels(a, top, tier >= 3 ? 7 : 6, 3, stoneA, stoneB, stoneC);
  if (tier === 1) {
    // simple pointed cap
    roofCone(a, top - 10, top - 1, 7, violet, violetHi, violetLo);
    orb(a, cx, top - 14, 3, arcane, arcaneHi, arcaneDk);
  } else {
    // pointed wizard roof with crystal hovering above
    roofCone(a, top - (tier >= 4 ? 13 : 11), top - 1, tier >= 4 ? 9 : 8, violet, violetHi, violetLo);
    const oy = top - (tier >= 4 ? 20 : 17);
    orb(a, cx, oy, tier >= 4 ? 3.4 : 2.6, arcane, arcaneHi, arcaneDk);
    // orbiting ring/shard
    a.r(arcane, cx - 6, oy - 1, 2, 1); a.r(arcane, cx + 5, oy + 1, 2, 1); a.p(arcaneHi, cx - 7, oy);
    if (tier >= 3) { a.r(purpleHi, cx - 8, oy + 4, 1, 2); a.r(purpleHi, cx + 7, oy - 4, 1, 2); }
    a.p(goldHi, cx, oy - 5);
  }
  // side floating crystals / banner
  if (tier >= 3) {
    bannerHang(a, cx - 11, top + 6, 4, 9, violet, violetHi, violetLo, 'eye');
    bannerHang(a, cx + 8, top + 6, 4, 9, violet, violetHi, violetLo, 'eye');
  }
  if (tier >= 4) {
    // golden bands + crown ring
    a.r(gold, cx - 7, top + 3, 15, 1); a.r(gold, cx - 8, BASE - 2, 17, 1); a.r(goldHi, cx - 3, top - 1, 7, 1);
    orb(a, cx - 10, top - 2, 2, arcane, arcaneHi, arcaneDk); orb(a, cx + 10, top - 2, 2, arcane, arcaneHi, arcaneDk);
  }
  if (spec === 'pyromancer') {
    // burning crown of brazier flames + ember cracks
    const by = top - 1;
    a.r(ironDk, cx - 6, by - 2, 13, 2); a.r(iron, cx - 5, by - 2, 11, 1); a.r(gold, cx - 6, by - 1, 13, 1);
    for (const [dx, h] of [[-5, 6], [-1, 9], [3, 7], [6, 5]] as [number, number][]) {
      a.r(fire, cx + dx - 2, by - 1 - h, 4, h); a.r(ember, cx + dx - 1, by - h, 3, h - 1); a.r(emberHi, cx + dx - 1, by - h, 1, Math.max(2, h - 3));
      a.p(emberHot, cx + dx, by - h - 1); a.p(fire, cx + dx + 1, by - h - 2);
    }
    a.r(ember, cx - 4, top + 13, 1, 3); a.r(ember, cx + 3, top + 16, 1, 2); a.r(emberHi, cx - 4, top + 14, 1, 1);
    a.r(gold, cx - 6, BASE - 2, 13, 1);
  }
}

// ============================================================== artillery ====
function artillery(a: Art, tier: number, spec: string | null): void {
  if (spec === 'dragon') {
    // dragon-maw cannon on a stone bastion
    masonry(a, cx - 9, 22, BASE, 18, '#8a7a6a', '#c9b498', '#5a4c40', '#382e26');
    crenels(a, 21, 9, 4, '#8a7a6a', '#c9b498', '#5a4c40');
    // forged body: deep red with gold bands, angled up-right
    for (let i = 0; i < 14; i++) {
      const x = 5 + i;
      const y = 15 - Math.round(i * 0.42);
      a.r('#5a1c1c', x, y - 3, 1, 8);
      a.r('#b83a2e', x, y - 2, 1, 6);
      a.r('#ef6a52', x, y - 2, 1, 1);
    }
    a.r(gold, 8, 12, 2, 7); a.r(goldHi, 8, 12, 1, 6); a.r(gold, 13, 10, 2, 5); a.r(goldHi, 13, 10, 1, 4);
    // dragon head muzzle with horns, jaw & glowing eye
    a.r('#8a2a24', 18, 7, 7, 7); a.r('#c24a34', 19, 8, 5, 4); a.r('#ef6a52', 19, 8, 4, 1);
    a.r('#5a1c1c', 22, 10, 4, 3); a.r(INK, 24, 11, 2, 2); a.r(emberHi, 25, 12, 1, 1); a.r(emberHot, 23, 10, 1, 1);
    a.ln(goldHi, 19, 6, 16, 2); a.ln(gold, 20, 6, 18, 3); a.ln(goldHi, 24, 5, 27, 2); a.p(goldHi, 27, 1);
    a.p('#ffe45a', 21, 9); a.p(INK, 21, 9);
    // teeth
    a.p(white, 24, 12); a.p(white, 26, 11);
    // wing fins
    a.r('#5a1c1c', 2, 9, 4, 7); a.r('#b83a2e', 3, 10, 2, 4); a.ln('#ef6a52', 2, 9, 5, 12);
    // wheels: wooden carriage
    a.circ(woodDk, 11, 26, 4); a.circ(wood, 11, 26, 3); a.circ(woodHi, 11, 26, 1); a.r(iron, 10, 26, 3, 1); a.r(iron, 11, 25, 1, 3);
    a.circ(woodDk, 22, 26, 4); a.circ(wood, 22, 26, 3); a.circ(woodHi, 22, 26, 1);
    a.r(gold, cx - 9, BASE - 2, 19, 1);
    bannerHang(a, 2, 14, 5, 9, crimson, crimsonHi, crimsonDk, 'flame');
    return;
  }
  if (spec === 'quake') {
    // squat iron mortar on a heavy timber & stone bed
    masonry(a, cx - 10, 26, BASE, 20, '#8a7a6a', '#c9b498', '#5a4c40', '#382e26');
    a.r(woodDk, cx - 11, 24, 23, 3); a.r(wood, cx - 10, 24, 21, 2); a.r(woodHi, cx - 10, 24, 21, 1);
    a.r(ironDk, cx - 9, 23, 2, 3); a.r(ironDk, cx + 8, 23, 2, 3);
    // tilted mortar tube
    for (let i = 0; i < 13; i++) {
      const hw = 6 - Math.round(Math.abs(i - 6) * 0.35);
      const x0 = cx - hw + Math.round(i * 0.25);
      const y = 11 + i;
      a.r(ironDk, x0, y, hw * 2 + 1, 1);
      a.r(iron, x0 + 1, y, Math.max(1, hw * 2 - 1), 1);
      a.r(ironHi, x0 + 1, y, Math.max(1, hw >> 1), 1);
    }
    // flared muzzle
    a.r(ironDk, cx - 7, 9, 15, 3); a.r(iron, cx - 6, 9, 13, 2); a.r(ironHi, cx - 6, 9, 5, 1); a.r(INK, cx - 4, 9, 9, 2); a.r(ember, cx - 2, 10, 4, 1); a.p(emberHot, cx, 10);
    // iron bands & rivets
    a.r(ironDk, cx - 7, 15, 15, 2); a.r(goldDk, cx - 6, 15, 13, 1); a.p(goldHi, cx - 5, 15); a.p(goldHi, cx + 4, 15);
    a.r(ironDk, cx - 7, 20, 15, 2); a.r(goldDk, cx - 6, 20, 13, 1);
    // powder kegs & shells
    a.r(woodDk, 5, 28, 5, 4); a.r(wood, 6, 28, 3, 3); a.r(iron, 5, 29, 5, 1);
    a.circ(ironDk, 23, 30, 2); a.circ(iron, 23, 30, 1); a.p(ember, 23, 29);
    a.r(ember, cx - 1, 26, 2, 2); a.p(emberHi, cx, 26);
    return;
  }
  const top = tier === 1 ? 19 : tier === 2 ? 17 : tier === 3 ? 15 : 12;
  if (tier === 1) {
    deck(a, BASE - 2, 10, wood, woodHi, woodDk);
    woodPost(a, top, BASE - 3, 8, true);
  } else {
    masonry(a, cx - (tier >= 4 ? 8 : 7), top + 2, BASE, tier >= 4 ? 17 : 15, '#9a8a76', '#d2bfa0', '#655848', '#3e342a');
    crenels(a, top + 1, tier >= 4 ? 8 : 7, 4, '#9a8a76', '#d2bfa0', '#655848');
    a.r(woodDk, cx - 9, top, 19, 3); a.r(wood, cx - 8, top, 17, 2); a.r(woodHi, cx - 8, top, 17, 1);
  }
  // cannon barrel pointing up-right, growing with tier
  const len = tier === 1 ? 9 : tier === 2 ? 11 : tier === 3 ? 13 : 14;
  const th = tier >= 4 ? 7 : 6;
  const bx = tier === 1 ? 8 : 5;
  const by = tier === 1 ? top - 5 : top - 9;
  for (let i = 0; i < len; i++) {
    const yy = by - Math.round(i * 0.42);
    a.r(steelDeep, bx + i, yy - 1, 1, th + 2);
    a.r(steelDk, bx + i, yy, 1, th);
    a.r(steel, bx + i, yy + 1, 1, th - 2);
    a.r(steelHi, bx + i, yy + 1, 1, 1);
    if (i === Math.floor(len * 0.35) || i === Math.floor(len * 0.7)) { a.r(gold, bx + i, yy - 1, 1, th + 2); a.r(goldHi, bx + i, yy, 1, 1); }
  }
  // muzzle ring + bore
  const mx = bx + len;
  const my = by - Math.round((len - 1) * 0.42);
  a.r(steelDeep, mx, my - 2, 3, th + 4); a.r(steel, mx, my - 1, 2, th + 2); a.r(steelHi, mx, my - 1, 2, 1); a.r(INK, mx + 1, my + 1, 2, th - 2); a.r(emberHi, mx + 1, my + 2, 1, 1);
  // carriage wheels
  const wy = tier === 1 ? top + 3 : top - 1;
  for (const dx of [-4, 4]) {
    a.circ(steelDeep, cx + dx, wy + 4, 3.6); a.circ(woodDk, cx + dx, wy + 4, 3); a.circ(wood, cx + dx, wy + 4, 2); a.r(gold, cx + dx - 1, wy + 4, 2, 1); a.p(woodHi, cx + dx, wy + 3);
  }
  // cannonballs pyramid
  a.circ(steelDeep, cx - 9, BASE - 4, 2); a.circ(steelDk, cx - 9, BASE - 4, 1.4); a.p(steelHi, cx - 10, BASE - 5);
  a.circ(steelDeep, cx - 5, BASE - 4, 2); a.circ(steelDk, cx - 5, BASE - 4, 1.4); a.p(steelHi, cx - 6, BASE - 5);
  a.circ(steelDeep, cx - 7, BASE - 7, 2); a.circ(steelDk, cx - 7, BASE - 7, 1.4); a.p(steelHi, cx - 8, BASE - 8);
  if (tier >= 3) {
    slit(a, cx - 2, top + 9, 4, goldHi); slit(a, cx + 4, top + 9, 4, goldHi);
    bannerHang(a, cx - 11, top + 6, 4, 9, crimson, crimsonHi, crimsonDk, 'flame');
    torch(a, cx + 9, top + 7);
  }
  if (tier >= 4) {
    // grand bombard: golden rings, crown crest & twin pennants
    a.r(gold, cx - 8, top + 4, 17, 1); a.r(gold, cx - 9, BASE - 2, 19, 1);
    a.r(goldHi, cx - 3, top - 2, 7, 2); a.p(crimson, cx, top - 2); a.p(goldHi, cx - 4, top - 2); a.p(goldHi, cx + 4, top - 2);
    pennant(a, cx - 9, top - 11, 5, 5, crimson, crimsonHi, -1);
    pennant(a, cx + 9, top - 11, 5, 5, crimson, crimsonHi, 1);
  } else if (tier >= 2) {
    pennant(a, cx + 9, top - 10, 4, 4, crimson, crimsonHi, 1);
  }
}

// ================================================================ public =====
export function buildTowerSprite(towerId: TowerId, level: number, spec: string | null): HTMLCanvasElement {
  const a = new Art(30, 38);
  plinth(a);
  const tier = spec ? 5 : level;
  if (towerId === 'archer') archer(a, tier, spec);
  else if (towerId === 'barracks') barracks(a, tier, spec);
  else if (towerId === 'mage') mage(a, tier, spec);
  else artillery(a, tier, spec);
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
  R(gold, 4, 1, 8, 2);
  R(crimson, 4, 3, 8, 7);
  R(crimsonHi, 4, 3, 8, 1);
  R('#140d19', 4, 10, 8, 1);
  R(gold, 5, 10, 2, 2);
  R(gold, 9, 10, 2, 2);
  R('#140d19', 6, 11, 4, 2);
  R('#140d19', 7, 12, 2, 2);
  R(emberHi, 7, 4, 2, 4);
  R(ember, 6, 6, 4, 2);
  R(fire, 6, 8, 4, 1);
  return c;
}
