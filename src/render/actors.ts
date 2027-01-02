// ============================================================================
// Emberguard — actors (v2): enemies, bosses, heroes, soldiers
// Every humanoid is painted through ./rig (one anatomy, one palette, 4-frame
// walk cycle). Creatures with non-humanoid bodies (bats, drakes, crabs, boss
// dragon...) get bespoke drawers built on the same Pen + RAMP discipline.
// All canvases are displayed at an integer 2× so nothing shimmers.
// ============================================================================
import { Art, type Ramp } from './art';
import { Pen, R, MET, poseOf, drawBiped, type Biped, type M, type Pose } from './rig';

interface ArtSpec {
  w: number;
  h: number;
  draw: (a: Art, f: number) => void;
}

function biped(cfg: Biped): ArtSpec {
  const m = MET[cfg.cls];
  return { w: m.w, h: m.h, draw: (a, f) => drawBiped(a, cfg, f, m) };
}

// ---------------------------------------------------------------- helpers ----
function wing(p: Pen, bx: number, by: number, tx: number, ty: number, r: Ramp, sag: number): void {
  const n = Math.abs(tx - bx);
  const dir = tx >= bx ? 1 : -1;
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const yy = Math.round(by + (ty - by) * k);
    const bot = yy + Math.round(sag * Math.pow(1 - k, 0.85) + 2);
    p.r(r.dark, bx + dir * i, yy, 1, Math.max(1, bot - yy));
    p.r(r.mid, bx + dir * i, yy, 1, Math.max(1, Math.round((bot - yy) * 0.5)));
    p.r(r.hi, bx + dir * i, yy, 1, 1);
    if (i > 2 && i % 4 === 0) p.r(r.deep, bx + dir * i, yy + 1, 1, Math.max(1, bot - yy - 2));
  }
}

// ============================================================== creatures ====
function drawBat(a: Art, f: number): void {
  const p = new Pen(a, 15, 22);
  const fur = R.wolf;
  const mem = R.violet;
  const ph = f & 3;
  const tipY = [-14, -10, -4, -10][ph];
  const bob = ph === 1 || ph === 3 ? -1 : 0;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const k = i / 11;
      const tx = s * (2 + i);
      const yy = Math.round(-9 + bob + (tipY + 9) * k);
      const bot = yy + Math.round(7 * (1 - k) + 1);
      p.r(mem.dark, tx, yy, 1, Math.max(1, bot - yy));
      p.r(mem.mid, tx, yy, 1, Math.max(1, Math.round((bot - yy) * 0.45)));
      p.r(mem.light, tx, yy, 1, 1);
    }
    for (let j = 1; j <= 2; j++) {
      const k = j / 3;
      const tx = s * (2 + Math.round(11 * k));
      const ty = Math.round(-9 + bob + (tipY + 9) * k);
      p.ln(mem.deep, s * 2, -9 + bob, tx, ty + Math.round(7 * (1 - k) + 1), 1);
    }
  }
  p.ell(fur.dark, 0, -8 + bob, 4, 5.4);
  p.ell(fur.mid, -0.4, -8.6 + bob, 3, 4.4);
  p.ell(fur.light, -1, -10 + bob, 1.6, 2);
  p.p(fur.hi, -1, -11 + bob);
  p.r(fur.dark, -3, -16 + bob, 2, 3);
  p.r(fur.mid, -3, -15 + bob, 1, 2);
  p.p(fur.light, -3, -16 + bob);
  p.r(fur.dark, 1, -16 + bob, 2, 3);
  p.r(fur.mid, 1, -15 + bob, 1, 2);
  p.p('#ff5a4a', -2, -9 + bob);
  p.p('#ff5a4a', 1, -9 + bob);
  p.p(R.bone.hi, -1, -5 + bob);
  p.p(R.bone.hi, 0, -5 + bob);
}

function drawWolfrider(a: Art, f: number): void {
  const p = new Pen(a, 23, 35);
  const wf = R.wolf;
  const moss = R.moss;
  const lea = R.leather;
  const ir = R.iron;
  const ph = f & 3;
  const bob = ph === 1 || ph === 3 ? -1 : 0;
  const liftA = ph === 0 ? 2 : 0;
  const liftB = ph === 2 ? 2 : 0;
  // tail
  p.r(wf.dark, -14, -13 + bob, 4, 2);
  p.r(wf.mid, -16, -15 + bob, 3, 2);
  p.r(wf.light, -18, -17 + bob, 2, 2);
  p.p(wf.hi, -18, -17 + bob);
  p.r(wf.deep, -15, -11 + bob, 4, 1);
  const leg = (x: number, lift: number, dark: string, mid: string) => {
    const top = -9 + bob;
    const bot = -lift;
    p.r(dark, x, top, 2, bot - top);
    p.r(mid, x, top, 1, Math.max(1, bot - top - 2));
    p.r(dark, x - 1, bot - 1, 3, 1);
    p.p(wf.hi, x - 1, bot - 1);
  };
  leg(-9, liftB, wf.deep, wf.dark);
  leg(6, liftA, wf.deep, wf.dark);
  // torso
  p.ell(wf.dark, -1, -12 + bob, 11, 5.4);
  p.ell(wf.mid, -1.5, -12.6 + bob, 10, 4.4);
  p.ell(wf.light, -5, -14.6 + bob, 5.5, 1.6);
  p.p(wf.hi, -6, -15 + bob);
  for (let i = -9; i <= 6; i += 3) p.r(wf.dark, i, -8 + bob, 2, 1);
  leg(-13, liftA, wf.dark, wf.mid);
  leg(3, liftB, wf.dark, wf.mid);
  // chest
  p.ell(wf.light, 8, -12 + bob, 3.4, 3.6);
  p.ell(wf.mid, 8, -11 + bob, 2.4, 2.6);
  // neck + head
  p.ell(wf.dark, 12, -17 + bob, 4, 4.6);
  p.ell(wf.mid, 12, -17.4 + bob, 3.2, 3.8);
  p.ell(wf.dark, 14, -19 + bob, 4.6, 3.8);
  p.ell(wf.mid, 13.6, -19.4 + bob, 3.8, 3);
  p.r(wf.dark, 10, -25 + bob, 2, 3);
  p.r(wf.mid, 10, -24 + bob, 1, 2);
  p.r(wf.dark, 14, -25 + bob, 2, 3);
  p.r(wf.mid, 14, -24 + bob, 1, 2);
  p.r(wf.dark, 17, -18 + bob, 4, 4);
  p.r(wf.mid, 17, -18 + bob, 4, 2);
  p.r(wf.light, 17, -18 + bob, 3, 1);
  p.p('#140d19', 21, -17 + bob);
  p.r(R.bone.mid, 18, -15 + bob, 1, 2);
  p.p(R.bone.hi, 19, -15 + bob);
  p.p('#ff5a4a', 15, -20 + bob);
  p.p(wf.hi, 16, -20 + bob);
  // saddle
  p.r(lea.dark, -5, -18 + bob, 9, 3);
  p.r(lea.mid, -4, -18 + bob, 7, 1);
  p.r(R.gold.mid, -2, -16 + bob, 3, 1);
  p.p(R.gold.hi, -1, -16 + bob);
  // rider
  const ry = -18 + bob;
  p.block(lea, -3, ry - 8, 7, 9);
  p.r(ir.mid, -3, ry - 8, 7, 2);
  p.r(ir.light, -2, ry - 8, 2, 1);
  p.r(ir.dark, 1, ry - 7, 3, 1);
  p.r(lea.dark, -5, ry - 1, 3, 5);
  p.r(lea.mid, -5, ry - 1, 2, 2);
  p.r(R.rust.dark, -5, ry + 3, 3, 2);
  p.ell(moss.dark, 0.5, ry - 12, 3.4, 3.3);
  p.ell(moss.mid, 0.2, ry - 12.4, 2.6, 2.5);
  p.ell(moss.light, -0.4, ry - 13, 1.2, 1);
  p.r(moss.dark, -4, ry - 13, 2, 2);
  p.p(moss.mid, -4, ry - 13);
  p.r(moss.dark, 3, ry - 13, 2, 2);
  p.p(moss.mid, 4, ry - 13);
  p.p('#ffe27a', -1, ry - 12);
  p.p('#ffe27a', 2, ry - 12);
  p.p(R.bone.hi, 1, ry - 9);
  // axe arm
  p.r(moss.mid, 4, ry - 7, 2, 4);
  p.r(moss.light, 4, ry - 7, 1, 1);
  p.r(R.wood.dark, 7, ry - 13, 2, 11);
  p.r(R.wood.mid, 7, ry - 13, 1, 8);
  p.r(ir.mid, 7, ry - 16, 5, 4);
  p.r(ir.light, 7, ry - 16, 2, 1);
  p.r(ir.dark, 11, ry - 15, 1, 3);
  p.p(ir.hi, 7, ry - 16);
}

function drawDrake(a: Art, f: number): void {
  const p = new Pen(a, 20, 31);
  const sc = R.ember;
  const mem = R.crimson;
  const bn = R.bone;
  const fire = R.fire;
  const ph = f & 3;
  const tipY = [-23, -18, -11, -18][ph];
  const bob = ph === 1 || ph === 3 ? -1 : 0;
  wing(p, 3, -14 + bob, 17, tipY - 1, mem, 6);
  p.r(sc.dark, -12, -9 + bob, 5, 2);
  p.r(sc.mid, -9, -9 + bob, 3, 1);
  p.r(sc.dark, -16, -7 + bob, 5, 1);
  p.r(sc.mid, -17, -8 + bob, 3, 1);
  p.p(sc.hi, -18, -8 + bob);
  p.r(sc.dark, -5, -7 + bob, 3, 5);
  p.r(sc.mid, -5, -7 + bob, 1, 4);
  p.ell(sc.dark, 0, -11 + bob, 8, 5.5);
  p.ell(sc.mid, -0.5, -11.6 + bob, 7, 4.5);
  p.ell(sc.light, -3, -13.6 + bob, 4, 1.6);
  p.p(sc.hi, -4, -14 + bob);
  p.ell(fire.light, 1, -8 + bob, 5, 2);
  p.r(fire.mid, -2, -7 + bob, 6, 1);
  p.r(fire.dark, 0, -6 + bob, 4, 1);
  p.r(sc.dark, 4, -7 + bob, 3, 5);
  p.r(sc.mid, 4, -7 + bob, 1, 4);
  p.p(bn.hi, 4, -2 + bob);
  p.p(bn.hi, 6, -2 + bob);
  p.ell(sc.dark, 7, -17 + bob, 3.4, 4.4);
  p.ell(sc.mid, 6.6, -17.4 + bob, 2.6, 3.6);
  p.ell(sc.light, 6, -19 + bob, 1.4, 1.6);
  p.ell(sc.dark, 12, -21 + bob, 4.6, 3.6);
  p.ell(sc.mid, 11.6, -21.4 + bob, 3.8, 2.8);
  p.ell(sc.light, 11, -23 + bob, 1.6, 1);
  p.r(sc.dark, 15, -22 + bob, 4, 3);
  p.r(sc.mid, 15, -22 + bob, 4, 2);
  p.r(sc.light, 15, -22 + bob, 3, 1);
  p.p(sc.deep, 18, -21 + bob);
  p.r('#241016', 15, -19 + bob, 4, 1);
  p.p(bn.hi, 16, -19 + bob);
  p.p(bn.hi, 18, -19 + bob);
  p.p('#ffe27a', 13, -22 + bob);
  p.r(sc.deep, 11, -23 + bob, 3, 1);
  p.r(bn.mid, 8, -26 + bob, 2, 4);
  p.r(bn.light, 8, -26 + bob, 1, 3);
  p.p(bn.hi, 8, -27 + bob);
  p.r(bn.dark, 11, -26 + bob, 2, 3);
  p.r(bn.mid, 11, -26 + bob, 1, 2);
  p.p(sc.dark, -3, -16 + bob);
  p.p(sc.mid, -2, -17 + bob);
  p.p(sc.dark, 0, -16 + bob);
  wing(p, -2, -14 + bob, -18, tipY, mem, 7);
  if (ph === 2) {
    p.p(fire.hi, 19, -22 + bob);
    p.p(fire.mid, 20, -23 + bob);
    p.p(fire.light, 20, -21 + bob);
  } else {
    p.p(fire.mid, 20, -21 + bob);
  }
}

