// ============================================================================
// Emberguard — shared pixel rig for humanoid actors (v2)
// All bipeds (enemies, soldiers, bosses) are assembled from one anatomical
// template: 5 size classes × 5-tone ramps (RAMP) × 4-frame walk cycle.
// Coordinates are local: x = 0 is the body centre line, y = 0 is the ground
// (negative is up). Each public drawer allocates its own canvas and passes
// the ground anchor to drawBiped().
// ============================================================================
import { Art, RAMP, ramp, type Ramp } from './art';

export { RAMP, ramp, type Ramp };

// ------------------------------------------------------------- extra ramps ---
export const R = {
  ...RAMP,
  sand: ramp('#6e5536', '#9a7a4c', '#c9a56a', '#e6c98f', '#f8e6b8'),
  rust: ramp('#3a2a22', '#5e4030', '#8a6044', '#b08050', '#d0a070'),
  wolf: ramp('#2f2a3a', '#463f55', '#6a6078', '#938aa0', '#c8c0d2'),
  storm: ramp('#25255c', '#3a3a8e', '#6666cc', '#9aa4f0', '#e6ecff'),
  crystal: ramp('#1a4458', '#267088', '#4ec0d6', '#9aeffc', '#e8ffff'),
  magma: ramp('#3a1212', '#6e2018', '#bc381c', '#f07a2e', '#ffd76a'),
  voidr: ramp('#110d2a', '#1d1846', '#33287a', '#5a48c0', '#a898ff'),
  ash: ramp('#1c1a20', '#2c2830', '#443e4a', '#6a6272', '#9a92a2'),
  wraith: ramp('#15303e', '#1f4a5e', '#3a7a94', '#6fc0d8', '#c8f4ff'),
  lapis: ramp('#16285a', '#22407e', '#3568c4', '#6a9af0', '#b8d4ff'),
  jade: ramp('#1f4a40', '#2f6e5c', '#48a080', '#7ad4ac', '#b8f4dc'),
  bronze: ramp('#4a3220', '#6e4a2a', '#a06a38', '#c98f52', '#e8b878'),
  rose: ramp('#6a2348', '#9a3468', '#d05a90', '#f08ab8', '#ffd0e4'),
  sea: RAMP.teal,
};

// -------------------------------------------------------------- size table ---
export type Cls = 'sm' | 'md' | 'lg' | 'hero' | 'boss';

export interface M {
  w: number;   // canvas width
  h: number;   // canvas height
  cx: number;  // body centre x
  gy: number;  // ground y
  legH: number;
  legW: number;
  gap: number;
  tw: number;  // torso width
  th: number;  // torso height
  hw: number;  // head width
  hh: number;  // head height
  aw: number;  // arm width
  ah: number;  // arm length
  hipY: number;
  torsoTop: number;
}

const met = (w: number, h: number, gy: number, legH: number, legW: number, gap: number, tw: number, th: number, hw: number, hh: number, aw: number, ah: number): M => ({
  w, h, cx: w >> 1, gy,
  legH, legW, gap, tw, th, hw, hh, aw, ah,
  hipY: -legH, torsoTop: -legH - th,
});

export const MET: Record<Cls, M> = {
  sm:   met(32, 37, 35, 7, 3, 1, 10, 10, 10, 10, 3, 7),
  md:   met(34, 38, 35, 9, 4, 1, 12, 11, 10, 10, 3, 8),
  lg:   met(44, 48, 45, 11, 6, 2, 18, 14, 11, 10, 5, 10),
  hero: met(34, 46, 43, 10, 4, 1, 12, 11, 10, 10, 3, 9),
  boss: met(58, 62, 59, 15, 8, 3, 24, 18, 14, 13, 6, 13),
};

// ------------------------------------------------------------------ pen ------
export class Pen {
  constructor(readonly a: Art, readonly ox: number, readonly oy: number) {}
  r(c: string, x: number, y: number, w = 1, h = 1): void { this.a.r(c, this.ox + x, this.oy + y, w, h); }
  p(c: string, x: number, y: number): void { this.a.p(c, this.ox + x, this.oy + y); }
  ell(c: string, x: number, y: number, rx: number, ry: number): void { this.a.ell(c, this.ox + x, this.oy + y, rx, ry); }
  ln(c: string, x0: number, y0: number, x1: number, y1: number, t = 1): void { this.a.ln(c, this.ox + x0, this.oy + y0, this.ox + x1, this.oy + y1, t); }
  block(r: Ramp, x: number, y: number, w: number, h: number, bw = 1): void { this.a.block(r, this.ox + x, this.oy + y, w, h, bw); }
  blob(r: Ramp, x: number, y: number, rx: number, ry: number): void { this.a.blob(r, this.ox + x, this.oy + y, rx, ry); }
  /** mirrored horizontal pair of rects around local x = 0 */
  sym(c: string, x: number, y: number, w: number, h: number): void { this.r(c, x, y, w, h); this.r(c, -x - w, y, w, h); }
}

// ------------------------------------------------------------------ pose -----
export interface Pose { ph: number; bob: number; sl: number; sr: number; ll: number; lr: number; }

export function poseOf(f: number): Pose {
  const ph = ((Math.floor(f) % 4) + 4) % 4;
  return {
    ph,
    bob: ph === 1 || ph === 3 ? -1 : 0,
    sl: ph === 0 ? 1 : ph === 2 ? -1 : 0,
    sr: ph === 0 ? -1 : ph === 2 ? 1 : 0,
    ll: ph === 0 ? 1 : 0,
    lr: ph === 2 ? 1 : 0,
  };
}

// ------------------------------------------------------------ biped config ---
export interface Biped {
  cls: Cls;
  skin: Ramp;            // face / hands
  body: Ramp;            // torso armour or robe cloth
  trim?: Ramp;           // belt buckle, sash, emblem, gold bands
  legs?: Ramp;           // trousers / greaves
  boots?: Ramp;          // boots
  sleeve?: Ramp;         // arm sleeves (defaults to body)
  hair?: Ramp;           // hair cap (human head)
  head: string;          // head / headgear archetype
  headR?: Ramp;          // head gear / helm / hood ramp
  hatR?: Ramp;           // secondary head ramp (mask hood, highlights)
  eyes?: string;         // eye glow colour
  gem?: string;          // jewel colour for crowns
  plume?: Ramp;          // helm crest / plume
  weapon?: string;
  wR?: Ramp;
  wTrim?: Ramp;
  glow?: string;
  off?: string;          // off-hand shield kind
  oR?: Ramp;
  oTrim?: Ramp;
  emblem?: string;       // 1px shield emblem
  pauldron?: Ramp;
  cape?: Ramp;
  robe?: boolean;        // long robe instead of visible legs
  float?: boolean;       // spectral: skirt trails below the ground line
  belly?: boolean;
  pre?: (p: Pen, m: M, ps: Pose) => void;
  post?: (p: Pen, m: M, ps: Pose) => void;
}

