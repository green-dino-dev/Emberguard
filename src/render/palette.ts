import type { ThemeId } from '../core/types';

export interface ThemePalette {
  /** base ground */
  ground: string;
  groundAlt: string;
  groundDark: string;
  speck: string;
  /** dirt road */
  path: string;
  pathAlt: string;
  pathEdge: string;
  pathEdgeDark: string;
  /** ambient light tint applied cheaply through overlays */
  tint: string;
  foliageA: string;
  foliageB: string;
  rock: string;
  rockLight: string;
  accent: string;
  glow: string;
  waterKind: 'water' | 'lava' | 'ice' | 'moss' | 'ash';
}

export const THEME_PALETTES: Record<ThemeId, ThemePalette> = {
  meadow: {
    ground: '#4f8a3e', groundAlt: '#5c9a47', groundDark: '#3c6d32', speck: '#7fbf5a',
    path: '#c39a5e', pathAlt: '#b58a50', pathEdge: '#8a6a3e', pathEdgeDark: '#5e472b',
    tint: '#fff2b0', foliageA: '#2f7a3c', foliageB: '#57a64a', rock: '#7d7f86', rockLight: '#a9adb4',
    accent: '#f2c84b', glow: '#ffd76a', waterKind: 'water',
  },
  autumn: {
    ground: '#8a6a3a', groundAlt: '#9a7a44', groundDark: '#6d5230', speck: '#d9a441',
    path: '#c9a869', pathAlt: '#bb9a5c', pathEdge: '#8a6d42', pathEdgeDark: '#5d472b',
    tint: '#ffe0a0', foliageA: '#b8562a', foliageB: '#e08a34', rock: '#8a8078', rockLight: '#b5aaa0',
    accent: '#f2b33d', glow: '#ffcf6a', waterKind: 'water',
  },
  swamp: {
    ground: '#3f5e3c', groundAlt: '#4a6b44', groundDark: '#2f4a33', speck: '#6fa25a',
    path: '#8a7a52', pathAlt: '#7d6f4a', pathEdge: '#5c5236', pathEdgeDark: '#3c3624',
    tint: '#c8f0c0', foliageA: '#244a32', foliageB: '#3d7a4a', rock: '#6a7068', rockLight: '#929a8e',
    accent: '#8fd14f', glow: '#b6f06a', waterKind: 'moss',
  },
  snow: {
    ground: '#c9d8e6', groundAlt: '#dbe7f2', groundDark: '#a9bccf', speck: '#ffffff',
    path: '#9a8f86', pathAlt: '#8d8279', pathEdge: '#6b625c', pathEdgeDark: '#47413d',
    tint: '#dff0ff', foliageA: '#3f6a5c', foliageB: '#e8f2f8', rock: '#7a8898', rockLight: '#b8c6d4',
    accent: '#6fc0e8', glow: '#a8e0ff', waterKind: 'ice',
  },
  forge: {
    ground: '#4a4038', groundAlt: '#564a40', groundDark: '#352e28', speck: '#7a6a58',
    path: '#8a6e52', pathAlt: '#7c6248', pathEdge: '#5a4634', pathEdgeDark: '#3a2c20',
    tint: '#ffb890', foliageA: '#5a3a30', foliageB: '#8a4a34', rock: '#5e5a5a', rockLight: '#8f8a88',
    accent: '#f08a52', glow: '#ffb060', waterKind: 'lava',
  },
  ice: {
    ground: '#8fb4cc', groundAlt: '#a6c8de', groundDark: '#6f96b2', speck: '#e6f6ff',
    path: '#b9c4d0', pathAlt: '#a9b4c0', pathEdge: '#7c8a9a', pathEdgeDark: '#566270',
    tint: '#d0ecff', foliageA: '#4f7a8c', foliageB: '#c8e8f5', rock: '#6a8aa2', rockLight: '#a8c8de',
    accent: '#6fe0e8', glow: '#a8f0ff', waterKind: 'ice',
  },
  ash: {
    ground: '#4a3f44', groundAlt: '#574a4e', groundDark: '#332a2e', speck: '#8a7474',
    path: '#9a8474', pathAlt: '#8c7668', pathEdge: '#5f5048', pathEdgeDark: '#3e332d',
    tint: '#ffb0a0', foliageA: '#5c3a3e', foliageB: '#8a4a44', rock: '#6a6068', rockLight: '#9a909a',
    accent: '#e06a4a', glow: '#ff9a6a', waterKind: 'ash',
  },
  lava: {
    ground: '#3a2630', groundAlt: '#46303a', groundDark: '#241820', speck: '#7a4a50',
    path: '#7a4a3e', pathAlt: '#6a3e34', pathEdge: '#4a2c28', pathEdgeDark: '#2e1b1a',
    tint: '#ff9a6a', foliageA: '#4a2a2a', foliageB: '#8a3a2a', rock: '#4a3a44', rockLight: '#7a6a74',
    accent: '#f08a2e', glow: '#ffb040', waterKind: 'lava',
  },
  citadel: {
    ground: '#3e3440', groundAlt: '#4a3e4c', groundDark: '#2a222c', speck: '#7a6a80',
    path: '#8a8490', pathAlt: '#7a7480', pathEdge: '#57525c', pathEdgeDark: '#36333a',
    tint: '#ffc0b0', foliageA: '#3a3040', foliageB: '#5a4a68', rock: '#5c5664', rockLight: '#8c8696',
    accent: '#f2b33d', glow: '#ffd76a', waterKind: 'lava',
  },
  storm: {
    ground: '#46536a', groundAlt: '#526079', groundDark: '#333d52', speck: '#8ea3c2',
    path: '#a9a7b6', pathAlt: '#9997a7', pathEdge: '#6a6878', pathEdgeDark: '#454454',
    tint: '#d4dcff', foliageA: '#33465a', foliageB: '#58708a', rock: '#646e86', rockLight: '#98a3bc',
    accent: '#9ad8ff', glow: '#d2f0ff', waterKind: 'ice',
  },
  capital: {
    ground: '#b9b3a6', groundAlt: '#c9c3b4', groundDark: '#9a9486', speck: '#f4ead8',
    path: '#e6dcc8', pathAlt: '#d9cdb6', pathEdge: '#a3947a', pathEdgeDark: '#6d6250',
    tint: '#fff4d8', foliageA: '#6f7a6a', foliageB: '#e8dcc0', rock: '#8e8a80', rockLight: '#cfc9bc',
    accent: '#f2c84b', glow: '#ffe08a', waterKind: 'water',
  },
  throne: {
    ground: '#3a2c3c', groundAlt: '#463646', groundDark: '#261c28', speck: '#8a6a78',
    path: '#c9b8a8', pathAlt: '#b8a696', pathEdge: '#7a6458', pathEdgeDark: '#4e3e38',
    tint: '#ffb890', foliageA: '#5a2f3a', foliageB: '#c8423a', rock: '#5a4a58', rockLight: '#8e7a88',
    accent: '#f2c84b', glow: '#ffd76a', waterKind: 'lava',
  },
  night: {
    ground: '#1e2238', groundAlt: '#262b46', groundDark: '#131626', speck: '#8fd0ff',
    path: '#4a5478', pathAlt: '#3e4868', pathEdge: '#2a3250', pathEdgeDark: '#181d32',
    tint: '#b8ccff', foliageA: '#1c2a44', foliageB: '#3d5a8a', rock: '#2c3654', rockLight: '#5a6a96',
    accent: '#ffd76a', glow: '#9fe0ff', waterKind: 'ice',
  },
  // ---- V1.5 · 第二部「远火」六片远土 ----
  tide: {
    ground: '#2f5a62', groundAlt: '#386a72', groundDark: '#244850', speck: '#8fd0c8',
    path: '#c8b48a', pathAlt: '#b8a47c', pathEdge: '#7a6a4e', pathEdgeDark: '#4e4332',
    tint: '#c8f0f0', foliageA: '#1f4a4a', foliageB: '#3f8a7a', rock: '#5a6e78', rockLight: '#93aab4',
    accent: '#ffd76a', glow: '#ffd76a', waterKind: 'water',
  },
  dune: {
    ground: '#c9a05a', groundAlt: '#d6b06a', groundDark: '#ab8446', speck: '#f6e0a0',
    path: '#e8cf9a', pathAlt: '#dcc28a', pathEdge: '#a3814e', pathEdgeDark: '#6e5432',
    tint: '#ffe8b0', foliageA: '#8a6a3a', foliageB: '#c89a4a', rock: '#a8804e', rockLight: '#d8b47e',
    accent: '#f2c84b', glow: '#ffe08a', waterKind: 'water',
  },
  glacier: {
    ground: '#a8c4d8', groundAlt: '#bcd6e6', groundDark: '#88a6be', speck: '#f4fbff',
    path: '#8a9cb0', pathAlt: '#7c8ea2', pathEdge: '#5c6c80', pathEdgeDark: '#3e4a5c',
    tint: '#daf0ff', foliageA: '#3a5a70', foliageB: '#bfe0f0', rock: '#6a8298', rockLight: '#a8c0d4',
    accent: '#6fe0e8', glow: '#b8f0ff', waterKind: 'ice',
  },
  crystal: {
    ground: '#2a2a4a', groundAlt: '#34345c', groundDark: '#1e1e38', speck: '#b88cf0',
    path: '#6a6a96', pathAlt: '#5c5c84', pathEdge: '#3c3c5c', pathEdgeDark: '#242440',
    tint: '#d8c8ff', foliageA: '#3a2c6a', foliageB: '#7a5ac8', rock: '#4a4a72', rockLight: '#8484b6',
    accent: '#c88cf8', glow: '#9fe0ff', waterKind: 'ice',
  },
  sky: {
    ground: '#6a86b4', groundAlt: '#7a96c4', groundDark: '#566e98', speck: '#ffffff',
    path: '#e0e8f6', pathAlt: '#d0d8e8', pathEdge: '#94a2c0', pathEdgeDark: '#667292',
    tint: '#e8f2ff', foliageA: '#3a5a7c', foliageB: '#7fa8d0', rock: '#7a8cac', rockLight: '#c0d0e8',
    accent: '#9ad8ff', glow: '#ffe08a', waterKind: 'water',
  },
  astral: {
    ground: '#201c38', groundAlt: '#2a2648', groundDark: '#151228', speck: '#b8a8ff',
    path: '#6a5e9a', pathAlt: '#5c5288', pathEdge: '#3c3462', pathEdgeDark: '#221c40',
    tint: '#cfc4ff', foliageA: '#2e2856', foliageB: '#6a58b8', rock: '#3a3460', rockLight: '#7a6eb0',
    accent: '#ffd76a', glow: '#c8b8ff', waterKind: 'ash',
  },
};

export const UI_COLORS = {
  ink: '#1b141c',
  panel: '#241a26',
  panelLight: '#33253a',
  gold: '#f2c84b',
  goldDim: '#b08a3a',
  ember: '#f08a2e',
  emberHot: '#ffd76a',
  crimson: '#c8423a',
  parchment: '#f4ead8',
  parchmentDim: '#c9b79a',
  good: '#7fd06a',
  bad: '#f06a5a',
  arcane: '#9a8cf0',
};
