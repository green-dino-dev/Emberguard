// ============================================================================
// Emberguard V1.5 — procedural chapter banners for the six far-land chapters
// (chapters 7–12: 潮汐海岸 … 星陨天穹).
//
// The first six chapters ship painted illustrations (public/art/chapters/ch1-6).
// To keep V1.5 lean (no new image payload), the far-land banners are painted at
// runtime on a small 320×132 pixel canvas — palette bands, pixel ridges, a
// procedural landmark, the chapter's own scenery props and its boss sprite —
// then upscaled ×2 into a data URL. Fully deterministic.
//
// Layout note: the banner is shown with `object-fit: cover; object-position:
// 70% 42%` and the chapter title / description sit over its left ~80%. Only
// the horizontal band y≈21..100 of the 132px canvas is visible in the frame,
// so the sky, horizon, landmark and ground line all live inside that band and
// the main subject stands on the right half (x≈200..312).
// ============================================================================
import { REGIONS } from '../data/regions';
import { enemySprite, propSprite } from '../render/sprites';

interface FarScene {
  /** sky bands, top → horizon */
  sky: string[];
  /** emissive accent used for particles, glow and cracks */
  light: string;
  /** celestial body / eclipse */
  orb?: { x: number; y: number; r: number; color: string; ring?: string };
  stars?: number;
  /** silhouette layers */
  far: string;
  mid: string;
  ground: string;
  groundHi: string;
  groundLo: string;
  water?: string;
  /** landmark + surface motif */
  motif: 'sea' | 'sand' | 'ice' | 'crystal' | 'sky' | 'astral' | 'mire';
  /** scenery prop kinds placed in the right foreground */
  props: string[];
  /** boss sprite standing at the foot of the landmark */
  boss: string;
  /** aurora ribbons (glacier chapter) */
  aurora?: boolean;
}

const FAR_SCENES: Record<number, FarScene> = {
  6: {
    sky: ['#0b2530', '#123a48', '#1c5560', '#2f7a80', '#5a9c96'],
    light: '#8fe3e0', orb: { x: 292, y: 40, r: 8, color: '#dffcf4' }, stars: 14,
    far: '#163c46', mid: '#0f2c36', ground: '#2f5a62', groundHi: '#4c8088', groundLo: '#22454c', water: '#1f6f7a',
    motif: 'sea', props: ['coral', 'shell', 'anchor'], boss: 'boss7',
  },
  7: {
    sky: ['#4a2238', '#7a3038', '#b24a2e', '#de7836', '#f4ae56', '#ffe08a'],
    light: '#ffd76a', orb: { x: 292, y: 44, r: 13, color: '#fff0b8' },
    far: '#7a3f2a', mid: '#a8582e', ground: '#c9a05a', groundHi: '#e8c47e', groundLo: '#a07a40',
    motif: 'sand', props: ['cactus', 'sunmirror', 'sandpillar'], boss: 'boss8',
  },
  8: {
    sky: ['#12233c', '#1e3a5c', '#2c567e', '#4a7fa8', '#8fc0dc', '#cfe8f6'],
    light: '#b8f0ff', orb: { x: 288, y: 38, r: 7, color: '#eefaff' }, stars: 8, aurora: true,
    far: '#3a5a78', mid: '#5a84a8', ground: '#a8c4d8', groundHi: '#dceefa', groundLo: '#88a6be',
    motif: 'ice', props: ['icespire', 'frozenbanner', 'pine'], boss: 'boss9',
  },
  9: {
    sky: ['#0e0c22', '#181640', '#252060', '#3a2e88', '#5a46b0'],
    light: '#c88cf8', orb: { x: 290, y: 38, r: 9, color: '#e8d4ff' }, stars: 20,
    far: '#221c48', mid: '#2e2860', ground: '#2a2a4a', groundHi: '#44447a', groundLo: '#1e1e38',
    motif: 'crystal', props: ['prism', 'gemcluster', 'crystalarch'], boss: 'boss10',
  },
  10: {
    sky: ['#3a78b8', '#5a98d0', '#86bae6', '#b8d8f4', '#e0eefa'],
    light: '#ffe066', orb: { x: 290, y: 34, r: 7, color: '#fffbe0' },
    far: '#3a5a7c', mid: '#56789c', ground: '#6a86b4', groundHi: '#9cb6dc', groundLo: '#566e98',
    motif: 'sky', props: ['floatrock', 'banner', 'cloudpillar'], boss: 'boss11',
  },
  11: {
    sky: ['#080616', '#100c2a', '#1a1440', '#2a2058', '#3c2e78'],
    light: '#c8b8ff', orb: { x: 290, y: 44, r: 13, color: '#0c0a1e', ring: '#ffd76a' }, stars: 30,
    far: '#221c48', mid: '#2e2660', ground: '#201c38', groundHi: '#3c3666', groundLo: '#151228',
    motif: 'astral', props: ['starstele', 'meteorcore', 'astralring'], boss: 'boss12',
  },
  12: {
    sky: ['#0c1610', '#14251a', '#1f3626', '#334a2c', '#6a6238', '#c08a48'],
    light: '#ffd27a', orb: { x: 292, y: 46, r: 10, color: '#ffb85a' }, stars: 6,
    far: '#1a2a1c', mid: '#22371f', ground: '#2b3d26', groundHi: '#4a5c36', groundLo: '#1b2a1a', water: '#2f4a30',
    motif: 'mire', props: ['deadtree', 'totem', 'glowshroom'], boss: 'boss13',
  },
};