// -------------------------------------------------------------- helpers ------
function eyeRow(p: Pen, x0: number, hw: number, y: number, col: string, w = 1, h = 1): void {
  const lx = x0 + 2 + (hw > 12 ? Math.floor((hw - 12) / 3) : 0);
  const rx = x0 + hw - 2 - w - (hw > 12 ? Math.floor((hw - 12) / 3) : 0);
  p.r(col, lx, y, w, h);
  p.r(col, rx, y, w, h);
}

function headBase(p: Pen, r: Ramp, x0: number, y0: number, hw: number, hh: number): void {
  const cxx = x0 + (hw - 1) / 2;
  const cyy = y0 + hh / 2;
  p.ell(r.dark, cxx, cyy, hw / 2, hh / 2);
  p.ell(r.mid, cxx - 0.3, cyy - 0.4, hw / 2 - 0.7, hh / 2 - 0.8);
  p.ell(r.light, cxx - 0.8, cyy - hh / 5, hw / 4, hh / 6);
  p.p(r.hi, Math.round(cxx - hw / 5), Math.round(cyy - hh / 4));
}

// ------------------------------------------------------------------ legs -----
function drawLegs(p: Pen, m: M, cfg: Biped, ps: Pose): void {
  const lr = cfg.legs ?? cfg.body;
  const br = cfg.boots ?? R.leather;
  for (const s of [-1, 1]) {
    const lift = s < 0 ? ps.ll : ps.lr;
    const x = s < 0 ? -(m.gap + m.legW) : m.gap;
    const top = m.hipY;
    const bot = -lift;
    const h = bot - top;
    p.r(lr.dark, x, top, m.legW, h);
    p.r(lr.mid, x + 1, top, Math.max(1, m.legW - 1), Math.max(1, h - 2));
    p.r(lr.light, x + 1, top, 1, Math.max(1, h - 3));
    // knee plate
    p.r(lr.light, x + 1, top + Math.round(h * 0.45), Math.max(1, m.legW - 2), 1);
    // boot
    const bh = Math.min(3, h - 1);
    p.r(br.dark, x, bot - bh, m.legW, bh);
    p.r(br.mid, x, bot - bh, Math.max(1, m.legW - 1), Math.max(1, bh - 1));
    p.r(br.hi, x + (s < 0 ? 1 : m.legW - 2), bot - bh, 1, 1);
    p.r(br.deep, x, bot - 1, m.legW, 1);
  }
}

// ------------------------------------------------------------------ torso ----
function drawTorso(p: Pen, m: M, cfg: Biped, ps: Pose): void {
  const y = m.torsoTop + ps.bob;
  const x = -(m.tw >> 1);
  const w = m.tw;
  const h = m.th;
  const tr = cfg.trim;

  if (cfg.robe || cfg.float) {
    p.block(cfg.body, x, y, w, h, 2);
    // sash
    if (tr) {
      p.r(tr.mid, x, y + h - 3, w, 2);
      p.r(tr.hi, x + 1, y + h - 3, Math.max(1, (w >> 1) - 1), 1);
      p.r(tr.dark, x + w - 3, y + h - 1, 3, 1);
      p.r(tr.hi, -1, y + h - 2, 2, 2);
    }
    // skirt
    const len = cfg.float ? m.legH + 2 : m.legH + 1;
    const sk = cfg.body;
    for (let i = 0; i < len; i++) {
      const half = Math.round(w / 2 + 1 + (i * 3.5) / len);
      const yy = m.hipY + ps.bob + i;
      p.r(sk.dark, -half, yy, half * 2, 1);
      p.r(sk.mid, -half + 1, yy, Math.max(1, Math.round(half * 1.25)), 1);
      p.r(sk.light, -half + 1, yy, Math.max(1, Math.round(half * 0.3)), 1);
      p.r(sk.deep, half - 2, yy, 2, 1);
    }
    // front fold + hem
    const hb = m.hipY + ps.bob + len;
    p.r(sk.deep, -1, m.hipY + ps.bob + 2, 1, len - 3);
    p.r(sk.deep, -Math.round(w / 2 + 4), hb - 1, Math.round(w / 2 + 4) * 2, 1);
    if (cfg.float) {
      // tattered wisps below the hem
      const half = Math.round(w / 2 + 4);
      for (let i = -half; i < half; i += 4) p.r(sk.dark, i, hb, 2, 1 + ((i >> 2) & 1));
    }
    return;
  }

  p.block(cfg.body, x, y, w, h, 1);
  if (cfg.belly) {
    p.ell(cfg.skin.dark, 0, y + h - 4, w / 2 - 1.2, h / 3 + 1.4);
    p.ell(cfg.skin.mid, -0.4, y + h - 5, w / 2 - 2.2, h / 3);
    p.ell(cfg.skin.light, -2, y + h - 6, w / 5, h / 6);
    p.p(cfg.skin.hi, -1, y + h - 7);
    // navel
    p.p(cfg.skin.dark, 0, y + h - 3);
  }
  // belt
  const belt = cfg.boots ?? R.leather;
  p.r(belt.dark, x, y + h - 3, w, 2);
  p.r(belt.mid, x + 1, y + h - 3, w - 2, 1);
  if (tr) {
    p.r(tr.mid, -1, y + h - 3, 3, 2);
    p.p(tr.hi, -1, y + h - 3);
    // chest trim / tabard stripe
    p.r(tr.mid, 0, y + 2, 2, h - 6);
    p.r(tr.hi, 0, y + 2, 1, 2);
  }
  // neck shadow under head
  p.r(cfg.skin.deep, -2, y, 4, 1);
}

