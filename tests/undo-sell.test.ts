import { describe, expect, it } from 'vitest';
import { Battle } from '../src/game/battle';
import { LEVEL_MAP } from '../src/data/waves';

function freshBattle(): Battle {
  return new Battle({ level: LEVEL_MAP.l1, difficulty: 'normal', autoStart: false });
}

describe('sell undo', () => {
  it('restores the tower, its level and the gold after a sale', () => {
    const b = freshBattle();
    b.gold = 500;
    expect(b.buildTower(0, 'archer')).toBe(true);
    const towerId = b.towers[0].id;
    expect(b.upgradeTower(towerId)).toBe(true);
    const goldBefore = b.gold;
    const refund = b.sellTower(towerId);
    expect(refund).toBeGreaterThan(0);
    expect(b.towers.length).toBe(0);
    expect(b.spots[0].towerId).toBe(null);
    expect(b.gold).toBe(goldBefore + refund);

    expect(b.undoSell()).toBe(true);
    expect(b.towers.length).toBe(1);
    expect(b.towers[0].level).toBe(2);
    expect(b.spots[0].towerId).toBe(b.towers[0].id);
    expect(b.gold).toBe(goldBefore);
    // only the most recent sale can be undone once
    expect(b.undoSell()).toBe(false);
  });

  it('refuses to undo when the refund was already spent', () => {
    const b = freshBattle();
    b.gold = 500;
    b.buildTower(0, 'archer');
    const refund = b.sellTower(b.towers[0].id);
    b.gold = refund - 1;
    expect(b.undoSell()).toBe(false);
    expect(b.towers.length).toBe(0);
    expect(b.gold).toBe(refund - 1);
  });

  it('refuses to undo when the stone spot has been rebuilt', () => {
    const b = freshBattle();
    b.gold = 1000;
    b.buildTower(0, 'archer');
    b.sellTower(b.towers[0].id);
    b.buildTower(0, 'mage');
    expect(b.undoSell()).toBe(false);
    expect(b.towers.length).toBe(1);
    expect(b.towers[0].towerId).toBe('mage');
  });

  it('restores the barracks garrison after undoing a barracks sale', () => {
    const b = freshBattle();
    b.gold = 1000;
    expect(b.buildTower(0, 'barracks')).toBe(true);
    const id = b.towers[0].id;
    const garrisonBefore = b.soldiers.filter((s) => s.towerId === id && s.alive).length;
    expect(garrisonBefore).toBeGreaterThan(0);
    b.sellTower(id);
    expect(b.soldiers.filter((s) => s.towerId === id && s.alive).length).toBe(0);
    expect(b.undoSell()).toBe(true);
    expect(b.soldiers.filter((s) => s.towerId === id && s.alive).length).toBe(garrisonBefore);
  });
});
