// ============================================================================
// Emberguard — pixel-art drawing toolkit
// Every sprite in the game is painted onto a tiny transparent canvas at "art
// pixel" resolution with layered shapes, then passed through finish(), which
// adds a 1px ink outline and a top-left bevel light / bottom-right shade so
// all art shares one crisp, readable 32-bit pixel look.
// ============================================================================

export const INK = '#140d19';

export function hexRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
}

/** blend two hex colours (t = 0 → a, 1 → b) */
export function mix(a: string, b: string, t: number): string {
  const A = hexRgb(a);
  const B = hexRgb(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** lighten (f > 1) or darken (f < 1) a hex colour */
export function shade(hex: string, f: number): string {
  const A = hexRgb(hex);
  const c = A.map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export class Art {
  readonly w: number;
  readonly h: number;
  readonly c: HTMLCanvasElement;
  readonly x: CanvasRenderingContext2D;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d')!;
    x.imageSmoothingEnabled = false;
    this.c = c;
    this.x = x;
  }

  /** rectangle */
  r(col: string, x: number, y: number, w = 1, h = 1): this {
    this.x.fillStyle = col;
    this.x.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
    return this;
  }

  /** single pixel */
  p(col: string, x: number, y: number): this {
    return this.r(col, x, y, 1, 1);
  }

  /** filled circle */
  circ(col: string, cx: number, cy: number, r: number): this {
    for (let dy = -Math.floor(r); dy <= Math.floor(r); dy++) {
      const dx = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
      this.r(col, cx - dx, cy + dy, dx * 2 + 1, 1);
    }
    return this;
  }

  /** filled ellipse */
  ell(col: string, cx: number, cy: number, rx: number, ry: number): this {
    const n = Math.max(1, Math.floor(ry));
    for (let dy = -n; dy <= n; dy++) {
      const k = 1 - (dy * dy) / (ry * ry + 0.0001);
      if (k < 0) continue;
      const dx = Math.floor(Math.sqrt(k) * rx);
      this.r(col, cx - dx, cy + dy, dx * 2 + 1, 1);
    }
    return this;
  }

  /** thick line */
  ln(col: string, x0: number, y0: number, x1: number, y1: number, t = 1): this {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      this.r(col, Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), t, t);
    }
    return this;
  }

  /** horizontal beveled bar: base + 1px light top + 1px dark bottom */
  bar(col: string, hi: string | null, lo: string | null, x: number, y: number, w: number, h: number): this {
    this.r(col, x, y, w, h);
    if (hi) this.r(hi, x, y, w, 1);
    if (lo) this.r(lo, x, y + h - 1, w, 1);
    return this;
  }

  /** 5-tone shaded block: mid fill, top hi, left light, right dark, bottom deep */
  block(r: Ramp, x: number, y: number, w: number, h: number, bw = 1): this {
    x = Math.round(x);
    y = Math.round(y);
    w = Math.round(w);
    h = Math.round(h);
    this.r(r.mid, x, y, w, h);
    if (h >= 2) this.r(r.hi, x, y, w, 1);
    if (h >= 4) this.r(r.light, x + 1, y + 1, Math.max(1, bw), h - 2);
    if (w >= 3) this.r(r.dark, x + w - Math.max(1, bw), y + 1, Math.max(1, bw), Math.max(1, h - 2));
    if (h >= 3) this.r(r.deep, x + 1, y + h - 1, Math.max(1, w - 2), 1);
    return this;
  }

  /** shaded ellipse: dark silhouette, mid body nudged up-left, light crown, hi spark */
  blob(r: Ramp, cx: number, cy: number, rx: number, ry: number): this {
    this.ell(r.deep, cx + 1, cy + 1, rx, ry);
    this.ell(r.dark, cx, cy, rx, ry);
    this.ell(r.mid, cx - 0.4, cy - 0.6, Math.max(0.5, rx - 0.8), Math.max(0.5, ry - 0.8));
    this.ell(r.light, cx - rx * 0.35, cy - ry * 0.4, Math.max(0.5, rx * 0.5), Math.max(0.5, ry * 0.42));
    if (rx >= 2 && ry >= 2) this.p(r.hi, Math.round(cx - rx * 0.45), Math.round(cy - ry * 0.5));
    return this;
  }

  /** shaded cone / spire roof: apex up, light on left flank, shade on right, ribbed rows */
  spire(r: Ramp, cx: number, apexY: number, baseY: number, halfW: number): this {
    const h = Math.max(1, baseY - apexY);
    for (let i = 0; i <= h; i++) {
      const hw = Math.max(0, Math.round((i / h) * halfW));
      const y = apexY + i;
      this.r(r.dark, cx - hw, y, hw * 2 + 1, 1);
      if (hw >= 1) {
        this.r(r.mid, cx - hw + 1, y, Math.max(1, hw * 2 - 1), 1);
        this.r(r.light, cx - hw + 1, y, Math.max(1, Math.round(hw * 0.6)), 1);
        this.r(r.deep, cx + hw, y, 1, 1);
        if (i % 3 === 2) this.r(r.dark, cx - hw + 2, y, Math.max(1, hw * 2 - 3), 1);
      }
    }
    // eave board
    this.r(r.deep, cx - halfW - 1, baseY + 1, halfW * 2 + 3, 1);
    this.r(r.dark, cx - halfW, baseY, halfW * 2 + 1, 1);
    this.r(r.hi, cx - halfW, baseY, Math.max(1, halfW), 1);
    return this;
  }

  /** 1px ink outline around the silhouette + automatic top-left light / bottom-right shade */
  finish(outline: string = INK, light = 1.13, dark = 0.8): HTMLCanvasElement {
    const { w, h, x } = this;
    const img = x.getImageData(0, 0, w, h);
    const s = img.data;
    const out = x.createImageData(w, h);
    const o = out.data;
    const [or, og, ob] = hexRgb(outline);
    const A = (px: number, py: number): number => (px < 0 || py < 0 || px >= w || py >= h ? 0 : s[(py * w + px) * 4 + 3]);
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        const i = (py * w + px) * 4;
        if (s[i + 3] > 0) {
          let f = 1;
          if (A(px, py - 1) === 0 || A(px - 1, py) === 0) f *= light;
          if (A(px, py + 1) === 0 || A(px + 1, py) === 0) f *= dark;
          o[i] = Math.min(255, Math.round(s[i] * f));
          o[i + 1] = Math.min(255, Math.round(s[i + 1] * f));
          o[i + 2] = Math.min(255, Math.round(s[i + 2] * f));
          o[i + 3] = s[i + 3];
        } else if (A(px, py - 1) > 0 || A(px, py + 1) > 0 || A(px - 1, py) > 0 || A(px + 1, py) > 0) {
          o[i] = or;
          o[i + 1] = og;
          o[i + 2] = ob;
          o[i + 3] = 255;
        }
      }
    }
    x.putImageData(out, 0, 0);
    return this.c;
  }
}