// ------------------------------------------------------------- cape ---------
function drawCape(p: Pen, m: M, cfg: Biped, ps: Pose): void {
  const c = cfg.cape!;
  const top = m.torsoTop + 2 + ps.bob;
  const bot = m.hipY + Math.round(m.legH * 0.95);
  const baseHalf = (m.tw >> 1) + 1;
  const drift = ps.ph < 2 ? -1 : 0;
  for (let yy = top; yy <= bot; yy++) {
    const k = (yy - top) / Math.max(1, bot - top);
    const half = Math.round(baseHalf + k * 3.2);
    p.r(c.dark, drift - half, yy, half * 2, 1);
    p.r(c.mid, drift - half + 1, yy, Math.max(1, Math.round(half * 1.25)), 1);
    p.r(c.light, drift - half + 1, yy, Math.max(1, Math.round(half * 0.3)), 1);
    p.r(c.deep, drift + half - 2, yy, 2, 1);
  }
  const half = Math.round(baseHalf + 3.2);
  p.r(c.deep, drift - half, bot, half * 2, 1);
  p.p(c.mid, drift - 2, bot + 1);
  p.p(c.dark, drift + 2, bot + 1);
}

// ------------------------------------------------------------------- arm -----
function drawArm(p: Pen, m: M, cfg: Biped, s: number, swing: number): { gx: number; gy: number } {
  const x = s < 0 ? -(m.tw >> 1) - m.aw + 1 : (m.tw >> 1) - 1;
  const top = m.torsoTop + 1 + swing;
  const sl = cfg.sleeve ?? cfg.body;
  p.block(sl, x, top, m.aw, m.ah - 1, 1);
  const hand = cfg.skin;
  p.r(hand.dark, x, top + m.ah - 2, m.aw, 2);
  p.r(hand.mid, x, top + m.ah - 2, Math.max(1, m.aw - 1), 1);
  p.r(hand.light, x, top + m.ah - 2, 1, 1);
  // shoulder / pauldron
  if (cfg.pauldron) {
    const pr = cfg.pauldron;
    p.block(pr, x - 1, top - 1, m.aw + 2, Math.max(3, Math.round(m.ah * 0.42)));
    p.p(pr.hi, x, top - 1);
    p.p(pr.hi, x, top);
  }
  return { gx: x + (m.aw >> 1), gy: top + m.ah - 2 };
}