const cache = new Map<number, string>();

/** canvas layout constants (small 320×132 canvas) */
const W = 320;
const H = 132;
const HZ = 60; // horizon line
const GY = 96; // ground baseline where props / bosses stand

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type C2D = CanvasRenderingContext2D;

/** pixel disc drawn as 1px horizontal spans (stays crisp when upscaled) */
function disc(x: C2D, cx: number, cy: number, r: number, col: string, alpha = 1): void {
  x.globalAlpha = alpha;
  x.fillStyle = col;
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
    x.fillRect(Math.round(cx - half), Math.round(cy + dy), half * 2 + 1, 1);
  }
  x.globalAlpha = 1;
}

/** soft radial glow behind a landmark or celestial body */
function glow(x: C2D, cx: number, cy: number, r: number, col: string, alpha: number): void {
  const g = x.createRadialGradient(cx, cy, 1, cx, cy, r);
  g.addColorStop(0, col);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.globalAlpha = alpha;
  x.fillStyle = g;
  x.fillRect(cx - r, cy - r, r * 2, r * 2);
  x.globalAlpha = 1;
}

/** a symmetric pointed shard (crystal / spire) rising from (cx, baseY) */
function shard(x: C2D, cx: number, baseY: number, w: number, h: number, body: string, hi: string, lo: string): void {
  const half = Math.max(1, Math.round(w / 2));
  for (let dy = 0; dy < h; dy++) {
    const t = dy / h;
    const hw = Math.max(1, Math.round(half * Math.min(1, t * 2.4)));
    const y = baseY - h + dy;
    x.fillStyle = body;
    x.fillRect(cx - hw, y, hw * 2, 1);
      x.fillStyle = dy % 2 === 0 ? hi : lo;
    if (hw >= 2) x.fillRect(cx - hw, y, 1, 1);
    if (hw >= 3) x.fillRect(cx + hw - 1, y, 1, 1);
  }
  x.fillStyle = hi;
  x.fillRect(cx - 1, baseY - h + 2, 1, h - 4);
}

/** stepped stone wall with crenellations from x0..x1, top at yTop down to yBot */
function wall(x: C2D, x0: number, x1: number, yTop: number, yBot: number, body: string, hi: string, lo: string): void {
  x.fillStyle = body;
  x.fillRect(x0, yTop, x1 - x0, yBot - yTop);
  x.fillStyle = hi;
  x.fillRect(x0, yTop, x1 - x0, 2);
  x.fillStyle = lo;
  for (let yy = yTop + 5; yy < yBot; yy += 6) {
    x.fillRect(x0, yy, x1 - x0, 1);
    for (let xx = x0 + ((yy / 6) % 2 ? 0 : 4); xx < x1; xx += 8) x.fillRect(xx, yy + 1, 1, 5);
  }
  // crenellations
  for (let xx = x0; xx < x1 - 2; xx += 8) {
    x.fillStyle = body;
    x.fillRect(xx, yTop - 4, 5, 4);
    x.fillStyle = hi;
    x.fillRect(xx, yTop - 4, 5, 1);
  }
}