function drawGolem(a: Art, f: number): void {
  const p = new Pen(a, 20, 40);
  const st = R.stone;
  const ms = R.moss;
  const rune = '#7fd6c8';
  const ph = f & 3;
  const bob = ph === 1 || ph === 3 ? -1 : 0;
  const lL = ph === 0 ? 2 : 0;
  const lR = ph === 2 ? 2 : 0;
  const armL = ph === 0 ? 1 : ph === 2 ? -1 : 0;
  const armR = -armL;
  p.block(st, -8, -8 - lL, 6, 8 + lL, 1);
  p.block(st, 2, -8 - lR, 6, 8 + lR, 1);
  p.r(st.deep, -8, -2 - lL, 6, 2 + lL);
  p.r(st.deep, 2, -2 - lR, 6, 2 + lR);
  p.block(st, -11, -25 + bob, 22, 18, 2);
  p.r(st.deep, -6, -23 + bob, 1, 5);
  p.p(st.deep, -5, -18 + bob);
  p.r(st.deep, -5, -13 + bob, 4, 1);
  p.r(st.deep, 6, -21 + bob, 1, 4);
  p.r(st.deep, 5, -16 + bob, 1, 3);
  p.r(ms.dark, -10, -26 + bob, 6, 1);
  p.p(ms.mid, -8, -26 + bob);
  p.p(ms.light, -6, -26 + bob);
  p.r(ms.mid, 4, -26 + bob, 4, 1);
  p.p(ms.hi, 5, -26 + bob);
  p.p(ms.mid, 9, -10 + bob);
  p.p(ms.dark, 10, -9 + bob);
  p.r(st.deep, -3, -21 + bob, 6, 7);
  p.r(rune, -1, -20 + bob, 2, 5);
  p.r('#e8ffff', 0, -19 + bob, 1, 2);
  p.r(rune, -2, -18 + bob, 1, 1);
  p.r(rune, 1, -17 + bob, 1, 1);
  for (const s of [-1, 1]) {
    const ax = s < 0 ? -18 : 10;
    const ay = -24 + bob + (s < 0 ? armL : armR) * 2;
    p.block(st, ax - (s < 0 ? 1 : 0), ay, 9, 8, 1);
    p.block(st, ax, ay + 6, 8, 12, 1);
    p.r(st.deep, ax, ay + 16, 8, 2);
    p.r(rune, ax + 3, ay + 8, 2, 2);
    p.p('#e8ffff', ax + 3, ay + 8);
    p.p(ms.mid, ax + 1, ay);
  }
  p.block(st, -5, -34 + bob, 10, 9, 1);
  p.r(st.hi, -3, -34 + bob, 6, 1);
  p.r(st.deep, -5, -32 + bob, 10, 1);
  p.r('#140d19', -3, -30 + bob, 2, 2);
  p.r('#140d19', 1, -30 + bob, 2, 2);
  p.r(rune, -3, -30 + bob, 2, 1);
  p.r(rune, 1, -30 + bob, 2, 1);
  p.r(st.deep, -1, -27 + bob, 2, 1);
  p.p(ms.mid, 4, -34 + bob);
  p.p(ms.dark, -5, -29 + bob);
}

function drawCrab(a: Art, f: number): void {
  const p = new Pen(a, 18, 26);
  const sh = R.crimson;
  const un = R.sand;
  const ey = '#ffe27a';
  const ph = f & 3;
  const bob = ph === 1 || ph === 3 ? -1 : 0;
  const claw = ph === 0 ? -2 : ph === 2 ? 1 : 0;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const lx = s * (6 + i * 3);
      const step = ((ph >> 1) + i) & 1;
      const yy = -5 + bob - step;
      p.r(sh.dark, lx, yy, 1, 5 + step);
      p.r(sh.mid, lx, yy, 1, 3);
      p.r(sh.deep, lx + (s < 0 ? -1 : 1), yy + 4 + step, 1, 1);
    }
  }
  for (const s of [-1, 1]) {
    const cx = s * 13;
    const cy = -13 + bob + (s > 0 ? claw : -claw);
    p.r(sh.dark, s * 8, -9 + bob, 5, 2);
    p.r(sh.mid, s * 8, -9 + bob, 4, 1);
    p.ell(sh.dark, cx, cy, 4, 3.4);
    p.ell(sh.mid, cx - 0.3, cy - 0.4, 3.2, 2.6);
    p.ell(sh.light, cx - 1, cy - 1.4, 1.6, 1);
    p.r(un.light, cx - 2, cy + 1, 4, 1);
    p.p(sh.hi, cx - 2, cy - 2);
    p.r(sh.deep, cx + (s < 0 ? -1 : 1), cy - 1, 2, 2);
  }
  p.ell(sh.deep, 0.5, -10 + bob, 11, 7.4);
  p.ell(sh.dark, 0, -11 + bob, 11, 7);
  p.ell(sh.mid, -0.4, -11.6 + bob, 9.6, 5.8);
  p.ell(sh.light, -3, -14.6 + bob, 5, 2);
  p.ell(sh.hi, -5, -16 + bob, 2, 1);
  p.p(sh.light, 3, -12 + bob);
  p.p(sh.dark, 5, -10 + bob);
  p.p(sh.mid, -1, -13 + bob);
  p.r(sh.dark, -6, -15 + bob, 2, 1);
  p.r(sh.dark, 1, -16 + bob, 2, 1);
  p.ell(un.dark, 0, -6 + bob, 8, 2.4);
  p.ell(un.mid, -0.5, -6.4 + bob, 6.6, 1.6);
  p.r(sh.dark, -3, -20 + bob, 1, 4);
  p.r(sh.dark, 2, -20 + bob, 1, 4);
  p.r(sh.dark, -4, -22 + bob, 3, 2);
  p.r(sh.dark, 2, -22 + bob, 3, 2);
  p.r(ey, -4, -22 + bob, 2, 1);
  p.r(ey, 3, -22 + bob, 2, 1);
  p.p('#140d19', -3, -22 + bob);
  p.p('#140d19', 4, -22 + bob);
}

function drawScorpion(a: Art, f: number): void {
  const p = new Pen(a, 20, 27);
  const sh = R.rust;
  const un = R.sand;
  const ey = '#ffe27a';
  const ph = f & 3;
  const bob = ph === 1 || ph === 3 ? -1 : 0;
  const sway = ph === 0 ? -1 : ph === 2 ? 1 : 0;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const lx = s * (5 + i * 3);
      const step = ((ph >> 1) + i) & 1;
      p.r(sh.mid, lx, -7 + bob, 1, 5 + step);
      p.r(sh.dark, lx, -4 + bob + step, 1, 2);
      p.r(sh.deep, lx + (s < 0 ? -1 : 1), -2 + step, 1, 2);
    }
  }
  const segs: [number, number][] = [[-13, -9], [-16, -12], [-17, -16], [-16, -20], [-13, -23], [-9, -25 + sway], [-5, -25 + sway], [-2, -23 + sway]];
  for (let i = 0; i < segs.length; i++) {
    const [sx, sy] = segs[i];
    const w = i < 3 ? 4 : 3;
    p.ell(sh.dark, sx, sy, w - 0.6, w - 0.6);
    p.ell(sh.mid, sx - 0.4, sy - 0.4, w - 1.5, w - 1.5);
    p.p(sh.hi, sx - 1, sy - 1);
  }
  p.r(sh.dark, 0, -25 + sway, 3, 3);
  p.r(sh.mid, 0, -25 + sway, 2, 2);
  p.p('#f08ab8', 2, -23 + sway);
  p.p(R.crimson.hi, 3, -22 + sway);
  p.ell(sh.deep, 0.5, -9 + bob, 9, 5.4);
  p.ell(sh.dark, 0, -10 + bob, 9, 5);
  p.ell(sh.mid, -0.4, -10.6 + bob, 7.6, 4);
  p.ell(sh.light, -2.5, -13 + bob, 4, 1.4);
  p.r(un.mid, -6, -8 + bob, 10, 2);
  p.r(un.light, -5, -8 + bob, 8, 1);
  for (let i = -5; i <= 4; i += 3) p.r(sh.deep, i, -14 + bob, 1, 7);
  p.ell(sh.dark, 9, -9 + bob, 4, 3.4);
  p.ell(sh.mid, 8.6, -9.4 + bob, 3.2, 2.6);
  p.p(ey, 10, -10 + bob);
  p.p(ey, 12, -9 + bob);
  const c1 = ph === 0 ? -1 : ph === 2 ? 1 : 0;
  p.r(sh.mid, 13, -9 + bob, 4, 2);
  p.r(sh.dark, 13, -7 + bob, 4, 1);
  p.ell(sh.dark, 18, -11 + bob + c1, 3.4, 3);
  p.ell(sh.mid, 17.6, -11.4 + bob + c1, 2.6, 2.2);
  p.r(sh.light, 18, -13 + bob + c1, 2, 1);
  p.r(sh.deep, 17, -11 + bob + c1, 1, 3);
  p.ell(sh.dark, 13, -6 + bob, 3, 2.4);
  p.ell(sh.mid, 12.6, -6.4 + bob, 2.2, 1.6);
}

function drawMammoth(a: Art, f: number): void {
  const p = new Pen(a, 25, 38);
  const fur = R.rust;
  const dk = R.ash;
  const bn = R.bone;
  const ice = R.ice;
  const ph = f & 3;
  const bob = ph === 1 || ph === 3 ? -1 : 0;
  const liftA = ph === 0 ? 2 : 0;
  const liftB = ph === 2 ? 2 : 0;
  const tsway = ph === 0 ? -1 : ph === 2 ? 1 : 0;
  const leg = (x: number, lift: number, d: string, m: string) => {
    const top = -13 + bob;
    const bot = -lift;
    p.r(d, x, top, 7, bot - top);
    p.r(m, x + 1, top, 4, Math.max(1, bot - top - 4));
    p.r(d, x - 1, bot - 2, 9, 2);
    p.r(R.ash.mid, x, bot - 3, 4, 1);
  };
  leg(-12, liftB, dk.dark, dk.mid);
  leg(6, liftA, dk.dark, dk.mid);
  // body
  p.ell(fur.deep, 0.5, -19 + bob, 19, 12);
  p.ell(fur.dark, -1, -20 + bob, 19, 11.4);
  p.ell(fur.mid, -2, -21 + bob, 17, 9.6);
  p.ell(fur.light, -7, -26 + bob, 9, 4);
  p.p(fur.hi, -9, -28 + bob);
  for (let i = -16; i <= 8; i += 3) {
    const len = 3 + ((i >> 1) & 1) * 2;
    p.r(fur.dark, i, -11 + bob, 2, len);
    p.r(fur.mid, i, -11 + bob, 1, len - 1);
  }
  leg(-16, liftA, fur.dark, fur.mid);
  leg(2, liftB, fur.dark, fur.mid);
  // ice crystals on the back
  p.r(ice.mid, -8, -33 + bob, 3, 8);
  p.r(ice.light, -8, -33 + bob, 1, 6);
  p.p(ice.hi, -8, -34 + bob);
  p.r(ice.dark, -4, -30 + bob, 2, 6);
  p.r(ice.mid, -4, -30 + bob, 1, 4);
  p.r(ice.mid, 1, -31 + bob, 2, 6);
  p.r(ice.light, 1, -31 + bob, 1, 4);
  // ear
  p.ell(fur.dark, 10, -24 + bob, 4, 8);
  p.ell(fur.mid, 9.4, -24 + bob, 2.6, 6);
  p.ell(R.rose.dark, 10, -24 + bob, 1.6, 4);
  // head
  p.ell(fur.dark, 15, -24 + bob, 8, 8.5);
  p.ell(fur.mid, 14.6, -24.6 + bob, 6.8, 7.4);
  p.ell(fur.light, 12, -29 + bob, 4, 2.6);
  p.p(fur.hi, 11, -30 + bob);
  // trunk
  p.r(fur.dark, 19, -22 + bob, 4, 10);
  p.r(fur.mid, 19, -22 + bob, 2, 8);
  p.r(fur.dark, 20 + tsway, -13 + bob, 3, 6);
  p.r(fur.mid, 20 + tsway, -13 + bob, 2, 4);
  p.r(fur.dark, 19 + tsway * 2, -8 + bob, 4, 2);
  p.p(fur.hi, 19 + tsway, -8 + bob);
  // tusks
  p.ln(bn.mid, 18, -15 + bob, 24, -13 + bob, 2);
  p.ln(bn.hi, 19, -15 + bob, 23, -14 + bob, 1);
  p.ln(bn.light, 24, -13 + bob, 25, -19 + bob, 2);
  p.p(bn.hi, 25, -20 + bob);
  // eye + brow
  p.r('#140d19', 15, -26 + bob, 2, 2);
  p.p('#ffb04a', 15, -26 + bob);
  p.r('#140d19', 14, -28 + bob, 4, 1);
}