// ----------------------------------------------------------------- head ------
function drawHead(p: Pen, m: M, cfg: Biped, ps: Pose): void {
  const hw = m.hw;
  const hh = m.hh;
  const x0 = -(hw >> 1);
  const y0 = m.torsoTop - hh + ps.bob;
  const hr = cfg.headR ?? cfg.skin;
  const eye = cfg.eyes ?? '#ffe27a';
  const cxx = x0 + (hw - 1) / 2;
  const kind = cfg.head;

  switch (kind) {
    case 'human': {
      headBase(p, hr, x0, y0, hw, hh);
      if (cfg.hair) {
        const h = cfg.hair;
        p.ell(h.mid, cxx, y0 + 2, hw / 2 - 0.2, 2.2);
        p.r(h.dark, x0 + 1, y0 + 3, hw - 2, 1);
        p.p(h.hi, x0 + 2, y0 + 1);
        p.r(h.dark, x0 - 1, y0 + 4, 2, Math.max(2, Math.round(hh / 2)));
        p.r(h.mid, x0 + hw - 1, y0 + 4, 2, Math.max(2, Math.round(hh / 2)));
      }
      eyeRow(p, x0, hw, y0 + 5, cfg.eyes ?? '#2a1a26', 1, 2);
      p.r(hr.dark, 0, y0 + 8, 2, 1);
      break;
    }
    case 'goblin': {
      headBase(p, hr, x0, y0, hw, hh);
      const e = (hw >> 1) + 1;
      // long pointed ears
      p.sym(hr.mid, -e - 1, y0 + 4, 2, 2);
      p.sym(hr.dark, -e - 2, y0 + 3, 2, 2);
      p.sym(hr.mid, -e - 3, y0 + 2, 2, 1);
      p.sym(hr.light, -e - 1, y0 + 4, 1, 1);
      // slanted glowing eyes
      eyeRow(p, x0, hw, y0 + 5, eye, 2, 1);
      p.r(hr.deep, x0 + 2, y0 + 4, 2, 1);
      p.r(hr.deep, x0 + hw - 4, y0 + 4, 2, 1);
      // nose + toothy grin
      p.p(hr.dark, 0, y0 + 6);
      p.r('#2a1418', -2, y0 + 8, 5, 1);
      p.p(R.bone.hi, -1, y0 + 8);
      p.p(R.bone.hi, 1, y0 + 8);
      break;
    }
    case 'orc': {
      headBase(p, hr, x0, y0, hw, hh);
      // brow ridge
      p.r(hr.deep, x0 + 1, y0 + 4, hw - 2, 1);
      eyeRow(p, x0, hw, y0 + 5, eye, 2, 1);
      // underbite jaw + tusks
      p.r(hr.dark, x0 + 2, y0 + hh - 3, hw - 4, 1);
      p.r('#241016', x0 + 3, y0 + hh - 2, hw - 6, 1);
      p.r(R.bone.mid, x0 + 2, y0 + hh - 4, 1, 3);
      p.r(R.bone.hi, x0 + 2, y0 + hh - 5, 1, 1);
      p.r(R.bone.mid, x0 + hw - 3, y0 + hh - 4, 1, 3);
      p.r(R.bone.hi, x0 + hw - 3, y0 + hh - 5, 1, 1);
      // small ears
      p.r(hr.dark, x0 - 1, y0 + 4, 1, 2);
      p.r(hr.dark, x0 + hw, y0 + 4, 1, 2);
      break;
    }
    case 'ogre':
    case 'ogreking': {
      headBase(p, hr, x0, y0, hw, hh + 1);
      // heavy jaw
      p.ell(hr.mid, 0, y0 + hh - 1, hw / 2 - 0.4, 2.6);
      p.ell(hr.light, -1.5, y0 + hh - 2, hw / 4, 1);
      p.r(hr.dark, x0 - 1, y0 + 4, 2, 3);
      p.r(hr.dark, x0 + hw - 1, y0 + 4, 2, 3);
      // small mean eyes
      eyeRow(p, x0, hw, y0 + 4, eye, 2, 1);
      p.r(hr.deep, x0 + 2, y0 + 3, 2, 1);
      p.r(hr.deep, x0 + hw - 4, y0 + 3, 2, 1);
      // underbite tusks
      p.r(R.bone.mid, x0 + 1, y0 + hh - 3, 2, 3);
      p.r(R.bone.hi, x0 + 1, y0 + hh - 4, 1, 1);
      p.r(R.bone.mid, x0 + hw - 3, y0 + hh - 3, 2, 3);
      p.r(R.bone.hi, x0 + hw - 2, y0 + hh - 4, 1, 1);
      p.r('#241016', x0 + 4, y0 + hh - 2, hw - 8, 1);
      if (kind === 'ogreking') {
        const g = R.gold;
        p.r(g.mid, x0, y0 - 3, hw, 4);
        p.r(g.light, x0, y0 - 3, hw - 1, 1);
        p.r(g.dark, x0 + 1, y0 - 1, hw - 2, 1);
        for (let i = 0; i < 3; i++) {
          const cxp = x0 + 1 + i * Math.round((hw - 4) / 2);
          p.r(g.light, cxp, y0 - 5, 2, 2);
          p.p(g.hi, cxp, y0 - 6);
          if (i === 1) p.p(cfg.gem ?? '#e05445', cxp, y0 - 2);
        }
      }
      break;
    }
    case 'storm': {
      // storm king: dark helm under a churning thundercloud crown
      const sc = R.storm;
      p.ell(sc.dark, -2, y0 - 2, hw / 2 + 2, 4);
      p.ell(sc.dark, 3, y0 - 3, hw / 2, 3.4);
      p.ell(sc.mid, -2, y0 - 3, hw / 2, 2.6);
      p.ell(sc.light, -4, y0 - 4, hw / 4, 1.4);
      p.ell(sc.mid, 3, y0 - 4, hw / 3, 1.8);
      p.p(sc.hi, -4, y0 - 5);
      // lightning bolt from the cloud
      p.r('#fff6a0', -1, y0 - 6, 2, 2);
      p.r('#fff6a0', 1, y0 - 4, 1, 2);
      p.p('#ffffff', -1, y0 - 7);
      p.r('#fff6a0', 5, y0 - 6, 1, 3);
      p.p('#fff6a0', 6, y0 - 4);
      // helm
      p.block(hr, x0, y0 + 1, hw, hh - 1, 2);
      p.r('#140d19', x0 + 2, y0 + 5, hw - 4, 2);
      eyeRow(p, x0 + 1, hw - 2, y0 + 5, eye, 2, 1);
      p.r(hr.light, -1, y0 + 4, 2, hh - 5);
      p.r(hr.hi, x0 + 3, y0 + 1, Math.max(2, hw - 8), 1);
      break;
    }
    case 'skull': {
      const cx = cxx;
      const cy = y0 + hh / 2 - 0.5;
      p.ell(R.bone.dark, cx, cy, hw / 2, hh / 2 - 0.5);
      p.ell(R.bone.mid, cx - 0.3, cy - 0.4, hw / 2 - 0.8, hh / 2 - 1.2);
      p.ell(R.bone.light, cx - 1, cy - 1.5, hw / 4, hh / 6);
      // eye sockets
      const ey = y0 + Math.round(hh * 0.4);
      p.r('#16101c', x0 + 2, ey, 2, 2);
      p.r('#16101c', x0 + hw - 4, ey, 2, 2);
      p.p(eye, x0 + 2, ey + 1);
      p.p(eye, x0 + hw - 3, ey + 1);
      // nose
      p.r('#16101c', -1, ey + 3, 2, 1);
      // teeth
      const ty = y0 + hh - 2;
      p.r('#16101c', x0 + 1, ty, hw - 2, 1);
      for (let i = x0 + 2; i < x0 + hw - 1; i += 2) p.p(R.bone.hi, i, ty);
      break;
    }
    case 'mummy': {
      p.ell(R.sand.dark, cxx, y0 + hh / 2, hw / 2, hh / 2);
      for (let yy = y0 + 1; yy < y0 + hh; yy += 2) {
        const inset = yy % 3 === 0 ? 1 : 0;
        p.r(R.sand.mid, x0 + 1 + inset, yy, hw - 2 - inset, 1);
        p.p(R.sand.light, x0 + 2 + inset, yy);
        p.r(R.sand.deep, x0 + 1 + inset, yy + 1, hw - 2 - inset, 1);
      }
      // glowing eyes in a dark wrap gap
      p.r('#1c1418', x0 + 2, y0 + 4, 2, 2);
      p.r('#1c1418', x0 + hw - 4, y0 + 4, 2, 2);
      p.p(eye, x0 + 2, y0 + 5);
      p.p(eye, x0 + hw - 3, y0 + 5);
      // loose bandage tail
      p.r(R.sand.mid, x0 + hw, y0 + hh - 4, 2, 1);
      p.r(R.sand.light, x0 + hw + 1, y0 + hh - 4, 1, 1);
      break;
    }
    case 'hood': {
      // outer cowl
      p.ell(hr.dark, cxx, y0 + hh / 2, hw / 2 + 0.6, hh / 2 + 0.4);
      p.ell(hr.mid, cxx - 0.3, y0 + hh / 2 - 0.6, hw / 2 - 0.1, hh / 2 - 0.3);
      p.ell(hr.light, cxx - 1.2, y0 + 2, hw / 4, 1.6);
      // pointed peak
      p.r(hr.mid, -2, y0 - 3, 4, 3);
      p.r(hr.light, -2, y0 - 3, 2, 2);
      p.r(hr.dark, 1, y0 - 2, 2, 2);
      // face opening
      const dy = y0 + hh / 2 + 1;
      p.ell('#1b1322', 0, dy, hw / 2 - 2.2, hh / 2 - 1.8);
      p.ell(hr.deep, 0, dy + 1, hw / 2 - 2.6, hh / 2 - 2.6);
      eyeRow(p, x0, hw, y0 + 5, eye, 2, 1);
      // cheek fold highlight
      p.p(hr.hi, x0 + 1, y0 + 2);
      break;
    }
    case 'void': {
      p.ell(hr.deep, cxx, y0 + hh / 2, hw / 2 + 0.6, hh / 2 + 0.4);
      p.ell(hr.dark, cxx - 0.3, y0 + hh / 2 - 0.4, hw / 2 - 0.2, hh / 2 - 0.3);
      p.r(hr.mid, -2, y0 - 3, 4, 3);
      p.r(hr.light, -2, y0 - 3, 2, 2);
      p.ell('#0b0918', 0, y0 + hh / 2 + 1, hw / 2 - 2.2, hh / 2 - 1.6);
      // starfield inside the cowl
      p.p('#e8e0ff', x0 + 2, y0 + 2);
      p.p('#8f7ae6', x0 + hw - 3, y0 + 3);
      p.p('#c8b8ff', 1, y0 + 2 + (ps.ph & 1));
      eyeRow(p, x0, hw, y0 + 5, eye, 2, 2);
      p.p('#ffffff', x0 + 2, y0 + 5);
      p.p('#ffffff', x0 + hw - 4, y0 + 5);
      break;
    }
    case 'mask': {
      const hd = cfg.hatR ?? cfg.body;
      p.ell(hd.dark, cxx, y0 + hh / 2, hw / 2 + 0.6, hh / 2 + 0.3);
      p.ell(hd.mid, cxx - 0.2, y0 + hh / 2 - 0.4, hw / 2 - 0.3, hh / 2 - 0.4);
      // feathers
      p.r(R.crimson.dark, -3, y0 - 3, 2, 4);
      p.r(R.crimson.mid, -3, y0 - 3, 1, 3);
      p.r(R.crimson.dark, 2, y0 - 3, 2, 4);
      p.r(R.crimson.mid, 2, y0 - 3, 1, 3);
      // bone mask
      p.ell(hr.dark, 0, y0 + hh / 2 + 1, hw / 2 - 1.8, hh / 2 - 1.4);
      p.ell(hr.mid, -0.3, y0 + hh / 2 + 0.6, hw / 2 - 2.5, hh / 2 - 2);
      p.ell(hr.light, -1, y0 + hh / 2 - 0.4, hw / 5, hh / 7);
      p.r(hr.deep, x0 + 2, y0 + 4, 2, 2);
      p.r(hr.deep, x0 + hw - 4, y0 + 4, 2, 2);
      p.p(eye, x0 + 2, y0 + 4);
      p.p(eye, x0 + hw - 3, y0 + 4);
      p.r(hr.dark, -2, y0 + hh - 3, 4, 1);
      p.p(hr.hi, -1, y0 + hh - 3);
      p.p(hr.hi, 0, y0 + hh - 4);
      break;
    }
    case 'drowned': {
      headBase(p, hr, x0, y0, hw, hh);
      eyeRow(p, x0, hw, y0 + 5, eye, 2, 1);
      p.r('#140d19', x0 + 3, y0 + hh - 3, hw - 6, 1);
      for (let i = x0 + 3; i < x0 + hw - 3; i += 2) p.p(R.bone.mid, i, y0 + hh - 3);
      // barnacles + coral crown
      p.p(R.bone.mid, x0 + 1, y0 + 2);
      p.p(R.bone.light, x0 + 1, y0 + 1);
      p.p(R.sand.dark, x0 + hw - 2, y0 + 3);
      p.r(R.rose.dark, -2, y0 - 2, 2, 3);
      p.p(R.rose.mid, -2, y0 - 3);
      p.r(R.rose.dark, 1, y0 - 1, 2, 2);
      // seaweed strands
      p.r(R.jade.dark, x0 - 1, y0 + 5, 1, 4);
      p.r(R.jade.mid, x0 - 1, y0 + 5, 1, 2);
      break;
    }
    case 'helm':
    case 'crown':
    case 'horned':
    case 'flame': {
      const g = R.gold;
      // plume / crest behind
      if (cfg.plume) {
        const pl = cfg.plume;
        p.r(pl.mid, -1, y0 - 5, 4, 5);
        p.r(pl.light, -1, y0 - 5, 2, 3);
        p.r(pl.dark, 2, y0 - 3, 4, 2);
        p.r(pl.mid, 4, y0 - 4, 3, 2);
        p.p(pl.hi, 0, y0 - 5);
      }
      if (kind === 'horned' || kind === 'flame') {
        const hc = kind === 'flame' ? R.ash : (cfg.hatR ?? hr);
        // curved horns
        p.r(hc.dark, x0 - 3, y0 - 1, 2, 2);
        p.r(hc.mid, x0 - 4, y0 - 3, 2, 2);
        p.r(hc.light, x0 - 5, y0 - 5, 2, 2);
        p.p(hc.hi, x0 - 5, y0 - 5);
        p.r(hc.dark, x0 + hw + 1, y0 - 1, 2, 2);
        p.r(hc.mid, x0 + hw + 2, y0 - 3, 2, 2);
        p.r(hc.light, x0 + hw + 3, y0 - 5, 2, 2);
        p.p(hc.hi, x0 + hw + 4, y0 - 5);
      }
      if (kind === 'flame') {
        // burning crown instead of metal crown
        const fr = R.fire;
        p.ell(fr.mid, 0, y0 - 1, hw / 2 - 1, 3);
        p.ell(fr.light, -1, y0 - 2, hw / 4, 2);
        p.ell(fr.hi, -1, y0 - 3, 1.6, 1.2);
        p.r(fr.mid, -4, y0 - 5, 2, 3);
        p.r(fr.light, -3, y0 - 6, 1, 2);
        p.r(fr.mid, 3, y0 - 4, 2, 3);
        p.r(fr.hi, 4, y0 - 5, 1, 2);
      }
      // helm shell
      p.block(hr, x0, y0, hw, hh, 2);
      // top ridge
      p.r(hr.hi, x0 + 2, y0, Math.max(2, hw - 6), 1);
      // cheek guards
      p.r(hr.deep, x0, y0 + hh - 3, 2, 3);
      p.r(hr.deep, x0 + hw - 2, y0 + hh - 3, 2, 3);
      // visor slit
      p.r('#140d19', x0 + 2, y0 + 4, hw - 4, 2);
      eyeRow(p, x0 + 1, hw - 2, y0 + 4, eye, 2, 1);
      // nasal bar
      p.r(hr.mid, -1, y0 + 3, 2, hh - 4);
      p.r(hr.light, -1, y0 + 3, 1, 3);
      p.r(hr.deep, 1, y0 + 5, 1, hh - 6);
      // breath holes
      p.p('#140d19', -2, y0 + hh - 3);
      p.p('#140d19', 2, y0 + hh - 3);
      if (kind === 'crown') {
        p.r(g.mid, x0, y0 - 2, hw, 3);
        p.r(g.light, x0, y0 - 2, hw - 1, 1);
        p.r(g.dark, x0 + 1, y0, hw - 2, 1);
        const step = Math.max(2, Math.round((hw - 4) / 2));
        for (let i = 0; i < 3; i++) {
          const cxp = x0 + 1 + i * step;
          p.r(g.light, cxp, y0 - 4, 2, 2);
          p.p(g.hi, cxp, y0 - 5);
          if (i === 1) p.p(cfg.gem ?? '#e05445', cxp, y0 - 1);
        }
        p.p(g.hi, x0, y0 - 2);
      }
      if (kind === 'flame') {
        // dark molten band under the flame
        p.r(R.gold.deep, x0, y0 + 1, hw, 1);
      }
      break;
    }
    case 'mitre': {
      const t = cfg.trim ?? R.gold;
      const cloth = cfg.body;
      // tall mitre
      p.r(cloth.mid, x0 + 1, y0 - 7, hw - 2, 9);
      p.r(cloth.light, x0 + 1, y0 - 7, 2, 8);
      p.r(cloth.dark, x0 + hw - 3, y0 - 6, 2, 8);
      p.r(cloth.mid, -1, y0 - 8, 2, 2);
      p.r(t.mid, x0, y0 - 1, hw, 2);
      p.r(t.hi, x0 + 1, y0 - 1, hw - 2, 1);
      p.r(t.mid, -1, y0 - 6, 2, 5);
      p.r(t.dark, 1, y0 - 5, 1, 4);
      p.p(t.hi, -1, y0 - 7);
      p.p(cfg.gem ?? '#e05445', x0 + hw - 4, y0 - 4);
      // face below
      headBase(p, hr, x0, y0 + 1, hw, hh - 1);
      eyeRow(p, x0, hw, y0 + 5, eye, 2, 1);
      p.r(hr.dark, -1, y0 + hh - 3, 3, 1);
      // stole band
      p.r(cloth.light, x0 + 1, y0 + hh, 2, 2);
      p.r(cloth.light, x0 + hw - 3, y0 + hh, 2, 2);
      break;
    }
    case 'pharaoh': {
      const g = R.gold;
      const lp = R.lapis;
      // nemes lappets
      for (const sx of [-1, 1]) {
        const nx = sx < 0 ? x0 - 2 : x0 + hw;
        for (let i = 0; i < 2; i++) {
          const col = i === 0 ? lp : g;
          p.r(col.mid, nx + i, y0 + 1, 1, hh + 1);
          p.r(col.light, nx + i, y0 + 1, 1, 2);
          p.r(col.dark, nx + i, y0 + hh - 2, 1, 3);
        }
        for (let yy = y0 + 3; yy < y0 + hh; yy += 3) p.r(g.mid, nx, yy, 2, 1);
      }
      // striped crown
      p.r(lp.mid, x0, y0 - 1, hw, 4);
      for (let xx = x0; xx < x0 + hw; xx += 2) {
        p.r(g.mid, xx, y0 - 1, 1, 3);
      }
      p.r(g.hi, x0 + 1, y0 - 1, hw - 3, 1);
      // face
      headBase(p, hr, x0 + 1, y0 + 1, hw - 2, hh - 2);
      eyeRow(p, x0 + 1, hw - 2, y0 + 5, eye, 2, 1);
      p.r(hr.deep, x0 + 1, y0 + 4, 2, 1);
      p.r(hr.deep, x0 + hw - 3, y0 + 4, 2, 1);
      // uraeus cobra
      p.r(g.hi, -1, y0 - 1, 2, 2);
      p.p(cfg.gem ?? '#3f8f58', 0, y0 + 1);
      // false beard
      p.r(g.mid, -1, y0 + hh, 2, 4);
      p.r(g.hi, -1, y0 + hh, 1, 3);
      p.r(g.dark, 0, y0 + hh + 2, 1, 2);
      break;
    }
    case 'frost': {
      headBase(p, hr, x0, y0, hw, hh);
      eyeRow(p, x0, hw, y0 + 5, eye, 2, 1);
      p.r(hr.dark, -1, y0 + hh - 3, 3, 1);
      const ic = R.ice;
      // ice crown
      const spikes: [number, number][] = [[x0 - 1, 3], [x0 + 2, 5], [x0 + 5, 4], [x0 + 8, 2]];
      for (const [sx, sh] of spikes) {
        p.r(ic.mid, sx, y0 - sh, 2, sh);
        p.r(ic.light, sx, y0 - sh, 1, sh - 1);
        p.p(ic.hi, sx, y0 - sh);
      }
      // icicle beard
      p.r(ic.mid, -2, y0 + hh, 1, 2);
      p.r(ic.mid, 2, y0 + hh, 1, 3);
      p.p(ic.light, -2, y0 + hh);
      break;
    }
    case 'crystal': {
      const cx = cxx;
      // faceted crystal head
      p.r(hr.dark, x0 + 1, y0, hw - 2, hh);
      p.r(hr.mid, x0 + 2, y0 + 1, hw - 4, hh - 2);
      p.r(hr.light, x0 + 2, y0 + 1, 2, hh - 3);
      p.r(hr.hi, x0 + 3, y0 + 2, 1, 2);
      p.r(hr.deep, x0 + hw - 3, y0 + 2, 1, hh - 3);
      // shards
      p.r(hr.mid, -2, y0 - 4, 3, 4);
      p.r(hr.light, -2, y0 - 4, 1, 3);
      p.p(hr.hi, -2, y0 - 4);
      p.r(hr.dark, 2, y0 - 2, 2, 2);
      // glowing core slit
      p.r('#e8ffff', cx, y0 + 4, 2, 3);
      p.p('#ffffff', cx, y0 + 5);
      p.r(eye, cx - 1, y0 + 5, 1, 1);
      p.r(eye, cx + 2, y0 + 5, 1, 1);
      break;
    }
    default: {
      headBase(p, hr, x0, y0, hw, hh);
      eyeRow(p, x0, hw, y0 + 5, eye, 1, 2);
    }
  }
}