/** draw one of the six far-land landmarks; anchors are in small-canvas px */
function landmark(x: C2D, cfg: FarScene): void {
  const L = cfg.light;
  switch (cfg.motif) {
    case 'sea': {
      // 沉钟楼：半沉在海里的石塔，钟室透出青色焰光
      glow(x, 248, 52, 40, L, 0.35);
      x.fillStyle = '#33525e'; x.fillRect(232, 46, 32, 48);
      x.fillStyle = '#4a7280'; x.fillRect(232, 46, 4, 48);
      x.fillStyle = '#223a44'; x.fillRect(260, 46, 4, 48);
      // masonry courses
      for (let yy = 52; yy < 94; yy += 6) {
        x.fillStyle = '#223a44'; x.fillRect(232, yy, 32, 1);
        for (let xx = 232 + (((yy - 52) / 6) % 2 ? 0 : 5); xx < 264; xx += 10) { x.fillStyle = '#223a44'; x.fillRect(xx, yy + 1, 1, 5); }
      }
      // belfry opening with the bell and cyan flame
      x.fillStyle = '#0c1c22'; x.fillRect(239, 52, 18, 18);
      x.fillStyle = L; x.fillRect(246, 56, 4, 10); x.fillRect(247, 53, 2, 14);
      x.fillStyle = '#fff6d8'; x.fillRect(247, 58, 2, 6);
      x.fillStyle = '#8a6a3a'; x.fillRect(243, 64, 10, 3); x.fillRect(241, 67, 14, 2); x.fillRect(245, 62, 6, 2);
      // arches & cornice
      x.fillStyle = '#4a7280'; x.fillRect(230, 44, 36, 3);
      x.fillStyle = '#223a44'; x.fillRect(228, 47, 40, 2);
      // pointed cap
      for (let i = 0; i < 16; i++) {
        const hw = Math.max(1, Math.round((16 - i) * 0.75));
        x.fillStyle = i % 4 === 0 ? '#3a606c' : '#274852';
        x.fillRect(248 - hw, 44 - i, hw * 2, 1);
      }
      x.fillStyle = L; x.fillRect(248, 28, 1, 5);
      // narrow windows down the shaft
      x.fillStyle = '#0c1c22'; x.fillRect(245, 74, 5, 7); x.fillStyle = L; x.fillRect(247, 76, 2, 3);
      x.fillStyle = '#0c1c22'; x.fillRect(245, 86, 5, 4);
      // leaning broken piece beside the tower
      x.fillStyle = '#2c4a54'; x.fillRect(268, 78, 6, 16); x.fillRect(269, 74, 4, 4);
      break;
    }
    case 'sand': {
      // 孤城残垣：残破城墙、城门与一座方尖碑，背后是巨大的落日
      const body = '#7e4526', hi = '#c9723c', lo = '#542c1a';
      wall(x, 206, 244, 62, 94, body, hi, lo);
      wall(x, 244, 262, 50, 94, body, hi, lo); // gate tower
      wall(x, 262, 300, 66, 94, body, hi, lo);
      // gate arch
      x.fillStyle = '#2a140e'; x.fillRect(248, 74, 10, 20);
      disc(x, 253, 74, 5, '#2a140e');
      x.fillStyle = '#e8a04a'; x.fillRect(252, 82, 2, 6);
      // battle damage: broken top on the left wall (sky shows through the notch, bricks below it)
      x.fillStyle = cfg.sky[cfg.sky.length - 2]; x.fillRect(214, 55, 9, 5);
      x.fillStyle = cfg.sky[cfg.sky.length - 1]; x.fillRect(214, 60, 6, 5);
      x.fillStyle = hi; x.fillRect(214, 65, 4, 1); x.fillRect(221, 62, 3, 1);
      x.fillStyle = body; x.fillRect(210, 66, 4, 4);
      // obelisk
      x.fillStyle = '#8a5230'; x.fillRect(279, 44, 8, 50);
      x.fillStyle = '#e2a45c'; x.fillRect(279, 44, 2, 50);
      x.fillStyle = '#5c3118'; x.fillRect(285, 44, 2, 50);
      for (let i = 0; i < 6; i++) { const hw = 4 - i; x.fillStyle = i === 0 ? L : '#c98a4a'; x.fillRect(283 - hw, 44 - i, hw * 2, 1); }
      x.fillStyle = L; x.fillRect(282, 56, 2, 8); x.fillRect(281, 59, 4, 2); x.fillRect(282, 70, 2, 5);
      break;
    }
    case 'ice': {
      // 冰穹：半埋在雪原里的巨大冰穹，穹心透出一点不会熄灭的暖蓝
      glow(x, 250, 70, 46, L, 0.32);
      disc(x, 250, 92, 34, '#6f96b4', 1);
      disc(x, 250, 92, 30, '#a8c8dc', 1);
      disc(x, 250, 92, 22, '#cfe6f4', 1);
      disc(x, 249, 92, 12, '#eaf7ff', 0.9);
      // facet lines
      x.globalAlpha = 0.5;
      for (const [dx, dy, w, h] of [[-22, -14, 12, 1], [8, -20, 14, 1], [-10, -26, 8, 1], [16, -6, 10, 1], [-28, -2, 8, 1]] as const) {
        x.fillStyle = '#eaf7ff'; x.fillRect(250 + dx, 92 + dy, w, h);
      }
      x.globalAlpha = 1;
      // glowing heart
      glow(x, 250, 70, 12, L, 0.9);
      x.fillStyle = '#ffffff'; x.fillRect(249, 68, 3, 4);
      // door arch at the base
      x.fillStyle = '#2c4a66'; x.fillRect(242, 84, 16, 12); disc(x, 250, 84, 8, '#2c4a66');
      x.fillStyle = L; x.fillRect(249, 86, 2, 8); x.fillRect(246, 89, 8, 1);
      // ice spires around
      shard(x, 222, 96, 10, 22, '#9cc4dc', '#e8f6ff', '#6f96b4');
      shard(x, 286, 96, 12, 26, '#9cc4dc', '#f4fbff', '#6f96b4');
      break;
    }
    case 'crystal': {
      // 晶簇巨晶：一簇从地底刺出的巨型晶簇，晶心透出紫光
      glow(x, 250, 62, 50, L, 0.34);
      shard(x, 224, 96, 16, 40, '#4a3a90', '#9a8ae0', '#33286a');
      shard(x, 286, 96, 16, 44, '#4a3a90', '#9a8ae0', '#33286a');
      shard(x, 240, 96, 20, 56, '#6a52c0', '#c0a4f4', '#443490');
      shard(x, 262, 96, 22, 64, '#7a5ad0', '#e0ccff', '#4a3a98');
      shard(x, 250, 96, 14, 46, '#8a6ae0', '#f4e8ff', '#5a46a8');
      // little glowing motes around the cluster
      for (let i = 0; i < 14; i++) {
        const a = i * 0.9;
        x.globalAlpha = 0.5 + (i % 3) * 0.15;
        x.fillStyle = i % 2 ? '#8fe0ff' : L;
        x.fillRect(Math.round(250 + Math.cos(a) * (24 + (i % 5) * 3)), Math.round(64 + Math.sin(a) * (18 + (i % 4) * 4)), 2, 2);
      }
      x.globalAlpha = 1;
      break;
    }
    case 'sky': {
      // 云门与天塔：浮空岛上的高塔，塔顶悬着一团金色的雷光
      glow(x, 252, 46, 36, cfg.light, 0.4);
      // floating island (top platform + tapering underside)
      for (let dy = 0; dy < 18; dy++) {
        const half = Math.round(46 * Math.sqrt(Math.max(0, 1 - dy / 20)));
        x.fillStyle = dy < 4 ? '#7fa0c8' : dy < 8 ? '#56789c' : '#3a5a7c';
        x.fillRect(246 - half, 82 + dy, half * 2, 1);
      }
      x.fillStyle = '#a8c8e8'; x.fillRect(208, 80, 76, 3);
      // tower shaft
      x.fillStyle = '#c8d6ea'; x.fillRect(240, 46, 20, 38);
      x.fillStyle = '#eef4fc'; x.fillRect(240, 46, 4, 38);
      x.fillStyle = '#90a4c4'; x.fillRect(256, 46, 4, 38);
      for (let yy = 54; yy < 82; yy += 8) { x.fillStyle = '#90a4c4'; x.fillRect(240, yy, 20, 1); }
      x.fillStyle = '#4a5f86'; x.fillRect(247, 62, 5, 9); x.fillStyle = cfg.light; x.fillRect(249, 64, 1, 5);
      x.fillStyle = '#4a5f86'; x.fillRect(246, 76, 7, 8);
      // golden roof + orb
      for (let i = 0; i < 8; i++) { const hw = Math.max(1, 15 - i * 2); x.fillStyle = i % 2 ? '#ffd76a' : '#e8a93a'; x.fillRect(250 - hw, 46 - i, hw * 2, 1); }
      disc(x, 250, 33, 4, '#fff6d8', 1);
      disc(x, 250, 33, 2, cfg.light, 1);
      // hanging bridges to small floating rocks
      for (const [bx, by, bw] of [[292, 88, 16], [206, 92, 12]] as const) {
        for (let dy = 0; dy < 8; dy++) { const hw = Math.round(bw * 0.5 * Math.sqrt(Math.max(0, 1 - dy / 9))); x.fillStyle = '#3a5a7c'; x.fillRect(bx - hw, by + dy, hw * 2, 1); }
        x.fillStyle = '#a8c8e8'; x.fillRect(bx - Math.round(bw * 0.45), by - 2, Math.round(bw * 0.9), 3);
      }
      x.globalAlpha = 0.5; x.fillStyle = '#ffffff';
      x.fillRect(290, 90, 2, 12); x.fillRect(291, 102, 2, 8);
      x.globalAlpha = 1;
      break;
    }
    case 'mire': {
      // 余烬泽野：枯树、半沉的石拱与一道向下张开的「喉」——喉底有暖色余烬在呼吸
      glow(x, 252, 66, 36, L, 0.32);
      // sunken stone arch (ruined gate)
      x.fillStyle = '#2a3a2c'; x.fillRect(214, 56, 12, 38);
      x.fillStyle = '#40563e'; x.fillRect(214, 56, 3, 38);
      x.fillStyle = '#2a3a2c'; x.fillRect(268, 62, 11, 32);
      x.fillStyle = '#40563e'; x.fillRect(268, 62, 3, 32);
      for (let i = 0; i < 10; i++) {
        const hw = 34 - i * 3;
        x.fillStyle = i % 3 === 0 ? '#3a4e38' : '#2c3d2e';
        x.fillRect(236 - hw + 12, 56 - i, hw * 2, 1);
      }
      // the throat: a dark rift with ember light inside
      x.fillStyle = '#101a12'; x.fillRect(240, 58, 26, 36);
      x.fillStyle = L; x.fillRect(252, 62, 3, 26); x.fillRect(249, 68, 9, 3); x.fillRect(250, 76, 7, 2);
      x.fillStyle = '#fff0c4'; x.fillRect(253, 64, 1, 18);
      // leaning dead tree with hanging moss
      x.fillStyle = '#231a14'; x.fillRect(288, 46, 5, 48);
      x.fillRect(280, 52, 9, 3); x.fillRect(292, 58, 10, 3); x.fillRect(276, 60, 5, 2);
      x.fillStyle = L; x.globalAlpha = 0.5; x.fillRect(281, 55, 1, 8); x.fillRect(296, 61, 1, 7); x.fillRect(276, 62, 1, 5); x.globalAlpha = 1;
      // mossy water line
      x.fillStyle = cfg.water ?? '#2f4a30'; x.fillRect(200, 92, 116, 4);
      x.fillStyle = '#4f6a44'; x.fillRect(206, 92, 30, 1); x.fillRect(258, 93, 40, 1);
      break;
    }
    default: {
      // astral · 星碑与流星：斜插在星穹荒原上的巨碑，碑文闪着远火的金光
      glow(x, 238, 60, 48, L, 0.32);
      // ring arc behind the stele
      x.globalAlpha = 0.55;
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        x.fillStyle = i % 4 < 2 ? '#ffd76a' : L;
        x.fillRect(Math.round(244 + Math.cos(a) * 40), Math.round(66 + Math.sin(a) * 12), 2, 1);
      }
      x.globalAlpha = 1;
      // great stele
      x.fillStyle = '#3a3466'; x.fillRect(230, 42, 26, 54);
      x.fillStyle = '#8a7ed0'; x.fillRect(230, 42, 3, 54);
      x.fillStyle = '#241e48'; x.fillRect(253, 42, 3, 54);
      x.fillStyle = '#4a4284'; x.fillRect(228, 40, 30, 4); x.fillRect(234, 36, 18, 4);
      // runes
      x.fillStyle = '#ffd76a';
      for (let i = 0; i < 5; i++) {
        const ry = 50 + i * 9;
        x.fillRect(240, ry, 6, 2); x.fillRect(242, ry - 2, 2, 6);
        if (i % 2 === 0) x.fillRect(236, ry + 2, 3, 2); else x.fillRect(247, ry + 2, 3, 2);
      }
      x.fillStyle = '#f4e8ff'; x.fillRect(242, 47, 2, 2);
      // flanking broken pillars
      x.fillStyle = '#2e2860'; x.fillRect(276, 70, 8, 26); x.fillStyle = '#5a52a8'; x.fillRect(276, 70, 2, 26); x.fillRect(274, 68, 12, 3);
      x.fillStyle = '#2e2860'; x.fillRect(206, 80, 7, 16); x.fillStyle = '#5a52a8'; x.fillRect(206, 80, 2, 16); x.fillRect(205, 78, 9, 3);
      // falling meteors (diagonal streaks)
      for (const [mx, my, ml] of [[272, 30, 14], [292, 46, 10], [214, 34, 9], [304, 62, 8]] as const) {
        for (let i = 0; i < ml; i++) {
          x.globalAlpha = 0.25 + (i / ml) * 0.7;
          x.fillStyle = i < ml * 0.4 ? '#fff6d8' : '#ffb86a';
          x.fillRect(mx + i, my + Math.round(i * 0.55), 2, 2);
        }
      }
      x.globalAlpha = 1;
      break;
    }
  }
}