function drawShardling(a: Art, f: number): void {
  const p = new Pen(a, 11, 17);
  const cr = R.crystal;
  const ph = f & 3;
  const step = ph & 1;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const lx = s * (2 + i * 2);
      const lift = ((ph >> 1) + i) & 1;
      p.r(cr.deep, lx, -5, 1, 4 + lift);
      p.r(cr.mid, lx, -5, 1, 2);
    }
  }
  p.r(cr.dark, -1, -15, 3, 2);
  p.r(cr.mid, 0, -15, 2, 2);
  p.r(cr.hi, 0, -15, 1, 1);
  p.r(cr.dark, -2, -13, 5, 3);
  p.r(cr.mid, -1, -13, 3, 3);
  p.r(cr.light, -1, -13, 1, 2);
  p.r(cr.dark, -3, -10, 7, 4);
  p.r(cr.mid, -2, -10, 5, 3);
  p.r(cr.light, -1, -10, 2, 2);
  p.p(cr.hi, 1, -9);
  p.r(cr.deep, -3, -6, 7, 1);
  p.r(cr.mid, -2, -6, 3, 1);
  p.p('#e8ffff', -1, -12 + step);
  p.p('#ffffff', 2, -8);
  p.p('#e8ffff', -2, -7);
  p.p('#e8ffff', 2, -7);
  p.p(cr.light, -5 - step, -11);
  p.p(cr.mid, 5 + step, -9);
}

function drawEclipse(a: Art, f: number): void {
  const p = new Pen(a, 16, 22);
  const mo = R.violet;
  const bd = R.night;
  const ph = f & 3;
  const tipY = [-10, -6, -2, -6][ph];
  const bob = ph === 1 || ph === 3 ? -1 : 0;
  wing(p, 2, -10 + bob, 9, tipY + 8, mo, 4);
  wing(p, -2, -10 + bob, -9, tipY + 8, mo, 4);
  wing(p, 2, -13 + bob, 14, tipY - 2, mo, 5);
  wing(p, -2, -13 + bob, -14, tipY - 2, mo, 5);
  const ex = 8;
  const ey = -13 + bob + Math.round((tipY + 10) * 0.4);
  p.r('#140d19', ex, ey, 2, 2);
  p.p('#ffd76a', ex, ey);
  p.r('#140d19', -ex - 2, ey, 2, 2);
  p.p('#ffd76a', -ex - 1, ey);
  p.ell(bd.dark, 0, -11 + bob, 2.6, 5.4);
  p.ell(bd.mid, -0.3, -11.4 + bob, 1.8, 4.4);
  p.ell(mo.light, 0, -15.6 + bob, 2, 1.8);
  p.p(mo.hi, -0.5, -16 + bob);
  p.ln(mo.mid, -1, -17 + bob, -4, -20 + bob, 1);
  p.ln(mo.mid, 1, -17 + bob, 4, -20 + bob, 1);
  if (ph === 0 || ph === 2) {
    p.p(mo.hi, -6, 0);
    p.p(mo.mid, 3, 2);
  }
}

function drawFrostshade(a: Art, f: number): void {
  const p = new Pen(a, 16, 27);
  const wr = R.wraith;
  const ic = R.ice;
  const ph = f & 3;
  const bob = ph === 1 || ph === 3 ? -1 : 0;
  const sway = [-1, 1, 1, -1][ph];
  for (let i = 0; i < 5; i++) {
    const yy = -8 + bob + i * 3;
    const xx = -6 + i * 2 + Math.round(Math.sin((i + ph) * 0.9) * 2) + sway;
    const w = 5 - Math.floor(i * 0.8);
    p.r(wr.dark, xx, yy, w, 2);
    p.r(wr.mid, xx, yy, Math.max(1, w - 2), 1);
  }
  p.ell(wr.deep, 0.5, -12 + bob, 9.4, 10);
  p.ell(wr.dark, 0, -13 + bob, 9, 9.4);
  p.ell(wr.mid, -1, -14 + bob, 7, 7.4);
  p.ell(wr.light, -2.5, -16 + bob, 3.6, 3);
  p.p(wr.hi, -3, -18 + bob);
  p.ell(wr.dark, 0, -20 + bob, 5.4, 5);
  p.ell(wr.mid, -0.3, -20.6 + bob, 4.4, 4);
  p.ell('#0e2230', 0, -19.6 + bob, 3.2, 3.2);
  p.r(ic.hi, -2, -20 + bob, 2, 1);
  p.r(ic.hi, 1, -20 + bob, 2, 1);
  p.p('#ffffff', -2, -20 + bob);
  p.r(wr.mid, -1, -26 + bob, 2, 3);
  p.p(wr.light, -1, -26 + bob);
  for (const s of [-1, 1]) {
    const hx = s * 10;
    const hy = -13 + bob + (s > 0 ? sway : -sway);
    p.r(wr.dark, s * 6, -14 + bob, 4, 2);
    p.r(wr.mid, s * 6, -14 + bob, 3, 1);
    p.ell(wr.mid, hx, hy, 2.4, 2);
    p.ell(ic.light, hx, hy, 1.4, 1.2);
    p.p('#ffffff', hx, hy - 1);
    p.r(ic.mid, hx + s * 2, hy - 2, 1, 2);
  }
  p.p(ic.hi, -9 + sway, -22 + bob);
  p.p(ic.mid, 8 - sway, -24 + bob);
  p.p(wr.hi, 4 + sway, -6 + bob);
}

function drawGemeye(a: Art, f: number): void {
  const p = new Pen(a, 16, 25);
  const cr = R.crystal;
  const gem = R.violet;
  const lid = R.storm;
  const ph = f & 3;
  const bob = [-1, 0, 1, 0][ph];
  const look = [-1, 0, 1, 0][ph];
  const spikes: [number, number, number][] = [[-1, -21, 5], [-5, -18, 5], [3, -19, 5], [-9, -12, 4], [8, -13, 4]];
  for (const [sx, sy, sh] of spikes) {
    p.r(cr.dark, sx, sy + bob, 3, sh);
    p.r(cr.mid, sx - 1, sy + bob + 2, 5, Math.max(1, sh - 3));
    p.r(cr.light, sx, sy + bob, 1, sh - 1);
    p.p(cr.hi, sx, sy + bob);
  }
  p.ell(cr.deep, 0.6, -11 + bob, 10.4, 9.4);
  p.ell(cr.dark, 0, -12 + bob, 10, 9);
  p.ell(cr.mid, -0.4, -12.6 + bob, 8.6, 7.6);
  p.ell(cr.light, -4, -17 + bob, 4, 2.2);
  p.p(cr.hi, -5, -18 + bob);
  p.ell('#171126', 0, -12 + bob, 7.4, 6.6);
  p.ell(lid.dark, 0, -12 + bob, 6.6, 5.8);
  p.ell('#e9e2cf', 0, -12 + bob, 5.6, 5);
  p.ell('#f6f1e6', -0.6, -12.4 + bob, 4.8, 4.2);
  p.ell('#cfc6ae', 1.4, -10 + bob, 3.6, 2.4);
  p.ell(gem.dark, look, -12 + bob, 3.2, 3.2);
  p.ell(gem.mid, look - 0.3, -12.4 + bob, 2.4, 2.4);
  p.ell(gem.light, look - 0.8, -13 + bob, 1.2, 1.2);
  p.ell('#140d19', look, -12 + bob, 1.3, 2.2);
  p.p('#ffffff', look - 2, -14 + bob);
  p.ell(cr.deep, 0, -8 + bob, 8, 2.4);
  p.ell(cr.dark, 0, -9 + bob, 7, 2);
  p.r(cr.mid, -5, -3 + bob, 2, 3);
  p.r(cr.light, -5, -3 + bob, 1, 2);
  p.r(cr.mid, 3, -3 + bob, 2, 3);
  p.r(cr.light, 3, -3 + bob, 1, 2);
  p.p(cr.hi, 11 + (ph & 1), -19 + bob);
}

function drawHarpy(a: Art, f: number): void {
  const p = new Pen(a, 17, 30);
  const fe = R.bronze;
  const sk = R.skin;
  const hr = R.ember;
  const ey = '#ffe27a';
  const ph = f & 3;
  const tipY = [-25, -20, -13, -20][ph];
  const bob = ph === 1 || ph === 3 ? -1 : 0;
  wing(p, 2, -17 + bob, 16, tipY - 2, fe, 6);
  wing(p, -2, -17 + bob, -16, tipY - 2, fe, 6);
  p.r(fe.dark, -3, -6 + bob, 2, 7);
  p.r(fe.mid, -2, -6 + bob, 2, 6);
  p.r(fe.light, 0, -6 + bob, 2, 5);
  p.r(fe.dark, -1, -3 + bob, 3, 2);
  for (const s of [-1, 1]) {
    const lx = s < 0 ? -3 : 2;
    p.r(sk.dark, lx, -10 + bob, 2, 5);
    p.r(sk.mid, lx, -10 + bob, 1, 3);
    p.r(R.gold.mid, lx - 1, -5 + bob, 3, 1);
    p.p(R.gold.hi, lx - 1, -5 + bob);
    p.p(R.gold.dark, lx - 1, -4 + bob);
  }
  p.ell(fe.dark, 0, -12 + bob, 4.4, 4.4);
  p.ell(fe.mid, -0.4, -12.6 + bob, 3.4, 3.4);
  for (let i = -3; i <= 3; i += 2) p.p(fe.light, i, -9 + bob);
  p.ell(sk.dark, 0, -17 + bob, 3.6, 4.4);
  p.ell(sk.mid, -0.3, -17.4 + bob, 2.8, 3.6);
  p.ell(sk.light, -1, -18.4 + bob, 1.4, 1.6);
  p.r(fe.mid, -4, -21 + bob, 8, 2);
  p.r(fe.light, -3, -21 + bob, 4, 1);
  p.p(fe.dark, -4, -20 + bob);
  p.p(fe.dark, 3, -20 + bob);
  p.ell(sk.dark, 0, -25 + bob, 3.6, 3.6);
  p.ell(sk.mid, -0.3, -25.4 + bob, 2.8, 2.8);
  p.ell(sk.light, -0.8, -26.4 + bob, 1.4, 1.2);
  p.ell(hr.mid, 0, -28 + bob, 4, 2.4);
  p.ell(hr.light, -1, -28.6 + bob, 2, 1.2);
  p.r(hr.dark, 3, -27 + bob, 2, 8);
  p.r(hr.mid, 3, -27 + bob, 1, 5);
  p.r(hr.dark, -5, -27 + bob, 2, 6);
  p.r(hr.mid, -5, -27 + bob, 1, 3);
  p.p(ey, -2, -25 + bob);
  p.p(ey, 1, -25 + bob);
  p.p('#8a3a2a', 0, -23 + bob);
  if (ph === 0) {
    p.p('#ffe9a0', 5, -24 + bob);
    p.p('#ffe9a0', 6, -26 + bob);
  }
}