// --------------------------------------------------------------- weapons -----
export function drawWeapon(p: Pen, kind: string, gx: number, gy: number, m: M, r: Ramp, glow?: string, trim?: Ramp): void {
  const g = trim ?? R.gold;
  const bw = m.aw >= 4 ? 3 : 2;
  const L = Math.round(m.ah * 1.35) + 3;
  switch (kind) {
    case 'sword':
    case 'greatsword':
    case 'dagger': {
      const len = kind === 'dagger' ? 5 : kind === 'greatsword' ? L + 6 : L - 1;
      const w = kind === 'greatsword' ? bw + 1 : bw;
      const x = gx - (w >> 1);
      const top = gy - 2 - len;
      p.r(r.mid, x, top, w, len);
      p.r(r.light, x, top, Math.max(1, w - 1), len - 1);
      p.r(r.hi, x, top, 1, Math.max(2, len >> 2));
      p.r(r.dark, x + w - 1, top + 1, 1, len - 1);
      if (w >= 3) p.r(r.dark, x + 1, top + 2, 1, len - 3);
      // guard + pommel
      p.r(g.mid, x - 1, gy - 2, w + 2, 1);
      p.r(g.hi, x - 1, gy - 2, Math.min(2, w + 1), 1);
      p.p(g.hi, x + w, gy - 2);
      p.p(g.dark, gx, gy + 1);
      if (kind === 'greatsword') {
        p.r(g.mid, x - 2, gy - 3, w + 4, 2);
        p.r(g.hi, x - 2, gy - 3, 2, 1);
        p.r(g.dark, x + w, gy - 2, w, 1);
        p.p(r.hi, x, top + len - 2);
      }
      break;
    }
    case 'axe':
    case 'greataxe': {
      const top = gy - L - 1;
      p.r(R.wood.dark, gx, top, 2, L + 4);
      p.r(R.wood.light, gx, top, 1, L + 2);
      const hy = top + 1;
      const hh = m.aw + 3;
      const ext = kind === 'greataxe' ? 6 : 4;
      for (let i = 0; i < hh; i++) {
        const k = i / (hh - 1);
        const width = Math.round(ext * (0.45 + 0.75 * Math.sin(Math.PI * Math.min(1, k * 1.15))));
        p.r(r.mid, gx + 1, hy + i, width, 1);
        p.r(r.light, gx + 1, hy + i, 1, 1);
        p.r(r.dark, gx + Math.max(1, width - 1), hy + i, 2, 1);
        if (kind === 'greataxe' && i > 0 && i < hh - 1) {
          const w2 = Math.max(1, width - 1);
          p.r(r.dark, gx - w2, hy + i, w2, 1);
          p.r(r.mid, gx - w2 + 1, hy + i, w2 - 1, 1);
          p.r(r.hi, gx - w2 + 1, hy + i, 1, 1);
        }
      }
      p.p(r.hi, gx + 2, hy + 1);
      p.r(g.dark, gx, top, 2, 1);
      break;
    }
    case 'club': {
      const len = Math.round(L * 0.8);
      const top = gy - len - 2;
      p.r(R.wood.dark, gx, top, 2, len + 4);
      p.r(R.wood.mid, gx, top, 1, len + 2);
      p.blob(R.wood, gx + 0.5, top - 1, m.aw + 1.4, m.aw + 1.8);
      p.p(R.iron.light, gx - 2, top - 2);
      p.p(R.iron.light, gx + 3, top);
      p.p(R.iron.mid, gx, top - 4);
      p.r(R.iron.dark, gx - 1, top - 1, 3, 1);
      break;
    }
    case 'hammer': {
      const top = gy - L;
      p.r(R.wood.dark, gx, top, 2, L + 3);
      p.r(R.wood.light, gx, top, 1, L + 1);
      const hw2 = m.aw + 2;
      p.block(r, gx - hw2 + 1, top - 2, hw2 * 2 - 2, Math.max(4, Math.round(m.ah * 0.55)));
      p.r(g.dark, gx, top - 2, 2, 1);
      p.p(g.hi, gx, top - 2);
      break;
    }
    case 'mace': {
      const top = gy - L + 1;
      p.r(R.wood.dark, gx, top, 2, L + 3);
      p.r(R.wood.mid, gx, top, 1, L + 1);
      p.blob(r, gx + 0.5, top - 2, m.aw + 0.6, m.aw + 0.8);
      p.p(r.hi, gx - 1, top - 2 - m.aw);
      p.p(r.light, gx + m.aw + 1, top - 2);
      p.r(g.dark, gx, top + 1, 2, 1);
      break;
    }
    case 'spear':
    case 'lance': {
      const top = gy - L - 5;
      const thick = kind === 'lance' ? 3 : 2;
      p.r(R.wood.dark, gx, top + 2, thick, L + 6);
      p.r(R.wood.light, gx, top + 3, 1, L + 4);
      p.r(r.mid, gx - 1, top + 1, 4, 3);
      p.r(r.light, gx, top - 1, 2, 2);
      p.p(r.hi, gx, top - 2);
      p.r(r.dark, gx + 2, top + 1, 2, 2);
      if (kind === 'lance') {
        // pennant under the tip
        p.r(g.mid, gx + 3, top + 4, 4, 1);
        p.r(g.dark, gx + 3, top + 5, 3, 1);
        p.r(g.light, gx + 3, top + 4, 2, 1);
      }
      break;
    }
    case 'trident': {
      const top = gy - L - 6;
      p.r(R.wood.dark, gx, top + 2, 2, L + 7);
      p.r(R.wood.light, gx, top + 2, 1, L + 5);
      p.r(r.mid, gx - 4, top + 2, 9, 1);
      p.r(r.dark, gx - 4, top + 3, 9, 1);
      p.r(r.light, gx - 4, top - 3, 1, 5);
      p.p(r.hi, gx - 4, top - 4);
      p.r(r.light, gx, top - 4, 2, 6);
      p.p(r.hi, gx, top - 5);
      p.r(r.light, gx + 4, top - 3, 1, 5);
      p.p(r.hi, gx + 4, top - 4);
      p.p(g.hi, gx - 1, top + 3);
      break;
    }
    case 'staff': {
      const top = gy - L - 3;
      p.r(R.wood.dark, gx, top, 2, L + 7);
      p.r(R.wood.mid, gx, top, 1, L + 5);
      p.r(g.dark, gx, top, 2, 1);
      // orb held in a claw
      const oy = top - 2;
      p.ell(r.dark, gx, oy, m.aw + 0.4, m.aw + 0.2);
      p.ell(r.mid, gx, oy - 0.5, Math.max(1.2, m.aw - 0.6), Math.max(1.2, m.aw - 0.8));
      p.p(r.hi, gx - 1, oy - 2);
      if (glow) {
        p.ell(glow, gx, oy, Math.max(1, m.aw - 2), Math.max(1, m.aw - 2));
        p.p('#ffffff', gx - 1, oy - 1);
        p.p(glow, gx - 2, oy - m.aw - 1);
        p.p(glow, gx + 2, oy - m.aw + (m.ah & 1));
        p.p(glow, gx + 1, oy + m.aw + 1);
      }
      break;
    }
    case 'scythe': {
      const top = gy - L - 2;
      p.r(R.wood.dark, gx, top, 2, L + 6);
      p.r(R.wood.light, gx, top, 1, L + 4);
      for (let i = 0; i < 7; i++) {
        p.r(r.mid, gx + 1 + i, top - Math.round((i * i) / 14), 2, 1);
        p.r(r.hi, gx + 1 + i, top - Math.round((i * i) / 14) - 1, 2, 1);
      }
      break;
    }
    case 'bow': {
      const top = gy - L - 1;
      const bot = gy + 4;
      const bx = gx + 2;
      for (let yy = top; yy <= bot; yy++) {
        const k = (yy - gy) / (L + 5);
        const bulge = Math.round(6 * (1 - k * k));
        p.r(R.wood.dark, bx + bulge, yy, 2, 1);
        p.r(R.wood.mid, bx + bulge, yy, 1, 1);
        if (bulge > 2) p.p(R.wood.light, bx + bulge, yy);
      }
      // wrapped grip + gold nocks
      p.r(R.leather.dark, bx + 5, gy - 2, 2, 5);
      p.r(R.leather.light, bx + 5, gy - 1, 1, 2);
      p.p(R.gold.mid, bx, top);
      p.p(R.gold.hi, bx, top + 1);
      p.p(R.gold.mid, bx, bot);
      // string + nocked arrow
      p.r(R.bone.light, bx, top + 1, 1, bot - top - 1);
      p.r(R.wood.light, bx, gy - 4, 5, 1);
      p.p(R.steel.hi, bx + 5, gy - 4);
      p.r(R.green.hi, bx, gy - 5, 2, 1);
      p.p(R.green.hi, bx, gy - 3);
      break;
    }
    default:
      break;
  }
}