/** build (and cache) the procedural banner for region index 6..11 → data URL */
export function farChapterArt(regionIdx: number): string {
  const hit = cache.get(regionIdx);
  if (hit !== undefined) return hit;
  if (typeof document === 'undefined') return '';
  const cfg = FAR_SCENES[regionIdx];
  if (!cfg) return '';
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d')!;
  const r = rng(regionIdx * 9173 + 41);

  // 1. sky bands with dithered seams
  const n = cfg.sky.length;
  for (let i = 0; i < n; i++) {
    const y0 = Math.floor((HZ * i) / n);
    const y1 = Math.floor((HZ * (i + 1)) / n);
    x.fillStyle = cfg.sky[i];
    x.fillRect(0, y0, W, y1 - y0);
    if (i < n - 1) {
      x.fillStyle = cfg.sky[i + 1];
      for (let dx = 0; dx < W; dx += 4) if (r() < 0.55) x.fillRect(dx + (i % 2) * 2, y1 - 2, 2, 2);
    }
  }

  // 2. stars (band y 14..HZ-4 so they survive the banner crop)
  if (cfg.stars) {
    for (let i = 0; i < cfg.stars; i++) {
      const sx = Math.floor(r() * W);
      const sy = 14 + Math.floor(r() * (HZ - 20));
      x.globalAlpha = 0.35 + r() * 0.6;
      x.fillStyle = r() < 0.3 ? cfg.light : '#ffffff';
      x.fillRect(sx, sy, r() < 0.25 ? 2 : 2, r() < 0.25 ? 2 : 1);
    }
    x.globalAlpha = 1;
  }

  // 3. aurora ribbons (glacier)
  if (cfg.aurora) {
    for (let k = 0; k < 3; k++) {
      const base = 22 + k * 9;
      for (let px0 = 0; px0 < W; px0 += 2) {
        const y = Math.round(base + Math.sin(px0 * 0.035 + k * 1.7) * 5 + Math.sin(px0 * 0.011 + k) * 4);
        x.globalAlpha = 0.1 + k * 0.04;
        x.fillStyle = k === 1 ? '#8fe0ff' : '#7ff0c8';
        x.fillRect(px0, y, 2, 10 + k * 4);
      }
    }
    x.globalAlpha = 1;
  }

  // 4. celestial body / eclipse
  if (cfg.orb) {
    const o = cfg.orb;
    disc(x, o.x, o.y, Math.round(o.r * 2.6), cfg.light, 0.1);
    disc(x, o.x, o.y, Math.round(o.r * 1.7), cfg.light, 0.16);
    if (o.ring) {
      disc(x, o.x, o.y, o.r + 3, o.ring, 0.92);
      disc(x, o.x, o.y, o.r + 1, cfg.light, 0.6);
    }
    disc(x, o.x, o.y, o.r, o.color, 1);
    if (!o.ring) disc(x, o.x - Math.round(o.r * 0.3), o.y - Math.round(o.r * 0.3), Math.max(1, Math.round(o.r * 0.42)), '#ffffff', 0.75);
  }

  // 5. cloud banks (sky chapter)
  if (cfg.motif === 'sky') {
    for (let i = 0; i < 8; i++) {
      const cx = Math.floor(r() * W);
      const cy = 30 + Math.floor(r() * 34);
      const cw = 24 + Math.floor(r() * 40);
      x.globalAlpha = 0.5 + r() * 0.3;
      x.fillStyle = i % 2 ? '#ffffff' : '#d8e8f8';
      x.fillRect(cx - cw / 2, cy, cw, 4);
      x.fillRect(cx - cw / 4, cy - 3, cw / 2, 3);
      x.fillRect(cx - cw / 3, cy + 4, (cw * 2) / 3, 3);
    }
    x.globalAlpha = 1;
  }

  // 6. far / mid silhouettes (kept inside y≈34..HZ)
  const ridge = (base: number, amp: number, col: string, seed: number, step = 4) => {
    const rr = rng(seed);
    let y = base;
    x.fillStyle = col;
    for (let px0 = 0; px0 < W; px0 += step) {
      y += (rr() - 0.5) * amp;
      y = Math.max(34, Math.min(base + amp * 0.8, y));
      const yy = Math.round(y);
      x.fillRect(px0, yy, step, HZ + 2 - yy);
    }
  };
  ridge(HZ - 14, 6, cfg.far, regionIdx * 31 + 5);
  ridge(HZ - 6, 4, cfg.mid, regionIdx * 57 + 11);

  // 7. ground + surface motif
  x.fillStyle = cfg.ground;
  x.fillRect(0, HZ, W, H - HZ);
  x.fillStyle = cfg.groundHi;
  x.fillRect(0, HZ, W, 2);
  for (let i = 0; i < 130; i++) {
    const gx = Math.floor(r() * (W / 2)) * 2;
    const gy = HZ + 3 + Math.floor(r() * ((H - HZ - 6) / 2)) * 2;
    x.globalAlpha = 0.45;
    x.fillStyle = r() < 0.5 ? cfg.groundHi : cfg.groundLo;
    x.fillRect(gx, gy, 4, 2);
  }
  x.globalAlpha = 1;

  if (cfg.motif === 'sea' && cfg.water) {
    // sea strip from the horizon down to the shore, with glints and a foam line
    x.fillStyle = cfg.water;
    x.fillRect(0, HZ - 4, W, 22);
    for (let i = 0; i < 54; i++) {
      const gx = Math.floor(r() * W);
      const gy = HZ - 2 + Math.floor(r() * 19);
      x.globalAlpha = 0.4 + r() * 0.5;
      x.fillStyle = r() < 0.35 ? '#dffcf4' : cfg.light;
      x.fillRect(gx, gy, 4 + Math.floor(r() * 8), 1);
    }
    x.globalAlpha = 1;
    x.fillStyle = '#bfe8e0';
    x.fillRect(0, HZ + 18, W, 1);
    x.fillStyle = cfg.ground;
    x.fillRect(0, HZ + 19, W, H - HZ - 19);
    x.fillStyle = cfg.groundHi;
    x.fillRect(0, HZ + 19, W, 1);
  } else if (cfg.motif === 'sand') {
    for (let k = 0; k < 5; k++) {
      const base = HZ + 3 + k * 8;
      for (let px0 = 0; px0 < W; px0 += 2) {
        const yy = Math.round(base + Math.sin(px0 * 0.028 + k * 1.3) * 3 + Math.sin(px0 * 0.07 + k) * 1.4);
        x.fillStyle = k % 2 ? cfg.groundLo : cfg.ground;
        x.fillRect(px0, yy, 2, 3);
        if (k % 2 === 0 && r() < 0.08) {
          x.fillStyle = cfg.groundHi;
          x.fillRect(px0, yy - 1, 2, 1);
        }
      }
    }
  } else if (cfg.motif === 'ice') {
    for (let i = 0; i < 22; i++) disc(x, Math.floor(r() * W), HZ + 6 + Math.floor(r() * (H - HZ - 12)), 4 + Math.floor(r() * 7), '#e8f6ff', 0.16);
  } else if (cfg.motif === 'crystal' || cfg.motif === 'astral') {
    for (let i = 0; i < 10; i++) {
      let lx = Math.floor(r() * W);
      let ly = HZ + 6 + Math.floor(r() * (H - HZ - 12));
      const segs = 3 + Math.floor(r() * 4);
      for (let k = 0; k < segs; k++) {
        x.globalAlpha = 0.4 + r() * 0.4;
        x.fillStyle = cfg.motif === 'crystal' && r() < 0.4 ? '#8fe0ff' : cfg.light;
        x.fillRect(lx, ly, 3, 1);
        lx += 3;
        ly += r() < 0.5 ? 1 : -1;
      }
    }
    x.globalAlpha = 1;
    for (let i = 0; i < 10; i++) {
      const sx = Math.floor(r() * W);
      const sy = HZ + 8 + Math.floor(r() * (H - HZ - 16));
      const sh = 4 + Math.floor(r() * 6);
      x.globalAlpha = 0.75;
      x.fillStyle = cfg.motif === 'crystal' ? '#8a6ad8' : '#7a6ec0';
      x.fillRect(sx, sy - sh, 3, sh);
      x.fillStyle = cfg.light;
      x.fillRect(sx, sy - sh, 1, sh);
    }
    x.globalAlpha = 1;
  } else if (cfg.motif === 'sky') {
    for (let i = 0; i < 10; i++) {
      const cx = Math.floor(r() * W);
      const cy = HZ + 6 + Math.floor(r() * (H - HZ - 14));
      x.globalAlpha = 0.22 + r() * 0.14;
      x.fillStyle = '#ffffff';
      x.fillRect(cx - 18, cy, 36, 4);
      x.fillRect(cx - 9, cy - 2, 18, 2);
    }
    x.globalAlpha = 1;
  }

  // 8. the chapter landmark (right half, rising above the horizon line)
  landmark(x, cfg);

  // 9. foreground scenery props (right side, at the foot of the landmark)
  const propXs = [212, 300, 286];
  cfg.props.forEach((kind, i) => {
    const px0 = propXs[i] ?? 220 + i * 26;
    const spr = propSprite(kind);
    x.globalAlpha = 0.35;
    x.fillStyle = '#08050c';
    x.fillRect(px0 - 10, GY, 20, 2);
    x.globalAlpha = 1;
    x.drawImage(spr, Math.round(px0 - spr.width / 2), Math.round(GY - spr.height + 2));
  });

  // 10. chapter boss standing in front of the landmark, backlit by the accent light
  const boss = enemySprite(cfg.boss);
  const bx = 262;
  const by = GY + 1;
  glow(x, bx, by - boss.height / 2, 46, cfg.light, 0.34);
  x.globalAlpha = 0.42;
  x.fillStyle = '#08050c';
  x.fillRect(bx - 21, by, 42, 3);
  x.globalAlpha = 1;
  x.drawImage(boss, Math.round(bx - boss.width / 2), Math.round(by - boss.height + 2));

  // 11. drifting motes of light (kept in the visible band)
  for (let i = 0; i < 26; i++) {
    const mx = 150 + Math.floor(r() * 168);
    const my = 24 + Math.floor(r() * 74);
    x.globalAlpha = 0.35 + r() * 0.55;
    x.fillStyle = r() < 0.3 ? '#ffffff' : cfg.light;
    x.fillRect(mx, my, r() < 0.3 ? 2 : 1, r() < 0.3 ? 2 : 1);
  }
  x.globalAlpha = 1;

  // 12. upscale ×2 with nearest-neighbour so every pixel stays crisp
  const big = document.createElement('canvas');
  big.width = W * 2;
  big.height = H * 2;
  const bx2 = big.getContext('2d')!;
  bx2.imageSmoothingEnabled = false;
  bx2.drawImage(c, 0, 0, W * 2, H * 2);
  const url = big.toDataURL('image/png');
  cache.set(regionIdx, url);
  return url;
}

/** number of painted (shipped) chapter illustrations; chapters after these are procedural */
export const PAINTED_CHAPTERS = 6;

/** true when the game ships a painted illustration for this chapter index */
export function hasPaintedChapter(regionIdx: number): boolean {
  return regionIdx >= 0 && regionIdx < PAINTED_CHAPTERS && regionIdx < REGIONS.length;
}