function drawSiren(a: Art, f: number): void {
  const p = new Pen(a, 15, 30);
  const sea = R.teal;
  const sk = R.ice;
  const ha = R.jade;
  const ph = f & 3;
  const bob = ph === 1 || ph === 3 ? -1 : 0;
  const sway = ph < 2 ? -1 : 1;
  p.r(ha.dark, 3, -27 + bob, 3, 12);
  p.r(ha.mid, 3, -27 + bob, 2, 8);
  p.r(ha.dark, 5, -20 + bob, 2, 8);
  p.r(ha.mid, 5, -20 + bob, 1, 5);
  p.r(ha.deep, 6 + sway, -14 + bob, 2, 5);
  for (let i = 0; i < 18; i++) {
    const yy = -10 + bob + i;
    const xx = Math.round(Math.sin(i * 0.42 + (ph & 1) * 1.2) * 3);
    const hw = Math.max(1, 4 - Math.floor(i / 5));
    p.r(sea.dark, xx - hw, yy, hw * 2, 1);
    p.r(sea.mid, xx - hw + 1, yy, Math.max(1, hw * 2 - 2), 1);
    p.r(sea.light, xx - hw + 1, yy, Math.max(1, hw - 1), 1);
    p.r(sea.deep, xx + hw - 1, yy, 1, 1);
    if (i > 3 && i < 15 && i % 3 === 0) p.p(sea.hi, xx - hw + 1, yy);
  }
  const fx = Math.round(Math.sin(17 * 0.42 + (ph & 1) * 1.2) * 3);
  p.ell(sea.light, fx - 3, 7 + bob, 4, 2);
  p.ell(sea.mid, fx + 3, 7 + bob, 4, 2);
  p.ell(sea.hi, fx - 4, 7 + bob, 2, 1);
  p.ell(sea.hi, fx + 3, 7 + bob, 2, 1);
  p.ell(sk.dark, 0, -13 + bob, 4, 5);
  p.ell(sk.mid, -0.3, -13.4 + bob, 3.2, 4.2);
  p.ell(sk.light, -1, -14.4 + bob, 1.6, 2);
  p.r(sea.dark, -4, -18 + bob, 8, 2);
  p.r(sea.mid, -3, -18 + bob, 6, 1);
  p.p(sea.hi, -1, -18 + bob);
  p.r(sea.mid, -3, -10 + bob, 6, 2);
  p.r(sea.light, -2, -10 + bob, 3, 1);
  p.p(sea.hi, 0, -10 + bob);
  p.r(sk.mid, 4, -16 + bob, 3, 5);
  p.r(sk.light, 4, -16 + bob, 1, 2);
  p.r(sk.dark, 5, -12 + bob, 2, 1);
  const ay = ph === 0 ? -2 : ph === 2 ? 1 : 0;
  p.r(sk.mid, -6, -17 + bob + ay, 3, 2);
  p.r(sk.mid, -8, -19 + bob + ay, 2, 3);
  p.r(sk.light, -8, -19 + bob + ay, 1, 2);
  p.r(sk.dark, 4, -19 + bob + ay, 2, 2);
  p.ell(sk.dark, 0, -21 + bob, 3.4, 3.4);
  p.ell(sk.mid, -0.3, -21.4 + bob, 2.6, 2.6);
  p.ell(sk.light, -0.8, -22.4 + bob, 1.2, 1.2);
  p.ell(ha.mid, 0, -24 + bob, 3.8, 1.8);
  p.ell(ha.light, -1, -24.4 + bob, 1.8, 1);
  p.r(ha.dark, -4, -22 + bob, 1, 7);
  p.r(ha.mid, -4, -22 + bob, 1, 4);
  p.p('#1f5a6a', -2, -21 + bob);
  p.p('#1f5a6a', 1, -21 + bob);
  p.p('#b0342e', 0, -19 + bob);
  if (ph === 0) {
    p.p('#d2fbff', 5, -24 + bob);
    p.p('#7fd6c8', 6, -26 + bob);
  }
  p.p(sea.hi, -8 + sway, -9 + bob);
  p.p(sea.light, -7 + sway, -13 + bob);
}

function drawStarling(a: Art, f: number): void {
  const p = new Pen(a, 12, 20);
  const fr = R.fire;
  const ph = f & 3;
  const k = [0, 1, 2, 1][ph];
  const bob = k === 1 ? -1 : 0;
  p.p(fr.mid, 6, -9 + bob + k);
  p.p(fr.light, 5, -6 + bob);
  p.p(fr.dark, 4, -13 + bob - k);
  p.r(fr.light, -1, -18 + bob - (k & 1), 2, 4);
  p.p(fr.hi, -1, -19 + bob - (k & 1));
  p.r(fr.mid, 2, -12 + bob, 4 - (k & 1), 1);
  p.r(fr.mid, -6 + (k & 1), -11 + bob, 4, 1);
  p.r(fr.dark, -1, -4 + bob, 2, 4);
  p.p(fr.light, -1, -5 + bob);
  p.ell(fr.dark, 0, -11 + bob, 4.4, 4.4);
  p.ell(fr.mid, -0.3, -11.4 + bob, 3.4, 3.4);
  p.ell(fr.light, -0.8, -12 + bob, 2.2, 2.2);
  p.ell(fr.hi, -0.8, -12.6 + bob, 1.2, 1.2);
  p.p('#2a1418', 0, -10 + bob);
  p.p('#2a1418', 1, -11 + bob);
  p.p(fr.hi, -7, -16 + bob + k);
  p.p(fr.mid, 7, -15 + bob - k);
}

function drawMeteorite(a: Art, f: number): void {
  const p = new Pen(a, 22, 38);
  const rk = R.ash;
  const mg = R.magma;
  const ph = f & 3;
  const bob = ph === 1 || ph === 3 ? -1 : 0;
  const lL = ph === 0 ? 2 : 0;
  const lR = ph === 2 ? 2 : 0;
  const swing = ph === 0 ? 1 : ph === 2 ? -1 : 0;
  for (let i = 0; i < 5; i++) {
    const yy = -22 + i * 4 + ((ph * 2) % 3);
    const w = 5 - i;
    const xx = -12 - i * 2;
    p.ell(mg.dark, xx, yy + bob, w, 3);
    p.ell(mg.mid, xx + 1, yy + bob, Math.max(1, w - 2), 2);
    p.ell(mg.light, xx + 2, yy + bob, Math.max(0.6, w - 4), 1);
  }
  p.block(rk, -8, -8 - lL, 7, 8 + lL, 1);
  p.block(rk, 1, -8 - lR, 7, 8 + lR, 1);
  p.r(rk.deep, -8, -2 - lL, 7, 2 + lL);
  p.r(rk.deep, 1, -2 - lR, 7, 2 + lR);
  p.r(mg.mid, -5, -4 - lL, 2, 1);
  p.p(mg.hi, -5, -4 - lL);
  p.block(rk, -11, -24 + bob, 22, 17, 2);
  p.r(rk.deep, -7, -22 + bob, 4, 3);
  p.r(rk.deep, 4, -20 + bob, 5, 2);
  p.ell(rk.deep, -1, -18 + bob, 4, 3);
  p.r(mg.mid, -3, -20 + bob, 2, 2);
  p.r(mg.light, -3, -20 + bob, 1, 1);
  p.p(mg.hi, -3, -20 + bob);
  p.r(mg.dark, -1, -18 + bob, 4, 1);
  p.r(mg.mid, 1, -17 + bob, 1, 3);
  p.r(mg.light, 1, -16 + bob, 1, 1);
  p.r(mg.mid, 5, -22 + bob, 1, 4);
  p.r(mg.dark, -7, -14 + bob, 5, 1);
  p.p(mg.light, -5, -14 + bob);
  for (const s of [-1, 1]) {
    const ax = s < 0 ? -18 : 10;
    const ay = -23 + bob + (s < 0 ? swing : -swing) * 2;
    p.block(rk, ax - (s < 0 ? 1 : 0), ay, 9, 8, 1);
    p.block(rk, ax, ay + 6, 8, 11, 1);
    p.r(mg.mid, ax + 3, ay + 8, 2, 3);
    p.r(mg.light, ax + 3, ay + 8, 1, 2);
    p.p(mg.hi, ax + 3, ay + 8);
    p.r(rk.deep, ax, ay + 15, 8, 2);
    p.p(mg.mid, ax + 2, ay + 1);
  }
  p.block(rk, -5, -31 + bob, 10, 9, 1);
  p.r(rk.hi, -3, -31 + bob, 5, 1);
  p.r(rk.deep, -5, -25 + bob, 10, 2);
  p.r(mg.mid, -3, -28 + bob, 2, 2);
  p.r(mg.mid, 1, -28 + bob, 2, 2);
  p.r('#fff2c4', -3, -28 + bob, 1, 1);
  p.r('#fff2c4', 2, -28 + bob, 1, 1);
  p.r(mg.light, -1, -26 + bob, 3, 1);
  p.ell(mg.mid, 0, -33 + bob, 4, 2.4);
  p.ell(mg.light, -1, -34 + bob, 2, 1.4);
  p.p(mg.hi, -1, -35 + bob);
}

