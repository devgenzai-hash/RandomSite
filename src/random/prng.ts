/**
 * mulberry32 — small, fast, decent-quality 32-bit PRNG.
 * Deterministic for a given seed. Used everywhere randomness is needed
 * so a "visit" can be reproduced from one number.
 */
export type Rng = {
  (): number;                // [0,1)
  int: (min: number, max: number) => number; // inclusive both ends
  range: (min: number, max: number) => number;
  pick: <T>(arr: readonly T[]) => T;
  chance: (p: number) => boolean;
  fork: (label: string) => Rng;
};

export function mulberry32(seed: number): Rng {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rng = next as Rng;
  rng.int = (min, max) => Math.floor(next() * (max - min + 1)) + min;
  rng.range = (min, max) => min + next() * (max - min);
  rng.pick = (arr) => arr[Math.floor(next() * arr.length)];
  rng.chance = (p) => next() < p;
  // fork creates a sub-stream so adding a new system doesn't shift downstream ones.
  rng.fork = (label) => mulberry32(hashString(label) ^ Math.floor(next() * 0xffffffff));
  return rng;
}

/** Tiny string hash → 32-bit int. */
export function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
