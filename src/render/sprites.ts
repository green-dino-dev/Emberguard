// ============================================================================
// Emberguard — procedural pixel-art sprite factory
// Every sprite is drawn once into a small offscreen canvas at "art pixel"
// resolution and blitted with nearest-neighbour scaling, so all art stays
// crisp at any display size and no external image assets are required.
// ============================================================================
import type { TowerId } from '../core/types';

type Pal = Record<string, string>;

const BASE: Pal = {
  k: '#1b141c', w: '#f4ead8', s: '#e0a878', S: '#b87c50', g: '#8a8f98', G: '#c6ccd4',
  d: '#4d525c', D: '#2a2d36', b: '#7a5230', B: '#a97645', n: '#3d2c20', r: '#c8423a',
  R: '#f06a4a', o: '#f08a2e', y: '#f2c84b', Y: '#ffe9a0', e: '#59c26a', E: '#2f7a45',
  t: '#2f8a9a', T: '#3fa6a0', c: '#6fe0e8', u: '#6a5acd', U: '#9a8cf0', p: '#8a4fc0',
  v: '#b06ae0', m: '#e05a8a', l: '#b8e06a', L: '#8fd14f',
};

function mk(w: number, h: number): { c: HTMLCanvasElement; x: CanvasRenderingContext2D } {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d')!;
  x.imageSmoothingEnabled = false;
  return { c, x };
}

function gridCanvas(rows: string[], pal: Pal, w = 16, h = 16): HTMLCanvasElement {
  const { c, x } = mk(w, h);
  for (let r = 0; r < rows.length && r < h; r++) {
    const row = rows[r];
    for (let q = 0; q < row.length && q < w; q++) {
      const ch = row[q];
      if (ch === '.' || ch === ' ') continue;
      const col = pal[ch];
      if (!col) continue;
      x.fillStyle = col;
      x.fillRect(q, r, 1, 1);
    }
  }
  return c;
}

// ---------------------------------------------------------------- humans ----
// chibi template: H headgear/hair · s skin · T tunic · L legs · B boots
const HUMAN = [
  '................',
  '.....kkkkkk.....',
  '....kHHHHHHk....',
  '....kHssssHk....',
  '....kskssksk....',
  '....kSssssSk....',
  '.....kkSSkk.....',
  '...kkkTTTTkkk...',
  '..kTTkTTTTkTTk..',
  '..kTTkTTTTkTTk..',
  '..ksskTTTTkssk..',
  '...kkkTTTTkkk...',
  '.....kLLLLk.....',
  '.....kLkkLk.....',
  '.....kLkkLk.....',
  '.....kBkkBk.....',
];

function human(pal: Pal, extras: [number, number, string][] = []): HTMLCanvasElement {
  const rows = HUMAN.map((r) => r.split(''));
  for (const [x, y, ch] of extras) if (rows[y]) rows[y][x] = ch;
  return gridCanvas(rows.map((r) => r.join('')), { ...BASE, ...pal });
}

const ENEMY_PALS: Record<string, { pal: Pal; extras: [number, number, string][] }> = {
  goblin: {
    pal: { H: '#7fc05a', s: '#7fc05a', S: '#5c9a42', T: '#7a5230', L: '#5a3c22', B: '#2a1c14' },
    extras: [[2, 4, 'e'], [13, 4, 'e'], [3, 5, 'e'], [12, 5, 'e'], [13, 7, 'G'], [13, 8, 'w'], [13, 9, 'G'], [13, 10, 'y']],
  },
  orc: {
    pal: { H: '#3a5a2a', s: '#6fae4a', S: '#4f8a36', T: '#6a4a34', L: '#3d2c20', B: '#1f1612' },
    extras: [[5, 5, 'w'], [10, 5, 'w'], [13, 6, 'G'], [13, 7, 'G'], [14, 7, 'G'], [12, 7, 'G'], [13, 8, 'G'], [13, 9, 'G'], [13, 10, 'b']],
  },
  shaman: {
    pal: { H: '#6a3fa0', s: '#8fc86a', S: '#5c9a42', T: '#5a3a8a', L: '#3d2a5a', B: '#1f1630' },
    extras: [[13, 3, 'b'], [13, 4, 'b'], [13, 5, 'b'], [13, 6, 'b'], [13, 7, 'b'], [13, 8, 'b'], [13, 9, 'b'], [13, 10, 'b'], [13, 2, 'c'], [12, 2, 'c'], [14, 2, 'c'], [13, 1, 'c']],
  },
  healer: {
    pal: { H: '#e8e2c8', s: '#e0c8a0', S: '#b89a70', T: '#3f9a90', L: '#d8d2b8', B: '#5a4a30' },
    extras: [[3, 10, 'c'], [4, 10, 'c'], [11, 10, 'c'], [12, 10, 'c'], [7, 5, 'c']],
  },
  ogre: {
    pal: { H: '#5a3a22', s: '#c89a6a', S: '#9a7048', T: '#8a5a3a', L: '#5a3c22', B: '#2a1c14' },
    extras: [[6, 4, 'r'], [9, 4, 'r'], [6, 5, 'w'], [9, 5, 'w'], [7, 8, 'B'], [8, 8, 'B'], [7, 9, 'B'], [8, 9, 'B'], [13, 3, 'B'], [13, 4, 'B'], [13, 5, 'B'], [13, 6, 'B'], [13, 7, 'B'], [13, 8, 'b'], [13, 9, 'b']],
  },
  orc_armored: {
    pal: { H: '#9aa2ac', s: '#7a8794', S: '#5a6672', T: '#6a7480', L: '#4a525c', B: '#2a2e36' },
    extras: [[6, 4, 'R'], [9, 4, 'R'], [3, 2, 'G'], [12, 2, 'G'], [4, 1, 'G'], [11, 1, 'G'], [1, 8, 'y'], [2, 8, 'y'], [1, 9, 'y'], [2, 9, 'y'], [1, 10, 'y'], [2, 10, 'y'], [13, 6, 'G'], [13, 7, 'G'], [13, 8, 'G'], [13, 9, 'G']],
  },
  axethrower: {
    pal: { H: '#b0b8c4', s: '#e0b088', S: '#b88a60', T: '#3a6a8a', L: '#4a3a2a', B: '#241c14' },
    extras: [[4, 2, 'w'], [11, 2, 'w'], [4, 3, 'w'], [11, 3, 'w'], [6, 5, 'w'], [7, 5, 'w'], [8, 5, 'w'], [9, 5, 'w'], [6, 6, 'w'], [9, 6, 'w'], [13, 5, 'G'], [14, 5, 'G'], [13, 6, 'G'], [12, 6, 'G'], [13, 7, 'G'], [13, 8, 'G'], [13, 9, 'G'], [13, 10, 'b']],
  },
  skeleton: {
    pal: { H: '#e8e4d4', s: '#e8e4d4', S: '#b8b2a0', T: '#8a8478', L: '#e8e4d4', B: '#cfc8b8' },
    extras: [[6, 4, 'k'], [9, 4, 'k'], [7, 8, 'k'], [8, 8, 'k'], [7, 9, 'k'], [8, 9, 'k'], [7, 10, 'k'], [8, 10, 'k'], [13, 6, 'G'], [13, 7, 'G'], [13, 8, 'G'], [13, 9, 'G'], [13, 10, 'y']],
  },
  cultist: {
    pal: { H: '#8a2626', s: '#2a1f26', S: '#1b141c', T: '#6a1f22', L: '#3a1418', B: '#1a0f12' },
    extras: [[6, 4, 'R'], [9, 4, 'R'], [0, 9, 'R'], [1, 10, 'R'], [0, 8, 'k'], [15, 9, 'R'], [14, 10, 'R'], [15, 8, 'k'], [7, 2, 'o']],
  },
};