// ---------------------------------------------------------------- shields ----
export function drawShield(p: Pen, kind: string, x: number, y: number, r: Ramp, w: number, h: number, emb?: string, trim?: Ramp): void {
  const t = trim ?? R.gold;
  if (kind === 'round') {
    const cx = x + w / 2;
    const cy = y + h / 2;
    p.ell(r.deep, cx + 0.5, cy + 0.5, w / 2, h / 2);
    p.ell(r.dark, cx, cy, w / 2 - 0.2, h / 2 - 0.2);
    p.ell(r.mid, cx - 0.3, cy - 0.4, w / 2 - 1.2, h / 2 - 1.2);
    p.ell(r.light, cx - 0.8, cy - 1.2, w / 4, h / 5);
    const bx = Math.round(cx - 1);
    const by = Math.round(cy - 1);
    p.r(t.mid, bx, by, 2, 2);
    p.p(t.hi, bx, by);
    if (emb) p.p(emb, bx + 1, by + 1);
  } else if (kind === 'kite') {
    // rounded top, tapering to a point
    const half = Math.max(2, w >> 1);
    for (let i = 0; i < h; i++) {
      const k = i / Math.max(1, h - 1);
      const hw = i < 2 ? half - (2 - i) : Math.round(half * (1 - k * k));
      const yy = y + i;
      p.r(r.dark, x + half - hw, yy, hw * 2, 1);
      if (hw >= 2) {
        p.r(r.mid, x + half - hw + 1, yy, hw * 2 - 2, 1);
        p.r(r.light, x + half - hw + 1, yy, Math.max(1, Math.round(hw * 0.4)), 1);
      }
    }
    // border + heraldic stripe
    p.r(t.mid, x + half - 1, y + 2, 2, Math.max(2, h - 5));
    p.r(t.hi, x + half - 1, y + 2, 1, 2);
    p.r(t.mid, x + half - half + 1, y + 1, half * 2 - 2, 1);
    if (emb) p.r(emb, x + half - 1, y + Math.round(h / 2) - 1, 2, 2);
  } else {
    // tower shield
    p.block(r, x, y, w, h);
    p.r(t.mid, x + 1, y + 1, w - 2, 1);
    p.r(t.mid, x, y + (h >> 1) - 1, w, 2);
    p.r(t.dark, x, y + (h >> 1) + 1, w, 1);
    p.r(t.mid, x + (w >> 1) - 1, y + 2, 2, h - 4);
    p.p(t.hi, x + (w >> 1) - 1, y + 2);
    if (emb) p.r(emb, x + (w >> 1) - 1, y + (h >> 1) - 1, 2, 2);
  }
}

