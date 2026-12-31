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

export class Renderer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  /** logical stage width: 960 on 16:9 and narrower, widened on phones/ultrawide so the scene fills the screen */
  viewW = VIEW_W;
  /** x of the 960-wide playfield inside the logical stage ((viewW - 960) / 2) */
  offX = 0;
  private terrain: HTMLCanvasElement | null = null;
  private waterSpots: { x: number; y: number; lava: boolean }[] = [];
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

    // 1. base ground with per-tile dither
    for (let ty = 0; ty < WORLD_H / TILE; ty++) {
      for (let tx = 0; tx < WORLD_W / TILE; tx++) {
        const roll = rnd();
        x.fillStyle = roll < 0.16 ? palette.groundAlt : roll > 0.86 ? palette.groundDark : palette.ground;
        x.fillRect(tx * TILE, ty * TILE, TILE, TILE);
        // subtle pixel speckles
        const n = 2 + Math.floor(rnd() * 3);
        for (let i = 0; i < n; i++) {
          const sx = tx * TILE + Math.floor(rnd() * 28);
          const sy = ty * TILE + Math.floor(rnd() * 28);
          x.fillStyle = rnd() < 0.5 ? palette.groundAlt : palette.groundDark;
          x.fillRect(sx, sy, 4, 4);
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

    // 2. terrain patches (behind roads) — sandy/stone rims first, then water/lava on top
    this.waterSpots = [];
    const patchRank: Record<string, number> = { sand: 0, stone: 1, dark: 2, ash: 2, forest: 3, ice: 3, water: 4, lava: 4, moss: 4 };
    const patches = [...(map.patches ?? [])].sort((a, b) => (patchRank[a.kind] ?? 5) - (patchRank[b.kind] ?? 5));
    for (const p of patches) {
      const cols = PATCH_COLORS[p.kind] ?? PATCH_COLORS.stone;
      const cx = p.x * TILE + TILE / 2;
      const cy = p.y * TILE + TILE / 2;
      const rx = p.rx * TILE;
      const ry = p.ry * TILE;
      // outer rim
      x.fillStyle = cols[2];
      x.beginPath();
      x.ellipse(cx, cy + 3, rx + 3, ry + 3, 0, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = cols[0];
      x.beginPath();
      x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      x.fill();
      // clipped texture
      x.save();
      x.beginPath();
      x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      x.clip();
      const area = rx * ry * 4 * 0.9;
      const speckCount = Math.min(260, Math.floor(area / 110));
      for (let i = 0; i < speckCount; i++) {
        const sx = cx + (rnd() * 2 - 1) * rx;
        const sy = cy + (rnd() * 2 - 1) * ry;
        const w = 3 + Math.floor(rnd() * 9);
        x.fillStyle = rnd() < 0.5 ? cols[1] : cols[2];
        x.globalAlpha = p.kind === 'water' || p.kind === 'lava' ? 0.75 : 0.6;
        if (p.kind === 'water' || p.kind === 'lava') {
          x.fillRect(Math.floor(sx), Math.floor(sy), w, 1);
        } else {
          x.fillRect(Math.floor(sx), Math.floor(sy), 2 + Math.floor(rnd() * 3), 2);
        }
      }
      x.globalAlpha = 1;
      if (p.kind === 'lava') {
        // glowing cracks
        for (let i = 0; i < 10; i++) {
          x.fillStyle = cols[2];
          x.fillRect(cx + (rnd() * 2 - 1) * rx * 0.8, cy + (rnd() * 2 - 1) * ry * 0.8, 2, 2);
        }
      }
      x.restore();
      if (p.kind === 'water' || p.kind === 'lava') {
        this.waterSpots.push({ x: cx + (rnd() * 0.6 - 0.3) * rx, y: cy + (rnd() * 0.5 - 0.25) * ry, lava: p.kind === 'lava' });
      }
    }

    // 3. roads along each path
    for (const path of battle.paths) {
      const stamp = (half: number, color: string) => {
        x.fillStyle = color;
        for (let d = 0; d <= path.length; d += 6) {
          let acc = 0;
          let px = path.pts[0].x;
          let py = path.pts[0].y;
          for (const s of path.segs) {
            if (d <= acc + s.len) {
              const t = s.len > 0 ? (d - acc) / s.len : 0;
              px = s.x1 + (s.x2 - s.x1) * t;
              py = s.y1 + (s.y2 - s.y1) * t;
              break;
            }
            acc += s.len;
          }
          const wx = Math.min(px, WORLD_W - half);
          x.fillRect(Math.floor(Math.max(half, wx) - half), Math.floor(py - half), half * 2, half * 2);
        }
      };
      stamp(19, palette.pathEdgeDark);
      stamp(17, palette.pathEdge);
      stamp(14, palette.path);
      stamp(11, palette.pathAlt);
      // road texture: pebbles & ruts
      x.save();
      x.globalAlpha = 0.55;
      for (let d = 0; d <= path.length; d += 11) {
        let acc = 0;
        let px = path.pts[0].x;
        let py = path.pts[0].y;
        for (const s of path.segs) {
          if (d <= acc + s.len) {
            const t = s.len > 0 ? (d - acc) / s.len : 0;
            px = s.x1 + (s.x2 - s.x1) * t;
            py = s.y1 + (s.y2 - s.y1) * t;
            break;
          }
          acc += s.len;
        }
        const ox = (rnd() * 22 - 11) | 0;
        const oy = (rnd() * 22 - 11) | 0;
        x.fillStyle = rnd() < 0.5 ? palette.pathEdge : palette.pathAlt;
        x.fillRect(Math.floor(px + ox), Math.floor(py + oy), 3 + ((rnd() * 3) | 0), 2);
      }
      x.restore();
    }

    // 4. portal (spawn) and keep-flame (exit) markers
    for (const path of battle.paths) {
      const first = path.pts[0];
      const last = path.pts[path.pts.length - 1];
      // clamp into view
      const sx = Math.min(WORLD_W - 26, Math.max(26, first.x));
      const sy = Math.min(WORLD_H - 30, Math.max(26, first.y));
      this.drawPortal(x, Math.floor(sx), Math.floor(sy), palette);
      const ex = Math.min(WORLD_W - 30, Math.max(30, last.x));
      const ey = Math.min(WORLD_H - 30, Math.max(26, last.y));
      this.drawKeep(x, Math.floor(ex), Math.floor(ey), palette);
    }

    // 5. ambient vignette
    const g = x.createRadialGradient(WORLD_W / 2, WORLD_H / 2, WORLD_H * 0.42, WORLD_W / 2, WORLD_H / 2, WORLD_W * 0.62);
    g.addColorStop(0, 'rgba(12,8,16,0)');
    g.addColorStop(1, 'rgba(12,8,16,0.42)');
    x.fillStyle = g;
    x.fillRect(0, 0, WORLD_W, WORLD_H);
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
    // jagged dark arch with glowing ember eyes
    x.fillStyle = 'rgba(10,6,14,0.45)';
    x.beginPath();
    x.ellipse(cx, cy + 16, 22, 8, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#1b141c';
    x.fillRect(cx - 18, cy - 12, 36, 30);
    x.fillRect(cx - 14, cy - 18, 28, 6);
    x.fillStyle = '#3a2c40';
    x.fillRect(cx - 15, cy - 10, 30, 26);
    x.fillRect(cx - 11, cy - 16, 22, 6);
    // inner swirling void
    x.fillStyle = '#120a18';
    x.fillRect(cx - 10, cy - 8, 20, 22);
    x.fillStyle = '#4a2a6a';
    x.fillRect(cx - 7, cy - 4, 14, 2);
    x.fillRect(cx - 8, cy + 3, 16, 2);
    x.fillRect(cx - 5, cy - 9, 10, 1);
    x.fillStyle = pal.accent;
    x.fillRect(cx - 20, cy - 14, 4, 4);
    x.fillRect(cx + 16, cy - 14, 4, 4);
    x.fillStyle = '#f06a4a';
    x.fillRect(cx - 6, cy + 6, 3, 3);
    x.fillRect(cx + 3, cy + 6, 3, 3);
  }

  private drawKeep(x: CanvasRenderingContext2D, cx: number, cy: number, pal: ThemePalette): void {
    // stone brazier with the kingdom's last flame
    x.fillStyle = 'rgba(10,6,14,0.45)';
    x.beginPath();
    x.ellipse(cx, cy + 15, 22, 8, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#1b141c';
    x.fillRect(cx - 16, cy + 2, 32, 16);
    x.fillStyle = '#7a7f8a';
    x.fillRect(cx - 14, cy + 3, 28, 12);
    x.fillStyle = '#aab0ba';
    x.fillRect(cx - 14, cy + 3, 28, 2);
    x.fillStyle = '#50555f';
    x.fillRect(cx - 14, cy + 13, 28, 2);
    // crenellations
    x.fillStyle = '#1b141c';
    for (let i = 0; i < 4; i++) x.fillRect(cx - 16 + i * 9, cy - 2, 6, 6);
    x.fillStyle = '#8a8f9a';
    for (let i = 0; i < 4; i++) x.fillRect(cx - 15 + i * 9, cy - 1, 4, 4);
    // flame
    const f = [
      [0, -30, 8, 12, '#f08a2e'],
      [0, -28, 6, 16, '#ffb040'],
      [0, -24, 4, 14, '#ffe9a0'],
      [0, -21, 2, 8, '#fff6d8'],
      [-4, -24, 3, 6, '#f06a4a'],
      [3, -23, 3, 6, '#f06a4a'],
    ];
    for (const [dx, dy, w, h, col] of f) {
      x.fillStyle = col as string;
      x.fillRect(cx + (dx as number) - 1, cy + (dy as number), w as number, h as number);
    }
    x.fillStyle = pal.accent;
    x.fillRect(cx - 3, cy + 7, 6, 4);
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

    // build spots
    for (const s of b.spots) {
      if (s.towerId != null) continue;
      const hovered = v.hoverSpot === s.index || v.buildSpot === s.index;
      const pulse = hovered ? 1 + Math.sin(t * 8) * 0.12 : 1;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = 'rgba(16,10,18,0.55)';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hovered ? '#ffd76a' : 'rgba(220,200,170,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = hovered ? '#ffe9a0' : 'rgba(220,200,170,0.35)';
      ctx.fillRect(-1, -5, 2, 10);
      ctx.fillRect(-5, -1, 10, 2);
      ctx.restore();
      // tutorial guide: pulsing gold ring + bouncing arrow over the recommended stone spot
      if (v.guideSpot === s.index) {
        ctx.save();
        const gr = 17 + Math.sin(t * 5) * 2.4;
        ctx.fillStyle = 'rgba(255,224,138,0.16)';
        ctx.beginPath();
        ctx.arc(s.x, s.y, gr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,224,138,0.95)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(s.x, s.y, gr, 0, Math.PI * 2);
        ctx.stroke();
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
      ctx.fillStyle = 'rgba(16,10,18,0.5)';
      ctx.beginPath();
      ctx.arc(h.x, h.homeY, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f06a5a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(h.x, h.homeY, 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - rr / h.def.respawn));
      ctx.stroke();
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
    ctx.save();
    ctx.fillStyle = 'rgba(255,232,170,0.08)';
    ctx.strokeStyle = 'rgba(255,232,170,0.75)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 5]);
    ctx.lineDashOffset = -t * 12;
    ctx.beginPath();
    ctx.arc(tower.x, tower.y, st.range, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, t: number): void {
    const spr = enemySprite(e.type);
    const scale = e.def.scale ?? 1;
    const w = spr.width * 2 * scale;
    const h = spr.height * 2 * scale;
    const isBoss = !!e.def.boss;
    const fly = e.flying;
    const bob = fly ? Math.sin(t * 9 + e.id) * 3 : Math.abs(Math.sin(e.animTime * 9)) * 1.5;
    const facingLeft = Math.cos(e.angle) < -0.05;
    // shadow
    ctx.fillStyle = 'rgba(10,6,12,0.35)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + (isBoss ? 12 : 8), w * 0.3, isBoss ? 7 : 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(Math.round(e.x), Math.round(e.y - bob));
    if (facingLeft) ctx.scale(-1, 1);
    const dx = Math.round(-w / 2);
    const dy = Math.round(-h + (isBoss ? 12 : 8));
    ctx.drawImage(spr, dx, dy, Math.round(w), Math.round(h));
    if (e.hitFlash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.75, e.hitFlash * 5);
      ctx.drawImage(spr, dx, dy, Math.round(w), Math.round(h));
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // status: burn flicker
    if (e.burnUntil > 0) {
      const fx = e.x + Math.sin(t * 14 + e.id) * 4;
      const fy = e.y - h * 0.5 - 6;
      ctx.fillStyle = '#ffb040';
      ctx.fillRect(Math.round(fx) - 2, Math.round(fy), 4, 5);
      ctx.fillStyle = '#ffe9a0';
      ctx.fillRect(Math.round(fx) - 1, Math.round(fy) + 1, 2, 3);
    }
    // enraged glow
    if (e.enraged) {
      ctx.strokeStyle = 'rgba(255,90,60,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, w * 0.42 + Math.sin(t * 12) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    // hp bar
    if (isBoss || e.hp < e.maxHp) {
      const bw = isBoss ? 46 : 22;
      const bx = Math.round(e.x - bw / 2);
      const by = Math.round(e.y - h + (isBoss ? -2 : 8) - 7);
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
  }

  private drawTower(ctx: CanvasRenderingContext2D, tw: Tower, battle: Battle, v: ViewState, t: number): void {
    const spr = towerSprite(tw.towerId, tw.level, tw.spec);
    const w = spr.width * 2;
    const h = spr.height * 2;
    const selected = v.selectedTower === tw.id || (v.buildSpot != null && battle.spots[v.buildSpot]?.towerId === tw.id);
    // shadow
    ctx.fillStyle = 'rgba(10,6,12,0.4)';
    ctx.beginPath();
    ctx.ellipse(tw.x, tw.y + 10, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = 'rgba(255,224,150,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(tw.x, tw.y + 10, 22, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // pop-in / recoil
    const scaleAnim = tw.buildAnim > 0 ? 0.7 + (1 - tw.buildAnim / 0.35) * 0.3 : 1;
    const wob = Math.sin(tw.fireAnim * 20) * (tw.fireAnim > 0 ? 1.2 : 0);
    ctx.save();
    ctx.translate(Math.round(tw.x + wob), Math.round(tw.y + 9));
    ctx.scale(scaleAnim, scaleAnim);
    ctx.drawImage(spr, -w / 2, -h, w, h);
    if (tw.towerId === 'barracks' && tw.spec !== 'berserker' && tw.spec !== 'templar' && false) {
      // (reserved)
    }
    ctx.restore();

    // spec badge
    if (tw.spec) {
      const bx = Math.round(tw.x + 15);
      const by = Math.round(tw.y - h + 22);
      ctx.fillStyle = '#1b141c';
      ctx.fillRect(bx - 1, by - 1, 9, 9);
      ctx.fillStyle = '#f2c84b';
      ctx.fillRect(bx, by, 7, 7);
      ctx.fillStyle = '#1b141c';
      ctx.fillRect(bx + 3, by + 1, 1, 5);
      ctx.fillRect(bx + 1, by + 3, 5, 1);
    } else if (tw.level > 1) {
      // level pips
      for (let i = 0; i < tw.level; i++) {
        ctx.fillStyle = '#1b141c';
        ctx.fillRect(Math.round(tw.x - 12 + i * 8), Math.round(tw.y + 13), 6, 4);
        ctx.fillStyle = '#ffe08a';
        ctx.fillRect(Math.round(tw.x - 11 + i * 8), Math.round(tw.y + 14), 4, 2);
      }
    }
    // hit flash
    if (tw.fireAnim > 0.12) {
      ctx.fillStyle = 'rgba(255,240,180,0.0)';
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

  private drawSoldier(ctx: CanvasRenderingContext2D, s: Soldier, _t: number): void {
    let spr: HTMLCanvasElement;
    if (s.kind === 'guardian') spr = soldierSprite('guardian', 1, null);
    else if (s.label.includes('圣殿')) spr = soldierSprite('barracks', 4, 'templar');
    else if (s.label.includes('狂战')) spr = soldierSprite('barracks', 4, 'berserker');
    else spr = soldierSprite('barracks', guessLevel(s), null);
    const w = 30;
    const h = 30;
    ctx.fillStyle = 'rgba(10,6,12,0.35)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 8, 9, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const lunge = s.attackAnim > 0 ? Math.sin(s.attackAnim * 18) * 2 : 0;
    ctx.save();
    ctx.translate(Math.round(s.x + s.facing * lunge), Math.round(s.y));
    if (s.facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(spr, -w / 2, -h + 8, w, h);
    if (s.hitFlash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.7, s.hitFlash * 5);
      ctx.drawImage(spr, -w / 2, -h + 8, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    // hp bar
    if (s.hp < s.maxHp) {
      const bx = Math.round(s.x - 10);
      const by = Math.round(s.y - h + 2);
      ctx.fillStyle = 'rgba(14,9,16,0.85)';
      ctx.fillRect(bx - 1, by - 1, 22, 4);
      ctx.fillStyle = s.kind === 'guardian' ? '#ffd76a' : '#8fd1ff';
      ctx.fillRect(bx, by, Math.round(20 * Math.max(0, s.hp / s.maxHp)), 2);
    }
    // guardian remaining life ring
    if (s.kind === 'guardian') {
      ctx.strokeStyle = 'rgba(255,190,90,0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(s.x, s.y + 8, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, s.life / s.maxLife));
      ctx.stroke();
    }
  }

  private drawHero(ctx: CanvasRenderingContext2D, h: HeroState, t: number, selected: boolean): void {
    if (!h.alive) return;
    const spr = heroSprite(h.def.id);
    const w = 42;
    const hh = 44;
    // selection / aura ring
    ctx.strokeStyle = selected ? 'rgba(255,224,150,0.95)' : 'rgba(255,190,90,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(h.x, h.y + 10, 15, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(10,6,12,0.4)';
    ctx.beginPath();
    ctx.ellipse(h.x, h.y + 11, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    const bob = h.moving ? Math.abs(Math.sin(t * 14)) * 2 : Math.sin(t * 3) * 0.8;
    const lunge = h.attackAnim > 0 ? Math.sin(h.attackAnim * 20) * 3 : 0;
    ctx.save();
    ctx.translate(Math.round(h.x + h.facing * lunge), Math.round(h.y - bob));
    if (h.facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(spr, -w / 2, -hh + 10, w, hh);
    // skill flash
    if (h.skillAnim > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.8, h.skillAnim * 1.6);
      ctx.drawImage(spr, -w / 2, -hh + 10, w, hh);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
    if (h.hitFlash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.7, h.hitFlash * 5);
      ctx.drawImage(spr, -w / 2, -hh + 10, w, hh);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    // hp bar
    const bw = 34;
    const bx = Math.round(h.x - bw / 2);
    const by = Math.round(h.y - hh - 2);
    ctx.fillStyle = 'rgba(14,9,16,0.88)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
    const pct = Math.max(0, Math.min(1, h.hp / h.maxHp));
    ctx.fillStyle = pct > 0.4 ? '#7fd06a' : '#f06a5a';
    ctx.fillRect(bx, by, Math.round(bw * pct), 3);
    ctx.fillStyle = '#ffe9a0';
    ctx.fillRect(bx, by + 4, Math.round(bw * Math.max(0, Math.min(1, h.xp / h.xpNext))), 1);
    // level badge
    ctx.fillStyle = '#1b141c';
    ctx.fillRect(bx - 14, by - 2, 14, 12);
    ctx.fillStyle = '#f2c84b';
    ctx.fillRect(bx - 13, by - 1, 12, 10);
    ctx.fillStyle = '#1b141c';
    ctx.font = 'bold 9px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${h.level}`, bx - 7, by + 7);
    // skill cooldown bubble
    if (h.skillCd > 0) {
      ctx.fillStyle = 'rgba(14,9,16,0.75)';
      ctx.beginPath();
      ctx.arc(h.x + 18, h.y - 26, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe9a0';
      ctx.font = 'bold 8px "Microsoft YaHei", sans-serif';
      ctx.fillText(`${Math.ceil(h.skillCd)}`, h.x + 18, h.y - 23);
    } else {
      ctx.fillStyle = '#ffd76a';
      ctx.fillRect(h.x + 15, h.y - 29, 6, 6);
      ctx.fillStyle = '#fff6d8';
      ctx.fillRect(h.x + 16, h.y - 28, 2, 2);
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
