// ============================================================================
// Emberguard — sprite facade
// Public sprite API kept stable for the renderer & menus. Characters and
// towers live in ./actors and ./towers (hi-detail art painted with ./art);
// this file caches them, owns the 28 scenery props and the menu emblem.
// ============================================================================
import { Art, C, INK } from './art';
import type { TowerId } from '../core/types';
import { buildEnemySprite, heroCanvas, troopSprite } from './actors';
import { buildEmblem, buildTowerSprite } from './towers';

const cached = new Map<string, HTMLCanvasElement>();
function cache(key: string, make: () => HTMLCanvasElement): HTMLCanvasElement {
  let c = cached.get(key);
  if (!c) {
    c = make();
    cached.set(key, c);
  }
  return c;
}

export function enemySprite(id: string): HTMLCanvasElement {
  return cache(`enemy:${id}`, () => buildEnemySprite(id, 0));
}

export function heroSprite(id = 'arthur'): HTMLCanvasElement {
  return cache(`hero:${id}`, () => heroCanvas(id));
}

export function soldierSprite(kind: 'barracks' | 'guardian', level: number, spec: string | null): HTMLCanvasElement {
  return cache(`soldier:${kind}:${level}:${spec ?? ''}`, () => troopSprite(kind, level, spec));
}

export function towerSprite(towerId: TowerId, level: number, spec: string | null): HTMLCanvasElement {
  return cache(`tower:${towerId}:${level}:${spec ?? ''}`, () => buildTowerSprite(towerId, level, spec));
}

// ================================================================ scenery ===
const PW = 28;
const PH = 32;

