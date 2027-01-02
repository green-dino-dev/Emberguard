// ============================================================================
// Emberguard — Canvas 2D pixel renderer
// Draws the 960×480 battlefield into the 960×540 canvas below the DOM HUD.
// Terrain is pre-rendered once per level into an offscreen canvas; units are
// blitted from the procedural sprite cache with nearest-neighbour scaling.
// ============================================================================
import { HUD_H, TILE, VIEW_H, VIEW_W, WORLD_H, WORLD_W } from '../core/constants';
import type { Enemy, FxEvent, HeroState, Soldier, Tower } from '../game/battle';
import type { Battle } from '../game/battle';
import { enemySprite, heroSprite, propSprite, soldierSprite, towerSprite } from './sprites';
import { THEME_PALETTES, type ThemePalette } from './palette';

export interface ViewState {
  battle: Battle;
  time: number;
  /** spot index with the radial build menu open */
  buildSpot: number | null;
  /** tower id selected (tower panel open) */
  selectedTower: number | null;
  /** spot hovered by pointer */
  hoverSpot: number | null;
  /** global skill waiting for a target */
  targeting: 'guardian' | 'meteor' | null;
  pointer: { x: number; y: number } | null;
  showDamage: boolean;
  /** hero currently selected (shows move marker) */
  heroSelected: boolean;
  /** empty stone spot the tutorial wants the player to tap (pulsing gold ring + arrow) */
  guideSpot?: number | null;
}

