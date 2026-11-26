import { Color } from "three";
import type { Rng } from "./prng";

/**
 * Generate a 5-stop palette per visit.
 * Anchor hue rotates through complement/triad/golden steps for variety
 * without ever becoming muddy.
 */
export function makePalette(rng: Rng) {
  const anchor = rng();                       // 0..1 hue
  const sat = 0.35 + rng() * 0.5;             // 0.35..0.85
  const val = 0.55 + rng() * 0.35;            // 0.55..0.9
  const golden = 0.61803398875;

  const stops = [0, 1, 2, 3, 4].map((i) => {
    const h = (anchor + i * golden) % 1;
    const s = Math.min(1, sat * (i === 0 ? 1 : 0.75 + rng() * 0.4));
    const v = Math.min(1, val * (i === 4 ? 0.5 : 0.7 + rng() * 0.5));
    return new Color().setHSL(h, s, v * 0.55 + 0.2);
  });

  return {
    bg: new Color().setHSL(anchor, 0.4, 0.04 + rng() * 0.06),
    fog: new Color().setHSL((anchor + 0.5) % 1, 0.2, 0.05 + rng() * 0.05),
    primary: stops[0],
    secondary: stops[1],
    accent: stops[2],
    glow: stops[3],
    shadow: stops[4],
    all: stops,
  };
}

export type Palette = ReturnType<typeof makePalette>;
