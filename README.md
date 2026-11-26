# VOIDVEIL

> Nothing is fixed. Every visit is a different universe.

A scroll-driven 3D experience for the brand **voidveil**. Every element — geometry, color palette, density, camera path, post-processing intensity — is derived from a single 32-bit visit seed funneled through a deterministic PRNG. Same seed = same visit; new visit = new world.

## Run

```bash
npm install
npm run dev
```

Open the printed URL (default http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Stack

- **Vite + React + TypeScript**
- **three.js** via **@react-three/fiber** and **@react-three/drei**
- **@react-three/postprocessing** for bloom / chromatic aberration / noise / vignette / glitch
- **zustand** for global world state
- Custom **mulberry32** PRNG with topic-scoped sub-streams (`palette`, `geometry`, `motion`, `fx`, `audio`, `eggs`)

## Structure

```
src/
  random/      seed + PRNG + palette generation
  state/       zustand store (seed, scroll, calamity, voidMode…)
  scene/       Canvas, camera rig, post-FX, 5 acts/sections
  ui/          DOM overlay + custom cursor
  easter/      keyboard easter eggs
```

## The 5 Acts (top → bottom on scroll)

1. **THE VEIL** — morphing brand wordmark + particle halo
2. **WARDROBE OF GHOSTS** — empty garments swaying
3. **IRON MIGRATION** — trains & aeroplanes drifting through fog
4. **DEBRIS FIELD** — hundreds of instanced primitives orbiting
5. **CALAMITY** — falling pillars, glitch climax, dissolve

## Easter Eggs

- `V` — reroll the universe
- Konami code (`↑ ↑ ↓ ↓ ← → ← → B A`) — toggle void mode
- Click the `VOID·VEIL` brand 7 times — spawn bonus debris
- Type `veil` — pulse a calamity
- Find the pure-black cube floating in Act 4 — click it

## Performance notes

- Repeat geometry uses `InstancedMesh` (one draw call per geometry bucket).
- DPR clamped to `[1, 1.75]` with `AdaptiveDpr`.
- Post-processing kept under 5 passes; `Glitch` only mounts when active.
- All randomness is precomputed via `useMemo`; only matrix updates run per-frame.