function drawBoss4(a: Art, f: number): void {
  const p = new Pen(a, 32, 50);
  const sc = R.magma;
  const mem = R.crimson;
  const bn = R.bone;
  const fire = R.fire;
  const g = R.gold;
  const ph = f & 3;
  const tipY = [-41, -35, -24, -35][ph];
  const bob = ph === 1 || ph === 3 ? -1 : 0;
  const sway = ph === 0 ? -1 : ph === 2 ? 1 : 0;
  wing(p, 5, -30 + bob, 29, tipY - 2, mem, 12);
  p.r(bn.light, 27, tipY - 4, 2, 4);
  p.p(bn.hi, 28, tipY - 5);
  // tail
  p.r(sc.dark, -21, -17 + bob, 9, 4);
  p.r(sc.mid, -15, -17 + bob, 5, 2);
  p.r(sc.dark, -28, -14 + bob + sway, 9, 3);
  p.r(sc.mid, -26, -14 + bob + sway, 6, 1);
  p.r(sc.light, -23, -14 + bob + sway, 3, 1);
  p.p(sc.hi, -29, -15 + bob + sway);
  // back leg
  p.r(sc.dark, -10, -14 + bob, 6, 9);
  p.r(sc.mid, -10, -14 + bob, 2, 7);
  p.r(sc.dark, -11, -6 + bob, 8, 3);
  p.p(bn.hi, -11, -4 + bob);
  p.p(bn.hi, -7, -4 + bob);
  // body
  p.ell(sc.deep, 0.5, -25 + bob, 16, 10.4);
  p.ell(sc.dark, 0, -26 + bob, 15.4, 9.6);
  p.ell(sc.mid, -0.6, -27 + bob, 13.6, 8);
  p.ell(sc.light, -5, -32 + bob, 7.4, 2.4);
  p.p(sc.hi, -7, -33 + bob);
  p.ell(fire.mid, 2, -19 + bob, 10, 3.4);
  p.ell(fire.light, 1, -20 + bob, 8, 2);
  for (let i = -5; i <= 8; i += 3) p.r(fire.dark, i, -20 + bob, 1, 4);
  p.r(fire.hi, 0, -21 + bob, 3, 1);
  for (let i = -8; i <= 4; i += 4) {
    p.r(sc.dark, i, -36 + bob, 3, 5);
    p.r(sc.mid, i, -34 + bob, 2, 3);
    p.p(sc.light, i, -37 + bob);
  }
  // front leg
  p.r(sc.dark, 8, -14 + bob, 6, 9);
  p.r(sc.mid, 8, -14 + bob, 2, 7);
  p.r(sc.dark, 7, -6 + bob, 8, 3);
  p.p(bn.hi, 7, -4 + bob);
  p.p(bn.hi, 11, -4 + bob);
  p.p(bn.mid, 14, -4 + bob);
  // neck
  p.ell(sc.dark, 11, -35 + bob, 5.4, 7.4);
  p.ell(sc.mid, 10.4, -35.6 + bob, 4.4, 6.4);
  p.ell(sc.light, 9, -39 + bob, 2, 2.4);
  p.p(sc.hi, 9, -40 + bob);
  for (let i = 0; i < 3; i++) {
    p.r(fire.mid, 11, -33 + bob + i * 3, 3, 1);
    p.p(fire.hi, 12, -33 + bob + i * 3);
  }
  // head
  p.ell(sc.dark, 19, -41 + bob, 7.4, 5.4);
  p.ell(sc.mid, 18.4, -41.6 + bob, 6.4, 4.4);
  p.ell(sc.light, 16, -44 + bob, 3, 1.6);
  p.p(sc.hi, 15, -44 + bob);
  p.r(sc.dark, 24, -43 + bob, 6, 4);
  p.r(sc.mid, 24, -43 + bob, 6, 2);
  p.r(sc.light, 24, -43 + bob, 4, 1);
  p.p('#140d19', 29, -42 + bob);
  p.r(sc.deep, 23, -39 + bob, 6, 2);
  p.r('#241016', 23, -38 + bob, 7, 1);
  p.p(fire.hi, 25, -37 + bob);
  p.p(fire.light, 28, -37 + bob);
  p.r(bn.hi, 25, -40 + bob, 1, 2);
  p.r(bn.hi, 28, -40 + bob, 1, 2);
  p.r('#140d19', 18, -43 + bob, 4, 2);
  p.r('#ffd76a', 19, -42 + bob, 2, 1);
  p.p('#fff2c4', 19, -42 + bob);
  p.r(sc.deep, 16, -45 + bob, 6, 2);
  // horns
  p.r(bn.dark, 12, -46 + bob, 3, 6);
  p.r(bn.mid, 12, -45 + bob, 2, 4);
  p.r(bn.light, 11, -48 + bob, 2, 4);
  p.p(bn.hi, 11, -48 + bob);
  p.r(bn.dark, 17, -45 + bob, 3, 5);
  p.r(bn.mid, 17, -44 + bob, 2, 3);
  p.r(bn.light, 18, -47 + bob, 1, 3);
  p.r(sc.mid, 10, -40 + bob, 3, 2);
  p.p(sc.light, 9, -41 + bob);
  // near wing
  wing(p, -4, -30 + bob, -29, tipY, mem, 13);
  p.r(bn.light, -30, tipY - 2, 2, 4);
  p.r(bn.mid, -27, tipY - 3, 2, 3);
  // fire breath
  if (ph === 2) {
    p.ell(fire.mid, 31, -40 + bob, 3, 2.4);
    p.ell(fire.light, 31, -40 + bob, 2, 1.6);
    p.ell(fire.hi, 30, -41 + bob, 1.2, 1);
    p.p(fire.light, 33, -41 + bob);
    p.p(fire.mid, 33, -38 + bob);
  } else if (ph === 0) {
    p.p(fire.mid, 31, -41 + bob);
    p.p(fire.light, 32, -43 + bob);
  }
  // chest gem
  p.r(g.mid, 3, -32 + bob, 3, 3);
  p.r(g.hi, 3, -32 + bob, 1, 1);
  p.p('#fff2c4', 4, -31 + bob);
}

