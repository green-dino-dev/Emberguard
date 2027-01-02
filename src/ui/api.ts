import type { Difficulty, LoreCategory, RegionId, SaveData } from '../core/types';

export type ScreenName = 'menu' | 'map' | 'battle';
export type ModalKind =
  | 'tech' | 'codex' | 'achievements' | 'heroes' | 'lore' | 'relics' | 'trials'
  | 'settings' | 'help' | 'credits' | 'story' | null;

export interface UIApi {
  save: SaveData;
  screen: ScreenName;
  mapLevel: string | null;
  mapDiff: Difficulty;
  mapRegion: RegionId | null;
  /** chapter (region index 0..12) currently shown in the world-map chapter pager */
  mapChapter: number;
  /** flip the world map to another chapter (clamped); selects a sensible level inside it */
  setMapChapter(idx: number): void;
  /** jump straight to the chapter + level that contains `levelId` (used by shortcuts & tests) */
  focusMapLevel(levelId: string): void;
  codexSel: string | null;
  /** selected lore entry in the World Book */
  loreSel: string | null;
  /** active lore category tab */
  loreCat: LoreCategory;
  /** selected relic in the Reliquary (圣物阁) */
  relicSel: string | null;
  /** hero highlighted in the roster modal */
  heroSel: string | null;
  /** cutscene currently being played (modal === 'story') */
  storyId: string | null;
  /** cutscene line index */
  storyLine: number;
  /** start a battle on a level */
  startLevel(levelId: string, difficulty: Difficulty): void;
  goScreen(s: ScreenName): void;
  openModal(kind: ModalKind): void;
  closeModal(): void;
  rerender(): void;
  buyTech(id: string): void;
  applySettings(): void;
  resetSave(): void;
  /** choose the hero that takes the field in the next battle */
  selectHero(id: string): void;
  /** replay (or start) a cutscene */
  watchStory(id: string): void;
  /** advance the current cutscene by one line (finishes on the last line) */
  advanceStory(): void;
  /** go back one line in the current cutscene */
  retreatStory(): void;
  /** skip the current cutscene */
  skipStory(): void;
  /** enter / leave fullscreen (phones: also tries to lock landscape) */
  toggleFullscreen(): void;
  play(name: 'click' | 'click2' | 'page' | 'unlock'): void;
}
