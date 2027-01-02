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

describe('story campaign (V1.5)', () => {
  // Each region is a 3-level arc; finishing a region fires its closing cutscene(s),
  // in story order. The long night closes part one (`cs_finale`) and opens part two (`cs_act7`).
  const chapters: { region: string; levels: string[]; cutscenes: string[] }[] = [
    { region: 'verdant', levels: ['l1', 'l2', 'l3'], cutscenes: ['cs_act2'] },
    { region: 'frostforge', levels: ['l4', 'l5', 'l6'], cutscenes: ['cs_act3'] },
    { region: 'ember', levels: ['l7', 'l8', 'l9'], cutscenes: ['cs_act4'] },
    { region: 'dragonpeak', levels: ['l10', 'l11', 'l12'], cutscenes: ['cs_act5'] },
    { region: 'crown', levels: ['l13', 'l14', 'l15'], cutscenes: ['cs_act6'] },
    { region: 'longnight', levels: ['l16', 'l17', 'l18'], cutscenes: ['cs_finale', 'cs_act7'] },
    { region: 'tide', levels: ['l19', 'l20', 'l21'], cutscenes: ['cs_act8'] },
    { region: 'dune', levels: ['l22', 'l23', 'l24'], cutscenes: ['cs_act9'] },
    { region: 'glacier', levels: ['l25', 'l26', 'l27'], cutscenes: ['cs_act10'] },
    { region: 'crystal', levels: ['l28', 'l29', 'l30'], cutscenes: ['cs_act11'] },
    { region: 'sky', levels: ['l31', 'l32', 'l33'], cutscenes: ['cs_act12'] },
    { region: 'astral', levels: ['l34', 'l35', 'l36'], cutscenes: ['cs_finale2'] },
    { region: 'mire', levels: ['l37', 'l38', 'l39'], cutscenes: ['cs_act13'] },
  ];
  const chapterOrder: [string, string[]][] = chapters.flatMap((c) => c.cutscenes.map((id) => [id, c.levels] as [string, string[]]));

  it('every chapter is a complete 3-level arc: 13 regions x 3 levels = 39, and 14 cutscenes in order', () => {
    expect(REGIONS.length).toBe(13);
    expect(LEVELS.length).toBe(39);
    expect(CUTSCENES.map((c) => c.id)).toEqual(chapterOrder.map(([id]) => id));
    for (const [id, levels] of chapterOrder) {
      const c = CUTSCENE_MAP[id];
      expect(c.lines.length, `${id} line count`).toBeGreaterThanOrEqual(6);
      expect(c.title.length).toBeGreaterThan(0);
      expect((c.subtitle ?? '').length).toBeGreaterThan(0);
      const region = LEVELS.filter((l) => l.id === levels[0])[0].region;
      expect(LEVELS.filter((l) => l.region === region).map((l) => l.id), `${id} levels`).toEqual(levels);
    }
    expect(REGIONS.map((r) => r.id)).toEqual(chapters.map((c) => c.region));
    expect(CUTSCENE_MAP.cs_finale.chapter).toBe('终章');
    expect(CUTSCENE_MAP.cs_finale.title).toBe('第一缕晨光');
    expect(CUTSCENE_MAP.cs_finale.lines.length).toBe(9);
    expect(CUTSCENE_MAP.cs_finale2.chapter).toBe('终章');
    expect(CUTSCENE_MAP.cs_finale2.title).toBe('远火长明');
    expect(CUTSCENE_MAP.cs_finale2.lines.length).toBe(9);
    // V2.1 epilogue: 余烬之外 closes the third act after the Ember Marsh
    expect(CUTSCENE_MAP.cs_act13.chapter).toBe('第十三章');
    expect(CUTSCENE_MAP.cs_act13.title).toBe('余烬之外');
    expect(CUTSCENE_MAP.cs_act13.lines.length).toBeGreaterThanOrEqual(10);
    expect(CUTSCENE_MAP.cs_act13.when((() => { const s = defaultSave(); for (const l of LEVELS.filter((x) => x.region === 'mire')) clearLevel(s, l.id); return s; })())).toBe(true);
  });

  it('the story chain fires in order as each region is cleared, and never twice', () => {
    const save = defaultSave();
    expect(pendingCutscene(save)).toBeNull();
    for (const ch of chapters) {
      // clearing 2 of 3 levels in a region must not trigger the chapter cutscene yet
      clearLevel(save, ch.levels[0]);
      clearLevel(save, ch.levels[1]);
      expect(pendingCutscene(save), `${ch.region} before the region is finished`).toBeNull();
      clearLevel(save, ch.levels[2]);
      for (const id of ch.cutscenes) {
        expect(pendingCutscene(save)?.id).toBe(id);
        markCutsceneSeen(save, id);
      }
      expect(pendingCutscene(save), `${ch.region} after its cutscenes`).toBeNull();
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

  it('the long night closes part one and opens part two with two cutscenes queued back to back', () => {
    const save = defaultSave();
    for (const l of LEVELS.filter((l) => l.region === 'longnight')) clearLevel(save, l.id);
    expect(eligibleCutscenes(save).map((c) => c.id)).toEqual(['cs_finale', 'cs_act7']);
    markCutsceneSeen(save, 'cs_finale');
    expect(pendingCutscene(save)?.id).toBe('cs_act7');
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

  it('the chronicle has 66 entries in 4 volumes and starts with 2 known entries', () => {
    expect(LORE.length).toBe(66);
    expect(LORE_CATEGORIES.map((c) => c.id)).toEqual(['chapter', 'world', 'figure', 'secret']);
    const save = defaultSave();
    expect(unlockedLore(save).length).toBe(2);
  });
});