const BAT_GRID = [
  '................',
  '................',
  '..kk........kk..',
  '.kVVk......kVVk.',
  '.kVvvk.kk.kvvVk.',
  'kVvvvvkkkkvvvvVk',
  'kVvvvkRkkRkvvvVk',
  '.kVvvvksskkvvVk.',
  '..kVvkksskkvVk..',
  '...kkkksskkkk...',
  '.......kk.......',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const WOLF_GRID = [
  '................',
  '...........kkkk.',
  '..........kTTTTk',
  '.........kksssTk',
  '..........kTTTTk',
  '.......kkkkTTTk.',
  '.....kkGGGkkkk..',
  '...kkGGGGGGGk...',
  '..kGGkGGGGGGGk..',
  '.kGGGGGGGGGGGGk.',
  '.kGkGGkGGGGGkGk.',
  '.kkkkGkkkkkkkkk.',
  '..kGGGGGGGGGGk..',
  '..kGkGkGkGkGk...',
  '..kk.kk.kk.kk...',
  '................',
];

const DRAKE_GRID = [
  '................',
  '......kkkk......',
  '.....kRoRRk.....',
  '....kRyRRRRk....',
  '....kRRRRRkk....',
  '.kk.kRRoRRk.....',
  'koRkkRRRRRkk....',
  'koRRRRRRRRRRk...',
  '.kkoRRRRRRRRRk..',
  '...kRRRRRoRRRk..',
  '...kRRkkkkRRk...',
  '...kkk....kkk...',
  '................',
  '................',
  '................',
  '................',
];

const GOLEM_GRID = [
  '................',
  '.....kkkkkk.....',
  '....kGGGGGGk....',
  '...kGggggggGk...',
  '...kGgRggRgGk...',
  '...kGggggggGk...',
  '....kGggggGk....',
  '..kkkkGGGGkkkk..',
  '.kGGGkggggkGGGk.',
  '.kGgGkgcggkgGgk.',
  '.kGGGkggcgkGGGk.',
  '.kkkkkggggkkkkk.',
  '.....kGkkGk.....',
  '....kGGkkGGk....',
  '....kggkkggk....',
  '....kkk..kkk....',
];

const cached = new Map<string, HTMLCanvasElement>();
function cache(key: string, make: () => HTMLCanvasElement): HTMLCanvasElement {
  let c = cached.get(key);
  if (!c) {
    c = make();
    cached.set(key, c);
  }
  return c;
}

/** 16×16 enemy sprite (bosses get a 32×32 canvas: base humanoid ×2 + regalia) */
export function enemySprite(id: string): HTMLCanvasElement {
  return cache(`enemy:${id}`, () => {
    if (id === 'bat') return gridCanvas(BAT_GRID, BASE);
    if (id === 'wolfrider') {
      return gridCanvas(WOLF_GRID, { ...BASE, G: '#8f96a2', g: '#5f6672', T: '#6a4a34', s: '#7fc05a', k: '#1b141c' });
    }
    if (id === 'drake') return gridCanvas(DRAKE_GRID, { ...BASE, R: '#e8683a', o: '#b8422a', y: '#ffe9a0' });
    if (id === 'golem') return gridCanvas(GOLEM_GRID, { ...BASE, G: '#b8b2a8', g: '#8a847c', c: '#6fe0e8', R: '#6fe0e8' });
    if (id === 'boss1') {
      const { c, x } = mk(32, 32);
      x.drawImage(enemySprite('ogre'), 0, 0, 32, 32);
      // golden crown + red eyes + spiked pauldrons
      x.fillStyle = '#f2c84b';
      x.fillRect(8, 2, 16, 4);
      x.fillRect(8, 0, 3, 3);
      x.fillRect(14, 0, 4, 3);
      x.fillRect(21, 0, 3, 3);
      x.fillStyle = '#c8423a';
      x.fillRect(12, 6, 2, 2);
      x.fillRect(18, 6, 2, 2);
      x.fillStyle = '#1b141c';
      x.fillRect(7, 8, 3, 2);
      x.fillRect(22, 8, 3, 2);
      return c;
    }
    if (id === 'boss2') {
      const { c, x } = mk(32, 32);
      x.drawImage(enemySprite('orc_armored'), 0, 0, 32, 32);
      // frost steel horns + glowing axe
      x.fillStyle = '#cfe6f5';
      x.fillRect(4, 1, 4, 3);
      x.fillRect(2, 0, 2, 3);
      x.fillRect(24, 1, 4, 3);
      x.fillRect(28, 0, 2, 3);
      x.fillStyle = '#6fe0e8';
      x.fillRect(14, 6, 4, 2);
      x.fillStyle = '#cfe6f5';
      x.fillRect(26, 10, 4, 10);
      x.fillRect(24, 12, 2, 6);
      x.fillStyle = '#f2c84b';
      x.fillRect(25, 20, 5, 2);
      return c;
    }
    if (id === 'boss3') {
      const { c, x } = mk(32, 32);
      x.drawImage(enemySprite('cultist'), 0, 0, 32, 32);
      // ash king: jagged crown, burning shoulders, ember greatsword
      x.fillStyle = '#f2b33d';
      for (let i = 0; i < 6; i++) {
        const h = 2 + ((i * 7) % 4);
        x.fillRect(9 + i * 3, 8 - h, 2, h);
      }
      x.fillStyle = '#1b141c';
      x.fillRect(8, 8, 18, 2);
      x.fillStyle = '#ffd76a';
      x.fillRect(12, 11, 3, 2);
      x.fillRect(19, 11, 3, 2);
      x.fillStyle = '#f08a2e';
      x.fillRect(2, 12, 4, 3);
      x.fillRect(27, 12, 4, 3);
      x.fillStyle = '#ffe9a0';
      x.fillRect(27, 6, 2, 16);
      x.fillStyle = '#f06a4a';
      x.fillRect(25, 8, 6, 2);
      x.fillRect(28, 4, 1, 3);
      return c;
    }
    const cfg = ENEMY_PALS[id];
    if (cfg) return human(cfg.pal, cfg.extras);
    return human({ H: '#777', T: '#555' });
  });
}

export function heroSprite(): HTMLCanvasElement {
  return cache('hero', () =>
    human(
      { H: '#d3dae2', s: '#e8b98a', S: '#b87c50', T: '#b9c2cc', L: '#4d525c', B: '#2c2f38' },
      [
        // crimson plume
        [6, 0, 'r'], [7, 0, 'r'], [8, 0, 'R'], [9, 0, 'r'], [7, 1, 'R'], [8, 1, 'r'],
        // cape
        [3, 7, 'r'], [2, 8, 'r'], [2, 9, 'R'], [2, 10, 'r'], [12, 7, 'r'], [13, 8, 'r'], [13, 9, 'r'], [13, 10, 'R'],
        // ember emblem on chest
        [7, 8, 'y'], [8, 8, 'y'], [7, 9, 'o'], [8, 9, 'y'],
        // visor eyes
        [6, 4, 'k'], [9, 4, 'k'], [7, 3, 'G'], [8, 3, 'G'],
        // golden sword raised in right hand
        [13, 2, 'Y'], [13, 3, 'w'], [13, 4, 'Y'], [13, 5, 'w'], [13, 6, 'Y'], [12, 7, 'y'], [13, 7, 'y'], [14, 7, 'y'], [13, 8, 'b'],
        [13, 9, 's'], [13, 10, 'y'],
      ],
    ),
  );
}

/** soldier sprite by kind (+barracks level / spec) */
export function soldierSprite(kind: 'barracks' | 'guardian', level: number, spec: string | null): HTMLCanvasElement {
  const key = `soldier:${kind}:${spec ?? level}`;
  return cache(key, () => {
    if (kind === 'guardian') {
      return human(
        { H: '#ffd76a', s: '#ffe9a0', S: '#f2b33d', T: '#f08a2e', L: '#c85a22', B: '#7a3212' },
        [[4, 1, 'o'], [11, 1, 'o'], [5, 1, 'y'], [10, 1, 'y'], [13, 3, 'Y'], [13, 4, 'w'], [13, 5, 'Y'], [12, 7, 'Y'], [13, 7, 'Y'], [14, 7, 'Y'], [13, 8, 'b']],
      );
    }
    if (spec === 'templar') {
      return human(
        { H: '#f0ead8', s: '#e8b98a', T: '#f0ead8', L: '#c9b98a', B: '#6a5a3a' },
        [[1, 8, 'y'], [2, 8, 'y'], [1, 9, 'y'], [2, 9, 'y'], [1, 10, 'y'], [2, 10, 'y'], [1, 11, 'r'], [2, 11, 'r'], [1, 7, 'r'], [2, 7, 'r'], [13, 3, 'Y'], [13, 4, 'w'], [13, 5, 'Y'], [13, 6, 'G'], [13, 7, 'y'], [13, 8, 'b']],
      );
    }
    if (spec === 'berserker') {
      return human(
        { H: '#e07a2e', s: '#e0a878', T: '#8a3a2a', L: '#4a3024', B: '#241812' },
        [[0, 5, 'G'], [0, 6, 'G'], [0, 7, 'G'], [1, 6, 'G'], [1, 8, 'b'], [15, 5, 'G'], [15, 6, 'G'], [15, 7, 'G'], [14, 6, 'G'], [14, 8, 'b']],
      );
    }
    if (level >= 4) {
      return human(
        { H: '#c6ccd4', s: '#e0a878', T: '#3a5a8a', L: '#4d525c', B: '#2c2f38' },
        [[1, 8, 'y'], [2, 8, 'y'], [1, 9, 'y'], [2, 9, 'y'], [1, 10, 'y'], [2, 10, 'y'], [1, 11, 'y'], [2, 11, 'y'], [13, 3, 'Y'], [13, 4, 'w'], [13, 5, 'G'], [13, 6, 'y'], [13, 7, 'b']],
      );
    }
    if (level >= 2) {
      return human(
        { H: '#9aa2ac', s: '#e0a878', T: '#7a4a3a', L: '#4a3a2a', B: '#241812' },
        [[1, 9, 'b'], [2, 9, 'G'], [1, 10, 'b'], [2, 10, 'G'], [13, 4, 'w'], [13, 5, 'G'], [13, 6, 'G'], [13, 7, 'G'], [13, 8, 'b']],
      );
    }
    return human(
      { H: '#b8b0a0', s: '#e0a878', T: '#8a6a4a', L: '#6a5238', B: '#2c2018' },
      [[13, 3, 'w'], [13, 4, 'G'], [13, 5, 'G'], [13, 6, 'G'], [13, 7, 'G'], [13, 8, 'b']],
    );
  });
}

// ---------------------------------------------------------------- towers ----
const TW = 22;
const TH = 28;

function px(x: CanvasRenderingContext2D, c: string, a: number, b: number, w = 1, h = 1): void {
  x.fillStyle = c;
  x.fillRect(a, b, w, h);
}

/**
 * Procedurally composed tower sprites (22×28 art pixels, blitted 2× = 44×56).
 * Each level adds height, mass and ornament; specs swap the crown for a
 * distinct silhouette so every one of the 24 tower forms reads differently.
 */
export function towerSprite(towerId: TowerId, level: number, spec: string | null): HTMLCanvasElement {
  const key = `tower:${towerId}:${spec ?? level}`;
  return cache(key, () => {
    const { c, x } = mk(TW, TH);
    const K = '#1b141c';
    const tier = spec ? 5 : level;

    // shared stone plinth
    px(x, K, 3, 25, 16, 3);
    px(x, '#8a8f98', 4, 25, 14, 2);
    px(x, '#6a6f78', 4, 27, 14, 1);
    px(x, '#c6ccd4', 4, 25, 14, 1);
    // ground shadow
    px(x, 'rgba(20,12,20,0.35)', 5, 27, 12, 1);

    if (towerId === 'archer') drawArcher(x, tier, spec, K);
    else if (towerId === 'barracks') drawBarracks(x, tier, spec, K);
    else if (towerId === 'mage') drawMage(x, tier, spec, K);
    else drawArtillery(x, tier, spec, K);
    return c;
  });
}

function woodShaft(x: CanvasRenderingContext2D, cx: number, top: number, bottom: number, w: number, dark = false, K = '#1b141c'): void {
  const a = cx - (w >> 1);
  px(x, K, a, top, w, bottom - top);
  px(x, dark ? '#5a3c24' : '#8a6a44', a + 1, top, w - 2, bottom - top);
  px(x, dark ? '#7a5230' : '#b08a58', a + 1, top, 1, bottom - top);
  px(x, dark ? '#3d2818' : '#6a4a30', a + w - 2, top, 1, bottom - top);
  // cross beams
  for (let y = top + 3; y < bottom - 1; y += 5) px(x, dark ? '#3d2818' : '#5a3c24', a + 1, y, w - 2, 1);
}

function stoneShaft(x: CanvasRenderingContext2D, cx: number, top: number, bottom: number, w: number, light = '#9aa0aa', mid = '#7a808a', dark = '#5a606a', K = '#1b141c'): void {
  const a = cx - (w >> 1);
  px(x, K, a, top, w, bottom - top);
  px(x, mid, a + 1, top, w - 2, bottom - top);
  px(x, light, a + 1, top, 2, bottom - top);
  px(x, dark, a + w - 3, top, 2, bottom - top);
  for (let y = top + 3; y < bottom - 1; y += 4) {
    px(x, dark, a + 1, y, w - 2, 1);
    const off = ((y / 4) | 0) % 2 === 0 ? 2 : 4;
    px(x, dark, a + off, y - 3, 1, 3);
  }
}

function banner(x: CanvasRenderingContext2D, poleX: number, top: number, col: string, colHi: string, len = 6, K = '#1b141c', dir = 1): void {
  px(x, K, poleX, top, 1, len + 3);
  px(x, '#b08a58', poleX, top, 1, 1);
  for (let i = 0; i < len; i++) {
    const w = i % 3 === 2 ? 2 : 3;
    px(x, K, poleX + (dir > 0 ? 1 : -1 - 0), top + i, 0, 1);
    for (let j = 0; j < w; j++) px(x, i === 1 ? colHi : col, poleX + dir * (1 + j), top + i, 1, 1);
    px(x, K, poleX + dir * (1 + w), top + i, 1, 1);
  }
  // swallow-tail tip
  px(x, 'rgba(0,0,0,0)', poleX + dir * 2, top + len, 2, 1);
}

function drawArcher(x: CanvasRenderingContext2D, tier: number, spec: string | null, K: string): void {
  const cx = 11;
  const top = tier === 1 ? 12 : tier === 2 ? 10 : tier === 3 ? 8 : 6;
  const roof = spec === 'ranger' ? '#d8e8c8' : spec === 'crossbow' ? '#5a3c2a' : '#3f8a4a';
  const roofHi = spec === 'ranger' ? '#f4f8e8' : spec === 'crossbow' ? '#8a6a44' : '#6fbf5a';
  if (spec === 'crossbow') woodShaft(x, cx, top, 25, 14, true, K);
  else if (tier >= 3) stoneShaft(x, cx, top, 25, tier >= 4 ? 14 : 12, spec === 'ranger' ? '#e8e4d0' : '#9aa0aa', spec === 'ranger' ? '#c8c4a8' : '#7a808a', spec === 'ranger' ? '#8a8a74' : '#5a606a', K);
  else woodShaft(x, cx, top, 25, tier === 1 ? 8 : 10, false, K);

  // platform
  px(x, K, 3, top - 1, 16, 3);
  px(x, '#8a6a44', 4, top - 1, 14, 2);
  px(x, '#b08a58', 4, top - 1, 14, 1);

  if (spec === 'crossbow') {
    // heavy crossbow mounted on the platform
    px(x, K, 10, top - 7, 2, 7);
    px(x, '#8a6a44', 11, top - 7, 1, 7);
    px(x, K, 5, top - 6, 12, 3);
    px(x, '#5a3c24', 6, top - 6, 10, 1);
    px(x, '#c6ccd4', 4, top - 7, 2, 5);
    px(x, '#c6ccd4', 16, top - 10, 2, 5);
    px(x, '#f4ead8', 15, top - 8, 1, 4);
    px(x, '#f4ead8', 7, top - 7, 8, 1);
    px(x, K, 15, top - 7, 1, 1);
  } else if (spec === 'ranger') {
    // tall elven spire, star banner and longbow
    px(x, K, 8, top - 8, 6, 7);
    px(x, '#e8e4d0', 9, top - 8, 4, 7);
    px(x, '#a8d08a', 10, top - 6, 2, 3);
    px(x, K, 9, top - 12, 4, 4);
    px(x, '#4fae6a', 10, top - 12, 2, 4);
    px(x, '#ffe9a0', 10, top - 11, 2, 2);
    // longbow & arrow
    px(x, K, 15, top - 6, 1, 9);
    px(x, '#d8b060', 16, top - 5, 1, 7);
    px(x, '#f4ead8', 15, top - 6, 1, 1);
    px(x, '#f4ead8', 15, top + 3, 1, 1);
    banner(x, 17, top - 6, '#3fae6a', '#8fe0a0', 4, K, 1);
  } else {
    // roof + weapon
    const rw = tier === 1 ? 7 : tier === 2 ? 9 : tier === 3 ? 9 : 11;
    for (let i = 0; i < 5; i++) {
      const w = Math.max(2, rw - Math.abs(i - 2) * 2 + 1);
      const a = cx - (w >> 1);
      px(x, K, a - 1, top - 5 + i, w + 2, 1);
      px(x, roof, a, top - 5 + i, w, 1);
      if (i < 2) px(x, roofHi, a, top - 5 + i, Math.max(1, w >> 1), 1);
    }
    px(x, K, cx - 1, top - 7, 2, 2);
    px(x, '#f2c84b', cx - 1, top - 8, 2, 1);
    // bow silhouette left, quiver right
    px(x, K, 4, top - 3, 1, 6);
    px(x, '#c8a060', 3, top - 2, 1, 4);
    px(x, '#c8a060', 5, top - 2, 1, 4);
    px(x, '#f4ead8', 4, top - 2, 1, 4);
    if (tier >= 3) banner(x, 17, top - 8, '#3f8a4a', '#8fd18a', 5, K, 1);
    if (tier >= 4) {
      px(x, '#f2c84b', 4, top - 1, 14, 1);
      px(x, '#f2c84b', cx - 1, top - 8, 2, 1);
    }
  }
  // arrow slits on shaft
  if (tier >= 2 || spec) {
    const y0 = Math.min(23, top + 4);
    px(x, K, cx - 1, y0, 2, 3);
    px(x, '#f2c84b', cx - 1, y0 + 1, 1, 1);
  }
}

function drawBarracks(x: CanvasRenderingContext2D, tier: number, spec: string | null, K: string): void {
  const cx = 11;
  const red = spec === 'templar' ? '#f0ead8' : spec === 'berserker' ? '#a8302a' : '#c8423a';
  const redHi = spec === 'templar' ? '#ffe9a0' : spec === 'berserker' ? '#e05a4a' : '#f06a5a';
  const top = tier === 1 ? 13 : tier === 2 ? 11 : tier === 3 ? 9 : 7;

  if (tier === 1 && !spec) {
    // tent
    for (let i = 0; i < 11; i++) {
      const w = 3 + i * 1.1;
      const a = Math.round(cx - w / 2);
      px(x, K, a - 1, 14 + i, Math.round(w) + 2, 1);
      px(x, red, a, 14 + i, Math.round(w), 1);
      if (i < 6) px(x, redHi, a, 14 + i, Math.max(1, Math.round(w) - 3), 1);
    }
    px(x, K, cx - 2, 20, 4, 6);
    px(x, '#2a1c14', cx - 1, 21, 2, 5);
    px(x, K, cx, 10, 1, 5);
    px(x, '#f2c84b', cx + 1, 10, 2, 2);
  } else if (spec === 'berserker') {
    // war tent with crossed axes
    for (let i = 0; i < 12; i++) {
      const w = 4 + i * 1.0;
      const a = Math.round(cx - w / 2);
      px(x, K, a - 1, 12 + i, Math.round(w) + 2, 1);
      px(x, '#7a2a24', a, 12 + i, Math.round(w), 1);
      if (i < 6) px(x, '#a8402e', a, 12 + i, Math.max(1, Math.round(w) - 4), 1);
    }
    px(x, K, 4, 4, 2, 9);
    px(x, '#c6ccd4', 3, 3, 4, 3);
    px(x, K, 16, 4, 2, 9);
    px(x, '#c6ccd4', 15, 3, 4, 3);
    px(x, K, cx - 2, 19, 4, 7);
    px(x, '#1a0f12', cx - 1, 20, 2, 6);
    banner(x, 18, 8, '#e07a2e', '#ffd76a', 5, K, 1);
  } else {
    // keep / chapel
    const light = spec === 'templar' ? '#f0ead8' : '#9aa0aa';
    const mid = spec === 'templar' ? '#d0c8ac' : '#7a808a';
    const dark = spec === 'templar' ? '#a89c78' : '#5a606a';
    stoneShaft(x, cx, top, 25, tier >= 4 ? 16 : 12, light, mid, dark, K);
    // battlements
    for (let i = 0; i < 4; i++) {
      px(x, K, 3 + i * 4, top - 2, 4, 3);
      px(x, mid, 4 + i * 4, top - 2, 2, 2);
    }
    px(x, K, 3, top + 1, 16, 2);
    px(x, dark, 4, top + 1, 14, 1);
    if (spec === 'templar') {
      // chapel window + golden cross
      px(x, K, cx - 2, top + 4, 4, 6);
      px(x, '#6fe0e8', cx - 1, top + 5, 2, 4);
      px(x, '#f2c84b', cx, top - 9, 2, 10);
      px(x, '#f2c84b', cx - 3, top - 6, 8, 2);
      banner(x, 18, top - 6, '#f0ead8', '#ffe9a0', 5, K, 1);
    } else {
      // gate + banners + torch
      px(x, K, cx - 3, 19, 6, 7);
      px(x, '#2a1c14', cx - 2, 20, 4, 6);
      px(x, '#f08a2e', cx - 1, 18, 2, 2);
      banner(x, 18, top - 8, red, redHi, 6, K, 1);
      if (tier >= 3) banner(x, 3, top - 8, red, redHi, 6, K, -1);
      if (tier >= 4) {
        px(x, '#f2c84b', 5, top + 3, 12, 1);
        px(x, '#f2c84b', 3, top - 1, 16, 1);
        px(x, '#f2c84b', cx - 1, top - 5, 2, 2);
      }
    }
  }
}

function drawMage(x: CanvasRenderingContext2D, tier: number, spec: string | null, K: string): void {
  const cx = 11;
  const top = tier === 1 ? 13 : tier === 2 ? 11 : tier === 3 ? 9 : 7;
  const robe = spec === 'arcane' ? '#5a4fc0' : spec === 'pyromancer' ? '#b8402a' : '#6a4fb0';
  const robeHi = spec === 'arcane' ? '#9a8cf0' : spec === 'pyromancer' ? '#f08a2e' : '#9a8cf0';

  if (spec === 'arcane') {
    // floating obelisk with crystal
    px(x, K, 7, 22, 8, 3);
    px(x, '#6a5acd', 8, 22, 6, 2);
    px(x, K, 8, 8, 6, 14);
    px(x, '#5a4fc0', 9, 8, 4, 14);
    px(x, '#9a8cf0', 9, 8, 1, 14);
    px(x, '#3a2f8a', 12, 8, 1, 14);
    px(x, K, 9, 5, 4, 4);
    px(x, '#6fe0e8', 10, 5, 2, 4);
    px(x, '#c8f8ff', 10, 6, 1, 2);
    px(x, '#6fe0e8', 6, 14, 1, 1);
    px(x, '#6fe0e8', 15, 12, 1, 1);
    px(x, '#c8f8ff', 4, 10, 1, 1);
    px(x, '#6fe0e8', 16, 18, 1, 1);
    px(x, '#9a8cf0', 11, 10, 1, 12);
  } else if (spec === 'pyromancer') {
    // burning spire
    stoneShaft(x, cx, top + 2, 25, 12, '#c08a7a', '#8a5a4a', '#5a3a30', K);
    px(x, K, 6, top + 1, 10, 3);
    px(x, '#b8402a', 7, top + 1, 8, 2);
    // brazier flame
    px(x, K, cx - 2, top - 3, 4, 4);
    px(x, '#f08a2e', cx - 2, top - 7, 4, 5);
    px(x, '#ffd76a', cx - 1, top - 9, 2, 7);
    px(x, '#fff2c0', cx - 1, top - 4, 1, 3);
    px(x, '#f08a2e', 4, top - 5, 1, 2);
    px(x, '#ffd76a', 17, top - 4, 1, 2);
    px(x, K, cx - 2, top + 5, 4, 3);
    px(x, '#ffd76a', cx - 1, top + 5, 2, 2);
    px(x, '#5a3a30', 4, 24, 14, 1);
  } else {
    // stone spire with floating orb
    stoneShaft(x, cx, top, 25, tier >= 3 ? 12 : 10, '#b0a8c8', '#8a80a8', '#5f5680', K);
    // crenellated top
    px(x, K, 4, top - 2, 14, 3);
    px(x, robeHi, 5, top - 2, 3, 1);
    px(x, robeHi, 9, top - 2, 4, 1);
    px(x, robeHi, 14, top - 2, 3, 1);
    if (tier >= 2) {
      // pointed cap
      for (let i = 0; i < 6; i++) {
        const w = 10 - i * 2;
        px(x, K, cx - (w >> 1) - 1, top - 7 + i, w + 2, 1);
        px(x, robe, cx - (w >> 1), top - 7 + i, Math.max(1, w), 1);
        if (i < 4) px(x, robeHi, cx - (w >> 1), top - 7 + i, Math.max(1, w >> 1), 1);
      }
    }
    // floating crystal/orb
    const oy = top - (tier >= 2 ? 10 : 6);
    px(x, K, cx - 2, oy - 1, 4, 4);
    px(x, tier >= 4 ? '#ffe9a0' : '#6fe0e8', cx - 1, oy, 2, 2);
    px(x, '#ffffff', cx - 1, oy, 1, 1);
    if (tier >= 3) {
      px(x, '#9a8cf0', 3, top + 4, 2, 4);
      px(x, K, 2, top + 4, 4, 1);
      px(x, K, 2, top + 8, 4, 1);
    }
    if (tier >= 4) {
      px(x, '#f2c84b', 4, top + 2, 14, 1);
      px(x, '#f2c84b', cx - 1, top - 12, 2, 2);
      px(x, K, cx - 3, top + 5, 6, 4);
      px(x, '#ffe9a0', cx - 2, top + 6, 4, 2);
    } else if (tier >= 2) {
      px(x, K, cx - 1, top + 5, 2, 3);
      px(x, '#6fe0e8', cx - 1, top + 6, 2, 1);
    }
    // windows
    px(x, K, cx - 1, 21, 2, 3);
    px(x, robeHi, cx - 1, 22, 1, 1);
  }
}

function drawArtillery(x: CanvasRenderingContext2D, tier: number, spec: string | null, K: string): void {
  const cx = 11;
  const top = tier === 1 ? 14 : tier === 2 ? 12 : tier === 3 ? 10 : 8;

  // platform / fort
  if (tier === 1 || spec === 'dragon' || spec === 'quake') {
    woodShaft(x, cx, top, 25, tier === 1 ? 10 : 14, true, K);
  } else {
    stoneShaft(x, cx, top, 25, tier >= 4 ? 16 : 13, '#b8a890', '#8a7a66', '#5a4e40', K);
    for (let i = 0; i < 4; i++) {
      px(x, K, 3 + i * 4, top - 2, 4, 3);
      px(x, '#8a7a66', 4 + i * 4, top - 2, 2, 2);
    }
  }
  px(x, K, 3, top, 16, 2);
  px(x, '#6a5848', 4, top, 14, 1);

  const metal = '#6a7480';
  const metalHi = '#c6ccd4';
  const metalDk = '#3a424c';

  if (spec === 'drake' || tier >= 1) {
    // cannons
    const big = spec ? true : tier >= 4;
    const barrel = (bx: number, by: number, len: number, th: number, col: string, hi: string) => {
      // barrel angled up-right in chunky pixels
      px(x, K, bx - 1, by - 1, len + 2, th + 2);
      for (let i = 0; i < len; i++) {
        const yy = by + Math.floor(i * 0.45);
        px(x, col, bx + i, yy, 1, th);
        px(x, hi, bx + i, yy, 1, 1);
        px(x, metalDk, bx + i, yy + th - 1, 1, 1);
      }
      px(x, K, bx + len, by + Math.floor((len - 1) * 0.45) - 1, 2, th + 2);
      px(x, hi, bx + len, by + Math.floor((len - 1) * 0.45), 1, 2);
    };
    if (spec === 'dragon') {
      barrel(5, top - 8, 11, 5, '#b8402a', '#f2c84b');
      // dragon head muzzle
      px(x, K, 16, top - 6, 5, 5);
      px(x, '#e8683a', 17, top - 5, 3, 3);
      px(x, '#f2c84b', 18, top - 6, 1, 2);
      px(x, '#ffe9a0', 19, top - 4, 1, 1);
      // wings
      px(x, K, 2, top - 9, 4, 5);
      px(x, '#f08a2e', 3, top - 8, 2, 3);
    } else if (spec === 'quake') {
      // squat mortar tube pointing up
      px(x, K, 6, top - 9, 10, 10);
      px(x, '#7a5230', 7, top - 8, 8, 9);
      px(x, '#b08a58', 7, top - 8, 2, 9);
      px(x, '#3d2818', 13, top - 8, 2, 9);
      px(x, K, 8, top - 11, 6, 3);
      px(x, '#1b141c', 9, top - 11, 4, 2);
      px(x, '#f2b33d', 8, top - 10, 1, 1);
      px(x, '#f2b33d', 13, top - 10, 1, 1);
      px(x, '#f2b33d', 7, top - 2, 1, 2);
      px(x, '#6fe0e8', 15, top - 2, 1, 2);
      void barrel;
    } else if (tier === 1) {
      barrel(7, top - 4, 8, 4, metal, metalHi);
      // wheels
      px(x, K, 6, top + 1, 4, 4);
      px(x, '#7a5230', 7, top + 2, 2, 2);
      px(x, K, 13, top + 1, 4, 4);
      px(x, '#7a5230', 14, top + 2, 2, 2);
    } else if (tier === 2) {
      barrel(5, top - 5, 10, 4, metal, metalHi);
      px(x, K, 5, top + 2, 4, 4);
      px(x, '#7a5230', 6, top + 3, 2, 2);
      px(x, K, 13, top + 2, 4, 4);
      px(x, '#7a5230', 14, top + 3, 2, 2);
    } else {
      barrel(4, top - 7, 12, big ? 6 : 5, metal, metalHi);
      px(x, '#f2c84b', 4, top + 1, 14, 1);
      // cannonballs
      px(x, K, 4, 19, 3, 3);
      px(x, '#3a424c', 5, 20, 1, 1);
      px(x, K, 16, 19, 3, 3);
      px(x, '#3a424c', 17, 20, 1, 1);
      if (tier >= 4) {
        px(x, '#f2c84b', 3, top - 1, 16, 1);
        px(x, '#f06a4a', 15, top - 9, 3, 2);
        px(x, '#f06a4a', 14, top - 8, 5, 2);
      }
    }
  }
  // small crew flag for level 3+
  if (tier >= 3 && !spec) banner(x, 18, top - 5, '#c8423a', '#f06a5a', 4, K, 1);
  if (spec === 'drake') banner(x, 18, top - 8, '#f2c84b', '#ffe9a0', 4, K, 1);
}

// ----------------------------------------------------------------- props ----
const PROP_W = 28;
const PROP_H = 32;

export function propSprite(kind: string): HTMLCanvasElement {
  return cache(`prop:${kind}`, () => {
    const { c, x } = mk(PROP_W, PROP_H);
    const K = '#1b141c';
    const R = (col: string, a: number, b: number, w = 1, h = 1) => px(x, col, a, b, w, h);
    const circle = (col: string, cx0: number, cy0: number, r: number) => {
      x.fillStyle = col;
      for (let yy = -r; yy <= r; yy++) {
        const w = Math.floor(Math.sqrt(r * r - yy * yy));
        x.fillRect(cx0 - w, cy0 + yy, w * 2 + 1, 1);
      }
    };
    switch (kind) {
      case 'tree':
      case 'oak': {
        R(K, 12, 18, 4, 13);
        R('#7a5230', 13, 18, 2, 13);
        R('#5a3c24', 15, 20, 1, 11);
        circle(K, 14, 12, 9);
        circle('#2f6a3a', 14, 12, 8);
        circle('#3f8a4a', 12, 10, 5);
        circle('#57a64a', 10, 8, 3);
        R('#8fd18a', 8, 7, 2, 1);
        R('#8fd18a', 11, 5, 2, 1);
        break;
      }
      case 'pine': {
        R(K, 12, 22, 4, 9);
        R('#6a4a30', 13, 23, 2, 8);
        for (let i = 0; i < 3; i++) {
          const wt = 4 + i * 3;
          const yb = 8 + i * 6;
          for (let j = 0; j < 7; j++) {
            const w = Math.max(1, wt - Math.abs(j - 3) * ((wt / 3) | 0) + 1);
            R(K, 14 - w - 1, yb - 6 + j, w * 2 + 2, 1);
            R(i === 0 ? '#3f8a6a' : '#2f7a5a', 14 - w, yb - 6 + j, w * 2, 1);
            if (j < 3) R('#e8f4f8', 14 - w, yb - 6 + j, Math.max(1, w), 1);
          }
        }
        break;
      }
      case 'deadtree': {
        R(K, 12, 14, 4, 17);
        R('#5a4638', 13, 14, 2, 17);
        R(K, 8, 10, 5, 3);
        R('#5a4638', 9, 11, 4, 1);
        R(K, 15, 7, 5, 3);
        R('#5a4638', 16, 8, 4, 1);
        R(K, 10, 4, 3, 7);
        R('#5a4638', 11, 4, 1, 7);
        R('#6a5648', 5, 6, 4, 1);
        R('#6a5648', 20, 12, 4, 1);
        break;
      }
      case 'bush': {
        circle(K, 14, 26, 6);
        circle('#2f6a3a', 14, 26, 5);
        circle('#3f8a4a', 12, 24, 3);
        R('#8fd18a', 10, 22, 2, 1);
        circle('#b83a4a', 17, 25, 1);
        break;
      }
      case 'rock': {
        R(K, 6, 21, 16, 9);
        R('#8a8f98', 7, 20, 14, 9);
        R('#b8bec6', 9, 19, 8, 4);
        R('#6a6f78', 7, 27, 14, 2);
        R(K, 11, 18, 6, 2);
        R('#b8bec6', 12, 18, 4, 1);
        break;
      }
      case 'brazier': {
        R(K, 10, 22, 8, 8);
        R('#5a606a', 11, 23, 6, 6);
        R('#8a9098', 11, 23, 2, 6);
        R(K, 8, 19, 12, 4);
        R('#6a7078', 9, 20, 10, 2);
        R('#f08a2e', 11, 14, 6, 6);
        R('#ffd76a', 12, 12, 4, 7);
        R('#fff2c0', 13, 15, 2, 4);
        R('#f06a4a', 10, 16, 1, 3);
        R('#f06a4a', 17, 15, 1, 3);
        break;
      }
      case 'campfire': {
        R(K, 6, 26, 16, 4);
        R('#7a5230', 7, 26, 14, 2);
        R('#5a3c24', 9, 25, 4, 3);
        R('#5a3c24', 15, 25, 4, 3);
        R('#f08a2e', 11, 18, 6, 8);
        R('#ffd76a', 12, 15, 4, 9);
        R('#fff2c0', 13, 19, 2, 4);
        R('#f06a4a', 10, 21, 1, 4);
        R('#f06a4a', 17, 20, 1, 4);
        break;
      }
      case 'forgefire': {
        R(K, 5, 22, 18, 8);
        R('#4a4640', 6, 22, 16, 7);
        R('#6a6660', 6, 22, 16, 1);
        R('#f08a2e', 8, 14, 12, 8);
        R('#ffb84a', 10, 10, 8, 10);
        R('#ffe9a0', 12, 12, 4, 8);
        R('#fff6d8', 13, 16, 2, 4);
        R('#6fe0e8', 8, 20, 2, 2);
        break;
      }
      case 'lavafall': {
        R(K, 4, 2, 20, 4);
        R('#5a2a2a', 5, 3, 18, 2);
        R('#f08a2e', 7, 6, 14, 24);
        R('#ffd76a', 9, 6, 4, 24);
        R('#ffb84a', 14, 8, 3, 22);
        R('#fff2c0', 9, 10, 1, 18);
        R('rgba(30,16,24,0.5)', 6, 26, 16, 4);
        break;
      }
      case 'obsidian': {
        R(K, 8, 16, 8, 14);
        R('#2e2434', 9, 16, 6, 14);
        R('#5a4a68', 10, 17, 2, 11);
        R(K, 14, 10, 6, 20);
        R('#241c2c', 15, 10, 4, 20);
        R('#6a5a80', 15, 12, 1, 14);
        R('#f08a2e', 17, 22, 1, 3);
        break;
      }
      case 'icecrystal': {
        R(K, 9, 8, 8, 22);
        R('#8fd8f0', 10, 10, 6, 20);
        R('#d8f4ff', 11, 10, 2, 18);
        R('#5fb0d8', 14, 14, 2, 16);
        R(K, 4, 18, 6, 12);
        R('#6fc0e0', 5, 19, 4, 11);
        R('#d8f4ff', 6, 19, 1, 10);
        R(K, 18, 20, 6, 10);
        R('#6fc0e0', 19, 21, 4, 9);
        R('#d8f4ff', 20, 22, 1, 7);
        break;
      }
      case 'glowshroom': {
        R(K, 6, 24, 4, 6);
        R('#d8e8d0', 7, 24, 2, 6);
        R(K, 4, 20, 8, 5);
        circle('#6fe0c8', 8, 21, 3);
        R('#d8fff4', 6, 19, 2, 1);
        R(K, 16, 26, 4, 4);
        R('#d8e8d0', 17, 26, 2, 4);
        R(K, 14, 22, 8, 5);
        circle('#b06ae0', 18, 23, 3);
        R('#f0d8ff', 16, 21, 2, 1);
        break;
      }
      case 'haystack': {
        R(K, 5, 18, 18, 11);
        R('#d9a441', 6, 19, 16, 10);
        R('#f2c84b', 8, 16, 12, 4);
        R('#ffe08a', 10, 15, 8, 2);
        R('#b8862e', 7, 25, 14, 2);
        R('#b8862e', 9, 21, 1, 4);
        R('#b8862e', 14, 22, 1, 4);
        R('#b8862e', 18, 21, 1, 4);
        break;
      }
      case 'fence': {
        for (let i = 0; i < 4; i++) {
          R(K, 3 + i * 6, 16, 4, 13);
          R('#8a6a44', 4 + i * 6, 16, 2, 13);
          R('#b08a58', 4 + i * 6, 16, 1, 13);
        }
        R(K, 1, 19, 26, 3);
        R('#8a6a44', 2, 19, 24, 2);
        R(K, 1, 25, 26, 3);
        R('#8a6a44', 2, 25, 24, 2);
        break;
      }
      case 'signpost': {
        R(K, 13, 12, 4, 19);
        R('#8a6a44', 14, 12, 2, 19);
        R(K, 4, 8, 20, 9);
        R('#b08a58', 5, 9, 18, 7);
        R('#8a6a44', 5, 15, 18, 1);
        R('#5a3c24', 8, 11, 10, 1);
        R('#5a3c24', 8, 13, 7, 1);
        R(K, 1, 26, 4, 4);
        break;
      }
      case 'banner': {
        R(K, 13, 3, 2, 28);
        R('#8a6a44', 13, 3, 1, 28);
        R('#f2c84b', 13, 2, 2, 2);
        // crimson banner with ember sigil
        R(K, 14, 5, 10, 14);
        R('#c8423a', 15, 6, 8, 12);
        R('#f06a5a', 15, 6, 2, 12);
        R('#8a2626', 21, 6, 2, 12);
        R('#f2c84b', 18, 9, 2, 4);
        R('#ffe9a0', 17, 10, 4, 2);
        R('#c8423a', 17, 19, 2, 2);
        R('#c8423a', 19, 19, 2, 1);
        R('#c8423a', 21, 19, 2, 2);
        break;
      }
      case 'deadbanner': {
        R(K, 13, 4, 2, 27);
        R('#5a4638', 13, 4, 1, 27);
        R(K, 14, 6, 9, 12);
        R('#4a3a44', 15, 7, 7, 10);
        R('#6a3a3a', 16, 9, 5, 3);
        R('#2a2028', 17, 12, 3, 4);
        R('#4a3a44', 16, 17, 2, 3);
        R('#4a3a44', 20, 17, 2, 2);
        R('#f08a2e', 18, 10, 1, 2);
        break;
      }
      case 'ruinedpillar': {
        R(K, 8, 8, 12, 22);
        R('#8a8490', 9, 8, 10, 22);
        R('#b8b2c0', 9, 8, 2, 22);
        R('#5f5a68', 16, 8, 3, 22);
        R(K, 8, 8, 12, 3);
        R('#a8a2b0', 9, 8, 10, 1);
        R('#6a6474', 9, 14, 10, 1);
        R('#6a6474', 9, 21, 10, 1);
        R(K, 17, 4, 6, 6);
        R('#8a8490', 18, 5, 4, 4);
        R('#5f5a68', 11, 26, 4, 2);
        break;
      }
      case 'statue': {
        R(K, 5, 24, 18, 6);
        R('#7a808a', 6, 25, 16, 5);
        R('#9aa0aa', 6, 25, 16, 1);
        // knight statue
        R(K, 11, 8, 6, 16);
        R('#9aa2ac', 12, 8, 4, 16);
        R('#c6ccd4', 12, 8, 1, 16);
        R(K, 9, 4, 10, 8);
        R('#aab2bc', 10, 5, 6, 6);
        R('#c6ccd4', 10, 5, 2, 5);
        R('#6a7480', 10, 8, 6, 1);
        R(K, 6, 10, 5, 4);
        R('#9aa2ac', 7, 10, 3, 3);
        R(K, 17, 2, 2, 18);
        R('#8a9098', 17, 2, 1, 18);
        R('#5a606a', 15, 8, 6, 2);
        R('#6a9a6a', 9, 26, 3, 1);
        break;
      }
      case 'totem': {
        R(K, 9, 4, 10, 26);
        R('#7a5230', 10, 5, 8, 25);
        R('#a97645', 10, 5, 2, 25);
        R('#5a3c24', 16, 5, 2, 25);
        R(K, 11, 8, 2, 2);
        R('#ffd76a', 11, 8, 2, 2);
        R(K, 15, 8, 2, 2);
        R('#ffd76a', 15, 8, 2, 2);
        R('#3d2c20', 12, 12, 4, 1);
        R('#c8423a', 12, 13, 1, 2);
        R('#c8423a', 15, 13, 1, 2);
        R(K, 5, 5, 4, 9);
        R('#3fa6a0', 6, 6, 2, 7);
        R(K, 19, 5, 4, 9);
        R('#e05a8a', 20, 6, 2, 7);
        R('#f2c84b', 10, 18, 8, 2);
        R('#3d2c20', 12, 22, 4, 2);
        break;
      }
      case 'frostgate': {
        R(K, 2, 6, 8, 24);
        R('#8aa8c0', 3, 7, 6, 23);
        R('#cfe6f5', 3, 7, 2, 23);
        R('#5f7f98', 7, 7, 2, 23);
        R(K, 18, 6, 8, 24);
        R('#8aa8c0', 19, 7, 6, 23);
        R('#cfe6f5', 19, 7, 2, 23);
        R('#5f7f98', 23, 7, 2, 23);
        R(K, 2, 4, 24, 5);
        R('#9ab8d0', 3, 5, 22, 3);
        R('#d8f0ff', 3, 5, 22, 1);
        R(K, 8, 4, 12, 2);
        R('#6fe0c8', 12, 8, 4, 4);
        R('#d8fff4', 13, 9, 2, 2);
        R('#6fe0c8', 4, 12, 1, 8);
        R('#6fe0c8', 22, 12, 1, 8);
        break;
      }
      case 'chainpost': {
        R(K, 5, 10, 5, 20);
        R('#5a606a', 6, 10, 3, 20);
        R('#8a9098', 6, 10, 1, 20);
        R(K, 18, 10, 5, 20);
        R('#5a606a', 19, 10, 3, 20);
        R('#8a9098', 19, 10, 1, 20);
        R('#3a3f48', 10, 14, 8, 1);
        for (let i = 0; i < 4; i++) R('#8a9098', 10 + i * 2, 13 + (i % 2), 2, 3);
        R('#f2c84b', 6, 16, 1, 1);
        R('#f2c84b', 21, 16, 1, 1);
        break;
      }
      case 'windmill': {
        R(K, 11, 8, 7, 23);
        R('#d8c8a8', 12, 8, 5, 23);
        R('#b09a78', 12, 8, 1, 23);
        R('#8a7458', 15, 10, 2, 21);
        R(K, 10, 6, 9, 4);
        R('#8a5a3a', 11, 7, 7, 2);
        R('#e8d8b8', 13, 12, 2, 3);
        R('#5a3c24', 13, 17, 2, 5);
        R('#5a3c24', 11, 22, 2, 4);
        R('#f08a2e', 12, 23, 2, 3);
        // sails (diagonal cross)
        for (let i = 0; i < 9; i++) {
          R(K, 8 + i, 4 + i, 2, 2);
          R('#f4ead8', 9 + i, 5 + i, 1, 1);
          R(K, 16 - i, 4 + i, 2, 2);
          R('#f4ead8', 16 - i, 5 + i, 1, 1);
        }
        R(K, 12, 8, 4, 4);
        R('#f2c84b', 13, 9, 2, 2);
        break;
      }
      case 'anvil': {
        R(K, 6, 22, 16, 8);
        R('#5a4a3a', 7, 23, 14, 6);
        R('#7a6a58', 7, 23, 14, 1);
        R(K, 5, 14, 18, 7);
        R('#3a424c', 6, 15, 16, 5);
        R('#8a96a4', 6, 15, 16, 1);
        R(K, 3, 15, 4, 4);
        R('#3a424c', 4, 16, 3, 2);
        R('#f08a2e', 12, 10, 3, 3);
        R('#ffd76a', 13, 9, 1, 2);
        break;
      }
      case 'bones': {
        R(K, 8, 24, 10, 4);
        R('#e8e4d4', 9, 25, 8, 2);
        R(K, 6, 20, 6, 5);
        R('#e8e4d4', 7, 21, 4, 3);
        R('#1b141c', 8, 22, 1, 1);
        R('#1b141c', 10, 22, 1, 1);
        R('#e8e4d4', 14, 21, 1, 5);
        R('#e8e4d4', 18, 23, 5, 1);
        R('#e8e4d4', 20, 22, 1, 3);
        break;
      }
      case 'oldstone': {
        R(K, 6, 18, 16, 12);
        R('#8a8490', 7, 18, 14, 12);
        R('#b8b2c0', 7, 18, 14, 2);
        R('#5f5a68', 7, 27, 14, 3);
        R('#6a6474', 11, 21, 1, 6);
        R('#6a6474', 16, 22, 4, 1);
        R('#3f8a4a', 8, 26, 5, 2);
        break;
      }
      default: {
        // generic pillar / marker
        R(K, 10, 8, 8, 22);
        R('#7a808a', 11, 8, 6, 22);
        R('#9aa0aa', 11, 8, 2, 22);
        R('#5a606a', 15, 8, 2, 22);
        R(K, 8, 6, 12, 3);
        R('#9aa0aa', 9, 7, 10, 1);
        break;
      }
    }
    return c;
  });
}

/** small icon-ish prop for menus */
export function menuEmblem(size = 64): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const x = c.getContext('2d')!;
  x.imageSmoothingEnabled = false;
  const s = size / 16;
  // shield with flame
  const R = (col: string, a: number, b: number, w: number, h: number) => {
    x.fillStyle = col;
    x.fillRect(a * s, b * s, w * s, h * s);
  };
  R('#1b141c', 3, 1, 10, 12);
  R('#f2c84b', 4, 1, 8, 2);
  R('#c8423a', 4, 3, 8, 7);
  R('#f06a5a', 4, 3, 8, 1);
  R('#1b141c', 4, 10, 8, 1);
  R('#f2c84b', 5, 10, 2, 2);
  R('#f2c84b', 9, 10, 2, 2);
  R('#1b141c', 6, 11, 4, 2);
  R('#1b141c', 7, 12, 2, 2);
  R('#ffe9a0', 7, 4, 2, 4);
  R('#ffd76a', 6, 6, 4, 2);
  R('#f08a2e', 6, 8, 4, 1);
  return c;
}

/** data URL preview for codex / build menus */
export function spriteDataUrl(key: string, scale = 3, bg?: string, pad = 0): string {
  let src: HTMLCanvasElement;
  if (key.startsWith('enemy:')) src = enemySprite(key.slice(6));
  else if (key === 'hero') src = heroSprite();
  else if (key.startsWith('soldier:')) {
    const [, kind, a, b] = key.split(':');
    src = soldierSprite(kind as 'barracks' | 'guardian', Number(a) || 1, b && b !== 'null' ? b : null);
  } else if (key.startsWith('tower:')) {
    const [, id, lv, sp] = key.split(':');
    src = towerSprite(id as TowerId, Number(lv) || 1, sp && sp !== 'null' ? sp : null);
  } else src = propSprite(key.replace(/^prop:/, ''));
  const c = document.createElement('canvas');
  c.width = src.width * scale + pad * 2;
  c.height = src.height * scale + pad * 2;
  const x = c.getContext('2d')!;
  x.imageSmoothingEnabled = false;
  if (bg) {
    x.fillStyle = bg;
    x.fillRect(0, 0, c.width, c.height);
  }
  x.drawImage(src, pad, pad, src.width * scale, src.height * scale);
  return c.toDataURL('image/png');
}