interface Particle {
  kind: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  text?: string;
  color?: string;
  size?: number;
  r?: number;
  seed?: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PATCH_COLORS: Record<string, [string, string, string]> = {
  water: ['#2f6f92', '#4a94b8', '#1f4c68'],
  lava: ['#7a2a1a', '#f0742a', '#ffd05a'],
  ice: ['#a8d4e8', '#e0f6ff', '#6f9ab4'],
  stone: ['#6a6e78', '#8c909a', '#4a4e58'],
  dark: ['#211a26', '#2f2636', '#150f1a'],
  sand: ['#c9ae78', '#e0c890', '#a08654'],
  forest: ['#265a34', '#357a44', '#1a4026'],
  ash: ['#5c4e52', '#73646a', '#40353a'],
  moss: ['#3f6b3f', '#548a52', '#2c4d30'],
};

// -------------------------------------------------------- pixel shadows/rings --
// Every grounded element and every marker ring on the battlefield is drawn on a
// 2px grid with no anti-aliasing, so shadows and rings belong to the same pixel
// language as the sprites (hard edges, stepped ellipse rows).

/** hard-edged pixel ellipse, 2px quantised rows */
function pxDisc(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, color: string): void {
  const ox = Math.round(cx);
  const oy = Math.round(cy);
  const rX = Math.max(2, Math.round(rx / 2) * 2);
  const rY = Math.max(2, Math.round(ry / 2) * 2);
  ctx.fillStyle = color;
  for (let y = -rY; y < rY; y += 2) {
    const yc = y + 1;
    const k = 1 - (yc * yc) / (rY * rY);
    if (k <= 0) continue;
    const half = Math.floor((Math.sqrt(k) * rX) / 2) * 2;
    if (half < 2) continue;
    ctx.fillRect(ox - half, oy + y, half * 2, 2);
  }
}

/** hard-edged pixel ring / arc / dashed ring on the same 2px grid */
function pxRing(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, thickness: number,
  color: string, opts: { alpha?: number; start?: number; frac?: number; dash?: number; phase?: number } = {},
): void {
  const ox = Math.round(cx);
  const oy = Math.round(cy);
  const R = Math.max(2, Math.round(rx / 2) * 2);
  const RY = Math.max(2, Math.round(ry / 2) * 2);
  const half = Math.max(1, thickness / 2);
  const prev = ctx.globalAlpha;
  if (opts.alpha != null) ctx.globalAlpha = prev * opts.alpha;
  const start = opts.start ?? -Math.PI / 2;
  const span = Math.PI * 2 * (opts.frac ?? 1);
  ctx.fillStyle = color;
  for (let y = -RY - 2; y <= RY + 2; y += 2) {
    for (let x = -R - 2; x <= R + 2; x += 2) {
      const dx = x + 1;
      const dy = y + 1;
      const q = Math.sqrt((dx * dx) / (R * R) + (dy * dy) / (RY * RY));
      if (Math.abs(q - 1) * Math.min(R, RY) > half) continue;
      let rel = Math.atan2(dy, dx) - start;
      rel = ((rel % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      if (rel > span + 0.001) continue;
      if (opts.dash) {
        const seg = (((rel + (opts.phase ?? 0)) / (Math.PI * 2)) * opts.dash) % 1;
        if (seg > 0.55) continue;
      }
      ctx.fillRect(ox + x, oy + y, 2, 2);
    }
  }
  ctx.globalAlpha = prev;
}

export class Renderer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  /** logical stage width: 960 on 16:9 and narrower, widened on phones/ultrawide so the scene fills the screen */
  viewW = VIEW_W;
  /** x of the 960-wide playfield inside the logical stage ((viewW - 960) / 2) */
  offX = 0;
  private terrain: HTMLCanvasElement | null = null;
  private waterSpots: { x: number; y: number; lava: boolean }[] = [];
  private keepSpots: { x: number; y: number }[] = [];
  private props: { sprite: HTMLCanvasElement; x: number; y: number; scale: number }[] = [];
  private particles: Particle[] = [];
  private levelId: string | null = null;
  private shake = 0;
  private flash = 0;
  private flashColor = '255,255,255';

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.canvas.width = this.viewW;
    this.canvas.height = VIEW_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas 2d context unavailable');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
  }

  /** Wide landscape viewports extend the logical stage sideways instead of letterboxing. */
  setViewport(viewW: number): void {
    const w = Math.max(WORLD_W, Math.round(viewW));
    if (w === this.viewW && this.canvas.width === w) return;
    this.viewW = w;
    this.offX = Math.round((w - WORLD_W) / 2);
    this.canvas.width = w;
    this.canvas.height = VIEW_H;
    this.ctx = this.canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
    this.terrain = null; // rebuilt at the new width on the next frame
  }

  // ------------------------------------------------------------- terrain ---
  private buildTerrain(battle: Battle, palette: ThemePalette): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = this.viewW;
    c.height = WORLD_H;
    const x = c.getContext('2d')!;
    x.imageSmoothingEnabled = false;
    const map = battle.level.map;
    const offX = this.offX;

    // 0. wide-screen backdrop — continue the themed ground and scatter wild props outside the
    //    playfield so phones / ultrawide monitors are painted edge to edge instead of letterboxed.
    if (offX > 0) {
      const extRnd = mulberry32(map.seed * 131 + 17);
      const cols = Math.ceil(this.viewW / TILE);
      for (let ty = 0; ty < WORLD_H / TILE; ty++) {
        for (let tx = 0; tx < cols; tx++) {
          const roll = extRnd();
          x.fillStyle = roll < 0.16 ? palette.groundAlt : roll > 0.86 ? palette.groundDark : palette.ground;
          x.fillRect(tx * TILE, ty * TILE, TILE, TILE);
          for (let i = 0; i < 3; i++) {
            x.fillStyle = extRnd() < 0.5 ? palette.groundAlt : palette.groundDark;
            x.fillRect(tx * TILE + Math.floor(extRnd() * 28), ty * TILE + Math.floor(extRnd() * 28), 4, 4);
          }
        }
      }
      const theme = battle.level.theme;
      const kinds = theme === 'ash' || theme === 'lava' || theme === 'citadel'
        ? ['deadtree', 'obsidian', 'rock', 'brazier']
        : theme === 'snow' || theme === 'ice' || theme === 'forge'
          ? ['pine', 'rock', 'icecrystal', 'fence']
          : theme === 'storm'
            ? ['pine', 'icecrystal', 'rock', 'brazier']
            : theme === 'capital' || theme === 'throne'
              ? ['statue', 'banner', 'brazier', 'ruinedpillar']
              : theme === 'night'
                ? ['crystal', 'obelisk', 'brazier', 'ruinedpillar']
                // V1.5 far-land pools: each new theme gets its own small, hand-pixelled prop set
                : theme === 'tide'
                  ? ['coral', 'shell', 'anchor', 'tidebell', 'rock']
                  : theme === 'dune'
                    ? ['cactus', 'sandpillar', 'tent', 'sunmirror', 'rock']
                    : theme === 'glacier'
                      ? ['icespire', 'snowhut', 'frozenbanner', 'pine', 'rock']
                      : theme === 'crystal'
                        ? ['prism', 'crystalarch', 'gemcluster', 'obelisk', 'crystal']
                        : theme === 'sky'
                          ? ['floatrock', 'cloudpillar', 'skytower', 'banner', 'ruinedpillar']
                          : theme === 'astral'
                            ? ['starstele', 'meteorcore', 'astralring', 'obelisk', 'crystal']
                            : ['oak', 'pine', 'bush', 'rock'];
      const strip = (x0: number, w: number) => {
        if (w < 12) return;
        const n = Math.max(2, Math.round(w / 40));
        for (let i = 0; i < n; i++) {
          const px = x0 + 8 + extRnd() * (w - 16);
          const py = 26 + extRnd() * (WORLD_H - 36);
          const spr = propSprite(kinds[Math.floor(extRnd() * kinds.length)]);
          const dw = Math.round(spr.width * 2 * (extRnd() < 0.4 ? 1.15 : 0.95));
          const dh = Math.round(spr.height * 2 * (extRnd() < 0.4 ? 1.15 : 0.95));
          x.globalAlpha = 0.92;
          x.drawImage(spr, Math.round(px - dw / 2), Math.round(py - dh), dw, dh);
        }
        x.globalAlpha = 1;
      };
      strip(6, offX - 12);
      strip(WORLD_W + offX + 6, offX - 12);
    }

    x.save();
    x.translate(offX, 0);
    const rnd = mulberry32(map.seed * 7919 + 13);
    const themeId = battle.level.theme;

    // 1. base ground with per-tile dither
    for (let ty = 0; ty < WORLD_H / TILE; ty++) {
      for (let tx = 0; tx < WORLD_W / TILE; tx++) {
        const roll = rnd();
        x.fillStyle = roll < 0.16 ? palette.groundAlt : roll > 0.86 ? palette.groundDark : palette.ground;
        x.fillRect(tx * TILE, ty * TILE, TILE, TILE);
        // subtle pixel speckles — small clumped clusters, never lone confetti
        const n = 1 + Math.floor(rnd() * 2);
        for (let i = 0; i < n; i++) {
          const sx = tx * TILE + Math.floor(rnd() * 26);
          const sy = ty * TILE + Math.floor(rnd() * 26);
          x.fillStyle = rnd() < 0.5 ? palette.groundAlt : palette.groundDark;
          x.fillRect(sx, sy, 4, 4);
          if (rnd() < 0.7) x.fillRect(sx + 4, sy + (rnd() < 0.5 ? 0 : 2), 4, 2);
        }
        if (rnd() < 0.22) {
          // grass tuft
          const sx = tx * TILE + 4 + Math.floor(rnd() * 20);
          const sy = ty * TILE + 6 + Math.floor(rnd() * 18);
          x.fillStyle = palette.speck;
          x.fillRect(sx, sy, 1, 4);
          x.fillRect(sx + 3, sy + 1, 1, 3);
          x.fillRect(sx + 6, sy, 1, 4);
        }
      }
    }

    // 1b. broad ground drifts: stepped 8px blobs so the field reads as rolling land, not a flat carpet
    const driftRnd = mulberry32(map.seed * 2749 + 5);
    for (let i = 0; i < 54; i++) {
      const bx = Math.floor(driftRnd() * (WORLD_W / 8)) * 8;
      const by = Math.floor(driftRnd() * (WORLD_H / 8)) * 8;
      const bw = (2 + Math.floor(driftRnd() * 4)) * 8;
      const bh = (2 + Math.floor(driftRnd() * 2)) * 8;
      x.globalAlpha = 0.09 + driftRnd() * 0.09;
      x.fillStyle = driftRnd() < 0.5 ? palette.groundAlt : palette.groundDark;
      for (let ry2 = 0; ry2 < bh; ry2 += 8) {
        const inset = ry2 === 0 || ry2 >= bh - 8 ? 8 : 0;
        x.fillRect(bx + inset, by + ry2, Math.max(8, bw - inset * 2), 8);
      }
    }
    x.globalAlpha = 1;

    // 1c. hand-pixelled surface dressing: grass clumps, wild flowers, pebbles, mushrooms / glow dots
    const decoRnd = mulberry32(map.seed * 555 + 3);
    const decoCount = Math.round((WORLD_W * WORLD_H) / 7600);
    const coldTheme = themeId === 'snow' || themeId === 'ice' || themeId === 'forge' || themeId === 'storm' || themeId === 'glacier' || themeId === 'sky' || themeId === 'crystal';
    const darkTheme = themeId === 'night' || themeId === 'lava' || themeId === 'throne' || themeId === 'ash' || themeId === 'citadel' || themeId === 'tide' || themeId === 'astral';
    // V1.5: far-land themes get their own small wild-flower accents instead of the meadow palette
    const farFlowers: Record<string, [string, string, string]> = {
      tide: ['#a8f0e0', '#ffd76a', '#ff9a8a'],
      dune: ['#ffe0a8', '#e8664a', '#fff4d8'],
      glacier: ['#ffffff', palette.accent, '#b8e8ff'],
      crystal: ['#e0c8ff', palette.accent, '#a0e8ff'],
      sky: ['#ffffff', palette.accent, '#ffe9a0'],
      astral: ['#e0d0ff', palette.accent, '#ffb0f0'],
    };
    const flowerCols: string[] = farFlowers[themeId] ?? (coldTheme ? ['#e8f4ff', palette.accent, '#b8d8f0'] : darkTheme ? [palette.accent, palette.glow, '#c8423a'] : ['#fff4d8', palette.accent, '#f0e0a0']);
    for (let i = 0; i < decoCount; i++) {
      const px = 4 + Math.floor(decoRnd() * (WORLD_W - 10));
      const py = 6 + Math.floor(decoRnd() * (WORLD_H - 12));
      const t = decoRnd();
      if (t < 0.4) {
        // grass clump: dark base strokes + bright blades
        const h = 4 + Math.floor(decoRnd() * 4);
        x.fillStyle = palette.groundDark;
        x.fillRect(px, py + 1, 9, 2);
        x.fillStyle = palette.speck;
        x.fillRect(px + 1, py - h + 3, 1, h);
        x.fillRect(px + 4, py - h, 1, h + 2);
        x.fillRect(px + 7, py - h + 2, 1, h - 1);
        if (decoRnd() < 0.5) x.fillRect(px + 5, py - h - 2, 1, 3);
      } else if (t < 0.6) {
        // wild flower
        const col = flowerCols[Math.floor(decoRnd() * flowerCols.length)];
        x.fillStyle = palette.groundDark;
        x.fillRect(px + 2, py + 2, 3, 2);
        x.fillStyle = '#3d7a3a';
        x.fillRect(px + 2, py - 3, 1, 5);
        x.fillStyle = col;
        x.fillRect(px, py - 5, 2, 2);
        x.fillRect(px + 3, py - 5, 2, 2);
        x.fillRect(px + 1, py - 6, 3, 2);
        x.fillStyle = flowerCols[1];
        x.fillRect(px + 2, py - 5, 1, 1);
      } else if (t < 0.78) {
        // pebble cluster
        const w = 3 + Math.floor(decoRnd() * 3);
        x.fillStyle = 'rgba(10,7,14,0.35)';
        x.fillRect(px + 1, py + 3, w + 2, 2);
        x.fillStyle = palette.rock;
        x.fillRect(px, py, w, 3);
        x.fillRect(px + 1, py - 1, w - 1, 1);
        x.fillStyle = palette.rockLight;
        x.fillRect(px + 1, py - 1, Math.max(1, w - 2), 1);
        if (decoRnd() < 0.45) {
          x.fillStyle = palette.rock;
          x.fillRect(px + w + 2, py + 2, 2, 2);
        }
      } else if (t < 0.88) {
        // mushroom / glowing cap
        x.fillStyle = 'rgba(10,7,14,0.3)';
        x.fillRect(px, py + 3, 6, 2);
        x.fillStyle = '#e8dcc0';
        x.fillRect(px + 2, py, 2, 4);
        x.fillStyle = darkTheme ? palette.accent : '#c8423a';
        x.fillRect(px, py - 2, 6, 2);
        x.fillRect(px + 1, py - 3, 4, 1);
        x.fillStyle = '#fff4d8';
        x.fillRect(px + 2, py - 3, 1, 1);
      } else if (darkTheme || coldTheme) {
        // tiny glowing ember / firefly dot
        x.fillStyle = palette.glow;
        x.globalAlpha = 0.8;
        x.fillRect(px, py, 2, 2);
        x.globalAlpha = 0.35;
        x.fillRect(px - 2, py - 2, 6, 6);
        x.globalAlpha = 1;
      } else {
        // butterfly pair
        x.fillStyle = flowerCols[1];
        x.fillRect(px, py, 2, 2);
        x.fillRect(px + 3, py - 1, 2, 2);
        x.fillStyle = '#2a1d12';
        x.fillRect(px + 1, py - 1, 1, 1);
      }
    }

    // 2. terrain patches (behind roads) — crisp 4px pixel-art blobs instead of smooth ellipses
    this.waterSpots = [];
    const patchRank: Record<string, number> = { sand: 0, stone: 1, dark: 2, ash: 2, forest: 3, ice: 3, water: 4, lava: 4, moss: 4 };
    const patches = [...(map.patches ?? [])].sort((a, b) => (patchRank[a.kind] ?? 5) - (patchRank[b.kind] ?? 5));
    patches.forEach((p, pi) => {
      const cols = PATCH_COLORS[p.kind] ?? PATCH_COLORS.stone;
      const cx = p.x * TILE + TILE / 2;
      const cy = p.y * TILE + TILE / 2;
      const rx = p.rx * TILE;
      const ry = p.ry * TILE;
      const pr = mulberry32(map.seed * 97 + pi * 131 + 7);
      const S = 4;
      const wet = p.kind === 'water' || p.kind === 'lava';
      const x0 = Math.floor((cx - rx - 8) / S) * S;
      const x1 = Math.ceil((cx + rx + 8) / S) * S;
      const y0 = Math.floor((cy - ry - 8) / S) * S;
      const y1 = Math.ceil((cy + ry + 8) / S) * S;
      // soft ground shadow around the blob
      for (let py = y0; py < y1 + 4; py += S) {
        for (let px = x0; px < x1; px += S) {
          const dx = (px + S / 2 - cx) / (rx + 4);
          const dy = (py + S / 2 - (cy + 3)) / (ry + 4);
          if (dx * dx + dy * dy <= 1.08) {
            x.fillStyle = 'rgba(10,7,14,0.28)';
            x.fillRect(px, py, S, S);
          }
        }
      }
      // blob body on a 4px grid with a wobbly hand-drawn rim
      for (let py = y0; py < y1; py += S) {
        for (let px = x0; px < x1; px += S) {
          const dx = (px + S / 2 - cx) / rx;
          const dy = (py + S / 2 - cy) / ry;
          const d = Math.sqrt(dx * dx + dy * dy);
          const wob = 1 + (pr() - 0.5) * 0.2;
          const dd = d / wob;
          if (dd > 1.06) continue;
          if (dd > 0.86) {
            x.fillStyle = wet ? cols[1] : cols[2];
            x.fillRect(px, py, S, S);
            continue;
          }
          const r = pr();
          if (wet) {
            // horizontal wave bands
            const band = Math.sin((py - cy) * 0.24 + (px - cx) * 0.05 + (p.x + p.y) * 0.7);
            let col = cols[0];
            if (band > 0.82) col = cols[1];
            else if (band < -0.85) col = cols[2];
            if (p.kind === 'water' && d < 0.42) col = pr() < 0.5 ? cols[2] : cols[0];
            if (p.kind === 'lava' && d < 0.62 && r < 0.3) col = cols[1];
            x.fillStyle = col;
            x.fillRect(px, py, S, S);
            if (p.kind === 'water' && pr() < 0.13) {
              x.fillStyle = cols[1];
              x.fillRect(px + 1, py, 2, 1);
            }
            if (p.kind === 'lava' && pr() < 0.16) {
              x.fillStyle = cols[2];
              x.fillRect(px + 1, py + 1, 2, 2);
            }
          } else if (p.kind === 'sand') {
            const wave = Math.sin((py - cy) * 0.42 + (px - cx) * 0.08);
            x.fillStyle = wave > 0.7 ? cols[1] : wave < -0.72 ? cols[2] : cols[0];
            x.fillRect(px, py, S, S);
            if (pr() < 0.1) {
              x.fillStyle = cols[1];
              x.fillRect(px, py + 2, S - 1, 1);
            }
          } else if (p.kind === 'ice') {
            x.fillStyle = r < 0.2 ? cols[1] : r > 0.88 ? cols[2] : cols[0];
            x.fillRect(px, py, S, S);
            if (pr() < 0.1) {
              x.fillStyle = cols[1];
              x.fillRect(px, py, 2, 2);
            }
          } else if (p.kind === 'stone' || p.kind === 'dark') {
            // paving slabs with brick seams every other row
            const row = Math.floor((py - y0) / S);
            const off = row % 2 === 0 ? 0 : S * 2;
            const seamX = (px - x0 + off) % (S * 4) === 0;
            const seamY = row % 2 === 0 && pr() < 0.2;
            x.fillStyle = r < 0.3 ? cols[1] : cols[0];
            x.fillRect(px, py, S, S);
            if (seamX || seamY) {
              x.fillStyle = cols[2];
              x.fillRect(px, py, S, S);
            }
            if (pr() < 0.12) {
              x.fillStyle = cols[1];
              x.fillRect(px, py, S, 1);
            }
          } else if (p.kind === 'forest' || p.kind === 'moss') {
            // leafy canopy clumps
            x.fillStyle = r < 0.34 ? cols[1] : r > 0.82 ? cols[2] : cols[0];
            x.fillRect(px, py, S, S);
            if (pr() < 0.22) {
              x.fillStyle = cols[1];
              x.fillRect(px + 1, py - 1, 3, 2);
              x.fillStyle = 'rgba(8,14,8,0.35)';
              x.fillRect(px, py + S - 1, S, 1);
            }
          } else {
            // ash / generic rubble
            x.fillStyle = r < 0.28 ? cols[1] : r > 0.86 ? cols[2] : cols[0];
            x.fillRect(px, py, S, S);
            if (p.kind === 'ash' && pr() < 0.07) {
              x.fillStyle = '#e8663a';
              x.fillRect(px + 1, py + 1, 2, 2);
            }
          }
        }
      }
      // glowing cracks for lava (2px strokes, hand placed)
      if (p.kind === 'lava') {
        for (let i = 0; i < 7; i++) {
          let lx = cx + (pr() * 2 - 1) * rx * 0.62;
          let ly = cy + (pr() * 2 - 1) * ry * 0.62;
          x.fillStyle = cols[2];
          const segs = 3 + Math.floor(pr() * 4);
          for (let k = 0; k < segs; k++) {
            x.fillRect(Math.floor(lx), Math.floor(ly), 4, 2);
            if (pr() < 0.5) { lx += 4; ly += pr() < 0.5 ? -2 : 2; } else { ly += 2; lx += pr() * 2 - 1; }
          }
        }
      }
      // ice cracks: bright thin diagonals
      if (p.kind === 'ice') {
        for (let i = 0; i < 5; i++) {
          let lx = cx + (pr() * 2 - 1) * rx * 0.55;
          let ly = cy + (pr() * 2 - 1) * ry * 0.55;
          x.fillStyle = cols[1];
          const segs = 3 + Math.floor(pr() * 4);
          for (let k = 0; k < segs; k++) {
            x.fillRect(Math.floor(lx), Math.floor(ly), 3, 1);
            lx += 3; ly += pr() < 0.5 ? 1 : -1;
          }
        }
      }
      if (wet) {
        // several animated glints spread across the blob
        const n = 2 + Math.min(3, Math.floor((rx * ry) / 4000));
        for (let i = 0; i < n; i++) {
          this.waterSpots.push({
            x: cx + (rnd() * 2 - 1) * rx * 0.6,
            y: cy + (rnd() * 2 - 1) * ry * 0.55,
            lava: p.kind === 'lava',
          });
        }
      }
    });

    // 3. roads along each path — round pixel stamps (no square stair-stepping) + kerb stones, ruts & gravel
    const sampleAt = (path: (typeof battle.paths)[number], d: number) => {
      let acc = 0;
      for (const s of path.segs) {
        if (d <= acc + s.len + 0.001) {
          const t = s.len > 0 ? Math.min(1, Math.max(0, (d - acc) / s.len)) : 0;
          const l = Math.max(1e-6, Math.hypot(s.x2 - s.x1, s.y2 - s.y1));
          return { x: s.x1 + (s.x2 - s.x1) * t, y: s.y1 + (s.y2 - s.y1) * t, tx: (s.x2 - s.x1) / l, ty: (s.y2 - s.y1) / l };
        }
        acc += s.len;
      }
      const s = path.segs[path.segs.length - 1];
      const l = Math.max(1e-6, Math.hypot(s.x2 - s.x1, s.y2 - s.y1));
      return { x: s.x2, y: s.y2, tx: (s.x2 - s.x1) / l, ty: (s.y2 - s.y1) / l };
    };
    const disc = (cxx: number, cyy: number, r: number) => {
      // 2px-quantised pixel circle drawn as horizontal spans
      const rr = Math.max(2, Math.round(r / 2) * 2);
      for (let dy = -rr + 1; dy < rr; dy += 2) {
        const inner = rr * rr - (dy + 1) * (dy + 1);
        if (inner <= 0) continue;
        const hw = Math.floor(Math.sqrt(inner) / 2) * 2;
        x.fillRect(Math.round(cxx) - hw, Math.round(cyy) + dy, Math.max(2, hw * 2), 2);
      }
    };
    for (const path of battle.paths) {
      const stamp = (r: number, color: string) => {
        x.fillStyle = color;
        for (let d = 0; d <= path.length; d += 5) {
          const p = sampleAt(path, d);
          const wx = Math.min(WORLD_W - r, Math.max(r, p.x));
          disc(wx, p.y, r);
        }
      };
      // soft drop shadow under the road edge
      x.globalAlpha = 0.35;
      stamp(22, 'rgba(8,5,12,0.55)');
      x.globalAlpha = 1;
      stamp(20, palette.pathEdgeDark);
      stamp(17.5, palette.pathEdge);
      stamp(14.5, palette.path);
      stamp(11, palette.pathAlt);
      // kerb stones + ruts + gravel
      for (let d = 0; d <= path.length; d += 8) {
        const p = sampleAt(path, d);
        const nx = -p.ty;
        const ny = p.tx;
        const cxw = Math.min(WORLD_W - 20, Math.max(20, p.x));
        for (const side of [-1, 1]) {
          if (rnd() < 0.78) {
            const kx = Math.round(cxw + nx * side * (15.5 + rnd() * 2));
            const ky = Math.round(p.y + ny * side * (15.5 + rnd() * 2));
            x.fillStyle = rnd() < 0.55 ? palette.pathEdgeDark : palette.pathEdge;
            x.fillRect(kx - 2, ky - 1, 4 + (rnd() < 0.4 ? 2 : 0), 2 + (rnd() < 0.3 ? 2 : 0));
            if (rnd() < 0.35) {
              x.fillStyle = palette.path;
              x.fillRect(kx - 1, ky - 2, 3, 1);
            }
          }
        }
        if (rnd() < 0.62) {
          const ro = 6.5 + (rnd() < 0.5 ? 0 : 0.5);
          const side = rnd() < 0.5 ? -1 : 1;
          const rx2 = Math.round(cxw + nx * side * ro + p.tx * 3);
          const ry2 = Math.round(p.y + ny * side * ro);
          x.fillStyle = palette.pathEdge;
          x.globalAlpha = 0.55;
          x.fillRect(rx2 - 2, ry2, 6, 2);
          x.globalAlpha = 1;
        }
        for (let k = 0; k < 2; k++) {
          if (rnd() < 0.7) {
            const off = (rnd() * 2 - 1) * 11;
            const gx = Math.round(cxw + nx * off);
            const gy = Math.round(p.y + ny * off);
            x.fillStyle = rnd() < 0.5 ? palette.pathAlt : palette.pathEdge;
            x.globalAlpha = 0.6;
            x.fillRect(gx, gy, 2 + (rnd() < 0.4 ? 1 : 0), 2);
            x.globalAlpha = 1;
          }
        }
      }
    }

    // 3b. grass fringe — blades and a contact shadow creep over the kerb so the road sits IN the land
    const frRnd = mulberry32(map.seed * 811 + 23);
    for (const path of battle.paths) {
      for (let d = 0; d <= path.length; d += 5) {
        const p = sampleAt(path, d);
        const nx = -p.ty;
        const ny = p.tx;
        for (const side of [-1, 1]) {
          if (frRnd() > 0.62) continue;
          const off = 17.5 + frRnd() * 2.5;
          const gx = Math.round(Math.min(WORLD_W - 6, Math.max(6, p.x + nx * side * off)));
          const gy = Math.round(Math.min(WORLD_H - 6, Math.max(6, p.y + ny * side * off)));
          const h = 2 + Math.floor(frRnd() * 3);
          x.fillStyle = 'rgba(8,5,10,0.45)';
          x.fillRect(gx - 3, gy + 1, 7, 2);
          x.fillStyle = frRnd() < 0.5 ? palette.groundAlt : palette.foliageB;
          x.fillRect(gx, gy - h, 1, h + 1);
          x.fillRect(gx + 2, gy - h + 1, 1, h);
          if (frRnd() < 0.4) x.fillRect(gx - 2, gy - h + 2, 1, Math.max(1, h - 1));
        }
      }
    }

    // 4. portal (spawn) and keep-flame (exit) markers
    this.keepSpots = [];
    for (const path of battle.paths) {
      const first = path.pts[0];
      const last = path.pts[path.pts.length - 1];
      // clamp into view
      const sx = Math.min(WORLD_W - 26, Math.max(26, first.x));
      const sy = Math.min(WORLD_H - 28, Math.max(28, first.y));
      this.drawPortal(x, Math.floor(sx), Math.floor(sy), palette);
      const ex = Math.min(WORLD_W - 30, Math.max(30, last.x));
      const ey = Math.min(WORLD_H - 24, Math.max(50, last.y));
      this.drawKeep(x, Math.floor(ex), Math.floor(ey), palette);
    }

    // 5. ordered-dither key light + vignette: warm 45° sun from the top-left, cool shade
    //    sinking toward the bottom-right and the four corners — bayer cells, never a smooth gradient
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const C = 4;
    for (let py = 0; py < WORLD_H; py += C) {
      const ny = (py / WORLD_H) * 2 - 1;
      for (let px = 0; px < WORLD_W; px += C) {
        const nx = (px / WORLD_W) * 2 - 1;
        const th = (bayer[((py / C) & 3) * 4 + ((px / C) & 3)] + 0.5) / 16;
        const t = (nx + ny) * 0.5;
        const v = Math.sqrt((nx * 0.62) ** 2 + (ny * 0.78) ** 2);
        const vig = Math.max(0, Math.min(1, (v - 0.62) / 0.5));
        if (t < -0.08) {
          if (th < Math.min(1, (-t - 0.08) * 1.3)) {
            x.globalAlpha = 0.075;
            x.fillStyle = palette.tint;
            x.fillRect(px, py, C, C);
          }
        } else if (t > 0.08 || vig > 0.02) {
          const s = Math.min(1, Math.max(0, (t - 0.08) * 0.95) + vig * 0.4);
          if (th < s) {
            x.globalAlpha = 0.1 + vig * 0.12;
            x.fillStyle = '#0c0816';
            x.fillRect(px, py, C, C);
          }
        }
      }
    }
    x.globalAlpha = 1;
    x.restore();

    // 6. gentle vignette on the outer edges so the eye stays on the playfield while the
    //    wide-screen extension still reads as real terrain (not a black letterbox bar)
    if (offX > 0) {
      const gl = x.createLinearGradient(0, 0, offX, 0);
      gl.addColorStop(0, 'rgba(8,5,12,0.46)');
      gl.addColorStop(0.55, 'rgba(8,5,12,0.10)');
      gl.addColorStop(1, 'rgba(8,5,12,0)');
      x.fillStyle = gl;
      x.fillRect(0, 0, offX, WORLD_H);
      const gr = x.createLinearGradient(this.viewW, 0, this.viewW - offX, 0);
      gr.addColorStop(0, 'rgba(8,5,12,0.46)');
      gr.addColorStop(0.55, 'rgba(8,5,12,0.10)');
      gr.addColorStop(1, 'rgba(8,5,12,0)');
      x.fillStyle = gr;
      x.fillRect(this.viewW - offX, 0, offX, WORLD_H);
    }

    return c;
  }