// ============================================================== biped hooks ==
function arthurFlame(p: Pen, m: M): void {
  const y = m.torsoTop;
  p.p(R.fire.hi, 7, y - 14);
  p.p(R.fire.light, 9, y - 12);
  p.p(R.ember.mid, 8, y - 9);
  p.p(R.fire.hi, 9, y - 16);
  p.p(R.fire.mid, 10, y - 7);
  p.p(R.gold.hi, 6, y - 6);
  p.p(R.fire.light, 11, y - 17);
}
function lyraQuiver(p: Pen, m: M): void {
  const y = m.torsoTop;
  p.ell(R.green.dark, 0, y - 1, 6, 2.4);
  p.r(R.green.mid, -5, y - 1, 8, 1);
  p.r(R.leather.dark, -8, y + 2, 3, 10);
  p.r(R.leather.mid, -8, y + 2, 1, 9);
  p.r(R.wood.light, -8, y - 3, 1, 5);
  p.r(R.wood.light, -6, y - 4, 1, 6);
  p.p(R.green.hi, -8, y - 4);
  p.p(R.green.hi, -6, y - 5);
  p.p(R.gold.hi, -8, y - 3);
  p.p(R.gold.hi, -6, y - 3);
}
function lyraLeaf(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop + (ps.ph & 1);
  p.p(R.green.hi, -10, y + 4);
  p.p(R.moss.light, -12, y + 8);
  p.p(R.green.mid, 10, y + 2);
  p.p(R.moss.hi, 8, y - 4);
}
function seraStars(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop;
  const cy = y - 1;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    p.p(R.gold.dark, Math.round(Math.cos(a) * 12), Math.round(cy + Math.sin(a) * 10));
  }
  p.p(R.gold.hi, -1, y - 12);
  p.r(R.gold.mid, -5, y - 3, 2, 4);
  p.p(R.gold.hi, -5, y - 3);
  p.r(R.gold.mid, 4, y - 3, 2, 4);
  p.p(R.gold.hi, 4, y - 3);
  const t = ps.ph & 1;
  p.p('#d8ccff', -11, y + 5 + t);
  p.p('#a488f0', 11, y + 9 - t);
  p.p('#ffffff', -9, y + 12);
}
function seraOrbit(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop;
  const t = ps.ph;
  p.p('#fff2c4', 10 + (t & 1), y - 8);
  p.p('#c8b8ff', -11 - (t & 1), y - 10);
}
function liviaHalo(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop - 11 + (ps.ph & 1);
  p.r(R.gold.hi, -5, y, 10, 1);
  p.r(R.gold.light, -3, y - 1, 6, 1);
  p.p(R.gold.hi, 0, y - 3);
  p.p(R.gold.hi, 0, y - 4);
  p.p('#fff6d8', -1, y - 2);
  p.r('#fff6d8', -4, y - 2, 1, 1);
  p.r('#fff6d8', 3, y - 2, 1, 1);
  p.p(R.gold.light, -8, y + 3);
  p.p(R.gold.light, 8, y + 3);
  // stole
  p.r(R.gold.mid, -4, m.torsoTop + 1, 2, 13);
  p.r(R.gold.mid, 2, m.torsoTop + 1, 2, 13);
  p.p(R.gold.hi, -4, m.torsoTop + 1);
  p.p(R.gold.hi, 2, m.torsoTop + 1);
  p.p(R.crimson.mid, -4, m.torsoTop + 5);
  p.p(R.crimson.mid, 3, m.torsoTop + 5);
  p.p(R.crimson.mid, -4, m.torsoTop + 10);
  p.p(R.crimson.mid, 3, m.torsoTop + 10);
}
function liviaMotes(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop + 6 + (ps.ph & 1);
  p.p('#fff6d8', -11, y);
  p.p(R.gold.hi, 10, y - 6);
  p.p('#ffe9a0', -8, y - 14);
  p.p(R.gold.light, 6, y + 10);
}
function miraCrown(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop;
  // coral tiara
  p.r(R.rose.light, -5, y - 13, 2, 3);
  p.r(R.rose.mid, -5, y - 12, 2, 2);
  p.p('#ffd0e4', -5, y - 13);
  p.r(R.rose.light, 3, y - 13, 2, 3);
  p.r(R.rose.mid, 3, y - 12, 2, 2);
  p.p('#ffd0e4', 3, y - 13);
  p.r(R.rose.mid, -1, y - 12, 2, 2);
  p.p(R.ice.hi, 0, y - 13);
  // pearl necklace
  p.p(R.ice.hi, -2, y + 1);
  p.p(R.ice.hi, 0, y + 2);
  p.p(R.ice.hi, 2, y + 1);
  // fountain of sea-veil behind the shoulders
  const k = ps.ph & 1;
  p.r(R.teal.dark, -9, y + 1, 3, 10);
  p.r(R.teal.mid, -9, y + 1, 1, 7);
  p.r(R.teal.dark, 6, y + 1, 3, 10);
  p.r(R.teal.mid, 6, y + 1, 1, 7);
  p.p(R.ice.hi, -9, y + 11 + k);
  p.p(R.ice.hi, 8, y + 10 + k);
  p.p(R.teal.hi, -6, y - 2 + k);
  p.p(R.teal.hi, 6, y - 3 + k);
}
function miraWaves(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop;
  const hem = m.hipY + m.legH - 3;
  // wave crest on the robe hem
  p.r(R.ice.light, -7, hem, 4, 1);
  p.r(R.ice.mid, -3, hem, 4, 1);
  p.r(R.ice.light, 1, hem, 4, 1);
  p.r(R.teal.hi, -5, hem - 1, 2, 1);
  p.r(R.teal.hi, 2, hem - 1, 2, 1);
  // water droplets
  const t = ps.ph & 1;
  p.p('#7fd6c8', -11, y + 4 + t);
  p.p('#d2fbff', -12, y + 3 + t);
  p.p('#7fd6c8', 11, y + 10 - t);
  p.p('#d2fbff', 12, y + 11 - t);
  p.p('#7fd6c8', -10, y + 18);
}
function kailScarf(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop;
  const s = ps.ph < 2 ? 0 : 1;
  // wind-swept feather scarf
  p.r(R.bone.light, -8, y + 1, 5, 2);
  p.r(R.bone.mid, -11, y + 2 + s, 4, 2);
  p.r(R.bone.light, -13, y + 3 + s, 3, 1);
  p.r(R.bone.dark, -9, y + 3 + s, 3, 1);
  p.p(R.storm.light, -14, y + 4 + s);
  // quiver of short javelins
  p.r(R.wood.dark, -8, y - 2, 2, 9);
  p.r(R.wood.mid, -8, y - 2, 1, 7);
  p.p(R.steel.light, -8, y - 3);
  p.p(R.steel.light, -7, y - 4);
  // chest strap
  p.r(R.leather.dark, -4, y + 3, 2, 8);
  p.p(R.gold.hi, -4, y + 6);
  p.p(R.gold.mid, -4, y + 8);
}
function kailWind(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop;
  const t = ps.ph;
  // wind goggles pushed up on the brow
  p.r(R.steel.dark, -3, y - 27, 2, 2);
  p.r(R.steel.light, -3, y - 27, 1, 1);
  p.r(R.steel.dark, 1, y - 27, 2, 2);
  p.r(R.steel.light, 1, y - 27, 1, 1);
  p.p(R.ice.hi, -3, y - 26);
  p.p(R.ice.hi, 1, y - 26);
  p.r(R.leather.mid, -5, y - 26, 2, 1);
  // wind streaks
  p.p('#e6ecff', -11 - (t & 1), y + 10);
  p.p('#e6ecff', 10, y + 2 + (t & 1));
  p.p(R.storm.mid, -9, y + 15);
  p.p(R.gold.hi, 6, y - 4);
}
function sunDisc(p: Pen, m: M): void {
  const y = m.torsoTop - 4;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    p.p(R.gold.mid, Math.round(Math.cos(a) * 8), Math.round(y + Math.sin(a) * 8));
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    p.p(R.gold.dark, Math.round(Math.cos(a) * 10), Math.round(y + Math.sin(a) * 10));
  }
  p.p(R.gold.hi, 0, y - 9);
}
function backIcicles(p: Pen, m: M): void {
  const y = m.torsoTop;
  const list: [number, number][] = [[-9, 8], [-7, 5], [6, 7], [8, 4]];
  for (const [x, h] of list) {
    p.r(R.ice.dark, x, y + 8 - h, 2, h);
    p.r(R.ice.mid, x, y + 8 - h, 1, h - 2);
    p.p(R.ice.hi, x, y + 8 - h);
  }
}
function shardSpikes(p: Pen, m: M): void {
  const y = m.torsoTop;
  const cr = R.crystal;
  const list: [number, number][] = [[-19, 14], [-14, 9], [13, 12], [18, 7]];
  for (const [x, h] of list) {
    p.r(cr.dark, x, y + 14 - h, 4, h);
    p.r(cr.mid, x, y + 14 - h, 2, h - 2);
    p.r(cr.light, x, y + 14 - h, 1, h - 4);
    p.p(cr.hi, x, y + 14 - h);
  }
}
function cloudPuffs(p: Pen, m: M): void {
  const y = m.torsoTop;
  const sc = R.storm;
  const list: [number, number, number][] = [[-14, y + 9, 6], [14, y + 8, 6], [-17, y + 26, 5], [17, y + 26, 5]];
  for (const [cx, cy, r] of list) {
    p.ell(sc.dark, cx, cy, r, r * 0.7);
    p.ell(sc.mid, cx - 1, cy - 1, r * 0.75, r * 0.5);
    p.p(sc.hi, cx - 2, cy - 2);
  }
}
function stormSpark(p: Pen, m: M, ps: Pose): void {
  const oy = m.torsoTop - 9 + (ps.ph & 1);
  p.p('#ffffff', 6, oy);
  p.p('#e6ecff', 8, oy + 2);
  p.p(R.storm.hi, 4, oy - 2);
  p.p('#fff6a0', 9, oy - 3);
  p.p(R.storm.light, -9, oy + 6);
  p.p(R.storm.mid, -11, oy + 12);
}
function voidHalo(p: Pen, m: M, ps: Pose): void {
  const cy = m.torsoTop - 6 + (ps.ph & 1);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    p.p(i % 3 === 0 ? '#ffffff' : '#a898ff', Math.round(Math.cos(a) * 9), Math.round(cy + Math.sin(a) * 3.4));
  }
  p.p('#d8ccff', -10, cy + 12);
  p.p('#8f7ae6', 9, cy + 16);
  p.p('#ffffff', -7, cy + 20);
}
// ---- boss hooks
function backSpikes(p: Pen, m: M): void {
  const y = m.torsoTop;
  for (const s of [-1, 1]) {
    const x = s < 0 ? -19 : 15;
    p.r(R.iron.dark, x, y + 2, 4, 10);
    p.r(R.iron.mid, x, y + 2, 2, 8);
    p.r(R.iron.light, x + (s < 0 ? 2 : 0), y - 2, 2, 5);
    p.p(R.iron.hi, x + (s < 0 ? 2 : 1), y - 3);
    p.r(R.iron.dark, x + (s < 0 ? 2 : -1), y + 4, 2, 4);
  }
  p.r(R.gold.mid, -4, y + 4, 3, 3);
  p.p(R.gold.hi, -4, y + 4);
}
function frostAura(p: Pen, m: M): void {
  const y = m.torsoTop;
  const ic = R.ice;
  const list: [number, number, number][] = [[-21, 16, 4], [-16, 11, 3], [16, 14, 4], [20, 8, 3]];
  for (const [x, h, w] of list) {
    p.r(ic.dark, x, y + 12 - h, w, h);
    p.r(ic.mid, x, y + 12 - h, w - 1, h - 2);
    p.r(ic.light, x, y + 12 - h, 1, h - 4);
    p.p(ic.hi, x, y + 12 - h);
  }
  p.p(ic.hi, -24, y - 2);
  p.p(ic.light, 23, y - 6);
  p.p(ic.hi, -20, y + 26);
}
function emberCape(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop;
  const k = ps.ph & 1;
  p.ell(R.fire.dark, -18, y + 12, 6, 10);
  p.ell(R.fire.mid, -19, y + 11, 4, 7);
  p.ell(R.fire.light, -20, y + 9, 2, 4);
  p.p(R.fire.hi, -20, y + 6);
  p.p(R.fire.hi, -24, y - 2 - k);
  p.p(R.fire.light, -15, y - 6 + k);
  p.p(R.fire.mid, -22, y + 20 + k);
  p.p(R.fire.hi, -11, y - 9);
}
function goldenHalo(p: Pen, m: M, ps: Pose): void {
  const cy = m.torsoTop - 14 + (ps.ph & 1);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const xx = Math.round(Math.cos(a) * 16);
    const yy = Math.round(cy + Math.sin(a) * 16 * 0.42 - 6);
    p.r(R.gold.dark, xx, yy, 2, 1);
    if (i % 4 === 0) p.p(R.gold.hi, xx, yy);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    p.p(R.gold.light, Math.round(Math.cos(a) * 21), Math.round(cy - 6 + Math.sin(a) * 9));
  }
}
function waveAura(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop;
  const k = ps.ph & 1;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = s * (20 + i);
      const yy = y + 4 + i * 9 + k * 2;
      p.ell(R.sea.dark, x, yy, 3.4, 5);
      p.ell(R.sea.mid, x - s * 0.5, yy - 1, 2.4, 3.6);
      p.p(R.sea.hi, x - 1, yy - 3);
      p.p(R.jade.mid, x + s, yy + 3);
    }
  }
  p.ell(R.sea.dark, -8, y + 26, 14, 5);
  p.ell(R.sea.deep, -6, y + 27, 10, 3);
}
function sandSwirl(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop;
  const k = ps.ph;
  const sand = R.sand;
  for (let i = 0; i < 14; i++) {
    const xx = -22 + i * 3 + (k & 1);
    const yy = y + 22 + Math.round(Math.sin(i * 0.7 + k) * 4);
    p.r(sand.dark, xx, yy, 3, 2);
    p.r(sand.mid, xx, yy, 2, 1);
    if (i % 3 === 0) p.p(sand.hi, xx, yy);
  }
  p.ell(sand.mid, 0, y - 10, 10, 10);
  p.ell(sand.light, -1, y - 11, 8, 8);
  p.ell(sand.hi, -3, y - 14, 3, 3);
}
function orbitShards(p: Pen, m: M, ps: Pose): void {
  const cy = m.torsoTop - 6;
  const cr = R.crystal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + (ps.ph * Math.PI) / 8;
    const xx = Math.round(Math.cos(a) * 24);
    const yy = Math.round(cy + Math.sin(a) * 8);
    p.r(cr.dark, xx - 2, yy, 4, 5);
    p.r(cr.mid, xx - 1, yy, 2, 4);
    p.r(cr.hi, xx - 1, yy, 1, 1);
    p.p('#ffffff', xx, yy + 1);
  }
}
function stormClouds(p: Pen, m: M): void {
  const y = m.torsoTop;
  const sc = R.storm;
  const list: [number, number, number][] = [[-20, y + 6, 6], [-8, y + 1, 7], [10, y + 1, 7], [21, y + 7, 6], [-16, y + 28, 6], [18, y + 28, 6]];
  for (const [cx, cy, r] of list) {
    p.ell(sc.dark, cx, cy, r, r * 0.7);
    p.ell(sc.mid, cx - 1, cy - 1, r * 0.8, r * 0.55);
    p.ell(sc.light, cx - 2, cy - 2, r * 0.4, r * 0.3);
    p.p(sc.hi, cx - 2, cy - 3);
  }
  for (let i = 0; i < 8; i++) {
    const xx = -22 + i * 6;
    p.r(sc.light, xx, y + 12 + (i % 3) * 4, 1, 3);
  }
}
function lightningPost(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop;
  const t = ps.ph & 1;
  p.p('#fff6a0', 12, y - 22 - t);
  p.p('#fff6a0', 14, y - 20);
  p.p('#ffffff', 15, y - 21 - t);
  p.p('#fff6a0', 10, y - 23);
  p.p(R.storm.hi, 13, y - 21 + t);
  p.p('#fff6a0', -16, y + 26);
  p.p(R.storm.hi, 16, y + 25);
}
function crescentMoon(p: Pen, m: M): void {
  const cy = m.torsoTop - 6;
  p.ell(R.storm.dark, 0, cy, 17, 17);
  p.ell(R.storm.mid, -1, cy - 1, 15, 15);
  p.ell(R.storm.light, -8, cy - 5, 6, 6);
  p.ell('#120e26', 5, cy - 3, 13, 13);
  p.ell('#120e26', 8, cy - 2, 10, 10);
  p.p('#c8b8ff', -12, cy - 6);
  p.p('#ffffff', -8, cy + 8);
  p.p('#8f7ae6', -13, cy + 4);
}
function nightWisps(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop;
  const t = ps.ph & 1;
  for (let i = 0; i < 4; i++) {
    const xx = -18 + i * 11 + (t * (i & 1 ? 1 : -1));
    const yy = y + 30 + (i & 1) * 2;
    p.r(R.night.dark, xx, yy, 4, 3);
    p.r(R.voidr.mid, xx + 1, yy, 2, 1);
  }
  p.p('#c8b8ff', -22, y + 8 + t);
  p.p('#ffffff', 22, y + 18 - t);
  p.p('#8f7ae6', -14, y - 2);
}
function starHalo(p: Pen, m: M, ps: Pose): void {
  const cy = m.torsoTop - 8;
  const t = ps.ph;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + (t * Math.PI) / 24;
    const xx = Math.round(Math.cos(a) * 22);
    const yy = Math.round(cy + Math.sin(a) * 13);
    const col = i % 3 === 0 ? '#fff2c4' : i % 3 === 1 ? '#d8ccff' : R.gold.light;
    p.r(col, xx - 1, yy, 2, 2);
    p.p('#ffffff', xx - 1, yy);
    if (i % 4 === 0) {
      p.p(col, xx - 2, yy - 1);
      p.p(col, xx + 2, yy + 1);
    }
  }
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    p.p(R.gold.dark, Math.round(Math.cos(a) * 12), Math.round(cy - 12 + Math.sin(a) * 4));
  }
}
function starDust(p: Pen, m: M, ps: Pose): void {
  const y = m.torsoTop;
  const t = ps.ph;
  p.p('#ffffff', 10, y - 14 - (t & 1));
  p.p('#d8ccff', -12, y - 4 + (t & 1));
  p.p(R.gold.hi, 14, y + 6 - (t & 1));
  p.p('#d8ccff', -15, y + 14 + (t & 1));
  p.p('#ffffff', 6, y - 22 + (t & 1));
  p.p(R.gold.light, 16, y + 16);
}

