import type { Difficulty, RegionId, SaveData } from '../core/types';

export type ScreenName = 'menu' | 'map' | 'battle';
export type ModalKind = 'tech' | 'codex' | 'achievements' | 'settings' | 'help' | 'credits' | null;

export interface UIApi {
  save: SaveData;
  screen: ScreenName;
  mapLevel: string | null;
  mapDiff: Difficulty;
  mapRegion: RegionId | null;
  codexSel: string | null;
  /** start a battle on a level */
  startLevel(levelId: string, difficulty: Difficulty): void;
  goScreen(s: ScreenName): void;
  openModal(kind: ModalKind): void;
  closeModal(): void;
  rerender(): void;
  buyTech(id: string): void;
  applySettings(): void;
  resetSave(): void;
  /** enter / leave fullscreen (phones: also tries to lock landscape) */
  toggleFullscreen(): void;
  play(name: 'click' | 'click2' | 'page' | 'unlock'): void;
}