  private drawPortal(x: CanvasRenderingContext2D, cx: number, cy: number, pal: ThemePalette): void {
    // hand-pixelled jagged arch: stone pillars, a keystone rune, a swirling violet void and two ember braziers
    const px = (dx: number, dy: number, w: number, h: number, col: string, a = 1) => {
      x.globalAlpha = a;
      x.fillStyle = col;
      x.fillRect(cx + dx, cy + dy, w, h);
      x.globalAlpha = 1;
    };
    // ground shadow
    px(-24, 18, 48, 4, '#08050c', 0.46);
    px(-19, 22, 38, 3, '#08050c', 0.34);
    // steps
    px(-18, 18, 36, 4, '#1b141c');
    px(-18, 18, 36, 1, '#4a3a58');
    px(-13, 22, 26, 3, '#1b141c');
    px(-12, 25, 24, 2, '#08050c', 0.5);
    // dark outline frame
    px(-23, -9, 8, 29, '#140f19');
    px(15, -9, 8, 29, '#140f19');
    px(-23, -9, 46, 6, '#140f19');
    px(-21, -14, 42, 6, '#140f19');
    px(-17, -19, 34, 6, '#140f19');
    px(-12, -23, 24, 5, '#140f19');
    // stone pillars
    px(-21, -6, 5, 25, '#3e3148');
    px(16, -6, 5, 25, '#3e3148');
    px(-21, -6, 2, 25, '#5a4a70');
    px(16, -6, 2, 25, '#5a4a70');
    px(19, -6, 2, 25, '#2a2034');
    px(-21, 5, 5, 1, '#2a2034');
    px(16, 11, 5, 1, '#2a2034');
    px(-21, 13, 5, 1, '#2a2034');
    px(16, 1, 5, 1, '#2a2034');
    // arch stones
    px(-19, -13, 38, 4, '#4a3a58');
    px(-19, -13, 38, 1, '#6c5888');
    px(-15, -18, 30, 4, '#4a3a58');
    px(-15, -18, 30, 1, '#6c5888');
    px(-10, -22, 20, 4, '#4a3a58');
    px(-10, -22, 20, 1, '#6c5888');
    // stone joints
    px(-8, -18, 1, 4, '#2a2034'); px(7, -18, 1, 4, '#2a2034');
    px(-11, -13, 1, 4, '#2a2034'); px(10, -13, 1, 4, '#2a2034');
    // keystone rune
    px(-3, -22, 6, 3, pal.accent);
    px(-1, -25, 2, 8, pal.accent);
    px(-1, -23, 2, 2, '#fff4d8');
    px(-7, -21, 2, 2, pal.accent);
    px(5, -21, 2, 2, pal.accent);
    // inner void
    px(-15, -8, 30, 27, '#0b0713');
    px(-12, -12, 24, 5, '#0b0713');
    // swirling violet bands
    px(-13, -8, 26, 2, '#241238');
    px(-13, -5, 26, 2, '#3d2260');
    px(-12, -2, 24, 2, '#4a2a6a');
    px(-13, 1, 26, 2, '#3d2260');
    px(-12, 4, 24, 2, '#4a2a6a');
    px(-13, 8, 26, 2, '#2a1740');
    px(-11, 12, 22, 2, '#3d2260');
    px(-9, 15, 18, 2, '#241238');
    px(-7, -10, 10, 1, '#6a3fa0');
    px(-6, 6, 8, 1, '#6a3fa0');
    // ember eyes in the dark
    px(-9, 2, 5, 5, '#120a18');
    px(4, 2, 5, 5, '#120a18');
    px(-8, 3, 3, 3, '#ff7a4a');
    px(5, 3, 3, 3, '#ff7a4a');
    px(-7, 4, 1, 1, '#ffe08a');
    px(6, 4, 1, 1, '#ffe08a');
    // braziers on top of the pillars
    px(-25, -10, 8, 7, '#140f19');
    px(17, -10, 8, 7, '#140f19');
    px(-24, -9, 6, 5, '#2a2034');
    px(18, -9, 6, 5, '#2a2034');
    px(-24, -9, 6, 1, '#5a4a70');
    px(18, -9, 6, 1, '#5a4a70');
    px(-23, -15, 4, 6, '#f08a2e');
    px(19, -15, 4, 6, '#f08a2e');
    px(-22, -18, 2, 4, '#ffd76a');
    px(20, -18, 2, 4, '#ffd76a');
    px(-22, -20, 1, 2, '#fff4d8');
    px(20, -20, 1, 2, '#fff4d8');
  }

