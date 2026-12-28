import { ARMOR_FLOOR, MR_CAP } from './constants';
import type { DamageType } from './types';

/** physical: flat armor reduction with a floor; magic: percentage resist; true: raw */
export function computeDamage(raw: number, type: DamageType, armor: number, mr: number): number {
  if (raw <= 0) return 0;
  switch (type) {
    case 'physical':
      return Math.max(raw * ARMOR_FLOOR, raw - Math.max(0, armor));
    case 'magic':
      return raw * (1 - Math.min(MR_CAP, Math.max(0, mr)));
    case 'true':
    default:
      return raw;
  }
}

export function armorReduce(raw: number, armor: number): number {
  return computeDamage(raw, 'physical', armor, 0);
}

/** DPS of a tower against a target with given armor & MR (single target, ignores travel time) */
export function unitDps(raw: number, rate: number, type: DamageType, armor: number, mr: number): number {
  return computeDamage(raw, type, armor, mr) * rate;
}

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** deterministic PRNG (mulberry32) */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