// ============================================================ enemy configs ==
const ENEMY_ART: Record<string, ArtSpec> = {
  goblin: biped({ cls: 'sm', skin: R.moss, body: R.leather, trim: R.rust, legs: R.leather, boots: R.leather, sleeve: R.leather, head: 'goblin', eyes: '#ffe27a', weapon: 'dagger', wR: R.steel, wTrim: R.rust }),
  wolfrider: { w: 46, h: 38, draw: drawWolfrider },
  orc: biped({ cls: 'md', skin: R.moss, body: R.leather, trim: R.iron, legs: R.leather, boots: R.leather, sleeve: R.moss, head: 'orc', eyes: '#ffb04a', weapon: 'axe', wR: R.iron, wTrim: R.iron, pauldron: R.iron }),
  shaman: biped({ cls: 'md', skin: R.moss, body: R.green, trim: R.bone, sleeve: R.green, head: 'mask', headR: R.bone, hatR: R.green, eyes: '#ffd76a', weapon: 'staff', wR: R.wood, glow: '#96c96a', robe: true }),
  healer: biped({ cls: 'md', skin: R.skin, body: R.moss, trim: R.bone, sleeve: R.moss, head: 'hood', headR: R.moss, eyes: '#e8ffd0', weapon: 'staff', wR: R.wood, glow: '#c4e896', robe: true }),
  ogre: biped({ cls: 'lg', skin: R.skin, body: R.leather, trim: R.iron, legs: R.leather, boots: R.leather, sleeve: R.skin, head: 'ogre', eyes: '#ffb04a', weapon: 'club', wR: R.wood, wTrim: R.iron, belly: true, pauldron: R.leather }),
  orc_armored: biped({ cls: 'lg', skin: R.moss, body: R.iron, trim: R.gold, legs: R.iron, boots: R.iron, sleeve: R.iron, head: 'helm', headR: R.iron, plume: R.crimson, eyes: '#ffb04a', weapon: 'axe', wR: R.steel, wTrim: R.gold, off: 'tower', oR: R.iron, emblem: '#c33a36', pauldron: R.iron }),
  bat: { w: 30, h: 26, draw: drawBat },
  golem: { w: 40, h: 44, draw: drawGolem },
  skeleton: biped({ cls: 'sm', skin: R.bone, body: R.bone, trim: R.rust, legs: R.bone, boots: R.rust, sleeve: R.bone, head: 'skull', eyes: '#7fd6ff', weapon: 'sword', wR: R.rust, wTrim: R.rust }),
  cultist: biped({ cls: 'md', skin: R.skin, body: R.crimson, trim: R.gold, sleeve: R.crimson, head: 'hood', headR: R.crimson, eyes: '#ffd76a', weapon: 'dagger', wR: R.steel, glow: '#f08a2e', robe: true }),
  drake: { w: 42, h: 36, draw: drawDrake },
  boss1: biped({ cls: 'boss', skin: R.moss, body: R.leather, trim: R.gold, legs: R.leather, boots: R.iron, sleeve: R.moss, head: 'ogreking', eyes: '#ffb04a', weapon: 'club', wR: R.wood, wTrim: R.iron, belly: true, pauldron: R.iron, cape: R.crimson, pre: backSpikes, gem: '#e05445' }),
  boss2: biped({ cls: 'boss', skin: R.ice, body: R.iron, trim: R.gold, legs: R.iron, boots: R.iron, sleeve: R.iron, head: 'horned', headR: R.iron, hatR: R.steel, plume: R.storm, eyes: '#8fd1ff', weapon: 'greataxe', wR: R.steel, wTrim: R.gold, off: 'tower', oR: R.iron, emblem: '#8fd1ff', cape: R.night, pauldron: R.iron, pre: frostAura }),
  boss3: biped({ cls: 'boss', skin: R.ash, body: R.ash, trim: R.gold, legs: R.ash, boots: R.ash, sleeve: R.ash, head: 'flame', headR: R.ember, eyes: '#ffd76a', weapon: 'greatsword', wR: R.magma, wTrim: R.gold, cape: R.crimson, pauldron: R.ember, pre: emberCape }),
  boss4: { w: 66, h: 58, draw: drawBoss4 },
  // ---- Crown & Conspiracy / Long Night
  oathbreaker: biped({ cls: 'md', skin: R.skin, body: R.iron, trim: R.gold, legs: R.iron, boots: R.iron, sleeve: R.iron, head: 'helm', headR: R.iron, plume: R.bone, eyes: '#ff8a5a', weapon: 'greatsword', wR: R.steel, cape: R.bone, pauldron: R.iron, off: 'kite', oR: R.iron, emblem: '#c9bfa6' }),
  inquisitor: biped({ cls: 'md', skin: R.skin, body: R.bone, trim: R.gold, sleeve: R.bone, head: 'mitre', headR: R.skin, eyes: '#ffe9a0', weapon: 'staff', wR: R.gold, glow: '#ff8a2e', robe: true, gem: '#e05445' }),
  chaplain: biped({ cls: 'md', skin: R.skin, body: R.bone, trim: R.crimson, sleeve: R.bone, head: 'hood', headR: R.bone, eyes: '#ffe9a0', weapon: 'staff', wR: R.gold, glow: '#ffd76a', robe: true }),
  eclipse: { w: 32, h: 28, draw: drawEclipse },
  duskblade: biped({ cls: 'md', skin: R.skin, body: R.night, trim: R.violet, legs: R.night, boots: R.night, sleeve: R.night, head: 'hood', headR: R.night, eyes: '#c8b8ff', weapon: 'dagger', wR: R.steel, cape: R.violet }),
  boss5: biped({ cls: 'boss', skin: R.skin, body: R.bone, trim: R.gold, sleeve: R.bone, head: 'mitre', headR: R.skin, eyes: '#ffe9a0', weapon: 'staff', wR: R.gold, glow: '#ffe9a0', robe: true, cape: R.crimson, gem: '#e05445', pre: goldenHalo }),
  boss6: biped({ cls: 'boss', float: true, robe: true, skin: R.voidr, body: R.night, trim: R.violet, sleeve: R.night, head: 'void', headR: R.voidr, eyes: '#d8ccff', cape: R.ink, pre: crescentMoon, post: nightWisps }),
  // ---- The Far Flames
  drowned: biped({ cls: 'md', skin: R.teal, body: R.sea, trim: R.bone, legs: R.sea, boots: R.rust, sleeve: R.teal, head: 'drowned', headR: R.sea, eyes: '#7fd6c8', weapon: 'spear', wR: R.rust }),
  siren: { w: 30, h: 40, draw: drawSiren },
  crab: { w: 36, h: 28, draw: drawCrab },
  boss7: biped({ cls: 'boss', skin: R.teal, body: R.sea, trim: R.bone, sleeve: R.sea, head: 'drowned', headR: R.sea, eyes: '#7fd6c8', weapon: 'trident', wR: R.bone, wTrim: R.gold, robe: true, cape: R.jade, pre: waveAura }),
  sandguard: biped({ cls: 'md', skin: R.sand, body: R.sand, trim: R.gold, legs: R.sand, boots: R.sand, sleeve: R.sand, head: 'mummy', eyes: '#ffd76a', weapon: 'sword', wR: R.gold, wTrim: R.gold, off: 'kite', oR: R.rust, oTrim: R.gold, emblem: '#f2c24b' }),
  scorpion: { w: 42, h: 30, draw: drawScorpion },
  duskpriest: biped({ cls: 'md', skin: R.skin, body: R.violet, trim: R.gold, sleeve: R.violet, head: 'hood', headR: R.violet, eyes: '#ffd76a', weapon: 'staff', wR: R.gold, glow: '#ff8a2e', robe: true, pre: sunDisc }),
  boss8: biped({ cls: 'boss', skin: R.sand, body: R.sand, trim: R.gold, sleeve: R.sand, head: 'pharaoh', headR: R.sand, eyes: '#ffd76a', weapon: 'staff', wR: R.gold, glow: '#ffd76a', robe: true, cape: R.lapis, gem: '#3f8f58', pre: sandSwirl }),
  icehusk: biped({ cls: 'md', skin: R.ice, body: R.steel, trim: R.ice, legs: R.ice, boots: R.ice, sleeve: R.ice, head: 'frost', headR: R.ice, eyes: '#d8f6ff', weapon: 'sword', wR: R.ice, wTrim: R.steel, pre: backIcicles }),
  frostshade: { w: 32, h: 34, draw: drawFrostshade },
  mammoth: { w: 52, h: 42, draw: drawMammoth },
  boss9: biped({ cls: 'boss', skin: R.ice, body: R.ice, trim: R.steel, legs: R.ice, boots: R.ice, sleeve: R.ice, head: 'frost', headR: R.ice, eyes: '#f4fbff', weapon: 'hammer', wR: R.ice, wTrim: R.steel, off: 'tower', oR: R.ice, emblem: '#d8f6ff', pauldron: R.ice, pre: frostAura }),
  shardling: { w: 22, h: 20, draw: drawShardling },
  gemeye: { w: 32, h: 30, draw: drawGemeye },
  crystalwarden: biped({ cls: 'lg', skin: R.crystal, body: R.crystal, trim: R.ice, legs: R.crystal, boots: R.crystal, sleeve: R.crystal, head: 'crystal', eyes: '#e8ffff', weapon: 'sword', wR: R.crystal, wTrim: R.ice, off: 'tower', oR: R.crystal, emblem: '#e8ffff', pre: shardSpikes }),
  boss10: biped({ cls: 'boss', skin: R.crystal, body: R.crystal, trim: R.ice, legs: R.crystal, boots: R.crystal, sleeve: R.crystal, head: 'crystal', eyes: '#e8ffff', weapon: 'greatsword', wR: R.crystal, wTrim: R.ice, off: 'tower', oR: R.crystal, emblem: '#ffffff', pauldron: R.crystal, pre: orbitShards }),
  harpy: { w: 34, h: 36, draw: drawHarpy },
  cloudknight: biped({ cls: 'lg', skin: R.skin, body: R.steel, trim: R.gold, legs: R.steel, boots: R.steel, sleeve: R.steel, head: 'helm', headR: R.steel, plume: R.storm, eyes: '#e6ecff', weapon: 'lance', wR: R.steel, wTrim: R.gold, off: 'kite', oR: R.storm, emblem: '#ffe9a0', cape: R.storm, pauldron: R.steel, pre: cloudPuffs }),
  stormcaller: biped({ cls: 'md', skin: R.skin, body: R.storm, trim: R.gold, sleeve: R.storm, head: 'hood', headR: R.storm, eyes: '#e6ecff', weapon: 'staff', wR: R.wood, glow: '#e6ecff', robe: true, post: stormSpark }),
  boss11: biped({ cls: 'boss', skin: R.storm, body: R.night, trim: R.gold, legs: R.night, boots: R.storm, sleeve: R.night, head: 'storm', headR: R.storm, eyes: '#fff6a0', weapon: 'trident', wR: R.storm, wTrim: R.gold, cape: R.storm, pauldron: R.storm, pre: stormClouds, post: lightningPost }),
  starling: { w: 24, h: 24, draw: drawStarling },
  voidpriest: biped({ cls: 'md', skin: R.skin, body: R.voidr, trim: R.violet, sleeve: R.voidr, head: 'void', headR: R.voidr, eyes: '#d8ccff', weapon: 'staff', wR: R.ash, glow: '#a898ff', robe: true, pre: voidHalo }),
  meteorite: { w: 44, h: 46, draw: drawMeteorite },
  boss12: biped({ cls: 'boss', float: true, robe: true, skin: R.voidr, body: R.voidr, trim: R.gold, sleeve: R.voidr, head: 'void', headR: R.voidr, eyes: '#ffffff', weapon: 'staff', wR: R.gold, glow: '#e8e0ff', cape: R.night, pre: starHalo, post: starDust }),
  // ---- Act III · Beyond the Embers (V2.0)
  mirefang: biped({ cls: 'sm', skin: R.wolf, body: R.moss, trim: R.rust, legs: R.wolf, boots: R.rust, sleeve: R.wolf, head: 'orc', eyes: '#c4e896', weapon: 'dagger', wR: R.wraith, wTrim: R.teal }),
  bogshade: biped({ cls: 'md', float: true, robe: true, skin: R.wraith, body: R.sea, trim: R.bone, sleeve: R.sea, head: 'hood', headR: R.sea, eyes: '#7fd6c8', weapon: 'scythe', wR: R.rust, wTrim: R.bone, glow: '#7fd6c8', pre: waveAura }),
  bogwarden: biped({ cls: 'md', skin: R.rust, body: R.sea, trim: R.bone, legs: R.sea, boots: R.rust, sleeve: R.rust, head: 'mask', headR: R.bone, hatR: R.sea, eyes: '#ffd76a', weapon: 'spear', wR: R.wood, wTrim: R.bone, off: 'tower', oR: R.crimson, emblem: '#7fd6c8', pauldron: R.rust }),
  mirepriest: biped({ cls: 'md', skin: R.skin, body: R.green, trim: R.bone, sleeve: R.green, head: 'hood', headR: R.green, eyes: '#c4e896', weapon: 'staff', wR: R.wood, glow: '#a6e09a', robe: true }),
  clockwork: biped({ cls: 'md', skin: R.bronze, body: R.bronze, trim: R.gold, legs: R.iron, boots: R.iron, sleeve: R.iron, head: 'helm', headR: R.bronze, plume: R.storm, eyes: '#8fd6ff', weapon: 'mace', wR: R.steel, wTrim: R.gold, off: 'tower', oR: R.bronze, emblem: '#8fd6ff', pauldron: R.bronze }),
  furnaceknight: biped({ cls: 'lg', skin: R.ash, body: R.iron, trim: R.magma, legs: R.iron, boots: R.ash, sleeve: R.iron, head: 'horned', headR: R.iron, hatR: R.magma, plume: R.fire, eyes: '#ffd76a', weapon: 'greataxe', wR: R.magma, wTrim: R.gold, pauldron: R.iron, cape: R.ember, pre: emberCape }),
  bomber: biped({ cls: 'sm', skin: R.magma, body: R.ember, trim: R.gold, legs: R.ember, boots: R.rust, sleeve: R.magma, head: 'goblin', eyes: '#fff2c4', weapon: 'club', wR: R.iron, wTrim: R.magma, belly: true }),
  emberling: biped({ cls: 'sm', skin: R.magma, body: R.fire, trim: R.gold, legs: R.ember, boots: R.ember, sleeve: R.fire, head: 'goblin', eyes: '#fff2c4', weapon: 'dagger', wR: R.fire, wTrim: R.gold }),
  flamewraith: biped({ cls: 'md', float: true, robe: true, skin: R.magma, body: R.ember, trim: R.gold, sleeve: R.ember, head: 'hood', headR: R.ember, eyes: '#ffe9a0', weapon: 'staff', wR: R.wood, wTrim: R.gold, glow: '#ffb04a', pre: emberCape }),
  halochampion: biped({ cls: 'lg', skin: R.skin, body: R.bone, trim: R.gold, legs: R.bone, boots: R.gold, sleeve: R.bone, pauldron: R.gold, head: 'crown', headR: R.gold, plume: R.crimson, gem: '#e05445', eyes: '#fff2c4', weapon: 'greatsword', wR: R.gold, wTrim: R.crimson, off: 'kite', oR: R.bone, oTrim: R.gold, emblem: '#e05445', pre: goldenHalo }),
  voidherald: biped({ cls: 'md', skin: R.voidr, body: R.voidr, trim: R.gold, sleeve: R.voidr, head: 'void', headR: R.voidr, eyes: '#d8ccff', weapon: 'staff', wR: R.ash, glow: '#a898ff', robe: true, cape: R.night, pre: voidHalo }),
  cinderlord: biped({ cls: 'lg', skin: R.ash, body: R.ember, trim: R.gold, legs: R.ash, boots: R.iron, sleeve: R.ember, head: 'horned', headR: R.iron, hatR: R.ember, plume: R.fire, eyes: '#ffd76a', weapon: 'hammer', wR: R.magma, wTrim: R.gold, cape: R.crimson, pauldron: R.ember, pre: backSpikes }),
  boss13: biped({ cls: 'boss', float: true, robe: true, skin: R.wraith, body: R.sea, trim: R.bone, sleeve: R.sea, head: 'drowned', headR: R.sea, eyes: '#7fd6c8', weapon: 'scythe', wR: R.rust, wTrim: R.bone, cape: R.jade, pre: waveAura }),
  boss14: biped({ cls: 'boss', skin: R.bronze, body: R.iron, trim: R.gold, legs: R.iron, boots: R.bronze, sleeve: R.iron, head: 'helm', headR: R.bronze, plume: R.magma, eyes: '#8fd6ff', weapon: 'hammer', wR: R.magma, wTrim: R.gold, off: 'tower', oR: R.bronze, emblem: '#ffd76a', cape: R.ember, pauldron: R.iron, pre: backSpikes }),
  boss15: biped({ cls: 'boss', float: true, robe: true, skin: R.magma, body: R.fire, trim: R.gold, sleeve: R.ember, head: 'flame', headR: R.ember, eyes: '#ffffff', weapon: 'greatsword', wR: R.magma, wTrim: R.gold, cape: R.crimson, pauldron: R.gold, pre: goldenHalo, post: starDust }),
};


