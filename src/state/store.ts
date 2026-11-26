import { create } from "zustand";
import { buildRngs, freshSeed, type Rngs } from "../random/seed";
import { makePalette, type Palette } from "../random/palette";

type World = {
  seed: number;
  rngs: Rngs;
  palette: Palette;
  scroll: number;        // 0..1 across the whole page
  voidMode: boolean;     // konami unlocked
  calamity: number;      // 0..1, manually triggered calamity blend
  extraDebris: number;   // logo-click bonus
  reroll: (seed?: number) => void;
  setScroll: (v: number) => void;
  toggleVoid: () => void;
  pulseCalamity: (ms?: number) => void;
  bumpDebris: () => void;
};

function bundle(seed: number) {
  const rngs = buildRngs(seed);
  return { seed, rngs, palette: makePalette(rngs.palette) };
}

export const useWorld = create<World>((set, get) => ({
  ...bundle(freshSeed()),
  scroll: 0,
  voidMode: false,
  calamity: 0,
  extraDebris: 0,
  reroll: (seed) => set({ ...bundle(seed ?? freshSeed()), calamity: 0 }),
  setScroll: (v) => set({ scroll: v }),
  toggleVoid: () => set({ voidMode: !get().voidMode }),
  pulseCalamity: (ms = 2000) => {
    set({ calamity: 1 });
    const start = performance.now();
    const tick = () => {
      const t = (performance.now() - start) / ms;
      if (t >= 1) return set({ calamity: 0 });
      set({ calamity: 1 - t });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },
  bumpDebris: () => set({ extraDebris: get().extraDebris + 40 }),
}));