  private drawKeep(x: CanvasRenderingContext2D, cx: number, cy: number, pal: ThemePalette): void {
    // the kingdom's last flame: a crenellated stone brazier on a plinth, with a tall layered pixel flame
    const px = (dx: number, dy: number, w: number, h: number, col: string, a = 1) => {
      x.globalAlpha = a;
      x.fillStyle = col;
      x.fillRect(cx + dx, cy + dy, w, h);
      x.globalAlpha = 1;
    };
    // shadow + base steps
    px(-26, 14, 52, 4, '#08050c', 0.46);
    px(-21, 18, 42, 3, '#08050c', 0.34);
    px(-24, 12, 48, 4, '#140f19');
    px(-22, 13, 44, 3, '#2a2530');
    px(-22, 13, 44, 1, '#4a4048');
    // plinth
    px(-21, 4, 42, 10, '#140f19');
    px(-19, 5, 38, 7, '#7a7f8a');
    px(-19, 5, 38, 1, '#b6bcc6');
    px(-19, 10, 38, 1, '#5f646e');
    px(-19, 11, 38, 1, '#3a3740');
    // brick seams
    px(-13, 6, 1, 4, '#5f646e'); px(-5, 6, 1, 4, '#5f646e'); px(4, 6, 1, 4, '#5f646e'); px(12, 6, 1, 4, '#5f646e');
    px(0, 8, 1, 3, '#5f646e'); px(-9, 8, 1, 3, '#5f646e'); px(9, 8, 1, 3, '#5f646e');
    // golden trim on the plinth
    px(-19, 3, 38, 2, '#140f19');
    px(-19, 3, 38, 1, pal.accent);
    px(-7, 2, 14, 2, pal.accent);
    // pillar supports
    px(-18, -8, 6, 12, '#140f19');
    px(12, -8, 6, 12, '#140f19');
    px(-17, -7, 4, 10, '#8a8f9a');
    px(13, -7, 4, 10, '#8a8f9a');
    px(-17, -7, 1, 10, '#c6ccd6');
    px(13, -7, 1, 10, '#c6ccd6');
    px(-17, -1, 4, 1, '#5f646e');
    px(13, 0, 4, 1, '#5f646e');
    // basin rim with crenellations
    px(-21, -12, 42, 5, '#140f19');
    px(-19, -11, 38, 3, '#8a8f9a');
    px(-19, -11, 38, 1, '#c6ccd6');
    for (let i = 0; i < 5; i++) {
      px(-19 + i * 8, -16, 6, 5, '#140f19');
      px(-18 + i * 8, -15, 4, 4, '#9aa0aa');
      px(-18 + i * 8, -15, 4, 1, '#d6dce6');
    }
    // ember bed
    px(-14, -14, 28, 2, '#7a2a12');
    px(-12, -13, 24, 1, pal.accent);
    // tall layered flame (base at cy-14, tip near cy-46)
    const fl: [number, number, number, number, string][] = [
      [-10, -20, 6, 8, '#c8541e'],
      [4, -20, 6, 8, '#c8541e'],
      [-4, -30, 8, 16, '#e8661e'],
      [-11, -28, 5, 10, '#e8661e'],
      [6, -28, 5, 10, '#e8661e'],
      [-6, -36, 12, 22, '#f08a2e'],
      [2, -26, 7, 12, '#f08a2e'],
      [-8, -32, 6, 18, '#ffb040'],
      [2, -34, 6, 20, '#ffb040'],
      [-5, -42, 6, 10, '#ffb040'],
      [-4, -38, 8, 24, '#ffd86a'],
      [0, -26, 5, 12, '#ffd86a'],
      [-3, -36, 5, 22, '#ffe9a0'],
      [-1, -32, 4, 18, '#fff6d8'],
      [-2, -26, 3, 12, '#ffffff'],
      [-13, -30, 2, 4, '#f08a2e'],
      [11, -32, 2, 5, '#f08a2e'],
      [-9, -44, 2, 3, '#ffd86a'],
      [6, -40, 2, 2, '#ffd86a'],
    ];
    for (const [dx, dy, w, h, col] of fl) px(dx, dy, w, h, col);
    // floating sparks
    px(-15, -42, 2, 2, pal.glow, 0.85);
    px(14, -38, 2, 2, pal.glow, 0.75);
    px(1, -48, 2, 2, '#ffe9a0', 0.9);
    // remember the flame centre for the flickering light drawn every frame
    this.keepSpots.push({ x: cx, y: cy - 26 });
  }
  // ------------------------------------------------------------ level set ---
  setLevel(battle: Battle): void {
    if (this.levelId === battle.level.id && this.terrain) return;
    this.levelId = battle.level.id;
    const pal = THEME_PALETTES[battle.level.theme];
    this.terrain = this.buildTerrain(battle, pal);
    this.props = (battle.level.map.props ?? []).map((p) => ({
      sprite: propSprite(p.kind),
      x: p.x * TILE + TILE / 2,
      y: p.y * TILE + TILE / 2 + 12,
      scale: p.scale ?? 1,
    }));
    this.props.sort((a, b) => a.y - b.y);
    this.particles = [];
    this.shots = [];
  }