export function buildEnemySprite(id: string, frame = 0): HTMLCanvasElement {
  const sp = ENEMY_ART[id] ?? ENEMY_ART.goblin;
  const a = new Art(sp.w, sp.h);
  sp.draw(a, frame & 3);
  return a.finish();
}

// ================================================================== heroes ===
const HERO_CFG: Record<string, Biped> = {
  arthur: { cls: 'hero', skin: R.skin, body: R.steel, trim: R.gold, legs: R.steel, boots: R.steel, sleeve: R.steel, pauldron: R.gold, cape: R.crimson, head: 'crown', headR: R.steel, plume: R.crimson, gem: '#e05445', eyes: '#c8e8ff', weapon: 'greatsword', wR: R.steel, wTrim: R.gold, post: arthurFlame },
  lyra: { cls: 'hero', skin: R.skin, body: R.green, trim: R.gold, legs: R.leather, boots: R.leather, sleeve: R.green, head: 'human', hair: R.rust, eyes: '#2a3a26', cape: R.green, weapon: 'bow', wR: R.wood, pre: lyraQuiver, post: lyraLeaf },
  sera: { cls: 'hero', skin: R.skin, body: R.violet, trim: R.gold, sleeve: R.violet, robe: true, head: 'hood', headR: R.violet, eyes: '#d8ccff', weapon: 'staff', wR: R.violet, glow: '#c8b8ff', cape: R.night, pre: seraStars, post: seraOrbit },
  livia: { cls: 'hero', skin: R.skin, body: R.bone, trim: R.gold, sleeve: R.bone, robe: true, head: 'human', hair: R.gold, eyes: '#8a6a2a', weapon: 'staff', wR: R.gold, glow: '#ffe9a0', cape: R.bone, pre: liviaHalo, post: liviaMotes },
  mira: { cls: 'hero', skin: R.skin, body: R.teal, trim: R.ice, sleeve: R.teal, robe: true, head: 'human', hair: R.jade, eyes: '#1f5a6a', weapon: 'staff', wR: R.teal, glow: '#7fd6c8', cape: R.ice, pre: miraCrown, post: miraWaves },
  kail: { cls: 'hero', skin: R.skin, body: R.leather, trim: R.gold, legs: R.leather, boots: R.wood, sleeve: R.sand, pauldron: R.steel, head: 'human', hair: R.wood, eyes: '#2a2a2a', weapon: 'spear', wR: R.steel, wTrim: R.gold, pre: kailScarf, post: kailWind },
};

export function heroCanvas(id = 'arthur', frame = 0): HTMLCanvasElement {
  const cfg = HERO_CFG[id] ?? HERO_CFG.arthur;
  const m = MET[cfg.cls];
  const a = new Art(m.w, m.h);
  drawBiped(a, cfg, frame & 3, m);
  return a.finish();
}

// ================================================================ soldiers ===
const TROOP_CFG: Record<string, Biped> = {
  militia: { cls: 'hero', skin: R.skin, body: R.leather, trim: R.iron, legs: R.wood, boots: R.leather, sleeve: R.leather, head: 'human', hair: R.wood, eyes: '#2a1a22', weapon: 'spear', wR: R.steel, wTrim: R.iron },
  guard: { cls: 'hero', skin: R.skin, body: R.steel, trim: R.gold, legs: R.steel, boots: R.leather, sleeve: R.steel, head: 'helm', headR: R.steel, eyes: '#ffe27a', weapon: 'spear', wR: R.steel, wTrim: R.gold, off: 'kite', oR: R.crimson, emblem: '#f2c24b' },
  veteran: { cls: 'hero', skin: R.skin, body: R.steel, trim: R.gold, legs: R.steel, boots: R.steel, sleeve: R.steel, pauldron: R.gold, head: 'helm', headR: R.steel, plume: R.crimson, eyes: '#ffe27a', weapon: 'sword', wR: R.steel, wTrim: R.gold, off: 'kite', oR: R.crimson, emblem: '#ffe9a0', cape: R.crimson },
  champion: { cls: 'hero', skin: R.skin, body: R.steel, trim: R.gold, legs: R.steel, boots: R.steel, sleeve: R.steel, pauldron: R.gold, cape: R.crimson, head: 'crown', headR: R.steel, plume: R.crimson, gem: '#e05445', eyes: '#ffe27a', weapon: 'greatsword', wR: R.steel, wTrim: R.gold, off: 'tower', oR: R.steel, emblem: '#e05445' },
  templar: { cls: 'hero', skin: R.skin, body: R.bone, trim: R.gold, sleeve: R.bone, robe: true, head: 'helm', headR: R.gold, plume: R.bone, eyes: '#ffe9a0', weapon: 'mace', wR: R.gold, wTrim: R.gold, off: 'kite', oR: R.bone, oTrim: R.gold, emblem: '#e05445', cape: R.bone, pre: goldenHalo },
  berserker: { cls: 'hero', skin: R.skin, body: R.leather, trim: R.iron, legs: R.leather, boots: R.leather, sleeve: R.skin, pauldron: R.iron, cape: R.crimson, head: 'horned', headR: R.iron, hatR: R.bone, eyes: '#ff5a4a', weapon: 'greataxe', wR: R.steel, wTrim: R.iron },
  guardian: { cls: 'lg', skin: R.ember, body: R.gold, trim: R.ember, legs: R.gold, boots: R.gold, sleeve: R.gold, pauldron: R.gold, cape: R.crimson, head: 'crown', headR: R.gold, plume: R.ember, gem: '#e05445', eyes: '#fff2c4', weapon: 'greatsword', wR: R.gold, wTrim: R.ember, off: 'tower', oR: R.gold, emblem: '#fff2c4', pre: emberCape },
};

export function troopSprite(kind: 'barracks' | 'guardian', level: number, spec: string | null, frame = 0): HTMLCanvasElement {
  let cfg: Biped;
  if (kind === 'guardian') cfg = TROOP_CFG.guardian;
  else if (spec === 'templar') cfg = TROOP_CFG.templar;
  else if (spec === 'berserker') cfg = TROOP_CFG.berserker;
  else cfg = level >= 4 ? TROOP_CFG.champion : level >= 3 ? TROOP_CFG.veteran : level >= 2 ? TROOP_CFG.guard : TROOP_CFG.militia;
  const m = MET[cfg.cls];
  const a = new Art(m.w, m.h);
  drawBiped(a, cfg, frame & 3, m);
  return a.finish();
}

// keep poseOf exported through this module for callers that animate manually
export { poseOf };
