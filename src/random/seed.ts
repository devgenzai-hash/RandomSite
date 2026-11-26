import { mulberry32, type Rng } from "./prng";

/** Produce a cryptographically-random 32-bit seed for a fresh visit. */
export function freshSeed(): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] >>> 0;
}

/** Pretty 8-char hex tag for display. */
export function seedTag(seed: number): string {
  return seed.toString(16).padStart(8, "0").toUpperCase();
}

/** Build the topic-scoped RNGs from one master seed. */
export function buildRngs(seed: number) {
  const master = mulberry32(seed);
  return {
    seed,
    master,
    palette: master.fork("palette"),
    geometry: master.fork("geometry"),
    motion: master.fork("motion"),
    fx: master.fork("fx"),
    audio: master.fork("audio"),
    eggs: master.fork("eggs"),
  } as const;
}

export type Rngs = ReturnType<typeof buildRngs>;
export type { Rng };