  resetLevel(): void {
    this.levelId = null;
    this.terrain = null;
  }

  // ------------------------------------------------------------------- fx ---
  handleFx(events: FxEvent[]): void {
    for (const e of events) {
      switch (e.type) {
        case 'hit':
          if (this.particles.length > 260) break;
          this.spawnSparks(e.x, e.y, e.kind === 'cannon' ? '#ffd76a' : e.kind === 'hero' ? '#ffe9a0' : '#ffffff', e.crit ? 6 : 3);
          if (e.crit && this.particles.length < 240) {
            this.particles.push({ kind: 'text', x: e.x, y: e.y - 14, vx: 0, vy: -26, life: 0.6, maxLife: 0.6, text: '暴击!', color: '#ffd76a', size: 11 });
          }
          break;
        case 'explosion':
          this.ring(e.x, e.y, e.r, '#ffd76a', '#f08a2e');
          this.shake = Math.max(this.shake, e.big ? 4 : 1.5);
          break;
        case 'death':
          this.puff(e.x, e.y, e.boss ? 18 : 7, e.boss ? '#ffd76a' : '#d8d0c8');
          break;
        case 'leak':
          this.flash = 0.35;
          this.flashColor = '240,80,70';
          this.shake = Math.max(this.shake, 3);
          this.particles.push({ kind: 'text', x: e.x, y: e.y - 16, vx: 0, vy: -30, life: 0.9, maxLife: 0.9, text: `-${e.amount}`, color: '#ff7a6a', size: 14 });
          break;
        case 'coin':
          if (this.particles.length < 260 && e.amount >= 4) {
            this.particles.push({ kind: 'text', x: e.x, y: e.y - 12, vx: 0, vy: -28, life: 0.7, maxLife: 0.7, text: `+${e.amount}`, color: '#ffe08a', size: 11 });
          }
          break;
        case 'build':
          this.ring(e.x, e.y, 26, '#ffe9a0', '#f2c84b');
          break;
        case 'upgrade':
          this.ring(e.x, e.y, e.spec ? 34 : 24, '#ffe9a0', e.spec ? '#9a8cf0' : '#f2c84b');
          this.spawnSparks(e.x, e.y - 10, '#ffe9a0', 8);
          break;
        case 'sell':
          this.puff(e.x, e.y - 8, 6, '#c9b79a');
          break;
        case 'bossEnter':
          this.flash = 0.3;
          this.flashColor = '255,150,90';
          break;
        case 'heal':
          this.particles.push({ kind: 'text', x: e.x, y: e.y - 16, vx: 0, vy: -24, life: 0.7, maxLife: 0.7, text: '+', color: '#8ff0a0', size: 14 });
          break;
        case 'summon':
          this.ring(e.x, e.y, 22, '#b06ae0', '#6a3fa0');
          break;
        case 'slam':
          this.ring(e.x, e.y, e.r, '#ffb080', '#f06a4a');
          this.shake = Math.max(this.shake, 4);
          break;
        case 'chain': {
          this.chains.push({ pts: e.pts, life: 0.18, maxLife: 0.18 });
          if (this.chains.length > 12) this.chains.shift();
          break;
        }
        case 'arrowHit':
          this.spawnSparks(e.x, e.y, '#ffe9a0', 2);
          break;
        case 'heroSkill':
          this.ring(e.x, e.y, e.r, '#ffe9a0', '#f08a2e');
          this.ring(e.x, e.y, e.r * 0.6, '#fff6d8', '#f2c84b');
          this.spawnSparks(e.x, e.y, '#ffd76a', 14);
          this.shake = Math.max(this.shake, 2.5);
          break;
        case 'heroShot':
          this.shots.push({ style: e.style, x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, life: 0.13, maxLife: 0.13 });
          if (this.shots.length > 24) this.shots.shift();
          break;
        case 'heroLevelUp':
          this.ring(e.x, e.y, 28, '#ffe9a0', '#f2c84b');
          this.particles.push({ kind: 'text', x: e.x, y: e.y - 26, vx: 0, vy: -20, life: 1.2, maxLife: 1.2, text: `升级 Lv.${e.level}`, color: '#ffe9a0', size: 12 });
          break;
        case 'heroDown':
          this.puff(e.x, e.y, 10, '#f06a5a');
          break;
        case 'heroRevive':
          this.ring(e.x, e.y, 30, '#ffe9a0', '#f08a2e');
          break;
        case 'guardian':
          this.ring(e.x, e.y, 40, '#ffd76a', '#f08a2e');
          this.puff(e.x, e.y, 10, '#ffd76a');
          break;
        case 'meteorWarn':
          break;
        case 'meteorImpact':
          this.ring(e.x, e.y, e.r, '#ffe9a0', '#f06a4a');
          this.ring(e.x, e.y, e.r * 0.55, '#fff6d8', '#ffb040');
          this.spawnSparks(e.x, e.y, '#ffb040', 22);
          this.puff(e.x, e.y, 14, '#8a7a74');
          this.shake = Math.max(this.shake, 6);
          this.flash = 0.25;
          this.flashColor = '255,190,110';
          break;
        case 'soldierDown':
          this.puff(e.x, e.y, 4, '#b8b0a8');
          break;
        case 'enemyShoot':
          this.spawnSparks(e.x, e.y, '#c06ae0', 2);
          break;
        case 'error':
          this.particles.push({ kind: 'text', x: e.x, y: e.y - 18, vx: 0, vy: -20, life: 0.8, maxLife: 0.8, text: '金币不足', color: '#ff8a7a', size: 11 });
          break;
        case 'waveStart':
          break;
        default:
          break;
      }
    }
  }

  private rings: { x: number; y: number; r: number; life: number; maxLife: number; c1: string; c2: string }[] = [];
  private chains: { pts: { x: number; y: number }[]; life: number; maxLife: number }[] = [];
  private shots: { style: 'arrow' | 'orb' | 'star'; x1: number; y1: number; x2: number; y2: number; life: number; maxLife: number }[] = [];
  private ring(x: number, y: number, r: number, c1: string, c2: string): void {
    this.rings.push({ x, y, r, life: 0.32, maxLife: 0.32, c1, c2 });
    if (this.rings.length > 40) this.rings.splice(0, this.rings.length - 40);
  }

  private spawnSparks(x: number, y: number, color: string, n: number): void {
    for (let i = 0; i < n; i++) {
      if (this.particles.length > 300) return;
      const a = Math.random() * Math.PI * 2;
      const sp = 30 + Math.random() * 70;
      this.particles.push({ kind: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, life: 0.28 + Math.random() * 0.2, maxLife: 0.48, color });
    }
  }