/** deterministic RNG for texture scatter inside single sprites */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------ ramps -------
// 5-step hue-shifted value ramps (Ember-24 derived). deep → dark → mid → light → hi.
// Shadows lean plum, highlights lean warm amber. Every sprite picks its colours
// from these ramps so the whole game reads as one palette.
export interface Ramp {
  deep: string;
  dark: string;
  mid: string;
  light: string;
  hi: string;
}
export const ramp = (deep: string, dark: string, mid: string, light: string, hi: string): Ramp => ({ deep, dark, mid, light, hi });

export const RAMP = {
  ink: ramp('#0e0912', '#140d19', '#241a26', '#33273a', '#4a3d4e'),
  stone: ramp('#383a4a', '#5b5f70', '#8f93a2', '#c6cad6', '#f6f1e6'),
  iron: ramp('#23262f', '#3c4554', '#6a7484', '#a8b4c4', '#e6edf6'),
  steel: ramp('#30343f', '#4a5364', '#8b96a8', '#c2ccd8', '#eef4fa'),
  wood: ramp('#3a2516', '#5e3d24', '#9a6a3e', '#c89358', '#e6b77c'),
  leather: ramp('#2e1d12', '#53331f', '#8a5a36', '#b98052', '#dba874'),
  ember: ramp('#5c1f24', '#7c2128', '#c33a36', '#f06a58', '#ffd76a'),
  fire: ramp('#9a2e22', '#c33a36', '#f08a2e', '#ffd76a', '#fff2c4'),
  gold: ramp('#7a5420', '#a8782a', '#d9a83a', '#f2c24b', '#ffe9a0'),
  moss: ramp('#2f4a33', '#456d32', '#6fa64a', '#96c96a', '#c4e896'),
  green: ramp('#1f4636', '#2c5f43', '#3f8f58', '#6fbf77', '#a6e09a'),
  bone: ramp('#6e6552', '#9a8f78', '#c9bfa6', '#e9e2cf', '#fff6e8'),
  arcane: ramp('#2b2352', '#3f2c78', '#6c4bb8', '#a488f0', '#d8ccff'),
  teal: ramp('#173f44', '#245e5c', '#3f9a90', '#7fd6c8', '#d2fbff'),
  ice: ramp('#2c5a7a', '#3f78a0', '#8fd4ec', '#d8f6ff', '#f4fbff'),
  skin: ramp('#9a5e42', '#b47a52', '#e3ab7e', '#f6c79c', '#ffe2c2'),
  crimson: ramp('#5c1f24', '#7c2128', '#b0342e', '#e05445', '#f88a6a'),
  violet: ramp('#241a4a', '#37287a', '#5a45b0', '#8f7ae6', '#c8b8ff'),
  night: ramp('#0b0a1c', '#141832', '#1e2548', '#2a3360', '#5a72b8'),
};
export type RampName = keyof typeof RAMP;