function propPaint(kind: string): HTMLCanvasElement {
  const a = new Art(PW, PH);
  const {
    bone, boneDk, steel, steelHi, steelDk, iron, ironHi, ironDk, gold, goldHi, goldDk,
    wood, woodHi, woodDk, woodDeep, crimson, crimsonHi, crimsonDk, ember, emberHi, emberHot, fire,
    snow, ice, iceHi, purple, purpleHi, purpleDk, teal, tealHi, arcane,
  } = C;
  const ground = (w: number, col = '#00000055') => a.ell(col, 14, 29, w, 2);

  switch (kind) {
    case 'tree':
    case 'oak': {
      // broad oak: gnarled trunk, 3-tier canopy with highlight clusters
      ground(10, 'rgba(8,14,8,0.34)');
      a.r(woodDeep, 12, 20, 4, 11).r(woodDk, 13, 20, 3, 11).r(wood, 13, 21, 1, 9).r(woodHi, 12, 27, 1, 2);
      a.r(woodDk, 10, 24, 2, 2).r(woodDk, 16, 25, 2, 2);
      a.ell('#2f5a2c', 14, 15, 11, 9).ell('#3f7a36', 13, 14, 10, 7.5).ell('#57993f', 11, 11, 6.5, 4.5);
      a.ell('#6fb34e', 9, 9, 4, 2.6).ell('#6fb34e', 17, 13, 3, 2).ell('#8ccf62', 8, 8, 2, 1.4);
      a.ell('#274d26', 19, 19, 5, 3).ell('#274d26', 14, 21, 7, 2.4);
      for (let i = 0; i < 6; i++) a.p('#a5dd72', 6 + ((i * 7) % 13), 6 + ((i * 5) % 7));
      break;
    }
    case 'pine': {
      // snow-dusted conifer, alternating boughs
      ground(8, 'rgba(8,14,8,0.32)');
      a.r(woodDeep, 13, 24, 2, 7).r(woodDk, 13, 24, 1, 6);
      for (let i = 0; i < 4; i++) {
        const yTop = 3 + i * 5;
        const half = 3 + i * 2.4;
        const cy = yTop + 5;
        a.ell(i % 2 ? '#2d6a45' : '#28603f', 14, cy, half, 4.4);
        a.ell('#3b8455', 13, cy - 1, half - 1.4, 2.8);
        a.r('#48966a', Math.round(14 - half + 1), cy - 2, 2, 1);
        if (i < 3) a.r('#eef6fb', Math.round(14 - half * 0.55), cy - 4, Math.round(half * 0.9), 1);
      }
      a.ell('#eef6fb', 12, 4, 2.4, 1.4).r('#cfe2f0', 9, 8, 3, 1).r('#cfe2f0', 16, 13, 4, 1).r('#cfe2f0', 7, 19, 4, 1);
      a.r(woodDarkTone(woodDeep), 12, 25, 1, 5);
      break;
    }
    case 'deadtree': {
      // charred dead tree, crooked claws, glowing ember hole
      ground(9, 'rgba(8,8,10,0.36)');
      const k1 = '#3a2c2e', k2 = '#57433e', k3 = '#241b1e';
      a.r(k1, 12, 14, 4, 16).r(k2, 13, 15, 2, 14).r(k3, 15, 18, 1, 11).r(k3, 12, 16, 1, 12);
      a.ln(k1, 13, 13, 6, 6, 2).ln(k2, 12, 12, 7, 7, 1); a.ln(k1, 7, 7, 3, 6, 1).ln(k1, 7, 7, 8, 3, 1);
      a.ln(k1, 15, 12, 22, 5, 2).ln(k2, 16, 11, 21, 6, 1); a.ln(k1, 22, 6, 25, 7, 1).ln(k1, 22, 6, 20, 2, 1);
      a.ln(k1, 14, 18, 20, 14, 1).ln(k1, 12, 21, 7, 18, 1);
      a.p(k3, 14, 22).p(k3, 12, 24).p(k3, 14, 26).p(k3, 13, 20).p(k3, 11, 21);
      a.p(ember, 14, 17).p(emberHi, 14, 16).p(fire, 15, 17);
      break;
    }
    case 'bush': {
      ground(7, 'rgba(8,14,8,0.28)');
      a.ell('#2f5a2c', 14, 24, 9, 5).ell('#3f7a36', 12, 22, 7, 4.4).ell('#57993f', 10, 20, 4.5, 2.8);
      a.ell('#74b552', 8, 19, 2.4, 1.4).p('#a5dd72', 7, 18).p('#a5dd72', 11, 19);
      a.ell('#274d26', 19, 26, 4, 2.4);
      for (let i = 0; i < 7; i++) a.p(i % 2 ? '#e85b5b' : '#ffd76a', 6 + ((i * 5) % 15), 19 + ((i * 3) % 6));
      break;
    }
    case 'rock': {
      ground(8, 'rgba(8,8,10,0.32)');
      a.ell('#5d5a66', 15, 23, 9, 6).ell('#7d7a88', 13, 21, 7, 5).ell('#9a96a6', 11, 19, 4.5, 3);
      a.ell('#b8b4c4', 9, 17, 2.4, 1.4).r('#4a4752', 18, 25, 5, 2);
      a.ln('#4a4752', 14, 18, 17, 23, 1).ln('#6a6774', 11, 22, 15, 24, 1);
      a.p('#4f8a4a', 6, 25).p('#5f9a55', 7, 24).p('#6faa5f', 8, 25);
      a.r('#f0f6fb', 12, 16, 5, 2).r('#cfe2f0', 12, 18, 7, 1);
      break;
    }
    case 'brazier': {
      ground(6, 'rgba(8,6,10,0.34)');
      a.r(ironDk, 11, 25, 6, 2);
      a.r(iron, 13, 20, 2, 6).r(ironHi, 13, 20, 1, 5);
      a.r(ironDk, 12, 27, 4, 2).r(iron, 10, 29, 8, 2).r(ironHi, 10, 29, 8, 1);
      a.ell(ironDk, 14, 18, 6, 3).ell(iron, 14, 17, 5.4, 2.4).ell(ironHi, 14, 16, 4.4, 1.2);
      a.ell(ember, 14, 13, 3.4, 4.4).ell(emberHi, 14, 12, 2.2, 3).ell(emberHot, 14, 11, 1, 1.8).p(fire, 11, 13).p(fire, 17, 12);
      a.p('#ffb040', 10, 8).p('#ffe08a', 18, 6).p(emberHi, 15, 5);
      break;
    }
    case 'campfire': {
      ground(9, 'rgba(8,6,10,0.3)');
      a.ell('#6a6670', 14, 28, 9, 2.4).ell('#8a8694', 14, 27, 7.4, 1.6);
      a.ln(woodDeep, 8, 27, 18, 23, 2).ln(wood, 9, 26, 17, 23, 1);
      a.ln(woodDarkTone(woodDeep), 20, 27, 10, 23, 2).ln(woodHi, 19, 26, 11, 23, 1);
      a.ell(fire, 14, 20, 5, 5.4).ell(ember, 14, 19, 3.8, 4.4).ell(emberHi, 14, 18, 2.2, 3).ell(emberHot, 14, 17, 1, 1.8);
      a.p('#ffb040', 10, 15).p('#ffe08a', 18, 13).p(emberHi, 12, 11).p(emberHi, 16, 9);
      break;
    }
    case 'forgefire': {
      // forge hearth: brick hood, glowing maw, anvil glow
      a.r('#4a3a36', 4, 9, 20, 19).r('#6a544a', 5, 10, 18, 17);
      a.r('#8a6e5e', 5, 10, 18, 2).r('#5a463e', 5, 13, 18, 1).r('#5a463e', 5, 17, 18, 1).r('#5a463e', 5, 21, 18, 1);
      a.r('#3a2c28', 8, 19, 12, 8);
      a.ell(fire, 14, 24, 5, 3.4).ell(ember, 14, 24, 3.6, 2.6).ell(emberHi, 14, 23, 2, 1.6);
      a.ell(ironDk, 14, 15, 4, 3.4).ell(iron, 14, 14, 3, 2.4).ell(ironHi, 13, 13, 1.8, 1);
      a.r(ironDk, 11, 18, 6, 2).r(iron, 11, 18, 6, 1);
      a.r(ember, 10, 11, 8, 1).r(emberHi, 11, 10, 4, 1);
      a.p('#ffb040', 9, 6).p('#ffe08a', 17, 5).p(emberHi, 13, 4);
      break;
    }
    case 'lavafall': {
      // basalt ledge with molten pour pooling below
      a.r('#2c2228', 3, 8, 22, 10).r('#493a3c', 4, 9, 20, 3).r('#6a5652', 5, 9, 12, 1);
      a.r('#2c2228', 6, 15, 16, 4);
      a.r('#7a2a1e', 10, 16, 8, 3);
      a.r(fire, 11, 16, 2, 13).r(ember, 13, 16, 3, 14).r(emberHi, 14, 17, 1, 11).r(fire, 16, 18, 2, 10);
      a.r('#ffe08a', 13, 18, 1, 4).r(emberHi, 15, 24, 1, 3);
      a.ell(fire, 14, 28, 9, 2.8).ell(ember, 14, 27, 6, 1.8).ell(emberHi, 13, 27, 3, 1);
      a.p('#ffb040', 8, 8).p('#ffe08a', 21, 6).p(ember, 14, 4);
      break;
    }
    case 'obsidian': {
      ground(8, 'rgba(4,4,8,0.36)');
      a.ln('#3a2c48', 8, 28, 10, 10, 2).ln('#584a6a', 9, 24, 10, 12, 1);
      a.r('#2c2238', 11, 14, 5, 15).r('#6a5a88', 12, 16, 1, 11).r('#9a8ac0', 12, 18, 1, 4).r('#3a2c48', 15, 18, 1, 10);
      a.ln('#2c2238', 15, 26, 22, 12, 3).ln('#5a4a7a', 16, 24, 21, 14, 1).ln('#a898d8', 17, 22, 19, 18, 1);
      a.ln('#3a2c48', 8, 27, 4, 18, 2).ln('#7a6aa0', 6, 20, 7, 23, 1);
      a.p(ember, 12, 25).p(emberHi, 12, 24).p(ember, 19, 21);
      break;
    }
    case 'icecrystal': {
      ground(8, 'rgba(30,60,90,0.28)');
      a.ln('#3f88b8', 14, 29, 10, 8, 3).r('#6ec4e8', 9, 9, 2, 16).r('#c8f4ff', 9, 10, 1, 10);
      a.ln('#3f88b8', 15, 29, 21, 6, 3).r(ice, 19, 7, 2, 18).r('#e8fbff', 19, 8, 1, 12);
      a.ln('#2f78a8', 14, 28, 14, 3, 3).r(iceHi, 13, 4, 2, 18).r('#aee6ff', 15, 8, 1, 14);
      a.ln('#5ab4dc', 13, 28, 6, 18, 2).r('#aee6ff', 7, 19, 1, 7);
      a.r('#f4fdff', 13, 5, 1, 4).p('#f4fdff', 19, 10).p('#f4fdff', 8, 15);
      a.r(snow, 6, 28, 16, 2);
      break;
    }
    case 'glowshroom': {
      ground(7, 'rgba(10,20,14,0.3)');
      a.r('#3a5a52', 9, 21, 2, 8).r(tealHi, 9, 22, 1, 5);
      a.ell('#2f8a86', 10, 19, 6, 4.4).ell(teal, 10, 18, 5, 3.4).ell(tealHi, 9, 17, 3, 2);
      a.p('#d8fff8', 7, 16).p('#d8fff8', 11, 17).p('#d8fff8', 9, 15);
      a.r('#3a5a52', 18, 24, 2, 5).r(tealHi, 18, 25, 1, 3);
      a.ell('#2f8a86', 19, 22, 4, 3).ell(teal, 19, 21, 3.2, 2.2).p('#d8fff8', 18, 20).p('#d8fff8', 20, 21);
      a.p(tealHi, 5, 12).p(tealHi, 23, 15).p('#d8fff8', 14, 9);
      break;
    }
    case 'haystack': {
      ground(10, 'rgba(30,20,6,0.3)');
      a.ell(goldDk, 14, 25, 10, 6).ell(gold, 13, 23, 9, 5.4).ell(goldHi, 11, 20, 5, 2.6);
      a.ln(goldDk, 6, 24, 22, 22, 1).ln(goldDk, 7, 28, 21, 26, 1).ln(goldDk, 10, 18, 18, 24, 1);
      a.ln('#b8862e', 14, 17, 14, 29, 1).ln(goldHi, 9, 21, 12, 20, 1);
      a.r(crimsonDk, 12, 15, 5, 1).r(crimson, 12, 14, 5, 1);
      a.p(goldHi, 7, 22).p(goldHi, 16, 25);
      break;
    }
    case 'fence': {
      ground(11, 'rgba(8,10,8,0.26)');
      a.r(woodDarkTone(woodDeep), 1, 18, 27, 3).r(wood, 2, 18, 25, 2).r(woodHi, 2, 18, 25, 1);
      a.r(woodDarkTone(woodDeep), 1, 24, 27, 2).r(woodDk, 2, 24, 25, 1);
      for (const x of [3, 9, 15, 21, 25]) {
        a.r(woodDeep, x, 12, 3, 18).r(woodDk, x, 13, 2, 16).r(wood, x, 13, 1, 13).r(woodHi, x, 12, 2, 1);
        a.p(woodHi, x, 13);
      }
      a.p('#4f8a4a', 26, 28).p(woodHi, 7, 21);
      break;
    }
    case 'signpost': {
      ground(6, 'rgba(8,10,8,0.28)');
      a.r(woodDeep, 13, 12, 3, 18).r(woodDk, 13, 12, 2, 17).r(wood, 13, 13, 1, 13);
      a.r('#2e2018', 4, 7, 21, 9).r(wood, 5, 8, 19, 7).r(woodHi, 5, 8, 19, 1).r(woodDk, 5, 14, 19, 1);
      a.r('#e8c26a', 7, 10, 9, 1).r('#e8c26a', 7, 12, 6, 1);
      a.ln('#2e2018', 22, 7, 26, 11, 2).r('#2e2018', 22, 12, 5, 1);
      a.r(steelDk, 15, 17, 9, 6).r(steel, 16, 18, 7, 4).r(steelHi, 16, 18, 7, 1);
      a.r(crimsonDk, 18, 20, 5, 1).r(ember, 19, 19, 2, 2);
      break;
    }
    case 'banner': {
      ground(5, 'rgba(8,8,10,0.3)');
      a.r(steelDk, 13, 3, 2, 27).r(steel, 13, 4, 1, 22).r(gold, 12, 2, 4, 2).r(goldHi, 13, 2, 2, 1);
      a.r(gold, 15, 5, 10, 2).r(goldHi, 15, 5, 10, 1);
      a.r(crimsonDk, 16, 7, 10, 15).r(crimson, 17, 7, 9, 13).r(crimsonHi, 17, 7, 9, 1);
      a.r(crimsonDk, 16, 22, 10, 1);
      a.ln(crimsonDk, 16, 23, 18, 26, 2).ln(crimsonDk, 25, 23, 23, 26, 2);
      a.r(gold, 20, 10, 3, 6).r(emberHi, 21, 11, 1, 4).r(ember, 19, 13, 5, 2);
      a.ln(gold, 17, 20, 25, 20, 1);
      a.r(gold, 11, 28, 6, 2).r(goldHi, 11, 28, 6, 1);
      break;
    }
    case 'deadbanner': {
      ground(5, 'rgba(8,8,10,0.3)');
      a.r('#3a3040', 9, 5, 2, 25).r('#6a5a76', 9, 6, 1, 20).r('#a898c0', 9, 5, 1, 3);
      a.r('#2a2230', 11, 6, 12, 12).r(purpleDk, 12, 7, 10, 9).r(purple, 12, 7, 10, 1);
      a.ln('#2a2230', 11, 18, 13, 22, 2).ln('#2a2230', 22, 18, 20, 25, 2); a.ln(purpleDk, 17, 19, 16, 26, 2);
      a.ell('#1a1420', 17, 12, 3.4, 3.6).ell(purpleHi, 17, 12, 2.4, 2.8);
      a.p(ember, 16, 11).p(emberHi, 17, 12).p(ember, 18, 11);
      a.ln('#8a8490', 6, 28, 15, 26, 1).p(boneDk, 4, 29).p(boneDk, 17, 29);
      break;
    }
    case 'ruinedpillar': {
      ground(9, 'rgba(8,8,10,0.32)');
      a.r('#5a5662', 7, 26, 15, 4).r('#7d7888', 8, 26, 13, 2).r('#9a96a6', 8, 26, 13, 1);
      a.r('#6a6674', 9, 12, 11, 15).r('#8d8898', 10, 12, 4, 15).r('#b0aabc', 10, 12, 2, 15).r('#4a4652', 17, 12, 3, 15);
      for (let i = 0; i < 4; i++) a.r('#4a4652', 9, 15 + i * 3, 11, 1);
      a.r('#4a4652', 8, 9, 13, 3).r('#8d8898', 9, 8, 9, 2).r('#b0aabc', 9, 8, 5, 1);
      a.ln('#4a4652', 18, 10, 21, 6, 2).r('#6a6674', 8, 18, 2, 8).ln('#6a6674', 6, 24, 8, 22, 1);
      a.p('#4f8a4a', 12, 13).p('#5f9a55', 13, 14).p('#6faa5f', 18, 24).p('#4f8a4a', 19, 25);
      break;
    }
    case 'statue': {
      // guardian statue of the old kingdom on a stone plinth
      ground(9, 'rgba(8,8,10,0.34)');
      a.r('#4a4652', 6, 24, 16, 6).r('#7d7888', 7, 24, 14, 5).r('#9a96a6', 7, 24, 14, 1).r('#5a5662', 7, 28, 14, 1);
      a.r('#6a6674', 9, 22, 10, 3).r('#8d8898', 9, 22, 10, 1);
      a.ell('#8d8898', 14, 15, 5, 6).ell('#b0aabc', 12, 13, 3, 3.4).ell('#6a6674', 16, 16, 3, 4);
      a.ell('#b0aabc', 14, 9, 3.4, 3.4).r('#6a6674', 16, 9, 2, 3);
      a.r('#5a5662', 11, 7, 7, 2).r('#9a96a6', 11, 7, 7, 1);
      a.ln('#b0aabc', 17, 12, 23, 17, 2).ln('#8d8898', 17, 12, 22, 16, 1); a.ln('#b0aabc', 22, 17, 23, 11, 1);
      a.ell('#6a6674', 9, 16, 3, 4.4).ell('#9a96a6', 9, 15, 1.6, 2);
      a.p('#4f8a4a', 8, 23).p('#5f9a55', 18, 22).p('#6faa5f', 19, 21).p('#4f8a4a', 20, 29);
      break;
    }
    case 'totem': {
      // horned orc war-totem with burning eye and hanging skulls
      ground(7, 'rgba(8,8,10,0.34)');
      a.r(woodDeep, 11, 27, 7, 3).r(woodDk, 11, 27, 7, 1);
      a.r(woodDeep, 12, 4, 5, 24).r(woodDk, 13, 4, 3, 24).r(wood, 13, 5, 2, 20).r(woodHi, 13, 5, 1, 16);
      a.r(woodDeep, 8, 8, 13, 4).r(wood, 9, 8, 11, 2).r(crimson, 7, 8, 2, 3).r(crimsonDk, 18, 8, 2, 3);
      a.r(crimsonDk, 9, 6, 2, 3).r(crimson, 9, 5, 2, 1).r(crimsonDk, 17, 6, 2, 3).r(crimson, 17, 5, 2, 1);
      a.ell('#b8ae96', 14, 14, 3.4, 2.8).r('#3a2a20', 12, 13, 2, 1).r('#3a2a20', 15, 13, 2, 1).r(ember, 12, 13, 1, 1).r(emberHi, 16, 13, 1, 1);
      a.r('#2e2018', 13, 16, 3, 2).r(bone, 12, 16, 1, 1).r(bone, 16, 16, 1, 1);
      a.r(crimson, 11, 19, 7, 1).r(crimsonDk, 11, 20, 7, 1).r(gold, 13, 19, 2, 2);
      a.r(woodDeep, 9, 22, 11, 2).r(wood, 10, 22, 9, 1).p(ember, 9, 23).p(emberHi, 10, 22);
      a.ln(boneDk, 8, 25, 9, 28, 1).ln(boneDk, 19, 25, 18, 27, 1);
      a.ell(bone, 8, 29, 1.8, 1.8).ell(bone, 19, 28, 1.8, 1.8);
      break;
    }
    case 'frostgate': {
      // stone arch of the frost forge, rimed with ice and a cold sigil
      ground(11, 'rgba(14,26,40,0.34)');
      a.r('#4a5668', 4, 10, 5, 20).r('#6c7a8e', 5, 10, 3, 20).r('#9aa8bc', 5, 10, 1, 20);
      a.r('#4a5668', 19, 10, 5, 20).r('#6c7a8e', 20, 10, 3, 20).r('#9aa8bc', 20, 10, 1, 20);
      a.r('#3a4658', 4, 6, 20, 6).r('#6c7a8e', 5, 6, 18, 4).r('#9aa8bc', 5, 6, 18, 1).r('#4a5668', 5, 9, 18, 1);
      a.r('#26303e', 8, 14, 12, 16).r('#3f5a6a', 10, 20, 8, 10);
      a.r(snow, 4, 4, 20, 2).r('#d8ecf8', 3, 5, 4, 2).r('#d8ecf8', 21, 5, 4, 2);
      a.r(ice, 5, 12, 2, 4).r('#c8f4ff', 5, 12, 1, 3).r('#aee6ff', 21, 14, 2, 5).r('#e8fbff', 21, 14, 1, 4);
      a.ell('#2e8ba0', 14, 13, 3, 3).ell(arcane, 14, 13, 2, 2.2).r('#e8fbff', 14, 11, 1, 3).r('#e8fbff', 13, 13, 3, 1);
      a.p('#7fe0ec', 14, 8).p('#7fe0ec', 8, 17).p('#7fe0ec', 20, 19).p(iceHi, 12, 28);
      break;
    }
    case 'chainpost': {
      ground(6, 'rgba(8,8,10,0.3)');
      a.r(ironDk, 11, 24, 7, 5).r(iron, 12, 24, 5, 3).r(ironHi, 12, 24, 5, 1);
      a.r(ironDk, 13, 5, 3, 20).r(iron, 13, 5, 2, 19).r(ironHi, 13, 6, 1, 14);
      a.circ(ironDk, 14, 4, 3).circ(iron, 14, 4, 2).circ(ironHi, 13, 3, 1);
      for (let i = 0; i < 5; i++) {
        const y = 11 + i * 4;
        a.ell(ironDk, 9 + (i % 2), y, 2.2, 1.6).ell(iron, 9 + (i % 2), y, 1.4, 1).p(ironHi, 9 + (i % 2) - 1, y - 1);
      }
      a.ln(ironDk, 6, 9, 11, 11, 2).ln(iron, 6, 9, 10, 10, 1).r(crimson, 12, 8, 3, 3).p(crimsonHi, 12, 8);
      a.p(ember, 17, 22).p(emberHi, 17, 23);
      break;
    }
    case 'windmill': {
      // timber windmill, four sails, stone base
      ground(11, 'rgba(8,10,8,0.32)');
      a.r('#5a5662', 6, 22, 17, 7).r('#7d7888', 7, 22, 15, 6).r('#9a96a6', 7, 22, 15, 1);
      a.r('#3a2c22', 9, 11, 11, 12).r(woodDk, 10, 11, 9, 11).r(wood, 10, 12, 3, 10).r(woodHi, 10, 12, 1, 8);
      a.ln('#2e2018', 19, 11, 14, 2, 2).ell('#2e2018', 14, 2, 6.4, 2.6).ell(woodDk, 14, 2, 5.2, 1.6).ell(wood, 14, 2, 3, 1);
      a.r('#2e2018', 13, 14, 3, 4).r('#e8c26a', 14, 15, 1, 2);
      // sails
      a.r(steelDk, 13, 1, 2, 20).r(steelHi, 13, 2, 1, 16);
      a.ln(woodDeep, 14, 11, 6, 5, 2).ln(wood, 14, 11, 7, 6, 1);
      a.ln(woodDeep, 14, 11, 22, 5, 2).ln(wood, 14, 11, 21, 6, 1);
      a.ln(woodDeep, 14, 11, 7, 19, 2).ln(wood, 14, 11, 8, 18, 1);
      a.ln(woodDeep, 14, 11, 21, 19, 2).ln(wood, 14, 11, 20, 18, 1);
      a.r(bone, 5, 4, 4, 5).r(boneDk, 5, 4, 4, 1).r(bone, 19, 4, 4, 5).r(boneDk, 19, 4, 4, 1);
      a.r(bone, 6, 17, 4, 5).r(boneDk, 6, 21, 4, 1).r(bone, 19, 17, 4, 5).r(boneDk, 19, 21, 4, 1);
      a.circ(goldDk, 14, 11, 2).circ(gold, 14, 11, 1);
      break;
    }
    case 'anvil': {
      ground(8, 'rgba(8,8,10,0.32)');
      a.r('#4a3a30', 8, 22, 12, 7).r(woodDk, 9, 22, 10, 6).r(wood, 9, 23, 2, 4).r(woodHi, 9, 23, 1, 3);
      a.r(ironDk, 6, 20, 16, 3).r(steelDk, 7, 20, 14, 2).r(steel, 7, 20, 14, 1);
      a.r(ironDk, 9, 14, 10, 7).r(steelDk, 10, 14, 8, 6).r(steel, 10, 14, 8, 1).r(steelHi, 10, 15, 4, 1);
      a.r(ironDk, 4, 12, 20, 4).r(steelDk, 5, 12, 18, 3).r(steelHi, 5, 12, 18, 1).r(steel, 5, 14, 18, 1);
      a.r(steelDk, 2, 12, 3, 3).r(steel, 2, 12, 2, 2);
      // glowing blade being forged
      a.r(emberHot, 12, 10, 9, 1).r(emberHi, 13, 9, 6, 1).r(ember, 14, 8, 4, 1).r('#ffb040', 18, 7, 1, 1);
      a.p('#ffb040', 9, 7).p('#ffe08a', 22, 6).p(emberHi, 11, 5);
      break;
    }
    case 'bones': {
      ground(9, 'rgba(8,8,10,0.28)');
      // giant ribcage half-buried
      a.ln(boneDk, 4, 27, 24, 25, 2).ln(bone, 5, 26, 22, 24, 1);
      for (let i = 0; i < 5; i++) {
        const x = 7 + i * 3;
        a.ln(boneDk, x, 26 - i, x - 2, 17 + (i % 2), 2).ln(bone, x, 25 - i, x - 1, 18 + (i % 2), 1);
      }
      a.ell(boneDk, 19, 18, 3.4, 3.4).ell(bone, 19, 17, 2.4, 2.4).r('#241b1e', 18, 17, 1, 1).r('#241b1e', 20, 17, 1, 1);
      a.r('#241b1e', 18, 19, 3, 1).r(boneDk, 17, 21, 4, 1);
      a.p('#4f8a4a', 10, 24).p(boneDk, 25, 29).p(bone, 26, 28);
      break;
    }
    case 'oldstone': {
      // mossy rune stone with glowing glyph
      ground(10, 'rgba(8,8,10,0.32)');
      a.ell('#5a5662', 5, 28, 5, 2.4).ell('#7d7888', 21, 27, 5, 2.4).ell('#8d8898', 21, 26, 3, 1.4);
      a.r('#4a4652', 8, 19, 13, 10).r('#7d7888', 9, 18, 11, 10).r('#9a96a6', 9, 18, 11, 1).r('#b0aabc', 9, 19, 2, 7).r('#5a5662', 18, 20, 2, 8);
      a.ell('#b0aabc', 9, 14, 4, 2.4).ell('#6a6674', 18, 14, 3, 2);
      a.r('#4a4652', 13, 20, 1, 7).r('#4a4652', 11, 22, 5, 1).r(teal, 13, 21, 1, 3).r(tealHi, 12, 22, 3, 1).p(tealHi, 13, 20);
      a.p('#4f8a4a', 10, 25).p('#5f9a55', 11, 26).p('#4f8a4a', 18, 17).p('#6faa5f', 19, 18).p('#5f9a55', 17, 26);
      break;
    }
    case 'obelisk': {
      // royal obelisk of the white city: marble shaft, gilded pyramidion, lit sigil
      ground(9, 'rgba(20,18,26,0.3)');
      a.r('#6f6a76', 6, 26, 16, 4).r('#a9a4b0', 7, 26, 14, 3).r('#e8e2d4', 7, 26, 14, 1).r('#8a8592', 7, 29, 14, 1);
      a.r('#8a8592', 9, 24, 10, 3).r('#cfc9bc', 10, 24, 8, 2);
      // tapering shaft
      for (let i = 0; i < 16; i++) {
        const hw = 4 - Math.floor(i / 5);
        a.r(i < 2 ? '#d8d2c4' : '#e8e2d4', 14 - hw, 23 - i, hw * 2, 1);
        a.r('#b9b3a6', 14 + hw - 2, 23 - i, 2, 1);
        a.r('#fbf7ea', 14 - hw, 23 - i, 1, 1);
      }
      // gilded cap
      a.r(gold, 12, 4, 4, 3).r(goldHi, 12, 4, 2, 2).p(goldHi, 14, 2).p(gold, 14, 3); a.p(crimson, 14, 5);
      // glowing sun sigil
      a.r(emberHot, 14, 12, 1, 5).r(ember, 12, 14, 5, 1).r(gold, 11, 13, 1, 1).r(gold, 16, 13, 1, 1).p(emberHi, 14, 14);
      a.p(ember, 10, 20).p(emberHi, 18, 19).p(gold, 8, 16);
      break;
    }
    case 'crystal': {
      // great dusk-crystal cluster of the long night, cold light trapped inside
      ground(10, 'rgba(6,10,24,0.42)');
      const cDk = '#2a3a78', cMid = '#4a68c0', cHi = '#9fd0ff', cGlow = '#e8f6ff';
      a.ln(cDk, 14, 29, 9, 10, 3); a.r(cMid, 8, 11, 2, 17); a.r(cHi, 8, 12, 1, 12);
      a.ln(cDk, 15, 29, 21, 8, 3); a.r(cMid, 20, 9, 2, 19); a.r(cHi, 20, 10, 1, 13);
      a.ln(cDk, 14, 28, 14, 4, 3); a.r(cMid, 12, 5, 4, 23); a.r(cHi, 13, 4, 2, 21); a.r(cGlow, 13, 6, 1, 10);
      a.ln(cDk, 12, 28, 5, 18, 2); a.r(cMid, 5, 19, 2, 9); a.r(cHi, 5, 20, 1, 6);
      a.ln(cDk, 17, 28, 23, 20, 2); a.r(cMid, 22, 21, 2, 7); a.r(cHi, 22, 22, 1, 4);
      a.p(cGlow, 13, 9).p(cGlow, 20, 13).p(cGlow, 8, 15).p(cGlow, 14, 20).p(cHi, 21, 23).p(cHi, 5, 24);
      a.r('#1a2244', 8, 28, 12, 2).r('#2a3a78', 9, 28, 10, 1);
      break;
    }
    default: {
      // generic waystone
      ground(7, 'rgba(8,8,10,0.3)');
      a.r('#4a4652', 9, 10, 10, 19).r('#7d7888', 10, 9, 8, 19).r('#9a96a6', 10, 9, 8, 1).r('#b0aabc', 10, 10, 2, 16).r('#5a5662', 16, 11, 2, 17);
      a.r(teal, 13, 15, 2, 5).r(tealHi, 13, 16, 1, 3).r(teal, 11, 17, 6, 1);
      break;
    }
  }
  return a.finish(INK, 1.1, 0.82);
}

function woodDarkTone(c: string): string {
  return c;
}

export function propSprite(kind: string): HTMLCanvasElement {
  return cache(`prop:${kind}`, () => propPaint(kind));
}

/** small icon-ish prop for menus */
export function menuEmblem(size = 64): HTMLCanvasElement {
  return buildEmblem(size);
}

/** data URL preview for codex / build menus */
export function spriteDataUrl(key: string, scale = 3, bg?: string, pad = 0): string {
  let src: HTMLCanvasElement;
  if (key.startsWith('enemy:')) src = enemySprite(key.slice(6));
  else if (key === 'hero') src = heroSprite();
  else if (key.startsWith('hero:')) src = heroSprite(key.slice(5));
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