  private puff(x: number, y: number, n: number, color: string): void {
    for (let i = 0; i < n; i++) {
      if (this.particles.length > 300) return;
      const a = Math.random() * Math.PI * 2;
      const sp = 12 + Math.random() * 38;
      this.particles.push({ kind: 'puff', x: x + (Math.random() * 10 - 5), y: y + (Math.random() * 8 - 4), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 14, life: 0.4 + Math.random() * 0.3, maxLife: 0.7, color, size: 2 + Math.floor(Math.random() * 3) });
    }
  }

  // ---------------------------------------------------------------- draw ----
  draw(v: ViewState, dt: number): void {
    const ctx = this.ctx;
    const b = v.battle;
    if (!this.terrain || this.levelId !== b.level.id) this.setLevel(b);
    const d = Math.min(dt, 0.05);
    const pal = THEME_PALETTES[b.level.theme];

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0e0a12';
    ctx.fillRect(0, 0, this.viewW, VIEW_H);
    let shx = 0;
    let shy = 0;
    if (this.shake > 0.1) {
      shx = (Math.random() * 2 - 1) * this.shake;
      shy = (Math.random() * 2 - 1) * this.shake;
      this.shake *= Math.pow(0.001, d);
    } else this.shake = 0;
    ctx.translate(this.offX + Math.round(shx), HUD_H + Math.round(shy));

    // terrain (the pre-rendered canvas already includes the offX side extensions, so its
    // world origin sits at pixel offX → draw it at -offX in world space to line up with entities)
    ctx.drawImage(this.terrain!, -this.offX, 0);

    // animated glints on water / lava
    const t = v.time;
    for (const w of this.waterSpots) {
      const ph = (t * (w.lava ? 1.3 : 0.8) + w.x * 0.05) % 2;
      if (ph < 0.9) {
        ctx.fillStyle = w.lava ? 'rgba(255,220,120,0.85)' : 'rgba(210,240,255,0.7)';
        const sx = Math.floor(w.x + Math.sin(t * 0.7 + w.y) * 14);
        ctx.fillRect(sx, Math.floor(w.y), 3, 1);
        ctx.fillRect(sx + 4, Math.floor(w.y) + 2, 2, 1);
      }
    }

    // flickering firelight + drifting sparks over every keep-flame
    for (const k of this.keepSpots) {
      const fl = 0.86 + Math.sin(t * 9 + k.x) * 0.1 + Math.sin(t * 23.7 + k.y) * 0.05;
      const rad = 48 * fl;
      const grd = ctx.createRadialGradient(k.x, k.y, 2, k.x, k.y, rad);
      grd.addColorStop(0, 'rgba(255,196,104,0.36)');
      grd.addColorStop(0.42, 'rgba(255,136,52,0.15)');
      grd.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(k.x, k.y, rad, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 3; i++) {
        const ph = (t * (0.42 + i * 0.07) + i * 0.37 + k.x * 0.013) % 1;
        const sx = Math.round(k.x + Math.sin(t * 2.1 + i * 2.3) * (4 + i * 3));
        const sy = Math.round(k.y - 8 - ph * 36);
        ctx.fillStyle = `rgba(255,${186 + i * 18},96,${((1 - ph) * 0.85).toFixed(3)})`;
        ctx.fillRect(sx, sy, 2, 2);
      }
    }

    // build spots
    for (const s of b.spots) {
      if (s.towerId != null) continue;
      const hovered = v.hoverSpot === s.index || v.buildSpot === s.index;
      // pixel rune pad: stepped dark base, hard ring and a carved cross — no smooth arc
      pxDisc(ctx, s.x, s.y, 14, 14, 'rgba(14,9,18,0.5)');
      pxRing(ctx, s.x, s.y, 12, 12, 2, hovered ? '#ffd76a' : 'rgba(226,204,168,0.62)');
      if (hovered) pxRing(ctx, s.x, s.y, 16, 16, 2, 'rgba(255,224,138,0.5)');
      const ix = Math.round(s.x);
      const iy = Math.round(s.y);
      ctx.fillStyle = hovered ? '#ffe9a0' : 'rgba(226,204,168,0.5)';
      ctx.fillRect(ix - 1, iy - 5, 2, 10);
      ctx.fillRect(ix - 5, iy - 1, 10, 2);
      // tutorial guide: pulsing gold ring + bouncing arrow over the recommended stone spot
      if (v.guideSpot === s.index) {
        ctx.save();
        const gr = Math.round((18 + Math.sin(t * 5) * 2.4) / 2) * 2;
        pxDisc(ctx, s.x, s.y, gr, gr, 'rgba(255,224,138,0.16)');
        pxRing(ctx, s.x, s.y, gr, gr, 3, 'rgba(255,224,138,0.95)');
        const by = s.y - 25 - Math.abs(Math.sin(t * 4.2)) * 5;
        ctx.fillStyle = '#ffe08a';
        ctx.strokeStyle = 'rgba(20,12,20,0.9)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(s.x, by + 8);
        ctx.lineTo(s.x - 7, by - 3);
        ctx.lineTo(s.x + 7, by - 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // props
    for (const p of this.props) {
      const w = p.sprite.width * 2 * p.scale;
      const h = p.sprite.height * 2 * p.scale;
      ctx.drawImage(p.sprite, Math.round(p.x - w / 2), Math.round(p.y - h + 10), Math.round(w), Math.round(h));
    }

    // range ring for selected tower
    const sel = v.selectedTower != null ? b.getTower(v.selectedTower) : undefined;
    if (sel) this.drawRange(ctx, sel, b, t);
    if (v.buildSpot != null) {
      // preview range of barracks? none needed; keep highlight
    }

    // ---- depth-sorted entities ----
    type Item = { y: number; draw: () => void };
    const items: Item[] = [];
    for (const tw of b.towers) items.push({ y: tw.y, draw: () => this.drawTower(ctx, tw, b, v, t) });
    for (const s of b.soldiers) if (s.alive) items.push({ y: s.y, draw: () => this.drawSoldier(ctx, s, t) });
    for (const e of b.enemies) if (e.alive) items.push({ y: e.y, draw: () => this.drawEnemy(ctx, e, t) });
    if (b.phase !== 'defeat' || b.hero.alive) items.push({ y: b.hero.y, draw: () => this.drawHero(ctx, b.hero, t, v.heroSelected) });
    items.sort((a, c) => a.y - c.y);
    for (const it of items) it.draw();

    // hero respawn marker
    if (!b.hero.alive && b.phase !== 'defeat' && b.phase !== 'victory') {
      const h = b.hero;
      const rr = Math.max(0, h.respawnTimer);
      pxDisc(ctx, h.x, h.homeY, 14, 14, 'rgba(16,10,18,0.5)');
      pxRing(ctx, h.x, h.homeY, 12, 12, 2, '#f06a5a', {
        start: -Math.PI / 2,
        frac: Math.max(0, 1 - rr / h.def.respawn),
      });
      ctx.fillStyle = '#ffe9a0';
      ctx.font = 'bold 11px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.ceil(rr)}s`, h.x, h.homeY + 4);
    }

    // projectiles
    for (const p of b.projectiles) this.drawProjectile(ctx, p);

    // meteors
    for (const m of b.meteors) {
      const prog = 1 - m.timer / m.total;
      ctx.save();
      ctx.strokeStyle = `rgba(255,${Math.floor(120 + prog * 100)},60,${0.55 + Math.sin(t * 20) * 0.2})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,120,40,0.12)';
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
      ctx.fill();
      // crosshair
      ctx.fillStyle = '#ffb040';
      ctx.fillRect(m.x - 1, m.y - 8, 2, 16);
      ctx.fillRect(m.x - 8, m.y - 1, 16, 2);
      ctx.restore();
      if (m.timer < 0.55) {
        const k = 1 - m.timer / 0.55;
        const fy = m.y - 380 * (1 - k);
        const fx = m.x - 120 * (1 - k);
        ctx.strokeStyle = 'rgba(255,170,70,0.85)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(fx - 26, fy - 80);
        ctx.lineTo(fx, fy);
        ctx.stroke();
        ctx.fillStyle = '#ffe9a0';
        ctx.beginPath();
        ctx.arc(fx, fy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f08a2e';
        ctx.beginPath();
        ctx.arc(fx - 3, fy - 3, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // chain lightning arcs
    for (let i = this.chains.length - 1; i >= 0; i--) {
      const c = this.chains[i];
      c.life -= d;
      if (c.life <= 0) {
        this.chains.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = c.life / c.maxLife;
      ctx.strokeStyle = '#c8f0ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < c.pts.length; k++) {
        const pt = c.pts[k];
        const jx = k === 0 ? 0 : Math.sin(t * 60 + k * 3) * 3;
        const jy = k === 0 ? 0 : Math.cos(t * 50 + k * 5) * 3;
        if (k === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x + jx, pt.y + jy);
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // hero ranged shots — fast streaks that read as arrows / arcane orbs / star-bolts
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i];
      s.life -= d;
      if (s.life <= 0) {
        this.shots.splice(i, 1);
        continue;
      }
      const k = 1 - s.life / s.maxLife;
      const hx = s.x1 + (s.x2 - s.x1) * k;
      const hy = s.y1 + (s.y2 - s.y1) * k;
      const k0 = Math.max(0, k - 0.36);
      const tx = s.x1 + (s.x2 - s.x1) * k0;
      const ty = s.y1 + (s.y2 - s.y1) * k0;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (s.life / s.maxLife) * 2.2);
      if (s.style === 'arrow') {
        ctx.strokeStyle = '#d8f0a0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(hx) - 2, Math.round(hy) - 2, 4, 4);
      } else if (s.style === 'orb') {
        ctx.strokeStyle = 'rgba(190,150,255,0.75)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.fillStyle = '#e8d8ff';
        ctx.beginPath();
        ctx.arc(hx, hy, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(hx, hy, 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(255,232,160,0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.fillStyle = '#fff6d8';
        ctx.beginPath();
        ctx.arc(hx, hy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // fx rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= d;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      const k = 1 - r.life / r.maxLife;
      ctx.strokeStyle = r.c1;
      ctx.globalAlpha = 1 - k;
      ctx.lineWidth = Math.max(1, 4 * (1 - k));
      ctx.beginPath();
      ctx.arc(r.x, r.y, Math.max(1, r.r * (0.35 + k * 0.65)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = r.c2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, Math.max(1, r.r * k), 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= d;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * d;
      p.y += p.vy * d;
      if (p.kind === 'spark' || p.kind === 'puff') p.vy += 60 * d;
      const a = Math.min(1, p.life / p.maxLife + 0.2);
      ctx.globalAlpha = a;
      if (p.kind === 'text') {
        if (!v.showDamage) continue;
        ctx.font = `bold ${p.size ?? 11}px "Microsoft YaHei", "PingFang SC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(18,12,20,0.9)';
        ctx.strokeText(p.text ?? '', Math.round(p.x), Math.round(p.y));
        ctx.fillStyle = p.color ?? '#fff';
        ctx.fillText(p.text ?? '', Math.round(p.x), Math.round(p.y));
      } else if (p.kind === 'spark') {
        ctx.fillStyle = p.color ?? '#fff';
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      } else {
        ctx.fillStyle = p.color ?? '#fff';
        ctx.globalAlpha = a * 0.55;
        const s = p.size ?? 3;
        ctx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
      }
      ctx.globalAlpha = 1;
    }

    // skill targeting preview
    if (v.targeting && v.pointer) {
      const radius = v.targeting === 'meteor' ? 74 : 58;
      ctx.save();
      ctx.strokeStyle = v.targeting === 'meteor' ? '#ffb040' : '#ffd76a';
      ctx.fillStyle = v.targeting === 'meteor' ? 'rgba(255,150,60,0.14)' : 'rgba(255,215,106,0.14)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(v.pointer.x, v.pointer.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // global flash
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(${this.flashColor},${Math.min(0.5, this.flash)})`;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      this.flash = Math.max(0, this.flash - d * 1.6);
    }
    ctx.restore();
    void pal;
  }

  private drawRange(ctx: CanvasRenderingContext2D, tower: Tower, battle: Battle, t: number): void {
    const st = battle.statsOf(tower);
    pxDisc(ctx, tower.x, tower.y, st.range, st.range, 'rgba(255,232,170,0.06)');
    pxRing(ctx, tower.x, tower.y, st.range, st.range, 2, 'rgba(255,232,170,0.72)', { dash: 26, phase: -t * 0.45 });
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, t: number): void {
    const isBoss = !!e.def.boss;
    const fly = e.flying;
    // 4-frame gait: wing-beat for flyers, walk cycle for ground units
    const frame = fly
      ? (Math.floor(t * 9 + e.id) & 3)
      : (Math.floor(e.animTime * 7.5 + e.id * 0.37) & 3);
    const spr = enemySprite(e.type, frame);
    // units render at 1.5× (towers stay at 2×) — Kingdom-Rush-like scale hierarchy:
    // soldiers/enemies ≈ 0.6 tower height, bosses ≈ 1.0 tower height
    // units stay small like Kingdom Rush: normal ≈ 0.5 tower height, bosses ≈ 0.8
    const AS = isBoss ? 1.5 : 1.25;
    const w = Math.round(spr.width * AS);
    const h = Math.round(spr.height * AS);
    const groundOff = isBoss ? 11 : 7;
    const bob = fly ? Math.sin(t * 9 + e.id) * 2.5 : 0;
    const facingLeft = Math.cos(e.angle) < -0.05;
    // shadow sized to the footprint
    pxDisc(ctx, e.x, e.y + groundOff, Math.min(w * 0.38, 22), isBoss ? 6.5 : 4, 'rgba(10,6,12,0.35)');
    ctx.save();
    // stealth (bogshade / flamewraith): fades into the mist while untargetable
    if (e.stealthed) ctx.globalAlpha = 0.32;
    ctx.translate(Math.round(e.x), Math.round(e.y - bob));
    if (facingLeft) ctx.scale(-1, 1);
    const dx = -Math.round(w / 2);
    const dy = -h + groundOff;
    ctx.drawImage(spr, dx, dy, w, h);
    if (e.hitFlash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.75, e.hitFlash * 5);
      ctx.drawImage(spr, dx, dy, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // status: burn flicker
    if (e.burnUntil > 0) {
      const fx = e.x + Math.sin(t * 14 + e.id) * 4;
      const fy = e.y - h * 0.55 - 6;
      ctx.fillStyle = '#ffb040';
      ctx.fillRect(Math.round(fx) - 2, Math.round(fy), 4, 5);
      ctx.fillStyle = '#ffe9a0';
      ctx.fillRect(Math.round(fx) - 1, Math.round(fy) + 1, 2, 3);
    }
    // enraged glow
    if (e.enraged) {
      const rr = Math.min(30, w * 0.42);
      pxRing(ctx, e.x, e.y, rr, rr, 2, 'rgba(255,90,60,0.8)');
    }
    // hp bar
    if (isBoss || e.hp < e.maxHp) {
      const bw = isBoss ? Math.min(76, Math.round(w * 0.62)) : 24;
      const bx = Math.round(e.x - bw / 2);
      const by = Math.round(e.y - h + groundOff - 8);
      ctx.fillStyle = 'rgba(14,9,16,0.85)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, 5);
      const pct = Math.max(0, Math.min(1, e.hp / e.maxHp));
      ctx.fillStyle = isBoss ? '#f06a4a' : pct > 0.5 ? '#7fd06a' : pct > 0.25 ? '#f2c84b' : '#f06a5a';
      ctx.fillRect(bx, by, Math.round(bw * pct), 3);
      if (isBoss) {
        // armour pips
        ctx.fillStyle = '#9aa2ac';
        ctx.fillRect(bx, by - 3, Math.min(bw, Math.round(e.armor * 1.4)), 1);
      }
    }
    // rune shield bar (drawn above the hp bar)
    if (e.maxShield > 0) {
      const bw = isBoss ? Math.min(76, Math.round(w * 0.62)) : 24;
      const bx = Math.round(e.x - bw / 2);
      const hpShown = isBoss || e.hp < e.maxHp;
      const by = Math.round(e.y - h + groundOff - (hpShown ? 15 : 8));
      ctx.fillStyle = 'rgba(10,18,28,0.85)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, 4);
      ctx.fillStyle = e.shield > 0 ? '#7fd6ff' : '#3a4a5a';
      ctx.fillRect(bx, by, Math.round(bw * Math.max(0, e.shield / e.maxShield)), 2);
    }
    // ward standard icon: small banner mark above enemies (only the bearer has def.ward)
    if (e.def.ward && e.alive) {
      const wx = Math.round(e.x);
      const wy = Math.round(e.y - h + groundOff - 26);
      ctx.fillStyle = '#f2c84b';
      ctx.fillRect(wx - 1, wy, 3, 7);
      ctx.fillStyle = '#e05445';
      ctx.fillRect(wx + 1, wy, 5, 4);
      ctx.fillStyle = '#ffe9a0';
      ctx.fillRect(wx + 2, wy + 1, 2, 1);
    }
  }

  private drawTower(ctx: CanvasRenderingContext2D, tw: Tower, battle: Battle, v: ViewState, t: number): void {
    const spr = towerSprite(tw.towerId, tw.level, tw.spec);
    const w = spr.width * 2;
    const h = spr.height * 2;
    const selected = v.selectedTower === tw.id || (v.buildSpot != null && battle.spots[v.buildSpot]?.towerId === tw.id);
    // shadow
    pxDisc(ctx, tw.x, tw.y + 11, 24, 8, 'rgba(10,6,12,0.4)');
    if (selected) {
      pxRing(ctx, tw.x, tw.y + 11, 26, 11, 2, 'rgba(255,224,150,0.9)');
    }
    // war-drum aura radius (support towers show their coverage; brighter when selected)
    if (tw.towerId === 'banner') {
      const bst = battle.previewStats('banner', tw.level, tw.spec);
      const rr = Math.round(bst.auraRadius * battle.bonus.rangeMult);
      if (rr > 0) pxRing(ctx, tw.x, tw.y + 4, rr, Math.round(rr * 0.62), 1, selected ? 'rgba(255,214,120,0.75)' : 'rgba(255,214,120,0.3)');
    }
    // frost-aura shimmer for frost towers
    if (tw.towerId === 'frost') {
      pxRing(ctx, tw.x, tw.y + 9, 18, 8, 1, selected ? 'rgba(143,214,255,0.7)' : 'rgba(143,214,255,0.25)');
    }
    // pop-in / recoil
    const scaleAnim = tw.buildAnim > 0.2 ? 0.5 : tw.buildAnim > 0.07 ? 0.75 : 1;
    const wob = Math.sin(tw.fireAnim * 20) > 0.4 ? 1 : Math.sin(tw.fireAnim * 20) < -0.4 ? -1 : 0;
    const wobAmt = tw.fireAnim > 0 ? wob : 0;
    ctx.save();
    ctx.translate(Math.round(tw.x + wobAmt), Math.round(tw.y + 9));
    if (scaleAnim !== 1) ctx.scale(scaleAnim, scaleAnim);
    ctx.drawImage(spr, -w / 2, -h, w, h);
    ctx.restore();

    // spec badge
    if (tw.spec) {
      const bx = Math.round(tw.x + w / 2 - 13);
      const by = Math.round(tw.y + 9 - h + 14);
      ctx.fillStyle = '#1b141c';
      ctx.fillRect(bx - 1, by - 1, 11, 11);
      ctx.fillStyle = '#f2c84b';
      ctx.fillRect(bx, by, 9, 9);
      ctx.fillStyle = '#fff2c4';
      ctx.fillRect(bx, by, 9, 1);
      ctx.fillStyle = '#1b141c';
      ctx.fillRect(bx + 4, by + 1, 1, 7);
      ctx.fillRect(bx + 1, by + 4, 7, 1);
    } else if (tw.level > 1) {
      // level pips
      for (let i = 0; i < tw.level; i++) {
        const px = Math.round(tw.x - 15 + i * 8);
        const py = Math.round(tw.y + 13);
        ctx.fillStyle = '#1b141c';
        ctx.fillRect(px, py, 6, 4);
        ctx.fillStyle = '#ffe08a';
        ctx.fillRect(px + 1, py + 1, 4, 2);
      }
    }
    // barracks rally marker
    if (tw.towerId === 'barracks' && !tw.spec) {
      const rx = Math.round(tw.rallyX);
      const ry = Math.round(tw.rallyY);
      ctx.fillStyle = 'rgba(20,12,20,0.45)';
      ctx.fillRect(rx - 1, ry - 1, 3, 3);
      ctx.fillStyle = selected ? '#ffe08a' : 'rgba(226,192,115,0.8)';
      ctx.fillRect(rx, ry - 10, 1, 10);
      ctx.fillRect(rx + 1, ry - 10, 4, 3);
    }
  }

  private drawSoldier(ctx: CanvasRenderingContext2D, s: Soldier, t: number): void {
    let kind: 'barracks' | 'guardian' = 'barracks';
    let lvl = guessLevel(s);
    let spec: string | null = null;
    if (s.kind === 'guardian') kind = 'guardian';
    else if (s.label.includes('圣殿')) { lvl = 4; spec = 'templar'; }
    else if (s.label.includes('狂战')) { lvl = 4; spec = 'berserker'; }
    const frame = (Math.floor(t * 8 + s.x * 0.11 + s.y * 0.07)) & 3;
    const spr = soldierSprite(kind, lvl, spec, frame);
    const w = Math.round(spr.width * 1.25);
    const h = Math.round(spr.height * 1.25);
    const foot = Math.round(s.y + 8);
    pxDisc(ctx, s.x, foot, 8, 3, 'rgba(10,6,12,0.35)');
    const lunge = s.attackAnim > 0 ? Math.sin(s.attackAnim * 18) * 2 : 0;
    ctx.save();
    ctx.translate(Math.round(s.x + s.facing * lunge), foot);
    if (s.facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(spr, -Math.round(w / 2), -h, w, h);
    if (s.hitFlash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.7, s.hitFlash * 5);
      ctx.drawImage(spr, -Math.round(w / 2), -h, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    // hp bar
    if (s.hp < s.maxHp) {
      const bx = Math.round(s.x - 10);
      const by = foot - h - 4;
      ctx.fillStyle = 'rgba(14,9,16,0.85)';
      ctx.fillRect(bx - 1, by - 1, 22, 4);
      ctx.fillStyle = s.kind === 'guardian' ? '#ffd76a' : '#8fd1ff';
      ctx.fillRect(bx, by, Math.round(20 * Math.max(0, s.hp / s.maxHp)), 2);
    }
    // guardian remaining life ring
    if (s.kind === 'guardian') {
      pxRing(ctx, s.x, foot, 13, 13, 2, 'rgba(255,190,90,0.65)', {
        start: -Math.PI / 2,
        frac: Math.max(0, s.life / s.maxLife),
      });
    }
  }

  private drawHero(ctx: CanvasRenderingContext2D, h: HeroState, t: number, selected: boolean): void {
    if (!h.alive) return;
    // walk cycle while moving, slow breathing sway while standing
    const frame = h.moving ? (Math.floor(t * 10) & 3) : (Math.floor(t * 2.2) & 1 ? 2 : 0);
    const spr = heroSprite(h.def.id, frame);
    const w = Math.round(spr.width * 1.35);
    const hh = Math.round(spr.height * 1.35);
    const foot = 11;
    // selection / aura ring
    pxRing(ctx, h.x, h.y + foot + 1, 13, 6, 2, selected ? 'rgba(255,224,150,0.95)' : 'rgba(255,190,90,0.5)');
    pxDisc(ctx, h.x, h.y + foot + 2, 11, 4.5, 'rgba(10,6,12,0.4)');
    const lunge = h.attackAnim > 0 ? Math.sin(h.attackAnim * 20) * 3 : 0;
    ctx.save();
    ctx.translate(Math.round(h.x + h.facing * lunge), Math.round(h.y + foot));
    if (h.facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(spr, -Math.round(w / 2), -hh, w, hh);
    // skill flash
    if (h.skillAnim > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.8, h.skillAnim * 1.6);
      ctx.drawImage(spr, -Math.round(w / 2), -hh, w, hh);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
    if (h.hitFlash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.7, h.hitFlash * 5);
      ctx.drawImage(spr, -Math.round(w / 2), -hh, w, hh);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    // hp bar
    const topY = h.y + foot - hh;
    const bw = 30;
    const bx = Math.round(h.x - bw / 2);
    const by = Math.round(topY - 6);
    ctx.fillStyle = 'rgba(14,9,16,0.88)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
    const pct = Math.max(0, Math.min(1, h.hp / h.maxHp));
    ctx.fillStyle = pct > 0.4 ? '#7fd06a' : '#f06a5a';
    ctx.fillRect(bx, by, Math.round(bw * pct), 3);
    ctx.fillStyle = '#ffe9a0';
    ctx.fillRect(bx, by + 4, Math.round(bw * Math.max(0, Math.min(1, h.xp / h.xpNext))), 1);
    // level badge
    ctx.fillStyle = '#1b141c';
    ctx.fillRect(bx - 15, by - 3, 14, 13);
    ctx.fillStyle = '#f2c84b';
    ctx.fillRect(bx - 14, by - 2, 12, 11);
    ctx.fillStyle = '#1b141c';
    ctx.font = 'bold 9px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${h.level}`, bx - 8, by + 7);
    // skill cooldown bubble (right of the sprite's shoulder line)
    const cx = h.x + Math.round(w / 2) + 4;
    const cy = topY + 13;
    if (h.skillCd > 0) {
      ctx.fillStyle = 'rgba(14,9,16,0.75)';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe9a0';
      ctx.font = 'bold 9px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.ceil(h.skillCd)}`, cx, cy + 3);
    } else {
      ctx.fillStyle = '#1b141c';
      ctx.fillRect(cx - 5, cy - 5, 10, 10);
      ctx.fillStyle = '#ffd76a';
      ctx.fillRect(cx - 4, cy - 4, 8, 8);
      ctx.fillStyle = '#fff6d8';
      ctx.fillRect(cx - 2, cy - 3, 2, 2);
    }
  }

  private drawProjectile(ctx: CanvasRenderingContext2D, p: import('../game/battle').Projectile): void {
    const ang = Math.atan2(p.ty - p.y, p.tx - p.x);
    // arc offset for cannonballs
    let yy = p.y;
    if (p.kind === 'cannon') yy -= Math.sin(Math.min(1, p.t)) * 26;
    ctx.save();
    ctx.translate(Math.round(p.x), Math.round(yy));
    switch (p.kind) {
      case 'arrow': {
        ctx.rotate(ang);
        ctx.fillStyle = '#5a3c24';
        ctx.fillRect(-7, -1, 10, 2);
        ctx.fillStyle = '#e8e4d4';
        ctx.fillRect(3, -1, 3, 2);
        ctx.fillStyle = '#c6ccd4';
        ctx.fillRect(-8, -2, 4, 1);
        ctx.fillRect(-8, 1, 4, 1);
        break;
      }
      case 'bolt': {
        ctx.rotate(ang);
        ctx.fillStyle = '#2a2028';
        ctx.fillRect(-6, -2, 10, 1);
        ctx.fillRect(-6, 1, 10, 1);
        ctx.fillStyle = '#c6ccd4';
        ctx.fillRect(4, -2, 3, 1);
        ctx.fillRect(4, 1, 3, 1);
        break;
      }
      case 'frost': {
        // ice shard: cold halo + bright core (freeze shots get a brighter star)
        const big = p.crit || p.splash > 0;
        ctx.fillStyle = 'rgba(143,214,255,0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, big ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(ang);
        ctx.fillStyle = '#2c5a7a';
        ctx.fillRect(-4, -2, 8, 4);
        ctx.fillStyle = '#8fd4ec';
        ctx.fillRect(-3, -1, 7, 2);
        ctx.fillStyle = '#f4fbff';
        ctx.fillRect(0, -1, 4, 1);
        if (big) { ctx.fillRect(-1, -3, 1, 7); ctx.fillRect(-3, 0, 5, 1); }
        break;
      }
      case 'cannon': {
        // shadow on ground
        ctx.fillStyle = 'rgba(10,6,12,0.3)';
        ctx.beginPath();
        ctx.arc(0, p.y - yy + 3, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2a2d36';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6a7480';
        ctx.fillRect(-2, -2, 2, 2);
        break;
      }
      case 'enemyBolt': {
        ctx.fillStyle = '#6a3fa0';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c06ae0';
        ctx.beginPath();
        ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f0d8ff';
        ctx.fillRect(-1, -1, 1, 1);
        break;
      }
      case 'enemyAxe': {
        ctx.rotate((p.traveled || 0) * 0.08);
        ctx.fillStyle = '#6a4a34';
        ctx.fillRect(-5, -1, 10, 2);
        ctx.fillStyle = '#c6ccd4';
        ctx.fillRect(2, -4, 4, 8);
        ctx.fillStyle = '#8a8f98';
        ctx.fillRect(4, -2, 2, 4);
        break;
      }
      default:
        break;
    }
    ctx.restore();
  }

  /** telegraph for enemy ranged shots etc. not needed */
  sparksAt(x: number, y: number, color: string, n = 4): void {
    this.spawnSparks(x, y, color, n);
  }
}

function guessLevel(s: Soldier): number {
  // derive a display level from hit points so upgraded barracks show upgraded troops
  const ratio = s.maxHp;
  if (ratio >= 360) return 4;
  if (ratio >= 180) return 3;
  if (ratio >= 120) return 2;
  return 1;
}