// ------------------------------------------------------------- main rig ------
export function drawBiped(a: Art, cfg: Biped, f: number, m: M = MET[cfg.cls]): void {
  const ps = poseOf(f);
  const p = new Pen(a, m.cx, m.gy);
  cfg.pre?.(p, m, ps);
  if (cfg.cape) drawCape(p, m, cfg, ps);
  if (!cfg.robe && !cfg.float) drawLegs(p, m, cfg, ps);
  drawTorso(p, m, cfg, ps);

  // back arm (left) + off-hand
  const gl = drawArm(p, m, cfg, -1, ps.sl + ps.bob);
  if (cfg.off) {
    const w = m.aw + 4;
    const h = m.ah + 2;
    const ox = m.aw >= 4 ? gl.gx - (w >> 1) - 2 : gl.gx - (w >> 1) - 1;
    const oy = m.torsoTop + 3 + ps.bob;
    drawShield(p, cfg.off, ox, oy, cfg.oR ?? R.wood, w, h, cfg.emblem, cfg.oTrim ?? cfg.trim);
  }
  // front arm (right) + weapon
  const gr = drawArm(p, m, cfg, 1, ps.sr + ps.bob);
  drawHead(p, m, cfg, ps);
  if (cfg.weapon) drawWeapon(p, cfg.weapon, gr.gx, gr.gy, m, cfg.wR ?? R.steel, cfg.glow, cfg.wTrim);
  cfg.post?.(p, m, ps);
}
