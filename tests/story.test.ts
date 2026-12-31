import { describe, expect, it } from 'vitest';
import { defaultSave } from '../src/core/save';
import { LEVELS } from '../src/data/waves';
import { REGIONS } from '../src/data/regions';
import { CUTSCENES, CUTSCENE_MAP, SPEAKERS, eligibleCutscenes, markCutsceneSeen, pendingCutscene } from '../src/data/story';
import { LORE, LORE_CATEGORIES, unlockedLore } from '../src/data/lore';
import type { SaveData } from '../src/core/types';

const clearLevel = (s: SaveData, id: string) => {
  s.levels[id] = { normal: { stars: 3, bestLives: 20, cleared: true }, hard: null };
};

describe('story campaign (V1.4)', () => {
  const chapterOrder: [string, string[]][] = [
    ['cs_act2', ['l1', 'l2', 'l3']],
    ['cs_act3', ['l4', 'l5', 'l6']],
    ['cs_act4', ['l7', 'l8', 'l9']],
    ['cs_act5', ['l10', 'l11', 'l12']],
    ['cs_act6', ['l13', 'l14', 'l15']],
    ['cs_finale', ['l16', 'l17', 'l18']],
  ];

  it('every chapter is a complete 3-level arc: 6 regions x 3 levels = 18, and 6 cutscenes in order', () => {
    expect(REGIONS.length).toBe(6);
    expect(LEVELS.length).toBe(18);
    expect(CUTSCENES.map((c) => c.id)).toEqual(chapterOrder.map(([id]) => id));
    for (const [id, levels] of chapterOrder) {
      const c = CUTSCENE_MAP[id];
      expect(c.lines.length, `${id} line count`).toBeGreaterThanOrEqual(6);
      expect(c.title.length).toBeGreaterThan(0);
      expect((c.subtitle ?? '').length).toBeGreaterThan(0);
      const region = LEVELS.filter((l) => l.id === levels[0])[0].region;
      expect(LEVELS.filter((l) => l.region === region).map((l) => l.id), `${id} levels`).toEqual(levels);
    }
    expect(CUTSCENE_MAP.cs_finale.chapter).toBe('终章');
    expect(CUTSCENE_MAP.cs_finale.title).toBe('第一缕晨光');
    expect(CUTSCENE_MAP.cs_finale.lines.length).toBe(9);
  });

  it('the story chain fires in order as each region is cleared, and never twice', () => {
    const save = defaultSave();
    expect(pendingCutscene(save)).toBeNull();
    for (const [id, levels] of chapterOrder) {
      // clearing 2 of 3 levels in a region must not trigger the chapter cutscene yet
      clearLevel(save, levels[0]);
      clearLevel(save, levels[1]);
      expect(pendingCutscene(save), `${id} before the region is finished`).toBeNull();
      clearLevel(save, levels[2]);
      expect(pendingCutscene(save)?.id).toBe(id);
      markCutsceneSeen(save, id);
      expect(pendingCutscene(save)).toBeNull();
    }
    expect(save.seenStory).toEqual(chapterOrder.map(([id]) => id));
    expect(eligibleCutscenes(save)).toEqual([]);
  });

  it('multiple regions finished at once are queued in chapter order', () => {
    const save = defaultSave();
    for (const l of LEVELS.filter((l) => l.region === 'verdant' || l.region === 'frostforge')) clearLevel(save, l.id);
    expect(eligibleCutscenes(save).map((c) => c.id)).toEqual(['cs_act2', 'cs_act3']);
    markCutsceneSeen(save, 'cs_act2');
    expect(pendingCutscene(save)?.id).toBe('cs_act3');
  });

  it('every speaker in every cutscene has a styled name + role caption, and every line carries text', () => {
    for (const c of CUTSCENES) {
      for (const line of c.lines) {
        if (line.who) {
          expect(SPEAKERS[line.who], `${c.id}: ${line.who}`).toBeDefined();
          expect(SPEAKERS[line.who].role, `${c.id}: ${line.who} role`).toBeTruthy();
        }
        expect(line.text.length, `${c.id} line length`).toBeGreaterThan(1);
      }
    }
  });

  it('the chronicle has 30 entries in 4 volumes and starts with 2 known entries', () => {
    expect(LORE.length).toBe(30);
    expect(LORE_CATEGORIES.map((c) => c.id)).toEqual(['chapter', 'world', 'figure', 'secret']);
    const save = defaultSave();
    expect(unlockedLore(save).length).toBe(2);
  });
});