// ------------------------------------------------------------ palette chips --
export const C = {
  ink: INK,
  white: '#f6f1e6',
  bone: '#e9e2cf',
  boneDk: '#b7ad96',
  steel: '#aeb8c8',
  steelHi: '#e6edf6',
  steelDk: '#6d7a8e',
  steelDeep: '#3f4a5c',
  iron: '#6a7484',
  ironHi: '#a8b4c4',
  ironDk: '#3c4554',
  gold: '#f2c24b',
  goldHi: '#ffe9a0',
  goldDk: '#a8782a',
  wood: '#9a6a3e',
  woodHi: '#c89358',
  woodDk: '#5e3d24',
  woodDeep: '#3a2516',
  leather: '#8a5a36',
  leatherHi: '#b98052',
  leatherDk: '#53331f',
  crimson: '#c33a36',
  crimsonHi: '#f06a58',
  crimsonDk: '#7c2128',
  plume: '#e84a44',
  skin: '#e3ab7e',
  skinHi: '#f6c79c',
  skinDk: '#b47a52',
  orc: '#6fa64a',
  orcHi: '#96c96a',
  orcDk: '#456d32',
  goblin: '#8cbd55',
  goblinHi: '#b6dd7c',
  goblinDk: '#5a8438',
  purple: '#6c4bb8',
  purpleHi: '#a488f0',
  purpleDk: '#3f2c78',
  arcane: '#6fe0e8',
  arcaneHi: '#d2fbff',
  arcaneDk: '#2e8ba0',
  ember: '#f08a2e',
  emberHi: '#ffd76a',
  emberHot: '#fff2c4',
  fire: '#e8532e',
  fireDk: '#9a2e22',
  stone: '#8f93a2',
  stoneHi: '#c6cad6',
  stoneDk: '#5b5f70',
  stoneDeep: '#383a4a',
  snow: '#e8f1fa',
  snowDk: '#a9c0d6',
  ice: '#8fd4ec',
  iceHi: '#d8f6ff',
  iceDk: '#4f8fb0',
  poison: '#8fd14f',
  teal: '#3f9a90',
  tealHi: '#7fd6c8',
  tealDk: '#245e5c',
};
